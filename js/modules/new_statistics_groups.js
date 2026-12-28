/* Topics for the course statistics-2: comparing several means, and resampling. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;
  const ref = (topicId, note, moduleId = 'probability-statistics') => ({ moduleId, topicId, note });
  const sum = list => list.reduce((a, b) => a + b, 0);
  const mean = list => sum(list) / list.length;
  const squares = list => sum(list.map(x => (x - mean(list)) ** 2));
  const choose = (n, k) => (k === 0 ? 1 : choose(n - 1, k - 1) * n / k);
  /* Every subset of size k of the list, used to recompute exact permutation answers. */
  const subsets = (list, k) => (k === 0 ? [[]] : list.length < k ? [] :
    subsets(list.slice(1), k - 1).map(rest => [list[0], ...rest]).concat(subsets(list.slice(1), k)));
  const exactP = (a, b) => {
    const all = a.concat(b), total = sum(all);
    const gap = x => Math.abs(sum(x) / a.length - (total - sum(x)) / b.length);
    const splits = subsets(all.map((v, i) => i), a.length).map(ids => ids.map(i => all[i]));
    return splits.filter(x => gap(x) >= gap(a) - 1e-9).length / splits.length;
  };

  window.DeepenContent.addTopic('statistics-2', {
    id: 'analysis-of-variance',
    title: 'Comparing Several Means (ANOVA)',
    description: 'Why repeated t-tests raise false alarms, how the F statistic compares variation between groups with variation within them, and what to do after a significant result.',
    intuitionLab: false,
    foundationRefs: [
      ref('inference-for-means', 'A two-sample t-test compares two means. ANOVA extends that question to three or more.'),
      ref('descriptive-statistics', 'Sums of squared deviations and the sample variance are the raw material.'),
      ref('sampling-inference', 'Null hypotheses, significance levels, and p-values work as before.')
    ],
    prereqRecap: [
      { term: 'Sample variance', definition: S`The sum of squared deviations from the sample mean, divided by $n - 1$.` },
      { term: 'p-value', definition: 'The probability, computed assuming the null hypothesis, of a result at least as extreme as the one observed.' },
      { term: 'Type I error', definition: 'Rejecting a null hypothesis that is true. It is also called a false alarm.' }
    ],
    hook: S`<div class="callout callout-puzzle"><h4>Example: Multiple Pairwise Tests</h4><p>A bakery weighs loaves from six identical ovens and compares all $15$ pairs with two-sample t-tests at the $5\%$ significance level. One comparison reports a significant difference between oven $2$ and oven $5$. Explain why this result does not establish a real difference between the ovens.</p></div>`,
    whyExists: { html: S`<p>Studies often compare more than two groups: several doses or page layouts, for example. Testing every pair gives many chances for a false alarm. <strong>Analysis of variance</strong>, shortened to ANOVA, asks one question first: could all the group means be equal?</p>` },
    concept: { html: S`
      <h4>Many tests, many false alarms</h4>
      <p>One test at level $0.05$ raises a false alarm with probability $0.05$ when its null hypothesis is true. Run several such tests and the chance of at least one false alarm grows. For $10$ independent tests of true nulls it is $1 - 0.95^{10} \approx 0.40$. Tests between pairs of groups share data, so they are not independent and the exact figure differs. It is still far above $0.05$.</p>
      <h4>Two kinds of variation</h4>
      <p>Three watering schedules are tried on bean plants, three plants each. The heights in centimeters are $12, 14, 16$ for the first schedule, $17, 18, 19$ for the second, and $13, 16, 19$ for the third. The group means are $14$, $18$, and $16$. The <strong>grand mean</strong>, the mean of all nine heights, is $16$.</p>
      <p>Differences among plants under the same schedule represent variation <strong>within</strong> groups, and differences among the group means represent variation <strong>between</strong> groups. Even under identical schedules, sample means differ by chance; ANOVA tests whether the variation between group means exceeds what within-group scatter explains.</p>
      <h4>Sums of squares</h4>
      <p>The between sum of squares takes each group mean, subtracts the grand mean, squares, and multiplies by the group size:</p>
      <p>$$SSB = 3(14-16)^2 + 3(18-16)^2 + 3(16-16)^2 = 24.$$</p>
      <p>The within sum of squares adds the squared deviations of each plant from its own group mean:</p>
      <p>$$SSW = 8 + 2 + 18 = 28.$$</p>
      <p>Together they give $52$, the total sum of squared deviations of all nine heights from $16$. This split always holds.</p>
      <h4>Mean squares and F</h4>
      <p>Divide each sum by its <strong>degrees of freedom</strong>, the number of deviations that are free to vary. With $k$ groups and $N$ values in all, these are $k - 1$ between and $N - k$ within. Here $MSB = \frac{24}{2} = 12$ and $MSW = \frac{28}{6} \approx 4.67$. Their ratio is</p>
      <p>$$F = \frac{MSB}{MSW} \approx 2.57.$$</p>
      <p>Suppose the populations share one variance. If their means are also equal, both mean squares estimate that variance, and $F$ is usually not far from $1$. If the means differ, $MSB$ tends to grow while $MSW$ does not. So only large values of $F$ count against equal means. For $2$ and $6$ degrees of freedom the $5\%$ cutoff is about $5.14$. The value $2.57$ does not reach it, and the p-value is about $0.16$.</p>
      <h4>After the test</h4>
      <p>A significant $F$ says that the data are hard to explain with all means equal. It does not say which means differ. Follow-up comparisons answer that. The <strong>Bonferroni</strong> method divides the level $\alpha$ by the number $m$ of comparisons, which keeps the chance of any false alarm at most $\alpha$.</p>` },
    definition: { html: S`<p>For $k$ groups with sizes $n_i$, means $\bar x_i$, grand mean $\bar x$, and $N$ values in all, $F = \dfrac{SSB/(k-1)}{SSW/(N-k)}$. If the observations are independent, each group comes from a normal population, the variances are equal, and the population means are equal, then $F$ follows the F distribution with $k - 1$ and $N - k$ degrees of freedom.</p>` },
    formalDefinitions: [
      { term: 'Between-group sum of squares', symbol: S`$SSB = \sum n_i (\bar x_i - \bar x)^2$`, definition: S`Measures how far the group means lie from the grand mean, weighted by group size. It has $k - 1$ degrees of freedom.` },
      { term: 'Within-group sum of squares', symbol: S`$SSW = \sum (n_i - 1) s_i^2$`, definition: S`Adds the squared deviations of every value from its own group mean. It has $N - k$ degrees of freedom.` },
      { term: 'F statistic', symbol: S`$F = \dfrac{MSB}{MSW}$`, definition: S`The between mean square divided by the within mean square. The test rejects equal means when $F$ is large.` },
      { term: 'Bonferroni correction', symbol: S`$\dfrac{\alpha}{m}$`, definition: S`Test each of $m$ planned comparisons at level $\alpha / m$. The probability of at least one false rejection is then at most $\alpha$, even when the tests are dependent.` }
    ],
    examples: [{
      title: 'Three commute routes',
      problem: S`A cyclist times three routes on four mornings each, in random order. In minutes: route A $22, 24, 25, 25$. Route B $27, 28, 30, 31$. Route C $23, 25, 26, 26$. Do the mean times differ?`,
      steps: [
        { title: 'Means', content: S`The route means are $24$, $29$, and $25$. All groups have four values, so the grand mean is $26$.`, why: 'Both kinds of variation are measured from means.' },
        { title: 'Between', content: S`$SSB = 4(4 + 9 + 1) = 56$ with $2$ degrees of freedom, so $MSB = 28$.`, why: 'This measures how far apart the routes are.' },
        { title: 'Within', content: S`The three groups contribute $6$, $10$, and $6$. So $SSW = 22$ with $9$ degrees of freedom, and $MSW \approx 2.44$.`, why: 'This measures ordinary morning-to-morning scatter.' },
        { title: 'Compare', content: S`$F \approx 11.45$. The $5\%$ cutoff for $2$ and $9$ degrees of freedom is about $4.26$.`, why: 'Only a large ratio speaks against equal means.' },
        { title: 'Conclude', content: 'The data give good evidence that the mean times are not all equal. Route B looks slowest, and a follow-up comparison should confirm it.', why: 'The F test alone names no route.' }
      ]
    }],
    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write each group mean, then the grand mean of all values.</li><li>Compute the between sum of squares from the means.</li><li>Compute the within sum of squares from the values and their own group mean.</li><li>Divide by the two degrees of freedom.</li><li>Divide between by within, and compare with the cutoff.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Decide whether several group means differ by more than the scatter inside the groups explains.' },
        { title: 'Method', content: S`Build the table: sums of squares, degrees of freedom, mean squares, and then $F$.` },
        { title: 'Contrasting / Limiting Case', content: S`If all group means are equal, $SSB = 0$ and $F = 0$. If values inside each group are identical but the means differ, $SSW = 0$ and $F$ has no finite value.` },
        { title: 'When This Method Fails', content: 'The stated error rate can be wrong when observations depend on each other, when spreads differ greatly with unequal group sizes, or when small groups are strongly skewed.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why the sum of squares splits', content: S`Write each deviation as $x - \bar x = (x - \bar x_i) + (\bar x_i - \bar x)$ and square it. Summed over one group, the cross term is $2(\bar x_i - \bar x)\sum (x - \bar x_i)$, which is zero. What remains is $SSW + SSB$.` },
        { title: 'Why F is near 1 under equal means', content: S`With common variance $\sigma^2$, the expected value of $MSW$ is $\sigma^2$. The expected value of $MSB$ is $\sigma^2$ plus $\frac{1}{k-1}\sum n_i (\mu_i - \bar\mu)^2$, where $\bar\mu$ is the mean of the $\mu_i$ weighted by the $n_i$. The added term is zero exactly when all the $\mu_i$ are equal.` },
        { title: 'Two groups', content: S`With $k = 2$, $F$ equals the square of the pooled two-sample $t$ statistic. The two-sided t-test and ANOVA then give the same p-value.` },
        { title: 'Why Bonferroni works', content: S`The probability that at least one of several events occurs is at most the sum of their probabilities. With $m$ tests at level $\frac{\alpha}{m}$, the sum is at most $\alpha$. No independence is needed.` }
      ]
    },
    cliffhanger: { question: 'How can resampling estimate the sampling variability of a statistic without assuming normal populations or equal variances?', targetModuleId: 'statistics-2', targetTopicId: 'bootstrap-permutation', label: 'Continue to Resampling' },

    exercises: [
      { difficulty: 'easy', question: S`Five groups really have equal means. A student runs all $10$ pairwise t-tests at level $0.05$. What is the main danger?`,
        options: ['The tests lose all their power.', 'The chance of at least one false alarm is well above 5%.', 'Every test must come out significant.', 'The degrees of freedom become negative.'], correctIndex: 1,
        hint: '<p>Count the chances to be wrong.</p>', correctExplanation: S`Each test carries its own $5\%$ risk, and the risks accumulate.`,
        wrongExplanations: { 0: 'Power concerns real effects. Here there are none to find.', 2: 'Most single tests will still be non-significant.', 3: 'Degrees of freedom depend on sample sizes, which stay positive.' } },
      { difficulty: 'easy', question: 'The values inside each group become much more scattered, and the group means stay the same. What happens to F?',
        options: ['It rises.', 'It stays the same.', 'It falls.', 'It becomes negative.'], correctIndex: 2,
        hint: '<p>Which mean square contains the scatter inside groups?</p>', correctExplanation: S`$MSW$ grows while $MSB$ is unchanged, so the ratio falls.`,
        wrongExplanations: { 0: 'The scatter is in the denominator.', 1: S`$F$ depends on the within mean square as well as on the means.`, 3: S`Both mean squares come from squares, so $F$ is never negative.` } },
      { difficulty: 'medium', question: S`An ANOVA on four groups gives $p = 0.01$. Which conclusion is justified?`,
        options: ['At least two of the population means differ.', 'All four population means differ from each other.', 'The group with the largest mean differs from every other group.', 'The null hypothesis has probability 1%.'], correctIndex: 0,
        hint: '<p>State the null hypothesis, then deny it.</p>', correctExplanation: 'The denial of "all four are equal" is "some two differ".',
        wrongExplanations: { 1: 'One unusual group is enough to produce a large F.', 2: 'The F test compares no particular pair.', 3: 'The p-value is computed assuming the null hypothesis holds, so it measures data extremeness under the null instead of the probability of the null.' } },
      { difficulty: 'medium', question: 'Which study breaks the independence assumption of one-way ANOVA?',
        options: ['Thirty people are randomly split into three groups of ten.', 'Three random samples of pupils come from three separate towns.', 'Three machines each produce a random batch, and one part is measured once.', 'The same ten people are each measured under all three conditions.'], correctIndex: 3,
        hint: '<p>In which study do the groups share something?</p>', correctExplanation: 'Values from one person are linked. That design needs a repeated-measures or blocked analysis.',
        wrongExplanations: { 0: 'Each person appears once, and chance assigns the groups.', 1: 'The samples come from different people.', 2: 'Each part is measured once and belongs to one machine.' } },
      { difficulty: 'medium', question: S`A researcher plans to compare each of $3$ new recipes with one standard recipe, and no other pairs. The overall level is $0.05$. What level does Bonferroni give each comparison?`,
        options: [S`$\dfrac{0.05}{4}$`, S`$\dfrac{0.05}{3}$`, S`$\dfrac{0.05}{6}$`, S`$0.05$`], correctIndex: 1,
        hint: '<p>Count the comparisons that are planned.</p>', correctExplanation: S`There are $3$ planned comparisons, so each uses $\frac{0.05}{3}$.`,
        wrongExplanations: { 0: S`$4$ is the number of recipes. Divide by the number of comparisons.`, 2: S`$6$ counts all pairs among four recipes. Only three were planned.`, 3: 'This applies no correction.' } },
      { difficulty: 'hard', question: 'Three groups have sizes 40, 40, and 5. The small group has a standard deviation four times that of the others. What is the best response?',
        options: ['Use the usual F test, since ANOVA ignores spread.', 'Delete the small group.', 'Use a method that allows unequal variances, such as the Welch version of ANOVA.', 'Lower the level to 0.01, which repairs the unequal spreads.'], correctIndex: 2,
        hint: '<p>Which assumption is in doubt, and is the design balanced?</p>', correctExplanation: 'With a small, noisy group, the pooled within mean square understates its scatter, and false alarms rise above the stated level.',
        wrongExplanations: { 0: S`$MSW$ pools all the spreads and assumes they estimate one variance.`, 1: 'Dropping data changes the question and hides a finding.', 3: 'A stricter level does not make the reference distribution correct.' } }
    ],

    freeResponse: [
      { difficulty: 'easy', question: S`How many different pairs can be formed from $6$ groups?`, accept: [15], verify: () => choose(6, 2), placeholder: 'Number',
        hint: '<p>Each pair is counted once, in either order.</p>', explanation: S`$\frac{6 \cdot 5}{2} = 15$.` },
      { difficulty: 'easy', question: S`Four groups hold $7$ values each. How many degrees of freedom does the within sum of squares have?`, accept: [24], verify: () => 4 * (7 - 1), placeholder: 'Number',
        hint: S`<p>Each group gives $n - 1$.</p>`, explanation: S`$N - k = 28 - 4 = 24$.` },
      { difficulty: 'easy', question: S`Three groups have sizes $5$, $10$, $5$ and means $8$, $11$, $14$. What is the grand mean?`, accept: [11], verify: () => mean([].concat(Array(5).fill(8), Array(10).fill(11), Array(5).fill(14))), placeholder: 'Number',
        hint: '<p>Weigh each mean by its group size.</p>', explanation: S`$\dfrac{5 \cdot 8 + 10 \cdot 11 + 5 \cdot 14}{20} = \dfrac{220}{20} = 11$.` },
      { difficulty: 'medium', question: S`Three groups of $4$ values have means $6$, $8$, and $13$. What is $SSB$?`, accept: [104], verify: () => squares([6, 6, 6, 6, 8, 8, 8, 8, 13, 13, 13, 13]), placeholder: 'Number',
        hint: '<p>The sizes are equal, so the grand mean is the mean of the three means.</p>', explanation: S`The grand mean is $9$, so $SSB = 4(9 + 1 + 16) = 104$.` },
      { difficulty: 'easy', question: S`One group holds the values $3$, $7$, and $8$. How much does it add to $SSW$?`, accept: [14], verify: () => squares([3, 7, 8]), placeholder: 'Number',
        hint: '<p>Use the mean of this group only.</p>', explanation: S`The mean is $6$, and $9 + 1 + 4 = 14$.` },
      { difficulty: 'medium', question: S`A study with $4$ groups and $40$ values has $SSB = 60$ and $SSW = 180$. What is $F$?`, accept: [4], verify: () => 60 * (40 - 4) / (180 * (4 - 1)), placeholder: 'Number',
        hint: '<p>Divide each sum of squares by its degrees of freedom first.</p>', explanation: S`$MSB = \frac{60}{3} = 20$ and $MSW = \frac{180}{36} = 5$, so $F = 4$.` },
      { difficulty: 'medium', question: S`For $3$ groups and $21$ values, the total sum of squares is $250$ and $SSB = 70$. What is $F$?`, accept: [3.5], verify: () => (70 / 2) / ((250 - 70) / 18), placeholder: 'Number',
        hint: '<p>The two parts add to the total.</p>', explanation: S`$SSW = 180$, so $MSW = 10$. $MSB = 35$, so $F = 3.5$.` },
      { difficulty: 'medium', question: S`All pairs of $5$ groups will be compared with an overall level of $0.05$. What level does Bonferroni give each test?`, accept: [0.005], verify: () => 0.05 / choose(5, 2), placeholder: 'Number',
        hint: '<p>First count the pairs.</p>', explanation: S`There are $10$ pairs, so each test uses $0.005$.` },
      { difficulty: 'medium', question: S`Eight independent tests of true null hypotheses each use level $0.05$. What is the probability of at least one false alarm? Give three decimals.`, accept: [0.337], tolerance: 0.001, verify: () => sum([1, 2, 3, 4, 5, 6, 7, 8].map(j => choose(8, j) * 0.05 ** j * 0.95 ** (8 - j))), placeholder: 'Probability',
        hint: '<p>Find the chance of no false alarm first.</p>', explanation: S`$1 - 0.95^8 \approx 0.337$.` },
      { difficulty: 'medium', question: S`The share of the total sum of squares that lies between groups is called eta squared. With $SSB = 45$ and $SSW = 105$, what is it?`, accept: [0.3], verify: () => 45 / (45 + 105), placeholder: 'Number',
        hint: '<p>Find the total first.</p>', explanation: S`$\dfrac{45}{150} = 0.3$. About $30\%$ of the variation in these data lies between the group means.` },
      { difficulty: 'hard', question: S`A follow-up comparison uses the pooled variance $MSW = 18$. Each of the two groups has $9$ values. What is the standard error of the difference of their means?`, accept: [2], verify: () => Math.sqrt(18 / 9 + 18 / 9), placeholder: 'Number',
        hint: S`<p>Add the two variances of the means.</p>`, explanation: S`$\sqrt{18 \left( \frac19 + \frac19 \right)} = \sqrt{4} = 2$.` },
      { difficulty: 'hard', question: S`Two groups give a pooled two-sample statistic $t = 2.5$. What $F$ does ANOVA give for the same data?`, accept: [6.25], verify: () => { const a = [0, 1, 2], b = a.map(x => x + 2.5 * Math.sqrt(2 / 3)); const g = mean(a.concat(b)); return (3 * (mean(a) - g) ** 2 + 3 * (mean(b) - g) ** 2) / ((squares(a) + squares(b)) / 4); }, tolerance: 1e-6, placeholder: 'Number',
        hint: '<p>With two groups the two statistics are linked by a square.</p>', explanation: S`$F = t^2 = 6.25$.` }
    ],

    multiPart: [{
      difficulty: 'medium', question: S`Three fertilizers give these yields. Group A: $4, 6, 8$. Group B: $7, 9, 11$. Group C: $10, 12, 14$.`,
      parts: [
        { question: 'What is the grand mean?', accept: [9], verify: () => mean([4, 6, 8, 7, 9, 11, 10, 12, 14]), placeholder: 'Number', explanation: S`The group means are $6$, $9$, and $12$, and their mean is $9$.` },
        { question: S`What is $SSB$?`, accept: [54], verify: () => 3 * ((6 - 9) ** 2 + 0 + (12 - 9) ** 2), placeholder: 'Number', explanation: S`$3(9 + 0 + 9) = 54$.` },
        { question: S`What is $SSW$?`, accept: [24], verify: () => squares([4, 6, 8]) + squares([7, 9, 11]) + squares([10, 12, 14]), placeholder: 'Number', explanation: S`Each group contributes $4 + 0 + 4 = 8$.` },
        { question: S`What is $F$?`, accept: [6.75], verify: () => (54 / 2) / (24 / 6), placeholder: 'Number', explanation: S`$MSB = 27$ and $MSW = 4$.` },
        { question: 'Check: compute the total sum of squared deviations of all nine yields from the grand mean.', accept: [78], verify: () => squares([4, 6, 8, 7, 9, 11, 10, 12, 14]), placeholder: 'Number', explanation: S`The total is $78 = 54 + 24$.` }
      ],
      completionMessage: S`The total equals $SSB + SSW$, which checks both sums.`
    }],

    strategySelect: [
      { difficulty: 'medium', scenario: 'Forty volunteers are randomly split into four diets. You want to know whether mean weight change depends on the diet.',
        options: ['Run all six pairwise t-tests at level 0.05', 'Run a one-way ANOVA, then follow up if needed', 'Compare only the largest and smallest sample means with a t-test'], correctIndex: 1,
        explanation: 'One overall test controls the false alarm rate for the single question asked.',
        wrongExplanations: { 0: 'Six tests at 5% each give a much higher overall false alarm rate.', 2: 'The pair was chosen because it looked different, so the usual p-value is far too small.' } },
      { difficulty: 'medium', scenario: 'Before collecting data, you decided that you care about only two comparisons among five groups.',
        options: ['Test those two, each at half the overall level', 'Test all ten pairs, each at the overall level', 'Choose the two largest gaps after seeing the data and test them at the overall level'], correctIndex: 0,
        explanation: 'Bonferroni over the two planned comparisons keeps the overall level.',
        wrongExplanations: { 1: 'This adds eight questions nobody asked and applies no correction.', 2: 'Picking pairs after looking uses all ten comparisons in secret.' } }
    ],

    fadedExamples: [{
      difficulty: 'medium', problem: S`Three groups of $6$ have means $20$, $23$, $26$ and each has sample variance $12$. Find $F$.`,
      steps: [
        { given: S`The grand mean is $23$, so $SSB = 6(9 + 0 + 9) = 108$.` },
        { prompt: S`What is $MSB$?`, accept: [54], explanation: S`$\frac{108}{2} = 54$.`, wrongHint: S`There are $2$ degrees of freedom between three groups.` },
        { prompt: S`What is $MSW$?`, accept: [12], explanation: 'With equal group sizes, the within mean square is the average of the group variances.', wrongHint: 'Average the three sample variances.' },
        { prompt: S`What is $F$?`, accept: [4.5], explanation: S`$\frac{54}{12} = 4.5$.`, wrongHint: 'Divide between by within.' }
      ],
      completionMessage: S`The $5\%$ cutoff for $2$ and $15$ degrees of freedom is about $3.68$, so $F = 4.5$ is significant.`
    }],

    stepBuilder: [{
      difficulty: 'medium', question: 'Order the steps of a one-way ANOVA.',
      steps: [
        { content: 'State the null hypothesis that all population means are equal, and choose the level.' },
        { content: 'Check the design and plot the values group by group.' },
        { content: 'Compute the group means and the grand mean.' },
        { content: 'Compute the between and within mean squares.' },
        { content: 'Divide them to get F and find the p-value.' },
        { content: 'If the result is significant, compare groups with a correction for multiple tests.' }
      ],
      explanation: 'The hypothesis and level come first, so the data cannot steer them.'
    }],

    flashCards: [
      { type: 'define', front: S`What does $F$ compare?`, back: 'The variation between group means with the variation inside the groups, each as a mean square.' },
      { type: 'apply', front: S`What are the degrees of freedom for $k$ groups and $N$ values?`, back: S`$k - 1$ between and $N - k$ within.` },
      { type: 'contrast', front: 'What does a significant F leave open?', back: 'Which means differ, and by how much.' },
      { type: 'define', front: 'State the Bonferroni rule.', back: S`With $m$ comparisons, test each at level $\frac{\alpha}{m}$.` }
    ],

    verificationHabits: [
      { check: 'Add the parts', detail: S`$SSB + SSW$ must equal the total sum of squared deviations from the grand mean.` },
      { check: 'Count degrees of freedom', detail: S`$(k - 1) + (N - k)$ must equal $N - 1$.` },
      { check: 'Plot before testing', detail: 'Look for one extreme value or very unequal spreads that could drive the result.' }
    ],
    counterexamples: [
      { claim: 'A significant F means that every group differs from every other group.', breaks: S`Groups with means $10$, $10$, and $20$ and little scatter give a very large $F$. Two of the means are equal.`, lesson: 'The F test rejects when at least one mean stands apart.' },
      { claim: 'Groups with equal means must come from equal populations.', breaks: S`The groups $9, 10, 11$ and $0, 10, 20$ both have mean $10$, so $F = 0$. Their spreads differ greatly.`, lesson: 'ANOVA compares means. It is silent about spread, and it assumes the spreads are equal.' }
    ]
  });

  window.DeepenContent.addTopic('statistics-2', {
    id: 'bootstrap-permutation',
    title: 'Resampling: Bootstrap and Permutation Tests',
    description: 'Estimate the uncertainty of a statistic by resampling your own data, test a difference by shuffling labels, and know when both methods fail.',
    intuitionLab: false,
    foundationRefs: [
      ref('sampling-inference', 'Standard errors, confidence intervals, and p-values are the quantities that resampling estimates.'),
      ref('counting-probability', 'Counting the ways to split values into groups gives exact permutation p-values.'),
      ref('analysis-of-variance', 'The F test relies on a model. Resampling leans on the data and the design.', 'statistics-2')
    ],
    prereqRecap: [
      { term: 'Sampling distribution', definition: 'The distribution of a statistic over all samples that the design could have produced.' },
      { term: 'Standard error', definition: 'The standard deviation of that sampling distribution, or an estimate of it.' },
      { term: 'Median', definition: 'The middle value of a sorted list, or the mean of the two middle values.' }
    ],
    hook: S`<div class="callout callout-puzzle"><h4>Example: Standard Error of a Sample Median</h4><p>Twelve delivery times have a sample median of $31$ minutes. No simple closed-form formula gives the standard error of a sample median, and no additional deliveries can be sampled. Determine how to estimate the uncertainty of this median from the twelve observed values alone.</p></div>`,
    whyExists: { html: S`<p>Textbook formulas cover the mean and a few other statistics, often under assumptions about the population. A computer can instead repeat a sampling step thousands of times. <strong>Resampling</strong> methods build the reference distribution from the data you have.</p>` },
    concept: { html: S`
      <h4>The missing samples</h4>
      <p>The standard error of a statistic measures its variability across repeated samples from the population. When only one sample is available, the <strong>bootstrap</strong> uses the observed sample as an empirical stand-in for the population, draws repeated resamples from it, and measures how the statistic varies across those resamples.</p>
      <h4>Resampling with replacement</h4>
      <p>From a sample of size $n$, draw $n$ values one at a time, returning each value before the next draw. The result is a <strong>resample</strong>. Some original values appear twice or more, and others are missing. Compute the statistic on the resample. Repeat this $B$ times, often a few thousand.</p>
      <p>The standard deviation of the $B$ results is the <strong>bootstrap standard error</strong>. The middle $95\%$ of the results, from the 2.5th to the 97.5th percentile, is the <strong>percentile interval</strong>. More resamples make the computer's answer steadier. They add no information about the population. An unusual sample gives an unusual bootstrap distribution, even when $B$ is very large.</p>
      <h4>Testing by shuffling</h4>
      <p>Now suppose eight people receive a new method and eight others receive the old one, assigned at random. The null hypothesis says the method changes nothing for anyone. Then each person would have produced the same score in either group, and the group labels are arbitrary.</p>
      <p>A <strong>permutation test</strong> shuffles the labels, recomputes the difference of means, and repeats. It counts how many shuffles give a difference at least as far from zero as the observed one. With $b$ such shuffles out of $m$ random ones,</p>
      <p>$$p = \frac{b + 1}{m + 1}.$$</p>
      <p>The added $1$ counts the observed labeling, which is one of the possible assignments. It also keeps $p$ above zero. With small groups you can list every split and compute $p$ exactly.</p>
      <h4>Two different questions</h4>
      <p>The bootstrap resamples <strong>with</strong> replacement and estimates uncertainty. The permutation test reorders <strong>without</strong> replacement and tests a null hypothesis. Use the first to say how precise an estimate is. Use the second to ask whether a difference could come from the assignment alone.</p>
      <h4>Where resampling fails</h4>
      <p>A sample of five values is a poor copy of a population, and the bootstrap interval is then usually too narrow. The sample maximum behaves badly, because resamples can never exceed it. Data that depend on each other, such as daily temperatures, lose their structure when single values are drawn at random. Block versions of the bootstrap keep neighbors together.</p>` },
    definition: { html: S`<p>Given observations $x_1, \ldots, x_n$, a bootstrap resample is $n$ independent draws from them, each value having probability $\frac1n$ per draw. A permutation test of exchangeable labels compares the observed statistic with its values over reassignments of the labels that the design could have produced.</p>` },
    formalDefinitions: [
      { term: 'Bootstrap standard error', symbol: S`$\mathrm{SE}^*$`, definition: S`The standard deviation of a statistic over $B$ resamples drawn with replacement from the sample.` },
      { term: 'Percentile interval', symbol: S`$[q_{\alpha/2},\; q_{1-\alpha/2}]$`, definition: S`The quantiles of the bootstrap values that leave $\frac{\alpha}{2}$ in each tail. Its coverage is only approximately $1 - \alpha$.` },
      { term: 'Exchangeable labels', definition: 'Under the null hypothesis, every reassignment of the labels allowed by the design is equally likely to have produced the data.' },
      { term: 'Permutation p-value', symbol: S`$p = \dfrac{b+1}{m+1}$`, definition: S`Here $b$ of $m$ random shuffles give a statistic at least as extreme as the observed one. This gives a valid test when the labels are exchangeable.` }
    ],
    examples: [{
      title: 'An exact permutation test by hand',
      problem: S`Three seedlings chosen at random got a supplement and grew $9$, $11$, and $14$ cm. The other three grew $5$, $6$, and $8$ cm. Test whether the supplement matters.`,
      steps: [
        { title: 'Observed difference', content: S`The means are $\frac{34}{3}$ and $\frac{19}{3}$, a difference of $5$.`, why: 'This is the statistic to judge.' },
        { title: 'Count the splits', content: S`Choose which $3$ of the $6$ plants are called treated: $\binom{6}{3} = 20$ ways.`, why: 'Random assignment made each way equally likely.' },
        { title: 'Find the extreme splits', content: S`The largest three values are $14, 11, 9$, the observed group. A difference of $5$ or more in size occurs for this split and for its mirror image.`, why: 'A two-sided test counts both directions.' },
        { title: 'Compute p', content: S`$p = \frac{2}{20} = 0.1$. This is the smallest two-sided value possible with three per group.`, why: 'So this design can never reach the 5% level.' }
      ]
    }],
    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Ask whether you want an interval or a test.</li><li>For an interval, resample the data with replacement.</li><li>For a test, shuffle the labels and keep the values.</li><li>Match the shuffling to the design: pairs or blocks stay together.</li><li>Check for dependence and tiny samples before trusting the result.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Get a standard error, an interval, or a p-value by repeating a random step on the observed data.' },
        { title: 'Method', content: 'Bootstrap: draw with replacement and recompute. Permutation: shuffle labels and recompute.' },
        { title: 'Contrasting / Limiting Case', content: S`If all sample values are equal, every resample is identical and $\mathrm{SE}^* = 0$. That reflects the sample, and the population may still vary.` },
        { title: 'When This Method Fails', content: 'Very small samples, statistics that depend on extreme values, and dependent observations.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'The bootstrap analogy', content: 'The sample is to a resample what the population is to the sample. When the statistic depends smoothly on the data and the sample is large, the spread of the resamples tracks the spread over real samples.' },
        { title: 'The mean has an exact answer', content: S`For the mean, the standard error over all possible resamples is $\dfrac{1}{\sqrt n}\sqrt{\frac1n \sum (x_i - \bar x)^2}$. This is slightly smaller than $\dfrac{s}{\sqrt n}$, by the factor $\sqrt{\frac{n-1}{n}}$.` },
        { title: 'Why the permutation test keeps its level', content: S`If labels are exchangeable, the observed assignment is a random pick from all allowed ones. The chance that it ranks among the most extreme share $\alpha$ is then at most $\alpha$.` },
        { title: 'What a permutation test rejects', content: 'The null says the labels do not matter at all. A difference in spread can also break that null. With unequal spreads and unequal group sizes, a small p-value for a difference of means need not show that the population means differ.' }
      ]
    },
    cliffhanger: { question: 'How can a regression model adjust the comparison between groups when a second explanatory variable differs across them?', targetModuleId: 'statistics-2', targetTopicId: 'multiple-regression', label: 'Continue to Multiple Regression' },

    exercises: [
      { difficulty: 'easy', question: 'How is one bootstrap resample of a sample of 20 values built?',
        options: ['Draw 20 values from the sample with replacement', 'Draw 20 new values from the population', 'Shuffle the order of the 20 values', 'Draw 10 values from the sample without replacement'], correctIndex: 0,
        hint: '<p>The method uses no new data, and it must still produce variation.</p>', correctExplanation: 'Each draw can pick any of the 20 values again.',
        wrongExplanations: { 1: 'New data would be ideal, but the bootstrap has only the sample.', 2: 'Reordering leaves every statistic such as the mean unchanged.', 3: 'A smaller sample would show the spread of the wrong sample size.' } },
      { difficulty: 'easy', question: 'Raising the number of resamples from 1000 to 100000 mainly does what?',
        options: ['Adds information about the population', 'Makes the bootstrap results less affected by random simulation noise', 'Removes bias in the original sample', 'Halves the standard error of the statistic'], correctIndex: 1,
        hint: '<p>Which randomness comes from the computer?</p>', correctExplanation: 'Increasing the number of resamples reduces Monte Carlo simulation error while leaving the original sample unchanged.',
        wrongExplanations: { 0: 'No new observation is collected.', 2: 'A biased sample stays biased in every resample.', 3: 'The standard error depends on the data and the sample size.' } },
      { difficulty: 'medium', question: 'In a permutation test of two groups, what does each shuffle assume?',
        options: ['The group means are equal in the sample.', 'The values follow a normal distribution.', 'Under the null, the group label of a value could have been any of them.', 'The two groups have different sizes.'], correctIndex: 2,
        hint: '<p>What justifies moving a value to the other group?</p>', correctExplanation: 'Exchangeable labels justify the shuffle.',
        wrongExplanations: { 0: 'The sample means usually differ. That difference is what the test judges.', 1: 'No normal model is needed.', 3: 'Any group sizes work, and each shuffle keeps them.' } },
      { difficulty: 'medium', question: S`A test with $m = 999$ random shuffles finds no shuffle as extreme as the data. What should be reported?`,
        options: [S`$p = 0$`, S`$p = 0.001$`, S`$p = 1$`, S`$p = 0.05$`], correctIndex: 1,
        hint: '<p>The observed labeling counts too.</p>', correctExplanation: S`$\dfrac{0 + 1}{999 + 1} = 0.001$.`,
        wrongExplanations: { 0: 'The observed labeling itself is at least as extreme, so p cannot be zero.', 2: 'This would mean every shuffle was as extreme.', 3: 'The significance level is fixed before analysis, whereas the p-value is computed from the observed data and shuffles.' } },
      { difficulty: 'medium', question: 'Ten people are each measured before and after training. Which reshuffling fits this design?',
        options: ['Shuffle all 20 values between the two times', 'Swap before and after within each person, at random', 'Shuffle the names of the people', 'Draw 20 values with replacement'], correctIndex: 1,
        hint: '<p>What did the design keep together?</p>', correctExplanation: 'Each person stays a pair, and only the order of the two labels is in question.',
        wrongExplanations: { 0: 'This breaks the pairs and mixes differences between people into the test.', 2: 'The names play no part in the statistic.', 3: 'That is a bootstrap step, and it also breaks the pairs.' } },
      { difficulty: 'hard', question: 'For which task is the plain bootstrap least reliable?',
        options: ['The mean of 200 independent values', 'The median of 150 independent values', 'The largest value of a population, estimated by the largest of 50 observations', 'A proportion from 500 independent answers'], correctIndex: 2,
        hint: '<p>Can a resample go beyond the data?</p>', correctExplanation: 'No resample exceeds the sample maximum, and many resamples repeat it exactly.',
        wrongExplanations: { 0: 'The mean of a large independent sample is a standard good case.', 1: 'The median is bumpy for small samples. At this size it usually behaves well enough.', 3: 'A proportion is a mean of zeros and ones, another good case.' } }
    ],

    freeResponse: [
      { difficulty: 'easy', question: S`A sample holds $25$ values. How many values does each bootstrap resample hold?`, accept: [25], verify: () => Array.from({ length: 25 }).length, placeholder: 'Number',
        hint: '<p>A resample copies the sample size.</p>', explanation: S`It holds $25$ values, drawn with replacement.` },
      { difficulty: 'easy', question: S`A sample holds $3$ distinct values. How many ordered resamples of size $3$ exist?`, accept: [27], verify: () => { let n = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) n++; return n; }, placeholder: 'Number',
        hint: '<p>Each draw has the same number of choices.</p>', explanation: S`$3^3 = 27$.` },
      { difficulty: 'medium', question: S`A sample holds $5$ values. What is the probability that a given value is absent from one resample? Give three decimals.`, accept: [0.328], tolerance: 0.001, verify: () => 1 - sum([1, 2, 3, 4, 5].map(j => choose(5, j) * 0.2 ** j * 0.8 ** (5 - j))), placeholder: 'Probability',
        hint: '<p>Every one of the five draws must miss it.</p>', explanation: S`$0.8^5 \approx 0.328$.` },
      { difficulty: 'easy', question: S`The sample is $2, 5, 11$. A resample turns out to be $11, 11, 2$. What is the mean of the resample?`, accept: [8], verify: () => mean([11, 11, 2]), placeholder: 'Number',
        hint: '<p>Use the resample only, repeats included.</p>', explanation: S`$\frac{24}{3} = 8$.` },
      { difficulty: 'medium', question: S`A sample holds $12$ values. On average, how many times does one particular value appear in a resample?`, accept: [1], verify: () => sum(Array.from({ length: 12 }, () => 1 / 12)), placeholder: 'Number',
        hint: S`<p>There are $12$ draws, each with the same chance to pick it.</p>`, explanation: S`$12 \cdot \frac1{12} = 1$.` },
      { difficulty: 'medium', question: S`You have $1000$ bootstrap values in order and want a $90\%$ percentile interval. About how many values lie below the interval?`, accept: [50], verify: () => 1000 * (100 - 90) / 2 / 100, placeholder: 'Number',
        hint: '<p>The excluded share is split between two tails.</p>', explanation: S`$10\%$ is left out, $5\%$ on each side, which is $50$ values.` },
      { difficulty: 'hard', question: S`The sample is $2, 4, 6, 8$. As the number of resamples grows, what value does the bootstrap standard error of the mean approach? Give three decimals.`, accept: [1.118], tolerance: 0.001, verify: () => {
        const v = [2, 4, 6, 8], means = [];
        for (const a of v) for (const b of v) for (const c of v) for (const d of v) means.push((a + b + c + d) / 4);
        return Math.sqrt(squares(means) / means.length);
      }, placeholder: 'Number',
        hint: S`<p>Find the variance of one draw, with divisor $n$. Then divide by $4$ for the mean of four draws.</p>`, explanation: S`One draw has variance $\frac{9+1+1+9}{4} = 5$. The mean of four has variance $1.25$, and $\sqrt{1.25} \approx 1.118$.` },
      { difficulty: 'easy', question: S`In $999$ random shuffles, $24$ give a difference at least as extreme as the observed one. What is $p$?`, accept: [0.025], verify: () => (24 + 1) / (999 + 1), placeholder: 'Number',
        hint: '<p>Add one to both counts.</p>', explanation: S`$\dfrac{25}{1000} = 0.025$.` },
      { difficulty: 'medium', question: S`In how many ways can $10$ values be split into a treatment group of $5$ and a control group of $5$?`, accept: [252], verify: () => subsets([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 5).length, placeholder: 'Number',
        hint: '<p>Choosing the treatment group fixes the other one.</p>', explanation: S`$\binom{10}{5} = 252$.` },
      { difficulty: 'hard', question: S`Two groups of $5$ are completely separated: every value in one exceeds every value in the other. No values tie. What is the exact two-sided permutation p-value? Give four decimals.`, accept: [0.0079], tolerance: 0.0001, verify: () => exactP([6, 7, 8, 9, 10], [1, 2, 3, 4, 5]), placeholder: 'Probability',
        hint: '<p>Count the observed split and its mirror image among all splits.</p>', explanation: S`$\dfrac{2}{252} \approx 0.0079$.` },
      { difficulty: 'easy', question: S`Group A is $12, 15, 18$ and group B is $9, 10, 14$. What is the observed difference of means, A minus B?`, accept: [4], verify: () => (12 + 15 + 18 - 9 - 10 - 14) / 3, placeholder: 'Number',
        hint: '<p>Compute each mean.</p>', explanation: S`$15 - 11 = 4$.` },
      { difficulty: 'hard', question: S`Group A is $8, 9$ and group B is $3, 4$. What is the exact two-sided permutation p-value for the difference of means? Give three decimals.`, accept: [0.333], tolerance: 0.001, verify: () => exactP([8, 9], [3, 4]), placeholder: 'Probability',
        hint: S`<p>There are $\binom{4}{2} = 6$ splits.</p>`, explanation: S`Only the observed split and its mirror reach a difference of $5$, so $p = \frac{2}{6} \approx 0.333$.` }
    ],

    multiPart: [{
      difficulty: 'medium', question: S`Six volunteers are split at random. The treatment group scores $7, 9, 11$. The control group scores $2, 4, 6$.`,
      parts: [
        { question: 'What is the observed difference of means, treatment minus control?', accept: [5], verify: () => mean([7, 9, 11]) - mean([2, 4, 6]), placeholder: 'Number', explanation: S`$9 - 4 = 5$.` },
        { question: 'How many ways are there to choose the treatment group?', accept: [20], verify: () => subsets([2, 4, 6, 7, 9, 11], 3).length, placeholder: 'Number', explanation: S`$\binom{6}{3} = 20$.` },
        { question: 'How many of these splits give a difference of size at least 5?', accept: [2], verify: () => subsets([2, 4, 6, 7, 9, 11], 3).filter(g => Math.abs((2 * sum(g) - 39) / 3) >= 5 - 1e-9).length, placeholder: 'Number', explanation: 'The observed split and its mirror image.' },
        { question: 'What is the exact two-sided p-value?', accept: [0.1], verify: () => exactP([7, 9, 11], [2, 4, 6]), placeholder: 'Number', explanation: S`$\frac{2}{20} = 0.1$.` }
      ],
      completionMessage: 'Even the most extreme split of three against three cannot reach the 5% level in a two-sided test.'
    }],

    strategySelect: [
      { difficulty: 'medium', scenario: 'You have 60 independent house prices, strongly skewed, and you want an interval for the median.',
        options: ['A permutation test with shuffled labels', 'A bootstrap percentile interval for the median', 'The t interval for the mean'], correctIndex: 1,
        explanation: 'The bootstrap gives an interval for the statistic you care about.',
        wrongExplanations: { 0: 'There is one group and no labels to shuffle.', 2: 'This estimates the mean, which differs from the median for skewed prices.' } },
      { difficulty: 'medium', scenario: 'Plots were randomly assigned to two seed types, and you want to test whether seed type affects yield.',
        options: ['Permutation test on the difference of means', 'Bootstrap the pooled yields and report their mean', 'Count which group holds the single largest yield'], correctIndex: 0,
        explanation: 'Random assignment makes the labels exchangeable under the null, which is what a shuffle needs.',
        wrongExplanations: { 1: 'The pooled mean says nothing about the difference between seed types.', 2: 'One extreme value discards almost all the information.' } }
    ],

    fadedExamples: [{
      difficulty: 'medium', problem: S`A sample holds $10$ distinct values. Find the chance that a resample contains its largest value.`,
      steps: [
        { given: S`One draw misses the largest value with probability $0.9$.` },
        { prompt: 'What is the probability that all 10 draws miss it? Give three decimals.', accept: [0.349], tolerance: 0.001, explanation: S`$0.9^{10} \approx 0.349$.`, wrongHint: 'The draws are independent, so multiply.' },
        { prompt: 'What is the probability that the resample contains it? Give three decimals.', accept: [0.651], tolerance: 0.001, explanation: S`$1 - 0.349 = 0.651$.`, wrongHint: 'Take the complement.' }
      ],
      completionMessage: 'About two resamples in three have the same maximum as the sample. The bootstrap distribution of the maximum piles up on one point.'
    }],

    stepBuilder: [{
      difficulty: 'medium', question: 'Order the steps of a permutation test for two randomly assigned groups.',
      steps: [
        { content: 'State the null hypothesis that the labels make no difference, and choose the statistic and level.' },
        { content: 'Compute the statistic for the real groups.' },
        { content: 'Shuffle the labels, keeping the group sizes.' },
        { content: 'Recompute the statistic, and repeat the shuffle many times.' },
        { content: 'Count the shuffles at least as extreme as the real result.' },
        { content: 'Report p as the count plus one, over the number of shuffles plus one.' }
      ],
      explanation: 'The statistic is chosen before the shuffling, so the result cannot steer the choice.'
    }],

    flashCards: [
      { type: 'define', front: 'What is a bootstrap resample?', back: S`$n$ draws with replacement from a sample of $n$ values.` },
      { type: 'contrast', front: 'Bootstrap or permutation: which estimates uncertainty, and which tests a null?', back: 'The bootstrap estimates uncertainty. The permutation test checks a null hypothesis by shuffling labels.' },
      { type: 'apply', front: S`$b$ of $m$ shuffles are as extreme as the data. What is $p$?`, back: S`$\dfrac{b+1}{m+1}$.` },
      { type: 'contrast', front: 'Name two situations where the plain bootstrap fails.', back: 'Statistics such as the maximum, and dependent observations. Very small samples are also a problem.' }
    ],

    verificationHabits: [
      { check: 'Look at the histogram', detail: 'A few tall spikes show that the statistic takes few values, so the interval is rough.' },
      { check: 'Run it again', detail: 'Change the random seed. If the answer moves in a digit you report, use more resamples.' },
      { check: 'Match the design', detail: 'Resample or shuffle the units that were sampled or assigned, such as people, pairs, or classrooms.' }
    ],
    counterexamples: [
      { claim: 'With enough resamples, a small sample gives an accurate interval.', breaks: 'A sample of four values that happen to lie close together gives a narrow interval, even after a million resamples.', lesson: 'Resamples remove simulation noise. They cannot repair a sample that misrepresents the population.' },
      { claim: 'The bootstrap works for any statistic.', breaks: S`For the maximum of $100$ distinct values, a resample repeats the sample maximum with probability $1 - 0.99^{100} \approx 0.63$. Across new samples from a continuous population, the maximum does not land on any single value with positive probability.`, lesson: 'The method needs a statistic that changes smoothly with the data.' }
    ]
  });
})();
