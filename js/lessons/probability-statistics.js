/* Card lessons for the module "probability-statistics". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('probability-statistics', topicId, spec);

  register('counting-probability', {
    objective: S`Count ordered and unordered choices, turn counts into probabilities, and say when that is allowed.`,
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'merge',
        title: 'Merge the repeats',
        body: S`Four friends, A to D, need a driver and a navigator. Each row of two letters is one list: the driver first, then the navigator.`,
        figure: { widget: 'prob.counting', params: { n: 4, k: 2, merge: 0 }, controls: ['merge'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'merged' }, prompt: 'Now they only need two people to buy snacks. Use the switch to merge the lists that name the same pair.' },
        reveal: S`AB and BA are different as driver and navigator, yet they are one snack team. The $12$ ordered lists fold into $6$ pairs, two lists to a pair.`
      },
      {
        type: 'predict', id: 'three-seats',
        title: 'Add a third seat',
        body: S`The same four friends now fill three different jobs. That gives $4 \cdot 3 \cdot 2 = 24$ ordered lists.`,
        question: 'How many different groups of three are hiding in those 24 lists?',
        figure: { widget: 'prob.counting', params: { n: 4, k: 3, merge: 0 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$4$`, correct: true, feedback: S`Each group can be listed in $3 \cdot 2 \cdot 1 = 6$ orders, and $24 \div 6 = 4$.` },
            { text: S`$12$`, feedback: S`Halving worked for pairs. Three people can be ordered in $6$ ways, so six lists share one group.` },
            { text: S`$8$`, feedback: S`Dividing by $3$ accounts only for who comes first. The other two can still swap, so each group has $6$ lists.` }
          ]
        },
        then: { set: { merge: 1 }, animate: 'glide' },
        reveal: S`Four groups remain. Choosing three of four is the same as choosing the one person who stays home.`
      },
      {
        type: 'idea', id: 'multiply-divide',
        title: 'Multiply, then divide',
        body: S`<p>Multiply the choices seat by seat to count <strong>ordered</strong> lists. These are permutations.</p><p>When order does not matter, divide by the number of orders of one group, $k!$. These are combinations.</p><p>$$\binom{n}{k} = \frac{n(n-1)\cdots(n-k+1)}{k!}$$</p>`,
        figure: { widget: 'prob.counting', params: { n: 5, k: 2, merge: 0 }, controls: ['merge'] }
      },
      {
        type: 'check', id: 'sixty',
        title: 'Build sixty lists',
        body: 'The items are the friends. The slots are the jobs, with one friend in each.',
        figure: { widget: 'prob.counting', params: { n: 4, k: 2, merge: 0 }, controls: ['n', 'k'] },
        answer: { kind: 'manipulate', goal: { named: 'sixty' }, prompt: 'Choose how many friends and how many different jobs give exactly 60 ordered lists.' },
        hint: S`Write $60$ as a product of whole numbers that count down by one.`,
        reveal: S`$60 = 5 \cdot 4 \cdot 3$: five friends, three jobs. The first job has five choices, and each later job has one fewer.`
      },
      {
        type: 'check', id: 'eight-choose-three',
        title: 'Pick a tasting set',
        body: S`A tasting set holds three different teas out of eight. The order in the box does not matter.`,
        question: 'Build the number of possible sets.',
        answer: {
          kind: 'slots',
          template: S`$\dfrac{8 \cdot {0} \cdot {1}}{{2} \cdot 2 \cdot 1}$`,
          tiles: ['7', '6', '3', '5', '8'],
          solution: ['7', '6', '3'],
          also: [['6', '7', '3']],
          feedback: {
            '0:8': S`A tea cannot be picked twice. After the first pick, seven remain.`,
            '0:5': S`Three picks use $8$, then $7$, then $6$. The factor $5$ would belong to a fourth pick.`,
            '1:5': S`Three picks use $8$, then $7$, then $6$. The factor $5$ would belong to a fourth pick.`,
            '2:8': S`Divide by the orders of the three chosen teas. The eight teas on offer already count above the line.`
          }
        },
        hint: 'Count ordered picks on top, and the orders of three teas below.',
        reveal: S`$\dfrac{8 \cdot 7 \cdot 6}{3 \cdot 2 \cdot 1} = \dfrac{336}{6} = 56$ sets.`
      },
      {
        type: 'define', id: 'classical',
        title: 'Probability by counting',
        term: 'Probability with equally likely outcomes',
        symbol: S`$P(A) = \dfrac{|A|}{|\Omega|}$`,
        statement: S`The sample space $\Omega$ lists the possible outcomes, and an event $A$ is a set of them. The probability of $A$ is the share of outcomes that lie in $A$.`,
        hypotheses: ['There are finitely many outcomes.', 'Each outcome appears exactly once in the list.', 'All outcomes are equally likely.']
      },
      {
        type: 'check', id: 'meet-by-area',
        title: 'Measure instead of counting',
        body: S`Friends A and B arrive at random within one hour, and each waits equally long. A point records both arrival times. In the shaded band they meet. Times cannot be listed, so area replaces counting.`,
        figure: { widget: 'prob.geometric', params: { scene: 'meeting', size: 0.2 }, controls: ['count'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'three-quarters' }, prompt: 'Find a waiting time that gives a 75% chance to meet.' },
        hint: S`The two corner triangles, where they miss each other, must cover one quarter of the square.`,
        reveal: S`Wait half an hour. The two corner triangles fit together into a square of side $\tfrac12$ with area $\tfrac14$, so the band has area $\tfrac34$. This works because every region of equal area is equally likely.`
      },
      {
        type: 'counterexample', id: 'two-coins',
        title: 'Drop equal likelihood',
        claim: S`Two fair coins show $0$, $1$, or $2$ heads, so each result has probability $\tfrac{1}{3}$.`,
        body: S`Write the first coin, then the second: HH, HT, TH, TT. The coins are fair and do not affect each other, so these four ordered results are equally likely.`,
        question: 'What is the probability of exactly one head? Give a decimal.',
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0,
          verify: () => 0.5 * 0.5 + 0.5 * 0.5,
          feedback: {
            0.25: S`That is one ordered result. Two have exactly one head: HT and TH.`,
            '1/3': S`That trusts the three results to be equally likely. Count the four ordered results instead.`
          }
        },
        hint: 'Count the ordered results that hold exactly one H.',
        reveal: S`Two of four equally likely results have one head: $\tfrac{2}{4} = 0.5$. The other two results have $0.25$ each.`,
        drops: S`The list "$0$, $1$, $2$ heads" is complete, yet its entries are not equally likely. Counting needs outcomes that are.`
      },
      {
        type: 'derive', id: 'why-divide',
        title: 'Why the formula divides',
        body: S`Count the ordered lists of $k$ items from $n$ in two ways.`,
        figure: { widget: 'prob.counting', params: { n: 4, k: 3, merge: 0 }, controls: ['merge'], readout: false, caption: 'Four items, three places: each block is one group in all its orders.' },
        steps: [
          { text: S`Fill the $k$ places one at a time, with no repeats.`, why: S`This gives $n(n-1)\cdots(n-k+1)$ lists.` },
          { ask: 'Now build the same list in two stages. What comes first?', text: S`First choose which $k$ items appear. There are $\binom{n}{k}$ ways, by definition of the symbol.`, why: 'Order plays no part in this first stage.' },
          { ask: 'How many lists does one chosen group produce?', text: S`Each group can be ordered in $k!$ ways.`, why: S`There are $k$ choices for the first place, then $k - 1$, down to $1$.` },
          { tex: S`\binom{n}{k} \cdot k! = n(n-1)\cdots(n-k+1)`, why: S`Both sides count the same lists. Divide by $k!$.` }
        ]
      },
      {
        type: 'check', id: 'overlap',
        title: 'Count the overlap once',
        body: S`In a club of $40$, $25$ cycle, $18$ swim, and $8$ do both. One member is drawn, each equally likely.`,
        question: 'What is the probability that the member cycles, swims, or does both? Give a decimal.',
        answer: {
          kind: 'number', accept: [0.875], tolerance: 0.001,
          verify: () => (25 + 18 - 8) / 40,
          feedback: {
            1.075: S`$25 + 18$ counts the $8$ members who do both twice. A probability cannot exceed $1$.`,
            0.675: S`That leaves out the $8$ members who do both. They count too, once: $25 + 18 - 8$.`
          }
        },
        hint: 'How many members did you count twice?',
        reveal: S`$\dfrac{25 + 18 - 8}{40} = \dfrac{35}{40} = 0.875$. In probability, "A or B" includes both. Adding probabilities works without correction only when the events cannot happen together.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Test the edges',
        figure: { widget: 'prob.counting', params: { n: 5, k: 2, merge: 1 }, controls: ['k'] },
        tests: [
          { name: 'Choose everyone', result: S`$\binom{n}{n} = 1$. Only one group holds all items.` },
          { name: 'Choose no one', result: S`$\binom{n}{0} = 1$. There is one empty group. The convention $0! = 1$ makes the formula agree.` },
          { name: 'Repeats allowed', result: S`If an item may be used again, there are $n^k$ ordered lists, and these formulas no longer apply.` }
        ],
        answer: { kind: 'manipulate', goal: { state: 'k', near: 3, tolerance: 0.01 }, prompt: S`Two out of five can be chosen in $10$ ways. Find another group size with exactly $10$.` },
        reveal: S`Choosing which three go also chooses which two stay, so the counts agree. In general $\binom{n}{k} = \binom{n}{n-k}$.`
      },
      {
        type: 'check', id: 'birth-months',
        title: 'Guess a shared month',
        body: S`Five people each have a birth month. Treat all $12$ months as equally likely and independent.`,
        question: 'About what is the chance that at least two share a month?',
        answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 62, tolerance: 7, unit: '%', verify: () => 100 * (1 - (12 * 11 * 10 * 9 * 8) / 12 ** 5) },
        hint: 'Count the opposite event first: all five months differ.',
        reveal: S`All differ with chance $\dfrac{12 \cdot 11 \cdot 10 \cdot 9 \cdot 8}{12^5} \approx 0.38$. A shared month then has chance about $1 - 0.38 = 0.62$, which is more likely than not.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Multiply choices for ordered lists, and divide by the orders when only the group matters.',
          'Turn counts into probabilities after checking that outcomes are equally likely.',
          'Use the complement or subtract an overlap to count "at least one" and "or".'
        ]
      }
    ]
  });

  register('conditional-probability-bayes', {
    objective: S`Reverse a conditional probability with counts, and explain why the base rate matters.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'sort',
        title: 'Sort a thousand people',
        body: S`Each dot is one of $1000$ people. $1\%$ have a condition. The test is positive for $90\%$ of those who have it, and also for $5\%$ of those who do not.`,
        figure: { widget: 'prob.bayes-grid', params: { base: 0.01, sens: 0.9, spec: 0.95, stage: 0 }, controls: ['stage'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'positives' }, prompt: 'Keep only the people who tested positive.' },
        reveal: S`Only about $9$ of the $59$ positives have the condition, near $15\%$. The healthy are so many that $5\%$ of them outnumber the ill who are caught.`
      },
      {
        type: 'check', id: 'count-positives',
        title: 'Count the positives',
        body: S`In another group of $1000$ people, $2\%$ have the condition. The test finds $90\%$ of them and also flags $5\%$ of the others.`,
        question: S`How many people test positive?`,
        answer: {
          kind: 'number', accept: [67], tolerance: 0, verify: () => 0.9 * 20 + 0.05 * 980,
          feedback: {
            18: S`Those are the positives who have the condition. The test also flags healthy people.`,
            49: S`Those are the healthy people who are flagged. Add the ones who have the condition.`
          }
        },
        reveal: S`$20$ people have the condition, and $18$ of them test positive. Of the other $980$, $5\%$ or $49$ do too. Together that makes $67$.`
      },
      {
        type: 'predict', id: 'commoner',
        title: 'Make it common',
        body: S`The same test now screens a group where $10\%$ have the condition.`,
        question: 'What share of the positive results come from people who have it?',
        figure: { widget: 'prob.bayes-grid', params: { base: 0.01, sens: 0.9, spec: 0.95, stage: 2 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`Still about $15\%$`, feedback: S`The test is unchanged, yet the mix of people it screens is not. More of the positives are now ill.` },
            { text: S`About two thirds`, correct: true, feedback: S`About $90$ true positives meet $45$ false ones.` },
            { text: S`About $90\%$`, feedback: S`$90\%$ is the share of ill people who are caught. Some positives are still healthy.` }
          ]
        },
        then: { set: { base: 0.1 }, animate: 'glide' },
        reveal: S`With $100$ ill and $900$ healthy, expect $90$ true and $45$ false positives: $90/135 \approx 67\%$.`
      },
      {
        type: 'discover', id: 'base-rate',
        title: 'Move the base rate',
        body: S`The <strong>base rate</strong> is the share of all people who have the condition. Keep the same test, change the base rate, and watch who fills the positive group.`,
        figure: { widget: 'prob.bayes-grid', params: { base: 0.01, sens: 0.9, spec: 0.95, stage: 2 }, controls: ['base'] },
        answer: { kind: 'manipulate', goal: { named: 'even-chance' }, prompt: 'Raise the base rate until at least half of the positives have the condition.' },
        reveal: S`With the same test accuracy, raising the base rate changes the posterior probability. Above about $5\%$, true positives outnumber false positives.`
      },
      {
        type: 'idea', id: 'shrink',
        title: 'Shrink the world',
        body: S`<p>Once you learn that $B$ happened, only the outcomes in $B$ remain. The <strong>conditional probability</strong> $P(A \mid B)$ is the share of $B$ that also lies in $A$. The bar reads "given".</p><p>Here $B$ is "tested positive" and $A$ is "has the condition". Switch to the positives only.</p>`,
        figure: { widget: 'prob.bayes-grid', params: { base: 0.02, sens: 0.9, spec: 0.95, stage: 1 }, controls: ['stage'] }
      },
      {
        type: 'check', id: 'gather',
        title: 'Gather the paths',
        body: S`A bus is late ($B$) with chance $0.7$ on rainy days ($A$) and $0.1$ on dry days ($A^c$). Rain has chance $0.4$.`,
        figure: { widget: 'prob.tree', params: { pA: 0.4, pB: 0.7, qB: 0.1, gather: 0 }, controls: ['gather'] },
        answer: { kind: 'manipulate', goal: { named: 'gathered' }, prompt: 'Collect every path that ends with a late bus.' },
        reveal: S`Late buses come from two paths: rainy, $0.28$, and dry, $0.06$. Together $0.34$.`
      },
      {
        type: 'check', id: 'was-it-rain',
        title: 'Was it raining?',
        body: S`The bus is late. The rainy path has probability $0.28$ and the dry path $0.06$.`,
        question: 'Build the chance that it rained, given the late bus.',
        answer: {
          kind: 'slots',
          template: S`$P(\text{rain} \mid \text{late}) = \dfrac{0.28}{{0} + {1}}$`,
          tiles: ['0.28', '0.06', '0.4', '0.1'],
          solution: ['0.28', '0.06'],
          also: [['0.06', '0.28']],
          feedback: {
            '0:0.4': S`$0.4$ is the chance of rain before you know anything. The bottom collects the late days only.`,
            '1:0.4': S`$0.4$ is the chance of rain before you know anything. The bottom collects the late days only.`,
            '1:0.1': S`$0.1$ is the chance of a late bus on a dry day. You need the whole dry path, $0.6 \cdot 0.1$.`,
            '0:0.1': S`$0.1$ is the chance of a late bus on a dry day. You need the whole dry path, $0.6 \cdot 0.1$.`
          }
        },
        hint: 'The denominator is every way to get a late bus.',
        reveal: S`$\dfrac{0.28}{0.34} \approx 0.82$. A late bus raises the chance of rain from $0.4$ to about $0.82$.`
      },
      {
        type: 'define', id: 'bayes',
        title: "Bayes' rule",
        term: "Bayes' rule",
        symbol: S`$P(A \mid B) = \dfrac{P(B \mid A)\,P(A)}{P(B)}$`,
        statement: S`The chance of $A$ after seeing $B$ equals the chance of $B$ under $A$, weighted by the chance of $A$ before, and divided by the chance of $B$ overall.`,
        hypotheses: [S`$P(B) > 0$, so that conditioning on $B$ makes sense.`, S`$P(A) > 0$ for $P(B \mid A)$ to be defined.`, S`$P(B)$ counts every way $B$ can happen.`]
      },
      {
        type: 'derive', id: 'two-readings',
        title: 'Two readings of one overlap',
        body: S`The overlap $A \cap B$, where both happen, can be reached from either side.`,
        figure: { widget: 'prob.tree', params: { pA: 0.4, pB: 0.7, qB: 0.1, gather: 0 }, controls: [], locked: true, readout: false, caption: S`The bus again: $A$ is rain and $B$ is a late bus.` },
        steps: [
          { tex: S`P(A \mid B) = \dfrac{P(A \cap B)}{P(B)}`, why: 'This is the definition of a conditional probability.' },
          { ask: S`Now read the same overlap starting from $A$. What is it?`, tex: S`P(A \cap B) = P(B \mid A)\,P(A)`, why: S`The definition again, with $A$ as the given event.` },
          { tex: S`P(A \mid B) = \dfrac{P(B \mid A)\,P(A)}{P(B)}`, why: 'Substitute the second line into the first.' },
          { ask: S`How can $B$ happen?`, tex: S`P(B) = P(B \mid A)P(A) + P(B \mid A^c)P(A^c)`, why: S`Either $A$ happens or it does not. The two routes cannot overlap. This needs $0 < P(A) < 1$.` }
        ]
      },
      {
        type: 'counterexample', id: 'swap',
        title: 'Swap the bar',
        claim: S`$P(A \mid B) = P(B \mid A)$.`,
        body: S`Draw one card from a standard deck of $52$. It has $12$ face cards, and $4$ kings among them.`,
        question: S`What is $P(\text{king} \mid \text{face})$? A fraction is fine.`,
        answer: {
          kind: 'number', accept: [1 / 3], tolerance: 0.004,
          verify: () => 4 / 12,
          feedback: {
            1: S`That is $P(\text{face} \mid \text{king})$: every king is a face card. Here the face card is what you know.`,
            0.0769: S`That is $\tfrac{4}{52}$, the chance of a king before you learn anything.`
          }
        },
        reveal: S`$P(\text{king} \mid \text{face}) = \tfrac{4}{12} = \tfrac{1}{3}$, while $P(\text{face} \mid \text{king}) = 1$.`,
        drops: S`Swapping the two sides changes which group you stand in. The values agree only when $P(A) = P(B)$, or when $A$ and $B$ never happen together.`
      },
      {
        type: 'check', id: 'second-test',
        title: 'Test twice',
        body: S`With a $1\%$ base rate, one positive result gave about $15\%$. A second test, equally accurate, is also positive. For people of the same status, its errors are independent of the first.`,
        question: 'About how likely is the condition now?',
        answer: {
          kind: 'estimate', min: 0, max: 100, step: 1, value: 77, tolerance: 7, unit: '%',
          verify: () => 100 * (0.01 * 0.9 * 0.9) / (0.01 * 0.9 * 0.9 + 0.99 * 0.05 * 0.05)
        },
        hint: S`Start again from $15\%$ as the new base rate.`,
        reveal: S`The ill pass both tests with chance $0.01 \cdot 0.81 = 0.0081$, the healthy with $0.99 \cdot 0.0025 \approx 0.0025$. So $\dfrac{0.0081}{0.0081 + 0.0025} \approx 0.77$. Two tests that tend to fail on the same people would tell you less.`
      },
      {
        type: 'limits', id: 'useless',
        title: 'Try a useless test',
        body: S`A test flags half of the ill and half of the healthy. Slide the base rate $b$ and read the share of ill among the positives.`,
        figure: { widget: 'prob.bayes-grid', params: { base: 0.1, sens: 0.5, spec: 0.5, stage: 2 }, controls: ['base'] },
        question: 'After a positive result, how likely is the condition?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$b$`, correct: true, feedback: S`The result carries no information, so you keep what you believed.` },
            { text: S`$\tfrac{1}{2}$`, feedback: S`$\tfrac12$ is how often the test says yes. It does not replace the base rate.` },
            { text: S`$\tfrac{b}{2}$`, feedback: S`That is the chance of being ill and positive. Divide by the chance of a positive, which is $\tfrac12$.` }
          ]
        },
        tests: [
          { name: 'No false alarms', result: S`Every positive is ill, whatever the base rate above $0$.` }
        ],
        reveal: S`$P(+) = 0.5b + 0.5(1 - b) = 0.5$, so $P(\text{ill} \mid +) = \dfrac{0.5b}{0.5} = b$. Evidence that is equally likely either way changes nothing.`
      },
      {
        type: 'check', id: 'dna',
        title: 'Weigh a match',
        body: S`A forensic match wrongly appears for $1$ in $10\,000$ innocent people. A city holds $100\,000$ innocent people and $1$ guilty one, who always matches.`,
        question: 'One person, picked at random from the city, matches. How likely is guilt?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`About $1$ in $11$`, correct: true, feedback: S`About $10$ innocent matches join the single guilty one.` },
            { text: S`$99.99\%$`, feedback: S`This treats "innocent people rarely match" as "a match is rarely innocent". The two conditionals differ.` },
            { text: S`About $1$ in $10\,000$`, feedback: S`That is the false match rate. The match has moved the odds far above the starting $1$ in $100\,001$.` }
          ]
        },
        reveal: S`Test everyone, and expect $100\,000 \cdot 0.0001 = 10$ innocent matches beside the guilty one. So a match means guilt with chance about $\tfrac{1}{11}$. A suspect picked because of other evidence starts from better odds than $1$ in $100\,001$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read $P(A \mid B)$ as the share of $A$ inside the group where $B$ happened.`,
          'Reverse a conditional with a count of people or a tree of paths.',
          'Keep the base rate in view, and do not swap the two sides of the bar.'
        ]
      }
    ]
  });

  register('sampling-inference', {
    objective: S`Use the spread of a sample statistic to read a confidence interval and a p-value exactly.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'fifty-studies',
        title: 'Catch the true mean',
        body: S`Each flat bar is the interval that one of fifty studies reports from its own sample. The upright line is the true mean, which the studies cannot see. A red bar misses it.`,
        figure: { widget: 'prob.confidence', params: { level: 95, n: 16, shown: 50 }, controls: ['level'] },
        answer: { kind: 'manipulate', goal: { named: 'catch-all' }, prompt: 'Change the confidence level until no interval misses the line.' },
        reveal: S`Higher confidence buys more catches with wider intervals. An interval wide enough to catch everything says less about where the mean is, and a fresh batch of fifty could still miss.`
      },
      {
        type: 'predict', id: 'bigger-n',
        title: 'Collect four times the data',
        body: S`Each study now measures $64$ values instead of $16$. The confidence level stays at $95\%$.`,
        question: 'What happens to the width of the intervals?',
        figure: { widget: 'prob.confidence', params: { level: 95, n: 16, shown: 50, seed: 8 }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Half as wide', correct: true, feedback: S`The width follows $1/\sqrt{n}$, and $\sqrt{64/16} = 2$.` },
            { text: 'A quarter as wide', feedback: S`Four times the data divides the width by $\sqrt4$, which is $2$.` },
            { text: 'The same, but fewer misses', feedback: S`The miss rate is set by the confidence level. Extra data shrinks the width instead.` }
          ]
        },
        then: { set: { n: 64 }, animate: 'glide' },
        reveal: S`The half width falls from $7.3$ to $3.7$. Here $47$ of $50$ intervals catch the mean before and after. The catch rate belongs to the $95\%$, and the extra data buys precision.`
      },
      {
        type: 'idea', id: 'procedure',
        title: 'What 95% describes',
        body: S`<p>The $95\%$ belongs to the <strong>procedure</strong>: over many repeated samples, about $95$ in $100$ intervals built this way contain the true mean.</p><p>The true mean is fixed. One finished interval either contains it or does not. Draw new samples and watch the number of misses change.</p>`,
        figure: { widget: 'prob.confidence', params: { level: 95, n: 16, shown: 50, seed: 3 }, controls: ['sample'] }
      },
      {
        type: 'check', id: 'finished',
        title: 'Read one interval',
        body: S`A study times $9$ waits and reports a $95\%$ confidence interval of $(37, 53)$ minutes for the mean wait.`,
        figure: { widget: 'prob.confidence-interval', params: { level: 95, n: 9, seed: 1218 }, controls: ['reveal'], readout: false },
        question: 'Which reading is correct?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`The method that built it captures the true mean in about $95\%$ of repeated samples.`, correct: true, feedback: S`The $95\%$ rates the method across repeated samples, before any one result.` },
            { text: S`There is a $95\%$ probability the true mean lies in $(37, 53)$.`, feedback: S`Once the numbers are fixed, a fixed mean is in or out. The $95\%$ refers to the method.` },
            { text: S`$95\%$ of waiting times lie between $37$ and $53$ minutes.`, feedback: S`The interval estimates the mean. Single waits vary far more than an average of many waits does.` }
          ]
        },
        hint: 'Which of these could you check by repeating the study many times?',
        reveal: S`Lift the cover: this interval caught the mean, and about one in twenty built this way would miss. A real study has no cover to lift, so it can only quote how reliable the method is.`
      },
      {
        type: 'discover', id: 'averages',
        title: 'Pile up averages',
        body: S`The upper graph is a lopsided population of single values, with spread $\sigma = 1.2$. The lower graph piles up averages, one for each sample of size $n$.`,
        figure: { widget: 'prob.clt', params: { pop: 'skewed', n: 4, time: 0.45 }, controls: ['n', 'time'] },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: 'Make the averages spread at most a quarter as much as single values.' },
        reveal: S`For independent values, the spread of the average is $\sigma / \sqrt{n}$, so a quarter needs $n \ge 16$. The pile also looks more like a bell, even though the population is skewed.`
      },
      {
        type: 'define', id: 'interval',
        title: 'The interval for a mean',
        term: 'Confidence interval for a mean',
        symbol: S`$\bar{x} \pm z^* \dfrac{\sigma}{\sqrt{n}}$`,
        statement: S`The standard error $\sigma/\sqrt{n}$ is the spread of $\bar{x}$ across samples. The critical value $z^*$ sets the confidence: for $95\%$, $z^* \approx 1.96$.`,
        hypotheses: ['The values are a random sample, independent of one another.', S`The population spread $\sigma$ is known and finite.`, S`The population is normal, or $n$ is large enough for $\bar{x}$ to be nearly normal.`]
      },
      {
        type: 'check', id: 'build-interval',
        title: 'Build an interval',
        body: S`$36$ randomly chosen packets average $62$ g. Past records give $\sigma = 15$ g.`,
        question: S`Build the $95\%$ interval.`,
        answer: {
          kind: 'slots',
          template: S`$62 \pm {0} \cdot \dfrac{{1}}{{2}}$`,
          tiles: ['1.96', '15', '6', '36', '62'],
          solution: ['1.96', '15', '6'],
          feedback: {
            '2:36': S`The spread of an average shrinks with $\sqrt{n}$. Use $\sqrt{36} = 6$.`,
            '1:62': S`$62$ is the estimate, already at the center. The fraction needs the spread of single packets.`,
            '0:6': S`The first factor is the critical value for $95\%$. It comes from the normal curve, whatever the sample says.`
          }
        },
        hint: 'Critical value, times spread, over the root of the sample size.',
        reveal: S`$1.96 \cdot \dfrac{15}{6} = 4.9$, so the interval is $(57.1,\ 66.9)$ g.`
      },
      {
        type: 'check', id: 'settle',
        title: 'Shrink the typical miss',
        body: S`A share of heads is a sample mean too. Each line follows one run of tosses. The typical miss of its share from $0.5$ is the standard error $0.5/\sqrt{n}$.`,
        figure: { widget: 'prob.large-numbers', params: { p: 0.5, n: 60 }, controls: ['more', 'sample'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'within-two-percent' }, prompt: 'Run enough trials for a typical miss of at most 0.02.' },
        reveal: S`A coin needs $n \ge 625$, since $0.5/\sqrt{625} = 0.02$. Half the miss costs four times the data. The share settles, while the surplus count of heads tends to wander farther.`
      },
      {
        type: 'discover', id: 'cutoff',
        title: 'Set a false alarm rate',
        body: S`A <strong>test statistic</strong> counts standard errors from "no effect". The red curve shows it when there is no effect. Past the upright line, such a study is a false alarm.`,
        figure: { widget: 'prob.hypothesis', params: { cut: 0.7, effect: 0.5, n: 16 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'five-percent' }, prompt: S`Drag the line until the false alarm rate is $5\%$.` },
        reveal: S`The cutoff sits near $1.645$ standard errors. The $5\%$ is the level $\alpha$, chosen before you look at the data. This test watches one direction only. A two-sided test splits the $5\%$ and cuts at $\pm 1.96$.`
      },
      {
        type: 'idea', id: 'p-value',
        title: 'The p-value',
        body: S`<p>Assume the <strong>null hypothesis</strong>, the claim of no effect. The <strong>p-value</strong> is the probability, under that assumption, of a result at least as extreme as the one you got.</p><p>Here the statistic came out $2.15$ standard errors from $0$. The two shaded tails hold every result at least that far out, about $3\%$. If $p$ is at most $\alpha$, you reject the null and call the result <strong>significant</strong>.</p>`,
        figure: { widget: 'prob.normal', params: { a: -2.15, b: 2.15, side: 'outside' }, controls: [], locked: true }
      },
      {
        type: 'check', id: 'p-statements',
        title: 'Judge a p-value',
        body: S`A test of "no difference" gives $p = 0.03$.`,
        question: 'Which statements follow? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`If there were no difference, results at least this extreme would occur about $3\%$ of the time.`, correct: true, feedback: S`This is the definition, read with these numbers.` },
            { text: S`At level $0.05$, the null is rejected.`, correct: true, feedback: S`$0.03$ is at most $0.05$, so the rule says reject.` },
            { text: S`The probability that there is no difference is $3\%$.`, feedback: S`The p-value was computed by assuming no difference. It cannot also measure how likely that assumption is.` },
            { text: S`The difference is large.`, feedback: S`A tiny difference measured on a huge sample can also give $p = 0.03$. Report the size separately.` }
          ]
        },
        hint: 'Ask what was assumed in order to compute the number.',
        reveal: S`A p-value is a probability about data, given the null. It says nothing directly about the probability of the null or the size of an effect.`
      },
      {
        type: 'counterexample', id: 'no-effect',
        title: 'A real effect, missed',
        claim: S`If a test is not significant, there is no effect.`,
        body: S`This effect is real: $0.3$ standard deviations. The hatched area $\beta$ is the chance that a study of $9$ values misses it.`,
        figure: { widget: 'prob.hypothesis', params: { cut: 1.65, effect: 0.3, n: 9, tries: false }, controls: ['n'] },
        question: 'What should a small study that finds nothing conclude?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The data cannot rule out an effect of this size.', correct: true, feedback: S`With $n = 9$ the test misses this effect about $77\%$ of the time.` },
            { text: 'The effect has been shown to be zero.', feedback: S`The effect is there. Look at the hatched area: most studies with $n = 9$ miss it.` },
            { text: 'The test was done wrongly.', feedback: S`The test behaved as designed. It has little power with so few values.` }
          ]
        },
        reveal: S`Power is the chance to detect a given effect. Raise $n$ to $49$ and it climbs from about $23\%$ to about $67\%$.`,
        drops: S`"Not significant" says the data fit the null. With little power, they would often fit it even when the effect is real.`
      },
      {
        type: 'check', id: 'many-nulls',
        title: 'Count the false alarms',
        body: S`A screening lab tests $300$ compounds with no effect, each at significance level $0.05$.`,
        question: 'About how many will be flagged anyway?',
        answer: { kind: 'estimate', min: 0, max: 60, step: 1, value: 15, tolerance: 2, verify: () => 300 * 0.05 },
        reveal: S`$300 \cdot 0.05 = 15$ expected false alarms. A lone "significant" result from a large search needs confirmation.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Say what $95\%$ confidence means: a success rate of the method over repeated samples.`,
          S`Build an interval from an estimate and the standard error $\sigma/\sqrt{n}$.`,
          'Read a p-value as the chance of data this extreme, assuming the null.'
        ]
      }
    ]
  });

  register('random-variables', {
    objective: S`Weigh each value by its probability to find the mean and spread of a random quantity.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'fair-price',
        title: 'Price the spinner',
        body: S`A spinner pays $0$, $5$, or $20$ points with chances $0.5$, $0.3$, and $0.2$. Each weight on the beam is a chance placed at its payout.`,
        figure: { widget: 'prob.expected-value', params: { price: 9, spins: 0 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'fair' }, prompt: 'Move the price until the beam balances.' },
        reveal: S`The beam balances at $5.5 = 0(0.5) + 5(0.3) + 20(0.2)$. The balance point of the chances is the fair price of one spin.`
      },
      {
        type: 'predict', id: 'many-spins',
        title: 'Spin many times',
        body: S`Now you pay $5.50$ and spin again and again.`,
        question: 'What will the average payout per spin do?',
        figure: { widget: 'prob.expected-value', params: { price: 5.5, spins: 0, seed: 22 }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Settle near 5.5, though no single spin pays it', correct: true, feedback: S`Single spins pay $0$, $5$, or $20$. Their running average drifts toward $5.5$.` },
            { text: 'Equal 5.5 after every few spins', feedback: S`A few spins can average far from $5.5$. The average settles only over many.` },
            { text: 'Settle near 5, the middle payout', feedback: S`The middle value ignores the chances. The rare $20$ pulls the average above $5$.` }
          ]
        },
        then: { set: { spins: 300 }, animate: 'glide' },
        reveal: S`After $300$ spins this run averages $5.45$. Luck leaves a gap, and the gap tends to shrink as spins pile up. The long-run value, $5.5$, is the expected value.`
      },
      {
        type: 'define', id: 'expectation',
        title: 'Expected value and variance',
        term: 'Expected value',
        symbol: S`$E[X] = \sum x\,p(x)$`,
        statement: S`A random variable $X$ gives a number to each outcome, with $p(x) = P(X = x)$. $E[X]$ weighs each value by its probability, and $\operatorname{Var}(X) = E[(X - E[X])^2]$ measures spread around it.`,
        hypotheses: [S`$X$ takes values in a finite or countable list.`, 'The probabilities are not negative and add to 1.', S`For infinite lists, $\sum |x|\,p(x)$ is finite. The variance also needs $\sum x^2 p(x)$ to be finite.`]
      },
      {
        type: 'check', id: 'new-spinner',
        title: 'Weigh a new spinner',
        body: S`Another spinner pays $2$, $4$, or $10$ points with chances $0.5$, $0.3$, and $0.2$.`,
        question: 'What is its expected payout?',
        answer: {
          kind: 'number', accept: [4.2], tolerance: 0.001,
          verify: () => 2 * 0.5 + 4 * 0.3 + 10 * 0.2,
          feedback: {
            '16/3': S`That is the plain average of $2, 4, 10$. It ignores that $2$ comes up most often.`,
            5.33: S`That is the plain average of $2, 4, 10$. It ignores that $2$ comes up most often.`,
            16: S`You added the payouts. Multiply each by its chance first.`
          }
        },
        hint: 'Weigh each payout by its own chance, then add.',
        reveal: S`$2(0.5) + 4(0.3) + 10(0.2) = 1 + 1.2 + 2 = 4.2$ points.`
      },
      {
        type: 'discover', id: 'recut',
        title: 'Recut the spinner',
        body: S`The payouts are $0$, $5$, and $20$ again, and the price is now $10$. The beam tips, because a spin is worth only $5.5$.`,
        figure: { widget: 'prob.expected-value', params: { price: 10, spins: 0 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'expected-ten' }, prompt: 'Drag the two dividing marks on the spinner until a spin is worth 10.' },
        hint: S`Give the $20$ a larger slice.`,
        reveal: S`For example, chances $0.2$, $0.4$, $0.4$ give $0(0.2) + 5(0.4) + 20(0.4) = 10$. The payouts stayed the same. Moving chance toward the large prize moved the balance point.`
      },
      {
        type: 'derive', id: 'variance-shortcut',
        title: 'A shorter route to variance',
        body: S`Write $\mu = E[X]$. It is a fixed number, so it can leave an expectation.`,
        steps: [
          { tex: S`\operatorname{Var}(X) = E[(X - \mu)^2]`, why: 'This is the definition.' },
          { ask: 'Expand the square. What three terms appear?', tex: S`E[X^2 - 2\mu X + \mu^2]`, why: 'Ordinary algebra inside the expectation.' },
          { tex: S`E[X^2] - 2\mu E[X] + \mu^2`, why: 'Expectation is linear: constants come out and sums split.' },
          { ask: S`$E[X]$ is a number you have named. Which one?`, tex: S`\operatorname{Var}(X) = E[X^2] - \mu^2`, why: S`Put $E[X] = \mu$, so $-2\mu^2 + \mu^2 = -\mu^2$.` }
        ]
      },
      {
        type: 'check', id: 'spinner-variance',
        title: 'Measure the swing',
        body: S`The first spinner pays $0$, $5$, or $20$ points with chances $0.5$, $0.3$, and $0.2$. Its mean is $5.5$.`,
        question: 'What is the variance of its payout, in squared points?',
        answer: {
          kind: 'number', accept: [57.25], tolerance: 0.01,
          verify: () => 0.5 * (0 - 5.5) ** 2 + 0.3 * (5 - 5.5) ** 2 + 0.2 * (20 - 5.5) ** 2,
          feedback: {
            87.5: S`That is $E[X^2]$. The square of the mean still has to come off.`,
            82: S`You subtracted $5.5$. Subtract its square, $30.25$.`,
            7.57: S`That is the standard deviation. The variance is its square.`
          }
        },
        hint: S`Find $E[X^2]$ first: square each payout, then weigh it by its chance.`,
        reveal: S`$E[X^2] = 25(0.3) + 400(0.2) = 87.5$, so the variance is $87.5 - 5.5^2 = 57.25$. Its root is about $7.6$ points. One spin often lands far from the mean.`
      },
      {
        type: 'counterexample', id: 'reciprocal',
        title: 'Move E through a curve',
        claim: S`$E\!\left[\tfrac{1}{X}\right] = \dfrac{1}{E[X]}$.`,
        body: S`Let $X$ be $1$ or $3$, each with chance $\tfrac12$. So $E[X] = 2$.`,
        question: S`Find $E\!\left[\tfrac{1}{X}\right]$.`,
        answer: {
          kind: 'number', accept: [2 / 3], tolerance: 0.004,
          verify: () => 0.5 * (1 / 1) + 0.5 * (1 / 3),
          feedback: {
            0.5: S`That is $1 / E[X]$. Take reciprocals first, then average them.`,
            '4/3': S`You added the reciprocals without their chances of $\tfrac12$.`
          }
        },
        reveal: S`$\tfrac12 \cdot 1 + \tfrac12 \cdot \tfrac13 = \tfrac23$, while $1/E[X] = \tfrac12$.`,
        drops: S`Expectation always passes through a line $aX + b$. Through a curved function such as $1/x$ it usually does not.`
      },
      {
        type: 'discover', id: 'binomial-shape',
        title: 'Count the successes',
        body: S`$X$ counts successes in $n$ independent tries, each with chance $p$. The highlighted bar is $P(X = 3)$.`,
        figure: { widget: 'prob.binomial', params: { n: 10, p: 0.3, lo: 3, hi: 3 }, controls: ['n', 'p'] },
        answer: { kind: 'manipulate', goal: { named: 'mean-six' }, prompt: S`Bring the mean, shown below the graph, to $6$.` },
        reveal: S`The mean is $np$, so any pair with $np = 6$ works. Each try adds $p$ to the expected count.`
      },
      {
        type: 'check', id: 'binomial-term',
        title: 'Build one bar',
        body: S`A device has six independent parts, and each fails with chance $0.3$. $X$ counts the failures.`,
        figure: { widget: 'prob.binomial', params: { n: 6, p: 0.3, lo: 2, hi: 2 }, controls: [], locked: true, readout: false },
        question: 'Build the chance that exactly two fail.',
        answer: {
          kind: 'slots',
          template: S`$P(X = 2) = \dbinom 6 2\,({0})^2\,({1})^4$`,
          tiles: ['0.3', '0.7', '0.2', '0.6'],
          solution: ['0.3', '0.7'],
          feedback: {
            '0:0.7': S`The power $2$ belongs to the two failures, and each failure has chance $0.3$.`,
            '1:0.3': S`The other four parts do not fail, each with chance $1 - 0.3$.`,
            '0:0.2': S`The $2$ failures are already counted by the power. The base is the chance of one failure, $0.3$.`,
            '1:0.6': S`$0.6$ is $0.3$ twice. A part that survives has chance $1 - 0.3$.`
          }
        },
        hint: 'Two parts fail and four survive.',
        reveal: S`$\binom{6}{2} = 15$ ways to pick the two, each with probability $0.3^2 \cdot 0.7^4$. The product is about $0.324$.`
      },
      {
        type: 'check', id: 'peg-board',
        title: 'Drop balls through pegs',
        body: S`At each row a ball bounces right with chance $p$. Its final bin counts the bounces to the right, so it is a binomial count with mean $np$. This board has $n = 10$ rows.`,
        figure: { widget: 'prob.galton', params: { rows: 10, p: 0.5, drop: 150 }, controls: ['drop', 'p'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'mean-seven' }, prompt: 'Set the board so that the expected bin is 7.' },
        hint: S`Which chance times $10$ rows gives $7$?`,
        reveal: S`With $n = 10$, the mean $np = 7$ needs $p = 0.7$. Drop the balls: the pile centers near bin $7$, and single balls still scatter around it.`
      },
      {
        type: 'limits', id: 'shift-scale',
        title: 'Shift and stretch',
        tests: [
          { name: 'Add a constant', result: S`$E[X + b] = E[X] + b$, and the variance does not change.` },
          { name: S`Multiply by $a$`, result: S`$E[aX] = aE[X]$, and $\operatorname{Var}(aX) = a^2 \operatorname{Var}(X)$.` },
          { name: 'A constant variable', result: 'Its variance is zero, and its mean is that constant.' },
          { name: 'Units', result: S`Variance has squared units. Its square root $\sigma$ has the units of $X$.` }
        ]
      },
      {
        type: 'check', id: 'premium',
        title: 'Price a warranty',
        body: S`A warranty pays USD $400$ if a phone screen breaks, with chance $0.06$, and nothing otherwise.`,
        question: 'What payout, in USD, does the seller expect per warranty?',
        answer: {
          kind: 'estimate', min: 0, max: 100, step: 1, value: 24, tolerance: 2, unit: 'USD',
          verify: () => 400 * 0.06
        },
        reveal: S`$400 \cdot 0.06 = 24$ USD. A seller who charges less loses money on average. This ignores other costs and assumes the chance is right.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find an expected value by weighing each value by its probability.',
          S`Use $E[X^2] - (E[X])^2$ for the variance.`,
          S`Recognize a binomial count, with mean $np$, when tries are independent and alike.`
        ]
      }
    ]
  });

  register('continuous-distributions', {
    objective: S`Read probability as area under a density, and move between values, cumulative probabilities, and percentiles.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'three-quarters',
        title: 'Shade the wait',
        body: S`A bus arrives at a time spread evenly between $1$ and $5$ minutes from now. In the upper graph, the shaded area is the chance that it has come by the marker.`,
        figure: { widget: 'prob.density-cdf', params: { law: 'uniform', x: 2 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'x', near: 4, tolerance: 0.05 }, prompt: S`Drag the marker until the chance is $75\%$.` },
        reveal: S`The marker stands at $4$ minutes, with three of the four possible minutes shaded. The box is $4$ wide and $\tfrac14$ high, so its whole area is $1$.`
      },
      {
        type: 'predict', id: 'exact-time',
        title: 'One exact instant',
        body: S`The shaded area is still the chance that the bus has come by the marker. The question is about a single instant, one upright line in the box.`,
        question: S`What is the chance that it arrives at exactly $3$ minutes, to unlimited precision?`,
        figure: { widget: 'prob.density-cdf', params: { law: 'uniform', x: 4 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$`, correct: true, feedback: S`A single point has no width, so no area sits above it.` },
            { text: S`$\tfrac{1}{4}$`, feedback: S`$\tfrac{1}{4}$ is the chance of a whole minute, such as $2.5$ to $3.5$. A single instant has no width.` },
            { text: 'A tiny positive number', feedback: S`Every instant gets the same chance here. Any positive number, repeated over infinitely many instants, adds to more than $1$.` }
          ]
        },
        then: { set: { x: 3 }, animate: 'glide' },
        reveal: S`The shaded half is the chance of a bus by minute $3$. The upright line at $3$ has no width, so it holds no area and adds no chance. Some instant still happens, so zero chance does not mean impossible.`
      },
      {
        type: 'discover', id: 'median',
        title: 'Split the area',
        body: S`Another wait: short ones are common, long ones rare. The upper curve is its density. The lower curve records the area up to the marker.`,
        figure: { widget: 'prob.density-cdf', params: { law: 'exponential', x: 3 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'median' }, prompt: 'Drag the marker until half of the area is on each side.' },
        reveal: S`That point is the <strong>median</strong>. It is near $1.04$ minutes, though the mean of this wait is $1.5$. The long tail of rare, long waits pulls the mean past the median.`
      },
      {
        type: 'idea', id: 'area',
        title: 'Area, then height',
        body: S`<p>The <strong>density</strong> $f(x)$ says how thickly probability is spread. Area over an interval is its probability.</p><p>The <strong>cumulative function</strong> $F(x) = P(X \le x)$ adds that area up. Its slope is the density.</p>`,
        figure: { widget: 'prob.density-cdf', params: { law: 'normal', x: 3 }, controls: ['law'] }
      },
      {
        type: 'define', id: 'density',
        title: 'Density',
        term: 'Probability density',
        symbol: S`$P(a \le X \le b) = \int_a^b f(x)\,dx$`,
        statement: S`$X$ has density $f$ when the probability of every interval is the area under $f$ above it. Then $F'(x) = f(x)$ wherever $f$ is continuous.`,
        hypotheses: [S`$f(x) \ge 0$ for every $x$.`, S`The total area $\int_{-\infty}^{\infty} f(x)\,dx$ equals $1$.`]
      },
      {
        type: 'counterexample', id: 'tall',
        title: 'A density above 1',
        claim: S`A density can never exceed $1$.`,
        body: S`$X$ is uniform on $[0, 0.25]$, so its density is flat there and zero elsewhere.`,
        question: 'What height must the density have?',
        answer: {
          kind: 'number', accept: [4], tolerance: 0,
          verify: () => 1 / 0.25,
          feedback: {
            0.25: S`That is the width. Width times height must equal $1$.`,
            1: S`Height $1$ over width $0.25$ gives a total area of only $0.25$.`
          }
        },
        reveal: S`Height $4$ times width $0.25$ is area $1$.`,
        drops: S`A density is probability per unit of $x$, so it can be large. Only the areas are capped at $1$.`
      },
      {
        type: 'discover', id: 'two-sigma',
        title: 'Shade two spreads',
        body: S`Adult heights here follow a normal model with mean $170$ cm and standard deviation $8$ cm.`,
        figure: { widget: 'prob.normal', params: { a: -1, b: 1, mu: 170, sigma: 8, unit: 'cm' }, controls: ['one', 'two', 'three'] },
        answer: { kind: 'manipulate', goal: { named: 'two-sigma' }, prompt: 'Shade everyone within two standard deviations of the mean.' },
        reveal: S`From $154$ to $186$ cm the area is about $0.954$. The same shares hold for every normal curve once you measure in standard deviations.`
      },
      {
        type: 'check', id: 'tail',
        title: 'Read the upper tail',
        body: S`Use the same heights. About $95\%$ lie between $154$ and $186$ cm.`,
        question: S`About what percent are taller than $186$ cm?`,
        figure: { widget: 'prob.normal', params: { a: -2, b: 2, mu: 170, sigma: 8, unit: 'cm' }, controls: [], readout: false, locked: true },
        answer: { kind: 'estimate', min: 0, max: 20, step: 0.5, value: 2.5, tolerance: 0.6, unit: '%', verify: () => (100 - 95) / 2 },
        hint: 'What is left over splits evenly between the two tails.',
        reveal: S`About $5\%$ lie outside, split equally by symmetry, so about $2.5\%$ are taller. A finer value is $2.3\%$.`
      },
      {
        type: 'predict', id: 'gaps',
        title: 'Waits between arrivals',
        body: S`Calls arrive at random times, $3$ per hour, so the average wait between calls is $20$ minutes. The bars now show how many calls each hour brings. After your guess they collect the waits instead.`,
        question: 'Which waits will be most common?',
        figure: { widget: 'prob.poisson', params: { rate: 3, time: 150 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The shortest ones', correct: true, feedback: S`The bars are tallest next to zero and fall off. This is the exponential density with rate $3$.` },
            { text: 'Those near 20 minutes', feedback: S`$20$ minutes is the average. A few long waits pull it up, and the tallest bar sits next to zero.` },
            { text: 'All lengths alike', feedback: S`Equal bars would mean a uniform wait. A long wait needs a long stretch with no call, which gets rarer as it lengthens.` }
          ]
        },
        then: { set: { view: 'gaps' } },
        reveal: S`The wait between random arrivals is exponential. Its density is highest at zero, although its mean is $1/3$ of an hour.`
      },
      {
        type: 'derive', id: 'memoryless',
        title: 'The wait forgets',
        body: S`An exponential wait $T$ with rate $\lambda > 0$ has $P(T > t) = e^{-\lambda t}$ for $t \ge 0$. You have already waited a time $s \ge 0$.`,
        steps: [
          { tex: S`P(T > s + t \mid T > s) = \dfrac{P(T > s + t)}{P(T > s)}`, why: S`A wait longer than $s + t$ is also longer than $s$.` },
          { ask: 'Substitute the survival formula. What fraction appears?', tex: S`\dfrac{e^{-\lambda (s+t)}}{e^{-\lambda s}}`, why: 'Apply the formula to both events.' },
          { tex: S`e^{-\lambda t} = P(T > t)`, why: S`The factor $e^{-\lambda s}$ cancels. Time already spent changes nothing.` }
        ]
      },
      {
        type: 'check', id: 'ninetieth',
        title: 'Read the curve backward',
        body: S`This wait is exponential with mean $1.5$ minutes. The height of the lower curve is the share of waits that are over by then.`,
        figure: { widget: 'prob.density-cdf', params: { law: 'exponential', x: 1 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'ninetieth' }, prompt: S`Find the 90th percentile: the wait that $90\%$ of waits do not exceed.` },
        hint: 'Drag the handle on the vertical axis of the lower graph to 0.9.',
        reveal: S`Height $0.9$ belongs to a wait of about $3.45$ minutes. You started from a probability and ended at a value, so you ran $F$ backward.`
      },
      {
        type: 'check', id: 'percentile-steps',
        title: 'Find a percentile',
        question: S`A wait is uniform on $[5, 25]$ minutes. Order the steps that find its 70th percentile.`,
        answer: {
          kind: 'order',
          items: [
            S`Write $F(q) = \dfrac{q - 5}{20}$ for $q$ in the interval.`,
            S`Set $F(q) = 0.7$, the share to the left.`,
            S`Solve $q - 5 = 14$.`,
            S`Report $q = 19$ minutes.`
          ],
          feedback: {
            0: S`You need the cumulative function before you can set it equal to anything.`,
            1: S`A percentile is defined by $F(q)$. Set it to $0.7$ before solving.`,
            2: S`Clear the fraction before you read off $q$.`
          }
        },
        reveal: S`$\dfrac{19 - 5}{20} = 0.7$. A probability asks for $F$ of a value. A percentile runs $F$ backward.`
      },
      {
        type: 'limits', id: 'model-limits',
        title: 'Know where models stop',
        tests: [
          { name: 'Shrinking interval', result: S`Where $f$ is continuous, $P(c \le X \le c + h) \approx f(c)\,h$, which tends to $0$ with $h$.` },
          { name: 'Units', result: S`Density has units of $1$ over the units of $x$. Probability has none.` },
          { name: 'Impossible values', result: 'A normal model of height gives a tiny chance to negative heights. It is an approximation.' },
          { name: 'Aging parts', result: 'An exponential wait never wears out. A part that ages needs another model.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read any probability for a continuous quantity as an area.',
          'Use the cumulative function for probabilities and run it backward for percentiles.',
          'Name what a model leaves out, such as aging or impossible values.'
        ]
      }
    ]
  });

  register('descriptive-statistics', {
    objective: S`Summarize a data set by its center and spread, and say which summary an outlier changes.`,
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'balance',
        title: 'Find the balance point',
        body: S`Nine values sit as dots on a beam. The support under it has come loose.`,
        figure: { widget: 'prob.summary', params: { auto: false, pivot: 10, box: false }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'balance' }, prompt: 'Slide the support until the beam is level.' },
        reveal: S`The beam balances at the mean, about $6.4$. Distances to the values below the mean add to the same total as distances to the values above it.`
      },
      {
        type: 'predict', id: 'far-dot',
        title: 'Push one dot away',
        body: S`The <strong>mean</strong> is the balance point. The <strong>median</strong> is the middle value when all nine stand in order. Now the largest value, $12$, moves to $20$. Everything else stays.`,
        question: 'Which of the two moves?',
        figure: { widget: 'prob.summary', params: { data: [3, 4, 4, 5, 6, 7, 8, 9, 12], pick: 9 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The mean rises; the median stays', correct: true, feedback: S`The mean uses the size of every value. The median only needs the order.` },
            { text: 'Both rise by the same amount', feedback: S`The middle value, $6$, is still the middle one after $12$ moves further right.` },
            { text: 'The median rises; the mean stays', feedback: S`Turn it around: the sum grows, and the mean is the sum divided by $9$.` }
          ]
        },
        then: { set: { data: [3, 4, 4, 5, 6, 7, 8, 9, 20] }, animate: 'glide' },
        reveal: S`The mean climbs to $66/9 \approx 7.3$ and the median stays $6$. The box marks the middle half of the values. Its width, the interquartile range, stays the same too.`
      },
      {
        type: 'define', id: 'spread',
        title: 'Sample standard deviation',
        term: 'Sample standard deviation',
        symbol: S`$s = \sqrt{\dfrac{1}{n-1}\sum (x_i - \bar{x})^2}$`,
        statement: S`Square each distance from the mean $\bar{x}$, add, divide by $n - 1$, and take the root. The result has the units of the data.`,
        hypotheses: [S`There are at least two values, $n \ge 2$.`, 'The values are numbers on a scale where differences make sense.', S`The data are a sample, and $s$ estimates the spread of a larger population. For a whole population, divide by $n$.`]
      },
      {
        type: 'check', id: 'compute-s',
        title: 'Compute one spread',
        body: S`Four reaction times, in tenths of a second: $3, 5, 7, 9$. Their mean is $6$.`,
        question: 'Build the sample variance.',
        answer: {
          kind: 'slots',
          template: S`$s^2 = \dfrac{9 + 1 + 1 + {0}}{{1}}$`,
          tiles: ['9', '3', '4', '81'],
          solution: ['9', '3'],
          feedback: {
            '0:81': S`That squares the value $9$ itself. Square its distance from the mean, $9 - 6 = 3$.`,
            '1:4': S`A sample variance divides by $n - 1$, which is $3$ here.`,
            '0:3': S`The last distance is $3$, and it still has to be squared.`
          }
        },
        hint: 'The last value sits 3 above the mean.',
        reveal: S`$s^2 = \tfrac{20}{3} \approx 6.67$, so $s \approx 2.58$ tenths of a second.`
      },
      {
        type: 'check', id: 'bins',
        title: 'Choose the bins',
        body: S`The same measurements can look like one hill or two. Each bar counts the values in a bin.`,
        figure: { widget: 'prob.histogram-bins', params: { data: 'humps', width: 2.5 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'two-peaks' }, prompt: 'Drag the bin width until the picture shows exactly two peaks.' },
        reveal: S`Wide bins merge two groups into one hill. Very narrow bins turn noise into many peaks. Try several widths before you describe a shape.`
      },
      {
        type: 'counterexample', id: 'same-numbers',
        title: 'Same summaries, other shape',
        claim: S`Two data sets with the same mean and standard deviation look alike.`,
        body: S`Set A is $2, 2, 8, 8$. Set B is $5 - 3\sqrt{2},\ 5,\ 5,\ 5 + 3\sqrt{2}$. Both have mean $5$.`,
        question: 'What do their squared distances from 5 add to?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$36$ for both`, correct: true, feedback: S`A: $4 \cdot 9$. B: $18 + 18$.` },
            { text: S`$36$ for A and $18$ for B`, feedback: S`B has two far values, each at distance $3\sqrt2$, whose square is $18$. That makes $36$.` },
            { text: S`$12$ for both`, feedback: S`$12$ adds the distances in A without squaring them. The formula for $s$ uses squares.` }
          ]
        },
        hint: S`In A every value is $3$ away from the mean. In B only two values are away from it.`,
        reveal: S`Both give $s^2 = 36/3 = 12$, yet A has two clumps and no middle, while B has a middle and two tails.`,
        drops: S`Center and spread do not fix the shape. Plot the data.`
      },
      {
        type: 'check', id: 'which-summary', confidence: true,
        title: 'Report a salary',
        body: S`A firm has nine workers paid near USD $40\,000$ and one owner paid USD $900\,000$.`,
        question: 'Which report describes a typical salary?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Median, with the interquartile range', correct: true, feedback: S`Both depend on order, so one huge salary barely moves them.` },
            { text: 'Mean, with the standard deviation', feedback: S`The mean is near $126\,000$, far above what nine of the ten people earn.` },
            { text: 'Mode, the most common value, with the range', feedback: S`The range is set by the two extremes alone, so it mostly reports the owner.` }
          ]
        },
        reveal: S`Mean and standard deviation react to every value's size. With skew or outliers, prefer median and interquartile range.`
      },
      {
        type: 'limits', id: 'changes',
        title: 'Change the data',
        figure: { widget: 'prob.summary', params: { pick: 9 }, controls: [], readout: false },
        tests: [
          { name: 'Add 5 to every value', result: 'Mean and median rise by 5. Spread is unchanged.' },
          { name: 'Double every value', result: S`Mean, median, range, and $s$ double. The variance multiplies by $4$.` },
          { name: 'All values equal', result: S`$s = 0$. Only identical data have no spread.` }
        ],
        answer: { kind: 'manipulate', goal: { named: 'pull' }, prompt: S`Spoil one value: drag the last dot until the mean is at least $1$ above the median.` },
        reveal: S`The dot has to reach $17$ or more, and the median never moves. One huge error can drag the mean and the range as far as it likes.`
      },
      {
        type: 'check', id: 'mean-estimate',
        title: 'Recover a total',
        body: S`Twelve parcels average $2.5$ kg. A thirteenth weighing $9$ kg is added.`,
        question: 'About what is the new mean?',
        answer: { kind: 'estimate', min: 0, max: 10, step: 0.1, value: 3, tolerance: 0.2, unit: 'kg', verify: () => (12 * 2.5 + 9) / 13 },
        hint: 'Turn the mean back into a total first.',
        reveal: S`The total was $12 \cdot 2.5 = 30$ kg. With $9$ kg more, $39 / 13 = 3$ kg.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read the mean as a balance point and the median as the middle in order.',
          'Compute a sample standard deviation and report it in the data units.',
          'Plot before summarizing, and pick resistant summaries for skewed data.'
        ]
      }
    ]
  });

  register('joint-distributions', {
    objective: S`Describe two random quantities together, slice them to condition, and measure how they move together.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'level-slices',
        title: 'Make the slices match',
        body: S`The table holds probabilities for pairs $(X, Y)$, and row $Y = 1$ is chosen. Above it, the narrow bars show the shares inside that row. The wide bars show the column totals.`,
        figure: { widget: 'prob.joint-table', params: { dep: 0.8, given: 'row', at: 0 }, controls: ['dep'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'independent' }, prompt: S`Change the dependence until every narrow bar is as tall as its wide bar.` },
        reveal: S`At dependence $0$ every row is a scaled copy of the column totals. Learning $Y$ then tells you nothing about $X$. The variables are independent.`
      },
      {
        type: 'check', id: 'one-cell',
        title: 'Test a single cell',
        body: S`The table began like this: row $Y = 1$ had total $0.3$, column $X = 1$ had total $0.25$, and the cell for both held $0.135$.`,
        question: 'Were the two variables independent?',
        figure: { widget: 'prob.joint-table', params: { dep: 0.8, given: 'none' }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`No, because $0.3 \cdot 0.25$ differs from $0.135$`, correct: true, feedback: S`Independence needs every cell to equal the product of its totals. This one gives $0.075$.` },
            { text: 'Yes, because the totals are positive', feedback: S`Positive totals allow conditioning. They say nothing about how the cell splits.` },
            { text: 'Unknown until every cell is checked', feedback: S`All cells must pass to prove independence. One failing cell is enough to disprove it.` }
          ]
        },
        reveal: S`$0.3 \cdot 0.25 = 0.075 \ne 0.135$. One broken cell settles it.`
      },
      {
        type: 'define', id: 'joint',
        title: 'Joint, marginal, conditional',
        term: 'Joint distribution',
        symbol: S`$p(x, y)$`,
        statement: S`Here $p(x,y)$ is the chance that $X = x$ and $Y = y$. Add over $y$ to get the marginal $p_X(x)$. Divide by it to get the conditional $p(y \mid x)$. Independence means $p(x,y) = p_X(x)\,p_Y(y)$ for all pairs.`,
        hypotheses: ['Every entry is at least zero and the entries add to 1.', S`Conditioning on $x$ needs $p_X(x) > 0$.`, 'For independence, the product rule must hold in every cell.']
      },
      {
        type: 'discover', id: 'hill',
        title: 'Cut the hill',
        body: S`The hill is a joint density. Cut it at one value of $x$, and the cut face shows how $Y$ spreads once you know $X$.`,
        figure: { widget: 'lab.bivariate', params: { rho: 0.6, x0: 0.8 }, controls: ['rho'] },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: S`Bring the spread of $Y$ in the slice down to half its overall spread, or less.` },
        reveal: S`For this bell shaped pair, the spread in the slice is $\sigma_Y\sqrt{1 - \rho^2}$. Half needs a correlation near $\pm 0.87$ or stronger.`
      },
      {
        type: 'idea', id: 'covariance',
        title: 'Moving together',
        body: S`<p><strong>Covariance</strong> is $E[(X - \mu_X)(Y - \mu_Y)]$. It is positive when both tend to sit on the same side of their means.</p><p>Divide by $\sigma_X \sigma_Y$ to get the <strong>correlation</strong> $\rho$, which has no units. Slide $\rho$ through $0$ and watch the hill turn.</p>`,
        figure: { widget: 'lab.bivariate', params: { rho: 0.6, x0: 0.8, walls: false }, controls: ['rho'], readout: false }
      },
      {
        type: 'derive', id: 'sum-variance',
        title: 'Spread of a sum',
        body: S`Let $U = X - \mu_X$ and $V = Y - \mu_Y$, both with mean zero. The variances are finite.`,
        steps: [
          { tex: S`\operatorname{Var}(X + Y) = E[(U + V)^2]`, why: S`The mean of $X + Y$ is $\mu_X + \mu_Y$, with no independence needed.` },
          { ask: 'Expand the square. What is in the middle?', tex: S`E[U^2] + 2E[UV] + E[V^2]`, why: 'Expectation splits over sums.' },
          { tex: S`\operatorname{Var}X + 2\operatorname{Cov}(X,Y) + \operatorname{Var}Y`, why: 'Each term is the definition of one of these.' }
        ]
      },
      {
        type: 'check', id: 'mix',
        title: 'Mix two investments',
        body: S`Asset $X$ has standard deviation $20$ and asset $Y$ has $10$. You put half in each.`,
        question: S`Build the variance of the mix in terms of their correlation $\rho$.`,
        answer: {
          kind: 'slots',
          template: S`$\operatorname{Var} = {0} + {1}\,\rho$`,
          tiles: ['125', '100', '500', '200', '400'],
          solution: ['125', '100'],
          feedback: {
            '0:500': S`Halving an asset divides its variance by $4$. Use $10^2 + 5^2$.`,
            '0:400': S`That is the variance of all of $X$ alone. Half of $X$ has variance $100$, half of $Y$ has $25$.`,
            '1:200': S`The cross term uses the halved spreads: $2 \cdot 10 \cdot 5$.`,
            '1:400': S`The cross term uses the halved spreads: $2 \cdot 10 \cdot 5$.`
          }
        },
        hint: S`The halves have spreads $10$ and $5$. The cross term is $2 \cdot 10 \cdot 5 \cdot \rho$.`,
        reveal: S`$\operatorname{Var} = 100 + 25 + 100\rho$. At $\rho = 1$ the standard deviation is $15$, the plain average of $20$ and $10$. At $\rho = -1$ it falls to $5$.`
      },
      {
        type: 'counterexample', id: 'curve',
        title: 'Zero covariance, total link',
        claim: S`Zero covariance means the variables are independent.`,
        body: S`Let $Y = X^2$, where $X$ takes the values $-2$, $-1$, $1$, and $2$ with equal probability. The scatter plot shows the same pattern: the points lie along a curve.`,
        figure: { widget: 'prob.correlation', params: { shape: 'curve', r: 0 }, controls: [], readout: false },
        question: S`What is $\operatorname{Cov}(X, Y) = E[XY] - E[X]\,E[Y]$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$`, correct: true, feedback: S`The cubes of $-2$ and $2$ cancel, and so do those of $-1$ and $1$.` },
            { text: S`$2.5$`, feedback: S`That is $E[Y]$. It gets multiplied by $E[X]$, which is $0$.` },
            { text: S`$4.5$`, feedback: S`That averages the cubes without their signs. $(-2)^3$ is $-8$.` }
          ]
        },
        hint: S`Here $XY = X^3$.`,
        reveal: S`$E[X] = 0$ and $E[XY] = E[X^3] = 0$, so the covariance is $0$.`,
        drops: S`Because $X$ determines $Y$ exactly, the variables are completely dependent. Covariance measures only linear association.`
      },
      {
        type: 'check', id: 'average-noise',
        title: 'Average the noise',
        body: S`A sensor reading has independent noise with standard deviation $0.6$ units. You average $9$ readings.`,
        question: 'About what is the standard deviation of the average, in the same units?',
        answer: { kind: 'estimate', min: 0, max: 1, step: 0.05, value: 0.2, tolerance: 0.05, verify: () => 0.6 / Math.sqrt(9) },
        reveal: S`Independent errors have covariance $0$, so variances add: $9 \cdot 0.36 = 3.24$. Dividing the sum by $9$ divides its variance by $81$, which leaves $0.04$, and the root is $0.2$. Errors that move together would not cancel.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find marginals and conditionals by adding and rescaling a table.',
          'Disprove independence with one cell, and remember that zero covariance does not prove it.',
          'Add the covariance term whenever you find the spread of a sum.'
        ]
      }
    ]
  });

  register('inference-for-means', {
    objective: S`Choose a t procedure from the study design and read its interval and p-value exactly.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'two-groups',
        title: 'Separate two groups',
        body: S`The dots are two independent groups. The number $p$ says how often chance alone would give a gap between the means at least this large, if the true means were equal.`,
        figure: { widget: 'prob.t-compare', params: { shift: 3, sd: 8, n: 12 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'below-five' }, prompt: 'Drag the mean of group B until p falls below 0.05.' },
        reveal: S`A larger gap between the means gives a larger $t$ and a smaller $p$. The spread inside each group and the group size set how large a gap must be.`
      },
      {
        type: 'predict', id: 'more-spread',
        title: 'Add noise',
        body: S`Keep the true gap and the group size. Make each group vary much more.`,
        question: 'What tends to happen to the p-value?',
        figure: { widget: 'prob.t-compare', params: { shift: 10, sd: 4, n: 12 }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It tends to rise', correct: true, feedback: S`The standard error grows with the spread, so the same gap counts for less.` },
            { text: 'It tends to fall', feedback: S`A noisier sample makes a given gap less surprising.` },
            { text: 'It cannot change', feedback: S`$t$ divides the gap by a standard error built from the spread.` }
          ]
        },
        then: { set: { sd: 13 }, animate: 'glide' },
        reveal: S`The standard error grows from $2.2$ to $7.3$, so $t$ shrinks and $p$ rises. Larger groups would bring the standard error down again. This figure assumes near normal groups with equal spread.`
      },
      {
        type: 'idea', id: 'why-t',
        title: 'Why t',
        body: S`<p>The population spread $\sigma$ is rarely known, so each study uses its own $s$. That is why these intervals differ in width. Raise $n$ and they even out.</p><p>To cover the extra uncertainty, the <strong>t distribution</strong> has heavier tails than the normal curve. It approaches the normal curve as $n$ grows.</p>`,
        figure: { widget: 'prob.confidence', params: { level: 95, n: 4, known: false, shown: 50, seed: 4 }, controls: ['n'] }
      },
      {
        type: 'define', id: 't-interval',
        title: 'The one-sample t interval',
        term: 't confidence interval',
        symbol: S`$\bar{x} \pm t^*_{n-1}\,\dfrac{s}{\sqrt{n}}$`,
        statement: S`Over repeated samples, this method captures the true mean $\mu$ at the rate given by the confidence level: exactly for a normal population, closely otherwise. A test of $\mu_0$ uses $t = \dfrac{\bar{x} - \mu_0}{s/\sqrt{n}}$.`,
        hypotheses: ['The data are a random sample from the population of interest.', 'The observations are independent.', S`The population is near normal, or $n$ is large with finite spread.`]
      },
      {
        type: 'discover', id: 'same-people',
        title: 'The same people twice',
        body: S`Ten people are measured before and after training. A line joins the two values of each person.`,
        figure: { widget: 'prob.paired-differences', params: { effect: 5, seed: 3 }, controls: ['merge'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'collapsed' }, prompt: 'Collapse each pair into one difference and compare the two intervals.' },
        reveal: S`The people differ a lot from one another, yet most changed by a similar amount. Differences drop each person's own level, so the interval for pairs is far shorter. A test gives $p = 0.003$ for the pairs and $p = 0.26$ for two unrelated groups.`
      },
      {
        type: 'check', id: 'pick-design',
        title: 'Spot the pairs',
        question: 'Which studies call for a paired analysis? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Each runner is timed in both shoe types', correct: true, feedback: S`Both times come from one runner, so take the difference for each.` },
            { text: 'Twins are split between two diets', correct: true, feedback: S`Each twin has a natural partner, which removes family differences.` },
            { text: 'Two unrelated classes take one test', feedback: S`No student in one class has a partner in the other. Compare two independent groups.` },
            { text: 'Random buyers from two shops are compared', feedback: S`Random buyers from different shops form independent groups, so this requires a two-sample comparison.` }
          ]
        },
        hint: 'Ask whether each value in one set has a specific partner.',
        reveal: S`Pairing turns two columns into one column of differences, and removes variation between subjects.`
      },
      {
        type: 'derive', id: 'pairing-gain',
        title: 'Why pairing sharpens',
        body: S`Scores before ($X$) and after ($Y$) each have standard deviation $\sigma$. Their correlation is $\rho$.`,
        figure: { widget: 'prob.correlation', params: { shape: 'cloud', r: 0.8 }, controls: ['r'], readout: false, caption: 'Each dot is one person: before runs across, after runs up.' },
        steps: [
          { tex: S`\operatorname{Var}(Y - X) = \sigma^2 + \sigma^2 - 2\rho\sigma^2`, why: 'The variance of a difference subtracts twice the covariance.' },
          { ask: 'Factor the right side. What remains?', tex: S`2\sigma^2 (1 - \rho)`, why: 'Collect the common factor.' },
          { text: S`Two unrelated people would differ with variance $2\sigma^2$. Any $\rho > 0$ makes pairs vary less, and near $\rho = 1$ far less.`, why: 'Each person cancels much of their own level. With a negative correlation, pairing would hurt.' }
        ]
      },
      {
        type: 'check', id: 'report-t',
        title: 'Read a test result',
        body: S`A two-sided test of the null hypothesis $H_0: \mu = 200$ grams gives $p = 0.21$ and a $95\%$ interval of $(198.7,\ 205.6)$ grams.`,
        question: 'Which report is correct?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The data are compatible with 200 g and with other means in the interval.', correct: true, feedback: S`A two-sided $95\%$ interval holds the values a $5\%$ test does not reject.` },
            { text: 'The mean is proven to be 200 g.', feedback: S`The data fit $200$, and they fit every other value in the interval as well. No single one is proven.` },
            { text: S`There is a $21\%$ chance that the mean is $200$ g.`, feedback: S`$p$ is computed by assuming $\mu = 200$, so it cannot rate that assumption.` },
            { text: S`There is a $95\%$ probability that $\mu$ lies in $(198.7, 205.6)$.`, feedback: S`The $95\%$ describes the method over repeated samples. This finished interval holds $\mu$ or it does not.` }
          ]
        },
        reveal: S`The test and the interval agree: $200$ is inside, so $p > 0.05$. Report the estimate with its interval.`
      },
      {
        type: 'counterexample', id: 'tiny-effect',
        title: 'Significant, yet tiny',
        claim: S`A very small p-value means a large effect.`,
        body: S`A sample of $40\,000$ values has a mean $0.1$ units above the mean that the null hypothesis claims. The spread is $\sigma = 5$.`,
        question: S`How many standard errors is that shift? This number is the $z$ statistic.`,
        answer: {
          kind: 'number', accept: [4], tolerance: 0.001,
          verify: () => 0.1 / (5 / Math.sqrt(40000)),
          feedback: {
            0.02: S`That is the shift divided by $\sigma$. Divide by the standard error $\sigma/\sqrt{n}$ instead.`,
            800: S`You divided $\sigma$ by $40\,000$. The standard error divides by $\sqrt{40\,000} = 200$.`
          }
        },
        reveal: S`The standard error is $5/200 = 0.025$, so $z = 0.1/0.025 = 4$ and $p < 0.001$.`,
        drops: S`The shift is only $2\%$ of one standard deviation. $p$ mixes effect size with sample size.`
      },
      {
        type: 'check', id: 'plan-n',
        title: 'Plan the sample',
        body: S`You want a $95\%$ interval that reaches $1$ unit to each side of the sample mean. Past work suggests $\sigma = 7$. Use $z^* = 1.96$.`,
        question: 'About how many observations are needed?',
        answer: { kind: 'estimate', min: 0, max: 400, step: 1, value: 189, tolerance: 8, verify: () => Math.ceil((1.96 * 7) ** 2) },
        reveal: S`$n \ge (1.96 \cdot 7 / 1)^2 \approx 188.2$, so take $189$. Round a required sample size up.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push the conditions',
        tests: [
          { name: 'One sample of two values', result: S`$t^*$ for $95\%$ is about $12.7$. Two values say little about spread.` },
          { name: 'Small skewed sample', result: 'The stated error rates can be wrong. Plot the data first.' },
          { name: 'Convenience sample', result: 'No formula repairs a biased design.' }
        ],
        figure: { widget: 'prob.t-compare', params: { shift: 10, sd: 8, n: 20 }, controls: ['n'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'heavy-tails' }, prompt: S`Reduce both sample sizes until the $t$ curve has visibly heavier tails than the dashed normal curve.` },
        reveal: S`With three or fewer values in each group, the $t$ curve has at most $4$ degrees of freedom. Its critical value climbs to $2.8$ and beyond, so a gap must be larger to count.`
      },
      {
        type: 'check', id: 'why-wider',
        title: 'Explain the wider curve',
        question: S`Why does a small sample need a larger $t$ to be convincing?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`It gives a poor estimate of the spread`, correct: true },
            { text: S`Its mean is biased`, feedback: S`The mean of a random sample is right on average, for any sample size.` },
            { text: S`Its population varies more`, feedback: S`The population stays the same, however few values you draw from it.` }
          ]
        },
        reveal: S`The $t$ statistic divides by the spread of the sample. In a few values that spread is often much too small, so large $t$ values turn up by chance.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Pick one-sample, paired, or two-sample from how the data were collected.',
          'Form a t interval and check its conditions.',
          'Report the size of a difference alongside its p-value.'
        ]
      }
    ]
  });

  register('correlation-regression', {
    objective: S`Fit a least squares line, read its slope, and say what correlation can and cannot show.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'best-line',
        title: 'Shrink the squares',
        body: S`Each square sits on the vertical miss between a point and your line. The bar underneath adds up all the squares.`,
        figure: { widget: 'prob.regression', params: { mode: 'line' }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'best' }, prompt: 'Drag the two ends of the line until the total area is as small as you can make it.' },
        reveal: S`The line with the least total area is the least squares line. Squaring makes one large miss cost more than several small ones.`
      },
      {
        type: 'idea', id: 'the-line',
        title: 'The line and the miss',
        body: S`<p>The line predicts $\hat{y} = a + bx$. The <strong>residual</strong> $y - \hat{y}$ is the vertical miss.</p><p>The best line passes through the mean point $(\bar{x}, \bar{y})$, marked by a cross. Its slope is the predicted change in $y$ per unit of $x$. Drag a point and watch the line follow.</p>`,
        figure: { widget: 'prob.regression', params: { mode: 'points' }, controls: [] }
      },
      {
        type: 'check', id: 'interpret',
        title: 'Read a slope',
        body: S`A fit to $20$ rented flats, sized $30$ to $90$ square meters, gives rent $\hat{y} = 250 + 11x$ in USD per month.`,
        question: 'What does 11 mean?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Each extra square meter goes with USD 11 more predicted rent.', correct: true, feedback: S`A slope is a predicted change per unit, within the sizes studied.` },
            { text: 'Adding one square meter to a flat causes its rent to rise USD 11.', feedback: S`The fit compares different flats. It does not show what enlarging one would do.` },
            { text: 'A flat of zero size costs USD 11.', feedback: S`That is the job of the intercept, $250$, and zero size lies far outside the data.` }
          ]
        },
        reveal: S`Slope is association per unit, carrying the units of $y$ per unit of $x$.`
      },
      {
        type: 'discover', id: 'curve',
        title: 'Hide a pattern',
        body: S`Correlation $r$ runs from $-1$ to $1$. Its size says how closely the points follow a straight line, and its sign says which way the line slopes.`,
        figure: { widget: 'prob.correlation', params: { shape: 'cloud', r: 0.6 }, controls: ['shape', 'r'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'hidden-curve' }, prompt: 'Find a clear pattern whose correlation is near zero.' },
        reveal: S`The curve is strong and obvious, yet $r \approx 0$: rises on one side cancel falls on the other. Always look at the plot.`
      },
      {
        type: 'define', id: 'r',
        title: 'Pearson correlation',
        term: 'Correlation coefficient',
        symbol: S`$r = \dfrac{S_{xy}}{\sqrt{S_{xx}\,S_{yy}}}$`,
        statement: S`Here $S_{xy} = \sum (x_i - \bar{x})(y_i - \bar{y})$, and $S_{xx}$, $S_{yy}$ are the same sums for one variable. $r$ measures direction and strength of linear association, has no units, and lies between $-1$ and $1$. The slope is $b = r\,s_y/s_x$.`,
        hypotheses: ['The data come in pairs.', S`Both $x$ and $y$ vary, so neither denominator is zero.`, 'The pattern is roughly straight, or r misleads.']
      },
      {
        type: 'check', id: 'flip',
        title: 'One stray point',
        body: S`The large dot is one extra point beside a weakly rising cloud. Without it, $r = 0.2$.`,
        figure: { widget: 'prob.correlation', params: { shape: 'cloud', r: 0.2, outlier: true }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'flip' }, prompt: 'Drag the extra point until the correlation turns negative.' },
        reveal: S`One distant point among $29$ reverses the sign of a weak correlation. Check whether one case drives your result before you report it.`
      },
      {
        type: 'derive', id: 'through-mean',
        title: 'Why the line crosses the means',
        body: S`Fix the slope $b$. Choose the intercept $a$ to make $S(a) = \sum (y_i - a - bx_i)^2$ smallest.`,
        figure: { widget: 'prob.regression', params: { mode: 'points' }, controls: [], readout: false, caption: 'The cross marks the mean point. Drag any dot: the best line still runs through the cross.' },
        steps: [
          { tex: S`S'(a) = -2\sum (y_i - a - bx_i)`, why: 'Differentiate each squared term.' },
          { ask: 'What does a minimum require of the derivative?', tex: S`\sum (y_i - a - bx_i) = 0`, why: S`$S(a)$ is an upward parabola in $a$, so its flat point is its minimum. The residuals add to zero.` },
          { tex: S`\bar{y} = a + b\bar{x}`, why: S`Divide by $n$. The mean point lies on the line.` }
        ]
      },
      {
        type: 'check', id: 'predict-from-z',
        title: 'Predict in spreads',
        body: S`Across a set of used cars, age and price have $r = -0.8$. One car is $1.5$ standard deviations older than average.`,
        question: S`How many standard deviations from the average price does the least squares line put this car's price? Use a minus sign for below average.`,
        answer: {
          kind: 'number', accept: [-1.2], tolerance: 0.001,
          verify: () => -0.8 * 1.5,
          feedback: {
            1.2: S`Older cars are priced lower here: $r$ is negative, so the prediction sits below average.`,
            [-1.5]: S`That assumes $r = -1$. A weaker link pulls the prediction toward the average.`
          }
        },
        hint: S`Measured in standard deviations, $s_x$ and $s_y$ are both $1$. What is the slope $r\,s_y/s_x$ then?`,
        reveal: S`In standard units the line is $\hat{z}_y = r z_x = -0.8 \cdot 1.5 = -1.2$. Because $|r| < 1$, the prediction sits nearer its average than the input does.`
      },
      {
        type: 'counterexample', id: 'cause',
        title: 'Association and cause',
        claim: S`A strong correlation shows that one variable causes the other.`,
        body: S`Across summer days, ice cream sales and drownings rise and fall together.`,
        question: 'What is the best explanation?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Hot weather raises both', correct: true, feedback: S`A third variable can move two quantities while neither one acts on the other.` },
            { text: 'Ice cream causes drowning', feedback: S`The data only show that both rise together. Heat drives swimming and ice cream.` },
            { text: 'The correlation must be a calculation error', feedback: S`The association is real. Its cause is what the number cannot tell you.` }
          ]
        },
        reveal: S`Temperature is an unobserved common cause affecting both variables.`,
        drops: S`Only a design with random assignment, or strong outside evidence, supports a causal reading.`
      },
      {
        type: 'discover', id: 'explained',
        title: 'What the line removes',
        body: S`This flat line ignores $x$ and predicts the average for every point. Its squares have total area $13.6$, all the variation there is in $y$.`,
        figure: { widget: 'prob.regression', params: { m: 0, b: 3.7 }, controls: ['fit'] },
        answer: { kind: 'manipulate', goal: { named: 'best' }, prompt: 'Switch to the best line and compare the total area.' },
        reveal: S`The area falls from $13.6$ to $3.8$, so the line removes about $72\%$ of it. That share equals $r^2$: here $r \approx 0.85$, and $0.85^2 \approx 0.72$.`
      },
      {
        type: 'check', id: 'r-squared',
        title: 'Variation explained',
        body: S`A line predicting plant height from days grown has $r = 0.9$.`,
        question: S`About what share of the squared variation in height does the line account for?`,
        answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 81, tolerance: 3, unit: '%', verify: () => 100 * 0.9 ** 2 },
        reveal: S`The share is $r^2 = 0.81$. This holds for a least squares line with an intercept. The other $19\%$ stays in the residuals.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read a least squares line through its slope, intercept, and residuals.',
          'Check a plot before trusting r, and watch for curves and stray points.',
          'Keep association apart from cause, and do not predict far outside the data.'
        ]
      }
    ]
  });

  register('categorical-data-chi-square', {
    objective: S`Compare observed counts with a model using chi-square, and judge what a study design allows you to claim.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'load-die',
        title: 'Load a die',
        body: S`The bars count $60$ rolls of a die, and the line marks what a fair die expects. Each solid or dashed block is a gap. <strong>Chi-square</strong>, written $\chi^2$, turns all the gaps into one number.`,
        figure: { widget: 'prob.chi-square', params: { rolls: 60, bias: 0 }, controls: ['bias'] },
        answer: { kind: 'manipulate', goal: { named: 'surprise' }, prompt: S`Load the die until $\chi^2$ passes the $5\%$ cutoff.` },
        reveal: S`The counts moved away from the line, and $\chi^2$ grew with the gaps. Past the cutoff, a fair die would reach a total this large less than $5\%$ of the time.`
      },
      {
        type: 'check', id: 'fair-die-reads',
        title: 'Read the fair rolls',
        body: S`Before you loaded it, the die was fair. Its $60$ rolls gave $\chi^2 = 5.8$, with $p \approx 0.33$.`,
        question: 'What does this tell you?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Counts this uneven or more are common for a fair die', correct: true, feedback: S`About a third of honest experiments look at least this lopsided.` },
            { text: 'The die is proven fair', feedback: S`A large $p$ says only that the data do not contradict fairness. A small bias could hide in $60$ rolls.` },
            { text: S`There is a $33\%$ chance the die is fair`, feedback: S`The number was computed assuming a fair die, so it cannot measure that assumption.` }
          ]
        },
        reveal: S`The p-value is the chance, under the fair model, of a statistic at least this large.`
      },
      {
        type: 'define', id: 'chi',
        title: 'The chi-square statistic',
        term: 'Chi-square statistic',
        symbol: S`$\chi^2 = \sum \dfrac{(O - E)^2}{E}$`,
        statement: S`$O$ is an observed count and $E$ the count the null model expects. When the model fixes all shares in advance, $k$ categories give $k - 1$ degrees of freedom. They pick the curve that turns $\chi^2$ into a p-value.`,
        hypotheses: ['The entries are counts of cases.', 'Observations are independent.', 'Expected counts are large enough, commonly at least 5 each.']
      },
      {
        type: 'check', id: 'three-flavors',
        title: 'Score three flavors',
        body: S`Three flavors are claimed equally popular. Of $90$ buyers, $45$ choose vanilla, $25$ mint, and $20$ cherry.`,
        figure: { widget: 'prob.chi-square', params: { counts: [45, 25, 20], names: ['V', 'M', 'C'], ask: true }, controls: [], readout: false },
        then: { set: { ask: false } },
        question: S`Build the statistic. Each $E$ is $30$.`,
        answer: {
          kind: 'slots',
          template: S`$\chi^2 = \dfrac{{0} + {1} + 100}{30}$`,
          tiles: ['225', '25', '15', '625', '5'],
          solution: ['225', '25'],
          feedback: {
            '0:15': S`Square the gap: $(45 - 30)^2 = 225$.`,
            '1:5': S`The gap is $-5$, and its square is $25$.`,
            '1:625': S`That squares the count. Square the gap $25 - 30$ instead.`
          }
        },
        hint: 'Each gap is observed minus expected, squared.',
        reveal: S`$\chi^2 = (225 + 25 + 100)/30 \approx 11.67$ with $2$ degrees of freedom, past the $5\%$ cutoff of $5.99$.`
      },
      {
        type: 'check', id: 'percentages',
        title: 'Spot the misuse',
        body: S`A survey of $2\,000$ people finds $60\%$ for and $40\%$ against. Someone tests an even split by entering $60$ and $40$ into the formula.`,
        question: S`Using the real counts instead, what is $\chi^2$?`,
        answer: {
          kind: 'number', accept: [80], tolerance: 0.001,
          verify: () => ((1200 - 1000) ** 2 + (800 - 1000) ** 2) / 1000,
          feedback: {
            4: S`That uses $60$ and $40$ as if they were counts of $100$ people. Convert to $1200$ and $800$.`,
            40: S`That is one cell. Each of the two contributes $40$.`
          }
        },
        reveal: S`With $1200$ and $800$ against $1000$, each cell gives $40\,000 / 1000 = 40$, so $\chi^2 = 80$. Percentages hide the sample size.`
      },
      {
        type: 'check', id: 'hidden-counts',
        title: 'Find the busiest year',
        body: S`A library splits its yearly visits into online and in person. Shares give every column the same height, so they hide the counts. Change the chart, then select a column.`,
        figure: { widget: 'prob.data-chart', params: { kind: 'shares' }, controls: ['kind'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'largest-total' }, prompt: 'Mark the year with the most visits.' },
        reveal: S`2020 had $68$ thousand visits. 2023 had the largest online share, yet only $62$ thousand visits. Chi-square needs the counts, because a percentage does not say how many cases stand behind it.`
      },
      {
        type: 'derive', id: 'two-by-two',
        title: 'Expected cell counts',
        body: S`A table sorts $n$ people by two questions. One cell has row total $R$ and column total $C$.`,
        figure: { widget: 'prob.joint-table', params: { dep: 0, given: 'none' }, controls: [], readout: false, caption: 'Independent shares: each cell is its row total times its column total.' },
        steps: [
          { tex: S`P(\text{row}) \approx \dfrac{R}{n}, \quad P(\text{column}) \approx \dfrac{C}{n}`, why: 'Estimate each margin from the data.' },
          { ask: 'If the two are independent, how do you get the cell chance?', tex: S`P(\text{cell}) \approx \dfrac{R}{n} \cdot \dfrac{C}{n}`, why: 'Independence multiplies the margins.' },
          { tex: S`E = n \cdot \dfrac{R}{n} \cdot \dfrac{C}{n} = \dfrac{RC}{n}`, why: S`Multiply by $n$ to turn a chance into a count.` },
          { text: S`A table with $r$ rows and $c$ columns has $(r - 1)(c - 1)$ degrees of freedom.`, why: 'Once that many cells are filled, the totals force the rest.' }
        ]
      },
      {
        type: 'check', id: 'expected-cyclists',
        title: 'Expect some cyclists',
        body: S`Of $200$ people, $120$ live in the city and $80$ in the country. In all, $50$ of them cycle to work.`,
        question: 'If home and cycling were independent, how many city people would you expect to cycle?',
        answer: {
          kind: 'number', accept: [30], tolerance: 0,
          verify: () => 120 * 50 / 200,
          feedback: {
            25: S`That splits the $50$ evenly. More people live in the city, so more of the cyclists should too.`,
            20: S`That is the country cell, $80 \cdot 50 / 200$.`,
            60: S`That is half of the city. The overall share who cycle is $50/200$, a quarter.`
          }
        },
        hint: 'Apply the overall share of cyclists to the people in the city.',
        reveal: S`$E = \dfrac{120 \cdot 50}{200} = 30$. A quarter of everyone cycles, so expect a quarter of the $120$. The test then compares the observed count with $30$.`
      },
      {
        type: 'discover', id: 'simpson',
        title: 'Reverse the winner',
        body: S`Treatment A beats B in easy cases and in hard cases. The large dots show the overall rates, which also depend on how many hard cases each treatment took.`,
        figure: { widget: 'prob.simpson', params: {}, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'reverse' }, prompt: 'Drag the two large dots until B has the higher overall rate.' },
        reveal: S`Give A mostly hard cases and B mostly easy ones. A still wins inside each group, but loses in the total. This is Simpson's paradox.`
      },
      {
        type: 'idea', id: 'design',
        title: 'What design allows',
        body: S`<p>A <strong>confounder</strong> is a third variable linked to both the choice and the outcome, like the difficulty of a case. Give both treatments the same mix, and A leads again.</p><p><strong>Random assignment</strong> balances confounders on average, so a difference beyond chance can be read as an effect. Observed data alone show association.</p>`,
        figure: { widget: 'prob.simpson', params: { mixA: 0.8, mixB: 0.2 }, controls: ['same'], readout: false }
      },
      {
        type: 'check', id: 'gym',
        title: 'Judge a claim',
        body: S`A survey finds that gym members report better sleep, with $p < 0.001$.`,
        question: 'Which statements are justified? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: 'The survey gives strong evidence of an association between membership and reported sleep', correct: true, feedback: S`With $p < 0.001$, chance alone explains the gap poorly. That is what the test can say.` },
            { text: 'Age or work hours might explain part of the link', correct: true, feedback: S`Observed groups can differ in many ways that also affect sleep.` },
            { text: 'Joining a gym will improve your sleep', feedback: S`That is a causal claim, and nobody was assigned to join.` },
            { text: 'The difference in sleep is large', feedback: S`A small $p$ rules on chance. A large survey can give one for a tiny gap, so report the difference itself.` }
          ]
        },
        hint: 'Who decided who joined?',
        reveal: S`Observation supports association. A claim of cause needs random assignment or strong outside evidence.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push the test',
        tests: [
          { name: 'Perfect match', result: S`If every $O$ equals its $E$, then $\chi^2 = 0$.` },
          { name: 'Ten times the data', result: S`With the same proportions, $\chi^2$ grows tenfold. Significance is not size.` },
          { name: 'Small expected counts', result: 'The chi-square curve is a poor guide to p. Use an exact test.' },
          { name: 'Repeated people', result: 'Counting one person twice breaks independence.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Build expected counts and a chi-square statistic from raw counts.',
          'Read the p-value as the chance of a gap at least this large under the null model.',
          'Look for confounders, and reserve causal claims for randomized designs.'
        ]
      }
    ]
  });
})();
