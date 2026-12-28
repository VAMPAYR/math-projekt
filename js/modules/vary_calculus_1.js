/* Problems of Calculus 1A: Limits and Derivatives that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs calculus-1 tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  const term = (c, tail) => `${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 && tail ? '' : Math.abs(c)}${tail}`;

  numbers['calculus-1::limits-continuity'] = [
    {
      question: S`$\lim_{x \to @a} (x^2 @s) =$?`,
      first: { a: 2, b: -1 },
      draw: r => ({ a: r.int(3, 9), b: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ s: w.plus(v.b), q: v.a * v.a, x: v.a * v.a + v.b }),
      when: v => v.x !== 0 && v.b !== v.a * v.a - 2 * v.a,
      explanation: S`A polynomial is continuous, so put in $@a$: $@a^2 @s = @x$.`,
      slips: [
        [v => 2 * v.a + v.b, S`The square means $@a$ times $@a$. You doubled $@a$.`],
        [v => v.q, S`The number after the square belongs to the limit as well.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} (@a\cos x @s) =$?`,
      first: { a: 5, b: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ s: w.plus(v.b), x: v.a + v.b }),
      when: v => v.a + v.b !== 0 && v.a !== v.b,
      explanation: S`Cosine is continuous and $\cos 0 = 1$, so the limit is $@a \cdot 1 @s = @x$.`,
      slips: [
        [v => v.b, S`You used $0$ for $\cos 0$. The cosine of $0$ is $1$.`],
        [v => v.a, S`The number after the cosine belongs to the limit as well.`]
      ]
    },
    {
      question: S`$\lim_{x \to @a} \frac{x^2 - @q}{x - @a} =$?`,
      first: { a: 1 },
      draw: r => ({ a: r.int(2, 15) }),
      work: v => ({ q: v.a * v.a, x: 2 * v.a }),
      explanation: S`Factor: $\frac{(x-@a)(x+@a)}{x-@a} = x + @a$, which goes to $@a + @a = @x$.`,
      slips: [
        [v => 0, S`Both the top and the bottom are $0$ at $x = @a$, so this form says nothing yet. Factor the top first.`],
        [v => v.a, S`After you cancel, $x + @a$ is left. Put $x = @a$ into it.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{\sin(@ax)}{x} =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 15) }),
      work: v => ({ x: v.a }),
      explanation: S`$\frac{\sin(@ax)}{x} = @a \cdot \frac{\sin(@ax)}{@ax}$, and the last fraction goes to $1$. So the limit is $@a \cdot 1 = @x$.`,
      slips: [
        [v => 1, S`The limit $\frac{\sin u}{u} = 1$ needs the same $u$ inside the sine and below. Here the bottom is only $x$.`],
        [v => 0, S`The top and the bottom both go to $0$, so compare how fast they shrink.`]
      ]
    },
    {
      question: S`$\lim_{x \to \infty} \frac{@ax}{x+@b} =$?`,
      first: { a: 5, b: 3 },
      draw: r => ({ a: r.int(2, 15), b: r.int(2, 15) }),
      work: v => ({ x: v.a }),
      when: v => v.a !== v.b,
      explanation: S`Divide by $x$: $\frac{@a}{1+@b/x}$. The term $@b/x$ goes to $0$, so the limit is $@a$.`,
      check: v => v.x === v.a,
      slips: [
        [v => 0, S`The top grows as well as the bottom. Divide both by $x$ first.`],
        [v => v.a / v.b, S`For very large $x$, the number $@b$ hardly matters next to $x$.`]
      ]
    },
    {
      question: S`$\lim_{x \to @c} (@ax + @b) =$?`,
      first: { c: 2, a: 3, b: 1 },
      draw: r => ({ c: r.int(2, 9), a: r.int(2, 9), b: r.int(1, 12) }),
      work: v => ({ x: v.a * v.c + v.b }),
      when: v => v.a * v.c !== v.a + v.c,
      explanation: S`Direct substitution: $@a \cdot @c + @b = @x$.`,
      slips: [
        [v => v.a + v.c + v.b, S`$@ax$ means $@a$ times $x$. Multiply before you add.`],
        [v => v.a * (v.c + v.b), S`Only $x$ is multiplied by $@a$. Add $@b$ afterward.`]
      ]
    },
    {
      question: S`$\lim_{x \to \infty} \frac{@ax^2 + @b}{x^2 - @c} =$?`,
      first: { a: 3, b: 1, c: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(1, 12), c: r.int(1, 12) }),
      work: v => ({ x: v.a }),
      when: v => v.a * v.c !== -v.b,
      explanation: S`Divide by $x^2$: $\frac{@a + @b/x^2}{1 - @c/x^2}$. The small terms go to $0$, so the limit is $@a$.`,
      check: v => v.x === v.a,
      slips: [
        [v => -v.b / v.c, S`That is the value at $x = 0$. Here $x$ grows without bound, so the highest powers decide.`],
        [v => 0, S`The top and the bottom have the same highest power. Divide both by $x^2$.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{e^{@ax} - 1}{@bx} =$?`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      when: v => v.a !== v.b,
      accept: (v, w) => [w.slash(v.a, v.b)],
      hint: S`<p>Compare the expression with the limit of $\frac{e^u - 1}{u}$ as $u$ goes to zero.</p>`,
      explanation: S`Write it as $\frac{@a}{@b} \cdot \frac{e^{@ax} - 1}{@ax}$. The second fraction goes to $1$, so the limit is $@f$.`,
      check: v => Math.abs((Math.exp(v.a * 1e-7) - 1) / (v.b * 1e-7) - v.x) < 1e-4,
      slips: [
        [v => 1 / v.b, S`The exponent is $@ax$. Its factor $@a$ stays in the limit.`],
        [v => 1, S`The limit is $1$ only when the bottom equals the exponent. Here they are $@bx$ and $@ax$.`]
      ]
    },
    {
      question: S`$\lim_{x \to @c} @k =$?`,
      first: { c: 5, k: 7 },
      draw: r => ({ c: r.int(1, 12), k: r.int(2, 40) }),
      work: v => ({ x: v.k }),
      when: v => v.c !== v.k,
      explanation: S`The limit of a constant is the constant: $@k$.`,
      check: v => v.x === v.k,
      slips: [
        [v => v.c, S`That is the number $x$ approaches. The function has the same value at every $x$.`],
        [v => 0, S`The derivative of a constant is $0$, but the question asks for a limit.`]
      ]
    },
    {
      question: S`A function $f$ is continuous on $[@p, @q]$ with $f(@p) = @c$ and $f(@q) = @d$. How many of the numbers $@l$ must $f(x)$ equal at some $x$ between $@p$ and $@q$?`,
      first: { p: 1, q: 5, c: -2, d: 7, g: -4, h: 0, i: 3, j: 8, k: 10 },
      draw: r => ({ p: r.int(0, 3), q: r.int(4, 9), c: r.int(-8, 8), d: r.int(-8, 8), g: r.int(-12, 12), h: r.int(-12, 12), i: r.int(-12, 12), j: r.int(-12, 12), k: r.int(-12, 12) }),
      work: v => { const list = [v.g, v.h, v.i, v.j, v.k].sort((a, b) => a - b), lo = Math.min(v.c, v.d), hi = Math.max(v.c, v.d), inside = list.filter(n => n > lo && n < hi); return { l: list.join(', '), e: lo, f: hi, t: inside.join(', '), x: inside.length }; },
      when: v => Math.abs(v.c - v.d) >= 5 && new Set([v.c, v.d, v.g, v.h, v.i, v.j, v.k]).size === 7 && v.x >= 1 && v.x <= 4,
      explanation: S`The intermediate value theorem guarantees every number between $@e$ and $@f$. From the list these are $@t$, so the count is @x.`,
      check: v => v.x === [v.g, v.h, v.i, v.j, v.k].filter(n => (n - v.c) * (n - v.d) < 0).length,
      slips: [
        [v => 5 - v.x, S`You counted the numbers outside the two end values. The theorem promises the ones between them.`],
        [v => 5, S`A continuous function may miss numbers that do not lie between its end values.`]
      ]
    },
    {
      question: S`For every $x$, $|f(x) @s| \le @k(x - @c)^2$. Find $\lim_{x \to @c} f(x)$.`,
      first: { l: 7, k: 3, c: 2 },
      draw: r => ({ l: r.int(-12, 20), k: r.int(2, 9), c: r.int(1, 9) }),
      work: (v, w) => ({ s: w.plus(-v.l), x: v.l }),
      when: v => v.l !== 0 && v.l !== v.c,
      explanation: S`The bound $@k(x - @c)^2$ goes to $0$ as $x \to @c$. So the distance from $f(x)$ to $@l$ goes to $0$, and the limit is $@l$.`,
      check: v => v.x === v.l,
      slips: [
        [v => 0, S`The distance $|f(x) @s|$ goes to $0$. Ask what this says about $f(x)$ itself.`],
        [v => v.c, S`That is the number $x$ approaches. The question asks what $f(x)$ approaches.`]
      ]
    },
    {
      question: S`$f(x) = @ax + @b$ for $x \lt @c$, and $f(x) = x^2 + @d$ for $x \ge @c$. What is $\lim_{x \to @c^+} f(x) - \lim_{x \to @c^-} f(x)$?`,
      first: { a: 2, b: 1, c: 3, d: 4 },
      draw: r => ({ a: r.int(2, 6), b: r.int(1, 9), c: r.int(2, 9), d: r.int(1, 12) }),
      work: v => { const R = v.c * v.c + v.d, L = v.a * v.c + v.b; return { q: v.c * v.c, R, L, x: R - L }; },
      when: v => v.x !== 0,
      explanation: S`From the right: $@c^2 + @d = @R$. From the left: $@a \cdot @c + @b = @L$. The difference is $@R - @L = @x$.`,
      slips: [
        [v => -v.x, S`You subtracted in the other order. Start with the limit from the right.`],
        [v => v.R + v.L, S`The question asks for the difference of the two limits, not their sum.`]
      ]
    },
    {
      question: S`$f$ is continuous at $x = @c$, and $\lim_{x \to @c} (@af(x) @s) = @d$. What is $f(@c)$?`,
      first: { c: 4, a: 3, b: 2, x: 5 },
      draw: r => ({ c: r.int(1, 9), a: r.int(2, 9), b: r.sign() * r.int(1, 12), x: r.int(-9, 12) }),
      work: (v, w) => ({ s: w.plus(v.b), d: v.a * v.x + v.b, m: v.a * v.x }),
      when: v => v.x !== 0 && v.d !== 0 && v.d !== v.x && v.d !== (v.d + v.b) / v.a,
      explanation: S`Continuity gives $\lim f(x) = f(@c)$, so $@af(@c) @s = @d$. Then $@af(@c) = @m$ and $f(@c) = @x$.`,
      check: v => v.a * v.x + v.b === v.d,
      slips: [
        [v => v.d, S`That is the limit of the whole expression. Solve for $f(@c)$.`],
        [v => (v.d + v.b) / v.a, S`Move the constant to the other side with the opposite sign before you divide.`]
      ]
    },
    {
      question: S`$\lim_{x \to @a} x^2 =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.sign() * r.int(3, 15) }),
      work: v => ({ x: v.a * v.a, l: v.a < 0 ? `(${v.a})` : String(v.a) }),
      explanation: S`Direct substitution: $@l^2 = @x$.`,
      slips: [
        [v => 2 * v.a, S`The square means the number times itself. You doubled it.`],
        [v => -v.x, S`The sign is wrong. A square is never negative.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{\tan(@ax)}{@bx} =$?`,
      first: { a: 3, b: 7 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      when: v => v.a !== v.b,
      accept: (v, w) => [w.slash(v.a, v.b)],
      explanation: S`Write it as $\frac{@a}{@b} \cdot \frac{\sin(@ax)}{@ax} \cdot \frac{1}{\cos(@ax)}$. The last two factors go to $1$, so the limit is $@f$.`,
      check: v => Math.abs(Math.tan(v.a * 1e-6) / (v.b * 1e-6) - v.x) < 1e-6,
      slips: [
        [v => 1, S`The tangent holds $@ax$ and the bottom holds $@bx$. They must match before the limit is $1$.`],
        [v => v.b / v.a, S`You turned the fraction over. The number inside the tangent goes on top.`]
      ]
    },
    {
      question: S`The graph of $f(x) = \frac{x^2 @m @n}{x @k}$ has a hole at $x = @c$. What is the $y$ value of the hole?`,
      first: { c: 2, e: 3 },
      draw: r => ({ c: r.sign() * r.int(1, 9), e: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ m: term(-(v.c + v.e), 'x'), n: term(v.c * v.e, ''), k: w.plus(-v.c), j: w.plus(-v.e), l: v.c < 0 ? `(${v.c})` : String(v.c), x: v.c - v.e }),
      when: v => v.c !== v.e && v.c + v.e !== 0,
      explanation: S`Factor: $\frac{(x @k)(x @j)}{x @k} = x @j$. At $x = @c$ this gives $@l @j = @x$.`,
      slips: [
        [v => 0, S`Putting $@c$ into the fraction gives $0$ over $0$, which is not a value. Cancel the common factor first.`],
        [v => v.c, S`That is the $x$ value of the hole. Put it into the simplified formula.`]
      ]
    },
    {
      question: S`At which $x$ does the graph of $f(x) = \frac{x @k}{x^2 @m @n}$ have a vertical asymptote?`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ k: w.plus(-v.a), j: w.plus(-v.b), m: term(-(v.a + v.b), 'x'), n: term(v.a * v.b, ''), x: v.b }),
      when: v => v.a !== v.b && v.a + v.b !== 0,
      explanation: S`$f(x) = \frac{x @k}{(x @k)(x @j)}$. The factor $x @k$ cancels and leaves a hole. The factor $x @j$ stays, so the asymptote is at $x = @x$.`,
      check: v => v.x === v.b,
      slips: [
        [v => v.a, S`This factor cancels with the top, so the graph has only a hole there.`],
        [v => -v.b, S`Set the remaining factor equal to $0$ and watch its sign.`]
      ]
    },
    {
      question: S`$\lim_{x \to @c^-} \frac{@a|x - @c|}{x - @c} =$?`,
      first: { c: 3, a: 5 },
      draw: r => ({ c: r.int(1, 15), a: r.int(2, 12) }),
      work: v => ({ x: -v.a }),
      explanation: S`For $x \lt @c$, $|x - @c| = -(x - @c)$. The fraction equals $-@a$ there, so the limit is $@x$.`,
      check: v => v.x === -v.a,
      slips: [
        [v => v.a, S`That is the limit from the right. On the left, $x - @c$ is negative, but its absolute value is positive.`],
        [v => 0, S`The top and the bottom shrink together, and their ratio keeps the same size.`]
      ]
    },
    {
      question: S`Let $f(x) = @ax + @b$, so that $\lim_{x \to @c} f(x) = @L$. What is the largest $\delta$ such that $|f(x) - @L| \lt @e$ whenever $0 \lt |x - @c| \lt \delta$?`,
      first: { a: 4, b: 1, c: 2, k: 5 },
      draw: r => ({ a: r.pick([2, 4, 5, 8, 10]), b: r.int(1, 9), c: r.int(1, 9), k: r.int(1, 25) }),
      work: (v, w) => ({ L: v.a * v.c + v.b, e: w.round(v.a * v.k / 100, 2), x: w.round(v.k / 100, 2) }),
      explanation: S`$|f(x) - @L| = @a|x - @c|$. This is less than $@e$ exactly when $|x - @c| \lt \frac{@e}{@a}$, so $\delta = \frac{@e}{@a} = @x$.`,
      slips: [
        [v => v.e, S`That is the allowed error in $f(x)$. The values of $f$ change $@a$ times as fast as $x$.`],
        [v => Number((v.e * v.a).toFixed(2)), S`Divide the allowed error by the slope. A steep line needs a smaller $\delta$.`]
      ]
    },
    {
      question: S`Suppose $@mx @s \leq f(x) \leq x^2 + @c$ for every $x$. Find $\lim_{x \to @p} f(x)$.`,
      first: { p: 2, c: 3 },
      draw: r => ({ p: r.int(2, 9), c: r.int(1, 30) }),
      work: (v, w) => ({ m: 2 * v.p, b: v.c - v.p * v.p, s: w.plus(v.c - v.p * v.p), x: v.p * v.p + v.c }),
      when: v => v.b !== 0,
      explanation: S`Both bounds approach $@x$ as $x \to @p$: $@m \cdot @p @s = @x$ and $@p^2 + @c = @x$. The squeeze theorem gives the same limit for $f$, even though its formula is unknown.`,
      slips: [
        [v => v.b, S`That is the lower bound at $x = 0$. Put in the number that $x$ approaches.`],
        [v => 2 * v.x, S`Do not add the two bounds. Both lead to the same value, and $f$ is trapped there.`]
      ]
    },
    {
      question: S`$\lim_{x \to -\infty} \frac{@hx - @a}{\sqrt{@qx^2 + 1}} =$?`,
      first: { m: 1, a: 5, k: 2 },
      draw: r => ({ m: r.int(1, 9), a: r.int(1, 12), k: r.int(2, 9) }),
      work: (v, w) => ({ h: w.lead(v.m), q: v.k * v.k, f: w.frac(-v.m, v.k), x: -v.m / v.k }),
      accept: (v, w) => [w.slash(-v.m, v.k)],
      explanation: S`For negative $x$, $\sqrt{@qx^2 + 1} = -x\sqrt{@q + 1/x^2}$. Divide by $x$, and the limit is $@f$.`,
      check: v => Math.abs((v.m * -1e6 - v.a) / Math.sqrt(v.q * 1e12 + 1) - v.x) < 1e-4,
      slips: [
        [v => v.m / v.k, S`Here $x$ is negative, so $\sqrt{x^2} = -x$. Check the sign.`],
        [v => -v.m / v.q, S`Take the square root of $@q$ as well. The bottom grows like $@k|x|$.`]
      ]
    },
    {
      question: S`$\lim_{x \to \infty} \left(@a + \frac{@b}{x}\right) =$?`,
      first: { a: 4, b: 9 },
      draw: r => ({ a: r.int(2, 20), b: r.int(2, 30) }),
      work: v => ({ x: v.a }),
      when: v => v.a !== v.b,
      explanation: S`$\frac{@b}{x}$ goes to $0$, so the limit is $@a$.`,
      check: v => v.x === v.a,
      slips: [
        [v => v.a + v.b, S`The fraction $\frac{@b}{x}$ does not stay $@b$. It shrinks as $x$ grows.`],
        [v => 0, S`Only the fraction goes to $0$. The other term stays.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{\sqrt{x + @q} - @a}{x} =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ q: v.a * v.a, d: 2 * v.a, x: 1 / (2 * v.a) }),
      accept: (v, w) => [w.slash(1, 2 * v.a)],
      explanation: S`Multiply by $\sqrt{x + @q} + @a$. The top becomes $x$, so the fraction equals $\frac{1}{\sqrt{x + @q} + @a}$. It goes to $\frac{1}{@a + @a} = \frac{1}{@d}$.`,
      check: v => Math.abs((Math.sqrt(1e-7 + v.q) - v.a) / 1e-7 - v.x) < 1e-5,
      slips: [
        [v => 0, S`The top and the bottom are both $0$ at $x = 0$. Rewrite the fraction first.`],
        [v => 1 / v.a, S`At $x = 0$ the bottom is the root plus the number, so it holds two equal parts.`]
      ]
    },
    {
      question: S`$f(x) = x + @b$ for $x \ne @a$, and $f(@a) = @c$. Find $\lim_{x \to @a} f(x)$.`,
      first: { a: 8, b: 1, c: 0 },
      draw: r => ({ a: r.int(2, 15), b: r.int(1, 12), c: r.int(0, 30) }),
      work: v => ({ x: v.a + v.b }),
      when: v => v.c !== v.x && v.c !== v.b && v.c !== v.a,
      explanation: S`Near $@a$, but not at $@a$, the values are $x + @b$, which tends to $@a + @b = @x$. The value $f(@a) = @c$ does not matter.`,
      slips: [
        [v => v.c, S`That is the value at the point. A limit looks at the values near the point.`],
        [v => v.a, S`That is the number $x$ approaches. Put it into the formula.`]
      ]
    },
    {
      question: S`$\lim_{x \to @a} \frac{x^2 - @q}{x^2 @m @n} =$?`,
      first: { a: 5, b: 2 },
      draw: r => ({ a: r.int(2, 9), b: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ q: v.a * v.a, m: term(-(v.a + v.b), 'x'), n: term(v.a * v.b, ''), j: w.plus(-v.b), t: 2 * v.a, d: v.a - v.b, f: w.frac(2 * v.a, v.a - v.b), x: 2 * v.a / (v.a - v.b) }),
      when: v => v.a !== v.b && v.a + v.b !== 0 && Math.abs(v.x) !== 1,
      accept: (v, w) => [w.slash(v.t, v.d)],
      explanation: S`$\frac{(x - @a)(x + @a)}{(x - @a)(x @j)} = \frac{x + @a}{x @j}$. At $x = @a$ this gives $@f$.`,
      check: v => { const h = v.a + 1e-6; return Math.abs((h * h - v.q) / (h * h - (v.a + v.b) * h + v.a * v.b) - v.x) < 1e-3; },
      slips: [
        [v => 1, S`Both leading terms are $x^2$, but $x$ does not go to infinity here. Factor and cancel.`],
        [v => v.d / v.t, S`You turned the fraction over. Keep the factor from the top on top.`]
      ]
    },
    {
      question: S`A parking garage charges @a dollars for a stay of up to @h hours, and @b dollars for a longer stay of up to @k hours. $P(t)$ is the price in dollars for $t$ hours. What is $\lim_{t \to @h^+} P(t) - \lim_{t \to @h^-} P(t)$?`,
      first: { a: 6, j: 4, h: 2, m: 2 },
      draw: r => ({ a: r.int(3, 15), j: r.int(2, 9), h: r.int(2, 5), m: r.int(1, 4) }),
      work: v => ({ b: v.a + v.j, k: v.h + v.m, x: v.j }),
      explanation: S`Just before $@h$ hours the price is @a dollars, and just after it is @b dollars. The difference is $@b - @a = @x$.`,
      slips: [
        [v => v.b, S`That is the limit from the right alone. Subtract the limit from the left.`],
        [v => -v.j, S`You subtracted in the other order. Start with the limit from the right.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{1 - \cos(@ax)}{x^2} =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ q: v.a * v.a, f: w.frac(v.a * v.a, 2), x: v.a * v.a / 2 }),
      accept: (v, w) => [w.slash(v.q, 2), String(v.x)],
      hint: S`<p>Multiply by $1 + \cos$ of the same angle to get a sine squared.</p>`,
      explanation: S`The fraction equals $\frac{\sin^2(@ax)}{x^2} \cdot \frac{1}{1 + \cos(@ax)}$. The first part goes to $@a^2 = @q$ and the second to $\frac{1}{2}$, so the limit is $@f$.`,
      check: v => Math.abs((1 - Math.cos(v.a * 1e-4)) / 1e-8 - v.x) < 1e-2,
      slips: [
        [v => v.a / 2, S`The number inside the cosine appears twice in the sine squared, so it is squared.`],
        [v => v.q, S`The factor $\frac{1}{1 + \cos(@ax)}$ does not go to $1$. Work out its limit.`]
      ]
    },
    {
      question: S`$\lim_{x \to @c} \frac{x + @a}{x + @b} =$?`,
      first: { c: 3, a: 1, b: 4 },
      draw: r => ({ c: r.int(2, 9), a: r.int(1, 9), b: r.int(1, 9) }),
      work: (v, w) => ({ p: v.c + v.a, q: v.c + v.b, f: w.frac(v.c + v.a, v.c + v.b), x: (v.c + v.a) / (v.c + v.b) }),
      when: v => v.a !== v.b,
      accept: (v, w) => [w.slash(v.c + v.a, v.c + v.b)],
      explanation: S`The bottom is $@q$ at $x = @c$, so you can substitute directly. The top is $@p$, and the limit is $@f$.`,
      check: v => Math.abs((v.c + 1e-7 + v.a) / (v.c + 1e-7 + v.b) - v.x) < 1e-5,
      slips: [
        [v => 1, S`That is the limit as $x$ grows without bound. Here $x$ approaches $@c$.`],
        [(v, w) => w.slash(v.a, v.b), S`That is the value at $x = 0$. Substitute $x = @c$.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{\sin(@ax)}{\sin(@bx)} =$?`,
      first: { a: 5, b: 3 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      when: v => v.a !== v.b,
      accept: (v, w) => [w.slash(v.a, v.b)],
      explanation: S`Divide both by $x$. The top $\frac{\sin(@ax)}{x}$ goes to $@a$, and the bottom $\frac{\sin(@bx)}{x}$ goes to $@b$. The limit is $@f$.`,
      check: v => Math.abs(Math.sin(v.a * 1e-6) / Math.sin(v.b * 1e-6) - v.x) < 1e-6,
      slips: [
        [v => 1, S`The two angles differ, so the two sines do not cancel. Compare each sine with $x$.`],
        [v => v.b / v.a, S`You turned the fraction over. The number from the top sine goes on top.`]
      ]
    },
    {
      question: S`$f(x) = kx + @b$ for $x \lt @c$, and $f(x) = x^2 @s$ for $x \ge @c$. For which number $k$ are the two one-sided limits at $x = @c$ equal?`,
      first: { b: 3, c: 2, x: 4 },
      draw: r => ({ b: r.int(1, 12), c: r.int(2, 7), x: r.int(-6, 12) }),
      work: (v, w) => { const d = v.x * v.c + v.b - v.c * v.c, R = v.x * v.c + v.b; return { d, s: w.plus(d), R, m: v.x * v.c }; },
      when: v => v.x !== 0 && v.d !== 0 && v.R !== 0 && v.m !== v.R / v.c,
      explanation: S`From the left the limit is $@ck + @b$. From the right it is $@c^2 @s = @R$. So $@ck = @m$ and $k = @x$.`,
      check: v => v.x * v.c + v.b === v.c * v.c + v.d,
      slips: [
        [v => v.m, S`That is $@ck$. Divide by the number in front of $k$.`],
        [v => v.R / v.c, S`The left formula has a constant term. Subtract it before you divide.`]
      ]
    },
    {
      question: S`$\lim_{x \to @a} \frac{x^3 - @c}{x - @a} =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 10) }),
      work: v => ({ c: v.a ** 3, q: v.a * v.a, x: 3 * v.a * v.a }),
      explanation: S`$x^3 - @c = (x - @a)(x^2 + @ax + @q)$. After you cancel, put in $x = @a$: $@q + @q + @q = @x$.`,
      slips: [
        [v => v.q, S`The second factor has three terms. Put the number into all of them.`],
        [v => 0, S`The top and the bottom are both $0$ here. Factor the top and cancel first.`]
      ]
    },
    {
      question: S`$\lim_{x \to @a} \frac{\frac{1}{x} - \frac{1}{@a}}{x - @a} =$?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ q: v.a * v.a, f: w.frac(-1, v.a * v.a), x: -1 / (v.a * v.a) }),
      accept: (v, w) => [w.slash(-1, v.q)],
      explanation: S`The top equals $\frac{@a - x}{@ax}$. Dividing by $x - @a$ leaves $\frac{-1}{@ax}$, which goes to $@f$.`,
      check: v => Math.abs((1 / (v.a + 1e-6) - 1 / v.a) / 1e-6 - v.x) < 1e-5,
      slips: [
        [v => 1 / v.q, S`Check the sign. $@a - x$ is the opposite of $x - @a$.`],
        [v => 0, S`The top and the bottom are both $0$ here. Combine the fractions on top first.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \left(@a @m\sin\frac{1}{x}\right) =$?`,
      first: { a: 6, b: 3 },
      draw: r => ({ a: r.sign() * r.int(2, 20), b: r.sign() * r.int(2, 3) }),
      work: v => ({ m: term(v.b, 'x'), k: Math.abs(v.b), x: v.a }),
      when: v => v.a + v.b !== 0,
      explanation: S`Since $-1 \le \sin\frac{1}{x} \le 1$, the second term has a size of at most $@k|x|$, which goes to $0$. The limit is $@a$.`,
      check: v => v.x === v.a,
      slips: [
        [v => v.a + v.b, S`Here $x$ goes to $0$, so $x\sin\frac{1}{x}$ does not behave like $\frac{\sin u}{u}$. Bound the sine.`],
        [v => 0, S`Only the term with the sine goes to $0$. The constant stays.`]
      ]
    },
    {
      question: S`A lens with focal length $f = @f$ cm images an object at distance $u$ cm at distance $v(u) = \frac{@fu}{u - @f}$. What value does $v$ approach, in cm, as the object moves very far away?`,
      first: { f: 10 },
      draw: r => ({ f: r.int(2, 60) }),
      work: v => ({ x: v.f }),
      explanation: S`$v = \frac{@f}{1 - @f/u} \to @f$. A distant object images at the focal length.`,
      check: v => Math.abs(v.f * 1e8 / (1e8 - v.f) - v.x) < 1e-3,
      slips: [
        [v => 0, S`The top grows with $u$ as well. Divide both parts by $u$.`],
        [v => 1, S`The factor $@f$ stays on top when you divide by $u$.`]
      ]
    }
  ];

  numbers['calculus-1::derivatives'] = [
    {
      question: S`$\frac{d}{dx}[x^@n] =$?`,
      first: { n: 3 },
      draw: r => ({ n: r.int(3, 9) }),
      work: v => { const m = v.n - 1; return { m, x: `${v.n}x^${m}` }; },
      accept: v => [`${v.n}x^${v.n - 1}`, `${v.n}*x^${v.n - 1}`],
      explanation: S`Power rule: bring the exponent down and lower it by one, which gives $@nx^{@m}$.`,
      check: v => [0.7, 1.3].every(t => Math.abs(((t + 1e-6) ** v.n - (t - 1e-6) ** v.n) / 2e-6 - v.n * t ** v.m) < 1e-4),
      slips: [
        [v => `x^${v.n - 1}`, S`You lowered the exponent. The old exponent must also come down in front.`],
        [v => `${v.n}x^${v.n}`, S`The old exponent came down in front. Now lower the exponent by one.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}[@ax] =$?`,
      first: { a: 7 },
      draw: r => ({ a: r.sign() * r.int(2, 30) }),
      work: v => ({ x: v.a }),
      explanation: S`The derivative of $x$ is $1$, so the derivative of $@ax$ is $@a$.`,
      check: v => v.x === v.a,
      slips: [
        [v => 0, S`Only a constant alone has derivative $0$. Here the number multiplies $x$.`],
        [v => 1, S`The constant factor stays in front of the derivative.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}[\sin(@ax)] =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 7) }),
      work: v => ({ x: `${v.a}cos(${v.a}x)` }),
      accept: v => [`${v.a}cos(${v.a}x)`, `${v.a}*cos(${v.a}x)`],
      explanation: S`Chain rule: the derivative of $\sin(@ax)$ is $\cos(@ax)$ times $@a$, which is $@a\cos(@ax)$.`,
      check: v => [0.7, 1.3].every(t => Math.abs((Math.sin(v.a * (t + 1e-6)) - Math.sin(v.a * (t - 1e-6))) / 2e-6 - v.a * Math.cos(v.a * t)) < 1e-4),
      slips: [
        [v => `cos(${v.a}x)`, S`The inside function $@ax$ has its own derivative. Multiply by it.`],
        [v => `-${v.a}cos(${v.a}x)`, S`The derivative of sine is cosine with a plus sign.`]
      ]
    },
    {
      question: S`What is the slope of the graph of $y = (@ax + @b)e^x$ at $x = 0$?`,
      first: { a: 3, b: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 7) }),
      work: v => ({ x: v.a + v.b }),
      when: v => v.a !== v.b,
      explanation: S`Product rule: $y' = @ae^x + (@ax + @b)e^x$. At $x = 0$ this is $@a + @b = @x$.`,
      slips: [
        [v => v.a, S`You differentiated only the first factor. The product rule has a second term.`],
        [v => v.b, S`That is $y$ at $x = 0$. The slope is the derivative.`]
      ]
    },
    {
      question: S`Find $f'(@c)$ if $f(x) = x^3 - @ax$:`,
      first: { c: 2, a: 4 },
      draw: r => ({ c: r.int(2, 8), a: r.int(2, 7) }),
      work: v => ({ q: v.c * v.c, t: 3 * v.c * v.c, x: 3 * v.c * v.c - v.a }),
      when: v => v.x !== 0 && v.x !== v.c ** 3 - v.a * v.c && v.c ** 3 - v.a * v.c !== v.t,
      explanation: S`$f'(x) = 3x^2 - @a$, so $f'(@c) = @t - @a = @x$.`,
      slips: [
        [v => v.c ** 3 - v.a * v.c, S`That is $f(@c)$. Differentiate first, then put in the number.`],
        [v => v.t, S`The term $-@ax$ also has a derivative.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}[\ln(x^@n)] =$?`,
      first: { n: 2 },
      draw: r => ({ n: r.int(2, 9) }),
      work: v => ({ m: v.n === 2 ? 'x' : `x^{${v.n - 1}}`, x: `${v.n}/x` }),
      accept: v => [`${v.n}/x`, `${v.n}x^(-1)`],
      explanation: S`Chain rule: $\frac{@n@m}{x^{@n}} = \frac{@n}{x}$.`,
      check: v => [0.7, 1.3].every(t => Math.abs((Math.log((t + 1e-6) ** v.n) - Math.log((t - 1e-6) ** v.n)) / 2e-6 - v.n / t) < 1e-3),
      slips: [
        [v => `1/x^${v.n}`, S`You stopped at the outer function. Multiply by the derivative of the inside.`],
        [v => `1/x`, S`The inside is a power of $x$, not $x$ alone. Apply the chain rule.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}(@ax^@n) =$?`,
      first: { a: 5, n: 3 },
      draw: r => ({ a: r.int(2, 12), n: r.int(3, 9) }),
      work: v => ({ k: v.a * v.n, m: v.n - 1, x: `${v.a * v.n}x^${v.n - 1}` }),
      accept: v => [`${v.k}x^${v.m}`, `${v.k}*x^${v.m}`],
      explanation: S`Power rule: $@a \cdot @n = @k$, so the derivative is $@kx^{@m}$.`,
      check: v => [0.7, 1.3].every(t => Math.abs(v.a * ((t + 1e-6) ** v.n - (t - 1e-6) ** v.n) / 2e-6 - v.k * t ** v.m) < 1e-2),
      slips: [
        [v => `${v.a}x^${v.m}`, S`The exponent comes down and multiplies the number in front.`],
        [v => `${v.k}x^${v.n}`, S`Lower the exponent by one after you bring it down.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}(e^{@ax}) =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 7) }),
      work: v => ({ x: `${v.a}e^(${v.a}x)` }),
      accept: v => [`${v.a}e^(${v.a}x)`, `${v.a}e^{${v.a}x}`],
      explanation: S`Chain rule: the derivative of $e^{@ax}$ is $e^{@ax}$ times $@a$, which is $@ae^{@ax}$.`,
      check: v => [0.1, 0.2].every(t => Math.abs((Math.exp(v.a * (t + 1e-6)) - Math.exp(v.a * (t - 1e-6))) / 2e-6 - v.a * Math.exp(v.a * t)) < 1e-2),
      slips: [
        [v => `e^(${v.a}x)`, S`The exponent $@ax$ has its own derivative. Multiply by it.`],
        [v => `${v.a}x*e^(${v.a}x-1)`, S`The power rule is for a variable base. Here the variable sits in the exponent.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}(@ax^2 @m @k) =$?`,
      first: { a: 3, b: 5, c: 2 },
      draw: r => ({ a: r.int(2, 9), b: r.sign() * r.int(2, 12), c: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ m: term(v.b, 'x'), k: term(v.c, ''), d: 2 * v.a, s: w.plus(v.b), x: `${2 * v.a}x ${w.plus(v.b)}` }),
      when: v => v.b + v.c !== 0,
      accept: (v, w) => [`${v.d}x ${v.s}`],
      explanation: S`Term by term: $@ax^2$ gives $@dx$, $@bx$ gives $@b$, and the constant gives $0$. The derivative is $@dx @s$.`,
      check: v => [0.7, 1.3].every(t => Math.abs((v.a * ((t + 1e-6) ** 2 - (t - 1e-6) ** 2) + v.b * 2e-6) / 2e-6 - (v.d * t + v.b)) < 1e-4),
      slips: [
        [(v, w) => `${v.a}x ${w.plus(v.b)}`, S`The exponent $2$ comes down and multiplies the number in front of $x^2$.`],
        [(v, w) => `${v.d}x ${w.plus(v.b + v.c)}`, S`The constant term has derivative $0$. It does not join the other numbers.`]
      ]
    },
    {
      question: S`Let $f(x) = \frac{@ax}{x + @b}$. What is $f'(@c)$?`,
      first: { a: 3, b: 2, c: 1 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 9), c: r.int(1, 6) }),
      work: (v, w) => { const p = v.a * v.b, q = (v.c + v.b) ** 2; return { p, q, s: v.c + v.b, f: w.frac(p, q), x: p / q }; },
      accept: (v, w) => [w.slash(v.p, v.q)],
      explanation: S`Quotient rule: $f'(x) = \frac{@a(x + @b) - @ax}{(x + @b)^2} = \frac{@p}{(x + @b)^2}$. At $x = @c$ the bottom is $@s^2 = @q$, so $f'(@c) = @f$.`,
      check: v => Math.abs((v.a * (v.c + 1e-6) / (v.c + 1e-6 + v.b) - v.a * (v.c - 1e-6) / (v.c - 1e-6 + v.b)) / 2e-6 - v.x) < 1e-5,
      slips: [
        [v => v.a, S`You divided the derivative of the top by the derivative of the bottom. Use the quotient rule.`],
        [v => -v.p / v.q, S`The order in the top of the quotient rule is reversed. Start with the derivative of the top.`]
      ]
    },
    {
      question: S`If $x^2 + @ay^2 = @b$, what is $dy/dx$ in terms of $x$ and $y$?`,
      first: { a: 4, b: 20 },
      draw: r => ({ a: r.int(2, 12), b: r.int(13, 99) }),
      work: v => ({ d: 2 * v.a, x: `-x/(${v.a}y)` }),
      accept: v => [`-x/(${v.a}y)`, `-(x/(${v.a}y))`],
      explanation: S`Differentiate: $2x + @dy\,y' = 0$. So $y' = -\frac{x}{@ay}$.`,
      check: v => { const y = x => Math.sqrt((v.b - x * x) / v.a); return Math.abs((y(1 + 1e-6) - y(1 - 1e-6)) / 2e-6 + 1 / (v.a * y(1))) < 1e-5; },
      slips: [
        [v => `-x/y`, S`The term with $y^2$ has a number in front. It stays in the derivative.`],
        [v => `x/(${v.a}y)`, S`Check the sign when you move the term with $x$ to the other side.`]
      ]
    },
    {
      question: S`Chain rule: $\frac{d}{dx}\sqrt{x^2+@a} =$?`,
      first: { a: 1 },
      draw: r => ({ a: r.int(1, 40) }),
      work: v => ({ x: `x/sqrt(x^2+${v.a})` }),
      accept: v => [`x/sqrt(x^2+${v.a})`, `x/(x^2+${v.a})^(1/2)`],
      explanation: S`$\frac{1}{2}(x^2+@a)^{-1/2} \cdot 2x = \frac{x}{\sqrt{x^2+@a}}$.`,
      check: v => [0.7, 1.3].every(t => Math.abs((Math.sqrt((t + 1e-6) ** 2 + v.a) - Math.sqrt((t - 1e-6) ** 2 + v.a)) / 2e-6 - t / Math.sqrt(t * t + v.a)) < 1e-5),
      slips: [
        [v => `1/(2sqrt(x^2+${v.a}))`, S`You differentiated the root. Now multiply by the derivative of the inside.`],
        [v => `2x/sqrt(x^2+${v.a})`, S`The derivative of a square root carries a factor of one half.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}(@a - @bx) =$?`,
      first: { a: 9, b: 4 },
      draw: r => ({ a: r.int(2, 30), b: r.int(2, 7) }),
      work: v => ({ x: -v.b }),
      when: v => v.a !== 2 * v.b,
      explanation: S`The constant $@a$ has derivative $0$, and $-@bx$ has derivative $-@b$. The derivative is $@x$.`,
      check: v => v.x === -v.b,
      slips: [
        [v => v.b, S`Keep the minus sign that stands in front of the term with $x$.`],
        [v => v.a - v.b, S`The constant does not survive differentiation.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}(@ae^{@bx}) =$?`,
      first: { a: 4, b: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: v => ({ k: v.a * v.b, x: `${v.a * v.b}e^(${v.b}x)` }),
      when: v => v.a !== v.b,
      accept: v => [`${v.k}e^(${v.b}x)`, `${v.k}e^{${v.b}x}`],
      explanation: S`Chain rule: $@a \cdot @b = @k$, so the derivative is $@ke^{@bx}$.`,
      check: v => [0.1, 0.2].every(t => Math.abs(v.a * (Math.exp(v.b * (t + 1e-6)) - Math.exp(v.b * (t - 1e-6))) / 2e-6 - v.k * Math.exp(v.b * t)) < 1e-2),
      slips: [
        [v => `${v.a}e^(${v.b}x)`, S`Multiply by the derivative of the exponent.`],
        [v => `${v.b}e^(${v.b}x)`, S`The number in front of the exponential stays as a factor.`]
      ]
    },
    {
      question: S`At which positive $x$ does the tangent to $y = x^3$ have slope $@m$?`,
      first: { x: 2 },
      draw: r => ({ x: r.int(3, 20) }),
      work: v => ({ m: 3 * v.x * v.x, q: v.x * v.x }),
      explanation: S`Solve $3x^2 = @m$. This gives $x^2 = @q$, and the positive solution is $x = @x$.`,
      check: v => 3 * v.x * v.x === v.m,
      slips: [
        [v => v.q, S`That is $x^2$. Take the square root.`],
        [v => v.m / 6, S`You divided by $6$. The derivative of $x^3$ is $3x^2$, and the square needs a root.`]
      ]
    },
    {
      question: S`$f(@c) = @p$, $f'(@c) = @q$, $g(@c) = @g$, and $g'(@c) = @h$. Find $\left(\frac{f}{g}\right)'(@c)$.`,
      first: { c: 2, p: 3, q: 1, g: 2, h: -1 },
      draw: r => ({ c: r.int(1, 9), p: r.int(1, 9), q: r.int(1, 9), g: r.int(2, 6), h: r.sign() * r.int(1, 6) }),
      work: (v, w) => { const n = v.g * v.q - v.p * v.h, d = v.g * v.g; return { n, d, t: v.h < 0 ? `(${v.h})` : String(v.h), f: w.frac(n, d), x: n / d }; },
      when: v => v.n !== 0 && v.x !== v.q / v.h && v.q / v.h !== (v.g * v.q + v.p * v.h) / v.d,
      accept: (v, w) => [w.slash(v.n, v.d)],
      explanation: S`$\frac{gf' - fg'}{g^2} = \frac{@g \cdot @q - @p \cdot @t}{@d} = @f$.`,
      check: v => Math.abs((v.g * v.q - v.p * v.h) / (v.g * v.g) - v.x) < 1e-9,
      slips: [
        [v => v.q / v.h, S`The derivative of a quotient is not the quotient of the derivatives.`],
        [v => (v.g * v.q + v.p * v.h) / v.d, S`The top of the quotient rule is a difference. Watch the signs.`]
      ]
    },
    {
      question: S`Find the slope of the curve $x^2 + xy + y^2 = @c$ at the point $(@a, @b)$.`,
      first: { a: 1, b: 2 },
      draw: r => ({ a: r.int(1, 7), b: r.int(1, 7) }),
      work: (v, w) => { const n = 2 * v.a + v.b, d = v.a + 2 * v.b; return { c: v.a * v.a + v.a * v.b + v.b * v.b, n, d, f: w.frac(-n, d), x: -n / d }; },
      when: v => v.a !== v.b,
      accept: (v, w) => (String(v.x).length <= 6 ? [v.x, w.slash(-v.n, v.d)] : [w.slash(-v.n, v.d)]),
      explanation: S`Differentiate each term: $2x + y + x y' + 2y y' = 0$. At $(@a, @b)$ this reads $@n + @dy' = 0$, so $y' = @f$.`,
      check: v => Math.abs(v.n + v.d * v.x) < 1e-9,
      slips: [
        [v => v.n / v.d, S`The slope needs a minus sign when you solve for $y'$.`],
        [v => -v.a / v.b, S`The middle term $xy$ changes the derivative. Use the product rule on it.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}(x^{-@n}) =$?`,
      first: { n: 3 },
      draw: r => ({ n: r.int(2, 14) }),
      work: v => ({ m: v.n + 1, x: `-${v.n}x^(-${v.n + 1})` }),
      accept: v => [`-${v.n}x^(-${v.m})`, `-${v.n}/x^${v.m}`],
      explanation: S`The power rule also covers negative exponents when $x \ne 0$: $-@nx^{-@m}$.`,
      check: v => [0.9, 1.3].every(t => Math.abs(((t + 1e-6) ** -v.n - (t - 1e-6) ** -v.n) / 2e-6 + v.n * t ** -v.m) < 1e-3),
      slips: [
        [v => `-${v.n}x^(-${v.n - 1})`, S`Subtract one from the negative exponent. It moves further from zero.`],
        [v => `${v.n}x^(-${v.m})`, S`The exponent that comes down is negative, so it brings its sign.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}\left(x + \frac{@a}{x}\right) =$?`,
      first: { a: 6 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ x: `1 - ${v.a}/x^2` }),
      accept: v => [`1 - ${v.a}/x^2`, `1 - ${v.a}x^(-2)`, `(x^2 - ${v.a})/x^2`],
      explanation: S`The term $x$ gives $1$. The term $\frac{@a}{x} = @ax^{-1}$ gives $-@ax^{-2}$. The derivative is $1 - \frac{@a}{x^2}$.`,
      check: v => [0.7, 1.3].every(t => { const F = z => z + v.a / z; return Math.abs((F(t + 1e-6) - F(t - 1e-6)) / 2e-6 - (1 - v.a / t ** 2)) < 1e-3; }),
      slips: [
        [v => `1 + ${v.a}/x^2`, S`The exponent $-1$ comes down in front, so the sign changes.`],
        [v => `1 - ${v.a}/x`, S`The exponent falls by one, from $-1$ to $-2$.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}(\tan(@ax)) =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 7) }),
      work: v => ({ x: `${v.a}sec^2(${v.a}x)` }),
      accept: v => [`${v.a}sec^2(${v.a}x)`, `${v.a}/cos^2(${v.a}x)`],
      explanation: S`The derivative of $\tan u$ is $\sec^2 u$. With $u = @ax$, the chain rule adds the factor $@a$, which gives $@a\sec^2(@ax)$.`,
      check: v => [0.01, 0.02].every(t => Math.abs((Math.tan(v.a * (t + 1e-6)) - Math.tan(v.a * (t - 1e-6))) / 2e-6 - v.a / Math.cos(v.a * t) ** 2) < 1e-3),
      slips: [
        [v => `sec^2(${v.a}x)`, S`Multiply by the derivative of the inside function.`],
        [v => `${v.a}sec(${v.a}x)`, S`The derivative of tangent has the secant squared.`]
      ]
    },
    {
      question: S`$f(@c) = @p$, $f'(@c) = @q$, $g(@c) = @g$, and $g'(@c) = @h$. What is $(fg)'(@c)$?`,
      first: { c: 3, p: 2, q: 5, g: 4, h: 3 },
      draw: r => ({ c: r.int(1, 9), p: r.int(2, 9), q: r.int(2, 9), g: r.int(2, 9), h: r.int(2, 9) }),
      work: v => ({ x: v.q * v.g + v.p * v.h }),
      when: v => v.x !== v.q * v.h && v.p * v.g !== v.x && v.p * v.g !== v.q * v.h,
      explanation: S`Product rule: $f'g + fg' = @q \cdot @g + @p \cdot @h = @x$.`,
      slips: [
        [v => v.q * v.h, S`The derivative of a product is not the product of the derivatives.`],
        [v => v.p * v.g, S`That is the value of the product. Its derivative needs $f'$ and $g'$.`]
      ]
    },
    {
      question: S`Let $f(x) = @a^x$. What is $f'(0)$, to 3 decimal places?`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 40) }),
      work: (v, w) => ({ x: w.round(Math.log(v.a), 3) }),
      explanation: S`$f'(x) = @a^x \ln @a$, so $f'(0) = \ln @a \approx @x$.`,
      check: v => Math.abs((v.a ** 1e-6 - v.a ** -1e-6) / 2e-6 - v.x) < 1e-3,
      slips: [
        [v => 1, S`Only the base $e$ has slope $1$ at $0$. Another base brings in a logarithm.`],
        [v => 0, S`The power rule does not apply when the variable is in the exponent.`]
      ]
    },
    {
      question: S`Let $h(x) = (g(x))^@n$, with $g(@c) = @g$ and $g'(@c) = @d$. What is $h'(@c)$?`,
      first: { n: 3, c: 2, g: 2, d: 5 },
      draw: r => ({ n: r.int(2, 4), c: r.int(1, 9), g: r.int(2, 5), d: r.sign() * r.int(2, 9) }),
      work: v => { const m = v.n - 1, k = v.n * v.g ** m; return { m, k, w: m === 1 ? '' : `^{${m}}`, l: v.d < 0 ? `(${v.d})` : String(v.d), u: m === 1 ? String(v.g) : `${v.g}^${m}`, x: k * v.d }; },
      when: v => v.x !== v.n * v.d ** v.m && v.k !== v.n * v.d ** v.m,
      explanation: S`$h'(x) = @n(g(x))@wg'(x)$, so $h'(@c) = @n \cdot @u \cdot @l = @x$.`,
      check: v => v.x === v.n * v.g ** (v.n - 1) * v.d,
      slips: [
        [v => v.k, S`Multiply by $g'(@c)$, the derivative of the inside.`],
        [v => v.n * v.d ** v.m, S`The outer power keeps $g$ inside it. The derivative of $g$ is a separate factor.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}\cos(@ax^@n) =$?`,
      first: { a: 2, n: 3 },
      draw: r => ({ a: r.int(2, 6), n: r.int(2, 3) }),
      work: v => { const p = v.n === 2 ? 'x' : 'x^2'; return { p, k: v.a * v.n, x: `-${v.a * v.n}${p}sin(${v.a}x^${v.n})` }; },
      accept: v => [`-${v.k}${v.p}sin(${v.a}x^${v.n})`, `-${v.k}${v.p}*sin(${v.a}x^${v.n})`],
      explanation: S`The outer derivative is $-\sin(@ax^@n)$, and the inner one is $@k@p$. The result is $-@k@p\sin(@ax^@n)$.`,
      check: v => [0.7, 0.9].every(t => Math.abs((Math.cos(v.a * (t + 1e-6) ** v.n) - Math.cos(v.a * (t - 1e-6) ** v.n)) / 2e-6 + v.k * t ** (v.n - 1) * Math.sin(v.a * t ** v.n)) < 1e-3),
      slips: [
        [v => `-sin(${v.a}x^${v.n})`, S`Multiply by the derivative of the expression inside the cosine.`],
        [v => `${v.k}${v.p}sin(${v.a}x^${v.n})`, S`The derivative of cosine carries a minus sign.`]
      ]
    },
    {
      question: S`Let $f(x) = @ax^3 + @bx^2$. What is $f''(@c)$?`,
      first: { a: 2, b: 5, c: 3 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 9), c: r.int(1, 6) }),
      work: v => ({ p: 6 * v.a, q: 2 * v.b, x: 6 * v.a * v.c + 2 * v.b }),
      when: v => 3 * v.a * v.c * v.c + 2 * v.b * v.c !== v.p * v.c,
      explanation: S`$f''(x) = @px + @q$, so $f''(@c) = @p \cdot @c + @q = @x$.`,
      check: v => v.x === 6 * v.a * v.c + 2 * v.b,
      slips: [
        [v => 3 * v.a * v.c * v.c + 2 * v.b * v.c, S`That is the first derivative. Differentiate once more.`],
        [v => v.p * v.c, S`The term with $x^2$ keeps a constant after two derivatives.`]
      ]
    },
    {
      question: S`A balloon is a sphere of radius $r$. At $r = @r$ cm the volume grows at $@R\ \text{cm}^3$/s. How fast does the radius grow, in cm/s, to 3 decimals?`,
      first: { r: 5, R: 100 },
      draw: r => ({ r: r.int(2, 9), R: 10 * r.int(5, 60) }),
      work: (v, w) => ({ q: v.r * v.r, m: 4 * v.r * v.r, x: w.round(v.R / (4 * Math.PI * v.r * v.r), 3) }),
      when: v => v.x >= 0.05 && v.r !== 3,
      hint: S`<p>Differentiate $V = \frac{4}{3}\pi r^3$ with respect to time.</p>`,
      explanation: S`$\frac{dV}{dt} = 4\pi r^2 \frac{dr}{dt}$, so $\frac{dr}{dt} = \frac{@R}{@m\pi} \approx @x$.`,
      check: v => Math.abs(4 * Math.PI * v.r * v.r * v.x - v.R) < 0.01 * v.r * v.r,
      slips: [
        [(v, w) => w.round(v.R / (Math.PI * v.r * v.r), 3), S`The derivative of the volume formula has the factor $4\pi$.`],
        [(v, w) => w.round(3 * v.R / (4 * Math.PI * v.r ** 3), 3), S`Differentiate the volume first. You divided by the volume itself.`]
      ]
    }
  ];

  numbers['calculus-1::linearization-differentials'] = [
    {
      question: S`Use the linearization of $\sqrt{x}$ at $a = @q$ to estimate $\sqrt{@m}$. Give 4 decimal places.`,
      first: { n: 7, h: 1 },
      draw: r => ({ n: r.int(3, 12), h: r.sign() * r.int(1, 2) }),
      work: (v, w) => ({ q: v.n * v.n, m: v.n * v.n + v.h, d: 2 * v.n, f: `${v.h < 0 ? '-' : '+'} \\frac{${Math.abs(v.h)}}{${2 * v.n}}`, s: w.plus(v.h), x: w.round(v.n + v.h / (2 * v.n), 4) }),
      hint: S`<p>The slope at $@q$ is $\frac{1}{2 \cdot @n}$.</p>`,
      explanation: S`$L(x) = @n + \frac{x - @q}{@d}$, so $L(@m) = @n @f \approx @x$.`,
      check: v => Math.abs(v.x - (v.n + v.h / (2 * v.n))) < 1e-4,
      slips: [
        [(v, w) => w.round(v.n + v.h, 4), S`Multiply the step by the slope of the square root before you add it.`],
        [(v, w) => w.round(v.n + v.h / v.n, 4), S`The derivative of $\sqrt{x}$ has a $2$ in the bottom.`]
      ]
    },
    {
      question: S`For $y = x^3$ at $x = @c$ with $dx = @d$, enter the differential $dy$.`,
      first: { c: 4, k: 5 },
      draw: r => ({ c: r.int(2, 9), k: r.int(1, 9) }),
      work: (v, w) => ({ d: w.round(v.k / 100, 2), m: 3 * v.c * v.c, x: w.round(3 * v.c * v.c * v.k / 100, 2) }),
      when: v => Math.abs((v.c + v.d) ** 3 - v.c ** 3 - v.x) > 0.002,
      hint: S`<p>$dy = 3x^2\,dx$.</p>`,
      explanation: S`$dy = 3 \cdot @c^2 \cdot @d = @x$.`,
      slips: [
        [(v, w) => w.round((v.c + v.d) ** 3 - v.c ** 3, 4), S`That is the exact change. The differential uses the slope at the start only.`],
        [v => v.m, S`That is the slope. Multiply it by $dx$.`]
      ]
    },
    {
      question: S`A function has $f(@a) = @p$ and $f'(@a) = @m$. Estimate $f(@b)$.`,
      first: { a: 3, p: 8, m: -2, k: 1 },
      draw: r => ({ a: r.int(1, 9), p: r.int(2, 20), m: r.sign() * r.int(2, 9), k: r.pick([1, 2, 3, -1, -2]) }),
      work: (v, w) => ({ b: w.round(v.a + v.k / 10, 1), h: w.round(v.k / 10, 1), l: v.m < 0 ? `(${v.m})` : String(v.m), j: v.k < 0 ? `(${w.round(v.k / 10, 1)})` : String(w.round(v.k / 10, 1)), x: w.round(v.p + v.m * v.k / 10, 1) }),
      when: v => v.x !== 0,
      hint: S`<p>Start at $@p$ and follow the slope over the step $\Delta x = @h$.</p>`,
      explanation: S`$f(@b) \approx @p + @l \cdot @j = @x$.`,
      slips: [
        [(v, w) => w.round(v.p + v.m, 1), S`The slope is the change for a step of $1$. Multiply it by the size of this step.`],
        [(v, w) => w.round(v.p - v.m * v.k / 10, 1), S`Check the signs of the slope and the step.`]
      ]
    },
    {
      question: S`A sphere has radius $@r$ cm with a measuring uncertainty of $@d$ cm. Use a differential to estimate the uncertainty in volume, in cm³, to 2 decimal places.`,
      first: { r: 5, k: 2 },
      draw: r => ({ r: r.int(4, 12), k: r.int(1, 5) }),
      work: (v, w) => ({ d: w.round(v.k / 100, 2), q: v.r * v.r, x: w.round(4 * Math.PI * v.r * v.r * v.k / 100, 2) }),
      hint: S`<p>$V = \tfrac43 \pi r^3$, so $dV = 4\pi r^2\,dr$.</p>`,
      explanation: S`$dV = 4\pi \cdot @q \cdot @d \approx @x$ cm³. It equals surface area times thickness.`,
      slips: [
        [(v, w) => w.round(Math.PI * v.r * v.r * v.d, 2), S`The derivative of the volume formula has the factor $4\pi$.`],
        [(v, w) => w.round((4 / 3) * Math.PI * v.r ** 3 * v.d, 2), S`Differentiate the volume formula before you multiply by $dr$.`]
      ]
    },
    {
      question: S`A table gives $g(@a) = @b$ and $g'(@a) = @m$, where $g$ is increasing and differentiable. Find $(g^{-1})'(@b)$.`,
      first: { a: 2, b: 5, m: 4 },
      draw: r => ({ a: r.int(1, 12), b: r.int(2, 30), m: r.pick([2, 4, 5, 8, 10, 20, 25]) }),
      work: v => ({ x: 1 / v.m }),
      when: v => v.a !== v.b,
      accept: (v, w) => [v.x, w.slash(1, v.m)],
      hint: S`<p>Which point of $g$ has output $@b$?</p>`,
      explanation: S`$g^{-1}(@b) = @a$, so the slope is $\frac{1}{g'(@a)} = \frac{1}{@m} = @x$.`,
      slips: [
        [v => v.m, S`That is the slope of $g$. The inverse has the reciprocal slope.`],
        [v => -v.m, S`The inverse does not change the sign of the slope. Take the reciprocal.`]
      ]
    },
    {
      question: S`Run one Newton step for $x^2 - @N = 0$ from $x_0 = @a$. Give 4 decimal places.`,
      first: { a: 3, k: 1 },
      draw: r => ({ a: r.int(2, 12), k: r.sign() * r.int(1, 3) }),
      work: (v, w) => ({ N: v.a * v.a + v.k, d: 2 * v.a, m: -v.k, f: `${v.k < 0 ? '-' : '+'} \\frac{${Math.abs(v.k)}}{${2 * v.a}}`, x: w.round(v.a + v.k / (2 * v.a), 4) }),
      hint: S`<p>$f(@a) = @m$ and $f'(@a) = @d$.</p>`,
      explanation: S`$f(@a) = @m$ and $f'(@a) = @d$, so $x_1 = x_0 - \frac{f(x_0)}{f'(x_0)} = @a @f \approx @x$.`,
      check: v => Math.abs(v.x - (v.a - (v.a * v.a - v.N) / (2 * v.a))) < 1e-4,
      slips: [
        [(v, w) => w.round(v.a - v.k / (2 * v.a), 4), S`Newton's method subtracts $f$ divided by $f'$. Check the sign of $f$ at the start.`],
        [(v, w) => w.round(v.a + v.k, 4), S`Divide the value of the function by its derivative before you subtract.`]
      ]
    },
    {
      question: S`Find the largest value of the bound $\tfrac{M}{2}(x-a)^2$ for the error in $e^x \approx 1 + x$ on $[0, @b]$, using $M = e^{@b}$. Give 4 decimal places.`,
      first: { k: 20 },
      draw: r => ({ k: r.int(10, 50) }),
      work: (v, w) => ({ b: w.round(v.k / 100, 2), e: w.round(Math.exp(v.k / 100) - 1 - v.k / 100, 4), x: w.round(Math.exp(v.k / 100) * (v.k / 100) ** 2 / 2, 4) }),
      hint: S`<p>$f'' = e^x$ is largest at the right end.</p>`,
      explanation: S`$\tfrac12 e^{@b}(@b)^2 \approx @x$. The actual error is about $@e$, inside the bound.`,
      check: v => v.e <= v.x && Math.abs(v.x - Math.exp(v.b) * v.b * v.b / 2) < 1e-4,
      slips: [
        [(v, w) => w.round(v.b * v.b / 2, 4), S`You used $M = 1$, the value at the left end. The bound needs the largest second derivative.`],
        [(v, w) => w.round(Math.exp(v.b) * v.b * v.b, 4), S`The bound carries the factor one half.`]
      ]
    },
    {
      question: S`Find the slope of $\arcsin y$ at $y = @y$.`,
      first: { i: 0, s: 1 },
      draw: r => ({ i: r.int(0, 3), s: r.sign() }),
      work: (v, w) => { const [p, q, h] = [[3, 4, 5], [4, 3, 5], [7, 24, 25], [24, 7, 25]][v.i]; return { y: v.s * p / h, q: q / h, p: h, d: q, f: w.frac(h, q), x: h / q }; },
      accept: (v, w) => [w.slash(v.p, v.d), String(w.round(v.x, 4))],
      hint: S`<p>Use $\frac{1}{\sqrt{1-y^2}}$.</p>`,
      explanation: S`The slope of $\arcsin y$ is $\frac{1}{\sqrt{1 - y^2}}$. At $y = @y$ the root is $@q$, so the slope is $@f$.`,
      check: v => Math.abs(1 / Math.sqrt(1 - v.y * v.y) - v.x) < 1e-9,
      slips: [
        [v => v.q, S`That is the square root alone. The slope of arcsine is its reciprocal.`],
        [v => 1 / (1 - v.y * v.y), S`The bottom of the derivative is a square root.`]
      ]
    },
    {
      question: S`A student estimates $\sin(@t^\circ)$ as $\sin @b^\circ + (\cos @b^\circ)(@k) \approx @w$. A sine cannot exceed $1$. Enter the corrected linear estimate to 4 decimal places.`,
      first: { b: 30, k: 1 },
      draw: r => ({ b: r.pick([30, 45, 60]), k: r.int(1, 4) }),
      work: (v, w) => { const s = Math.sin(v.b * Math.PI / 180), c = Math.cos(v.b * Math.PI / 180); return { t: v.b + v.k, w: w.round(s + c * v.k, 3), m: w.lead(v.k), x: w.round(s + c * v.k * Math.PI / 180, 4) }; },
      hint: S`<p>The derivative formula for sine assumes radians.</p>`,
      explanation: S`The step must be $\frac{@m\pi}{180}$ radians: $\sin @b^\circ + \cos @b^\circ \cdot \frac{@m\pi}{180} \approx @x$.`,
      check: v => Math.abs(v.x - Math.sin(v.t * Math.PI / 180)) < 0.003,
      slips: [
        [v => v.w, S`The step is still in degrees. Change it to radians first.`],
        [(v, w) => w.round(Math.sin(v.b * Math.PI / 180), 4), S`That is the sine at the base angle. Add the slope times the step.`]
      ]
    },
    {
      question: S`A clock pendulum has period $T = 2\pi\sqrt{\ell/g}$. Its length grows by $@p\%$. By about what percent does $T$ grow?`,
      first: { k: 2 },
      draw: r => ({ k: r.int(1, 30) }),
      work: (v, w) => ({ p: w.round(v.k / 5, 1), x: w.round(v.k / 10, 1) }),
      hint: S`<p>Compute $\frac{dT}{T}$.</p>`,
      explanation: S`Since $T$ is proportional to $\ell^{1/2}$, $\frac{dT}{T} = \frac12 \cdot \frac{d\ell}{\ell}$. The period grows by $\frac12 \cdot @p = @x$ percent.`,
      slips: [
        [v => v.p, S`The length stands under a square root, so the period grows more slowly than the length.`],
        [(v, w) => w.round(v.p * 2, 1), S`A square root halves the relative change. It does not double it.`]
      ]
    },
    {
      question: S`Money in an account doubles when $(@g)^n = 2$. Solve $f(n) = n\ln @g - \ln 2 = 0$ with one Newton step from $n_0 = @s$. Give 3 decimal places.`,
      first: { i: 6, s: 10 },
      draw: r => ({ i: r.int(2, 12), s: r.pick([5, 8, 10, 12, 15, 20]) }),
      work: (v, w) => ({ g: w.round(1 + v.i / 100, 2), x: w.round(Math.log(2) / Math.log(1 + v.i / 100), 3) }),
      hint: S`<p>What does Newton do when $f$ is already a line?</p>`,
      explanation: S`$f$ is linear, so one step lands on the exact root $\frac{\ln 2}{\ln @g} \approx @x$.`,
      check: v => Math.abs(v.g ** v.x - 2) < 1e-3,
      slips: [
        [(v, w) => w.round(Math.log(2) / (v.i / 100), 3), S`Divide by $\ln @g$. The interest rate alone is only close to it.`],
        [(v, w) => w.round(v.s - (v.s * Math.log(v.g) - Math.log(2)), 3), S`Divide the value of $f$ by its slope before you subtract.`]
      ]
    }
  ];

  numbers['calculus-1::derivative-applications'] = [
    {
      question: S`$f(x) = x^2 @m @n$. Find the x-coordinate of the vertex (minimum):`,
      first: { h: 3, c: 5 },
      draw: r => ({ h: r.sign() * r.int(1, 12), c: r.sign() * r.int(1, 20) }),
      work: v => ({ m: term(-2 * v.h, 'x'), n: term(v.c, ''), p: term(-2 * v.h, ''), t: 2 * v.h, x: v.h }),
      explanation: S`$f'(x) = 2x @p = 0$, so $2x = @t$ and $x = @x$.`,
      check: v => v.x === v.h,
      slips: [
        [v => -v.h, S`Check the sign when you solve $f'(x) = 0$.`],
        [v => 2 * v.h, S`The derivative of $x^2$ is $2x$, so one more division is left.`]
      ]
    },
    {
      question: S`At which $x$ does $f(x) = 2x^3 @m @n$ have its local maximum?`,
      first: { a: 1, b: 2 },
      draw: r => ({ a: r.int(-6, 5), b: r.int(-5, 8) }),
      work: v => ({ m: term(-3 * (v.a + v.b), 'x^2'), n: term(6 * v.a * v.b, 'x'), s: v.a + v.b, p: v.a * v.b, g: `(x ${v.a < 0 ? '+' : '-'} ${Math.abs(v.a)})`, h: `(x ${v.b < 0 ? '+' : '-'} ${Math.abs(v.b)})`, x: v.a }),
      when: v => v.a < v.b && v.a !== 0 && v.b !== 0 && v.a + v.b !== 0,
      explanation: S`$f'(x) = 6@g@h$. It is positive before $@a$ and negative between $@a$ and $@b$, so the local maximum is at $x = @x$.`,
      check: v => { const d = t => 6 * t * t - 6 * (v.a + v.b) * t + 6 * v.a * v.b; return d(v.a - 0.1) > 0 && d(v.a + 0.1) < 0; },
      slips: [
        [v => v.b, S`There $f'$ changes from negative to positive. That is the other kind of extremum.`],
        [v => (v.a + v.b) / 2, S`That is where $f''(x) = 0$. A local extremum needs $f'(x) = 0$.`]
      ]
    },
    {
      question: S`At which $x$ does the graph of $f(x) = x^3 @m @n$ have its inflection point?`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.sign() * r.int(1, 20) }),
      work: v => ({ m: term(-3 * v.a, 'x^2'), n: term(v.b, ''), p: term(-6 * v.a, ''), t: 6 * v.a, x: v.a }),
      explanation: S`$f''(x) = 6x @p$. It is $0$ when $6x = @t$, so $x = @x$, and the sign changes there.`,
      check: v => v.x === v.a,
      slips: [
        [v => 2 * v.a, S`That is where $f'(x) = 0$. The inflection point uses the second derivative.`],
        [v => -v.a, S`Check the sign when you solve $f''(x) = 0$.`]
      ]
    },
    {
      question: S`Find the absolute max of $f(x) = -x^2 + @ax$ on $[0, @e]$:`,
      first: { h: 2, e: 5 },
      draw: r => ({ h: r.int(2, 9), e: r.int(3, 18) }),
      work: v => ({ a: 2 * v.h, z: 2 * v.h * v.e - v.e * v.e, q: v.h * v.h, x: v.h * v.h }),
      when: v => v.e > v.h && v.e !== 2 * v.h && v.e <= v.h + 6,
      explanation: S`$f'(x) = -2x + @a = 0$ gives $x = @h$. $f(0) = 0$, $f(@h) = @q$, and $f(@e) = @z$. The maximum is @q.`,
      check: v => v.x === -v.h * v.h + v.a * v.h && v.x > v.z && v.x > 0,
      slips: [
        [v => v.h, S`That is the point where the maximum occurs. The question asks for the value of $f$ there.`],
        [v => v.z, S`That is the value at the right end. Compare it with the value at the critical point.`]
      ]
    },
    {
      question: S`If $f(x) = x^2$, the tangent slope at $x = @c$ is:`,
      first: { c: 3 },
      draw: r => ({ c: r.sign() * r.int(3, 20) }),
      work: v => ({ x: 2 * v.c }),
      explanation: S`$f'(x) = 2x$, so the slope is $f'(@c) = @x$.`,
      check: v => v.x === 2 * v.c,
      slips: [
        [v => v.c * v.c, S`That is the value of $f$. The slope comes from the derivative.`],
        [v => v.c, S`Differentiate $x^2$ first, then put in the number.`]
      ]
    },
    {
      question: S`$f(x) = x^3 - @ax$. Find the critical points:`,
      first: { k: 1 },
      draw: r => ({ k: r.int(1, 12) }),
      work: v => ({ a: 3 * v.k * v.k, q: v.k * v.k, x: `${v.k}, -${v.k}` }),
      accept: v => [`${v.k}, -${v.k}`, `-${v.k}, ${v.k}`, `${v.k},-${v.k}`],
      explanation: S`$f'(x) = 3x^2 - @a = 0$. So $x^2 = @q$ and $x = \pm @k$.`,
      check: v => 3 * v.k * v.k === v.a,
      slips: [
        [v => `${v.k}`, S`A square equation has two roots. One is negative.`],
        [v => `0, ${v.k}, -${v.k}`, S`At $x = 0$ the derivative is not $0$. Solve $f'(x) = 0$ only.`]
      ]
    },
    {
      question: S`A car drives @D km in @T hours, and its distance changes smoothly. Which speed, in km/h, does the mean value theorem guarantee that the speedometer shows at some moment?`,
      first: { s: 80, T: 3 },
      draw: r => ({ s: 5 * r.int(8, 22), T: r.int(2, 6) }),
      work: v => ({ D: v.s * v.T, x: v.s }),
      explanation: S`The average speed is $\frac{@D}{@T} = @x$ km/h. The theorem says the instantaneous speed equals this average at some moment.`,
      check: v => v.x * v.T === v.D,
      slips: [
        [v => v.D, S`That is the distance. A speed is the distance divided by the time.`]
      ]
    },
    {
      question: S`$f(x) = x^4 - @ax^3$. Find inflection points:`,
      first: { m: 2 },
      draw: r => ({ m: r.int(2, 14) }),
      work: v => ({ a: 2 * v.m, k: 12 * v.m, x: `0, ${v.m}` }),
      accept: v => [`0, ${v.m}`, `0,${v.m}`, `x=0 and x=${v.m}`],
      explanation: S`$f''(x) = 12x^2 - @kx = 12x(x - @m)$ is $0$ at $x = 0$ and $x = @m$, and it changes sign at both.`,
      check: v => [0, v.m].every(t => 12 * t * t - 6 * v.a * t === 0),
      slips: [
        [v => `${v.m}`, S`Do not divide by $x$. The factor $x$ gives a second solution.`],
        [v => `0, ${v.a}`, S`Differentiate twice before you factor. Each derivative brings down a new factor.`]
      ]
    },
    {
      question: S`A box without a lid is made from a square sheet with side @a cm. Equal squares are cut from the four corners, and the sides are folded up. Which side length of the cut squares, in cm, gives the largest volume?`,
      first: { k: 5 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ a: 6 * v.k, x: v.k }),
      explanation: S`$V(x) = x(@a - 2x)^2$, and $V'(x) = (@a - 2x)(@a - 6x)$. The root inside the range that gives a box is $x = \frac{@a}{6} = @x$.`,
      check: v => { const V = t => t * (v.a - 2 * t) ** 2; return V(v.x) > V(v.x - 0.1) && V(v.x) > V(v.x + 0.1); },
      slips: [
        [v => v.a / 2, S`With cuts of this size nothing is left of the base. Take the other root of $V'$.`],
        [v => v.a / 4, S`The base is a square, so its side appears twice in the volume. Write the volume again.`]
      ]
    },
    {
      question: S`What is the absolute maximum value of $f(x) = x^2 - @mx @n$ on $[0, @c]$?`,
      first: { a: 3, b: 2, c: 8 },
      draw: r => ({ a: r.int(1, 6), b: r.sign() * r.int(1, 12), c: r.int(3, 18) }),
      work: v => ({ m: 2 * v.a, n: term(v.b, ''), x: v.c * v.c - 2 * v.a * v.c + v.b, z: v.b - v.a * v.a }),
      when: v => v.c > 2 * v.a && v.c <= 2 * v.a + 6 && v.x !== 0,
      explanation: S`The only critical point $x = @a$ is a minimum, so check the ends. $f(0) = @b$ and $f(@c) = @x$. The larger value is $@x$.`,
      check: v => v.x > v.b && v.x === v.c ** 2 - v.m * v.c + v.b,
      slips: [
        [v => v.b, S`That is the value at the left end. Compare it with the value at the right end.`],
        [v => v.z, S`That is the value at the critical point, which is the minimum here. Check the ends.`]
      ]
    },
    {
      question: S`Find the number $c$ that the mean value theorem gives for $f(x) = x^2 @m$ on $[@a, @b]$.`,
      first: { a: 1, d: 4, k: 3 },
      draw: r => ({ a: r.int(1, 9), d: r.int(1, 9), k: r.sign() * r.int(2, 12) }),
      work: (v, w) => { const b = v.a + v.d, s = v.a + b; return { b, m: term(v.k, 'x'), p: w.plus(v.k), s, t: s + v.k, f: w.frac(s, 2), x: s / 2 }; },
      when: v => v.t !== 0 && v.t !== v.x,
      accept: (v, w) => [w.slash(v.s, 2), String(v.x)],
      explanation: S`The average rate of change is $\frac{f(@b) - f(@a)}{@b - @a} = @t$. Set $2c @p = @t$, which gives $c = @f$.`,
      check: v => ((v.b * v.b + v.k * v.b) - (v.a * v.a + v.k * v.a)) / v.d === 2 * v.x + v.k,
      slips: [
        [v => v.t, S`That is the average rate of change. Now find where $f'(c)$ equals it.`],
        [v => v.t / 2, S`The derivative has a constant term as well. Subtract it before you divide.`]
      ]
    },
    {
      question: S`Rolle's theorem applies to $f(x) = x^3 - @qx$ on $[0, @a]$. Find the number $c$ that it gives, to 3 decimal places.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 30) }),
      work: (v, w) => ({ q: v.a * v.a, x: w.round(v.a / Math.sqrt(3), 3) }),
      hint: S`<p>Solve $f'(c) = 0$ and keep the root inside the interval.</p>`,
      explanation: S`$f'(c) = 3c^2 - @q = 0$ gives $c = \sqrt{\frac{@q}{3}} \approx @x$.`,
      check: v => Math.abs(3 * v.x * v.x - v.q) < 0.01 * v.a,
      slips: [
        [(v, w) => w.round(v.q / 3, 3), S`That is $c^2$. Take the square root.`],
        [v => v.a / 2, S`The point need not be in the middle. Solve $f'(c) = 0$.`]
      ]
    },
    {
      question: S`Making $x$ items costs $C(x) = @lx^2 + @bx + @k$ dollars. For which $x$ is the average cost per item, $\frac{C(x)}{x}$, smallest?`,
      first: { a: 2, b: 8, x: 10 },
      draw: r => ({ a: r.int(1, 5), b: r.int(2, 20), x: r.int(5, 40) }),
      work: (v, w) => ({ l: w.lead(v.a), k: v.a * v.x * v.x, q: v.x * v.x, f: w.frac(v.a * v.x * v.x, v.a) }),
      explanation: S`$\frac{C(x)}{x} = @lx + @b + \frac{@k}{x}$. Its derivative $@a - \frac{@k}{x^2}$ is $0$ when $x^2 = @q$, so $x = @x$.`,
      check: v => { const A = t => v.a * t + v.b + v.k / t; return A(v.x) < A(v.x - 0.5) && A(v.x) < A(v.x + 0.5); },
      slips: [
        [v => v.q, S`That is $x^2$. Take the square root.`],
        [v => -v.b / (2 * v.a), S`You minimized the total cost. The question asks about the cost per item.`]
      ]
    },
    {
      question: S`A particle has position $s(t) = t^3 - @mt^2 + @bt$ meters after $t$ seconds. After how many seconds is its acceleration zero?`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 30) }),
      work: v => ({ m: 3 * v.a, k: 6 * v.a, x: v.a }),
      explanation: S`$v(t) = 3t^2 - @kt + @b$ and $a(t) = 6t - @k$. The acceleration is $0$ when $t = @x$.`,
      check: v => 6 * v.x - 2 * v.m === 0,
      slips: [
        [v => 6 * v.a, S`You have $6t - @k = 0$. Divide by $6$ to finish.`],
        [v => v.m, S`Differentiate $s$ twice before you solve. Each derivative changes the numbers in front.`]
      ]
    },
    {
      question: S`A café sells $@a - @bp$ cups of coffee a day at a price of $p$ dollars per cup. Which price, in dollars, gives the largest revenue?`,
      first: { b: 40, k: 5 },
      draw: r => ({ b: r.pick([20, 30, 40, 50, 60]), k: r.int(4, 12) }),
      work: (v, w) => ({ x: w.round(v.k / 2, 1), a: v.b * v.k, d: 2 * v.b }),
      explanation: S`The revenue is $R(p) = p(@a - @bp)$, and $R'(p) = @a - @dp$. This is $0$ at $p = @x$.`,
      check: v => Math.abs(v.a - v.d * v.x) < 1e-9,
      slips: [
        [v => v.k, S`At this price no cup is sold. Differentiate the revenue and find where it levels off.`],
        [v => v.a / 2, S`That is the number of cups sold at the best price. The question asks for the price.`]
      ]
    },
    {
      question: S`A function has $f''(x) = (x @m)^2(x @n)$. At which $x$ does its graph have its only inflection point?`,
      first: { a: 2, b: -1 },
      draw: r => ({ a: r.sign() * r.int(1, 12), b: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ m: w.plus(-v.a), n: w.plus(-v.b), x: v.b }),
      when: v => v.a !== v.b && v.a !== -v.b,
      explanation: S`The squared factor keeps the sign around $@a$. Only the factor $x @n$ gives a change of sign, so the inflection point is at $x = @x$.`,
      check: v => v.x === v.b,
      slips: [
        [v => v.a, S`A squared factor does not change sign, so the concavity stays the same there.`],
        [v => -v.b, S`Set the factor equal to $0$ and watch its sign.`]
      ]
    },
    {
      question: S`What is the smallest value of $x + \frac{@q}{x}$ for $x \gt 0$?`,
      first: { a: 6 },
      draw: r => ({ a: r.int(2, 20) }),
      work: v => ({ q: v.a * v.a, x: 2 * v.a }),
      explanation: S`The derivative $1 - \frac{@q}{x^2}$ is $0$ at $x = @a$. The value there is $@a + @a = @x$.`,
      check: v => v.a + v.q / v.a === v.x,
      slips: [
        [v => v.a, S`That is the point where the minimum occurs. Put it into the expression.`],
        [v => v.q + 1, S`That is the value at $x = 1$. Find where the derivative is zero first.`]
      ]
    },
    {
      question: S`$f(x) = |x @m| @n$. Find the critical number of $f$, where $f'$ does not exist.`,
      first: { a: 4, b: 7 },
      draw: r => ({ a: r.sign() * r.int(1, 20), b: r.sign() * r.int(1, 20) }),
      work: (v, w) => ({ m: w.plus(-v.a), n: w.plus(v.b), x: v.a }),
      when: v => v.a !== v.b && v.a !== -v.b,
      explanation: S`The graph has a corner where the expression inside the bars is $0$, so the critical number is $x = @x$.`,
      check: v => v.x === v.a,
      slips: [
        [v => -v.a, S`Set the expression inside the bars equal to $0$ and watch its sign.`],
        [v => v.b, S`That is the lowest value of $f$. The question asks for the input.`]
      ]
    },
    {
      question: S`The function $f(x) = x^2 - @mx$ is given on $[0, @e]$. What is its absolute maximum minus its absolute minimum?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(1, 15) }),
      work: v => ({ m: 2 * v.a, e: 3 * v.a, p: 3 * v.a * v.a, q: v.a * v.a, n: -v.a * v.a, x: 4 * v.a * v.a }),
      explanation: S`$f(0) = 0$, $f(@a) = @n$, and $f(@e) = @p$. The largest value is $@p$ and the smallest is $@n$, so the difference is $@p + @q = @x$.`,
      check: v => v.x === (v.e * v.e - v.m * v.e) - (v.a * v.a - v.m * v.a),
      slips: [
        [v => v.p, S`The minimum is not at the left end. Check the point where $f'(x) = 0$.`],
        [v => 2 * v.q, S`A minus sign before a negative minimum adds its size.`]
      ]
    },
    {
      question: S`$f$ is continuous, and $f'(x)$ is @g for $x \lt @a$, @h for $@a \lt x \lt @b$, and @g for $x \gt @b$. At which $x$ does $f$ have its local minimum?`,
      first: { a: -2, d: 5, s: 1 },
      draw: r => ({ a: r.int(-9, 9), d: r.int(1, 9), s: r.sign() }),
      work: v => ({ b: v.a + v.d, g: v.s > 0 ? 'positive' : 'negative', h: v.s > 0 ? 'negative' : 'positive', x: v.s > 0 ? v.a + v.d : v.a }),
      explanation: S`A local minimum needs a change from negative to positive. This change happens at $x = @x$.`,
      check: v => v.x === (v.s > 0 ? v.b : v.a),
      slips: [
        [v => (v.s > 0 ? v.a : v.b), S`There the sign changes from positive to negative, which gives a local maximum.`],
        [v => (v.a + v.b) / 2, S`Inside that interval the sign does not change. Look at the two ends.`]
      ]
    },
    {
      question: S`What is the largest value of $f(x) = @a\sin x + @b\cos x$?`,
      first: { i: 0, k: 1, s: 0 },
      draw: r => ({ i: r.int(0, 2), k: r.int(1, 3), s: r.int(0, 1) }),
      work: v => { const [p, q, h] = [[3, 4, 5], [5, 12, 13], [8, 15, 17]][v.i]; const a = v.k * (v.s ? q : p), b = v.k * (v.s ? p : q); return { a, b, q: a * a + b * b, x: v.k * h }; },
      explanation: S`Take the angle $\varphi$ with $\cos\varphi = \frac{@a}{@x}$ and $\sin\varphi = \frac{@b}{@x}$, where $@x = \sqrt{@a^2 + @b^2}$. Then $f(x) = @x\sin(x + \varphi)$. A sine is at most $1$, so the largest value is $@x$.`,
      check: v => Math.abs(v.a * Math.sin(Math.atan2(v.a, v.b)) + v.b * Math.cos(Math.atan2(v.a, v.b)) - v.x) < 1e-9,
      slips: [
        [v => v.a + v.b, S`Sine and cosine do not reach $1$ at the same $x$.`],
        [v => Math.max(v.a, v.b), S`Both terms can be positive together, so the sum rises above either one.`]
      ]
    },
    {
      question: S`A ball has height $h(t) = @at - 5t^2$ meters after $t$ seconds. After how many seconds is it highest?`,
      first: { k: 4 },
      draw: r => ({ k: r.int(1, 12) }),
      work: (v, w) => ({ a: 5 * v.k, x: w.round(v.k / 2, 1) }),
      explanation: S`$h'(t) = @a - 10t$. This is $0$ when $t = \frac{@a}{10} = @x$.`,
      check: v => Math.abs(v.a - 10 * v.x) < 1e-9,
      slips: [
        [v => v.k, S`That is when the ball returns to height $0$. The highest point comes earlier.`],
        [v => v.a, S`That is the starting velocity. Find when the velocity reaches $0$.`]
      ]
    },
    {
      question: S`What is the x-coordinate of the point on the graph of $y = \sqrt{x}$ that is closest to the point $(@a, 0)$?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(1, 30) }),
      work: (v, w) => ({ j: 2 * v.a - 1, f: w.frac(2 * v.a - 1, 2), x: v.a - 0.5 }),
      accept: (v, w) => [w.slash(v.j, 2), String(v.x)],
      explanation: S`The squared distance is $D(x) = (x - @a)^2 + x$. Its derivative $2(x - @a) + 1$ is $0$ at $x = @f$.`,
      check: v => Math.abs(2 * (v.x - v.a) + 1) < 1e-9,
      slips: [
        [v => v.a, S`The point straight above is not the closest one. Minimize the distance.`],
        [v => v.a + 0.5, S`Check the sign when you solve the derivative equation.`]
      ]
    },
    {
      question: S`$f$ is differentiable and has a local maximum at $x = @a$, with $f(@a) = @b$. The tangent line at that point is $y =$ which number?`,
      first: { a: 3, b: 7 },
      draw: r => ({ a: r.int(-9, 9), b: r.int(-20, 30) }),
      work: v => ({ x: v.b }),
      when: v => v.a !== v.b && v.a !== 0 && v.b !== 0,
      explanation: S`At a smooth local maximum $f'(@a) = 0$, so the tangent line is horizontal: $y = @b$.`,
      check: v => v.x === v.b,
      slips: [
        [v => v.a, S`That is the input. A horizontal line is named by its height.`],
        [v => 0, S`The slope of the tangent is $0$. The line itself lies at the height of the point.`]
      ]
    },
    {
      question: S`At which $x$ does $f(x) = xe^{-x/@a}$ have its maximum?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ x: v.a }),
      explanation: S`$f'(x) = e^{-x/@a}\left(1 - \frac{x}{@a}\right)$. The factor in parentheses is $0$ at $x = @x$, and $f'$ changes from positive to negative there.`,
      check: v => { const f = t => t * Math.exp(-t / v.a); return f(v.a) > f(v.a - 0.1) && f(v.a) > f(v.a + 0.1); },
      slips: [
        [v => -v.a, S`The exponent carries a minus sign, and so does its derivative. Check the sign of the root.`],
        [v => 1, S`The derivative of the exponent is not $-1$ here. Use the chain rule.`]
      ]
    },
    {
      question: S`A function has $f'(x) = (x @m)(x @n)$. How long is the interval on which $f$ decreases?`,
      first: { a: -1, d: 4 },
      draw: r => ({ a: r.int(-9, 9), d: r.int(2, 12) }),
      work: (v, w) => ({ b: v.a + v.d, l: v.a < 0 ? `(${v.a})` : String(v.a), m: w.plus(-v.a), n: w.plus(-v.a - v.d), x: v.d }),
      when: v => v.a !== 0 && v.b !== 0 && v.x !== v.a + v.b && 2 * v.x !== v.a + v.b && v.a + v.b !== 0,
      explanation: S`The product is negative between the roots $@a$ and $@b$. The length is $@b - @l = @x$.`,
      slips: [
        [v => v.a + v.b, S`A length is the difference of the two ends, not their sum.`],
        [v => (v.a + v.b) / 2, S`That is the middle of the interval. The question asks for its length.`]
      ]
    },
    {
      question: S`$f$ is continuous on $[@p, @q]$ with $f(@p) = @a$, and $f'(x) \le @m$ for every $x$ in $(@p, @q)$. What is the largest value $f(@q)$ can have?`,
      first: { p: 2, d: 4, a: 3, m: 4 },
      draw: r => ({ p: r.int(1, 9), d: r.int(2, 9), a: r.int(1, 20), m: r.int(2, 9) }),
      work: (v, w) => ({ q: v.p + v.d, t: v.m * v.d, s: w.plus(v.a - v.m * v.p), x: v.a + v.m * v.d }),
      explanation: S`The Mean Value Theorem gives $f(@q) - f(@p) = f'(c) \cdot @d \le @t$, so $f(@q) \le @a + @t = @x$. A line with slope @m through $(@p, @a)$ reaches it.`,
      slips: [
        [v => v.m * v.d, S`That is the largest possible rise. Add it to the starting value.`],
        [v => v.a + v.m * v.q, S`Multiply the slope by the width of the interval, not by its right end.`]
      ]
    },
    {
      question: S`$f'(x) = (x + @a)(x - @b)^2$. At which $x$ does $f$ have its only local extremum?`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(1, 12), b: r.int(1, 12) }),
      work: v => ({ x: -v.a }),
      when: v => v.a !== v.b,
      explanation: S`$f'$ changes from negative to positive at $@x$. At $@b$ the factor is squared, so the sign does not change.`,
      check: v => v.x === -v.a,
      slips: [
        [v => v.b, S`The squared factor does not change sign, so there is no extremum at its root.`],
        [v => v.a, S`Set the first factor equal to $0$ and watch its sign.`]
      ]
    },
    {
      question: S`A closed cylindrical can holds $@V\ \text{cm}^3$. Which radius, in cm to 2 decimals, uses the least material?`,
      first: { k: 10 },
      draw: r => ({ k: r.int(2, 40) }),
      work: (v, w) => ({ V: 50 * v.k, h: 25 * v.k, t: 100 * v.k, x: w.round(Math.cbrt(25 * v.k / Math.PI), 2) }),
      explanation: S`$A = 2\pi r^2 + \frac{@t}{r}$, so $A' = 0$ gives $r^3 = \frac{@h}{\pi}$ and $r \approx @x$. The height then equals $2r$.`,
      check: v => Math.abs(Math.PI * v.x ** 3 - v.h) < 0.01 * v.h,
      slips: [
        [(v, w) => w.round(Math.cbrt(v.V / Math.PI), 2), S`The derivative of $2\pi r^2$ is $4\pi r$. Check the factor when you solve.`],
        [(v, w) => w.round(Math.sqrt(v.V / (2 * Math.PI)), 2), S`Differentiate the area. The equation for the radius holds $r^3$.`]
      ]
    }
  ];

  numbers['calculus-1::related-rates'] = [
    {
      question: S`A sphere's radius grows at $@v$ cm/s. Enter $dV/dt$ in cm³/s when $r = @r$ cm, to 1 decimal place.`,
      first: { v: 0.5, r: 4 },
      draw: r => ({ v: r.pick([0.1, 0.2, 0.3, 0.5, 2, 3]), r: r.int(2, 12) }),
      work: (v, w) => ({ q: v.r * v.r, x: w.round(4 * Math.PI * v.r * v.r * v.v, 1) }),
      when: v => v.r !== 3 && v.r * v.v !== 3,
      hint: S`<p>$\frac{dV}{dt} = 4\pi r^2 \frac{dr}{dt}$.</p>`,
      explanation: S`$V = \frac43\pi r^3$, so $\frac{dV}{dt} = 4\pi r^2 \frac{dr}{dt} = 4\pi \cdot @q \cdot @v \approx @x$.`,
      slips: [
        [(v, w) => w.round(4 / 3 * Math.PI * v.r ** 3 * v.v, 1), S`Differentiate the volume formula before you put in the radius.`],
        [(v, w) => w.round(4 * Math.PI * v.r * v.r, 1), S`The chain rule brings in the rate of the radius as a factor.`]
      ]
    },
    {
      question: S`Two quantities satisfy $y = @ax^2$. If $x = @c$ and $dx/dt = @d$, find $dy/dt$.`,
      first: { a: 3, c: 2, d: 5 },
      draw: r => ({ a: r.int(2, 9), c: r.int(2, 9), d: r.int(2, 9) }),
      work: v => ({ m: 2 * v.a, x: 2 * v.a * v.c * v.d }),
      when: v => v.a !== v.d,
      hint: S`<p>Apply the chain rule.</p>`,
      explanation: S`$\frac{dy}{dt} = @mx \frac{dx}{dt} = @m \cdot @c \cdot @d = @x$.`,
      slips: [
        [v => v.m * v.c, S`That is $dy/dx$. Multiply by the rate of $x$.`],
        [v => 2 * v.c * v.d, S`The number in front of $x^2$ stays in the derivative.`]
      ]
    },
    {
      question: S`A cube's volume grows at $@R$ cm³/s. How fast is the side growing, in cm/s, when the side is $@s$ cm?`,
      first: { s: 2, k: 2 },
      draw: r => ({ s: r.int(2, 10), k: r.int(1, 6) }),
      work: v => ({ R: 3 * v.s * v.s * v.k, m: 3 * v.s * v.s, x: v.k }),
      when: v => v.s !== 3,
      hint: S`<p>$\frac{dV}{dt} = 3s^2 \frac{ds}{dt}$.</p>`,
      explanation: S`$V = s^3$, so $\frac{dV}{dt} = 3s^2\frac{ds}{dt}$. At $s = @s$ this reads $@R = @m\frac{ds}{dt}$, so $\frac{ds}{dt} = @x$.`,
      check: v => v.m * v.x === v.R,
      slips: [
        [v => v.R / v.s ** 3, S`You divided by the volume. Divide by the derivative of the volume with respect to the side.`],
        [v => v.R / (v.s * v.s), S`The derivative of $s^3$ has the factor $3$.`]
      ]
    },
    {
      question: S`Car A drives east from a crossing at $@a$ km/h and car B drives north at $@b$ km/h. Both leave together. How fast is the distance between them growing, in km/h?`,
      first: { i: 0, s: 0 },
      draw: r => ({ i: r.int(0, 6), s: r.int(0, 1) }),
      work: v => { const [p, q, h] = [[60, 80, 100], [30, 40, 50], [45, 60, 75], [50, 120, 130], [40, 75, 85], [72, 96, 120], [90, 120, 150]][v.i]; return { a: v.s ? q : p, b: v.s ? p : q, x: h }; },
      hint: S`<p>Use $D^2 = x^2 + y^2$, or notice the shape never changes.</p>`,
      explanation: S`$D = \sqrt{(@at)^2 + (@bt)^2} = @xt$, so $\frac{dD}{dt} = @x$.`,
      check: v => Math.abs(Math.hypot(v.a, v.b) - v.x) < 1e-9,
      slips: [
        [v => v.a + v.b, S`The cars move at right angles. Use the Pythagorean theorem.`],
        [v => Math.abs(v.a - v.b), S`The cars do not drive along one road. Their distance is the long side of a right triangle.`]
      ]
    },
    {
      question: S`Water enters a cylindrical tank of radius $@r$ m at $@Q$ m³/min. How fast does the level rise, in m/min, to 3 decimal places?`,
      first: { r: 2, Q: 3 },
      draw: r => ({ r: r.int(2, 6), Q: r.int(2, 20) }),
      work: (v, w) => ({ q: v.r * v.r, x: w.round(v.Q / (Math.PI * v.r * v.r), 3) }),
      when: v => v.x >= 0.02,
      hint: S`<p>$V = \pi \cdot @r^2 h$.</p>`,
      explanation: S`$V = \pi r^2 h$ with constant $r$, so $\frac{dV}{dt} = \pi r^2\frac{dh}{dt}$. Then $\frac{dh}{dt} = \frac{@Q}{@q\pi} \approx @x$.`,
      check: v => Math.abs(v.x * Math.PI * v.q - v.Q) < 0.01 * v.q,
      slips: [
        [(v, w) => w.round(v.Q / (Math.PI * v.r), 3), S`The cross section of the tank is a circle, so the radius is squared.`],
        [(v, w) => w.round(v.Q / (v.r * v.r), 3), S`The area of the circular cross section includes $\pi$.`]
      ]
    },
    {
      question: S`A conical funnel (point down) is $@H$ cm high with top radius $@R$ cm. The liquid level falls at $@v$ cm/s when the depth is $@h$ cm. How fast does liquid leave, as a positive rate in cm³/s, to 2 decimal places?`,
      first: { R: 4, k: 3, j: 2, v: 0.5 },
      draw: r => ({ R: r.int(3, 8), k: r.int(2, 4), j: r.int(2, 6), v: r.pick([0.2, 0.5, 1.5, 2]) }),
      work: (v, w) => ({ H: v.k * v.R, h: v.k * v.j, q: v.k * v.k, m: 3 * v.k * v.k, p: v.k * v.k * v.j * v.j, x: w.round(Math.PI * v.j * v.j * v.v, 2) }),
      when: v => v.j < v.R,
      hint: S`<p>Similar triangles give $r = \frac{h}{@k}$.</p>`,
      explanation: S`$V = \frac{\pi h^3}{@m}$, so $\frac{dV}{dt} = \frac{\pi h^2}{@q} \cdot \frac{dh}{dt}$. At $h = @h$ its size is $\frac{\pi \cdot @p \cdot @v}{@q} \approx @x$.`,
      check: v => Math.abs(Math.PI * (v.h / v.k) ** 2 * v.v - v.x) < 0.006,
      slips: [
        [(v, w) => w.round(Math.PI * v.R * v.R * v.v, 2), S`The surface at this depth is smaller than the top of the funnel. Find its radius first.`],
        [(v, w) => w.round(3 * Math.PI * v.j * v.j * v.v, 2), S`The factor $\frac{1}{3}$ cancels when you differentiate $h^3$.`]
      ]
    },
    {
      question: S`A circular oil spill has an area of $@a\pi$ m² at noon, and the area grows at $@g\pi$ m²/h. How fast is the radius growing at noon, in m/h?`,
      first: { r: 20, k: 2 },
      draw: r => ({ r: r.int(4, 40), k: r.pick([0.5, 1.5, 2, 3, 4, 5]) }),
      work: v => ({ a: v.r * v.r, g: 2 * v.r * v.k, d: 2 * v.r, x: v.k }),
      explanation: S`$A = \pi r^2$, so $\frac{dA}{dt} = 2\pi r\frac{dr}{dt}$. At noon $r = @r$, which gives $@g\pi = @d\pi\frac{dr}{dt}$. So $\frac{dr}{dt} = \frac{@g}{@d} = @x$.`,
      check: v => v.d * v.x === v.g,
      slips: [
        [v => v.g / v.a, S`Divide by the derivative of the area, which holds $2r$. You divided by $r^2$.`],
        [v => v.g / v.r, S`The derivative of $\pi r^2$ has the factor $2$.`]
      ]
    },
    {
      question: S`A kite stays $@h$ m high and drifts horizontally at $@v$ m/s. The string is straight. How fast is string paying out when $@L$ m is out? Answer in m/s.`,
      first: { i: 0, k: 10, v: 4 },
      draw: r => ({ i: r.int(0, 1), k: r.int(5, 20), v: r.int(2, 9) }),
      work: (v, w) => { const [p, q] = [[3, 4], [4, 3]][v.i]; return { h: p * v.k, b: q * v.k, L: 5 * v.k, q: (p * v.k) ** 2, x: w.round(v.v * q / 5, 2) }; },
      hint: S`<p>$L^2 = x^2 + @q$.</p>`,
      explanation: S`$x = @b$, and $L \frac{dL}{dt} = x \frac{dx}{dt}$ gives $\frac{dL}{dt} = \frac{@b \cdot @v}{@L} = @x$.`,
      check: v => Math.abs(v.x - v.b * v.v / v.L) < 1e-9,
      slips: [
        [v => v.v, S`The string grows more slowly than the kite drifts, because it slants.`],
        [(v, w) => w.round(v.L * v.v / v.b, 2), S`The ratio is upside down. Differentiate $L^2 = x^2 + h^2$ and solve for $dL/dt$.`]
      ]
    },
    {
      question: S`A rocket rises vertically, watched from $@d$ km away. When its height is $@h$ km the distance to the observer grows at $@g$ m/s. Find its speed in m/s.`,
      first: { i: 0, t: 200 },
      draw: r => ({ i: r.int(0, 3), t: 10 * r.int(4, 30) }),
      work: v => { const [d, h, z] = [[3, 4, 5], [6, 8, 10], [8, 6, 10], [12, 5, 13]][v.i]; return { d, h, z, q: d * d, g: h * v.t, x: z * v.t }; },
      hint: S`<p>$z^2 = @q + h^2$, with $z$ and $h$ in km.</p>`,
      explanation: S`$z = @z$, and $z \frac{dz}{dt} = h \frac{dh}{dt}$ gives $\frac{dh}{dt} = \frac{@z \cdot @g}{@h} = @x$.`,
      check: v => Math.abs(v.z * v.g / v.h - v.x) < 1e-9,
      slips: [
        [v => v.g, S`The distance to the observer grows more slowly than the rocket rises. Differentiate the right triangle relation.`],
        [v => v.h * v.g / v.z, S`The ratio is upside down. The speed of the rocket is the larger one.`]
      ]
    },
    {
      question: S`A spherical raindrop gains volume at a rate equal to $@k$ mm/s times its surface area. Enter $dr/dt$ in mm/s.`,
      first: { n: 20 },
      draw: r => ({ n: r.int(2, 95) }),
      work: (v, w) => ({ k: w.round(v.n / 100, 2), x: w.round(v.n / 100, 2) }),
      hint: S`<p>Write $\frac{dV}{dt} = 4\pi r^2 \frac{dr}{dt}$ and compare with the area $4\pi r^2$.</p>`,
      explanation: S`The area cancels, so $\frac{dr}{dt} = @k$ for any size.`,
      check: v => v.x === v.k,
      slips: [
        [(v, w) => w.round(4 * Math.PI * v.k, 2), S`The surface area appears on both sides, so $4\pi$ cancels.`],
        [(v, w) => w.round(3 * v.k, 3), S`Differentiate the volume of the sphere and compare it with the surface area.`]
      ]
    },
    {
      question: S`Gas at constant temperature obeys $PV = C$. When $V = @V$ L and $P = @P$ kPa, the volume shrinks at $@d$ L/s. Enter $dP/dt$ in kPa/s.`,
      first: { V: 2, P: 150, k: 1 },
      draw: r => ({ V: r.pick([2, 4, 5, 8, 10]), P: 10 * r.int(8, 40), k: r.int(1, 5) }),
      work: (v, w) => ({ d: w.round(v.k / 10, 1), x: w.round(v.P * v.k / (10 * v.V), 2), p: w.round(v.P * v.k / 10, 1) }),
      when: v => Math.abs(v.P * v.k / (10 * v.V) - v.x) < 1e-9,
      hint: S`<p>Differentiate the product.</p>`,
      explanation: S`$\frac{dP}{dt} \cdot @V - @P \cdot @d = 0$, so $\frac{dP}{dt} = \frac{@p}{@V} = @x$.`,
      check: v => Math.abs(v.x * v.V - v.P * v.d) < 1e-9,
      slips: [
        [v => -v.x, S`The volume shrinks, so its rate is negative. The pressure then rises.`],
        [v => v.p, S`Divide by the volume to solve for $dP/dt$.`]
      ]
    },
    {
      question: S`A lighthouse lamp $@D$ m from a straight shore turns at $@t$ rad/s. How fast does the spot move along the shore, in m/s, when it is $@D$ m from the closest point?`,
      first: { n: 5, k: 4 },
      draw: r => ({ n: r.int(2, 20), k: r.int(1, 9) }),
      work: (v, w) => ({ D: 100 * v.n, t: w.round(v.k / 10, 1), x: 20 * v.n * v.k }),
      when: v => v.k !== 5,
      hint: S`<p>$x = @D\tan\theta$.</p>`,
      explanation: S`$\frac{dx}{dt} = @D\sec^2\theta \cdot \frac{d\theta}{dt}$. At $45^\circ$, $\sec^2\theta = 2$, so $\frac{dx}{dt} = @D \cdot 2 \cdot @t = @x$.`,
      check: v => Math.abs(2 * v.D * v.t - v.x) < 1e-9,
      slips: [
        [v => v.x / 2, S`At this position the angle is not zero, so $\sec^2\theta$ is not $1$.`],
        [v => v.D, S`That is the distance along the shore. Differentiate it with respect to time.`]
      ]
    }
  ];
})();
