/* Card lessons for the module "foundations". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('foundations', topicId, spec);

  /* ============================================================ */
  register('set-theory', {
    objective: S`Combine two sets with union, intersection, difference, and complement, and count the result without counting anyone twice.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'paint',
        title: 'Paint two circles',
        body: S`Here are twelve numbered dots and two circles. Each circle collects some of the dots. Press a region to paint it, and press again to clear it.`,
        figure: { widget: 'reasoning.set-regions', params: { mask: 0 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'union' }, prompt: S`Paint every dot that is in $A$, in $B$, or in both.` },
        reveal: S`You painted all three regions of the two circles. Mathematicians call this the union of $A$ and $B$. A dot in both circles belongs to it once.`
      },
      {
        type: 'predict', id: 'count-first',
        title: 'Count before you add',
        body: S`Circle $A$ holds five dots: $1$ to $5$. Circle $B$ also holds five: $4$ to $8$.`,
        question: 'How many dots are in at least one of the circles?',
        figure: { widget: 'reasoning.set-regions', params: { mask: 0 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: '8', correct: true, feedback: S`Dots $4$ and $5$ sit in both circles, so $5 + 5$ counts each of them twice.` },
            { text: '10', feedback: S`$5 + 5$ counts dots $4$ and $5$ once for $A$ and again for $B$. There are only two of them.` },
            { text: '2', feedback: S`Two is the number of dots that lie in both circles at once. The question asks for at least one.` }
          ]
        },
        then: { set: { mask: 14 }, animate: 'glide' },
        reveal: S`The painted dots are $1$ to $8$. Adding the circle sizes overshoots by exactly the dots they share: $5 + 5 - 2 = 8$.`
      },
      {
        type: 'idea', id: 'words',
        title: 'Two little words',
        body: S`<p>A <strong>set</strong> is a collection of distinct things, called its elements.</p><p>The <strong>union</strong> $A \cup B$ holds everything in $A$ <em>or</em> $B$, both included.</p><p>The <strong>intersection</strong> $A \cap B$ holds what is in $A$ <em>and</em> $B$. It is painted here: dots $4$ and $5$.</p>`,
        figure: { widget: 'reasoning.set-regions', params: { mask: 8 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'only-a',
        title: 'Take B away from A',
        body: S`The <strong>difference</strong> $A \setminus B$ holds the elements of $A$ that are not in $B$. Right now the whole union is painted.`,
        figure: { widget: 'reasoning.set-regions', params: { mask: 14 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'difference' }, prompt: S`Leave only $A \setminus B$ painted.` },
        hint: S`Start from circle $A$. Which of its two regions also lies inside $B$?`,
        reveal: S`$A \setminus B = \{1, 2, 3\}$. The shared dots $4$ and $5$ are in $B$, so they leave.`
      },
      {
        type: 'check', id: 'order-matters',
        title: 'Swap the letters',
        body: S`Here $A = \{1,2,3,4,5\}$ and $B = \{4,5,6,7,8\}$.`,
        question: S`Which set is $B \setminus A$?`,
        figure: { widget: 'reasoning.set-regions', params: { mask: 0 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\{6,7,8\}$`, correct: true, feedback: S`Start in $B$ and remove whatever $A$ also holds.` },
            { text: S`$\{1,2,3\}$`, feedback: S`That is $A \setminus B$. The set written first is the one you start from.` },
            { text: S`$\{4,5\}$`, feedback: S`Those two dots are in both sets, so removing $A$ takes them out of $B$.` },
            { text: S`$\{1,2,3,6,7,8\}$`, feedback: S`That keeps the unshared dots of both sets. $B \setminus A$ keeps only those from $B$.` }
          ]
        },
        reveal: S`Union and intersection ignore order. Difference does not. $A \setminus B$ and $B \setminus A$ never share an element, so they are equal only when both are empty, which means $A = B$.`
      },
      {
        type: 'check', id: 'wheels',
        title: 'Count the riders',
        body: S`In a building, $18$ people own a bicycle and $11$ own a scooter. Of these, $7$ own both.`,
        question: 'How many own at least one of the two?',
        answer: {
          kind: 'number', accept: [22], tolerance: 0,
          verify: () => 18 + 11 - 7,
          feedback: {
            29: S`$18 + 11$ counts the $7$ owners of both twice. Take them out once.`,
            15: S`You removed the $7$ twice. After adding, each of them is counted two times, so remove one copy.`,
            36: S`The $7$ are already inside both $18$ and $11$. They do not need to be added.`
          }
        },
        hint: 'Who was counted in both lists?',
        reveal: S`$18 + 11 - 7 = 22$. Draw two circles: $11$ own only a bicycle, $7$ both, and $4$ only a scooter.`
      },
      {
        type: 'check', id: 'formula',
        title: 'Build the counting rule',
        body: S`Two bars ask "how many?": $|A|$ is the number of elements of $A$.`,
        question: 'Fill in the rule that counts a union.',
        answer: {
          kind: 'slots',
          template: S`$|A \cup B| = {0} + {1} - {2}$`,
          tiles: [S`$|A|$`, S`$|B|$`, S`$|A \cap B|$`, S`$|A \setminus B|$`],
          solution: [S`$|A|$`, S`$|B|$`, S`$|A \cap B|$`],
          also: [[S`$|B|$`, S`$|A|$`, S`$|A \cap B|$`]],
          feedback: {
            [S`2:$|A \setminus B|$`]: S`The elements only in $A$ were counted once, which is right. Take out the ones that were counted twice.`,
            [S`0:$|A \cap B|$`]: S`Start with the two full circles. The shared part is the correction at the end.`,
            [S`0:$|A \setminus B|$`]: S`That would work with $|B|$ and no correction. This rule starts from both full sizes.`,
            [S`1:$|A \setminus B|$`]: S`$A \setminus B$ leaves the shared part out. This rule adds the two full sizes first.`
          }
        },
        hint: 'Add the two sizes. Then correct for what was counted twice.',
        reveal: S`Adding both sizes counts the shared elements twice, so one copy is taken away. The rule holds for any two finite sets. When nothing is shared, the last term is $0$.`
      },
      {
        type: 'define', id: 'definition',
        title: 'Complement',
        term: 'Complement',
        symbol: S`$A^c = U \setminus A$`,
        statement: S`Given a universal set $U$ and a subset $A$ of it, the complement $A^c$ holds every element of $U$ that is not in $A$.`,
        hypotheses: ['A universal set $U$ has been named.', '$A$ is contained in $U$.'],
        body: S`Here $U$ is all twelve dots. The painted part is $A^c$, including the dots only in $B$.`,
        figure: { widget: 'reasoning.set-regions', params: { mask: 5 }, controls: [], readout: false }
      },
      {
        type: 'derive', id: 'de-morgan',
        title: 'Outside both circles',
        body: S`The painted region is $(A \cup B)^c$. Show that it equals $A^c \cap B^c$.`,
        figure: { widget: 'reasoning.set-regions', params: { mask: 1 }, controls: [], readout: true, locked: true },
        steps: [
          { text: S`Take any element $x$ of $U$ that is in $(A \cup B)^c$.`, why: 'To compare two sets, follow one arbitrary element.' },
          { ask: S`What does that say about $x$ and $A \cup B$?`, text: S`$x$ is not in $A \cup B$.`, why: 'That is the meaning of complement.' },
          { ask: S`If $x$ is not in "A or B", where is it not?`, text: S`$x$ is not in $A$, and $x$ is not in $B$.`, why: S`Being in either one would put $x$ in the union.` },
          { text: S`So $x$ is in $A^c \cap B^c$.`, why: S`It lies in both complements.` },
          { text: S`Each step reads backward too, so $(A \cup B)^c = A^c \cap B^c$.`, why: 'Two sets are equal when they have exactly the same elements.' }
        ]
      },
      {
        type: 'counterexample', id: 'cancel',
        title: 'Cancel the C',
        claim: S`If $A \cup C = B \cup C$, then $A = B$.`,
        body: S`Take $A = \{1\}$, $B = \{2\}$, and $C = \{1, 2\}$. Both unions equal $\{1,2\}$, yet $A \ne B$.`,
        question: S`Why can you not remove $C$ from both sides?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`The union forgets which elements came from $A$.`, correct: true, feedback: S`Anything already in $C$ is absorbed, whether or not $A$ had it.` },
            { text: S`$A$ and $B$ have the same size.`, feedback: S`They do here, and they are still different sets. Sets are compared by their elements.` },
            { text: S`$C$ is larger than $A$.`, feedback: S`A large $C$ does no harm when it shares nothing with $A$ or $B$. Here $C$ covers everything in which $A$ and $B$ differ.` }
          ]
        },
        reveal: S`Both sides become $\{1,2\}$ because $C$ already holds everything. The information about which of $1$ and $2$ was in $A$ is gone.`,
        drops: S`The claim needs one more condition: $C$ shares no element with $A$ or $B$. Then taking $C$ away from both unions leaves $A$ and $B$.`
      },
      {
        type: 'check', id: 'playlist',
        title: 'Filter a playlist',
        body: S`In a music library, $J$ is the set of jazz songs and $L$ is the set of live recordings. You want every song that is neither jazz nor live.`,
        question: 'Which filter finds exactly those songs?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Not jazz, and not live', correct: true, feedback: S`This is $J^c \cap L^c$: outside both circles at once.` },
            { text: 'Not jazz, or not live', feedback: S`A live rock song is not jazz, so it slips through. One failed test is enough for an "or".` },
            { text: 'Anything except live jazz', feedback: S`This removes only the overlap $J \cap L$. A studio jazz song still gets in.` },
            { text: 'Jazz, or live', feedback: S`This collects the union, which is exactly what you want to avoid. Take everything outside it.` }
          ]
        },
        hint: 'Test each filter with a live rock song.',
        reveal: S`"Neither, nor" is $(J \cup L)^c = J^c \cap L^c$, the rule you just proved. Search filters, spreadsheets, and program code all use it.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read $\cup$, $\cap$, and $\setminus$ as "or", "and", and "but not".`,
          S`Count a union with $|A| + |B| - |A \cap B|$.`,
          'Check a set identity by following one arbitrary element through it.'
        ]
      }
    ]
  });

  /* ============================================================ */
  register('number-systems', {
    objective: S`Sort numbers into natural, integer, rational, and real, and show why $\sqrt{2}$ is not a fraction.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'below-zero',
        title: 'Walk below zero',
        body: S`You start at $2$ on the number line and take one jump. Drag the end of the jump until you land on $-3$.`,
        figure: { widget: 'numbers.line-jumps', params: { start: 2, jump: 3, jumps: 1, fixStart: true }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'minus-three' }, prompt: S`Land on $-3$.` },
        reveal: S`The jump is $-5$: five steps to the left. To write $2 - 5$, you need numbers below zero.`
      },
      {
        type: 'check', id: 'new-numbers',
        title: 'What forced new numbers?',
        body: S`The counting numbers $1, 2, 3, \dots$ are called the <strong>natural numbers</strong>. Some books include $0$; here they start at $1$.`,
        question: 'Which calculation has no answer among them?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$3 - 5$`, correct: true, feedback: S`Going five steps left from $3$ ends at $-2$, which is no counting number.` },
            { text: S`$3 + 5$`, feedback: S`Adding counting numbers always gives a counting number: here, $8$.` },
            { text: S`$3 \times 5$`, feedback: S`$15$ is a counting number. Multiplying never leaves the set.` },
            { text: S`$15 \div 5$`, feedback: S`$15 \div 5 = 3$. Some divisions stay inside, though others such as $1 \div 2$ do not.` }
          ]
        },
        reveal: S`Adding zero and the negatives gives the <strong>integers</strong>, where every subtraction has an answer.`
      },
      {
        type: 'idea', id: 'ladder',
        title: 'A ladder of sets',
        body: S`<p><strong>Natural</strong> $\mathbb{N}$: counting. <strong>Integers</strong> $\mathbb{Z}$: subtraction always works. <strong>Rationals</strong> $\mathbb{Q}$: fractions, so division by a nonzero number always works. <strong>Reals</strong> $\mathbb{R}$: every point on the line.</p><p>$$\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R}$$</p><p>Each set sits inside the next.</p>`
      },
      {
        type: 'check', id: 'squeeze',
        title: 'Squeeze one in',
        body: S`Between $6.28$ and $6.29$ there seems to be no room. Each lower ruler magnifies one step of the ruler above ten times. The four markers together set one number.`,
        figure: { widget: 'numbers.place-zoom', params: { value: 3.142, levels: 4 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'between-hundredths' }, prompt: S`Make the number larger than $6.28$ and smaller than $6.29$.` },
        hint: 'Work from the top: set the first marker to 6, the next to 6.2, and the next to 6.28. Then move the lowest one.',
        reveal: S`Something like $6.285$ fits. Between any two different rationals there is another, such as their average. So there is no "next" fraction.`
      },
      {
        type: 'check', id: 'sort',
        title: 'Which are fractions?',
        body: S`A number is <strong>rational</strong> when it equals $\frac{p}{q}$ for integers $p$ and $q$ with $q \ne 0$. The square root $\sqrt{2}$ is the positive number whose square is $2$.`,
        question: 'Pick every rational number.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$0.75$`, correct: true, feedback: S`It equals $\frac{3}{4}$.` },
            { text: S`$-4$`, correct: true, feedback: S`It equals $\frac{-4}{1}$, so every integer is rational.` },
            { text: S`$0.333\ldots$`, correct: true, feedback: S`It equals $\frac{1}{3}$. A repeating decimal is a fraction.` },
            { text: S`$\sqrt{9}$`, correct: true, feedback: S`It equals $3$. A root sign does not make a number irrational.` },
            { text: S`$\sqrt{2}$`, feedback: S`No fraction squares to $2$. The next card shows why.` }
          ]
        },
        hint: 'Try to write each one as a ratio of two integers.',
        reveal: S`The first four are all fractions in disguise. $\sqrt{2}$ is real and not rational. Such numbers are called <strong>irrational</strong>.`
      },
      {
        type: 'check', id: 'root-two',
        title: 'No fraction squares to 2',
        body: S`Suppose some fraction did, and take it in lowest terms.`,
        question: 'Put the argument in order.',
        answer: {
          kind: 'order',
          items: [
            S`Suppose $\sqrt{2} = \frac{p}{q}$ for whole numbers $p$ and $q$ sharing no factor above $1$.`,
            S`Squaring gives $p^2 = 2q^2$, so $p^2$ is even and therefore $p$ is even.`,
            S`Write $p = 2k$. Then $4k^2 = 2q^2$, so $q^2 = 2k^2$.`,
            S`So $q$ is even as well.`,
            S`Both are even, which contradicts lowest terms. So $\sqrt{2}$ is irrational.`
          ],
          feedback: {
            0: S`Start by assuming the thing you want to rule out.`,
            1: S`Square the assumed equation before you replace $p$.`,
            2: S`Now that $p$ is even, write it as twice a whole number.`,
            3: S`The new equation says something about $q$. State it.`
          }
        },
        reveal: S`An odd number has an odd square, so an even square forces an even number. Every fraction can be reduced to lowest terms, so the assumption covers all fractions. It leads to a contradiction, so no fraction works.`
      },
      {
        type: 'define', id: 'rational',
        title: 'Rational numbers',
        term: 'Rational number',
        symbol: S`$\mathbb{Q}$`,
        statement: S`A real number $x$ is rational when $x = \frac{p}{q}$ for some integers $p$ and $q$ with $q \ne 0$.`,
        hypotheses: ['$p$ and $q$ are integers.', S`$q \ne 0$, so that $p \div q$ exists.`],
        body: S`The markers show $1.414$, a rational number close to $\sqrt{2}$. Rationals come as close as you like, and none equals it.`,
        figure: { widget: 'numbers.place-zoom', params: { value: 1.414, levels: 4 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'counterexample', id: 'closed',
        title: 'Irrational times irrational',
        claim: S`The product of two irrational numbers is irrational.`,
        body: S`A set is <strong>closed</strong> under an operation when the result never leaves the set. Take $\sqrt{2}$, which is irrational, and multiply it by itself.`,
        question: S`What is $\sqrt{2} \times \sqrt{2}$?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => Math.round(Math.sqrt(2) * Math.sqrt(2) * 1e9) / 1e9,
          feedback: {
            4: S`$\sqrt{2}$ is the number whose square is $2$. Squaring it returns $2$, not $4$.`,
            1: S`$\sqrt{2} \times \sqrt{2}$ undoes the square root and leaves the number under it.`
          }
        },
        reveal: S`The product is $2 = \frac{2}{1}$, which is rational. So the irrationals are not closed under multiplication. Other products stay irrational: $\sqrt{2} \times \sqrt{3} = \sqrt{6}$.`,
        drops: 'The claim becomes true when one factor is a nonzero rational and the other is irrational. Two irrational factors give no such promise.'
      },
      {
        type: 'check', id: 'split-product',
        title: 'Multiply in your head',
        body: S`The reals obey the <strong>distributive law</strong> $a(b - c) = ab - ac$. To find $7 \times 18$, start from a rectangle that is a little too wide, then take a strip away.`,
        question: 'Fill in the split.',
        figure: { widget: 'numbers.area-product', params: { a: 20, b: 7, splitA: 18, splitB: 7, areas: false }, controls: [], readout: false, locked: true },
        then: { set: { areas: true } },
        answer: {
          kind: 'slots',
          template: S`$7 \times 18 = 7 \times {0} - 7 \times {1}$`,
          tiles: ['20', '2', '18', '8'],
          solution: ['20', '2'],
          feedback: {
            '0:18': S`Writing $18$ again changes nothing. Pick a round number close to it.`,
            '1:8': S`$20 - 8 = 12$. The two numbers must rebuild $18$.`
          }
        },
        reveal: S`$140 - 14 = 126$. The law lets you trade one hard product for two easy ones.`
      },
      {
        type: 'predict', id: 'gap',
        title: 'Distance across zero',
        body: S`The night was $-6$ degrees, and the afternoon is $9$ degrees. The <strong>absolute value</strong> $|a - b|$ is the distance between $a$ and $b$ on the line. The figure shows the part from $-6$ to $0$.`,
        question: S`What is $|-6 - 9|$?`,
        figure: { widget: 'numbers.line-jumps', params: { mode: 'distance', start: -6, jump: 6 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$15$`, correct: true, feedback: S`Six degrees up to zero, then nine more.` },
            { text: S`$3$`, feedback: S`$9 - 6$ would fit a night at $+6$. Count from $-6$ to $0$, then from $0$ to $9$.` },
            { text: S`$-15$`, feedback: S`$-6 - 9$ is $-15$. The bars then give its distance from zero, which is never negative.` },
            { text: S`$-3$`, feedback: S`That is $6 - 9$. The night was at $-6$, and a distance is never negative.` }
          ]
        },
        then: { set: { jump: 15 }, animate: 'glide' },
        reveal: S`$|-6 - 9| = |-15| = 15$. The order does not matter: $|9 - (-6)| = 15$ too.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Place a number in $\mathbb{N}$, $\mathbb{Z}$, $\mathbb{Q}$, or $\mathbb{R}$.`,
          S`Prove that $\sqrt{2}$ is irrational by assuming it is a fraction.`,
          S`Measure the gap between two numbers with $|a - b|$.`
        ]
      }
    ]
  });

  /* ============================================================ */
  register('basic-arithmetic', {
    objective: S`Explain why fractions need equal pieces before they add, why multiplication comes before addition, and why you cannot divide by zero.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'match',
        title: 'Recut two bars',
        body: S`One bar shows $\frac{1}{2}$ and the other $\frac{1}{3}$. Their pieces differ in size. Cut pieces further until both bars are made of equal-sized pieces.`,
        figure: { widget: 'numbers.fraction-bars', params: { n1: 1, d1: 2, n2: 1, d2: 3 }, controls: ['cut1', 'cut2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'aligned' }, prompt: 'Make all pieces the same size.' },
        reveal: S`Cutting changes how many pieces there are. The shaded amount stays the same. With sixths, the bars show $\frac{3}{6}$ and $\frac{2}{6}$.`
      },
      {
        type: 'predict', id: 'add-them',
        title: 'Now add them',
        body: S`Both bars are cut into sixths.`,
        question: S`What is $\frac{1}{2} + \frac{1}{3}$?`,
        figure: { widget: 'numbers.fraction-bars', params: { n1: 1, d1: 2, n2: 1, d2: 3, cut1: 3, cut2: 2 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\frac{5}{6}$`, correct: true, feedback: S`Three sixths and two sixths make five sixths.` },
            { text: S`$\frac{2}{5}$`, feedback: S`Adding tops and bottoms gives less than $\frac12$ alone. A sum of two positive amounts must be bigger than each.` },
            { text: S`$\frac{1}{5}$`, feedback: S`Adding only the bottoms makes a tiny piece. The sum must be larger than $\frac12$.` },
            { text: S`$\frac{5}{12}$`, feedback: S`The pieces are sixths. Counting five of them does not change their size to twelfths.` }
          ]
        },
        then: { set: { add: true }, animate: 'glide' },
        reveal: S`Once the pieces match, you count them: $3 + 2 = 5$ pieces, each a sixth.`
      },
      {
        type: 'check', id: 'thirds-quarters',
        title: 'Your turn to match',
        body: S`A jug holds $\frac{2}{3}$ liter of juice. You pour in $\frac{1}{4}$ liter more.`,
        question: 'How many liters are in the jug now? Give a fraction.',
        answer: {
          kind: 'number', accept: ['11/12'], tolerance: 0.001, unit: 'liter',
          verify: () => 2 / 3 + 1 / 4,
          feedback: {
            '3/7': S`Adding tops and bottoms gives less than the $\frac23$ you started with. First cut into equal pieces.`,
            '3/12': S`The denominator is right, but each numerator must be scaled: $\frac23 = \frac{8}{12}$ and $\frac14 = \frac{3}{12}$.`
          }
        },
        hint: 'Which number of pieces can both thirds and quarters be cut into?',
        reveal: S`$\frac{8}{12} + \frac{3}{12} = \frac{11}{12}$.`
      },
      {
        type: 'discover', id: 'area',
        title: 'A product is a rectangle',
        body: S`This rectangle is $14$ by $12$, so $14 \times 12$ is its area. Drag the two split lines until one corner piece is $10$ by $10$.`,
        figure: { widget: 'numbers.area-product', params: { a: 14, b: 12, splitA: 7, splitB: 5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'ten-by-ten' }, prompt: S`Cut a $10$ by $10$ block.` },
        reveal: S`The four pieces are $100$, $40$, $20$, and $8$, so $14 \times 12 = 168$. Long multiplication adds these same pieces.`
      },
      {
        type: 'check', id: 'order',
        title: 'Which first?',
        question: S`What is $18 - 6 \div 3 \times 2$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: '14', correct: true, feedback: S`$6 \div 3 = 2$, then $2 \times 2 = 4$, then $18 - 4 = 14$.` },
            { text: '8', feedback: S`You subtracted first. Division and multiplication bind tighter than subtraction.` },
            { text: '17', feedback: S`You multiplied $3 \times 2$ before dividing. Division and multiplication rank equally, so go left to right.` },
            { text: '22', feedback: S`The first sign is a minus. Its amount is taken away from $18$.` }
          ]
        },
        hint: 'Do division and multiplication from left to right, then subtract.',
        reveal: S`The order is an agreement, so that one line of symbols has one value: brackets, powers, then $\times$ and $\div$ from left to right, then $+$ and $-$ from left to right.`
      },
      {
        type: 'define', id: 'division',
        title: 'What division means',
        term: 'Quotient',
        symbol: S`$a \div b$`,
        statement: S`For numbers $a$ and $b$ with $b \ne 0$, the quotient $a \div b$ is the one number $q$ with $q \times b = a$.`,
        hypotheses: ['$a$ and $b$ are real numbers.', S`$b \ne 0$.`],
        body: S`So $12 \div 4 = 3$ because $3 \times 4 = 12$. Every division can be checked by multiplying back.`
      },
      {
        type: 'counterexample', id: 'by-zero',
        title: 'Divide by zero',
        claim: S`Every number can be divided by zero, if you choose the right answer.`,
        body: S`To find $6 \div 0$ you need a number $q$ with $q \times 0 = 6$.`,
        question: 'Which statement explains the trouble?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`Every $q$ gives $q \times 0 = 0$, never $6$.`, correct: true, feedback: S`No candidate works, so there is no quotient.` },
            { text: 'The answer is too large to write down.', feedback: S`A large number times $0$ is still $0$. Size does not help.` },
            { text: S`The answer is $0$.`, feedback: S`Check it in the definition: $0 \times 0 = 0$, not $6$.` }
          ]
        },
        reveal: S`Any $q$ times $0$ is $0$, so no $q$ gives $6$. Division by zero is left undefined.`,
        drops: S`Without $b \ne 0$ there may be no $q$, or, for $0 \div 0$, every number is a $q$. Either way, no single answer exists.`
      },
      {
        type: 'discover', id: 'fit',
        title: 'How many fit?',
        body: S`The top bar shows $\frac34$ of a loaf. The bottom bar shows one portion, $\frac38$ of a loaf. To count portions, cut the bars into pieces of one size.`,
        figure: { widget: 'numbers.fraction-bars', params: { n1: 3, d1: 4, n2: 3, d2: 8 }, controls: ['cut1', 'cut2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'aligned' }, prompt: 'Make all pieces the same size.' },
        reveal: S`The top bar holds $6$ eighths, and a portion takes $3$. So $\frac34 \div \frac38 = 6 \div 3 = 2$ portions. Dividing by a fraction asks how many of it fit.`
      },
      {
        type: 'derive', id: 'flip',
        title: 'Why flip and multiply',
        body: S`Why is $a \div \frac{c}{d} = a \times \frac{d}{c}$, with $c$ and $d$ nonzero?`,
        steps: [
          { text: S`By definition, $q = a \div \frac{c}{d}$ means $q \times \frac{c}{d} = a$.`, why: 'Division is defined by the multiplication that undoes it.' },
          { ask: S`What number turns $\frac{c}{d}$ into $1$?`, tex: S`\frac{c}{d} \times \frac{d}{c} = 1`, why: S`Both $c$ and $d$ are nonzero, so $\frac{d}{c}$ exists.` },
          { tex: S`q \times \frac{c}{d} \times \frac{d}{c} = a \times \frac{d}{c}`, why: 'Multiply both sides by the same number.' },
          { ask: 'Simplify the left side.', tex: S`q = a \times \frac{d}{c}`, why: S`The two fractions make $1$, which leaves $q$ alone.` }
        ]
      },
      {
        type: 'check', id: 'laps',
        title: 'Count the laps',
        body: S`A running loop is $\frac{2}{5}$ of a kilometer long. You want to run $6$ kilometers.`,
        question: 'Fill in the calculation.',
        answer: {
          kind: 'slots',
          template: S`$6 \div \frac{ 2 }{ 5 } = 6 \times \frac{ {0} }{ {1} }$`,
          tiles: ['5', '2', '6', '10'],
          solution: ['5', '2'],
          feedback: {
            '0:2': S`Flip the divisor: the $5$ goes on top. Laps shorter than a kilometer mean more than $6$ of them.`,
            '0:6': S`The $6$ already stands in front. Only the loop length flips.`,
            '0:10': S`Keep the digits of the loop length, $2$ and $5$, and swap their places.`,
            '1:10': S`Keep the digits of the loop length, $2$ and $5$, and swap their places.`
          }
        },
        reveal: S`$6 \times \frac{5}{2} = 15$ laps. Dividing a positive number by a number between $0$ and $1$ gives a larger result, because many small pieces fit.`
      },
      {
        type: 'check', id: 'estimate',
        title: 'Estimate before you compute',
        body: S`A theater sells $812$ tickets, and about $49\%$ of them are sold online. The bar marks half.`,
        question: 'About how many tickets are sold online?',
        figure: { widget: 'numbers.percent-bar', params: { mode: 'of', base: 812, p: 50, ask: true }, controls: [], readout: false, locked: true },
        then: { set: { p: 49, ask: false } },
        answer: { kind: 'estimate', min: 0, max: 812, step: 1, value: 398, tolerance: 25, unit: 'tickets', verify: () => 0.49 * 812 },
        reveal: S`$49\%$ is just under half, and half of $812$ is $406$. Taking away $1\%$, about $8$, leaves about $398$. An estimate like this catches a slipped decimal point.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Add fractions by first cutting both into equal pieces.',
          'Read a line of operations in the agreed order.',
          S`Explain division as undoing multiplication, including why $\div 0$ has no answer.`
        ]
      }
    ]
  });

  /* ============================================================ */
  register('factors-primes-divisibility', {
    objective: S`Find the factors of a number, recognise primes, and compute the greatest common divisor by cutting squares.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'rows',
        title: 'Line up twelve dots',
        body: S`Arrange $12$ dots in equal rows. Drag the knob under the dots to change the row length. Leftover dots change color.`,
        figure: { widget: 'numbers.prime-rectangles', params: { n: 12, cols: 5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'all-rectangles' }, prompt: 'Find every row length that leaves no dot over.' },
        reveal: S`The row lengths are $1, 2, 3, 4, 6, 12$. They are the <strong>factors</strong> of $12$, and they come in pairs: $2 \times 6$, $3 \times 4$, $1 \times 12$.`
      },
      {
        type: 'predict', id: 'thirteen',
        title: 'Add one dot',
        body: S`Now there are $13$ dots.`,
        question: 'How many row lengths will leave no dot over?',
        figure: { widget: 'numbers.prime-rectangles', params: { n: 13, cols: 5 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Two', correct: true, feedback: S`One long row and one tall column.` },
            { text: 'One', feedback: S`A single row of $13$ works, and so does a column, with rows of length $1$.` },
            { text: 'More than two', feedback: S`Test $2$ through $12$: each leaves dots over.` }
          ]
        },
        then: { set: { cols: 13 }, animate: 'glide' },
        reveal: S`A number above $1$ with exactly two factors, $1$ and itself, is <strong>prime</strong>. So $13$ is prime.`
      },
      {
        type: 'idea', id: 'prime',
        title: 'Primes are the atoms',
        body: S`<p>A whole number above $1$ that is not prime is <strong>composite</strong>. Every composite number breaks into primes, in only one way apart from order:</p><p>$$360 = 2 \times 2 \times 2 \times 3 \times 3 \times 5$$</p><p>For short, write $360 = 2^3 \cdot 3^2 \cdot 5$. The dot means "times", and the small $3$ says that there are three twos.</p><p>The number $1$ is neither prime nor composite. It has only one factor.</p>`
      },
      {
        type: 'check', id: 'spot',
        title: 'Spot the primes',
        question: 'Which of these are prime? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: '29', correct: true, feedback: S`No prime up to $5$ divides $29$, and $7^2$ already exceeds it.` },
            { text: '61', correct: true, feedback: S`$2, 3, 5, 7$ all fail, and $11^2$ exceeds $61$.` },
            { text: '51', feedback: S`The digit sum of $51$ is $6$, so $3$ divides it: $3 \times 17$.` },
            { text: '57', feedback: S`$57 = 3 \times 19$. Its digit sum $12$ reveals the factor $3$.` },
            { text: '1', feedback: S`$1$ has one factor. A prime needs exactly two.` }
          ]
        },
        hint: S`You only need to test primes whose square is at most the number.`,
        reveal: S`If $n = a \times b$, the smaller factor is at most $\sqrt{n}$. When it is above $1$, each of its prime factors is at most $\sqrt{n}$ too. So testing primes up to $\sqrt{n}$ is enough.`
      },
      {
        type: 'discover', id: 'squares',
        title: 'Cut the largest square',
        body: S`This rectangle is cut into the largest squares that fit, again and again, until nothing remains. Drag its corner and watch the smallest square.`,
        figure: { widget: 'numbers.euclid-tiles', params: { a: 21, b: 15 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'six' }, prompt: S`Make a rectangle with unequal sides whose smallest square has side $6$.` },
        hint: S`Try two multiples of $6$ that share nothing larger, such as $12$ and $18$.`,
        reveal: S`The smallest square tiles the whole rectangle, so its side divides both lengths. It is the <strong>greatest common divisor</strong>, written $\gcd$.`
      },
      {
        type: 'derive', id: 'why',
        title: 'Why cutting works',
        body: S`Squares of side $d$ tile an $a \times b$ rectangle when $d$ divides both sides. Let $a > b$ be positive whole numbers.`,
        steps: [
          { text: S`Suppose $d$ divides $a$ and $b$, so $a = dm$ and $b = dn$.`, why: 'This is what "divides" means.' },
          { ask: S`What about $a - b$?`, tex: S`a - b = d(m - n)`, why: S`So $d$ divides $a - b$ too.` },
          { text: S`Suppose instead $d$ divides $b$ and $a - b$. Then it divides their sum, $a$.`, why: 'Adding two multiples of $d$ gives a multiple of $d$.' },
          { ask: 'What does that say about the two pairs?', tex: S`\gcd(a, b) = \gcd(a - b, b)`, why: 'Both pairs share exactly the same divisors.' },
          { text: S`Repeat until the two sides are equal. That length is the gcd.`, why: 'The sides are positive whole numbers that shrink, so the process stops.' }
        ]
      },
      {
        type: 'check', id: 'gcd-number',
        title: 'Cut it in your head',
        question: S`What is $\gcd(84, 36)$?`,
        answer: {
          kind: 'number', accept: [12], tolerance: 0,
          verify: () => { let a = 84, b = 36; while (b) [a, b] = [b, a % b]; return a; },
          feedback: {
            4: S`$4$ divides both, and a larger number also does. Dividing by $4$ leaves $21$ and $9$, which still share a factor.`,
            6: S`$6$ divides both, and a larger number also does. Follow the cuts to the end: $84 = 2 \cdot 36 + 12$.`,
            48: S`$48 = 84 - 36$ is one cut. Keep going with $48$ and $36$.`
          }
        },
        hint: S`Take $36$ out of $84$ as many times as you can, and keep the remainder.`,
        reveal: S`$84 = 2 \cdot 36 + 12$ and $36 = 3 \cdot 12$. The last nonzero remainder is $12$.`
      },
      {
        type: 'define', id: 'divides',
        title: 'What "divides" means',
        term: 'Divides',
        symbol: S`$a \mid b$`,
        statement: S`For integers $a$ and $b$ with $a \ne 0$, we write $a \mid b$ when $b = ak$ for some integer $k$.`,
        hypotheses: [S`$a$, $b$, and $k$ are integers.`, S`$a \ne 0$.`],
        body: S`So $4 \mid 12$, because $12 = 4 \cdot 3$. Also $a \mid 0$ for every $a \ne 0$, because $0 = a \cdot 0$. The blue tiles in the figure are all the positive divisors of $12$.`,
        figure: { widget: 'numbers.divisor-lattice', params: { mode: 'one', p: 2, q: 3, a: 2, b: 1 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'check', id: 'lcm',
        title: 'Two blinking lamps',
        body: S`One lamp blinks every $8$ seconds, another every $12$. They have just blinked together. The next shared blink comes after the <strong>least common multiple</strong>.`,
        question: 'Build it from the gcd.',
        answer: {
          kind: 'slots',
          template: S`$\operatorname{lcm}(8, 12) = \dfrac{8 \times 12}{ {0} } = {1}$`,
          tiles: ['4', '24', '96', '2'],
          solution: ['4', '24'],
          feedback: {
            '0:2': S`$2$ is a common divisor, and a larger one exists.`,
            '1:96': S`$96$ is the plain product, which counts the shared factor twice.`
          }
        },
        hint: S`First find $\gcd(8, 12)$.`,
        reveal: S`$\gcd = 4$, so they blink together after $\frac{96}{4} = 24$ seconds.`
      },
      {
        type: 'counterexample', id: 'composite',
        title: 'Primes are special',
        claim: S`If $a$ divides $bc$, then $a$ divides $b$ or $a$ divides $c$.`,
        body: S`Take $a = 6$, $b = 4$, $c = 9$. Then $bc = 36$.`,
        question: 'What goes wrong?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$6$ divides $36$ but neither $4$ nor $9$.`, correct: true, feedback: S`The factor $2$ comes from $4$ and the factor $3$ from $9$.` },
            { text: S`$6$ does not divide $36$.`, feedback: S`$36 = 6 \times 6$, so it does.` },
            { text: S`$4 \times 9$ is not $36$.`, feedback: S`It is. The product is fine; look at $4$ and $9$ one at a time.` }
          ]
        },
        reveal: S`$6 = 2 \times 3$ can take one piece from each factor. A prime cannot be split, so for prime $a$ the claim holds.`,
        drops: S`The hypothesis "$a$ is prime" is needed.`
      },
      {
        type: 'predict', id: 'weekday',
        title: 'Days on a wheel',
        body: S`Weekdays go round a wheel with $7$ marks. Mark $0$ is Monday, and after $7$ days you are back there. A library book is due $31$ days after a Monday.`,
        question: 'On which weekday is it due?',
        figure: { widget: 'numbers.clock', params: { m: 7, a: 7, sum: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Thursday', correct: true, feedback: S`$31 = 4 \cdot 7 + 3$, so move three days on from Monday.` },
            { text: 'Wednesday', feedback: S`That counts Monday as day one. One day after Monday is Tuesday, so three days after is Thursday.` },
            { text: 'Monday', feedback: S`That would need $31$ to be a multiple of $7$. It is $3$ past $28$.` },
            { text: 'Friday', feedback: S`Friday is four days after Monday. Four is the number of whole weeks; the days left over are $31 - 28$.` }
          ]
        },
        then: { set: { a: 31 }, animate: 'glide' },
        hint: 'Whole weeks change nothing.',
        reveal: S`Only the remainder matters: $31$ leaves $3$ on division by $7$, written $31 \bmod 7 = 3$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Test whether a number is prime by checking primes up to its square root.`,
          'Find a gcd by cutting off squares until the remainder is zero.',
          S`Get the lcm from $\frac{ab}{\gcd(a,b)}$.`
        ]
      }
    ]
  });

  /* ============================================================ */
  register('ratios-percents-rates', {
    objective: S`Keep a ratio when amounts change, turn a percent change into a multiplier, and find an average rate from totals.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'taste',
        title: 'Keep the same taste',
        body: S`A drink recipe uses $2$ cups of syrup to $3$ cups of water. Your mix has $5$ cups of syrup and $4$ of water. Change the amounts until a bigger batch tastes like the recipe.`,
        figure: { widget: 'algebra.ratio-mixer', params: { ta: 2, tb: 3, a: 5, b: 4 }, readout: true },
        answer: { kind: 'manipulate', goal: { named: 'same-taste' }, prompt: 'Make a bigger batch with the same taste.' },
        reveal: S`Any batch with syrup and water in the ratio $2 : 3$ works, such as $4$ and $6$. Both amounts were multiplied by the same number.`
      },
      {
        type: 'predict', id: 'up-down',
        title: 'Up, then down',
        body: S`A jacket costs $80$ dollars. Its price rises by $25\%$ and then falls by $25\%$.`,
        question: 'Where does the price end?',
        figure: { widget: 'numbers.percent-bar', params: { mode: 'change', base: 80, p1: 0, p2: 0 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Below 80 dollars', correct: true, feedback: S`The fall is $25\%$ of $100$, which is more than the $20$ that was added.` },
            { text: 'Exactly 80 dollars', feedback: S`The two percents refer to different bases: $80$ for the rise, $100$ for the fall.` },
            { text: 'Above 80 dollars', feedback: S`The fall is taken from the larger price, so it removes more than the rise added.` }
          ]
        },
        then: { set: { p1: 25, p2: -25 }, animate: 'glide' },
        reveal: S`$80 \to 100 \to 75$. A percent is always a percent <em>of something</em>.`
      },
      {
        type: 'idea', id: 'multiplier',
        title: 'Turn percents into factors',
        body: S`<p>$p$ percent means $p$ out of each $100$. So $p\%$ of $B$ is $\frac{p}{100}B$.</p><p>A rise of $25\%$ multiplies by $1.25$. A fall of $25\%$ multiplies by $0.75$.</p><p>The two changes give $80 \times 1.25 \times 0.75 = 75$.</p>`,
        figure: { widget: 'numbers.percent-bar', params: { mode: 'change', base: 80, p1: 25, p2: -25 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'back',
        title: 'Find the way back',
        body: S`The price rose $25\%$. The lower knob sets the second change. Drag it until the jacket costs $80$ dollars again.`,
        figure: { widget: 'numbers.percent-bar', params: { mode: 'change', base: 80, p1: 25, p2: -25 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'back' }, prompt: 'Return the price to its start.' },
        hint: S`What fraction of $100$ must you remove to reach $80$?`,
        reveal: S`A fall of $20\%$ works, since $1.25 \times 0.8 = 1$. Undoing a rise needs a smaller percent.`
      },
      {
        type: 'check', id: 'stacked',
        title: 'Two discounts',
        body: S`A $200$ dollar tent is reduced by $30\%$. At the till, a further $10\%$ comes off the reduced price.`,
        question: 'How many dollars do you pay?',
        answer: {
          kind: 'number', accept: [126], tolerance: 0, unit: 'USD',
          verify: () => 200 * 70 * 90 / 10000,
          feedback: {
            120: S`Adding the percents assumes both use the original price. The second acts on $140$.`,
            140: S`That is after the first discount only. Take $10\%$ more off.`,
            74: S`That is the amount saved. The question asks what you pay.`
          }
        },
        hint: S`Multiply by $0.7$, then by $0.9$.`,
        reveal: S`$200 \times 0.7 \times 0.9 = 126$. Together the two discounts take $37\%$.`
      },
      {
        type: 'define', id: 'change',
        title: 'Percent change',
        term: 'Percent change',
        symbol: S`$\dfrac{\text{new} - \text{old}}{\text{old}} \times 100$`,
        statement: S`The percent change from an old value to a new one is new minus old, divided by the old value, times $100$.`,
        hypotheses: ['The old value is positive.', 'Both values use the same unit.'],
        body: S`From $80$ to $100$ is $+25\%$. Back to $80$ is $-20\%$: the same gap, on a larger base.`,
        figure: { widget: 'numbers.percent-bar', params: { mode: 'change', base: 80, p1: 25, p2: -20 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'check', id: 'part-whole',
        title: 'Name the whole',
        body: S`Paint is mixed from red and white in the ratio $3 : 5$.`,
        question: 'What fraction of the mixture is red?',
        answer: {
          kind: 'slots',
          template: S`$\text{red share} = \dfrac{ {0} }{ {1} }$`,
          tiles: ['3', '5', '8', '2'],
          solution: ['3', '8'],
          feedback: {
            '1:5': S`$\frac35$ compares red with white. The mixture holds $3 + 5$ parts.`,
            '1:2': S`$2$ is $5 - 3$, the difference. The whole is the sum of the parts.`
          }
        },
        hint: 'Count all the parts in one batch.',
        reveal: S`One batch has $8$ parts, and $3$ are red. A ratio compares part with part; a fraction compares part with whole.`
      },
      {
        type: 'derive', id: 'cross',
        title: 'Why cross-multiplying works',
        body: S`Two ratios are equal: $\frac{a}{b} = \frac{c}{d}$, with $b, d \ne 0$.`,
        figure: { widget: 'algebra.ratio-mixer', params: { ta: 2, tb: 3, a: 4, b: 6 }, controls: [], readout: false, locked: true },
        steps: [
          { text: S`Multiply both sides by $bd$, which clears both denominators.`, why: S`$bd$ is not zero, so the equation stays equivalent.` },
          { tex: S`\frac{a}{b} \cdot bd = \frac{c}{d} \cdot bd`, why: 'The same operation on both sides.' },
          { ask: 'Cancel on each side.', tex: S`ad = cb`, why: S`On the left $b$ cancels, and on the right $d$ cancels.` },
          { ask: S`Test it on the two drinks, $4 : 6$ and $2 : 3$.`, text: S`$\frac{4}{6} = \frac{2}{3}$, and $4 \cdot 3 = 6 \cdot 2 = 12$.`, why: 'Equal products mean equal taste.' }
        ]
      },
      {
        type: 'counterexample', id: 'speed',
        title: 'Average the speeds?',
        claim: S`If you ride two equal distances, your average speed is the average of the two speeds.`,
        body: S`You ride $12$ km uphill at $8$ km/h and the same $12$ km back at $24$ km/h.`,
        question: 'What is the average speed for the round trip, in km/h?',
        answer: {
          kind: 'number', accept: [12], tolerance: 0, unit: 'km/h',
          verify: () => 24 / (12 / 8 + 12 / 24),
          feedback: {
            16: S`$16$ weighs both speeds equally. You spend three times as long at the slow one. Divide total distance by total time.`
          }
        },
        hint: 'Find the time for each leg first.',
        reveal: S`The legs take $1.5$ h and $0.5$ h, so $24$ km in $2$ h is $12$ km/h.`,
        drops: S`A plain average of speeds needs equal <em>times</em>. Equal distances are not enough.`
      },
      {
        type: 'check', id: 'compound',
        title: 'Growth on growth',
        body: S`You put $1000$ dollars in an account that pays $7\%$ interest each year and keep every bit of interest in it.`,
        question: 'About how much is there after ten years?',
        answer: { kind: 'estimate', min: 1000, max: 3000, step: 1, value: 1967, tolerance: 120, unit: 'USD', verify: () => 1000 * Math.pow(1.07, 10) },
        reveal: S`$1000 \times 1.07^{10} \approx 1967$. Adding $70$ ten times gives only $1700$, because interest also earns interest. This model ignores fees and taxes.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Scale a ratio by multiplying both amounts by the same number.',
          'Chain percent changes by multiplying their factors.',
          'Compute an average rate as total amount over total time.'
        ]
      }
    ]
  });

  /* ============================================================ */
  register('propositional-logic', {
    objective: S`Judge when an "if, then" statement is false, and rewrite it in equivalent forms.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'lamp',
        title: 'Turn off the lamp',
        body: S`This circuit stands for "if $P$ then $Q$". The lamp shines when that sentence is true. Flip the switches. The table keeps your results, with T for true and F for false.`,
        figure: { widget: 'reasoning.implication-switch', params: { p: true, q: true }, readout: false },
        answer: { kind: 'manipulate', goal: { named: 'broken' }, prompt: 'Make the lamp go dark.' },
        reveal: S`Only one setting darkens it: $P$ true and $Q$ false. The sentence promised $Q$ whenever $P$ holds, and this breaks the promise.`
      },
      {
        type: 'predict', id: 'vacuous',
        title: 'When nothing happens',
        body: S`"If it rains ($P$), I carry an umbrella ($Q$)." The figure shows yesterday, with rain and an umbrella. Today is dry, and I carry none.`,
        question: 'Is the sentence true on this dry day?',
        figure: { widget: 'reasoning.implication-switch', params: { p: true, q: true }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'True', correct: true, feedback: S`I broke no promise: the promise only covers rainy days.` },
            { text: 'False', feedback: S`To show it false you need a rainy day without an umbrella.` },
            { text: 'Neither, it was not tested', feedback: S`That is a fair thought about people. In logic each statement gets one of two values, and an unbroken promise counts as true.` }
          ]
        },
        then: { set: { p: false, q: false }, animate: 'glide' },
        reveal: S`When $P$ is false, "if $P$ then $Q$" is true. It is called <em>vacuously</em> true.`
      },
      {
        type: 'idea', id: 'connectives',
        title: 'Three connectors',
        body: S`<p>A <strong>proposition</strong> is a sentence that is true or false.</p><p>$\neg P$ means "not $P$". $P \wedge Q$ means "$P$ and $Q$". $P \vee Q$ means "$P$ or $Q$", and it is true when at least one holds, including both.</p><p>$P \to Q$ is the lamp you just played with.</p>`
      },
      {
        type: 'check', id: 'or',
        title: 'Or, in logic',
        body: S`Let $P$: "$6$ is even" and $Q$: "$6$ is divisible by $3$".`,
        question: S`What is $P \vee Q$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'True', correct: true, feedback: S`Both parts hold, and "or" allows both.` },
            { text: 'False, because both are true', feedback: S`That is "exactly one of them", a different connective. Logical "or" includes the case of both.` }
          ]
        },
        reveal: S`Everyday "soup or salad" often means one of them. In mathematics "or" includes both unless you say otherwise.`
      },
      {
        type: 'check', id: 'cards',
        title: 'Turn the right cards',
        body: S`Each card has a letter on one side and a number on the other. The rule: "if the letter is a vowel, the number is even". You see E, K, 4, and 7.`,
        question: 'Which cards must you turn to test the rule?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'E', correct: true, feedback: S`A vowel with an odd back would break the rule.` },
            { text: '7', correct: true, feedback: S`A vowel behind an odd number would break the rule.` },
            { text: 'K', feedback: S`K is not a vowel, so the rule says nothing about its back.` },
            { text: '4', feedback: S`Whatever is behind $4$, the number is already even. Nothing can break the rule.` }
          ]
        },
        hint: 'Only a vowel with an odd number breaks the rule. Which cards could hide that pair?',
        reveal: S`The one bad case is $P$ true and $Q$ false. Check cards showing $P$ (E) and cards showing not-$Q$ ($7$).`
      },
      {
        type: 'check', id: 'table',
        title: 'Every case in a row',
        body: S`A <strong>truth table</strong> gives each case its own row. Fill the column for "if $P$ then $Q$". Tap once for true and twice for false.`,
        figure: { widget: 'logic.truth-table', params: { f: 'if' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'column' }, prompt: S`Fill the column for $P \to Q$.` },
        hint: 'Think of the umbrella. In which row is the promise broken?',
        reveal: S`One false and three true. In the last two rows $P$ is false, so the promise cannot be broken.`
      },
      {
        type: 'define', id: 'conditional',
        title: 'The conditional',
        term: 'Conditional',
        symbol: S`$P \to Q$`,
        statement: S`For propositions $P$ and $Q$, the conditional $P \to Q$ is false when $P$ is true and $Q$ is false. In every other case it is true.`,
        hypotheses: ['$P$ and $Q$ each have a definite truth value.'],
        body: S`Only the two truth values count. The symbol says nothing about cause or time: "if $7$ is even, then snow is hot" is true.`
      },
      {
        type: 'derive', id: 'negate',
        title: 'Negate an if-then',
        body: S`What does it mean to deny $P \to Q$? The table shows two columns that agree in every row. Here is the reason.`,
        figure: { widget: 'logic.truth-table', params: { f: 'not-if', g: 'p-and-not-q', fill: false }, controls: [], readout: false, locked: true },
        steps: [
          { text: S`$P \to Q$ is equivalent to $\neg P \vee Q$: they are true in the same cases. The sign for this is $\equiv$.`, why: S`Both are false only when $P$ is true and $Q$ is false.` },
          { tex: S`\neg(P \to Q) \equiv \neg(\neg P \vee Q)`, why: 'Equivalent statements have equivalent negations.' },
          { ask: S`Deny "A or B".`, tex: S`\equiv \neg\neg P \wedge \neg Q`, why: S`To deny "or", deny both parts. This is De Morgan's law.` },
          { tex: S`\equiv P \wedge \neg Q`, why: 'Two negations cancel.' },
          { text: S`Denying "if it rains, I carry an umbrella" gives "it rains and I carry none".`, why: 'The denial names the one bad case. It is an "and", with no "if" left in it.' }
        ]
      },
      {
        type: 'check', id: 'contrapositive',
        title: 'Turn it around',
        body: S`Start from: "if it rained, the ground is wet". Build its <strong>contrapositive</strong>, which swaps the two parts and denies both.`,
        question: 'Fill in the sentence.',
        answer: {
          kind: 'slots',
          template: S`If {0}, then {1}.`,
          tiles: ['the ground is not wet', 'it did not rain', 'the ground is wet', 'it rained'],
          solution: ['the ground is not wet', 'it did not rain'],
          feedback: {
            '0:the ground is wet': S`That is the converse direction. The contrapositive also denies: start from "not wet".`,
            '0:it did not rain': S`Denying both parts without swapping gives the inverse. Swap them as well.`,
            '0:it rained': S`That is how the original starts. The contrapositive starts from the second part, denied.`,
            '1:it rained': S`The contrapositive denies this part too. Go from dry ground to no rain.`
          }
        },
        reveal: S`If the sentence is true, then dry ground shows that it did not rain. The next card tests whether the two sentences always agree.`
      },
      {
        type: 'check', id: 'same-column',
        title: 'Which rewrite is safe?',
        body: S`Two formulas are <strong>equivalent</strong> when their columns agree in every row. Three rewrites of $P \to Q$ sit under the table. Try them.`,
        figure: { widget: 'logic.truth-table', params: { f: 'if', g: 'converse', fill: false }, controls: ['g'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'equivalent' }, prompt: S`Find the rewrite equivalent to $P \to Q$.` },
        reveal: S`Only the contrapositive $\neg Q \to \neg P$ agrees in every row. The converse $Q \to P$ and the inverse $\neg P \to \neg Q$ each differ in the two middle rows.`
      },
      {
        type: 'counterexample', id: 'converse',
        title: 'The converse trap',
        claim: S`If $P \to Q$ is true, then $Q \to P$ is true.`,
        body: S`$P$: "it is a cat". $Q$: "it is a mammal". Every cat is a mammal, so $P \to Q$ holds for every animal.`,
        question: S`Which animal breaks $Q \to P$?`,
        figure: { widget: 'logic.truth-table', params: { f: 'if', g: 'converse', fill: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'A dog', correct: true, feedback: S`A dog is a mammal and no cat: $P$ false, $Q$ true. That is the third row.` },
            { text: 'A cat', feedback: S`A cat makes both $P$ and $Q$ true, so it breaks neither direction.` },
            { text: 'A sparrow', feedback: S`A sparrow is a bird, so $Q$ is false. Then $Q \to P$ is vacuously true for it.` },
            { text: 'No animal', feedback: S`Then every mammal would have to be a cat. Look for a mammal of another kind.` }
          ]
        },
        reveal: S`$Q \to P$ is the <strong>converse</strong>, a separate claim that needs its own proof. Wet ground, too, has causes other than rain.`,
        drops: S`A proof of $Q \to P$. When both directions hold, we write $P \leftrightarrow Q$ and say "$P$ if and only if $Q$".`
      },
      {
        type: 'check', id: 'rows',
        title: 'How big is a truth table?',
        body: S`A truth table lists every way of making the letters true or false. One letter needs $2$ rows, and two letters need $4$.`,
        question: 'About how many rows does a table with ten letters need?',
        answer: { kind: 'estimate', min: 0, max: 2000, step: 4, value: 1024, tolerance: 100, unit: 'rows', verify: () => Math.pow(2, 10) },
        reveal: S`Each new letter doubles the rows: $2^{10} = 1024$. That is why computers, and clever equivalences, do the heavy checking.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Say when $P \to Q$ is false, including the empty case.`,
          S`Deny it as $P \wedge \neg Q$.`,
          'Swap in the contrapositive at any time, and treat the converse as a new claim.'
        ]
      }
    ]
  });

  /* ============================================================ */
  register('quantificational-logic', {
    objective: S`Read "for all" and "there exists", negate them, and see why their order matters.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'all-inside',
        title: 'Make every A a B',
        body: S`Drag set $A$ by its knob until the sentence "every dot in $A$ is in $B$" becomes true. Keep at least one dot in $A$.`,
        figure: { widget: 'reasoning.set-regions', params: { mask: 0 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'subset' }, prompt: S`Put all of $A$'s dots inside $B$.` },
        hint: S`Slide circle $A$ to the right, over the middle of $B$.`,
        reveal: S`One dot outside $B$ is enough to make the sentence false. To make it true, every single dot must pass.`
      },
      {
        type: 'predict', id: 'no-lamps',
        title: 'An empty shelf',
        body: S`Three lamps stand on a shelf, and "every lamp is on" is true. Now all three lamps are taken away.`,
        question: 'Is "every lamp is on" still true for the empty shelf?',
        figure: { widget: 'logic.quantifiers', params: { mode: 'one', n: 3, on: 7, symbols: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'True', correct: true, feedback: S`There is no dark lamp to point at, so nothing breaks the sentence.` },
            { text: 'False', feedback: S`To show it false, you must point at a lamp that is off. The shelf has none.` }
          ]
        },
        then: { set: { n: 0 } },
        reveal: S`An "every" claim about an empty collection is true, and "some lamp is on" is false. In the same way, a person without a phone can truthfully say "all my phones are charged".`
      },
      {
        type: 'idea', id: 'symbols',
        title: 'Two quantifiers',
        body: S`<p>$\forall x$ means "for every $x$". $\exists x$ means "there is at least one $x$".</p><p>$P(x)$ is a sentence about $x$, such as "lamp $x$ is on". The <strong>domain</strong> is the collection that $x$ ranges over, here the lamps.</p>`
      },
      {
        type: 'check', id: 'one-dark',
        title: 'Break an "every"',
        body: S`All four lamps are on, so $\forall x\, P(x)$ is true. Press a lamp to switch it.`,
        figure: { widget: 'logic.quantifiers', params: { mode: 'one', n: 4, on: 15 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'counterexample' }, prompt: S`Make "every lamp is on" false with a single lamp.` },
        reveal: S`One dark lamp is a <strong>counterexample</strong>. It makes $\forall x\, P(x)$ false and $\exists x\, \neg P(x)$ true at the same moment. Each sign $\ne$ joins two sentences with opposite truth values.`
      },
      {
        type: 'check', id: 'domain',
        title: 'The domain decides',
        body: S`The claim is $\forall x\,(x^2 \ge x)$. On the integers it is true.`,
        question: 'Which number breaks it when the domain is all real numbers?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\tfrac12$`, correct: true, feedback: S`$\left(\tfrac12\right)^2 = \tfrac14$, which is smaller than $\tfrac12$.` },
            { text: S`$-2$`, feedback: S`$(-2)^2 = 4$, which is at least $-2$. Negatives never break it.` },
            { text: S`$0$`, feedback: S`$0^2 = 0 \ge 0$ holds, since $\ge$ allows equality.` },
            { text: S`$2$`, feedback: S`$4 \ge 2$ holds.` }
          ]
        },
        reveal: S`Numbers strictly between $0$ and $1$ shrink when squared. Changing the domain can change the truth of a sentence.`
      },
      {
        type: 'check', id: 'some-in-b',
        title: 'Say it in symbols',
        body: S`Write $x \in A$ for "$x$ is in $A$". Then "every dot in $A$ is in $B$" reads $\forall x\,(x \in A \to x \in B)$. In the figure, "some dot in $A$ is in $B$" is false, because the circles share no dot.`,
        question: 'Which symbols say "some dot in A is in B"?',
        figure: { widget: 'reasoning.set-regions', params: { mask: 0, ax: -1.4, ay: 0.4, bx: 2.6, by: -0.9 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\exists x\,(x \in A \wedge x \in B)$`, correct: true, feedback: S`One dot must pass both tests. Here no dot does, so the sentence is false, as it should be.` },
            { text: S`$\exists x\,(x \in A \to x \in B)$`, feedback: S`The arrow is true for any dot outside $A$. So this sentence is true here, although no dot of $A$ is in $B$.` },
            { text: S`$\forall x\,(x \in A \wedge x \in B)$`, feedback: S`This puts every dot of the domain into both circles, which is far more than "some".` }
          ]
        },
        reveal: S`"Every" goes with $\to$, and "some" goes with $\wedge$.`
      },
      {
        type: 'check', id: 'negate-slots',
        title: 'Deny a "for all"',
        body: S`A guard reports: "every door is locked". You want to say the report is wrong.`,
        question: 'Fill in the exact denial, claiming no more than you need.',
        answer: {
          kind: 'slots',
          template: S`{0} door is {1}.`,
          tiles: ['Some', 'Every', 'not locked', 'locked'],
          solution: ['Some', 'not locked'],
          feedback: {
            '0:Every': S`"Every door is not locked" claims far more. One unlocked door already defeats the report.`,
            '1:locked': S`A locked door agrees with the report. Name what goes wrong.`
          }
        },
        reveal: S`$\neg \forall x\, P(x) \equiv \exists x\, \neg P(x)$. The quantifier flips and the property is denied.`
      },
      {
        type: 'define', id: 'negation',
        title: 'Negating quantifiers',
        term: 'Negation rules',
        symbol: S`$\neg\forall \equiv \exists\neg$`,
        statement: S`Over a fixed domain, $\neg\forall x\, P(x) \equiv \exists x\, \neg P(x)$, and $\neg\exists x\, P(x) \equiv \forall x\, \neg P(x)$.`,
        hypotheses: ['The domain stays the same on both sides.', S`$P(x)$ is true or false for every $x$ in it.`],
        figure: { widget: 'logic.quantifiers', params: { mode: 'one', n: 3, on: 5 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'derive', id: 'nested',
        title: 'Deny two at once',
        body: S`Let $O(k,l)$ say "key $k$ opens lock $l$". Negate "every lock has a key that opens it": $\forall l\, \exists k\; O(k, l)$.`,
        steps: [
          { tex: S`\neg\, \forall l\, \exists k\; O(k,l)`, why: 'Start with the whole sentence.' },
          { ask: 'Push the negation past the first quantifier.', tex: S`\exists l\, \neg\exists k\; O(k,l)`, why: S`$\forall$ turns into $\exists$.` },
          { ask: 'Push it once more.', tex: S`\exists l\, \forall k\; \neg O(k,l)`, why: S`$\exists$ turns into $\forall$.` },
          { text: S`In words: some lock is opened by no key.`, why: 'Read the symbols back and check that it denies the original.' }
        ]
      },
      {
        type: 'check', id: 'keys',
        title: 'Locks and keys',
        body: S`A tick means that the key above opens the lock beside it. Lock $3$ has no key yet. Press a square to change it.`,
        figure: { widget: 'logic.quantifiers', params: { mode: 'two', rows: 3, cols: 3, cells: [1, 2, 0] }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'swap' }, prompt: 'Give every lock a key, with no key that opens them all.' },
        reveal: S`Now $\forall l\,\exists k\; O(k,l)$ is true and $\exists k\,\forall l\; O(k,l)$ is false. The symbols are the same, and only the order changed.`
      },
      {
        type: 'counterexample', id: 'order',
        title: 'Swap the order',
        claim: 'If every guest knows some other guest, then one guest is known by all the others.',
        body: 'Four guests come to a party. Ana and Ben know each other. Cy and Di know each other. Nobody knows anyone else.',
        question: 'Who is known by all the others?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Nobody', correct: true, feedback: 'Each guest is known by one person only, so the first half of the claim holds and the second half fails.' },
            { text: 'Ana', feedback: 'Ben knows Ana, but Cy and Di do not.' },
            { text: 'Each of the four', feedback: 'Each is known by somebody. The claim asks for one guest known by all three others.' }
          ]
        },
        reveal: S`$\forall x\, \exists y$ lets $y$ depend on $x$. $\exists y\, \forall x$ asks for one $y$ that serves every $x$. The second always gives the first. The first alone does not give the second.`,
        drops: S`Moving $\exists$ to the front makes a stronger claim. It needs its own proof, such as a master key that you can point at.`
      },
      {
        type: 'check', id: 'refute',
        title: 'What refutes what',
        body: S`A biologist claims: "every swan on this lake is white".`,
        question: 'Which findings would refute the claim? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: 'A black swan on this lake', correct: true, feedback: S`It is a swan on the lake without the property.` },
            { text: 'A gray swan on this lake', correct: true, feedback: S`Gray is not white, so one is enough.` },
            { text: 'A black duck on this lake', feedback: S`The claim is about swans. A duck is outside its domain.` },
            { text: 'A black swan in another country', feedback: S`The domain is this lake.` }
          ]
        },
        reveal: S`A "for all" claim falls to a single counterexample inside its domain. Proving it needs every swan, or a reason.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'State the domain before judging a quantified sentence.',
          S`Negate by flipping each quantifier and denying the property.`,
          S`Tell $\forall x \exists y$ apart from $\exists y \forall x$.`
        ]
      }
    ]
  });

  /* ============================================================ */
  register('proof-techniques', {
    objective: S`Choose between a direct proof, a contrapositive, a contradiction, and a counterexample, and carry one out.`,
    minutes: 12,
    cards: [
      {
        type: 'discover', id: 'see-it',
        title: 'A proof you can see',
        body: S`A square of side $a = 7$ has a smaller square of side $b = 3$ removed. Press "Cut and move" to cut the leftover shape and move a piece.`,
        figure: { widget: 'reasoning.visual-proof-difference-squares', params: { b: 3 }, readout: true },
        answer: { kind: 'manipulate', goal: { named: 'rearranged' }, prompt: 'Turn the L-shape into one rectangle.' },
        reveal: S`The rectangle measures $4$ by $10$, so $7^2 - 3^2 = 4 \times 10$. Cutting and moving keeps area, which is why the two sides agree.`
      },
      {
        type: 'predict', id: 'other-b',
        title: 'Another size',
        body: S`The figure shows $b = 3$ again. Soon $b$ will change to $5$.`,
        question: S`Does $7^2 - b^2$ equal $(7 - b)(7 + b)$ for every size $b$ between $0$ and $7$?`,
        figure: { widget: 'reasoning.visual-proof-difference-squares', params: { b: 3, move: 0 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes', correct: true, feedback: S`The cut used no special property of $3$.` },
            { text: 'Only for some sizes', feedback: S`Look at the cut: it works in the same way for any $b$ between $0$ and $7$.` }
          ]
        },
        then: { set: { b: 5, move: 1 }, animate: 'glide' },
        reveal: S`$49 - 25 = 2 \times 12 = 24$. The argument covers every such $b$ at once, because it never uses the particular number.`
      },
      {
        type: 'counterexample', id: 'pattern',
        title: 'Examples are not proof',
        claim: S`$6n - 1$ is prime for every positive integer $n$.`,
        body: S`For $n = 1, 2, 3, 4, 5$ you get $5, 11, 17, 23, 29$. All prime.`,
        question: S`What is the first $n$ that breaks the claim?`,
        answer: {
          kind: 'number', accept: [6], tolerance: 0,
          verify: () => { const p = m => { for (let d = 2; d * d <= m; d++) if (m % d === 0) return false; return true; }; let n = 1; while (p(6 * n - 1)) n++; return n; },
          feedback: {
            7: S`$6 \cdot 7 - 1 = 41$ is prime. The break comes one step earlier.`,
            5: S`$6 \cdot 5 - 1 = 29$ is prime. Try the next.`
          }
        },
        hint: 'Compute the next values and look for a factor.',
        reveal: S`$n = 6$ gives $35 = 5 \times 7$. Five examples could not prove it, and one counterexample disproves it.`,
        drops: S`An argument that covers every $n$ at once. A list of successes cannot supply it, however long it grows.`
      },
      {
        type: 'idea', id: 'direct',
        title: 'Direct proof',
        body: S`<p>To prove "if $P$ then $Q$", assume $P$. Then unpack definitions until $Q$ appears.</p><p>An integer $n$ is <strong>even</strong> when $n = 2k$ for some integer $k$. It is <strong>odd</strong> when $n = 2k + 1$ for some integer $k$. These definitions are your raw material.</p>`
      },
      {
        type: 'discover', id: 'odd-tiles',
        title: 'Odd by odd',
        body: S`This rectangle is $13$ wide and $11$ tall, and both sides are odd. Drag the two split lines so that each side becomes an even length plus $1$.`,
        figure: { widget: 'numbers.area-product', params: { a: 13, b: 11, splitA: 7, splitB: 5 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'splitA', is: 12 }, { state: 'splitB', is: 10 }] }, prompt: S`Split the width as $12 + 1$ and the height as $10 + 1$.`, solution: { splitA: 12, splitB: 10 } },
        reveal: S`The pieces hold $120$, $10$, $12$, and $1$ squares. Three of them are even, and one single square is left over. So $13 \times 11$ is odd. The next card turns this picture into a proof for all odd integers.`
      },
      {
        type: 'check', id: 'odd-product',
        title: 'Assemble a proof',
        body: S`Claim: the product of two odd integers is odd.`,
        question: 'Put the steps in order.',
        answer: {
          kind: 'order',
          items: [
            S`Let $m$ and $n$ be odd integers.`,
            S`Write $m = 2a + 1$ and $n = 2b + 1$ with integers $a$ and $b$.`,
            S`Multiply: $mn = 4ab + 2a + 2b + 1$.`,
            S`So $mn = 2(2ab + a + b) + 1$.`,
            S`Since $2ab + a + b$ is an integer, $mn$ is odd.`
          ],
          feedback: {
            0: S`Introduce the two numbers before using them.`,
            1: S`Use the definition of "odd" before calculating.`,
            2: S`Calculate the product before regrouping it.`,
            3: S`Show the form $2 \cdot (\text{integer}) + 1$ before concluding.`
          }
        },
        reveal: S`The last $1$ is the single square from the picture. Note the two letters $a$ and $b$: writing both numbers as $2a+1$ would force $m = n$ and prove less.`
      },
      {
        type: 'define', id: 'contrapositive',
        title: 'Proof by contrapositive',
        term: 'Contrapositive',
        symbol: S`$\neg Q \to \neg P$`,
        statement: S`To prove $P \to Q$, it is enough to prove $\neg Q \to \neg P$, because the two are equivalent.`,
        hypotheses: ['$P$ and $Q$ each have a definite truth value.', 'Both parts are denied and their order is swapped.'],
        figure: { widget: 'logic.truth-table', params: { f: 'if', g: 'contra', fill: false }, controls: [], readout: true, locked: true }
      },
      {
        type: 'check', id: 'setup',
        title: 'Set up the proof',
        body: S`Claim: for an integer $n$, if $n^2$ is even then $n$ is even. Prove it by contrapositive.`,
        question: 'What do you assume, and what do you show?',
        answer: {
          kind: 'slots',
          template: S`Assume {0}. Show {1}.`,
          tiles: [S`$n \text{ is odd}$`, S`$n^2 \text{ is odd}$`, S`$n \text{ is even}$`, S`$n^2 \text{ is even}$`],
          solution: [S`$n \text{ is odd}$`, S`$n^2 \text{ is odd}$`],
          feedback: {
            [S`0:$n^2 \text{ is even}$`]: S`That is the original direction, where taking a square root is awkward. Deny the conclusion and start there.`,
            [S`0:$n \text{ is even}$`]: S`That assumes what you want to show. Assume that the conclusion is <em>false</em>.`,
            [S`0:$n^2 \text{ is odd}$`]: S`This denies the first part and keeps the order, which gives the inverse. Start from the denied conclusion.`
          }
        },
        reveal: S`An integer that is not even is odd. Starting from $n = 2k + 1$ is easy, because you can square it. Starting from $n^2$ is harder.`
      },
      {
        type: 'derive', id: 'finish',
        title: 'Finish it',
        body: S`Assume $n$ is odd. The figure shows $n = 11$, split as $10 + 1$ on each side.`,
        figure: { widget: 'numbers.area-product', params: { a: 11, b: 11, splitA: 10, splitB: 10 }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`n = 2k + 1`, why: S`This is the definition of odd, with $k$ an integer. In the figure, $k = 5$.` },
          { ask: 'Square it.', tex: S`n^2 = 4k^2 + 4k + 1`, why: S`The pieces are $2k \cdot 2k$, two strips of $2k$, and one square.` },
          { ask: 'Show the odd form.', tex: S`n^2 = 2(2k^2 + 2k) + 1`, why: S`The bracket is an integer, so $n^2$ is odd.` },
          { text: S`So an even square forces an even $n$.`, why: 'The contrapositive is equivalent to the claim.' }
        ]
      },
      {
        type: 'check', id: 'slip',
        title: 'Find the slip',
        body: S`A "proof": let $a = b$. Then $a^2 = ab$, so $a^2 - b^2 = ab - b^2$, so $(a-b)(a+b) = b(a-b)$, so $a + b = b$. With $a = b = 1$ this says $2 = 1$.`,
        question: 'Which step is wrong?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`Dividing by $a - b$, which is zero`, correct: true, feedback: S`Since $a = b$, you cannot cancel that factor.` },
            { text: S`Factoring $a^2 - b^2$`, feedback: S`$(a-b)(a+b)$ is exactly $a^2 - b^2$, as the cut square showed.` },
            { text: S`Writing $a^2 = ab$`, feedback: S`Multiplying both sides of $a = b$ by $a$ is allowed.` }
          ]
        },
        reveal: S`A proof is only as strong as each step. Check the hypothesis of every rule you use, here $a - b \ne 0$.`
      },
      {
        type: 'limits', id: 'choose',
        title: 'Which tool when?',
        tests: [
          { name: 'Direct', result: 'When the assumption unpacks into usable formulas.' },
          { name: 'Contrapositive', result: 'When denying the conclusion gives an easier start.' },
          { name: 'Contradiction', result: 'When the claim denies something, as in "no fraction squares to 2".' },
          { name: 'Counterexample', result: S`To disprove a "for all" claim. It cannot prove one.` }
        ]
      },
      {
        type: 'check', id: 'pigeons',
        title: 'Pigeonhole',
        body: S`People are born in one of $12$ months.`,
        question: 'What is the smallest number of people that guarantees three with the same birth month?',
        answer: {
          kind: 'number', accept: [25], tolerance: 0, unit: 'people',
          verify: () => 12 * 2 + 1,
          feedback: {
            24: S`$24$ people could fill each month with exactly two. You need one more.`,
            3: S`Three people can share a month, and usually they do not. The number must force a trio, whatever the birthdays are.`,
            13: S`$13$ guarantees two in one month. Three needs more.`,
            36: S`$36$ is enough and more than needed. Find the largest crowd with no trio.`,
            37: S`$37$ guarantees four in one month. Three needs fewer people.`
          }
        },
        hint: 'How large can a group be with at most two per month?',
        reveal: S`At most $12 \times 2 = 24$ people avoid a trio. The $25$th person must join a month that already has two.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Start a proof from the definitions of its assumptions.',
          'Switch to the contrapositive when it gives an easier start.',
          'Disprove a general claim with one counterexample.'
        ]
      }
    ]
  });

  /* ============================================================ */
  register('induction-recursion', {
    objective: S`Prove a statement for all whole numbers with a base case and a step, and follow a recursive rule.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'topple',
        title: 'Stop after four',
        body: S`Each tile knocks the next one over. Drag the pink gap marker under the row to break one link. Then press "Let go".`,
        figure: { widget: 'numbers.dominoes', params: { bases: 1, needs: 1 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'stop-at-four' }, prompt: 'Make exactly four tiles fall.' },
        hint: 'Put the gap right after tile 4.',
        reveal: S`The push reaches tile 4 and stops at the gap. For every tile to fall, every link must hold.`
      },
      {
        type: 'predict', id: 'no-push',
        title: 'Nobody pushes',
        body: S`Now every link holds, but no tile is pushed by hand.`,
        question: 'How many tiles fall?',
        figure: { widget: 'numbers.dominoes', params: { bases: 0, needs: 1, t: 0 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'None', correct: true, feedback: S`A link passes a fall along. It cannot start one.` },
            { text: 'All of them', feedback: S`Each tile waits for the one before it, and tile 1 has nothing before it.` },
            { text: 'All but the first', feedback: S`Tile 2 waits for tile 1, so it cannot fall either.` }
          ]
        },
        then: { set: { t: 1 }, animate: 'glide' },
        reveal: S`You need both: a first push and every link.`
      },
      {
        type: 'idea', id: 'principle',
        title: 'Two promises',
        body: S`<p>Let $P(n)$ be a statement about the whole number $n$.</p><p>The <strong>base case</strong> shows $P(1)$. That is the push.</p><p>The <strong>inductive step</strong> shows, for every $k \ge 1$, that if $P(k)$ holds, then $P(k+1)$ holds. Those are the links.</p><p>Together they give $P(n)$ for all $n \ge 1$.</p>`,
        figure: { widget: 'numbers.dominoes', params: { bases: 1, needs: 1, t: 1 }, controls: [], readout: true }
      },
      {
        type: 'discover', id: 'odds',
        title: 'Odd numbers make squares',
        body: S`Rows of $1, 3, 5, \dots$ dots fold into a square. Raise the count of odd numbers.`,
        figure: { widget: 'reasoning.sum-of-odds', params: { n: 4, fold: 1 }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'thirty-six' }, prompt: S`Make the odd numbers add up to $36$.` },
        reveal: S`Six odd numbers give $36 = 6^2$. Each new odd number wraps one more L-shaped layer around the square.`
      },
      {
        type: 'derive', id: 'staircase',
        title: 'Prove a staircase sum',
        body: S`Claim $P(n)$: $1 + 2 + \dots + n = \frac{n(n+1)}{2}$. Two copies of the staircase fit into an $n \times (n+1)$ rectangle.`,
        figure: { widget: 'reasoning.triangular-pairing', params: { n: 5, join: 1 }, controls: [], readout: true, locked: true },
        steps: [
          { text: S`Base: for $n = 1$ both sides equal $1$.`, why: 'The first tile falls.' },
          { text: S`Step: assume $1 + \dots + k = \frac{k(k+1)}{2}$ for some $k \ge 1$.`, why: 'This assumption is the inductive hypothesis.' },
          { ask: S`What do you add to reach $k+1$?`, tex: S`1 + \dots + (k+1) = \frac{k(k+1)}{2} + (k+1)`, why: 'Use the hypothesis on the first $k$ terms.' },
          { ask: 'Factor out the shared term.', tex: S`= \frac{(k+1)(k+2)}{2}`, why: S`That is the formula with $n = k+1$.` },
          { text: S`So $P(n)$ holds for every $n \ge 1$.`, why: 'Base case and step together.' }
        ]
      },
      {
        type: 'check', id: 'evens',
        title: 'Do a step yourself',
        body: S`Claim: $2 + 4 + \dots + 2n = n(n+1)$. Assume it for $n = k$ and add the next even number.`,
        question: 'Fill in the step.',
        answer: {
          kind: 'slots',
          template: S`$k(k+1) + {0}$ $= {(k+1)}\,({1})$`,
          tiles: [S`$2(k+1)$`, S`$k+2$`, S`$2k+1$`, S`$k+1$`],
          solution: [S`$2(k+1)$`, S`$k+2$`],
          feedback: {
            [S`0:$2k+1$`]: S`$2k+1$ is odd. The next even number after $2k$ is $2(k+1)$.`,
            [S`0:$k+1$`]: S`The terms are even numbers. The term for $n = k+1$ is $2(k+1)$.`,
            [S`1:$2(k+1)$`]: S`After you take out the shared factor $k+1$, the pieces $k$ and $2$ remain. Add them.`
          }
        },
        hint: S`What is term number $k+1$ in the list $2, 4, 6, \dots$?`,
        reveal: S`$k(k+1) + 2(k+1) = (k+1)(k+2)$, the formula for $k+1$. With the base case $2 = 1 \cdot 2$, the claim holds for every $n \ge 1$.`
      },
      {
        type: 'define', id: 'induction',
        title: 'The principle of induction',
        term: 'Mathematical induction',
        symbol: S`$\forall n \ge n_0 \;\, P(n)$`,
        statement: S`If $P(n_0)$ is true, and $P(k)$ implies $P(k+1)$ for every integer $k \ge n_0$, then $P(n)$ is true for every integer $n \ge n_0$.`,
        hypotheses: [S`The base case $P(n_0)$ is checked.`, S`The step works for every $k \ge n_0$, not only for large $k$.`, 'The claim is about integers.']
      },
      {
        type: 'counterexample', id: 'no-base',
        title: 'A step with no base',
        claim: S`Every positive integer $n$ satisfies $n > n + 1$.`,
        body: S`The step is valid: if $k > k + 1$, add $1$ to both sides and get $k+1 > k+2$.`,
        question: 'Why does the claim still fail?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`The base case $1 > 2$ is false.`, correct: true, feedback: S`The links are fine and the first tile never falls.` },
            { text: 'The step is invalid.', feedback: S`Adding $1$ to both sides of a true inequality is allowed. The step is sound.` },
            { text: 'Induction cannot prove inequalities.', feedback: S`It can, when both the base case and the step hold.` }
          ]
        },
        reveal: S`A valid step only passes truth along. With no true starting point, there is nothing to pass.`,
        drops: 'The base case is a required hypothesis.'
      },
      {
        type: 'check', id: 'two-back',
        title: 'Two tiles back',
        body: S`Sometimes a step needs the two cases before it. Here each tile falls only if both previous tiles fell.`,
        figure: { widget: 'numbers.dominoes', params: { bases: 1, needs: 2 }, controls: ['bases', 't'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'two-bases' }, prompt: 'Make the whole row fall.' },
        reveal: S`A step that looks two back needs two base cases. In <strong>strong induction</strong> the step may use every earlier case, as many as it needs.`
      },
      {
        type: 'check', id: 'recursion',
        title: 'Follow a recursive rule',
        body: S`A <strong>recursion</strong> builds each term from earlier ones. The first term is $a_1 = 1$. For $n \ge 2$, term number $n$ is $a_{n} = 2a_{n-1} + 3$: double the term before it, then add $3$.`,
        question: S`What is the fourth term, $a_4$?`,
        answer: {
          kind: 'number', accept: [29], tolerance: 0,
          verify: () => { let a = 1; for (let n = 2; n <= 4; n++) a = 2 * a + 3; return a; },
          feedback: {
            9: S`That doubles the number $3$. The small $3$ in $a_3$ only counts terms, so double the value of the third term.`,
            13: S`That is $a_3$. Apply the rule once more.`,
            61: S`That is $a_5$. Count the steps from $a_1$: three of them reach $a_4$.`
          }
        },
        hint: S`Compute $a_2$ first.`,
        reveal: S`$a_2 = 5$, $a_3 = 13$, $a_4 = 29$. The base $a_1 = 1$ starts it, as in a proof.`
      },
      {
        type: 'check', id: 'stairs',
        title: 'Climb the stairs',
        body: S`You climb stairs with moves of $1$ or $2$ steps. Let $w_n$ be the number of different ways to climb $n$ steps. So $w_1 = 1$, and $w_2 = 2$: two single steps, or one double.`,
        question: S`How many ways are there to climb $5$ steps?`,
        answer: {
          kind: 'number', accept: [8], tolerance: 0, unit: 'ways',
          verify: () => { const ways = n => (n < 2 ? 1 : ways(n - 1) + ways(n - 2)); return ways(5); },
          feedback: {
            5: S`That is $w_4$. One more use of the rule gives $w_5$.`,
            13: S`That is $w_6$, one use of the rule too many.`,
            16: S`Doubling fits $1, 2$ and then breaks: $3$ steps have only $3$ ways, $1+1+1$, $1+2$, and $2+1$.`
          }
        },
        hint: 'The last move is a single or a double. On which step did you stand just before it?',
        reveal: S`Before the last move you stood on step $n-1$ or $n-2$. So $w_n = w_{n-1} + w_{n-2}$, which gives $1, 2, 3, 5, 8$. The rule looks two back, so it needs two starting values.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Write an induction proof with a base case and a step that uses the hypothesis.',
          'Spot an argument that is missing its base case.',
          'Compute terms of a recursive sequence.'
        ]
      }
    ]
  });

  /* ============================================================ */
  register('relations-equivalence', {
    objective: S`Test whether a relation is an equivalence relation, and see how it sorts a set into classes.`,
    minutes: 12,
    cards: [
      {
        type: 'discover', id: 'clock',
        title: 'Same place, different number',
        body: S`The blue line has length $14$ and is wound round a clock. It stops at $2$ on a $12$-hour face. Change the number of hours on the face.`,
        figure: { widget: 'numbers.clock', params: { m: 12, a: 14, sum: false }, controls: ['m'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'land-on-four' }, prompt: S`Make $14$ stop at $4$.` },
        reveal: S`On a face of $10$ or $5$ hours, $14$ and $4$ land on one mark. For that clock they count as the same.`
      },
      {
        type: 'predict', id: 'three-twenty-three',
        title: 'Three and twenty-three',
        body: S`The clock now has $10$ hours. The blue line has length $3$. Soon it will grow to $23$.`,
        question: S`Do $3$ and $23$ stop at the same mark?`,
        figure: { widget: 'numbers.clock', params: { m: 10, a: 3, b: 5, sum: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes', correct: true, feedback: S`$23 - 3 = 20$, which is two full turns.` },
            { text: 'No', feedback: S`Compare the difference: $23 - 3 = 20$ is a whole number of turns.` }
          ]
        },
        then: { set: { a: 23 }, animate: 'glide' },
        reveal: S`Two numbers share a mark exactly when their difference is a multiple of $10$. That is <strong>congruence mod 10</strong>.`
      },
      {
        type: 'idea', id: 'three-tests',
        title: 'A relation asks yes or no',
        body: S`<p>A <strong>relation</strong> answers yes or no for each pair. A filled square in row $a$, column $b$ says yes: $a \sim b$. This one is "both odd or both even".</p><p><strong>Reflexive</strong>: $a \sim a$ for every $a$. <strong>Symmetric</strong>: whenever $a \sim b$, also $b \sim a$. <strong>Transitive</strong>: whenever $a \sim b$ and $b \sim c$, also $a \sim c$.</p>`,
        figure: { widget: 'logic.relation-grid', params: { n: 5, rel: [21, 10, 21, 10, 21] }, controls: [], readout: false }
      },
      {
        type: 'check', id: 'people',
        title: 'Test some relations',
        question: S`Which relations have all three properties, whatever group of people you take?`,
        answer: {
          kind: 'multi',
          options: [
            { text: 'Was born in the same month as', correct: true, feedback: S`Everyone matches themself, the match works both ways, and it chains.` },
            { text: 'Has the same first letter of name as', correct: true, feedback: S`"Same something" relations pass all three tests.` },
            { text: 'Is older than', feedback: S`Nobody is older than themself, so reflexivity fails.` },
            { text: 'Lives within 1 km of', feedback: S`Neighbors chain into long distances: $a$ near $b$ and $b$ near $c$ do not put $a$ near $c$.` }
          ]
        },
        hint: 'For each relation, look for a chain of three people.',
        reveal: S`Relations of the form "has the same $\dots$ as" are always equivalence relations.`
      },
      {
        type: 'define', id: 'equivalence',
        title: 'Equivalence relation',
        term: 'Equivalence relation',
        symbol: S`$a \sim b$`,
        statement: S`A relation on a set $S$ is an equivalence relation when it is reflexive, symmetric, and transitive on all of $S$. The <strong>class</strong> of $a$ is every $b$ with $a \sim b$.`,
        hypotheses: ['Reflexive for every element, not only the related ones.', 'Symmetric for every related pair.', 'Transitive for every chain.']
      },
      {
        type: 'check', id: 'repair',
        title: 'Repair a relation',
        body: S`This relation has gaps. Press the name of a property to see its first gap, and press a square to fill it.`,
        figure: { widget: 'logic.relation-grid', params: { n: 4, rel: [3, 2, 12, 8, 0], test: 'symmetric' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'two-classes' }, prompt: 'Make an equivalence relation with exactly two classes.' },
        reveal: S`The simplest repair fills $2 \sim 1$ and $4 \sim 3$. The filled squares then form two blocks on the diagonal, the classes $\{1,2\}$ and $\{3,4\}$. The grid gives each class its own color.`
      },
      {
        type: 'derive', id: 'transitive',
        title: 'Why clock sameness chains',
        body: S`Fix a whole number $n \ge 1$. For integers $a$ and $b$, say $a \sim b$ when $n$ divides $a - b$.`,
        steps: [
          { text: S`Suppose $a - b = nj$ and $b - c = nk$ for integers $j, k$.`, why: 'This is what the two relations say.' },
          { ask: S`How do you get $a - c$ from these?`, tex: S`(a - b) + (b - c) = a - c`, why: S`The $b$ cancels.` },
          { tex: S`a - c = n(j + k)`, why: 'Factor $n$ out of the sum.' },
          { text: S`So $n$ divides $a - c$, and $a \sim c$.`, why: S`Reflexive and symmetric are quicker: $a - a = n \cdot 0$ and $b - a = n(-j)$.` }
        ]
      },
      {
        type: 'counterexample', id: 'close',
        title: 'Nearly equal',
        claim: S`"Differ by at most $1$" is an equivalence relation on the integers.`,
        body: S`The grid shows the numbers $1$ to $5$. A chain $a, b, c$ has $a \sim b$ and $b \sim c$. Transitivity needs $a \sim c$ each time.`,
        question: 'Which chain breaks the claim?',
        figure: { widget: 'logic.relation-grid', params: { n: 5, rel: [3, 7, 14, 28, 24] }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$1, 2, 3$`, correct: true, feedback: S`Each step is $1$, yet $1$ and $3$ differ by $2$.` },
            { text: S`$2, 2, 3$`, feedback: S`Here $a \sim c$ says $2 \sim 3$, which holds.` },
            { text: S`$1, 2, 1$`, feedback: S`This chain comes back to its start, and $1 \sim 1$ holds.` },
            { text: S`$1, 3, 5$`, feedback: S`This is no chain: $1$ and $3$ already differ by $2$.` }
          ]
        },
        reveal: S`$1 \sim 2$ and $2 \sim 3$ hold, and $1 \sim 3$ is false. The relation is reflexive and symmetric, and still not transitive.`,
        drops: 'Transitivity. Small differences add up along a chain.'
      },
      {
        type: 'check', id: 'no-overlap',
        title: 'Classes never half-overlap',
        body: S`Claim: if the classes of $a$ and $b$ share an element $c$, they are the same class.`,
        question: 'Put the argument in order.',
        answer: {
          kind: 'order',
          items: [
            S`Take $c$ with $a \sim c$ and $b \sim c$.`,
            S`By symmetry, $c \sim b$.`,
            S`By transitivity, $a \sim b$.`,
            S`Any $x$ with $b \sim x$ then has $a \sim x$, again by transitivity.`,
            S`Swapping $a$ and $b$ gives the other inclusion, so the classes are equal.`
          ],
          feedback: {
            0: S`Begin by naming the shared element.`,
            1: S`To chain from $a$ to $b$, first point the second link toward $b$.`,
            2: S`Now join $a \sim c$ with $c \sim b$.`,
            3: S`With $a \sim b$ in hand, show that members of one class belong to the other.`
          }
        },
        reveal: S`So two classes are equal or share nothing. Together they cover $S$, because reflexivity puts each $a$ in its own class. Such a splitting is a <strong>partition</strong>.`
      },
      {
        type: 'check', id: 'loner',
        title: 'Is reflexive automatic?',
        body: S`Someone argues: "$a \sim b$ gives $b \sim a$, and the two together give $a \sim a$. So reflexivity comes free." Look for a relation that breaks this argument.`,
        figure: { widget: 'logic.relation-grid', params: { n: 4, rel: [0, 0, 0, 0, 0] }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'not-reflexive' }, prompt: S`Fill at least one square. Make the relation symmetric and transitive, but not reflexive.` },
        hint: S`Leave one element related to nothing at all, not even to itself.`,
        reveal: S`The argument needs some $b$ with $a \sim b$. An element related to nothing never gets started. That is why reflexivity must be checked for every element.`
      },
      {
        type: 'check', id: 'class-three',
        title: 'Fill a class',
        body: S`On $\{0, 1, \dots, 8\}$, relate numbers with the same remainder after division by $3$.`,
        question: S`Which elements are in $[1]$, the class of $1$?`,
        answer: {
          kind: 'slots',
          template: S`$[1] = \{ {0},\, {1},\, {2} \}$`,
          tiles: ['1', '4', '7', '3'],
          solution: ['1', '4', '7'],
          also: [['1', '7', '4'], ['4', '1', '7'], ['4', '7', '1'], ['7', '1', '4'], ['7', '4', '1']],
          feedback: { '0:3': S`$3$ has remainder $0$. Look for remainder $1$.`, '1:3': S`$3$ has remainder $0$. Look for remainder $1$.`, '2:3': S`$3$ has remainder $0$. Look for remainder $1$.` }
        },
        reveal: S`Remainder $1$: $1, 4, 7$. The other two classes are $\{0,3,6\}$ and $\{2,5,8\}$, and all nine numbers are used once.`
      },
      {
        type: 'check', id: 'words',
        title: 'Sort words into classes',
        body: S`Words: cat, dog, horse, cow, sheep, ox. Relate two words when they have the same number of letters.`,
        question: 'How many classes are there?',
        answer: {
          kind: 'number', accept: [3], tolerance: 0, unit: 'classes',
          verify: () => new Set('cat dog horse cow sheep ox'.split(' ').map(w => w.length)).size,
          feedback: {
            6: S`Six is the number of words. Group the ones with equal length.`,
            2: S`Count the lengths again: ox has two letters.`
          }
        },
        reveal: S`Lengths $2$, $3$, and $5$ give $\{\text{ox}\}$, $\{\text{cat, dog, cow}\}$, $\{\text{horse, sheep}\}$. Grouping by a property always makes a partition.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Test reflexivity, symmetry, and transitivity, one counterexample at a time.',
          'Prove that divisibility of differences is an equivalence relation.',
          'List the classes of a relation and check that they partition the set.'
        ]
      }
    ]
  });

  /* ============================================================ */
  register('functions-as-maps', {
    objective: S`Decide whether a rule is a function, and whether it is injective, surjective, or invertible.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'machine',
        title: 'Guess the machine',
        body: S`A hidden rule turns each input into an output. Press at least three input tiles, then choose the rule that fits.`,
        figure: { widget: 'algebra.function-machine', params: { rule: 'square' }, controls: ['guess'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'found' }, prompt: 'Find the rule.' },
        reveal: S`It squares the input and adds $1$. So $-2$ and $2$ both give $5$: a function may repeat outputs.`
      },
      {
        type: 'predict', id: 'share',
        title: 'Share a target',
        body: S`Arrows go from dots in $A$ to dots in $B$. Every dot of $A$ sends one arrow.`,
        question: 'May two arrows end on the same dot?',
        figure: { widget: 'algebra.function-arrows', params: { mode: 'one', nA: 3, nB: 3, f: [0, 1, 2, 0, 0], badges: 'function' }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes', correct: true, feedback: S`The rule limits arrows that leave a dot, not arrows that arrive.` },
            { text: 'No', feedback: S`Then squaring would not be a function: $-3$ and $3$ both give $9$.` }
          ]
        },
        then: { set: { f: [0, 0, 2, 0, 0] }, animate: 'glide' },
        reveal: S`Sharing a target is fine. Sending two arrows from one dot is not.`
      },
      {
        type: 'define', id: 'function',
        title: 'What a function is',
        term: 'Function',
        symbol: S`$f : A \to B$`,
        statement: S`A function $f$ from $A$ to $B$ assigns to each element $a$ of $A$ exactly one element $f(a)$ of $B$.`,
        hypotheses: ['Every input gets an output.', 'No input gets two outputs.', S`The domain $A$ and codomain $B$ are part of the function.`]
      },
      {
        type: 'check', id: 'injective',
        title: 'No collisions',
        body: S`A function is <strong>injective</strong> when no two inputs share an output. Drag the dots of $A$ to new targets. $B$ has four dots.`,
        figure: { widget: 'algebra.function-arrows', params: { mode: 'one', nA: 3, nB: 4, f: [0, 0, 1, 0, 0], badges: 'function' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'injective-only' }, prompt: S`Make it injective while one dot of $B$ stays unused.` },
        reveal: S`Three arrows reach three different dots, and the fourth dot receives none.`
      },
      {
        type: 'check', id: 'surjective',
        title: 'Can every target be hit?',
        body: S`A function is <strong>surjective</strong> when every element of $B$ receives an arrow.`,
        question: S`With $3$ dots in $A$ and $4$ in $B$, is a surjective function possible?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, three arrows reach at most three dots', correct: true, feedback: S`Each input sends one arrow, so at most three targets are hit.` },
            { text: 'Yes, if one dot sends two arrows', feedback: S`A dot with two arrows breaks the definition of a function.` },
            { text: 'Yes, with a clever choice of targets', feedback: S`Choosing targets cannot create arrows. There are only three.` }
          ]
        },
        reveal: S`The outputs that are really hit form the <strong>range</strong>. The set $B$ of allowed outputs is the <strong>codomain</strong>. Surjective means that the two are equal. A <strong>bijection</strong> is both injective and surjective, so between finite sets it needs equal sizes.`
      },
      {
        type: 'derive', id: 'prove-injective',
        title: 'Prove it for a formula',
        body: S`Show that $f(x) = 3x + 4$ on the real numbers is a bijection.`,
        steps: [
          { text: S`Injective: suppose $f(a) = f(b)$.`, why: 'Show that equal outputs force equal inputs.' },
          { ask: S`Solve $3a + 4 = 3b + 4$.`, tex: S`3a = 3b \;\Rightarrow\; a = b`, why: S`Subtract $4$, then divide by $3$.` },
          { text: S`Surjective: take any real $y$.`, why: 'Every target must have a source.' },
          { ask: S`Which input reaches $y$?`, tex: S`x = \frac{y - 4}{3}, \quad f(x) = y`, why: S`This $x$ is a real number.` },
          { text: S`So $f$ has an inverse, $f^{-1}(y) = \frac{y-4}{3}$.`, why: S`This formula undoes $f$: subtract $4$, then divide by $3$.` }
        ]
      },
      {
        type: 'check', id: 'temperature',
        title: 'Run it backward',
        body: S`To turn Celsius into Fahrenheit, use $F = \frac{9}{5}C + 32$.`,
        question: S`Which Celsius temperature gives $50$ degrees Fahrenheit?`,
        answer: {
          kind: 'number', accept: [10], tolerance: 0, unit: 'degrees C',
          verify: () => (50 - 32) * 5 / 9,
          feedback: {
            122: S`That runs the function forward on $50$. You need the inverse: subtract $32$ first.`,
            90: S`Undo two things: first subtract $32$, then undo the factor $\frac95$ by multiplying by $\frac59$.`,
            '32.4': S`Subtracting $32$ first is right. To undo a multiplication by $\frac95$, multiply by $\frac59$.`
          }
        },
        hint: 'Undo the steps in reverse order.',
        reveal: S`$C = \frac59 (50 - 32) = 10$. An inverse undoes the last step first.`
      },
      {
        type: 'check', id: 'compose',
        title: 'Order of two machines',
        body: S`Let $g(x) = x + 2$ and $f(x) = 2x$. The arrows carry the input $1$ through $g$ first and then through $f$. This <strong>composition</strong> is written $f(g(x))$.`,
        question: 'Fill in the rule for each order.',
        figure: { widget: 'functions.composition', params: { x: 1, g: 'plus', f: 'double', order: 'fg' }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'slots',
          template: S`$\displaystyle {f(g(x)) = {0}}$ $\displaystyle {g(f(x)) = {1}}$`,
          tiles: [S`$2x + 4$`, S`$2x + 2$`, S`$3x + 2$`, S`$2x$`],
          solution: [S`$2x + 4$`, S`$2x + 2$`],
          feedback: {
            [S`0:$2x + 2$`]: S`In $f(g(x))$, add $2$ first, then double the whole result.`,
            [S`1:$2x + 4$`]: S`In $g(f(x))$, double first, then add $2$.`,
            [S`0:$3x + 2$`]: S`That adds the two rules. Here one rule feeds the other: put $x + 2$ into $f$.`
          }
        },
        reveal: S`The inner function runs first. With $x = 1$ the two orders give $6$ and $4$, so the order matters.`
      },
      {
        type: 'check', id: 'same-formula',
        title: 'Same formula, same function?',
        body: S`Let $p(x) = x^2$ for every real $x$. Let $q(x) = x^2$ only for real $x \ge 0$. Both have the codomain $\mathbb{R}$.`,
        question: S`What is true of $p$ and $q$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`They differ, and only $q$ is injective.`, correct: true, feedback: S`$p(-2) = p(2)$, so $p$ is not injective. On $x \ge 0$ no two inputs share a square.` },
            { text: 'They are the same function.', feedback: S`The formula is the same. The domain is part of a function, and $p$ accepts $-2$ while $q$ does not.` },
            { text: S`They differ, and $q$ is surjective.`, feedback: S`No square is negative, so $-1$ in the codomain is never reached. Neither function is surjective.` }
          ]
        },
        reveal: S`A function is a domain, a codomain, and a rule. Cut the codomain down to $y \ge 0$ as well, and $q$ becomes a bijection. Its inverse is $\sqrt{y}$.`
      },
      {
        type: 'counterexample', id: 'plus-minus',
        title: 'Two outputs',
        claim: S`The rule "send $x$ to a real number whose square is $x$" is a function on $\{0, 1, 4\}$.`,
        body: S`$A$ holds the inputs $0$, $1$, and $4$. Each arrow goes to one number whose square is the input.`,
        question: S`Which inputs could send a second arrow to another number in $B$?`,
        figure: { widget: 'algebra.function-arrows', params: { mode: 'one', nA: 3, nB: 5, f: [2, 3, 4, 0, 0], namesA: ['0', '1', '4'], namesB: ['-2', '-1', '0', '1', '2'], badges: 'none' }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$1$ and $4$`, correct: true, feedback: S`$1$ comes from $1$ and $-1$, and $4$ comes from $2$ and $-2$. Each has two possible outputs.` },
            { text: S`$4$ only`, feedback: S`$4$ does: both $2$ and $-2$ square to $4$. Test $1$ in the same way.` },
            { text: 'All three', feedback: S`Only $0$ squares to $0$, so the input $0$ has one output.` },
            { text: 'None', feedback: S`How many real numbers square to $4$? Remember the negative one.` }
          ]
        },
        reveal: S`Two outputs for one input break the definition. Asking for the square root that is at least $0$ repairs the rule.`,
        drops: 'The words "exactly one". A rule that leaves a choice open is not yet a function.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Check that each input has exactly one output.',
          'Test injective and surjective with arrows or with a short proof.',
          'Invert a function by undoing its steps in reverse order.'
        ]
      }
    ]
  });
})();
