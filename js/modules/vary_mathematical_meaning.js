/* Problems of Meaning and Transfer in Mathematics that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs mathematical-meaning tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};
  const whole = Number.isInteger;
  /* Numbers that take "a" in front of them, not "an". */
  const takesA = n => !/^8/.test(String(n)) && n !== 11 && n !== 18;

  numbers['mathematical-meaning::operations-and-quantities'] = [
    {
      question: 'A @l-meter ribbon is cut into equal @p-meter pieces. How many pieces result?',
      first: { p: 6, x: 4 },
      draw: r => ({ p: r.int(3, 9), x: r.int(3, 12) }),
      work: v => ({ l: v.p * v.x }),
      when: v => takesA(v.l),
      hint: '<p>Divide the total length by the length of one piece.</p>',
      explanation: '$@l/@p=@x$ pieces; both lengths use the same unit.',
      solution: '$@l/@p=@x$ pieces; both lengths use the same unit.',
      slips: [[v => v.l - v.p, 'You took one piece off the ribbon. Count how many lengths of $@p$ meters fit into $@l$ meters.']]
    },
    {
      question: S`A uniform $@l$-meter cable has a total mass of $@m$ kilograms. Enter the mass in kilograms of one meter of cable.`,
      first: { l: 35, x: 2 },
      draw: r => ({ l: r.int(12, 45), x: r.int(2, 6) }),
      work: v => ({ m: v.l * v.x }),
      explanation: S`$\dfrac{@m\text{ kg}}{@l\text{ m}} = @x\text{ kg/m}$, so one meter of cable has mass $@x$ kilograms.`,
      solution: S`$\dfrac{@m}{@l} = @x\text{ kg}$.`,
      slips: [[(v, w) => w.round(v.l / v.m, 3), 'You divided length by mass, which gives meters per kilogram. The question asks for the mass of each meter.']]
    },
    {
      question: S`A crate holds $@r$ rows of $@c$ jars, and each jar contains $@g$ grams of honey. Enter the total mass of honey in kilograms.`,
      first: { r: 4, c: 9, g: 250 },
      draw: r => ({ r: r.int(3, 8), c: r.int(5, 12), g: r.pick([125, 200, 250, 400, 500]) }),
      work: (v, w) => ({ n: v.r * v.c, k: w.round(v.g / 1000, 3), x: w.round(v.r * v.c * v.g / 1000, 3) }),
      explanation: S`There are $@r \times @c = @n$ jars. Their honey has mass $@n \times @k\ \text{kg} = @x\ \text{kg}$.`,
      check: v => Math.abs(v.r * v.c * v.g - 1000 * v.x) < 1e-6,
      slips: [
        [v => v.n * v.g, 'That total is in grams. The question asks for kilograms.'],
        [(v, w) => w.round((v.r + v.c) * v.g / 1000, 3), 'You added the number of rows to the jars in one row. Each of the $@r$ rows holds $@c$ jars, so multiply.']
      ]
    },
    {
      question: S`A thermometer reads $-@a$ degrees Celsius at dawn and $@b$ degrees Celsius at noon. Enter the signed change in degrees, taking a rise as positive.`,
      first: { a: 7, b: 5 },
      draw: r => ({ a: r.int(2, 15), b: r.int(2, 15) }),
      work: v => ({ x: v.a + v.b }),
      explanation: S`The change is $@b - (-@a) = @x$ degrees. The positive sign records a rise.`,
      slips: [
        [v => v.b - v.a, 'The dawn value is $-@a$. Count the degrees up to zero, then the degrees from zero to $@b$.'],
        [v => -v.x, 'The temperature went up. Subtract the dawn value from the noon value, in that order.']
      ]
    },
    {
      question: S`A school must move $@n$ students in vans that each carry $@c$ students. Enter the smallest number of vans that moves everyone in one trip.`,
      first: { c: 8, f: 5, m: 7 },
      draw: r => ({ c: r.int(6, 12), f: r.int(3, 8), m: r.int(2, 11) }),
      work: (v, w) => ({ n: v.c * v.f + v.m, q: w.round((v.c * v.f + v.m) / v.c, 3), x: v.f + 1 }),
      when: v => v.m < v.c,
      explanation: S`$@n \div @c \approx @q$. With $@f$ vans, $@m$ students stay behind, so you need $@f + 1 = @x$ vans. Here the context requires rounding up.`,
      slips: [[v => v.f, 'With that many vans some students stay at school. They need seats too.']]
    },
    {
      question: S`A pump adds $@l$ liters of water per minute to a tank with vertical sides and a floor $@a$ m by $@b$ m. Enter the rise of the water level in centimeters per minute.`,
      first: { a: 2.5, b: 1.2, x: 0.2 },
      draw: r => { const [a, b] = r.pick([[2.5, 1.2], [2, 1.5], [2.5, 2], [1.6, 1.25], [2.5, 1.6], [5, 1.2], [1.5, 4]]); return { a, b, x: r.int(1, 8) / 10 }; },
      work: (v, w) => ({ s: w.round(v.a * v.b, 3), l: w.round(10 * v.a * v.b * v.x, 3), m: w.round(v.a * v.b * v.x / 100, 5), h: w.round(v.x / 100, 4) }),
      explanation: S`$@l$ liters per minute is $@m\ \text{m}^3$ per minute. Dividing by the floor area $@s\ \text{m}^2$ gives $@h$ m per minute, and $@h \times 100 = @x$ cm per minute.`,
      slips: [[v => v.h, 'That rise is in meters per minute. The question asks for centimeters.']]
    },
    {
      question: S`A car uses $@f$ liters of fuel per $100$ km. A volume divided by a length is an area. Enter that area in square millimeters.`,
      first: { f: 6 },
      draw: r => ({ f: r.int(8, 30) / 2 }),
      work: (v, w) => ({ x: w.round(v.f / 100, 4) }),
      explanation: S`$@f$ liters is $@f \times 10^6\ \text{mm}^3$ and $100$ km is $10^8$ mm. The quotient is $\dfrac{@f \times 10^6}{10^8} = @x\ \text{mm}^2$. It is the cross-section of the thread of fuel the car would have to collect as it drives.`,
      check: v => Math.abs(v.f * 1e6 / 1e8 - v.x) < 1e-12,
      slips: [[v => v.f * 10, 'You wrote the distance in meters and the volume in cubic millimeters. Write both in millimeter units.']]
    },
    {
      question: S`A gas sits at $@t$ degrees Celsius. At what Celsius temperature is its absolute (kelvin) temperature twice as large? Use $T_K = T_C + 273.15$ and round to the nearest degree.`,
      first: { t: 10 },
      draw: r => ({ t: r.int(5, 90) }),
      work: (v, w) => ({ k: w.round(v.t + 273.15, 2), d: w.round(2 * v.t + 546.3, 2), e: w.round(2 * v.t + 273.15, 2), u: 2 * v.t, x: 2 * v.t + 273 }),
      explanation: S`Convert first: $@t + 273.15 = @k$ K. Double it to $2 \times @k = @d$ K, then convert back: $@d - 273.15 = @e$ degrees Celsius, about $@x$. Doubling the Celsius number to $@u$ would double a distance from an arbitrary zero.`,
      slips: [
        [v => v.u, 'You doubled the Celsius number. Change to kelvin first, then double.'],
        [v => Math.round(v.d), 'That value is in kelvin. The question asks for a Celsius temperature.']
      ]
    }
  ];

  numbers['mathematical-meaning::equality-inverses'] = [
    {
      question: S`Find the unique real solution of $\sqrt{@px + @q} = x$.`,
      first: { x: 3, t: 1 },
      draw: r => ({ x: r.int(3, 9), t: r.int(1, 6) }),
      work: v => ({ p: v.x - v.t, q: v.x * v.t, m: v.x * v.x, u: v.t * v.t }),
      when: v => v.p >= 2,
      explanation: S`Squaring gives $x^2 - @px - @q = 0$, or $(x - @x)(x + @t) = 0$. Testing in the original equation accepts $x = @x$ ($\sqrt{@m} = @x$) and rejects $-@t$ ($\sqrt{@u} = @t \neq -@t$).`,
      solution: '$x = @x$.',
      slips: [[v => -v.t, 'That candidate solves only the squared equation. A square root is never negative, so test it in the original.']]
    },
    {
      question: 'Solve $@ax - @b = @cx + @d$.',
      first: { c: 2, k: 2, b: 7, x: 8 },
      draw: r => ({ c: r.int(2, 6), k: r.int(2, 5), b: r.int(1, 15), x: r.int(2, 12) }),
      work: v => ({ a: v.c + v.k, d: v.k * v.x - v.b, s: v.k * v.x }),
      when: v => v.d >= 1,
      explanation: 'Subtract $@cx$ and add $@b$ to get $@kx = @s$, so $x = @x$. Each step is reversible.',
      slips: [
        [(v, w) => w.round((v.d - v.b) / v.k, 2), 'Undo “minus $@b$” by adding $@b$ to both sides.'],
        [(v, w) => w.round(v.s / (v.a + v.c), 2), 'You added the $x$ terms. Subtract $@cx$ from both sides.']
      ]
    },
    {
      question: S`For $f(x) = @ax - @b$, find $f^{-1}(@y)$.`,
      first: { a: 3, b: 5, x: 7 },
      draw: r => ({ a: r.int(2, 7), b: r.int(1, 12), x: r.int(2, 12) }),
      work: v => ({ y: v.a * v.x - v.b }),
      when: v => v.y >= 1,
      explanation: 'Solve $@ax - @b = @y$: add $@b$, then divide by $@a$, giving $x = @x$.',
      slips: [
        [v => v.a * v.y - v.b, 'That is $f(@y)$, the output for the input $@y$. The inverse starts from the output and finds the input.'],
        [(v, w) => w.round((v.y - v.b) / v.a, 2), 'Undo “minus $@b$” with an addition before you divide.']
      ]
    },
    {
      question: S`Which real number is never an output of $f(x) = \dfrac{@px + @q}{x - @r}$, for $x \ne @r$?`,
      first: { p: 2, q: 1, r: 4 },
      draw: r => ({ p: r.int(2, 7), q: r.int(1, 9), r: r.int(2, 9) }),
      work: v => ({ m: v.p * v.r + v.q, x: v.p }),
      when: v => v.p !== v.r,
      falseLine: true,
      explanation: S`$y(x - @r) = @px + @q$ gives $(y - @p)x = @ry + @q$. For $y \ne @p$ you can divide and find the input. At $y = @p$ the equation reads $0 = @m$, so no input produces $@x$.`,
      check: v => v.x === v.p && v.p * v.r + v.q !== 0,
      slips: [[v => v.r, 'That is the input that the rule forbids. The question asks for a missing output.']]
    },
    {
      question: S`Find the sum of all real solutions of $|2x - @b| = x + @c$.`,
      first: { b: 1, k: 1 },
      draw: r => ({ b: r.int(1, 8), k: r.int(1, 5) }),
      work: v => ({ c: v.b + 3 * v.k, s: 2 * v.b + 3 * v.k, x: 2 * v.b + 2 * v.k }),
      explanation: S`$2x - @b = x + @c$ gives $x = @s$. $@b - 2x = x + @c$ gives $x = -@k$. Both make $x + @c$ nonnegative, so the sum is $@s - @k = @x$.`,
      slips: [
        [v => v.s, 'That is one solution. The bars allow a second case, where $2x - @b$ is negative.'],
        [v => v.s + v.k, 'The second solution is negative. Keep its sign when you add.']
      ]
    },
    {
      question: S`Solve $\log_2 x + \log_2 (x - @d) = @n$ over the reals.`,
      first: { i: 3, j: 1 },
      draw: r => ({ i: r.int(2, 6), j: r.int(0, 4) }),
      work: v => ({ x: 2 ** v.i, y: 2 ** v.j, d: 2 ** v.i - 2 ** v.j, n: v.i + v.j, p: 2 ** (v.i + v.j) }),
      when: v => v.j < v.i && v.d >= 2 && v.n >= 2,
      explanation: S`The domain is $x \gt @d$. Combining gives $x(x-@d) = @p$, with roots $@x$ and $-@y$. The root $-@y$ is outside the domain, so $x = @x$.`,
      slips: [[v => -v.y, 'That root lies outside the domain. A logarithm needs a positive input.']]
    },
    {
      question: S`A ball's height is $h(t) = @vt - 5t^2$ meters after $t$ seconds. It is $@h$ m high twice. Enter the number of seconds between those two moments.`,
      first: { p: 1, x: 2 },
      draw: r => ({ p: r.int(1, 4), x: r.int(2, 5) }),
      work: v => ({ q: v.p + v.x, s: 2 * v.p + v.x, m: v.p * (v.p + v.x), v: 5 * (2 * v.p + v.x), h: 5 * v.p * (v.p + v.x) }),
      explanation: '$@vt - 5t^2 = @h$ becomes $t^2 - @st + @m = 0$, so $t = @p$ or $t = @q$. The times differ by $@q - @p = @x$ seconds: once rising, once falling.',
      slips: [
        [v => v.s, 'That is the sum of the two times. The question asks for the gap between them.'],
        [v => v.q, 'That is the later moment alone. Find the earlier one too and compare.']
      ]
    }
  ];

  numbers['mathematical-meaning::functions-and-representations'] = [
    {
      question: 'A fixed charge is @f dollars plus @c dollars per item. Enter the cost in dollars for @n items.',
      first: { f: 8, c: 3, n: 5 },
      draw: r => ({ f: r.int(4, 15), c: r.int(2, 7), n: r.int(3, 12) }),
      work: v => ({ x: v.f + v.c * v.n }),
      explanation: '$@f+@c(@n)=@x$ dollars.',
      solution: '$@f+@c(@n)=@x$ dollars.',
      slips: [
        [v => (v.f + v.c) * v.n, 'You charged the fixed $@f$ dollars once for each item. It is paid one time.'],
        [v => v.c * v.n, 'That covers the items alone. The fixed charge is still missing.']
      ]
    },
    {
      question: S`Let $f(x) = @px + @q$ and $g(x) = x^2 + @s$. Enter the positive difference $|f(@n) - g(@n)|$.`,
      first: { p: 2, q: 2, s: 2, n: 1 },
      draw: r => ({ p: r.int(2, 6), q: r.int(1, 9), s: r.int(1, 9), n: r.int(1, 4) }),
      work: v => ({ a: v.p * v.n + v.q, b: v.n * v.n + v.s, x: Math.abs(v.p * v.n + v.q - v.n * v.n - v.s) }),
      when: v => v.x > 0,
      hint: '<p>Compute $f(@n)$ and $g(@n)$ separately and subtract.</p>',
      explanation: '$f(@n) = @a$ and $g(@n) = @b$, so $|f(@n) - g(@n)| = |@a - @b| = @x$.',
      solution: '$|@a - @b| = @x$.',
      slips: [[v => v.a + v.b, 'You added the two values. A difference needs a subtraction.']]
    },
    {
      question: 'For $f(x) = x^2 - @bx$, enter $f(-@n)$.',
      first: { b: 3, n: 2 },
      draw: r => ({ b: r.int(2, 9), n: r.int(2, 7) }),
      work: v => ({ s: v.n * v.n, p: v.b * v.n, x: v.n * v.n + v.b * v.n }),
      when: v => v.b !== v.n,
      explanation: '$(-@n)^2 - @b(-@n) = @s + @p = @x$.',
      slips: [
        [v => v.p - v.s, 'A negative number squared is positive. Keep the input in parentheses.'],
        [v => v.s - v.p, 'Two minus signs meet in the second term. Check the sign of that product.']
      ]
    },
    {
      question: S`A linear function satisfies $f(1) = @y$ and $f(@j) = @z$. Enter $f(@t)$.`,
      first: { m: 4, y: 7, k: 3, t: 10 },
      draw: r => ({ m: r.int(2, 6), y: r.int(1, 12), k: r.int(2, 4), t: r.int(7, 12) }),
      work: v => ({ j: 1 + v.k, z: v.y + v.m * v.k, u: v.m * v.k, n: v.t - 1, x: v.y + v.m * (v.t - 1) }),
      explanation: S`The slope is $@u/@k = @m$, so $f(@t) = @y + @m \cdot @n = @x$. The word linear is what fixes the values between and beyond the data.`,
      slips: [[v => v.y + v.m * v.t, 'You took $@t$ steps from the input $1$. Count the steps from $1$ to $@t$.']]
    },
    {
      question: S`A garage charges $@a$ USD for the first hour and $@b$ USD for each additional hour or part of an hour. Enter the charge in USD for $@h$ hours $@m$ minutes.`,
      first: { a: 4, b: 3, h: 3, m: 20 },
      draw: r => ({ a: r.int(3, 9), b: r.int(2, 6), h: r.int(3, 6), m: r.pick([10, 15, 20, 30, 40, 45]) }),
      work: v => ({ k: v.h - 1, x: v.a + v.b * v.h }),
      explanation: S`After the first hour, $@k$ hours $@m$ minutes remain, which counts as $@h$ hours. The charge is $@a + @b \cdot @h = @x$ USD.`,
      slips: [
        [v => v.a + v.b * v.k, 'You left out the last $@m$ minutes. The garage counts a part of an hour as a whole hour.'],
        [(v, w) => w.round(v.a + v.b * (v.k + v.m / 60), 2), 'You charged for the exact time. A part of an hour costs as much as a whole one.']
      ]
    },
    {
      question: S`How many integers lie in the domain of $f(x) = \sqrt{@s - x^2}$ over the reals?`,
      first: { n: 3 },
      draw: r => ({ n: r.int(2, 15) }),
      work: v => ({ s: v.n * v.n, x: 2 * v.n + 1 }),
      explanation: S`$@s - x^2 \ge 0$ means $-@n \le x \le @n$. That interval holds $2 \cdot @n + 1 = @x$ integers.`,
      slips: [
        [v => 2 * v.n, 'You counted the positive and the negative integers. One integer between them also belongs.'],
        [v => v.n + 1, 'Negative inputs work too, because their squares are the same as the positive ones.']
      ]
    },
    {
      question: S`Every polynomial $p(x) = @mx + @b + c\,x(x-1)(x-2)$ passes through $(0,@b)$, $(1,@s)$, and $(2,@u)$. Enter the value of $c$ for which $p(3) = @y$.`,
      first: { m: 2, b: 1, x: 2 },
      draw: r => ({ m: r.int(2, 5), b: r.int(1, 6), x: r.int(2, 8) }),
      work: v => ({ s: v.m + v.b, u: 2 * v.m + v.b, l: 3 * v.m + v.b, y: 3 * v.m + v.b + 6 * v.x }),
      explanation: '$p(3) = @l + 6c = @y$ gives $c = @x$. Three data points allow any value at a fourth input.',
      slips: [[v => 6 * v.x, 'That is the value of $6c$. One division is left.']]
    },
    {
      question: S`Let $f(x) = @ax - @b$. Find the input that $f \circ f$ leaves unchanged.`,
      first: { a: 2, x: 3 },
      draw: r => ({ a: r.int(2, 5), x: r.int(2, 9) }),
      work: v => ({ b: (v.a - 1) * v.x, s: v.a * v.a, t: (v.a + 1) * (v.a - 1) * v.x }),
      explanation: '$f(f(x)) = @a(@ax-@b) - @b = @sx - @t$. Setting $@sx - @t = x$ gives $x = @x$, which $f$ itself also fixes.',
      slips: [[(v, w) => w.round(v.t / v.s, 3), 'You set $f(f(x))$ equal to zero. An unchanged input means the output equals $x$.']]
    }
  ];

  numbers['mathematical-meaning::rates-ratios-and-scaling'] = [
    {
      question: 'A cube has side length @s cm. Its side is @h. By what factor does its volume change?',
      first: { s: 2, k: 3 },
      draw: r => ({ s: r.int(2, 9), k: r.int(2, 5) }),
      work: v => ({ h: ['doubled', 'tripled', 'quadrupled', 'made five times as long'][v.k - 2], x: v.k ** 3 }),
      explanation: 'The volume factor is $@k^3=@x$.',
      solution: 'The volume factor is $@k^3=@x$.',
      slips: [
        [v => v.k ** 2, 'That factor fits the area of one face. Volume grows along three lengths.'],
        [v => v.k, 'That is the factor for the side. The volume changes along all three lengths.']
      ]
    },
    {
      question: S`A $@n$-dollar item drops in price by $@d\%$ and then increases by $@u\%$. Enter the final price in dollars.`,
      first: { n: 200, d: 25, u: 20 },
      draw: r => ({ n: 20 * r.int(2, 30), d: r.pick([10, 20, 25, 30, 40, 50]), u: r.pick([10, 20, 25, 30, 40, 50]) }),
      work: (v, w) => ({ a: w.round(1 - v.d / 100, 2), b: w.round(1 + v.u / 100, 2), m: w.round(v.n * (100 - v.d) / 100, 2), x: w.round(v.n * (100 - v.d) * (100 + v.u) / 10000, 4) }),
      when: v => takesA(v.n) && v.d !== v.u && whole(v.m) && whole(v.x),
      hint: '<p>Multiply $@n$ by $@a$ and then by $@b$.</p>',
      explanation: S`$@n \times @a = @m$, then $@m \times @b = @x$ dollars.`,
      solution: '$@n(@a)(@b) = @x$.',
      slips: [[(v, w) => w.round(v.n * (100 - v.d + v.u) / 100, 2), 'You combined the two percents on the first price. The second percent applies to the price after the drop.']]
    },
    {
      question: S`A map uses the scale $1 : @s$. A trail measures $@c$ cm on the map. Enter its length in kilometers.`,
      first: { n: 50000, c: 6 },
      draw: r => ({ n: r.pick([20000, 25000, 50000, 100000, 200000, 250000]), c: r.int(2, 24) }),
      work: (v, w) => { const commas = n => String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1{,}'); return { s: commas(v.n), t: commas(v.n * v.c), x: w.round(v.n * v.c / 100000, 4) }; },
      explanation: S`$@c \times @s = @t$ cm, which is $@t \div 100{,}000 = @x$ km.`,
      slips: [
        [v => v.n * v.c, 'That is the length in centimeters. The question asks for kilometers.'],
        [(v, w) => w.round(v.n * v.c / 1000, 4), S`A kilometer holds $100{,}000$ centimeters. Check that conversion.`]
      ]
    },
    {
      question: S`A ticket price rises from $@o$ USD to $@n$ USD. Enter the percent increase.`,
      first: { o: 80, x: 15 },
      draw: r => ({ o: r.pick([20, 40, 50, 60, 80, 120, 140, 160, 200, 240]), x: r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]) }),
      work: (v, w) => ({ n: w.round(v.o * (100 + v.x) / 100, 2), d: w.round(v.x / 100, 2), g: w.round(v.o * v.x / 100, 2) }),
      when: v => whole(v.n),
      explanation: S`$(@n - @o)/@o = @d$, which is a $@d \times 100 = @x$ percent increase.`,
      slips: [
        [(v, w) => w.round(100 * v.g / v.n, 2), 'You divided by the new price. The old price is the baseline.'],
        [v => v.g, 'That is the rise in dollars. Compare it with the old price as a percent.']
      ]
    },
    {
      question: S`After a $@d$ percent discount a jacket costs $@c$ USD. Enter the price in USD before the discount.`,
      first: { d: 30, x: 120 },
      draw: r => ({ d: r.pick([10, 15, 20, 25, 30, 40]), x: 20 * r.int(3, 15) }),
      work: (v, w) => ({ g: w.round(1 - v.d / 100, 2), c: w.round(v.x * (100 - v.d) / 100, 2) }),
      when: v => whole(v.c),
      explanation: '$@gP = @c$ gives $P = @x$. Adding $@d$ percent of $@c$ would use the wrong baseline.',
      slips: [[(v, w) => w.round(v.c * (100 + v.d) / 100, 2), 'You added $@d$ percent of the sale price. The discount was a percent of the original price.']]
    },
    {
      question: S`Two solid statues of the same shape and material are $@a$ cm and $@b$ cm tall. The small one has mass $@m$ kg. Enter the mass of the large one in kilograms.`,
      first: { a: 20, k: 3, m: 0.5 },
      draw: r => ({ a: r.pick([10, 15, 20, 25, 30]), k: r.int(2, 4), m: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5]) }),
      work: (v, w) => ({ b: v.a * v.k, f: v.k ** 3, x: w.round(v.m * v.k ** 3, 3) }),
      explanation: S`The length factor is $@k$, so volume and mass grow by $@f$: $@m \times @f = @x$ kg.`,
      slips: [
        [(v, w) => w.round(v.m * v.k, 3), 'You scaled the mass like a length. Height, width, and depth all grow.'],
        [(v, w) => w.round(v.m * v.k ** 2, 3), 'That factor fits a surface area. Mass follows volume, which has one more length.']
      ]
    },
    {
      question: S`@w painters paint $@n$ equal walls in $@t$ hours at constant equal rates. Enter the number of hours $@m$ painters need for $@m$ walls.`,
      first: { n: 3, t: 3, m: 9 },
      draw: r => ({ n: r.int(2, 6), t: r.int(2, 9), m: r.int(7, 20) }),
      work: v => ({ w: ['Two', 'Three', 'Four', 'Five', 'Six'][v.n - 2], x: v.t }),
      explanation: S`One painter paints one wall in $@t$ hours. With $@m$ painters and $@m$ walls, the time is $\frac{@m \times @t}{@m} = @x$ hours. Scaling the time with the other numbers would be the wrong pattern.`,
      slips: [[(v, w) => w.round(v.t * v.m / v.n, 2), 'You scaled the time with the number of painters. The walls grew too, and each painter keeps the same pace.']]
    },
    {
      question: S`The period of a simple pendulum at small amplitude is proportional to the square root of its length. A pendulum with period $@t$ s is made $@f$ times as long. Enter the new period in seconds.`,
      first: { t: 1.2, q: 1.5 },
      draw: r => ({ t: r.pick([0.8, 1.2, 1.4, 1.6, 2, 2.4, 3]), q: r.pick([1.2, 1.4, 1.5, 1.8, 2, 2.5, 3]) }),
      work: (v, w) => ({ f: w.round(v.q * v.q, 2), x: w.round(v.t * v.q, 3) }),
      explanation: S`$\sqrt{@f} = @q$, so the period is $@t \times @q = @x$ s.`,
      slips: [[(v, w) => w.round(v.t * v.f, 3), 'You multiplied by the length factor. The period follows the square root of that factor.']]
    },
    {
      question: S`A shop raises a price by $@a$ percent and later cuts the new price by $@b$ percent. Enter the net percent decrease from the original price.`,
      first: { a: 25, b: 30 },
      draw: r => ({ a: r.pick([5, 10, 15, 20, 25, 30, 40]), b: r.pick([20, 25, 30, 40, 50, 60]) }),
      work: (v, w) => ({ u: w.round(1 + v.a / 100, 2), c: w.round(1 - v.b / 100, 2), p: w.round((100 + v.a) * (100 - v.b) / 10000, 4), d: v.b - v.a, x: w.round(100 - (100 + v.a) * (100 - v.b) / 100, 2) }),
      when: v => v.d > 0,
      hint: '<p>Multiply the two factors, then compare with $1$.</p>',
      explanation: S`$@u \times @c = @p$, so the final price is $(1 - @p) \times 100 = @x$ percent below the start. Subtracting $@b - @a$ would give $@d$ and mix two different bases.`,
      slips: [[v => v.d, 'You subtracted the two percents. Each has its own base, so multiply the two price factors.']]
    },
    {
      question: S`In a club, $@c$ percent of the members play chess, and $@j$ percent of the chess players are juniors. There are $@k$ junior chess players. Enter the number of members.`,
      first: { c: 40, j: 25, x: 180 },
      draw: r => ({ c: r.pick([20, 25, 30, 40, 50, 60]), j: r.pick([10, 20, 25, 30, 40]), x: 20 * r.int(3, 25) }),
      work: (v, w) => ({ h: w.round(v.x * v.c / 100, 2), k: w.round(v.x * v.c * v.j / 10000, 2), q: w.round(v.j / 100, 2), s: w.round(v.c / 100, 2) }),
      when: v => whole(v.h) && whole(v.k) && v.k >= 3,
      explanation: S`The chess players number $@k/@q = @h$. They are $@c$ percent of the club, so it has $@h/@s = @x$ members. The two percentages have different bases.`,
      slips: [
        [v => v.h, 'That is the number of chess players. They are only part of the club.'],
        [(v, w) => w.round(100 * v.k / (v.c + v.j), 2), 'You added the percents. They refer to different groups, so take one step at a time.']
      ]
    },
    {
      question: S`One pipe fills a tank in $@a$ minutes and a second fills it in $@b$ minutes. Enter the number of minutes they take together, each at its constant rate.`,
      first: { a: 12, b: 6 },
      draw: r => { const [a, b] = r.pick([[12, 6], [15, 10], [20, 30], [24, 8], [18, 9], [30, 6], [40, 10], [36, 12], [60, 30], [45, 30], [21, 28], [10, 15], [20, 5]]); return { a, b }; },
      work: (v, w) => ({ x: w.round(v.a * v.b / (v.a + v.b), 4) }),
      explanation: S`The rates add to $1/@a + 1/@b = 1/@x$ tank per minute, so filling takes $@x$ minutes. That is less than either pipe alone, as it must be.`,
      check: v => Math.abs(v.x / v.a + v.x / v.b - 1) < 1e-9,
      slips: [
        [v => (v.a + v.b) / 2, 'You averaged the two times. Both pipes together must be faster than either one.'],
        [v => v.a + v.b, 'You added the times. Add the rates in tanks per minute instead.']
      ]
    },
    {
      question: S`How many liters of pure water must be added to $@v$ liters of a $@p$ percent salt solution to make a $@q$ percent solution? Treat the percentages as salt volume fractions and assume volumes add.`,
      first: { v: 6, p: 20, q: 15 },
      draw: r => ({ v: r.int(4, 30), p: 5 * r.int(2, 10), q: 5 * r.int(1, 6) }),
      work: (v, w) => ({ s: w.round(v.v * v.p / 100, 2), t: w.round(v.v * v.p / v.q, 4), x: w.round(v.v * (v.p - v.q) / v.q, 4) }),
      when: v => v.p > v.q && whole(v.x) && v.x >= 2 && v.x <= 40 && v.s !== 1,
      explanation: S`The salt volume is $@s$ liters. It is $@q$ percent of $@t$ liters, so you add $@t - @v = @x$ liters.`,
      slips: [
        [v => v.t, 'That is the final volume. The question asks for the water you add.'],
        [(v, w) => w.round(v.v * (v.p - v.q) / 100, 2), 'You took the drop in percent of the old volume. The salt stays the same, so find the new total from it.']
      ]
    }
  ];

  numbers['mathematical-meaning::structures-and-transformations'] = [
    {
      question: 'First add @a to @b, then multiply the result by @c. What is the result?',
      first: { a: 2, b: 5, c: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(2, 9) }),
      work: v => ({ s: v.a + v.b, x: (v.a + v.b) * v.c }),
      hint: '<p>Apply the stated operations in order.</p>',
      explanation: S`Adding gives $@b + @a = @s$; multiplying by $@c$ gives $@s \times @c = @x$.`,
      solution: S`Adding gives $@b + @a = @s$; multiplying by $@c$ gives $@s \times @c = @x$.`,
      slips: [[v => v.b + v.a * v.c, 'You multiplied only one of the numbers. Finish the addition first, then multiply the whole sum.']]
    },
    {
      question: 'Let $f(x) = @ax$ and $g(x) = x - @b$. Compute $g(f(@n))$.',
      first: { a: 3, b: 2, n: 4 },
      draw: r => ({ a: r.int(2, 7), b: r.int(1, 9), n: r.int(2, 9) }),
      work: v => ({ m: v.a * v.n, x: v.a * v.n - v.b }),
      when: v => v.x >= 1,
      hint: '<p>Apply $f$ to $@n$ first, then apply $g$ to the result.</p>',
      explanation: '$f(@n) = @m$, and then $g(@m) = @m - @b = @x$.',
      solution: '$g(f(@n)) = g(@m) = @x$.',
      check: v => v.x === v.a * v.n - v.b,
      slips: [[v => v.a * (v.n - v.b), 'You applied $g$ first. The inner function $f$ acts first.']]
    },
    {
      question: 'Let $f(x) = x^2$ and $g(x) = x + @a$. Enter $f(g(@n))$.',
      first: { a: 3, n: 2 },
      draw: r => ({ a: r.int(2, 9), n: r.int(2, 8) }),
      work: v => ({ s: v.n + v.a, x: (v.n + v.a) ** 2 }),
      explanation: '$g(@n) = @s$ and $f(@s) = @s^2 = @x$.',
      slips: [[v => v.n * v.n + v.a, 'You squared first. The inner function $g$ acts first.']]
    },
    {
      question: S`Let $A = \begin{pmatrix} 1 & @a \\ 0 & 1 \end{pmatrix}$ and $B = \begin{pmatrix} 1 & 0 \\ @b & 1 \end{pmatrix}$. Enter the top-left entry of $AB$ minus the top-left entry of $BA$.`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 7), b: r.int(2, 7) }),
      work: v => ({ p: v.a * v.b, q: 1 + v.a * v.b, x: v.a * v.b }),
      explanation: S`The top-left entry of $AB$ is $1 + @p = @q$. That of $BA$ is $1$. The difference $@q - 1 = @x$ shows $AB \ne BA$.`,
      slips: [[v => v.q, 'That is the entry of $AB$ alone. Subtract the entry of $BA$.']]
    },
    {
      question: S`The sums $1$, $1+3$, and $1+3+5$ form a pattern. Enter the sum of the first $@n$ odd numbers.`,
      first: { n: 12 },
      draw: r => ({ n: r.int(6, 40) }),
      work: v => ({ x: v.n * v.n }),
      explanation: S`Each odd number extends a $k \times k$ square to the next size, so the sum of the first $n$ is $n^2$, here $@n^2 = @x$.`,
      slips: [
        [v => 2 * v.n - 1, 'That is the last odd number in the sum. The question asks for the total of all of them.'],
        [v => v.n * (v.n + 1), 'That is the sum of even numbers. Compare with the pattern for $1+3+5$.']
      ]
    },
    {
      question: S`Enter the units digit of $@b^{@n}$.`,
      first: { b: 7, n: 2026 },
      draw: r => ({ b: r.pick([2, 3, 7, 8]), n: r.int(2001, 2099) }),
      work: v => { const cycle = { 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6] }[v.b]; return { c: cycle.join(', '), k: v.n % 4, x: cycle[(v.n + 3) % 4], y: cycle[v.n % 4] }; },
      explanation: 'The last digits run $@c$ with period $4$. Since $@n$ leaves remainder $@k$ on division by $4$, the digit is $@x$.',
      check: v => { let d = 1; for (let i = 0; i < v.n; i += 1) d = d * v.b % 10; return d === v.x; },
      slips: [[v => v.y, 'You are one place off in the cycle. Match a remainder of $1$ with the first digit of the list.']]
    },
    {
      question: S`For $f(x) = x^3 - @px + @c$, enter $f(-3) + f(-2) + f(-1) + f(0) + f(1) + f(2) + f(3)$.`,
      first: { a: 1, c: 2 },
      draw: r => ({ a: r.int(1, 7), c: r.int(2, 12) }),
      work: (v, w) => ({ p: w.lead(v.a), x: 7 * v.c }),
      explanation: S`$x^3 - @px$ is odd, so its values at $\pm x$ cancel. Only the constant remains: $7 \times @c = @x$.`,
      slips: [
        [v => 6 * v.c, 'Count the value at zero too. The list has seven inputs.'],
        [v => v.c, 'That is $f(0)$ alone. The constant appears in every value of the sum.']
      ]
    }
  ];

  numbers['mathematical-meaning::models-evidence-and-limits'] = [
    {
      question: 'For $s(t)=t^2$ meters, enter the average velocity in m/s from t=@a to t=@b seconds.',
      first: { a: 1, d: 1 },
      draw: r => ({ a: r.int(1, 7), d: r.int(1, 4) }),
      work: v => ({ b: v.a + v.d, p: v.a * v.a, q: (v.a + v.d) ** 2, x: 2 * v.a + v.d }),
      explanation: '$(s(@b)-s(@a))/(@b-@a)=(@q-@p)/@d=@x$ m/s.',
      solution: '$(s(@b)-s(@a))/(@b-@a)=(@q-@p)/@d=@x$ m/s.',
      slips: [
        [v => v.q - v.p, 'That is the change in position. Divide it by the change in time.'],
        [v => v.b, 'You divided the final position by the final time. Use the change in each.']
      ]
    },
    {
      question: S`For position $s(t) = @kt^2$ meters, enter the average velocity in m/s on the interval $[@a, @b]$ seconds.`,
      first: { k: 3, a: 1, d: 3 },
      draw: r => ({ k: r.int(2, 6), a: r.int(1, 3), d: r.int(2, 4) }),
      work: v => ({ b: v.a + v.d, p: v.k * v.a * v.a, q: v.k * (v.a + v.d) ** 2, m: v.k * ((v.a + v.d) ** 2 - v.a * v.a), x: v.k * (2 * v.a + v.d) }),
      hint: S`<p>Compute $\dfrac{s(@b) - s(@a)}{@b - @a}$.</p>`,
      explanation: S`$s(@b) = @q$ and $s(@a) = @p$, so the average velocity is $(@q - @p)/(@b - @a) = @m/@d = @x\text{ m/s}$.`,
      solution: S`$\dfrac{@q - @p}{@d} = @x\text{ m/s}$.`,
      slips: [
        [v => v.m, 'That is the change in position. The interval lasts $@d$ seconds, so one division is left.'],
        [v => (v.p + v.q) / 2, 'You averaged two positions. An average velocity is a change in position over a change in time.']
      ]
    },
    {
      question: S`A model for air temperature in degrees Celsius at height $h$ kilometers, for $0 \le h \le 10$, is $T(h) = @a - @lh$. Enter the predicted temperature at $h = @h$.`,
      first: { a: 20, l: 6.5, h: 2 },
      draw: r => ({ a: r.int(12, 32), l: r.pick([5.5, 6, 6.5, 7]), h: r.int(2, 6) }),
      work: (v, w) => ({ p: w.round(v.l * v.h, 2), x: w.round(v.a - v.l * v.h, 2) }),
      when: v => Math.abs(v.x) !== 1 && v.x !== 0,
      explanation: '$@a - @p = @x$ degrees.',
      slips: [
        [(v, w) => w.round(v.a + v.p, 2), 'The air gets colder with height. The model subtracts the height term.'],
        [(v, w) => w.round((v.a - v.l) * v.h, 2), 'Multiply $@l$ by the height first, and then subtract from $@a$.']
      ]
    },
    {
      question: S`A position is $s(t) = t^3$ meters. Enter the average velocity in m/s from $t = @a$ to $t = @b$ seconds.`,
      first: { a: 1, h: 0.1 },
      draw: r => ({ a: r.int(1, 8), h: r.pick([0.1, 0.2]) }),
      work: (v, w) => ({ b: w.round(v.a + v.h, 2), p: v.a ** 3, q: w.round((v.a + v.h) ** 3, 3), i: 3 * v.a * v.a, x: w.round(3 * v.a * v.a + 3 * v.a * v.h + v.h * v.h, 2) }),
      explanation: S`$(@q - @p)/@h = @x$ m/s. It is close to the instantaneous value $@i$ m/s at the start of the interval.`,
      slips: [
        [v => v.i, 'That is the velocity at one instant. The question asks for the average over the interval.'],
        [(v, w) => w.round(v.q - v.p, 3), 'That is the change in position. Divide it by the change in time.']
      ]
    },
    {
      question: S`A falling object's speed is modeled by $v(t) = @v\,(1 - e^{-t/@k})$ m/s, with $t$ in seconds. Enter the acceleration the model gives at $t = 0$, in $\text{m/s}^2$.`,
      first: { k: 5, x: 10 },
      draw: r => ({ k: r.int(2, 9), x: r.int(4, 10) }),
      work: v => ({ v: v.k * v.x, f: v.x >= 9 ? ', close to free fall' : '' }),
      explanation: S`$v'(t) = @xe^{-t/@k}$, so $v'(0) = \frac{@v}{@k} = @x\ \text{m/s}^2$@f. For large $t$ the speed levels off near $@v$ m/s.`,
      check: v => Math.abs(v.v * (1 - Math.exp(-1e-6 / v.k)) / 1e-6 - v.x) < 1e-3,
      slips: [[v => v.v, 'That is the speed that the model approaches. Acceleration is the rate of change of speed.']]
    },
    {
      question: S`A child is $@h$ cm tall at age $@a$ and $@j$ cm at age $@b$. Enter the height in cm that the straight line through these data predicts at age $@t$.`,
      first: { h: 100, a: 4, m: 7.5, t: 40 },
      draw: r => ({ h: 5 * r.int(19, 22), a: r.int(3, 5), m: r.pick([5.5, 6, 6.5, 7, 7.5]), t: r.pick([30, 35, 40, 45, 50]) }),
      work: (v, w) => ({ b: v.a + 2, j: w.round(v.h + 2 * v.m, 1), n: v.t - v.a, x: w.round(v.h + v.m * (v.t - v.a), 1) }),
      explanation: S`The slope is $@m$ cm per year, giving $@h + @m \cdot @n = @x$ cm. The calculation is right and the model is wrong: growth stops, so the line cannot be extended that far.`,
      slips: [[(v, w) => w.round(v.h + v.m * v.t, 1), 'You added $@t$ years of growth to the height at age $@a$. Count the years from $@a$ to $@t$.']]
    }
  ];
})();
