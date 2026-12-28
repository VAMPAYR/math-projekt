/* Problems of Precalculus that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs precalculus tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  numbers['precalculus::functions-domain-range'] = [
    {
      question: 'If $f(x) = @ax - @b$, find $f(@k)$:',
      first: { a: 3, b: 1, k: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 9), k: r.int(2, 9) }),
      work: v => ({ p: v.a * v.k, x: v.a * v.k - v.b }),
      explanation: '$f(@k) = @a(@k) - @b = @x$.',
      slips: [[v => v.p, '$@p$ is only $@a$ times $@k$. The rule of $f$ still subtracts $@b$.']]
    },
    {
      question: 'If $f(x) = x^2 - @b$, find $f(-@k)$:',
      first: { b: 1, k: 3 },
      draw: r => ({ b: r.int(1, 12), k: r.int(2, 9) }),
      work: v => ({ s: v.k * v.k, x: v.k * v.k - v.b }),
      explanation: '$f(-@k) = (-@k)^2 - @b = @s - @b = @x$.',
      slips: [[v => -v.s - v.b, 'The square of a negative number is positive. Square $-@k$ with its sign inside the brackets.']]
    },
    {
      question: S`What is the domain of $f(x) = \sqrt{x - @a}$? Write in interval notation:`,
      first: { a: 4 },
      draw: r => ({ a: r.int(1, 30) }),
      accept: v => [`[${v.a}, inf)`, `[${v.a},inf)`, `[${v.a}, infinity)`, `[${v.a},∞)`],
      explanation: S`$x - @a \geq 0 \Rightarrow x \geq @a$. Domain: $[@a, \infty)$.`,
      slips: [[v => `(${v.a}, inf)`, 'The square root of 0 is allowed, so the left end belongs to the domain. Use a square bracket there.']],
      check: v => Math.sqrt(v.a - v.a) === 0 && Number.isNaN(Math.sqrt(v.a - 1 - v.a))
    },
    {
      question: S`Find the domain of $f(x) = \frac{1}{x^2 - @n}$. What two values must be excluded?`,
      first: { k: 3 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ n: v.k * v.k }),
      accept: v => [`${v.k}, -${v.k}`, `-${v.k}, ${v.k}`, `${v.k},-${v.k}`, `-${v.k},${v.k}`],
      explanation: S`$x^2 - @n = 0 \Rightarrow x = \pm @k$. Domain: $\mathbb{R} \setminus \{-@k, @k\}$.`,
      slips: [[v => `${v.n}, -${v.n}`, 'The denominator is 0 when $x^2 = @n$. Take the square root to find $x$.']],
      check: v => v.k * v.k - v.n === 0
    },
    {
      question: S`If $f(x) = x^2$ and $g(x) = @ax+@b$, find $(f \circ g)(@k)$:`,
      first: { a: 2, b: 1, k: 3 },
      draw: r => ({ a: r.int(2, 4), b: r.int(1, 5), k: r.int(1, 4) }),
      work: v => ({ g: v.a * v.k + v.b, x: (v.a * v.k + v.b) ** 2 }),
      explanation: '$g(@k) = @g$. $f(@g) = @g^2 = @x$.',
      slips: [[v => v.a * v.k * v.k + v.b, 'You applied $f$ first. In $(f \\circ g)(@k)$ the inner function $g$ acts first.']]
    },
    {
      question: S`Find $f^{-1}(x)$ if $f(x) = @ax + @b$. Write as $f^{-1}(x) = \ldots$:`,
      first: { a: 2, q: 3 },
      draw: r => ({ a: r.int(2, 9), q: r.int(1, 9) }),
      work: v => ({ b: v.a * v.q }),
      accept: v => [`(x-${v.b})/${v.a}`, `(x - ${v.b})/${v.a}`, `x/${v.a}-${v.q}`, `x/${v.a} - ${v.q}`],
      explanation: S`$y = @ax+@b$. Swap: $x = @ay+@b$. Solve: $y = \frac{x-@b}{@a}$.`,
      slips: [[v => `x/${v.a} - ${v.b}`, 'Subtract $@b$ from $x$ first, and then divide the whole result by $@a$.']],
      check: v => [2, 7].every(x => Math.abs(v.a * ((x - v.b) / v.a) + v.b - x) < 1e-9)
    },
    {
      question: S`If $f(x) = \frac{x+@a}{x-@b}$, find $f(f(@k))$.`,
      first: { a: 1, b: 2, k: 3 },
      draw: r => ({ a: r.int(1, 7), b: r.int(1, 6), k: r.int(2, 9) }),
      work: (v, w) => {
        const d = v.k - v.b, c = v.k + v.a, m = c / d;
        return { d, c, m, g: d === 1 ? String(m) : `\\frac{${c}}{${d}} = ${m}`, p: m + v.a, q: m - v.b, f: w.frac(m + v.a, m - v.b), x: (m + v.a) / (m - v.b) };
      },
      when: v => v.d >= 1 && Number.isInteger(v.m) && v.m >= 2 && v.q >= 1 && v.x !== v.m && Number.isInteger(v.x * 20),
      accept: (v, w) => [...new Set([w.slash(v.p, v.q), String(v.x)])],
      hint: '<p>Compute $f(@k)$ first, then apply $f$ again.</p>',
      explanation: S`$f(@k) = \frac{@k+@a}{@k-@b} = @g$. Then $f(@m) = \frac{@m+@a}{@m-@b} = @f$.`,
      slips: [[v => v.m, 'That is $f(@k)$. Put this value into $f$ once more.']]
    },
    {
      question: S`If $f(x) = x^2$ and $g(x) = x + @b$, then $(f \circ g)(@k) =$?`,
      first: { b: 1, k: 2 },
      draw: r => ({ b: r.int(1, 7), k: r.int(2, 7) }),
      work: v => ({ g: v.k + v.b, x: (v.k + v.b) ** 2 }),
      explanation: '$g(@k) = @g$. $f(@g) = @g^2 = @x$.',
      slips: [[v => v.k * v.k + v.b, 'You squared first. The inner function $g$ acts before $f$.']]
    },
    {
      question: S`A function $f$ has an inverse, and $f(@a) = @b$. What is $f^{-1}(@b)$?`,
      first: { a: 4, b: 11 },
      draw: r => ({ a: r.int(-9, 15), b: r.int(-9, 30) }),
      work: v => ({ x: v.a }),
      when: v => v.a !== v.b && v.a * v.b !== 0,
      explanation: S`$f$ takes $@a$ to $@b$. The inverse goes back from $@b$ to $@a$, so $f^{-1}(@b) = @a$.`,
      check: v => v.x === v.a,
      slips: [
        [v => 1 / v.b, S`The raised $-1$ names the inverse function. It does not mean one divided by $f$.`],
        [v => v.b, S`That is the input of the inverse here. Ask which number $f$ turned into $@b$.`]
      ]
    },
    {
      question: S`Domain of $f(x) = \frac{1}{x - @a}$:`,
      first: { a: 3 },
      draw: r => ({ a: r.int(1, 30) }),
      accept: v => [`x != ${v.a}`, `all reals except ${v.a}`, `R\\{${v.a}}`],
      explanation: S`Undefined at $x = @a$ (division by zero). Domain: $x \neq @a$.`,
      slips: [[v => `x != -${v.a}`, 'Set the denominator $x - @a$ equal to 0 and solve for $x$. Check the sign of the result.']],
      check: v => 1 / (v.a - v.a) === Infinity
    },
    {
      question: 'If $f(x) = @ax + @b$, then $f(@k) =$?',
      first: { a: 2, b: 1, k: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 12), k: r.int(2, 9) }),
      work: v => ({ x: v.a * v.k + v.b }),
      explanation: '$f(@k) = @a(@k) + @b = @x$.',
      slips: [[v => v.a * (v.k + v.b), 'Multiply $@a$ by $@k$ only. Then add $@b$.']]
    },
    {
      question: S`The domain of $f(x) = \sqrt{@a - @bx}$ is $x \le$ which number?`,
      first: { a: 15, b: 4 },
      draw: r => ({ a: r.int(3, 30), b: r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      accept: (v, w) => (String(v.x).length <= 6 ? [w.slash(v.a, v.b), String(v.x)] : [w.slash(v.a, v.b)]),
      explanation: S`$@a - @bx \ge 0$ means $@bx \le @a$, so $x \le @f$.`,
      check: v => Math.abs(v.a - v.b * v.x) < 1e-9,
      slips: [
        [v => v.b / v.a, 'You turned the fraction over. Divide both sides by the number in front of $x$.'],
        [v => v.a - v.b, S`The two numbers do not subtract. Solve $@a - @bx \ge 0$ for $x$.`]
      ]
    },
    {
      question: S`The function $f(x) = @mx @s$ has the domain $@p \le x \le @q$. What is the greatest value in its range?`,
      first: { m: -3, b: 10, p: -2, q: 4 },
      draw: r => ({ m: r.sign() * r.int(2, 6), b: r.sign() * r.int(1, 15), p: r.int(-6, 0), q: r.int(1, 8) }),
      work: (v, w) => { const e = v.m > 0 ? v.q : v.p; return { s: w.plus(v.b), e, d: v.m > 0 ? 'rises' : 'falls', n: v.m > 0 ? 'right' : 'left', l: e < 0 ? `(${e})` : String(e), x: v.m * e + v.b, y: v.m * (v.m > 0 ? v.p : v.q) + v.b }; },
      explanation: S`The line @d, so the greatest value comes from the @n end: $f(@e) = @m \cdot @l @s = @x$.`,
      slips: [
        [v => v.y, 'That is the least value. Look at the sign of the slope and take the other end.'],
        [v => v.q, S`That is the greatest input. The range holds the outputs, so put the right input into $f$.`]
      ]
    },
    {
      question: S`$f(x) = @ax @s$. What is $f^{-1}(@c)$?`,
      first: { a: 4, b: -7, x: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.sign() * r.int(1, 15), x: r.int(-6, 12) }),
      work: (v, w) => ({ s: w.plus(v.b), c: v.a * v.x + v.b, d: v.a * v.x }),
      when: v => v.x !== 0 && v.c !== v.x,
      explanation: S`Solve $@ax @s = @c$. This gives $@ax = @d$ and $x = @x$, so $f^{-1}(@c) = @x$.`,
      slips: [
        [v => v.a * v.c + v.b, S`That is $f(@c)$. The inverse asks which input gives the output $@c$.`],
        [v => (v.c + v.b) / v.a, 'Undo the added number with the opposite operation before you divide.']
      ]
    },
    {
      question: S`Piecewise function: if $f(x) = x^2$ for $x < 0$ and $f(x) = x$ for $x \geq 0$, then $f(-@k) =$?`,
      first: { k: 2 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ x: v.k * v.k }),
      explanation: S`$-@k < 0$: use the $x^2$ piece. $(-@k)^2 = @x$.`,
      slips: [[v => -v.k, 'You used the piece for $x \\geq 0$. The input is negative, so take the other piece.']]
    },
    {
      question: '$f(x) = |x|$: $f(-@k) =$?',
      first: { k: 3 },
      draw: r => ({ k: r.int(2, 40) }),
      work: v => ({ x: v.k }),
      explanation: '$|-@k| = @x$.',
      slips: [[v => -v.k, 'An absolute value is a distance from 0, so it is never negative.']]
    },
    {
      question: S`What is the smallest whole number in the domain of $f(x) = \frac{@a}{\sqrt{x - @b}}$?`,
      first: { a: 3, b: 7 },
      draw: r => ({ a: r.int(1, 12), b: r.int(2, 40) }),
      work: v => ({ x: v.b + 1 }),
      hint: S`<p>The root stands in the denominator, so it may not be 0.</p>`,
      explanation: S`The number under the root must be positive, because a denominator of 0 is not allowed. So $x \gt @b$, and the smallest whole number is $@b + 1 = @x$.`,
      slips: [
        [v => v.b, S`At $x = @b$ the denominator is 0.`],
        [v => 0, S`At $x = 0$ the number under the root is negative.`]
      ]
    },
    {
      question: S`$f(x) = @ax @s$ and $g(x) = x^2$. What is $g(f(@c)) - f(g(@c))$?`,
      first: { a: 2, b: 1, c: 3 },
      draw: r => ({ a: r.int(2, 5), b: r.sign() * r.int(1, 6), c: r.int(2, 5) }),
      work: (v, w) => { const p = v.a * v.c + v.b, q = v.c * v.c, t = v.a * q + v.b; return { s: w.plus(v.b), p, q, u: p * p, t, m: w.plus(-t), x: p * p - t }; },
      when: v => v.p > 0 && v.x !== 0,
      explanation: S`$f(@c) = @p$, so $g(f(@c)) = @p^2 = @u$. $g(@c) = @q$, so $f(g(@c)) = @a \cdot @q @s = @t$. The difference is $@u @m = @x$.`,
      slips: [
        [v => 0, 'The order matters: squaring first and squaring last give different numbers.'],
        [v => -v.x, 'You subtracted in the other order.']
      ]
    },
    {
      question: S`$f(x) = x^2 - @sx$ gives the same output for $x = @p$ and for one other input. Which input is that?`,
      first: { p: 3, x: 7 },
      draw: r => ({ p: r.int(-5, 9), x: r.int(-5, 14) }),
      work: (v, w) => ({ s: v.p + v.x, h: (v.p + v.x) / 2, l: w.plus(-v.p) }),
      when: v => v.p !== v.x && v.p !== 0 && v.x !== 0 && v.s >= 2,
      explanation: S`The parabola is symmetric about $x = @h$, half of @s. The two inputs add to @s, so the other one is $@s @l = @x$.`,
      check: v => v.x * v.x - v.s * v.x === v.p * v.p - v.s * v.p,
      slips: [
        [v => -v.p, S`That works for $x^2$ alone. The term $-@sx$ moves the axis of the parabola.`],
        [v => v.h, 'That is the axis of the parabola. The two inputs lie at equal distances from it.']
      ]
    },
    {
      question: '$f(x) = @ax - @b$. $f^{-1}(x) =$?',
      first: { a: 3, b: 1 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 12) }),
      accept: v => [`(x+${v.b})/${v.a}`],
      explanation: 'Swap $x,y$: $x = @ay - @b$. $y = (x+@b)/@a$.',
      slips: [[v => `(x-${v.b})/${v.a}`, 'The function subtracts $@b$, so the inverse has to add it back before the division.']],
      check: v => [2, 9].every(x => Math.abs(v.a * ((x + v.b) / v.a) - v.b - x) < 1e-9)
    },
    {
      question: S`$f(x) = @ax + @b$ for $x \lt @c$, and $f(x) = x^2 - @d$ for $x \ge @c$. What is $f(@c)$?`,
      first: { a: 2, b: 5, c: 3, d: 4 },
      draw: r => ({ a: r.int(2, 6), b: r.int(1, 9), c: r.int(2, 9), d: r.int(1, 12) }),
      work: v => ({ q: v.c * v.c, x: v.c * v.c - v.d, y: v.a * v.c + v.b }),
      when: v => v.x !== v.y,
      explanation: S`The second rule holds for $x \ge @c$, and that includes @c itself. So $f(@c) = @c^2 - @d = @x$.`,
      slips: [
        [v => v.y, S`The first rule stops just before @c. The sign $\ge$ shows which rule includes the point.`],
        [v => v.x + v.y, 'Only one rule applies to each input.']
      ]
    },
    {
      question: S`A function has the values $f(1) = @a$, $f(2) = @b$, $f(3) = @c$, $f(4) = @d$, and $f(5) = @e$. What is $f(f(@n))$?`,
      first: { a: 3, b: 5, c: 2, d: 1, e: 4, n: 2 },
      draw: r => ({ a: r.int(1, 5), b: r.int(1, 5), c: r.int(1, 5), d: r.int(1, 5), e: r.int(1, 5), n: r.int(1, 5) }),
      work: v => { const f = [0, v.a, v.b, v.c, v.d, v.e]; return { m: f[v.n], x: f[f[v.n]] }; },
      when: v => v.m !== v.x && v.m !== v.n,
      explanation: S`$f(@n) = @m$, so $f(f(@n)) = f(@m) = @x$.`,
      check: v => [0, v.a, v.b, v.c, v.d, v.e][v.m] === v.x,
      slips: [
        [v => v.m, S`That is $f(@n)$. Put it into $f$ once more.`],
        [v => v.m * v.m, 'Two uses of a function do not square the value. Look up the first result in the list.']
      ]
    },
    {
      question: S`A tank holds @V liters and loses @r liters per minute, so $V(t) = @V - @rt$. What is the greatest $t$ in the domain of this model, in minutes?`,
      first: { r: 15, x: 24 },
      draw: r => ({ r: 5 * r.int(1, 12), x: r.int(6, 60) }),
      work: v => ({ V: v.r * v.x }),
      explanation: S`The volume cannot be negative. The tank is empty when $@V - @rt = 0$, and that is at $t = \frac{@V}{@r} = @x$ minutes.`,
      slips: [
        [v => v.V, 'That is the volume at the start. Ask how long the water lasts.'],
        [v => v.V - v.r, 'That is the volume after one minute.']
      ]
    },
    {
      question: S`$g(x) = x + @a$, and $f(g(x)) = @bx + @c$. What is $f(@d)$?`,
      first: { a: 2, b: 3, c: 10, y: 5 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 6), c: r.int(1, 20), y: r.int(1, 9) }),
      work: v => ({ d: v.y + v.a, x: v.b * v.y + v.c }),
      explanation: S`$g(x) = @d$ when $x = @d - @a = @y$. So $f(@d) = f(g(@y)) = @b \cdot @y + @c = @x$.`,
      slips: [
        [v => v.b * v.d + v.c, S`That is $f(g(@d))$. First find the $x$ for which $g(x) = @d$.`],
        [v => v.b * (v.d + v.a) + v.c, S`You added @a. Go backward through $g$, so subtract it.`]
      ]
    },
    {
      question: S`$f$ is an odd function with $f(@a) = @b$ and $f(@c) = @d$. What is $f(-@a) + f(@c)$?`,
      first: { a: 2, b: 7, c: 5, d: 12 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 20), c: r.int(1, 9), d: r.int(2, 30) }),
      work: v => ({ x: v.d - v.b }),
      when: v => v.a !== v.c && v.b !== v.d,
      explanation: S`$f(-@a) = -f(@a) = -@b$, so the sum is $-@b + @d = @x$.`,
      slips: [
        [v => v.b + v.d, S`That would be right for an even function. An odd function changes the sign: $f(-@a) = -f(@a)$.`],
        [v => v.b - v.d, S`Only $f(-@a)$ changes its sign. The other value stays as it is.`]
      ]
    },
    {
      question: S`How many whole numbers are in the domain of $f(x) = \sqrt{@a - x} + \sqrt{x - @b}$?`,
      first: { b: 3, n: 8 },
      draw: r => ({ b: r.int(1, 20), n: r.int(3, 25) }),
      work: v => ({ a: v.b + v.n, x: v.n + 1 }),
      explanation: S`The roots need $x \le @a$ and $x \ge @b$. The whole numbers from @b to @a fit, and there are $@a - @b + 1 = @x$ of them.`,
      slips: [
        [v => v.n, 'Both ends belong to the domain, because the root of 0 exists. Count them too.'],
        [v => v.n - 1, 'You left out both ends. The root of 0 exists, so they belong to the domain.']
      ]
    },
    {
      question: S`$f(x) = \sqrt{x + @a}$ and $g(x) = x - @b$. The domain of $f(g(x))$ is $x \ge$ which number?`,
      first: { a: 3, b: 10 },
      draw: r => ({ a: r.int(1, 12), b: r.int(2, 30) }),
      work: (v, w) => ({ s: w.plus(v.a - v.b), x: v.b - v.a }),
      when: v => v.x !== 0,
      explanation: S`$f(g(x)) = \sqrt{(x - @b) + @a} = \sqrt{x @s}$. The number under the root must not be negative, so $x \ge @b - @a$, which is $@x$.`,
      check: v => v.x - v.b + v.a === 0,
      slips: [
        [v => -v.a, S`That is the domain of $f$ alone. Here the input first passes through $g$.`],
        [v => v.b + v.a, S`You added the two numbers. Solve $x - @b + @a \ge 0$.`]
      ]
    },
    {
      question: S`$f(x) = x^2 - @a$ has the domain $x \ge 0$. What is $f^{-1}(@b)$?`,
      first: { a: 5, x: 4 },
      draw: r => ({ a: r.int(1, 30), x: r.int(2, 14) }),
      work: v => ({ b: v.x * v.x - v.a, q: v.x * v.x }),
      when: v => v.b > 0 && v.b !== v.x,
      hint: S`<p>The restriction $x \ge 0$ decides the sign of the root.</p>`,
      explanation: S`Solve $x^2 - @a = @b$. This gives $x^2 = @q$, and with $x \ge 0$ the answer is $x = @x$.`,
      slips: [
        [v => v.b * v.b - v.a, S`That is $f(@b)$. The inverse asks which input gives @b.`],
        [v => v.q, 'That is the square of the answer. Take the square root.']
      ]
    },
    {
      question: S`A shop can lower a price $x$ in two ways: $f(x) = @mx$ takes off @p%, and $g(x) = x - @c$ takes off @c dollars. By how many dollars is $f(g(x))$ larger than $g(f(x))$?`,
      first: { p: 20, c: 15 },
      draw: r => ({ p: 5 * r.int(2, 10), c: 5 * r.int(1, 12) }),
      work: (v, w) => { const m = w.round(1 - v.p / 100, 2); return { m, d: w.round(m * v.c, 2), x: w.round(v.c - m * v.c, 2) }; },
      when: v => v.x !== 1 && v.d !== 1,
      explanation: S`$f(g(x)) = @m(x - @c) = @mx - @d$, and $g(f(x)) = @mx - @c$. The difference is $@c - @d = @x$ dollars, whatever the price is.`,
      slips: [
        [v => 0, 'The order matters. In one case the percentage also shrinks the discount in dollars.'],
        [v => v.d, S`That is what is left of the @c dollars. The question asks for the difference of the two prices.`]
      ]
    },
    {
      question: 'A taxi fare is $F(d) = @f + @rd$ for $d$ km, and the distance after $t$ minutes is $d(t) = @st$. Find $t$ when the fare reaches @n.',
      first: { f: 4, r: 2.5, s: 0.6, x: 12 },
      draw: r => ({ f: r.int(3, 9), r: r.pick([1.5, 2, 2.5, 3]), s: r.pick([0.4, 0.5, 0.6, 0.8]), x: r.int(5, 30) }),
      work: (v, w) => ({ q: w.round(v.r * v.s, 3), p: w.round(v.r * v.s * v.x, 3), n: w.round(v.f + v.r * v.s * v.x, 3), d: w.round(v.s * v.x, 3) }),
      when: v => v.q !== 1 && Number.isInteger(v.n),
      hint: '<p>Compose the functions, then solve.</p>',
      explanation: '$F(d(t)) = @f + @qt = @n$ gives $@qt = @p$, so $t = @x$ minutes.',
      slips: [[v => v.d, 'That is the distance in km. The question asks for the time, so use $d(t) = @st$.']]
    }
  ];

  numbers['precalculus::graph-transformations'] = [
    {
      question: 'The vertex of $y = (x-@h)^2 + @k$ is at what point? Write as (x,y):',
      first: { h: 2, k: 5 },
      draw: r => ({ h: r.int(1, 12), k: r.int(1, 12) }),
      accept: v => [`(${v.h},${v.k})`, `(${v.h}, ${v.k})`],
      explanation: '$h=@h, k=@k$. Vertex: $(@h,@k)$.',
      slips: [[v => `(-${v.h},${v.k})`, 'The form is $(x - h)^2$, so the graph moves to the right when a number is subtracted. Check the sign of the first coordinate.']],
      check: v => (v.h - v.h) ** 2 + v.k === v.k
    },
    {
      question: 'If $f(x)$ passes through $(@p,@q)$, what point is on $y = f(x) + @k$?',
      first: { p: 3, q: 8, k: 4 },
      draw: r => ({ p: r.int(1, 9), q: r.int(1, 9), k: r.int(2, 9) }),
      work: v => ({ s: v.q + v.k }),
      accept: v => [`(${v.p},${v.s})`, `(${v.p}, ${v.s})`],
      explanation: 'Vertical shift up @k: $(@p, @q+@k) = (@p, @s)$.',
      slips: [[(v) => `(${v.p + v.k},${v.q})`, 'The number is added to the output, not to the input. Change the second coordinate.']],
      check: v => v.q + v.k === v.s
    },
    {
      question: 'What is the vertex of $y = |x + @a| - @b$? Write as (x,y):',
      first: { a: 4, b: 2 },
      draw: r => ({ a: r.int(1, 12), b: r.int(1, 12) }),
      accept: v => [`(-${v.a},-${v.b})`, `(-${v.a}, -${v.b})`],
      explanation: '$|x+@a| = |x-(-@a)|$: shift left @a, down @b. Vertex: $(-@a, -@b)$.',
      slips: [[v => `(${v.a},-${v.b})`, 'The absolute value is 0 when $x + @a = 0$. Solve that for the first coordinate.']],
      check: v => Math.abs(-v.a + v.a) - v.b === -v.b
    },
    {
      question: 'Describe: $y = -@a(x-@h)^2 + @k$. What is the maximum value of this function?',
      first: { a: 3, h: 1, k: 7 },
      draw: r => ({ a: r.int(2, 9), h: r.int(1, 9), k: r.int(2, 20) }),
      work: v => ({ x: v.k }),
      explanation: 'Opens down ($a=-@a$), vertex at $(@h,@k)$. Maximum value = @x.',
      slips: [[v => v.h, 'That is the input where the maximum occurs. The maximum value is the output there.']],
      check: v => -v.a * (v.h - v.h) ** 2 + v.k === v.x && -v.a + v.k < v.x
    },
    {
      question: 'The point $(@p, @q)$ lies on $y = f(x)$. Which output does $y = @af(x)$ have at $x = @p$?',
      first: { p: 6, q: -1, a: 4 },
      draw: r => ({ p: r.int(2, 9), q: r.sign() * r.int(1, 9), a: r.int(2, 9) }),
      work: v => ({ x: v.a * v.q }),
      hint: '<p>The factor @a multiplies outputs and leaves inputs alone.</p>',
      explanation: S`$@af(@p) = @a \cdot (@q) = @x$.`,
      slips: [[v => v.q, 'That is the old output $f(@p)$. The new function multiplies it by $@a$.']]
    },
    {
      question: 'An odd function satisfies $f(@k) = @m$. What is $f(-@k)$?',
      first: { k: 3, m: -7 },
      draw: r => ({ k: r.int(2, 9), m: r.sign() * r.int(2, 15) }),
      work: v => ({ x: -v.m }),
      hint: '<p>An odd graph is unchanged by a half turn about the origin.</p>',
      explanation: '$f(-x) = -f(x)$ gives $f(-@k) = -f(@k) = @x$.',
      slips: [[v => v.m, 'That rule holds for an even function. An odd function changes the sign of the output.']],
      check: v => v.x + v.m === 0
    },
    {
      question: 'The drug level $c(t)$ of one patient peaks at $t = @p$ hours. A second patient takes the same dose later and has the level $c(t - @d)$. At what $t$, in hours, does the second level peak?',
      first: { p: 5, d: 1.5 },
      draw: r => ({ p: r.int(2, 8), d: r.pick([0.5, 1.5, 2, 2.5, 3]) }),
      work: (v, w) => ({ x: w.round(v.p + v.d, 1) }),
      hint: '<p>Ask which $t$ makes the input of $c$ equal to @p.</p>',
      explanation: '$t - @d = @p$ gives $t = @x$. The graph moves @d to the right.',
      slips: [[v => v.p - v.d, 'A dose taken later gives a later peak. Solve $t - @d = @p$ for $t$.']],
      check: v => Math.abs(v.x - v.d - v.p) < 1e-9
    },
    {
      question: 'The graph of $f$ crosses the $x$-axis only at $x = @n$. Where does the graph of $y = f(@ax)$ cross it?',
      first: { a: 4, x: 2 },
      draw: r => ({ a: r.int(2, 6), x: r.int(2, 9) }),
      work: v => ({ n: v.a * v.x }),
      hint: '<p>The input $@ax$ must equal @n.</p>',
      explanation: '$@ax = @n$ gives $x = @x$. The factor @a inside divides every $x$-coordinate by @a.',
      slips: [[v => v.n * v.a, 'A factor inside the brackets compresses the graph. Solve $@ax = @n$.']],
      check: v => v.a * v.x === v.n
    },
    {
      question: S`A garage charges $C(t)$ dollars for $t$ hours, and @t hours cost @c dollars. The new price is $N(t) = @m\,C(t) + @b$. What do @t hours cost now, in dollars?`,
      first: { t: 3, c: 15, m: 1.2, b: 2 },
      draw: r => ({ t: r.int(2, 6), c: 5 * r.int(2, 8), m: r.pick([1.1, 1.2, 1.4, 1.5]), b: r.int(1, 5) }),
      work: (v, w) => ({ x: w.round(v.m * v.c + v.b, 2) }),
      hint: '<p>Scale the old output first, then add.</p>',
      explanation: S`$@m \cdot @c + @b = @x$. The stretch acts before the shift.`,
      slips: [[(v, w) => w.round(v.m * (v.c + v.b), 2), 'The factor $@m$ multiplies the old price only. Add $@b$ after that.']]
    },
    {
      question: 'How many units to the right must the graph of $y = f(@ax)$ move to become the graph of $y = f(@ax - @b)$?',
      first: { a: 3, x: 4 },
      draw: r => ({ a: r.int(2, 6), x: r.int(2, 9) }),
      work: v => ({ b: v.a * v.x }),
      hint: '<p>Factor @a out of the input.</p>',
      explanation: '$@ax - @b = @a(x - @x)$, so the shift is @x.',
      slips: [[v => v.b, 'Write the input as $@a$ times a bracket first. The number inside that bracket is the shift.']],
      check: v => [1, 5].every(t => v.a * t - v.b === v.a * (t - v.x))
    },
    {
      question: 'The graph of $y = x^2$ is raised by @b and then stretched vertically by a factor of @a. What is the $y$-intercept of the result?',
      first: { b: 1, a: 3 },
      draw: r => ({ b: r.int(1, 9), a: r.int(2, 9) }),
      work: v => ({ x: v.a * v.b }),
      hint: '<p>Apply the changes in the stated order.</p>',
      explanation: S`The result is $@a(x^2 + @b) = @ax^2 + @x$, which meets the $y$-axis at @x. The other order gives $@ax^2 + @b$.`,
      slips: [[v => v.b, 'You stretched before you raised. The stretch comes second, so it multiplies the raised graph.']],
      check: v => v.a * (0 + v.b) === v.x
    },
    {
      question: S`The graph of $y = \sqrt{x}$ is stretched vertically by a factor of @a, reflected across the $x$-axis, and raised by @b. At which $x$ does the result cross the $x$-axis?`,
      first: { a: 3, q: 4 },
      draw: r => ({ a: r.int(2, 6), q: r.int(2, 9) }),
      work: v => ({ b: v.a * v.q, x: v.q * v.q }),
      hint: '<p>Write the formula, then set it equal to 0.</p>',
      explanation: S`$-@a\sqrt{x} + @b = 0$ gives $\sqrt{x} = @q$, so $x = @x$.`,
      slips: [[v => v.q, 'That is the value of $\\sqrt{x}$. Square it to find $x$.']]
    },
    {
      question: 'The parabola $y = a(x - @h)^2 + @k$ passes through $(@p, @q)$. Find $a$.',
      first: { h: 2, d: 3, k: 9, x: -2 },
      draw: r => ({ h: r.int(1, 5), d: r.int(2, 4), k: r.int(2, 12), x: -r.int(2, 5) }),
      work: v => ({ p: v.h + v.d, s: v.d * v.d, q: v.x * v.d * v.d + v.k }),
      when: v => v.q !== 0,
      hint: '<p>Substitute the point.</p>',
      explanation: S`$@sa + @k = @q$ gives $a = @x$. The sign shows that the parabola opens downward.`,
      slips: [[v => (v.q - v.k) / v.d, 'The bracket is squared. Square the difference of the $x$ values before you divide.']]
    },
    {
      question: S`The domain of $f$ is $-@p \le x \le @q$. What is the largest $x$ in the domain of $y = f(@c - x)$?`,
      first: { p: 2, q: 10, c: 4 },
      draw: r => ({ p: r.int(1, 6), q: r.int(7, 15), c: r.int(1, 6) }),
      work: v => ({ x: v.c + v.p }),
      when: v => v.q - v.c !== v.x,
      hint: '<p>The input $@c - x$ must stay from $-@p$ to $@q$.</p>',
      explanation: S`$@c - x \ge -@p$ gives $x \le @x$, and $@c - x \le @q$ limits $x$ from below. The largest value is $@c + @p = @x$.`,
      slips: [[v => v.q - v.c, 'The minus sign reverses the direction. The largest $x$ makes the input $@c - x$ as small as it may be.']],
      check: v => v.c - v.x === -v.p
    },
    {
      question: 'A pulse has shape $y = f(t)$ with its peak at $t = @p$ s and height @h. For $g(t) = @a f(@bt - @c) - @d$, at what time in seconds does the peak of $g$ occur?',
      first: { p: 2, h: 5, a: 3, b: 2, d: 4, x: 4 },
      draw: r => ({ p: r.int(1, 8), h: r.int(2, 9), a: r.int(2, 5), b: r.int(2, 4), d: r.int(1, 9), x: r.int(2, 9) }),
      work: v => ({ c: v.b * v.x - v.p }),
      when: v => v.c >= 1,
      hint: '<p>Ask which $t$ makes the input of $f$ equal to @p.</p>',
      explanation: '$@bt - @c = @p$ gives $t = @x$. The compression and shift act on $t$ through this equation.',
      slips: [[v => v.p, 'That is the peak time of $f$. Set the input $@bt - @c$ equal to it and solve for $t$.']],
      check: v => v.b * v.x - v.c === v.p
    }
  ];

  numbers['precalculus::average-rate-difference-quotient'] = [
    {
      question: 'Find the average rate of change of $f(x) = x^3$ from @a to @b.',
      first: { a: 1, n: 2 },
      draw: r => ({ a: r.int(1, 4), n: r.int(2, 4) }),
      work: v => { const b = v.a + v.n, p = v.a ** 3, q = b ** 3; return { b, p, q, d: q - p, x: (q - p) / v.n }; },
      explanation: S`$\frac{@q - @p}{@b - @a} = @x$.`,
      slips: [[v => v.d, 'That is the change of the output. Divide it by the change of the input.']]
    },
    {
      question: 'A table gives $f(@a) = @p$ and $f(@b) = @q$. Find the average rate of change.',
      first: { a: 2, n: 6, p: 11, x: -3 },
      draw: r => ({ a: r.int(1, 5), n: r.int(2, 6), p: r.int(1, 15), x: r.sign() * r.int(2, 6) }),
      work: v => ({ b: v.a + v.n, d: v.n * v.x, q: v.p + v.n * v.x }),
      explanation: S`$\frac{@d}{@n} = @x$.`,
      slips: [[v => -v.x, 'Subtract in the same order on top and bottom. Start both differences from the later entry.']],
      check: v => (v.q - v.p) / (v.b - v.a) === v.x
    },
    {
      question: S`Find $\lfloor -@n.@d \rfloor$.`,
      first: { n: 6, d: 2 },
      draw: r => ({ n: r.int(1, 20), d: r.int(1, 9) }),
      work: v => ({ x: -(v.n + 1), m: -v.n }),
      explanation: 'The greatest integer not above $-@n.@d$ is $@x$.',
      slips: [[v => v.m, 'The floor rounds down. For a negative number, down means farther from 0.']],
      check: v => Math.floor(-Number(`${v.n}.${v.d}`)) === v.x
    },
    {
      question: S`Let $g(x) = @ax + @b$ for $x < @c$ and $g(x) = x^2$ for $x \geq @c$. Find $g(@c)$.`,
      first: { a: 2, b: 1, c: 3 },
      draw: r => ({ a: r.int(2, 6), b: r.int(1, 9), c: r.int(2, 9) }),
      work: v => ({ x: v.c * v.c }),
      when: v => v.a * v.c + v.b !== v.c * v.c,
      explanation: 'The second condition includes @c, so $g(@c) = @c^2 = @x$.',
      slips: [[v => v.a * v.c + v.b, 'That piece is only for inputs below $@c$. Check which condition includes the input $@c$.']]
    },
    {
      question: 'Evaluate the difference quotient of $f(x) = x^2$ at $x = @a$ with $h = @h$.',
      first: { a: 5, h: 0.1 },
      draw: r => ({ a: r.int(2, 12), h: r.pick([0.1, 0.2, 0.5, 0.01]) }),
      work: (v, w) => ({ x: w.round(2 * v.a + v.h, 2) }),
      explanation: S`$2 \cdot @a + @h = @x$.`,
      slips: [[v => 2 * v.a, 'That is the value that the quotient approaches as $h$ shrinks. Here $h$ is $@h$, so it stays in the result.']]
    },
    {
      question: 'A parking garage charges @r dollars per started hour. What is the fee for @h hours @m minutes, in dollars?',
      first: { r: 4, h: 3, m: 5 },
      draw: r => ({ r: r.int(2, 8), h: r.int(2, 9), m: 5 * r.int(1, 11) }),
      work: v => ({ n: v.h + 1, x: v.r * (v.h + 1) }),
      explanation: S`@n hours have started: $@r \cdot @n = @x$.`,
      slips: [[v => v.r * v.h, 'The extra minutes start one more hour, and a started hour costs the full price.']]
    },
    {
      question: 'A ball has height $h(t) = @vt - 5t^2$ meters. Find its average velocity from $t = @a$ to $t = @b$, in m/s.',
      first: { v: 30, a: 1, b: 4 },
      draw: r => { const a = r.int(1, 3); return { v: 5 * r.int(5, 10), a, b: a + r.int(1, 3) }; },
      work: v => { const p = v.v * v.a - 5 * v.a * v.a, q = v.v * v.b - 5 * v.b * v.b; return { p, q, n: v.b - v.a, x: (q - p) / (v.b - v.a) }; },
      when: v => v.q > 0 && v.x > 0 && v.n > 1,
      explanation: S`$\frac{@q - @p}{@n} = @x$.`,
      slips: [[v => v.q - v.p, 'That is the change in height. Divide it by the time that passed.']]
    },
    {
      question: S`The function $f(x) = x^2 - @bx$ increases for $x \geq c$. Find the smallest such $c$.`,
      first: { x: 4 },
      draw: r => ({ x: r.int(2, 20) }),
      work: v => ({ b: 2 * v.x }),
      explanation: S`The vertex is where the graph turns: $\frac{@b}{2} = @x$.`,
      slips: [[v => v.b, 'The graph turns at the vertex, which lies halfway between the two zeros.']]
    },
    {
      question: 'For which $b > @a$ is the average rate of change of $x^2$ from @a to $b$ equal to @m?',
      first: { a: 1, x: 11 },
      draw: r => ({ a: r.int(1, 5), x: r.int(6, 20) }),
      work: v => ({ m: v.a + v.x }),
      explanation: S`The rate is $\frac{b^2 - @a^2}{b - @a} = b + @a$. So $b = @m - @a = @x$.`,
      slips: [[v => v.m, 'That is the rate. The rate equals $b + @a$, so solve for $b$.']]
    },
    {
      question: S`Evaluate $\frac{f(x+h)-f(x)}{h}$ for $f(x) = \sqrt{x}$ at $x = @a$, $h = @h$, to 3 decimal places.`,
      first: { p: 4, q: 5 },
      draw: r => { const p = r.int(2, 8); return { p, q: p + r.int(1, 5) }; },
      work: (v, w) => ({ a: v.p * v.p, b: v.q * v.q, h: v.q * v.q - v.p * v.p, s: v.p + v.q, x: w.round(1 / (v.p + v.q), 3) }),
      hint: '<p>Find f(@b) and f(@a) first.</p>',
      explanation: S`$\frac{@q - @p}{@h} = \frac{1}{@s} \approx @x$.`,
      slips: [[v => v.q - v.p, 'That is the change of $f$. Divide it by $h = @h$.']]
    },
    {
      question: S`Let $p(x) = @mx + k$ for $x \leq @b$ and $p(x) = x^2 + @c$ for $x > @b$. Find $k$ so the graph has no jump.`,
      first: { m: 3, b: 2, c: 5 },
      draw: r => ({ m: r.int(2, 6), b: r.int(2, 5), c: r.int(1, 12) }),
      work: v => ({ p: v.m * v.b, q: v.b * v.b + v.c, x: v.b * v.b + v.c - v.m * v.b }),
      when: v => v.x > 0,
      explanation: 'The pieces must agree at @b: $@p + k = @q$, so $k = @x$.',
      slips: [[v => v.q, 'That is the height of the second piece at the joint. The first piece also has the term $@mx$ there.']]
    },
    {
      question: 'You drive @d km at @u km/h and another @d km at @w km/h. Find your average speed in km/h.',
      first: { d: 60, u: 40, w: 60 },
      draw: r => { const [u, w] = r.pick([[40, 60], [30, 60], [20, 30], [60, 90], [45, 90], [40, 120], [60, 120], [30, 70]]); return { d: r.pick([60, 90, 120, 180, 240, 360]), u, w }; },
      work: (v, w) => ({ s: 2 * v.d, t: w.round(v.d / v.u + v.d / v.w, 6), x: w.round(2 * v.u * v.w / (v.u + v.w), 2) }),
      when: v => Number.isInteger(v.t * 4) && Number.isInteger(v.x),
      explanation: S`Total distance over total time: $\frac{@s}{@t} = @x$. Averaging the two speeds is wrong because the times differ.`,
      slips: [[v => (v.u + v.w) / 2, 'You averaged the two speeds. The slower part takes more time, so divide the total distance by the total time.']]
    }
  ];

  numbers['precalculus::exponentials-logarithms'] = [
    {
      question: S`$\log_@b(@n) =$?`,
      first: { b: 5, x: 2 },
      draw: r => ({ b: r.int(2, 9), x: r.int(2, 5) }),
      work: v => ({ n: v.b ** v.x }),
      when: v => v.n <= 1000 && v.n / v.b !== v.x,
      explanation: S`$@b^@x = @n$, so $\log_@b(@n) = @x$.`,
      slips: [[v => v.n / v.b, 'A logarithm asks for an exponent. Find the power of $@b$ that gives $@n$.']]
    },
    {
      question: 'Solve: $@b^x = @n$. $x =$?',
      first: { b: 2, x: 5 },
      draw: r => ({ b: r.int(2, 7), x: r.int(2, 7) }),
      work: v => ({ n: v.b ** v.x }),
      when: v => v.n <= 1024 && v.x !== v.b,
      explanation: '$@n = @b^@x$, so $x = @x$.',
      slips: [[v => v.n / v.b, 'The unknown is an exponent, so a single division does not reach it. Count how many factors of $@b$ make $@n$.']]
    },
    {
      question: S`Express $\log_@s(@m)$ as a fraction:`,
      first: { a: 2, p: 1, q: 3 },
      draw: r => ({ a: r.int(2, 6), p: r.int(1, 3), q: r.int(2, 6) }),
      work: (v, w) => ({ n: v.a ** v.q, s: v.a ** v.q < 10 ? String(v.a ** v.q) : `{${v.a ** v.q}}`, m: v.a ** v.p, g: w.gcd(v.p, v.q), f: w.frac(v.p, v.q), x: v.p / v.q }),
      when: v => v.g === 1 && v.p < v.q && v.n <= 1024,
      accept: (v, w) => [w.slash(v.p, v.q)],
      explanation: S`$@n^{@f} = @m$, so $\log_{@n}(@m) = @f$.`,
      slips: [[(v, w) => w.slash(v.q, v.p), 'That is the logarithm the other way around. Find the power of $@n$ that gives $@m$.']],
      check: v => Math.abs(v.n ** (v.p / v.q) - v.m) < 1e-9
    },
    {
      question: S`Expand: $\log_@b(@mx^@n)$ using log properties. What is the result?`,
      first: { b: 2, k: 3, n: 3 },
      draw: r => ({ b: r.pick([2, 3, 5]), k: r.int(2, 4), n: r.int(2, 7) }),
      work: v => ({ m: v.b ** v.k }),
      when: v => v.m <= 125,
      accept: v => [`${v.k}+${v.n}log${v.b}(x)`, `${v.k}+${v.n}log_${v.b}(x)`, `${v.k}+${v.n}log${v.b}x`, `${v.k}+${v.n}log_${v.b}x`],
      explanation: S`$\log_@b(@m) + \log_@b(x^@n) = @k + @n\log_@b(x)$.`,
      slips: [[v => `${v.m}+${v.n}log${v.b}(x)`, 'The first term is the logarithm of $@m$. Find the power of $@b$ that gives $@m$.']],
      check: v => [2, 7].every(x => Math.abs(Math.log(v.m * x ** v.n) / Math.log(v.b) - v.k - v.n * Math.log(x) / Math.log(v.b)) < 1e-9)
    },
    {
      question: S`Half-life formula: $N(t) = N_0 \cdot (1/2)^{t/h}$. If $h = @h$ years, fraction remaining after @t years:`,
      first: { h: 5, k: 3 },
      draw: r => ({ h: r.int(2, 12), k: r.int(3, 6) }),
      work: v => ({ t: v.h * v.k, d: 2 ** v.k }),
      accept: v => [`1/${v.d}`, String(1 / v.d)],
      explanation: S`$(1/2)^{@t/@h} = (1/2)^@k = 1/@d$.`,
      slips: [[v => `1/${2 * v.k}`, 'Each half-life halves what is left. Multiply the halves together instead of adding them.']],
      check: v => Math.abs(0.5 ** (v.t / v.h) - 1 / v.d) < 1e-12
    },
    {
      question: S`$\log_b x = @a$ and $\log_b y = @c$. What is $\log_b(xy)$?`,
      first: { a: 2.5, c: 1.3 },
      draw: r => ({ a: r.int(5, 49) / 10, c: r.int(5, 49) / 10 }),
      work: (v, w) => ({ x: w.round(v.a + v.c, 1) }),
      when: v => v.a !== v.c,
      explanation: S`$\log_b(xy) = \log_b x + \log_b y = @a + @c = @x$.`,
      slips: [
        [v => v.a * v.c, 'You multiplied the logarithms. A product inside becomes a sum outside.'],
        [v => v.a - v.c, 'A difference belongs to a quotient. A product becomes a sum.']
      ]
    },
    {
      question: S`$\log_b x = @a$ and $\log_b y = @c$. What is $\log_b \frac{x^@n}{y}$?`,
      first: { a: 4, c: 5, n: 3 },
      draw: r => ({ a: r.int(2, 9), c: r.int(1, 12), n: r.int(2, 5) }),
      work: v => ({ p: v.n * v.a, x: v.n * v.a - v.c }),
      when: v => v.x !== 0,
      explanation: S`$\log_b \frac{x^@n}{y} = @n\log_b x - \log_b y = @n \cdot @a - @c = @x$.`,
      slips: [
        [v => v.a ** v.n - v.c, S`The exponent moves in front of the logarithm as a factor. Multiply by @n.`],
        [v => v.p + v.c, 'Dividing inside the logarithm means subtracting outside.']
      ]
    },
    {
      question: S`$\log_{10}(@n) =$?`,
      first: { x: 2 },
      draw: r => ({ x: r.int(2, 7) }),
      work: v => ({ n: 10 ** v.x }),
      explanation: S`$10^@x = @n$. $\log_{10}(@n) = @x$.`,
      slips: [[v => v.n / 10, 'A logarithm asks for the exponent on 10. Count the zeros of $@n$.']]
    },
    {
      question: 'Continuous compounding: $A = Pe^{rt}$. If $P = @p, r = @r, t = @t$:',
      first: { p: 1000, r: 0.05, t: 10 },
      draw: r => ({ p: r.pick([500, 1000, 2000, 2500, 5000]), r: r.pick([0.02, 0.03, 0.04, 0.05, 0.06]), t: r.pick([5, 8, 10, 12, 15, 20]) }),
      when: v => Math.abs(v.r * v.t - 1) > 1e-9,
      work: (v, w) => { const a = v.p * Math.exp(v.r * v.t); return { e: w.round(v.r * v.t, 4), x: w.round(a, 2), m: w.round(a, 1), n: w.round(a) }; },
      accept: v => [v.x, v.m, v.n],
      explanation: S`$@p e^{@e} \approx @x$.`,
      slips: [[(v, w) => w.round(v.p * (1 + v.r * v.t), 2), 'That is simple interest. Here the exponent $rt$ sits on $e$.']],
      check: v => Math.abs(v.p * Math.exp(v.r * v.t) - v.x) <= 0.005001
    },
    {
      question: S`How many digits does the number $2^{@n}$ have? Use $\log_{10} 2 \approx 0.301$.`,
      first: { n: 50 },
      draw: r => ({ n: r.int(15, 300) }),
      work: (v, w) => { const e = v.n * 0.301; return { e: w.round(e, 2), l: Math.floor(e), x: Math.floor(e) + 1 }; },
      when: v => v.e - v.l > 0.03 && v.e - v.l < 0.97,
      hint: S`<p>Find the power of 10 that equals the number.</p>`,
      explanation: S`$@n \cdot 0.301 \approx @e$, so $2^{@n} \approx 10^{@e}$. A number between $10^{@l}$ and $10^{@x}$ has $@l + 1 = @x$ digits.`,
      slips: [
        [v => v.l, S`$10^2 = 100$ already has 3 digits. A power of ten has one digit more than its exponent.`],
        [v => v.n, 'That would be the number of digits in base 2, less one. Change to powers of ten.']
      ]
    },
    {
      question: 'A bank pays @p% interest per year and adds it @n times a year in equal parts. By which factor does the money grow each time?',
      first: { p: 6, n: 12 },
      draw: r => ({ p: r.int(2, 12), n: r.pick([2, 4, 12]) }),
      work: (v, w) => ({ q: w.round(v.p / v.n, 4), x: w.round(1 + v.p / v.n / 100, 6) }),
      when: v => String(v.x).length <= 6 && v.x !== 1.01,
      explanation: S`Each time the bank adds $\frac{@p}{@n} = @q$ percent. The factor is $1 + \frac{@q}{100} = @x$.`,
      slips: [
        [v => 1 + v.p / 100, S`That is the factor for the whole rate at once. Divide the rate by @n.`],
        [v => v.p / v.n / 100, 'That is the part that is added. The money itself stays, so add 1.']
      ]
    },
    {
      question: S`$\log_@b(@n) =$?`,
      first: { b: 4, x: 3 },
      draw: r => ({ b: r.int(2, 6), x: r.int(3, 6) }),
      work: v => ({ n: v.b ** v.x }),
      when: v => v.n <= 1296,
      explanation: S`$@b^@x = @n$, so $\log_@b(@n) = @x$.`,
      slips: [[v => v.n / v.b, 'You divided $@n$ by $@b$. Count how many factors of $@b$ multiply to $@n$.']]
    },
    {
      question: S`Natural log: $\ln(e^{-@k}) =$?`,
      first: { k: 2 },
      draw: r => ({ k: r.int(2, 20) }),
      work: v => ({ x: -v.k }),
      explanation: S`$\ln(e^{-@k}) = @x$.`,
      slips: [[v => v.k, 'The logarithm returns the whole exponent, with its sign.']]
    },
    {
      question: S`$\log_@b @n$ lies between two whole numbers that follow each other. What is the smaller one?`,
      first: { b: 2, x: 6, k: 26 },
      draw: r => { const b = r.pick([2, 3, 5]); const x = r.int(2, b === 2 ? 9 : b === 3 ? 6 : 4); return { b, x, k: r.int(1, b ** (x + 1) - b ** x - 1) }; },
      work: v => ({ n: v.b ** v.x + v.k, l: v.b ** v.x, h: v.b ** (v.x + 1), y: v.x + 1 }),
      when: v => v.n - v.l > 1 && v.h - v.n > 1,
      explanation: S`$@b^{@x} = @l$ and $@b^{@y} = @h$. The number @n lies between them, so its logarithm lies between @x and @y.`,
      check: v => v.b ** v.x < v.n && v.n < v.b ** (v.x + 1),
      slips: [
        [v => v.y, S`$@b^{@y}$ is already larger than @n. The question asks for the smaller whole number.`],
        [v => Math.floor(v.n / v.b), S`You divided. The logarithm asks for the exponent of @b that gives @n.`]
      ]
    },
    {
      question: 'Solve: $@b^{x+@c} = @n$. $x =$?',
      first: { b: 2, c: 1, x: 3 },
      draw: r => ({ b: r.int(2, 5), c: r.int(1, 4), x: r.int(1, 6) }),
      work: v => ({ k: v.x + v.c, n: v.b ** (v.x + v.c) }),
      when: v => v.n <= 1024,
      explanation: '$@b^{x+@c} = @b^{@k}$. $x + @c = @k$. $x = @x$.',
      slips: [[v => v.k, 'That is the whole exponent $x + @c$. One subtraction is left.']]
    },
    {
      question: S`$e^{\ln @a + \ln @b} =$?`,
      first: { a: 4, b: 9 },
      draw: r => ({ a: r.int(2, 15), b: r.int(2, 15) }),
      work: v => ({ x: v.a * v.b }),
      when: v => v.a !== v.b && v.x !== v.a + v.b,
      explanation: S`$\ln @a + \ln @b = \ln(@a \cdot @b) = \ln @x$, and $e^{\ln @x} = @x$.`,
      slips: [
        [v => v.a + v.b, 'The sum of two logarithms is the logarithm of the product.'],
        [v => Math.log(v.a * v.b), 'That is the exponent. The question asks for the whole power.']
      ]
    },
    {
      question: S`Solve: $\log_x(@n) = @k$. $x =$?`,
      first: { k: 3, x: 4 },
      draw: r => ({ k: r.int(2, 4), x: r.int(2, 12) }),
      work: v => ({ n: v.x ** v.k }),
      when: v => v.n <= 1728 && v.n / v.k !== v.x,
      explanation: '$x^@k = @n$. $x = @x$.',
      slips: [[(v, w) => w.round(v.n / v.k, 4), 'The base $x$ is raised to the power $@k$. Take a root instead of dividing.']]
    },
    {
      question: 'A machine loses @p% of its value each year. It costs @V dollars now. What is it worth after 2 years, in dollars?',
      first: { p: 20, k: 45 },
      draw: r => ({ p: 10 * r.int(1, 5), k: r.int(8, 90) }),
      work: (v, w) => { const m = w.round(1 - v.p / 100, 1); const V = 100 * v.k; return { m, V, y: w.round(V * m, 2), x: w.round(V * m * m, 2) }; },
      explanation: S`Each year leaves the factor $1 - \frac{@p}{100} = @m$. After 2 years the value is $@V \cdot @m^2 = @x$ dollars.`,
      slips: [
        [v => v.V * (1 - 2 * v.p / 100), 'In the second year the loss is counted from the smaller value. Use the factor twice.'],
        [v => v.y, 'That is the value after one year.']
      ]
    },
    {
      question: 'Half-life of @mg substance: after @k half-lives, remaining:',
      first: { m: 100, k: 3 },
      draw: r => ({ m: r.pick([50, 80, 100, 120, 200, 400, 600]), k: r.int(3, 5) }),
      work: (v, w) => ({ d: 2 ** v.k, x: w.round(v.m / 2 ** v.k, 6) }),
      when: v => Number.isInteger(v.x * 100),
      accept: v => [String(v.x), `${v.x}g`],
      explanation: S`$\frac{@m}{2^@k} = \frac{@m}{@d} = @x$, so @xg remain.`,
      slips: [[(v, w) => w.round(v.m / (2 * v.k), 2), 'Each half-life halves the amount that is left. Halve once for each of the @k steps.']]
    },
    {
      question: 'A population grows from @a to @b in @n years and is multiplied by the same factor each year. What is the yearly factor?',
      first: { a: 400, x: 1.5, n: 2 },
      draw: r => { const n = r.int(2, 4); return { a: 100 * r.int(2, 16), n, x: r.pick(n === 2 ? [1.2, 1.3, 1.4, 1.5, 1.6, 2, 3, 4] : n === 3 ? [1.5, 2, 3, 4] : [2, 3]) }; },
      work: (v, w) => ({ b: w.round(v.a * v.x ** v.n, 3), f: w.round(v.x ** v.n, 4) }),
      when: v => Number.isInteger(v.b),
      explanation: S`The total factor is $\frac{@b}{@a} = @f$. A factor $q$ with $q^@n = @f$ is $q = @x$.`,
      check: v => Math.abs(v.a * v.x ** v.n - v.b) < 1e-6,
      slips: [
        [v => v.f, S`That is the factor for all @n years together.`],
        [v => v.f / v.n, S`Equal factors multiply. Look for the number whose power with exponent @n is @f.`]
      ]
    },
    {
      question: S`The number of users of an app follows $N(t) = \frac{@L}{1 + @a \cdot 2^{-t}}$, with $t$ in months. How many users are there at the start?`,
      first: { a: 9, x: 200 },
      draw: r => ({ a: r.int(3, 24), x: 50 * r.int(2, 20) }),
      work: v => ({ L: v.x * (1 + v.a), m: 1 + v.a }),
      hint: S`<p>Put $t = 0$ into the formula.</p>`,
      explanation: S`At $t = 0$ the power $2^0$ equals 1. So $N(0) = \frac{@L}{1 + @a} = @x$.`,
      slips: [
        [v => v.L, 'That is the limit after a very long time. At the start the denominator is larger than 1.'],
        [v => v.L / v.a, S`The denominator is $1 + @a$, so do not lose the 1.`]
      ]
    },
    {
      question: S`Decay rate @p%: multiplier is:`,
      first: { p: 3 },
      draw: r => ({ p: r.int(2, 45) }),
      work: (v, w) => ({ d: w.round(v.p / 100, 2), x: w.round(1 - v.p / 100, 2) }),
      explanation: '$1 - @d = @x$.',
      slips: [[(v, w) => w.round(1 + v.p / 100, 2), 'A multiplier above 1 means growth. A decay takes the rate away from 1.']]
    },
    {
      question: S`$\log_{10} @p \approx @a$ and $\log_{10} @q \approx @b$. What is $\log_@p @q$, to two decimals?`,
      first: { p: 2, q: 7 },
      draw: r => ({ p: r.pick([2, 3, 5, 6, 7]), q: r.pick([3, 5, 7, 11, 12, 13, 20, 30, 50]) }),
      work: (v, w) => { const a = w.round(Math.log10(v.p), 3), b = w.round(Math.log10(v.q), 3); return { a, b, x: w.round(b / a, 2) }; },
      when: v => v.q > v.p,
      explanation: S`$\log_@p @q = \frac{\log_{10} @q}{\log_{10} @p} \approx \frac{@b}{@a} \approx @x$.`,
      slips: [
        [v => v.a / v.b, S`You turned the fraction over. The logarithm of the base goes below the bar.`],
        [v => v.b - v.a, S`The difference is $\log_{10}$ of the quotient. A change of base divides.`]
      ]
    },
    {
      question: S`Solve: $\log_@b x - \log_@b @c = @d$. $x =$?`,
      first: { b: 2, c: 5, d: 3 },
      draw: r => { const b = r.pick([2, 3, 5, 10]); return { b, c: r.int(2, 12), d: r.int(2, b === 2 ? 5 : b === 3 ? 4 : 3) }; },
      work: v => ({ p: v.b ** v.d, x: v.c * v.b ** v.d }),
      explanation: S`$\log_@b \frac{x}{@c} = @d$ means $\frac{x}{@c} = @b^@d = @p$. So $x = @c \cdot @p = @x$.`,
      slips: [
        [v => v.p + v.c, 'Dividing inside the logarithm is undone by multiplying.'],
        [v => v.c * v.b * v.d, S`$@b^@d$ is a power, so multiply @b by itself.`]
      ]
    },
    {
      question: 'Solve: $@b^{@mx} = @n$. $x =$?',
      first: { b: 3, m: 2, k: 3 },
      draw: r => ({ b: r.int(2, 6), m: r.pick([2, 4, 5]), k: r.int(1, 7) }),
      work: (v, w) => ({ n: v.b ** v.k, g: w.gcd(v.k, v.m), f: w.frac(v.k, v.m), x: v.k / v.m }),
      when: v => v.g === 1 && v.n <= 1024 && v.k > 1,
      accept: (v, w) => [w.slash(v.k, v.m), String(v.x)],
      explanation: S`$@b^{@mx} = @b^@k$. $@mx = @k$. $x = @f$.`,
      slips: [[v => v.k, 'That is the value of the whole exponent $@mx$. Divide it by $@m$.']],
      check: v => Math.abs(v.b ** (v.m * v.x) - v.n) < 1e-6
    },
    {
      question: S`A value grows by the factor $e^{@rt}$ in $t$ years. After how many years has it doubled? Use $\ln 2 \approx 0.693$ and round to one decimal.`,
      first: { r: 0.05 },
      draw: r => ({ r: r.int(4, 60) / 200 }),
      work: (v, w) => ({ x: w.round(0.693 / v.r, 1) }),
      hint: S`<p>The value has doubled when the factor equals 2.</p>`,
      explanation: S`$e^{@rt} = 2$ means $@rt = \ln 2$. So $t \approx \frac{0.693}{@r} \approx @x$ years.`,
      slips: [
        [v => 2 / v.r, 'You divided 2 by the rate. Take the natural logarithm of 2 first.'],
        [v => 0.693 * v.r, 'You multiplied. Divide by the rate to free the time.']
      ]
    },
    {
      question: S`$2^{2x} - @s \cdot 2^x + @p = 0$ has two solutions. What is the larger one?`,
      first: { m: 1, x: 4 },
      draw: r => ({ m: r.int(1, 5), x: r.int(2, 7) }),
      work: v => ({ a: 2 ** v.m, b: 2 ** v.x, s: 2 ** v.m + 2 ** v.x, p: 2 ** (v.m + v.x) }),
      when: v => v.x > v.m,
      hint: S`<p>Write $u = 2^x$, so that $2^{2x} = u^2$.</p>`,
      explanation: S`With $u = 2^x$ the equation reads $u^2 - @su + @p = 0$, or $(u - @a)(u - @b) = 0$. The larger value is $2^x = @b$, so $x = @x$.`,
      check: v => (2 ** v.x) ** 2 - v.s * 2 ** v.x + v.p === 0,
      slips: [
        [v => v.b, S`That is the value of $2^x$. The question asks for $x$.`],
        [v => v.m, 'That is the smaller solution.']
      ]
    },
    {
      question: 'A culture of @n cells doubles every @d hours. How many hours until it holds @t cells?',
      first: { n: 300, d: 4, k: 4 },
      draw: r => ({ n: r.pick([100, 150, 200, 300, 400, 500, 600]), d: r.int(2, 8), k: r.int(3, 6) }),
      work: v => ({ f: 2 ** v.k, t: v.n * 2 ** v.k, x: v.d * v.k }),
      hint: '<p>Count the doublings first.</p>',
      explanation: S`$\frac{@t}{@n} = @f = 2^@k$, so @k doublings take $@k \cdot @d = @x$ hours.`,
      slips: [[v => v.f * v.d, '$@f$ is the growth factor. Count how many doublings give that factor, and then use the hours per doubling.']]
    }
  ];

  numbers['precalculus::poly-rational-graphs'] = [
    {
      question: S`What is the vertical asymptote of $f(x) = \frac{1}{x-@a}$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(1, 30) }),
      accept: v => [`x=${v.a}`, `x = ${v.a}`, String(v.a)],
      explanation: S`$x - @a = 0 \Rightarrow x = @a$.`,
      slips: [[v => `x=-${v.a}`, 'Set the denominator $x - @a$ equal to 0 and solve. Check the sign of the result.']],
      check: v => 1 / (v.a - v.a) === Infinity
    },
    {
      question: 'What is the degree of $f(x) = @ax^@n - x + @c$?',
      first: { a: 4, n: 3, c: 7 },
      draw: r => ({ a: r.int(2, 9), n: r.int(3, 9), c: r.int(2, 12) }),
      work: v => ({ x: v.n }),
      when: v => v.a !== v.n,
      explanation: 'Highest power of $x$ is @x.',
      slips: [[v => v.a, 'That is the leading coefficient. The degree is the highest exponent.']],
      check: v => v.x === Math.max(v.n, 1)
    },
    {
      question: S`What is the horizontal asymptote of $f(x) = \frac{@ax}{x+@b}$?`,
      first: { a: 5, b: 1 },
      draw: r => ({ a: r.int(2, 12), b: r.int(1, 9) }),
      accept: v => [`y=${v.a}`, `y = ${v.a}`, String(v.a)],
      explanation: 'Same degree: $y = @a/1 = @a$.',
      slips: [[() => 'y=0', 'The line $y = 0$ belongs to a smaller degree on top. Here both degrees are 1.']],
      check: v => Math.abs(v.a * 1e12 / (1e12 + v.b) - v.a) < 1e-6
    },
    {
      question: 'Find all real zeros of $f(x) = x^3 - @nx$:',
      first: { k: 2 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ n: v.k * v.k }),
      accept: v => [`0, ${v.k}, -${v.k}`, `-${v.k}, 0, ${v.k}`, `0,${v.k},-${v.k}`, `0, -${v.k}, ${v.k}`],
      explanation: 'Factor: $x(x^2-@n) = x(x-@k)(x+@k) = 0$. Zeros: $x = -@k, 0, @k$.',
      slips: [[v => `${v.k}, -${v.k}`, 'The common factor $x$ gives a zero of its own. List all three.']],
      check: v => [0, v.k, -v.k].every(x => x ** 3 - v.n * x === 0)
    },
    {
      question: 'How many turning points can a degree-@n polynomial have at most?',
      first: { n: 5 },
      draw: r => ({ n: r.int(3, 20) }),
      work: v => ({ x: v.n - 1 }),
      explanation: 'At most $@n - 1 = @x$ turning points for degree @n.',
      slips: [[v => v.n, 'That is the greatest number of real zeros. A turn lies between two zeros, so there is one turn fewer.']]
    },
    {
      question: S`Does $f(x) = \frac{@kx^2 + @b}{x^2 - @c}$ have a horizontal asymptote? If yes, $y =$?`,
      first: { x: 1, b: 1, c: 4 },
      draw: r => ({ x: r.int(2, 9), b: r.int(1, 9), c: r.int(2, 12) }),
      work: (v, w) => ({ k: w.lead(v.x) }),
      accept: v => [`y=${v.x}`, `y = ${v.x}`, String(v.x)],
      explanation: 'Same degree (2). Ratio of leading coefficients: $@x/1 = @x$. HA: $y = @x$.',
      slips: [[() => 'y=0', 'The line $y = 0$ belongs to a smaller degree on top. Here both degrees are 2.']],
      check: v => Math.abs((v.x * 1e12 + v.b) / (1e12 - v.c) - v.x) < 1e-6
    },
    {
      question: S`At how many of its zeros does the graph of $f(x) = (x @p)^@i (x @q)^@j (x @s)^@k$ cross the $x$-axis?`,
      first: { a: 2, b: -1, c: -5, i: 2, j: 3, k: 5 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.sign() * r.int(1, 9), c: r.sign() * r.int(1, 9), i: r.int(2, 6), j: r.int(2, 6), k: r.int(2, 6) }),
      work: (v, w) => { const odd = [v.i, v.j, v.k].filter(n => n % 2); return { p: w.plus(v.a), q: w.plus(v.b), s: w.plus(v.c), x: odd.length, n: [v.i, v.j, v.k].map(n => (n % 2 ? 'odd' : 'even')).join(', ') }; },
      when: v => new Set([v.a, v.b, v.c]).size === 3,
      explanation: S`The graph crosses the axis at a zero with an odd exponent and only touches it at a zero with an even one. The exponents are @n, so the graph crosses @x times.`,
      check: v => [v.i, v.j, v.k].filter(n => n % 2 === 1).length === v.x,
      slips: [[v => 3 - v.x, 'You counted the zeros at which the graph only touches the axis.']]
    },
    {
      question: S`At which $x$ does $f(x) = \frac{(x - @a)(x + @b)}{(x - @a)(x - @c)}$ have a vertical asymptote?`,
      first: { a: 2, b: 3, c: 7 },
      draw: r => ({ a: r.int(1, 12), b: r.int(1, 12), c: r.int(1, 15) }),
      work: v => ({ x: v.c }),
      when: v => v.a !== v.c,
      explanation: S`The factor $x - @a$ cancels, so $x = @a$ is only a hole. The factor $x - @c$ stays in the denominator, so the asymptote is at $x = @c$.`,
      check: v => v.x === v.c && v.x !== v.a,
      slips: [
        [v => v.a, 'At that place the factor cancels, and the graph has a hole.'],
        [v => -v.b, 'That is a zero of the numerator, so the graph crosses the axis there.']
      ]
    },
    {
      question: S`Find the $y$-intercept value of $f(x) = \frac{@ax - @b}{x + @c}$.`,
      first: { a: 2, c: 3, k: 2 },
      draw: r => ({ a: r.int(2, 9), c: r.int(2, 9), k: r.int(1, 6) }),
      work: v => ({ b: v.c * v.k, x: -v.k }),
      hint: '<p>Set $x = 0$.</p>',
      explanation: S`$f(0) = -\frac{@b}{@c} = @x$.`,
      slips: [[(v, w) => w.round(v.b / v.a, 4), 'That is where the graph crosses the $x$-axis. For the $y$-intercept, put $x = 0$.']]
    },
    {
      question: S`At which $x$ does $f(x) = \frac{@ax - @b}{x + @c}$ cross the $x$-axis?`,
      first: { a: 2, x: 3, c: 3 },
      draw: r => ({ a: r.int(2, 9), x: r.int(1, 12), c: r.int(1, 9) }),
      work: v => ({ b: v.a * v.x }),
      hint: '<p>A fraction is 0 when its numerator is 0 and its denominator is not.</p>',
      explanation: S`$@ax - @b = 0$ gives $x = @x$, where $x + @c \neq 0$.`,
      slips: [[v => -v.c, 'At that value the denominator is 0, so the function does not exist there. Set the numerator equal to 0.']]
    },
    {
      question: S`What is the $y$-coordinate of the hole in $f(x) = \frac{x^2 - @n}{x - @k}$?`,
      first: { k: 3 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ n: v.k * v.k, x: 2 * v.k }),
      hint: '<p>Cancel first, then substitute.</p>',
      explanation: S`For $x \neq @k$, $f(x) = x + @k$, so the hole sits at $(@k, @x)$. The height is $@k + @k = @x$.`,
      slips: [[v => v.k, 'That is the $x$-coordinate of the hole. Put it into the simplified function to get the height.']]
    },
    {
      question: '$p(x) = a(x + @m)(x - @n)^2$ passes through $(0, @q)$. Find $a$.',
      first: { m: 2, n: 1, x: 3 },
      draw: r => ({ m: r.int(1, 5), n: r.int(1, 3), x: r.sign() * r.int(2, 5) }),
      work: v => ({ c: v.m * v.n * v.n, q: v.x * v.m * v.n * v.n }),
      when: v => v.c > 1,
      hint: '<p>Substitute the point.</p>',
      explanation: '$@ca = @q$ gives $a = @x$.',
      slips: [[v => -v.x, 'Check the sign of the squared factor. A square of a negative number is positive.']]
    },
    {
      question: S`A workshop's average cost per chair is $C(n) = \frac{@f + @vn}{n}$. What value does $C$ approach as $n$ grows very large?`,
      first: { f: 500, v: 20 },
      draw: r => ({ f: 100 * r.int(2, 30), v: r.int(8, 60) }),
      work: v => ({ x: v.v }),
      hint: '<p>Split the fraction into two terms.</p>',
      explanation: S`$C(n) = \frac{@f}{n} + @v$, which approaches @x. The fixed cost is spread ever thinner.`,
      slips: [[v => v.f, 'That is the fixed cost. Divide it by a very large number of chairs and see what remains.']],
      check: v => Math.abs((v.f + v.v * 1e12) / 1e12 - v.x) < 1e-6
    },
    {
      question: S`A box without a lid is cut from a square sheet of side @s cm by removing squares of side $x$ cm from the corners, so $V(x) = x(@s - 2x)^2$ cubic cm. Which whole number $x$ gives the largest volume?`,
      first: { s: 12 },
      draw: r => ({ s: 6 * r.int(2, 12) }),
      work: v => { const k = v.s / 6, at = x => x * (v.s - 2 * x) ** 2; return { x: k, h: v.s / 2, i: k - 1, j: k + 1, u: at(k - 1), m: at(k), n: at(k + 1) }; },
      hint: '<p>Decide which values of $x$ leave a real box, then compare volumes.</p>',
      explanation: S`A box exists only for $0 \lt x \lt @h$. The volume rises and then falls on this range. For $x = @i, @x, @j$ the volumes are $@u, @m, @n$, so $x = @x$. For $x$ above @h the formula still gives numbers, but there is no box.`,
      slips: [[v => v.h, 'At that cut the base has no width, so the volume is 0. Compare the volumes of smaller cuts.']],
      check: v => Array.from({ length: v.h - 1 }, (_, i) => i + 1).every(x => x === v.x || x * (v.s - 2 * x) ** 2 < v.m)
    },
    {
      question: S`At what $x$ does $f(x) = \frac{@ax^2 - @bx + @c}{@ax^2 + @d}$ cross its horizontal asymptote?`,
      first: { a: 2, b: 3, c: 1, e: 1 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 9), c: r.int(1, 9), e: r.int(1, 7) }),
      work: (v, w) => ({ d: `${w.lead(v.e)}x`, s: v.b + v.e, x: v.c / (v.b + v.e) }),
      when: v => [4, 5, 8, 10].includes(v.s) && v.c < v.s,
      hint: '<p>Set the function equal to the asymptote value.</p>',
      explanation: S`The asymptote is $y = 1$. $@ax^2 - @bx + @c = @ax^2 + @d$ gives $@sx = @c$, so $x = \frac{@c}{@s} = @x$. A graph may cross a horizontal asymptote.`,
      slips: [[() => 1, 'That is the height of the asymptote. The question asks for the $x$ where the graph reaches it.']],
      check: v => Math.abs((v.a * v.x ** 2 - v.b * v.x + v.c) / (v.a * v.x ** 2 + v.e * v.x) - 1) < 1e-9
    },
    {
      question: S`A polynomial of degree 3 has the leading coefficient 1 and the zeros $@a$, $@b$, and $@c$. At which $y$ does its graph cross the $y$-axis?`,
      first: { a: -2, b: 3, c: 4 },
      draw: r => ({ a: r.sign() * r.int(1, 7), b: r.sign() * r.int(1, 7), c: r.int(2, 9) }),
      work: (v, w) => ({ p: w.plus(-v.a), q: w.plus(-v.b), s: w.plus(-v.c), l: [v.a, v.b, v.c].map(n => (n > 0 ? `(${-n})` : String(-n))).join(S` \cdot `), x: -v.a * v.b * v.c }),
      when: v => new Set([v.a, v.b, v.c]).size === 3,
      hint: S`<p>Write the polynomial as a product, and put in $x = 0$.</p>`,
      explanation: S`$p(x) = (x @p)(x @q)(x @s)$. At $x = 0$ the value is $@l = @x$.`,
      slips: [
        [v => -v.x, 'Check the sign. Each zero enters its factor with the opposite sign.'],
        [v => v.a + v.b + v.c, 'You added the zeros. At $x = 0$ the three factors multiply.']
      ]
    },
    {
      question: S`For large $x$, the graph of $f(x) = \frac{x^2 + @bx + @c}{x - @a}$ comes close to the line $y = x + k$. What is $k$?`,
      first: { a: 2, b: 3, c: 7 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 12), c: r.int(1, 20) }),
      work: v => ({ x: v.a + v.b, d: v.c + v.a * (v.a + v.b) }),
      explanation: S`Division gives $f(x) = x + @x + \frac{@d}{x - @a}$, because $@a + @b = @x$. The fraction goes to 0 for large $x$, so $k = @x$.`,
      check: v => [3.5, 20.25].every(x => Math.abs((x * x + v.b * x + v.c) / (x - v.a) - (x + v.x + v.d / (x - v.a))) < 1e-9),
      slips: [
        [v => v.b, S`Dividing by $x - @a$ also moves a part of $x^2$ into the next term.`],
        [v => v.b - v.a, S`Check the sign: $x \cdot (x - @a)$ takes away $-@ax$, so the next coefficient grows.`]
      ]
    },
    {
      question: 'What is the leading coefficient of $-@ax^@n + @bx^2 - @c$?',
      first: { a: 2, n: 5, b: 3, c: 1 },
      draw: r => ({ a: r.int(2, 12), n: r.int(3, 8), b: r.int(2, 9), c: r.int(1, 9) }),
      work: v => ({ x: -v.a }),
      hint: '<p>Find the term with the highest power.</p>',
      explanation: 'The leading term is $-@ax^@n$, so the leading coefficient is $@x$.',
      slips: [[v => v.a, 'The sign belongs to the coefficient.']],
      check: v => v.x === -v.a
    },
    {
      question: 'What is the greatest number of real zeros that a polynomial of degree @n can have?',
      first: { n: 2 },
      draw: r => ({ n: r.int(3, 20) }),
      work: v => ({ x: v.n }),
      hint: '<p>Each real zero gives a linear factor.</p>',
      explanation: S`A polynomial of degree $n \geq 1$ has at most $n$ real zeros, because each zero $r$ uses up one factor $x - r$. For degree @n that is @x.`,
      slips: [[v => v.n - 1, 'That is the greatest number of turning points. Zeros can be one more.']],
      check: v => v.x === v.n
    },
    {
      question: 'Factor $x^2 @s - @n$ into linear factors.',
      first: { p: 3, q: 2 },
      draw: r => ({ p: r.int(1, 9), q: r.int(1, 9) }),
      work: v => { const d = v.p - v.q; return { n: v.p * v.q, d, m: -v.p * v.q, s: `${d < 0 ? '-' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}x` }; },
      when: v => v.d !== 0 && v.n > 1,
      accept: v => [`(x+${v.p})(x-${v.q})`, `(x-${v.q})(x+${v.p})`],
      hint: '<p>Find two numbers with product $@m$ and sum $@d$.</p>',
      explanation: S`$@p \cdot (-@q) = @m$ and $@p + (-@q) = @d$, so the factors are $(x + @p)(x - @q)$.`,
      slips: [[v => `(x-${v.p})(x+${v.q})`, 'Multiply your factors and compare the middle term. The two signs are the wrong way around.']],
      check: v => [2, 7].every(x => (x + v.p) * (x - v.q) === x * x + v.d * x - v.n)
    },
    {
      question: 'What is the remainder when $x^{@n} + @c$ is divided by $x + 1$?',
      first: { n: 100, c: 1 },
      draw: r => ({ n: r.int(11, 120), c: r.int(2, 9) }),
      work: v => ({ s: v.n % 2 ? -1 : 1, x: v.c + (v.n % 2 ? -1 : 1) }),
      hint: '<p>The remainder on division by $x - c$ is the value at $c$.</p>',
      explanation: '$(-1)^{@n} + @c = @x$.',
      slips: [[v => v.c - v.s, 'Check the sign of the power of $-1$. It depends on whether the exponent is even or odd.']]
    },
    {
      question: 'Counted with multiplicity, exactly how many complex roots does a polynomial of degree @n have?',
      first: { n: 3 },
      draw: r => ({ n: r.int(3, 20) }),
      work: v => ({ x: v.n }),
      hint: '<p>Real roots count as complex roots.</p>',
      explanation: S`By the fundamental theorem of algebra, a polynomial of degree $n \geq 1$ has exactly $n$ complex roots, counted with multiplicity. For degree @n that is @x.`,
      slips: [[v => v.n - 1, 'The theorem counts one root for each degree, with repeated roots counted again.']],
      check: v => v.x === v.n
    },
    {
      question: S`For how many integers $x$ does the graph of $f(x) = (x @p)(x - @b)$ lie below the $x$-axis?`,
      first: { a: -2, b: 6 },
      draw: r => ({ a: r.int(-9, 5), b: r.int(3, 15) }),
      work: (v, w) => ({ p: w.plus(-v.a), l: v.a + 1, h: v.b - 1, m: v.a + 1 < 0 ? `+ ${-v.a - 1}` : `- ${v.a + 1}`, x: v.b - v.a - 1 }),
      when: v => v.a !== 0 && v.l !== 0 && v.x >= 2,
      explanation: S`The parabola opens upward and has the zeros $@a$ and $@b$. It lies below the axis for the integers from $@l$ to $@h$, and there are $@h @m + 1 = @x$ of them.`,
      slips: [
        [v => v.b - v.a, 'You counted one end too many. At a zero the graph lies on the axis.'],
        [v => v.b - v.a + 1, 'At the two zeros the graph lies on the axis, so leave them out.']
      ]
    },
    {
      question: 'A polynomial with real coefficients has the zero $@a + @bi$. Which other number must be a zero?',
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 9) }),
      accept: v => [`${v.a}-${v.b}i`],
      hint: '<p>Use the conjugate.</p>',
      explanation: 'The coefficients are real, so the conjugate $@a - @bi$ is a zero too.',
      slips: [[v => `-${v.a}-${v.b}i`, 'The conjugate changes the sign of the imaginary part only.']],
      check: v => v.b !== 0
    },
    {
      question: 'What is the smallest positive number that the rational root theorem allows as a zero of $@ax^3 + @bx - 1$?',
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.pick([2, 4, 5, 8, 10, 16, 20, 25]), b: r.int(2, 9) }),
      work: (v, w) => ({ x: 1 / v.a, f: w.frac(1 + v.a * v.b - v.a * v.a, v.a * v.a) }),
      when: v => 1 + v.a * v.b - v.a * v.a !== 0,
      hint: '<p>Divide each factor of the constant by each factor of the leading coefficient.</p>',
      explanation: S`Each candidate is $\pm 1$ over a factor of @a, so the smallest positive one is $\frac{1}{@a} = @x$. It is a candidate only: its value is $@f$, not 0.`,
      slips: [[v => v.a, 'The factors of the leading coefficient go in the denominator.']]
    },
    {
      question: 'How many different rational numbers does the rational root theorem allow as zeros of $@ax^3 + x - @c$?',
      first: { a: 3, c: 2 },
      draw: r => ({ a: r.pick([2, 3, 4, 5, 6, 7, 9]), c: r.pick([2, 3, 4, 5, 6, 8, 9]) }),
      work: (v, w) => {
        const factors = n => Array.from({ length: n }, (_, i) => i + 1).filter(k => n % k === 0);
        const list = [];
        factors(v.a).forEach(q => factors(v.c).forEach(p => { const t = w.gcd(p, q) === 1 ? w.frac(p, q) : null; if (t) list.push(`\\pm ${t}`); }));
        return { l: list.join(', '), x: 2 * list.length };
      },
      hint: '<p>List factors of @c over factors of @a, with both signs.</p>',
      explanation: 'The candidates are $@l$. With both signs that is @x numbers.',
      slips: [[v => v.x / 2, 'Each candidate counts with a plus sign and with a minus sign.']],
      check: v => {
        const out = new Set();
        for (let p = 1; p <= v.c; p++) for (let q = 1; q <= v.a; q++) if (v.c % p === 0 && v.a % q === 0) { out.add((p / q).toFixed(9)); out.add((-p / q).toFixed(9)); }
        return out.size === v.x;
      }
    },
    {
      question: S`What is the quotient of $(@ax^3 + @bx - @c) \div (x - @k)$?`,
      first: { a: 2, b: 3, k: 1 },
      draw: r => ({ a: r.int(2, 4), b: r.int(2, 9), k: r.int(1, 3) }),
      work: (v, w) => ({ c: v.a * v.k ** 3 + v.b * v.k, m: v.a * v.k, n: v.a * v.k * v.k + v.b }),
      accept: v => [`${v.a}x^2+${v.m}x+${v.n}`],
      hint: '<p>There is no $x^2$ term, so give it the coefficient zero.</p>',
      explanation: S`$(x - @k)(@ax^2 + @mx + @n) = @ax^3 + @bx - @c$, so the remainder is 0.`,
      slips: [[v => `${v.a}x^2+${v.b}`, 'The missing $x^2$ term needs a 0 in its place. Then carry each result into the next column.']],
      check: v => [2, 5].every(x => (x - v.k) * (v.a * x * x + v.m * x + v.n) === v.a * x ** 3 + v.b * x - v.c)
    }
  ];

  numbers['precalculus::inverse-functions-modeling'] = [
    {
      question: 'Find $f^{-1}(x)$ for $f(x)=@ax+@b$.',
      first: { a: 2, q: 5 },
      draw: r => ({ a: r.int(2, 9), q: r.int(1, 9) }),
      work: v => ({ b: v.a * v.q }),
      accept: v => [`(x-${v.b})/${v.a}`, `x/${v.a}-${v.q}`, `x/${v.a} - ${v.q}`],
      explanation: '$y=@ax+@b$. Swap and solve: $x=@ay+@b$, so $y=(x-@b)/@a$.',
      slips: [[v => `x/${v.a}-${v.b}`, 'Subtract $@b$ first, and then divide the whole result by $@a$.']],
      check: v => [2, 7].every(x => Math.abs(v.a * ((x - v.b) / v.a) + v.b - x) < 1e-9)
    },
    {
      question: 'If $C(g)=@f+@rg$, find $C^{-1}(@t)$.',
      first: { f: 35, r: 12, x: 5 },
      draw: r => ({ f: 5 * r.int(2, 10), r: r.int(3, 15), x: r.int(2, 12) }),
      work: v => ({ t: v.f + v.r * v.x }),
      explanation: '$(@t-@f)/@r=@x$ GB.',
      slips: [[v => v.f + v.r * v.t, 'That is $C(@t)$. The inverse asks which input gives the output $@t$.']]
    },
    {
      question: 'For $f(x) = @ax - @b$, find $f^{-1}(@n)$.',
      first: { a: 5, b: 8, x: 4 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 12), x: r.int(2, 12) }),
      work: v => ({ n: v.a * v.x - v.b }),
      when: v => v.n > 0,
      hint: '<p>Solve $f(x) = @n$.</p>',
      explanation: '$@ax - @b = @n$ gives $x = @x$.',
      slips: [[v => v.a * v.n - v.b, 'That is $f(@n)$. The inverse asks which input gives the output $@n$.']]
    },
    {
      question: 'A table gives $f(@a) = @u$, $f(@b) = @v$, $f(@c) = @b$. Find $f^{-1}(@b)$.',
      first: { a: 1, b: 4, c: 7, u: 7, v: 2 },
      draw: r => { const a = r.int(1, 3), b = a + r.int(1, 4); return { a, b, c: b + r.int(1, 4), u: r.int(2, 20), v: r.int(2, 20) }; },
      work: v => ({ x: v.c }),
      when: v => v.u !== v.v && v.u !== v.b && v.v !== v.b && v.v !== v.c,
      hint: '<p>Look for @b among the outputs.</p>',
      explanation: '$f(@x) = @b$, so $f^{-1}(@b) = @x$.',
      slips: [[v => v.v, 'That is $f(@b)$. The inverse starts from the output $@b$ and returns the input.']],
      check: v => v.x === v.c
    },
    {
      question: 'Fahrenheit temperature is $F = 1.8C + 32$. Find the Celsius temperature when $F = @f$.',
      first: { x: 25 },
      draw: r => ({ x: 5 * r.int(1, 30) }),
      work: (v, w) => ({ f: w.round(1.8 * v.x + 32, 1) }),
      hint: '<p>Undo the operations in reverse order.</p>',
      explanation: S`$C = \frac{@f - 32}{1.8} = @x$.`,
      slips: [[(v, w) => w.round(1.8 * v.f + 32, 1), 'You converted in the forward direction. Here $@f$ is already the Fahrenheit value, so solve for $C$.']]
    },
    {
      question: 'For $f(x) = x^3 + @b$, find $f^{-1}(@n)$.',
      first: { b: 1, x: 3 },
      draw: r => ({ b: r.int(1, 20), x: r.int(2, 8) }),
      work: v => ({ c: v.x ** 3, n: v.x ** 3 + v.b }),
      hint: '<p>Subtract @b, then take the cube root.</p>',
      explanation: '$x^3 = @c$, so $x = @x$.',
      slips: [[v => v.c, 'That is $x^3$. Take the cube root to finish.']]
    },
    {
      question: S`A ball's height is $h(t) = @h - 5t^2$ m for $t \geq 0$. At what time in seconds is the height @y m?`,
      first: { h: 45, x: 2 },
      draw: r => ({ h: 5 * r.int(5, 30), x: r.int(2, 5) }),
      work: v => ({ s: 5 * v.x * v.x, q: v.x * v.x, y: v.h - 5 * v.x * v.x }),
      when: v => v.y > 0,
      hint: '<p>The domain picks one root.</p>',
      explanation: '$5t^2 = @s$ gives $t = @x$. The root $-@x$ is outside the domain.',
      slips: [[v => v.q, 'That is $t^2$. Take the square root to find the time.']],
      check: v => v.h - 5 * v.x ** 2 === v.y
    },
    {
      question: '$f(x) = @b^x$. Find $f^{-1}(@n)$.',
      first: { b: 2, x: 5 },
      draw: r => ({ b: r.int(2, 6), x: r.int(2, 7) }),
      work: v => ({ n: v.b ** v.x }),
      when: v => v.n <= 1024 && v.x !== v.b,
      hint: S`<p>The inverse of $@b^x$ is $\log_@b x$.</p>`,
      explanation: '$@b^@x = @n$, so $f^{-1}(@n) = @x$.',
      slips: [[v => v.n / v.b, 'The inverse of a power is a logarithm. Ask which exponent on $@b$ gives $@n$.']],
      check: v => v.b ** v.x === v.n
    },
    {
      question: S`$f(x) = x^2 + @bx$ is restricted to $x \geq -@h$. Find $f^{-1}(@n)$.`,
      first: { h: 3, x: 2 },
      draw: r => ({ h: r.int(2, 8), x: r.int(1, 9) }),
      work: v => ({ b: 2 * v.h, s: v.h * v.h, t: v.x + v.h, n: v.x * v.x + 2 * v.h * v.x, m: v.x + 2 * v.h }),
      hint: '<p>Complete the square.</p>',
      explanation: '$(x + @h)^2 - @s = @n$ gives $x = @t - @h = @x$. The other root, $-@m$, is outside the domain.',
      slips: [[v => v.t, 'That is $x + @h$. Subtract $@h$ to find $x$.']],
      check: v => v.x * v.x + v.b * v.x === v.n
    },
    {
      question: '$f(x) = x^@k + x$ is increasing, so it has an inverse with no simple formula. Find $f^{-1}(@n)$.',
      first: { k: 5, x: 2 },
      draw: r => { const [k, x] = r.pick([[3, 2], [3, 3], [3, 4], [3, 5], [5, 2], [5, 3], [5, 4], [7, 2], [7, 3]]); return { k, x }; },
      work: v => ({ n: v.x ** v.k + v.x }),
      hint: '<p>Solving for a formula fails here. Search for the input instead.</p>',
      explanation: '$@x^@k + @x = @n$, so $f^{-1}(@n) = @x$. Because $f$ is increasing, no other input works.',
      slips: [[v => v.x + 1, 'Put your value into $x^@k + x$ and compare the result with $@n$.']],
      check: v => v.x ** v.k + v.x === v.n
    },
    {
      question: S`A population is modeled by $P(t) = @p \cdot @b^{t/@d}$ with $t$ in years. When does $P$ reach @n?`,
      first: { p: 200, b: 3, d: 5, k: 3 },
      draw: r => ({ p: r.pick([100, 200, 300, 400, 500]), b: r.int(2, 4), d: r.int(2, 10), k: r.int(2, 5) }),
      work: v => ({ f: v.b ** v.k, n: v.p * v.b ** v.k, x: v.d * v.k }),
      when: v => v.f <= 256,
      hint: '<p>Invert the model: isolate the power first.</p>',
      explanation: '$@b^{t/@d} = @f = @b^@k$, so $t = @x$.',
      slips: [[v => v.k, 'That is the value of $t/@d$. Multiply by $@d$ to get the years.']],
      check: v => v.p * v.b ** (v.x / v.d) - v.n < 1e-6 && v.n - v.p * v.b ** (v.x / v.d) < 1e-6
    },
    {
      question: S`A pendulum's period in seconds is $T = 2\sqrt{L}$ with $L$ in meters. Find the length that gives a @t s period, in meters.`,
      first: { t: 3 },
      draw: r => ({ t: r.pick([1, 3, 4, 5, 6, 7, 8, 9]) }),
      work: (v, w) => ({ h: w.round(v.t / 2, 1), x: w.round(v.t * v.t / 4, 2) }),
      hint: '<p>Undo the factor 2, then the root.</p>',
      explanation: S`$\sqrt{L} = @h$, so $L = @x$. Doubling the period needs four times the length.`,
      slips: [[v => v.h, 'That is $\\sqrt{L}$. Square it to get the length.']],
      check: v => Math.abs(2 * Math.sqrt(v.x) - v.t) < 1e-9
    }
  ];

  numbers['precalculus::conic-sections'] = [
    {
      question: 'Find the radius of $(x+@a)^2+(y-@b)^2=@n$.',
      first: { a: 2, b: 5, x: 7 },
      draw: r => ({ a: r.int(1, 9), b: r.int(1, 9), x: r.int(2, 14) }),
      work: v => ({ n: v.x * v.x }),
      explanation: '$r^2=@n$, so $r=@x$.',
      slips: [[v => v.n, 'The right side is the square of the radius. Take the square root.']]
    },
    {
      question: S`For $\frac{x^2}{@p} + \frac{y^2}{@q} = 1$, find the length of the major axis.`,
      first: { a: 5, b: 3 },
      draw: r => { const b = r.int(2, 9); return { a: b + r.int(1, 6), b }; },
      work: v => ({ p: v.a * v.a, q: v.b * v.b, x: 2 * v.a }),
      hint: '<p>The major axis is twice the larger semi-axis.</p>',
      explanation: '$a = @a$, so the length is $2 \\cdot @a = @x$.',
      slips: [[v => v.a, 'That is the semi-major axis, from the center to one end. The axis runs from end to end.']]
    },
    {
      question: S`@s $\frac{x^2}{@p} + \frac{y^2}{@q} = 1$, find the distance from the center to a focus.`,
      first: { s: 'For the same ellipse', a: 5, b: 3, x: 4 },
      draw: r => { const [a, b, x] = r.pick([[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [15, 9, 12], [15, 12, 9], [17, 8, 15], [17, 15, 8], [25, 7, 24], [25, 20, 15]]); return { s: 'For the ellipse', a, b, x }; },
      work: v => ({ p: v.a * v.a, q: v.b * v.b, d: v.a * v.a - v.b * v.b }),
      hint: '<p>Use $c^2 = a^2 - b^2$.</p>',
      explanation: '$c^2 = @p - @q = @d$, so $c = @x$.',
      slips: [[v => v.d, 'That is $c^2$. Take the square root to get the distance.']],
      check: v => v.x * v.x === v.p - v.q
    },
    {
      question: 'Find the $y$-coordinate of the focus of $x^2 = @ny$.',
      first: { x: 5 },
      draw: r => ({ x: r.int(2, 25) }),
      work: v => ({ n: 4 * v.x }),
      hint: '<p>Match $x^2 = 4py$.</p>',
      explanation: '$4p = @n$ gives $p = @x$.',
      slips: [[v => v.n, 'The coefficient of $y$ is $4p$. Divide it by 4.']],
      check: v => 4 * v.x === v.n
    },
    {
      question: S`For $\frac{x^2}{@p} - \frac{y^2}{@q} = 1$, find the positive slope of an asymptote as a decimal to 3 significant figures.`,
      first: { a: 6, b: 8 },
      draw: r => { const a = r.int(2, 9); return { a, b: a + r.int(1, 9) }; },
      work: (v, w) => ({ p: v.a * v.a, q: v.b * v.b, x: w.round(v.b / v.a, 2) }),
      hint: S`<p>The asymptotes are $y = \pm \frac{b}{a} x$.</p>`,
      explanation: S`$\frac{@b}{@a} \approx @x$.`,
      slips: [[(v, w) => w.round(v.a / v.b, 3), 'The slope is $b$ over $a$, and $a^2$ sits under $x^2$.']]
    },
    {
      question: S`For $\frac{x^2}{@p} - \frac{y^2}{@q} = 1$, find the distance from the center to a focus.`,
      first: { a: 6, b: 8, x: 10 },
      draw: r => { const [a, b, x] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15], [12, 16, 20], [7, 24, 25]]); return { a, b, x }; },
      work: v => ({ p: v.a * v.a, q: v.b * v.b, s: v.a * v.a + v.b * v.b }),
      hint: '<p>For a hyperbola, $c^2 = a^2 + b^2$.</p>',
      explanation: S`$c = \sqrt{@s} = @x$.`,
      slips: [[v => v.s, 'That is $c^2$. Take the square root to get the distance.']]
    },
    {
      question: 'A circle has center $(@h, @k)$ and passes through $(@p, @q)$. Find its radius.',
      first: { h: 1, k: 2, a: 3, b: 4, x: 5 },
      draw: r => { const [a, b, x] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [9, 12, 15]]); return { h: r.int(1, 6), k: r.int(1, 6), a, b, x }; },
      work: v => ({ p: v.h + v.a, q: v.k + v.b, s: v.a * v.a, t: v.b * v.b }),
      hint: '<p>The radius is the distance to the point.</p>',
      explanation: S`$\sqrt{@s + @t} = @x$.`,
      slips: [[v => v.a + v.b, 'The distance is the hypotenuse of a right triangle. Square the two differences, add them, and take the root.']]
    },
    {
      question: 'A satellite dish is a parabola $x^2 = 4py$. It is @w m wide and @d m deep. How far above the vertex, in meters, is the focus?',
      first: { h: 2, d: 0.5 },
      draw: r => ({ h: r.int(1, 6), d: r.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1]) }),
      work: (v, w) => ({ w: 2 * v.h, s: v.h * v.h, x: w.round(v.h * v.h / (4 * v.d), 4) }),
      when: v => v.d < v.h && v.x <= 12 && Math.abs(v.x * 100 - Math.round(v.x * 100)) < 1e-9,
      hint: '<p>The rim point is $(@h, @d)$.</p>',
      explanation: S`$@s = 4p \cdot @d$ gives $p = @x$ m, where the receiver belongs.`,
      slips: [[(v, w) => w.round(v.w * v.w / (4 * v.d), 4), 'The rim point sits half the width from the axis. Use half of $@w$ for $x$.']],
      check: v => Math.abs(4 * v.x * v.d - v.h * v.h) < 1e-9
    },
    {
      question: 'An elliptical arch over a road is @w m wide and @b m high at the center. How high is it above a point on the road @d m from the center, in meters?',
      first: { a: 5, b: 3, i: 4 },
      draw: r => ({ a: r.pick([5, 10, 15]), b: r.int(2, 9), i: r.pick([3, 4]) }),
      work: (v, w) => ({ w: 2 * v.a, d: v.a * v.i / 5, p: v.a * v.a, q: v.b * v.b, s: (v.a * v.i / 5) ** 2, j: 7 - v.i, t: (7 - v.i) ** 2, x: w.round(v.b * (7 - v.i) / 5, 2) }),
      when: v => v.b < v.a,
      hint: S`<p>Use $\frac{x^2}{@p} + \frac{y^2}{@q} = 1$.</p>`,
      explanation: S`$\frac{y^2}{@q} = 1 - \frac{@s}{@p} = \frac{@t}{25}$, so $y = \frac{@b \cdot @j}{5} = @x$.`,
      slips: [[(v, w) => w.round(v.b * (1 - v.d / v.a), 2), 'The arch is curved, so the height does not drop in a straight line. Put the distance into the ellipse equation.']],
      check: v => Math.abs((v.d / v.a) ** 2 + (v.x / v.b) ** 2 - 1) < 1e-9
    },
    {
      question: 'An orbit is an ellipse with semi-major axis @a units and focal distance $c = @c$. What is the greatest distance from the focus where the central body sits to a point on the orbit?',
      first: { a: 10, c: 6 },
      draw: r => { const a = r.int(5, 30); return { a, c: r.int(2, a - 2) }; },
      work: v => ({ x: v.a + v.c, m: v.a - v.c }),
      hint: '<p>The farthest point is at the opposite end of the major axis.</p>',
      explanation: 'The distance is $a + c = @x$. The least distance is $a - c = @m$.',
      slips: [[v => v.m, 'That is the least distance. The farthest point lies past the center, at the other end.']],
      check: v => v.x === v.a + v.c
    },
    {
      question: 'Line $y = x + k$ touches the circle $x^2 + y^2 = @n$. Find the positive value of $k$.',
      first: { x: 4 },
      draw: r => ({ x: 2 * r.int(1, 12) }),
      work: v => ({ n: v.x * v.x / 2, m: v.x * v.x / 2, d: 4 * v.x * v.x }),
      hint: '<p>Substitute and require one repeated root.</p>',
      explanation: S`$2x^2 + 2kx + k^2 - @n = 0$ has discriminant $8 \cdot @n - 4k^2 = 0$, so $k = @x$.`,
      slips: [[(v, w) => w.round(Math.sqrt(v.n), 4), 'That is the radius. The line $y = x + k$ is tilted, so $k$ is longer than the radius.']],
      check: v => Math.abs(4 * v.x ** 2 - 8 * (v.x ** 2 - v.n)) < 1e-9
    }
  ];

  numbers['precalculus::systems-matrices'] = [
    {
      question: S`Compute $\det\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$.`,
      first: { a: 1, b: 5, c: 2, d: 3 },
      draw: r => ({ a: r.int(1, 7), b: r.int(2, 7), c: r.int(2, 7), d: r.int(1, 7) }),
      work: v => ({ p: v.a * v.d, q: v.b * v.c, x: v.a * v.d - v.b * v.c }),
      when: v => v.x !== 0,
      explanation: '$@a(@d)-@b(@c)=@p-@q=@x$.',
      slips: [[v => v.p + v.q, 'The determinant subtracts the second diagonal product from the first.']]
    },
    {
      question: 'Solve $x+y=@s$, $x-y=@d$. Give $x,y$.',
      first: { p: 5, q: 4 },
      draw: r => ({ q: r.int(1, 12), p: r.int(2, 20) }),
      work: v => ({ s: v.p + v.q, d: v.p - v.q, t: 2 * v.p }),
      when: v => v.d >= 1,
      accept: v => [`${v.p},${v.q}`, `(${v.p},${v.q})`, `x=${v.p},y=${v.q}`],
      explanation: 'Add equations to get $2x=@t$, so $x=@p$. Then $y=@q$.',
      slips: [[v => `${v.q},${v.p}`, 'The order is $x$ first. Test your pair in $x - y = @d$.']],
      check: v => v.p + v.q === v.s && v.p - v.q === v.d
    },
    {
      question: 'Solve $@ax + @by = @c$, $y = @y$. Find $x$.',
      first: { a: 3, b: 2, y: 2, x: 4 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 8), y: r.int(2, 8), x: r.int(2, 12) }),
      work: v => ({ p: v.b * v.y, c: v.a * v.x + v.b * v.y }),
      hint: '<p>Substitute the known value.</p>',
      explanation: '$@ax + @p = @c$ gives $x = @x$.',
      slips: [[(v, w) => w.round((v.c - v.y) / v.a, 4), 'The value of $y$ is multiplied by $@b$ before you move it across.']]
    },
    {
      question: 'The vectors $(@a, @c)$ and $(@b, @d)$ are two sides of a parallelogram. Its area is the absolute value of the determinant with these vectors as columns. What is the area?',
      first: { a: 4, c: 1, b: 7, d: 3 },
      draw: r => ({ a: r.int(2, 9), c: r.int(1, 6), b: r.int(1, 9), d: r.int(2, 9) }),
      work: v => ({ p: v.a * v.d, q: v.b * v.c, x: Math.abs(v.a * v.d - v.b * v.c) }),
      when: v => v.x > 0,
      hint: S`<p>Use $ad - bc$ on $\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$.</p>`,
      explanation: S`$|@a \cdot @d - @b \cdot @c| = @x$. A determinant of zero would mean that the two sides lie along one line.`,
      slips: [[v => v.p + v.q, 'The determinant subtracts one diagonal product from the other.']]
    },
    {
      question: S`Find the top left entry of $\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix} \begin{pmatrix}@e&0\\@g&1\end{pmatrix}$.`,
      first: { a: 2, b: 3, c: 1, d: 4, e: 5, g: 2 },
      draw: r => ({ a: r.int(2, 7), b: r.int(2, 7), c: r.int(1, 7), d: r.int(1, 7), e: r.int(2, 7), g: r.int(2, 7) }),
      work: v => ({ x: v.a * v.e + v.b * v.g }),
      hint: '<p>First row times first column.</p>',
      explanation: S`$@a \cdot @e + @b \cdot @g = @x$.`,
      slips: [[v => v.a * v.e, 'A matrix product pairs a whole row with a whole column. Add the second product.']]
    },
    {
      question: 'Solve $@ax + @by = @s$, $@cx - @ey = @t$. Find $y$.',
      first: { a: 2, b: 3, e: 1, x: 2, y: 3 },
      draw: r => ({ a: r.int(2, 5), b: r.int(2, 6), e: r.int(1, 4), x: r.int(2, 8), y: r.int(1, 8) }),
      work: (v, w) => ({ c: 2 * v.a, s: v.a * v.x + v.b * v.y, t: 2 * v.a * v.x - v.e * v.y, m: 2 * v.b + v.e, n: (2 * v.b + v.e) * v.y, k: w.lead(v.e), x0: v.x, x: v.y }),
      when: v => v.t > 0,
      question: 'Solve $@ax + @by = @s$, $@cx - @ky = @t$. Find $y$.',
      hint: '<p>Eliminate $x$ by doubling the first equation.</p>',
      explanation: 'Subtracting the second from twice the first gives $@my = @n$, so $y = @x$.',
      slips: [[v => v.x0, 'That is $x$. The question asks for $y$.']],
      check: v => v.a * v.x0 + v.b * v.x === v.s && v.c * v.x0 - v.e * v.x === v.t
    },
    {
      question: 'Tickets cost @p for adults and @q for children. A group of @n pays @t. How many adults are there?',
      first: { p: 8, q: 5, x: 10, c: 10 },
      draw: r => ({ q: r.int(3, 8), p: r.int(9, 15), x: r.int(3, 20), c: r.int(3, 20) }),
      work: v => ({ n: v.x + v.c, t: v.p * v.x + v.q * v.c, d: v.p - v.q, m: (v.p - v.q) * v.x }),
      when: v => v.x !== v.c && v.d > 1,
      hint: '<p>Write one equation for people and one for money.</p>',
      explanation: '$a + c = @n$ and $@pa + @qc = @t$ give $@da = @m$, so $a = @x$.',
      slips: [[v => v.c, 'That is the number of children. The question asks for the adults.']],
      check: v => v.p * v.x + v.q * (v.n - v.x) === v.t
    },
    {
      question: S`For which $k$ does $\begin{pmatrix}@a&k\\@c&@d\end{pmatrix}$ fail to have an inverse?`,
      first: { a: 2, m: 3, j: 2 },
      draw: r => ({ a: r.int(2, 6), m: r.int(2, 9), j: r.int(2, 8) }),
      work: v => ({ c: v.m, d: v.m * v.j, x: v.a * v.j, p: v.a * v.m * v.j }),
      when: v => v.d <= 40,
      hint: '<p>The determinant must be zero.</p>',
      explanation: '$@p - @ck = 0$ gives $k = @x$.',
      slips: [[v => -v.x, 'The determinant is $ad - bc$. Set it to zero and check the sign of $k$.']],
      check: v => v.a * v.d - v.x * v.c === 0
    },
    {
      question: S`Find the top left entry of the inverse of $\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$.`,
      first: { a: 3, b: 1, c: 5, d: 2 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 9), c: r.int(1, 9), d: r.int(2, 9) }),
      work: v => ({ p: v.a * v.d, q: v.b * v.c, x: v.d }),
      when: v => v.p - v.q === 1,
      hint: '<p>Swap the diagonal entries and divide by the determinant.</p>',
      explanation: S`The determinant is $@p - @q = 1$, so the top left entry is @x.`,
      slips: [[v => v.a, 'The inverse swaps the two diagonal entries first.']],
      check: v => v.a * v.d - v.b * v.c === 1 && v.x === v.d
    },
    {
      question: 'Solve $x + y + z = @s$, $y + z = @t$, $z = @z$. Find $x + 2y + 3z$.',
      first: { a: 1, b: 2, z: 3 },
      draw: r => ({ a: r.int(1, 9), b: r.int(1, 9), z: r.int(1, 9) }),
      work: v => ({ s: v.a + v.b + v.z, t: v.b + v.z, p: 2 * v.b, q: 3 * v.z, x: v.a + 2 * v.b + 3 * v.z }),
      hint: '<p>Work from the last equation upward.</p>',
      explanation: '$z = @z$, $y = @b$, $x = @a$, so the value is $@a + @p + @q = @x$.',
      slips: [[v => v.s, 'That is $x + y + z$. The question weighs $y$ twice and $z$ three times.']],
      check: v => v.x === (v.s - v.t) + 2 * (v.t - v.z) + 3 * v.z
    },
    {
      question: 'For which $c$ does $x - @my = @p$, $@kx - @ny = c$ have infinitely many solutions?',
      first: { m: 2, p: 4, k: 3 },
      draw: r => ({ m: r.int(2, 6), p: r.int(2, 9), k: r.int(2, 6) }),
      work: v => ({ n: v.k * v.m, x: v.k * v.p }),
      hint: '<p>The second equation must repeat the first.</p>',
      explanation: 'Multiplying the first by @k gives $@kx - @ny = @x$.',
      slips: [[v => v.p, 'The whole first equation is multiplied, and that includes its right side.']],
      check: v => v.x === v.k * v.p && v.n === v.k * v.m
    },
    {
      question: 'Two alloys hold @p percent and @q percent copper. How many kg of the @q percent alloy go into @n kg of a @m percent mix?',
      first: { p: 20, q: 50, m: 30, x: 10, n: 30 },
      draw: r => { const p = 5 * r.int(2, 6), q = p + 5 * r.int(3, 8), m = p + 5 * r.int(1, 6); return { p, q, m, n: 10 * r.int(2, 8) }; },
      work: (v, w) => ({ x: w.round(v.n * (v.m - v.p) / (v.q - v.p), 4), a: v.p / 100, b: v.q / 100, t: w.round(v.n * v.m / 100, 2), d: w.round((v.q - v.p) / 100, 2), e: w.round(v.n * (v.m - v.p) / 100, 2) }),
      when: v => v.m < v.q && Number.isInteger(v.x),
      hint: '<p>Balance total mass and copper mass.</p>',
      explanation: '$a + b = @n$ and $@aa + @bb = @t$ give $@db = @e$, so $b = @x$.',
      slips: [[v => v.n - v.x, 'That is the mass of the @p percent alloy. The question asks for the @q percent alloy.']],
      check: v => Math.abs(v.p * (v.n - v.x) + v.q * v.x - v.m * v.n) < 1e-9
    },
    {
      question: S`A matrix $\begin{pmatrix}0&-1\\1&0\end{pmatrix}$ rotates points by a quarter turn. What is the first coordinate of the image of $(@a, @b)$?`,
      first: { a: 3, b: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ x: -v.b }),
      when: v => v.a !== v.b,
      hint: '<p>Multiply the matrix by the column $(@a, @b)$.</p>',
      explanation: S`The image is $(-@b, @a)$, the point turned $90^\circ$ counterclockwise. The first coordinate is $@x$.`,
      slips: [[v => v.b, 'The first row of the matrix holds a minus sign. Apply it to the second coordinate.']],
      check: v => v.x === 0 * v.a - v.b
    }
  ];

  numbers['precalculus::sequences-series-sums'] = [
    {
      question: 'An arithmetic sequence has $a_1 = @a$ and $d = @d$. Find $a_{@n}$.',
      first: { a: 5, d: 4, n: 20 },
      draw: r => ({ a: r.int(2, 12), d: r.int(2, 9), n: r.int(11, 40) }),
      work: v => ({ m: v.n - 1, x: v.a + (v.n - 1) * v.d }),
      explanation: S`$@a + @m \cdot @d = @x$.`,
      slips: [[v => v.a + v.n * v.d, 'The first term has no step added yet. Count the steps from term 1 to term @n.']]
    },
    {
      question: 'A geometric sequence has $a_1 = @a$ and $r = @r$. Find $a_@n$.',
      first: { a: 3, r: 2, n: 8 },
      draw: r => ({ a: r.int(2, 7), r: r.int(2, 3), n: r.int(5, 9) }),
      work: v => ({ m: v.n - 1, x: v.a * v.r ** (v.n - 1) }),
      explanation: S`$@a \cdot @r^@m = @x$.`,
      slips: [[v => v.a * v.r ** v.n, 'From term 1 to term @n the ratio acts one time fewer than @n.']]
    },
    {
      question: 'A sequence has $a_1 = @a$ and $a_{n+1} = @ma_n - @c$. Find $a_5$.',
      first: { a: 5, m: 2, c: 3 },
      draw: r => ({ a: r.int(3, 9), m: r.int(2, 3), c: r.int(1, 9) }),
      work: v => { const t = [v.a]; for (let i = 0; i < 4; i++) t.push(v.m * t[i] - v.c); return { p: t[1], q: t[2], s: t[3], x: t[4] }; },
      when: v => v.p > v.a,
      explanation: S`The terms are $@a, @p, @q, @s, @x$, and the last step is $@m \cdot @s - @c = @x$. The rule is neither arithmetic nor geometric, so step through it.`,
      slips: [[v => v.s, 'That is $a_4$. Apply the rule one more time.']]
    },
    {
      question: S`Evaluate $\sum_{k=1}^{@n} k^2$.`,
      first: { n: 4 },
      draw: r => ({ n: r.int(3, 9) }),
      work: v => { const list = Array.from({ length: v.n }, (_, i) => (i + 1) ** 2); return { l: list.join(' + '), x: list.reduce((a, b) => a + b, 0) }; },
      explanation: '$@l = @x$.',
      slips: [[v => (v.n * (v.n + 1) / 2) ** 2, 'Square each term first, and add after that.']]
    },
    {
      question: S`Evaluate $\sum_{k=@a}^{@b} @mk$.`,
      first: { a: 3, b: 40, m: 2 },
      draw: r => { const a = r.int(2, 6); return { a, b: a + r.int(15, 40), m: r.int(2, 6) }; },
      work: v => ({ n: v.b - v.a + 1, p: v.m * v.a, q: v.m * v.b, x: (v.b - v.a + 1) * v.m * (v.a + v.b) / 2 }),
      explanation: S`There are @n terms from @p to @q: $\frac{@n(@p + @q)}{2} = @x$.`,
      slips: [[v => (v.b - v.a) * (v.p + v.q) / 2, 'Both end values of $k$ count, so there is one more term than the difference of the limits.']]
    },
    {
      question: S`Find the sum $@a + @b + @c + \cdots$ (infinitely many terms).`,
      first: { d: 2, p: 1, k: 20 },
      draw: r => { const [p, d] = r.pick([[1, 2], [1, 3], [1, 4], [2, 3], [1, 5], [3, 4]]); return { p, d, k: r.int(2, 20) }; },
      work: (v, w) => ({ a: v.d * v.d * v.k, b: v.p * v.d * v.k, c: v.p * v.p * v.k, r: w.frac(v.p, v.d), x: v.d * v.d * v.k * v.d / (v.d - v.p) }),
      when: v => Number.isInteger(v.x) && v.a <= 400,
      explanation: S`The ratio is $@r$, so the sum is $\frac{@a}{1 - @r} = @x$.`,
      slips: [[v => v.a + v.b + v.c, 'That adds only the three terms shown. Use the formula for the whole series.']]
    },
    {
      question: 'Find the coefficient of $x^3$ in $(x + @a)^@n$.',
      first: { a: 2, n: 5 },
      draw: r => ({ a: r.int(2, 4), n: r.int(5, 8) }),
      work: v => { const b = v.n * (v.n - 1) * (v.n - 2) / 6; return { e: v.n - 3, b, x: b * v.a ** (v.n - 3) }; },
      explanation: S`The term is $\binom{@n}{3} x^3 \cdot @a^@e$, and $@b \cdot @a^@e = @x$.`,
      slips: [[v => v.b, 'The other factor @a also enters the term, raised to the power @e.']]
    },
    {
      question: 'You save @s dollars in month 1 and increase the amount by @d dollars each month. Find the total saved after @n months, in dollars.',
      first: { s: 100, d: 15, n: 24 },
      draw: r => ({ s: 10 * r.int(3, 20), d: 5 * r.int(1, 8), n: r.pick([12, 18, 24, 30, 36]) }),
      work: v => { const l = v.s + (v.n - 1) * v.d; return { l, h: v.n / 2, t: v.s + l, x: v.n / 2 * (v.s + l) }; },
      explanation: S`The last deposit is @l, so the total is $@h \cdot @t = @x$.`,
      slips: [[v => v.n * v.s, 'Each month is larger than the one before. Add up the increases as well.']]
    },
    {
      question: S`A ball drops from @h m and each bounce reaches $@p/@q$ of the previous height. Find the total vertical distance traveled, in meters.`,
      first: { h: 2, p: 3, q: 4 },
      draw: r => { const [p, q] = r.pick([[1, 2], [2, 3], [3, 4], [4, 5], [3, 5]]); return { h: r.int(2, 12), p, q }; },
      work: (v, w) => ({ k: w.round(v.p / (v.q - v.p), 2), x: w.round(v.h + 2 * v.h * v.p / (v.q - v.p), 2) }),
      hint: '<p>Count up and down separately after the first drop.</p>',
      explanation: S`The fall is @h. Each later height is covered twice: $@h + 2 \cdot @h \cdot \frac{@p/@q}{1 - @p/@q} = @x$.`,
      slips: [[(v, w) => w.round(v.h * v.q / (v.q - v.p), 2), 'After the first drop, the ball travels each height twice, up and down.']],
      check: v => Math.abs(v.h * (v.q + v.p) / (v.q - v.p) - v.x) < 1e-9
    },
    {
      question: S`Find the constant term in $\left(x + \frac{1}{x}\right)^@e$.`,
      first: { n: 6 },
      draw: r => ({ n: 2 * r.int(2, 7) }),
      work: v => { const h = v.n / 2; let b = 1; for (let i = 1; i <= h; i++) b = b * (v.n - h + i) / i; return { h, e: v.n < 10 ? String(v.n) : `{${v.n}}`, x: Math.round(b) }; },
      explanation: S`The powers cancel when $k = @h$: $\binom{@n}{@h} = @x$.`,
      slips: [[v => v.n, 'The constant term takes $x$ from half of the factors. Count the ways to choose them.']]
    },
    {
      question: 'A loan of @p dollars grows by @r percent each month, and you pay @m dollars at the end of each month. Find the balance after 3 payments, to 2 decimal places.',
      first: { p: 1000, r: 1, m: 100 },
      draw: r => ({ p: r.pick([1000, 1500, 2000, 2500, 3000, 5000]), r: r.int(1, 3), m: r.pick([100, 150, 200, 250, 300]) }),
      work: (v, w) => { const g = 1 + v.r / 100; let b = v.p; for (let i = 0; i < 3; i++) b = b * g - v.m; return { g: w.round(g, 2), x: w.round(b, 2) }; },
      explanation: S`$@p \cdot @g^3 - @m(1 + @g + @g^2) \approx @x$.`,
      slips: [[v => v.p - 3 * v.m, 'The loan grows each month before you pay. Apply the growth, subtract the payment, and repeat.']]
    },
    {
      question: S`How many terms of $1 + 2 + 4 + \cdots$ are needed for the sum to exceed @l?`,
      first: { l: 1000 },
      draw: r => ({ l: r.pick([50, 100, 200, 300, 500, 1000, 1500, 2000, 3000, 5000, 10000, 20000]) }),
      work: v => { const x = Math.floor(Math.log2(v.l + 1)) + 1; return { x, s: 2 ** x - 1 }; },
      explanation: S`The sum of $n$ terms is $2^n - 1$, and $2^{@x} - 1 = @s$.`,
      slips: [[v => v.x - 1, 'With that many terms the sum is still below the target. Add one more term.']],
      check: v => 2 ** v.x - 1 > v.l && 2 ** (v.x - 1) - 1 <= v.l
    }
  ];

  numbers['precalculus::polar-complex-plane'] = [
    {
      question: 'Find $|@a - @bi|$.',
      first: { a: 5, b: 12, x: 13 },
      draw: r => { const [a, b, x] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29]]); return { a, b, x }; },
      work: v => ({ p: v.a * v.a, q: v.b * v.b }),
      explanation: S`$\sqrt{@p + @q} = @x$.`,
      slips: [[v => v.a + v.b, 'The modulus is a distance in the plane. Square both parts, add, and take the root.']]
    },
    {
      question: S`A point has polar coordinates $(@r, @t^\circ)$. Find its $x$-coordinate.`,
      first: { r: 6, t: 60 },
      draw: r => ({ r: 2 * r.int(2, 12), t: r.pick([60, 120, 240, 300]) }),
      work: v => { const s = v.t === 60 || v.t === 300 ? 1 : -1; return { c: s > 0 ? S`\frac{1}{2}` : S`\left(-\frac{1}{2}\right)`, x: s * v.r / 2 }; },
      explanation: S`$@r \cdot @c = @x$.`,
      slips: [[(v, w) => w.round(v.r * Math.sin(v.t * Math.PI / 180), 2), 'That is the $y$-coordinate. The $x$-coordinate uses the cosine.']],
      check: v => Math.abs(v.r * Math.cos(v.t * Math.PI / 180) - v.x) < 1e-9
    },
    {
      question: S`Find the argument of $@s@a @o @ai$ in degrees, in $[0^\circ, 360^\circ)$.`,
      first: { s: '-', a: 4, o: '+' },
      draw: r => ({ s: r.pick(['', '-']), a: r.int(2, 12), o: r.pick(['+', '-']) }),
      work: v => { const x = v.s ? (v.o === '+' ? 135 : 225) : (v.o === '+' ? 45 : 315); return { x, g: { 45: 'I', 135: 'II', 225: 'III', 315: 'IV' }[x] }; },
      explanation: S`Quadrant @g with a $45^\circ$ reference angle gives $@x^\circ$.`,
      slips: [[v => (v.x + 180) % 360, 'That angle points to the opposite side. Check the signs of the two parts to find the quadrant.']],
      check: v => { const re = (v.s ? -1 : 1) * v.a, im = (v.o === '+' ? 1 : -1) * v.a; return (Math.atan2(im, re) * 180 / Math.PI + 360) % 360 === v.x; }
    },
    {
      question: S`$z$ has modulus @m and argument $@a^\circ$; $w$ has modulus @n and argument $@b^\circ$. Find the real part of $zw$.`,
      first: { m: 3, a: 40, n: 5, b: 80 },
      draw: r => { const s = r.pick([60, 120, 240, 300]), a = 5 * r.int(2, 10); return { m: r.int(2, 9), a, n: r.int(2, 9), b: s - a }; },
      work: v => { const s = v.a + v.b, c = s === 60 || s === 300 ? 1 : -1; return { s, p: v.m * v.n, x: c * v.m * v.n / 2 }; },
      when: v => v.b > 0 && v.b !== v.a,
      explanation: S`$@p\cos @s^\circ = @x$.`,
      slips: [[v => v.p, 'That is the modulus of $zw$. Multiply it by the cosine of the sum of the arguments.']],
      check: v => Math.abs(v.m * v.n * Math.cos((v.a + v.b) * Math.PI / 180) - v.x) < 1e-9
    },
    {
      question: S`Find $(1 + i)^{@n}$. Give the imaginary part.`,
      first: { n: 10 },
      draw: r => ({ n: r.pick([5, 6, 7, 9, 10, 11, 13, 14, 15]) }),
      work: v => { const x = Math.round(Math.sqrt(2) ** v.n * Math.sin(v.n * Math.PI / 4)); return { a: 45 * v.n, x }; },
      explanation: S`The modulus is $(\sqrt{2})^{@n}$ and the angle is $@a^\circ$: $(\sqrt{2})^{@n} \cdot \sin @a^\circ = @x$.`,
      slips: [[v => -v.x, 'Check the quadrant of the angle. It fixes the sign of the imaginary part.']],
      check: v => { let a = 1, b = 0; for (let i = 0; i < v.n; i++) [a, b] = [a - b, a + b]; return b === v.x; }
    },
    {
      question: S`A point has polar coordinates $(-@r, @t^\circ)$. Find its $x$-coordinate.`,
      first: { r: 4, t: 120 },
      draw: r => ({ r: 2 * r.int(2, 12), t: r.pick([60, 120, 240, 300]) }),
      work: v => { const s = v.t === 60 || v.t === 300 ? 1 : -1; return { c: s > 0 ? S`\frac{1}{2}` : S`\left(-\frac{1}{2}\right)`, x: -s * v.r / 2 }; },
      hint: '<p>The conversion formulas also hold for negative r.</p>',
      explanation: S`$x = r\cos\theta = -@r \cdot @c = @x$. The negative radius sends the point opposite to the direction $@t^\circ$.`,
      slips: [[v => -v.x, 'The radius is negative. Keep its sign when you multiply by the cosine.']],
      check: v => Math.abs(-v.r * Math.cos(v.t * Math.PI / 180) - v.x) < 1e-9
    },
    {
      question: S`The polar equation $r = @d\cos\theta$ is a circle. Find its radius.`,
      first: { d: 4 },
      draw: r => ({ d: r.int(3, 30) }),
      work: (v, w) => ({ x: v.d / 2, q: w.round(v.d * v.d / 4, 2) }),
      hint: '<p>Multiply both sides by r.</p>',
      explanation: S`Multiply by $r$: $x^2 + y^2 = @dx$, so $(x-@x)^2 + y^2 = @q$. The radius is $\frac{@d}{2} = @x$.`,
      slips: [[v => v.d, 'That number is the diameter of the circle. Complete the square to find the radius.']]
    },
    {
      question: 'How many distinct complex numbers satisfy $z^@e = 1$ and have positive imaginary part?',
      first: { n: 7 },
      draw: r => ({ n: r.int(5, 9) + 2 * r.int(0, 8) }),
      work: v => ({ e: v.n < 10 ? String(v.n) : `{${v.n}}`, x: Math.floor((v.n - 1) / 2), l: Array.from({ length: Math.floor((v.n - 1) / 2) }, (_, i) => i + 1).join(', ') }),
      explanation: 'The arguments for k = @l are below a half turn, so the count is @x.',
      slips: [[v => v.n, 'That counts all roots. Keep only those above the real axis.']],
      check: v => Array.from({ length: v.n }, (_, k) => k).filter(k => Math.sin(2 * Math.PI * k / v.n) > 1e-9).length === v.x
    },
    {
      question: S`Find the distance between the polar points $(@a, @s^\circ)$ and $(@b, @t^\circ)$, to 2 decimal places.`,
      first: { a: 3, s: 20, b: 5 },
      draw: r => ({ a: r.int(2, 9), s: 5 * r.int(1, 12), b: r.int(2, 9) }),
      work: (v, w) => { const n = v.a * v.a + v.b * v.b - v.a * v.b; return { t: v.s + 60, n, x: w.round(Math.sqrt(n), 2) }; },
      when: v => v.a !== v.b && !Number.isInteger(Math.sqrt(v.n)),
      hint: '<p>The two radii and the segment form a triangle.</p>',
      explanation: S`The angle between the radii is $60^\circ$, so the law of cosines gives $\sqrt{@n} \approx @x$.`,
      slips: [[(v, w) => w.round(Math.sqrt(v.a * v.a + v.b * v.b), 2), 'The radii do not meet at a right angle. Include the cosine term.']]
    },
    {
      question: 'Find the area of the triangle whose vertices are the three cube roots of @n, to 3 decimal places.',
      first: { k: 1 },
      draw: r => ({ k: r.int(2, 10) }),
      work: (v, w) => ({ n: v.k ** 3, m: 3 * v.k * v.k, x: w.round(3 * Math.sqrt(3) * v.k * v.k / 4, 3) }),
      explanation: S`Each root has modulus @k. Three triangles from the center give $\frac{@m\sqrt{3}}{4} \approx @x$.`,
      slips: [[(v, w) => w.round(v.x / 3, 3), 'That is one of the three triangles from the center. Add all three.']]
    },
    {
      question: S`$z = \cos @t^\circ + i\sin @t^\circ$. Find the smallest positive integer $n$ with $z^n = -1$.`,
      first: { t: 12 },
      draw: r => ({ t: r.pick([4, 5, 6, 9, 10, 12, 15, 18, 20, 36, 45]) }),
      work: v => ({ x: 180 / v.t }),
      explanation: S`$@tn = 180 + 360k$, smallest at $n = \frac{180}{@t} = @x$.`,
      slips: [[v => 2 * v.x, 'At that power $z^n$ equals 1. The value $-1$ is half a turn.']]
    }
  ];

})();
