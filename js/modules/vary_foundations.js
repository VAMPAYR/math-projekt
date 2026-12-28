/* Problems of Mathematical Foundations that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs foundations tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};
  const whole = Number.isInteger;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => a * b / gcd(a, b);
  const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
  const list = (low, high) => range(low, high).join(', ');
  const braces = items => S`\{` + items.join(',') + S`\}`;
  const exponents = n => { const out = []; let m = n; for (let p = 2; m > 1; p++) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e) out.push([p, e]); } return out; };
  const power = (p, e) => (e === 1 ? String(p) : `${p}^{${e}}`);
  const factored = n => exponents(n).map(([p, e]) => power(p, e)).join(S` \cdot `);
  const divisors = n => range(1, n).filter(d => n % d === 0).length;
  const smallestWith = k => { let n = 1; while (divisors(n) !== k) n++; return n; };
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
  const isPrime = n => n > 1 && exponents(n)[0][0] === n;
  const coprimePair = (r, low, high) => { let p = r.int(low, high), q = r.int(low, high); while (gcd(p, q) !== 1 || p === q) { p = r.int(low, high); q = r.int(low, high); } return p < q ? { p, q } : { p: q, q: p }; };
  const counts = [[6, 3, 2], [9, 3, 3], [10, 5, 2], [14, 7, 2], [15, 5, 3], [21, 7, 3]];
  const shape = (s, t) => `p^{${s - 1}} q${t === 2 ? '' : `^{${t - 1}}`}`;
  const lowest = (s, t) => `2^{${s - 1}} \\cdot 3${t === 2 ? '' : `^{${t - 1}}`}`;
  const shuffle = r => { const f = [1, 2, 3, 4, 5]; for (let i = 4; i > 0; i--) { const j = r.int(0, i); [f[i], f[j]] = [f[j], f[i]]; } return f; };
  const table = f => ({ a: f[0], b: f[1], c: f[2], d: f[3], e: f[4] });

  /* Some different whole numbers in a random order. */
  const some = (r, n, low, high) => { const out = []; while (out.length < n) { const k = r.int(low, high); if (!out.includes(k)) out.push(k); } return out; };
  const inOrder = items => [...items].sort((a, b) => a - b).join(', ');
  const both = (s, t) => s.split(', ').filter(x => t.split(', ').includes(x));

  /* Truth tables for p and q. The rows run TT, TF, FT, FF, and a column such as TFTT lists the values from top to bottom. */
  const ROWS = [[true, true], [true, false], [false, true], [false, false]];
  const column = f => ROWS.map(([p, q]) => (f(p, q) ? 'T' : 'F')).join('');
  const opposite = c => c.split('').map(x => (x === 'T' ? 'F' : 'T')).join('');
  const typedColumn = c => [c, c.split('').join(',')];
  const STATEMENTS = [
    [S`p \land \neg q`, (p, q) => p && !q, 'It is true only when $p$ is true and $q$ is false.'],
    [S`\neg p \land q`, (p, q) => !p && q, 'It is true only when $p$ is false and $q$ is true.'],
    [S`\neg p \lor q`, (p, q) => !p || q, 'It is false only when $p$ is true and $q$ is false.'],
    [S`p \lor \neg q`, (p, q) => p || !q, 'It is false only when $p$ is false and $q$ is true.'],
    [S`\neg(p \land q)`, (p, q) => !(p && q), 'It is false only when both are true.'],
    [S`\neg(p \lor q)`, (p, q) => !(p || q), 'It is true only when both are false.'],
    [S`p \to q`, (p, q) => !p || q, 'It is false only when $p$ is true and $q$ is false.'],
    [S`q \to p`, (p, q) => !q || p, 'It is false only when $q$ is true and $p$ is false.']
  ];
  const FIRST = [[S`p \to q`, (p, q) => !p || q], [S`p \lor q`, (p, q) => p || q], [S`p \land q`, (p, q) => p && q], [S`q \to p`, (p, q) => !q || p]];
  const SECOND = [[S`\neg p`, p => !p], [S`\neg q`, (p, q) => !q], ['p', p => p], ['q', (p, q) => q]];
  const JOIN = [[S`\land`, (a, b) => a && b, 'Both parts must be true.'], [S`\lor`, (a, b) => a || b, 'At least one part must be true.'], [S`\to`, (a, b) => !a || b, 'It is false only when the first part is true and the second part is false.']];
  /* In how many of the four rows two statements joined this way are true. */
  const PAIRS = [[S`\land`, 1], [S`\lor`, 3], [S`\to`, 3], [S`\iff`, 2]];

  numbers['foundations::set-theory'] = [
    {
      question: S`If $A = \{@s\}$, what is $|A|$?`,
      first: { s: '1, 2, 3, 4, 5', x: 5 },
      draw: r => { const x = r.int(4, 9), low = r.int(1, 9), step = r.int(1, 3); return { s: range(0, x - 1).map(i => low + i * step).join(', '), x }; },
      explanation: 'The cardinality $|A|$ counts the elements. $A$ has $@x$ elements.',
      check: v => v.s.split(', ').length === v.x
    },
    {
      question: S`If $|A| = @a$ and $|B| = @b$ and $|A \cap B| = @c$, what is $|A \cup B|$?`,
      first: { a: 10, b: 7, c: 3 },
      draw: r => ({ a: r.int(6, 20), b: r.int(5, 18), c: r.int(2, 6) }),
      work: v => ({ x: v.a + v.b - v.c }),
      when: v => v.c < v.a && v.c < v.b,
      hint: S`<p>Inclusion-exclusion: $|A \cup B| = |A| + |B| - |A \cap B|$.</p>`,
      explanation: '$@a + @b - @c = @x$.',
      solution: S`$|A \cup B| = |A| + |B| - |A \cap B| = @a + @b - @c = @x$.`,
      slips: [[v => v.a + v.b, 'The $@c$ shared elements are in both counts. Subtract them once.'], [v => v.a + v.b - 2 * v.c, 'You removed the overlap twice. It was counted twice, so it must be removed only once.']]
    },
    {
      question: S`How many elements are in $\mathcal{P}(\{@s\})$?`,
      first: { s: '1,2,3,4,5', n: 5 },
      draw: r => { const n = r.int(3, 9), low = r.int(1, 4); return { s: range(low, low + n - 1).join(','), n }; },
      work: v => ({ x: 2 ** v.n }),
      explanation: '$2^@n = @x$.',
      slips: [[v => 2 * v.n, 'Each of the $@n$ elements is in or out, and these choices multiply. Use a power of $2$.'], [v => v.x - 1, 'The empty set is a subset too, so it belongs in the count.']]
    },
    {
      question: S`$A = \{@s\}$ and $B = \{@t\}$. Which two numbers lie in $A \cap B$, the part that both sets share?`,
      first: { s: '2, 5, 8, 11', t: '1, 5, 9, 11' },
      draw: r => { const n = some(r, 6, 1, 20); return { s: inOrder(n.slice(0, 4)), t: inOrder([n[0], n[1], n[4], n[5]]) }; },
      work: v => { const [a, b] = both(v.s, v.t); return { a, b }; },
      accept: v => [`${v.a}, ${v.b}`, `${v.b}, ${v.a}`, `{${v.a},${v.b}}`, `{${v.b},${v.a}}`, `${v.a} and ${v.b}`, `${v.b} and ${v.a}`],
      explanation: S`Compare the two lists. Only @a and @b stand in both of them, so $A \cap B = \{@a, @b\}$.`,
      check: v => both(v.s, v.t).length === 2,
      slips: [
        [v => v.a, 'One more number stands in both lists.'],
        [v => v.b, 'One more number stands in both lists. Go through them from the start.']
      ]
    },
    {
      question: S`$U = \{1, 2, 3, \ldots, @n\}$, and $A$ contains all multiples of @k in $U$. How many numbers of $U$ do not lie in $A$?`,
      first: { n: 40, k: 6 },
      draw: r => ({ n: r.int(20, 99), k: r.int(3, 12) }),
      work: v => { const m = Math.floor(v.n / v.k); return { m, p: v.k * m, x: v.n - m }; },
      when: v => v.m >= 2,
      explanation: S`$A$ contains @m multiples, because the last one is $@k \cdot @m = @p$. So $@n - @m = @x$ numbers are left.`,
      slips: [
        [v => v.m, 'That is the number of multiples. The question asks for all the others.'],
        [v => v.n - v.k, S`Take away the number of multiples of @k. You took away @k itself.`]
      ]
    },
    {
      question: S`$|A| = @a$, $|B| = @b$, and $|A \cup B| = @u$. What is $|A \cap B|$?`,
      first: { a: 14, b: 11, x: 6 },
      draw: r => ({ a: r.int(8, 30), b: r.int(8, 30), x: r.int(2, 12) }),
      work: v => ({ u: v.a + v.b - v.x, s: v.a + v.b }),
      when: v => v.x < v.a && v.x < v.b,
      explanation: S`The sum $@a + @b = @s$ counts the shared elements twice, and the union counts them once. So $@s - @u = @x$ elements are shared.`,
      slips: [
        [v => v.u - v.a, 'That is the number of elements that lie only in $B$.'],
        [v => v.s, 'Compare this sum with the size of the union. What is counted twice?']
      ]
    },
    {
      question: 'How many subsets with exactly two elements does a set with @n elements have?',
      first: { n: 7 },
      draw: r => ({ n: r.int(4, 25) }),
      work: v => ({ m: v.n - 1, p: v.n * (v.n - 1), x: v.n * (v.n - 1) / 2 }),
      explanation: S`There are @n choices for the first element and @m for the second. Each pair is counted twice this way, so the number is $\frac{@n \cdot @m}{2} = @x$.`,
      slips: [
        [v => v.p, 'You counted each pair twice. The order inside a set does not matter.'],
        [v => 2 ** v.n, 'That is the number of all subsets.']
      ]
    },
    {
      question: S`$A = \{@s\}$ and $B = \{@t\}$. How many elements does $A \cup B$ have?`,
      first: { s: '2, 5, 7, 11', t: '5, 7, 9' },
      draw: r => { const c = r.int(1, 3), a = r.int(1, 4), b = r.int(1, 4), n = some(r, a + b + c, 1, 25); return { s: inOrder(n.slice(0, a + c)), t: inOrder([...n.slice(0, c), ...n.slice(a + c)]) }; },
      work: v => { const i = v.s.split(', ').length, j = v.t.split(', ').length, c = both(v.s, v.t).length; return { i, j, k: i + j, c, x: i + j - c }; },
      when: v => v.i >= 3 && v.j >= 3 && v.c >= 2,
      explanation: S`The lists have $@i + @j = @k$ entries together, and @c numbers stand in both. So the union has $@k - @c = @x$ elements.`,
      slips: [
        [v => v.k, 'You counted the shared numbers twice.'],
        [v => v.c, 'That is the number of shared elements. The union contains everything from both sets.']
      ]
    },
    {
      question: S`The sets $\{@a, @b, @c\}$ and $\{@c, @a, x\}$ are equal. What is $x$?`,
      first: { a: 8, b: 3, c: 5 },
      draw: r => { const [a, b, c] = some(r, 3, 1, 40); return { a, b, c }; },
      explanation: 'Equal sets contain the same elements in any order. The second set still lacks @b, so $x = @b$.',
      accept: v => [String(v.b)],
      check: v => new Set([v.a, v.b, v.c]).size === 3,
      slips: [
        [v => v.a, 'This number already stands in the second set. Which one is missing there?'],
        [v => v.c, 'This number already stands in the second set. The order does not matter, so look for the missing one.']
      ]
    },
    {
      question: 'A set has @n elements, and one of them is the number @a. How many of its subsets contain @a?',
      first: { n: 6, a: 17 },
      draw: r => ({ n: r.int(4, 11), a: r.int(2, 60) }),
      work: v => ({ m: v.n - 1, x: 2 ** (v.n - 1) }),
      explanation: S`The number @a is fixed. Each of the other @m elements is in or out, and these choices multiply: $2^{@m} = @x$.`,
      slips: [
        [v => 2 ** v.n, 'That is the number of all subsets. Half of them do not contain this number.'],
        [v => 2 * v.m, 'The choices for the other elements multiply. You added them.']
      ]
    },
    {
      question: S`Cartesian product: $|\{@s\} \times \{@t\}| =$?`,
      first: { m: 2, n: 3 },
      draw: r => ({ m: r.int(2, 5), n: r.int(2, 6) }),
      work: v => ({ s: list(1, v.m).replace(/ /g, ''), t: 'abcdefg'.slice(0, v.n).split('').join(','), x: v.m * v.n }),
      explanation: S`$|A \times B| = |A| \cdot |B| = @m \times @n = @x$.`,
      slips: [[v => v.m + v.n, 'You added the sizes. Each element of the first set pairs with every element of the second.']]
    },
    {
      question: S`$|A| = @a$, $|B| = @b$, and $|A \cap B| = @c$. How many elements lie in exactly one of the two sets?`,
      first: { a: 12, b: 9, c: 4 },
      draw: r => ({ a: r.int(6, 30), b: r.int(6, 30), c: r.int(2, 12) }),
      work: v => ({ i: v.a - v.c, j: v.b - v.c, x: v.a + v.b - 2 * v.c }),
      when: v => v.c < v.a && v.c < v.b && v.i > 1 && v.j > 1,
      explanation: S`$@a - @c = @i$ elements lie only in $A$, and $@b - @c = @j$ lie only in $B$. Together these are $@i + @j = @x$ elements.`,
      slips: [
        [v => v.a + v.b - v.c, 'That is the whole union. Its shared elements lie in both sets, so take them away as well.'],
        [v => v.a + v.b, 'This sum counts the shared elements twice, and they should not count at all.']
      ]
    },
    {
      question: 'Of @n students, @a play an instrument, @b play a sport, and @c do neither. How many students do both?',
      first: { i: 9, j: 14, c: 5, x: 6 },
      draw: r => ({ i: r.int(4, 20), j: r.int(4, 20), c: r.int(2, 12), x: r.int(3, 15) }),
      work: v => ({ a: v.i + v.x, b: v.j + v.x, m: v.i + v.j + v.x, n: v.i + v.j + v.x + v.c, s: v.i + v.j + 2 * v.x }),
      when: v => v.a !== v.b,
      explanation: S`$@n - @c = @m$ students do at least one of the two. The sum $@a + @b = @s$ counts those who do both twice. So $@s - @m = @x$ students do both.`,
      slips: [
        [v => v.m, 'That is the number of students who do at least one of the two.'],
        [v => Math.abs(v.s - v.n), 'First take away the students who do neither. They belong to no set.']
      ]
    },
    {
      question: S`A set $U$ has @n elements. Inside it, $A \cup B$ has @u elements. How many elements lie in $A^c \cap B^c$, that is, outside of $A$ and outside of $B$?`,
      first: { n: 50, u: 32 },
      draw: r => ({ n: r.int(20, 90), u: r.int(8, 80) }),
      work: v => ({ x: v.n - v.u }),
      when: v => v.x >= 3 && v.x !== v.u,
      explanation: S`An element outside of both sets is exactly an element outside of the union. So there are $@n - @u = @x$.`,
      slips: [
        [v => v.u, 'These elements lie in at least one of the sets.'],
        [v => v.n, 'That is the whole set. Take away everything that lies in one of the two sets.']
      ]
    },
    {
      question: 'A proper subset of a set leaves out at least one of its elements. How many proper subsets does a set with @n elements have?',
      first: { n: 4 },
      draw: r => ({ n: r.int(3, 11) }),
      work: v => ({ p: 2 ** v.n, x: 2 ** v.n - 1 }),
      explanation: S`There are $2^{@n} = @p$ subsets. Only the whole set leaves out nothing, so $@p - 1 = @x$ are proper subsets.`,
      slips: [
        [v => v.p, 'One of these subsets is the whole set. It leaves out nothing.'],
        [v => v.p - 2, 'The empty set leaves out everything, so it is a proper subset as well.']
      ]
    },
    {
      question: 'How many of the numbers from 1 to @n are multiples of @a or of @b? Numbers that are multiples of both count, too.',
      first: { n: 60, a: 4, b: 6 },
      draw: r => ({ n: r.int(30, 150), a: r.int(3, 9), b: r.int(4, 12) }),
      work: v => { const l = lcm(v.a, v.b), i = Math.floor(v.n / v.a), j = Math.floor(v.n / v.b), k = Math.floor(v.n / l); return { l, i, j, k, x: i + j - k }; },
      when: v => v.a < v.b && v.b % v.a !== 0 && v.k >= 2,
      explanation: S`There are @i multiples of @a and @j multiples of @b. The @k multiples of @l are in both groups, so they count twice. The number is $@i + @j - @k = @x$.`,
      slips: [
        [v => v.i + v.j, 'Multiples of both numbers are in both groups. You counted them twice.'],
        [v => v.k, 'That is the number of multiples of both. The question asks for multiples of at least one.']
      ]
    },
    {
      question: S`$A$ contains the integers from $@a$ to $@b$, and $B$ contains the integers from $@c$ to $@d$. How many integers lie in $A \cap B$?`,
      first: { a: -4, b: 12, c: 5, d: 20 },
      draw: r => ({ a: r.int(-9, 6), c: r.int(2, 20), b: r.int(6, 40), d: r.int(20, 60) }),
      work: v => ({ x: v.b - v.c + 1, y: v.d - v.a + 1 }),
      when: v => v.a < v.c && v.b < v.d && v.x >= 3 && v.a !== 0,
      explanation: S`The integers from @c to @b lie in both sets. Count both ends: $@b - @c + 1 = @x$.`,
      slips: [
        [v => v.b - v.c, 'Count the first number as well.'],
        [v => v.y, 'That is the number of integers in the union.']
      ]
    },
    {
      question: 'You add @m new elements to a set. How many times as many subsets does it have now?',
      first: { m: 3 },
      draw: r => ({ m: r.int(2, 10) }),
      work: v => ({ x: 2 ** v.m }),
      explanation: S`Every new element can be in or out, so it doubles the number of subsets. With @m new elements the factor is $2^{@m} = @x$.`,
      slips: [
        [v => 2 * v.m, 'Every new element doubles the number again. The factors multiply.'],
        [v => v.m, 'Every new element doubles the number of subsets.']
      ]
    },
    {
      question: 'A set has exactly @p subsets. How many elements does it have?',
      first: { x: 6 },
      draw: r => ({ x: r.int(3, 13) }),
      work: v => ({ p: 2 ** v.x }),
      explanation: S`A set with $n$ elements has $2^n$ subsets. Since $2^{@x} = @p$, the set has @x elements.`,
      check: v => 2 ** v.x === v.p,
      slips: [
        [v => v.p / 2, 'You halved once. Halve again and again until 1 is left, and count the steps.'],
        [v => v.x + 1, 'Count the doublings, starting from 1. The empty set alone has one subset.']
      ]
    },
    {
      question: 'Every student of a class takes art, music, or theater. @a students take art, @b take music, and @c take theater. @k students take exactly two of these courses, and @t take all three. How many students are in the class?',
      first: { i: 6, j: 5, l: 4, d: 2, e: 3, f: 1, t: 2 },
      draw: r => ({ i: r.int(3, 10), j: r.int(3, 10), l: r.int(3, 10), d: r.int(1, 5), e: r.int(1, 5), f: r.int(1, 5), t: r.int(2, 5) }),
      work: v => { const a = v.i + v.d + v.e + v.t, b = v.j + v.d + v.f + v.t, c = v.l + v.e + v.f + v.t, k = v.d + v.e + v.f; return { a, b, c, k, s: a + b + c, x: v.i + v.j + v.l + k + v.t }; },
      explanation: S`The sum is $@a + @b + @c = @s$. It counts @k students once too often and @t students twice too often. So the class has $@s - @k - 2 \cdot @t = @x$ students.`,
      slips: [
        [v => v.s, 'This sum counts some students two or three times.'],
        [v => v.s - v.k - v.t, 'A student with all three courses is counted three times. Take away two of these.']
      ]
    },
    {
      question: S`$A \times B$ contains all pairs with a first entry from $A$ and a second entry from $B$. It has @p pairs, and $A$ has @a elements. How many elements does $B$ have?`,
      first: { a: 6, x: 9 },
      draw: r => ({ a: r.int(3, 15), x: r.int(3, 15) }),
      work: v => ({ p: v.a * v.x }),
      when: v => v.a !== v.x,
      explanation: S`Every element of $A$ forms a pair with every element of $B$, so $@p = @a \cdot |B|$. This gives $|B| = \frac{@p}{@a} = @x$.`,
      slips: [
        [v => v.p - v.a, 'The number of pairs is a product. Divide by the size of $A$.'],
        [v => v.p * v.a, 'The number of pairs is already the product of both sizes. Divide.']
      ]
    },
    {
      question: S`$|A| = @a$ and $|B| = @b$. What is the smallest number of elements that $A \cup B$ can have?`,
      first: { a: 8, b: 13 },
      draw: r => ({ a: r.int(3, 30), b: r.int(3, 30) }),
      work: v => ({ x: Math.max(v.a, v.b), m: Math.min(v.a, v.b) }),
      when: v => v.a !== v.b,
      explanation: S`The union contains the larger set, so it has at least @x elements. It has exactly @x when the set with @m elements lies inside the other one.`,
      check: v => v.x >= v.a && v.x >= v.b && (v.x === v.a || v.x === v.b),
      slips: [
        [v => v.a + v.b, 'That is the largest possible number, when the sets share nothing.'],
        [v => v.m, 'The union also contains every element of the larger set.']
      ]
    },
    {
      question: S`$A \setminus B$ contains the elements of $A$ that do not lie in $B$. How many elements does $A \setminus B$ have for $A = \{1, 2, \ldots, @a\}$ and $B = \{@c, @e, \ldots, @d\}$?`,
      first: { a: 15, c: 7, d: 24 },
      draw: r => ({ a: r.int(8, 40), c: r.int(3, 25), d: r.int(15, 70) }),
      work: v => ({ e: v.c + 1, x: v.c - 1, y: v.a - v.c + 1 }),
      when: v => v.c + 2 < v.a && v.a + 2 < v.d,
      explanation: S`The numbers from @c to @a also lie in $B$. The numbers below @c remain, and there are $@c - 1 = @x$ of them.`,
      slips: [
        [v => v.y, 'That is the number of elements that both sets share.'],
        [v => v.c, S`The number @c lies in $B$, so it drops out.`]
      ]
    },
    {
      question: S`A set $X$ contains all numbers from 1 to @k, and every element of $X$ lies in $\{1, 2, \ldots, @n\}$. How many such sets $X$ are there?`,
      first: { k: 3, d: 5 },
      draw: r => ({ k: r.int(2, 6), d: r.int(3, 9) }),
      work: v => ({ n: v.k + v.d, x: 2 ** v.d }),
      explanation: S`The numbers from 1 to @k are fixed. Each of the other $@n - @k = @d$ numbers is in or out, so there are $2^{@d} = @x$ sets.`,
      slips: [
        [v => 2 ** v.n, 'The first numbers are fixed. Only the others are free.'],
        [v => v.d, 'Each free number is in or out, and these choices multiply.']
      ]
    },
    {
      question: S`$A$ has @n elements. How many pairs $(a, b)$ in $A \times A$ have two different entries?`,
      first: { n: 6 },
      draw: r => ({ n: r.int(4, 25) }),
      work: v => ({ m: v.n - 1, q: v.n * v.n, x: v.n * (v.n - 1) }),
      explanation: S`There are @n choices for the first entry and @m for the second one: $@n \cdot @m = @x$.`,
      slips: [
        [v => v.q, 'That is the number of all pairs. Some of them have two equal entries.'],
        [v => v.x / 2, S`The pairs $(1, 2)$ and $(2, 1)$ are different, so both count.`]
      ]
    },
    {
      question: 'How many subsets of a set with @n elements have at least two elements?',
      first: { n: 5 },
      draw: r => ({ n: r.int(3, 11) }),
      work: v => ({ p: 2 ** v.n, x: 2 ** v.n - v.n - 1 }),
      explanation: S`There are $2^{@n} = @p$ subsets. One of them is empty, and @n have exactly one element. So $@p - 1 - @n = @x$ are left.`,
      slips: [
        [v => v.p - 1, 'The subsets with exactly one element do not count either.'],
        [v => v.p - v.n, 'The empty set has fewer than two elements as well.']
      ]
    },
    {
      question: 'In a group of $@n$ students, $@a$ speak Spanish and $@b$ speak French. You do not know how many speak both. What is the smallest possible number who speak both?',
      first: { n: 40, a: 25, b: 22 },
      draw: r => ({ n: r.pick([30, 35, 40, 45, 50, 60]), a: r.int(16, 42), b: r.int(15, 40) }),
      work: v => ({ x: v.a + v.b - v.n }),
      when: v => v.a < v.n && v.b < v.n && v.x >= 2 && v.x <= 20,
      hint: '<p>The union cannot be larger than the whole group.</p>',
      explanation: 'Inclusion-exclusion needs the overlap, which is not given. The union is at most $@n$, so the overlap is at least $@a + @b - @n = @x$. The bound is reached when every student speaks at least one of the two languages.',
      slips: [[v => Math.min(v.a, v.b), 'That is the largest possible overlap. For the smallest one, spread the two groups as far apart as the $@n$ students allow.'], [v => 0, 'The two groups add to more than $@n$ students, so some students must be in both.']]
    },
    {
      question: S`A lab tags genes with three labels. Label A marks $@a$ genes, B marks $@b$, C marks $@c$. The overlaps are $|A \cap B| = @d$, $|A \cap C| = @e$, $|B \cap C| = @f$, and $@t$ genes carry all three. How many genes carry at least one label?`,
      first: { t: 5, i: 7, j: 4, k: 3, o: 14, p: 9, q: 8 },
      draw: r => ({ t: r.int(2, 6), i: r.int(2, 8), j: r.int(2, 7), k: r.int(2, 6), o: r.int(5, 15), p: r.int(4, 12), q: r.int(3, 10) }),
      work: v => ({ d: v.i + v.t, e: v.j + v.t, f: v.k + v.t, a: v.o + v.i + v.j + v.t, b: v.p + v.i + v.k + v.t, c: v.q + v.j + v.k + v.t, x: v.o + v.p + v.q + v.i + v.j + v.k + v.t }),
      hint: '<p>Add the single sets, subtract the pairs, then repair the triple overlap.</p>',
      explanation: 'The result is $@a + @b + @c - (@d + @e + @f) + @t = @x$. A gene with all three labels is counted $3$ times, removed $3$ times, so it must be added back once.',
      slips: [[v => v.x - v.t, 'The genes with all three labels were added three times and removed three times. Add them back once.'], [v => v.a + v.b + v.c, 'A gene with two or three labels is counted more than once here. Subtract the overlaps.']]
    },
    {
      question: 'A device has $@n$ switches, each on or off. A setting is the set of switches that are on. How many settings have at least one switch on?',
      first: { n: 6 },
      draw: r => ({ n: r.int(3, 10) }),
      work: v => ({ p: 2 ** v.n, x: 2 ** v.n - 1 }),
      hint: '<p>Count all subsets of the $@n$ switches, then remove one.</p>',
      explanation: 'There are $2^{@n} = @p$ subsets. Only the empty set has no switch on, so the count is $@p - 1 = @x$.',
      slips: [[v => v.p, 'This count includes the setting with every switch off. The question asks for at least one switch on.'], [v => v.n, 'That counts only the settings with exactly one switch on. Several switches can be on together.']]
    }
  ];

  numbers['foundations::number-systems'] = [
    {
      question: 'What is the additive inverse of $-@a$?',
      first: { a: 7 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ x: v.a }),
      hint: '<p>The additive inverse of $a$ is $-a$, the number that gives 0 when added to $a$.</p>',
      explanation: 'Since $-@a + @x = 0$, the additive inverse of $-@a$ is $@x$.',
      solution: '$-(-@a) = @x$. Verify: $-@a + @x = 0$. ',
      slips: [[v => -v.a, 'That is the number itself. Its inverse is the number that brings the sum to zero.']]
    },
    {
      question: 'Simplify using the distributive property: $@a(x + @b) - @cx$',
      first: { a: 5, b: 3, c: 2 },
      draw: r => ({ a: r.int(3, 9), b: r.int(2, 9), c: r.int(2, 6) }),
      work: v => ({ k: v.a - v.c, p: v.a * v.b }),
      when: v => v.a - v.c >= 2,
      accept: v => [`${v.k}x+${v.p}`, `${v.k}x + ${v.p}`],
      hint: S`<p>Distribute: $@a \cdot x + @a \cdot @b = @ax + @p$. Then subtract $@cx$.</p>`,
      explanation: '$@ax + @p - @cx = @kx + @p$.',
      solution: '$@a(x+@b) - @cx = @ax + @p - @cx = @kx + @p$',
      check: v => [2, 5].every(x => v.a * (x + v.b) - v.c * x === v.k * x + v.p),
      slips: [[v => `${v.k}x+${v.b}`, 'The $@a$ multiplies both terms inside the bracket, the $@b$ as well.'], [v => `${v.a + v.c}x+${v.p}`, 'The term $@cx$ is subtracted. Check the sign when you combine the $x$ terms.']]
    },
    {
      question: S`The multiplicative inverse of $\frac{@p}{@q}$ is $\frac{a}{b}$. What is $a + b$?`,
      first: { p: 3, q: 5 },
      draw: r => { const { p, q } = coprimePair(r, 2, 11); return { p, q }; },
      work: v => ({ x: v.p + v.q }),
      hint: S`<p>The multiplicative inverse of $\frac{p}{q}$ is $\frac{q}{p}$.</p>`,
      explanation: S`Inverse of $\frac{@p}{@q}$ is $\frac{@q}{@p}$. So $a + b = @q + @p = @x$.`,
      solution: S`$\frac{@p}{@q} \cdot \frac{@q}{@p} = 1$. Answer: $@q + @p = @x$.`,
      slips: [[v => v.q - v.p, 'You subtracted. The question asks for the sum of the numerator and denominator of the inverse.'], [v => v.p * v.q, 'You multiplied the two parts. Add them.']]
    },
    {
      question: '$|-@a| =$?',
      first: { a: 7 },
      draw: r => ({ a: r.int(2, 40) }),
      work: v => ({ x: v.a }),
      explanation: 'Absolute value strips the sign: $|-@a| = @x$.',
      slips: [[v => -v.a, 'Absolute value is a distance from zero, so it is never negative.']]
    },
    {
      question: S`How far apart are $@a$ and $@b$ on the number line?`,
      first: { a: -8, b: 5 },
      draw: r => ({ a: r.int(-30, -2), b: r.int(2, 30) }),
      work: v => ({ x: v.b - v.a, i: -v.a }),
      when: v => v.a + v.b !== 0,
      explanation: S`It is @i steps from $@a$ to 0 and @b steps from 0 to $@b$. The distance is $@i + @b = @x$.`,
      slips: [
        [v => Math.abs(v.a + v.b), 'The two numbers lie on different sides of 0. Add their distances from 0.'],
        [v => -v.x, 'The size is right. A distance is never negative.']
      ]
    },
    {
      question: S`On the integers, define a new operation by $a \star b = a + b - @c$. Which number $e$ is its identity, so that $a \star e = a$ for every $a$?`,
      first: { c: 5 },
      draw: r => ({ c: r.int(2, 20) }),
      work: v => ({ x: v.c }),
      explanation: 'You need $a + e - @c = a$, so $e = @x$. An identity depends on the operation: ordinary addition has identity $0$.',
      check: v => [3, 8].every(a => a + v.x - v.c === a),
      slips: [[v => 0, 'Zero is the identity of ordinary addition. This operation also subtracts $@c$, and $e$ must make up for that.'], [v => -v.c, 'Check the sign: $a + e - @c$ must equal $a$.']]
    },
    {
      question: S`$@a \cdot @b = @a \cdot 100 - d$. What is $d$?`,
      first: { a: 7, c: 4 },
      draw: r => ({ a: r.int(3, 15), c: r.int(2, 9) }),
      work: v => ({ b: 100 - v.c, x: v.a * v.c }),
      hint: S`<p>Write the second factor as 100 minus a small number.</p>`,
      explanation: S`$@b = 100 - @c$, and the distributive property gives $@a \cdot @b = @a \cdot 100 - @a \cdot @c$. So $d = @a \cdot @c = @x$.`,
      slips: [
        [v => v.c, S`Each of the @a groups is too large by this number. Multiply it by @a.`],
        [v => v.a * v.b, 'That is the value of the product itself. The question asks for the part that is taken away.']
      ]
    },
    {
      question: S`Find a good order and work it out without a calculator: $@p \cdot @n \cdot @q$`,
      first: { p: 4, n: 17, q: 25 },
      draw: r => { const [p, q] = r.pick([[4, 25], [2, 50], [5, 20], [8, 125], [25, 4], [50, 2]]); return { p, n: r.int(11, 49), q }; },
      work: v => ({ h: v.p * v.q, x: v.p * v.n * v.q }),
      when: v => v.n % 10 !== 0,
      explanation: S`$@p \cdot @q = @h$, and then $@h \cdot @n = @x$.`,
      slips: [
        [v => v.n * (v.p + v.q), 'You added two of the factors. All three are multiplied.'],
        [v => v.x / 10, 'Count the zeros again.']
      ]
    },
    {
      question: S`Write $0.\overline{@d}$ as a fraction in lowest terms. The line means that both digits repeat without end.`,
      first: { k: 12 },
      draw: r => ({ k: r.int(4, 32) }),
      work: (v, w) => ({ d: 3 * v.k, f: w.frac(3 * v.k, 99) }),
      when: v => v.k % 11 !== 0,
      accept: (v, w) => [w.slash(v.d, 99)],
      hint: S`<p>Compare the number with 100 times the number.</p>`,
      explanation: S`Call the number $x$. In $100x - x$ the repeating digits cancel, so $99x = @d$. This gives $x = \frac{@d}{99} = @f$.`,
      check: v => Math.abs(v.d / 99 - Number(`0.${String(v.d).repeat(6)}`)) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.d, 100), 'That decimal ends after two digits. Here the digits go on without end.'],
        [(v, w) => w.slash(v.d, 90), 'Two digits repeat, so the number moves by two places. Compare it with 100 times the number.']
      ]
    },
    {
      question: 'LCM of @a and @b:',
      first: { g: 6, p: 2, q: 3 },
      draw: r => ({ g: r.int(2, 9), ...coprimePair(r, 2, 7) }),
      work: v => ({ a: v.g * v.p, b: v.g * v.q, s: factored(v.g * v.p), t: factored(v.g * v.q), u: factored(v.g * v.p * v.q), x: v.g * v.p * v.q }),
      explanation: '$@a = @s$, $@b = @t$. LCM $= @u = @x$.',
      check: v => v.x === lcm(v.a, v.b),
      slips: [[v => v.a * v.b, 'The product is a common multiple, but not the least one. The shared factors were counted twice.'], [v => v.g, 'That is the greatest common factor. The least common multiple is at least as large as $@b$.']]
    },
    {
      question: '$(-@a)(-@b) =$?',
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ x: v.a * v.b }),
      explanation: 'Negative times negative is positive: $(-@a)(-@b) = @x$.',
      check: v => v.x === v.a * v.b,
      slips: [[v => -v.x, 'Check the sign. Two negative factors give a positive product.'], [v => -v.a - v.b, 'Brackets side by side mean a product, so multiply the two numbers.']]
    },
    {
      question: S`How many integers $n$ satisfy $-@a \le n \lt @b$?`,
      first: { a: 4, b: 7 },
      draw: r => ({ a: r.int(2, 20), b: r.int(3, 25) }),
      work: v => ({ c: v.b - 1, x: v.a + v.b }),
      when: v => v.a !== v.b,
      explanation: S`There are @a negative integers, the zero, and @c positive ones. Together these are $@a + 1 + @c = @x$.`,
      slips: [
        [v => v.x + 1, S`The number @b itself does not satisfy the condition.`],
        [v => v.x - 1, 'Zero is an integer as well.']
      ]
    },
    {
      question: S`$\lfloor x \rfloor$ is the greatest integer that is not larger than $x$. What is $\lfloor -@d \rfloor$?`,
      first: { n: 3, k: 7 },
      draw: r => ({ n: r.int(1, 30), k: r.int(1, 9) }),
      work: (v, w) => ({ d: w.round(v.n + v.k / 10, 1), m: v.n + 1, x: -v.n - 1 }),
      explanation: S`$-@d$ lies between $-@m$ and $-@n$. The integer $-@n$ is larger than $-@d$, so the answer is $-@m$.`,
      check: v => Math.floor(-v.d) === v.x,
      slips: [
        [v => -v.n, 'This integer is larger than the number, because it lies to its right.'],
        [v => v.n, 'The number is negative, so the integer to its left is negative as well.']
      ]
    },
    {
      question: S`What is the greatest integer below $\sqrt{@n}$?`,
      first: { x: 7, d: 6 },
      draw: r => ({ x: r.int(4, 20), d: r.int(1, 38) }),
      work: v => ({ n: v.x * v.x + v.d, p: v.x * v.x, m: v.x + 1, q: (v.x + 1) ** 2 }),
      when: v => v.d <= 2 * v.x,
      explanation: S`$@x^2 = @p$ is smaller than @n, and $@m^2 = @q$ is larger. So the root lies between @x and @m.`,
      check: v => v.x < Math.sqrt(v.n) && v.x + 1 > Math.sqrt(v.n),
      slips: [
        [v => v.m, S`Square this number. The result is larger than @n.`],
        [v => Math.floor(v.n / 2), 'You halved the number. Look for a number that gives it when you multiply it by itself.']
      ]
    },
    {
      question: S`On the integers, define a new operation by $a \star b = a + b - @k$. Which number $x$ gives $@a \star x = @k$?`,
      first: { k: 6, a: 4 },
      draw: r => ({ k: r.int(2, 12), a: r.int(1, 20) }),
      work: v => ({ x: 2 * v.k - v.a, s: 2 * v.k }),
      when: v => v.a !== v.k && v.x !== 0 && v.a !== v.s,
      explanation: S`The rule gives $@a + x - @k = @k$. So $x = @k + @k - @a = @x$.`,
      slips: [
        [v => v.k - v.a, S`That works for ordinary addition. The new operation also takes away @k.`],
        [v => v.k, S`Try it: $@a \star @k$ gives @a.`]
      ]
    },
    {
      question: S`Floor function: $\lfloor @d \rfloor =$?`,
      first: { n: 3, t: 7 },
      draw: r => ({ n: r.int(2, 19), t: r.int(1, 9) }),
      work: (v, w) => ({ d: w.round(v.n + v.t / 10, 1), x: v.n }),
      explanation: S`Floor: greatest integer $\leq @d$. $\lfloor @d \rfloor = @x$.`,
      slips: [[v => v.n + 1, 'The floor never goes above the number. It moves down to the nearest integer.']]
    },
    {
      question: S`A number times its reciprocal is 1. What is the reciprocal of $@d$?`,
      first: { d: 0.25 },
      draw: r => ({ d: r.pick([0.5, 0.2, 0.25, 0.1, 0.125, 0.05, 0.04, 0.02, 0.01, 0.4, 0.8, 1.25, 2.5]) }),
      work: (v, w) => ({ x: w.round(1 / v.d, 2) }),
      hint: S`<p>Which number times this one gives 1?</p>`,
      explanation: S`$@d \cdot @x = 1$, so the reciprocal of $@d$ is $@x$.`,
      check: v => Math.abs(v.d * v.x - 1) < 1e-9,
      slips: [
        [v => -v.d, 'That is the opposite. The sum of a number and its opposite is 0.'],
        [(v, w) => w.round(1 - v.d, 3), 'These two numbers add to 1. The product must be 1.']
      ]
    },
    {
      question: S`A clock with 12 hours shows @h o'clock. Which hour does it show @n hours later?`,
      first: { h: 9, n: 40 },
      draw: r => ({ h: r.int(1, 11), n: r.int(20, 100) }),
      work: v => { const s = v.h + v.n, x = (s - 1) % 12 + 1; return { s, x, q: (s - x) / 12 }; },
      when: v => v.q >= 2 && v.n % 12 !== 0,
      hint: S`<p>After 12 hours the clock shows the same hour again.</p>`,
      explanation: S`$@h + @n = @s$. Take away @q full rounds of 12 hours: $@s - @q \cdot 12 = @x$.`,
      slips: [
        [v => v.n % 12, S`That is what remains after full rounds. Count it from @h.`],
        [v => v.s, 'The clock starts again after 12. Take away the full rounds.']
      ]
    },
    {
      question: S`Write $\frac{@p}{@q}$ as a decimal.`,
      first: { p: 3, q: 8 },
      draw: r => ({ p: r.int(1, 39), q: r.pick([4, 5, 8, 20, 25, 40, 50]) }),
      work: v => ({ x: v.p / v.q }),
      when: v => gcd(v.p, v.q) === 1 && v.p < 2 * v.q && v.p > 1,
      explanation: S`$\frac{@p}{@q} = @p \div @q = @x$.`,
      slips: [
        [(v, w) => w.round(v.q / v.p, 3), 'You divided the lower number by the upper one.'],
        [v => Number(`${v.p}.${v.q}`), 'The bar stands for a division. Divide the upper number by the lower one.']
      ]
    },
    {
      question: S`The number $@b_2$ is written in base 2. Which number is it in base 10?`,
      first: { x: 21 },
      draw: r => ({ x: r.int(9, 100) }),
      work: v => { const b = v.x.toString(2), parts = b.split('').map((d, i) => (d === '1' ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean); return { b, s: parts.join(' + '), n: parts.length }; },
      when: v => v.n >= 2,
      hint: S`<p>From the right, the places are worth 1, 2, 4, 8, 16, and so on.</p>`,
      explanation: S`From the right, the places are worth 1, 2, 4, 8, 16, and so on. The ones stand for $@s = @x$.`,
      slips: [
        [v => v.n, 'You counted the ones. Each one has the value of its place.'],
        [v => parseInt(v.b.split('').reverse().join(''), 2), 'You read the number from the wrong end. The place with the value 1 is at the right end.']
      ]
    },
    {
      question: S`Which number lies halfway between $@a$ and $@b$ on the number line?`,
      first: { a: -4, b: 10 },
      draw: r => ({ a: r.int(-30, -2), b: r.int(2, 40) }),
      work: v => ({ s: v.a + v.b, x: (v.a + v.b) / 2, d: (v.b - v.a) / 2 }),
      when: v => whole(v.x) && v.x !== 0,
      explanation: S`Halfway is half of the sum: $\frac{@a + @b}{2} = \frac{@s}{2} = @x$. It lies @d steps from each of the two numbers.`,
      slips: [
        [v => v.d, S`That is the distance from each number to the middle. Start at $@a$ and go that far to the right.`],
        [v => v.s, 'Halve this sum.']
      ]
    },
    {
      question: S`Euler's totient: $\phi(@n) =$? (count integers $1 \leq k \leq @n$ coprime to @n)`,
      first: { n: 12 },
      draw: r => ({ n: r.pick([9, 12, 14, 15, 16, 20, 21, 22, 25, 26, 27, 28]) }),
      work: v => { const found = range(1, v.n).filter(k => gcd(k, v.n) === 1); return { s: found.join(', '), x: found.length }; },
      explanation: S`Coprime to @n: @s. $\phi(@n) = @x$.`,
      check: v => Math.round(exponents(v.n).reduce((t, [p]) => t * (1 - 1 / p), v.n)) === v.x,
      slips: [[v => divisors(v.n), 'You counted divisors. Count the numbers that share no factor with $@n$ except $1$.'], [v => v.n - 1, 'Every smaller number is coprime only when the number is prime. Cross out those that share a prime factor with $@n$.']]
    },
    {
      question: S`Modular arithmetic: $@n \mod @m =$?`,
      first: { m: 5, q: 3, x: 2 },
      draw: r => ({ m: r.int(3, 12), q: r.int(2, 9), x: r.int(1, 11) }),
      work: v => ({ n: v.q * v.m + v.x }),
      when: v => v.x < v.m,
      explanation: '$@n = @q(@m) + @x$. Remainder is $@x$.',
      check: v => v.n % v.m === v.x,
      slips: [[v => v.q, 'That is the quotient. The question asks for what is left over.']]
    },
    {
      question: S`What is the smallest positive integer $n$ for which $\sqrt{@a \cdot n}$ is an integer?`,
      first: { x: 3, m: 4 },
      draw: r => ({ x: r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]), m: r.int(2, 6) }),
      work: v => ({ s: v.m * v.m, a: v.x * v.m * v.m, r: v.x * v.m }),
      explanation: S`$@a = @s \cdot @x$, and @s is a square number already. The factor @x needs a second @x: $\sqrt{@a \cdot @x} = @m \cdot @x = @r$. So $n = @x$.`,
      check: v => whole(Math.sqrt(v.a * v.x)) && range(1, v.x - 1).every(n => !whole(Math.sqrt(v.a * n))),
      slips: [
        [v => v.a, S`This works, because $\sqrt{@a \cdot @a} = @a$. A smaller number works as well.`],
        [v => v.r, 'That is the value of the root. The question asks for $n$.']
      ]
    },
    {
      question: S`The number $i$ has the square $i^2 = -1$. What is $i^{@n}$?`,
      first: { n: 7 },
      draw: r => ({ n: r.int(5, 60) }),
      work: v => { const k = v.n % 4; return { k, x: ['1', 'i', '-1', '-i'][k], y: ['-1', '-i', '1', 'i'][k], z: ['fourth', 'first', 'second', 'third'][k] }; },
      accept: v => [v.x],
      explanation: S`The powers repeat in the order $i$, $-1$, $-i$, $1$. Dividing @n by 4 leaves the remainder @k, so this is the @z number in the list: $i^{@n} = @x$.`,
      check: v => { let a = 1, b = 0; for (let j = 0; j < v.n; j++) [a, b] = [-b, a]; return v.x === (b ? (b < 0 ? '-i' : 'i') : String(a)); },
      slips: [[v => v.y, S`The sign is wrong. Divide @n by 4 and look at the remainder.`]]
    },
    {
      question: 'What is the smallest positive integer that leaves the remainder @a when you divide it by @p, and the remainder @b when you divide it by @q?',
      first: { p: 5, q: 7, a: 3, b: 4 },
      draw: r => { const [p, q] = r.pick([[3, 5], [4, 5], [3, 7], [5, 7], [4, 7], [5, 8], [4, 9], [7, 8], [5, 9]]); return { p, q, a: r.int(1, p - 1), b: r.int(1, q - 1) }; },
      work: v => { let x = v.b; while (x % v.p !== v.a) x += v.q; const l = []; for (let n = v.b; n <= x; n += v.q) l.push(n); return { x, l: l.join(', '), k: (x - v.a) / v.p, y: v.p + v.a }; },
      when: v => v.a !== v.b && v.x > v.q + v.b && v.x !== v.y,
      explanation: S`These numbers leave the remainder @b for @q: @l. Only the last one also leaves the remainder @a for @p, because $@p \cdot @k + @a = @x$.`,
      slips: [
        [v => v.y, S`Divide this number by @q and look at the remainder.`],
        [v => v.q + v.b, S`Divide this number by @p and look at the remainder.`]
      ]
    },
    {
      question: 'Write $@n$ as a product of primes. What is the exponent of $3$?',
      first: { a: 2, x: 3, p: 7 },
      draw: r => ({ a: r.int(1, 3), x: r.int(2, 5), p: r.pick([5, 7, 11]) }),
      work: v => ({ n: 2 ** v.a * 3 ** v.x * v.p, s: factored(2 ** v.a * 3 ** v.x * v.p) }),
      when: v => v.n <= 4000,
      hint: '<p>Divide by $3$ until it no longer goes in evenly.</p>',
      explanation: '$@n = @s$, so the exponent of $3$ is $@x$.',
      check: v => v.n % 3 ** v.x === 0 && v.n % 3 ** (v.x + 1) !== 0,
      slips: [[v => v.a, 'That is the exponent of $2$. Count the factors of $3$.'], [v => 3 ** v.x, 'That is the whole power of $3$. The exponent counts how many times $3$ appears.']]
    },
    {
      question: S`How many positive divisors does $@n = 3^@a \cdot 5^@b$ have?`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 5), b: r.int(2, 4) }),
      work: v => ({ n: 3 ** v.a * 5 ** v.b, c: v.a + 1, d: v.b + 1, x: (v.a + 1) * (v.b + 1) }),
      when: v => v.n <= 20000,
      hint: '<p>A divisor chooses how many of each prime to keep, including zero.</p>',
      explanation: S`The exponent of $3$ can be $0$ to $@a$, and the exponent of $5$ can be $0$ to $@b$. That gives $@c \cdot @d = @x$ divisors.`,
      slips: [[v => v.a * v.b, 'Each exponent can also be zero, so each prime has one more choice than its exponent.'], [v => v.a + v.b, 'The choices for the two primes combine, so multiply the numbers of choices.']]
    },
    {
      question: 'How many positive divisors does $@m^2$ have?',
      first: { m: 12 },
      draw: r => ({ m: r.pick([6, 10, 12, 14, 15, 18, 20, 24, 28, 30, 36, 40, 45, 50, 54, 56, 60, 72]) }),
      work: v => ({ s: factored(v.m ** 2), t: exponents(v.m).map(([, e]) => 2 * e + 1).join(S` \cdot `), c: divisors(v.m), d: divisors(v.m) ** 2, x: divisors(v.m ** 2) }),
      hint: '<p>Factor $@m^2$ into primes first. Do not square the divisor count of $@m$.</p>',
      explanation: '$@m^2 = @s$, so it has $@t = @x$ divisors. Squaring the count for $@m$ gives $@d$, which is wrong because divisor counts do not square.',
      slips: [[v => v.d, 'You squared the divisor count of $@m$. Factor the square and count again.'], [v => v.c, 'That is the count for $@m$. The square has larger exponents, so it has more divisors.']]
    },
    {
      question: 'How many positive divisors of $@n$ are odd?',
      first: { a: 3, b: 2, c: 1 },
      draw: r => ({ a: r.int(1, 4), b: r.int(1, 3), c: r.int(1, 2) }),
      work: v => ({ n: 2 ** v.a * 3 ** v.b * 5 ** v.c, s: factored(2 ** v.a * 3 ** v.b * 5 ** v.c), t: factored(3 ** v.b * 5 ** v.c), d: v.b + 1, e: v.c + 1, x: (v.b + 1) * (v.c + 1) }),
      when: v => v.n <= 3000,
      hint: '<p>An odd divisor keeps no factor of $2$.</p>',
      explanation: S`$@n = @s$. Drop the power of $2$. The odd divisors come from $@t$, which gives $@d \cdot @e = @x$.`,
      check: v => range(1, v.n).filter(d => d % 2 && v.n % d === 0).length === v.x,
      slips: [[v => (v.a + 1) * v.x, 'That counts all divisors. An odd divisor takes no factor of $2$.'], [v => v.b * v.c, 'Each odd prime may also be left out, so it has one more choice than its exponent.']]
    },
    {
      question: S`@w lockers start closed. Pass $k$, for $k = 1, 2, \ldots, @n$, changes the state of every locker whose number is a multiple of $k$. How many lockers end open?`,
      first: { w: 'One hundred', n: 100 },
      draw: r => { const [w, n] = r.pick([['Forty', 40], ['Fifty', 50], ['Seventy', 70], ['Ninety', 90], ['One hundred', 100], ['One hundred fifty', 150], ['Two hundred', 200], ['Three hundred', 300], ['Five hundred', 500]]); return { w, n }; },
      work: v => { const x = Math.floor(Math.sqrt(v.n)); return { x, m: x * x }; },
      hint: '<p>Locker $n$ changes once for each divisor of $n$. Which numbers have an odd number of divisors?</p>',
      explanation: S`Divisors pair up as $d$ and $n/d$, so the count is odd only when $d = n/d$ happens, that is when $n$ is a square. The squares up to $@n$ are $1, 4, 9, \ldots, @m$, which makes $\sqrt{@m} = @x$ lockers.`,
      check: v => range(1, v.n).filter(n => divisors(n) % 2).length === v.x,
      slips: [[v => v.n / 2, 'Half is a guess about the pattern. Follow locker $12$ and locker $16$ through every pass and compare.'], [v => v.n - v.x, 'That is the number of closed lockers. The question asks for the open ones.']]
    },
    {
      question: 'A gear with $@a$ teeth drives a gear with $@b$ teeth. Two marked teeth touch now. After how many full turns of the $@a$-tooth gear do the same two teeth first touch again?',
      first: { g: 12, p: 7, x: 5 },
      draw: r => ({ g: r.int(4, 16), p: r.int(3, 9), x: r.int(2, 9) }),
      work: v => ({ a: v.g * v.p, b: v.g * v.x, s: factored(v.g * v.p), t: factored(v.g * v.x), l: v.g * v.p * v.x }),
      when: v => gcd(v.p, v.x) === 1 && v.p !== v.x && v.a >= 18 && v.a <= 96 && v.b >= 18 && v.b <= 96,
      hint: '<p>Find the least number of teeth that is a multiple of both $@a$ and $@b$.</p>',
      explanation: '$@a = @s$ and $@b = @t$, so the least common multiple is $@l$ teeth, which is $@l/@a = @x$ turns.',
      slips: [[v => v.p, 'That is the number of turns of the other gear. Divide the common multiple by $@a$.'], [v => v.b, 'This many turns does bring the teeth together, but an earlier meeting exists. Use the least common multiple.']]
    },
    {
      question: 'What is the smallest positive integer with exactly $@k$ positive divisors?',
      first: { k: 10 },
      draw: r => ({ k: r.pick(counts)[0] }),
      work: v => { const [, s, t] = counts.find(c => c[0] === v.k); return { s, t, m: v.k - 1, h: shape(s, t), l: lowest(s, t), z: 2 ** (v.k - 1), x: smallestWith(v.k) }; },
      hint: '<p>Write $@k = @s \\cdot @t$, which suggests $@h$. Compare with $p^{@m}$.</p>',
      explanation: 'The shapes are $p^{@m}$ (smallest $2^{@m} = @z$) and $@h$ (smallest $@l = @x$). The answer is $@x$.',
      slips: [[v => v.z, 'A single prime power works, but a smaller number uses two different primes.'], [v => 2 ** (v.t - 1) * 3 ** (v.s - 1), 'Give the larger exponent to the smaller prime.']]
    }
  ];

  numbers['foundations::basic-arithmetic'] = [
    {
      question: '<strong>Apply it (rate):</strong> A printer prints $@n$ pages in $@m$ minutes at a steady rate. How many pages per minute?',
      first: { m: 4, x: 22.5 },
      draw: r => ({ m: r.pick([4, 5, 6, 8]), x: r.int(8, 40) + r.pick([0, 0.5]) }),
      work: v => ({ n: v.m * v.x }),
      when: v => whole(v.n),
      accept: (v, w) => (whole(v.x) ? [v.x, String(v.x)] : [v.x, String(v.x), w.slash(v.n, v.m)]),
      explanation: S`Division as "per one": $@n \div @m = @x$ pages each minute.`,
      slips: [[v => v.m / v.n, 'That is minutes per page. Divide the pages by the minutes.'], [v => v.n - v.m, 'A rate comes from a division, the pages shared over the minutes.']]
    },
    {
      question: S`<strong>Apply it (measuring):</strong> How many $\frac{@p}{@q}$-meter ribbons can be cut from a $@l$-meter roll?`,
      first: { p: 2, q: 3, k: 3 },
      draw: r => { const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 6]]); return { p, q, k: r.int(2, 6) }; },
      work: v => ({ l: v.p * v.k, x: v.q * v.k }),
      when: v => v.l <= 24,
      explanation: S`The grouping face: $@l \div \frac{@p}{@q} = @l \times \frac{@q}{@p} = @x$. A shorter unit fits more times.`,
      slips: [[v => v.l * v.p / v.q, S`You multiplied by $\frac{@p}{@q}$. To count how many pieces fit, divide by the length of one piece.`]]
    },
    {
      question: S`<strong>Apply it (fraction as operator):</strong> A recipe uses $\frac{@p}{@q}$ of a $@n$-gram bag of sugar. How many grams?`,
      first: { p: 3, q: 4, u: 50 },
      draw: r => { const [p, q] = r.pick([[3, 4], [2, 3], [2, 5], [3, 5], [4, 5], [5, 8], [3, 8]]); return { p, q, u: r.pick([25, 30, 40, 50, 60, 75, 100]) }; },
      work: v => ({ n: v.q * v.u, x: v.p * v.u }),
      when: v => v.n <= 750,
      explanation: S`"$\frac{@p}{@q}$ of $@n$": divide first, $@n \div @q = @u$, then $@u \times @p = @x$.`,
      slips: [[v => v.u, S`That is $\frac{1}{@q}$ of the bag. The recipe uses $@p$ of those parts.`], [v => v.n * v.q / v.p, 'You divided by the fraction. A part of the bag must be less than the whole bag, so multiply.']]
    },
    {
      question: S`<strong>Apply it (undo an operator):</strong> $\frac{@p}{@q}$ of a number is $@g$. What is the number?`,
      first: { p: 3, q: 4, k: 6 },
      draw: r => { const [p, q] = r.pick([[3, 4], [2, 3], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7]]); return { p, q, k: r.int(3, 12) }; },
      work: v => ({ g: v.p * v.k, x: v.q * v.k }),
      explanation: S`Undo the scaling by dividing: $@g \div \frac{@p}{@q} = @g \times \frac{@q}{@p} = @x$. Check: $\frac{@p}{@q}\times @x = @g$.`,
      slips: [[v => v.g * v.p / v.q, S`You took $\frac{@p}{@q}$ of $@g$. Here $@g$ is already the part, so the number is larger. Divide by the fraction.`]]
    },
    {
      question: '<strong>Apply it (GCF in the wild):</strong> A $@a$ cm by $@b$ cm board is tiled with identical squares and no cutting. What is the largest square side, in cm?',
      first: { g: 12, p: 3, q: 4 },
      draw: r => ({ g: r.int(4, 18), ...coprimePair(r, 2, 7) }),
      work: v => {
        const a = v.g * v.q, b = v.g * v.p, steps = [];
        for (let m = a, n = b; n; [m, n] = [n, m % n]) steps.push(`$${m} \\bmod ${n} = ${m % n}$`);
        return { a, b, s: steps.join(', then '), x: v.g };
      },
      explanation: 'The side must divide both $@a$ and $@b$, so take the GCF. Euclid: @s, so the side is $@x$ cm.',
      check: v => gcd(v.a, v.b) === v.x,
      slips: [[v => v.b, 'A square with the shorter side does not fill the longer side evenly. The side must divide both $@a$ and $@b$.'], [v => lcm(v.a, v.b), 'That is the least common multiple. A square tile cannot be longer than the board.']]
    },
    {
      question: '<strong>Apply it (LCM in the wild):</strong> Two buses leave together; one departs every $@a$ minutes, the other every $@b$. After how many minutes do they next leave together?',
      first: { g: 3, p: 4, q: 5 },
      draw: r => ({ g: r.int(2, 6), ...coprimePair(r, 2, 7) }),
      work: v => ({ a: v.g * v.p, b: v.g * v.q, c: v.g * v.p * v.g * v.q, x: v.g * v.p * v.q }),
      when: v => v.a >= 6 && v.x <= 180,
      explanation: S`The next shared time is the LCM: $\operatorname{lcm}(@a,@b) = \frac{@a \times @b}{\gcd(@a,@b)}$, which is $\frac{@c}{@g} = @x$ minutes.`,
      check: v => v.x === lcm(v.a, v.b),
      slips: [[v => v.a + v.b, 'The sum is not a departure time of both buses. Find the first number that is a multiple of $@a$ and of $@b$.'], [v => v.c, 'The buses do meet then, but they meet earlier too. Divide out the shared factor.']]
    },
    {
      question: S`$@a \times @b =$?`,
      first: { a: 7, b: 8 },
      draw: r => ({ a: r.int(3, 12), b: r.int(3, 12) }),
      work: v => ({ x: v.a * v.b }),
      explanation: S`$@a \times @b = @x$.`,
      slips: [[v => v.a + v.b, 'You added. The sign asks for groups of equal size, so multiply.'], [v => v.a * (v.b - 1), 'You are one group short. Count $@b$ groups of $@a$.']]
    },
    {
      question: S`Simplify: $\frac{@a}{@b}$`,
      first: { g: 6, p: 2, q: 3 },
      draw: r => ({ g: r.int(2, 9), ...coprimePair(r, 2, 11) }),
      work: v => ({ a: v.g * v.p, b: v.g * v.q }),
      accept: (v, w) => [w.slash(v.p, v.q)],
      explanation: S`GCF of $@a$ and $@b$ is $@g$. $\frac{@a \div @g}{@b \div @g} = \frac{@p}{@q}$.`,
      check: v => v.a * v.q === v.b * v.p && gcd(v.p, v.q) === 1,
      slips: [[(v, w) => w.slash(v.q, v.p), 'The fraction is upside down. Keep the top number on top.'], [(v, w) => w.slash(v.a - v.g, v.b - v.g), 'Subtracting from both parts changes the value. Divide both by the common factor.']]
    },
    {
      question: 'Convert @d to a fraction:',
      first: { n: 75 },
      draw: r => ({ n: r.int(2, 98) }),
      work: (v, w) => ({ d: w.round(v.n / 100, 2), p: v.n / gcd(v.n, 100), q: 100 / gcd(v.n, 100) }),
      when: v => v.n % 10 !== 0 && gcd(v.n, 100) > 1,
      accept: (v, w) => [w.slash(v.n, 100)],
      explanation: S`$@d = \frac{@n}{100} = \frac{@p}{@q}$.`,
      slips: [[(v, w) => w.slash(v.n, 10), 'Two decimal places mean hundredths, so the denominator is $100$.']]
    },
    {
      question: S`$\frac{@a}{@d} + \frac{@b}{@d} =$?`,
      first: { a: 2, b: 3, d: 7 },
      draw: r => ({ a: r.int(1, 7), b: r.int(2, 8), d: r.int(5, 17) }),
      work: v => ({ s: v.a + v.b }),
      when: v => v.s < v.d && gcd(v.s, v.d) === 1 && v.a > 1,
      accept: (v, w) => [w.slash(v.s, v.d)],
      explanation: S`Same denominator: $\frac{@a+@b}{@d} = \frac{@s}{@d}$.`,
      check: v => Math.abs(v.a / v.d + v.b / v.d - v.s / v.d) < 1e-12,
      slips: [[(v, w) => w.slash(v.s, 2 * v.d), 'The denominators were added too. They name the size of the parts, and the size stays the same.']]
    },
    {
      question: S`Evaluate: $(@a + @b)^2 - @c \times @d =$?`,
      first: { a: 2, b: 3, c: 4, d: 3 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 6), c: r.int(2, 6), d: r.int(2, 6) }),
      work: v => ({ s: v.a + v.b, q: (v.a + v.b) ** 2, p: v.c * v.d, x: (v.a + v.b) ** 2 - v.c * v.d }),
      when: v => v.x > 0,
      explanation: S`$(@s)^2 - @p = @q - @p = @x$. Parentheses, exponents, multiplication, subtraction.`,
      slips: [[v => v.a ** 2 + v.b ** 2 - v.p, 'You squared each term in the bracket. Add inside the bracket first, then square.'], [v => (v.q - v.c) * v.d, 'You subtracted before you multiplied. The product comes first.']]
    },
    {
      question: S`$\frac{@a}{@b} + \frac{@c}{@d} =$?`,
      first: { a: 1, b: 4, c: 2, d: 3 },
      draw: r => ({ a: r.int(1, 7), b: r.int(2, 9), c: r.int(1, 7), d: r.int(2, 9) }),
      work: (v, w) => { const m = lcm(v.b, v.d), i = v.a * m / v.b, j = v.c * m / v.d, n = i + j; return { m, i, j, n, e: gcd(n, m) > 1 ? ` = ${w.frac(n, m)}` : '' }; },
      when: v => v.a < v.b && v.c < v.d && v.b !== v.d && gcd(v.a, v.b) === 1 && gcd(v.c, v.d) === 1 && !whole(v.n / v.m),
      accept: (v, w) => [w.slash(v.n, v.m)],
      explanation: S`Both denominators divide @m: $\frac{@i}{@m} + \frac{@j}{@m} = \frac{@n}{@m}@e$.`,
      slips: [
        [(v, w) => w.slash(v.a + v.c, v.b + v.d), 'You added the denominators. Bring both fractions to the same denominator first.'],
        [(v, w) => w.slash(v.a + v.c, v.m), 'When the denominator grows, the numerator must grow by the same factor.']
      ]
    },
    {
      question: S`Write the mixed number $@w\frac{@a}{@b}$ as a single fraction.`,
      first: { w: 3, a: 2, b: 5 },
      draw: r => ({ w: r.int(2, 8), a: r.int(1, 7), b: r.int(3, 9) }),
      work: v => ({ m: v.w * v.b, n: v.w * v.b + v.a }),
      when: v => v.a < v.b && gcd(v.a, v.b) === 1 && !(v.n === 50 && v.b === 9),
      accept: v => [`${v.n}/${v.b}`],
      explanation: S`The @w wholes are $\frac{@m}{@b}$, because each one has @b parts. With the other @a that is $\frac{@m}{@b} + \frac{@a}{@b} = \frac{@n}{@b}$.`,
      slips: [
        [v => `${v.w + v.a}/${v.b}`, S`One whole has @b parts of this size. Change the wholes into parts first.`],
        [v => `${v.w * v.a}/${v.b}`, 'The fraction is added to the wholes. You multiplied.']
      ]
    },
    {
      question: S`$@a - @b \div @c \cdot @d =$?`,
      first: { a: 50, c: 4, q: 6, d: 3 },
      draw: r => ({ a: r.int(30, 99), c: r.int(2, 6), q: r.int(2, 9), d: r.int(2, 6) }),
      work: v => ({ b: v.c * v.q, p: v.q * v.d, x: v.a - v.q * v.d }),
      when: v => v.x > 0 && v.a > v.b && v.c !== v.d,
      explanation: S`From left to right, $@b \div @c = @q$ and $@q \cdot @d = @p$. The subtraction comes last: $@a - @p = @x$.`,
      slips: [
        [(v, w) => w.round(v.a - v.b / (v.c * v.d), 3), 'Division and multiplication have the same rank. Work from left to right.'],
        [(v, w) => w.round((v.a - v.b) / v.c * v.d, 3), 'Division and multiplication come before the subtraction.']
      ]
    },
    {
      question: '@n students travel in vans with @s seats each. How many vans do they need?',
      first: { n: 75, s: 9 },
      draw: r => ({ n: r.int(30, 200), s: r.int(6, 15) }),
      work: v => { const k = Math.floor(v.n / v.s); return { k, p: k * v.s, r: v.n % v.s, x: k + 1 }; },
      when: v => v.r >= 2 && v.k >= 2,
      explanation: S`@k full vans carry $@k \cdot @s = @p$ students. The other @r students need one more van, so the number is $@k + 1 = @x$.`,
      slips: [
        [v => v.k, 'Some students are left over. They need a van as well.'],
        [(v, w) => w.round(v.n / v.s, 2), 'Nobody can order a part of a van. Think about the students who are left over.']
      ]
    },
    {
      question: 'The average of four numbers is @m. Three of them are @a, @b, and @c. What is the fourth one?',
      first: { m: 15, a: 12, b: 9, c: 20 },
      draw: r => ({ m: r.int(10, 40), a: r.int(5, 50), b: r.int(5, 50), c: r.int(5, 50) }),
      work: v => ({ s: 4 * v.m, t: v.a + v.b + v.c, x: 4 * v.m - v.a - v.b - v.c }),
      when: v => v.x >= 3 && v.x <= 60 && v.x !== v.m && new Set([v.a, v.b, v.c, v.x]).size === 4,
      explanation: S`All four numbers add to $4 \cdot @m = @s$. The three known ones add to @t, so the fourth is $@s - @t = @x$.`,
      slips: [
        [(v, w) => w.round(v.t / 3, 2), 'That is the average of the three known numbers.'],
        [v => v.m, 'The fourth number equals the average only when the other three have the same average.']
      ]
    },
    {
      question: S`$@a \cdot @b =$?`,
      first: { p: 6, q: 7 },
      draw: r => ({ p: r.int(2, 9), q: r.int(2, 12) }),
      work: (v, w) => ({ a: v.p / 10, b: v.q / 100, r: v.p * v.q, x: w.round(v.p * v.q / 1000, 3) }),
      when: v => v.q !== 10,
      explanation: S`$@p \cdot @q = @r$. The two factors have three decimal places together, so the result is $@x$.`,
      check: v => Math.abs(v.a * v.b - v.x) < 1e-9,
      slips: [
        [(v, w) => w.round(v.r / 100, 3), 'Count the decimal places of both factors together.'],
        [(v, w) => w.round(v.r / 10000, 5), 'You moved the decimal point one place too far.']
      ]
    },
    {
      question: S`You spend $\frac{1}{@a}$ of your money on a book. Then you spend $\frac{1}{@b}$ of the rest on lunch. Now you have @l dollars. How many dollars did you have at first?`,
      first: { a: 3, b: 4, u: 5 },
      draw: r => ({ a: r.int(3, 6), b: r.int(3, 6), u: r.int(1, 8) }),
      work: v => ({ c: v.a - 1, d: v.b - 1, l: (v.a - 1) * (v.b - 1) * v.u, m: (v.a - 1) * v.b * v.u, x: v.a * v.b * v.u }),
      when: v => v.a !== v.b && v.l >= 6,
      explanation: S`Lunch left $\frac{@d}{@b}$ of the rest, so before lunch you had $@l \cdot \frac{@b}{@d} = @m$ dollars. The book left $\frac{@c}{@a}$ of all your money, so at first you had $@m \cdot \frac{@a}{@c} = @x$ dollars.`,
      slips: [
        [v => v.m, 'That is the money before lunch. Go back one more step to the book.'],
        [(v, w) => w.round(v.l / (1 - 1 / v.a - 1 / v.b), 2), 'The second fraction belongs to the rest, which is less than all your money.']
      ]
    },
    {
      question: S`A $@l$-liter quantity is divided into portions of $\frac@p@q$ liter. How many portions are there?`,
      first: { p: 3, q: 4, k: 2 },
      draw: r => { const [p, q] = r.pick([[3, 4], [2, 3], [2, 5], [3, 5], [4, 5], [3, 8]]); return { p, q, k: r.int(2, 6) }; },
      work: v => ({ l: v.p * v.k, x: v.q * v.k }),
      when: v => v.l <= 24,
      hint: '<p>Divide total volume by volume per portion, then check by multiplication.</p>',
      explanation: '$@l/(@p/@q)=@x$ portions, and $@x(@p/@q)=@l$ liters.',
      solution: '$@l/(@p/@q)=@l(@q/@p)=@x$; multiplying @x portions by $@p/@q$ liter checks the total.',
      slips: [[v => v.l * v.p / v.q, 'You multiplied by the portion size. Count how many portions fit into the whole, which is a division.']]
    },
    {
      question: 'A trip covers $@d$ km in @s and $@d$ km in @t. What is its average speed in km/h?',
      first: { a: 1, b: 2, d: 60 },
      draw: r => { const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [1, 5], [3, 5], [2, 4]]); return { a, b, d: 30 * r.int(1, 8) }; },
      work: v => {
        const words = ['', 'one hour', 'two hours', 'three hours', 'four hours', 'five hours'];
        return { s: words[v.a], t: words[v.b], u: 2 * v.d, h: v.a + v.b, x: 2 * v.d / (v.a + v.b) };
      },
      when: v => whole(v.x) && v.d / v.a <= 150,
      hint: '<p>Use total distance divided by total time.</p>',
      explanation: S`The trip covers $@u$ km in $@h$ hours, so average speed is $@u / @h = @x$ km/h.`,
      slips: [[v => (v.d / v.a + v.d / v.b) / 2, 'You averaged the two speeds. The parts take different times, so divide the total distance by the total time.'], [v => v.u / 2, 'Divide by the hours, not by the number of parts.']]
    },
    {
      question: S`A hall has $@n$ seats and $@p\%$ of them are filled. How many seats are empty?`,
      first: { n: 260, p: 35 },
      draw: r => ({ n: 20 * r.int(4, 30), p: 5 * r.int(3, 17) }),
      work: (v, w) => ({ e: 100 - v.p, d: w.round((100 - v.p) / 100, 2), x: v.n * (100 - v.p) / 100 }),
      when: v => whole(v.x) && v.p !== 50,
      hint: '<p>What percent of the seats is empty? The base is all $@n$ seats.</p>',
      explanation: S`The empty share is $100\% - @p\% = @e\%$, and $@d \times @n = @x$.`,
      slips: [[v => v.n - v.x, 'That is the number of filled seats. The question asks for the empty ones.'], [v => v.n - v.p, S`A percent is not a number of seats. First find $@p\%$ of $@n$.`]]
    },
    {
      question: S`A club has $@n$ members who cycle. They make up $@p\%$ of the club. How many members does the club have?`,
      first: { p: 24, x: 75 },
      draw: r => ({ p: r.pick([8, 12, 15, 16, 20, 24, 25, 30, 32, 40, 60, 75]), x: 5 * r.int(5, 60) }),
      work: (v, w) => ({ n: v.p * v.x / 100, o: w.round(v.x / 100, 4) }),
      when: v => whole(v.n) && v.x !== 100,
      hint: S`<p>The base is unknown: $@p\%$ of it equals $@n$.</p>`,
      explanation: S`One percent is $@n/@p = @o$ members, so $100\%$ is $@o \cdot 100 = @x$.`,
      slips: [[v => v.n * v.p / 100, S`You took $@p\%$ of $@n$. Here $@n$ is the part, so the whole club is larger.`]]
    },
    {
      question: S`A price of $@b$ dollars rises by $@p\%$, and then the new price falls by $@p\%$. What is the final price in dollars?`,
      first: { b: 150, p: 20 },
      draw: r => ({ b: 50 * r.int(1, 12), p: r.pick([10, 20, 30, 40, 50]) }),
      work: (v, w) => ({ g: w.round(1 + v.p / 100, 2), h: w.round(1 - v.p / 100, 2), m: w.round(v.b * (100 + v.p) / 100, 2), x: w.round(v.b * (100 + v.p) * (100 - v.p) / 10000, 2) }),
      hint: '<p>The second percent uses the new price as its base.</p>',
      explanation: S`$@b \times @g = @m$, then $@m \times @h = @x$. The changes do not cancel because their bases differ.`,
      slips: [[v => v.b, 'The two percents have different bases, so they do not cancel. Work out each step.'], [v => v.m, 'That is the price after the rise. Now apply the fall to it.']]
    },
    {
      question: 'A ticket rises from $@a$ to $@n$ dollars. By what percent of the new price must it fall to return to $@a$? Give your answer to $1$ decimal place.',
      first: { a: 80, r: 15 },
      draw: r => ({ a: 10 * r.int(2, 15), r: 5 * r.int(1, 12) }),
      work: (v, w) => ({ d: v.a * v.r / 100, n: v.a + v.a * v.r / 100, x: w.round(v.r / (100 + v.r) * 100, 1) }),
      when: v => whole(v.d) && v.d > 1,
      hint: '<p>The drop is measured against $@n$, not $@a$.</p>',
      explanation: S`The drop is $@d$ dollars and the base is $@n$: $@d/@n \times 100 \approx @x$. The rise was $@d/@a = @r\%$, a different base.`,
      slips: [[v => v.r, 'That is the percent of the rise, measured on the old price. The fall is measured on $@n$.'], [v => v.d, 'That is the drop in dollars. Turn it into a percent of $@n$.']]
    },
    {
      question: 'A prize of $@t$ dollars is shared in the ratio $@p:@q$. How many dollars is the larger share?',
      first: { p: 3, q: 5, k: 8 },
      draw: r => ({ ...coprimePair(r, 2, 7), k: r.int(3, 15) }),
      work: v => ({ s: v.p + v.q, t: (v.p + v.q) * v.k, x: v.q * v.k }),
      hint: '<p>The ratio splits the total into $@p + @q$ equal parts.</p>',
      explanation: S`Each of the $@s$ parts is $@k$ dollars, so the larger share is $@q \times @k = @x$ dollars.`,
      slips: [[v => v.p * v.k, 'That is the smaller share. Take the number of parts for the larger one.'], [v => v.k, 'That is one part. The larger share has $@q$ parts.']]
    },
    {
      question: 'A pipe fills an empty tank in $@a$ hours. A drain empties the full tank in $@b$ hours. Both work at constant rates, and both are open. How many hours does it take to fill the empty tank?',
      first: { a: 3, b: 6 },
      draw: r => { const [a, b] = r.pick([[2, 3], [2, 4], [3, 4], [3, 6], [4, 6], [4, 5], [5, 6], [6, 8], [4, 12], [6, 12], [5, 10], [6, 9], [8, 12], [10, 15]]); return { a, b }; },
      work: v => ({ x: v.a * v.b / (v.b - v.a) }),
      hint: '<p>Find the fraction of the tank gained in one hour.</p>',
      explanation: S`Each hour the pipe adds $\frac{1}{@a}$ of the tank and the drain removes $\frac{1}{@b}$, a net gain of $\frac{1}{@a} - \frac{1}{@b} = \frac{1}{@x}$. The whole tank takes $@x$ hours, longer than the pipe alone, as it must be.`,
      check: v => Math.abs(1 / (1 / v.a - 1 / v.b) - v.x) < 1e-9,
      slips: [[v => v.b - v.a, 'Hours do not subtract here. Subtract the parts of the tank that move in one hour.'], [v => v.a * v.b / (v.a + v.b), 'You added the two rates. The drain works against the pipe.']]
    },
    {
      question: S`You mix $@a$ liters of juice that is $@p\%$ fruit with $@b$ liters that is $@q\%$ fruit. What percent of the mixture is fruit?`,
      first: { a: 2, b: 3, p: 10, q: 30 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 8), p: 5 * r.int(1, 8), q: 5 * r.int(3, 14) }),
      work: (v, w) => ({ c: w.round(v.a * v.p / 100, 2), d: w.round(v.b * v.q / 100, 2), f: w.round((v.a * v.p + v.b * v.q) / 100, 2), t: v.a + v.b, m: (v.p + v.q) / 2, x: (v.a * v.p + v.b * v.q) / (v.a + v.b) }),
      when: v => v.a !== v.b && v.q - v.p >= 10 && whole(v.x) && v.f !== 1,
      hint: '<p>Track liters of fruit and liters of liquid separately.</p>',
      explanation: S`Fruit is $@c + @d = @f$ liters in $@t$ liters, which is $@x\%$. Averaging $@p$ and $@q$ gives $@m$ and ignores the unequal amounts.`,
      check: v => Math.abs(v.x * (v.a + v.b) - v.a * v.p - v.b * v.q) < 1e-9,
      slips: [[v => v.m, 'You averaged the two percents. The amounts differ, so count the liters of fruit.'], [v => v.p + v.q, 'Percents of different amounts do not add. Divide the total fruit by the total liquid.']]
    },
    {
      question: S`A tray holds $@m$ g of salt water that is $@p\%$ salt. Water evaporates until it is $@q\%$ salt. How many grams of water evaporated?`,
      first: { m: 500, p: 4, q: 5 },
      draw: r => ({ m: 100 * r.int(2, 9), p: r.int(2, 8), q: r.int(4, 16) }),
      work: v => ({ s: v.m * v.p / 100, n: v.m * v.p / v.q, x: v.m - v.m * v.p / v.q }),
      when: v => v.q > v.p && whole(v.n),
      hint: '<p>The salt stays. Find the new total mass.</p>',
      explanation: S`The salt is $@s$ g. It is $@q\%$ of the new mass, so the new mass is $@n$ g and $@m - @n = @x$ g evaporated.`,
      slips: [[v => v.n, 'That is the mass that remains. The question asks for the water that left.'], [v => v.m * (v.q - v.p) / 100, 'The percent changes because the total mass shrinks. Keep the grams of salt fixed and find the new mass.']]
    }
  ];

  numbers['foundations::factors-primes-divisibility'] = [
    {
      question: 'Which digit $d$ makes the four-digit number $@a@bd@c$ divisible by $9$?',
      first: { a: 4, b: 7, c: 2 },
      draw: r => ({ a: r.int(1, 9), b: r.int(0, 9), c: r.int(0, 9) }),
      work: v => ({ s: v.a + v.b + v.c, x: (9 - (v.a + v.b + v.c) % 9) % 9 }),
      when: v => v.x !== 0 && v.s > 0,
      hint: '<p>Use the digit sum.</p>',
      explanation: 'The digit sum is $@s + d$. The only digit that gives a multiple of $9$ is $d = @x$.',
      check: v => (1000 * v.a + 100 * v.b + 10 * v.x + v.c) % 9 === 0,
      slips: [[v => v.s % 9, 'That is the remainder of the known digits. Choose the digit that fills up to the next multiple of $9$.']]
    },
    {
      question: 'Find the remainder when $@n$ is divided by $9$, using the digit sum.',
      first: { n: 8536 },
      draw: r => ({ n: r.int(1234, 9876) }),
      work: v => { const d = String(v.n).split(''); const s = d.reduce((t, c) => t + Number(c), 0); return { d: d.join('+'), s, m: s - s % 9, x: s % 9 }; },
      when: v => v.x > 0 && v.s > 9 && !/0/.test(String(v.n)),
      hint: '<p>A number and its digit sum leave the same remainder.</p>',
      explanation: '$@d = @s$ and $@s = @m + @x$.',
      check: v => v.n % 9 === v.x,
      slips: [[v => v.s, 'That is the digit sum. It is still $9$ or more, so reduce it by multiples of $9$.']]
    },
    {
      question: 'How many positive divisors does $@n$ have?',
      first: { p: 3, q: 5, a: 3, b: 2 },
      draw: r => ({ p: r.pick([2, 3]), q: r.pick([5, 7]), a: r.int(2, 4), b: r.int(1, 2) }),
      work: v => ({ n: v.p ** v.a * v.q ** v.b, s: factored(v.p ** v.a * v.q ** v.b), c: v.a + 1, d: v.b + 1, x: (v.a + 1) * (v.b + 1) }),
      when: v => v.n <= 2025,
      hint: '<p>Factor first.</p>',
      explanation: S`$@n = @s$ gives $@c \cdot @d = @x$.`,
      slips: [[v => v.a * v.b, 'Add one to each exponent before you multiply, since a prime may be left out.'], [v => v.a + v.b, 'That counts the prime factors with repeats. A divisor is a choice of exponents.']]
    },
    {
      question: 'One bus leaves every $@a$ minutes and another every $@b$ minutes. Both leave now. After how many minutes do they next leave together?',
      first: { g: 7, p: 2, q: 3 },
      draw: r => ({ g: r.int(3, 9), ...coprimePair(r, 2, 7) }),
      work: v => ({ a: v.g * v.p, b: v.g * v.q, x: v.g * v.p * v.q }),
      when: v => v.x <= 180,
      hint: '<p>List multiples of @b.</p>',
      explanation: S`The time must be a multiple of both, so it is $\text{lcm}(@a,@b) = @x$.`,
      check: v => v.x === lcm(v.a, v.b),
      slips: [[v => v.a * v.b, 'Both buses leave then, but an earlier time works too. Check the smaller multiples of $@b$.'], [v => v.g, 'That is the greatest common factor. The meeting time is a multiple of both intervals.']]
    },
    {
      question: 'A student claims that $@n$ is prime because $2$, $3$, and $5$ do not divide it. Find the smallest prime factor of $@n$.',
      first: { x: 7, q: 13 },
      draw: r => ({ x: r.pick([7, 11, 13, 17, 19]), q: r.pick([11, 13, 17, 19, 23]) }),
      work: v => ({ n: v.x * v.q }),
      when: v => v.q > v.x && v.n <= 400,
      hint: '<p>Which primes after $5$ were not tested?</p>',
      explanation: S`$@n = @x \cdot @q$. The test must continue up to $\sqrt{@n}$, which includes $@x$.`,
      check: v => exponents(v.n)[0][0] === v.x,
      slips: [[v => v.q, 'That prime divides the number, but a smaller prime does too.'], [v => 1, 'One is not a prime. Test the primes after $5$ in order.']]
    },
    {
      question: S`Euclid's algorithm runs on $@a$ and $@b$: $@a = @b + @r$, then $@b = @m \cdot @r + @x$. Finish it and enter the gcd.`,
      first: { x: 23, k: 4, m: 3 },
      draw: r => ({ x: r.int(7, 29), k: r.int(2, 6), m: r.int(2, 4) }),
      work: v => { const rest = v.k * v.x, b = v.m * rest + v.x; return { r: rest, b, a: b + rest }; },
      hint: '<p>Divide $@r$ by $@x$.</p>',
      explanation: S`$@r = @k \cdot @x$, so the last nonzero remainder is $@x$.`,
      check: v => gcd(v.a, v.b) === v.x,
      slips: [[v => v.r, 'That is the remainder of the first step. Divide on until the remainder is zero.'], [v => v.k, 'That is the last quotient. The gcd is the last nonzero remainder.']]
    },
    {
      question: S`A 24-hour clock reads $@h{:}00$. What hour does it read $@t$ hours later? Enter the hour from $0$ to $23$.`,
      first: { h: 14, t: 100 },
      draw: r => ({ h: r.int(10, 23), t: r.int(50, 200) }),
      work: v => ({ s: v.h + v.t, k: Math.floor((v.h + v.t) / 24), x: (v.h + v.t) % 24 }),
      when: v => v.x > 0 && v.k > 1,
      hint: '<p>Remove whole days.</p>',
      explanation: S`$@s = @k \cdot 24 + @x$.`,
      check: v => (v.h + v.t) % 24 === v.x,
      slips: [[v => v.t % 24, 'You reduced only the hours that pass. Add the starting time $@h$ too.'], [v => (((v.h - v.t) % 24) + 24) % 24, 'You counted back from $@h{:}00$. Later means that the hours are added.']]
    },
    {
      question: 'Build an example: find the smallest positive integer with exactly $@k$ positive divisors.',
      first: { k: 6 },
      draw: r => ({ k: r.pick(counts)[0] }),
      work: v => { const [, s, t] = counts.find(c => c[0] === v.k); return { s, t, m: v.k - 1, h: shape(s, t), l: lowest(s, t), o: 2 ** (s - 1) * 3 ** (t - 1), z: 2 ** (v.k - 1), x: smallestWith(v.k) }; },
      hint: '<p>Which exponent patterns give $@k$ divisors?</p>',
      explanation: S`A count of $@k = @s \cdot @t$ needs the form $@h$ or $p^{@m}$. The smallest options are $@l = @x$ and $@z$.`,
      slips: [[v => v.z, 'This number works, but it uses only one prime. Try two primes.'], [v => v.k, 'The number of divisors is $@k$. Find a number that has that many.']]
    },
    {
      question: 'Two positive integers have gcd $@g$ and lcm $@l$. One of them is $@a$. Find the other.',
      first: { g: 6, p: 6, q: 5 },
      draw: r => ({ g: r.int(3, 12), p: r.int(2, 7), q: r.int(2, 7) }),
      work: v => ({ a: v.g * v.p, l: v.g * v.p * v.q, m: v.g * v.g * v.p * v.q, x: v.g * v.q }),
      when: v => gcd(v.p, v.q) === 1 && v.p !== v.q,
      hint: '<p>Use the product rule.</p>',
      explanation: S`For two numbers, $\gcd \cdot \text{lcm}$ equals the product, so the other is $\frac{@m}{@a} = @x$.`,
      check: v => gcd(v.a, v.x) === v.g && lcm(v.a, v.x) === v.l,
      slips: [[v => v.l / v.a, 'You divided the lcm by $@a$. Multiply by the gcd as well.']]
    },
    {
      question: 'Find the remainder when $@b^{@n}$ is divided by $@m$.',
      first: { b: 3, m: 8, n: 50 },
      draw: r => { const [b, m] = r.pick([[3, 8], [5, 8], [7, 8], [5, 12], [7, 12], [11, 12], [5, 24], [7, 24], [11, 24], [4, 15], [11, 15]]); return { b, m, n: r.int(20, 99) }; },
      work: v => {
        const h = Math.floor(v.n / 2), odd = v.n % 2;
        return { s: v.b * v.b, h, x: odd ? v.b : 1, t: odd ? `$${v.b}^{${v.n}} = (${v.b}^2)^{${h}} \\cdot ${v.b}$, so the remainder is $${v.b}$` : `$${v.b}^{${v.n}} = (${v.b}^2)^{${h}}$, so the remainder is $1$` };
      },
      hint: '<p>Square @b first.</p>',
      explanation: S`$@b^2 = @s \equiv 1 \pmod @m$, and @t.`,
      check: v => { let rest = 1; for (let i = 0; i < v.n; i++) rest = rest * v.b % v.m; return rest === v.x; },
      slips: [[v => (v.b * v.n) % v.m, 'A power is repeated multiplication, not the base times the exponent. Square the base and look at the remainder.'], [v => v.s, 'A remainder must be smaller than $@m$. Reduce the square first.']]
    },
    {
      question: 'Find the smallest positive integer that leaves remainder $1$ when divided by $@a$, by $@b$, and by $@c$, and is greater than $1$.',
      first: { a: 4, b: 5, c: 6 },
      draw: r => { const [a, b, c] = r.pick([[4, 5, 6], [4, 6, 9], [6, 8, 9], [4, 5, 8], [3, 8, 10], [4, 6, 7], [6, 9, 10], [4, 6, 10]]); return { a, b, c }; },
      work: v => { const l = lcm(lcm(v.a, v.b), v.c); return { l, x: l + 1 }; },
      hint: '<p>Think about n minus 1.</p>',
      explanation: S`Then $n - 1$ is a multiple of $\text{lcm}(@a,@b,@c) = @l$, so the smallest such $n$ is $@l + 1 = @x$.`,
      slips: [[v => v.l, 'That number is divisible by all three. The remainder must be $1$.'], [v => v.a * v.b * v.c + 1, 'This leaves the right remainders, but a smaller number does too. Use the least common multiple.']]
    },
    {
      question: S`How many zeros end the number $1 \cdot 2 \cdot 3 \cdots @n$?`,
      first: { n: 30 },
      draw: r => ({ n: r.int(26, 124) }),
      work: v => ({ a: Math.floor(v.n / 5), b: Math.floor(v.n / 25), x: Math.floor(v.n / 5) + Math.floor(v.n / 25) }),
      hint: '<p>Count factors of 5.</p>',
      explanation: S`Each final zero needs a $2$ and a $5$. Twos are plentiful. Multiples of $5$ give $\lfloor @n/5 \rfloor = @a$ fives and multiples of $25$ give $@b$ more, so there are $@a + @b = @x$ zeros.`,
      slips: [[v => v.a, 'Each multiple of $25$ holds a second factor of $5$. Count those too.'], [v => Math.floor(v.n / 10), 'Multiples of $10$ are not the only source. Every pair of a $2$ and a $5$ gives a zero.']]
    }
  ];

  numbers['foundations::ratios-percents-rates'] = [
    {
      question: 'Blue and white paint are mixed in the ratio $@p : @q$. How many liters of blue paint are in $@t$ liters of the mixture?',
      first: { p: 2, q: 7, k: 4 },
      draw: r => ({ p: r.int(2, 6), q: r.int(3, 8), k: r.int(2, 9) }),
      work: v => ({ s: v.p + v.q, t: (v.p + v.q) * v.k, x: v.p * v.k }),
      when: v => gcd(v.p, v.q) === 1,
      hint: '<p>Count all the parts.</p>',
      explanation: S`There are $@s$ parts of $@k$ liters each, and $@p$ are blue: $@p \cdot @k = @x$.`,
      slips: [[v => v.q * v.k, 'That is the white paint. Blue has $@p$ parts.'], [v => v.t * v.p / v.q, 'The ratio compares blue with white. The mixture holds both, so count all the parts.']]
    },
    {
      question: 'In a survey, $@a$ of $@n$ people chose tea. Enter the percent who chose tea.',
      first: { x: 45, n: 160 },
      draw: r => ({ x: 5 * r.int(2, 18), n: 20 * r.int(3, 15) }),
      work: (v, w) => ({ a: v.n * v.x / 100, d: w.round(v.x / 100, 2) }),
      when: v => whole(v.a),
      hint: '<p>Divide the part by the base.</p>',
      explanation: S`$@a \div @n = @d$, which is $@x$ percent.`,
      check: v => Math.abs(v.a / v.n * 100 - v.x) < 1e-9,
      slips: [[v => v.a, 'That is the number of people. Turn it into a share of $@n$ people.'], [v => 100 - v.x, 'That is the percent who did not choose tea.']]
    },
    {
      question: 'Convert $@v$ km per hour into meters per second.',
      first: { k: 10 },
      draw: r => ({ k: r.int(2, 16) }),
      work: v => ({ v: 9 * v.k, m: 9000 * v.k, x: 2.5 * v.k }),
      hint: '<p>Convert km to m and hours to seconds.</p>',
      explanation: '$@m$ m in $3600$ s is $@m / 3600 = @x$ m/s.',
      slips: [[v => v.v * 3.6, 'You multiplied by $3.6$. A speed in meters per second is the smaller number, so divide.'], [v => v.m / 60, 'An hour has $3600$ seconds, not $60$.']]
    },
    {
      question: 'A map has scale $1 : @s$. Two towns are $@d$ cm apart on the map. Enter the real distance in km.',
      first: { s: 50000, d: 7 },
      draw: r => ({ s: r.pick([20000, 25000, 50000, 100000, 200000, 250000]), d: r.int(3, 16) }),
      work: (v, w) => ({ t: v.s * v.d, x: w.round(v.s * v.d / 100000, 4) }),
      hint: '<p>There are 100000 cm in a km.</p>',
      explanation: S`$@d \cdot @s = @t$ cm, which is $@t / 100000 = @x$ km.`,
      slips: [[v => v.t / 100, 'That is the distance in meters. Change meters into kilometers.'], [v => v.t, 'That is the distance in centimeters. The question asks for kilometers.']]
    },
    {
      question: 'After a $@p$ percent decrease, a price is $@n$ dollars. Enter the original price in dollars.',
      first: { p: 15, x: 80 },
      draw: r => ({ p: r.pick([10, 15, 20, 25, 30, 40]), x: 20 * r.int(2, 15) }),
      work: (v, w) => ({ n: v.x * (100 - v.p) / 100, g: w.round(1 - v.p / 100, 2) }),
      hint: '<p>Divide by the multiplier.</p>',
      explanation: '$@gp = @n$, so $p = @x$.',
      slips: [[(v, w) => w.round(v.n * (1 + v.p / 100), 2), 'You added the percent to the new price. The decrease was measured on the original price, so divide by $@g$.']]
    },
    {
      question: 'A price rises by $@p$ percent. By what percent must the new price fall to return to the start?',
      first: { p: 25 },
      draw: r => ({ p: r.pick([25, 60, 100, 150, 300, 400]) }),
      work: (v, w) => ({ m: w.round(1 + v.p / 100, 2), k: w.round(100 / (100 + v.p), 4), x: w.round(100 * v.p / (100 + v.p), 4) }),
      hint: '<p>Find the factor that undoes @m.</p>',
      explanation: S`The needed factor is $\frac{1}{@m} = @k$, a fall of $@x$ percent.`,
      check: v => Math.abs((1 + v.p / 100) * (1 - v.x / 100) - 1) < 1e-9,
      slips: [[v => v.p, 'The fall is measured on the new, higher price. So the percent is not the same as the rise.']]
    },
    {
      question: 'An interest rate falls from $@a$ percent to $@b$ percent. By what percent of its old value did the rate fall?',
      first: { a: 5, b: 4 },
      draw: r => ({ a: r.pick([4, 5, 8, 10, 16, 20]), b: r.int(1, 15) }),
      work: (v, w) => ({ d: v.a - v.b, s: v.a - v.b === 1 ? 'point' : 'points', x: w.round((v.a - v.b) / v.a * 100, 4) }),
      when: v => v.b < v.a,
      hint: '<p>The base is the old rate.</p>',
      explanation: S`The fall is $@d$ percentage @s on a base of $@a$, and $\frac{@d}{@a} \cdot 100 = @x$.`,
      slips: [[v => v.d, 'That is the fall in percentage points. Compare it with the old rate.'], [(v, w) => w.round(v.d / v.b * 100, 2), 'You divided by the new rate. The base is the old one.']]
    },
    {
      question: 'Deposit $@p$ dollars at $@r$ percent compound interest per year. Enter the balance after $@n$ years in dollars, to the cent.',
      first: { p: 2000, r: 3, n: 4 },
      draw: r => ({ p: 500 * r.int(1, 10), r: r.int(2, 8), n: r.int(3, 6) }),
      work: (v, w) => ({ g: w.round(1 + v.r / 100, 2), t: ['', '', '', 'three', 'four', 'five', 'six'][v.n], x: w.round(v.p * (1 + v.r / 100) ** v.n, 2) }),
      hint: '<p>Multiply by @g @t times.</p>',
      explanation: S`$@p \cdot @g^@n \approx @x$.`,
      check: v => Math.abs(v.x - v.p * v.g ** v.n) <= 0.006,
      slips: [[v => v.p * (1 + v.n * v.r / 100), 'That is simple interest. Each year the interest is added to the balance and earns interest too.']]
    },
    {
      question: 'A table shows a culture size at equal times: $@a, @b, @c$. Enter the percent growth per step.',
      first: { k: 1, x: 15 },
      draw: r => ({ k: r.int(1, 5), x: 5 * r.int(1, 10) }),
      work: (v, w) => ({ a: 400 * v.k, b: v.k * 4 * (100 + v.x), c: w.round(v.k * (100 + v.x) ** 2 / 25, 2), g: w.round(1 + v.x / 100, 2) }),
      hint: '<p>Divide each entry by the one before.</p>',
      explanation: S`$\frac{@b}{@a} = @g$ and $\frac{@c}{@b} = @g$.`,
      check: v => Math.abs(v.b / v.a - 1 - v.x / 100) < 1e-9 && Math.abs(v.c / v.b - 1 - v.x / 100) < 1e-9,
      slips: [[v => v.b - v.a, 'That is the growth in size for one step. Compare it with the size at the start of the step.'], [(v, w) => w.round(v.g * 100, 2), 'This ratio keeps the old size inside. The growth is the part above $100$ percent.']]
    },
    {
      question: 'A rectangle of area $@a$ square meters has what area in square centimeters?',
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 25) }),
      work: v => ({ x: 10000 * v.a }),
      hint: '<p>Square the conversion factor.</p>',
      explanation: S`Each meter factor becomes $100$, and area has two of them: $@a \cdot 100 \cdot 100 = @x$.`,
      slips: [[v => 100 * v.a, 'A square meter is $100$ cm on each side, so the factor $100$ applies twice.']]
    },
    {
      question: 'You drive $@d$ km at $@a$ km/h and then $@d$ km at $@b$ km/h. Enter the average speed for the whole trip in km/h.',
      first: { a: 45, b: 90, k: 1 },
      draw: r => { const [a, b] = r.pick([[45, 90], [30, 60], [40, 60], [60, 90], [20, 30], [30, 90], [40, 120], [60, 120], [50, 75]]); return { a, b, k: r.int(1, 3) }; },
      work: v => { const d = v.k * lcm(v.a, v.b); return { d, s: d / v.a, t: d / v.b, u: 2 * d, h: d / v.a + d / v.b, x: 2 * v.a * v.b / (v.a + v.b) }; },
      when: v => v.d <= 360,
      hint: '<p>Average speed is total distance over total time.</p>',
      explanation: S`The times are $@s$ h and $@t$ h, so the average is $@u \div @h = @x$.`,
      slips: [[v => (v.a + v.b) / 2, 'You averaged the speeds. The slower half takes more time, so divide total distance by total time.']]
    },
    {
      question: '@w identical pumps empty a tank in $@t$ hours. How many hours do $@m$ such pumps need, at the same rate each? Give a decimal to 2 places.',
      first: { n: 4, t: 6, m: 9 },
      draw: r => ({ n: r.int(2, 8), t: r.int(3, 12), m: r.pick([3, 6, 7, 9, 11, 12, 13, 14, 15]) }),
      work: (v, w) => ({ w: ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][v.n], u: v.n * v.t, x: w.round(v.n * v.t / v.m, 2) }),
      when: v => v.m > v.n && (100 * v.u) % v.m !== 0,
      hint: '<p>Find the total work in pump-hours.</p>',
      explanation: S`The job is $@u$ pump-hours, and $\frac{@u}{@m} \approx @x$.`,
      check: v => Math.abs(v.x - v.n * v.t / v.m) <= 0.005,
      slips: [[(v, w) => w.round(v.t * v.m / v.n, 2), 'More pumps finish sooner. Keep the number of pump-hours fixed.']]
    }
  ];

  numbers['foundations::propositional-logic'] = [
    {
      question: 'How many rows does a truth table with @n variables have?',
      first: { n: 4 },
      draw: r => ({ n: r.int(2, 9) }),
      work: v => ({ x: 2 ** v.n }),
      explanation: '$2^@n = @x$. Each variable has $2$ possible values.',
      slips: [[v => 2 * v.n, 'Each new variable doubles the rows. It does not add two rows.'], [v => v.n ** 2, 'The base is the number of truth values, and the exponent is the number of variables.']]
    },
    {
      question: S`The rows of a truth table are TT, TF, FT, and FF, with $p$ first and $q$ second. Which column belongs to $@f$? Type its four letters from top to bottom.`,
      first: { i: 0 },
      draw: r => ({ i: r.int(0, 7) }),
      work: v => { const [f, g, t] = STATEMENTS[v.i]; return { f, t, x: column(g), y: column((p, q) => g(q, p)), z: opposite(column(g)) }; },
      accept: v => typedColumn(v.x),
      explanation: S`@t Going through the rows gives the column @x.`,
      check: v => v.x.length === 4,
      slips: [
        [v => v.z, 'That is the column of the negation. Swap T and F.'],
        [v => v.y, 'You swapped the roles of $p$ and $q$. In the second row $p$ is true and $q$ is false.']
      ]
    },
    {
      question: S`A truth table for $p$, $q$, and $r$ has 8 rows. In how many of them is $(p @i q) @j r$ true?`,
      first: { a: 1, b: 0 },
      draw: r => ({ a: r.int(0, 2), b: r.int(0, 2) }),
      work: v => { const n = PAIRS[v.a][1], x = [n, 4 + n, 8 - n][v.b]; return { i: PAIRS[v.a][0], j: PAIRS[v.b][0], n, x, y: 8 - x, t: [S`Both parts must be true. The bracket is true in $${n}$ of the 4 rows for $p$ and $q$, and $r$ must be true as well. So the number is $${n} \cdot 1 = ${x}$.`, S`When $r$ is true, all 4 rows for $p$ and $q$ work. When $r$ is false, only the rows with a true bracket work. So the number is $4 + ${n} = ${x}$.`, S`It is false only when the bracket is true and $r$ is false. That happens in $${n}$ of the rows, so the number is $8 - ${n} = ${x}$.`][v.b] }; },
      explanation: '@t',
      slips: [
        [v => v.y, 'That is the number of rows in which it is false.'],
        [v => 2 * v.n, 'That is the number of rows with a true bracket. Now look at $r$ as well.']
      ]
    },
    {
      question: 'A truth table has @r rows, one for every combination of true and false. How many variables does it have?',
      first: { x: 5 },
      draw: r => ({ x: r.int(3, 12) }),
      work: v => ({ r: 2 ** v.x }),
      explanation: S`With $n$ variables there are $2^n$ rows. Since $2^{@x} = @r$, there are @x variables.`,
      check: v => 2 ** v.x === v.r,
      slips: [
        [v => v.r / 2, 'You halved once. Halve again and again until 1 is left, and count the steps.'],
        [v => v.x + 1, 'Count the doublings, starting from 1.']
      ]
    },
    {
      question: S`Let $n = @n$. How many of these three statements are true? (1) $n$ is even and larger than @a. (2) $n$ is a multiple of 3 or of 5. (3) If $n$ is odd, then $n$ is smaller than @b.`,
      first: { n: 12, a: 15, b: 20 },
      draw: r => ({ n: r.int(4, 50), a: r.int(5, 40), b: r.int(5, 45) }),
      work: v => {
        const even = v.n % 2 === 0, i = even && v.n > v.a, j = v.n % 3 === 0 || v.n % 5 === 0, k = even || v.n < v.b;
        const x = [i, j, k].filter(Boolean).length;
        const third = 'Test the third statement again. It is false only when its first part is true and its second part is false.';
        const one = 'Test the first statement again. It needs both conditions.';
        const either = 'Test statements (1) and (3) again. The first needs both conditions. The third is false only when its first part is true and its second part is false.';
        return {
          i: i ? 'true' : 'false', j: j ? 'true' : 'false', x, y: k ? x - 1 : x + 1, z: i ? x - 1 : x + 1, t: i === k ? either : third, s: i === k ? either : one,
          k: even ? 'true, because its first part is false' : k ? 'true, because both of its parts are true' : 'false, because its first part is true and its second part is false'
        };
      },
      when: v => v.n !== v.a && v.n !== v.b,
      explanation: S`Statement (1) is @i. Statement (2) is @j. Statement (3) is @k. So the number is @x.`,
      check: v => v.x >= 0 && v.x <= 3,
      slips: [
        [v => v.y, '@t'],
        [v => v.z, '@s']
      ]
    },
    {
      question: S`Write the negation of $x @o @n$ with one of the signs <, >, <=, and >=.`,
      first: { s: 0, n: 5 },
      draw: r => ({ s: r.int(0, 3), n: r.int(-9, 30) }),
      work: v => ({ o: [S`\gt`, S`\lt`, S`\ge`, S`\le`][v.s], c: ['<=', '>=', '<', '>'][v.s], d: ['<', '>', '<=', '>='][v.s], t: [S`\le`, S`\ge`, S`\lt`, S`\gt`][v.s], w: v.s < 2 ? 'does not satisfy it, so it belongs to the negation' : 'satisfies it, so it does not belong to the negation' }),
      when: v => v.n !== 0,
      accept: v => { const sign = { '<=': ['<=', '≤', S`\le`, S`\leq`], '>=': ['>=', '≥', S`\ge`, S`\geq`], '<': ['<', S`\lt`], '>': ['>', S`\gt`] }, turned = { '<=': '>=', '>=': '<=', '<': '>', '>': '<' }; return [...sign[v.c].map(c => `x${c}${c.startsWith('\\') ? ' ' : ''}${v.n}`), ...sign[turned[v.c]].filter(c => !c.startsWith('\\')).map(c => `${v.n}${c}x`)]; },
      explanation: S`The negation is true exactly when the condition is false. The number $@n$ @w. This gives $x @t @n$.`,
      check: v => { const f = { '<=': (a, b) => a <= b, '>=': (a, b) => a >= b, '<': (a, b) => a < b, '>': (a, b) => a > b }, first = ['>', '<', '>=', '<='][v.s]; return [v.n - 1, v.n, v.n + 1].every(x => f[first](x, v.n) !== f[v.c](x, v.n)); },
      slips: [[v => `x${v.d}${v.n}`, 'Test the number in the condition itself. Exactly one of the two statements must be true for it.']]
    },
    {
      question: S`Let $p$ say that a number is even, and let $q$ say that it is larger than @k. How many of the numbers from 1 to @n satisfy $\neg(p \lor q)$?`,
      first: { n: 30, k: 11 },
      draw: r => ({ n: r.int(20, 60), k: r.int(6, 40) }),
      work: v => { const all = range(1, v.n), x = all.filter(n => n % 2 === 1 && n <= v.k).length; return { x, y: v.n - x, z: all.filter(n => n % 2 === 1 || n <= v.k).length }; },
      when: v => v.k + 5 <= v.n,
      explanation: S`Both parts must be false: $\neg p \land \neg q$. The number is odd, and it is at most @k. There are @x such numbers.`,
      check: v => v.x === Math.ceil(v.k / 2),
      slips: [
        [v => v.y, S`These numbers satisfy $p \lor q$. The negation belongs to all the others.`],
        [v => v.z, S`For these numbers at least one part is false. Here both parts must be false.`]
      ]
    },
    {
      question: S`The statement $p_1 \lor p_2 \lor \ldots \lor p_{@n}$ joins @n variables. In how many rows of its truth table is it true?`,
      first: { n: 5 },
      draw: r => ({ n: r.int(4, 11) }),
      work: v => ({ r: 2 ** v.n, x: 2 ** v.n - 1 }),
      explanation: S`The table has $2^{@n} = @r$ rows. The statement is false only in the one row where all variables are false. So it is true in $@r - 1 = @x$ rows.`,
      slips: [
        [v => v.r, 'There is one row in which all variables are false.'],
        [v => 1, S`That is the number for a chain of $\land$. With $\lor$, one true variable is enough.`]
      ]
    },
    {
      question: 'On an island, knights always tell the truth, and liars always lie. @n islanders stand in a row. The first one says "Exactly one of us is a liar", the second one says "Exactly two of us are liars", and so on. The last one says "All @n of us are liars". How many liars stand in the row?',
      first: { n: 10 },
      draw: r => ({ n: r.int(5, 60) }),
      work: v => ({ x: v.n - 1 }),
      explanation: S`The statements contradict each other, so at most one is true. If none were true, all @n would be liars, and the last statement would be true after all. So exactly one is true, and $@n - 1 = @x$ islanders are liars.`,
      slips: [
        [v => v.n, 'Then the last statement would be true, and a liar never says something true.'],
        [v => 1, 'Then all the others would be knights, and their statements would have to be true together.']
      ]
    },
    {
      question: S`A truth table has @n variables, and $p$ and $q$ are two of them. In how many of its rows is $p \to q$ false?`,
      first: { n: 5 },
      draw: r => ({ n: r.int(4, 11) }),
      work: v => ({ m: v.n - 2, x: 2 ** (v.n - 2) }),
      explanation: S`$p \to q$ is false only when $p$ is true and $q$ is false. The other $@n - 2 = @m$ variables are free, so there are $2^{@m} = @x$ rows.`,
      slips: [
        [v => 1, 'That is right for a table with only $p$ and $q$. Here the other variables are free.'],
        [v => 3 * v.x, 'That is the number of rows in which it is true.']
      ]
    },
    {
      question: S`A truth table for $p$, $q$, $r$, and $s$ has 16 rows. In how many of them is $(p @i q) \land (r @j s)$ true?`,
      first: { a: 1, b: 2 },
      draw: r => ({ a: r.int(0, 3), b: r.int(0, 3) }),
      work: v => { const m = PAIRS[v.a][1], n = PAIRS[v.b][1]; return { i: PAIRS[v.a][0], j: PAIRS[v.b][0], m, n, x: m * n }; },
      explanation: S`The first bracket is true in @m of the 4 rows for $p$ and $q$. The second one is true in @n of the 4 rows for $r$ and $s$. Every such pair of rows works: $@m \cdot @n = @x$.`,
      slips: [
        [v => v.m + v.n, 'Every good row of the first bracket goes with every good row of the second one. Multiply.'],
        [v => 16 - v.x, 'That is the number of rows in which it is false.']
      ]
    },
    {
      question: S`The rows of a truth table are TT, TF, FT, and FF, with $p$ first and $q$ second. Which column belongs to $(@f) @o @g$? Type its four letters from top to bottom.`,
      first: { i: 0, j: 1, k: 0 },
      draw: r => ({ i: r.int(0, 3), j: r.int(0, 3), k: r.int(0, 2) }),
      work: v => { const [f, a] = FIRST[v.i], [g, b] = SECOND[v.j], [o, c, t] = JOIN[v.k]; const x = column((p, q) => c(a(p, q), b(p, q))); return { f, g, o, t, x, a: column(a), b: column(b), z: opposite(x) }; },
      when: v => v.x !== v.a && v.x !== v.b && v.x !== 'TTFF',
      accept: v => typedColumn(v.x),
      explanation: S`The bracket has the column @a, and $@g$ has the column @b. @t Row by row this gives @x.`,
      check: v => v.x.length === 4,
      slips: [
        [v => v.a, 'That is the column of the bracket alone. Join it with the second part.'],
        [v => v.z, 'That is the column of the negation. Swap T and F.']
      ]
    },
    {
      question: 'Each card on a table has a letter on one side and a number on the other. You see @a vowels, @b consonants, @c even numbers, and @d odd numbers. A rule says: If a card has a vowel, then its number is even. How many cards must you turn over to test the rule for all cards?',
      first: { a: 3, b: 4, c: 6, d: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12), c: r.int(2, 12), d: r.int(2, 12) }),
      work: v => ({ x: v.a + v.d }),
      when: v => new Set([v.a, v.b, v.c, v.d]).size === 4,
      explanation: S`Only a vowel together with an odd number breaks the rule. So turn over the cards that show a vowel and the cards that show an odd number: $@a + @d = @x$.`,
      slips: [
        [v => v.a, 'An odd number can have a vowel on its other side. Turn those cards over as well.'],
        [v => v.a + v.c, 'An even number never breaks the rule, whatever is on its other side.']
      ]
    },
    {
      question: 'Two wires lead to a lamp. The first wire has @a switches, and the second one has @b. A wire works only when all of its switches are on, and the lamp needs at least one working wire. In how many settings of all @n switches is the lamp on?',
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 7), b: r.int(2, 7) }),
      work: v => ({ n: v.a + v.b, i: 2 ** v.b, j: 2 ** v.a, x: 2 ** v.a + 2 ** v.b - 1 }),
      explanation: S`When the first wire works, the other @b switches are free: $2^{@b} = @i$ settings. When the second wire works, the first @a switches are free: $2^{@a} = @j$ settings. The setting with all switches on is in both counts, so there are $@i + @j - 1 = @x$.`,
      slips: [
        [v => v.i + v.j, 'You counted the setting with all switches on twice.'],
        [v => 3, 'When one wire works, the switches of the other wire are free. Count all of their settings.']
      ]
    },
    {
      question: S`A circuit lamp is on when $@e$ is true, where $\oplus$ is exclusive or. In how many of the $@m$ input rows is the lamp on?`,
      first: { n: 3 },
      draw: r => ({ n: r.int(2, 7) }),
      work: v => {
        const names = 'pqrstuv'.slice(0, v.n).split('');
        const e = names.slice(2).reduce((all, x) => `(${all}) \\oplus ${x}`, S`p \oplus q`);
        const choose = k => range(1, k).reduce((c, i) => c * (v.n - i + 1) / i, 1);
        const odd = range(1, v.n).filter(k => k % 2).map(choose);
        return { e, m: 2 ** v.n, t: odd.join(' + '), x: 2 ** (v.n - 1) };
      },
      hint: '<p>Count the rows with an odd number of true inputs.</p>',
      explanation: 'Chained exclusive or is true when an odd number of inputs are true. Counting the rows with one true input, three true inputs, and so on gives $@t = @x$. This is the parity bit used to detect errors in stored data.',
      check: v => range(0, v.m - 1).filter(row => row.toString(2).split('1').length % 2 === 0).length === v.x,
      slips: [[v => v.m - 1, 'That is the count for inclusive or. Exclusive or is true only for an odd number of true inputs.'], [v => v.n, 'Those are the rows with exactly one true input. Three or more true inputs can turn the lamp on too.']]
    },
    {
      question: S`In how many of the $@m$ truth rows for $@l$ is $@e$ true?`,
      first: { n: 4 },
      draw: r => ({ n: r.int(3, 8) }),
      work: v => {
        const names = 'pqrstuvw'.slice(0, v.n).split('');
        return { m: 2 ** v.n, l: names.join(', '), e: names.slice(1).map((x, i) => `(${names[i]} \\to ${x})`).join(S` \wedge `), x: v.n + 1 };
      },
      hint: '<p>Once a variable is true, what are all later ones forced to be?</p>',
      explanation: 'A true variable forces every later one to be true. So the rows are a block of falses followed by a block of trues. The block can start at $@n + 1 = @x$ places, giving $@x$ rows. A $@m$-row table is not needed.',
      check: v => range(0, v.m - 1).filter(row => range(1, v.n - 1).every(i => ((row >> (i - 1)) & 1) <= ((row >> i) & 1))).length === v.x,
      slips: [[v => v.n, 'One row is missing. Count the row in which every variable is false, and the row in which every variable is true.'], [v => v.m - 1, 'Each arrow removes some rows. A true variable forces all the later ones to be true.']]
    }
  ];

  numbers['foundations::quantificational-logic'] = [
    {
      question: S`Write the negation of $\exists x, x^2 = @c$ using $\forall$.`,
      first: { c: 5 },
      draw: r => ({ c: r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]) }),
      work: v => ({ x: v.c }),
      accept: v => [`forall x, x^2 != ${v.c}`, `for all x, x squared is not ${v.c}`],
      explanation: S`$\neg(\exists x, x^2 = @c) \equiv \forall x, x^2 \neq @c$.`,
      check: v => Number.isInteger(v.c) && !Number.isInteger(Math.sqrt(v.c)),
      slips: [[v => `forall x, x^2 = ${v.c}`, 'You changed the quantifier only. The statement after it must be negated too.'], [v => `exists x, x^2 != ${v.c}`, 'The negation of “there is one” speaks about every $x$. Change the quantifier.']]
    },
    {
      question: S`Let $D = \{1, 2, \ldots, @n\}$. For how many $x \in D$ is this true: for every $y \in \{@a, @b\}$, $y$ does not divide $x$?`,
      first: { n: 10, a: 2, b: 3 },
      draw: r => { const [a, b] = r.pick([[2, 3], [2, 5], [3, 5], [3, 4], [2, 7]]); return { n: r.int(8, 24), a, b }; },
      work: v => { const found = range(1, v.n).filter(x => x % v.a && x % v.b); return { s: found.join(', '), x: found.length }; },
      hint: '<p>Both values of $y$ must pass.</p>',
      explanation: 'A valid $x$ is divisible by neither $@a$ nor $@b$. These are $@s$. So there are $@x$.',
      check: v => v.n - Math.floor(v.n / v.a) - Math.floor(v.n / v.b) + Math.floor(v.n / lcm(v.a, v.b)) === v.x,
      slips: [[v => v.n - Math.floor(v.n / lcm(v.a, v.b)), 'You removed only the numbers that both divide. A number fails if either $@a$ or $@b$ divides it.'], [v => v.n - v.x, 'That counts the numbers that fail. The question asks for those that pass.']]
    },
    {
      question: S`Let $D = \{@s\}$. For how many $x \in D$ does there exist $y \in D$ with $x + y = @t$?`,
      first: { k: 2, t: 2 },
      draw: r => ({ k: r.int(2, 6), t: r.int(1, 7) }),
      work: v => ({ s: list(-v.k, v.k), l: v.t - v.k, x: 2 * v.k - v.t + 1 }),
      when: v => v.t < 2 * v.k,
      hint: '<p>The needed partner is $y = @t - x$. Is it in $D$?</p>',
      explanation: S`$@t - x$ lies in $D$ only when $x$ runs from $@l$ to $@k$, which gives $@x$ values.`,
      check: v => range(-v.k, v.k).filter(x => Math.abs(v.t - x) <= v.k).length === v.x,
      slips: [[v => 2 * v.k + 1, 'Not every $x$ has a partner. The number $@t - x$ must also lie in $D$.'], [v => v.x - 1, 'Check both ends of the range, $x = @l$ and $x = @k$. Each has a partner.']]
    },
    {
      question: S`Find the smallest positive integer $N$ such that for every integer $n \ge N$, $n^2 > @an + @b$.`,
      first: { t: 2, a: 3 },
      draw: r => ({ t: r.int(1, 5), a: r.int(2, 7) }),
      work: v => { const s = v.t + v.a; return { r: s, b: s * v.t, q: s * s, x: s + 1 }; },
      hint: '<p>Find the last value of $n$ where the inequality fails.</p>',
      explanation: S`At $n = @r$ both sides equal $@q$, so it fails there. For every larger $n$, the difference $n^2 - @an - @b = (n - @r)(n + @t)$ is a product of positive numbers. So $N = @r + 1 = @x$.`,
      check: v => range(1, 100).filter(n => !(n * n > v.a * n + v.b)).pop() + 1 === v.x,
      slips: [[v => v.r, 'At that value the two sides are equal, and the inequality is strict.'], [v => 1, 'The inequality fails at small values. Find the last $n$ where it fails.']]
    },
    {
      question: S`Let $D = \{1, 2, \ldots, @n\}$ and let $R(x, y)$ mean $y = @kx$. How many $x \in D$ make $\exists y \in D\, R(x, y)$ false?`,
      first: { n: 8, k: 2 },
      draw: r => ({ n: r.int(7, 30), k: r.int(2, 4) }),
      work: v => { const m = Math.floor(v.n / v.k); return { m, f: m + 1, x: v.n - m }; },
      hint: '<p>The partner $y = @kx$ must stay inside the domain.</p>',
      explanation: S`For $x$ from $@f$ to $@n$ the value $@kx$ leaves $D$, so no witness exists. That gives $@n - @m = @x$.`,
      slips: [[v => v.m, 'Those are the values that do have a partner. The question asks where the statement is false.']]
    },
    {
      question: 'Someone claims that $n^2 @s n + @p$ is prime for every positive integer $n$. What is the smallest $n$ that disproves the claim?',
      first: { s: '+', p: 11 },
      draw: r => ({ s: r.pick(['+', '-']), p: r.pick([5, 11, 17, 41]) }),
      work: v => { const x = v.s === '+' ? v.p - 1 : v.p; return { x, m: x - 1, q: x * x, u: v.p * v.p }; },
      hint: '<p>Think about which $n$ forces a factor of $@p$.</p>',
      explanation: S`The values for $n = 1$ to $@m$ are all prime. At $n = @x$ the value is $@q @s @x + @p = @u = @p^2$. Many passing cases never prove a universal statement.`,
      check: v => range(1, v.x).filter(n => !isPrime(n * n + (v.s === '+' ? n : -n) + v.p))[0] === v.x,
      slips: [[v => 1, 'At $n = 1$ the value is prime. Look for an $n$ that shares a factor with $@p$.'], [v => (v.s === '+' ? v.p : v.p + 1), 'The claim already fails at a smaller value. Test the values just below yours.']]
    },
    {
      question: S`For $f(x) = @ax$ at $a = @c$, the limit statement needs: for $\varepsilon = @e$ there exists $\delta > 0$ such that every $x$ with $|x - @c| < \delta$ has $|@ax - @b| < @e$. What is the largest $\delta$ that works?`,
      first: { a: 3, c: 2, k: 4 },
      draw: r => ({ a: r.int(2, 8), c: r.int(2, 9), k: r.int(2, 9) }),
      work: (v, w) => ({ b: v.a * v.c, e: w.round(v.a * v.k / 100, 2), x: w.round(v.k / 100, 2) }),
      hint: S`<p>Rewrite $|@ax - @b|$ as $@a|x - @c|$.</p>`,
      explanation: S`$|@ax - @b| = @a|x - @c|$, so you need $@a\delta \le @e$, giving $\delta = @x$. Any smaller positive $\delta$ also works, which is why the statement only asks that one exists.`,
      check: v => Math.abs(v.a * v.x - v.e) < 1e-9,
      slips: [[v => v.e, 'The function stretches distances by a factor of $@a$. So the allowed distance in $x$ is smaller.'], [(v, w) => w.round(v.e * v.a, 2), 'You multiplied by $@a$. Divide the tolerance by the slope.']]
    }
  ];

  numbers['foundations::proof-techniques'] = [
    {
      question: 'Prove: If $n$ is even, then $n + @c$ is even. What is $n + @c$ in terms of $k$ (where $n = 2k$)?',
      first: { h: 1 },
      draw: r => ({ h: r.int(1, 12) }),
      work: v => ({ c: 2 * v.h, i: v.h === 1 ? '2(k + 1)' : `2(k + ${v.h})`, x: 2 * v.h }),
      accept: v => [`2k+${v.c}`, `2(k+${v.h})`, `2k + ${v.c}`],
      explanation: S`$n = 2k \Rightarrow n + @c = 2k + @c = @i$, which is even.`,
      check: v => [3, 7].every(k => 2 * k + v.c === 2 * (k + v.h)),
      slips: [[v => `k+${v.c}`, 'An even $n$ is written as $2k$, not as $k$.'], [v => `2k+${v.c + 2}`, 'Substitute $2k$ for $n$ and keep the constant as it is.']]
    },
    {
      question: S`To prove $\sqrt{@c}$ is irrational by contradiction, you assume $\sqrt{@c} = p/q$ in lowest terms. What equation do you get after squaring?`,
      first: { c: 3 },
      draw: r => ({ c: r.pick([2, 3, 5, 7, 11, 13, 17, 19]) }),
      work: v => ({ x: v.c }),
      accept: v => [`${v.c}q^2=p^2`, `p^2=${v.c}q^2`, `${v.c}q2=p2`],
      explanation: S`$\sqrt{@c} = p/q \Rightarrow @c = p^2/q^2 \Rightarrow p^2 = @cq^2$.`,
      check: v => Math.abs((Math.sqrt(v.c) * 5) ** 2 - v.c * 25) < 1e-9,
      slips: [[v => `q^2=${v.c}p^2`, 'The roles of $p$ and $q$ are swapped. Square both sides of the given equation, then clear the denominator.'], [v => `p=${v.c}q`, 'Squaring applies to both sides, so $p$ and $q$ get squares.']]
    },
    {
      question: S`In an induction proof of $1 + 2 + \cdots + n = \frac{n(n+1)}{2}$, you step from $n = @k$ to $n = @x$. What number do you add to both sides?`,
      first: { k: 20 },
      draw: r => ({ k: r.int(5, 60) }),
      work: v => ({ x: v.k + 1, u: v.k + 2, s: v.k * (v.k + 1) / 2, t: (v.k + 1) * (v.k + 2) / 2 }),
      hint: '<p>Compare the two left sides.</p>',
      explanation: S`The new left side has one extra term, $@x$. Then $@s + @x = @t = \frac{@x \cdot @u}{2}$.`,
      check: v => v.x === v.k + 1,
      slips: [[v => v.t, 'That is the new total. The question asks only for the term that joins the sum.'], [v => v.k, 'That term is already in the old sum. Add the next one.']]
    },
    {
      question: 'The sum of the odd numbers $2a+1$ and $2b+1$ equals $2m$. For $a = @a$ and $b = @b$, what is $m$?',
      first: { a: 7, b: 12 },
      draw: r => ({ a: r.int(3, 20), b: r.int(3, 30) }),
      work: v => ({ x: v.a + v.b + 1 }),
      hint: '<p>Factor $2$ out of the sum.</p>',
      explanation: 'Since $(2a+1) + (2b+1) = 2(a+b+1)$, you get $m = @a + @b + 1 = @x$. The formula shows the sum of any two odd numbers is even.',
      check: v => (2 * v.a + 1) + (2 * v.b + 1) === 2 * v.x,
      slips: [[v => v.a + v.b, 'The two ones add to $2$, which also gives one more to $m$.'], [v => 2 * (v.a + v.b + 1), 'That is the whole sum, $2m$. Halve it.']]
    },
    {
      question: 'A drawer holds socks in $@c$ colors, with at least $@m$ of each color. How many socks must you take, without looking, to be sure of $@m$ of one color?',
      first: { c: 4, m: 3 },
      draw: r => ({ c: r.int(3, 9), m: r.int(3, 6) }),
      work: v => ({ t: v.m - 1, s: v.c * (v.m - 1), x: v.c * (v.m - 1) + 1 }),
      hint: '<p>Picture the worst luck: how many socks can you take with at most $@t$ of each color?</p>',
      explanation: S`You can take $@s$ socks with $@t$ of each color. One more sock gives $@m$ of some color, so the count is $@c \cdot @t + 1 = @x$. This is the pigeonhole principle.`,
      slips: [[v => v.s, 'With this many socks, bad luck can still leave only $@t$ of each color.'], [v => v.c * v.m, 'You do not need $@m$ of every color, only of one. Think about the worst case.']]
    },
    {
      question: S`A proof shows that the first $n$ odd numbers sum to $n^2$. Use it to find $@a + @b + @c + \cdots + @l$.`,
      first: { s: 20, k: 20 },
      draw: r => ({ s: r.int(5, 30), k: r.int(6, 25) }),
      work: v => { const t = v.s + v.k; return { t, a: 2 * v.s + 1, b: 2 * v.s + 3, c: 2 * v.s + 5, l: 2 * t - 1, m: 2 * v.s - 1, u: t * t, q: v.s * v.s, x: t * t - v.s * v.s }; },
      hint: S`<p>Which odd numbers must you remove from $1 + 3 + \cdots + @l$?</p>`,
      explanation: S`The odd numbers up to $@l$ are the first $@t$, with sum $@t^2 = @u$. Those up to $@m$ are the first $@s$, with sum $@s^2 = @q$. The difference is $@u - @q = @x$.`,
      check: v => range(v.s, v.t - 1).reduce((sum, i) => sum + 2 * i + 1, 0) === v.x,
      slips: [[v => v.u, 'That sum starts at $1$. Remove the odd numbers below $@a$.'], [v => (v.t - v.s) ** 2, 'The formula counts from $1$. These terms start higher, so subtract two sums.']]
    }
  ];

  numbers['foundations::induction-recursion'] = [
    {
      question: '$a_1 = @a$ and $a_n = @ca_{n-1} - @d$. Enter $a_4$.',
      first: { a: 2, c: 3, d: 1 },
      draw: r => ({ a: r.int(2, 5), c: r.int(2, 4), d: r.int(1, 7) }),
      work: v => { const b = v.c * v.a - v.d, e = v.c * b - v.d; return { b, e, x: v.c * e - v.d }; },
      when: v => v.d < v.a * (v.c - 1),
      hint: '<p>Apply the rule three times.</p>',
      explanation: 'The terms are $@a, @b, @e, @x$.',
      check: v => range(2, 4).reduce(t => v.c * t - v.d, v.a) === v.x,
      slips: [[v => v.e, 'That is $a_3$. Apply the rule once more.'], [v => v.c * v.x - v.d, 'That is one step too far. Count the terms from $a_1$.']]
    },
    {
      question: 'With $F_1 = F_2 = 1$ and $F_n = F_{n-1} + F_{n-2}$, enter $F_{@n}$.',
      first: { n: 10 },
      draw: r => ({ n: r.int(7, 16) }),
      work: v => { const f = [1, 1]; while (f.length < v.n) f.push(f[f.length - 1] + f[f.length - 2]); return { s: f.join(','), x: f[v.n - 1] }; },
      hint: '<p>Add the last two terms each time.</p>',
      explanation: '$@s$.',
      check: v => Math.round(((1 + Math.sqrt(5)) / 2) ** v.n / Math.sqrt(5)) === v.x,
      slips: [[v => Number(v.s.split(',')[v.n - 2]), 'That is the term just before. Count the positions from $F_1$.']]
    },
    {
      question: 'Using $n^2$, enter the sum of the first $@n$ odd positive integers.',
      first: { n: 20 },
      draw: r => ({ n: r.int(8, 40) }),
      work: v => ({ x: v.n * v.n }),
      hint: '<p>Use the proven formula.</p>',
      explanation: '$@n^2 = @x$.',
      slips: [[v => v.n * (v.n + 1) / 2, 'That is the sum of the first counting numbers. The odd numbers use $n^2$.'], [v => 2 * v.n - 1, 'That is the last term. The question asks for the sum.']]
    },
    {
      question: 'The tower puzzle needs $H_n = 2^n - 1$ moves for $n$ discs. At one move per second, how many full minutes pass before a $@n$-disc tower is finished?',
      first: { n: 10 },
      draw: r => ({ n: r.int(7, 13) }),
      work: v => { const m = 2 ** v.n - 1; return { m, x: Math.floor(m / 60), r: m % 60 }; },
      hint: '<p>Find the number of moves, then divide by 60 and drop the remainder.</p>',
      explanation: S`$2^{@n} - 1 = @m$ seconds, which is $@x$ minutes and $@r$ seconds, so $\lfloor @m/60 \rfloor = @x$.`,
      slips: [[v => v.m, 'That is the number of seconds. Convert to full minutes.'], [v => v.x + 1, 'Only full minutes count, so drop the remainder instead of rounding up.']]
    },
    {
      question: 'What is the largest whole amount that cannot be made with stamps of value $@a$ and $@b$?',
      first: { a: 4, b: 7 },
      draw: r => ({ a: r.int(3, 6), b: r.int(5, 13) }),
      work: v => {
        const x = v.a * v.b - v.a - v.b;
        const made = n => {
          for (let j = 0; j * v.b <= n; j++) if ((n - j * v.b) % v.a === 0) {
            const i = (n - j * v.b) / v.a;
            return [i > 1 ? `${i} \\cdot ${v.a}` : i ? `${v.a}` : '', j > 1 ? `${j} \\cdot ${v.b}` : j ? `${v.b}` : ''].filter(Boolean).join(' + ');
          }
          return '';
        };
        const s = range(x + 1, x + v.a).map(n => `$${n} = ${made(n)}$`).join(', ');
        const rest = range(0, Math.floor(x / v.b)).map(j => x - j * v.b);
        return { x, s, t: rest.join(', ') };
      },
      when: v => v.b > v.a && gcd(v.a, v.b) === 1,
      hint: '<p>Look for @a reachable amounts in a row.</p>',
      explanation: 'The amounts @s form a run of $@a$ base cases, so adding $@a$ reaches everything after them. For $@x$, removing copies of $@b$ leaves $@t$, with no multiple of $@a$ among them.',
      check: v => { let worst = 0; for (let n = 1; n <= v.a * v.b; n++) if (!range(0, Math.floor(n / v.a)).some(i => (n - i * v.a) % v.b === 0)) worst = n; return worst === v.x; },
      slips: [[v => v.a * v.b, 'This amount is $@a$ copies of $@b$, so it can be made. Search below it.'], [v => v.a + v.b, 'One stamp of each makes this amount. Find an amount that no mix of the two can make.']]
    },
    {
      question: 'A step proves $P(k+1)$ from $P(k-@j)$. How many consecutive base cases are needed?',
      first: { j: 3 },
      draw: r => ({ j: r.int(1, 9) }),
      work: v => ({ x: v.j + 1 }),
      hint: '<p>How far does one step jump?</p>',
      explanation: 'The step jumps forward by $@j + 1 = @x$, so $@x$ starting cases cover all residues.',
      slips: [[v => v.j, 'Measure the distance from $k-@j$ to $k+1$. It is one more than your number.']]
    },
    {
      question: S`A false formula says $1 + \dots + n = \frac{n^2 + n + @c}{2}$. Its step is valid. Enter the value the formula gives at $n = 1$.`,
      first: { c: 2 },
      draw: r => ({ c: 2 * r.int(1, 12) }),
      work: v => ({ x: (2 + v.c) / 2 }),
      hint: '<p>Substitute n equals 1.</p>',
      explanation: S`The formula gives $\frac{1 + 1 + @c}{2} = @x$, while the true sum is $1$. So the base case fails.`,
      slips: [[v => 1, 'That is the true sum. The question asks what the false formula gives.'], [v => v.c + 2, 'The whole numerator is divided by $2$.']]
    },
    {
      question: S`Enter $1 + 2 + 4 + \dots + 2^@m$.`,
      first: { m: '9', k: 9 },
      draw: r => { const k = r.int(5, 14); return { m: k < 10 ? `${k}` : `{${k}}`, k }; },
      work: v => ({ n: v.k + 1, x: 2 ** (v.k + 1) - 1 }),
      hint: '<p>Compare partial sums with powers of 2.</p>',
      explanation: S`The sum is $2^{@n} - 1 = @x$.`,
      slips: [[v => (v.x - 1) / 2, 'That is the last term only. Add all the terms before it.'], [v => v.x + 1, 'The sum of the powers falls one short of the next power of $2$.']]
    },
    {
      question: S`A chocolate bar is a $@a \times @b$ grid. Each break splits one piece into two along a line. How many breaks separate all the squares?`,
      first: { a: 6, b: 8 },
      draw: r => ({ a: r.int(3, 9), b: r.int(3, 12) }),
      work: v => ({ p: v.a * v.b, x: v.a * v.b - 1 }),
      hint: '<p>What does one break do to the number of pieces?</p>',
      explanation: 'Each break adds one piece. Going from $1$ piece to $@p$ takes $@p - 1 = @x$ breaks, whatever the order. Strong induction proves it.',
      slips: [[v => v.p, 'You start with one piece already. Each break adds only one more.'], [v => v.a + v.b - 2, 'That counts the grid lines. A break cuts one piece only, so a line must be broken many times.']]
    },
    {
      question: 'Lines in a plane, no two parallel and no three through one point, make $R_n = R_{n-1} + n$ regions with $R_0 = 1$. Enter $R_@s$.',
      first: { n: 6 },
      draw: r => ({ n: r.int(4, 16) }),
      work: v => ({ s: v.n < 10 ? `${v.n}` : `{${v.n}}`, x: 1 + v.n * (v.n + 1) / 2 }),
      hint: '<p>Add 1, then 2, and so on.</p>',
      explanation: S`$1 + (1 + 2 + \dots + @n) = @x$.`,
      check: v => range(1, v.n).reduce((t, i) => t + i, 1) === v.x,
      slips: [[v => v.x - 1, 'Start from $R_0 = 1$. The plane with no lines is already one region.'], [v => 2 * v.n, 'Line number $k$ adds $k$ regions, so the amounts added grow each time.']]
    },
    {
      question: S`In the step for $1^2 + \dots + n^2 = \frac{n(n+1)(2n+1)}{6}$, what term is added when moving from $k = @k$ to $k = @m$?`,
      first: { k: 6 },
      draw: r => ({ k: r.int(4, 19) }),
      work: v => ({ m: v.k + 1, x: (v.k + 1) ** 2 }),
      hint: '<p>The next term is a square.</p>',
      explanation: 'The new term is $(k+1)^2 = @m^2 = @x$.',
      check: v => v.x === (v.k + 1) ** 2,
      slips: [[v => v.m, 'The terms of this sum are squares. Square the new index.'], [v => v.k ** 2, 'That term is already in the sum. Take the next one.']]
    }
  ];

  numbers['foundations::relations-equivalence'] = [
    {
      question: 'For integers modulo @m, how many equivalence classes are there?',
      first: { m: 4 },
      draw: r => ({ m: r.int(3, 15) }),
      work: v => ({ t: v.m - 1, x: v.m }),
      explanation: S`The possible remainders are $0, 1, \ldots, @t$, which makes $@t + 1 = @x$ classes.`,
      slips: [[v => v.t, 'The remainder $0$ is a class too.']]
    },
    {
      question: S`An equivalence relation on $\{1,\ldots,@n\}$ has classes $@s$, $@t$, and $@u$. How many ordered pairs does the relation contain?`,
      first: { a: 3, b: 2, c: 1 },
      draw: r => ({ a: r.int(2, 5), b: r.int(2, 4), c: r.int(1, 3) }),
      work: v => {
        const n = v.a + v.b + v.c;
        return { n, s: braces(range(1, v.a)), t: braces(range(v.a + 1, v.a + v.b)), u: braces(range(v.a + v.b + 1, n)), d: v.a ** 2, e: v.b ** 2, f: v.c ** 2, x: v.a ** 2 + v.b ** 2 + v.c ** 2 };
      },
      hint: '<p>Every element of a class is related to every element of that class, including itself.</p>',
      explanation: 'A class of size $k$ gives $k^2$ ordered pairs: $@d + @e + @f = @x$.',
      slips: [[v => v.n, 'Those are only the pairs of an element with itself. Elements of one class are related to each other too.'], [v => v.n ** 2, 'This would relate every element to every other. Pairs stay inside their own class.']]
    },
    {
      question: 'Integers are related when they differ by a multiple of $@m$. Which number from $0$ to $@t$ lies in the class of $-@n$?',
      first: { m: 7, n: 30 },
      draw: r => ({ m: r.int(5, 12), n: r.int(15, 70) }),
      work: v => { const x = ((-v.n % v.m) + v.m) % v.m; return { t: v.m - 1, x, k: (x + v.n) / v.m, o: v.n % v.m }; },
      when: v => v.x > 0 && v.x !== v.o,
      hint: '<p>Add $@m$ repeatedly until you reach a number from $0$ to $@t$.</p>',
      explanation: S`$-@n + @k \cdot @m = @x$, so $-@n$ is in the class of $@x$. Dropping the minus sign would give the class of $@n$, which is $@o$.`,
      slips: [[v => v.o, 'You used the remainder of the positive number. Add multiples of $@m$ to $-@n$ itself.']]
    },
    {
      question: S`On the set $\{0, 1, \ldots, @l\}$, relate numbers with the same remainder after division by $@m$. How many elements are in the class of $@r$?`,
      first: { l: 29, m: 4, r: 1 },
      draw: r => ({ l: r.int(20, 60), m: r.int(3, 8), r: r.int(1, 4) }),
      work: v => { const found = range(0, v.l).filter(i => i % v.m === v.r); return { s: found.join(', '), a: v.r + v.m, b: v.r + 2 * v.m, x: found.length }; },
      when: v => v.r < v.m,
      hint: S`<p>List $@r, @a, @b, \ldots$ up to $@l$.</p>`,
      explanation: S`The class is $\{@s\}$, with $@x$ elements.`,
      check: v => Math.floor((v.l - v.r) / v.m) + 1 === v.x,
      slips: [[v => v.x - 1, 'Count the first element, $@r$ itself.'], [v => v.m, 'That is the number of classes. The question asks how many numbers are in one class.']]
    },
    {
      question: S`A relation on $\{@s\}$ contains @p, and $(@u,@n)$. What is the smallest number of pairs you must add to make it an equivalence relation?`,
      first: { n: 3 },
      draw: r => ({ n: r.int(3, 8) }),
      work: v => {
        const pairs = [...range(1, v.n).map(i => `$(${i},${i})$`), ...range(1, v.n - 2).map(i => `$(${i},${i + 1})$`)];
        return { s: range(1, v.n).join(','), u: v.n - 1, p: pairs.join(', '), q: v.n * v.n, h: 2 * v.n - 1, x: (v.n - 1) ** 2 };
      },
      hint: '<p>Symmetry and transitivity will connect all of the elements.</p>',
      explanation: 'All $@n$ elements become one class, which needs all $@q$ pairs. You have $@h$ of them, so you add $@q - @h = @x$.',
      check: v => v.n ** 2 - v.n - (v.n - 1) === v.x,
      slips: [[v => v.n - 1, 'Reversing the given pairs is not enough. Transitivity also links elements that are far apart.'], [v => v.q, 'That is the size of the full relation. Some of these pairs are there already.']]
    },
    {
      question: S`Hours on a $12$-hour clock are numbers that agree up to multiples of $12$. It is $@h$ o'clock. What hour does the clock show $@t$ hours later?`,
      first: { h: 9, t: 100 },
      draw: r => ({ h: r.int(1, 12), t: r.int(30, 200) }),
      work: v => ({ s: v.h + v.t, k: Math.floor((v.h + v.t) / 12), x: (v.h + v.t) % 12 }),
      when: v => v.x > 0,
      hint: '<p>Reduce $@s$ by multiples of $12$.</p>',
      explanation: S`$@s = @k \cdot 12 + @x$, so the clock shows $@x$. Equivalence classes turn a long count into a short one.`,
      check: v => (v.h + v.t) % 12 === v.x,
      slips: [[v => v.t % 12, 'You reduced only the hours that pass. Add them to the starting hour $@h$.']]
    },
    {
      question: S`Fractions $\frac{a}{b}$ and $\frac{c}{d}$ are equivalent when $ad = bc$. Among all fractions with $a, b \in \{@s\}$, how many equivalence classes are there?`,
      first: { n: 4 },
      draw: r => ({ n: r.int(3, 9) }),
      work: v => {
        const per = range(1, v.n).map(b => range(1, v.n).filter(a => gcd(a, b) === 1).length);
        return { s: range(1, v.n).join(','), m: v.n * v.n, t: per.join(' + '), x: per.reduce((a, b) => a + b, 0) };
      },
      hint: '<p>Each class is one rational number. Count distinct values.</p>',
      explanation: S`Each value has one form in lowest terms among the $@m$ fractions. Counting those for the denominators $1$ to $@n$ gives $@t = @x$ classes.`,
      check: v => new Set(range(1, v.n).flatMap(a => range(1, v.n).map(b => (a / b).toFixed(9)))).size === v.x,
      slips: [[v => v.m, 'Several fractions have the same value. Each value forms one class.']]
    },
    {
      question: 'Relate two-digit numbers, $10$ to $@n$, when they have the same digit sum. How many equivalence classes are there?',
      first: { t: 9 },
      draw: r => ({ t: r.int(2, 9) }),
      work: v => ({ n: 10 * v.t + 9, x: v.t + 9 }),
      hint: '<p>Find the smallest and largest digit sums.</p>',
      explanation: 'The sums run from $1$ (for $10$) to $@t + 9 = @x$ (for $@n$), and each value occurs, so there are $@x$ classes.',
      check: v => new Set(range(10, v.n).map(i => Math.floor(i / 10) + i % 10)).size === v.x,
      slips: [[v => v.n - 9, 'That counts the numbers. Numbers with the same digit sum share one class.'], [v => v.x - 1, 'Count both the smallest and the largest digit sum.']]
    },
    {
      question: 'Relate integers from $-@k$ to $@k$ when their squares are equal. How many classes are there?',
      first: { k: 3 },
      draw: r => ({ k: r.int(3, 15) }),
      work: v => ({ j: v.k - 1, x: v.k + 1 }),
      hint: '<p>Pair each number with its negative.</p>',
      explanation: S`The classes are $\{0\}$, $\{\pm1\}$, $\ldots$, $\{\pm@k\}$: that is $@k + 1 = @x$ classes, and one of them is smaller than the rest.`,
      check: v => new Set(range(-v.k, v.k).map(x => x * x)).size === v.x,
      slips: [[v => v.k, 'Zero has its own class. Count it too.'], [v => 2 * v.k + 1, 'A number and its negative have the same square, so they share a class.']]
    }
  ];

  numbers['foundations::functions-as-maps'] = [
    {
      question: S`How many functions are there from $\{@s\}$ to $\{@t\}$?`,
      first: { m: 3, n: 2 },
      draw: r => ({ m: r.int(2, 6), n: r.int(2, 4) }),
      work: v => ({ s: range(1, v.m).join(','), t: 'abcd'.slice(0, v.n).split('').join(','), x: v.n ** v.m }),
      hint: '<p>Count the choices per input.</p>',
      explanation: 'Each of $@m$ inputs has $@n$ choices, so there are $@n^@m = @x$ functions.',
      slips: [[v => v.m ** v.n, 'The base and the exponent are swapped. Each input chooses one output.'], [v => v.m * v.n, 'The choices for separate inputs multiply with each other, once for each input.']]
    },
    {
      question: 'Let $f(x) = @ax - @b$ and $g(x) = x^2 + @c$. Enter $g(f(@t))$.',
      first: { a: 3, b: 1, c: 2, t: 2 },
      draw: r => ({ a: r.int(2, 5), b: r.int(1, 7), c: r.int(1, 9), t: r.int(2, 5) }),
      work: v => ({ u: v.a * v.t - v.b, x: (v.a * v.t - v.b) ** 2 + v.c }),
      when: v => v.u >= 2,
      hint: '<p>Apply f first.</p>',
      explanation: '$f(@t) = @u$ and $g(@u) = @x$.',
      check: v => (v.a * v.t - v.b) ** 2 + v.c === v.x,
      slips: [[v => v.a * (v.t ** 2 + v.c) - v.b, 'That is $f(g(@t))$. The inner function acts first.'], [v => v.u, 'That is $f(@t)$. Now apply $g$ to it.']]
    },
    {
      question: 'Let $f(x) = @ax + @b$ and $g(x) = @dx + c$. For which $c$ do $g(f(x))$ and $f(g(x))$ agree for every $x$?',
      first: { a: 2, k: 3, d: 5 },
      draw: r => ({ a: r.int(2, 4), k: r.int(1, 5), d: r.int(2, 7) }),
      work: v => ({ b: v.k * (v.a - 1), m: v.a * v.d, p: v.k * (v.a - 1) * v.d, x: v.k * (v.d - 1) }),
      when: v => v.d !== v.a,
      hint: '<p>Write out both composites and compare them.</p>',
      explanation: '$g(f(x)) = @mx + @p + c$ and $f(g(x)) = @mx + @ac + @b$. They agree when $@p + c = @ac + @b$, so $c = @x$.',
      check: v => [2, 5].every(x => v.d * (v.a * x + v.b) + v.x === v.a * (v.d * x + v.x) + v.b),
      slips: [[v => v.p - v.b, 'The unknown appears on both sides, once with the factor $@a$. Collect both terms in $c$.'], [v => v.b, 'Equal formulas for $f$ and $g$ are not required. Compare the constant terms of the two composites.']]
    },
    {
      question: 'For $f(x) = @ax + @b$, enter $f^{-1}(@n)$.',
      first: { a: 6, b: 5, x: 7 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 12), x: r.int(2, 12) }),
      work: v => ({ n: v.a * v.x + v.b }),
      hint: '<p>Which input gives @n?</p>',
      explanation: 'Solve $@ax + @b = @n$, which gives $x = @x$.',
      slips: [[v => v.a * v.n + v.b, 'That is $f(@n)$. The inverse asks which input produces $@n$.'], [v => v.n / v.a - v.b, 'Undo the steps in reverse order: subtract first, then divide.']]
    },
    {
      question: 'A table gives $f(1)=@a, f(2)=@b, f(3)=@c, f(4)=@d, f(5)=@e$. Enter $f(f(@t))$.',
      first: { a: 3, b: 5, c: 1, d: 2, e: 4, t: 2 },
      draw: r => ({ ...table(shuffle(r)), t: r.int(1, 5) }),
      work: v => { const f = [v.a, v.b, v.c, v.d, v.e]; const u = f[v.t - 1]; return { u, x: f[u - 1] }; },
      when: v => v.u !== v.t && v.x !== v.u,
      hint: '<p>Read the table twice.</p>',
      explanation: '$f(@t) = @u$ and $f(@u) = @x$.',
      check: v => [v.a, v.b, v.c, v.d, v.e][[v.a, v.b, v.c, v.d, v.e][v.t - 1] - 1] === v.x,
      slips: [[v => v.u, 'That is $f(@t)$. Look up that result in the table once more.']]
    },
    {
      question: 'For the table $f(1)=@a, f(2)=@b, f(3)=@c, f(4)=@d, f(5)=@e$, enter $f^{-1}(@t)$.',
      first: { a: 3, b: 5, c: 1, d: 2, e: 4, t: 1 },
      draw: r => ({ ...table(shuffle(r)), t: r.int(1, 5) }),
      work: v => ({ x: [v.a, v.b, v.c, v.d, v.e].indexOf(v.t) + 1, u: [v.a, v.b, v.c, v.d, v.e][v.t - 1] }),
      when: v => v.x !== v.t,
      hint: '<p>Search the outputs.</p>',
      explanation: 'The input with output $@t$ is $@x$.',
      check: v => [v.a, v.b, v.c, v.d, v.e][v.x - 1] === v.t,
      slips: [[v => v.u, 'That is $f(@t)$. For the inverse, find $@t$ among the outputs and read its input.']]
    },
    {
      question: S`How many elements are in the image of $x \mapsto x^2$ on $\{@s\}$?`,
      first: { l: 3, h: 3 },
      draw: r => ({ l: r.int(1, 7), h: r.int(1, 7) }),
      work: v => ({ s: range(-v.l, v.h).join(','), t: range(0, Math.max(v.l, v.h)).map(i => i * i).join(', '), x: Math.max(v.l, v.h) + 1 }),
      when: v => Math.min(v.l, v.h) >= 1 && v.l + v.h >= 4,
      hint: '<p>List distinct outputs.</p>',
      explanation: 'The values are $@t$.',
      check: v => new Set(range(-v.l, v.h).map(n => n * n)).size === v.x,
      slips: [[v => v.l + v.h + 1, 'That counts the inputs. Equal squares appear only once in the image.'], [v => v.x - 1, 'Zero is an output too.']]
    },
    {
      question: 'How many injective functions are there from a set of $@m$ elements to a set of $@n$ elements?',
      first: { m: 3, n: 5 },
      draw: r => ({ m: r.int(2, 4), n: r.int(4, 9) }),
      work: v => { const f = range(v.n - v.m + 1, v.n).reverse(); return { t: f.join(S` \cdot `), x: f.reduce((a, b) => a * b, 1) }; },
      when: v => v.n > v.m,
      hint: '<p>A used target cannot be reused.</p>',
      explanation: 'The choices give $@t = @x$.',
      slips: [[v => v.n ** v.m, 'This allows two inputs to share a target. Each new input has one choice fewer.'], [v => v.m * v.n, 'The choices for the inputs multiply, one factor for each input.']]
    },
    {
      question: 'How many bijections are there from a $@n$-element set to itself?',
      first: { n: 4 },
      draw: r => ({ n: r.int(3, 8) }),
      work: v => ({ x: range(1, v.n).reduce((a, b) => a * b, 1) }),
      hint: '<p>Arrange @n targets.</p>',
      explanation: 'The count is $@n! = @x$.',
      slips: [[v => v.n ** v.n, 'That counts all functions. A bijection uses each target exactly once.'], [v => v.n, 'There are more ways than one per element. Count the choices for each input in turn and multiply.']]
    },
    {
      question: S`On $\{1, 2, \dots, @n\}$, let $f(x) = @c - x$. How many inputs satisfy $f(f(x)) = x$?`,
      first: { n: 9 },
      draw: r => ({ n: r.int(5, 30) }),
      work: v => ({ c: v.n + 1, x: v.n }),
      hint: '<p>Apply the rule twice to a general x.</p>',
      explanation: S`$f(f(x)) = @c - (@c - x) = x$ for every input, so $f$ is its own inverse.`,
      check: v => range(1, v.n).filter(x => v.c - (v.c - x) === x).length === v.x,
      slips: [[v => (v.n % 2 ? 1 : 0), 'You counted the inputs with $f(x) = x$. The question applies $f$ twice.'], [v => v.c, 'Count the inputs in the set. The set ends at $@n$.']]
    },
    {
      question: S`On $\{0, 1, \dots, @l\}$, let $f(x)$ be the remainder of $@ax$ divided by $@m$. Enter $f^{-1}(@t)$.`,
      first: { m: 12, a: 5, x: 11 },
      draw: r => ({ m: r.int(7, 15), a: r.int(2, 11), x: r.int(2, 14) }),
      work: v => ({ l: v.m - 1, t: (v.a * v.x) % v.m, p: v.a * v.x, q: v.a * v.x - (v.a * v.x) % v.m }),
      when: v => v.a < v.m && v.x < v.m && gcd(v.a, v.m) === 1 && v.p > v.m && v.t > 0 && v.t !== v.x,
      hint: '<p>Try inputs until the remainder is @t.</p>',
      explanation: S`$@a \cdot @x = @p = @q + @t$.`,
      check: v => range(0, v.l).filter(x => v.a * x % v.m === v.t).join() === String(v.x),
      slips: [[v => (v.a * v.t) % v.m, 'That is $f(@t)$. The inverse asks which input lands on $@t$.']]
    },
    {
      question: 'Each sock in a drawer is mapped to its color, and there are $@c$ colors. What is the smallest number of socks that forces some color to receive at least $@k$ arrows?',
      first: { c: 5, k: 3 },
      draw: r => ({ c: r.int(3, 10), k: r.int(3, 7) }),
      work: v => ({ j: v.k - 1, s: v.c * (v.k - 1), x: v.c * (v.k - 1) + 1 }),
      hint: '<p>How many socks can you have with at most $@j$ of each color?</p>',
      explanation: S`With $@s$ socks each color can get exactly $@j$ arrows. One more sock forces another arrow somewhere, so the number is $@c \cdot @j + 1 = @x$.`,
      slips: [[v => v.s, 'This many socks can still be shared with $@j$ for each color.'], [v => v.c * v.k, 'Only one color has to reach $@k$ arrows. Find the worst case and add one.']]
    }
  ];
})();
