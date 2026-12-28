/* Deeper practice for foundations. */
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

  window.DeepenContent.add('foundations', {
    'set-theory': {
      freeResponse: [
        num('medium', S`In a group of $40$ students, $25$ speak Spanish and $22$ speak French. You do not know how many speak both. What is the smallest possible number who speak both?`,
          7, () => 25 + 22 - 40, S`The union cannot be larger than the whole group.`,
          S`Inclusion-exclusion needs the overlap, which is not given. The union is at most $40$, so the overlap is at least $25 + 22 - 40 = 7$. The bound is reached when every student speaks at least one of the two languages.`),
        num('hard', S`A lab tags genes with three labels. Label A marks $30$ genes, B marks $24$, C marks $20$. The overlaps are $|A \cap B| = 12$, $|A \cap C| = 9$, $|B \cap C| = 8$, and $5$ genes carry all three. How many genes carry at least one label?`,
          50, () => 30 + 24 + 20 - 12 - 9 - 8 + 5, S`Add the single sets, subtract the pairs, then repair the triple overlap.`,
          S`$30 + 24 + 20 - (12 + 9 + 8) + 5 = 50$. A gene with all three labels is counted $3$ times, removed $3$ times, so it must be added back once.`),
        num('easy', S`A device has $6$ switches, each on or off. A setting is the set of switches that are on. How many settings have at least one switch on?`,
          63, () => 2 ** 6 - 1, S`Count all subsets of the $6$ switches, then remove one.`,
          S`There are $2^6 = 64$ subsets. Only the empty set has no switch on, so the count is $63$.`)
      ],
      strategySelect: [
        pick('medium', S`You must show that two sets defined by rules, $X = (A \setminus B) \cup (A \cap B)$ and $Y = A$, are equal for all sets $A$ and $B$.`,
          [S`Test one pair of small sets`, S`Show $X \subseteq Y$ and $Y \subseteq X$ by following an arbitrary element`, S`Compare $|X|$ with $|Y|$`, S`Draw one example with $A$ and $B$ disjoint`], 1,
          S`Set equality means each side contains the other. An arbitrary element of $A$ either lies in $B$ or does not, which puts it in one of the two pieces.`,
          [S`One pair can agree by accident. It cannot cover every choice of sets.`, S`Equal sizes do not give equal sets: $\{1\}$ and $\{2\}$ both have size $1$.`, S`Disjoint sets are a special case where $A \cap B$ is empty, so half of the claim goes untested.`])
      ],
      flashCards: [
        card('define', S`What does $|A \cup B| = |A| + |B| - |A \cap B|$ correct for?`, S`Elements in both sets are counted twice by $|A| + |B|$. Subtracting the overlap counts them once.`),
        card('define', S`What is the difference between $\in$ and $\subseteq$?`, S`$x \in A$ says $x$ is an element of $A$. $B \subseteq A$ says every element of $B$ is in $A$. So $1 \in \{1,2\}$ and $\{1\} \subseteq \{1,2\}$.`),
        card('how', S`How do you prove two sets are equal?`, S`Take an arbitrary element of each side and show it belongs to the other. This proves $\subseteq$ in both directions.`)
      ],
      verificationHabits: [
        habit('Special value', S`Try $A = \emptyset$ and $A = B$. A true set identity survives both.`),
        habit('Domain', S`Name the universal set before taking a complement. The answer changes when the universe changes.`),
        habit('Sign', S`Counts of regions can never be negative. A negative region means the given numbers conflict or an overlap was subtracted twice.`)
      ],
      counterexamples: [
        counter(S`If $A \cup C = B \cup C$, then $A = B$.`, S`Take $A = \{1\}$, $B = \{2\}$, $C = \{1,2\}$. Both unions equal $\{1,2\}$, yet $A \ne B$.`, S`Union cannot be canceled like addition. The overlap with $C$ is lost.`),
        counter(S`$A \setminus B = B \setminus A$ for all sets.`, S`With $A = \{1,2\}$ and $B = \{2\}$, $A \setminus B = \{1\}$ and $B \setminus A = \emptyset$.`, S`Difference depends on order. It is symmetric only when $A = B$.`)
      ]
    },

    'number-systems': {
      freeResponse: [
        num('easy', S`Write $756$ as a product of primes. What is the exponent of $3$?`,
          3, () => { let n = 756, k = 0; while (n % 3 === 0) { n /= 3; k += 1; } return k; }, S`Divide by $3$ until it no longer goes in evenly.`,
          S`$756 = 2^2 \cdot 3^3 \cdot 7$, so the exponent of $3$ is $3$.`),
        num('medium', S`How many positive divisors does $675 = 3^3 \cdot 5^2$ have?`,
          12, () => { let c = 0; for (let d = 1; d <= 675; d += 1) if (675 % d === 0) c += 1; return c; }, S`A divisor chooses how many of each prime to keep, including zero.`,
          S`The exponent of $3$ can be $0$ to $3$, and the exponent of $5$ can be $0$ to $2$. That gives $4 \cdot 3 = 12$ divisors.`),
        num('hard', S`How many positive divisors does $12^2$ have?`,
          15, () => { let c = 0; for (let d = 1; d <= 144; d += 1) if (144 % d === 0) c += 1; return c; }, S`Factor $12^2$ into primes first. Do not square the divisor count of $12$.`,
          S`$12^2 = 2^4 \cdot 3^2$, so it has $5 \cdot 3 = 15$ divisors. Squaring the count for $12$ gives $36$, which is wrong because divisor counts do not square.`),
        num('medium', S`How many positive divisors of $360$ are odd?`,
          6, () => { let c = 0; for (let d = 1; d <= 360; d += 2) if (360 % d === 0) c += 1; return c; }, S`An odd divisor keeps no factor of $2$.`,
          S`$360 = 2^3 \cdot 3^2 \cdot 5$. Drop the power of $2$. The odd divisors come from $3^2 \cdot 5$, which gives $3 \cdot 2 = 6$.`),
        num('hard', S`One hundred lockers start closed. Pass $k$, for $k = 1, 2, \ldots, 100$, changes the state of every locker whose number is a multiple of $k$. How many lockers end open?`,
          10, () => { let open = 0; for (let n = 1; n <= 100; n += 1) { let c = 0; for (let k = 1; k <= n; k += 1) if (n % k === 0) c += 1; if (c % 2) open += 1; } return open; },
          S`Locker $n$ changes once for each divisor of $n$. Which numbers have an odd number of divisors?`,
          S`Divisors pair up as $d$ and $n/d$, so the count is odd only when $d = n/d$ happens, that is when $n$ is a square. The squares up to $100$ are $1, 4, 9, \ldots, 100$: ten lockers.`),
        num('medium', S`A gear with $84$ teeth drives a gear with $60$ teeth. Two marked teeth touch now. After how many full turns of the $84$-tooth gear do the same two teeth first touch again?`,
          5, () => { let t = 84; while (t % 60) t += 84; return t / 84; }, S`Find the least number of teeth that is a multiple of both $84$ and $60$.`,
          S`$84 = 2^2 \cdot 3 \cdot 7$ and $60 = 2^2 \cdot 3 \cdot 5$, so the least common multiple is $420$ teeth, which is $420/84 = 5$ turns.`),
        num('medium', S`What is the smallest positive integer with exactly $10$ positive divisors?`,
          48, () => { for (let n = 1; ; n += 1) { let c = 0; for (let d = 1; d <= n; d += 1) if (n % d === 0) c += 1; if (c === 10) return n; } },
          S`Ten is $5 \cdot 2$, which suggests $p^4 q$. Compare with $p^9$.`,
          S`The shapes are $p^9$ (smallest $2^9 = 512$) and $p^4 q$ (smallest $2^4 \cdot 3 = 48$). The answer is $48$.`)
      ],
      strategySelect: [
        pick('medium', S`You want the number of positive divisors of $7200$.`,
          [S`List every integer from $1$ to $7200$ and test it`, S`Factor $7200$ into primes and multiply the exponents`, S`Factor into primes, add $1$ to each exponent, and multiply`, S`Count the divisors of $72$ and of $100$ and multiply`], 2,
          S`$7200 = 2^5 \cdot 3^2 \cdot 5^2$. Each prime can appear $0$ up to its exponent times, giving $6 \cdot 3 \cdot 3 = 54$.`,
          [S`This works but takes thousands of tests and invites slips.`, S`Multiplying the bare exponents forgets the choice of using a prime zero times.`, S`$72$ and $100$ share the factor $2$, so their divisor counts cannot be multiplied.`])
      ],
      flashCards: [
        card('how', S`How do you count the positive divisors of $p^a q^b$ for distinct primes $p, q$?`, S`$(a+1)(b+1)$: choose an exponent for each prime, including zero.`),
        card('how', S`How do the greatest common divisor and least common multiple use prime exponents?`, S`The greatest common divisor takes the smaller exponent of each prime. The least common multiple takes the larger.`),
        card('why', S`Why is $1$ not counted as a prime?`, S`With $1$ allowed, factorizations would not be unique: $6 = 2 \cdot 3 = 1 \cdot 2 \cdot 3$.`)
      ],
      verificationHabits: [
        habit('Special value', S`Multiply your prime factorization back together and compare with the starting number.`),
        habit('Order of magnitude', S`Divisors come in pairs $d \cdot n/d$, so a number below $100$ cannot have dozens of them.`),
        habit('Domain', S`State which set you work in. Divisor counting uses positive integers only.`),
        habit('Failure condition', S`Before multiplying divisor counts of two factors, check that the factors share no prime.`)
      ],
      counterexamples: [
        counter(S`The sum of two irrational numbers is irrational.`, S`$\sqrt{2}$ and $-\sqrt{2}$ are irrational, and their sum is $0$.`, S`Irrational numbers are not closed under addition.`),
        counter(S`The number of divisors of $ab$ is the number of divisors of $a$ times the number for $b$.`, S`For $a = 2$, $b = 4$: $8$ has $4$ divisors, but $2 \cdot 3 = 6$.`, S`The rule needs $a$ and $b$ to share no prime factor.`)
      ]
    },

    'basic-arithmetic': {
      freeResponse: [
        num('easy', S`A hall has $260$ seats and $35\%$ of them are filled. How many seats are empty?`,
          169, () => 260 * (100 - 35) / 100, S`What percent of the seats is empty? The base is all $260$ seats.`,
          S`The empty share is $100\% - 35\% = 65\%$, and $0.65 \times 260 = 169$.`),
        num('medium', S`A club has $18$ members who cycle. They make up $24\%$ of the club. How many members does the club have?`,
          75, () => 18 * 100 / 24, S`The base is unknown: $24\%$ of it equals $18$.`,
          S`One percent is $18/24 = 0.75$ members, so $100\%$ is $75$.`),
        num('medium', S`A price of $150$ dollars rises by $20\%$, and then the new price falls by $20\%$. What is the final price in dollars?`,
          144, () => 150 * 1.2 * 0.8, S`The second percent uses the new price as its base.`,
          S`$150 \times 1.2 = 180$, then $180 \times 0.8 = 144$. The changes do not cancel because their bases differ.`),
        num('hard', S`A ticket rises from $80$ to $92$ dollars. By what percent of the new price must it fall to return to $80$? Give your answer to $1$ decimal place.`,
          13.0, () => (92 - 80) / 92 * 100, S`The drop is measured against $92$, not $80$.`,
          S`The drop is $12$ dollars and the base is $92$: $12/92 \times 100 \approx 13.0$. The rise was $12/80 = 15\%$, a different base.`, 0.05),
        num('medium', S`A prize of $64$ dollars is shared in the ratio $3:5$. How many dollars is the larger share?`,
          40, () => 64 * 5 / (3 + 5), S`The ratio splits the total into $3 + 5$ equal parts.`,
          S`Each of the $8$ parts is $8$ dollars, so the larger share is $5 \times 8 = 40$ dollars.`),
        num('hard', S`A pipe fills an empty tank in $3$ hours. A drain empties the full tank in $6$ hours. Both work at constant rates, and both are open. How many hours does it take to fill the empty tank?`,
          6, () => 1 / (1 / 3 - 1 / 6), S`Find the fraction of the tank gained in one hour.`,
          S`Each hour the pipe adds $\frac13$ of the tank and the drain removes $\frac16$, giving a net gain of $\frac16$. Filling the tank takes $6$ hours, which exceeds the $3$ hours needed by the pipe alone.`),
        num('medium', S`You mix $2$ liters of juice that is $10\%$ fruit with $3$ liters that is $30\%$ fruit. What percent of the mixture is fruit?`,
          22, () => (2 * 10 + 3 * 30) / (2 + 3), S`Track liters of fruit and liters of liquid separately.`,
          S`Fruit is $0.2 + 0.9 = 1.1$ liters in $5$ liters, which is $22\%$. Averaging $10$ and $30$ gives $20$ and ignores the unequal amounts.`),
        num('hard', S`A tray holds $500$ g of salt water that is $4\%$ salt. Water evaporates until it is $5\%$ salt. How many grams of water evaporated?`,
          100, () => 500 - (500 * 4 / 100) / (5 / 100), S`The salt stays. Find the new total mass.`,
          S`The salt is $20$ g. It is $5\%$ of the new mass, so the new mass is $400$ g and $100$ g evaporated.`)
      ],
      multiPart: [
        chain('hard', S`A shop lists a jacket at $250$ dollars. It raises the price by $12\%$, later takes $25\%$ off the raised price, and finally adds $8\%$ tax at the till.`, [
          part(S`What is the price in dollars after the $12\%$ rise?`, 280, () => 250 * 1.12, S`$250 \times 1.12 = 280$.`),
          part(S`What is the price in dollars after the $25\%$ discount?`, 210, () => 250 * 1.12 * 0.75, S`$280 \times 0.75 = 210$.`),
          part(S`What do you pay in dollars with tax?`, 226.8, () => 250 * 1.12 * 0.75 * 1.08, S`$210 \times 1.08 = 226.80$.`, 0.005),
          part(S`Check by multiplying the three factors. What single number times $250$ gives the amount paid?`, 0.9072, () => 1.12 * 0.75 * 1.08, S`$1.12 \times 0.75 \times 1.08 = 0.9072$, and $0.9072 \times 250 = 226.80$, which matches. The order of the three factors does not matter.`, 0.00005)
        ], S`Successive percent changes multiply. Adding $12 - 25 + 8 = -5$ would have given the wrong price.`)
      ],
      strategySelect: [
        pick('medium', S`Two painters can each paint a fence alone, in $4$ hours and in $12$ hours. You want the time when they work together.`,
          [S`Average the times: $8$ hours`, S`Add the times: $16$ hours`, S`Add the fractions of the fence done each hour, then take the reciprocal`, S`Subtract the times: $8$ hours`], 2,
          S`Per hour they paint $\frac14 + \frac1{12} = \frac13$ of the fence, so together they need $3$ hours.`,
          [S`A helper cannot make the job slower than the faster painter alone.`, S`Adding times describes working one after the other on two fences.`, S`A difference of times has no meaning for shared work.`])
      ],
      flashCards: [
        card('define', S`What question should you ask before using any percent?`, S`Percent of what? The base is the quantity that counts as $100\%$.`),
        card('how', S`How do successive percent changes combine?`, S`Multiply the factors. A rise of $10\%$ then a fall of $10\%$ gives $1.1 \times 0.9 = 0.99$.`),
        card('why', S`Why do work rates add, while times do not?`, S`Each worker finishes a fraction of the job per hour. Those fractions accumulate over the same hour.`)
      ],
      verificationHabits: [
        habit('Order of magnitude', S`Estimate first. $35\%$ of $240$ is a bit more than a third, so near $80$.`),
        habit('Dimensions', S`Write units beside each number. Liters of fruit divided by liters of mixture leaves a pure fraction.`),
        habit('Limiting case', S`A mixture's strength lies between the strengths of its parts. Equal parts give the plain average.`),
        habit('Sign', S`A discount makes a price smaller, so its factor is below $1$.`)
      ],
      counterexamples: [
        counter(S`A $50\%$ loss followed by a $50\%$ gain restores the original amount.`, S`$100$ becomes $50$, and $50\%$ of $50$ added back gives $75$.`, S`The second percent has a smaller base.`),
        counter(S`Adding the same number to both parts of a fraction keeps its value.`, S`$\frac12$ becomes $\frac{1+1}{2+1} = \frac23$.`, S`Only multiplying both parts by the same nonzero number keeps the value.`)
      ]
    },

    'propositional-logic': {
      freeResponse: [
        num('medium', S`A circuit lamp is on when $(p \oplus q) \oplus r$ is true, where $\oplus$ is exclusive or. In how many of the $8$ input rows is the lamp on?`,
          4, () => { let c = 0; for (let m = 0; m < 8; m += 1) c += ((m & 1) ^ ((m >> 1) & 1) ^ ((m >> 2) & 1)); return c; },
          S`Count the rows with an odd number of true inputs.`,
          S`Chained exclusive or is true when an odd number of inputs are true. One true gives $3$ rows and three true gives $1$ row, so $4$. This is the parity bit used to detect errors in stored data.`),
        num('hard', S`In how many of the $16$ truth rows for $p, q, r, s$ is $(p \to q) \wedge (q \to r) \wedge (r \to s)$ true?`,
          5, () => { let c = 0; for (let m = 0; m < 16; m += 1) { const v = [0, 1, 2, 3].map(i => (m >> i) & 1); if (v[0] <= v[1] && v[1] <= v[2] && v[2] <= v[3]) c += 1; } return c; },
          S`Once a variable is true, what are all later ones forced to be?`,
          S`A true variable forces every later one to be true. So the rows are a block of falses followed by a block of trues. The block can start at $5$ places, giving $5$ rows. A $16$-row table is not needed.`),
        num('hard', S`How many different truth tables are possible for a compound proposition of two variables $p$ and $q$?`,
          16, () => 2 ** (2 ** 2), S`There are $4$ rows, and each row can be true or false.`,
          S`Each of $4$ rows has $2$ outcomes, so there are $2^4 = 16$ tables. Named connectives such as and, or, and if-then are only some of them.`)
      ],
      strategySelect: [
        pick('easy', S`You want to show that $(p \to q) \to r$ and $p \to (q \to r)$ are not equivalent.`,
          [S`Find one assignment of truth values where they differ`, S`Show they agree when all variables are true`, S`Count the arrows in each formula`, S`Negate both formulas and stop`], 0,
          S`One row is enough. With $p$, $q$, $r$ all false, the left side is false and the right side is true.`,
          [S`Agreement in one row proves nothing about difference or equivalence.`, S`Both have two arrows. Grouping changes meaning.`, S`Negating both keeps the question the same.`])
      ],
      flashCards: [
        card('define', S`State the converse, inverse, and contrapositive of $p \to q$.`, S`Converse $q \to p$. Inverse $\neg p \to \neg q$. Contrapositive $\neg q \to \neg p$. Only the contrapositive is equivalent to the original.`),
        card('how', S`How do you negate $p \to q$?`, S`$p \wedge \neg q$. The promise is broken only when the condition holds and the result fails.`),
        card('define', S`What does "$p$ only if $q$" mean?`, S`$p \to q$. Without $q$, you cannot have $p$.`)
      ],
      verificationHabits: [
        habit('Special value', S`Test the rows with all true and all false before building the full table.`),
        habit('Domain', S`List every variable once. $n$ variables need $2^n$ rows.`),
        habit('Symmetry', S`If a formula treats $p$ and $q$ alike, swapping their columns must not change the result.`)
      ],
      counterexamples: [
        counter(S`If $p \to q$ is true, then $q \to p$ is true.`, S`Let $p$: "$n$ is a multiple of $4$" and $q$: "$n$ is even". For $n = 6$, $q$ is true and $p$ is false.`, S`A conditional does not give its converse.`),
        counter(S`$\neg(p \vee q)$ is equivalent to $\neg p \vee \neg q$.`, S`With $p$ true and $q$ false, the left side is false and the right side is true.`, S`De Morgan's law swaps "or" for "and" when the negation moves inside.`)
      ]
    },

    'quantificational-logic': {
      freeResponse: [
        num('easy', S`Let $D = \{1, 2, \ldots, 10\}$. For how many $x \in D$ is this true: for every $y \in \{2, 3\}$, $y$ does not divide $x$?`,
          3, () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(x => x % 2 && x % 3).length, S`Both values of $y$ must pass.`,
          S`A valid $x$ is divisible by neither $2$ nor $3$: $x = 1, 5, 7$. So there are $3$.`),
        num('easy', S`Let $D = \{-2, -1, 0, 1, 2\}$. For how many $x \in D$ does there exist $y \in D$ with $x + y = 2$?`,
          3, () => { const d = [-2, -1, 0, 1, 2]; return d.filter(x => d.some(y => x + y === 2)).length; }, S`The needed partner is $y = 2 - x$. Is it in $D$?`,
          S`$2 - x$ lies in $D$ only for $x = 0, 1, 2$.`),
        num('medium', S`Find the smallest positive integer $N$ such that for every integer $n \ge N$, $n^2 > 3n + 10$.`,
          6, () => { let N = 1; for (let n = 1; n < 100; n += 1) if (!(n * n > 3 * n + 10)) N = n + 1; return N; }, S`Find the last value of $n$ where the inequality fails.`,
          S`At $n = 5$ both sides equal $25$, so it fails there. For $n \ge 6$, $n^2 \ge 6n = 3n + 3n \ge 3n + 18 > 3n + 10$. So $N = 6$.`),
        num('medium', S`Let $D = \{1, 2, \ldots, 8\}$ and let $R(x, y)$ mean $y = 2x$. How many $x \in D$ make $\exists y \in D\, R(x, y)$ false?`,
          4, () => [1, 2, 3, 4, 5, 6, 7, 8].filter(x => 2 * x > 8).length, S`The partner $y = 2x$ must stay inside the domain.`,
          S`For $x = 5, 6, 7, 8$ the value $2x$ leaves $D$, so no witness exists. That gives $4$.`),
        num('medium', S`Over the domain $D = \{1, 2, \ldots, 7\}$, the statement $\forall x\, \exists y\, (y > x)$ is false. How many values of $x$ are counterexamples?`,
          1, () => { const d = [1, 2, 3, 4, 5, 6, 7]; return d.filter(x => !d.some(y => y > x)).length; }, S`The same sentence is true on the integers. What is special about a finite domain?`,
          S`Only $x = 7$ has no larger partner. A finite set has a largest element, so choosing $y = x + 1$ fails at $x = 7$.`),
        num('hard', S`Someone claims that $n^2 + n + 11$ is prime for every positive integer $n$. What is the smallest $n$ that disproves the claim?`,
          10, () => { for (let n = 1; ; n += 1) { const v = n * n + n + 11; for (let d = 2; d * d <= v; d += 1) if (v % d === 0) return n; } },
          S`Think about which $n$ forces a factor of $11$.`,
          S`The values for $n = 1$ to $9$ are all prime. At $n = 10$ the value is $100 + 10 + 11 = 121 = 11^2$. Many passing cases never prove a universal statement.`),
        num('medium', S`For the empty domain, how many of these four statements are true: $\forall x\, P(x)$, $\exists x\, P(x)$, $\forall x\, \neg P(x)$, $\exists x\, \neg P(x)$?`,
          2, () => [[].every(Boolean), [].some(Boolean), [].every(x => !x), [].some(x => !x)].filter(Boolean).length, S`A universal statement is false only when a counterexample exists.`,
          S`Both universal statements are true because no counterexample exists. Both existential statements are false because no witness exists.`),
        num('medium', S`For $f(x) = 3x$ at $a = 2$, the limit statement needs: for $\varepsilon = 0.12$ there exists $\delta > 0$ such that every $x$ with $|x - 2| < \delta$ has $|3x - 6| < 0.12$. What is the largest $\delta$ that works?`,
          0.04, () => 0.12 / 3, S`Rewrite $|3x - 6|$ as $3|x - 2|$.`,
          S`$|3x - 6| = 3|x - 2|$, so you need $3\delta \le 0.12$, giving $\delta = 0.04$. Any smaller positive $\delta$ also works, which is why the statement only asks that one exists.`, 0.0005),
        num('hard', S`Let $D = \{0, 1, 2, 3, 4, 5\}$. How many $x \in D$ satisfy $\forall y \in D\, (xy = 0)$?`,
          1, () => { const d = [0, 1, 2, 3, 4, 5]; return d.filter(x => d.every(y => x * y === 0)).length; }, S`One choice of $x$ must work for every $y$ at once.`,
          S`Only $x = 0$ works, so the count is $1$. For $x \ne 0$ the choice $y = 1$ is a counterexample.`),
        num('easy', S`A system has $8$ servers and the rule "every server has a backup". What is the smallest number of servers without a backup that makes the rule false?`,
          1, () => { let k = 0; while (Array.from({ length: 8 }, (_, i) => i >= k).every(Boolean)) k += 1; return k; }, S`Negate the universal statement.`,
          S`The negation is "some server has no backup", so a single such server is enough.`)
      ],
      strategySelect: [
        pick('medium', S`You want to disprove "There exists an integer $n$ with $n^2 = 2$".`,
          [S`Give one integer that fails`, S`Check $n = 1$ and $n = 2$ and stop`, S`Show that every integer has $n^2 \ne 2$`, S`Show that some real number satisfies it`], 2,
          S`The negation of an existence claim is universal. For $|n| \le 1$, $n^2 \le 1$, and for $|n| \ge 2$, $n^2 \ge 4$.`,
          [S`One failing integer leaves infinitely many candidates.`, S`Two checks miss all other integers unless you add an argument about size.`, S`The domain is the integers. A real solution does not count.`])
      ],
      flashCards: [
        card('define', S`What is a witness?`, S`A specific value that makes an existential statement true.`),
        card('define', S`When is a universal statement over an empty set true?`, S`Always. There is no element that could break it. This is called vacuous truth.`),
        card('define', S`In $\forall x\, \exists y$, may $y$ depend on $x$?`, S`Yes. Each $x$ may have its own $y$. In $\exists y\, \forall x$, one $y$ must serve every $x$.`)
      ],
      verificationHabits: [
        habit('Domain', S`Write the domain first. The same sentence can be true on the integers and false on a finite set.`),
        habit('Special value', S`Test the boundary elements: smallest, largest, and zero.`),
        habit('Failure condition', S`State what a counterexample looks like before you search for one.`),
        habit('Limiting case', S`Ask what the statement says when the domain has one element or none.`)
      ],
      counterexamples: [
        counter(S`If $\forall x\, \exists y\, R(x, y)$, then $\exists y\, \forall x\, R(x, y)$.`, S`On the integers let $R(x, y)$ mean $y = x + 1$. Each $x$ has a partner, but no single $y$ equals $x + 1$ for both $x = 0$ and $x = 1$.`, S`The order of unlike quantifiers matters.`),
        counter(S`If $\exists x\, P(x)$ and $\exists x\, Q(x)$, then $\exists x\, (P(x) \wedge Q(x))$.`, S`On the integers some number is even (take $2$) and some is odd (take $3$), but none is both.`, S`The two witnesses can be different elements.`)
      ]
    },

    'proof-techniques': {
      freeResponse: [
        num('easy', S`In an induction proof of $1 + 2 + \cdots + n = \frac{n(n+1)}{2}$, you step from $n = 20$ to $n = 21$. What number do you add to both sides?`,
          21, () => (21 * 22) / 2 - (20 * 21) / 2, S`Compare the two left sides.`,
          S`The new left side has one extra term, $21$. Then $210 + 21 = 231 = \frac{21 \cdot 22}{2}$.`),
        num('easy', S`The sum of the odd numbers $2a+1$ and $2b+1$ equals $2m$. For $a = 7$ and $b = 12$, what is $m$?`,
          20, () => 7 + 12 + 1, S`Factor $2$ out of the sum.`,
          S`$(2a+1) + (2b+1) = 2(a+b+1)$, so $m = 20$. The formula shows the sum of any two odd numbers is even.`),
        num('medium', S`A proof by cases checks $n^2$ for even $n$ and odd $n$. How many different remainders can a perfect square leave when divided by $4$?`,
          2, () => new Set([0, 1, 2, 3].map(n => (n * n) % 4)).size, S`Write $n = 2k$ and $n = 2k+1$.`,
          S`$(2k)^2 = 4k^2$ leaves $0$, and $(2k+1)^2 = 4(k^2+k) + 1$ leaves $1$. So there are $2$, and no square ends in remainder $2$ or $3$.`),
        num('medium', S`Let $n! = 1 \cdot 2 \cdot 3 \cdots n$. Find the smallest positive integer $n_0$ such that $n! > 3^n$ holds for every integer $n \ge n_0$.`,
          7, () => { let start = 1, factorial = 1; for (let n = 1; n < 20; n += 1) { factorial *= n; if (!(factorial > 3 ** n)) start = n + 1; } return start; }, S`Test values until the inequality first holds. Then ask what each side is multiplied by in the next step.`,
          S`At $n = 6$, $720 < 729$, so it fails. At $n = 7$, $5040 > 2187$. Each later step multiplies the left side by $n + 1 \ge 8$ and the right side by $3$, so it stays true. The induction base is $7$.`),
        num('hard', S`Euclid's argument builds $N = 2 \cdot 3 \cdot 5 \cdot 7 \cdot 11 \cdot 13 + 1$. What is the smallest prime factor of $N$?`,
          59, () => { const N = 2 * 3 * 5 * 7 * 11 * 13 + 1; let d = 2; while (N % d) d += 1; return d; }, S`$N$ need not be prime. Test primes larger than $13$.`,
          S`$N = 30031 = 59 \cdot 509$. The proof only says that some prime outside the list divides $N$, never that $N$ is prime.`),
        num('hard', S`Is $2^p - 1$ prime whenever $p$ is prime? Give the smallest prime $p$ that breaks the pattern.`,
          11, () => { const prime = v => { for (let d = 2; d * d <= v; d += 1) if (v % d === 0) return false; return v > 1; }; let p = 2; while (!prime(p) || prime(2 ** p - 1)) p += 1; return p; },
          S`Test $p = 2, 3, 5, 7$, and keep going.`,
          S`$p = 2, 3, 5, 7$ give primes, but $2^{11} - 1 = 2047 = 23 \cdot 89$.`),
        num('medium', S`A drawer holds socks in $4$ colors, with at least $3$ of each color. How many socks must you take, without looking, to be sure of $3$ of one color?`,
          9, () => 4 * (3 - 1) + 1, S`Count the maximum number of socks you can draw with at most $2$ of each color, then add $1$.`,
          S`You can take $8$ socks with $2$ of each color. The ninth forces a third. This is the pigeonhole principle.`),
        num('hard', S`Two opposite corner squares are cut from an $8 \times 8$ chessboard. By how much do the counts of the two colors differ?`,
          2, () => { let black = 0, white = 0; for (let r = 0; r < 8; r += 1) for (let c = 0; c < 8; c += 1) { if ((r === 0 && c === 0) || (r === 7 && c === 7)) continue; if ((r + c) % 2) black += 1; else white += 1; } return Math.abs(black - white); },
          S`What color are two opposite corners?`,
          S`Opposite corners share a color, leaving $32$ of one and $30$ of the other. Each domino covers one of each, so $31$ dominoes cannot tile the board.`),
        num('medium', S`What is the largest integer that divides $n(n+1)(n+2)$ for every positive integer $n$?`,
          6, () => { const gcd = (a, b) => b ? gcd(b, a % b) : a; let g = 0; for (let n = 1; n <= 20; n += 1) g = gcd(g, n * (n + 1) * (n + 2)); return g; },
          S`Test $n = 1$, then explain why that value always divides.`,
          S`At $n = 1$ the product is $6$, so nothing larger can work. Three consecutive integers contain a multiple of $3$ and at least one even number, so $6$ always divides.`),
        num('medium', S`A proof shows that the first $n$ odd numbers sum to $n^2$. Use it to find $41 + 43 + 45 + \cdots + 79$.`,
          1200, () => { let sum = 0; for (let k = 41; k <= 79; k += 2) sum += k; return sum; }, S`Which odd numbers must you remove from $1 + 3 + \cdots + 79$?`,
          S`The odd numbers up to $79$ are the first $40$, with sum $40^2 = 1600$. Those up to $39$ are the first $20$, with sum $20^2 = 400$. The difference is $1200$.`)
      ],
      multiPart: [
        chain('medium', S`You will prove by induction that $5$ divides $6^n - 1$ for every positive integer $n$.`, [
          part(S`Base case: what is $6^1 - 1$?`, 5, () => 6 - 1, S`It equals $5$, which $5$ divides.`),
          part(S`Step: write $6^{k+1} - 1 = c\,(6^k - 1) + 5$. What is $c$?`, 6, () => (6 ** 3 - 1 - 5) / (6 ** 2 - 1), S`$6^{k+1} - 1 = 6 \cdot 6^k - 1 = 6(6^k - 1) + 5$. Both terms are multiples of $5$ when $6^k - 1$ is.`),
          part(S`Check the result: what is $(6^4 - 1) \div 5$?`, 259, () => (6 ** 4 - 1) / 5, S`$1295 \div 5 = 259$, a whole number, as the proof requires.`)
        ], S`The base case starts the chain and the step passes it from each $n$ to the next.`)
      ],
      strategySelect: [
        pick('hard', S`You want to prove: if $3n + 2$ is odd, then $n$ is odd, for integers $n$.`,
          [S`Check $n = 1, 3, 5$`, S`Prove the contrapositive: if $n$ is even, then $3n + 2$ is even`, S`Prove the converse: if $n$ is odd, then $3n + 2$ is odd`, S`Induct on the number $3n + 2$`], 1,
          S`With $n = 2k$, $3n + 2 = 2(3k + 1)$ is even. The contrapositive starts from a form you can use directly.`,
          [S`Examples cannot cover every integer.`, S`The converse is true here, but it is a different statement.`, S`The claim has no natural step from one odd value to the next, and $n$ can be negative.`])
      ],
      flashCards: [
        card('define', S`What is a proof by contradiction?`, S`Assume the statement is false and derive something impossible.`),
        card('define', S`When do cases help, and what must they satisfy?`, S`They help when objects split into types. The cases must cover everything.`),
        card('define', S`What does one counterexample do?`, S`It disproves a universal statement completely. Examples prove one only when they cover every element of a finite domain.`)
      ],
      verificationHabits: [
        habit('Special value', S`Test the claim at the smallest case before proving it. A false claim often fails there.`),
        habit('Domain', S`Say which numbers the claim covers. Negative integers and zero break many positive-integer facts.`),
        habit('Failure condition', S`Mark where the proof uses each hypothesis. An unused hypothesis is a warning.`),
        habit('Symmetry', S`If the roles of two numbers are symmetric, "without loss of generality" reduces the number of cases by half. Verify that the hypothesis is unchanged when the two variables are swapped.`)
      ],
      counterexamples: [
        counter(S`If $n^2$ is divisible by $4$, then $n$ is divisible by $4$.`, S`$n = 2$ gives $n^2 = 4$, but $4$ does not divide $2$.`, S`The implication $d \mid n^2 \Rightarrow d \mid n$ holds when $d$ is prime and fails for composite divisors such as $4$.`),
        counter(S`An inductive step alone proves a statement.`, S`"$n = n + 1$" passes the step: if $k = k+1$, then $k+1 = k+2$. It is false for every $k$.`, S`Without a base case, the chain never starts.`)
      ]
    },

    'relations-equivalence': {
      exercises: [
        mc('medium', S`On positive integers, say $a \sim b$ when $a$ and $b$ share a prime factor. Which property fails for the numbers $2, 6, 3$?`,
          [S`Symmetry`, S`Transitivity`, S`No property fails`, S`Only closure`], 1, S`Check $2 \sim 6$, $6 \sim 3$, and then $2$ with $3$.`,
          S`$2 \sim 6$ and $6 \sim 3$, but $2$ and $3$ share no prime. Transitivity fails.`,
          [S`Sharing a factor does not depend on order, so symmetry holds.`, S`The three numbers give a clear failure.`, S`Closure is not one of the three equivalence properties.`]),
        mc('easy', S`On positive integers, "$a$ divides $b$" is not an equivalence relation. Which property fails?`,
          [S`Reflexivity`, S`Transitivity`, S`Symmetry`, S`All three`], 2, S`Compare $2$ divides $6$ with $6$ divides $2$.`,
          S`$2$ divides $6$ but $6$ does not divide $2$.`,
          [S`Every number divides itself.`, S`If $a$ divides $b$ and $b$ divides $c$, then $a$ divides $c$.`, S`Two of the three properties hold.`]),
        mc('hard', S`A relation on $\{1,2,3\}$ is symmetric and transitive, and it contains no pair at all. Which statement is correct?`,
          [S`It is an equivalence relation`, S`It fails symmetry`, S`It fails transitivity`, S`It fails only reflexivity`], 3, S`Symmetry and transitivity are conditional statements. Reflexivity demands pairs.`,
          S`The empty relation is vacuously symmetric and transitive, but $(1,1)$ is missing.`,
          [S`Reflexivity requires $(1,1)$, $(2,2)$, and $(3,3)$.`, S`With no pair, there is nothing that could break symmetry.`, S`With no chain of pairs, there is nothing that could break transitivity.`])
      ],
      freeResponse: [
        num('medium', S`An equivalence relation on $\{1,\ldots,6\}$ has classes $\{1,2,3\}$, $\{4,5\}$, and $\{6\}$. How many ordered pairs does the relation contain?`,
          14, () => 3 * 3 + 2 * 2 + 1, S`Every element of a class is related to every element of that class, including itself.`,
          S`A class of size $k$ gives $k^2$ ordered pairs: $9 + 4 + 1 = 14$.`),
        num('hard', S`How many different equivalence relations exist on the set $\{a, b, c\}$?`,
          5, () => { const pairs = [[0, 1], [0, 2], [1, 2]]; let c = 0; for (let m = 0; m < 8; m += 1) { if (pairs.filter((_, i) => (m >> i) & 1).length !== 2) c += 1; } return c; },
          S`Count the ways to partition the set instead.`,
          S`Each relation is a partition: one block ($1$ way), a block of two and a block of one ($3$ ways), or three single blocks ($1$ way). Total $5$.`),
        num('easy', S`Integers are related when they differ by a multiple of $7$. Which number from $0$ to $6$ lies in the class of $-30$?`,
          5, () => ((-30 % 7) + 7) % 7, S`Add $7$ repeatedly until you reach a number from $0$ to $6$.`,
          S`$-30 + 5 \cdot 7 = 5$, so $-30$ is in the class of $5$. Dropping the minus sign would give the class of $30$, which is $2$.`),
        num('easy', S`On the set $\{0, 1, \ldots, 29\}$, relate numbers with the same remainder after division by $4$. How many elements are in the class of $1$?`,
          8, () => Array.from({ length: 30 }, (_, i) => i).filter(i => i % 4 === 1).length, S`List $1, 5, 9, \ldots$ up to $29$.`,
          S`The class is $\{1, 5, 9, 13, 17, 21, 25, 29\}$, with $8$ elements.`),
        num('medium', S`A relation on $\{1,2,3\}$ contains $(1,1)$, $(2,2)$, $(3,3)$, $(1,2)$, and $(2,3)$. What is the smallest number of pairs you must add to make it an equivalence relation?`,
          4, () => 9 - 5, S`Symmetry and transitivity will connect all three elements.`,
          S`$1$, $2$, and $3$ become one class, which needs all $9$ pairs. You add $(2,1)$, $(3,2)$, $(1,3)$, and $(3,1)$.`),
        num('hard', S`How many reflexive relations exist on a set with $3$ elements?`,
          64, () => 2 ** (3 * 3 - 3), S`Of the $9$ ordered pairs, which are forced?`,
          S`The $3$ diagonal pairs are forced. Each of the other $6$ is free, giving $2^6 = 64$.`),
        num('easy', S`Hours on a $12$-hour clock are numbers that agree up to multiples of $12$. It is $9$ o'clock. What hour does the clock show $100$ hours later?`,
          1, () => (9 + 100) % 12 || 12, S`Reduce $109$ by multiples of $12$.`,
          S`$109 = 9 \cdot 12 + 1$, so the clock shows $1$. Equivalence classes turn a long count into a short one.`),
        num('hard', S`Fractions $\frac{a}{b}$ and $\frac{c}{d}$ are equivalent when $ad = bc$. Among all fractions with $a, b \in \{1,2,3,4\}$, how many equivalence classes are there?`,
          11, () => { const s = new Set(); for (let a = 1; a <= 4; a += 1) for (let b = 1; b <= 4; b += 1) s.add((a / b).toFixed(9)); return s.size; },
          S`Each class is one rational number. Count distinct values.`,
          S`The $16$ fractions give the values $1, 2, 3, 4, \frac12, \frac32, \frac13, \frac23, \frac43, \frac14, \frac34$: eleven classes.`),
        num('medium', S`Relate two-digit numbers, $10$ to $99$, when they have the same digit sum. How many equivalence classes are there?`,
          18, () => new Set(Array.from({ length: 90 }, (_, i) => { const n = i + 10; return Math.floor(n / 10) + (n % 10); })).size, S`Find the smallest and largest digit sums.`,
          S`The sums run from $1$ (for $10$) to $18$ (for $99$), and each value occurs, so there are $18$ classes.`),
        num('medium', S`Relate integers from $-3$ to $3$ when their squares are equal. How many classes are there?`,
          4, () => new Set([-3, -2, -1, 0, 1, 2, 3].map(x => x * x)).size, S`Pair each number with its negative.`,
          S`The classes are $\{0\}$, $\{\pm1\}$, $\{\pm2\}$, $\{\pm3\}$: four classes, and one of them is smaller than the rest.`)
      ],
      multiPart: [
        chain('hard', S`On $\{1, 2, \ldots, 12\}$, relate two numbers when they have the same number of positive divisors.`, [
          part(S`How many equivalence classes are there?`, 5, () => new Set(Array.from({ length: 12 }, (_, i) => Array.from({ length: i + 1 }, (_, j) => j + 1).filter(d => (i + 1) % d === 0).length)).size, S`The divisor counts that occur are $1, 2, 3, 4, 6$.`),
          part(S`How many elements are in the largest class?`, 5, () => [2, 3, 5, 7, 11].length, S`The primes $\{2,3,5,7,11\}$ all have two divisors.`),
          part(S`How many ordered pairs are in the relation?`, 40, () => 1 + 25 + 4 + 9 + 1, S`The class sizes are $1, 5, 2, 3, 1$, so there are $1 + 25 + 4 + 9 + 1 = 40$ pairs.`),
          part(S`Check: what do the class sizes add up to?`, 12, () => 1 + 5 + 2 + 3 + 1, S`They add to $12$, so the classes cover the set once each.`)
        ], S`"Has the same value of a function" always gives an equivalence relation. The classes group inputs by output.`)
      ],
      strategySelect: [
        pick('easy', S`You must show that "has the same last digit as" is an equivalence relation on integers written in base ten.`,
          [S`Check three pairs of numbers`, S`Write the relation as equality of last digits $f(a) = f(b)$, which inherits reflexivity, symmetry, and transitivity from equality`, S`Show only that it is symmetric`, S`Count the classes and stop`], 1,
          S`Any relation of the form $f(a) = f(b)$ inherits all three properties from equality.`,
          [S`Three pairs do not cover all integers.`, S`All three properties are required.`, S`Counting classes assumes the relation is already an equivalence.`])
      ],
      flashCards: [
        card('define', S`What is an equivalence class $[a]$?`, S`The set of all elements related to $a$.`),
        card('define', S`What is a partition of a set?`, S`A collection of non-empty, pairwise disjoint subsets whose union is the whole set.`),
        card('why', S`Why is every relation of the form $f(a) = f(b)$ an equivalence relation?`, S`Equality of the outputs is reflexive, symmetric, and transitive.`)
      ],
      verificationHabits: [
        habit('Symmetry', S`Swap $a$ and $b$ in the rule. If the sentence changes meaning, test a specific pair.`),
        habit('Special value', S`Test reflexivity on zero. The rule $ab > 0$ relates every nonzero number to itself and fails there.`),
        habit('Conservation', S`The class sizes must add to the size of the whole set.`),
        habit('Failure condition', S`For transitivity, choose $a$ and $c$ far apart and ask whether a chain can link them.`)
      ],
      counterexamples: [
        counter(S`A symmetric and transitive relation is always reflexive.`, S`On $\{1,2\}$, the relation $\{(1,1)\}$ is symmetric and transitive, but $(2,2)$ is missing.`, S`The conclusion follows only if every element is related to something. Here $2$ is related to nothing.`),
        counter(S`The rule $ab > 0$ is an equivalence relation on the integers.`, S`$0 \cdot 0 = 0$ is not positive, so $0$ is not related to itself.`, S`State the set. On the nonzero integers the rule does work.`)
      ]
    }
  });
})();
