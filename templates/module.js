/* Template: a new course with one complete topic. templates/topic.js explains every field; this file shows the
   compact style, in which small builders name the parts of an item once.
   CHANGE marks what a new course replaces. To use it, copy the file to js/modules/m_<subject>.js and add a script
   tag to index.html after js/modules/deepen_base.js. The other places that name a course are in docs/contributor-blueprint.md. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* ---- Item builders ---- */
  const choice = (difficulty, question, options, correctIndex, hint, correctExplanation, wrongExplanations) =>
    ({ difficulty, question, options, correctIndex, hint, correctExplanation, wrongExplanations });
  const typed = (difficulty, question, answer, verify, hint, explanation, tolerance) =>
    Object.assign({ difficulty, question, accept: [answer], verify, placeholder: 'Number', hint, explanation }, tolerance ? { tolerance } : {});
  const part = (question, answer, verify, explanation) => ({ question, accept: [answer], verify, placeholder: 'Number', explanation });
  const strategy = (scenario, options, correctIndex, explanation, wrongExplanations) =>
    ({ difficulty: 'medium', scenario, options, correctIndex, explanation, wrongExplanations });

  /* ---- Arithmetic for verify ----
     The lesson computes a mean as total divided by count. These functions find it by balancing instead. */
  const pull = (values, weights, at) => values.reduce((sum, x, i) => sum + weights[i] * (x - at), 0);
  const balance = (values, weights = values.map(() => 1)) => {
    let low = Math.min(...values);
    let high = Math.max(...values);
    for (let i = 0; i < 80; i++) {
      const middle = (low + high) / 2;
      if (pull(values, weights, middle) > 0) low = middle; else high = middle;
    }
    return (low + high) / 2;
  };

  const meanAsBalance = {
    id: 'mean-balance',
    title: 'The Mean as a Balance Point',
    description: 'What an average preserves, how weights enter, and when averaging gives the wrong answer.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'foundations', topicId: 'ratios-percents-rates', note: 'A weight is a share of the whole, and a rate is a ratio of totals.' },
      { moduleId: 'beginning-algebra', topicId: 'variables-expressions', note: 'The balance condition is an equation with one unknown.' }
    ],
    prereqRecap: [
      { term: 'Sum notation', definition: S`$\sum x_i$ means $x_1 + x_2 + \cdots + x_n$, the total of all $n$ values.` },
      { term: 'Deviation', definition: S`The signed distance $x_i - m$ from a value to a chosen center $m$.` }
    ],
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: There and Back</h4><p>You drive $60$ km at $30$ km/h and return along the same road at $60$ km/h. Is your average speed $45$ km/h? Work out the total time before you decide.</p></div>`,
    whyExists: { html: S`<p>One number often has to stand for many: a typical wait, a final grade, the temperature of a mixture. The mean does this job by keeping the total. Knowing what it keeps tells you when it is the right number.</p>` },
    concept: { html: S`
      <h4>Level the piles</h4>
      <p>Three friends hold $2$, $4$, and $9$ coins. They share until everyone has the same number. No coin is lost, so the total stays $15$ and each ends with $5$. The mean is the equal share that keeps the total:</p>
      <p>$$\bar{x} = \frac{x_1 + x_2 + \cdots + x_n}{n}.$$</p>
      <h4>The gains cancel the losses</h4>
      <p>Compare each pile with $5$. The deviations are $-3$, $-1$, and $+4$. They add to $0$, because every coin that one friend gave another friend received. This is true for every list. For any center $m$,</p>
      <p>$$\sum (x_i - m) = \sum x_i - nm.$$</p>
      <p>The right side is zero for exactly one value of $m$, namely $\frac{1}{n}\sum x_i$. The mean is the only center from which the signed distances cancel.</p>
      <h4>A picture with weight</h4>
      <p>Put equal masses on a light beam at positions $2$, $4$, and $9$. Each mass turns the beam in proportion to its distance from the support. The beam balances when the turns to the left equal the turns to the right. That is the same condition as before, so the beam balances at $5$.</p>
      <h4>Unequal weights</h4>
      <p>Now let the mass at position $x_i$ be $w_i$. The balance condition becomes $\sum w_i (x_i - m) = 0$. Solving for $m$ gives the weighted mean</p>
      <p>$$m = \frac{\sum w_i x_i}{\sum w_i}.$$</p>
      <p>A class of $10$ with mean $70$ and a class of $30$ with mean $90$ have the combined mean $\frac{700 + 2700}{40} = 85$. The answer lies closer to $90$ because that side carries more weight. The plain average, $80$, would treat ten students as if they were thirty.</p>
      <h4>Which weight belongs in the problem?</h4>
      <p>Return to the drive. Speed is distance divided by time, so the total to keep is the distance, and each speed must be weighted by its time. The way out takes $2$ hours and the way back takes $1$ hour. The average speed is $\frac{120}{3} = 40$ km/h. The slower speed counts more because it lasts longer.</p>
      <h4>What the mean does not tell you</h4>
      <p>The mean keeps the total and nothing else. The lists $5, 5, 5$ and $0, 0, 15$ have the same mean. A single extreme value can move the mean away from every typical value: the list $4, 5, 6, 7, 28$ has mean $10$, although four of its five values lie below $8$. When you need a typical value, compare the mean with the median, which is $6$ here.</p>` },
    definition: { html: S`<p>For values $x_1, \dots, x_n$ with weights $w_i \ge 0$ whose sum is positive, the weighted mean is $m = \frac{\sum w_i x_i}{\sum w_i}$. It is the only number with $\sum w_i (x_i - m) = 0$. Equal weights give the ordinary mean.</p>` },
    formalDefinitions: [
      { term: 'Mean', symbol: S`$\bar{x} = \frac{1}{n}\sum x_i$`, definition: S`The equal share that keeps the total of $n$ values.` },
      { term: 'Weighted mean', symbol: S`$m = \frac{\sum w_i x_i}{\sum w_i}$`, definition: S`The balance point of masses $w_i$ at positions $x_i$. The weights are not negative and their sum is positive.` },
      { term: 'Balance condition', symbol: S`$\sum w_i (x_i - m) = 0$`, definition: 'The signed distances from the weighted mean cancel once each is multiplied by its weight.' }
    ],
    examples: [{
      title: 'Combine two groups',
      problem: S`A morning group of $12$ people waited $5$ minutes on average. An evening group of $8$ waited $15$ minutes on average. What was the mean wait of all $20$?`,
      steps: [
        { title: 'Recover the totals', content: S`The groups waited $12 \cdot 5 = 60$ and $8 \cdot 15 = 120$ minutes in all.`, why: 'A mean times its count gives back the total.' },
        { title: 'Add and share', content: S`$\frac{60 + 120}{20} = 9$ minutes.`, why: 'Everyone counts once, so the divisor is the number of people.' },
        { title: 'Check the balance', content: S`$12 \cdot (5 - 9) + 8 \cdot (15 - 9) = -48 + 48 = 0$.`, why: 'The weighted distances must cancel at the correct mean.' }
      ]
    }],
    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Name the total that must stay the same.</li><li>Ask how much each value contributes to that total. That amount is its weight.</li><li>Divide the total by the sum of the weights.</li><li>Check that the weighted distances cancel.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Say which total an average keeps, and choose the weights that keep it.' },
        { title: 'Method', content: S`Solve $\sum w_i (x_i - m) = 0$ for $m$.` },
        { title: 'Contrasting / Limiting Case', content: S`When one weight grows without bound, the mean moves toward that value.` },
        { title: 'When This Method Fails', content: 'A mean of rates fails when the weights belong to a different quantity, such as distance instead of time.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Existence and uniqueness', content: S`Let $W = \sum w_i$. The function $f(m) = \sum w_i x_i - mW$ is linear in $m$ with slope $-W \lt 0$. A line with a nonzero slope crosses zero exactly once.` },
        { title: 'The mean lies between the extremes', content: S`If $a \le x_i \le b$ for every $i$, then $aW \le \sum w_i x_i \le bW$. Dividing by $W \gt 0$ gives $a \le m \le b$. An average outside the data signals an error.` },
        { title: 'Another meaning of the same number', content: S`$\sum w_i (x_i - c)^2 = \sum w_i (x_i - m)^2 + W(m - c)^2$. The cross term vanishes by the balance condition. The sum of squared distances is smallest at $c = m$.` }
      ]
    },
    cliffhanger: { question: 'The mean says where the data balance. How do you measure how far they spread?', targetModuleId: 'probability-statistics', targetTopicId: 'descriptive-statistics', label: 'Continue to Descriptive Statistics' },

    exercises: [
      choice('easy', S`A list has mean $12$. What is the sum of the deviations $x_i - 12$?`, [S`$12$`, S`$0$`, 'It depends on the number of values', 'It is positive'], 1, '<p>The mean is the balance point.</p>',
        S`$\sum x_i - n \cdot 12 = 0$, because $12n$ is the total.`,
        { 0: S`This is the mean itself. The deviations measure distances from it.`, 2: S`The count $n$ appears in both terms and cancels.`, 3: 'Values below the mean contribute negative distances that cancel the positive ones.' }),
      choice('medium', S`Your mean over five tests is $80$. The sixth score is $92$. What is the new mean?`, [S`$86$`, S`$92$`, S`$82$`, S`$81$`], 2, '<p>How many points above 80 did the sixth test add, and among how many tests are they shared?</p>',
        S`The extra $12$ points are shared among $6$ tests, so the mean rises by $2$.`,
        { 0: S`This averages $80$ and $92$ with equal weight. The $80$ stands for five tests.`, 1: 'One new score cannot replace the five earlier ones.', 3: S`This shares the extra points among $12$ tests instead of $6$.` }),
      choice('medium', S`A group of $10$ has mean $70$ and a group of $30$ has mean $90$. What is the mean of all $40$?`, [S`$80$`, S`$160$`, S`$75$`, S`$85$`], 3, '<p>Recover both totals first.</p>',
        S`$\frac{700 + 2700}{40} = 85$, closer to the larger group.`,
        { 0: 'This gives both groups the same weight, although one is three times as large.', 1: S`This adds the means. An average must lie between $70$ and $90$.`, 2: 'This swaps the weights of the two groups.' }),
      choice('medium', S`Every value in a list with mean $10$ is doubled and then raised by $3$. What is the new mean?`, [S`$23$`, S`$26$`, S`$20$`, S`$13$`], 0, '<p>Apply the same two steps to a list in which every value is 10.</p>',
        S`$\frac{1}{n}\sum (2x_i + 3) = 2\bar{x} + 3 = 23$.`,
        { 1: 'This adds 3 before doubling, so the 3 is doubled too.', 2: 'This doubles the mean but drops the shift of 3.', 3: 'This applies the shift but not the doubling.' }),
      choice('hard', S`You drive equal distances at $30$ and $60$ km/h. Why is the average speed below $45$?`, ['Averages of speeds are always too high.', 'The car needs time to speed up.', S`The slower part lasts longer, so $30$ carries more weight.`, 'The two distances should be added to the speeds.'], 2, '<p>Which part of the drive takes more time?</p>',
        S`Speeds are weighted by time. The slow half takes twice as long, which gives $\frac{2 \cdot 30 + 1 \cdot 60}{3} = 40$.`,
        { 0: S`With equal times, the average speed is exactly the plain average, $45$.`, 1: 'The problem gives constant speeds, and the result does not use acceleration.', 3: 'A distance and a speed have different units and cannot be added.' })
    ],

    freeResponse: [
      typed('easy', S`What is the mean of $3$, $7$, $8$, and $14$?`, 8, () => balance([3, 7, 8, 14]), '<p>Find the total and share it equally.</p>', S`The total is $32$, shared among $4$ values.`, 1e-9),
      typed('easy', S`Six values have mean $12.5$. What is the sum of their deviations from $10$?`, 15, () => pull([12.5, 12.5, 12.5, 12.5, 12.5, 12.5], [1, 1, 1, 1, 1, 1], 10), '<p>The total does not change when you replace every value by the mean.</p>', S`$6 \cdot 12.5 - 6 \cdot 10 = 15$.`),
      typed('easy', S`What is the mean of the whole numbers from $1$ to $99$?`, 50, () => balance(Array.from({ length: 99 }, (_, i) => i + 1)), '<p>Pair 1 with 99, 2 with 98, and so on.</p>', S`Each pair balances at $50$, and $50$ itself sits in the middle.`, 1e-9),
      typed('medium', S`Four numbers have mean $12$. Three of them are $8$, $10$, and $13$. What is the fourth?`, 17, () => 12 - pull([8, 10, 13], [1, 1, 1], 12), '<p>The four deviations from 12 must cancel.</p>', S`The deviations $-4$, $-2$, and $+1$ add to $-5$, so the fourth is $12 + 5 = 17$.`),
      typed('medium', S`Four quizzes have mean $7$. The fifth score is $9.5$. What is the mean of all five?`, 7.5, () => balance([7, 7, 7, 7, 9.5]), '<p>Share the extra points among five quizzes.</p>', S`The extra $2.5$ points add $0.5$ to each of the $5$ quizzes.`, 1e-9),
      typed('medium', S`Masses of $2$ kg and $6$ kg hang from a light beam at $10$ cm and $50$ cm. At what position, in cm, does the beam balance?`, 40, () => balance([10, 50], [2, 6]), '<p>The heavier mass sits closer to the support.</p>', S`$\frac{2 \cdot 10 + 6 \cdot 50}{8} = 40$. The distances $30$ and $10$ are in the ratio $3$ to $1$, opposite to the masses.`, 1e-9),
      typed('medium', S`You mix $3$ kg of water at $20$ degrees Celsius with $1$ kg at $60$ degrees. No heat escapes. What is the final temperature in degrees Celsius?`, 30, () => balance([20, 60], [3, 1]), '<p>The heat gained by the cold water equals the heat lost by the warm water.</p>', S`$3(m - 20) = 1(60 - m)$ gives $m = 30$.`, 1e-9),
      typed('medium', S`By how much does the mean of $4, 5, 6, 7, 28$ exceed its median?`, 4, () => balance([4, 5, 6, 7, 28]) - [28, 6, 4, 7, 5].sort((a, b) => a - b)[2], '<p>The median is the middle value of the ordered list.</p>', S`The mean is $10$ and the median is $6$. One large value pulls the mean up.`, 1e-9),
      typed('hard', S`You drive $120$ km at $40$ km/h and return at $60$ km/h. What is the average speed for the whole trip in km/h?`, 48, () => balance([40, 60], [120 / 40, 120 / 60]), '<p>Find the time of each half.</p>', S`The trip takes $3 + 2 = 5$ hours and covers $240$ km.`, 1e-9),
      typed('hard', S`You mix two solutions with strengths $40\%$ and $80\%$ and want $50\%$. What fraction of the mixture, as a decimal, must be the stronger one?`, 0.25, () => (50 - 40) / (80 - 40), '<p>How far is the target from the weaker strength, compared with the whole gap?</p>', S`The target lies one quarter of the way from $40$ to $80$, so the stronger solution carries weight $0.25$.`)
    ],

    multiPart: [{
      difficulty: 'medium', question: S`Work with the list $2, 3, 3, 8, 9$.`,
      parts: [
        part('What is the total?', 25, () => [9, 8, 3, 3, 2].reduce((a, b) => a + b), S`$2 + 3 + 3 + 8 + 9 = 25$.`),
        part('What is the mean?', 5, () => 25 / 5, S`The total $25$ is shared among $5$ values.`),
        part('Add the distances from the mean of the three values below it.', 7, () => (5 - 2) + (5 - 3) + (5 - 3), S`$3 + 2 + 2 = 7$.`),
        part('Check: add the distances of the two values above it.', 7, () => (8 - 5) + (9 - 5), S`$3 + 4 = 7$. Both sides agree, so the list balances at $5$.`)
      ],
      completionMessage: 'Equal distances on both sides confirm the mean by a second route.'
    }],

    strategySelect: [
      strategy(S`A runner covers $6$ km at $12$ km/h and $6$ km at $8$ km/h. You need the average speed.`,
        [S`Average $12$ and $8$`, 'Divide the total distance by the total time', S`Take the smaller speed, $8$, to be safe`], 1,
        S`The times are $0.5$ and $0.75$ hours, so the average speed is $\frac{12}{1.25} = 9.6$ km/h.`,
        { 0: S`This gives $10$ and assumes equal times. The slower part takes longer.`, 2: S`At $8$ km/h the whole run would take $1.5$ hours. It takes $1.25$.` }),
      strategy(S`Two warehouses report mean delivery times of $2$ and $5$ days. You need the mean over all parcels.`,
        [S`Report $3.5$ days`, S`Report the larger value, $5$ days`, 'Ask how many parcels each warehouse sent, then weight the means'], 2,
        S`The mean over parcels keeps the total number of days, so each warehouse counts in proportion to its parcels.`,
        { 0: 'This is correct only when both warehouses sent the same number of parcels.', 1: 'The larger value is an upper bound for the combined mean, not the mean itself.' })
    ],

    fadedExamples: [{
      difficulty: 'easy', problem: S`A grade counts homework with weight $1$ and the exam with weight $3$. The scores are $90$ and $70$. Find the weighted mean.`,
      steps: [
        { given: S`Multiply each score by its weight: $1 \cdot 90 + 3 \cdot 70 = 300$.` },
        { prompt: 'What is the sum of the weights?', accept: [4], explanation: S`$1 + 3 = 4$.`, wrongHint: 'Add the two weights, not the two scores.' },
        { prompt: 'What is the weighted mean?', accept: [75], explanation: S`$\frac{300}{4} = 75$.`, wrongHint: 'Divide the weighted total by the sum of the weights.' }
      ],
      completionMessage: S`The result lies closer to $70$, the score with more weight.`
    }],
    stepBuilder: [{
      difficulty: 'medium', question: 'Show that the mean is the only center from which the deviations cancel.',
      steps: [
        { content: S`Let $m$ be any center with $\sum (x_i - m) = 0$.` },
        { content: S`Split the sum: $\sum x_i - nm = 0$.` },
        { content: S`Solve for the center: $m = \frac{1}{n} \sum x_i$.` },
        { content: 'This is the mean, so no other center works.' }
      ],
      explanation: 'The argument starts from an arbitrary center and shows that the condition forces its value.'
    }],
    flashCards: [
      { type: 'define', front: 'What does the mean of a list keep unchanged?', back: 'The total. Replacing every value by the mean gives the same sum.' },
      { type: 'apply', front: S`How do you combine a mean of $70$ over $10$ people with a mean of $90$ over $30$?`, back: S`Weight by group size: $\frac{700 + 2700}{40} = 85$.` },
      { type: 'contrast', front: 'When does the plain average of two speeds give the average speed?', back: 'When both speeds last for the same time. With equal distances, the slower speed counts more.' }
    ],
    verificationHabits: [
      { check: 'Stay in range', detail: 'A mean lies between the smallest and the largest value. Reject any result outside that range.' },
      { check: 'Balance test', detail: 'Add the weighted distances on both sides of your answer. They must be equal.' },
      { check: 'Name the weight', detail: 'Say in words what each value is multiplied by. Speeds are weighted by time, and prices by quantity.' }
    ],
    counterexamples: [
      { claim: 'The average of two averages is the overall average.', breaks: S`Groups of $10$ and $30$ with means $70$ and $90$ have overall mean $85$. The average of the averages is $80$.`, lesson: 'Averages combine with the sizes of their groups as weights.' },
      { claim: 'The mean is a typical value of the list.', breaks: S`The list $4, 5, 6, 7, 28$ has mean $10$. No value lies within $2$ of it.`, lesson: 'The mean keeps the total. Look at the median and the spread before you call it typical.' }
    ]
  };

  /* CHANGE: the course itself. Never rename an id after release. order places the course in the list, and
     a value such as 13.5 fits between two existing courses. */
  window.DeepenContent.addModule({
    id: 'template-course',
    order: 99,
    title: 'Averages and Balance',
    description: 'What an average keeps, and how to choose its weights.',
    topics: [meanAsBalance]
  });
})();
