/* Problems of Geometry that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs geometry tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};
  const whole = Number.isInteger;

  /* Right triangles with whole sides: [leg, leg, hypotenuse]. */
  const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  const triple = (r, most) => {
    const [a, b, c] = r.pick(triples);
    const k = r.int(1, Math.max(1, Math.floor(most / c)));
    return { p: a * k, q: b * k, c: c * k };
  };
  /* (p / q)π as a learner types it, followed by the decimals. */
  const pi = (w, p, q = 1) => {
    const by = w.gcd(p, q);
    const top = p / by === 1 ? '' : String(p / by);
    const under = q / by === 1 ? '' : `/${q / by}`;
    const size = p / q * Math.PI;
    return [`${top}π${under}`, `${top}pi${under}`, String(w.round(size, 2)), String(w.round(size, 1))];
  };
  const root3 = (w, k) => [`${k}sqrt(3)`, `${k}√3`, `${k}\\sqrt{3}`, String(w.round(k * Math.sqrt(3), 2))];
  const names = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 11: 'hendecagon', 12: 'dodecagon' };

  numbers['geometry::points-lines-angles'] = [
    {
      question: 'The supplement of a $@a°$ angle is:',
      first: { a: 115 },
      draw: r => ({ a: r.int(95, 170) }),
      work: v => ({ x: 180 - v.a }),
      explanation: '$180° - @a° = @x°$.',
      check: v => v.a + v.x === 180,
      slips: [[v => v.a - 90, 'You measured how far $@a°$ is past a right angle. Supplementary angles add to a straight angle, so subtract from $180°$.']]
    },
    {
      question: 'The complement of a $@a°$ angle is:',
      first: { a: 37 },
      draw: r => ({ a: r.int(8, 82) }),
      work: v => ({ x: 90 - v.a }),
      when: v => v.a !== 45,
      explanation: '$90° - @a° = @x°$.',
      check: v => v.a + v.x === 90,
      slips: [[v => 180 - v.a, 'That is the supplement. Complementary angles add to $90°$.']]
    },
    {
      question: 'Two supplementary angles differ by $@d°$. Find the larger angle:',
      first: { d: 40 },
      draw: r => ({ d: 2 * r.int(5, 60) }),
      work: v => ({ e: 180 - v.d, y: (180 - v.d) / 2, x: (180 + v.d) / 2 }),
      hint: '<p>$x + (x + @d) = 180$.</p>',
      explanation: '$2x + @d = 180$, $2x = @e$, $x = @y$. Larger $= @y° + @d° = @x°$.',
      check: v => v.x + v.y === 180 && v.x - v.y === v.d,
      slips: [[v => v.y, 'That is the smaller angle. Add the difference of $@d°$ to reach the larger one.']]
    },
    {
      question: 'A triangle has angles $x$, $@bx$, and $@cx$. Find $x$:',
      first: { b: 2, c: 3 },
      draw: r => { const [b, c] = r.pick([[2, 3], [3, 5], [2, 6], [3, 6], [4, 5], [2, 9], [3, 8], [4, 7], [5, 9], [6, 8], [2, 12], [4, 13], [7, 10]]); return { b, c }; },
      work: v => { const s = 1 + v.b + v.c; const x = 180 / s; return { s, x, p: v.b * x, q: v.c * x }; },
      hint: '<p>$x + @bx + @cx = 180$.</p>',
      explanation: '$@sx = 180$, $x = @x°$. The angles are $@x°$, $@p°$, and $@q°$.',
      check: v => v.x + v.p + v.q === 180,
      slips: [[v => 360 / v.s, 'You used $360°$. The three angles of a triangle add to $180°$.']]
    },
    {
      question: 'In a parallelogram, one angle is $@a°$. Find the adjacent angle:',
      first: { a: 65 },
      draw: r => ({ a: r.int(35, 145) }),
      work: v => ({ x: 180 - v.a }),
      when: v => v.a !== 90,
      explanation: 'Adjacent angles in a parallelogram are supplementary: $180° - @a° = @x°$.',
      check: v => v.a + v.x === 180,
      slips: [[v => v.a, 'Opposite angles are equal. Neighboring angles add to $180°$.']]
    },
    {
      question: 'Point B lies on a line between A and C. The distance from A to B is @a cm, and the distance from A to C is @c cm. How far is it from B to C, in cm?',
      first: { a: 7, x: 11 },
      draw: r => ({ a: r.int(3, 30), x: r.int(3, 30) }),
      work: v => ({ c: v.a + v.x }),
      when: v => v.a !== v.x,
      explanation: S`B splits the segment AC into two parts, so $BC = @c - @a = @x$ cm.`,
      slips: [[v => v.a + v.c, 'You added the two lengths. AC already contains AB, so subtract.']]
    },
    {
      question: 'Two complementary angles differ by $@d°$. Find the larger:',
      first: { d: 20 },
      draw: r => ({ d: 2 * r.int(2, 35) }),
      work: v => ({ s: 90 + v.d, x: 45 + v.d / 2 }),
      explanation: '$x + (x - @d) = 90$. $2x = @s$. $x = @x$.',
      slips: [[v => 45 - v.d / 2, 'That is the smaller angle. The question asks for the larger one.']]
    },
    {
      question: 'Two lines cross. One angle measures $(@ax)°$ and the angle vertically opposite measures $(@cx + @d)°$. How many degrees is each of these angles?',
      first: { c: 3, k: 2, t: 12 },
      draw: r => ({ c: r.int(2, 5), k: r.int(1, 4), t: r.int(6, 30) }),
      work: v => ({ a: v.c + v.k, d: v.k * v.t, x: (v.c + v.k) * v.t }),
      when: v => v.x < 175,
      explanation: S`Vertical angles are equal: $@ax = @cx + @d$, so $x = @t$ and each angle is $@a \cdot @t = @x°$.`,
      slips: [[v => v.t, 'That is the value of $x$. Put it back into $@ax$ to get the angle.']]
    },
    {
      question: S`A line crosses two parallel lines. Two alternate interior angles measure $(@ax + @b)^\circ$ and $(@cx + @d)^\circ$. What is $x$?`,
      first: { a: 5, c: 3, b: 10, x: 12 },
      draw: r => ({ a: r.int(3, 9), c: r.int(2, 6), b: r.int(1, 20), x: r.int(4, 20) }),
      work: v => ({ k: v.a - v.c, t: (v.a - v.c) * v.x, d: v.b + (v.a - v.c) * v.x, g: v.a * v.x + v.b }),
      when: v => v.k >= 2 && v.g >= 20 && v.g <= 160,
      explanation: S`The two angles are equal: $@ax + @b = @cx + @d$. This gives $@kx = @t$ and $x = @x$.`,
      slips: [
        [v => (180 - v.b - v.d) / (v.a + v.c), S`Alternate interior angles are equal. You let them add to $180^\circ$.`],
        [v => v.g, S`That is the size of each angle. The question asks for $x$.`]
      ]
    },
    {
      question: S`A robot walks along the edge of a regular polygon. At every corner it turns by $@t^\circ$. How many sides does the polygon have?`,
      first: { x: 9 },
      draw: r => ({ x: r.pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]) }),
      work: v => ({ t: 360 / v.x }),
      explanation: S`On one full round the robot turns by $360^\circ$ in total. So the number of corners is $\frac{360}{@t} = @x$, and there are as many sides.`,
      slips: [
        [v => 180 / v.t, S`The turns of a full round add to $360^\circ$.`],
        [v => 360 / (180 - v.t), 'You used the angle inside the polygon. The robot turns by the angle outside.']
      ]
    },
    {
      question: S`Number of diagonals in a convex $n$-gon: $\frac{n(n-3)}{2}$. For $n = @n$:`,
      first: { n: 6 },
      draw: r => ({ n: r.int(5, 16) }),
      work: v => ({ m: v.n - 3, p: v.n * (v.n - 3), x: v.n * (v.n - 3) / 2 }),
      explanation: S`$@n(@n-3)/2 = @n \times @m/2 = @x$.`,
      slips: [[v => v.p, 'You have $@p$ before the last step. Each diagonal is counted from both of its ends, so divide by $2$.']]
    },
    {
      question: S`Each interior angle of a regular polygon measures $@a^\circ$. How many sides does it have?`,
      first: { x: 10 },
      draw: r => ({ x: r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]) }),
      work: v => ({ t: 360 / v.x, a: 180 - 360 / v.x }),
      explanation: S`Each exterior angle measures $180 - @a = @t$ degrees. All exterior angles add to $360^\circ$, so there are $\frac{360}{@t} = @x$ sides.`,
      slips: [
        [v => 360 / v.a, 'You divided by the interior angle. The exterior angles add to a full turn.'],
        [v => v.t, S`That is the exterior angle. Divide $360^\circ$ by it.`]
      ]
    },
    {
      question: S`Three angles side by side form a straight line. Two of them measure $@a^\circ$ and $@b^\circ$. How large is the third, in degrees?`,
      first: { a: 48, b: 75 },
      draw: r => ({ a: r.int(15, 100), b: r.int(15, 100) }),
      work: v => ({ x: 180 - v.a - v.b }),
      when: v => v.x >= 12 && v.a !== v.b,
      explanation: S`A straight line has $180^\circ$, so the third angle is $180 - @a - @b = @x$ degrees.`,
      slips: [
        [v => 360 - v.a - v.b, S`That is for a full turn. A straight line has $180^\circ$.`],
        [v => v.a + v.b, 'That is the sum of the two known angles. Take it from the straight line.']
      ]
    },
    {
      question: S`Interior angle of a regular $n$-gon: $\frac{(n-2) \times 180}{n}$. For $n = @n$:`,
      first: { n: 8 },
      draw: r => ({ n: r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]) }),
      work: v => ({ m: v.n - 2, p: (v.n - 2) * 180, x: (v.n - 2) * 180 / v.n }),
      explanation: '$(@n-2)(180)/@n = @m(180)/@n = @x°$.',
      slips: [
        [v => 360 / v.n, 'That is one exterior angle. The interior angle is what remains of $180°$.'],
        [v => v.p, '$@p°$ is the sum of all the interior angles. Divide by $@n$ for one angle.']
      ]
    },
    {
      question: S`A line crosses two parallel lines and forms eight angles. Four of them measure $@a^\circ$. How large is each of the other four, in degrees?`,
      first: { a: 68 },
      draw: r => ({ a: r.int(15, 165) }),
      work: v => ({ x: 180 - v.a }),
      when: v => v.a !== 90 && v.a !== 45 && v.a !== 135,
      explanation: S`Angles next to each other form a straight line, so the others measure $180 - @a = @x$ degrees.`,
      slips: [
        [v => Math.abs(90 - v.a), S`Two neighbors form a straight line, so they add to $180^\circ$.`],
        [v => (360 - v.a) / 3, 'The angles come in only two sizes. Neighbors form a straight line.']
      ]
    },
    {
      question: S`Four rays start at the same point and form four angles around it. Three of the angles measure $@a^\circ$, $@b^\circ$, and $@c^\circ$. How large is the fourth, in degrees?`,
      first: { a: 85, b: 110, c: 70 },
      draw: r => ({ a: r.int(30, 130), b: r.int(30, 130), c: r.int(30, 130) }),
      work: v => ({ s: v.a + v.b + v.c, x: 360 - v.a - v.b - v.c }),
      when: v => v.x >= 20 && v.x <= 170,
      explanation: S`The three angles add to $@a + @b + @c = @s$. A full turn has $360^\circ$, so $360 - @s = @x$ degrees are left.`,
      slips: [[v => v.s, 'That is the sum of the three known angles. Take it from a full turn.']]
    },
    {
      question: S`A line crosses two parallel lines. The two angles between the parallels on the same side of the line measure $(@ax)^\circ$ and $(@bx + @c)^\circ$. What is $x$?`,
      first: { a: 4, b: 3, x: 22 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 6), x: r.int(8, 30) }),
      work: v => ({ s: v.a + v.b, c: 180 - (v.a + v.b) * v.x, d: (v.a + v.b) * v.x }),
      when: v => v.c >= 5 && v.a !== v.b,
      hint: S`<p>The two angles on the same side add to 180°.</p>`,
      explanation: S`These two angles add to $180^\circ$: $@ax + @bx + @c = 180$. This gives $@sx = @d$ and $x = @x$.`,
      slips: [
        [v => v.d, S`Divide by @s to finish.`],
        [v => 180 / v.s, S`Subtract the @c from $180$ before you divide.`]
      ]
    },
    {
      question: S`Angle AOC measures $@a^\circ$, and the ray OB lies inside it. Angle AOB is @k times as large as angle BOC. How large is angle AOB, in degrees?`,
      first: { p: 24, k: 3 },
      draw: r => ({ p: r.int(8, 40), k: r.int(2, 5) }),
      work: v => ({ m: v.k + 1, a: v.p * (v.k + 1), x: v.p * v.k }),
      when: v => v.a <= 170,
      explanation: S`The whole angle consists of $@k + 1 = @m$ equal parts of $\frac{@a}{@m} = @p$ degrees. Angle AOB has @k of them: $@k \cdot @p = @x$ degrees.`,
      slips: [
        [v => v.p, 'That is the smaller angle, BOC.'],
        [v => v.a / v.k, S`The whole angle has @m parts, because BOC is one part as well.`]
      ]
    },
    {
      question: 'M is the midpoint of the segment AB, and N is the midpoint of the segment MB. The distance from N to B is @a cm. How long is AB, in cm?',
      first: { a: 6 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ m: 2 * v.a, x: 4 * v.a }),
      explanation: S`$MB = 2 \cdot @a = @m$ cm, because N halves it. Then $AB = 2 \cdot @m = @x$ cm.`,
      slips: [
        [v => v.m, 'That is MB. AB is twice as long.'],
        [v => 3 * v.a, 'That is the distance from A to N. The segment AB reaches to B.']
      ]
    },
    {
      question: 'Interior angle sum: $(n-2) \\times 180$. For @w ($n=@n$):',
      first: { n: 5 },
      draw: r => ({ n: r.int(5, 12) }),
      work: v => ({ w: names[v.n], x: (v.n - 2) * 180 }),
      explanation: '$(@n-2)(180) = @x°$.',
      slips: [[v => v.n * 180, 'You multiplied $180$ by $@n$. Subtract $2$ from the number of sides first.']]
    },
    {
      question: 'You mark @n points, and no three of them lie on one line. How many different lines pass through two of the points?',
      first: { n: 7 },
      draw: r => ({ n: r.int(4, 25) }),
      work: v => ({ m: v.n - 1, p: v.n * (v.n - 1), x: v.n * (v.n - 1) / 2 }),
      explanation: S`Each of the @n points is joined to @m others. That counts every line twice, so there are $\frac{@n \cdot @m}{2} = @x$ lines.`,
      slips: [
        [v => v.p, 'You counted every line twice, once from each of its two points.'],
        [v => v.n, 'Every pair of points gives a line. Neighboring points are only some of the pairs.']
      ]
    },
    {
      question: 'What is the greatest number of regions into which @n straight lines can cut a plane?',
      first: { n: 5 },
      draw: r => ({ n: r.int(3, 15) }),
      work: v => ({ s: v.n * (v.n + 1) / 2, m: v.n + 1, x: 1 + v.n * (v.n + 1) / 2 }),
      explanation: S`The first line adds 1 region, the second adds 2, and so on, if every line crosses all earlier ones. The plane starts as 1 region, so there are $1 + \frac{@n \cdot @m}{2} = @x$.`,
      slips: [
        [v => 2 * v.n, 'That is right when all lines pass through one point. More crossing points give more regions.'],
        [v => 2 ** v.n, 'A new line cannot cut every region. It adds one region more than the number of lines it crosses.']
      ]
    },
    {
      question: S`Two supplementary angles are in the ratio $@p:@q$. How large is the smaller one, in degrees?`,
      first: { p: 2, q: 3 },
      draw: r => ({ p: r.int(1, 7), q: r.int(2, 11) }),
      work: v => ({ s: v.p + v.q, u: 180 / (v.p + v.q), x: 180 * v.p / (v.p + v.q) }),
      when: v => v.p < v.q && whole(v.u) && (v.p === 1 || v.q % v.p !== 0),
      explanation: S`Supplementary angles add to $180^\circ$. One part is $\frac{180}{@p + @q} = @u$ degrees, so the smaller angle has $@p \cdot @u = @x$ degrees.`,
      slips: [
        [v => 90 * v.p / v.s, S`Supplementary angles add to $180^\circ$. Complementary ones add to $90^\circ$.`],
        [v => v.q * v.u, 'That is the larger angle.']
      ]
    },
    {
      question: 'Through how many degrees does the hour hand of a clock turn in @h hours and @m minutes?',
      first: { h: 3, m: 20 },
      draw: r => ({ h: r.int(2, 11), m: 10 * r.int(1, 5) }),
      work: v => ({ a: 30 * v.h, b: v.m / 2, x: 30 * v.h + v.m / 2 }),
      hint: S`<p>The hour hand needs 12 hours for a full turn.</p>`,
      explanation: S`The hour hand turns by $\frac{360}{12} = 30$ degrees per hour and by half a degree per minute. In total that is $@h \cdot 30 + \frac{@m}{2} = @x$ degrees.`,
      slips: [
        [v => v.a, 'You left out the minutes. The hour hand moves all the time.'],
        [v => 6 * v.m, 'That is the turn of the minute hand in the extra minutes.']
      ]
    },
    {
      question: S`The supplement of an angle is what it lacks to $180^\circ$, and its complement is what it lacks to $90^\circ$. The supplement of one angle is @k times as large as its complement. How large is that angle, in degrees?`,
      first: { k: 4 },
      draw: r => ({ k: r.pick([3, 4, 5, 6, 7, 10, 11, 13, 16, 19]) }),
      work: v => ({ p: 90 * v.k, m: v.k - 1, d: 90 * v.k - 180, x: (90 * v.k - 180) / (v.k - 1) }),
      explanation: S`$180 - x = @k(90 - x)$ gives $180 - x = @p - @kx$. So $@mx = @d$, and $x = \frac{@d}{@m} = @x$ degrees.`,
      slips: [
        [v => 90 - v.x, 'That is the complement of the angle.'],
        [v => 180 - v.x, 'That is the supplement of the angle.']
      ]
    },
    {
      question: S`The interior angles of a polygon add to $@s^\circ$. How many sides does it have?`,
      first: { x: 9 },
      draw: r => ({ x: r.int(5, 30) }),
      work: v => ({ t: v.x - 2, s: 180 * (v.x - 2) }),
      hint: S`<p>A polygon with $n$ sides splits into $n - 2$ triangles.</p>`,
      explanation: S`Each triangle adds $180^\circ$, and $\frac{@s}{180} = @t$ triangles fit. The number of sides is two larger: $@t + 2 = @x$.`,
      slips: [
        [v => v.t, 'That is the number of triangles. A polygon has two more sides than triangles.'],
        [v => v.s / 360, S`The exterior angles add to $360^\circ$. The interior angles come from triangles of $180^\circ$.`]
      ]
    },
    {
      question: S`Four angles of a pentagon measure $@a^\circ$, $@b^\circ$, $@c^\circ$, and $@d^\circ$. How large is the fifth, in degrees?`,
      first: { a: 100, b: 120, c: 95, d: 115 },
      draw: r => ({ a: 5 * r.int(15, 29), b: 5 * r.int(15, 29), c: 5 * r.int(15, 29), d: 5 * r.int(15, 29) }),
      work: v => ({ s: v.a + v.b + v.c + v.d, x: 540 - v.a - v.b - v.c - v.d }),
      when: v => v.x >= 50 && v.x <= 160,
      explanation: S`The angles of a pentagon add to $3 \cdot 180 = 540$ degrees. The four known ones add to @s, so the fifth has $540 - @s = @x$ degrees.`,
      slips: [
        [v => 720 - v.s, 'You used the sum for a hexagon. A pentagon splits into three triangles.'],
        [v => v.s / 4, 'That is the average of the four angles. Use the sum of all five.']
      ]
    },
    {
      question: 'A convex polygon has @d diagonals. How many sides does it have?',
      first: { x: 9 },
      draw: r => ({ x: r.int(5, 25) }),
      work: v => ({ m: v.x - 3, d: v.x * (v.x - 3) / 2, t: v.x * (v.x - 3) }),
      hint: S`<p>Set $\frac{n(n - 3)}{2}$ equal to the number of diagonals.</p>`,
      explanation: S`$\frac{n(n - 3)}{2} = @d$ means $n(n - 3) = @t$. The numbers $@x$ and $@m$ differ by 3 and multiply to @t, so $n = @x$.`,
      check: v => v.x * (v.x - 3) / 2 === v.d,
      slips: [
        [v => v.m, S`That is $n - 3$, the number of diagonals from one corner.`],
        [v => Math.sqrt(2 * v.d), S`The two factors are different: $n$ and $n - 3$.`]
      ]
    },
    {
      question: S`What is the smaller angle, in degrees, between the hands of a clock at $@h{:}@m$?`,
      first: { h: 3, m: 40 },
      draw: r => ({ h: r.int(1, 11), m: r.pick([10, 12, 20, 24, 30, 36, 40, 48, 50]) }),
      work: v => {
        const a = 6 * v.m;
        const b = 30 * v.h + v.m / 2;
        const d = Math.abs(a - b);
        const x = Math.min(d, 360 - d);
        const big = Math.max(a, b);
        const small = Math.min(a, b);
        const e = d > 180 ? `$${big} - ${small} = ${d}$, and the smaller angle is $360 - ${d} = ${x}^\\circ$` : `the angle is $${big} - ${small} = ${x}^\\circ$`;
        const f = Math.abs(a - 30 * v.h);
        return { a, b, x, e, g: Math.min(f, 360 - f) };
      },
      when: v => v.x >= 10 && v.g !== v.x && v.g > 0,
      hint: S`<p>The hour hand moves $0.5^\circ$ each minute.</p>`,
      explanation: S`The minute hand is at $@a^\circ$ and the hour hand at $@b^\circ$, so @e. Keeping the hour hand at $@h$ would give $@g^\circ$.`,
      slips: [[v => v.g, 'The hour hand advances half a degree past $@h$ for each of the $@m$ minutes.']]
    },
    {
      question: S`A light ray hits a flat mirror at $@a^\circ$ to the normal. The reflected ray makes the same angle. What is the angle in degrees between the two rays?`,
      first: { a: 35 },
      draw: r => ({ a: r.int(15, 75) }),
      work: v => ({ x: 2 * v.a }),
      hint: '<p>The normal sits between the rays.</p>',
      explanation: S`The two angles of $@a^\circ$ on both sides of the normal add to $@a + @a = @x^\circ$.`,
      slips: [[v => 180 - 2 * v.a, 'You found the angle that is left beside the two rays. Add the two angles at the normal.']]
    },
    {
      question: S`A ship sails on a bearing of $@p^\circ$, measured clockwise from north. What bearing in degrees takes it straight back?`,
      first: { b: 70 },
      draw: r => ({ b: r.int(10, 350) }),
      work: v => ({ p: String(v.b).padStart(3, '0'), o: v.b < 180 ? '+' : '-', x: (v.b + 180) % 360 }),
      when: v => Math.abs(v.b - 180) > 5 && v.b !== 90 && v.b !== 270,
      hint: '<p>Turning back is a half turn.</p>',
      explanation: S`$@b @o 180 = @x^\circ$. The two north lines are parallel, and the path is a transversal.`,
      slips: [[v => 360 - v.b, S`You mirrored the bearing across north. Going back is a half turn from $@p^\circ$.`]]
    }
  ];

  numbers['geometry::triangles'] = [
    {
      question: 'A right triangle has legs $@p$ and $@q$. Find the hypotenuse:',
      first: { p: 8, q: 15, c: 17 },
      draw: r => triple(r, 52),
      work: v => ({ s: v.p * v.p, t: v.q * v.q, u: v.c * v.c, x: v.c }),
      explanation: '$@p^2 + @q^2 = @s + @t = @u = @x^2$. Pythagorean triple: $(@p, @q, @x)$.',
      check: v => v.x * v.x === v.p * v.p + v.q * v.q,
      slips: [[v => v.p + v.q, 'You added the legs. Square each leg, add the squares, then take the square root.']]
    },
    {
      question: 'A right triangle has hypotenuse $@c$ and one leg $@p$. The other leg is:',
      first: { p: 5, q: 12, c: 13 },
      draw: r => triple(r, 52),
      work: v => ({ s: v.p * v.p, u: v.c * v.c, t: v.q * v.q, x: v.q }),
      hint: '<p>$a^2 + @p^2 = @c^2$.</p>',
      explanation: '$a^2 = @u - @s = @t$, $a = @x$. Triple: $(@p, @x, @c)$.',
      slips: [[v => v.c - v.p, 'You subtracted the sides. Subtract their squares, then take the square root.']]
    },
    {
      question: 'Similar triangles have scale factor $@a:@b$. If the smaller perimeter is $@s$ cm, the larger perimeter is:',
      first: { a: 3, b: 5, k: 8 },
      draw: r => { const [a, b] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [4, 7], [5, 6], [5, 8]]); return { a, b, k: r.int(3, 12) }; },
      work: v => ({ s: v.a * v.k, x: v.b * v.k }),
      explanation: S`Perimeter scales linearly: $@s \times \frac{@b}{@a} = @x$ cm.`,
      slips: [[v => v.s + v.b - v.a, 'You added the difference of the ratio numbers. Similar figures grow by multiplication.']]
    },
    {
      question: 'A 45-45-90 triangle has hypotenuse $@h$. Give each leg as an exact value or a decimal to 2 places:',
      first: { k: 5 },
      draw: r => ({ k: r.int(2, 15) }),
      work: (v, w) => ({ h: 2 * v.k, x: w.round(v.k * Math.SQRT2, 2) }),
      accept: v => [String(v.x), `${v.k}√2`, `${v.k}sqrt(2)`, `${v.k}\\sqrt{2}`],
      explanation: S`In a 45-45-90 triangle, leg $= \frac{\text{hypotenuse}}{\sqrt{2}}$, so it is $\frac{@h}{\sqrt{2}} = @k\sqrt{2} \approx @x$.`,
      slips: [[v => v.k, 'Half of the hypotenuse is the rule for the short leg of a 30-60-90 triangle. Here divide $@h$ by the square root of $2$.']]
    },
    {
      question: 'If two angles of a triangle are $@a°$ and $@b°$, the third is:',
      first: { a: 50, b: 60 },
      draw: r => ({ a: r.int(25, 85), b: r.int(25, 85) }),
      work: v => ({ x: 180 - v.a - v.b }),
      explanation: '$180 - @a - @b = @x°$.',
      slips: [[v => v.a + v.b, 'That is the sum of the two known angles. Subtract it from $180°$.']]
    },
    {
      question: 'Hypotenuse of right triangle with legs @p and @q:',
      first: { p: 5, q: 12, c: 13 },
      draw: r => triple(r, 65),
      work: v => ({ s: v.p * v.p, t: v.q * v.q, u: v.c * v.c, x: v.c }),
      explanation: S`$\sqrt{@s + @t} = \sqrt{@u} = @x$.`,
      slips: [[v => v.u, '$@u$ is the square of the hypotenuse. Take the square root.']]
    },
    {
      question: 'Area of triangle with base @b and height @h:',
      first: { b: 10, h: 6 },
      draw: r => ({ b: r.int(4, 20), h: r.int(3, 16) }),
      work: v => ({ x: v.b * v.h / 2 }),
      when: v => whole(v.x),
      explanation: S`$A = \frac{1}{2}bh = \frac{1}{2}(@b)(@h) = @x$.`,
      slips: [[v => v.b * v.h, 'That is the area of the surrounding rectangle. A triangle takes half of it.']]
    },
    {
      question: 'In a 30-60-90 triangle with hypotenuse @h, the short side is:',
      first: { x: 5 },
      draw: r => ({ x: r.int(3, 30) }),
      work: v => ({ h: 2 * v.x }),
      explanation: 'Short side $=$ hypotenuse $/ 2$, and $@h / 2 = @x$.',
      slips: [[v => 2 * v.h, 'You doubled the hypotenuse. The short side is the smallest side, so divide by $2$.']]
    },
    {
      question: S`The two equal sides of an isosceles triangle meet at an angle of $@a^\circ$. How large is each of the other two angles, in degrees?`,
      first: { x: 70 },
      draw: r => ({ x: r.int(15, 85) }),
      work: v => ({ a: 180 - 2 * v.x, r: 2 * v.x }),
      when: v => v.x !== 60,
      explanation: S`The other two angles are equal and add to $180 - @a = @r$ degrees. Each of them has $\frac{@r}{2} = @x$ degrees.`,
      slips: [
        [v => v.r, 'That is the sum of both angles. Halve it.'],
        [v => v.a, 'The equal angles lie opposite the equal sides. The given angle lies between those sides.']
      ]
    },
    {
      question: 'A ladder of @c m leans against a vertical wall. Its foot stands @p m from the wall on level ground. How high does it reach, in meters?',
      first: { p: 3, q: 4, c: 5 },
      draw: r => { const t = triple(r, 26); return r.sign() > 0 ? t : { p: t.q, q: t.p, c: t.c }; },
      work: v => ({ s: v.c * v.c - v.p * v.p, x: v.q }),
      explanation: S`$h^2 = @c^2 - @p^2 = @s$, so $h = \sqrt{@s} = @x$ m.`,
      slips: [
        [v => Math.hypot(v.c, v.p), 'You added the squares. The ladder is the hypotenuse, so subtract.'],
        [v => v.c - v.p, 'Subtract the squares of the lengths, and then take the square root.']
      ]
    },
    {
      question: 'A triangle has sides of @a cm, @b cm, and @c cm. In a similar triangle the shortest side is @s cm long. How long is its longest side, in cm?',
      first: { a: 4, b: 6, c: 9, k: 3 },
      draw: r => ({ a: r.int(3, 8), b: r.int(5, 12), c: r.int(7, 15), k: r.int(2, 6) }),
      work: v => ({ s: v.a * v.k, x: v.c * v.k }),
      when: v => v.a < v.b && v.b < v.c && v.c < v.a + v.b,
      explanation: S`The factor is $\frac{@s}{@a} = @k$. Every side grows by it, so the longest side is $@k \cdot @c = @x$ cm.`,
      slips: [
        [v => v.c + v.s - v.a, 'Similar figures multiply every length by the same factor. You added the same number.'],
        [v => v.b * v.k, 'That is the middle side. The question asks for the longest one.']
      ]
    },
    {
      question: S`Triangles ABC and DEF are congruent, with the corners in this order. $AB = @ax - @b$ and $DE = @cx + @d$. How long is AB?`,
      first: { a: 5, c: 2, b: 4, y: 6 },
      draw: r => ({ a: r.int(3, 9), c: r.int(2, 6), b: r.int(1, 12), y: r.int(2, 12) }),
      work: v => ({ k: v.a - v.c, d: (v.a - v.c) * v.y - v.b, t: (v.a - v.c) * v.y, x: v.a * v.y - v.b }),
      when: v => v.k >= 2 && v.d >= 1 && v.x > 0,
      explanation: S`Congruent triangles match corner by corner, so $AB = DE$: $@ax - @b = @cx + @d$. This gives $@kx = @t$ and $x = @y$. The side is $@a \cdot @y - @b = @x$.`,
      slips: [
        [v => v.y, S`That is $x$. Put it into the expression for AB.`],
        [v => v.a * v.y, S`Subtract the @b as well.`]
      ]
    },
    {
      question: 'A median joins a corner of a triangle to the middle of the opposite side. One median is @m cm long. How far is the centroid, the point where all medians meet, from the corner, in cm?',
      first: { x: 10 },
      draw: r => ({ x: 2 * r.int(2, 30) }),
      work: v => ({ m: 1.5 * v.x, t: v.x / 2 }),
      hint: S`<p>The centroid divides each median in the ratio 2 to 1.</p>`,
      explanation: S`The centroid lies two thirds of the way from the corner: $\frac{2}{3} \cdot @m = @x$ cm.`,
      slips: [
        [v => v.t, 'That is the distance from the centroid to the side. The part at the corner is twice as long.'],
        [v => v.m / 2, 'The centroid divides each median in a 2 to 1 ratio, so it lies two thirds of the way from the corner.']
      ]
    },
    {
      question: 'An isosceles triangle has a perimeter of @P cm. Its base, the side that differs from the other two, is @b cm long. How long is each of the equal sides, in cm?',
      first: { b: 8, x: 13 },
      draw: r => ({ b: r.int(3, 24), x: r.int(4, 30) }),
      work: v => ({ P: v.b + 2 * v.x, r: 2 * v.x }),
      when: v => v.b < 2 * v.x && v.b !== v.x,
      explanation: S`Without the base, $@P - @b = @r$ cm are left for two equal sides. Each has $\frac{@r}{2} = @x$ cm.`,
      slips: [
        [v => v.r, 'That is the length of both equal sides together.'],
        [v => v.P / 2 - v.b, 'Subtract the base first, and halve what is left.']
      ]
    },
    {
      question: 'Two sides of an isosceles triangle measure @a cm and @b cm. What is its perimeter, in cm?',
      first: { a: 4, b: 9 },
      draw: r => ({ a: r.int(2, 12), b: r.int(5, 30) }),
      work: v => ({ d: 2 * v.a, x: v.a + 2 * v.b }),
      when: v => v.b >= 2 * v.a,
      explanation: S`Sides of @a, @a, and @b cm do not form a triangle, because $@a + @a = @d$ is not larger than @b. So the third side is @b cm, and the perimeter is $@a + @b + @b = @x$ cm.`,
      slips: [
        [v => 2 * v.a + v.b, S`Two sides of @a cm are too short to meet above a side of @b cm.`],
        [v => v.a + v.b, 'A triangle has three sides. One of the two lengths occurs twice.']
      ]
    },
    {
      question: S`One side of a triangle is extended. The exterior angle there measures $@e^\circ$. One of the two inside angles that are not next to it measures $@a^\circ$. How large is the other one, in degrees?`,
      first: { a: 45, x: 70 },
      draw: r => ({ a: r.int(20, 90), x: r.int(20, 90) }),
      work: v => ({ e: v.a + v.x, n: 180 - v.a - v.x }),
      when: v => v.e <= 160 && v.a !== v.x,
      explanation: S`The angle next to the exterior angle has $180 - @e = @n$ degrees. So the last angle has $180 - @n - @a = @x$ degrees, and that is also $@e - @a$.`,
      slips: [
        [v => v.n, 'That is the angle next to the exterior angle.'],
        [v => v.e + v.a, 'The exterior angle is the sum of both angles. Subtract the known one.']
      ]
    },
    {
      question: 'In triangle ABC, AB = @b cm, AC = @c cm, and BC = @a cm. The line that halves the angle at A meets BC at D. How long is BD, in cm?',
      first: { p: 2, q: 3, k: 5, m: 3 },
      draw: r => { const [p, q] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6], [3, 2], [4, 3], [5, 3], [5, 4]]); return { p, q, k: r.int(2, 5), m: r.int(2, 5) }; },
      work: v => ({ b: v.p * v.k, c: v.q * v.k, a: (v.p + v.q) * v.m, s: v.p + v.q, x: v.p * v.m }),
      when: v => v.a < v.b + v.c && v.a > Math.abs(v.b - v.c),
      explanation: S`BD and DC have the ratio $@b:@c$, or $@p:@q$ in lowest terms. So BD is $\frac{@p}{@s}$ of BC: $\frac{@p}{@s} \cdot @a = @x$ cm.`,
      check: v => v.b * (v.a - v.x) === v.c * v.x,
      slips: [
        [v => v.q * v.m, 'That is DC. The part next to AB belongs to AB in the ratio.'],
        [v => v.a / 2, 'The line halves the angle at A. It halves BC only when AB and AC are equal.']
      ]
    },
    {
      question: 'In triangle ABC, D is the midpoint of AB, and E is the midpoint of AC. The segment DE is @a cm long. How long is BC, in cm?',
      first: { a: 7 },
      draw: r => ({ a: r.int(3, 45) }),
      work: v => ({ x: 2 * v.a }),
      explanation: S`Triangle ADE is similar to ABC with the factor $\frac{1}{2}$. So BC is twice as long as DE: $2 \cdot @a = @x$ cm.`,
      slips: [[v => v.a / 2, 'You halved the length. The segment between the midpoints is the shorter one.']]
    },
    {
      question: 'A right triangle has legs of @p cm and @q cm. How long is the altitude to its hypotenuse, in cm? Give a fraction or a decimal.',
      first: { p: 3, q: 4, c: 5 },
      draw: r => triple(r, 50),
      work: (v, w) => ({ n: v.p * v.q, f: w.frac(v.p * v.q, v.c), x: v.p * v.q / v.c }),
      accept: (v, w) => [w.slash(v.p * v.q, v.c), String(w.round(v.x, 2))],
      explanation: S`The hypotenuse is $\sqrt{@p^2 + @q^2} = @c$. Twice the area is $@p \cdot @q = @c \cdot h$, so $h = @f$ cm.`,
      check: v => Math.abs(v.x * v.c - v.n) < 1e-9,
      slips: [
        [v => v.n / 2, 'That is the area of the triangle.'],
        [v => v.c / 2, 'That is half of the hypotenuse. The altitude follows from the area.']
      ]
    },
    {
      question: 'The diagonal of a square is @d cm long. What is the area of the square, in square centimeters?',
      first: { d: 10 },
      draw: r => ({ d: r.int(4, 40) }),
      work: v => ({ q: v.d * v.d, x: v.d * v.d / 2 }),
      explanation: S`For the side $s$ the Pythagorean theorem gives $s^2 + s^2 = @d^2 = @q$. The area is $s^2 = \frac{@q}{2} = @x$ square centimeters.`,
      slips: [
        [v => v.q, S`That is twice the area, because $s^2 + s^2$ equals the square of the diagonal.`],
        [v => v.d * v.d / 4, 'Halve the square of the diagonal. You divided by 4.']
      ]
    },
    {
      question: 'An equilateral triangle has sides of @s cm. How high is it, in cm? Round to two decimals.',
      first: { s: 6 },
      draw: r => ({ s: r.int(3, 30) }),
      work: (v, w) => ({ h: v.s / 2, d: w.round(v.s * v.s * 0.75, 2), x: w.round(v.s * Math.sqrt(3) / 2, 2) }),
      explanation: S`The height, half of the base, and one side form a right triangle: $h^2 = @s^2 - @h^2 = @d$. So $h = \sqrt{@d} \approx @x$ cm.`,
      slips: [
        [v => v.s * Math.sqrt(3), 'You used the whole base. The height cuts it in half.'],
        [v => v.s * Math.sqrt(5) / 2, 'You added the squares. The side of the triangle is the hypotenuse here.']
      ]
    },
    {
      question: S`A ramp is @c m long and rises at an angle of $30^\circ$ to the ground. How high is its upper end, in meters?`,
      first: { c: 14 },
      draw: r => ({ c: r.int(3, 60) }),
      work: v => ({ x: v.c / 2 }),
      hint: S`<p>The side opposite 30° is half of the hypotenuse.</p>`,
      explanation: S`The height lies opposite the $30^\circ$ angle, and the ramp is the hypotenuse. In this triangle the height is $\frac{@c}{2} = @x$ m.`,
      slips: [
        [v => v.c * Math.sqrt(3) / 2, 'That is the length along the ground.'],
        [v => 2 * v.c, 'The ramp is the longest side, so the height is shorter.']
      ]
    },
    {
      question: 'In triangle ABC, a line parallel to BC meets AB at D and AC at E. AD = @p cm, DB = @q cm, and AE = @s cm. How long is EC, in cm?',
      first: { a: 2, b: 3, k: 3, m: 4 },
      draw: r => ({ a: r.int(1, 6), b: r.int(1, 6), k: r.int(2, 5), m: r.int(2, 6) }),
      work: v => ({ p: v.a * v.k, q: v.b * v.k, s: v.a * v.m, x: v.b * v.m }),
      when: v => v.a !== v.b && v.k !== v.m,
      explanation: S`$\frac{EC}{AE} = \frac{DB}{AD}$, so $EC = @s \cdot \frac{@q}{@p} = @x$ cm.`,
      slips: [
        [v => v.s * v.p / v.q, 'You turned the ratio over. Compare the lower part with the upper part on both sides.'],
        [v => v.s + v.q - v.p, 'The two sides are divided in the same ratio. The differences are not equal.']
      ]
    },
    {
      question: S`The angles of a triangle are in the ratio $@p:@q:@s$. How large is the largest one, in degrees?`,
      first: { p: 2, q: 3, s: 4 },
      draw: r => ({ p: r.int(1, 5), q: r.int(2, 7), s: r.int(3, 11) }),
      work: v => ({ n: v.p + v.q + v.s, u: 180 / (v.p + v.q + v.s), x: 180 * v.s / (v.p + v.q + v.s) }),
      when: v => v.p < v.q && v.q < v.s && whole(v.u) && v.u > 1,
      explanation: S`The angles add to $180^\circ$, and there are $@p + @q + @s = @n$ equal parts. One part is $\frac{180}{@n} = @u$ degrees, so the largest angle has $@s \cdot @u = @x$ degrees.`,
      slips: [
        [v => v.u, 'That is one part. The largest angle has several parts.'],
        [v => 360 * v.s / v.n, S`The angles of a triangle add to $180^\circ$.`]
      ]
    },
    {
      question: S`The two shorter sides of a triangle are @a cm and @b cm. All its angles are smaller than $90^\circ$. What is the greatest whole number of centimeters that the longest side $c$ can have?`,
      first: { a: 7, b: 8 },
      draw: r => ({ a: r.int(4, 20), b: r.int(4, 20) }),
      work: (v, w) => { const s = v.a * v.a + v.b * v.b; return { s, d: w.round(Math.sqrt(s), 2), x: Math.floor(Math.sqrt(s)) }; },
      when: v => v.a < v.b && !whole(Math.sqrt(v.s)) && v.x >= v.b,
      hint: S`<p>At a right angle, $c^2$ equals $a^2 + b^2$.</p>`,
      explanation: S`The largest angle is smaller than $90^\circ$ only if $c^2 \lt @a^2 + @b^2 = @s$. Since $\sqrt{@s} \approx @d$, the greatest whole number is @x.`,
      check: v => v.x * v.x < v.s && (v.x + 1) ** 2 > v.s,
      slips: [
        [v => v.a + v.b - 1, S`That side fits a triangle, but its largest angle is wider than $90^\circ$.`],
        [v => v.x + 1, S`Its square is already larger than @s, so the largest angle is wider than $90^\circ$.`]
      ]
    },
    {
      question: 'The two legs of a right triangle are @p cm and @q cm long. What is its perimeter, in cm?',
      first: { p: 8, q: 15, c: 17 },
      draw: r => triple(r, 60),
      work: v => ({ s: v.p * v.p + v.q * v.q, x: v.p + v.q + v.c }),
      explanation: S`The hypotenuse is $\sqrt{@p^2 + @q^2} = \sqrt{@s} = @c$ cm. The perimeter is $@p + @q + @c = @x$ cm.`,
      slips: [
        [v => v.p + v.q, 'You left out the hypotenuse.'],
        [v => v.p * v.q / 2, 'That is the area. The perimeter is the sum of the sides.']
      ]
    },
    {
      question: 'Two ships leave a harbor at the same time. One sails north at @p km per hour, and the other sails east at @q km per hour. How far apart are they after @t hours, in km?',
      first: { p: 9, q: 12, c: 15, t: 2 },
      draw: r => { const [a, b, c] = r.pick(triples); const k = r.int(1, Math.floor(40 / c)); return r.sign() > 0 ? { p: a * k, q: b * k, c: c * k, t: r.int(2, 6) } : { p: b * k, q: a * k, c: c * k, t: r.int(2, 6) }; },
      work: v => ({ a: v.p * v.t, b: v.q * v.t, x: v.c * v.t }),
      explanation: S`After @t hours the ships are @a km north and @b km east of the harbor. The distance is $\sqrt{@a^2 + @b^2} = @x$ km.`,
      slips: [
        [v => (v.p + v.q) * v.t, 'You added the two paths. The straight line between the ships is shorter.'],
        [v => v.c, S`That is the distance after one hour.`]
      ]
    },
    {
      question: 'Two triangles are similar. Each side of the larger one is @k times as long as in the smaller one. The smaller one has an area of @a square centimeters. What is the area of the larger one, in square centimeters?',
      first: { k: 3, a: 14 },
      draw: r => ({ k: r.pick([2, 3, 4, 5, 6, 1.5, 2.5]), a: 4 * r.int(2, 15) }),
      work: v => ({ q: v.k * v.k, x: v.k * v.k * v.a }),
      explanation: S`The base and the height both grow by the factor @k. So the area grows by $@k \cdot @k = @q$, and $@q \cdot @a = @x$ square centimeters.`,
      slips: [
        [v => v.k * v.a, 'You used the factor once. The base and the height both grow.'],
        [v => v.a + v.q, 'The area is multiplied by the factor.']
      ]
    },
    {
      question: 'A triangle has an area of @K square centimeters and a base of @b cm. How high is it, in cm?',
      first: { b: 8, x: 9 },
      draw: r => ({ b: r.int(3, 24), x: r.int(3, 24) }),
      work: v => ({ K: v.b * v.x / 2, d: v.b * v.x }),
      explanation: S`$@K = \frac{1}{2} \cdot @b \cdot h$ gives $@bh = @d$, so $h = \frac{@d}{@b} = @x$ cm.`,
      slips: [
        [v => v.K / v.b, S`You forgot the factor $\frac{1}{2}$ of a triangle. Double the area first.`],
        [v => v.K * 2, 'That is base times height. Divide by the base.']
      ]
    },
    {
      question: S`A $@a$ m stick casts a $@b$ m shadow. At the same time a tree casts a $@t$ m shadow on level ground. How tall is the tree in meters?`,
      first: { a: 1.5, b: 2, k: 12 },
      draw: r => ({ a: r.pick([1, 1.5, 2]), b: r.pick([0.5, 1.5, 2, 2.5, 3]), k: r.int(3, 14) }),
      work: (v, w) => ({ t: w.round(v.b * v.k, 2), x: w.round(v.a * v.k, 2) }),
      when: v => v.a !== v.b && v.x >= 4 && v.x <= 30,
      hint: '<p>The sun makes similar right triangles.</p>',
      explanation: S`$\frac{h}{@t} = \frac{@a}{@b}$ gives $h = @x$ m.`,
      slips: [[(v, w) => w.round(v.t * v.b / v.a, 2), 'You turned the ratio upside down. Put height over shadow for the stick and for the tree.']]
    },
    {
      question: 'Two sides of a triangle are $@a$ and $@b$. How many whole-number lengths can the third side have?',
      first: { a: 4, d: 5 },
      draw: r => ({ a: r.int(3, 12), d: r.int(1, 9) }),
      work: v => ({ b: v.a + v.d, t: 2 * v.a + v.d, f: v.d + 1, g: 2 * v.a + v.d - 1, x: 2 * v.a - 1 }),
      hint: '<p>The third side is less than the sum and more than the difference.</p>',
      explanation: S`$@d < s < @t$ allows the lengths from $@f$ to $@g$, which are $@g - @f + 1 = @x$ values.`,
      slips: [[v => v.x + 2, 'You counted the two limits. A side of exactly $@d$ or $@t$ gives a flat triangle.']]
    },
    {
      question: 'Two similar triangular sails have areas $@a$ and $@b$ square meters. The shortest side of the smaller sail is $@s$ m. How long is the shortest side of the larger sail, in meters?',
      first: { p: 3, q: 4, k: 3, m: 2 },
      draw: r => { const [p, q] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6], [5, 7]]); return { p, q, k: r.int(2, 6), m: r.int(2, 3) }; },
      work: (v, w) => ({ a: v.k * v.p * v.p, b: v.k * v.q * v.q, s: v.p * v.m, x: v.q * v.m, f: w.frac(v.q * v.q, v.p * v.p), g: w.frac(v.q, v.p) }),
      when: v => v.k / (v.m * v.m) >= 0.4 && v.k / (v.m * v.m) <= 1.6,
      hint: '<p>The area ratio is the square of the side ratio.</p>',
      explanation: S`$\frac{@b}{@a} = @f$, so the side ratio is $@g$ and the side is $@s \cdot @g = @x$ m. Multiplying by $@f$ would use an area ratio on a length.`,
      slips: [[(v, w) => w.round(v.s * v.b / v.a, 2), 'You scaled the side by the ratio of the areas. Take the square root of that ratio first.']]
    },
    {
      question: 'A screen is $@w$ cm wide and $@h$ cm tall. What is the length of its diagonal in cm?',
      first: { w: 48, h: 20, x: 52 },
      draw: r => { const [a, b, c] = r.pick([[4, 3, 5], [12, 5, 13], [15, 8, 17], [24, 7, 25]]); const k = r.int(2, 16); return { w: a * k, h: b * k, x: c * k }; },
      work: v => ({ s: v.x * v.x }),
      when: v => v.w >= 20 && v.w <= 96,
      hint: '<p>The sides meet at a right angle.</p>',
      explanation: S`$\sqrt{@w^2 + @h^2} = \sqrt{@s} = @x$.`,
      slips: [[v => v.w + v.h, 'That is the path along two edges. The diagonal is the hypotenuse, so add the squares and take the root.']]
    }
  ];

  numbers['geometry::geometric-proof'] = [
    {
      question: S`Parallel lines are cut by a transversal. One same-side interior angle is $@a^\circ$. Find the other in degrees.`,
      first: { a: 112 },
      draw: r => ({ a: r.int(35, 145) }),
      work: v => ({ x: 180 - v.a }),
      when: v => v.a !== 90,
      explanation: S`Same-side interior angles add to $180^\circ$, so the other is $180 - @a = @x^\circ$.`,
      slips: [[v => v.a, 'Alternate interior angles are equal. Angles on the same side of the transversal add to a straight angle.']]
    },
    {
      question: S`In triangle $ABC$, $AB = AC$ and the angle at $A$ is $@a^\circ$. Find the angle at $B$ in degrees.`,
      first: { a: 40 },
      draw: r => ({ a: 2 * r.int(10, 70) }),
      work: v => ({ s: 180 - v.a, x: (180 - v.a) / 2 }),
      when: v => v.a !== 60,
      explanation: 'The base angles match and share $180 - @a = @s$ degrees, so each is $@s / 2 = @x$.',
      slips: [[v => v.s, '$@s$ degrees belong to the two base angles together. Split them equally.']]
    },
    {
      question: S`Two remote interior angles of a triangle measure $@a^\circ$ and $@b^\circ$. Find the exterior angle in degrees.`,
      first: { a: 35, b: 62 },
      draw: r => ({ a: r.int(25, 80), b: r.int(25, 80) }),
      work: v => ({ x: v.a + v.b }),
      explanation: S`An exterior angle equals the sum of the two remote interior angles: $@a + @b = @x^\circ$.`,
      slips: [[v => 180 - v.x, 'That is the third interior angle. The exterior angle sits beside it on a straight line.']]
    },
    {
      question: S`Corresponding angles on two lines measure $(@ax - @b)^\circ$ and $(@cx + @d)^\circ$. For which $x$ are the lines parallel?`,
      first: { c: 3, k: 2, x: 17, d: 26 },
      draw: r => ({ c: r.int(2, 5), k: r.int(2, 4), x: r.int(8, 25), d: r.int(3, 40) }),
      work: v => ({ a: v.c + v.k, b: v.k * v.x - v.d, m: v.c + v.k, s: v.k * v.x }),
      when: v => v.b >= 2 && v.c * v.x + v.d <= 170,
      explanation: 'The converse requires $@ax - @b = @cx + @d$, so $@kx = @s$ and $x = @x$.',
      slips: [
        [v => (v.d - v.b) / v.k, 'Move the constant $@b$ with care. Adding $@b$ to both sides puts $@d + @b$ on the right.']
      ]
    },
    {
      question: S`Triangle $PQR$ has angles of $@a^\circ$ at $P$ and $@a^\circ$ at $Q$. If $PR = @s$ cm, find $QR$ in cm.`,
      first: { a: 52, s: 9 },
      draw: r => ({ a: r.int(35, 75), s: r.int(4, 25) }),
      work: v => ({ x: v.s }),
      when: v => v.a !== 60,
      explanation: 'By the converse of the isosceles triangle theorem, sides opposite congruent angles are congruent, so $QR = @x$ cm.',
      check: v => v.x === v.s,
      slips: []
    },
    {
      question: S`Point $P$ lies between two parallel lines. Segments from $P$ to one point on each line make acute angles of $@a^\circ$ and $@b^\circ$ with those lines, both opening to the left. Find the angle at $P$ between the segments, in degrees.`,
      first: { a: 38, b: 47 },
      draw: r => ({ a: r.int(20, 70), b: r.int(20, 70) }),
      work: v => ({ x: v.a + v.b }),
      hint: '<p>Add a third parallel line through P.</p>',
      explanation: 'Draw the parallel through $P$. It splits the angle into two alternate interior angles: $@a + @b = @x$.',
      slips: [[v => 180 - v.x, 'The angle at $P$ is made of two alternate interior angles. Add them, with no subtraction from $180$.']]
    },
    {
      question: 'Triangle $ABC$ is congruent to triangle $DEF$ with that vertex order. $AB = 2y + @c$, $DE = @e$, and $BC = @ky$. Find $EF$.',
      first: { c: 1, y: 5, k: 3 },
      draw: r => ({ c: r.int(1, 9), y: r.int(3, 12), k: r.int(3, 5) }),
      work: v => ({ e: 2 * v.y + v.c, x: v.k * v.y }),
      explanation: '$AB$ matches $DE$, so $y = @y$. Then $EF = BC = @k \\cdot @y = @x$.',
      slips: [[v => v.y, 'That is the value of $y$. $EF$ matches $BC$, which is $@ky$.']]
    },
    {
      question: S`Find the error: a student says angle $B$ is $90^\circ$ "because it looks square". The givens are angle $A = @a^\circ$ and angle $C = @c^\circ$ in triangle $ABC$. Find the true measure of angle $B$ in degrees.`,
      first: { a: 34, x: 88 },
      draw: r => ({ a: r.int(25, 65), x: 90 + r.sign() * r.int(1, 6) }),
      work: v => ({ c: 180 - v.a - v.x }),
      explanation: S`The angle sum gives $180 - @a - @c = @x^\circ$. A drawing cannot distinguish $@x$ from $90$ reliably.`,
      slips: [[() => 90, 'The drawing is no proof. Use the two given angles and the angle sum.']]
    },
    {
      question: S`A zigzag runs from the top of two parallel lines to the bottom one, bending at $P$ and then at $Q$. Its acute angle with the top line is $@a^\circ$, the angle at $P$ is $@p^\circ$, and the angle at $Q$ is $@q^\circ$. The bends alternate direction. Find the acute angle with the bottom line in degrees.`,
      first: { a: 25, m: 35, x: 40 },
      draw: r => ({ a: r.int(15, 45), m: r.int(20, 50), x: r.int(20, 65) }),
      work: v => ({ p: v.a + v.m, q: v.m + v.x }),
      hint: '<p>Draw a parallel through each bend and label alternate angles.</p>',
      explanation: 'With parallels through each bend, the angles opening one way equal those opening the other: $@a + @q = @p + x$, so $x = @x$.',
      slips: [[v => v.q - v.p, 'You left out the angle of $@a$ degrees at the top line. It belongs to the same set as the angle at $Q$.']]
    }
  ];

  numbers['geometry::quadrilaterals-polygons'] = [
    {
      question: 'Find each exterior angle of a regular @n-gon, in degrees.',
      first: { n: 12 },
      draw: r => ({ n: r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45]) }),
      work: v => ({ x: 360 / v.n }),
      explanation: '$360 / @n = @x$.',
      slips: [[v => 180 - v.x, 'That is the interior angle. The exterior angles share one full turn.']]
    },
    {
      question: 'A trapezoid has bases @a and @b. Find the length of its midsegment.',
      first: { a: 9, x: 13 },
      draw: r => ({ a: r.int(3, 20), x: r.int(6, 30) }),
      work: v => ({ b: 2 * v.x - v.a }),
      when: v => v.x >= v.a + 2,
      explanation: 'The midsegment is the average of the bases: $(@a + @b) / 2 = @x$.',
      slips: [[v => v.a + v.b, 'You added the bases. The midsegment is their average.']]
    },
    {
      question: 'A kite has diagonals of length @a cm and @b cm that cross inside it. Find its area in square centimeters.',
      first: { a: 10, b: 16 },
      draw: r => ({ a: r.int(5, 20), b: r.int(6, 30) }),
      work: v => ({ x: v.a * v.b / 2 }),
      when: v => whole(v.x) && v.a !== v.b,
      explanation: 'Perpendicular diagonals give area $d_1 d_2 / 2$, so $@a \\cdot @b / 2 = @x$.',
      slips: [[v => v.a * v.b, 'That is the area of the rectangle around the kite. The kite fills half of it.']]
    },
    {
      question: 'A rhombus has diagonals @a and @b. Find its side length.',
      first: { p: 5, q: 12, c: 13 },
      draw: r => triple(r, 52),
      work: v => ({ a: 2 * v.p, b: 2 * v.q, x: v.c }),
      hint: '<p>Diagonals of a rhombus cross at right angles and bisect each other.</p>',
      explanation: S`The half-diagonals $@p$ and $@q$ are legs of a right triangle, so the side is $\sqrt{@p^2 + @q^2} = @x$.`,
      slips: [[v => 2 * v.x, 'You used the whole diagonals as legs. Each leg is half of a diagonal.']]
    },
    {
      question: S`Five angles of a hexagon measure $@a^\circ$, $@b^\circ$, $@c^\circ$, $@d^\circ$, and $@e^\circ$. Find the sixth, in degrees.`,
      first: { a: 100, b: 110, c: 120, d: 130, e: 140 },
      draw: r => ({ a: 5 * r.int(19, 30), b: 5 * r.int(19, 30), c: 5 * r.int(20, 31), d: 5 * r.int(20, 31), e: 5 * r.int(22, 32) }),
      work: v => ({ s: v.a + v.b + v.c + v.d + v.e, x: 720 - v.a - v.b - v.c - v.d - v.e }),
      when: v => v.x >= 60 && v.x <= 170,
      explanation: 'The six angles add to $720^\\circ$, so the sixth is $720 - @s = @x$.',
      slips: [[(v, w) => w.round(v.s / 5, 2), 'You averaged the five angles. The six angles can differ, so subtract the five from the sum for a hexagon.']]
    },
    {
      question: 'A regular polygon has @d diagonals. How many sides does it have?',
      first: { x: 12 },
      draw: r => ({ x: r.int(6, 24) }),
      work: v => ({ d: v.x * (v.x - 3) / 2, e: v.x * (v.x - 3) }),
      explanation: '$n(n-3)/2 = @d$ gives $n^2 - 3n - @e = 0$, so $n = @x$.',
      slips: [[v => v.x - 3, 'That is the number of diagonals from one vertex. The number of sides is $3$ more.']]
    },
    {
      question: 'A garden frame should be a rectangle @a m by @b m. Opposite sides already match. What diagonal length in meters confirms the corners are square?',
      first: { p: 3, q: 4, c: 5, k: 2 },
      draw: r => { const [p, q, c] = r.pick(triples.slice(0, 3)); return { p, q, c, k: r.int(1, 5) }; },
      work: v => ({ a: v.p * v.k, b: v.q * v.k, x: v.c * v.k, s: v.p * v.p * v.k * v.k, t: v.q * v.q * v.k * v.k }),
      when: v => v.b <= 30,
      explanation: S`Matching opposite sides give a parallelogram. It is a rectangle when a diagonal equals $\sqrt{@s + @t} = @x$, by the converse of the Pythagorean theorem.`,
      slips: [[v => v.a + v.b, 'You added two sides. The diagonal of a right corner follows the Pythagorean theorem.']]
    },
    {
      question: 'The interior angle of a regular polygon is @k times its exterior angle. How many sides does it have?',
      first: { k: 8 },
      draw: r => ({ k: r.pick([2, 3, 4, 5, 8, 9, 11, 14, 17, 19]) }),
      work: v => ({ m: v.k + 1, e: 180 / (v.k + 1), x: 2 * v.k + 2 }),
      explanation: 'With exterior angle $e$, $@me = 180$, so $e = @e$ and $n = 360 / @e = @x$.',
      slips: [[v => v.e, '$@e$ degrees is the exterior angle. Divide a full turn by it to count the sides.']]
    },
    {
      question: 'Parallelogram $PQRS$ has $P(@a,@b)$, $Q(@c,@d)$, $R(@e,@f)$. Find the $y$-coordinate of $S$.',
      first: { a: 1, b: 2, g: 5, h: 1, i: 2, j: 4 },
      draw: r => ({ a: r.int(1, 5), b: r.int(1, 6), g: r.int(3, 7), h: r.int(1, 3), i: r.int(1, 3), j: r.int(2, 6) }),
      work: v => ({ c: v.a + v.g, d: v.b + v.h, e: v.a + v.g + v.i, f: v.b + v.h + v.j, s: v.a + v.i, x: v.b + v.j }),
      when: v => v.g * v.j !== v.h * v.i && v.s !== v.x,
      hint: '<p>Use the common midpoint of the diagonals.</p>',
      explanation: 'Diagonals share a midpoint, so $S = P + R - Q = (@s, @x)$, with $@b + @f - @d = @x$.',
      slips: [[v => v.s, 'That is the $x$-coordinate of $S$. The question asks for $y$.']]
    },
    {
      question: 'An isosceles trapezoid has bases @a and @b and slanted sides @s. Find its area.',
      first: { a: 6, o: 5, h: 12, s: 13 },
      draw: r => { const [o, h, s] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 5, 13], [8, 15, 17]]); return { a: r.int(3, 14), o, h, s }; },
      work: v => ({ b: v.a + 2 * v.o, m: v.a + v.o, t: v.s * v.s, u: v.o * v.o, x: (v.a + v.o) * v.h }),
      explanation: S`Each overhang is $@o$, so the height is $\sqrt{@t - @u} = @h$. The area is $@m \cdot @h = @x$.`,
      slips: [[v => v.m * v.s, 'You used the slanted side as the height. Find the height with the right triangle at one end.']]
    }
  ];

  numbers['geometry::circles'] = [
    {
      question: 'The circumference of a circle with radius $@r$ is:',
      first: { r: 5 },
      draw: r => ({ r: r.int(2, 20) }),
      work: (v, w) => ({ x: 2 * v.r, y: w.round(2 * v.r * Math.PI, 2) }),
      accept: (v, w) => pi(w, v.x),
      explanation: S`$C = 2\pi(@r) = @x\pi \approx @y$.`,
      check: v => Math.abs(v.y - 2 * Math.PI * v.r) < 0.006,
      slips: [[(v, w) => `${w.lead(v.r * v.r)}pi`, 'That is the area. The distance around the circle is two times pi times the radius.']]
    },
    {
      question: 'The area of a circle with diameter $@d$:',
      first: { r: 6 },
      draw: r => ({ r: r.int(2, 15) }),
      work: (v, w) => ({ d: 2 * v.r, x: v.r * v.r, y: w.round(v.r * v.r * Math.PI, 2) }),
      accept: (v, w) => pi(w, v.x),
      explanation: S`$r = @r$. $A = \pi(@r)^2 = @x\pi \approx @y$.`,
      check: v => v.x === (v.d / 2) ** 2,
      slips: [[v => `${v.d * v.d}pi`, 'You squared the diameter. Halve $@d$ to get the radius first.']]
    },
    {
      question: 'An arc subtends $@a°$ in a circle of radius $@r$. Arc length (exact):',
      first: { a: 60, k: 3 },
      draw: r => ({ a: r.pick([30, 45, 60, 90, 120, 135, 150]), k: r.int(2, 12) }),
      work: v => ({ r: 180 * v.k / v.a, x: v.k }),
      when: v => whole(v.r) && v.r >= 3 && v.r <= 36,
      accept: v => [`${v.x}π`, `${v.x}pi`],
      hint: S`<p>$s = r\theta$ with $\theta$ in radians.</p>`,
      explanation: S`The arc is $\frac{@a}{360}$ of the circle, so $s = \frac{@a}{360} \cdot 2\pi(@r) = @x\pi$.`,
      check: v => Math.abs(v.r * v.a * Math.PI / 180 - v.x * Math.PI) < 1e-9,
      slips: [[v => `${2 * v.r}pi`, 'That is the whole circumference. Take only the share of $@a$ degrees out of $360$.']]
    },
    {
      question: S`A sector has area $@k\pi$ cm² and radius $@r$ cm. Central angle in degrees:`,
      first: { x: 180, r: 10 },
      draw: r => ({ x: r.pick([45, 60, 72, 90, 120, 135, 180, 240, 270]), r: r.int(3, 20) }),
      work: v => ({ s: v.r * v.r, k: v.x * v.r * v.r / 360 }),
      when: v => whole(v.k) && v.k >= 2,
      explanation: S`$A = \frac{\theta}{360} \cdot \pi r^2$. The full circle has area $@s\pi$, so the angle is $\frac{@k}{@s} \cdot 360 = @x°$.`,
      slips: [[v => v.x / 2, 'The full circle has area pi times the radius squared. Compare the sector with all of it.']]
    },
    {
      question: S`A round table has a circumference of $@c\pi$ cm. What is its radius, in cm?`,
      first: { x: 45 },
      draw: r => ({ x: r.int(12, 95) }),
      work: v => ({ c: 2 * v.x }),
      explanation: S`The circumference is $\pi$ times the diameter, so the diameter is @c cm. The radius is half of it: $\frac{@c}{2} = @x$ cm.`,
      slips: [
        [v => v.c, 'That is the diameter. The radius is half as long.'],
        [v => 2 * v.c, 'You doubled the diameter. The radius is half of it.']
      ]
    },
    {
      question: S`The points A, B, and C lie on a circle with the center O, and C lies on the longer arc between A and B. Angle AOB measures $@a^\circ$. How large is angle ACB, in degrees?`,
      first: { x: 52 },
      draw: r => ({ x: r.int(15, 85) }),
      work: v => ({ a: 2 * v.x }),
      explanation: S`Both angles stand over the same arc from A to B. The angle on the circle is half of the angle at the center: $\frac{@a}{2} = @x$ degrees.`,
      slips: [
        [v => v.a, 'C lies on the circle, so the angle there is smaller than the angle at the center.'],
        [v => 180 - v.x, 'That is the angle at a point on the shorter arc.']
      ]
    },
    {
      question: 'A point P lies @c cm from the center of a circle with a radius of @p cm. A line through P touches the circle at T. How far is it from P to T, in cm?',
      first: { p: 5, q: 12, c: 13 },
      draw: r => { const t = triple(r, 65); return r.sign() > 0 ? t : { p: t.q, q: t.p, c: t.c }; },
      work: v => ({ s: v.c * v.c - v.p * v.p, x: v.q }),
      explanation: S`The center, T, and P form a right triangle with the right angle at T. So $PT = \sqrt{@c^2 - @p^2} = \sqrt{@s} = @x$ cm.`,
      slips: [
        [v => v.c - v.p, 'That is the shortest way from P to the circle. The way to T is longer.'],
        [v => Math.hypot(v.c, v.p), 'You added the squares. The line from P to the center is the hypotenuse, so subtract.']
      ]
    },
    {
      question: 'A flat metal ring has an outer radius of @a cm and an inner radius of @b cm. What is its area, in square centimeters? Give the answer with π.',
      first: { a: 9, b: 7 },
      draw: r => ({ a: r.int(4, 15), b: r.int(2, 12) }),
      work: v => ({ s: v.a * v.a, t: v.b * v.b, x: v.a * v.a - v.b * v.b }),
      when: v => v.a > v.b,
      accept: (v, w) => pi(w, v.x),
      explanation: S`The ring is the large circle without the small one: $@s\pi - @t\pi = @x\pi$ square centimeters.`,
      check: v => v.s - v.t === v.x,
      slips: [
        [(v, w) => `${w.lead((v.a - v.b) ** 2)}pi`, 'Square each radius first, and then subtract. You squared the difference.'],
        [v => `${v.s + v.t}pi`, 'The ring has a hole. Subtract its area.']
      ]
    },
    {
      question: 'A circle has a radius of @c cm. One of its chords lies @p cm away from the center. How long is this chord, in cm?',
      first: { p: 3, q: 4, c: 5 },
      draw: r => { const t = triple(r, 50); return r.sign() > 0 ? t : { p: t.q, q: t.p, c: t.c }; },
      work: v => ({ s: v.c * v.c - v.p * v.p, x: 2 * v.q }),
      explanation: S`Half of the chord, the distance, and the radius form a right triangle. Half of the chord is $\sqrt{@c^2 - @p^2} = \sqrt{@s} = @q$ cm, so the chord is $2 \cdot @q = @x$ cm long.`,
      slips: [
        [v => v.q, 'That is half of the chord.'],
        [v => 2 * v.c, 'That is the diameter. Only a chord through the center is that long.']
      ]
    },
    {
      question: 'Circumference of circle with diameter @d:',
      first: { d: 10 },
      draw: r => ({ d: r.int(3, 40) }),
      work: (v, w) => ({ x: v.d }),
      accept: (v, w) => [`${v.d}pi`, `${v.d}π`, String(w.round(v.d * Math.PI, 2)), String(w.round(v.d * Math.PI, 1))],
      explanation: S`$C = \pi d = @d\pi$.`,
      check: v => v.x === v.d,
      slips: [[v => `${2 * v.d}pi`, 'You doubled the diameter. The diameter already equals two radii.']]
    },
    {
      question: 'Two chords AB and CD of a circle cross at P. AP = @a cm, PB = @b cm, and CP = @c cm. How long is PD, in cm?',
      first: { a: 6, b: 8, c: 4 },
      draw: r => ({ a: r.int(2, 15), b: r.int(2, 15), c: r.int(2, 15) }),
      work: v => ({ p: v.a * v.b, x: v.a * v.b / v.c }),
      when: v => whole(v.x) && v.x >= 2 && v.x <= 40 && new Set([v.a, v.b, v.c, v.x]).size === 4 && v.a + v.b > v.c,
      explanation: S`$AP \cdot PB = CP \cdot PD$ gives $@p = @c \cdot PD$. So $PD = \frac{@p}{@c} = @x$ cm.`,
      slips: [
        [v => v.a + v.b - v.c, 'The products of the two parts are equal. You used their sums.'],
        [v => v.a * v.c / v.b, 'Multiply the two parts of the same chord first.']
      ]
    },
    {
      question: 'From a point P outside a circle, one line touches the circle at T. Another line crosses it at A and then at B. PA = @a cm and AB = @b cm. How long is PT, in cm?',
      first: { k: 1, m: 2, n: 3 },
      draw: r => ({ k: r.int(1, 5), m: r.int(1, 4), n: r.int(2, 6) }),
      work: v => ({ a: v.k * v.m * v.m, c: v.k * v.n * v.n, b: v.k * (v.n * v.n - v.m * v.m), p: (v.k * v.m * v.n) ** 2, x: v.k * v.m * v.n }),
      when: v => v.m < v.n && v.a >= 2 && v.c <= 80,
      explanation: S`$PB = @a + @b = @c$ cm. Then $PT^2 = PA \cdot PB = @a \cdot @c = @p$, so $PT = \sqrt{@p} = @x$ cm.`,
      slips: [
        [v => Math.sqrt(v.a * v.b), 'The second factor is PB, the whole way from P to B.'],
        [v => v.p, 'That is the square of PT. Take the square root.']
      ]
    },
    {
      question: 'The corners A, B, C, and D of a quadrilateral lie on a circle, in this order. Angle A is @k times as large as angle C. How large is angle A, in degrees?',
      first: { k: 3 },
      draw: r => ({ k: r.pick([2, 3, 4, 5, 8, 9, 11, 14, 17]) }),
      work: v => ({ m: v.k + 1, c: 180 / (v.k + 1), x: 180 * v.k / (v.k + 1) }),
      hint: S`<p>Opposite angles of a quadrilateral on a circle add to 180°.</p>`,
      explanation: S`Angles A and C lie opposite each other and add to $180^\circ$. These are $@k + 1 = @m$ equal parts of $\frac{180}{@m} = @c$ degrees. Angle A has $@k \cdot @c = @x$ degrees.`,
      slips: [
        [v => v.c, 'That is angle C, the smaller one.'],
        [v => 180 / v.k, 'Angle C is a part as well. Both angles together have one part more.']
      ]
    },
    {
      question: 'Area of circle with radius @r:',
      first: { r: 7 },
      draw: r => ({ r: r.int(3, 20) }),
      work: v => ({ x: v.r * v.r }),
      accept: (v, w) => pi(w, v.x),
      explanation: S`$A = \pi r^2 = @x\pi$.`,
      check: v => v.x === v.r ** 2,
      slips: [[v => `${2 * v.r}pi`, 'That is the circumference. The area squares the radius.']]
    },
    {
      question: S`Two lines from a point P touch a circle with the center O at the points A and B. Angle APB measures $@a^\circ$. How large is angle OAB, in degrees?`,
      first: { x: 28 },
      draw: r => ({ x: r.int(10, 80) }),
      work: v => ({ a: 2 * v.x, o: 180 - 2 * v.x }),
      when: v => v.x !== 45 && v.x !== 60,
      explanation: S`The quadrilateral OAPB has right angles at A and B, so angle AOB has $180 - @a = @o$ degrees. The triangle OAB has two equal sides, so angle OAB has $\frac{180 - @o}{2} = @x$ degrees.`,
      slips: [
        [v => v.o, 'That is angle AOB at the center. The other two angles of the triangle OAB are equal.'],
        [v => 90 - v.x, 'That is angle PAB. Angle OAB is the rest of the right angle at A.']
      ]
    },
    {
      question: S`Sector area: $A = \frac{1}{2}r^2\theta$ (radians). If $r = @r, \theta = \pi/@n$:`,
      first: { r: 4, n: 3 },
      draw: r => ({ r: r.int(2, 12), n: r.pick([2, 3, 4, 6]) }),
      work: (v, w) => ({ s: v.r * v.r, f: w.frac(v.r * v.r, 2 * v.n) }),
      when: v => v.s !== 2 * v.n,
      accept: (v, w) => pi(w, v.s, 2 * v.n),
      explanation: S`$\frac{1}{2}(@s)(\pi/@n) = @f\pi$.`,
      check: v => Math.abs(0.5 * v.r ** 2 * Math.PI / v.n - v.s * Math.PI / (2 * v.n)) < 1e-9,
      slips: [[(v, w) => pi(w, v.s, v.n)[1], 'The formula begins with one half. Apply it to the product.']]
    },
    {
      question: 'A round pizza has a diameter of @d cm and is cut into @n equal slices. How long is the curved edge of one slice, in cm? Give the answer with π.',
      first: { n: 8, k: 4 },
      draw: r => ({ n: r.pick([4, 5, 6, 8, 10, 12]), k: r.int(2, 9) }),
      work: v => ({ d: v.n * v.k }),
      when: v => v.d >= 20 && v.d <= 50,
      accept: (v, w) => pi(w, v.k),
      explanation: S`The whole edge is $@d\pi$ cm long. One slice has $\frac{@d\pi}{@n} = @k\pi$ cm of it.`,
      check: v => v.d / v.n === v.k,
      slips: [
        [v => `${v.d}pi`, 'That is the edge of the whole pizza.'],
        [v => `${v.k === 2 ? '' : v.k / 2}pi`, 'You used the radius. The circumference is π times the diameter.']
      ]
    },
    {
      question: S`Two points divide a circle into two arcs. The shorter one has an angle of $@a^\circ$ at the center. How large is the angle of the longer one, in degrees?`,
      first: { a: 130 },
      draw: r => ({ a: r.int(20, 170) }),
      work: v => ({ x: 360 - v.a }),
      explanation: S`A full circle has $360^\circ$, so the longer arc has $360 - @a = @x$ degrees.`,
      slips: [[v => 180 - v.a, S`That completes a half circle. Both arcs together have $360^\circ$.`]]
    },
    {
      question: 'AB is a diameter of a circle, and C is another point on the circle. AC = @p cm and BC = @q cm. How long is the radius, in cm?',
      first: { p: 6, q: 8, c: 10 },
      draw: r => triple(r, 60),
      work: v => ({ s: v.p * v.p + v.q * v.q, x: v.c / 2 }),
      explanation: S`Angle ACB is a right angle, because AB is a diameter. So $AB = \sqrt{@p^2 + @q^2} = \sqrt{@s} = @c$ cm, and the radius is $\frac{@c}{2} = @x$ cm.`,
      slips: [
        [v => v.c, 'That is the diameter. Halve it.'],
        [v => (v.p + v.q) / 2, 'You added the two chords. Use the Pythagorean theorem in the triangle ABC.']
      ]
    },
    {
      question: 'You make the radius of a circle @k times as long. How many times as large does its area become?',
      first: { k: 3 },
      draw: r => ({ k: r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 1.5, 2.5]) }),
      work: v => ({ x: v.k * v.k }),
      explanation: S`The area is $\pi \cdot r \cdot r$, and both radii grow by the factor @k. So the area grows by the factor $@k \cdot @k = @x$.`,
      slips: [
        [v => v.k, 'That is the factor for the circumference. The area contains the radius twice.'],
        [v => 2 * v.k, 'You doubled the factor. Multiply it by itself.']
      ]
    },
    {
      question: S`A circle has a radius of @r cm. The two radii to the ends of a chord form an angle of $90^\circ$. The chord cuts a small piece off the circle. What is the area of this piece, in square centimeters? Round to one decimal.`,
      first: { r: 6 },
      draw: r => ({ r: r.int(3, 12) }),
      work: (v, w) => ({ q: w.round(v.r * v.r * Math.PI / 4, 2), t: v.r * v.r / 2, x: w.round(v.r * v.r * (Math.PI / 4 - 0.5), 1) }),
      explanation: S`The sector is a quarter of the circle: $\frac{\pi \cdot @r^2}{4} \approx @q$. The right triangle in it has the area $\frac{@r \cdot @r}{2} = @t$. So the piece has $@q - @t \approx @x$ square centimeters.`,
      slips: [
        [v => v.q, 'That is the whole sector. Take the triangle away.'],
        [v => v.t, 'That is the triangle. The piece lies between the chord and the arc.']
      ]
    },
    {
      question: S`A line touches a circle with the center O at the point T. P is another point on the line, and angle TOP measures $@a^\circ$. How large is angle OPT, in degrees?`,
      first: { a: 35 },
      draw: r => ({ a: r.int(10, 80) }),
      work: v => ({ x: 90 - v.a }),
      when: v => v.a !== 45,
      explanation: S`The triangle OTP has a right angle at T. Its other two angles add to $90^\circ$, so angle OPT has $90 - @a = @x$ degrees.`,
      slips: [
        [v => 180 - v.a, 'Take away the right angle at T as well.'],
        [v => v.a, S`That is angle TOP. It adds to $90^\circ$ with angle OPT.`]
      ]
    },
    {
      question: 'Two lines from a point P cross a circle. The first one meets it at A and then at B, with PA = @a cm and PB = @b cm. The second one meets it at C and then at D, with PC = @c cm. How long is CD, in cm?',
      first: { a: 4, b: 15, c: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(5, 30), c: r.int(2, 12) }),
      work: v => ({ p: v.a * v.b, d: v.a * v.b / v.c, x: v.a * v.b / v.c - v.c }),
      when: v => v.a < v.b && v.a !== v.c && whole(v.d) && v.x >= 2 && v.d <= 40,
      explanation: S`$PC \cdot PD = PA \cdot PB = @a \cdot @b = @p$, so $PD = \frac{@p}{@c} = @d$ cm. Then $CD = @d - @c = @x$ cm.`,
      slips: [
        [v => v.d, 'That is PD, measured from P. Take PC away.'],
        [v => v.b - v.a, 'That is AB. The two chords can have different lengths.']
      ]
    },
    {
      question: 'Diameter of a circle with radius @r:',
      first: { r: 5 },
      draw: r => ({ r: r.int(3, 40) }),
      work: v => ({ x: 2 * v.r }),
      explanation: S`$d = 2r = 2 \cdot @r = @x$.`,
      slips: [[v => v.r / 2, 'You halved the radius. The diameter is made of two radii.']]
    },
    {
      question: 'All four corners of a square lie on a circle with a radius of @r cm. What is the area of the square, in square centimeters?',
      first: { r: 5 },
      draw: r => ({ r: r.int(3, 20) }),
      work: v => ({ d: 2 * v.r, q: 4 * v.r * v.r, x: 2 * v.r * v.r }),
      explanation: S`The diagonal of the square is a diameter, so it is $2 \cdot @r = @d$ cm long. With the side $s$, the Pythagorean theorem gives $s^2 + s^2 = @d^2 = @q$. The area is $s^2 = \frac{@q}{2} = @x$ square centimeters.`,
      slips: [
        [v => v.q, 'That is the square around the circle. The square inside has the diameter as its diagonal.'],
        [v => v.r * v.r, 'You used the radius as the side. The side is longer than the radius.']
      ]
    },
    {
      question: 'A pendulum is @l cm long and swings through an angle of @t radians. How long is the path of its tip, in cm?',
      first: { l: 80, t: 0.6 },
      draw: r => ({ l: 10 * r.int(2, 15), t: r.int(2, 14) / 10 }),
      work: (v, w) => ({ x: w.round(v.l * v.t, 2) }),
      when: v => v.t !== 1,
      explanation: S`The path is an arc with a radius of @l cm. Its length is $r\theta = @l \cdot @t = @x$ cm.`,
      slips: [
        [v => v.l * v.l * v.t / 2, 'That is the area of the sector. The path is a length.'],
        [v => v.l * v.t * Math.PI / 180, 'The angle is already in radians. You changed it as if it were in degrees.']
      ]
    },
    {
      question: 'Two wheels with radii of @a cm and @b cm stand on a flat floor and touch each other. How far apart are the two points where they touch the floor, in cm?',
      first: { k: 1, m: 2, n: 3 },
      draw: r => ({ k: r.int(1, 6), m: r.int(1, 4), n: r.int(2, 5) }),
      work: v => { const a = v.k * v.m * v.m, b = v.k * v.n * v.n; return { a, b, s: a + b, d: b - a, p: 4 * a * b, x: 2 * v.k * v.m * v.n }; },
      when: v => v.m < v.n && v.a >= 3 && v.b <= 60,
      explanation: S`The centers are $@a + @b = @s$ cm apart, and one lies $@b - @a = @d$ cm higher than the other. So the distance along the floor is $\sqrt{@s^2 - @d^2} = \sqrt{@p} = @x$ cm.`,
      slips: [
        [v => v.s, 'That is the distance between the centers. The line between them is slanted.'],
        [v => Math.hypot(v.s, v.d), 'The line between the centers is the hypotenuse. Subtract the squares.']
      ]
    },
    {
      question: S`A circle has an area of $@s\pi$ square centimeters. How long is its circumference, in cm? Give the answer with π.`,
      first: { r: 6 },
      draw: r => ({ r: r.int(3, 20) }),
      work: v => ({ s: v.r * v.r, x: 2 * v.r }),
      accept: (v, w) => pi(w, v.x),
      explanation: S`$\pi r^2 = @s\pi$ gives $r = \sqrt{@s} = @r$ cm. The circumference is $2\pi \cdot @r = @x\pi$ cm.`,
      check: v => v.x === 2 * Math.sqrt(v.s),
      slips: [
        [v => `${v.r}pi`, 'The circumference is two times π times the radius.'],
        [v => `${2 * v.s}pi`, 'The area contains the square of the radius. Take the square root first.']
      ]
    },
    {
      question: S`Two chords AB and CD of a circle cross at P. The arc between A and C has $@a^\circ$, and the arc between B and D has $@b^\circ$. How large is angle APC, in degrees?`,
      first: { a: 70, b: 40 },
      draw: r => ({ a: r.int(20, 150), b: r.int(20, 150) }),
      work: v => ({ s: v.a + v.b, x: (v.a + v.b) / 2 }),
      when: v => v.a !== v.b && whole(v.x) && v.s <= 300,
      explanation: S`Angle ADC has half of the arc between A and C, and angle BAD has half of the arc between B and D. Angle APC is an outer angle of the triangle APD, so it is their sum: $\frac{@a + @b}{2} = @x$ degrees.`,
      slips: [
        [v => v.s, 'Each arc counts with half of its degrees.'],
        [v => Math.abs(v.a - v.b) / 2, 'That rule belongs to two lines that meet outside the circle.']
      ]
    },
    {
      question: S`A wheel has radius $@r$ m. How many turns does it make over $@d$ km without slipping? Round to the nearest whole turn.`,
      first: { r: 0.35, d: 1 },
      draw: r => ({ r: r.pick([0.2, 0.25, 0.3, 0.32, 0.35, 0.4, 0.45]), d: r.int(1, 5) }),
      work: (v, w) => ({ m: 1000 * v.d, c: w.round(2 * Math.PI * v.r, 4), t: w.round(1000 * v.d / (2 * Math.PI * v.r), 1), x: Math.round(1000 * v.d / (2 * Math.PI * v.r)) }),
      when: v => Math.abs((v.m / (2 * Math.PI * v.r)) % 1 - 0.5) > 0.1,
      hint: '<p>One turn covers one circumference.</p>',
      explanation: S`The circumference is $2\pi(@r) \approx @c$ m, and $@m / @c \approx @t$, which rounds to $@x$.`,
      check: v => Math.round(v.m / (2 * Math.PI * v.r)) === v.x,
      slips: [[v => Math.round(v.m / (Math.PI * v.r)), 'You used pi times the radius for one turn. A full circle is two times pi times the radius.']]
    },
    {
      question: 'A rope fits tightly around a circular pond of radius $@r$ m. You add $@l$ m of rope and lay it as a larger circle with the same center. How wide in cm is the gap between the rope and the pond? Round to the nearest cm.',
      first: { r: 50, l: 1 },
      draw: r => ({ r: 5 * r.int(4, 40), l: r.int(1, 12) }),
      work: v => ({ x: Math.round(100 * v.l / (2 * Math.PI)) }),
      when: v => Math.abs((100 * v.l / (2 * Math.PI)) % 1 - 0.5) > 0.05,
      hint: S`<p>Compare $2\pi r$ with $2\pi (r + h)$.</p>`,
      explanation: S`$2\pi(r + h) - 2\pi r = 2\pi h = @l$, so $h = \frac{@l}{2\pi}$ m, about $@x$ cm. The radius cancels: a $@r$ m pond and a planet give the same gap.`,
      check: v => Math.round(100 * v.l / (2 * Math.PI)) === v.x,
      slips: [[v => Math.round(100 * v.l / Math.PI), 'You found how much the diameter grows. The gap is the growth of the radius.']]
    }
  ];

  numbers['geometry::area-volume'] = [
    {
      question: 'A rectangle measures @a m by @b m. Its @a m side is @t while the other side is unchanged. What is the new area in square meters?',
      first: { a: 3, b: 5, k: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 12), k: r.int(2, 4) }),
      work: v => ({ t: ['doubled', 'tripled', 'quadrupled'][v.k - 2], c: v.a * v.k, o: v.a * v.b, x: v.a * v.k * v.b }),
      when: v => v.a !== v.b,
      hint: '<p>Change only the stated dimension, then multiply the two lengths.</p>',
      explanation: 'The new dimensions are $@c$ m by $@b$ m, so the area is $@c(@b) = @x$ m². Because only one dimension changed, the original area of $@o$ m² is multiplied by $@k$.',
      slips: [[v => v.o * v.k * v.k, 'You multiplied both sides by $@k$. Only the side of $@a$ m changes.']]
    },
    {
      question: 'Area of a triangle with base $@b$ and height $@h$:',
      first: { b: 10, h: 6 },
      draw: r => ({ b: r.int(3, 24), h: r.int(3, 18) }),
      work: v => ({ x: v.b * v.h / 2 }),
      when: v => whole(v.x),
      explanation: S`$A = \frac{1}{2}(@b)(@h) = @x$ square units.`,
      slips: [[v => v.b * v.h, 'You multiplied base by height. A triangle is half of that product.']]
    },
    {
      question: 'Volume of a cube with side length $@s$:',
      first: { s: 4 },
      draw: r => ({ s: r.int(2, 15) }),
      work: v => ({ x: v.s ** 3 }),
      when: v => v.s !== 6,
      explanation: '$V = @s^3 = @x$ cubic units.',
      slips: [[v => 6 * v.s * v.s, 'That is the surface area. The volume multiplies the side by itself three times.']]
    },
    {
      question: S`A cone has radius $@r$ and height $@h$. Volume (use $\pi$):`,
      first: { r: 3, h: 12 },
      draw: r => ({ r: r.int(2, 9), h: r.int(3, 15) }),
      work: v => ({ s: v.r * v.r, x: v.r * v.r * v.h / 3 }),
      when: v => whole(v.x),
      accept: (v, w) => pi(w, v.x),
      explanation: S`$V = \frac{1}{3}\pi(@s)(@h) = @x\pi$.`,
      check: v => v.x * 3 === v.r ** 2 * v.h,
      slips: [[v => `${v.s * v.h}pi`, 'You left out the factor one third that a cone has.']]
    },
    {
      question: S`A sphere has radius $@r$. Surface area (use $\pi$):`,
      first: { r: 6 },
      draw: r => ({ r: r.int(2, 15) }),
      work: v => ({ s: v.r * v.r, x: 4 * v.r * v.r }),
      when: v => v.r !== 3,
      accept: (v, w) => pi(w, v.x),
      explanation: S`$SA = 4\pi(@s) = @x\pi$.`,
      check: v => v.x === 4 * v.r ** 2,
      slips: [[(v, w) => pi(w, 4 * v.r ** 3, 3)[1], 'That is the volume formula. Surface area uses the radius squared, times four pi.']]
    },
    {
      question: S`A cylinder has volume $@k\pi$ cm³ and radius $@r$ cm. Height:`,
      first: { r: 5, x: 4 },
      draw: r => ({ r: r.int(2, 9), x: r.int(2, 15) }),
      work: v => ({ s: v.r * v.r, k: v.r * v.r * v.x }),
      explanation: S`$V = \pi r^2 h$. From $@k\pi = @s\pi h$ follows $h = @k / @s = @x$ cm.`,
      slips: [[v => v.k / v.r, 'You divided by the radius once. The base area uses the radius squared.']]
    },
    {
      question: 'Diameter of circle with radius @r:',
      first: { r: 5 },
      draw: r => ({ r: r.int(3, 45) }),
      work: v => ({ x: 2 * v.r }),
      explanation: S`$d = 2r = 2 \cdot @r = @x$.`,
      slips: [[v => v.r * v.r, 'You squared the radius. The diameter is two radii end to end.']]
    },
    {
      question: 'Arc length of 90° sector with radius @r:',
      first: { r: 4 },
      draw: r => ({ r: r.int(3, 30) }),
      work: (v, w) => ({ d: 2 * v.r, f: w.frac(v.r, 2) }),
      accept: (v, w) => pi(w, v.r, 2),
      explanation: S`$\frac{90}{360} \cdot 2\pi(@r) = \frac{1}{4} \cdot @d\pi = @f\pi$.`,
      check: v => Math.abs(90 / 360 * 2 * Math.PI * v.r - v.r / 2 * Math.PI) < 1e-9,
      slips: [[v => `${2 * v.r}pi`, 'That is the full circle. A $90$ degree sector takes one quarter of it.']]
    },
    {
      question: 'Area of sector with radius @r and central angle $@a°$:',
      first: { r: 6, a: 60 },
      draw: r => ({ r: r.int(3, 18), a: r.pick([30, 45, 60, 90, 120]) }),
      work: (v, w) => ({ s: v.r * v.r, f: w.frac(v.a, 360), g: w.frac(v.a * v.r * v.r, 360), x: v.a * v.r * v.r / 360 }),
      when: v => whole(v.x * 4) && v.x >= 2,
      accept: (v, w) => pi(w, v.a * v.s, 360),
      explanation: S`$A = \frac{@a}{360} \cdot \pi(@r)^2 = @f \cdot @s\pi = @g\pi$.`,
      check: v => Math.abs(v.a / 360 * Math.PI * v.r ** 2 - v.x * Math.PI) < 1e-9,
      slips: [[v => `${v.s}pi`, 'That is the whole circle. Multiply by the share of the angle out of $360$ degrees.']]
    },
    {
      question: 'A parallelogram has base $@b$, slant side $@s$, and perpendicular height $@h$. What is its area?',
      first: { b: 9, s: 6, h: 4 },
      draw: r => ({ b: r.int(5, 20), s: r.int(4, 14), h: r.int(3, 12) }),
      work: v => ({ x: v.b * v.h }),
      when: v => v.h < v.s,
      hint: '<p>The height is measured at a right angle to the base.</p>',
      explanation: S`$@b \times @h = @x$. The slant side is not the height.`,
      slips: [[v => v.b * v.s, 'You used the slant side. Use the height that meets the base at a right angle.']]
    },
    {
      question: 'A square pyramid has base side $@s$ and height $@h$. What is its volume?',
      first: { s: 6, h: 5 },
      draw: r => ({ s: r.int(2, 12), h: r.int(3, 15) }),
      work: v => ({ t: v.s * v.s, x: v.s * v.s * v.h / 3 }),
      when: v => whole(v.x),
      hint: '<p>A pyramid holds one third of its prism.</p>',
      explanation: S`$\frac13 \cdot @t \cdot @h = @x$.`,
      slips: [[v => v.t * v.h, 'That is the prism with the same base and height. The pyramid holds one third.']]
    },
    {
      question: 'A solid cube of side $@s$ cm has density $@d$ g per cubic cm. What is its mass in grams?',
      first: { s: 5, d: 2.7 },
      draw: r => ({ s: r.int(2, 8), d: r.pick([0.6, 0.8, 1.2, 2.7, 4.5, 7.9, 8.9]) }),
      work: (v, w) => ({ c: v.s ** 3, x: w.round(v.s ** 3 * v.d, 1) }),
      hint: '<p>Mass is density times volume.</p>',
      explanation: S`$@c \times @d = @x$ g.`,
      slips: [[(v, w) => w.round(v.s * v.s * v.d, 1), 'You used the area of one face. Mass needs the volume of the cube.']]
    },
    {
      question: 'A solid ball of radius $@r$ cm sinks fully into water in a cylinder of radius $@c$ cm, with no overflow. By how many cm does the water rise?',
      first: { r: 3, c: 6 },
      draw: r => { const [a, c] = r.pick([[3, 4], [3, 5], [3, 6], [3, 10], [6, 8], [6, 10], [6, 12], [9, 12], [9, 18], [12, 24], [15, 30]]); return { r: a, c }; },
      work: (v, w) => ({ b: 4 * v.r ** 3 / 3, a: v.c * v.c, x: w.round(4 * v.r ** 3 / (3 * v.c * v.c), 2) }),
      hint: "<p>The water moves up by the ball's volume.</p>",
      explanation: S`The ball has volume $@b\pi$, and the base area is $@a\pi$, so the rise is $@b / @a = @x$ cm.`,
      slips: [[(v, w) => w.round(v.r ** 3 / (v.c * v.c), 2), 'The volume of the ball has the factor four thirds. Include it before you divide by the base area.']]
    },
    {
      question: 'A trapezoid has parallel sides $@a$ and $@b$ and height $@h$. What is its area?',
      first: { a: 5, b: 9, h: 4 },
      draw: r => ({ a: r.int(3, 12), b: r.int(5, 20), h: r.int(3, 12) }),
      work: v => ({ x: (v.a + v.b) * v.h / 2 }),
      when: v => v.b > v.a && whole(v.x),
      hint: '<p>Average the parallel sides.</p>',
      explanation: S`$\frac{@a + @b}{2} \cdot @h = @x$.`,
      slips: [[v => (v.a + v.b) * v.h, 'You added the parallel sides and did not halve the sum.']]
    },
    {
      question: 'A tank is $@l$ m long, $@b$ m wide, and $@d$ m deep. How many liters does it hold?',
      first: { l: 2, b: 1.5, d: 0.8 },
      draw: r => ({ l: r.pick([1.5, 2, 2.5, 3, 4]), b: r.pick([0.5, 1.2, 1.5, 2]), d: r.pick([0.4, 0.5, 0.6, 0.8, 1.2]) }),
      work: (v, w) => ({ c: w.round(v.l * v.b * v.d, 3), x: w.round(v.l * v.b * v.d * 1000, 0) }),
      when: v => v.l > v.b,
      hint: '<p>One cubic meter is $1000$ liters.</p>',
      explanation: S`The volume is $@l \cdot @b \cdot @d = @c$ cubic meters, or $@c \cdot 1000 = @x$ liters.`,
      slips: [[v => v.c, 'That number counts cubic meters. Each cubic meter holds $1000$ liters.']]
    },
    {
      question: 'A model is built at a length scale of $1:@n$ and has volume $@v$ cubic cm. What is the volume of the real object in liters?',
      first: { n: 20, v: 30 },
      draw: r => ({ n: r.pick([10, 20, 30, 40, 50]), v: 5 * r.int(2, 16) }),
      work: (v, w) => ({ c: v.n ** 3, t: v.v * v.n ** 3, x: w.round(v.v * v.n ** 3 / 1000, 0) }),
      hint: '<p>Volume scales with the cube of length.</p>',
      explanation: S`$@n^3 = @c$, and $@v \times @c = @t$ cubic cm, which is $@t / 1000 = @x$ liters.`,
      slips: [[(v, w) => w.round(v.v * v.n / 1000, 3), 'You used the length scale once. A volume grows with the cube of the scale.']]
    },
    {
      question: 'What is the surface area of a closed box with sides $@a$, $@b$, and $@c$?',
      first: { a: 2, b: 3, c: 4 },
      draw: r => ({ a: r.int(2, 8), b: r.int(3, 10), c: r.int(4, 12) }),
      work: v => ({ p: v.a * v.b, q: v.a * v.c, s: v.b * v.c, x: 2 * (v.a * v.b + v.a * v.c + v.b * v.c) }),
      hint: '<p>Three pairs of equal faces.</p>',
      explanation: '$2(@p + @q + @s) = @x$.',
      slips: [[v => v.p + v.q + v.s, 'You counted three faces. Each of them has an equal face opposite.']]
    }
  ];

  numbers['geometry::coordinate-geometry'] = [
    {
      question: 'Slope of the line through $(@a, @b)$ and $(@c, @d)$:',
      first: { a: 1, b: 2, q: 4, x: 2 },
      draw: r => ({ a: r.int(1, 5), b: r.int(1, 9), q: r.int(2, 6), x: r.int(2, 6) }),
      work: v => ({ c: v.a + v.q, d: v.b + v.q * v.x, p: v.q * v.x }),
      explanation: '$m = (@d-@b)/(@c-@a) = @p/@q = @x$.',
      slips: [[(v, w) => w.slash(v.q, v.p), 'You divided the run by the rise. Slope is the change in $y$ over the change in $x$.']]
    },
    {
      question: 'Distance between $(0, 0)$ and $(@p, @q)$:',
      first: { p: 5, q: 12, c: 13 },
      draw: r => triple(r, 65),
      work: v => ({ s: v.p * v.p, t: v.q * v.q, u: v.c * v.c, x: v.c }),
      explanation: S`$d = \sqrt{@s + @t} = \sqrt{@u} = @x$.`,
      slips: [[v => v.p + v.q, 'You added the two changes. The straight distance uses the Pythagorean theorem.']]
    },
    {
      question: 'Midpoint of $(@a, @b)$ and $(@c, @d)$:',
      first: { m: -1, n: 2, g: 3, h: 4 },
      draw: r => ({ m: r.int(-4, 4), n: r.int(-4, 4), g: r.int(2, 8), h: r.int(2, 8) }),
      work: (v, w) => ({ a: v.m - v.g, b: v.n + v.h, c: v.m + v.g, d: v.n - v.h, s: w.plus(v.n - v.h) }),
      when: v => v.a < 0 && v.c > 0 && v.b > 0 && v.d < 0 && v.m !== 0 && v.n !== 0 && (v.g !== v.m || -v.h !== v.n),
      accept: v => [`(${v.m},${v.n})`, `(${v.m}, ${v.n})`],
      explanation: '$((@a+@c)/2, (@b @s)/2) = (@m, @n)$.',
      check: v => (v.a + v.c) / 2 === v.m && (v.b + v.d) / 2 === v.n,
      slips: [[v => `(${v.g},${-v.h})`, 'You halved the differences. The midpoint takes the average, so add the coordinates.']]
    },
    {
      question: 'Line through $(0, @b)$ with slope $@m$. Equation in slope-intercept form:',
      first: { m: -2, b: 3 },
      draw: r => ({ m: r.sign() * r.int(2, 7), b: r.sign() * r.int(2, 9) }),
      work: (v, w) => ({ s: w.plus(v.b) }),
      when: v => v.m !== v.b,
      accept: v => { const e = `y=${v.m}x${v.b < 0 ? v.b : `+${v.b}`}`; return [e, `y = ${v.m}x ${v.b < 0 ? `- ${-v.b}` : `+ ${v.b}`}`]; },
      explanation: 'Use $y = mx + b = @mx @s$. The $y$-intercept is $b = @b$, since the point is on the $y$-axis.',
      check: v => [1, 4].every(x => v.m * x + v.b === v.m * (x - 1) + v.b + v.m),
      slips: [[v => `y=${v.b}x${v.m < 0 ? v.m : `+${v.m}`}`, 'The slope and the intercept are swapped. The slope multiplies $x$.']]
    },
    {
      question: 'Distance between $(@a, -@b)$ and $(-@e, @d)$:',
      first: { p: 8, q: 6, c: 10, a: 3, b: 1 },
      draw: r => { const [p, q, c] = r.pick([[8, 6, 10], [6, 8, 10], [12, 5, 13], [12, 9, 15], [15, 8, 17], [24, 7, 25], [16, 12, 20]]); return { p, q, c, a: r.int(1, p - 1), b: r.int(1, q - 1) }; },
      work: v => ({ d: v.q - v.b, e: v.p - v.a, s: v.p * v.p, t: v.q * v.q, u: v.c * v.c, x: v.c }),
      /* The second point is (a - p, -b + q). */
      when: v => v.d >= 1,
      explanation: S`$d = \sqrt{(-@p)^2 + @q^2} = \sqrt{@s + @t} = \sqrt{@u} = @x$.`,
      slips: [[v => v.p + v.q, 'You added the two changes. Square each change, add, and take the root.']]
    },
    {
      question: 'Distance from $(0,0)$ to $(@p,@q)$:',
      first: { p: 3, q: 4, c: 5 },
      draw: r => triple(r, 75),
      work: v => ({ s: v.p * v.p, t: v.q * v.q, x: v.c }),
      explanation: S`$\sqrt{@s + @t} = @x$.`,
      slips: [[v => v.s + v.t, 'That is the distance squared. Take the square root.']]
    },
    {
      question: 'Midpoint of $(@a, @b)$ and $(@c, @d)$:',
      first: { m: 5, n: 8, g: 3, h: 2 },
      draw: r => ({ m: r.int(4, 12), n: r.int(4, 12), g: r.int(1, 6), h: r.int(1, 6) }),
      work: v => ({ a: v.m - v.g, b: v.n - v.h, c: v.m + v.g, d: v.n + v.h }),
      when: v => v.a > 0 && v.b > 0 && v.m !== v.n && (v.g !== v.m || v.h !== v.n),
      accept: v => [`(${v.m},${v.n})`, `(${v.m}, ${v.n})`],
      explanation: S`$(\frac{@a+@c}{2}, \frac{@b+@d}{2}) = (@m, @n)$.`,
      check: v => (v.a + v.c) / 2 === v.m && (v.b + v.d) / 2 === v.n,
      slips: [[v => `(${v.g},${v.h})`, 'You halved the differences. Add the matching coordinates, then divide by $2$.']]
    },
    {
      question: 'Equation of circle with center $(@h, @k)$ and radius @r:',
      first: { h: 2, k: 3, r: 5 },
      draw: r => ({ h: r.int(1, 9), k: r.int(1, 9), r: r.int(2, 12) }),
      work: v => ({ s: v.r * v.r }),
      accept: v => [`(x-${v.h})^2+(y-${v.k})^2=${v.s}`],
      explanation: '$(x-h)^2 + (y-k)^2 = r^2$ with $h = @h$, $k = @k$, and $r = @r$.',
      check: v => ((v.h + v.r) - v.h) ** 2 + (v.k - v.k) ** 2 === v.s,
      slips: [
        [v => `(x-${v.h})^2+(y-${v.k})^2=${v.r}`, 'The right side is the square of the radius.'],
        [v => `(x+${v.h})^2+(y+${v.k})^2=${v.s}`, 'The formula subtracts the coordinates of the center from $x$ and $y$.']
      ]
    },
    {
      question: 'The midpoint of $AB$ is $(@m, @n)$ and $A = (@a, @b)$. What is the sum of the coordinates of $B$?',
      first: { m: 3, n: 4, a: 1, b: 1 },
      draw: r => ({ m: r.int(3, 10), n: r.int(3, 10), a: r.int(1, 8), b: r.int(1, 8) }),
      work: v => ({ p: 2 * v.m - v.a, q: 2 * v.n - v.b, x: 2 * v.m - v.a + 2 * v.n - v.b }),
      when: v => v.p > 0 && v.q > 0 && v.a !== v.m,
      hint: '<p>Each coordinate of $B$ is twice the midpoint minus $A$.</p>',
      explanation: '$B = (@p, @q)$, with sum $@p + @q = @x$.',
      slips: [[(v, w) => w.round((v.a + v.m + v.b + v.n) / 2, 2), 'You found the point halfway between $A$ and the midpoint. $B$ lies beyond the midpoint, at the same distance as $A$.']]
    },
    {
      question: 'What is the area of the triangle with vertices $(@a, @b)$, $(@c, @b)$, and $(@d, @e)$?',
      first: { a: 1, b: 1, g: 6, d: 4, h: 4 },
      draw: r => ({ a: r.int(1, 4), b: r.int(1, 4), g: r.int(3, 10), d: r.int(2, 11), h: r.int(2, 9) }),
      work: v => ({ c: v.a + v.g, e: v.b + v.h, x: v.g * v.h / 2 }),
      when: v => whole(v.x) && v.d > v.a && v.d < v.c,
      hint: '<p>The first two points make a horizontal base.</p>',
      explanation: S`The base is $@g$ and the height is $@h$, so the area is $\frac{1}{2} \cdot @g \cdot @h = @x$.`,
      slips: [[v => v.g * v.h, 'You multiplied base by height. Take half of that for a triangle.']]
    },
    {
      question: 'A circle has center $(@h, -@k)$ and radius $@r$. How far is the point $(@a, @b)$ from the nearest point of the circle?',
      first: { p: 6, q: 8, c: 10, h: 2, k: 1, r: 6 },
      draw: r => { const [p, q, c] = r.pick([[6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]]); return { p, q, c, h: r.int(1, 6), k: r.int(1, 4), r: r.int(2, 12) }; },
      work: v => ({ a: v.h + v.p, b: v.q - v.k, x: v.c - v.r, s: v.p * v.p, t: v.q * v.q }),
      when: v => v.x >= 1 && v.b >= 1,
      hint: '<p>The nearest point lies on the segment from the center to $(@a, @b)$.</p>',
      explanation: S`The distance to the center is $\sqrt{@s + @t} = @c$. The radius covers $@r$ of it, so $@c - @r = @x$ remains.`,
      slips: [[v => v.c, 'That is the distance to the center. The circle is $@r$ units closer.']]
    },
    {
      question: 'A drone flies in a straight line from $(-@a, @b)$ to $(@c, @d)$, with units in km, at $@s$ km/h. How many minutes does the flight take?',
      first: { p: 12, q: 5, l: 13, x: 30, a: 2, b: 3 },
      draw: r => { const [p, q, l] = r.pick([[4, 3, 5], [8, 6, 10], [12, 5, 13], [12, 9, 15], [15, 8, 17], [24, 7, 25]]); return { p, q, l, x: r.pick([10, 12, 15, 20, 30, 40, 45]), a: r.int(1, 3), b: r.int(1, 6) }; },
      work: (v, w) => ({ c: v.p - v.a, d: v.b + v.q, s: 60 * v.l / v.x, t: w.round(v.x / 60, 4), u: w.slash(v.x, 60) }),
      when: v => whole(v.s) && v.s >= 10 && v.s <= 90 && v.c >= 1,
      hint: '<p>Find the distance first, then divide by the speed.</p>',
      explanation: S`The distance is $\sqrt{@p^2 + @q^2} = @l$ km. At $@s$ km/h that takes $@l / @s = @u$ hours, which is $@l / @s \cdot 60 = @x$ minutes.`,
      slips: [[(v, w) => w.round(v.l / v.s, 2), 'That is the time in hours. Change it to minutes.']]
    },
    {
      question: 'Which point $(x, 0)$ is equally far from $(@p, @b)$ and $(@q, @a)$? Enter $x$.',
      first: { x: 4, a: 2, b: 4 },
      draw: r => ({ x: r.int(3, 12), a: r.int(1, 8), b: r.int(1, 8) }),
      work: v => ({ p: v.x - v.a, q: v.x + v.b, s: v.b * v.b, t: v.a * v.a, k: 2 * (v.a + v.b), m: 2 * (v.a + v.b) * v.x }),
      when: v => v.a !== v.b && v.p >= 1,
      hint: '<p>Set the squared distances equal.</p>',
      explanation: '$(x - @p)^2 + @s = (x - @q)^2 + @t$ gives $@kx = @m$, so $x = @x$.',
      slips: [[(v, w) => w.round((v.p + v.q) / 2, 2), 'The middle of the two $x$ values works for points at equal height. Set the two squared distances equal.']]
    },
    {
      question: 'A point is one third of the way from $(@a, @b)$ to $(@c, @d)$. What is its $x$ coordinate?',
      first: { a: 1, b: 2, t: 3, u: 4 },
      draw: r => ({ a: r.int(1, 8), b: r.int(1, 8), t: r.int(2, 8), u: r.int(1, 6) }),
      work: v => ({ c: v.a + 3 * v.t, d: v.b + 3 * v.u, g: 3 * v.t, x: v.a + v.t }),
      hint: '<p>Move one third of the change in $x$.</p>',
      explanation: S`$@a + \frac13 \cdot @g = @x$. The midpoint rule does not apply, since the fraction is one third.`,
      slips: [
        [(v, w) => w.round((v.a + v.c) / 2, 1), 'That is the midpoint. Move only one third of the change in $x$.'],
        [v => v.t, 'That is the distance moved. Add it to the starting value of $@a$.']
      ]
    },
    {
      question: 'A square has opposite corners $(@a, @b)$ and $(@c, @d)$. What is its area?',
      first: { a: 1, b: 1, g: 6, h: 2 },
      draw: r => ({ a: r.int(1, 5), b: r.int(1, 5), g: r.int(2, 10), h: r.int(2, 10) }),
      work: v => ({ c: v.a + v.g, d: v.b + v.h, s: v.g * v.g + v.h * v.h, x: (v.g * v.g + v.h * v.h) / 2 }),
      when: v => whole(v.x) && v.g !== v.h,
      hint: '<p>Those corners span a diagonal $d$, and the area is $d^2/2$.</p>',
      explanation: S`$d^2 = @g^2 + @h^2 = @s$, so the area is $@s / 2 = @x$. The sides are not parallel to the axes, so $@g \times @h$ is wrong.`,
      slips: [
        [v => v.g * v.h, 'The sides of this square are tilted. Use the diagonal between the two corners.'],
        [v => v.s, 'That is the diagonal squared. A square has half that area.']
      ]
    },
    {
      question: 'What is the perimeter of the triangle with vertices $(0, 0)$, $(@p, 0)$, and $(0, @q)$?',
      first: { p: 6, q: 8, c: 10 },
      draw: r => triple(r, 50),
      work: v => ({ x: v.p + v.q + v.c }),
      hint: '<p>Two sides lie on the axes.</p>',
      explanation: 'The sides are $@p$, $@q$, and $@c$, so the perimeter is $@p + @q + @c = @x$.',
      slips: [[v => v.p * v.q / 2, 'That is the area. The perimeter adds the three side lengths.']]
    }
  ];

  numbers['geometry::transformations-symmetry'] = [
    {
      question: 'Translate $(@a, @b)$ by $(@c, @d)$. Give the image $x$-coordinate.',
      first: { a: 4, b: -1, c: -6, d: 3 },
      draw: r => ({ a: r.int(2, 9), b: -r.int(1, 8), c: -r.int(2, 12), d: r.int(2, 10) }),
      work: (v, w) => ({ x: v.a + v.c, y: v.b + v.d, s: w.plus(v.c) }),
      when: v => v.x !== 0 && v.y !== 0 && v.x !== v.y,
      explanation: 'The image is $(@x, @y)$, and its first coordinate is $@a @s = @x$.',
      slips: [[v => v.y, 'That is the $y$-coordinate of the image. Add the first numbers of the two pairs.']]
    },
    {
      question: 'Reflect $(@a, @b)$ in the $x$-axis. Give the image $y$-coordinate.',
      first: { a: 3, b: 8 },
      draw: r => ({ a: r.int(2, 12), b: r.sign() * r.int(2, 15) }),
      work: v => ({ x: -v.b }),
      when: v => v.a !== Math.abs(v.b),
      explanation: 'The rule is $(x, -y)$, so the image $y$-coordinate is $@x$.',
      check: v => v.x + v.b === 0,
      slips: [[v => v.b, 'A reflection in the $x$-axis changes the sign of $y$.']]
    },
    {
      question: 'A figure of area @a is dilated by factor @k. Find the image area.',
      first: { a: 7, k: 4 },
      draw: r => ({ a: r.int(3, 15), k: r.int(2, 6) }),
      work: v => ({ s: v.k * v.k, x: v.a * v.k * v.k }),
      explanation: S`Area scales by $k^2 = @s$, so the image area is $@a \cdot @s = @x$.`,
      slips: [[v => v.a * v.k, 'You scaled the area by $@k$ once. Both dimensions of the figure grow.']]
    },
    {
      question: S`Rotate $(@a, @b)$ by $90^\circ$ counterclockwise about the origin. Give the image $y$-coordinate.`,
      first: { a: 5, b: -2 },
      draw: r => ({ a: r.sign() * r.int(2, 12), b: r.sign() * r.int(2, 12) }),
      work: v => ({ m: -v.b, x: v.a }),
      when: v => Math.abs(v.a) !== Math.abs(v.b),
      explanation: '$(-y, x) = (@m, @a)$.',
      check: v => Math.round(v.a * Math.sin(Math.PI / 2) + v.b * Math.cos(Math.PI / 2)) === v.x,
      slips: [[v => v.m, 'That is the $x$-coordinate of the image. The new $y$ comes from the old $x$.']]
    },
    {
      question: 'A map uses a dilation with factor $1/@n$. A field has area @a square meters. Find its area on the map in square centimeters.',
      first: { n: 2000, x: 20 },
      draw: r => ({ n: r.pick([500, 1000, 2000, 2500, 5000]), x: r.int(4, 60) }),
      work: (v, w) => ({ a: w.round(v.x * v.n * v.n / 10000, 2), c: v.x * v.n * v.n, q: v.n * v.n }),
      when: v => whole(v.a),
      explanation: S`The field has $@a \cdot 10000 = @c$ square centimeters. Divide by the square of $@n$: $@c / @q = @x$.`,
      slips: [[v => v.x * v.n, 'You divided by the scale once. An area shrinks by the square of the scale.']]
    },
    {
      question: 'Reflect in the line $x = @a$, then in the line $x = @b$. The result is a translation. How far does each point move?',
      first: { a: 1, d: 5 },
      draw: r => ({ a: r.int(1, 8), d: r.int(2, 14) }),
      work: v => ({ b: v.a + v.d, x: 2 * v.d }),
      explanation: 'Two parallel mirrors translate by twice their separation: $2(@b - @a) = @x$.',
      slips: [[v => v.d, 'That is the gap between the mirrors. The point moves twice that far.']]
    },
    {
      question: S`Two mirror lines cross at $@a^\circ$. Reflecting in one and then the other rotates figures by what angle, in degrees?`,
      first: { a: 35 },
      draw: r => ({ a: r.int(10, 85) }),
      work: v => ({ x: 2 * v.a }),
      explanation: S`The rotation angle is twice the angle between the mirrors: $2 \cdot @a = @x$.`,
      slips: [[v => v.a, 'That is the angle between the mirrors. Two reflections turn the figure by double that angle.']]
    },
    {
      question: 'Reflect $(@a, @b)$ in the line $y = x + @c$. Give the image $x$-coordinate.',
      first: { a: 6, c: 1, x: 1 },
      draw: r => ({ a: r.int(2, 12), c: r.int(1, 6), x: r.int(1, 9) }),
      work: v => ({ b: v.x + v.c, t: v.a + v.c }),
      when: v => v.a !== v.x,
      hint: '<p>Shift so the mirror passes through the origin, reflect, then shift back.</p>',
      explanation: 'Move the line to $y = x$ by shifting down $@c$: the point becomes $(@a, @x)$. Swap to $(@x, @a)$ and shift back up to $(@x, @t)$, where $@b - @c = @x$.',
      slips: [[v => v.b, 'Swapping alone works for the line $y = x$. Shift the point down by $@c$ before you swap.']]
    },
    {
      question: 'A half turn sends $(@a, @b)$ to $(@c, @d)$. Give the $x$-coordinate of its center.',
      first: { x: 5, m: 3, g: 3, h: 6 },
      draw: r => ({ x: r.int(2, 10), m: r.int(1, 6), g: r.int(1, 7), h: r.int(2, 9) }),
      work: v => ({ a: v.x - v.g, c: v.x + v.g, b: v.m + v.h, d: v.m - v.h }),
      when: v => v.a >= 1 && v.d !== 0,
      explanation: 'A half turn places the center at the midpoint of each point and its image: $(@a + @c)/2 = @x$.',
      slips: [[v => v.g, 'That is half the difference of the $x$ values. The center takes their average.']]
    },
    {
      question: 'A dilation sends $(@a, @b)$ to $(@c, @d)$ and $(@e, @f)$ to $(@g, @h)$. Find the scale factor.',
      first: { a: 2, b: 1, t: 2, c: 5, d: 1, x: 3 },
      draw: r => ({ a: r.int(1, 6), b: r.int(1, 6), t: r.int(2, 5), c: r.int(1, 9), d: r.int(1, 9), x: r.int(2, 5) }),
      work: v => ({ e: v.a + v.t, f: v.b + v.t, g: v.c + v.t * v.x, h: v.d + v.t * v.x, n: v.t * v.x }),
      when: v => v.a !== v.c || v.b !== v.d,
      hint: '<p>A dilation multiplies the distance between any two points by k.</p>',
      explanation: S`Image distance divided by original distance is $\frac{@n\sqrt{2}}{@t\sqrt{2}} = @x$.`,
      slips: [[(v, w) => w.round((v.c / v.a), 2), 'You divided coordinates of one point. The center need not be the origin, so compare the distances between the two points.']]
    }
  ];
})();
