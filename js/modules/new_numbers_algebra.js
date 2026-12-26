/* New core lessons: number theory, ratios, proof by induction, maps, modeling, radicals, functions, inequalities. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Item builders. A choice is a plain string when correct and [text, reason it fails] when wrong. */
  const choose = choices => {
    const out = { options: [], correctIndex: -1, wrongExplanations: {} };
    choices.forEach((c, i) => {
      if (Array.isArray(c)) { out.options.push(c[0]); out.wrongExplanations[i] = c[1]; }
      else { out.options.push(c); out.correctIndex = i; }
    });
    return out;
  };
  const num = (difficulty, question, accept, verify, explanation, hint, tolerance) => ({
    difficulty, question, accept: [accept], tolerance: tolerance || 0, verify,
    placeholder: 'Number', hint: `<p>${hint}</p>`, explanation
  });
  const mc = (difficulty, question, choices, correctExplanation, hint) =>
    Object.assign({ difficulty, question, hint: `<p>${hint}</p>`, correctExplanation }, choose(choices));
  /* Rotating the choices spreads the correct position across scenarios. */
  let turn = 0;
  const pick = (difficulty, scenario, choices, explanation) => {
    const shift = turn++ % choices.length;
    return Object.assign({ difficulty, scenario, explanation }, choose(choices.slice(shift).concat(choices.slice(0, shift))));
  };
  const part = (question, accept, verify, explanation, tolerance) =>
    ({ question, accept: [accept], tolerance: tolerance || 0, verify, placeholder: 'Number', explanation });
  const multi = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const card = (front, back) => ({ type: 'define', front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });
  const def = (term, symbol, definition) => ({ term, symbol, definition });
  const term = (name, definition) => ({ term: name, definition });
  const step = (title, content, why) => ({ title, content, why });
  const blank = (prompt, accept, explanation, wrongHint) => ({ prompt, accept: [accept], explanation, wrongHint });
  const faded = (difficulty, problem, steps, completionMessage) => ({ difficulty, problem, steps, completionMessage });
  const build = (difficulty, question, contents, explanation) =>
    ({ difficulty, question, steps: contents.map(content => ({ content })), explanation });
  const ref = (moduleId, topicId, note) => ({ moduleId, topicId, note });
  const next = (question, targetModuleId, targetTopicId, label) => ({ question, targetModuleId, targetTopicId, label });
  const study = (core, method, limit, fail) => ({
    title: 'Study Notes',
    cards: [
      { title: 'Core Task', content: core },
      { title: 'Method', content: method },
      { title: 'Contrasting / Limiting Case', content: limit },
      { title: 'When This Method Fails', content: fail }
    ]
  });
  const walk = sections => ({
    title: 'Full Reasoning Walkthrough',
    sections: sections.map(([title, content]) => ({ title, content }))
  });
  const puzzle = (title, body) => `<div class="callout callout-puzzle"><h4>${title}</h4><p>${body}</p></div>`;
  const stuck = steps => ({ html: `<div class="callout callout-tip"><h4>If you are stuck</h4><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></div>` });
  const add = (moduleId, topic, position) => window.DeepenContent.addTopic(moduleId, Object.assign({ intuitionLab: false }, topic), position);

  add('foundations', {
    id: 'factors-primes-divisibility',
    title: 'Factors, Primes & Divisibility',
    description: 'Why divisibility tests work, how primes build every whole number, and how to find common factors and remainders.',
    foundationRefs: [ref('foundations', 'basic-arithmetic', 'Multiplication, division with remainder, and place value are used throughout.')],
    prereqRecap: [
      term('Place value', 'The number $472$ means $4 \\cdot 100 + 7 \\cdot 10 + 2$.'),
      term('Division with remainder', '$47 = 5 \\cdot 9 + 2$: nine groups of five, with two left over.'),
      term('Exponent', '$2^3$ means $2 \\cdot 2 \\cdot 2$.')
    ],
    hook: puzzle('Synchronized blinking periods', S`One light blinks every 12 seconds and a second light blinks every 18 seconds, starting together at $t = 0$. They next blink together at their least common multiple, $36$ seconds, which is smaller than $12 \cdot 18 = 216$ because $12$ and $18$ share a common factor of $6$.`),
    whyExists: { html: S`<p>Division usually leaves something over. The cases where it leaves nothing reveal how a number is built. That structure lets you reduce fractions, schedule repeating events, cut material without waste, and reason about remainders without long division.</p>` },
    concept: { html: S`
      <h4>Divides means no remainder</h4>
      <p>For integers $a \ne 0$ and $b$, we write $a \mid b$ when $b = ak$ for some integer $k$, so $7 \mid 91$ because $91 = 7 \cdot 13$. A basic property of divisibility is that if $d$ divides both $x$ and $y$, then $d$ divides $x + y$ and $x - y$: writing $x = dm$ and $y = dn$ gives $x - y = d(m - n)$.</p>
      <h4>Divisibility tests, with reasons</h4>
      <p>Split $4728 = 472 \cdot 10 + 8$. Since $10$ is a multiple of $2$ and $5$, only the last digit matters for $2$, $5$, and $10$. Since $100$ is a multiple of $4$, only the last two digits matter for $4$: here $28 = 4 \cdot 7$, so $4 \mid 4728$.</p>
      <p>For $3$ and $9$, write $10 = 9 + 1$, $100 = 99 + 1$, and $1000 = 999 + 1$. Then $4728 = (4 \cdot 999 + 7 \cdot 99 + 2 \cdot 9) + (4 + 7 + 2 + 8)$. The first bracket is a multiple of $9$, so the number and its digit sum $21$ leave the same remainder. Since $3 \mid 21$ and $9$ does not, $4728$ is divisible by $3$ and not by $9$.</p>
      <p>For $11$, use $10 = 11 - 1$, $100 = 99 + 1$, and $1000 = 1001 - 1$. Each power of ten is one below or one above a multiple of $11$, in turn. So add and subtract the digits alternately, starting from the right. For $3817$: $7 - 1 + 8 - 3 = 11$, so $11 \mid 3817$.</p>
      <h4>Primes</h4>
      <p>A <strong>prime</strong> is an integer greater than $1$ whose only positive divisors are $1$ and itself. To test $97$, try primes up to $\sqrt{97}$, which is below $10$. A factor pair cannot have both members above the square root, because their product would exceed $97$. None of $2, 3, 5, 7$ works, so $97$ is prime.</p>
      <h4>Prime factorization and counting divisors</h4>
      <p>Every integer above $1$ is a product of primes, where a prime alone counts as a product with one factor. Only the order can differ. For example $360 = 2^3 \cdot 3^2 \cdot 5$. A divisor chooses how many of each prime to take: $0$ to $3$ twos, $0$ to $2$ threes, $0$ or $1$ five. That gives $4 \cdot 3 \cdot 2 = 24$ divisors.</p>
      <h4>Greatest common divisor and least common multiple</h4>
      <p>The <strong>gcd</strong> of two positive integers is the largest integer that divides both. The <strong>lcm</strong> is the smallest positive integer that both divide. Compare $12 = 2^2 \cdot 3$ and $18 = 2 \cdot 3^2$. A common divisor cannot use more of a prime than either number has, so the gcd takes the smaller exponent of each prime: $2 \cdot 3 = 6$. A common multiple must contain enough of each prime for both, so the lcm takes the larger: $2^2 \cdot 3^2 = 36$. Numbers with gcd $1$ are called <strong>coprime</strong>. For two positive integers, $\gcd \cdot \text{lcm}$ equals their product, because smaller plus larger exponent equals the sum of both.</p>
      <h4>Euclid's algorithm</h4>
      <p>Factoring large integers is slow, so Euclid's algorithm uses the identity $\gcd(a, b) = \gcd(b, r)$ whenever $a = qb + r$. Any common divisor of $a$ and $b$ divides $a - qb = r$, and any common divisor of $b$ and $r$ divides $qb + r = a$. For $252$ and $198$, repeated division gives $252 = 198 + 54$, $198 = 3 \cdot 54 + 36$, $54 = 36 + 18$, and $36 = 2 \cdot 18$; the last nonzero remainder, $18$, is the gcd.</p>
      <h4>Remainders and clock arithmetic</h4>
      <p>On a 12-hour clock, $9$ o'clock plus $5$ hours is $2$ o'clock, since $14 = 12 + 2$. We write $14 \equiv 2 \pmod{12}$. You may replace numbers by their remainders before adding or multiplying, because changing a number by a multiple of $n$ changes the sum or product by a multiple of $n$. For instance $100 \equiv 2 \pmod 7$, so $100^2 \equiv 4 \pmod 7$.</p>` },
    definition: { html: S`<p>For integers with $a \ne 0$: $a \mid b$ means $b = ak$ for some integer $k$. For a positive integer $n$: $x \equiv y \pmod n$ means $n \mid (x - y)$.</p>` },
    formalDefinitions: [
      def('Division algorithm', '$a = qb + r$', 'For every integer $a$ and every positive integer $b$ there are unique integers $q$ and $r$ with $a = qb + r$ and $0 \\le r \\lt b$.'),
      def('Prime number', '$p \\gt 1$', 'An integer $p$ greater than $1$ whose only positive divisors are $1$ and $p$. An integer above $1$ that is not prime is composite. The number $1$ is neither.'),
      def('Unique factorization', '$n = p_1^{a_1} \\cdots p_k^{a_k}$', 'Every integer $n \\gt 1$ is a prime or a product of primes, and the product is unique apart from the order of the factors.'),
      def('Divisor count', '$(a_1+1) \\cdots (a_k+1)$', 'If $n = p_1^{a_1} \\cdots p_k^{a_k}$ with distinct primes $p_i$ and positive exponents, then $n$ has this many positive divisors.'),
      def('Euclidean step', '$\\gcd(a,b) = \\gcd(b,r)$', 'If $b \\gt 0$ and $a = qb + r$, then the pairs $(a,b)$ and $(b,r)$ have the same common divisors. Also $\\gcd(b,0) = b$ for $b \\gt 0$.')
    ],
    examples: [
      { title: 'Tiling a floor', problem: S`A floor measures 360 cm by 264 cm. What is the largest square tile that covers it with no cutting, and how many tiles are needed?`, steps: [
        step('Translate', S`The tile side must divide both $360$ and $264$, and we want the largest such number.`, 'No cutting means each side length is a whole number of tiles.'),
        step('Run Euclid', S`$360 = 264 + 96$, $264 = 2 \cdot 96 + 72$, $96 = 72 + 24$, $72 = 3 \cdot 24$.`, 'Each step keeps the set of common divisors unchanged.'),
        step('Count tiles', S`The side is $24$ cm. The floor needs $\frac{360}{24} \cdot \frac{264}{24} = 15 \cdot 11 = 165$ tiles.`, 'Count along each side, then multiply.')
      ] },
      { title: 'A large power on a clock', problem: S`Find the remainder when $2^{100}$ is divided by $7$.`, steps: [
        step('Find a cycle', S`$2^3 = 8 \equiv 1 \pmod 7$.`, 'A power equal to 1 lets us discard whole blocks.'),
        step('Split the exponent', S`$100 = 3 \cdot 33 + 1$, so $2^{100} = (2^3)^{33} \cdot 2$.`, 'This is an exact identity of powers.'),
        step('Reduce', S`$2^{100} \equiv 1^{33} \cdot 2 = 2 \pmod 7$.`, 'Congruent numbers may replace each other inside products.')
      ] }
    ],
    stuckGuide: stuck(['Write both numbers as products of primes, or start Euclid if they are large.', 'Decide whether the question asks for a piece that fits into both (gcd) or a time that both fit into (lcm).', 'For remainders of powers, look for a power that leaves remainder 1.', 'Check the answer by dividing.']),
    selfStudyGuide: study(
      'Explain why each divisibility test works by using place value.',
      'Factor into primes. Use exponents to count divisors, take gcd, and take lcm.',
      S`If $\gcd(a,b) = 1$ the numbers are coprime, and then $\text{lcm}(a,b) = ab$.`,
      S`Factoring by trial is slow for large numbers. Euclid's algorithm finds the gcd without factoring. The rule $\gcd \cdot \text{lcm} = ab$ is for two numbers, not three.`),
    universityWalkthrough: walk([
      ['Why square roots bound the search', S`Suppose $n = ab$ with $1 \lt a \le b$. Then $a^2 \le ab = n$, so $a \le \sqrt n$. A composite number therefore has a prime divisor no larger than $\sqrt n$.`],
      ['Why there are infinitely many primes', S`Take any finite list of primes and multiply them, then add $1$. Dividing the result by any prime on the list leaves remainder $1$. The result has a prime factor, so that factor is missing from the list.`],
      ['Why Euclid stops', S`Each remainder is nonnegative and strictly smaller than the one before. A strictly decreasing list of nonnegative integers is finite, so a remainder of $0$ must appear.`]
    ]),
    cliffhanger: next('How do ratios, percentages, and unit rates compare quantities across different scales and units?', 'foundations', 'ratios-percents-rates', 'Continue to Ratios and Percents'),
    fadedExamples: [faded('easy', S`Find $\gcd(132, 84)$ with Euclid's algorithm.`, [
      { given: S`$132 = 1 \cdot 84 + 48$, so $\gcd(132,84) = \gcd(84,48)$.` },
      blank(S`$84 = 1 \cdot 48 + r$. Enter $r$.`, 36, S`$84 - 48 = 36$.`, 'Subtract 48 from 84.'),
      blank(S`Continue to the end. Enter the gcd.`, 12, S`$48 = 36 + 12$ and $36 = 3 \cdot 12$, so the gcd is $12$.`, 'Take the last nonzero remainder.')
    ], 'You reached the gcd without factoring either number.')],
    stepBuilder: [build('medium', S`Show that the sum of any three consecutive integers is divisible by $3$.`, [
      S`Call the integers $n$, $n+1$, $n+2$, where $n$ is any integer.`,
      S`Add them: $n + (n+1) + (n+2) = 3n + 3$.`,
      S`Factor: $3n + 3 = 3(n+1)$.`,
      S`Since $n+1$ is an integer, $3$ divides the sum.`
    ], 'Naming a general integer covers every case at once.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each number to its prime factorization.', pairs: [
      { left: '$84$', right: '$2^2 \\cdot 3 \\cdot 7$' }, { left: '$90$', right: '$2 \\cdot 3^2 \\cdot 5$' },
      { left: '$98$', right: '$2 \\cdot 7^2$' }, { left: '$99$', right: '$3^2 \\cdot 11$' }
    ] }],
    exercises: [
      mc('easy', 'Which number is divisible by $11$?', [
        ['$2738$', 'The alternating sum from the right is $8-3+7-2 = 10$, which is not a multiple of 11.'],
        ['$1234$', 'The alternating sum is $4-3+2-1 = 2$.'],
        '$2728$',
        ['$9091$', 'The alternating sum is $1-9+0-9 = -17$.']
      ], 'Since $10 \\equiv -1 \\pmod{11}$, a number matches its alternating digit sum. Here $8-2+7-2 = 11$.', 'Alternate the signs of the digits, starting at the right.'),
      mc('medium', 'A number is divisible by both $4$ and $6$. Which must divide it?', [
        ['$24$', 'This multiplies 4 and 6, but they share a factor of 2. The number 12 is a counterexample.'],
        '$12$',
        ['$10$', 'This adds the divisors. Addition does not combine divisibility.'],
        ['$8$', 'The number 12 is divisible by 4 and 6 but not by 8.']
      ], 'The number must be a multiple of $\\text{lcm}(4,6) = 12$.', 'Use the lcm.'),
      mc('medium', 'A student says that $360 = 2^3 \\cdot 3^2 \\cdot 5$ has $3 \\cdot 2 \\cdot 1 = 6$ divisors. What is the error?', [
        ['The primes should be added: $2+3+5$.', 'The primes themselves do not enter the count, only their exponents.'],
        ['The exponents should be added: $3+2+1$.', 'Choices for different primes combine by multiplication.'],
        ['There is no error.', 'The number 360 has more than six divisors: 1, 2, 3, 4, 5, 6, 8 are already seven.'],
        'Each exponent $a$ offers $a+1$ choices, because using none of that prime is allowed.'
      ], 'The count is $4 \\cdot 3 \\cdot 2 = 24$.', 'How many twos can a divisor contain?'),
      mc('medium', 'You want to show that $97$ is prime by trial division. What is the shortest list of divisors that is enough?', [
        'The primes $2, 3, 5, 7$',
        ['Every integer from $2$ to $96$', 'This list proves the claim, but it is far longer than needed.'],
        ['Only $2, 3, 5$', 'This is too short. A multiple of 7 below 100, such as 91, would pass the test.'],
        ['The primes up to $48$', 'This list proves the claim, but the square root gives a smaller bound than half the number.']
      ], 'A composite $n$ has a prime divisor at most $\\sqrt n$, and $\\sqrt{97} \\lt 10$.', 'Compare with the square root.'),
      mc('hard', S`In which case does $a \mid bc$ guarantee that $a \mid b$ or $a \mid c$, for all integers $b$ and $c$?`, [
        [S`$a = 6$`, S`Take $b = 2$, $c = 3$. Then $6 \mid 6$ but $6$ divides neither factor.`],
        [S`$a = 9$`, S`Take $b = c = 3$.`],
        S`$a = 7$`,
        [S`$a = 15$`, S`Take $b = 3$, $c = 5$.`]
      ], S`The property holds for primes. The theorem needs $a$ to be prime.`, 'Which of these cannot be split into two smaller factors?'),
      mc('hard', 'Which pair is coprime?', [
        ['$39$ and $65$', 'Both are multiples of 13.'],
        ['$51$ and $85$', 'Both are multiples of 17.'],
        ['$42$ and $91$', 'Both are multiples of 7.'],
        '$35$ and $72$'
      ], '$35 = 5 \\cdot 7$ and $72 = 2^3 \\cdot 3^2$ share no prime. Neither number needs to be prime.', 'Factor each number.')
    ],
    freeResponse: [
      num('easy', S`Which digit $d$ makes the four-digit number $47d2$ divisible by $9$?`, 5, () => [0,1,2,3,4,5,6,7,8,9].find(d => (4702 + 10 * d) % 9 === 0), S`The digit sum is $13 + d$. The only digit that gives a multiple of $9$ is $d = 5$.`, 'Use the digit sum.'),
      num('easy', 'Find the remainder when $8536$ is divided by $9$, using the digit sum.', 4, () => 8536 % 9, S`$8+5+3+6 = 22$ and $22 = 18 + 4$.`, 'A number and its digit sum leave the same remainder.'),
      num('easy', 'How many positive divisors does $675$ have?', 12, () => Array.from({ length: 675 }, (_, i) => i + 1).filter(d => 675 % d === 0).length, S`$675 = 3^3 \cdot 5^2$ gives $4 \cdot 3 = 12$.`, 'Factor first.'),
      num('easy', 'One bus leaves every $14$ minutes and another every $21$ minutes. Both leave now. After how many minutes do they next leave together?', 42, () => { let t = 21; while (t % 14) t += 21; return t; }, S`The time must be a multiple of both, so it is $\text{lcm}(14,21) = 42$.`, 'List multiples of 21.'),
      num('medium', S`A student claims that $91$ is prime because $2$, $3$, and $5$ do not divide it. Find the smallest prime factor of $91$.`, 7, () => { let p = 2; while (91 % p) p++; return p; }, S`$91 = 7 \cdot 13$. The test must continue up to $\sqrt{91}$, which includes $7$.`, 'Which prime below 10 was skipped?'),
      num('medium', S`Euclid's algorithm runs on $391$ and $299$: $391 = 299 + 92$, then $299 = 3 \cdot 92 + 23$. Finish it and enter the gcd.`, 23, () => { let a = 391, b = 299; while (b) [a, b] = [b, a % b]; return a; }, S`$92 = 4 \cdot 23$, so the last nonzero remainder is $23$.`, 'Divide 92 by 23.'),
      num('medium', 'A 24-hour clock reads $14{:}00$. What hour does it read $100$ hours later? Enter the hour from $0$ to $23$.', 18, () => (14 + 100) % 24, S`$114 = 4 \cdot 24 + 18$.`, 'Remove whole days.'),
      num('medium', 'Build an example: find the smallest positive integer with exactly $6$ positive divisors.', 12, () => { const c = n => { let k = 0; for (let d = 1; d <= n; d++) if (n % d === 0) k++; return k; }; let n = 1; while (c(n) !== 6) n++; return n; }, S`A count of $6 = 3 \cdot 2$ needs the form $p^2 q$ or $p^5$. The smallest options are $2^2 \cdot 3 = 12$ and $32$.`, 'Which exponent patterns give six divisors?'),
      num('medium', S`Two positive integers have gcd $6$ and lcm $180$. One of them is $36$. Find the other.`, 30, () => 6 * 180 / 36, S`For two numbers, $\gcd \cdot \text{lcm}$ equals the product, so the other is $\frac{1080}{36} = 30$.`, 'Use the product rule.'),
      num('hard', S`Find the remainder when $3^{50}$ is divided by $8$.`, 1, () => { let r = 1; for (let i = 0; i < 50; i++) r = r * 3 % 8; return r; }, S`$3^2 = 9 \equiv 1 \pmod 8$, and $3^{50} = (3^2)^{25}$.`, 'Square 3 first.'),
      num('hard', S`Find the smallest positive integer that leaves remainder $1$ when divided by $4$, by $5$, and by $6$, and is greater than $1$.`, 61, () => { let n = 2; while (n % 4 !== 1 || n % 5 !== 1 || n % 6 !== 1) n++; return n; }, S`Then $n - 1$ is a multiple of $\text{lcm}(4,5,6) = 60$.`, 'Think about n minus 1.'),
      num('hard', 'How many zeros end the number $1 \\cdot 2 \\cdot 3 \\cdots 30$?', 7, () => { let c = 0; for (let n = 1; n <= 30; n++) { let m = n; while (m % 5 === 0) { c++; m /= 5; } } return c; }, S`Each final zero needs a $2$ and a $5$. Twos are plentiful. Multiples of $5$ give six fives and $25$ gives one more.`, 'Count factors of 5.')
    ],
    multiPart: [
      multi('medium', 'A gear with $48$ teeth drives a gear with $36$ teeth. A mark on each gear lines up now.', [
        part('Enter $\\gcd(48, 36)$.', 12, () => { let a = 48, b = 36; while (b) [a, b] = [b, a % b]; return a; }, '$48 = 36 + 12$ and $36 = 3 \\cdot 12$.'),
        part('How many teeth must pass before the marks line up again?', 144, () => 48 * 36 / 12, 'This is $\\text{lcm}(48,36) = \\frac{48 \\cdot 36}{12}$.'),
        part('How many turns does the smaller gear make in that time?', 4, () => 144 / 36, '$144$ teeth is four turns of $36$.'),
        part('Check: the larger gear makes how many turns?', 3, () => 144 / 48, 'Three turns and four turns share no common factor, so this is the first alignment.')
      ], 'You linked a gcd to a motion that repeats.'),
      multi('hard', 'Study the divisors of $504$.', [
        part('In $504 = 2^a \\cdot 3^2 \\cdot 7$, enter $a$.', 3, () => { let m = 504, a = 0; while (m % 2 === 0) { m /= 2; a++; } return a; }, '$504 = 8 \\cdot 63$.'),
        part('How many positive divisors does $504$ have?', 24, () => 4 * 3 * 2, 'Multiply one more than each exponent.'),
        part('How many of them are odd?', 6, () => 3 * 2, 'An odd divisor uses no twos: $3 \\cdot 2$ choices.'),
        part('Check by another route: how many are even?', 18, () => Array.from({ length: 504 }, (_, i) => i + 1).filter(d => 504 % d === 0 && d % 2 === 0).length, 'An even divisor uses $1$, $2$, or $3$ twos: $3 \\cdot 6 = 18 = 24 - 6$.')
      ], 'Two independent counts agree.')
    ],
    strategySelect: [
      pick('medium', 'You need the gcd of $4189$ and $3953$. Neither number has a prime factor below $50$.', [
        ['Factor both numbers into primes', 'Factoring may need many trial divisions.'],
        'Apply Euclid\'s algorithm',
        ['List all divisors of each', 'This is slower than factoring.'],
        ['Multiply them and take a square root', 'No rule connects the gcd to a square root of the product.']
      ], 'Euclid needs only division with remainder: $4189 = 3953 + 236$, $3953 = 16 \\cdot 236 + 177$, $236 = 177 + 59$, $177 = 3 \\cdot 59$. The gcd is $59$ after four divisions.'),
      pick('easy', 'You must decide whether $323$ is prime.', [
        ['Test whether its last digit is prime', 'The last digit says nothing about primality beyond factors 2 and 5.'],
        ['Check the digit sum only', 'The digit sum detects only 3 and 9.'],
        'Divide by the primes up to $\\sqrt{323}$, which is just under $18$',
        ['Stop after $2, 3, 5, 7$', 'This misses 17, and $323 = 17 \\cdot 19$.']
      ], 'Any composite number has a prime factor at most its square root.')
    ],
    flashCards: [
      card('What does $a \\mid b$ mean?', '$b = ak$ for some integer $k$, with $a \\ne 0$.'),
      card('Why does the digit sum test for $9$ work?', 'Every power of $10$ is one more than a multiple of $9$.'),
      card('How do exponents give the gcd and lcm?', 'Take the smaller exponent of each prime for the gcd and the larger for the lcm.'),
      card('State the Euclidean step.', 'If $a = qb + r$ with $b \\gt 0$, then $\\gcd(a,b) = \\gcd(b,r)$.'),
      card('What does $x \\equiv y \\pmod n$ mean?', '$n$ divides $x - y$. The two leave the same remainder.')
    ],
    verificationHabits: [
      habit('Special value', 'Divide your gcd into both original numbers. Both divisions must be exact.'),
      habit('Order of magnitude', 'The gcd is at most the smaller number. The lcm is at least the larger number.'),
      habit('Failure condition', 'Before using a prime property, confirm that the divisor is prime.')
    ],
    counterexamples: [
      counter('If the digit sum of a number is divisible by $6$, the number is divisible by $6$.', '$15$ has digit sum $6$, but $15$ is odd.', 'The digit sum test works for $3$ and $9$. Divisibility by $6$ also needs the number to be even.'),
      counter('$n^2 + n + 41$ is prime for every whole number $n$.', 'It is prime for $n = 0$ through $39$, but $n = 40$ gives $1681 = 41^2$.', 'Many checked cases do not prove a statement about all cases.')
    ]
  }, { after: 'basic-arithmetic' });

  add('foundations', {
    id: 'ratios-percents-rates',
    title: 'Ratios, Percents & Rates',
    description: 'Comparing quantities with ratios, percent of a stated base, unit rates, and simple and compound growth.',
    foundationRefs: [
      ref('foundations', 'basic-arithmetic', 'Fractions and decimals carry every calculation here.'),
      ref('foundations', 'factors-primes-divisibility', 'Reducing a ratio means dividing by a common factor.')
    ],
    prereqRecap: [
      term('Equivalent fractions', 'Multiplying the top and bottom by the same nonzero number keeps the value.'),
      term('Decimal and fraction', '$0.35 = \\frac{35}{100}$.'),
      term('Reducing', 'Divide both parts by their gcd.')
    ],
    hook: puzzle('Successive percent changes', S`A price rises by 50 percent and then falls by 50 percent. Many people expect the starting price. Start with 100 and follow each step.`),
    whyExists: { html: S`<p>A difference says how much more. A ratio says how many times as much. Recipes, maps, discounts, speeds, and savings all depend on the second kind of comparison, and on knowing what each number is compared with.</p>` },
    concept: { html: S`
      <h4>Ratios and their wholes</h4>
      <p>A drink mixes concentrate and water in the ratio $3 : 5$. That is $3$ parts to $5$ parts, so $8$ parts in all. Concentrate is $\frac{3}{5}$ of the water and $\frac{3}{8}$ of the drink. Name the whole before writing a fraction. In $40$ liters, each part is $40 \div 8 = 5$ liters, so there are $15$ liters of concentrate.</p>
      <h4>Proportions</h4>
      <p>A <strong>proportion</strong> states that two ratios are equal. If $y$ is proportional to $x$, then $y = kx$ for a fixed $k$, and doubling $x$ doubles $y$. A taxi with a starting fee is not proportional: doubling the distance does not double the fare. Some quantities are <strong>inversely</strong> proportional: their product stays fixed. If $2$ equal pumps need $6$ hours, the job is $12$ pump-hours, so $3$ pumps need $4$ hours. From $\frac{a}{b} = \frac{c}{d}$ with $b, d \ne 0$ we get $ad = bc$ by multiplying both sides by $bd$.</p>
      <h4>Percent of a stated base</h4>
      <p>Percent means per hundred. $35$ percent of $240$ is $0.35 \cdot 240 = 84$. A percent has no size until you name its base. When a price changes, the base is the value before the change.</p>
      <h4>Successive change</h4>
      <p>An increase of $r$ percent multiplies by $1 + \frac{r}{100}$. A decrease multiplies by $1 - \frac{r}{100}$. Successive changes multiply. Up $50$ percent then down $50$ percent gives $1.5 \cdot 0.5 = 0.75$, a net fall of $25$ percent, because the second change acts on the larger base. To undo a change, divide by its multiplier: a price that is $92$ after a $15$ percent rise started at $92 \div 1.15 = 80$.</p>
      <h4>Percentage points</h4>
      <p>A rate that goes from $4$ percent to $5$ percent rises by $1$ percentage point. It also rises by $25$ percent of its old value. State which one you mean.</p>
      <h4>Unit rates and conversion</h4>
      <p>A unit rate is the amount per one unit: $150$ km in $2$ hours is $75$ km per hour. To convert units, multiply by fractions equal to $1$, and cancel units as you would cancel factors:</p>
      <p>$$72 \, \frac{\text{km}}{\text{h}} \cdot \frac{1000 \, \text{m}}{1 \, \text{km}} \cdot \frac{1 \, \text{h}}{3600 \, \text{s}} = 20 \, \frac{\text{m}}{\text{s}}$$</p>
      <h4>Simple and compound growth</h4>
      <p>Put $1200$ dollars away at $5$ percent a year. <strong>Simple</strong> interest pays $5$ percent of the original amount each year, $60$ dollars, so three years give $1380$. <strong>Compound</strong> interest pays on the current balance, so the balance is multiplied by $1.05$ each year: $1200 \cdot 1.05^3 = 1389.15$. Simple growth adds a fixed amount. Compound growth multiplies by a fixed factor.</p>` },
    definition: { html: S`<p>A ratio $a : b$ with $b \ne 0$ compares $a$ with $b$ through the quotient $\frac{a}{b}$. $p$ percent of a base $B$ is $\frac{p}{100} B$.</p>` },
    formalDefinitions: [
      def('Direct proportion', '$y = kx$', 'Quantity $y$ is proportional to $x$ when there is a constant $k \\ne 0$ with $y = kx$ for every allowed $x$.'),
      def('Cross multiplication', '$\\frac{a}{b} = \\frac{c}{d} \\iff ad = bc$', 'This equivalence holds when $b \\ne 0$ and $d \\ne 0$.'),
      def('Percent change', '$\\frac{\\text{new} - \\text{old}}{\\text{old}} \\cdot 100$', 'The change measured against the old value, which must not be zero.'),
      def('Simple growth', '$A = P(1 + rt)$', 'Principal $P$, rate $r$ per period as a decimal, and $t$ periods, with growth computed on $P$ only.'),
      def('Compound growth', '$A = P(1 + r)^n$', 'Principal $P$, a fixed rate $r$ per period, and a whole number $n$ of periods, with growth computed on the current amount.')
    ],
    examples: [
      { title: 'Discount, then tax', problem: S`A jacket costs 75 dollars. It is discounted 20 percent, then 8 percent tax is added. What do you pay?`, steps: [
        step('Discount', S`$75 \cdot 0.80 = 60$.`, 'Keeping 80 percent is the same as removing 20 percent.'),
        step('Tax', S`$60 \cdot 1.08 = 64.80$.`, 'The base for the tax is the discounted price.'),
        step('Read the net multiplier', S`$0.80 \cdot 1.08 = 0.864$, a net saving of $13.6$ percent.`, 'Multipliers combine into one.')
      ] },
      { title: 'Fuel for a trip', problem: S`A car uses 6.5 liters per 100 km. How much fuel does a 340 km trip need?`, steps: [
        step('Find the unit rate', S`$\frac{6.5}{100} = 0.065$ liters per km.`, 'A rate per one km can be scaled to any distance.'),
        step('Scale', S`$0.065 \cdot 340 = 22.1$ liters.`, 'The units km cancel and liters remain.'),
        step('Estimate', 'The trip is a bit over three times 100 km, so a bit over three times 6.5 liters.', 'A rough check catches a misplaced decimal.')
      ] }
    ],
    stuckGuide: stuck(['Write the base next to every percent.', 'Turn each percent change into a multiplier.', 'Keep units in the calculation and cancel them.', 'Try the numbers 100 or 1 to test a claim.']),
    selfStudyGuide: study(
      'For every ratio or percent, say what is being compared with what.',
      'Convert changes to multipliers. Convert rates to a single unit before scaling.',
      'For small rates over a few periods, simple and compound growth nearly agree. Over many periods they separate widely.',
      'Proportional reasoning fails when there is a fixed starting amount or when the rate itself changes.'),
    universityWalkthrough: walk([
      ['Why multipliers commute', S`A discount then a tax multiplies by $0.8$ and then by $1.08$. Multiplication commutes, so the order does not change the final price, although it changes which amount the tax is charged on.`],
      ['Why equal distances give a harmonic mean', S`Drive distance $d$ at speed $u$ and the same distance at speed $v$. The time is $\frac du + \frac dv$, so the average speed is $\frac{2d}{d/u + d/v} = \frac{2uv}{u+v}$. It weights the slow leg more, because you spend longer on it.`],
      ['Why compound growth pulls ahead', S`$(1+r)^2 = 1 + 2r + r^2$. The first two terms match simple growth. The term $r^2$ is interest earned on earlier interest.`]
    ]),
    cliffhanger: next('How are compound mathematical statements represented and evaluated using logical connectives and truth tables?', 'foundations', 'propositional-logic', 'Continue to Logic'),
    fadedExamples: [faded('easy', 'A population of 200 grows by 15 percent each year. Find it after 2 years.', [
      { given: 'Each year multiplies the population by one growth factor.' },
      blank('Enter the growth factor.', 1.15, '$1 + 0.15 = 1.15$.', 'Keep the original 100 percent and add 15 percent.'),
      blank('Enter the population after 2 years.', 264.5, '$200 \\cdot 1.15^2 = 264.5$.', 'Apply the factor twice.')
    ], 'You used one factor for each period.')],
    stepBuilder: [build('medium', 'Convert a flow of 3 liters per minute into cubic meters per hour.', [
      S`Start with $3$ liters per minute.`,
      S`Multiply by $\frac{60 \text{ min}}{1 \text{ h}}$ to get $180$ liters per hour.`,
      S`Multiply by $\frac{1 \text{ m}^3}{1000 \text{ L}}$.`,
      S`The result is $0.18$ cubic meters per hour.`
    ], 'Each conversion factor equals one, so the flow does not change.')],
    exercises: [
      mc('easy', '$30$ percent of what number is $45$?', [
        ['$13.5$', 'This takes 30 percent of 45. Here 45 is the part, not the base.'],
        '$150$',
        ['$58.5$', 'This raises 45 by 30 percent.'],
        ['$75$', 'This adds 30 to 45.']
      ], '$0.30 B = 45$ gives $B = 150$.', 'The base is unknown.'),
      mc('easy', 'A class has boys and girls in the ratio $3 : 4$. What fraction of the class is girls?', [
        ['$\\frac34$', 'This compares boys with girls.'],
        ['$\\frac43$', 'This compares girls with boys.'],
        ['$\\frac37$', 'This is the fraction of boys.'],
        '$\\frac47$'
      ], 'There are $7$ parts in the whole, and $4$ are girls.', 'Add the parts to get the whole.'),
      mc('medium', 'A store says: 30 percent off, then another 20 percent off, so 50 percent off. What is the real discount?', [
        '$44$ percent',
        ['$50$ percent', 'The second discount applies to the reduced price, so percents do not add.'],
        ['$56$ percent', 'This is the fraction you still pay, not the discount.'],
        ['$6$ percent', 'This multiplies the discounts instead of the fractions that remain.']
      ], '$0.70 \\cdot 0.80 = 0.56$ remains, so the discount is $44$ percent.', 'Multiply what remains.'),
      mc('medium', 'In which situation is the second quantity directly proportional to the first?', [
        ['Side of a square and its area', 'Doubling the side multiplies the area by 4.'],
        ['Taxi distance and fare with a starting fee', 'The fee stays when the distance is zero.'],
        'Kilograms of apples and total price at a fixed price per kilogram',
        ['Speed and travel time over a fixed distance', 'Doubling the speed halves the time. This is inverse proportion.']
      ], 'The price is a constant times the mass, and zero mass costs nothing.', 'Test what doubling does.'),
      mc('medium', 'Shop A grew its sales by $50$ percent and shop B by $10$ percent. Which shop added more sales in dollars?', [
        ['Shop A, because $50 \\gt 10$', 'A larger percent of a small base can be a smaller amount.'],
        'It cannot be decided without the earlier sales of each shop',
        ['Shop B, because slow growth means a large shop', 'Nothing in the statement gives the size of either shop.'],
        ['They added the same amount', 'Equal amounts would need bases in the ratio 1 to 5, which is not stated.']
      ], 'With bases of $1000$ and $20000$ dollars, A adds $500$ and B adds $2000$. With equal bases, A adds more. The bases decide.', 'What is each percent a percent of?'),
      mc('hard', 'Which table shows compound growth over equal time steps?', [
        ['$100, 120, 140, 160$', 'A constant difference of 20 is simple growth.'],
        ['$100, 110, 130, 160$', 'Neither differences nor ratios stay fixed.'],
        ['$100, 80, 60, 40$', 'A constant difference of minus 20 is steady decrease by addition.'],
        '$100, 120, 144, 172.8$'
      ], 'Each entry is $1.2$ times the one before.', 'Divide neighbors.')
    ],
    freeResponse: [
      num('easy', 'Blue and white paint are mixed in the ratio $2 : 7$. How many liters of blue paint are in $36$ liters of the mixture?', 8, () => 36 * 2 / (2 + 7), 'There are $9$ parts of $4$ liters each, and $2$ are blue.', 'Count all the parts.'),
      num('easy', 'In a survey, $72$ of $160$ people chose tea. Enter the percent who chose tea.', 45, () => 72 / 160 * 100, '$72 \\div 160 = 0.45$, which is $45$ percent.', 'Divide the part by the base.', 1e-9),
      num('easy', 'Convert $90$ km per hour into meters per second.', 25, () => 90 * 1000 / 3600, '$90000$ m in $3600$ s is $25$ m/s.', 'Convert km to m and hours to seconds.'),
      num('easy', 'A map has scale $1 : 50000$. Two towns are $7$ cm apart on the map. Enter the real distance in km.', 3.5, () => 7 * 50000 / 100000, '$7 \\cdot 50000 = 350000$ cm, which is $3.5$ km.', 'There are 100000 cm in a km.'),
      num('medium', 'After a $15$ percent decrease, a price is $68$ dollars. Enter the original price in dollars.', 80, () => 68 / 0.85, '$0.85 p = 68$, so $p = 80$.', 'Divide by the multiplier.', 1e-9),
      num('medium', 'A price rises by $25$ percent. By what percent must the new price fall to return to the start?', 20, () => (1 - 1 / 1.25) * 100, 'The needed factor is $\\frac{1}{1.25} = 0.8$, a fall of $20$ percent.', 'Find the factor that undoes 1.25.', 1e-9),
      num('medium', 'An interest rate falls from $5$ percent to $4$ percent. By what percent of its old value did the rate fall?', 20, () => (5 - 4) / 5 * 100, 'The fall is $1$ percentage point on a base of $5$.', 'The base is the old rate.', 1e-9),
      num('medium', 'Deposit $2000$ dollars at $3$ percent compound interest per year. Enter the balance after $4$ years in dollars, to the cent.', 2251.02, () => 2000 * Math.pow(1.03, 4), '$2000 \\cdot 1.03^4 = 2000 \\cdot 1.12550881 \\approx 2251.02$.', 'Multiply by 1.03 four times.', 0.005),
      num('medium', 'A table shows a culture size at equal times: $400, 460, 529$. Enter the percent growth per step.', 15, () => (460 / 400 - 1) * 100, '$\\frac{460}{400} = 1.15$ and $\\frac{529}{460} = 1.15$.', 'Divide each entry by the one before.', 1e-9),
      num('hard', 'A rectangle of area $2$ square meters has what area in square centimeters?', 20000, () => 2 * 100 * 100, 'Each meter factor becomes $100$, and area has two of them.', 'Square the conversion factor.'),
      num('hard', 'You drive $90$ km at $45$ km/h and then $90$ km at $90$ km/h. Enter the average speed for the whole trip in km/h.', 60, () => 180 / (90 / 45 + 90 / 90), 'The times are $2$ h and $1$ h, so the average is $180 \\div 3 = 60$.', 'Average speed is total distance over total time.'),
      num('hard', 'Four identical pumps empty a tank in $6$ hours. How many hours do $9$ such pumps need, at the same rate each? Give a decimal to 2 places.', 2.67, () => 4 * 6 / 9, 'The job is $24$ pump-hours, and $\\frac{24}{9} \\approx 2.67$.', 'Find the total work in pump-hours.', 0.005)
    ],
    multiPart: [
      multi('medium', 'A shop buys a lamp for $400$ dollars and marks the price up by $40$ percent of cost. Later it gives a $25$ percent discount.', [
        part('Enter the marked price.', 560, () => 400 * 1.4, '$400 \\cdot 1.40 = 560$.'),
        part('Enter the sale price.', 420, () => 560 * 0.75, '$560 \\cdot 0.75 = 420$.'),
        part('Enter the profit as a percent of cost.', 5, () => (420 - 400) / 400 * 100, '$20$ dollars on a cost of $400$.'),
        part('Check with one net multiplier. Enter it.', 1.05, () => 1.4 * 0.75, '$1.40 \\cdot 0.75 = 1.05$, the same $5$ percent.', 1e-9)
      ], 'Both routes give the same profit.'),
      multi('hard', 'A car uses $8$ liters per $100$ km. Fuel costs $1.60$ dollars per liter.', [
        part('Enter the fuel cost per km in dollars.', 0.128, () => 8 / 100 * 1.6, '$0.08$ liters per km times $1.60$ dollars per liter.', 1e-9),
        part('Enter the fuel cost of a $450$ km trip.', 57.6, () => 450 * 0.128, '$450 \\cdot 0.128 = 57.60$.', 1e-9),
        part('How far can the car go on $40$ dollars of fuel, in km?', 312.5, () => 40 / 0.128, 'Divide money by money per km.', 1e-9),
        part('Check: how many liters does that distance use?', 25, () => 312.5 * 8 / 100, '$25$ liters at $1.60$ is $40$ dollars.', 1e-9)
      ], 'The units told you when to multiply and when to divide.')
    ],
    strategySelect: [
      pick('medium', 'A bill of $69$ dollars already includes a $15$ percent service charge. You want the amount before the charge.', [
        ['Subtract $15$ percent of $69$', 'The 15 percent was computed on the smaller original amount.'],
        'Divide $69$ by $1.15$',
        ['Multiply $69$ by $1.15$', 'This adds the charge a second time.'],
        ['Subtract $15$ dollars', 'A percent is not a fixed number of dollars.']
      ], 'Reversing a change means dividing by its multiplier.'),
      pick('easy', 'One pack has $750$ g for $4.20$ dollars and another has $500$ g for $3.00$. Which is the better buy?', [
        ['Compare the prices alone', 'The packs hold different amounts.'],
        ['Compare the price differences with the mass differences only', 'This does not give either pack its own rate.'],
        'Compare the price per kilogram of each',
        ['Add price and mass for each', 'Dollars and grams cannot be added.']
      ], 'A unit rate puts both packs on the same base.')
    ],
    flashCards: [
      card('What multiplier means a $12$ percent decrease?', '$0.88$.'),
      card('How do you undo a percent change?', 'Divide by its multiplier.'),
      card('Percent or percentage point: from $10$ percent to $12$ percent?', 'A rise of $2$ percentage points, or $20$ percent of the old rate.'),
      card('Simple or compound: which multiplies by a fixed factor?', 'Compound growth.'),
      card('How do you convert units safely?', 'Multiply by fractions equal to $1$ and cancel the unit names.')
    ],
    verificationHabits: [
      habit('Dimensions', 'Carry units through the whole calculation. The final unit must match the question.'),
      habit('Order of magnitude', 'Estimate with round numbers before trusting a decimal.'),
      habit('Special value', 'Test a percent rule on a base of $100$.'),
      habit('Sign', 'A decrease needs a multiplier below $1$.')
    ],
    counterexamples: [
      counter('A rise of $r$ percent followed by a fall of $r$ percent restores the value.', 'Start at $200$, rise $50$ percent to $300$, fall $50$ percent to $150$.', 'The two percents must share a base.'),
      counter('The average speed of a trip is the average of its two speeds.', '$120$ km at $60$ km/h and $120$ km at $40$ km/h average $48$ km/h.', 'The plain average works when the times are equal, not the distances.')
    ]
  }, { after: 'factors-primes-divisibility' });

  add('foundations', {
    id: 'induction-recursion',
    title: 'Induction & Recursion',
    description: 'Proving statements for every integer, defining sequences step by step, and spotting proofs that fail.',
    foundationRefs: [
      ref('foundations', 'proof-techniques', 'Direct proof and contradiction supply the moves inside each step.'),
      ref('foundations', 'quantificational-logic', 'Induction proves a statement that begins with "for every".'),
      ref('foundations', 'factors-primes-divisibility', 'Prime factorization is a model case for strong induction.')
    ],
    prereqRecap: [
      term('Predicate', 'A statement $P(n)$ whose truth depends on $n$.'),
      term('Implication', '$P \\to Q$ is proved by assuming $P$ and deriving $Q$.'),
      term('Sequence', 'A list $a_1, a_2, a_3, \\dots$ indexed by integers.')
    ],
    hook: puzzle('Sums of odd integers', S`The first partial sums of odd integers are $1 = 1^2$, $1 + 3 = 2^2$, and $1 + 3 + 5 = 3^2$. Checking finitely many cases verifies the formula only for those values, so proving that $1 + 3 + \dots + (2n-1) = n^2$ holds for every positive integer $n$ requires mathematical induction.`),
    whyExists: { html: S`<p>A statement about every positive integer cannot be checked case by case. Induction replaces infinitely many checks with two arguments: one starting case, and one rule that carries truth from each case to the next.</p>` },
    concept: { html: S`
      <h4>Base and step</h4>
      <p>To prove $P(n)$ for all $n \ge n_0$, prove the <strong>base case</strong> $P(n_0)$. Then prove the <strong>inductive step</strong>: for an arbitrary $k \ge n_0$, if $P(k)$ then $P(k+1)$. The assumption $P(k)$ is the <strong>inductive hypothesis</strong>. Assuming it is legal because you are proving an implication, not the conclusion itself.</p>
      <h4>The odd numbers</h4>
      <p>Let $P(n)$ say $1 + 3 + \dots + (2n-1) = n^2$. For $n = 1$ both sides equal $1$. Assume the formula for $k$. The next odd number is $2k+1$, so the new sum is $k^2 + 2k + 1 = (k+1)^2$. That is $P(k+1)$. The proof is complete.</p>
      <h4>Strong induction</h4>
      <p>Sometimes the case before is not enough. In <strong>strong induction</strong> you assume all of $P(n_0), \dots, P(k)$ and prove $P(k+1)$. Claim: every integer $n \ge 2$ is a product of primes, where a single prime counts. It holds for $2$. Take $k+1$. If it is prime, done. If not, $k+1 = ab$ with $2 \le a, b \le k$. Both are products of primes by the hypothesis, so $k+1$ is too. Knowing only the case $k$ would not help, since $a$ and $b$ are much smaller than $k$.</p>
      <h4>Recursion</h4>
      <p>A <strong>recursive definition</strong> gives starting values and a rule that builds each term from earlier ones. $F_1 = F_2 = 1$ and $F_n = F_{n-1} + F_{n-2}$ give $1, 1, 2, 3, 5, 8$. A rule that reaches back two terms needs two starting values. In the tower puzzle with $n$ discs, you move $n-1$ discs aside, move the largest disc, then move the $n-1$ back: $H_n = 2H_{n-1} + 1$ with $H_1 = 1$. Induction proves $H_n = 2^n - 1$.</p>
      <h4>Well-ordering</h4>
      <p>Every nonempty set of positive integers has a smallest element. This principle is equivalent to induction. To use it, suppose a claim fails somewhere. Then there is a smallest failing case. Show that an even smaller case fails, which is impossible.</p>
      <h4>How false proofs happen</h4>
      <p>Claim: $n^2 + n$ is odd for all $n \ge 1$. The step works, because $(k+1)^2 + (k+1) = (k^2 + k) + 2(k+1)$ keeps the parity. There is no true base case: $n = 1$ gives $2$. A step with no base proves nothing. A step can also fail for one small $k$ while looking general. Test it at the first value it must handle.</p>` },
    definition: { html: S`<p>If $P(n_0)$ is true and $P(k) \to P(k+1)$ for every integer $k \ge n_0$, then $P(n)$ is true for every integer $n \ge n_0$.</p>` },
    formalDefinitions: [
      def('Principle of induction', '$P(n_0) \\land \\forall k \\ge n_0\\,(P(k) \\to P(k+1))$', 'Together these imply $P(n)$ for every integer $n \\ge n_0$.'),
      def('Strong induction', '$(P(n_0) \\land \\dots \\land P(k)) \\to P(k+1)$', 'If $P(n_0)$ holds and this implication holds for every integer $k \\ge n_0$, then $P(n)$ holds for every integer $n \\ge n_0$. A step that reaches back a fixed distance needs that many base cases.'),
      def('Recursive definition', '$a_n = f(a_{n-1}, \\dots)$', 'Initial values together with a rule that determines each later term from earlier terms that are already defined.'),
      def('Well-ordering principle', '$S \\ne \\emptyset,\\ S \\subseteq \\mathbb{Z}^+$', 'Every nonempty set $S$ of positive integers has a least element.')
    ],
    examples: [
      { title: 'A divisibility proof', problem: S`Prove that $3$ divides $4^n - 1$ for every integer $n \ge 0$.`, steps: [
        step('Base', S`$4^0 - 1 = 0 = 3 \cdot 0$.`, 'The claim starts at n equals 0.'),
        step('Hypothesis', S`Assume $4^k - 1 = 3m$ for some integer $m$.`, 'This is the statement for an arbitrary k.'),
        step('Step', S`$4^{k+1} - 1 = 4(4^k - 1) + 3 = 3(4m + 1)$.`, 'Rewriting exposes the hypothesis inside the new expression.'),
        step('Conclude', 'By induction the claim holds for every $n \\ge 0$.', 'Base and step are both proved.')
      ] },
      { title: 'Stamps of 3 and 5', problem: S`Show that every amount $n \ge 8$ can be made from stamps of value $3$ and $5$.`, steps: [
        step('Three base cases', S`$8 = 3 + 5$, $9 = 3+3+3$, $10 = 5 + 5$.`, 'The step will reach back three places.'),
        step('Step', S`For $k + 1 \ge 11$, the amount $k - 2$ is at least $8$, so it can be made. Add one $3$.`, 'Strong induction lets us use any earlier case.'),
        step('Conclude', 'Every amount from $8$ on is reachable. The amount $7$ is not.', 'The base cases fix where the claim starts.')
      ] }
    ],
    stuckGuide: stuck(['Write P(k) and P(k+1) in full before doing algebra.', 'Find the old expression inside the new one.', 'If the step needs a case further back, switch to strong induction and add base cases.', 'Test the step at the smallest k.']),
    selfStudyGuide: study(
      'State the predicate, the starting value, and both obligations.',
      'Prove the base, assume the hypothesis for an arbitrary k, and derive the next case. Say where the hypothesis was used.',
      'A step that never uses the hypothesis is a direct proof in disguise.',
      'Induction works along integers. It does not prove a statement for all real numbers, and it does not discover the formula for you.'),
    universityWalkthrough: walk([
      ['Why induction follows from well-ordering', S`Suppose the base and step hold but some $P(n)$ with $n \ge n_0$ fails. Take the least failing $m$. It is above $n_0$, so $P(m-1)$ is true. The step then gives $P(m)$, a contradiction.`],
      ['Why the hypothesis is not circular', 'You assume one unnamed case to show an implication. The implication says nothing is true by itself. The base case starts the chain.'],
      ['Recursion and induction mirror each other', S`Recursion builds $a_{k+1}$ from earlier terms. Induction proves $P(k+1)$ from earlier cases. A recursive formula therefore suggests the shape of its own proof.`]
    ]),
    cliffhanger: next('Some different objects behave the same for a given purpose. How can a rule group them without contradiction?', 'foundations', 'relations-equivalence', 'Continue to Equivalence Relations'),
    fadedExamples: [faded('medium', S`Sequence: $a_1 = 3$ and $a_n = 2a_{n-1} + 1$. The guess is $a_n = 2^{n+1} - 1$.`, [
      { given: S`Base: $2^2 - 1 = 3 = a_1$. Assume $a_k = 2^{k+1} - 1$. Then $a_{k+1} = 2(2^{k+1} - 1) + 1$.` },
      blank(S`Simplify to $2^{k+2} - c$. Enter $c$.`, 1, S`$2^{k+2} - 2 + 1 = 2^{k+2} - 1$.`, 'Distribute the 2.'),
      blank(S`Enter $a_5$.`, 63, S`$2^6 - 1 = 63$.`, 'Put n equals 5 into the formula.')
    ], 'You proved a closed formula for a recursive sequence.')],
    stepBuilder: [build('medium', S`Prove $1 + 2 + \dots + n = \frac{n(n+1)}{2}$ for $n \ge 1$.`, [
      S`Base: for $n = 1$ both sides equal $1$.`,
      S`Assume $1 + \dots + k = \frac{k(k+1)}{2}$ for an arbitrary $k \ge 1$.`,
      S`Add $k+1$ to both sides.`,
      S`Factor the right side: $\frac{k(k+1)}{2} + \frac{2(k+1)}{2} = \frac{(k+1)(k+2)}{2}$, which is the formula for $k+1$.`,
      'By induction the formula holds for every $n \\ge 1$.'
    ], 'The order is base, hypothesis, step, conclusion.')],
    exercises: [
      mc('easy', 'In the inductive step, what do you assume?', [
        ['That $P(n)$ holds for every $n$', 'That is the conclusion, so assuming it is circular.'],
        ['That $P(k+1)$ holds', 'This is what you must prove.'],
        'That $P(k)$ holds for one arbitrary $k \\ge n_0$',
        ['That $P(k)$ holds for one convenient value such as $k = 5$', 'The value of k must stay arbitrary.']
      ], 'The step proves the implication from $P(k)$ to $P(k+1)$ for any $k$.', 'You are proving an implication.'),
      mc('medium', 'In the inductive step, a student writes the equation $P(k+1)$, changes both sides until it reads $1 = 1$, and stops. What is wrong?', [
        'The work starts from $P(k+1)$, which is the statement to be proved',
        ['Nothing, because a true last line proves the first line', 'The false equation $1 = -1$ becomes $1 = 1$ after squaring. A true ending does not make the start true.'],
        ['The last line should be $P(k)$', 'Going from $P(k+1)$ to $P(k)$ proves the reverse implication.'],
        ['The base case must be written after the step', 'The order in which the two parts are written does not matter.']
      ], 'Start from $P(k)$, or from one side of $P(k+1)$, and reason forward to $P(k+1)$.', 'Which statement may you assume?'),
      mc('hard', 'A "proof" that all horses share a color takes $k+1$ horses, removes one, then another, and compares the two groups of $k$. Where does it fail?', [
        ['At the base case of one horse', 'One horse trivially has one color.'],
        ['At every step, since groups cannot be compared', 'For large k the two groups do overlap.'],
        ['It fails because induction cannot discuss horses', 'Induction applies to any statement indexed by integers.'],
        'At the step from $1$ to $2$, where the two groups share no horse'
      ], 'With two horses, the groups are disjoint, so nothing links their colors.', 'Try the smallest step.'),
      mc('medium', 'Which statement can ordinary induction on $n$ prove directly?', [
        ['$x^2 \\ge 0$ for every real $x$', 'The real numbers have no next element.'],
        '$2^n \\ge n + 1$ for every integer $n \\ge 0$',
        ['$x + \\frac1x \\ge 2$ for every real $x \\gt 0$', 'This is a claim about real numbers.'],
        ['Some integer exceeds $100$', 'This is an existence claim. One example proves it.']
      ], 'The claim is indexed by integers with a first value.', 'Is there a next case?'),
      mc('easy', 'Which is a complete recursive definition of $n!$ for $n \\ge 0$?', [
        ['$n! = n \\cdot (n-1)!$', 'Without a starting value the rule never stops.'],
        ['$0! = 1$ only', 'This defines a single value.'],
        '$0! = 1$ and $n! = n \\cdot (n-1)!$ for $n \\ge 1$',
        ['$0! = 0$ and $n! = n \\cdot (n-1)!$', 'Then every factorial would be 0.']
      ], 'A starting value and a rule together determine every term.', 'What stops the recursion?'),
      mc('hard', 'Which set is guaranteed a least element by well-ordering?', [
        'The set of positive integers $n$ with $n^2 \\gt 1000$',
        ['The set of all negative integers', 'It has no least element.'],
        ['The positive rational numbers', 'Halving always gives a smaller one.'],
        ['The integers that are even', 'They continue downward without end.']
      ], 'It is a nonempty set of positive integers. Its least element is $32$.', 'Check the hypotheses: nonempty and positive integers.')
    ],
    freeResponse: [
      num('easy', S`$a_1 = 2$ and $a_n = 3a_{n-1} - 1$. Enter $a_4$.`, 41, () => { let a = 2; for (let i = 2; i <= 4; i++) a = 3 * a - 1; return a; }, S`The terms are $2, 5, 14, 41$.`, 'Apply the rule three times.'),
      num('easy', S`With $F_1 = F_2 = 1$ and $F_n = F_{n-1} + F_{n-2}$, enter $F_{10}$.`, 55, () => { let a = 1, b = 1; for (let i = 3; i <= 10; i++) [a, b] = [b, a + b]; return b; }, S`$1,1,2,3,5,8,13,21,34,55$.`, 'Add the last two terms each time.'),
      num('easy', 'Using $n^2$, enter the sum of the first $20$ odd positive integers.', 400, () => Array.from({ length: 20 }, (_, i) => 2 * i + 1).reduce((s, x) => s + x, 0), S`$20^2 = 400$.`, 'Use the proven formula.'),
      num('medium', S`The tower puzzle needs $H_n = 2^n - 1$ moves for $n$ discs. At one move per second, how many full minutes pass before a $10$-disc tower is finished?`, 17, () => { let h = 1; for (let i = 2; i <= 10; i++) h = 2 * h + 1; return Math.floor(h / 60); }, S`$2^{10} - 1 = 1023$ seconds, which is $17$ minutes and $3$ seconds.`, 'Find the number of moves, then divide by 60 and drop the remainder.'),
      num('medium', S`What is the smallest $n_0$ such that $2^n \gt n^2$ holds for every integer $n \ge n_0$?`, 5, () => { let last = 0; for (let n = 1; n <= 40; n++) if (!(2 ** n > n * n)) last = n; return last + 1; }, S`It holds at $n = 1$, fails at $2, 3, 4$, and holds from $5$ on.`, 'Test small values, past the first success.'),
      num('medium', 'What is the largest whole amount that cannot be made with stamps of value $4$ and $7$?', 17, () => { let worst = 0; for (let n = 1; n <= 80; n++) { let ok = false; for (let a = 0; 4 * a <= n; a++) if ((n - 4 * a) % 7 === 0) ok = true; if (!ok) worst = n; } return worst; }, '$18 = 4 + 7 + 7$, $19 = 3 \\cdot 4 + 7$, $20 = 5 \\cdot 4$, and $21 = 3 \\cdot 7$ are four base cases in a row, so adding $4$ reaches everything after them. For $17$, removing $0$, $7$, or $14$ leaves $17$, $10$, or $3$, and none is a multiple of $4$.', 'Look for four reachable amounts in a row.'),
      num('medium', 'A step proves $P(k+1)$ from $P(k-3)$. How many consecutive base cases are needed?', 4, () => 1 - (-3), 'The step jumps forward by $4$, so four starting cases cover all residues.', 'How far does one step jump?'),
      num('medium', S`A false formula says $1 + \dots + n = \frac{n^2 + n + 2}{2}$. Its step is valid. Enter the value the formula gives at $n = 1$.`, 2, () => (1 + 1 + 2) / 2, 'The true sum is $1$, so the base case fails.', 'Substitute n equals 1.'),
      num('medium', 'Enter $1 + 2 + 4 + \\dots + 2^9$.', 1023, () => Array.from({ length: 10 }, (_, i) => 2 ** i).reduce((s, x) => s + x, 0), 'The sum is $2^{10} - 1$.', 'Compare partial sums with powers of 2.'),
      num('hard', 'A chocolate bar is a $6 \\times 8$ grid. Each break splits one piece into two along a line. How many breaks separate all the squares?', 47, () => 6 * 8 - 1, 'Each break adds one piece. Going from $1$ piece to $48$ takes $47$ breaks, whatever the order. Strong induction proves it.', 'What does one break do to the number of pieces?'),
      num('hard', 'Lines in a plane, no two parallel and no three through one point, make $R_n = R_{n-1} + n$ regions with $R_0 = 1$. Enter $R_6$.', 22, () => { let r = 1; for (let n = 1; n <= 6; n++) r += n; return r; }, S`$1 + (1 + 2 + \dots + 6) = 22$.`, 'Add 1, then 2, and so on.'),
      num('easy', S`In the step for $1^2 + \dots + n^2 = \frac{n(n+1)(2n+1)}{6}$, what term is added when moving from $k = 6$ to $k = 7$?`, 49, () => 7 * 7, S`The new term is $(k+1)^2 = 49$.`, 'The next term is a square.')
    ],
    multiPart: [
      multi('medium', 'Find and prove a formula for $a_1 = 5$ and $a_n = 3a_{n-1} - 4$.', [
        part('Enter $a_3$.', 29, () => 3 * (3 * 5 - 4) - 4, 'The terms begin $5, 11, 29$.'),
        part('The numbers $a_n - 3^n$ are all equal for $n = 1, 2, 3$. Enter their common value.', 2, () => 29 - 3 ** 3, '$5 - 3$, $11 - 9$, and $29 - 27$ all equal $2$. The guess is $a_n = 3^n + 2$.'),
        part('In the step, assume $a_k = 3^k + 2$. Then $a_{k+1} = 3(3^k + 2) - 4 = 3^{k+1} + c$. Enter $c$.', 2, () => 3 * 2 - 4, '$3 \\cdot 2 - 4 = 2$, so the formula passes from $k$ to $k+1$.'),
        part('Check the formula against the recursion: enter $a_8$.', 6563, () => { let a = 5; for (let i = 2; i <= 8; i++) a = 3 * a - 4; return a; }, '$3^8 + 2 = 6563$, and running the recursion gives the same number.')
      ], 'You guessed from data, then proved the guess.'),
      multi('hard', S`Study $s_n = \frac{1}{1 \cdot 2} + \frac{1}{2 \cdot 3} + \dots + \frac{1}{n(n+1)}$.`, [
        part('Enter $s_1$.', 0.5, () => 1 / 2, 'One term: $\\frac12$.'),
        part('Enter $s_3$.', 0.75, () => 1 / 2 + 1 / 6 + 1 / 12, 'The guess is $s_n = \\frac{n}{n+1}$.', 1e-9),
        part('Enter the term added to go from $s_3$ to $s_4$.', 0.05, () => 1 / (4 * 5), '$\\frac{1}{20}$, and $\\frac34 + \\frac{1}{20} = \\frac45$.', 1e-9),
        part('Use the proven formula to enter $s_{99}$.', 0.99, () => { let s = 0; for (let i = 1; i <= 99; i++) s += 1 / (i * (i + 1)); return s; }, '$\\frac{99}{100}$. The sums stay below $1$, which fits the formula.', 1e-9)
      ], 'The formula turns a long sum into one fraction.')
    ],
    strategySelect: [
      pick('medium', 'Prove that every integer $n \\ge 2$ has a prime divisor.', [
        ['Ordinary induction using only $P(k)$', 'A divisor of k says nothing about a divisor of k plus 1.'],
        'Strong induction: either $n$ is prime or it has a smaller factor above $1$',
        ['Check $n$ up to $1000$', 'Finite checks do not cover all integers.'],
        ['Induction on the real numbers', 'The claim concerns integers.']
      ], 'The smaller factor can be far below $n-1$, so all earlier cases are needed.'),
      pick('medium', 'With $F_1 = F_2 = 1$ and $F_n = F_{n-1} + F_{n-2}$, prove that $F_1 + F_2 + \\dots + F_n = F_{n+2} - 1$ for every $n \\ge 1$.', [
        ['Check the formula for the first ten values of $n$', 'This checks ten cases only.'],
        ['Assume the formula for $k+1$ and derive it for $k$', 'This proves the reverse implication, so truth never moves forward from the base case.'],
        'Induction: add $F_{k+1}$ to both sides and use $F_{k+1} + F_{k+2} = F_{k+3}$',
        ['Induction on the step alone, since the recursion supplies the base case', 'The recursion does not check the claim. You must verify $F_1 = F_3 - 1$.']
      ], 'The base case is $1 = 2 - 1$. In the step, $F_{k+2} - 1 + F_{k+1} = F_{k+3} - 1$, so the recursive rule does the work.')
    ],
    flashCards: [
      card('What are the two parts of induction?', 'A true base case, and a proof that $P(k)$ implies $P(k+1)$ for every $k \\ge n_0$.'),
      card('When do you use strong induction?', 'When the next case depends on cases earlier than the previous one.'),
      card('What does a recursive definition need?', 'Enough starting values and a rule using earlier terms.'),
      card('State well-ordering.', 'Every nonempty set of positive integers has a least element.'),
      card('Where did the horse argument break?', 'At the step from $1$ to $2$, where the two groups do not overlap.')
    ],
    verificationHabits: [
      habit('Special value', 'Check the base case and the first step with actual numbers.'),
      habit('Failure condition', 'Find the line that uses the hypothesis. Check that it applies for the smallest k.'),
      habit('Domain', 'State the starting value and confirm the claim is about integers.')
    ],
    counterexamples: [
      counter('A valid inductive step proves the statement.', 'For "$n^2 + n$ is odd" the step is valid, yet $n = 1$ gives $2$.', 'A base case is required.'),
      counter('A pattern that holds for five cases continues.', 'Join $n$ points on a circle by chords, with no three chords through one point. For $n = 1$ to $5$ the regions number $1, 2, 4, 8, 16$. For $n = 6$ there are $31$.', 'Only a proof of the step extends a pattern.')
    ]
  }, { after: 'proof-techniques' });

  add('foundations', {
    id: 'functions-as-maps',
    title: 'Functions as Maps',
    description: 'Functions as arrows between sets: injective, surjective, bijective, composition, and inverse.',
    foundationRefs: [
      ref('foundations', 'set-theory', 'A function connects two sets.'),
      ref('foundations', 'relations-equivalence', 'A function is a relation with one partner for each input.'),
      ref('foundations', 'quantificational-logic', 'Each property here is a statement with quantifiers.')
    ],
    prereqRecap: [
      term('Ordered pair', 'A pair $(a,b)$ where order matters.'),
      term('Relation', 'A set of ordered pairs from $A$ to $B$.'),
      term('For every, there exists', 'The order of these two phrases changes the meaning.')
    ],
    hook: puzzle('Coats and numbered hooks', 'Assigning each guest coat to one hook allows unique retrieval from the hook number only when no hook holds two coats (injectivity). Guaranteeing that every hook number corresponds to a coat additionally requires that no hook remain empty (surjectivity).'),
    whyExists: { html: S`<p>Counting, encoding, solving equations, and comparing cardinalities of sets depend on two properties of a function: whether distinct inputs produce distinct outputs (injectivity) and whether every element of the codomain is achieved as an output (surjectivity). Together, these properties determine when a function is invertible.</p>` },
    concept: { html: S`
      <h4>One arrow from each input</h4>
      <p>A function $f : A \to B$ assigns to every element of $A$ exactly one element of $B$. In an arrow diagram from $A$ to $B$, every dot in $A$ sends exactly one arrow to a dot in $B$. $A$ is the <strong>domain</strong>, $B$ is the <strong>codomain</strong>, and the set of dots that receive an arrow is the <strong>image</strong>. The domain and codomain are part of the function.</p>
      <h4>Injective: no collisions</h4>
      <p>$f$ is <strong>injective</strong> when no two arrows land on the same dot. To prove it, assume $f(a) = f(b)$ and deduce $a = b$. For $f(n) = 2n$ on the integers, $2a = 2b$ gives $a = b$. To disprove it, show one collision: for $x^2$, both $-3$ and $3$ give $9$.</p>
      <h4>Surjective: every target hit</h4>
      <p>$f$ is <strong>surjective</strong> when every dot in $B$ receives an arrow. To prove it, take an arbitrary $b$ in $B$ and build an input that reaches it. The map $n \mapsto 2n$ from integers to integers misses $1$. With the even integers as codomain, the same rule is surjective.</p>
      <h4>Bijective and counting</h4>
      <p>A <strong>bijection</strong> is both. It pairs the two sets perfectly, so finite sets with a bijection between them have equal size. If $|A| \gt |B|$, no function from $A$ to $B$ is injective: with $13$ people and $12$ months, two share a birth month.</p>
      <h4>Composition</h4>
      <p>For $f : A \to B$ and $g : B \to C$, the composite $g \circ f$ sends $a$ to $g(f(a))$. Apply the inner function first. If $f(x) = 2x + 3$ and $g(x) = x^2$, then $g(f(1)) = 25$ while $f(g(1)) = 5$. Order matters.</p>
      <h4>Inverse</h4>
      <p>An <strong>inverse</strong> $f^{-1} : B \to A$ reverses every arrow, so $f^{-1}(f(a)) = a$ and $f(f^{-1}(b)) = b$. Reversed arrows form a function only when each $b$ has exactly one arrow arriving: at least one (surjective) and at most one (injective). So $f$ has an inverse exactly when $f$ is a bijection. For $f(x) = 5x - 7$ on the real numbers, solve $y = 5x - 7$ to get $f^{-1}(y) = \frac{y + 7}{5}$. The inverse undoes the steps in reverse order.</p>` },
    definition: { html: S`<p>A function $f : A \to B$ is a set of pairs $(a,b)$ with $a \in A$ and $b \in B$ such that each $a \in A$ appears in exactly one pair.</p>` },
    formalDefinitions: [
      def('Injective', '$f(a) = f(b) \\implies a = b$', 'The implication holds for all $a, b$ in the domain of $f : A \\to B$.'),
      def('Surjective', '$\\forall b \\in B\\ \\exists a \\in A : f(a) = b$', 'Every element of the stated codomain $B$ is a value of $f$.'),
      def('Composition', '$(g \\circ f)(a) = g(f(a))$', 'Defined for $f : A \\to B$ and $g : B \\to C$. The outputs of $f$ must be allowed inputs of $g$.'),
      def('Inverse function', '$f^{-1} \\circ f = \\text{id}_A,\\ f \\circ f^{-1} = \\text{id}_B$', 'A function $f^{-1} : B \\to A$ with both identities. It exists exactly when $f$ is bijective, and then it is unique.')
    ],
    examples: [
      { title: 'Prove a bijection', problem: S`Show that $f(n) = n + 7$ from the integers to the integers is a bijection.`, steps: [
        step('Injective', S`If $a + 7 = b + 7$, subtract $7$: $a = b$.`, 'Start from equal outputs and deduce equal inputs.'),
        step('Surjective', S`Given any integer $m$, take $n = m - 7$. Then $f(n) = m$.`, 'The chosen input is again an integer.'),
        step('Inverse', S`$f^{-1}(m) = m - 7$.`, 'The surjectivity proof already built it.')
      ] },
      { title: 'Reverse a composite', problem: S`Let $f(x) = x + 3$ and $g(x) = 2x$ on the real numbers. Find $(g \circ f)^{-1}(20)$.`, steps: [
        step('Compose', S`$g(f(x)) = 2(x + 3)$.`, 'f acts first.'),
        step('Undo in reverse order', S`Halve, then subtract $3$: $\frac{20}{2} - 3 = 7$.`, 'The last operation applied is the first removed.'),
        step('Check', S`$g(f(7)) = 2 \cdot 10 = 20$.`, 'An inverse must return the starting value.')
      ] }
    ],
    stuckGuide: stuck(['Name the domain and codomain first.', 'For injective, start with f(a) = f(b).', 'For surjective, start with an arbitrary target and solve for an input.', 'To disprove either, give one specific collision or one specific missed value.']),
    selfStudyGuide: study(
      'Decide which of injective and surjective hold, with a proof or a single counterexample.',
      'Draw a small arrow picture, then write the argument with arbitrary elements.',
      'For two finite sets of equal size, injective and surjective imply each other.',
      'For infinite sets that shortcut is false: the map n to n + 1 on the positive integers is injective and misses 1.'),
    universityWalkthrough: walk([
      ['Why composition of bijections is a bijection', S`Suppose $g(f(a)) = g(f(b))$. Injectivity of $g$ gives $f(a) = f(b)$, and then that of $f$ gives $a = b$. For a target $c$, choose $b$ with $g(b) = c$, then $a$ with $f(a) = b$.`],
      ['Why inverses reverse order', S`$(g \circ f)^{-1} = f^{-1} \circ g^{-1}$. You put on socks and then shoes, and remove shoes first.`],
      ['Counting with maps', S`From $m$ inputs to $n$ targets there are $n^m$ functions, since each input chooses independently. Injective ones number $n(n-1)\cdots(n-m+1)$, because each choice removes a target.`]
    ]),
    cliffhanger: next('A function can act on a number that you have not chosen yet. How do you write and evaluate expressions with letters safely?', 'beginning-algebra', 'variables-expressions', 'Start Beginning Algebra'),
    fadedExamples: [faded('easy', S`Find the inverse of $f(x) = 4x - 9$ on the real numbers and evaluate it at $15$.`, [
      { given: S`Write $y = 4x - 9$ and solve for $x$. First add $9$: $y + 9 = 4x$.` },
      blank(S`Then $x = \frac{y + 9}{d}$. Enter $d$.`, 4, 'Divide both sides by $4$.', 'Undo the multiplication.'),
      blank(S`Enter $f^{-1}(15)$.`, 6, S`$\frac{24}{4} = 6$, and $f(6) = 15$.`, 'Substitute 15 for y.')
    ], 'You built an inverse and checked it.')],
    stepBuilder: [build('medium', S`Show that if $g \circ f$ is injective, then $f$ is injective.`, [
      S`Suppose $f(a) = f(b)$ for some $a, b$ in the domain.`,
      S`Apply $g$ to both sides: $g(f(a)) = g(f(b))$.`,
      S`Since $g \circ f$ is injective, $a = b$.`,
      S`Therefore $f$ is injective.`
    ], 'A collision in f would survive into the composite.')],
    matching: [{ difficulty: 'medium', instruction: 'Each map goes from the real numbers to the real numbers unless stated. Match it with its properties.', pairs: [
      { left: '$x \\mapsto 2x + 1$', right: 'Bijective' },
      { left: '$x \\mapsto x^2$', right: 'Neither injective nor surjective' },
      { left: '$n \\mapsto 2n$ on the integers', right: 'Injective only' },
      { left: '$x \\mapsto x^3 - x$', right: 'Surjective only' }
    ] }],
    exercises: [
      mc('easy', 'The map $f : \\mathbb{R} \\to [0, \\infty)$, $f(x) = x^2$, is:', [
        ['injective and not surjective', 'Both 2 and -2 give 4.'],
        'surjective and not injective',
        ['bijective', 'Two inputs share each positive output.'],
        ['neither', 'Every nonnegative y has the input square root of y.']
      ], 'Each $y \\ge 0$ is reached by $\\sqrt y$, and $\\pm x$ collide.', 'Check the codomain.'),
      mc('easy', 'In $(g \\circ f)(x)$, which function acts first?', [
        ['$g$, because it is written first', 'The notation reads from the inside out.'],
        ['Either, the result is the same', 'Composition usually depends on order.'],
        '$f$',
        ['Both at once', 'The output of one is the input of the other.']
      ], '$(g \\circ f)(x) = g(f(x))$.', 'Look at which is closest to x.'),
      mc('medium', 'Why does $f : \\mathbb{Z} \\to \\mathbb{Z}$, $f(n) = 2n$, have no inverse $\\mathbb{Z} \\to \\mathbb{Z}$?', [
        ['It is not injective', 'Doubling never merges two integers.'],
        ['Division is undefined', 'Division by 2 is fine for even integers.'],
        ['It is not a function', 'Each integer has exactly one double.'],
        'It is not surjective: no integer doubles to $1$'
      ], 'A reversed arrow from $1$ does not exist.', 'Is every integer reached?'),
      mc('medium', S`A student writes that the inverse of $f(x) = 3x + 1$ is $\frac x3 - 1$. What is the correct inverse?`, [
        S`$\frac{x - 1}{3}$`,
        [S`$\frac x3 - 1$`, S`$f(2) = 7$, but this returns $\frac43$. The division must apply to the whole difference.`],
        [S`$3x - 1$`, 'Multiplying by 3 does not undo multiplying by 3.'],
        [S`$\frac{1}{3x + 1}$`, 'This is the reciprocal, which is a different idea from the inverse function.']
      ], 'Undo adding $1$ first, then divide by $3$.', 'Reverse the order of the operations.'),
      mc('hard', S`Let $f : A \to B$ and $g : B \to C$. If $g \circ f$ is surjective, which must be true?`, [
        [S`$f$ is surjective`, S`Let $f$ send $1$ to $u$ in $B = \{u, v\}$ and let $g$ send both to one point. The composite is surjective and $f$ misses $v$.`],
        S`$g$ is surjective`,
        [S`$f$ is injective`, 'Two inputs may share a value without leaving any target of the composite uncovered.'],
        [S`$g$ is bijective`, S`$g$ may still merge two elements of $B$.`]
      ], S`Given $c$ in $C$, some $a$ has $g(f(a)) = c$. Then $f(a)$ is an element of $B$ that $g$ sends to $c$.`, 'Which function delivers the final value?'),
      mc('medium', 'Which table of pairs $(x, y)$ is an injective function?', [
        ['$(1,4), (2,5), (1,6)$', 'Input 1 has two outputs, so it is not a function.'],
        ['$(1,4), (2,4), (3,5)$', 'This is a function, but inputs 1 and 2 collide.'],
        '$(1,6), (2,4), (3,5)$',
        ['$(1,4), (1,5), (1,6)$', 'One input has three outputs.']
      ], 'Each input appears once and no output repeats.', 'Look for a repeated input, then a repeated output.')
    ],
    freeResponse: [
      num('easy', 'How many functions are there from $\\{1,2,3\\}$ to $\\{a,b\\}$?', 8, () => 2 ** 3, 'Each of three inputs has two choices.', 'Count the choices per input.'),
      num('easy', S`Let $f(x) = 3x - 1$ and $g(x) = x^2 + 2$. Enter $g(f(2))$.`, 27, () => (3 * 2 - 1) ** 2 + 2, S`$f(2) = 5$ and $g(5) = 27$.`, 'Apply f first.'),
      num('medium', S`Let $f(x) = 2x + 3$ and $g(x) = 5x + c$. For which $c$ do $g(f(x))$ and $f(g(x))$ agree for every $x$?`, 12, () => 5 * 3 - 3, S`$g(f(x)) = 10x + 15 + c$ and $f(g(x)) = 10x + 2c + 3$. They agree when $15 + c = 2c + 3$, so $c = 12$.`, 'Write out both composites and compare them.'),
      num('easy', S`For $f(x) = 6x + 5$, enter $f^{-1}(47)$.`, 7, () => (47 - 5) / 6, S`Solve $6x + 5 = 47$.`, 'Which input gives 47?'),
      num('medium', 'A table gives $f(1)=3, f(2)=5, f(3)=1, f(4)=2, f(5)=4$. Enter $f(f(2))$.', 4, () => { const f = { 1: 3, 2: 5, 3: 1, 4: 2, 5: 4 }; return f[f[2]]; }, '$f(2) = 5$ and $f(5) = 4$.', 'Read the table twice.'),
      num('medium', 'For the table $f(1)=3, f(2)=5, f(3)=1, f(4)=2, f(5)=4$, enter $f^{-1}(1)$.', 3, () => { const f = [0, 3, 5, 1, 2, 4]; return f.indexOf(1); }, 'The input with output $1$ is $3$.', 'Search the outputs.'),
      num('medium', 'How many elements are in the image of $x \\mapsto x^2$ on $\\{-3,-2,-1,0,1,2,3\\}$?', 4, () => new Set([-3, -2, -1, 0, 1, 2, 3].map(x => x * x)).size, 'The values are $0, 1, 4, 9$.', 'List distinct outputs.'),
      num('medium', 'How many injective functions are there from a set of $3$ elements to a set of $5$ elements?', 60, () => 5 * 4 * 3, 'Choices are $5$, then $4$, then $3$.', 'A used target cannot be reused.'),
      num('medium', 'How many bijections are there from a $4$-element set to itself?', 24, () => 4 * 3 * 2 * 1, 'The count is $4!$.', 'Arrange four targets.'),
      num('hard', S`On $\{1, 2, \dots, 9\}$, let $f(x) = 10 - x$. How many inputs satisfy $f(f(x)) = x$?`, 9, () => Array.from({ length: 9 }, (_, i) => i + 1).filter(x => 10 - (10 - x) === x).length, S`$f(f(x)) = 10 - (10 - x) = x$ for every input, so $f$ is its own inverse.`, 'Apply the rule twice to a general x.'),
      num('hard', S`On $\{0, 1, \dots, 11\}$, let $f(x)$ be the remainder of $5x$ divided by $12$. Enter $f^{-1}(7)$.`, 11, () => Array.from({ length: 12 }, (_, x) => x).find(x => 5 * x % 12 === 7), S`$5 \cdot 11 = 55 = 48 + 7$.`, 'Try inputs until the remainder is 7.'),
      num('hard', 'Each sock in a drawer is mapped to its color, and there are $5$ colors. What is the smallest number of socks that forces some color to receive at least $3$ arrows?', 11, () => 5 * 2 + 1, 'Ten socks can give each color exactly two arrows. The eleventh forces a third arrow somewhere.', 'How many socks can you have with at most two of each color?'),
    ],
    multiPart: [
      multi('medium', S`Let $f(x) = 3x - 2$ and $g(x) = \frac x2 + 4$ on the real numbers.`, [
        part('Enter $g(f(6))$.', 12, () => (3 * 6 - 2) / 2 + 4, '$f(6) = 16$ and $g(16) = 12$.'),
        part('Enter $g^{-1}(12)$.', 16, () => (12 - 4) * 2, 'Undo adding $4$, then double.'),
        part('Enter $f^{-1}(16)$.', 6, () => (16 + 2) / 3, 'Add $2$, then divide by $3$.'),
        part('Check: enter $(g \\circ f)^{-1}(12)$.', 6, () => ((12 - 4) * 2 + 2) / 3, 'It is $f^{-1}(g^{-1}(12)) = 6$, the input we started from.')
      ], 'Inverting a composite reverses the order.'),
      multi('hard', 'Count the surjective functions from $\\{1,2,3,4\\}$ to $\\{x,y,z\\}$.', [
        part('How many functions are there in total?', 81, () => 3 ** 4, 'Each of four inputs chooses among three targets.'),
        part('How many functions never use $x$?', 16, () => 2 ** 4, 'Each input chooses between $y$ and $z$.'),
        part('Three such counts add to $48$, but each constant map was counted twice. How many functions miss at least one target?', 45, () => 3 * 2 ** 4 - 3, 'The map that is always $x$ misses both $y$ and $z$. There are $3$ constant maps, so $48 - 3 = 45$.'),
        part('How many functions are surjective?', 36, () => { let c = 0; for (let m = 0; m < 81; m++) { const v = [m % 3, Math.floor(m / 3) % 3, Math.floor(m / 9) % 3, Math.floor(m / 27)]; if (new Set(v).size === 3) c++; } return c; }, '$81 - 45 = 36$.'),
        part('Check by another route. In a surjective map, exactly one target receives two inputs. In how many ways can you choose the two inputs that share a target?', 6, () => 4 * 3 / 2, 'There are $6$ pairs. The pair and the two other inputs then go to the three targets in $3! = 6$ ways, and $6 \\cdot 6 = 36$.')
      ], 'Counting the failures was the short route, and a direct count agrees.')
    ],
    strategySelect: [
      pick('medium', 'You must show that $x \\mapsto x^2$ from $\\mathbb{R}$ to $\\mathbb{R}$ is not injective.', [
        ['Solve for an inverse', 'This is indirect and may hide the collision.'],
        'Give two different inputs with the same output',
        ['Show one output that is missed', 'A missed value disproves surjectivity, a different property.'],
        ['Check several inputs that have different outputs', 'Examples without a collision prove nothing.']
      ], 'One collision, such as $\\pm 1$, settles it.'),
      pick('easy', 'You must show that $f(x) = 7x - 4$ on $\\mathbb{R}$ is surjective.', [
        ['Compute $f$ at ten points', 'Ten values do not cover the codomain.'],
        ['Show $f(a) = f(b)$ implies $a = b$', 'That proves injectivity.'],
        'Take an arbitrary $y$ and verify that $x = \\frac{y+4}{7}$ gives $f(x) = y$',
        ['State that $f$ is given by a formula', 'Having a formula does not show which values occur.']
      ], 'A surjectivity proof builds an input for every target.')
    ],
    flashCards: [
      card('What makes a rule a function?', 'Each input has exactly one output in the codomain.'),
      card('How do you prove injectivity?', 'Assume $f(a) = f(b)$ and deduce $a = b$.'),
      card('How do you prove surjectivity?', 'For an arbitrary target $b$, produce an input $a$ with $f(a) = b$.'),
      card('When does $f$ have an inverse?', 'Exactly when $f$ is bijective.'),
      card('What is $(g \\circ f)^{-1}$?', '$f^{-1} \\circ g^{-1}$, for bijections $f$ and $g$.')
    ],
    verificationHabits: [
      habit('Domain', 'Write the domain and codomain before judging any property.'),
      habit('Special value', 'Compose your inverse with the function on one number.'),
      habit('Failure condition', 'Disprove with one specific collision or one specific missed value.')
    ],
    counterexamples: [
      counter('$f \\circ g = g \\circ f$ for all functions.', 'With $f(x) = x + 1$ and $g(x) = 2x$, at $x = 1$ one order gives $3$ and the other $4$.', 'Composition depends on order.'),
      counter('If $g(f(a)) = a$ for every $a$, then $g$ is the inverse of $f$.', 'Let $f : \\{1\\} \\to \\{u, v\\}$ send $1$ to $u$, and let $g$ send both to $1$. Then $g(f(1)) = 1$ but $f(g(v)) = u$.', 'Both composition identities are required.')
    ]
  }, { after: 'relations-equivalence' });

  add('beginning-algebra', {
    id: 'modeling-with-equations',
    title: 'Modeling with Equations',
    description: 'Turning words into equations for numbers, percents, mixtures, shared work, motion, and formulas.',
    foundationRefs: [
      ref('beginning-algebra', 'linear-equations-one-var', 'Every model here ends in a linear equation.'),
      ref('foundations', 'ratios-percents-rates', 'Percents and unit rates supply the relationships.'),
      ref('beginning-algebra', 'variables-expressions', 'A variable names the unknown quantity.')
    ],
    prereqRecap: [
      term('Linear equation', 'An equation such as $3x + 5 = 20$, solved by doing the same legal step to both sides.'),
      term('Percent as a decimal', '$18$ percent is $0.18$.'),
      term('Rate', 'An amount per one unit, such as km per hour.')
    ],
    hook: puzzle('Combined painting rates', S`One painter finishes a room in 6 hours and another finishes the same room in 3 hours. Working together, they finish in 2 hours because hourly work rates add: $\frac16 + \frac13 = \frac12$ of the room per hour.`),
    whyExists: { html: S`<p>Problems arrive as sentences, and algebra works on equations. The translation is a skill of its own: choose the unknown, find one quantity that can be written in two ways, and set the two equal.</p>` },
    concept: { html: S`
      <h4>A routine</h4>
      <p>Follow a standard modeling procedure: define the variable with its unit, express all other quantities in terms of that variable, write an equation from the stated equality condition, solve the equation, and verify the result against both the equation and the original problem statement.</p>
      <h4>Words to symbols</h4>
      <p>"Seven less than three times a number" is $3n - 7$. The order flips: you start from $3n$ and take $7$ away. "Is" usually marks the equals sign.</p>
      <h4>Consecutive integers</h4>
      <p>Consecutive integers are $n, n+1, n+2$. Consecutive even or odd integers step by two: $n, n+2, n+4$. For a sum of $96$: $3n + 3 = 96$ gives $n = 31$. If the solution is not an integer, no such integers exist.</p>
      <h4>Percent and mixtures</h4>
      <p>Track the amount of the pure ingredient. To get $30$ liters of $20$ percent solution from $10$ percent and $40$ percent stock, let $x$ be the liters of the $10$ percent stock. The rest is $30 - x$. The acid balance is $0.10x + 0.40(30 - x) = 0.20 \cdot 30$. So $12 - 0.3x = 6$ and $x = 20$. Percentages cannot be added across different amounts, but amounts of acid can.</p>
      <h4>Shared work</h4>
      <p>Work problems add <strong>rates</strong>. A painter who needs $6$ hours does $\frac16$ of the room per hour. Another at $3$ hours does $\frac13$. Together they do $\frac16 + \frac13 = \frac12$ per hour, so the room takes $2$ hours. This assumes neither slows the other.</p>
      <h4>Motion</h4>
      <p>At constant speed, distance equals speed times time: $d = rt$. Trains $300$ km apart approach at $70$ and $80$ km/h. The gap closes by both distances: $70t + 80t = 300$, so $t = 2$. When one chases another from the same start, set the distances equal.</p>
      <h4>Test a guess to find the equation</h4>
      <p>If the words resist translation, guess a value and check it by hand. Suppose you guess $10$ liters of the $10$ percent stock. Then you need $20$ liters of the $40$ percent stock, and the acid is $1 + 8 = 9$ liters. You wanted $6$. The steps of that arithmetic, with $x$ in place of $10$, are the equation.</p>
      <h4>Solving a formula for a letter</h4>
      <p>A formula is an equation with several letters. Treat all but the target as known numbers. From $F = \frac95 C + 32$: subtract $32$, then multiply by $\frac59$, giving $C = \frac59(F - 32)$. When you divide by a letter, state that it is not zero.</p>` },
    definition: { html: S`<p>A mathematical model states which quantity each symbol measures, with units, and the equations that relate them under named assumptions.</p>` },
    formalDefinitions: [
      def('Uniform motion', '$d = rt$', 'Distance $d$ covered at a constant speed $r$ for a time $t$, with matching units.'),
      def('Mixture balance', '$c_1 V_1 + c_2 V_2 = c (V_1 + V_2)$', 'Concentrations $c_1, c_2$ by volume, assuming volumes add and no ingredient is lost.'),
      def('Combined work', '$\\frac1a + \\frac1b = \\frac1T$', 'Workers who alone need times $a, b \\gt 0$ finish one job together in time $T$, assuming each keeps the same rate.'),
      def('Solving for a variable', '$v = u + at \\Rightarrow t = \\frac{v - u}{a}$', 'Rewrite a formula so the chosen letter stands alone. Dividing by $a$ requires $a \\ne 0$.')
    ],
    examples: [
      { title: 'Coins', problem: 'A jar holds 25 coins, all dimes and quarters, worth 4.00 dollars. How many are dimes?', steps: [
        step('Name', 'Let $d$ be the number of dimes. Then $25 - d$ are quarters.', 'One variable is enough because the total count is known.'),
        step('Balance value', S`$0.10d + 0.25(25 - d) = 4.00$.`, 'Value is count times value per coin.'),
        step('Solve', S`$6.25 - 0.15d = 4.00$, so $d = 15$.`, 'Collect terms and divide.'),
        step('Check', '15 dimes and 10 quarters make 1.50 + 2.50 = 4.00 dollars.', 'Checking against the original problem statement catches setup errors in the equation.')
      ] },
      { title: 'A head start', problem: 'A walker leaves at 5 km/h. One hour later a cyclist follows at 15 km/h. When does the cyclist catch up?', steps: [
        step('Name', 'Let $t$ be hours after the cyclist starts. The walker has moved for $t + 1$ hours.', 'Different start times mean different durations.'),
        step('Equate distances', S`$15t = 5(t + 1)$.`, 'At the meeting both are the same distance from the start.'),
        step('Solve', S`$10t = 5$, so $t = 0.5$ hours.`, 'The meeting is 7.5 km out.')
      ] }
    ],
    stuckGuide: stuck(['Write "Let x be ..." with a unit.', 'Make a small table: quantity, expression, unit.', 'Find the conserved amount: total count, pure ingredient, distance, or whole job.', 'Guess a number and test it. The arithmetic of the test shows the equation.']),
    selfStudyGuide: study(
      'Produce an equation whose two sides measure the same thing in the same unit.',
      'Define the variable, express the remaining quantities, write and solve the equation, and verify against the problem statement.',
      'A mixture result must lie between the two starting concentrations. A shared job takes less time than the faster worker alone.',
      'A linear model fails if rates change, if volumes do not add, or if the answer must be a whole number and is not.'),
    universityWalkthrough: walk([
      ['Why add rates and not times', 'If one worker takes $a$ hours and another takes $b$ hours, their hourly rates are $1/a$ and $1/b$ jobs per hour. Because independent workers complete the sum of their hourly outputs, rates add while total completion time decreases.'],
      ['Why a mixture lies between', S`The final concentration is $\frac{c_1V_1 + c_2V_2}{V_1 + V_2}$, a weighted average. With positive volumes it cannot leave the interval between $c_1$ and $c_2$.`],
      ['Units as a proof check', 'Each term of an equation must carry the same unit. Liters of acid cannot equal a percent. A mismatch points to the faulty term before you solve.']
    ]),
    cliffhanger: next('Real conditions are often limits, such as at least or at most. What changes when the equals sign becomes an inequality?', 'beginning-algebra', 'linear-inequalities', 'Continue to Linear Inequalities'),
    fadedExamples: [faded('easy', 'Four consecutive even integers sum to 172. Find the smallest.', [
      { given: 'Let the smallest be $n$. The others are $n+2$, $n+4$, $n+6$.' },
      blank('The sum is $4n + c$. Enter $c$.', 12, '$2 + 4 + 6 = 12$.', 'Add the constants.'),
      blank('Enter $n$.', 40, '$4n = 160$, so $n = 40$.', 'Subtract 12 from 172, then divide.')
    ], 'You turned one sentence into one equation.')],
    stepBuilder: [build('medium', S`Solve $A = \frac12 h(a + b)$ for $b$, with $h \ne 0$.`, [
      S`Start with $A = \frac12 h(a+b)$.`,
      S`Multiply both sides by $2$: $2A = h(a+b)$.`,
      S`Divide by $h$: $\frac{2A}{h} = a + b$.`,
      S`Subtract $a$: $b = \frac{2A}{h} - a$.`
    ], 'Peel operations from the outside in.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each phrase with its expression for a number $n$.', pairs: [
      { left: '5 less than $n$', right: '$n - 5$' }, { left: '5 less $n$', right: '$5 - n$' },
      { left: 'Twice the sum of $n$ and 5', right: '$2(n + 5)$' }, { left: '5 more than twice $n$', right: '$2n + 5$' }
    ] }],
    exercises: [
      mc('easy', '"Seven less than three times a number is 20." Which equation says this?', [
        ['$7 - 3n = 20$', 'This takes three times the number away from 7.'],
        ['$3(n - 7) = 20$', 'This subtracts 7 before tripling.'],
        '$3n - 7 = 20$',
        ['$3n + 7 = 20$', '"Less than" calls for subtraction.']
      ], 'Start from $3n$ and remove $7$.', 'What do you have before taking 7 away?'),
      mc('easy', 'Three consecutive odd integers, the smallest being $n$, are:', [
        '$n, n+2, n+4$',
        ['$n, n+1, n+3$', 'Adding 1 to an odd number gives an even number.'],
        ['$n, n+3, n+5$', 'Adding 3 to an odd number gives an even number.'],
        ['$n, 3n, 5n$', 'Multiplying does not give consecutive values.']
      ], 'Odd integers are spaced two apart.', 'List 5, 7, 9.'),
      mc('medium', 'Solve $v = u + at$ for $t$, given $a \\ne 0$.', [
        ['$t = \\frac va - u$', 'Only v was divided by a.'],
        ['$t = \\frac{v + u}{a}$', 'Moving u across requires subtraction.'],
        ['$t = a(v - u)$', 'Multiplying by a does not undo multiplying by a.'],
        '$t = \\frac{v - u}{a}$'
      ], 'Subtract $u$, then divide the whole difference by $a$.', 'Undo adding u first.'),
      mc('medium', 'Can you mix a $10$ percent solution and a $30$ percent solution to get $40$ percent, adding nothing else?', [
        ['Yes, with three parts of the $30$ percent', 'Any mixture of the two stays at or below 30 percent.'],
        'No, a mixture lies between the two concentrations',
        ['Yes, because $10 + 30 = 40$', 'Concentrations do not add.'],
        ['Yes, with a large enough volume', 'Volume does not change the range of a weighted average.']
      ], 'The result is a weighted average of $10$ and $30$ percent.', 'What is the strongest ingredient?'),
      mc('medium', 'A student says that pumps needing $12$ h and $4$ h alone need $\\frac{12+4}{2} = 8$ h together. What is the error?', [
        ['The times should be added: $16$ h', 'Help cannot make the job slower.'],
        ['The times should be multiplied: $48$ h', 'This has the wrong unit and grows with help.'],
        'Rates add, not times: $\\frac{1}{12} + \\frac14 = \\frac13$ job per hour',
        ['The answer is the faster time, $4$ h', 'The slower pump still contributes.']
      ], 'The job takes $3$ h, less than either alone.', 'The answer must be below 4 h.'),
      mc('hard', 'Which problem has no solution?', [
        ['Three consecutive integers with sum $99$', '32, 33, 34 work.'],
        ['Two consecutive integers with sum $-7$', '-4 and -3 work.'],
        ['Three consecutive even integers with sum $96$', '30, 32, 34 work.'],
        'Three consecutive integers with sum $100$'
      ], '$3n + 3 = 100$ gives $n = \\frac{97}{3}$, which is not an integer.', 'A sum of three consecutive integers is a multiple of what?')
    ],
    freeResponse: [
      num('easy', 'Three consecutive odd integers sum to $117$. Enter the largest.', 41, () => (117 - 6) / 3 + 4, '$3n + 6 = 117$ gives $n = 37$, so the integers are $37, 39, 41$.', 'Write n, n+2, n+4, and read which one is asked for.'),
      num('easy', 'A number increased by $18$ percent of itself is $177$. Enter the number.', 150, () => 177 / 1.18, '$1.18n = 177$.', 'The result is 118 percent of the number.'),
      num('easy', 'A rectangle has perimeter $54$ cm and width $11$ cm. Use $P = 2l + 2w$ to enter the length in cm.', 16, () => (54 - 2 * 11) / 2, '$54 = 2l + 22$.', 'Solve for l.'),
      num('easy', 'Using $F = \\frac95 C + 32$, enter the Celsius temperature when $F = 77$.', 25, () => (77 - 32) * 5 / 9, '$C = \\frac59 \\cdot 45$.', 'Subtract 32 first.'),
      num('medium', 'How many liters of $60$ percent solution must be mixed with $15$ liters of $20$ percent solution to get a $45$ percent solution?', 25, () => 15 * (0.45 - 0.2) / (0.6 - 0.45), '$0.6x + 0.2 \\cdot 15 = 0.45(x + 15)$ gives $0.15x = 3.75$, so $x = 25$.', 'Balance the pure ingredient. The total is x + 15.', 1e-9),
      num('medium', 'One pipe fills a tank in $4$ h. With a second pipe, the tank fills in $2.4$ h. How many hours does the second pipe need alone?', 6, () => 1 / (1 / 2.4 - 1 / 4), '$\\frac{1}{2.4} - \\frac14 = \\frac16$ tank per hour.', 'Subtract rates.', 1e-9),
      num('medium', 'A taxi table shows $2$ km costs $8$ dollars and $5$ km costs $15.50$. The fare is linear. How many km cost $23$ dollars?', 8, () => { const r = (15.5 - 8) / 3, base = 8 - 2 * r; return (23 - base) / r; }, 'The rate is $2.50$ per km with a starting fee of $3$.', 'Find the cost per km from the two rows.', 1e-9),
      num('medium', '"Nine more than a number is four times the number." Enter the number.', 3, () => 9 / (4 - 1), '$n + 9 = 4n$, so $3n = 9$.', 'The unknown appears on both sides.'),
      num('medium', 'For $A = \\frac12 h(a+b)$ with $A = 60$, $h = 8$, $a = 6$, enter $b$.', 9, () => 2 * 60 / 8 - 6, '$b = \\frac{2A}{h} - a$.', 'Solve for b before substituting.'),
      num('hard', 'A car leaves town at $60$ km/h. Half an hour later a second car follows at $75$ km/h. How many hours after the second car starts does it catch the first?', 2, () => 60 * 0.5 / (75 - 60), '$75t = 60(t + 0.5)$.', 'Set the distances equal.'),
      num('hard', 'After a $20$ percent discount and then $5$ percent tax, a bill is $67.20$ dollars. Enter the original price.', 80, () => 67.2 / (0.8 * 1.05), '$0.84p = 67.20$.', 'Multiply the two factors.', 1e-9),
      num('hard', 'How many grams of pure salt must be added to $200$ g of $15$ percent salt solution to reach $32$ percent by mass?', 50, () => (0.32 - 0.15) * 200 / (1 - 0.32), '$30 + s = 0.32(200 + s)$.', 'The total mass grows too.', 1e-9)
    ],
    multiPart: [
      multi('medium', 'A boat travels $36$ km downstream in $2$ h and returns upstream in $3$ h. The boat speed and current speed are constant.', [
        part('Enter the downstream speed in km/h.', 18, () => 36 / 2, '$36 \\div 2 = 18$.'),
        part('Enter the upstream speed in km/h.', 12, () => 36 / 3, '$36 \\div 3 = 12$.'),
        part('With boat speed $b$ and current $c$, $b + c = 18$ and $b - c = 12$. Enter $b$.', 15, () => (18 + 12) / 2, 'Adding the equations gives $2b = 30$.'),
        part('Enter $c$, then check it against the upstream speed.', 3, () => (18 - 12) / 2, '$15 - 3 = 12$, which matches.')
      ], 'You separated two speeds from two trips.'),
      multi('hard', 'You have $200$ g of $15$ percent salt solution and want $10$ percent by adding water.', [
        part('How many grams of salt are present?', 30, () => 0.15 * 200, '$0.15 \\cdot 200 = 30$.'),
        part('Enter the total mass in grams when the salt is $10$ percent.', 300, () => 30 / 0.1, 'The salt stays $30$ g: $0.10 m = 30$.'),
        part('How many grams of water do you add?', 100, () => 300 - 200, 'The difference of the masses.'),
        part('Check: enter the new concentration as a percent.', 10, () => 30 / (200 + 100) * 100, 'The salt was conserved.')
      ], 'Following the unchanged quantity made the problem short.')
    ],
    strategySelect: [
      pick('medium', 'Two solutions of different strengths are blended to a target strength.', [
        ['Average the two percentages', 'This is right only for equal volumes.'],
        'Write an equation for the amount of pure ingredient',
        ['Add the percentages', 'Concentrations do not add.'],
        ['Use distance equals rate times time', 'Nothing here is moving.']
      ], 'The pure ingredient is conserved.'),
      pick('easy', 'Three machines with known solo times run at once. You want the joint time.', [
        ['Add the solo times', 'The joint time must be shorter than each solo time.'],
        ['Average the solo times', 'Averaging ignores that the outputs combine.'],
        'Add the rates and take the reciprocal',
        ['Take the smallest solo time', 'The other machines also help.']
      ], 'Each machine contributes a fraction of the job per hour.')
    ],
    flashCards: [
      card('How do you write consecutive even integers?', '$n, n+2, n+4$ with $n$ even.'),
      card('What is conserved in a mixture problem?', 'The amount of each pure ingredient.'),
      card('What adds in a work problem?', 'Rates, in jobs per unit of time.'),
      card('State the motion relation and its condition.', '$d = rt$ at constant speed.'),
      card('"3 less than x" as symbols?', '$x - 3$.')
    ],
    verificationHabits: [
      habit('Dimensions', 'Each term of the equation must carry the same unit.'),
      habit('Limiting case', 'If one ingredient had zero volume, the mixture must equal the other concentration.'),
      habit('Domain', 'Counts must be whole and nonnegative. Times and lengths must be positive.'),
      habit('Special value', 'Substitute the answer into the original sentences.')
    ],
    counterexamples: [
      counter('Mixing $10$ percent and $40$ percent solutions gives $25$ percent.', '$30$ L at $10$ percent with $10$ L at $40$ percent holds $7$ L of acid in $40$ L, which is $17.5$ percent.', 'The plain average needs equal amounts.'),
      counter('Every solution of the equation answers the problem.', 'Three consecutive integers summing to $100$ lead to $n = \\frac{97}{3}$.', 'The variable had to be an integer, and the equation did not enforce it.')
    ]
  }, { after: 'linear-equations-one-var' });

  add('intermediate-algebra', {
    id: 'radicals-rational-exponents',
    title: 'Radicals & Rational Exponents',
    description: 'Roots as fractional powers, simplifying and rationalizing, and radical equations with extraneous solutions.',
    foundationRefs: [
      ref('intermediate-algebra', 'polynomials-exponents', 'Rational exponents extend the integer exponent laws.'),
      ref('beginning-algebra', 'linear-equations-one-var', 'Radical equations end in ordinary equations.'),
      ref('foundations', 'factors-primes-divisibility', 'Square factors are found by factoring.')
    ],
    prereqRecap: [
      term('Exponent laws', '$a^m a^n = a^{m+n}$ and $(a^m)^n = a^{mn}$ for integer exponents.'),
      term('Negative exponent', '$a^{-n} = \\frac{1}{a^n}$ for $a \\ne 0$.'),
      term('Absolute value', '$|x|$ is the distance from $x$ to $0$.')
    ],
    hook: puzzle('Extraneous roots from squaring', S`Squaring both sides of $\sqrt{x + 6} = x$ yields $x^2 - x - 6 = 0$, whose roots are $3$ and $-2$. Substituting into the original equation confirms that $3$ is a solution while $-2$ fails because $\sqrt{4} = 2 \neq -2$; squaring introduces the roots of $-\sqrt{x + 6} = x$ alongside those of the original equation.`),
    whyExists: { html: S`<p>Roots invert squaring, cubing, and higher powers. Expressing roots as rational exponents allows the same exponent laws to govern both powers and roots across algebra, geometry, and calculus.</p>` },
    concept: { html: S`
      <h4>The principal root</h4>
      <p>For $a \ge 0$, $\sqrt a$ is the <strong>nonnegative</strong> number whose square is $a$. So $\sqrt{25} = 5$, although both $5$ and $-5$ solve $x^2 = 25$. It follows that $\sqrt{x^2} = |x|$: for $x = -7$, $\sqrt{49} = 7$. Odd roots accept negative inputs: $\sqrt[3]{-125} = -5$.</p>
      <h4>Rational exponents</h4>
      <p>We want $(a^{1/n})^n = a^{(1/n) \cdot n} = a$, so define $a^{1/n} = \sqrt[n]{a}$. Then $a^{m/n} = (\sqrt[n]{a})^m$. Take $a \gt 0$ and the usual exponent laws hold for all rational exponents. For example $27^{2/3} = 3^2 = 9$ and $16^{-3/4} = \frac{1}{2^3} = \frac18$. Take the root first to keep numbers small.</p>
      <h4>Simplifying</h4>
      <p>For $a, b \ge 0$, $\sqrt{ab} = \sqrt a \sqrt b$. So $\sqrt{72} = \sqrt{36 \cdot 2} = 6\sqrt2$. Terms with the same radical combine: $5\sqrt2 + 3\sqrt2 = 8\sqrt2$. Roots do <strong>not</strong> split over sums: $\sqrt{9 + 16} = 5$, while $\sqrt9 + \sqrt{16} = 7$.</p>
      <h4>Rationalizing</h4>
      <p>To clear a radical from a denominator, multiply by a form of $1$. $\frac{6}{\sqrt3} = \frac{6\sqrt3}{3} = 2\sqrt3$. For a sum, use the <strong>conjugate</strong>, since $(\sqrt5 - 1)(\sqrt5 + 1) = 5 - 1 = 4$. So $\frac{4}{\sqrt5 - 1} = \sqrt5 + 1$.</p>
      <h4>Mixing roots and powers</h4>
      <p>Fractional exponents settle products of different roots. For $x \gt 0$, $\sqrt x \cdot \sqrt[3]{x} = x^{1/2} x^{1/3} = x^{5/6}$, because the exponents add as fractions. A root of a root multiplies them: $\sqrt{\sqrt[3]{x}} = (x^{1/3})^{1/2} = x^{1/6}$. Each step is an ordinary exponent law, legal here because the base is positive.</p>
      <h4>Radical equations</h4>
      <p>Isolate the radical, then raise both sides to the matching power. Squaring is a one-way step: if $A = B$ then $A^2 = B^2$, but $A^2 = B^2$ also holds when $A = -B$. So the squared equation can gain <strong>extraneous solutions</strong>, and every candidate must be checked in the original.</p>
      <p>For $\sqrt{x+6} = x$: squaring gives $x + 6 = x^2$, so $x^2 - x - 6 = 0$, which factors as $(x-3)(x+2) = 0$. A product is zero only when a factor is zero, so $x = 3$ or $x = -2$. At $3$: $\sqrt9 = 3$, true. At $-2$: $\sqrt4 = 2$, not $-2$. The only solution is $3$. The number $-2$ solves $-\sqrt{x+6} = x$.</p>` },
    definition: { html: S`<p>For an integer $n \ge 2$, $\sqrt[n]{a}$ is the real number $r$ with $r^n = a$, taken nonnegative when $n$ is even. For even $n$ it exists only when $a \ge 0$.</p>` },
    formalDefinitions: [
      def('Principal square root', '$\\sqrt a \\ge 0$', 'For $a \\ge 0$, the unique nonnegative real number whose square is $a$.'),
      def('Rational exponent', '$a^{m/n} = (\\sqrt[n]{a})^m$', 'Defined here for $a \\gt 0$, integers $m$, and integers $n \\ge 1$. For $a = 0$ it also holds when $m \\gt 0$.'),
      def('Product and quotient rules', '$\\sqrt{ab} = \\sqrt a\\sqrt b,\\ \\sqrt{a/b} = \\sqrt a / \\sqrt b$', 'The product rule needs $a, b \\ge 0$. The quotient rule needs $a \\ge 0$ and $b \\gt 0$.'),
      def('Root of a square', '$\\sqrt{x^2} = |x|$', 'Holds for every real $x$. It equals $x$ only when $x \\ge 0$.'),
      def('Extraneous solution', '$A = B \\Rightarrow A^2 = B^2$', 'A root of the transformed equation that fails the original. The converse of this implication is false.')
    ],
    examples: [
      { title: 'Simplify a sum', problem: S`Simplify $\sqrt{50} + \sqrt{18} - \sqrt8$.`, steps: [
        step('Extract squares', S`$\sqrt{50} = 5\sqrt2$, $\sqrt{18} = 3\sqrt2$, $\sqrt8 = 2\sqrt2$.`, 'Each uses the product rule with a perfect square.'),
        step('Combine', S`$(5 + 3 - 2)\sqrt2 = 6\sqrt2$.`, 'The distributive law collects like radicals.'),
        step('Estimate', S`$6\sqrt2 \approx 8.49$, close to $7.07 + 4.24 - 2.83$.`, 'A decimal check catches a lost factor.')
      ] },
      { title: 'Solve with a check', problem: S`Solve $\sqrt{x + 7} = x - 5$.`, steps: [
        step('Square', S`$x + 7 = x^2 - 10x + 25$.`, 'The radical is already isolated. Expand the whole right side.'),
        step('Solve', S`$x^2 - 11x + 18 = 0 = (x - 2)(x - 9)$.`, 'Zero product gives 2 or 9.'),
        step('Check', S`$x = 9$: $\sqrt{16} = 4 = 4$. $x = 2$: $\sqrt9 = 3 \ne -3$.`, 'Only 9 satisfies the original.')
      ] }
    ],
    stuckGuide: stuck(['Is the radical alone on one side? If not, isolate it before squaring.', 'Look for the largest perfect square factor.', 'Rewrite roots as fractional exponents when powers and roots mix.', 'Substitute every candidate into the original equation.']),
    selfStudyGuide: study(
      'Move between radical and exponent form, and state the conditions that make each step true.',
      'Root first, then power. Isolate, raise to a power, solve, check.',
      'Cubing is reversible on the real numbers, so cube root equations gain no extraneous solutions from cubing.',
      'The product rule fails for negative radicands, and no rule splits a root over a sum.'),
    universityWalkthrough: walk([
      ['Why the principal root is chosen', 'A function needs one output. Picking the nonnegative root makes the square root a function, and the other solution is written with a minus sign.'],
      ['Why negative bases are excluded', S`$-8$ has a real cube root, $-2$. But $\frac13 = \frac26$, and $\sqrt[6]{(-8)^2} = 2$. The two readings disagree, so rational exponent laws are stated for positive bases.`],
      ['Why the check is required', S`Squaring replaces $A = B$ with $(A - B)(A + B) = 0$. The second factor contributes the roots of $A = -B$.`]
    ]),
    cliffhanger: next('Each root and power turns an input into one output. How do we describe such input and output rules in general?', 'intermediate-algebra', 'functions-intro', 'Continue to Functions'),
    fadedExamples: [faded('medium', S`Solve $\sqrt{2x + 15} = x$.`, [
      { given: S`Square both sides and rearrange: $x^2 - 2x - 15 = 0$, which factors as $(x - 5)(x + 3) = 0$.` },
      blank('Enter the candidate that satisfies the original equation.', 5, S`$\sqrt{25} = 5$.`, 'A square root is never negative.'),
      blank('Enter the extraneous candidate.', -3, S`$\sqrt9 = 3$, not $-3$.`, 'Test the other factor.')
    ], 'You separated the true solution from the false one.')],
    stepBuilder: [build('medium', S`Rationalize $\frac{3}{\sqrt7 - 2}$.`, [
      S`Identify the conjugate $\sqrt7 + 2$.`,
      S`Multiply numerator and denominator by $\sqrt7 + 2$.`,
      S`The denominator becomes $7 - 4 = 3$.`,
      S`Cancel $3$ to get $\sqrt7 + 2$.`
    ], 'The difference of squares removes the radical.')],
    exercises: [
      mc('easy', S`For $x \lt 3$, $\sqrt{(x - 3)^2}$ equals:`, [
        ['$x - 3$', 'This is negative when x is below 3. At x = 1 it gives -2, and the root of 4 is 2.'],
        ['$\\pm (x - 3)$', 'The symbol names one nonnegative value.'],
        '$3 - x$',
        ['$x + 3$', 'At x = 1 this gives 4, and the root of 4 is 2.']
      ], 'The root is $|x - 3|$, and $x - 3$ is negative here, so $|x - 3| = 3 - x$.', 'Test x = 1.'),
      mc('medium', S`For which real $x$ is $\sqrt{x^2 + 9} = x + 3$?`, [
        ['For every real $x$', 'At x = 4 the left side is 5 and the right side is 7. Roots do not split over sums.'],
        'Only for $x = 0$',
        ['For every $x \\ge 0$', 'At x = 4 the left side is 5 and the right side is 7.'],
        ['For no $x$', 'At x = 0 both sides are 3.']
      ], 'Squaring gives $x^2 + 9 = x^2 + 6x + 9$, so $6x = 0$. The candidate $0$ satisfies the original.', 'Square both sides and keep the middle term.'),
      mc('medium', 'Which equals $x^{-2/3}$ for $x \\gt 0$?', [
        ['$-\\sqrt[3]{x^2}$', 'A negative exponent means reciprocal, not a minus sign.'],
        ['$\\frac{1}{\\sqrt{x^3}}$', 'The root index is 3 and the power is 2.'],
        ['$\\sqrt[3]{x^{2}}$', 'The reciprocal is missing.'],
        '$\\frac{1}{\\sqrt[3]{x^2}}$'
      ], 'The denominator of the exponent is the root index, and the sign gives a reciprocal.', 'Read the sign, then the fraction.'),
      mc('medium', S`Does $\sqrt a \sqrt b = \sqrt{ab}$ apply to $\sqrt{-4}\sqrt{-9}$ in the real numbers?`, [
        'No, the rule needs $a, b \\ge 0$, and these roots are not real',
        ['Yes, the value is $6$', 'The rule was used outside its hypothesis.'],
        ['Yes, the value is $-6$', 'Neither factor is a real number.'],
        ['Yes, because the product $36$ is positive', 'The hypothesis concerns each factor.']
      ], 'Check hypotheses before using a rule.', 'What does the rule require?'),
      mc('medium', S`How many real solutions has $\sqrt{x - 1} = -3$?`, [
        ['One, $x = 10$', 'At 10 the left side is 3, not -3.'],
        ['One, $x = -8$', 'The radicand is then negative.'],
        'None',
        ['Two', 'A principal root is never negative.']
      ], 'The left side is at least $0$ wherever it is defined.', 'Look at the signs before squaring.'),
      mc('hard', 'Which equation gains an extraneous solution when both sides are squared?', [
        ['$\\sqrt x = 4$', 'Squaring gives only 16, and the root of 16 is 4.'],
        '$\\sqrt{x + 2} = x$',
        ['$\\sqrt x = x$', 'Squaring gives 0 and 1, and both satisfy the original.'],
        ['$\\sqrt{x - 1} = 2$', 'Squaring gives only 5, and the root of 4 is 2.']
      ], 'Squaring gives $x^2 - x - 2 = (x - 2)(x + 1) = 0$. At $-1$ the left side is $1$ and the right side is $-1$.', 'Solve each squared equation and test the candidates.')
    ],
    freeResponse: [
      num('easy', 'Evaluate $125^{2/3}$.', 25, () => Math.pow(Math.round(Math.cbrt(125)), 2), 'The cube root is $5$, and $5^2 = 25$.', 'Root first.'),
      num('easy', 'Write $\\sqrt{180} = k\\sqrt5$. Enter $k$.', 6, () => Math.sqrt(180 / 5), '$180 = 36 \\cdot 5$.', 'Find the largest square factor.'),
      num('easy', 'Evaluate $\\sqrt[5]{-32}$.', -2, () => { let r = 0; while (r ** 5 > -32) r--; return r; }, '$(-2)^5 = -32$.', 'Odd roots keep the sign.'),
      num('easy', 'Solve $\\sqrt{2x + 3} = 5$.', 11, () => (5 * 5 - 3) / 2, '$2x + 3 = 25$.', 'Square both sides.'),
      num('medium', 'Evaluate $32^{-2/5}$.', 0.25, () => Math.pow(32, -2 / 5), 'The fifth root of $32$ is $2$, so the value is $\\frac{1}{2^2} = \\frac14$.', 'The negative sign means reciprocal.', 1e-9),
      num('medium', 'Write $\\frac{15}{\\sqrt5} = k\\sqrt5$. Enter $k$.', 3, () => 15 / 5, 'Multiply top and bottom by $\\sqrt5$: $\\frac{15\\sqrt5}{5} = 3\\sqrt5$.', 'Clear the denominator.'),
      num('medium', 'Write $\\sqrt{x\\sqrt{x}} = x^p$ for $x \\gt 0$. Enter $p$.', 0.75, () => (1 + 1 / 2) / 2, 'Inside, $x \\cdot x^{1/2} = x^{3/2}$. The outer root halves the exponent: $p = \\frac34$.', 'Work from the inside out.'),
      num('medium', 'A screen is $9$ units by $12$ units. Enter the length of its diagonal.', 15, () => Math.sqrt(81 + 144), '$\\sqrt{225} = 15$.', 'Add the squares, then take one root.'),
      num('medium', 'Planet periods in years follow $T = a^{3/2}$, with $a$ in units of the Earth to Sun distance. Enter $T$ for $a = 4$.', 8, () => Math.pow(4, 1.5), '$4^{3/2} = 2^3 = 8$.', 'Take the square root, then cube.'),
      num('hard', 'Solve $x^{3/2} = 64$ for $x \\gt 0$.', 16, () => Math.pow(64, 2 / 3), 'Raise both sides to the power $\\frac23$: $x = 4^2$.', 'Use the reciprocal exponent.', 1e-9),
      num('hard', 'Solve $\\sqrt{3x + 4} = x - 2$. Enter the solution.', 7, () => [0, 7].find(x => Math.abs(Math.sqrt(3 * x + 4) - (x - 2)) < 1e-12), '$x^2 - 7x = 0$ gives $0$ or $7$. At $0$ the right side is negative.', 'Check both candidates.'),
      num('hard', 'Write $\\frac{6}{\\sqrt7 + 1}$ without a radical in the denominator, then enter its value to 3 decimal places.', 1.646, () => 6 / (Math.sqrt(7) + 1), 'Multiplying by $\\sqrt7 - 1$ gives $\\frac{6(\\sqrt7 - 1)}{6} = \\sqrt7 - 1 \\approx 1.646$.', 'Use the conjugate.', 0.0005)
    ],
    multiPart: [
      multi('hard', S`Solve $\sqrt{2x + 1} - \sqrt x = 1$, which has two radicals.`, [
        part('Move one radical: $\\sqrt{2x+1} = 1 + \\sqrt x$. Squaring gives $2x + 1 = 1 + c\\sqrt x + x$. Enter $c$.', 2, () => ((1 + 3) ** 2 - 1 - 9) / 3, '$(1 + \\sqrt x)^2 = 1 + 2\\sqrt x + x$. The middle term must not be dropped.'),
        part('This simplifies to $x = 2\\sqrt x$. Squaring again gives $x^2 = kx$. Enter $k$.', 4, () => 2 * 2, '$(2\\sqrt x)^2 = 4x$.'),
        part('$x^2 = 4x$ means $x(x - 4) = 0$. Enter the larger candidate.', 4, () => [0, 1, 2, 3, 4, 5, 6].filter(x => x * x === 4 * x).pop(), 'A product is zero only when a factor is zero, so the candidates are $0$ and $4$.'),
        part('Check both candidates in the original equation. How many are solutions?', 2, () => [0, 4].filter(x => Math.abs(Math.sqrt(2 * x + 1) - Math.sqrt(x) - 1) < 1e-12).length, 'At $0$: $1 - 0 = 1$. At $4$: $3 - 2 = 1$. Both hold.')
      ], 'A check can confirm every candidate. You cannot know which case you are in until you test.'),
      multi('medium', 'A square tile has a diagonal of $10$ cm. Let its side be $s$ cm.', [
        part('The diagonal gives $s^2 + s^2 = 10^2$. Enter $s^2$.', 50, () => 10 * 10 / 2, '$2s^2 = 100$. This is also the area in square centimeters.'),
        part('Write $s = k\\sqrt2$. Enter $k$.', 5, () => Math.sqrt(50 / 2), '$\\sqrt{50} = \\sqrt{25 \\cdot 2} = 5\\sqrt2$.'),
        part('Write the perimeter as $m\\sqrt2$ cm. Enter $m$.', 20, () => 4 * 5, 'Four equal sides give $4 \\cdot 5\\sqrt2 = 20\\sqrt2$.'),
        part('Check by another route: $s = \\frac{10}{\\sqrt2}$. Enter this value to 2 decimal places.', 7.07, () => 10 / Math.sqrt(2), 'Rationalizing gives $\\frac{10\\sqrt2}{2} = 5\\sqrt2 \\approx 7.07$, the same side.', 0.005)
      ], 'The exact form and the decimal agree.')
    ],
    strategySelect: [
      pick('medium', 'Solve $\\sqrt{x + 5} + 1 = x$.', [
        ['Square both sides immediately', 'A cross term keeps the radical in the equation.'],
        'Subtract $1$ first, then square, then check',
        ['Split the root into $\\sqrt x + \\sqrt5$', 'Roots do not split over sums.'],
        ['Drop the radical', 'This changes the equation.']
      ], 'An isolated radical disappears in one squaring.'),
      pick('easy', 'Evaluate $64^{4/3}$ without a calculator.', [
        ['Compute $64^4$, then the cube root', 'Correct in principle, with very large numbers.'],
        ['Multiply $64$ by $\\frac43$', 'An exponent is not a factor.'],
        'Take the cube root, then the fourth power',
        ['Take the fourth root, then cube', 'The root index is the denominator, 3.']
      ], '$4^4 = 256$.')
    ],
    flashCards: [
      card('What is $a^{m/n}$ for $a \\gt 0$?', '$(\\sqrt[n]{a})^m$.'),
      card('What is $\\sqrt{x^2}$?', '$|x|$.'),
      card('When does $\\sqrt{ab} = \\sqrt a\\sqrt b$ hold?', 'When $a \\ge 0$ and $b \\ge 0$.'),
      card('What is the conjugate of $\\sqrt a - b$?', '$\\sqrt a + b$.'),
      card('Why check solutions after squaring?', 'The squared equation also contains the solutions of $A = -B$.')
    ],
    verificationHabits: [
      habit('Domain', 'Under an even root, require a nonnegative radicand.'),
      habit('Sign', 'A principal root is never negative. Check the other side of the equation.'),
      habit('Order of magnitude', 'Bound roots between perfect squares: $\\sqrt{72}$ lies between $8$ and $9$.'),
      habit('Special value', 'Test a proposed rule with $9$ and $16$.')
    ],
    counterexamples: [
      counter('$\\sqrt{x^2} = x$ for every real $x$.', 'At $x = -3$, $\\sqrt9 = 3$.', 'The identity needs $x \\ge 0$. In general the value is $|x|$.'),
      counter('$\\sqrt{a + b} = \\sqrt a + \\sqrt b$.', '$a = 9$, $b = 16$ gives $5$ on the left and $7$ on the right.', 'The splitting rule is for products and quotients only.')
    ]
  }, { after: 'polynomials-exponents' });

  add('intermediate-algebra', {
    id: 'functions-intro',
    title: 'Functions, Graphs & Linear Models',
    description: 'Function notation, tables and graphs, the vertical line test, linear models, and piecewise rules.',
    foundationRefs: [
      ref('beginning-algebra', 'linear-functions-slope', 'Slope and intercept drive every linear model.'),
      ref('intermediate-algebra', 'radicals-rational-exponents', 'Even roots restrict the inputs of a formula.'),
      ref('foundations', 'functions-as-maps', 'The same idea, stated for any sets.')
    ],
    prereqRecap: [
      term('Coordinate pair', 'A point $(x, y)$ on the plane.'),
      term('Slope', '$\\frac{\\text{change in } y}{\\text{change in } x}$.'),
      term('Principal root', '$\\sqrt a$ needs $a \\ge 0$ and is nonnegative.')
    ],
    hook: puzzle('One Time, Two Temperatures', 'A log shows 18 degrees and also 21 degrees at exactly noon from one thermometer. Why is that impossible for the true temperature, and what would such a point look like on a graph?'),
    whyExists: { html: S`<p>Many quantities depend on another: cost on usage, height on time, area on side length. Function language names that dependence, so you can describe it with a formula, a table, or a graph and move between them.</p>` },
    concept: { html: S`
      <h4>Notation</h4>
      <p>A <strong>function</strong> gives each allowed input exactly one output. $f(x)$ reads "f of x" and is the output at input $x$. It is not $f$ times $x$. For $f(x) = 2x^2 - 3x + 1$, replace every $x$ by the input in parentheses: $f(-2) = 2(4) - 3(-2) + 1 = 15$. The same rule gives $f(a + 1)$: substitute the whole expression $a + 1$.</p>
      <h4>Domain</h4>
      <p>The <strong>domain</strong> is the set of allowed inputs, and the <strong>range</strong> is the set of outputs produced. From a formula, exclude inputs that divide by zero or put a negative number under an even root. So $\sqrt{2x - 8}$ needs $x \ge 4$, and $\frac{1}{3x + 12}$ needs $x \ne -4$. Problem constraints can restrict the domain further: a tank cannot hold a negative volume of water.</p>
      <h4>Tables and graphs</h4>
      <p>The graph is the set of points $(x, f(x))$. To read $f(2)$, go to $x = 2$ and read the height. To solve $f(x) = 7$, find every point at height $7$. There may be several.</p>
      <h4>Vertical line test</h4>
      <p>A curve is the graph of a function of $x$ exactly when no vertical line meets it twice. Two points on one vertical line are one input with two outputs. A circle fails. A parabola that opens upward passes.</p>
      <h4>Linear models</h4>
      <p>A function is linear when the change in output divided by the change in input is the same for every pair of inputs. That constant is the slope $m$, and $f(x) = mx + b$. From a table with $f(2) = 11$ and $f(5) = 20$, the slope is $\frac{20 - 11}{5 - 2} = 3$, and $11 = 3(2) + b$ gives $b = 5$. State units: $m$ is output units per input unit, and $b$ is the value at input $0$.</p>
      <h4>Piecewise rules</h4>
      <p>Some rules change at a point. A courier charges $6$ dollars for any parcel up to $2$ kg, and $3$ dollars more for each kg above $2$. So $C(w) = 6$ for $0 \lt w \le 2$, and $C(w) = 6 + 3(w - 2)$ for $w \gt 2$. A piecewise function lists each rule with its interval. To evaluate, first find the interval containing the input, then use only that rule: $C(1.5) = 6$ and $C(5) = 6 + 9 = 15$. At a boundary, the $\le$ or $\lt$ decides, so $C(2)$ uses the first rule.</p>` },
    definition: { html: S`<p>A function $f$ with domain $D$ assigns to each $x \in D$ exactly one value $f(x)$.</p>` },
    formalDefinitions: [
      def('Function, domain, range', '$f : D \\to \\mathbb{R}$', 'Each $x$ in the domain $D$ has exactly one output. The range is the set of all values $f(x)$ with $x \\in D$.'),
      def('Vertical line test', '', 'A set of points in the plane is the graph of a function of $x$ exactly when every vertical line contains at most one of its points.'),
      def('Linear function', '$f(x) = mx + b$', 'A function with constant rate of change $m$: for all $x_1 \\ne x_2$ in the domain, $\\frac{f(x_2) - f(x_1)}{x_2 - x_1} = m$.'),
      def('Piecewise function', '', 'A function given by different formulas on non-overlapping parts of its domain.')
    ],
    examples: [
      { title: 'Build a model from a table', problem: 'A candle is 26 cm tall after 2 hours and 17 cm tall after 5 hours, burning at a steady rate. Model its height.', steps: [
        step('Rate', S`$m = \frac{17 - 26}{5 - 2} = -3$ cm per hour.`, 'The height falls, so the slope is negative.'),
        step('Start value', S`$26 = -3(2) + b$, so $b = 32$ cm.`, 'This is the height at time 0.'),
        step('Model and domain', S`$H(t) = 32 - 3t$ for $0 \le t \le \frac{32}{3}$.`, 'The candle cannot have negative height.')
      ] },
      { title: 'Evaluate a piecewise rule', problem: S`$g(x) = -x$ for $x \lt 0$, $g(x) = x^2$ for $0 \le x \lt 3$, and $g(x) = 2x + 3$ for $x \ge 3$. Find $g(-4)$, $g(2)$, $g(3)$.`, steps: [
        step('First input', S`$-4 \lt 0$, so $g(-4) = 4$.`, 'Choose the rule by the input.'),
        step('Second input', S`$0 \le 2 \lt 3$, so $g(2) = 4$.`, 'Two inputs may share an output.'),
        step('Boundary', S`$3 \ge 3$, so $g(3) = 9$.`, 'The middle rule excludes 3.')
      ] }
    ],
    stuckGuide: stuck(['Put parentheses around the input when you substitute.', 'For a domain, list what could go wrong: zero denominator or negative radicand.', 'For a linear model, find the rate from two points first.', 'For piecewise rules, locate the input before using any formula.']),
    selfStudyGuide: study(
      'Move between formula, table, graph, and words for the same function.',
      'Name input and output with units, find the domain, then compute.',
      'A constant function is linear with slope 0. A vertical line is not a function of x.',
      'A linear model fails when the rate changes or outside the domain that the data support.'),
    universityWalkthrough: walk([
      ['Why uneven tables need ratios', 'Equal output differences show linearity only when input steps are equal. In general compare change in output divided by change in input.'],
      ['Why the average rate matters', S`$\frac{f(b) - f(a)}{b - a}$ is the slope of the line through two graph points. For a linear function it never changes. For $x^2$ it equals $a + b$, so it does.`],
      ['Extrapolation', 'A model fitted on some inputs says nothing certain outside them. State the domain together with the formula.']
    ]),
    cliffhanger: next('A quadratic function can reach a target height twice or never. How do you find exactly when?', 'intermediate-algebra', 'factoring', 'Continue to Factoring'),
    fadedExamples: [faded('easy', 'A tank holds 500 liters and drains 12 liters per minute.', [
      { given: 'The volume after $t$ minutes is $V(t) = 500 - 12t$.' },
      blank('Enter $V(20)$.', 260, '$500 - 240 = 260$.', 'Substitute 20 for t.'),
      blank('Enter the time $t$ when $V(t) = 200$.', 25, '$12t = 300$.', 'Set the formula equal to 200.')
    ], 'You used the same model forward and backward.')],
    stepBuilder: [build('medium', S`Find the domain of $h(x) = \frac{\sqrt{x - 2}}{x - 5}$.`, [
      S`The radicand requires $x - 2 \ge 0$.`,
      S`So $x \ge 2$.`,
      S`The denominator requires $x \ne 5$.`,
      S`The domain is all $x \ge 2$ except $5$.`
    ], 'Both conditions must hold at once.')],
    exercises: [
      mc('easy', 'Which equation defines $y$ as a function of $x$?', [
        ['$x = y^2$', 'At x = 4, y can be 2 or -2.'],
        ['$x^2 + y^2 = 9$', 'A circle gives two outputs for most x.'],
        ['$x = 3$', 'One input has every y as a partner.'],
        '$y = x^2$'
      ], 'Each $x$ gives one $y$.', 'Look for two y values at one x.'),
      mc('easy', 'What is $f(x + h)$ for $f(x) = x^2$?', [
        ['$x^2 + h$', 'Only x was squared. The whole input must be.'],
        '$(x + h)^2$',
        ['$x^2 + h^2$', 'This drops the term 2xh.'],
        ['$xh^2$', 'f(x + h) is an evaluation, not a product.']
      ], 'Substitute the whole input into the rule.', 'Put parentheses around the input.'),
      mc('medium', 'A student writes $f(a + b) = f(a) + f(b)$ for $f(x) = 2x + 1$. What happens at $a = b = 1$?', [
        ['Both sides are $5$', 'Check f(1) + f(1): it is 6.'],
        ['Both sides are $6$', 'Check f(2): it is 5.'],
        '$f(2) = 5$ while $f(1) + f(1) = 6$',
        ['The expression $f(2)$ is undefined', 'The formula accepts every real number.']
      ], 'Function notation does not distribute over addition.', 'Compute each side.'),
      mc('medium', 'Which table can come from a linear function?', [
        'Inputs $1, 2, 4$ with outputs $3, 5, 9$',
        ['Inputs $1, 2, 4$ with outputs $3, 5, 7$', 'The rate is 2, then 1.'],
        ['Inputs $1, 2, 3$ with outputs $1, 4, 9$', 'The differences are 3 and 5.'],
        ['Inputs $1, 1, 2$ with outputs $3, 4, 5$', 'Input 1 has two outputs.']
      ], 'Both rates equal $2$.', 'Divide output change by input change.'),
      mc('medium', 'The graph of a function $f$ passes through $(-2, 5)$, $(0, 1)$, $(3, 5)$, and $(4, -1)$. Which statement must be true?', [
        ['$f(5) = 3$', 'This swaps input and output. The point says that input 3 gives output 5.'],
        ['$f$ is not a function, because $5$ appears twice', 'Two inputs may share an output. A repeated input would be the problem.'],
        ['The range of $f$ is $\\{-1, 1, 5\\}$', 'Four points do not show every output of the function.'],
        'The equation $f(x) = 5$ has at least two solutions'
      ], 'Both $f(-2) = 5$ and $f(3) = 5$. There may be more solutions elsewhere.', 'Read each point as (input, output).'),
      mc('hard', S`The domain of $\frac{x}{\sqrt{12 - 3x}}$ is:`, [
        [S`$x \le 4$`, 'At x = 4 the denominator is zero.'],
        [S`$x \gt 4$`, 'Dividing by -3 reverses the inequality. At x = 5 the radicand is -3.'],
        S`$x \lt 4$`,
        [S`$x \ne 4$`, 'This allows a negative radicand, for example at x = 5.']
      ], S`The radicand must be positive: $12 - 3x \gt 0$, so $x \lt 4$.`, 'The radical is also the denominator.')
    ],
    freeResponse: [
      num('easy', 'For $f(x) = 2 - 4x + x^2$, enter $f(-3)$.', 23, () => 2 - 4 * -3 + 9, '$2 + 12 + 9 = 23$.', 'Use parentheses around -3.'),
      num('easy', 'For $f(x) = 3x - 5$ and $a = 4$, enter $f(a + 1)$.', 10, () => 3 * (4 + 1) - 5, '$f(5) = 10$.', 'Find a + 1 first.'),
      num('easy', 'Enter the largest $x$ in the domain of $\\sqrt{15 - 3x}$.', 5, () => 15 / 3, '$15 - 3x \\ge 0$ gives $x \\le 5$.', 'The radicand cannot be negative.'),
      num('easy', 'Two values of $x$ are excluded from the domain of $\\frac{x + 1}{(x - 2)(2x + 9)}$. Enter the negative one.', -4.5, () => -9 / 2, 'The denominator is zero at $x = 2$ and at $x = -\\frac92$. The zero of the numerator is allowed.', 'When is the denominator zero?'),
      num('medium', 'A linear function has $f(-1) = 10$ and $f(3) = 2$. Enter $f(0)$.', 8, () => { const m = (2 - 10) / (3 + 1); return 10 + m; }, 'The slope is $\\frac{2 - 10}{3 - (-1)} = -2$. One step right from $-1$ gives $10 - 2 = 8$.', 'Find the slope first.'),
      num('medium', 'For $f(x) = 3x + 5$, solve $f(x) = 41$.', 12, () => (41 - 5) / 3, '$3x = 36$.', 'Set the rule equal to 41.'),
      num('medium', 'A garage charges $4$ dollars for the first hour and $2.50$ dollars for each further full hour. A bill is $21.50$ dollars. For how many hours was the car parked?', 8, () => (21.5 - 4) / 2.5 + 1, '$17.50$ dollars pays for $7$ further hours, so the total is $8$ hours.', 'Remove the first hour, then count it again at the end.'),
      num('medium', 'A table lists $g(1) = 4$, $g(2) = 7$, $g(3) = 9$, $g(4) = 2$. Enter $g(g(1))$.', 2, () => { const g = { 1: 4, 2: 7, 3: 9, 4: 2 }; return g[g[1]]; }, '$g(1) = 4$ and $g(4) = 2$.', 'Work from the inside.'),
      num('medium', 'Height is $h(t) = -5t^2 + 20t$ meters. Enter $h(3)$.', 15, () => -5 * 9 + 20 * 3, '$-45 + 60 = 15$.', 'Square before multiplying.'),
      num('hard', 'For $f(x) = x^2$, enter the average rate of change from $x = 1$ to $x = 4$.', 5, () => (16 - 1) / (4 - 1), '$\\frac{15}{3} = 5$.', 'Divide the change in f by the change in x.'),
      num('hard', S`$p(x) = 2x + 1$ for $x \lt -1$, $p(x) = 5$ for $-1 \le x \le 2$, and $p(x) = x^2 - 3$ for $x \gt 2$. Enter $p(-3) + p(-1) + p(4)$.`, 13, () => { const p = x => (x < -1 ? 2 * x + 1 : x <= 2 ? 5 : x * x - 3); return p(-3) + p(-1) + p(4); }, '$-5 + 5 + 13 = 13$.', 'Choose the rule for each input.'),
      num('hard', 'The model $V(t) = 500 - 12t$ gives liters after $t$ minutes. Enter the largest sensible $t$, to 2 decimal places.', 41.67, () => 500 / 12, 'The tank is empty when $12t = 500$.', 'Volume cannot be negative.', 0.005)
    ],
    multiPart: [
      multi('medium', 'A phone plan costs $25$ dollars and includes $5$ GB. Each further GB costs $8$ dollars.', [
        part('Enter the cost for $3$ GB.', 25, () => 25 + 8 * Math.max(0, 3 - 5), 'This is within the included amount.'),
        part('Enter the cost for $9$ GB.', 57, () => 25 + 8 * (9 - 5), '$25 + 32 = 57$.'),
        part('How many GB give a bill of $81$ dollars?', 12, () => (81 - 25) / 8 + 5, '$56$ extra dollars buy $7$ GB.'),
        part('A flat plan costs $49$. At how many GB do the two plans cost the same?', 8, () => (49 - 25) / 8 + 5, 'Check: $25 + 8 \\cdot 3 = 49$.')
      ], 'You built, inverted, and compared a piecewise model.'),
      multi('medium', 'Fahrenheit is a linear function of Celsius, with $F = 32$ at $C = 0$ and $F = 212$ at $C = 100$.', [
        part('Enter the slope.', 1.8, () => (212 - 32) / 100, '$\\frac{180}{100} = \\frac95$.', 1e-9),
        part('Enter $F$ at $C = 37$.', 98.6, () => 1.8 * 37 + 32, '$66.6 + 32$.', 1e-9),
        part('Find the temperature at which both scales show the same number.', -40, () => Math.round(32 / (1 - 1.8)), '$x = 1.8x + 32$ gives $x = -40$.'),
        part('Check: enter $1.8(-40) + 32$.', -40, () => 1.8 * -40 + 32, 'The output equals the input.', 1e-9)
      ], 'Two points fixed the whole scale.')
    ],
    strategySelect: [
      pick('medium', 'You must find the domain of a formula that has a square root in its denominator.', [
        ['Plug in a few inputs and see which work', 'Samples cannot show the whole set.'],
        'Require the radicand to be strictly positive',
        ['Require the radicand to be nonnegative', 'Zero would make the denominator zero.'],
        ['Exclude only the zero of the radicand', 'Negative radicands must also go.']
      ], 'The root needs a nonnegative input and the denominator forbids zero.'),
      pick('easy', 'A table has uneven input steps, and you want to know whether a linear model fits.', [
        ['Compare output differences', 'Differences alone mislead when input steps vary.'],
        ['Check that outputs increase', 'Many nonlinear functions increase.'],
        'Compare the rates of change between successive rows',
        ['Plot only the first two rows', 'Any two points lie on a line.']
      ], 'A linear function has one rate everywhere.')
    ],
    flashCards: [
      card('What does $f(3)$ mean?', 'The output of $f$ at input $3$.'),
      card('State the vertical line test.', 'A graph is a function of $x$ when no vertical line meets it twice.'),
      card('Which inputs do formulas often exclude?', 'Zero denominators and negative radicands of even roots.'),
      card('What do $m$ and $b$ mean in $mx + b$?', 'Rate of change and value at input $0$.'),
      card('How do you evaluate a piecewise function?', 'Find the interval of the input, then apply that rule only.')
    ],
    verificationHabits: [
      habit('Domain', 'Confirm the input is allowed by both the formula and the problem constraints.'),
      habit('Dimensions', 'The slope has output units per input unit.'),
      habit('Special value', 'A linear model must reproduce both data points.')
    ],
    counterexamples: [
      counter('Every curve in the plane is the graph of a function of $x$.', 'The circle $x^2 + y^2 = 25$ contains $(3, 4)$ and $(3, -4)$.', 'A function allows one output per input.'),
      counter('Equal output differences in a table mean the function is linear.', 'Inputs $1, 2, 4$ with outputs $3, 5, 7$ have rates $2$ and $1$.', 'Input steps must be equal, or rates must be compared.')
    ]
  }, { after: 'radicals-rational-exponents' });

  add('intermediate-algebra', {
    id: 'inequalities-sign-charts',
    title: 'Inequalities & Sign Charts',
    description: 'Compound, absolute value, quadratic, and rational inequalities solved by tracking signs.',
    foundationRefs: [
      ref('beginning-algebra', 'linear-inequalities', 'Multiplying by a negative number reverses the sign.'),
      ref('intermediate-algebra', 'factoring', 'Factors show where an expression changes sign.'),
      ref('intermediate-algebra', 'rational-expressions', 'Denominators add excluded values.')
    ],
    prereqRecap: [
      term('Interval notation', '$(2, 5]$ means $2 \\lt x \\le 5$.'),
      term('Union', '$A \\cup B$ collects the numbers in either set.'),
      term('Absolute value', '$|x - a|$ is the distance from $x$ to $a$.')
    ],
    hook: puzzle('Multiplying an inequality by a variable', S`Multiplying both sides of $\frac1x \lt 1$ by $x$ yields $x \gt 1$, which misses all negative solutions such as $x = -1$. Multiplying by $x$ preserves the inequality direction only when $x \gt 0$ and reverses it when $x \lt 0$.`),
    whyExists: { html: S`<p>Tolerances, safe ranges, profit, and domains of roots all ask where an expression is positive or negative. An answer is usually a set of intervals, so you need a method that finds all of them.</p>` },
    concept: { html: S`
      <h4>Compound inequalities</h4>
      <p>"And" keeps numbers satisfying both conditions. "Or" keeps numbers satisfying at least one. In $-3 \lt 2x + 1 \le 9$, apply each step to all three parts: subtract $1$, then divide by $2$, giving $-2 \lt x \le 4$.</p>
      <h4>Absolute value as distance</h4>
      <p>For $r \gt 0$, $|x - a| \lt r$ means within $r$ of $a$: $a - r \lt x \lt a + r$. And $|x - a| \gt r$ means farther than $r$: $x \lt a - r$ or $x \gt a + r$. A distance is never negative, so $|x - 2| \lt -1$ has no solution.</p>
      <h4>Sign charts for quadratics</h4>
      <p>Solve $x^2 - 5x + 4 \lt 0$. Factor: $(x - 1)(x - 4) \lt 0$. Each factor changes sign only at its zero. So the zeros $1$ and $4$ cut the line into three intervals, and the sign is constant on each. Test one point in each: at $0$ the product is positive, at $2$ negative, at $5$ positive. The solution is $(1, 4)$.</p>
      <h4>Rational inequalities</h4>
      <p>Do not multiply by a denominator whose sign is unknown. Move everything to one side and combine into one fraction. For $\frac{3}{x-1} \gt 1$:</p>
      <p>$$\frac{3}{x - 1} - 1 = \frac{4 - x}{x - 1} \gt 0$$</p>
      <p>The critical values are $4$ (numerator zero) and $1$ (denominator zero). Testing gives a negative value left of $1$, positive between $1$ and $4$, and negative beyond $4$. The solution is $(1, 4)$.</p>
      <h4>Why testing one point is enough</h4>
      <p>A factor such as $x - 4$ is negative for every $x$ left of $4$ and positive for every $x$ right of it. Between two neighboring critical values, no factor can switch. So the sign of the whole expression is fixed there, and a single convenient number reveals it. You only need the sign, so there is no need to compute the exact value.</p>
      <h4>Endpoints and repeated factors</h4>
      <p>With $\le$ or $\ge$, include zeros of the numerator. Never include zeros of the denominator, where the expression is undefined. A squared factor does not change sign: in $(x-1)^2(x-5) \lt 0$ the sign stays negative on both sides of $1$, and $x = 1$ itself is excluded because the value there is $0$. Check such points one by one.</p>` },
    definition: { html: S`<p>The solution set of an inequality is the set of all real numbers for which both sides are defined and the statement is true.</p>` },
    formalDefinitions: [
      def('Order rules', '$a \\lt b,\\ c \\lt 0 \\Rightarrow ac \\gt bc$', 'Adding any number keeps the direction. Multiplying by a positive number keeps it, and by a negative number reverses it.'),
      def('Absolute value inequalities', '$|u| \\lt r \\iff -r \\lt u \\lt r$', 'Holds for $r \\gt 0$. Also $|u| \\gt r \\iff u \\lt -r$ or $u \\gt r$, for $r \\ge 0$.'),
      def('Critical values', '', 'For a rational expression in lowest terms, the zeros of the numerator and of the denominator. Between neighboring critical values the sign is constant. If a common factor was canceled, its zero stays excluded from the solution.'),
      def('Multiplicity rule', '$(x - c)^k$', 'For a polynomial or rational expression in lowest terms, the sign changes at $c$ when $k$ is odd and stays the same when $k$ is even.')
    ],
    examples: [
      { title: 'A projectile above a height', problem: S`Height is $h = 20t - 5t^2$ meters. For how long is $h \gt 15$?`, steps: [
        step('One side zero', S`$-5t^2 + 20t - 15 \gt 0$.`, 'A sign question needs a comparison with zero.'),
        step('Divide by -5', S`$t^2 - 4t + 3 \lt 0$.`, 'Dividing by a negative number reverses the sign.'),
        step('Factor and read', S`$(t - 1)(t - 3) \lt 0$ on $(1, 3)$.`, 'The product is negative between the roots.'),
        step('Answer', 'The height exceeds 15 m for 2 seconds.', 'The question asks for a duration.')
      ] },
      { title: 'A closed rational case', problem: S`Solve $\frac{x - 2}{x + 3} \le 0$.`, steps: [
        step('Critical values', S`$x = 2$ and $x = -3$.`, 'These are the only places the sign can change.'),
        step('Test', S`At $-4$: positive. At $0$: negative. At $3$: positive.`, 'One point decides each interval.'),
        step('Endpoints', S`Include $2$, exclude $-3$: $(-3, 2]$.`, 'At -3 the fraction is undefined.')
      ] }
    ],
    stuckGuide: stuck(['Get zero on one side.', 'Factor completely and combine fractions.', 'Mark every critical value on a number line.', 'Test one point per interval, then decide each endpoint.']),
    selfStudyGuide: study(
      'Describe the full solution set in interval notation.',
      'Zero on one side, factor, mark critical values, test, handle endpoints.',
      'An expression with no real zeros, such as x squared plus 1, keeps one sign everywhere.',
      'Sign charts rest on factoring. If a quadratic does not factor over the integers, find its zeros by the quadratic formula first.'),
    universityWalkthrough: walk([
      ['Why the sign is constant between critical values', 'Each linear factor changes sign only at its zero. Between neighboring zeros every factor keeps its sign, so the product and quotient do too.'],
      ['Why the case split for absolute value', 'The distance from a to x is below r exactly when x is in the open interval of radius r around a. The larger-than case is the rest of the line without the two endpoints.'],
      ['Multiplying by a square', S`Multiplying $\frac{3}{x-1} \gt 1$ by $(x-1)^2$ is safe for $x \ne 1$ because the square is positive. It gives $3(x-1) \gt (x-1)^2$, with the same solution $(1,4)$.`]
    ]),
    cliffhanger: next('How do translations, reflections, and scalings modify the equation and graph of a parent function?', 'precalculus', 'graph-transformations', 'Explore Graph Transformations'),
    fadedExamples: [faded('medium', S`Solve $x^2 - x - 12 \le 0$.`, [
      { given: S`Factor: $(x - 4)(x + 3) \le 0$. The product is negative between the zeros.` },
      blank('Enter the left endpoint.', -3, 'The zero of $x + 3$.', 'Set x + 3 equal to 0.'),
      blank('Enter the right endpoint.', 4, 'The zero of $x - 4$. Both ends are included.', 'Set x - 4 equal to 0.')
    ], 'The solution is a closed interval.')],
    stepBuilder: [build('medium', S`Solve $|2x + 1| \ge 7$.`, [
      S`Split: $2x + 1 \ge 7$ or $2x + 1 \le -7$.`,
      S`First case: $x \ge 3$.`,
      S`Second case: $x \le -4$.`,
      S`Solution: $(-\infty, -4] \cup [3, \infty)$.`
    ], 'Farther than 7 from zero means beyond either end.')],
    exercises: [
      mc('easy', 'Solve $-2x \\lt 6$.', [
        ['$x \\lt -3$', 'Dividing by a negative number reverses the inequality.'],
        '$x \\gt -3$',
        ['$x \\lt 3$', 'The sign of the divisor was dropped.'],
        ['$x \\gt 3$', 'Six divided by -2 is -3.']
      ], 'Divide by $-2$ and reverse the direction.', 'Test x = 0.'),
      mc('easy', 'Which inequality says "x is at most 2 units from 7"?', [
        ['$|x - 2| \\le 7$', 'The center and radius are swapped.'],
        ['$|x + 7| \\le 2$', 'This centers at -7.'],
        '$|x - 7| \\le 2$',
        ['$|x - 7| \\ge 2$', 'This means at least 2 units away.']
      ], 'Distance from $7$ is $|x - 7|$.', 'Distance is the absolute value of a difference.'),
      mc('medium', 'Solve $x^2 \\gt 9$.', [
        ['$x \\gt 3$', 'This loses the negative numbers below -3.'],
        ['$x \\gt \\pm 3$', 'This is not a set of numbers.'],
        ['$-3 \\lt x \\lt 3$', 'These have squares below 9.'],
        '$x \\lt -3$ or $x \\gt 3$'
      ], '$(x-3)(x+3) \\gt 0$ outside the zeros.', 'Test x = -5.'),
      mc('medium', 'A student solves $\\frac{x+1}{x-2} \\gt 3$ by writing $x + 1 \\gt 3(x - 2)$. What is wrong?', [
        'The sign of $x - 2$ is unknown, so the direction may need to reverse',
        ['The $3$ should multiply only $x$', 'Multiplication distributes over the whole difference.'],
        ['Fractions cannot appear in inequalities', 'They can.'],
        ['Nothing is wrong', 'x = 0 satisfies the new line but the original gives -0.5, which is not above 3.']
      ], 'The step is valid only for $x \\gt 2$.', 'What if x - 2 is negative?'),
      mc('medium', 'The solution set of $(x - 3)^2 \\le 0$ is:', [
        ['empty', 'At x = 3 the value is 0, which satisfies the statement.'],
        '$\\{3\\}$',
        ['$x \\le 3$', 'A square of a nonzero number is positive.'],
        ['all real numbers', 'At x = 0 the value is 9.']
      ], 'A square is never negative and equals $0$ only at $3$.', 'Can a square be negative?'),
      mc('hard', 'Where is $(x+2)(x-1)^2 \\gt 0$?', [
        ['$x \\gt -2$', 'At x = 1 the value is 0.'],
        ['$x \\gt 1$ only', 'Values between -2 and 1 also give positive results.'],
        '$(-2, 1) \\cup (1, \\infty)$',
        ['$(-\\infty, -2) \\cup (1, \\infty)$', 'Left of -2 the product is negative.']
      ], 'The squared factor $(x - 1)^2$ is nonnegative everywhere and vanishes at $x = 1$, so $x = 1$ is excluded from the strict inequality.', 'Treat the squared factor separately.')
    ],
    freeResponse: [
      num('easy', 'How many integers satisfy $-5 \\lt 1 - 2x \\le 7$?', 6, () => { let c = 0; for (let x = -50; x <= 50; x++) if (-5 < 1 - 2 * x && 1 - 2 * x <= 7) c++; return c; }, 'Subtract $1$ and divide by $-2$, reversing both signs: $-3 \\le x \\lt 3$.', 'What does dividing by a negative number do to each sign?'),
      num('easy', 'How many integers satisfy $|x - 5| \\lt 3$?', 5, () => { let c = 0; for (let x = -50; x <= 50; x++) if (Math.abs(x - 5) < 3) c++; return c; }, 'The set is $(2, 8)$.', 'Within 3 of 5.'),
      num('easy', 'A part must satisfy $|d - 25| \\le 0.05$ with $d$ in mm. Enter the largest allowed $d$.', 25.05, () => 25 + 0.05, '$d \\le 25.05$.', 'Center plus radius.', 1e-9),
      num('easy', 'How many real numbers satisfy $|x + 4| \\le 0$?', 1, () => { let c = 0; for (let x = -100; x <= 100; x++) if (Math.abs(x + 4) <= 0) c++; return c; }, 'A distance is never negative, and it is $0$ only at $x = -4$.', 'What values can a distance take?'),
      num('medium', 'Enter the length of the solution interval of $x^2 + 2x - 15 \\lt 0$.', 8, () => { const d = Math.sqrt(4 + 60); return (-2 + d) / 2 - (-2 - d) / 2; }, '$(x + 5)(x - 3) \\lt 0$ on $(-5, 3)$.', 'Factor first.'),
      num('medium', 'How many integers satisfy $x^2 \\le 16$?', 9, () => { let c = 0; for (let x = -20; x <= 20; x++) if (x * x <= 16) c++; return c; }, 'The set is $[-4, 4]$.', 'Include negative integers and zero.'),
      num('medium', 'How many integers satisfy $\\frac{5 - x}{x + 2} \\ge 0$?', 7, () => { let c = 0; for (let x = -50; x <= 50; x++) if (x !== -2 && (5 - x) / (x + 2) >= 0) c++; return c; }, 'The set is $(-2, 5]$, which holds $-1, 0, 1, 2, 3, 4, 5$.', 'The numerator is positive on the left of its zero.'),
      num('medium', 'Enter the smallest positive integer satisfying $\\frac{x + 1}{x - 4} \\gt 0$.', 5, () => { let x = 1; while (x === 4 || !((x + 1) / (x - 4) > 0)) x++; return x; }, 'The set is $x \\lt -1$ or $x \\gt 4$.', 'Find the critical values.'),
      num('medium', 'How many integers satisfy $\\frac{10}{x + 1} \\ge 2$?', 5, () => { let c = 0; for (let x = -50; x <= 50; x++) if (x !== -1 && 10 / (x + 1) >= 2) c++; return c; }, '$\\frac{10}{x+1} - 2 = \\frac{8 - 2x}{x + 1} \\ge 0$ on $(-1, 4]$, which holds $0, 1, 2, 3, 4$.', 'Move 2 to the left and combine.'),
      num('hard', 'The solution of $|5 - 2x| \\gt 9$ has two pieces. Enter the right endpoint of the left-hand piece.', -2, () => (5 - 9) / 2, '$5 - 2x \\gt 9$ gives $x \\lt -2$, and $5 - 2x \\lt -9$ gives $x \\gt 7$.', 'Split into two cases and watch the division by -2.'),
      num('hard', 'How many integers from $-6$ to $6$ satisfy $(x + 2)(x - 3)^2 \\le 0$?', 6, () => { let c = 0; for (let x = -6; x <= 6; x++) if ((x + 2) * (x - 3) ** 2 <= 0) c++; return c; }, 'The set is $x \\le -2$ together with the single point $3$. The integers are $-6, -5, -4, -3, -2$, and $3$.', 'Test x = 3 on its own.'),
      num('hard', 'For which largest integer $k$ does $x^2 - 6x + k \\lt 0$ have at least one real solution?', 8, () => { let k = -20; while (36 - 4 * (k + 1) > 0) k++; return k; }, 'The minimum of $x^2 - 6x + k$ is $k - 9$ at $x = 3$, so we need $k \\lt 9$.', 'Complete the square.')
    ],
    multiPart: [
      multi('hard', S`Solve $\frac{x^2 - 4}{x - 5} \ge 0$.`, [
        part('How many critical values are there?', 3, () => new Set([-2, 2, 5]).size, 'They are $-2$, $2$, and $5$.'),
        part('Enter the value of the expression at the test point $x = 0$.', 0.8, () => (0 - 4) / (0 - 5), 'It is positive, so $(-2, 2)$ belongs.', 1e-9),
        part('Enter the smallest solution.', -2, () => { let x = -10; while (!((x * x - 4) / (x - 5) >= 0)) x++; return x; }, 'The set is $[-2, 2] \\cup (5, \\infty)$.'),
        part('Check: how many integers from $-2$ to $8$ are solutions?', 8, () => { let c = 0; for (let x = -2; x <= 8; x++) if (x !== 5 && (x * x - 4) / (x - 5) >= 0) c++; return c; }, 'Five in $[-2,2]$ and $6, 7, 8$.')
      ], 'You tracked signs across a pole and two zeros.'),
      multi('medium', 'Profit in thousands of dollars is $P = -x^2 + 12x - 20$, where $x$ is hundreds of units.', [
        part('Enter the smaller break-even value of $x$.', 2, () => (12 - Math.sqrt(144 - 80)) / 2, '$x^2 - 12x + 20 = (x-2)(x-10)$.'),
        part('Enter the larger one.', 10, () => (12 + Math.sqrt(144 - 80)) / 2, 'The other factor.'),
        part('How many whole values of $x$ give a positive profit?', 7, () => { let c = 0; for (let x = 0; x <= 20; x++) if (-x * x + 12 * x - 20 > 0) c++; return c; }, 'They are $3$ through $9$.'),
        part('Check the middle: enter $P$ at $x = 6$.', 16, () => -36 + 72 - 20, 'Positive, as expected inside the interval.')
      ], 'The inequality became a business decision.')
    ],
    strategySelect: [
      pick('medium', 'Solve $\\frac{2x}{x+1} \\lt 1$.', [
        ['Multiply both sides by $x + 1$', 'The sign of x + 1 is unknown.'],
        'Subtract $1$, combine into one fraction, and use a sign chart',
        ['Cancel $x$ from top and bottom', 'x is not a factor of x + 1.'],
        ['Test only positive values', 'Solutions may be negative.']
      ], 'The combined fraction is $\\frac{x-1}{x+1} \\lt 0$, with solution $(-1, 1)$.'),
      pick('easy', 'Solve $|3x - 4| \\lt 8$.', [
        ['Solve $3x - 4 \\lt 8$ only', 'This loses the lower bound.'],
        ['Square root both sides', 'There is no square to undo.'],
        'Write $-8 \\lt 3x - 4 \\lt 8$ and solve all three parts',
        ['Write $3x - 4 \\lt -8$ or $3x - 4 \\gt 8$', 'This is the set for greater than.']
      ], 'Less than a radius means within both bounds.')
    ],
    flashCards: [
      card('When does an inequality reverse?', 'When both sides are multiplied or divided by a negative number.'),
      card('Rewrite $|u| \\lt r$ for $r \\gt 0$.', '$-r \\lt u \\lt r$.'),
      card('What are critical values?', 'Zeros of the numerator and of the denominator.'),
      card('Are denominator zeros ever included?', 'No. The expression is undefined there.'),
      card('What happens to the sign at a squared factor?', 'It does not change.')
    ],
    verificationHabits: [
      habit('Special value', 'Test one point inside and one outside your answer in the original inequality.'),
      habit('Domain', 'Exclude every zero of every original denominator.'),
      habit('Sign', 'After multiplying or dividing, ask whether the factor was negative.'),
      habit('Limiting case', 'Check the behavior for very large positive and negative x.')
    ],
    counterexamples: [
      counter('If $a \\lt b$ then $a^2 \\lt b^2$.', '$a = -3$, $b = 2$ gives $9 \\gt 4$.', 'Squaring keeps order when both numbers are nonnegative.'),
      counter('$\\frac1x \\lt 1$ is equivalent to $x \\gt 1$.', '$x = -1$ gives $-1 \\lt 1$.', 'Multiplying by $x$ preserves the direction only when $x$ is positive.')
    ]
  });
})();
