/* Problems of Trigonometry that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs trigonometry tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};
  const whole = Number.isInteger;
  const rad = d => d * Math.PI / 180;
  const deg = a => a * 180 / Math.PI;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const round = (n, places) => Math.round(n * 10 ** places) / 10 ** places;

  /* The values of the special angles, with either sign: the number, the TeX, and the typed forms. */
  const TABLE = [
    [0, '0', '0'], [1 / 2, S`\frac{1}{2}`, '1/2'], [Math.SQRT2 / 2, S`\frac{\sqrt{2}}{2}`, 'sqrt(2)/2'],
    [Math.sqrt(3) / 2, S`\frac{\sqrt{3}}{2}`, 'sqrt(3)/2'], [1, '1', '1'], [Math.sqrt(3) / 3, S`\frac{\sqrt{3}}{3}`, 'sqrt(3)/3'],
    [Math.sqrt(3), S`\sqrt{3}`, 'sqrt(3)'], [2, '2', '2']
  ];
  const exact = n => {
    const [size, tex, typed] = TABLE.find(row => Math.abs(Math.abs(n) - row[0]) < 1e-9);
    const sign = size && n < 0 ? '-' : '';
    return { n: size && n < 0 ? -size : size, tex: sign + tex, typed: sign + typed };
  };
  const at = (f, d) => exact(f === 'cot' ? Math.cos(rad(d)) / Math.sin(rad(d)) : f === 'csc' ? 1 / Math.sin(rad(d)) : Math[f](rad(d)));
  /* What a learner may type for a special value. */
  const forms = e => (whole(e.n) ? [e.n] : Math.abs(e.n) === 0.5 ? [e.typed, String(e.n)] : [e.typed, e.typed.replace(/sqrt\((\d)\)/, S`\sqrt{$1}`)]);

  /* p π / q in lowest terms: stacked TeX, TeX with a slash, and typed. */
  const piParts = (p, q) => { const by = gcd(p, q); return [p / by, q / by]; };
  const piTex = (p, q) => { const [a, b] = piParts(p, q); const top = a === 0 ? '0' : S`${a === 1 ? '' : a}\pi`; return b === 1 ? top : S`\frac{${top}}{${b}}`; };
  const piLine = (p, q) => { const [a, b] = piParts(p, q); const top = a === 0 ? '0' : S`${a === 1 ? '' : a}\pi`; return b === 1 ? top : `${top}/${b}`; };
  const piTyped = (p, q) => { const [a, b] = piParts(p, q); const top = a === 0 ? '0' : `${a === 1 ? '' : a}pi`; return b === 1 ? top : `${top}/${b}`; };
  const radTex = d => piTex(d, 180);

  /* Two sides, the angle C between them, and a third side c that is a whole number. */
  const WHOLE = {
    60: [[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]],
    90: [[3, 4, 5], [5, 12, 13], [8, 15, 17]],
    120: [[3, 5, 7], [7, 8, 13], [5, 16, 19], [11, 24, 31]]
  };
  const wholeSides = (r, angles, most = 3) => {
    const C = r.pick(angles);
    const [p, q, c] = r.pick(WHOLE[C]);
    const k = r.int(1, most);
    return r.sign() > 0 ? { a: p * k, b: q * k, x: c * k, C } : { a: q * k, b: p * k, x: c * k, C };
  };
  /* A sine and a cosine that are both short decimals. */
  const PAIRS = [[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]];

  numbers['trigonometry::right-triangle-ratios'] = [
    {
      question: S`A right triangle has legs @a (opposite $\theta$) and @b (adjacent). Find $\sin\theta$.`,
      first: { a: 7, b: 24, c: 25 },
      draw: r => { const [a, b, c, top] = r.pick([[3, 4, 5, 8], [4, 3, 5, 8], [7, 24, 25, 3], [24, 7, 25, 3]]); const k = r.int(1, top); return { a: a * k, b: b * k, c: c * k }; },
      work: v => ({ x: v.a / v.c }),
      explanation: S`The hypotenuse is $\sqrt{@a^2 + @b^2} = @c$, so $\sin\theta = @a/@c = @x$.`,
      slips: [
        [v => v.a / v.b, S`That is opposite over adjacent, which is $\tan\theta$. The sine divides by the hypotenuse.`],
        [v => v.b / v.c, S`That is adjacent over hypotenuse, which is $\cos\theta$. The sine uses the opposite leg.`]
      ]
    },
    {
      question: S`In a 30-60-90 triangle the hypotenuse is @h. Find the side opposite $30^\circ$.`,
      first: { x: 7 },
      draw: r => ({ x: r.int(3, 25) }),
      work: v => ({ h: 2 * v.x }),
      explanation: 'The short leg is half the hypotenuse: $@h/2 = @x$.',
      slips: [[v => v.x * Math.sqrt(3), S`That is the side opposite $60^\circ$. The side opposite $30^\circ$ is the short leg.`]]
    },
    {
      question: S`A 45-45-90 triangle has legs of length $@a\sqrt2$. Find the hypotenuse.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      work: v => ({ x: 2 * v.a }),
      explanation: S`Multiply a leg by $\sqrt2$: $@a\sqrt2 \cdot \sqrt2 = @x$.`,
      slips: [
        [v => v.a * Math.SQRT2, S`That is the length of one leg. The hypotenuse is a leg times $\sqrt2$.`],
        [v => 2 * v.a * Math.SQRT2, S`You doubled the leg. In this triangle the factor from a leg to the hypotenuse is $\sqrt2$.`]
      ]
    },
    {
      question: 'The altitude to the hypotenuse cuts it into pieces of @p and @q. Find the altitude.',
      first: { k: 3, m: 1, n: 2 },
      draw: r => { const [m, n] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]); return { k: r.int(1, 4), m, n }; },
      work: v => ({ p: v.k * v.m * v.m, q: v.k * v.n * v.n, s: v.k * v.k * v.m * v.m * v.n * v.n, x: v.k * v.m * v.n }),
      when: v => v.q <= 64,
      explanation: S`$h^2 = @p \cdot @q = @s$, so $h = \sqrt{@s} = @x$.`,
      slips: [
        [v => (v.p + v.q) / 2, 'You averaged the two pieces. The square of the altitude equals their product.'],
        [v => v.s, 'That is the square of the altitude. Take the square root.']
      ]
    },
    {
      question: S`From @d m away on level ground, the elevation of a tree top is $@e^\circ$. Your eyes are @y m high. Find the tree height in meters, to 1 decimal place.`,
      first: { d: 25, e: 32, y: 1.6 },
      draw: r => ({ d: r.int(12, 40), e: r.int(22, 46), y: r.pick([1.4, 1.5, 1.6, 1.7, 1.8]) }),
      work: v => ({ t: round(v.d * Math.tan(rad(v.e)), 2), x: round(v.d * Math.tan(rad(v.e)) + v.y, 1) }),
      hint: '<p>The elevation is measured from eye level, so the ratio gives only the height above your eyes.</p>',
      explanation: S`$@d \tan @e^\circ \approx @t$, and the height is $@d \tan @e^\circ + @y \approx @x$ m.`,
      slips: [
        [v => v.d * Math.tan(rad(v.e)), 'That is the height above your eyes. Add the height of your eyes.'],
        [v => v.d * Math.sin(rad(v.e)) + v.y, 'You used the sine. The distance on the ground is the side next to the angle, so use the tangent.']
      ]
    },
    {
      question: S`A ramp must rise @h m at an angle of $@a^\circ$. Find the length along the ramp in meters, to 2 decimal places.`,
      first: { h: 0.75, a: 4.8 },
      draw: r => ({ h: r.int(8, 30) / 20, a: r.int(35, 80) / 10 }),
      work: v => ({ x: round(v.h / Math.sin(rad(v.a)), 2) }),
      explanation: S`The ramp is the hypotenuse, so $L = @h / \sin @a^\circ \approx @x$.`,
      slips: [[v => v.h * Math.sin(rad(v.a)), 'You multiplied by the sine. The ramp is longer than its rise, so divide the rise by the sine.']]
    },
    {
      question: S`From the top of a @h m cliff, the angle of depression to a boat is $@a^\circ$. Find the horizontal distance to the boat in meters, to the nearest meter.`,
      first: { h: 60, a: 22 },
      draw: r => ({ h: 5 * r.int(6, 24), a: r.int(12, 40) }),
      work: v => ({ x: Math.round(v.h / Math.tan(rad(v.a))) }),
      explanation: S`The elevation from the boat is also $@a^\circ$, so $d = @h/\tan @a^\circ \approx @x$.`,
      slips: [
        [v => v.h * Math.tan(rad(v.a)), 'You multiplied by the tangent. The tangent is height over distance, so divide the height by it.'],
        [v => v.h / Math.sin(rad(v.a)), 'That is the straight line of sight to the boat. The question asks for the distance along the water.']
      ]
    },
    {
      question: 'A roof rises @a units for every @b units of horizontal run. Find its angle with the horizontal in degrees, to 1 decimal place.',
      first: { a: 5, b: 12 },
      draw: r => ({ a: r.int(3, 11), b: r.pick([12, 14, 16]) }),
      work: v => ({ x: round(deg(Math.atan(v.a / v.b)), 1) }),
      explanation: S`$\theta = \arctan(@a/@b)$, and $\arctan(@a/@b) \approx @x$ degrees.`,
      slips: [
        [v => deg(Math.asin(v.a / v.b)), 'You used the inverse sine. The rise and the run are the two legs, so use the inverse tangent.'],
        [v => 90 - v.x, 'That is the angle with the vertical. Put the rise on top of the fraction.']
      ]
    },
    {
      question: S`$\theta$ is acute and $\cos\theta = @p/@c$. Find $\tan\theta$.`,
      first: { p: 8, q: 15, c: 17 },
      draw: r => { const [p, q, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29], [9, 40, 41], [40, 9, 41]]); return { p, q, c }; },
      work: v => ({ x: v.q / v.p }),
      accept: (v, w) => [w.slash(v.q, v.p)],
      check: v => Math.abs(Math.tan(Math.acos(v.p / v.c)) - v.x) < 1e-9,
      explanation: S`The missing leg is $\sqrt{@c^2 - @p^2} = @q$, so $\tan\theta = @q/@p$.`,
      slips: [
        [v => v.q / v.c, S`That is $\sin\theta$. The tangent divides the opposite leg by the adjacent leg.`],
        [v => v.p / v.q, 'That is adjacent over opposite. Turn the fraction over.']
      ]
    },
    {
      question: S`From point $A$ the elevation of a peak is $@a^\circ$. From point $B$, @d m closer on level ground, it is $@b^\circ$. Find the height in meters, to the nearest meter.`,
      first: { a: 25, b: 40, d: 500 },
      draw: r => { const a = r.int(18, 32); return { a, b: a + r.int(10, 20), d: 50 * r.int(3, 16) }; },
      work: v => { const k = 1 / Math.tan(rad(v.a)) - 1 / Math.tan(rad(v.b)); return { k: round(k, 4), x: Math.round(v.d / k) }; },
      when: v => Math.round(v.d / v.k) === v.x,
      hint: '<p>Write each horizontal distance in terms of h, then subtract.</p>',
      explanation: S`The horizontal distances are $h/\tan @a^\circ$ and $h/\tan @b^\circ$, and they differ by $@d$. So $h\left(\frac{1}{\tan @a^\circ} - \frac{1}{\tan @b^\circ}\right) = @d$, where the bracket is about $@k$, and $h \approx @d/@k \approx @x$.`,
      slips: [
        [v => v.d * Math.tan(rad(v.a)), 'You treated the distance between the points as the distance to the peak. Write both horizontal distances with the height, then subtract them.'],
        [v => v.d * (Math.tan(rad(v.b)) - Math.tan(rad(v.a))), 'You subtracted the tangents. Each distance is the height divided by a tangent, so subtract those two quotients.']
      ]
    },
    {
      question: 'A right triangle has legs @a and @b. Find the length of the altitude to the hypotenuse.',
      first: { a: 6, b: 8, c: 10 },
      draw: r => { const [a, b, c, top] = r.pick([[3, 4, 5, 8], [4, 3, 5, 8], [7, 24, 25, 2], [24, 7, 25, 2]]); const k = r.int(1, top); return { a: a * k, b: b * k, c: c * k }; },
      work: v => ({ p: v.a * v.b, x: v.a * v.b / v.c }),
      hint: '<p>Compute the area two ways.</p>',
      explanation: S`The hypotenuse is $\sqrt{@a^2 + @b^2} = @c$. Twice the area is $@a \cdot @b = @c h$, so $h = @p/@c = @x$.`,
      slips: [
        [v => v.p / 2, 'That is the area of the triangle. Set it equal to half the hypotenuse times the altitude.'],
        [v => v.c / 2, 'That is half the hypotenuse. The altitude comes from the area, worked out with the legs and again with the hypotenuse.']
      ]
    },
    {
      question: 'A regular pentagon is inscribed in a circle of radius @r. Find its side length, to 2 decimal places.',
      first: { r: 10 },
      draw: r => ({ r: r.int(4, 40) }),
      work: v => ({ d: 2 * v.r, x: round(2 * v.r * Math.sin(rad(36)), 2) }),
      hint: '<p>Drop a perpendicular from the center to one side.</p>',
      explanation: S`Split a central triangle of angle $72^\circ$ into two right triangles: $s = @d\sin 36^\circ \approx @x$.`,
      slips: [
        [v => v.r * Math.sin(rad(36)), 'That is half of one side. Double it.'],
        [v => v.d * Math.sin(rad(72)), 'You used the whole central angle. Each right triangle holds half of it.']
      ]
    }
  ];

  numbers['trigonometry::angle-measure-radians'] = [
    {
      question: S`Convert $@d^\circ$ to radians, to 3 decimal places.`,
      first: { d: 135 },
      draw: r => ({ d: 15 * r.int(2, 23) }),
      work: v => ({ t: radTex(v.d), x: round(rad(v.d), 3) }),
      when: v => v.d !== 180,
      explanation: S`$@d^\circ = @t \approx @x$.`,
      slips: [
        [v => v.d * 180 / Math.PI, S`You multiplied by $180/\pi$. From degrees to radians, multiply by $\pi/180$.`],
        [v => v.d / 180, S`That is the number in front of $\pi$. Multiply by $\pi$ to finish.`]
      ]
    },
    {
      question: S`Convert $@p\pi/@q$ radians to degrees.`,
      first: { p: 7, q: 12 },
      draw: r => { const q = r.pick([4, 5, 6, 9, 10, 12, 15, 18]); return { p: r.int(2, 2 * q - 1), q }; },
      work: v => ({ k: 180 / v.q, x: v.p * 180 / v.q }),
      when: v => gcd(v.p, v.q) === 1,
      explanation: S`$\pi$ radians is $180^\circ$, and $180/@q = @k$, so the angle is $@p \cdot @k = @x$ degrees.`,
      slips: [[v => 2 * v.x, S`You put $360^\circ$ in place of $\pi$. Half a turn is $\pi$ radians.`]]
    },
    {
      question: S`Find the angle in $[0^\circ, 360^\circ)$ coterminal with $-@a^\circ$.`,
      first: { a: 50 },
      draw: r => ({ a: 5 * r.int(2, 70) }),
      work: v => ({ x: 360 - v.a }),
      when: v => v.a !== 180,
      explanation: 'Add one turn: $-@a + 360 = @x$.',
      slips: [
        [v => v.a, 'You dropped the minus sign. A negative angle turns clockwise, so add a full turn to it.'],
        [v => 180 - v.a, S`You added half a turn. Coterminal angles differ by whole turns of $360^\circ$.`]
      ]
    },
    {
      question: 'A circle has radius @r cm. Find the arc length in cm for a central angle of @t radians.',
      first: { r: 9, t: 1.5 },
      draw: r => ({ r: r.int(3, 20), t: r.pick([0.5, 0.8, 1.2, 1.5, 2.5, 3, 3.5, 4]) }),
      work: v => ({ x: round(v.r * v.t, 2) }),
      explanation: S`$s = r\theta = @r \cdot @t = @x$.`,
      slips: [[v => v.r * v.r * v.t / 2, 'That is the area of the sector. The arc length is the radius times the angle.']]
    },
    {
      question: S`Find the reference angle of $@d^\circ$ in degrees.`,
      first: { q: 4, x: 70 },
      draw: r => ({ q: r.int(2, 4), x: 5 * r.int(2, 16) }),
      work: v => {
        const d = v.q === 2 ? 180 - v.x : v.q === 3 ? 180 + v.x : 360 - v.x;
        return { d, n: ['II', 'III', 'IV'][v.q - 2], s: v.q === 2 ? `180 - ${d}` : v.q === 3 ? `${d} - 180` : `360 - ${d}` };
      },
      explanation: 'The angle is in Quadrant @n, and $@s = @x$.',
      slips: [[v => 90 - v.x, S`That is the angle to the $y$-axis. A reference angle is measured to the $x$-axis.`]]
    },
    {
      question: S`A sprinkler reaches @r m and sweeps $@a^\circ$. Find the watered area in square meters, to 1 decimal place.`,
      first: { r: 8, a: 135 },
      draw: r => ({ r: r.int(3, 14), a: r.pick([45, 60, 90, 120, 135, 150, 210, 240, 270]) }),
      work: v => ({ s: v.r * v.r, t: radTex(v.a), k: piTex(v.r * v.r * v.a, 360), x: round(v.r * v.r * rad(v.a) / 2, 1) }),
      explanation: S`$\tfrac12 \cdot @s \cdot @t = @k \approx @x$.`,
      slips: [
        [v => v.s * v.a / 2, 'You put degrees into the sector formula. Change the angle to radians first.'],
        [v => v.r * rad(v.a), 'That is the length of the curved edge. The area needs the square of the radius and a factor of one half.']
      ]
    },
    {
      question: 'A fan turns at @n revolutions per minute. Find its angular speed in radians per second, to 2 decimal places.',
      first: { n: 90 },
      draw: r => ({ n: 15 * r.int(2, 40) }),
      work: v => ({ k: piTex(v.n, 30), x: round(v.n * Math.PI / 30, 2) }),
      explanation: S`$@n \cdot 2\pi / 60 = @k \approx @x$.`,
      slips: [
        [v => v.n * 2 * Math.PI, 'That is radians per minute. Divide by the number of seconds in a minute.'],
        [v => v.n / 60, S`That is revolutions per second. Each revolution is $2\pi$ radians.`]
      ]
    },
    {
      question: 'A bicycle wheel of radius @r m turns at @f revolutions per second without slipping. Find the bicycle speed in m/s, to 2 decimal places.',
      first: { r: 0.35, f: 3 },
      draw: r => ({ r: r.pick([0.25, 0.3, 0.33, 0.35, 0.37, 0.4]), f: r.int(2, 6) }),
      work: v => ({ k: piTex(2 * v.f, 1), x: round(v.r * 2 * Math.PI * v.f, 2) }),
      explanation: S`$v = r\omega = @r \cdot @k \approx @x$.`,
      slips: [
        [v => v.r * v.f, S`You multiplied the radius by revolutions. Change revolutions per second to radians per second with $2\pi$.`],
        [v => 2 * Math.PI * v.f, 'That is the angular speed. Multiply it by the radius.']
      ]
    },
    {
      question: 'Find the radian measure of the angle between the hands of a clock at @h:00, taking the smaller angle, to 3 decimal places.',
      first: { h: 4 },
      draw: r => ({ h: r.int(1, 11) }),
      work: v => { const m = Math.min(v.h, 12 - v.h); return { m, k: piTex(m, 6), x: round(m * Math.PI / 6, 3) }; },
      explanation: S`The smaller gap covers @m of the 12 equal parts of the face: $\frac{@m}{12} \cdot 2\pi = @k \approx @x$.`,
      slips: [
        [v => (12 - v.m) * Math.PI / 6, 'That is the larger angle between the hands. Count the hours the other way around the face.'],
        [v => 30 * v.m, 'That is the angle in degrees. The question asks for radians.']
      ]
    },
    {
      question: 'The minute hand of a clock is @L cm long. How far does its tip travel in @m minutes, in cm, to 1 decimal place?',
      first: { L: 14, m: 100 },
      draw: r => ({ L: r.int(6, 25), m: r.pick([20, 25, 35, 40, 45, 50, 75, 80, 90, 100, 105, 135, 150, 160, 200]) }),
      work: (v, w) => ({ f: w.frac(v.m, 60), k: piTex(v.m, 30), x: round(2 * Math.PI * v.L * v.m / 60, 1) }),
      explanation: S`It turns $@m/60 = @f$ revolutions, or $@f \cdot 2\pi = @k$ radians. The tip travels $@L \cdot @k \approx @x$ cm.`,
      slips: [
        [v => 2 * Math.PI * v.L, 'That is the distance for one full turn. Find how many turns the hand makes in this time.'],
        [v => v.L * v.m / 60, S`You multiplied the length by the number of turns. One turn carries the tip $2\pi$ times the length.`]
      ]
    },
    {
      question: 'Two pulleys share a belt that does not slip. The radii are @R cm and @r cm. The large one turns at @n revolutions per minute. Find the rate of the small one in revolutions per minute.',
      first: { r: 4, k: 3, n: 50 },
      draw: r => ({ r: r.int(3, 8), k: r.int(2, 5), n: 5 * r.int(4, 18) }),
      work: v => ({ R: v.r * v.k, x: v.n * v.k }),
      hint: '<p>What do the two rims share?</p>',
      explanation: S`Equal belt speed gives $r_1\omega_1 = r_2\omega_2$, so the small rate is $@n \cdot @R / @r = @x$.`,
      slips: [
        [v => v.n * v.r / v.R, 'The smaller pulley has to turn faster to keep up with the belt. Turn the ratio of the radii over.'],
        [v => v.n, 'The two pulleys share the speed of the rim, and their turning rates differ. Multiply each rate by its radius.']
      ]
    },
    {
      question: 'A sector has perimeter @P and radius $r$. Which $r$ gives the largest area?',
      first: { x: 5 },
      draw: r => ({ x: r.int(3, 30) }),
      work: v => ({ P: 4 * v.x, h: 2 * v.x }),
      hint: '<p>Write the arc as @P minus two radii.</p>',
      explanation: S`The area is $\tfrac12 r(@P - 2r) = @hr - r^2$, a parabola with vertex at $r = @h/2 = @x$.`,
      slips: [[v => v.h, 'At that radius the two straight sides use the whole perimeter, so the area is zero. Find the vertex of the parabola.']]
    }
  ];

  /* A special value at an angle that is drawn from a list. d is in degrees. */
  const valueRule = (f, list, start, rest) => ({
    first: { d: start },
    draw: r => ({ d: r.pick(list) }),
    work: v => { const e = at(f, v.d); return { t: radTex(v.d), l: piLine(v.d, 180), v: e.tex, x: e.n, n: round(e.n, 3), s: (Math.abs(at('sin', v.d).n + at('cos', v.d).n) < 1e-9 ? signSlip : sineSlip(f))[1] }; },
    accept: v => forms(exact(v.x)),
    ...rest
  });
  const negated = v => exact(-v.x).typed;
  const signSlip = [negated, 'Check the sign. Find the quadrant of the angle, then decide whether the value there is positive or negative.'];
  const sineSlip = f => [v => at(f === 'sin' ? 'cos' : 'sin', v.d).typed, f === 'sin'
    ? S`That is the cosine of this angle. The sine is the $y$-coordinate of the point on the unit circle.`
    : S`That is the sine of this angle. The cosine is the $x$-coordinate of the point on the unit circle.`];
  const tanSlip = [v => at('sin', v.d).typed, 'That is the sine of this angle. The tangent is the sine divided by the cosine.'];
  const turned = [v => piTyped(180, v.d), S`You turned the fraction over. Multiply the degrees by $\frac{\pi}{180}$.`];
  const toRadians = (question, list, start, decimal) => ({
    question,
    first: { d: start },
    draw: r => ({ d: r.pick(list) }),
    work: v => ({ t: radTex(v.d), x: rad(v.d) }),
    accept: v => (decimal ? [piTyped(v.d, 180), String(round(v.x, 2))] : [piTyped(v.d, 180), piTyped(v.d, 180).replace('pi', S`\pi`)]),
    explanation: S`$@d \cdot \frac{\pi}{180} = @t$.`,
    slips: [turned]
  });
  const toDegrees = (question, list, start, explanation) => ({
    question,
    first: { x: start },
    draw: r => ({ x: r.pick(list) }),
    work: v => ({ t: radTex(v.x), l: piLine(v.x, 180) }),
    explanation,
    slips: [[v => 2 * v.x, S`You put $360^\circ$ in place of $\pi$. Half a turn is $\pi$ radians.`]]
  });
  const reference = (start, list) => ({
    question: S`Reference angle for $@d°$:`,
    first: { d: start },
    draw: r => ({ d: r.pick(list) }),
    work: v => ({ x: v.d < 180 ? 180 - v.d : v.d < 270 ? v.d - 180 : 360 - v.d, s: v.d < 180 ? `180° - ${v.d}°` : v.d < 270 ? `${v.d}° - 180°` : `360° - ${v.d}°` }),
    explanation: '$@s = @x°$.',
    check: v => Math.abs(Math.abs(Math.sin(rad(v.x))) - Math.abs(Math.sin(rad(v.d)))) < 1e-9 && v.x < 90,
    slips: [[v => 90 - v.x, S`That is the angle to the $y$-axis. A reference angle is measured to the $x$-axis.`]]
  });
  const period = (question, explanation, list, start, extra) => ({
    question,
    first: { b: start },
    draw: r => ({ b: r.pick(list) }),
    work: v => ({ t: piTex(2, v.b), x: 2 * Math.PI / v.b }),
    accept: v => extra(v),
    explanation,
    slips: [
      [v => piTyped(2 * v.b, 1), S`You multiplied by the number in front of $x$. A faster wave has a shorter period, so divide.`],
      [v => piTyped(1, v.b), S`You divided $\pi$ by the number in front of $x$. Sine needs a full turn, $2\pi$, for one cycle.`]
    ]
  });

  numbers['trigonometry::unit-circle'] = [
    {
      question: S`A right triangle has an opposite leg of @a cm and a hypotenuse of @c cm for angle $\theta$. A similar triangle has the corresponding hypotenuse @C cm. Find the corresponding opposite leg in centimeters.`,
      first: { p: 3, q: 5, m: 2, k: 5 },
      draw: r => { const [p, q] = r.pick([[3, 5], [4, 5], [1, 2], [2, 3], [3, 4], [5, 13], [7, 25]]); return { p, q, m: r.int(1, 3), k: r.int(2, 8) }; },
      work: v => ({ a: v.p * v.m, c: v.q * v.m, C: v.q * v.k, x: v.p * v.k }),
      when: v => v.m !== v.k && v.a > 1,
      hint: '<p>Keep the ratio of corresponding opposite side to hypotenuse the same.</p>',
      explanation: '$x/@C=@a/@c$, so $x=@C(@a/@c)=@x$ cm. Both triangles have the same sine for the corresponding angle.',
      slips: [
        [v => v.a + v.C - v.c, 'You added the same length to both sides. Similar triangles multiply every side by one factor.'],
        [v => v.a * v.c / v.C, 'You turned the scale factor over. Multiply the first leg by the new hypotenuse divided by the old one.']
      ]
    },
    valueRule('sin', [30, 45, 60, 90, 120, 180, 270], 30, {
      question: S`$\sin(@t) =$?`,
      explanation: S`$\sin(@d°) = @v$.`,
      slips: [sineSlip('sin')]
    }),
    valueRule('cos', [0, 30, 45, 60, 90, 180, 270, 360], 0, {
      question: S`$\cos(@t) =$?`,
      explanation: S`The point on the unit circle has $x$-coordinate $\cos(@t) = @v$.`,
      slips: [sineSlip('cos')]
    }),
    valueRule('tan', [45, 30, 60, 0, 180, 135, 225], 45, {
      question: S`$\tan(@t) =$?`,
      explanation: S`$\tan(@t) = \sin(@t)/\cos(@t) = @v$.`,
      slips: [tanSlip]
    }),
    toRadians(S`Convert $@d°$ to radians:`, [15, 30, 45, 60, 90, 120, 135], 45),
    toRadians('Convert @d° to radians:', [150, 120, 135, 210, 225, 240, 300, 315, 330], 150),
    {
      question: S`If $\sin\theta = \frac{@a}{@h}$ and $\theta$ is in Q1, find $\cos\theta$:`,
      first: { a: 5, c: 12, h: 13 },
      draw: r => { const [a, c, h] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [9, 40, 41]]); return { a, c, h }; },
      work: v => ({ s: v.a * v.a, q: v.h * v.h, t: v.c * v.c, x: v.c / v.h }),
      accept: (v, w) => [w.slash(v.c, v.h)],
      explanation: S`$\cos^2\theta = 1 - @s/@q = @t/@q$. $\cos\theta = \sqrt{@t/@q} = @c/@h$.`,
      slips: [
        [v => (v.h - v.a) / v.h, S`You subtracted the sine from 1. The identity uses the squares: $\cos^2\theta = 1 - \sin^2\theta$.`],
        [v => v.t / v.q, S`That is $\cos^2\theta$. Take the square root.`]
      ]
    },
    {
      question: S`A circle has $r = @r$ cm and central angle $@t$. Arc length?`,
      first: { r: 8, p: 1, q: 4 },
      draw: r => { const [p, q] = r.pick([[1, 4], [1, 2], [1, 3], [1, 6], [2, 3], [3, 4], [5, 6]]); return { r: q * r.int(1, 4), p, q }; },
      work: v => { const k = v.r * v.p / v.q; return { t: piTex(v.p, v.q), k: piTex(k, 1), m: k, n: round(k * Math.PI, 2), x: k * Math.PI }; },
      when: v => v.r >= 3 && v.r <= 24,
      accept: v => [piTyped(v.m, 1), piTyped(v.m, 1).replace('pi', S`\pi`), String(v.n)],
      explanation: S`$s = r\theta = @r \cdot @t = @k \approx @n$ cm.`,
      slips: [
        [v => v.m, S`You left out $\pi$. The angle is a multiple of $\pi$, so the arc is too.`],
        [v => v.r * 180 * v.p / v.q, 'You used the angle in degrees. The arc length formula needs radians.']
      ]
    },
    toDegrees(S`Convert $@t$ to degrees:`, [120, 135, 150, 210, 225, 240, 300, 315, 330, 75, 105], 225, S`$@t \cdot \frac{180}{\pi} = @x°$.`),
    valueRule('sin', [120, 135, 150, 210, 225, 240, 300, 315, 330], 210, {
      question: S`$\sin(@t) =$?`,
      explanation: S`The angle is $@d°$. Use its reference angle and the sign of sine in that quadrant: $\sin(@d°) = @v$.`,
      slips: [signSlip]
    }),
    {
      question: S`A right triangle has hyp = @h, one angle = 30°. Find the opposite side:`,
      first: { x: 5 },
      draw: r => ({ x: r.int(2, 30) }),
      work: v => ({ h: 2 * v.x }),
      explanation: S`$\sin(30°) = \frac{\text{opp}}{@h}$. $\text{opp} = @h \cdot \frac{1}{2} = @x$.`,
      slips: [
        [v => v.h * Math.sqrt(3) / 2, S`That is the side next to the $30°$ angle. The opposite side uses the sine.`],
        [v => 2 * v.h, 'You divided by the sine. A leg is shorter than the hypotenuse, so multiply.']
      ]
    },
    valueRule('sin', [0, 30, 90, 180, 270, 360, 45], 0, {
      question: S`$\sin(@t) =$?`,
      explanation: S`$\sin(@t) = @v$.`,
      slips: [sineSlip('sin')]
    }),
    {
      question: S`Which angle from $0^\circ$ to $360^\circ$ ends at the same place on the unit circle as $@a^\circ$?`,
      first: { x: 50, k: 2 },
      draw: r => ({ x: 5 * r.int(2, 70), k: r.pick([-2, -1, 1, 2, 3]) }),
      work: v => ({ a: v.x + 360 * v.k, n: Math.abs(v.k) === 1 ? 'one full turn' : `${Math.abs(v.k)} full turns`, s: v.k > 0 ? 'Subtract' : 'Add', e: `${v.x + 360 * v.k} ${v.k > 0 ? '-' : '+'} ${v.k * v.k === 1 ? '' : S`${Math.abs(v.k)} \cdot `}360 = ${v.x}` }),
      explanation: S`@s @n: $@e$ degrees.`,
      slips: [
        [v => 360 - v.x, 'That angle ends at the mirror image. Add or subtract full turns only.'],
        [v => v.a - 180 * v.k, S`A half turn leads to the opposite point. Use steps of $360^\circ$.`]
      ]
    },
    {
      question: S`$\csc(@d°) =$?`,
      first: { d: 30 },
      draw: r => ({ d: r.pick([30, 90, 150, 210, 270, 330]) }),
      work: v => ({ v: at('sin', v.d).tex, x: at('csc', v.d).n }),
      explanation: S`$\csc(@d°) = 1/\sin(@d°) = 1/(@v) = @x$.`,
      slips: [[v => at('sin', v.d).typed, 'That is the sine. The cosecant is its reciprocal.']]
    },
    period(S`Period of $f(x) = \sin(@bx)$:`, S`Period = $2\pi / |B| = 2\pi / @b = @t$.`, [3, 4, 5, 6, 8, 10, 12], 3,
      v => [piTyped(2, v.b), piTyped(2, v.b).replace('pi', S`\pi`)]),
    toRadians(S`Convert $@d°$ to radians:`, [180, 90, 360, 270, 60, 30, 45], 180, true),
    valueRule('tan', [225, 210, 240, 120, 135, 150, 300, 315, 330], 225, {
      question: S`$\tan(@d°) =$?`,
      work: v => {
        const r = v.d < 180 ? 180 - v.d : v.d < 270 ? v.d - 180 : 360 - v.d;
        const e = at('tan', v.d);
        const past = v.d > 180 && v.d < 270;
        return { v: e.tex, x: e.n, s: past ? S`$${v.d}° = 180° + ${r}°$ and tangent has period $180°$` : S`The reference angle of $${v.d}°$ is $${r}°$, and tangent is negative in this quadrant` };
      },
      explanation: S`@s, so $\tan @d° = @v$.`,
      slips: [signSlip]
    }),
    {
      question: 'A sector has a radius of @r cm and a central angle of @t radians. What is its area in square centimeters?',
      first: { r: 8, t: 1.5 },
      draw: r => ({ r: 2 * r.int(2, 10), t: r.pick([0.5, 1.5, 2.5, 1.2, 0.8, 2, 3]) }),
      work: v => ({ q: v.r * v.r, x: round(v.r * v.r * v.t / 2, 2) }),
      hint: S`<p>The area is $\frac{1}{2}r^2\theta$ when the angle is in radians.</p>`,
      explanation: S`$A = \frac{1}{2} \cdot @r^2 \cdot @t = \frac{1}{2} \cdot @q \cdot @t = @x$ square centimeters.`,
      slips: [
        [v => v.r * v.t, 'That is the length of the arc. The area uses the square of the radius and the factor one half.'],
        [v => v.q * v.t, S`The factor $\frac{1}{2}$ is missing.`]
      ]
    },
    valueRule('sin', [90, 270, 30, 150, 210, 0, 180], 90, {
      question: S`$\sin(@d°) =$?`,
      explanation: S`$\sin(@d°) = @v$.`,
      slips: [sineSlip('sin')]
    }),
    reference(240, [120, 135, 150, 210, 225, 240, 100, 160, 200, 250]),
    {
      question: S`Amplitude of $y = @a\sin(@bx + \pi)$:`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.int(2, 9) }),
      work: v => ({ x: Math.abs(v.a) }),
      explanation: 'Amplitude = $|A| = |@a| = @x$.',
      slips: [
        [v => v.b, S`That is the number in front of $x$, which sets the period. The amplitude comes from the number in front of the sine.`],
        [v => 2 * v.x, 'That is the distance from the lowest point to the highest. The amplitude is half of it.']
      ]
    },
    {
      question: S`Phase shift of $y = \sin(x - @t)$:`,
      first: { d: 45 },
      draw: r => ({ d: r.pick([30, 45, 60, 90, 120, 135, 150, 36]) }),
      work: v => ({ t: piLine(v.d, 180), x: rad(v.d) }),
      accept: v => [`${piTyped(v.d, 180)} right`, piTyped(v.d, 180), piTyped(v.d, 180).replace('pi', S`\pi`)],
      explanation: 'Phase shift: $h = @t$ units right.',
      slips: [[v => `${piTyped(v.d, 180)} left`, S`A minus sign inside the sine moves the graph to the right.`]]
    },
    {
      question: 'An arc of @s cm lies on a circle with a radius of @r cm. How large is its central angle, in radians?',
      first: { r: 4, x: 2.5 },
      draw: r => ({ r: r.int(2, 20), x: r.int(1, 12) / 2 }),
      work: v => ({ s: v.r * v.x }),
      when: v => v.x !== 1,
      explanation: S`$\theta = \frac{s}{r} = \frac{@s}{@r} = @x$ radians.`,
      slips: [
        [v => v.r / v.s, 'You turned the fraction over. Divide the arc by the radius.'],
        [v => v.s * v.r, 'You multiplied. The arc is the radius times the angle, so divide the arc by the radius.']
      ]
    },
    {
      question: S`Unit circle: coordinates at $\theta = @t$:`,
      first: { d: 120 },
      draw: r => ({ d: r.pick([30, 60, 120, 135, 150, 210, 240, 300, 315, 330]) }),
      work: v => ({ t: piLine(v.d, 180), c: at('cos', v.d).tex, s: at('sin', v.d).tex }),
      accept: v => [`(${at('cos', v.d).typed}, ${at('sin', v.d).typed})`, `(${round(at('cos', v.d).n, 3)}, ${round(at('sin', v.d).n, 3)})`],
      explanation: S`$\cos(@d°) = @c$, $\sin(@d°) = @s$.`,
      check: v => Math.abs(Math.cos(rad(v.d)) - at('cos', v.d).n) < 1e-9 && Math.abs(Math.sin(rad(v.d)) - at('sin', v.d).n) < 1e-9,
      slips: [
        [v => `(${at('sin', v.d).typed}, ${at('cos', v.d).typed})`, 'The two values are in the wrong order. The cosine comes first, then the sine.'],
        [v => `(${exact(-at('cos', v.d).n).typed}, ${at('sin', v.d).typed})`, 'Check the sign of the first coordinate. Look at which side of the circle the angle reaches.']
      ]
    },
    toDegrees(S`Convert $@l$ rad to degrees:`, [30, 45, 60, 90, 120, 135, 150, 36, 18, 20], 60, S`$@l \times 180/\pi = @x°$.`),
    valueRule('sin', [45, 60, 120, 135, 240, 225, 300, 315], 45, {
      question: S`Exact value: $\sin(@l) =$?`,
      explanation: S`$\sin(@d°) = @v$. The decimal $@n$ is an approximation.`,
      slips: [signSlip, [sineSlip('sin')[0], '@s']] /* at 135 degrees both mistakes give the same number */
    }),
    {
      question: S`In which quadrant does an angle of $@a^\circ$ end? Enter 1, 2, 3, or 4.`,
      first: { x: 3, d: 25, k: 1 },
      draw: r => ({ x: r.int(1, 4), d: r.int(5, 85), k: r.pick([-1, 0, 1, 2]) }),
      work: v => ({ b: 90 * (v.x - 1) + v.d, a: 90 * (v.x - 1) + v.d + 360 * v.k, l: 90 * (v.x - 1), h: 90 * v.x, n: v.k === 0 ? 'The angle' : `Full turns do not matter, so take $${90 * (v.x - 1) + v.d}^\\circ$. It` }),
      explanation: S`@n lies between $@l^\circ$ and $@h^\circ$, and that is quadrant @x.`,
      check: v => Math.floor((((v.a % 360) + 360) % 360) / 90) + 1 === v.x,
      slips: [[v => 5 - v.x, S`You counted clockwise. The quadrants are counted counterclockwise, starting at the top right.`]]
    },
    {
      question: S`A point on the unit circle lies in quadrant @q and has the $x$-coordinate $@p$. What is its $y$-coordinate?`,
      first: { i: 0, q: 2 },
      draw: r => ({ i: r.int(0, 3), q: r.int(1, 4) }),
      work: v => {
        const [c, s] = PAIRS[v.i];
        const p = v.q === 1 || v.q === 4 ? c : -c;
        return { p, c, s, t: v.q < 3 ? 'above' : 'below', x: v.q < 3 ? s : -s, m: round(1 - c * c, 4) };
      },
      hint: S`<p>Every point of the unit circle satisfies $x^2 + y^2 = 1$.</p>`,
      explanation: S`$y^2 = 1 - @c^2 = @m$, so the size of $y$ is $\sqrt{@m} = @s$. Quadrant @q lies @t the horizontal axis, so $y = @x$.`,
      slips: [
        [v => -v.x, 'The size is right. Check the sign: is the quadrant above or below the horizontal axis?'],
        [v => 1 - v.c, S`The squares of the coordinates add to 1. The coordinates themselves do not.`]
      ]
    },
    {
      question: S`You know that $\sin @a^\circ \approx @s$. What is $\sin @b^\circ$, to three decimals?`,
      first: { a: 20, i: 1 },
      draw: r => ({ a: r.int(5, 85), i: r.int(0, 2) }),
      work: v => {
        const b = [180 - v.a, 180 + v.a, 360 - v.a][v.i];
        const s = round(Math.sin(rad(v.a)), 3);
        return { b, s, x: v.i === 0 ? s : -s, e: [S`180^\circ - ${v.a}^\circ`, S`180^\circ + ${v.a}^\circ`, S`360^\circ - ${v.a}^\circ`][v.i], n: v.i === 0 ? 'the same height, so the sine is the same' : 'the opposite height, so the sine changes its sign' };
      },
      when: v => v.a !== 30 && v.a !== 45 && v.a !== 60,
      explanation: S`$@b^\circ = @e$. The points at $@a^\circ$ and $@b^\circ$ have @n: $\sin @b^\circ \approx @x$.`,
      check: v => Math.abs(Math.sin(rad(v.b)) - v.x) < 0.0006,
      slips: [[v => -v.x, 'The size is right. Check the sign: does the point lie above or below the horizontal axis?']]
    },
    {
      question: S`A wheel makes @n turns per minute. Through how many radians does it turn in one second? Give a multiple of $\pi$.`,
      first: { n: 45 },
      draw: r => ({ n: 5 * r.int(2, 48) }),
      work: v => ({ p: 2 * v.n, t: piTex(v.n, 30), x: v.n * Math.PI / 30 }),
      accept: v => [piTyped(v.n, 30), String(round(v.x, 2))],
      hint: S`<p>One full turn is $2\pi$ radians, and one minute has 60 seconds.</p>`,
      explanation: S`In one minute the wheel turns through $@n \cdot 2\pi = @p\pi$ radians. In one second it turns through $\frac{@p\pi}{60} = @t$ radians.`,
      slips: [
        [v => piTyped(2 * v.n, 1), 'That is the angle in one minute. Divide by 60.'],
        [v => piTyped(v.n, 60), S`One full turn is $2\pi$ radians. You used $\pi$.`]
      ]
    },
    {
      question: S`The minute hand of a clock moves for @m minutes. Through how many radians does it turn? Give a multiple of $\pi$.`,
      first: { m: 25 },
      draw: r => ({ m: r.int(1, 11) * 5 }),
      work: v => ({ t: piTex(v.m, 30), x: v.m * Math.PI / 30 }),
      accept: v => [piTyped(v.m, 30), String(round(v.x, 2))],
      hint: S`<p>The hand makes a full turn in 60 minutes.</p>`,
      explanation: S`The hand makes $\frac{@m}{60}$ of a full turn, and a full turn is $2\pi$. So the angle is $\frac{@m}{60} \cdot 2\pi = @t$ radians.`,
      slips: [
        [v => piTyped(v.m, 60), S`A full turn is $2\pi$ radians. You used $\pi$.`],
        [v => String(6 * v.m), 'That is the angle in degrees. The question asks for radians.']
      ]
    },
    {
      question: S`$\cos @a^\circ = \cos n^\circ$, and $n$ lies between 180 and 360. Which number is $n$?`,
      first: { a: 50 },
      draw: r => ({ a: r.int(5, 175) }),
      work: v => ({ x: 360 - v.a }),
      when: v => v.a !== 90,
      explanation: S`The cosine is the $x$-coordinate. The point straight below or above $@a^\circ$ belongs to $360 - @a = @x$ degrees.`,
      slips: [
        [v => 180 + v.a, S`At $180^\circ$ more, the point lies on the opposite side of the circle, and the cosine changes its sign.`],
        [v => 180 - v.a, S`That angle has the same sine. The cosine has the opposite sign.`]
      ]
    },
    {
      question: 'A wheel with a radius of @r m rolls @d m without slipping. Through how many radians does it turn?',
      first: { r: 0.4, x: 30 },
      draw: r => ({ r: r.pick([0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6]), x: r.int(4, 80) }),
      work: v => ({ d: round(v.r * v.x, 2) }),
      explanation: S`$\theta = \frac{s}{r} = \frac{@d}{@r} = @x$ radians.`,
      slips: [
        [v => v.d * v.r, 'You multiplied. The distance is the radius times the angle, so divide the distance by the radius.'],
        [v => v.x / (2 * Math.PI), 'That is the number of full turns. The question asks for radians.']
      ]
    },
    valueRule('cos', [60, 30, 45, 120, 135, 150, 240, 300, 330], 60, {
      question: S`$\cos(@d°) =$?`,
      explanation: S`$\cos(@d°) = @v$.`,
      slips: [sineSlip('cos')]
    }),
    {
      question: S`Two towns lie on the same circle through the poles, and the angle between them at the center of the Earth is $@a^\circ$. The Earth has a radius of about 6400 km. How far apart are the towns along the surface, to the nearest kilometer?`,
      first: { a: 9 },
      draw: r => ({ a: r.int(2, 40) }),
      work: v => ({ t: round(rad(v.a), 4), x: Math.round(6400 * rad(v.a)) }),
      explanation: S`$@a^\circ$ is $\frac{@a\pi}{180} \approx @t$ radians. The arc is $6400 \cdot \frac{@a\pi}{180} \approx @x$ km.`,
      slips: [
        [v => 6400 * v.a, 'You used degrees. Arc length is the radius times the angle in radians.'],
        [v => 12800 * rad(v.a), 'You used the diameter. Arc length is the radius times the angle.']
      ]
    },
    valueRule('tan', [60, 30, 120, 150, 210, 240, 300, 330], 60, {
      question: S`Exact: $\tan(@l) =$?`,
      explanation: S`$\tan(@d°) = @v$. The decimal $@n$ is an approximation.`,
      slips: [signSlip]
    }),
    reference(315, [315, 300, 330, 290, 345, 280, 350, 320]),
    (() => {
      const sum = v => v.o === '+';
      const main = v => Math[v.f](rad(v.a + (sum(v) ? v.b : -v.b)));
      /* (√6 ± √2)/4 with its signs. */
      const quarter = n => {
        if (Math.abs(n) > 0.5) return n > 0 ? [S`\frac{\sqrt{6}+\sqrt{2}}{4}`, '(sqrt(6)+sqrt(2))/4'] : [S`-\frac{\sqrt{6}+\sqrt{2}}{4}`, '-(sqrt(6)+sqrt(2))/4'];
        return n > 0 ? [S`\frac{\sqrt{6}-\sqrt{2}}{4}`, '(sqrt(6)-sqrt(2))/4'] : [S`\frac{\sqrt{2}-\sqrt{6}}{4}`, '(sqrt(2)-sqrt(6))/4'];
      };
      return {
        question: S`Exact: $\@f(@d°) = \@f(@a° @o @b°) =$?`,
        first: { f: 'sin', a: 45, o: '+', b: 30 },
        draw: r => { const [f, a, o, b] = r.pick([['sin', 45, '+', 30], ['sin', 45, '-', 30], ['cos', 45, '+', 30], ['cos', 45, '-', 30], ['sin', 60, '+', 45], ['cos', 60, '+', 45], ['sin', 135, '+', 30], ['cos', 135, '+', 30]]); return { f, a, o, b }; },
        work: v => {
          const [a, b] = [v.a, v.b];
          const parts = v.f === 'sin'
            ? S`\sin(${a}°)\cos(${b}°) ${v.o} \cos(${a}°)\sin(${b}°)`
            : S`\cos(${a}°)\cos(${b}°) ${sum(v) ? '-' : '+'} \sin(${a}°)\sin(${b}°)`;
          return { d: sum(v) ? a + b : a - b, p: parts, e: quarter(main(v))[0], w: sum(v) ? 'sum' : 'difference', x: main(v) };
        },
        accept: v => [quarter(v.x)[1]],
        explanation: S`By the @w formula, $\@f(@d°) = @p = @e$.`,
        slips: [
          [v => Math[v.f](rad(v.a)) + (sum(v) ? 1 : -1) * Math[v.f](rad(v.b)), 'You combined the two values directly. The @w formula multiplies sines and cosines in pairs, so write out both products.'],
          [v => quarter(Math[v.f](rad(v.a - (sum(v) ? v.b : -v.b))))[1], 'Check the sign between the two products.']
        ]
      };
    })(),
    {
      question: S`What is the smallest positive vertical asymptote of $y=\tan(@bx)$, in radians?`,
      first: { b: 2 },
      draw: r => ({ b: r.int(2, 12) }),
      work: v => ({ q: 2 * v.b, x: Math.PI / (2 * v.b) }),
      accept: v => [`pi/${v.q}`, S`\pi/` + v.q],
      explanation: S`Set $@bx=\pi/2+k\pi$. The smallest positive solution is $x = \frac{\pi}{2 \cdot @b} = \pi/@q$.`,
      slips: [
        [v => `pi/${v.b}`, 'That is the period. The first asymptote comes halfway through it.'],
        [v => 'pi/2', S`That is the first asymptote of $\tan x$. Here the argument is $@bx$, so divide by $@b$.`]
      ]
    },
    {
      question: S`A sinusoidal model has maximum $@M$ and minimum $@m$. What is its midline value?`,
      first: { m: 6, A: 4 },
      draw: r => ({ m: r.int(1, 20), A: r.int(2, 12) }),
      work: v => ({ M: v.m + 2 * v.A, x: v.m + v.A }),
      explanation: 'The midline is the average: $(@M+@m)/2=@x$. The amplitude is half the difference, $(@M-@m)/2=@A$.',
      slips: [
        [v => v.A, 'That is the amplitude, half of the difference. The midline is half of the sum.'],
        [v => v.M + v.m, 'You added the maximum and the minimum. Halve the sum.']
      ]
    },
    {
      question: 'A wheel of radius @r m rolls without slipping and turns through @t radians. How far does its center move, in meters?',
      first: { r: 0.35, t: 40 },
      draw: r => ({ r: r.pick([0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6]), t: 5 * r.int(3, 20) }),
      work: v => ({ x: round(v.r * v.t, 2) }),
      hint: '<p>Rolling lays the arc on the ground.</p>',
      explanation: S`$s = r\theta = @r \cdot @t = @x$ m. The angle must be in radians.`,
      slips: [[v => 2 * Math.PI * v.r * v.t, S`You multiplied by $2\pi$ as if the angle counted turns. It is already in radians, so multiply it by the radius.`]]
    }
  ];

  numbers['trigonometry::trig-identities'] = [
    {
      question: S`For some angle $x$, $\sin^2 x = @a$. What is $\cos^2 x$?`,
      first: { a: 0.36 },
      draw: r => ({ a: r.int(2, 98) / 100 }),
      work: v => ({ x: round(1 - v.a, 2) }),
      when: v => v.a !== 0.5,
      hint: S`<p>The two squares add to 1.</p>`,
      explanation: S`$\sin^2 x + \cos^2 x = 1$, so $\cos^2 x = 1 - @a = @x$.`,
      slips: [
        [v => Math.sqrt(1 - v.a), S`That is the size of $\cos x$. The question asks for its square.`],
        [v => v.a, 'The two squares add to 1. They are equal only when each one is one half.']
      ]
    },
    {
      question: S`$\sin(2 \cdot @t) = \sin(@u) =$?`,
      first: { d: 30 },
      draw: r => ({ d: r.pick([30, 45, 60, 90, 120, 135, 150, 180]) }),
      work: v => { const e = at('sin', 2 * v.d); return { t: radTex(v.d), u: radTex(2 * v.d), v: e.tex, x: e.n }; },
      accept: v => { const e = exact(v.x); return /sqrt/.test(e.typed) ? [e.typed, e.typed.replace(/sqrt\((\d)\)/, 'root$1')] : forms(e); },
      explanation: S`$\sin(@u) = @v$.`,
      slips: [[v => at('sin', v.d).typed, 'That is the sine of the angle before it is doubled. Double the angle first.']]
    },
    {
      question: S`$\cos(2 \cdot @d°) = \cos(@u°) =$?`,
      first: { d: 60 },
      draw: r => ({ d: r.pick([30, 45, 60, 90, 120, 135, 150]) }),
      work: (v, w) => { const e = at('cos', 2 * v.d); const q = Math.round(4 * Math.cos(rad(v.d)) ** 2); return { u: 2 * v.d, s: w.frac(q, 4), v: e.tex, x: e.n }; },
      accept: v => forms(exact(v.x)),
      explanation: S`$2\cos^2(@d°) - 1 = 2 \cdot @s - 1 = @v$.`,
      slips: [[v => 2 * Math.cos(rad(v.d)), 'You doubled the cosine. Double the angle first, then take the cosine.']]
    },
    {
      question: S`$\sin\theta = @s$, and $\theta$ lies in quadrant @q. What is $\cos\theta$?`,
      first: { i: 0, q: 2 },
      draw: r => ({ i: r.int(0, 3), q: r.int(1, 4) }),
      work: v => {
        const [s, c] = PAIRS[v.i];
        return { s: v.q < 3 ? s : -s, a: s, c, m: round(c * c, 4), t: v.q === 1 || v.q === 4 ? 'positive' : 'negative', x: v.q === 1 || v.q === 4 ? c : -c };
      },
      explanation: S`$\cos^2\theta = 1 - @a^2 = @m$, so the size of $\cos\theta$ is $@c$. In quadrant @q the cosine is @t, so $\cos\theta = @x$.`,
      check: v => Math.abs(v.s * v.s + v.x * v.x - 1) < 1e-9 && (v.x > 0) === (v.q === 1 || v.q === 4),
      slips: [
        [v => -v.x, 'The size is right. Check the sign of the cosine in this quadrant.'],
        [v => 1 - v.a, 'The squares of sine and cosine add to 1. Square the sine first.']
      ]
    },
    {
      question: S`$\sin x = @s$ and $\cos x = @c$. What is $\sin 2x$?`,
      first: { i: 0, j: 1, k: 1 },
      draw: r => ({ i: r.int(0, 3), j: r.sign(), k: r.sign() }),
      work: v => { const s = PAIRS[v.i][0] * v.j, c = PAIRS[v.i][1] * v.k; return { s, c, l: s < 0 ? `(${s})` : String(s), m: c < 0 ? `(${c})` : String(c), x: round(2 * s * c, 4) }; },
      hint: S`<p>Use $\sin 2x = 2\sin x\cos x$.</p>`,
      explanation: S`$\sin 2x = 2\sin x\cos x = 2 \cdot @l \cdot @m = @x$.`,
      slips: [
        [v => 2 * v.s, S`Doubling the angle does not double the sine. Use the formula with both sine and cosine.`],
        [v => v.s * v.c, 'The factor 2 is missing.']
      ]
    },
    {
      question: S`Double angle: $\sin(2 \cdot @d°) =$?`,
      first: { d: 30 },
      draw: r => ({ d: r.pick([30, 45, 60, 90, 120, 135, 150, 180]) }),
      work: v => { const e = at('sin', 2 * v.d); return { u: 2 * v.d, v: e.tex, x: e.n }; },
      accept: v => { const e = exact(v.x); return /sqrt/.test(e.typed) ? [e.typed, String(round(v.x, 3))] : forms(e); },
      explanation: S`$\sin(@u°) = @v$.`,
      slips: [[v => 2 * Math.sin(rad(v.d)), 'You doubled the sine. Double the angle first, then take the sine.']]
    },
    {
      question: S`$\cos x = @c$. What is $\cos 2x$?`,
      first: { c: 0.3 },
      draw: r => ({ c: r.sign() * r.int(1, 9) / 10 }),
      work: v => ({ d: v.c < 0 ? `(${v.c})` : String(v.c), x: round(2 * v.c * v.c - 1, 2) }),
      hint: S`<p>One form of $\cos 2x$ uses the cosine alone.</p>`,
      explanation: S`$\cos 2x = 2\cos^2 x - 1 = 2 \cdot @d^2 - 1 = @x$.`,
      slips: [
        [v => 2 * v.c, 'Doubling the angle does not double the cosine. Use the double-angle formula.'],
        [v => 1 - 2 * v.c * v.c, S`That form belongs to $\sin x$. With the cosine it is $2\cos^2 x - 1$.`]
      ]
    },
    {
      question: S`$\sin x = @s$. What is $\cos 2x$?`,
      first: { s: 0.4 },
      draw: r => ({ s: r.int(1, 19) / 20 }),
      work: v => ({ x: round(1 - 2 * v.s * v.s, 4) }),
      hint: S`<p>One form of $\cos 2x$ uses the sine alone.</p>`,
      explanation: S`$\cos 2x = 1 - 2\sin^2 x = 1 - 2 \cdot @s^2 = @x$.`,
      slips: [
        [v => 2 * v.s * v.s - 1, S`That form belongs to $\cos x$. With the sine it is $1 - 2\sin^2 x$.`],
        [v => 1 - v.s * v.s, S`That is $\cos^2 x$. The double angle subtracts twice the square of the sine.`]
      ]
    },
    {
      question: S`$\tan x = @t$. What is $\sec^2 x$?`,
      first: { t: 3 },
      draw: r => ({ t: r.pick([0.5, 1.5, 2.5, 0.4, 0.2, 1.2, 2, 3, 4, 5, 6, 7, 8, 9]) }),
      work: v => ({ x: round(1 + v.t * v.t, 2) }),
      explanation: S`$\sec^2 x = 1 + \tan^2 x = 1 + @t^2 = @x$.`,
      slips: [
        [v => v.t * v.t - 1, S`Check the sign: $\sec^2 x$ is larger than $\tan^2 x$ by 1.`],
        [v => 1 + v.t, 'Square the tangent before you add 1.']
      ]
    },
    {
      question: S`$\sin^2 x = @s$. What is $@a\sin^2 x + @b\cos^2 x$?`,
      first: { s: 0.3, a: 5, b: 2 },
      draw: r => ({ s: r.int(1, 9) / 10, a: r.int(2, 9), b: r.int(2, 9) }),
      work: v => ({ c: round(1 - v.s, 1), x: round(v.a * v.s + v.b * (1 - v.s), 1) }),
      when: v => v.a !== v.b && v.s !== 0.5,
      hint: S`<p>First find $\cos^2 x$.</p>`,
      explanation: S`$\cos^2 x = 1 - @s = @c$, so the value is $@a \cdot @s + @b \cdot @c = @x$.`,
      slips: [
        [v => v.a + v.b, 'That would need both squares to be 1 at the same time. They add to 1.'],
        [v => v.a * v.c + v.b * v.s, 'You swapped the two squares.']
      ]
    },
    {
      question: S`$\sin x + \cos x = @k$. What is $\sin 2x$?`,
      first: { k: 1.2 },
      draw: r => ({ k: r.sign() * r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4]) }),
      work: v => ({ q: round(v.k * v.k, 2), x: round(v.k * v.k - 1, 2) }),
      explanation: S`Squaring gives $\sin^2 x + 2\sin x\cos x + \cos^2 x = @q$. The squares add to 1, and the middle term is $\sin 2x$. So $\sin 2x = @q - 1 = @x$.`,
      slips: [
        [v => v.q, S`The squares of sine and cosine add to 1. Subtract that 1.`],
        [v => 2 * v.k, 'Twice the sum is something else. Square the sum and look at the middle term.']
      ]
    },
    {
      question: S`One solution of $\sin x = @s$ is $x \approx @a^\circ$. What is the other solution between $0^\circ$ and $360^\circ$, in degrees?`,
      first: { a: 25 },
      draw: r => ({ a: r.int(8, 82) }),
      work: v => ({ s: round(Math.sin(rad(v.a)), 3), x: 180 - v.a }),
      when: v => ![30, 45, 60].includes(v.a),
      hint: S`<p>Two angles with the same sine add to 180°.</p>`,
      explanation: S`The sine is a height, and two points of the circle share it. The other angle is about $180 - @a = @x$ degrees.`,
      slips: [
        [v => 360 - v.a, 'That angle has the same cosine. Its sine has the opposite sign.'],
        [v => 180 + v.a, 'That point lies below the axis, so its sine is negative.']
      ]
    },
    {
      question: S`One solution of $\tan x = @t$ is $x \approx @a^\circ$. What is the next larger solution, in degrees?`,
      first: { a: 35 },
      draw: r => ({ a: r.int(8, 82) }),
      work: v => ({ t: round(Math.tan(rad(v.a)), 3), x: 180 + v.a }),
      when: v => ![30, 45, 60].includes(v.a),
      explanation: S`The tangent repeats every $180^\circ$, so the next solution is about $@a + 180 = @x$ degrees.`,
      slips: [
        [v => 360 + v.a, 'The tangent already repeats after half a turn.'],
        [v => 180 - v.a, 'That works for the sine. The tangent has the opposite sign there.']
      ]
    },
    {
      question: S`How many solutions does $\@f(@nx) = @c$ have on $[0, 2\pi)$?`,
      first: { f: 'cos', n: 3, c: 0.4 },
      draw: r => ({ f: r.pick(['sin', 'cos']), n: r.int(2, 9), c: r.pick([-0.7, -0.4, 0.3, 0.4, 0.6, 0.8]) }),
      work: v => ({ x: 2 * v.n }),
      explanation: S`As $x$ runs through one full turn, $@nx$ runs through @n full turns. Each of them holds 2 solutions, so there are $2 \cdot @n = @x$.`,
      slips: [
        [v => 2, S`That is the count for one full turn of the inner angle. Here $@nx$ makes @n full turns.`],
        [v => v.n, 'Each full turn of the inner angle reaches the value twice.']
      ]
    },
    {
      question: S`$@a\sin^2 x - @b\sin x + @c = 0$ has two candidates for $\sin x$. Which one can a sine have?`,
      first: { p: 1, q: 2, m: 3 },
      draw: r => { const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]); return { p, q, m: r.int(2, 5) }; },
      work: (v, w) => ({ a: v.q, b: v.q * v.m + v.p, c: v.p * v.m, f: w.frac(v.p, v.q), x: v.p / v.q }),
      accept: (v, w) => (v.q === 3 ? [w.slash(v.p, v.q)] : [w.slash(v.p, v.q), String(v.x)]),
      explanation: S`The left side factors into $(@q\sin x - @p)(\sin x - @m)$. This gives $\sin x = @f$ or $\sin x = @m$. A sine never exceeds 1, so only $@f$ is possible.`,
      check: v => Math.abs(v.a * v.x * v.x - v.b * v.x + v.c) < 1e-9 && Math.abs(v.a * v.m * v.m - v.b * v.m + v.c) < 1e-9,
      slips: [
        [v => v.m, 'That number solves the quadratic equation, but no sine is larger than 1.'],
        [v => v.q / v.p, 'You turned the fraction over. Set the first factor equal to 0 and solve again.']
      ]
    },
    {
      question: S`$\sin @a^\circ\cos @b^\circ + \cos @a^\circ\sin @b^\circ = \sin n^\circ$ with $n$ between 0 and 90. Which number is $n$?`,
      first: { a: 25, b: 40 },
      draw: r => ({ a: r.int(5, 60), b: r.int(5, 60) }),
      work: v => ({ x: v.a + v.b }),
      when: v => v.a !== v.b && v.x < 90,
      explanation: S`This is the sum formula $\sin(A + B) = \sin A\cos B + \cos A\sin B$. So the angle is $@a + @b = @x$ degrees.`,
      slips: [
        [v => Math.abs(v.a - v.b), 'With a plus sign between the products, the sine formula adds the angles.'],
        [v => v.a * v.b, 'The formula adds the two angles.']
      ]
    },
    {
      question: S`$\cos @a^\circ\cos @b^\circ + \sin @a^\circ\sin @b^\circ = \cos n^\circ$ with $n$ between 0 and 90. Which number is $n$?`,
      first: { a: 70, b: 25 },
      draw: r => ({ a: r.int(30, 88), b: r.int(5, 60) }),
      work: v => ({ x: v.a - v.b }),
      when: v => v.x >= 5,
      explanation: S`This is the difference formula $\cos(A - B) = \cos A\cos B + \sin A\sin B$. So the angle is $@a - @b = @x$ degrees.`,
      slips: [[v => v.a + v.b, S`The formula for $\cos(A + B)$ has a minus sign between the products.`]]
    },
    {
      question: S`$A$ and $B$ are acute angles with $\sin A = \frac{@a}{@c}$ and $\sin B = \frac{@d}{@f}$. Find $\sin(A + B)$ as a fraction.`,
      first: { a: 3, b: 4, c: 5, d: 5, e: 12, f: 13 },
      draw: r => {
        const list = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]];
        const [p, q] = [r.pick(list), r.pick(list)];
        return { a: p[0], b: p[1], c: p[2], d: q[0], e: q[1], f: q[2] };
      },
      work: (v, w) => { const n = v.a * v.e + v.b * v.d, m = v.c * v.f; return { n, m, x: n / m }; },
      when: v => v.c < v.f && gcd(v.n, v.m) === 1,
      accept: (v, w) => [w.slash(v.n, v.m)],
      explanation: S`The other sides give $\cos A = \frac{@b}{@c}$ and $\cos B = \frac{@e}{@f}$. So $\sin(A + B) = \frac{@a}{@c} \cdot \frac{@e}{@f} + \frac{@b}{@c} \cdot \frac{@d}{@f} = \frac{@n}{@m}$.`,
      slips: [
        [v => v.a / v.c + v.d / v.f, 'The sine of a sum is not the sum of the sines. Use the sum formula.'],
        [(v, w) => w.slash(Math.abs(v.a * v.e - v.b * v.d), v.m), S`The minus sign belongs to $\sin(A - B)$.`]
      ]
    },
    {
      question: S`$2\sin @a^\circ\cos @a^\circ = \sin n^\circ$ with $n$ between 0 and 90. Which number is $n$?`,
      first: { a: 20 },
      draw: r => ({ a: r.int(3, 44) }),
      work: v => ({ x: 2 * v.a }),
      when: v => v.a !== 30,
      hint: S`<p>Compare it with $\sin 2x = 2\sin x\cos x$.</p>`,
      explanation: S`This is the double-angle formula with $x = @a^\circ$. So the angle is $2 \cdot @a = @x$ degrees.`,
      slips: [
        [v => v.a, 'The factor 2 in front belongs to the formula. It doubles the angle.'],
        [v => v.a / 2, 'You halved the angle. The formula doubles it.']
      ]
    },
    {
      question: S`$\cos^2 @a^\circ - \sin^2 @a^\circ = \cos n^\circ$ with $n$ between 0 and 90. Which number is $n$?`,
      first: { a: 35 },
      draw: r => ({ a: r.int(3, 44) }),
      work: v => ({ x: 2 * v.a }),
      explanation: S`$\cos 2x = \cos^2 x - \sin^2 x$. With $x = @a^\circ$ the angle is $2 \cdot @a = @x$ degrees.`,
      slips: [
        [v => v.a, S`The difference of the squares is the cosine of the double angle.`],
        [v => 90 - v.a, S`That angle has a sine equal to $\cos @a^\circ$. Here the squares are subtracted.`]
      ]
    },
    {
      question: S`$\sin @a^\circ = \cos n^\circ$ with $n$ between 0 and 90. Which number is $n$?`,
      first: { a: 27 },
      draw: r => ({ a: r.int(3, 87) }),
      work: v => ({ x: 90 - v.a }),
      when: v => v.a !== 45,
      explanation: S`In a right triangle the leg opposite one acute angle is adjacent to the other. The two angles add to $90^\circ$, so $n = 90 - @a = @x$.`,
      slips: [
        [v => 180 - v.a, S`That angle has the same sine as $@a^\circ$. The question asks for a cosine.`],
        [v => v.a, S`Sine and cosine of the same angle are equal only at $45^\circ$.`]
      ]
    },
    {
      question: S`$\sin x = @s$ and $\cos x = @c$. What is $\sin(-x) + \cos(-x)$?`,
      first: { i: 0, j: 1, k: 1 },
      draw: r => ({ i: r.int(0, 3), j: r.sign(), k: r.sign() }),
      work: v => { const s = PAIRS[v.i][0] * v.j, c = PAIRS[v.i][1] * v.k; return { s, c, m: -s, l: s > 0 ? `- ${s}` : `+ ${-s}`, x: round(c - s, 2) }; },
      explanation: S`The sine changes its sign, so $\sin(-x) = @m$. The cosine keeps its value, so $\cos(-x) = @c$. The sum is $@c @l = @x$.`,
      slips: [
        [v => v.s + v.c, S`$\sin(-x)$ has the opposite sign of $\sin x$.`],
        [v => -v.s - v.c, S`Only the sine changes its sign. $\cos(-x)$ equals $\cos x$.`]
      ]
    },
    {
      question: S`$\cos x = @c$. What is $\cos^2 \frac{x}{2}$?`,
      first: { c: 0.28 },
      draw: r => ({ c: r.sign() * r.int(1, 49) / 50 }),
      work: v => ({ e: v.c < 0 ? `- ${-v.c}` : `+ ${v.c}`, x: round((1 + v.c) / 2, 4) }),
      hint: S`<p>Solve $\cos x = 2\cos^2\frac{x}{2} - 1$ for the square.</p>`,
      explanation: S`$\cos^2 \frac{x}{2} = \frac{1 + \cos x}{2} = \frac{1 @e}{2} = @x$.`,
      slips: [
        [v => (1 - v.c) / 2, S`That is $\sin^2 \frac{x}{2}$. The cosine formula has a plus sign.`],
        [v => v.c / 2, 'Half of the angle does not halve the cosine. Use the half-angle formula.']
      ]
    },
    (() => {
      const sides = { '1': 0.5, '-1': -0.5, [S`\sqrt{2}`]: Math.SQRT2 / 2, [S`-\sqrt{2}`]: -Math.SQRT2 / 2, [S`\sqrt{3}`]: Math.sqrt(3) / 2, [S`-\sqrt{3}`]: -Math.sqrt(3) / 2 };
      const solve = (f, n) => (f === 'sin' ? [deg(Math.asin(n)), 180 - deg(Math.asin(n))] : [deg(Math.acos(n)), 360 - deg(Math.acos(n))])
        .map(d => (Math.round(d) + 360) % 360).sort((a, b) => a - b);
      return {
        question: S`Solve $2\@f(x) = @k$ on $[0, 2\pi)$. Give radians.`,
        first: { f: 'sin', k: '1' },
        draw: r => ({ f: r.pick(['sin', 'cos']), k: r.pick(Object.keys(sides)) }),
        work: v => {
          const [p, q] = solve(v.f, sides[v.k]);
          return { v: exact(sides[v.k]).tex, a: piLine(p, 180), b: piLine(q, 180), p, q };
        },
        accept: v => [`${piTyped(v.p, 180)}, ${piTyped(v.q, 180)}`],
        explanation: S`$\@f x = @v$. $x = @a, @b$. The degree values are $@p^\circ$ and $@q^\circ$, which use a different unit.`,
        check: v => [v.p, v.q].every(d => Math.abs(Math[v.f](rad(d)) - sides[v.k]) < 1e-9 && d >= 0 && d < 360) && v.p < v.q,
        slips: [
          [v => piTyped(v.p, 180), 'That is one solution. The interval covers a full turn, and a second angle has the same value.'],
          [v => `${v.p}, ${v.q}`, 'Those are degrees. The question asks for radians.']
        ]
      };
    })(),
    {
      question: S`$\sin x = @s$. What is $\frac{@k(1 - \cos^2 x)}{\sin x}$?`,
      first: { s: 0.35, k: 4 },
      draw: r => ({ s: r.sign() * r.int(1, 19) / 20, k: r.int(2, 9) }),
      work: v => ({ t: v.s < 0 ? `(${v.s})` : String(v.s), x: round(v.k * v.s, 2) }),
      hint: S`<p>Replace $1 - \cos^2 x$ by a square of the sine.</p>`,
      explanation: S`$1 - \cos^2 x = \sin^2 x$, so the fraction is $@k\sin x = @k \cdot @t = @x$.`,
      slips: [
        [v => v.k * v.s * v.s, 'One factor of the sine cancels against the denominator.'],
        [v => v.k, 'The square of the sine leaves one factor after you cancel.']
      ]
    },
    {
      question: S`What is the value of $@k\sec^2 x - @k\tan^2 x + @m$ for every $x$ at which both functions exist?`,
      first: { k: 7, m: 3 },
      draw: r => ({ k: r.int(2, 15), m: r.int(2, 15) }),
      work: v => ({ x: v.k + v.m }),
      hint: S`<p>Start from $1 + \tan^2 x = \sec^2 x$.</p>`,
      explanation: S`$\sec^2 x - \tan^2 x = 1$, so the value is $@k \cdot 1 + @m = @x$.`,
      slips: [
        [v => v.m, S`The two squares differ by 1, so the terms in front do not cancel.`],
        [v => v.k * v.m, S`$@k(\sec^2 x - \tan^2 x)$ equals @k. Add the last number to it.`]
      ]
    }
  ];

  numbers['trigonometry::trig-equations'] = [
    (() => {
      const list = [60, 120, 45, 135, 30, 150, 90, 180, 0];
      return {
        question: S`Find $\arccos(@v)$ in degrees.`,
        first: { x: 120, v: '-1/2' },
        draw: r => { const x = r.pick(list); return { x, v: exact(Math.cos(rad(x))).typed === '-1/2' ? '-1/2' : exact(Math.cos(rad(x))).tex }; },
        explanation: S`The range of arccos runs from 0 to 180 degrees, and $\cos @x^\circ = @v$ there.`,
        check: v => Math.abs(deg(Math.acos(at('cos', v.x).n)) - v.x) < 1e-6,
        slips: [
          [v => 360 - v.x, 'That angle has the right cosine and lies outside the range of arccos. Stay between 0 and 180 degrees.'],
          [v => 180 - v.x, S`Check the sign of the value. A negative cosine belongs to an angle past $90^\circ$, and a positive one to an angle below it.`]
        ]
      };
    })(),
    {
      question: S`Find the smallest positive solution of $\@f x = @v$ in degrees.`,
      first: { f: 'sin', x: 60 },
      draw: r => { const [f, x] = r.pick([['sin', 30], ['sin', 45], ['sin', 60], ['sin', 90], ['cos', 30], ['cos', 45], ['cos', 60], ['cos', 90], ['tan', 30], ['tan', 45], ['tan', 60]]); return { f, x }; },
      work: v => ({ v: v.f === 'sin' && v.x === 60 ? S`\sqrt3/2` : at(v.f, v.x).tex }),
      explanation: S`The reference angle is $@x$ degrees, since $\@f @x^\circ = @v$.`,
      check: v => Math.abs(Math[v.f](rad(v.x)) - at(v.f, v.x).n) < 1e-9 && v.x > 0 && v.x <= 90,
      slips: [
        [v => (v.f === 'sin' ? 180 - v.x : v.f === 'cos' ? 360 - v.x : 180 + v.x), 'That angle also solves the equation, and a smaller positive angle does too.'],
        [v => 90 - v.x, 'Check which angle gives this value for this function. Compare the special angles once more.']
      ]
    },
    {
      question: S`Solve $\tan x = @v$ on $(90^\circ, 270^\circ)$. Give $x$ in degrees.`,
      first: { r: -45 },
      draw: r => ({ r: r.pick([-30, -45, -60, 30, 45, 60]) }),
      work: v => ({ v: at('tan', v.r).tex, x: v.r + 180 }),
      explanation: S`$\arctan(@v) = @r^\circ$, and adding one period gives $@r + 180 = @x$.`,
      slips: [
        [v => v.r, S`That angle lies outside the interval. Add one period of tangent, which is $180^\circ$.`],
        [v => v.r + 360, S`You added a full turn. Tangent repeats every $180^\circ$, and the answer must fall inside the interval.`]
      ]
    },
    {
      question: S`Find $\arcsin(\sin @a^\circ)$ in degrees.`,
      first: { a: 160 },
      draw: r => ({ a: 5 * r.int(20, 52) }),
      work: v => ({ x: 180 - v.a }),
      when: v => v.a !== 180,
      explanation: S`$\sin @a^\circ = \sin(@x^\circ)$, and $180 - @a = @x$ lies in the range from $-90^\circ$ to $90^\circ$.`,
      slips: [
        [v => v.a, S`Arcsine returns angles from $-90^\circ$ to $90^\circ$ only. Find the angle there with the same sine.`],
        [v => -v.x, S`Check the sign. The sine of your angle must match $\sin @a^\circ$.`]
      ]
    },
    {
      question: S`Find $\sin(\arctan(@a/@b))$, to 3 decimal places.`,
      first: { a: 8, b: 15, c: 17 },
      draw: r => { const [a, b, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29], [9, 40, 41], [40, 9, 41]]); return { a, b, c }; },
      work: v => ({ x: round(v.a / v.c, 3) }),
      explanation: S`A triangle with legs @a and @b has hypotenuse $\sqrt{@a^2 + @b^2} = @c$, so the value is $@a/@c \approx @x$.`,
      slips: [
        [v => v.b / v.c, 'That is the cosine of the angle. The sine puts the opposite leg over the hypotenuse.'],
        [v => v.a / v.b, 'That is the tangent, the number inside arctan. Find the hypotenuse, then take the sine.']
      ]
    },
    {
      question: S`Solve $@a\sin x - @b = 0$. Give the solution in $(90^\circ, 180^\circ)$ to 1 decimal place.`,
      first: { a: 3, b: 1 },
      draw: r => ({ a: r.int(3, 9), b: r.int(1, 7) }),
      work: v => { const r = deg(Math.asin(v.b / v.a)); return { r: round(r, 2), x: round(180 - r, 1) }; },
      when: v => v.b < v.a && gcd(v.a, v.b) === 1 && round(180 - v.r, 1) === v.x,
      explanation: S`$\arcsin(@b/@a) \approx @r$ degrees, so the angle in the second quadrant is $180 - @r \approx @x$.`,
      slips: [
        [v => deg(Math.asin(v.b / v.a)), 'That is the solution in the first quadrant. Subtract it from 180 degrees.'],
        [v => 180 + deg(Math.asin(v.b / v.a)), 'Sine is negative at that angle. In the second quadrant, subtract the reference angle from 180 degrees.']
      ]
    },
    (() => {
      const cases = {
        a: ['sin', '2', '-', 1 / 2, [30, 150]], b: ['sin', '2', '+', -1 / 2, [210, 330]], c: ['sin', '', '-', 1, [90]], d: ['sin', '', '+', -1, [270]],
        e: ['sin', '2', S`- \sqrt{3}`, Math.sqrt(3) / 2, [60, 120]], f: ['cos', '2', '-', 1 / 2, [60, 300]], g: ['cos', '2', '+', -1 / 2, [120, 240]],
        i: ['cos', '', '+', -1, [180]], j: ['sin', '2', S`- \sqrt{2}`, Math.SQRT2 / 2, [45, 135]]
      };
      const zeros = f => (f === 'sin' ? [0, 180] : [90, 270]);
      const total = list => list.reduce((t, d) => t + d, 0);
      return {
        question: S`Find the sum of all solutions of $@e\@f^2 x @s \@f x = 0$ on $[0^\circ, 360^\circ)$, in degrees.`,
        first: { k: 'a' },
        draw: r => ({ k: r.pick(Object.keys(cases)) }),
        work: v => {
          const [f, e, s, n, list] = cases[v.k];
          return { f, e, s, v: exact(n).tex, p: zeros(f).join(' and '), q: list.join(' and '), l: [...zeros(f), ...list].join(' + '), x: total(zeros(f)) + total(list) };
        },
        explanation: S`$\@f x = 0$ gives @p degrees, and $\@f x = @v$ gives @q degrees. The sum is $@l = @x$.`,
        slips: [[v => total(cases[v.k][4]), S`Some solutions are missing. Factor out $\@f x$, and keep the angles where it equals zero.`]]
      };
    })(),
    {
      question: S`A point moves with height $h(t) = @m + @a\sin(\pi t/@p)$ m. Find the first $t > 0$ in seconds at which $h = @l$, to 3 decimal places.`,
      first: { m: 3, k: 1, p: 4 },
      draw: r => { const k = r.int(1, 4); return { m: 2 * k + r.int(1, 5), k, p: r.int(2, 12) }; },
      work: v => ({ a: 2 * v.k, l: v.m - v.k, q: 7 * v.p, x: round(7 * v.p / 6, 3) }),
      hint: S`<p>The first positive angle with sine $-1/2$ is past a half turn.</p>`,
      check: v => Math.abs(v.m + v.a * Math.sin(Math.PI * (7 * v.p / 6) / v.p) - v.l) < 1e-9 && Math.abs(v.x - 7 * v.p / 6) < 0.0005,
      explanation: S`$\sin(\pi t/@p) = -1/2$ first at $\pi t/@p = 7\pi/6$, so $t = @q/6 \approx @x$.`,
      slips: [
        [v => 11 * v.p / 6, 'That is the second time the height reaches this level. Take the first angle past a half turn.'],
        [v => -v.p / 6, 'That time is negative. Use the first positive angle with this sine.']
      ]
    },
    {
      question: S`Find $\arccos(\cos @a)$ in radians, to 3 decimal places.`,
      first: { a: 5 },
      draw: r => ({ a: r.pick([4, 5, 6, r.int(33, 62) / 10, r.int(33, 62) / 10, r.int(33, 62) / 10]) }),
      work: v => ({ x: round(2 * Math.PI - v.a, 3) }),
      explanation: S`$2\pi - @a \approx @x$ lies in $[0, \pi]$ and has the same cosine.`,
      slips: [
        [v => v.a, S`Arccos returns angles from $0$ to $\pi$ only, and $@a$ lies outside. Find the angle there with the same cosine.`],
        [v => v.a - Math.PI, S`Subtracting $\pi$ changes the sign of the cosine. Reflect the angle with $2\pi - @a$.`]
      ]
    }
  ];

  numbers['trigonometry::law-sines-cosines'] = [
    {
      question: 'In triangle ABC, $A = @a°$, $B = @b°$. What is $C$?',
      first: { a: 50, b: 60 },
      draw: r => ({ a: r.int(20, 100), b: r.int(20, 100) }),
      work: v => ({ x: 180 - v.a - v.b }),
      when: v => v.x >= 15,
      explanation: 'The angles of a triangle add to 180 degrees: $180 - @a - @b = @x$.',
      slips: [
        [v => v.a + v.b, S`That is $A + B$. Subtract it from $180°$.`],
        [v => 360 - v.a - v.b, S`You used $360°$. The angles of a triangle add to $180°$.`]
      ]
    },
    {
      question: S`Law of Cosines: $c^2 = @p + @q - 2(@a)(@b)\cos @C° = $?`,
      first: { a: 3, b: 4, C: 90 },
      draw: r => ({ a: r.int(2, 10), b: r.int(2, 10), C: r.pick([60, 90, 120]) }),
      work: v => {
        const c = at('cos', v.C);
        const x = Math.round(v.a * v.a + v.b * v.b - 2 * v.a * v.b * c.n);
        return { p: v.a * v.a, q: v.b * v.b, v: c.tex, x, n: v.C === 90 ? S`This is the Pythagorean theorem: $${v.a}^2 + ${v.b}^2 = ${x}$.` : 'The cosine term changes the sum of the squares.' };
      },
      explanation: S`$\cos @C° = @v$. So $c^2 = @p + @q - 2 \cdot @a \cdot @b \cdot (@v) = @x$. @n`,
      slips: [
        [v => v.p + v.q, 'You left out the cosine term. Work it out and subtract it, with its sign.'],
        [v => Math.sqrt(v.x), S`That is $c$. The question asks for $c^2$.`]
      ]
    },
    {
      question: S`Using Law of Sines: $\frac{a}{\sin 30°} = \frac{@c}{\sin 90°}$. Find $a$:`,
      first: { x: 5 },
      draw: r => ({ x: r.int(3, 30) }),
      work: v => ({ c: 2 * v.x }),
      explanation: S`$a = \frac{@c \sin 30°}{\sin 90°} = @c \cdot 0.5 = @x$.`,
      slips: [
        [v => 2 * v.c, S`You divided by $\sin 30°$. Multiply both sides by it, so that $a$ stands alone.`],
        [v => v.c * Math.sqrt(3) / 2, S`That uses the cosine of $30°$. The Law of Sines needs $\sin 30°$.`]
      ]
    },
    {
      question: S`In triangle ABC, angle $A$ is acute with $\sin A = @s$, and $b = @b$ cm. What is the shortest length of side $a$ for which a triangle exists, in cm?`,
      first: { s: 0.4, b: 15 },
      draw: r => ({ s: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]), b: r.int(5, 40) }),
      work: v => ({ x: round(v.b * v.s, 1) }),
      explanation: S`The distance from C to the opposite line is $h = b \sin A = @b \cdot @s = @x$ cm. A shorter side $a$ never reaches that line.`,
      slips: [
        [v => v.b, S`With $a = b$ a triangle exists, but side $a$ can be shorter. Find the distance from C to the opposite line.`],
        [v => v.b / v.s, S`You divided by the sine. The distance is the side times the sine.`]
      ]
    },
    {
      question: S`In a right triangle, if opposite = @a and hypotenuse = @c, then $\sin \theta =$?`,
      first: { a: 3, c: 5 },
      draw: r => ({ a: r.int(2, 19), c: r.int(5, 25) }),
      work: v => ({ x: v.a / v.c }),
      when: v => v.a < v.c && gcd(v.a, v.c) === 1,
      accept: (v, w) => (String(v.x).length <= 6 ? [w.slash(v.a, v.c), String(v.x)] : [w.slash(v.a, v.c)]),
      explanation: S`$\sin \theta = \text{opposite}/\text{hypotenuse} = @a/@c$.`,
      check: v => Math.abs(v.x * v.c - v.a) < 1e-9,
      slips: [[v => v.c / v.a, 'You turned the fraction over. A sine divides the opposite side by the hypotenuse, so it is at most 1.']]
    },
    {
      question: S`In triangle ABC, $A = @a^\circ$ and $B = @b^\circ$. You extend side BC beyond C. How large is the exterior angle at C, in degrees?`,
      first: { a: 48, b: 67 },
      draw: r => ({ a: r.int(20, 90), b: r.int(20, 80) }),
      work: v => ({ c: 180 - v.a - v.b, x: v.a + v.b }),
      when: v => v.c >= 20 && v.c !== 90,
      explanation: S`The angle inside the triangle is $180 - @a - @b = @c$ degrees. The exterior angle is $180 - @c = @x$ degrees, and that is also $A + B$.`,
      slips: [[v => v.c, 'That is the angle inside the triangle. The exterior angle is the rest of the straight line at C.']]
    },
    {
      question: S`In triangle ABC, $A = @a^\circ$ and $B = @b^\circ$. Write the sides $a$, $b$, and $c$ in order, from the shortest to the longest.`,
      first: { a: 40, b: 65 },
      draw: r => ({ a: r.int(25, 100), b: r.int(25, 100) }),
      work: v => {
        const c = 180 - v.a - v.b;
        const order = [['a', v.a], ['b', v.b], ['c', c]].sort((p, q) => p[1] - q[1]);
        return { c, o: order.map(p => p[0]).join(', '), n: order.map(p => S`${p[1]}^\circ`).join(S` \lt `) };
      },
      when: v => v.c >= 20 && Math.min(Math.abs(v.a - v.b), Math.abs(v.a - v.c), Math.abs(v.b - v.c)) >= 4,
      accept: v => [v.o, v.o.replace(/, /g, S` \lt `).replace(/\\lt/g, '<')],
      explanation: S`$C = 180^\circ - @a^\circ - @b^\circ = @c^\circ$. The angles in order are $@n$, and a longer side lies opposite a larger angle. The order is @o.`,
      check: v => v.a + v.b + v.c === 180,
      slips: [[v => v.o.split(', ').reverse().join(', '), 'That order starts with the longest side. Begin with the side opposite the smallest angle.']]
    },
    {
      question: S`In triangle ABC, $\frac{a}{\sin A} = @k$ cm and $\sin B = @s$. How long is side $b$, in cm?`,
      first: { k: 20, s: 0.6 },
      draw: r => ({ k: r.int(6, 40), s: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) }),
      work: v => ({ x: round(v.k * v.s, 1) }),
      explanation: S`The ratio is the same for every side, so $\frac{b}{\sin B} = @k$. This gives $b = @k \cdot @s = @x$ cm.`,
      slips: [[v => v.k / v.s, S`You divided by $\sin B$. Multiply both sides of $\frac{b}{\sin B} = @k$ by it.`]]
    },
    {
      question: S`Area of triangle using trig: $A = \frac{1}{2}ab\sin(C)$. If $a=@a, b=@b, C=@C°$, area $=$?`,
      first: { a: 5, b: 8, C: 30 },
      draw: r => ({ a: r.int(3, 14), b: r.int(3, 14), C: r.pick([30, 90, 150]) }),
      work: v => ({ p: v.a * v.b / 2, s: at('sin', v.C).n, x: v.a * v.b * at('sin', v.C).n / 2 }),
      when: v => whole(v.p),
      explanation: S`$A = \frac{1}{2}(@a)(@b)\sin(@C°) = @p \times @s = @x$.`,
      slips: [
        [v => (v.C === 90 ? v.a * v.b : v.p), S`One factor is missing. The formula has the factor $\frac{1}{2}$ and the sine of the angle between the two sides.`]
      ]
    },
    {
      question: S`In triangle ABC, $\sin A = @s$, $\sin B = @t$, and $a = @a$. How long is side $b$?`,
      first: { p: 6, q: 8, k: 2 },
      draw: r => ({ p: r.int(2, 9), q: r.int(2, 9), k: r.int(1, 5) }),
      work: v => ({ s: v.p / 10, t: v.q / 10, a: v.p * v.k, d: 10 * v.k, x: v.q * v.k }),
      when: v => v.p !== v.q,
      explanation: S`$\frac{b}{@t} = \frac{@a}{@s} = @d$, so $b = @d \cdot @t = @x$.`,
      slips: [
        [v => v.a * v.s / v.t, 'You turned the ratio over. The larger sine belongs to the longer side.'],
        [v => v.a, S`Sides $a$ and $b$ are equal only when their angles have the same sine.`]
      ]
    },
    {
      question: S`A triangle has $a = @a$, $b = @b$, and $\sin A = @s$. What is $\sin B$?`,
      first: { p: 5, q: 3, k: 4 },
      draw: r => ({ p: r.int(2, 9), q: r.int(1, 9), k: r.int(2, 6) }),
      work: v => ({ s: v.p / 10, a: v.p * v.k, b: v.q * v.k, x: v.q / 10 }),
      when: v => v.p !== v.q,
      explanation: S`$\frac{\sin B}{b} = \frac{\sin A}{a}$, so $\sin B = \frac{@b \cdot @s}{@a} = @x$.`,
      slips: [
        [v => v.a * v.s / v.b, S`You swapped the sides. Multiply $\sin A$ by $b$ and divide by $a$.`],
        [v => v.s, 'The two sines are equal only when the two sides are equal.']
      ]
    },
    {
      question: S`Two sides of a triangle are @a cm and @b cm long, and the angle between them is $@C^\circ$. How long is the third side, in cm?`,
      first: { a: 5, b: 8, x: 7, C: 60 },
      draw: r => wholeSides(r, [60, 120]),
      work: v => ({ q: v.x * v.x }),
      explanation: S`$c^2 = @a^2 + @b^2 - 2 \cdot @a \cdot @b \cdot \cos @C^\circ = @q$, so $c = \sqrt{@q} = @x$ cm.`,
      slips: [
        [v => Math.hypot(v.a, v.b), S`That uses the Pythagorean theorem, which needs a right angle. Include the term $-2ab\cos C$.`],
        [v => Math.sqrt(v.a * v.a + v.b * v.b + (v.C === 60 ? 1 : -1) * v.a * v.b), S`The last term has the wrong sign. Check the sign of $\cos @C^\circ$.`]
      ]
    },
    {
      question: S`A triangle has sides of @a m, @b m, and @c m. How large is the angle opposite the side of @c m? Round to the nearest degree.`,
      first: { a: 5, b: 7, c: 8 },
      draw: r => ({ a: r.int(4, 15), b: r.int(4, 15), c: r.int(4, 24) }),
      work: v => {
        const d = (v.a * v.a + v.b * v.b - v.c * v.c) / (2 * v.a * v.b);
        return { d: round(d, 4), x: Math.abs(d) < 1 ? Math.round(deg(Math.acos(d))) : 0 };
      },
      when: v => v.c < v.a + v.b && v.x >= 15 && v.x <= 165 && v.x !== 90 && new Set([v.a, v.b, v.c]).size === 3,
      explanation: S`$\cos C = \frac{@a^2 + @b^2 - @c^2}{2 \cdot @a \cdot @b} \approx @d$, so $C \approx @x^\circ$.`,
      check: v => Math.abs(Math.cos(rad(v.x)) - v.d) < 0.0095,
      slips: [[v => 180 - v.x, S`Your cosine has the wrong sign. Subtract the square of the opposite side from the other two squares.`]]
    },
    {
      question: S`A triangle has sides $a = @a$, $b = @b$, and $c = @c$. Find $\cos C$ as a fraction.`,
      first: { a: 4, b: 5, c: 6 },
      draw: r => ({ a: r.int(2, 10), b: r.int(2, 10), c: r.int(3, 16) }),
      work: (v, w) => { const n = v.a * v.a + v.b * v.b - v.c * v.c; return { n, d: 2 * v.a * v.b, f: w.frac(n, 2 * v.a * v.b), x: n / (2 * v.a * v.b) }; },
      when: v => v.c < v.a + v.b && v.c > Math.abs(v.a - v.b) && v.n !== 0 && gcd(v.n, v.d) > 1 && !whole(v.x),
      accept: (v, w) => [w.slash(v.n, v.d), String(round(v.x, 4))],
      explanation: S`$\cos C = \frac{@a^2 + @b^2 - @c^2}{2 \cdot @a \cdot @b} = \frac{@n}{@d} = @f$.`,
      slips: [
        [v => -v.x, S`The sign is wrong. Start with $a^2 + b^2$ and subtract $c^2$.`],
        [v => 2 * v.x, S`Divide by $2ab$. You divided by $ab$.`]
      ]
    },
    {
      question: S`In triangle ABC, $a = @a$, $b = @b$, and $C = 120^\circ$. By how much is $c^2$ larger than $a^2 + b^2$?`,
      first: { a: 6, b: 10 },
      draw: r => ({ a: r.int(3, 15), b: r.int(3, 15) }),
      work: v => ({ x: v.a * v.b }),
      hint: S`<p>Work out the term $-2ab\cos C$.</p>`,
      explanation: S`$-2ab\cos C = -2 \cdot @a \cdot @b \cdot \left(-\frac{1}{2}\right) = @x$. The cosine of an obtuse angle is negative, so this term makes $c^2$ larger.`,
      slips: [
        [v => 2 * v.a * v.b, S`Multiply by $\cos 120^\circ$ as well. Its size is one half.`],
        [v => -v.a * v.b, 'The two minus signs give plus, so the difference is positive.']
      ]
    },
    {
      question: 'A triangular garden has sides of @a m, @b m, and @c m. What is its area in square meters?',
      first: { a: 13, b: 14, c: 15 },
      draw: r => {
        const [a, b, c] = r.pick([[13, 14, 15], [5, 5, 6], [5, 5, 8], [4, 13, 15], [7, 15, 20], [9, 10, 17], [10, 13, 13], [10, 10, 12], [11, 13, 20], [10, 17, 21], [17, 17, 16], [13, 20, 21]]);
        const k = r.int(1, 3);
        return { a: a * k, b: b * k, c: c * k };
      },
      work: v => { const s = (v.a + v.b + v.c) / 2; const [d, e, f] = [s - v.a, s - v.b, s - v.c]; return { s, d, e, f, n: s * d * e * f, x: Math.sqrt(s * d * e * f) }; },
      explanation: S`Half the perimeter is $s = \frac{@a + @b + @c}{2} = @s$. Heron's formula gives $K = \sqrt{@s \cdot @d \cdot @e \cdot @f} = \sqrt{@n} = @x$ square meters.`,
      slips: [
        [v => v.a * v.b / 2, 'Half the product of two sides is the area only if they meet at a right angle.'],
        [v => 2 * v.s, 'That is the perimeter. The question asks for the area.']
      ]
    },
    {
      question: S`A triangle has an area of $@K$ square centimeters. Sides $a$ and $b$ meet at an angle of $@C^\circ$, and $a = @a$ cm. How long is $b$, in cm?`,
      first: { a: 12, x: 10, C: 30 },
      draw: r => ({ a: 4 * r.int(1, 7), x: r.int(3, 20), C: r.pick([30, 150]) }),
      work: v => ({ K: v.a * v.x / 4, m: v.a / 4 }),
      when: v => v.m > 1,
      hint: S`<p>Use $K = \frac{1}{2}ab\sin C$ and solve for $b$.</p>`,
      explanation: S`$\frac{1}{2} \cdot @a \cdot \sin @C^\circ = @m$, so $@K = @m b$. This gives $b = @K / @m = @x$ cm.`,
      slips: [
        [v => 2 * v.K / v.a, S`You left out the factor $\sin @C^\circ$, which is one half.`],
        [v => v.K / v.a, S`Area divided by $a$ leaves $\frac{1}{2} b \sin C$. Undo both factors.`]
      ]
    },
    {
      question: S`In triangle ABC, $A = 30^\circ$ and $b = @b$. Side $a$ is a whole number. For how many lengths of $a$ do two different triangles fit the data?`,
      first: { h: 6 },
      draw: r => ({ h: r.int(3, 30) }),
      work: v => ({ b: 2 * v.h, l: v.h + 1, m: 2 * v.h - 1, x: v.h - 1 }),
      explanation: S`The height is $b \sin A = @b \cdot \frac{1}{2} = @h$, so $a$ must lie between @h and @b. The whole numbers from @l to @m fit, and there are $@m - @l + 1 = @x$ of them.`,
      slips: [
        [v => v.h, S`You counted one end too many. At $a = @h$ only one right triangle fits, and at $a = @b$ also only one.`],
        [v => v.b - 1, S`A side shorter than @h does not reach the opposite line, so those lengths give no triangle.`]
      ]
    },
    {
      question: S`You know two sides of a triangle and the angle opposite one of them. The inverse sine on your calculator gives $B = @b^\circ$. Which second angle must you test as well, in degrees?`,
      first: { b: 48 },
      draw: r => ({ b: r.int(15, 80) }),
      work: v => ({ x: 180 - v.b }),
      hint: S`<p>Two angles between 0° and 180° share each sine.</p>`,
      explanation: S`$\sin B = \sin(180^\circ - B)$, so the second angle is $180 - @b = @x$ degrees. Keep it only if a positive third angle is left.`,
      slips: [
        [v => 90 - v.b, S`That angle has a different sine. Two angles share a sine when they add to $180^\circ$.`],
        [v => 360 - v.b, S`An angle of a triangle is smaller than $180^\circ$.`]
      ]
    },
    {
      question: S`A ship sails on a bearing of $@p^\circ$ and then on a bearing of $@q^\circ$. A bearing is the angle measured clockwise from north. How large is the angle between the two parts of its path at the turning point, in degrees?`,
      first: { a: 40, b: 120 },
      draw: r => ({ a: r.int(1, 15) * 10, b: r.int(3, 30) * 10 }),
      work: v => ({ p: String(v.a).padStart(3, '0'), q: String(v.b).padStart(3, '0'), t: v.b - v.a, x: 180 - (v.b - v.a) }),
      when: v => v.t >= 20 && v.t <= 150 && v.t !== 90,
      explanation: S`The ship turns by $@b - @a = @t$ degrees. A path without a turn has an angle of $180^\circ$, so the angle at the turning point is $180 - @t = @x$ degrees.`,
      slips: [[v => v.t, 'That is the turn. The angle inside the triangle is what the turn leaves of a straight line.']]
    },
    {
      question: S`A ship sails @a km in a straight line, turns by $@t^\circ$, and sails another @b km. How far is it from its starting point, in km?`,
      first: { a: 3, b: 5, x: 7, C: 120 },
      draw: r => wholeSides(r, [60, 120], 4),
      work: v => ({ t: 180 - v.C, q: v.x * v.x }),
      explanation: S`The angle inside the triangle is $180^\circ - @t^\circ = @C^\circ$. So $d^2 = @a^2 + @b^2 - 2 \cdot @a \cdot @b \cdot \cos @C^\circ = @q$, and $d = \sqrt{@q} = @x$ km.`,
      slips: [
        [v => Math.sqrt(v.a * v.a + v.b * v.b + (v.C === 60 ? 1 : -1) * v.a * v.b), S`You used the turn as the angle of the triangle. The angle inside is $180^\circ$ minus the turn.`],
        [v => v.a + v.b, 'That is the length of the path. The straight line back to the start is shorter.']
      ]
    },
    {
      question: S`Points P and Q on a straight shore are @d m apart. A boat is at B. In triangle PQB, the angle at P is $@p^\circ$ and the angle at Q is $@q^\circ$. How far is the boat from P, to the nearest meter?`,
      first: { d: 100, p: 60, q: 75 },
      draw: r => ({ d: 10 * r.int(5, 40), p: r.int(30, 85), q: r.int(30, 85) }),
      work: v => { const b = 180 - v.p - v.q; return { b, x: Math.round(v.d * Math.sin(rad(v.q)) / Math.sin(rad(b))) }; },
      when: v => v.b >= 25 && Math.abs(v.p - v.q) >= 8,
      explanation: S`The angle at B is $180^\circ - @p^\circ - @q^\circ = @b^\circ$. The Law of Sines gives $PB = \frac{@d \cdot \sin @q^\circ}{\sin @b^\circ} \approx @x$ m.`,
      slips: [
        [v => v.d * Math.sin(rad(v.p)) / Math.sin(rad(v.b)), 'That is the distance from Q. The side PB lies opposite the angle at Q.'],
        [v => v.d * Math.sin(rad(v.b)) / Math.sin(rad(v.q)), 'You turned the ratio over. Side PQ lies opposite the angle at B.']
      ]
    },
    {
      question: 'Two sides of a triangle are @a cm and @b cm long. The third side has a whole number of centimeters. What is the greatest length it can have, in cm?',
      first: { a: 6, b: 9 },
      draw: r => ({ a: r.int(3, 30), b: r.int(3, 30) }),
      work: v => ({ s: v.a + v.b, x: v.a + v.b - 1 }),
      when: v => v.a !== v.b,
      explanation: S`The third side must be shorter than $@a + @b = @s$ cm. The greatest whole number below that is $@s - 1 = @x$.`,
      slips: [
        [v => v.s, 'With that length the three sides lie flat on one line. A triangle needs a shorter third side.'],
        [v => Math.abs(v.a - v.b) + 1, 'That is the least length. The question asks for the greatest one.']
      ]
    },
    {
      question: S`Two ropes pull on a hook with forces of @a kN and @b kN. The angle between the ropes is $@t^\circ$. How large is the total force, in kN?`,
      first: { a: 7, b: 8, x: 13, C: 120 },
      draw: r => wholeSides(r, [60, 120], 2),
      work: v => ({ t: 180 - v.C, q: v.x * v.x }),
      explanation: S`Place the second arrow at the tip of the first. The angle inside the triangle is then $180^\circ - @t^\circ = @C^\circ$. So $F^2 = @a^2 + @b^2 - 2 \cdot @a \cdot @b \cdot \cos @C^\circ = @q$, and $F = \sqrt{@q} = @x$ kN.`,
      slips: [
        [v => v.a + v.b, 'Forces add like that only when they point in the same direction.'],
        [v => Math.sqrt(v.a * v.a + v.b * v.b + (v.C === 60 ? 1 : -1) * v.a * v.b), 'That is the length of the difference of the two forces. Put the arrows head to tail to add them.']
      ]
    },
    {
      question: S`A parallelogram has sides of @a cm and @b cm that meet at an angle of $60^\circ$. How long is its shorter diagonal, in cm?`,
      first: { a: 8, b: 15, x: 13, C: 60 },
      draw: r => wholeSides(r, [60], 4),
      work: v => ({ q: v.x * v.x }),
      explanation: S`The shorter diagonal lies opposite the angle of $60^\circ$, so $d^2 = @a^2 + @b^2 - 2 \cdot @a \cdot @b \cdot \cos 60^\circ = @q$ and $d = \sqrt{@q} = @x$ cm.`,
      slips: [
        [v => Math.sqrt(v.a * v.a + v.b * v.b + v.a * v.b), S`That is the longer diagonal. It lies opposite the angle of $120^\circ$.`],
        [v => Math.hypot(v.a, v.b), 'That is the diagonal of a rectangle with these sides.']
      ]
    },
    {
      question: S`A triangle has $C = 120^\circ$, $a = @a$, and $c = @c$. How long is side $b$?`,
      first: { a: 3, x: 5, c: 7 },
      draw: r => { const v = wholeSides(r, [120], 3); return { a: v.a, x: v.b, c: v.x }; },
      work: v => ({ n: v.c * v.c - v.a * v.a, m: v.a + v.x }),
      explanation: S`Since $\cos 120^\circ = -\frac{1}{2}$, the law reads $@c^2 = @a^2 + b^2 + @ab$. So $b^2 + @ab - @n = 0$, which factors into $(b - @x)(b + @m) = 0$. A length is positive, so $b = @x$.`,
      check: v => v.x * v.x + v.a * v.x === v.n && v.x * v.m === v.n,
      slips: [
        [v => Math.sqrt(v.n), S`That treats $C$ as a right angle. The term $-2ab\cos C$ is missing.`],
        [v => v.c - v.a, 'Sides do not add like that in a triangle. Use the Law of Cosines.']
      ]
    },
    {
      question: S`The hands of a clock are @a cm and @b cm long. How far apart are their tips at @h o'clock, in cm?`,
      first: { a: 5, b: 8, x: 7, C: 60, i: 0 },
      draw: r => ({ ...wholeSides(r, [60, 90, 120]), i: r.int(0, 1) }),
      work: v => ({ h: v.i ? 12 - v.C / 30 : v.C / 30, q: v.x * v.x }),
      explanation: S`At @h o'clock the angle between the hands is $@C^\circ$. So $d^2 = @a^2 + @b^2 - 2 \cdot @a \cdot @b \cdot \cos @C^\circ = @q$, and $d = \sqrt{@q} = @x$ cm.`,
      slips: [
        [v => v.a + v.b, 'That is the distance at 6 o’clock, when the hands form a straight line.'],
        [v => Math.abs(v.a - v.b), 'That is the distance at 12 o’clock, when one hand covers the other.']
      ]
    },
    {
      question: S`You look up at the top of a tower, and your line of sight makes an angle of $@p^\circ$ with the level ground. You walk @d m toward the tower, and the angle is now $@q^\circ$. How high is the tower above your eyes, to the nearest meter?`,
      first: { d: 60, p: 25, q: 40 },
      draw: r => ({ d: 10 * r.int(2, 12), p: r.int(15, 40), q: r.int(25, 70) }),
      work: v => { const s = v.d * Math.sin(rad(v.p)) / Math.sin(rad(v.q - v.p)); return { t: v.q - v.p, s: round(s, 1), x: Math.round(s * Math.sin(rad(v.q))) }; },
      when: v => v.t >= 10 && v.t <= 35 && v.x >= 10,
      explanation: S`The third angle of the thin triangle is $@q^\circ - @p^\circ = @t^\circ$. Your second line of sight has the length $\frac{@d \cdot \sin @p^\circ}{\sin @t^\circ} \approx @s$ m. The height is $@s \cdot \sin @q^\circ \approx @x$ m.`,
      slips: [
        [v => v.d * Math.tan(rad(v.q)), S`You used the walked distance as the distance to the tower. First find the length of a line of sight.`],
        [v => v.s, S`That is the length of your line of sight. Multiply it by $\sin @q^\circ$ to get the height.`]
      ]
    },
    {
      question: S`Two observers stand @D m apart on level ground. A balloon floats above the segment that joins them. They see it at elevation angles of $@a^\circ$ and $@b^\circ$. How high is it, to the nearest meter?`,
      first: { D: 100, a: 45, b: 60 },
      draw: r => ({ D: 10 * r.int(5, 30), a: 5 * r.int(6, 14), b: 5 * r.int(6, 14) }),
      work: v => { const k = 1 / Math.tan(rad(v.a)) + 1 / Math.tan(rad(v.b)); return { k: round(k, 4), x: Math.round(v.D / k) }; },
      when: v => v.a !== v.b && Math.round(v.D / v.k) === v.x,
      hint: '<p>Each observer’s horizontal distance is the height divided by the tangent.</p>',
      explanation: S`$h\left(\frac{1}{\tan @a^\circ} + \frac{1}{\tan @b^\circ}\right) = @D$, where the bracket is about $@k$, so $h \approx @D/@k \approx @x$ m.`,
      slips: [
        [v => v.D * Math.tan(rad(v.a)), 'You treated the whole distance between the observers as one horizontal distance. The point below the balloon splits it in two.'],
        [v => v.D / (Math.tan(rad(v.a)) + Math.tan(rad(v.b))), 'Each horizontal distance is the height divided by a tangent. Add those two quotients and set the sum equal to the distance.']
      ]
    }
  ];

  numbers['trigonometry::trig-graphs-inverse'] = [
    {
      question: S`Find the midline of $y=@a\sin(@bx)@s$.`,
      first: { a: 3, b: 2, d: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 6), d: r.sign() * r.int(1, 12) }),
      work: v => ({ s: v.d < 0 ? `${v.d}` : `+${v.d}` }),
      when: v => Math.abs(v.d) !== v.a,
      accept: v => [`y=${v.d}`, `y = ${v.d}`, `${v.d}`],
      explanation: 'The vertical shift is $@d$, so the midline is $y=@d$.',
      check: v => Math.abs((v.a + v.d + (v.d - v.a)) / 2 - v.d) < 1e-9,
      slips: [[v => `y=${v.a}`, 'That number is the amplitude. The midline comes from the number added after the sine term.']]
    },
    period(S`Find the period of $y=\sin(@bx)$.`, S`$2\pi/@b=@t$.`, [3, 4, 5, 6, 8, 10, 12, 16], 4,
      v => [piTyped(2, v.b), piTyped(2, v.b).replace('pi', S`\pi`), piTyped(2, v.b).replace('pi', 'π')]),
    {
      question: S`What is the amplitude of $y = -@a\sin(x) @s$?`,
      first: { x: 6, d: 1 },
      draw: r => ({ x: r.int(2, 12), d: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ a: v.x, s: w.plus(v.d) }),
      hint: '<p>Amplitude is never negative.</p>',
      explanation: '$|-@a| = @x$.',
      slips: [
        [v => -v.a, 'An amplitude is a distance, so it has no minus sign. The minus flips the wave.'],
        [v => v.d, 'That number moves the midline. The amplitude comes from the number in front of the sine.']
      ]
    },
    {
      question: 'A wave has maximum @M and minimum @m. What is its amplitude?',
      first: { m: 1, x: 4 },
      draw: r => ({ m: r.int(1, 12), x: r.int(2, 12) }),
      work: v => ({ M: v.m + 2 * v.x }),
      hint: '<p>Take half the total height.</p>',
      explanation: S`$\frac{@M - @m}{2} = @x$.`,
      slips: [
        [v => v.M - v.m, 'That is the total height of the wave. The amplitude is half of it.'],
        [v => (v.M + v.m) / 2, 'That is the midline. The amplitude uses the difference of the maximum and the minimum.']
      ]
    },
    {
      question: S`Find the period of $y = \cos\left(\frac{\pi}{@q} x\right)$.`,
      first: { q: 6 },
      draw: r => ({ q: r.int(2, 20) }),
      work: v => ({ x: 2 * v.q }),
      hint: S`<p>The period is $\frac{2\pi}{B}$.</p>`,
      explanation: S`$\frac{2\pi}{\pi/@q} = @x$.`,
      slips: [[v => v.q, S`That is half a cycle. One full period turns the angle through $2\pi$.`]]
    },
    {
      question: S`Find the phase shift of $y = \sin(@bx - @c)$, the distance moved right.`,
      first: { b: 4, x: 2 },
      draw: r => ({ b: r.int(2, 9), x: r.int(2, 9) }),
      work: v => ({ c: v.b * v.x }),
      hint: '<p>Factor out the coefficient of $x$.</p>',
      explanation: '$@bx - @c = @b(x - @x)$, so the shift is $@c/@b = @x$.',
      slips: [
        [v => v.c, S`Factor $@b$ out of the argument first. The shift is the number subtracted from $x$ alone.`],
        [v => -v.x, 'A positive shift moves to the right. A minus sign inside the sine gives that direction.']
      ]
    },
    {
      question: S`Evaluate $\arctan(@v)$ in degrees.`,
      first: { x: 45 },
      draw: r => ({ x: r.pick([45, -45, 60, -60, 30, -30, 0]) }),
      work: v => ({ v: at('tan', v.x).tex }),
      hint: S`<p>Find the angle in $(-90^\circ, 90^\circ)$.</p>`,
      explanation: S`$\tan(@x^\circ) = @v$.`,
      check: v => Math.abs(deg(Math.atan(at('tan', v.x).n)) - v.x) < 1e-6,
      slips: [
        [v => 180 + v.x, S`That angle has the right tangent and lies outside the range of arctan, $(-90^\circ, 90^\circ)$.`],
        [v => -v.x, 'Check the sign. Arctan of a positive number is positive, and of a negative number is negative.']
      ]
    },
    {
      question: S`Evaluate $\cos(\arcsin(@s))$ as a decimal.`,
      first: { o: 3, h: 5, g: 1 },
      draw: r => { const [o, h] = r.pick([[3, 5], [4, 5], [7, 25], [24, 25]]); return { o, h, g: r.sign() }; },
      work: v => { const a = Math.round(Math.sqrt(v.h * v.h - v.o * v.o)); return { s: v.g * v.o / v.h, a, x: a / v.h }; },
      hint: '<p>Draw a right triangle with opposite @o and hypotenuse @h.</p>',
      explanation: S`The adjacent side is $\sqrt{@h^2 - @o^2} = @a$, so the cosine is $@a/@h = @x$. The range of arcsine makes it nonnegative.`,
      slips: [
        [v => v.s, 'That is the sine of the angle. Find the adjacent side, then take the cosine.'],
        [v => 1 - Math.abs(v.s), S`You subtracted from 1 without squaring. The identity is $\cos^2\theta = 1 - \sin^2\theta$.`]
      ]
    },
    {
      question: S`Water depth is $d(t) = @a\cos\left(\frac{\pi}{6} t\right) + @m$ meters with $t$ in hours. What is the depth at $t = @t$?`,
      first: { a: 3, m: 7, t: 4 },
      draw: r => { const a = r.int(2, 6); return { a, m: a + r.int(2, 6), t: r.pick([2, 3, 4, 6, 8, 9, 10, 12]) }; },
      work: v => { const c = exact(Math.cos(Math.PI * v.t / 6)); return { v: c.tex, c: c.n, u: piTex(v.t, 6), x: v.m + v.a * c.n }; },
      hint: '<p>Evaluate the angle $@u$.</p>',
      explanation: S`$\cos(@u) = @v$, so the depth is $@a \cdot (@v) + @m = @x$ m.`,
      slips: [
        [v => v.m - v.a * v.c, 'Check the sign of the cosine at this angle.'],
        [v => v.m + v.a * Math.cos(rad(Math.PI * v.t / 6)), 'Your calculator was in degree mode. The angle here is in radians.']
      ]
    },
    {
      question: S`@w $d(t) = @a\cos\left(\frac{\pi}{@q} t\right) + @m$, at what first time $t$ in $[0, @e]$ is the depth at its minimum?`,
      first: { w: 'For the same tide', a: 3, m: 7, q: 6 },
      draw: r => { const a = r.int(2, 6); return { w: 'For a tide with depth', a, m: a + r.int(2, 6), q: r.int(3, 14) }; },
      work: v => ({ e: 2 * v.q, x: v.q }),
      hint: '<p>The minimum occurs where the cosine equals $-1$.</p>',
      explanation: S`$\frac{\pi}{@q} t = \pi$ gives $t = @x$.`,
      slips: [
        [v => v.e, 'The cosine equals 1 at that time, so the depth is at its maximum.'],
        [v => v.q / 2, 'The depth is at the midline then. Find when the cosine reaches its lowest value.']
      ]
    },
    {
      question: 'A ramp rises @h m over @L m of horizontal run. Find its angle with the ground in degrees, to 3 significant figures.',
      first: { h: 1, L: 8 },
      draw: r => ({ h: r.pick([1, 1.5, 2]), L: r.int(6, 40) }),
      work: v => ({ x: round(deg(Math.atan(v.h / v.L)), 2) }),
      when: v => v.x >= 1.5 && v.x < 9.99,
      hint: S`<p>Use $\arctan$ of rise over run.</p>`,
      explanation: S`$\arctan(@h/@L) \approx @x$ degrees.`,
      slips: [
        [v => v.h / v.L, 'That is the slope, rise over run. Apply the inverse tangent to it.'],
        [v => 90 - v.x, 'That is the angle with the vertical. Put the rise on top of the fraction.']
      ]
    },
    {
      question: S`Evaluate $\arccos(\cos(@a))$ with angles in radians, to 3 significant figures.`,
      first: { a: 4 },
      draw: r => ({ a: r.pick([4, 5, r.int(33, 52) / 10, r.int(33, 52) / 10, r.int(33, 52) / 10, r.int(33, 52) / 10]) }),
      work: v => ({ x: round(2 * Math.PI - v.a, 2) }),
      hint: S`<p>@a lies outside $[0, \pi]$, so find the angle in that interval with the same cosine.</p>`,
      explanation: S`$\cos @a = \cos(2\pi - @a)$, and $2\pi - @a \approx @x$ lies in the principal range.`,
      slips: [
        [v => v.a, S`Arccos returns angles from $0$ to $\pi$ only, and $@a$ lies outside.`],
        [v => v.a - Math.PI, S`Subtracting $\pi$ changes the sign of the cosine. Reflect the angle with $2\pi - @a$.`]
      ]
    }
  ];
})();
