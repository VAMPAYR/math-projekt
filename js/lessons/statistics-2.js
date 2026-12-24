/* Card lessons for statistics-2. Format: docs/widget-sdk.md, section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('statistics-2', topicId, spec);

register('experiments-causality', {
  objective: 'Say what a study design lets you conclude about cause and about a wider population.',
  minutes: 11,
  cards: [
    {
      type: 'discover', id: 'who-lands',
      title: 'Who lands where?',
      body: S`The treated group gets a new training plan, and the control group does not. Blue dots are fit people, who score higher either way.`,
      figure: { widget: 'stat.assign', params: { method: 'choice', n: 40, effect: 4 }, controls: ['method', 'sample'], readout: false },
      answer: { kind: 'manipulate', goal: { named: 'balanced' }, prompt: 'Make the fit shares match.' },
      reveal: S`When people choose, fit people tend to take the treatment. Blocking matches the shares on purpose. A random draw gets close on average, and a single draw can still miss.`
    },
    {
      type: 'check', id: 'why-gap',
      title: 'What is mixed in?',
      question: S`Under choice, what besides the treatment can raise the mean of the treated group?`,
      answer: {
        kind: 'choice',
        options: [
          { text: 'It holds a larger share of fit people', correct: true, feedback: S`Fit people score higher with or without the treatment, so their share moves the mean.` },
          { text: 'Luck in a random draw', feedback: S`No random draw happens under choice. Each person decides.` },
          { text: 'Scores are measured in points', feedback: S`Both groups are measured in the same unit.` }
        ]
      },
      reveal: S`The measured difference adds the effect of the treatment to the effect of who joined.`
    },
    {
      type: 'idea', id: 'confounder',
      title: 'A confounder',
      body: S`<p>A <strong>confounder</strong> affects the outcome and is also linked to who gets the treatment. Fitness does both here.</p><p>More people do not remove it. This study has $200$ people, and choice still sends fit people mostly one way.</p>`,
      figure: { widget: 'stat.assign', params: { method: 'choice', n: 200, effect: 4 }, controls: [] }
    },
    {
      type: 'check', id: 'split-gap',
      title: 'Take the gap apart',
      body: S`In a revision class, attenders average $8$ points more. Keen students score $10$ points more with or without the class. They are $80\%$ of attenders and $20\%$ of the others. Nothing else differs.`,
      question: 'How many points did the class add?',
      answer: {
        kind: 'number', accept: [2], tolerance: 0, unit: 'points',
        verify: () => (8 + 10 * 0.2) - 10 * 0.8,
        feedback: {
          6: 'That is the part that keenness explains. Subtract it from the gap.',
          14: 'The keen students make the gap larger, so subtract their part.'
        }
      },
      hint: 'How many points of the gap come from the different keen shares?',
      reveal: S`Keenness gives $10 \times (0.8 - 0.2) = 6$ points. The class added $8 - 6 = 2$.`
    },
    {
      type: 'predict', id: 'more-people',
      title: 'Let chance choose',
      question: S`Chance splits $20$ people. With $200$, the typical gap in fit shares will`,
      figure: { widget: 'stat.assign', params: { method: 'random', n: 20, effect: 4 }, controls: [], readout: false },
      answer: {
        kind: 'choice',
        options: [
          { text: 'shrink', correct: true, feedback: 'Luck averages out as the groups grow.' },
          { text: 'vanish completely', feedback: 'Chance can still split unevenly by a small amount.' }
        ]
      },
      then: { set: { n: 200 }, animate: 'glide' },
      reveal: S`One draw can be lucky or unlucky. When half the people are fit, the typical size of the share gap is $\frac{1}{\sqrt{n-1}}$: about $0.23$ for $20$ people and $0.07$ for $200$.`
    },
    {
      type: 'define', id: 'assignment',
      title: 'Random assignment',
      term: 'Random assignment',
      symbol: S`$E(p_T - p_C) = 0$`,
      statement: S`A chance method decides who gets the treatment. For any trait fixed beforehand, its share $p_T$ in the treated group and $p_C$ in the control group agree on average.`,
      hypotheses: ['Chance alone decides the group.', 'People stay in the groups that chance gave them.', 'Both groups are treated alike apart from the treatment.']
    },
    {
      type: 'discover', id: 'honest',
      title: 'Measure it honestly',
      figure: { widget: 'stat.assign', params: { method: 'choice', n: 40, effect: 4 }, controls: ['method'], readout: true },
      answer: { kind: 'manipulate', goal: { named: 'honest' }, prompt: 'Measure the true effect within 1 point.' },
      reveal: S`Balancing fitness removes its bias. People still differ in other ways, so the measured value scatters around $4$. Larger groups scatter less.`
    },
    {
      type: 'check', id: 'why-random',
      title: 'Why trust chance?',
      question: 'One random draw can miss the true effect. Why is random assignment still the safer method?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'No trait favors either group on average, and tests can measure the luck', correct: true, feedback: S`The miss comes from chance alone, and chance can be described with probability.` },
          { text: 'It makes the two groups identical every time', feedback: 'A single draw can put more fit people in one group.' },
          { text: 'It picks a sample that represents the whole country', feedback: 'That is the job of random sampling, which is a separate step.' }
        ]
      },
      reveal: S`Random assignment gives no promise about one draw. It removes any systematic tilt, and the remaining luck can be calculated.`
    },
    {
      type: 'check', id: 'blocks',
      title: 'Block first',
      body: S`A study has $40$ people, $14$ of them fit. It blocks by fitness and splits each block equally at random.`,
      question: 'How many fit people join the treated group?',
      answer: {
        kind: 'number', accept: [7], tolerance: 0, unit: 'people',
        verify: () => { let inProgram = 0; for (let person = 0; person < 14; person++) if (person % 2 === 0) inProgram++; return inProgram; },
        feedback: {
          20: 'That is the whole treated group. Count only its fit members.',
          14: 'These are all the fit people. The block is split between two groups.'
        }
      },
      reveal: S`Each block is halved, so $7$ fit and $13$ other people join each group. Chance picks which ones.`
    },
    {
      type: 'check', id: 'two-chances',
      title: 'Two uses of chance',
      body: S`A lab assigns a new study app at random among $60$ volunteers. The volunteers were not chosen at random.`,
      question: 'What can the result support?',
      answer: {
        kind: 'slots',
        template: S`A claim about {0} for {1}.`,
        tiles: ['cause', 'association only', 'these volunteers', 'all students'],
        solution: ['cause', 'these volunteers'],
        feedback: {
          '0:association only': 'Chance assigned the app, so a difference can be credited to it.',
          '1:all students': 'Volunteers may differ from other students. Reaching further needs a random sample or an argument.'
        }
      },
      reveal: S`Random assignment speaks about cause. Random sampling speaks about a population. This study has only the first.`
    },
    {
      type: 'check', id: 'placebo',
      title: 'A dummy pill',
      body: S`In a headache trial, one group takes the drug and the other takes a <strong>placebo</strong>, a look-alike pill with no active part. Neither patients nor assessors know which is which.`,
      question: 'What does this design remove?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'Differences caused by knowing or hoping which pill was taken', correct: true, feedback: S`Both groups hope alike, and the assessors judge alike. This is a <strong>double-blind</strong> study.` },
          { text: 'All improvement in the control group', feedback: 'The control group may improve. That improvement is what the drug must beat.' },
          { text: 'The need for chance assignment', feedback: 'Without chance, sicker patients could end up in one group.' }
        ]
      },
      reveal: S`A control group shows what happens without the drug. A placebo gives both groups the same hope of help, and blinding keeps the measurement even.`
    },
    {
      type: 'check', id: 'observed',
      title: 'Nobody drew lots',
      body: S`In this <strong>observational</strong> study, doctors chose treatment A or B. The figure shows success rates.`,
      question: 'Which treatment does better within both kinds of case?',
      figure: { widget: 'prob.simpson', params: { mixA: 0.75, mixB: 0.25 }, controls: [], readout: true },
      answer: {
        kind: 'choice',
        options: [
          { text: 'Treatment A', correct: true, feedback: S`A wins both: $93\%$ against $87\%$ and $73\%$ against $67\%$.` },
          { text: 'Treatment B', feedback: S`B leads only overall. Look at easy cases and hard cases one at a time.` },
          { text: 'Each wins one kind', feedback: S`A is higher for easy cases and for hard cases.` }
        ]
      },
      reveal: S`B looks better overall, $82\%$ against $78\%$, because A got most of the hard cases. Case difficulty is a confounder. Comparing within groups removes it, but only for traits that were recorded.`
    },
    {
      type: 'limits', id: 'edges',
      title: 'Where the design can fail',
      tests: [
        { name: 'Dropouts', result: 'If unwell people leave mainly one group, the groups no longer match.' },
        { name: 'Switching', result: S`Compare people in the groups that chance gave them, or self-choice returns.` },
        { name: 'Shared effects', result: 'If one person\'s treatment changes another person\'s outcome, the comparison misstates the effect.' },
        { name: 'Harm', result: 'You may not assign a harmful exposure. Then observational evidence is what remains.' }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Name a confounder as something linked to the treatment and to the outcome.',
        'Explain why random assignment balances traits on average, and why blocking helps.',
        'Use random assignment to judge cause, and random sampling to judge reach.',
        'Treat an observational association with caution about cause.'
      ]
    }
  ]
});

register('power-effect-size', {
  objective: 'Find the sample size that gives a study a fair chance to detect an effect, and read a significant result with care.',
  minutes: 12,
  cards: [
    {
      type: 'discover', id: 'curve',
      title: 'How many people?',
      body: S`<strong>Power</strong> is the chance that a $5\%$ test detects a difference of $0.5$ standard deviations.`,
      figure: { widget: 'stat.power-curve', params: { d: 0.5, n: 20, alpha: 0.05 }, controls: ['n'], readout: false },
      answer: { kind: 'manipulate', goal: { named: 'eighty' }, prompt: 'Find a size per group that gives power 0.8, with little to spare.' },
      reveal: S`About $63$ people per group give power $0.8$. With $20$ per group the power is only about $0.35$.`
    },
    {
      type: 'check', id: 'meaning',
      title: 'Read the power',
      question: S`A study has power $0.8$ for a difference of $0.5$ standard deviations. What does this mean?`,
      answer: {
        kind: 'choice',
        options: [
          { text: 'If that difference is real, the test detects it in 80% of such studies', correct: true, feedback: S`Power is computed by assuming that the stated difference is true.` },
          { text: 'The effect is real with probability 80%', feedback: S`Power says nothing about how likely the effect is. It assumes the effect.` },
          { text: '80% of the people in the study benefit', feedback: 'Power concerns the test, not single people.' }
        ]
      },
      reveal: S`Power is the chance of rejecting the null hypothesis when a stated alternative is true. The other $20\%$ of such studies miss.`
    },
    {
      type: 'idea', id: 'errors',
      title: 'Two ways to be wrong',
      body: S`<p>This figure shows a one-sided, one-group test. The persimmon curve assumes <strong>no effect</strong>. Its area past the line is $\alpha$, a false alarm, called a <strong>Type I error</strong>.</p><p>The cobalt curve assumes an effect. Its area before the line is $\beta$, a miss, a <strong>Type II error</strong>. Power is $1 - \beta$.</p>`,
      figure: { widget: 'prob.hypothesis', params: { cut: 1.65, effect: 0.5, n: 16 }, controls: [], readout: true }
    },
    {
      type: 'check', id: 'name-error',
      title: 'Name the error',
      body: S`A new fertilizer does nothing. A field trial reports a significant gain.`,
      question: 'Which error happened?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'Type I', correct: true, feedback: S`The null "no gain" is true, and the test rejected it.` },
          { text: 'Type II', feedback: 'A Type II error misses a real gain. Here there is none.' },
          { text: 'No error, because the result is significant', feedback: 'Significance can happen by chance when the fertilizer does nothing.' }
        ]
      },
      reveal: S`A two-sided test at level $0.05$ rejects a true null in about one trial in twenty.`
    },
    {
      type: 'define', id: 'cohen',
      title: 'A scale for effects',
      term: "Cohen's d",
      symbol: S`$d = \dfrac{\mu_1 - \mu_2}{\sigma}$`,
      statement: S`Cohen's $d$ is the difference of two means divided by the standard deviation $\sigma$ inside each group. It has no unit, so it compares effects measured on different scales.`,
      hypotheses: ['Both groups have the same standard deviation.', 'With data, use sample means and the pooled standard deviation.']
    },
    {
      type: 'check', id: 'find-d',
      title: 'Compute d',
      body: S`A new seat cushion lowers mean discomfort from $52$ to $46$ points. The standard deviation inside each group is $12$ points.`,
      question: S`How large is $d$ for the drop?`,
      answer: {
        kind: 'number', accept: [0.5], tolerance: 0, verify: () => 52 / 12 - 46 / 12,
        feedback: {
          6: 'That is the difference in points. Divide by the standard deviation.',
          2: 'The difference goes on top and the standard deviation below.'
        }
      },
      reveal: S`$d = \dfrac{52 - 46}{12} = 0.5$.`
    },
    {
      type: 'predict', id: 'halve',
      title: 'Half the effect',
      question: S`$d = 0.5$ needs $63$ per group. For $d = 0.25$?`,
      figure: { widget: 'stat.power-curve', params: { d: 0.5, n: 63, alpha: 0.05 }, controls: [], readout: false },
      answer: {
        kind: 'choice',
        options: [
          { text: 'About 250', correct: true, feedback: S`$n$ grows with $\frac{1}{d^2}$, so half the effect needs about four times the people.` },
          { text: 'About 126', feedback: S`Doubling $n$ is not enough, because the standard error shrinks only with $\sqrt{n}$.` },
        ]
      },
      then: { set: { d: 0.25 }, animate: 'glide' },
      reveal: S`The curve flattens. The same power now needs $252$ per group.`
    },
    {
      type: 'derive', id: 'formula',
      title: 'The sample size formula',
      body: S`Two groups of $n$ independent values, known $\sigma$, two-sided level $\alpha$.`,
      steps: [
        { tex: S`Z = \dfrac{\bar{x}_1 - \bar{x}_2}{\sigma\sqrt{2/n}}`, why: 'The difference of sample means divided by its standard error.' },
        { ask: 'If the true effect is d, where is Z centered?', tex: S`E(Z) = d\sqrt{n/2}`, why: S`The mean difference $d\sigma$ divided by the standard error.` },
        { tex: S`d\sqrt{n/2} - z_{\alpha/2} \approx z_{\beta}`, why: S`Power $1 - \beta$ needs this gap. The other tail is negligible here.` },
        { ask: 'Solve for n.', tex: S`n \approx 2\left(\dfrac{z_{\alpha/2} + z_{\beta}}{d}\right)^2`, why: 'Isolate the root and square. Round up.' }
      ]
    },
    {
      type: 'check', id: 'plan',
      title: 'Plan a study',
      body: S`Use $\alpha = 0.05$ two-sided, so $z_{\alpha/2} = 1.960$, and power $0.8$, so $z_{\beta} = 0.842$.`,
      question: S`How many per group for $d = 0.4$?`,
      figure: { widget: 'stat.power-curve', params: { d: 0.4, n: 20, alpha: 0.05 }, controls: [], readout: false },
      answer: {
        kind: 'number', accept: [99], tolerance: 0, unit: 'people',
        verify: () => Math.ceil(2 * ((1.96 + 0.842) / 0.4) ** 2),
        feedback: {
          98: 'Round up: 98 would give a little less than the planned power.',
          50: S`The formula has a factor $2$ in front of the square.`
        }
      },
      reveal: S`$2 \times \left(\frac{2.802}{0.4}\right)^2 = 98.1$, so plan $99$ per group, plus spares for dropouts.`
    },
    {
      type: 'discover', id: 'coin',
      title: 'A coin-flip study',
      body: S`The true effect is now small, $d = 0.3$.`,
      figure: { widget: 'stat.power-curve', params: { d: 0.3, n: 20, alpha: 0.05 }, controls: ['n'], readout: false },
      answer: { kind: 'manipulate', goal: { named: 'coin-flip' }, prompt: 'Find the size where the study detects the effect about half the time.' },
      reveal: S`Near $85$ per group the chance is one half. There the estimate must be about as large as the true effect to count as significant.`
    },
    {
      type: 'check', id: 'threshold',
      title: 'A weaker study',
      body: S`Now $n = 20$ per group and $\alpha = 0.05$. The estimate of $d$ has standard error $\sqrt{2/20}$, and the true effect is $0.3$.`,
      question: S`What size must the estimate reach to be significant? Use $z = 1.96$ and give two decimals.`,
      answer: {
        kind: 'number', accept: [0.62], tolerance: 0.005,
        verify: () => 1.96 * Math.sqrt(1 / 20 + 1 / 20),
        feedback: {
          0.32: S`That is the standard error. Multiply it by $1.96$.`,
          0.3: 'That is the true effect. The threshold depends on the study size.'
        }
      },
      reveal: S`$1.96 \times 0.316 = 0.62$, more than twice the true $0.3$. So every significant positive estimate from this study overstates the effect. Weak studies that reach significance tend to exaggerate.`
    },
    {
      type: 'counterexample', id: 'important',
      title: 'Significant, but small',
      claim: 'A very small p-value shows an important effect.',
      body: S`With $50{,}000$ people per group, a study estimates $d = 0.02$. Its statistic is about $3.16$, and $p \approx 0.002$.`,
      question: 'What follows?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'The effect is detectable and tiny', correct: true, feedback: S`A shift of $0.02$ standard deviations leaves the two groups almost completely overlapping.` },
          { text: 'The effect is large', feedback: 'The p-value shrinks with sample size even when the effect stays small.' },
          { text: 'The result is a Type I error', feedback: S`A small $p$ does not say that. It is evidence against no difference.` }
        ]
      },
      reveal: S`Judge the estimate and its interval in real units. The p-value alone cannot say whether the change is worth making.`,
      drops: 'Significance and importance are different questions when the sample is huge.'
    },
    {
      type: 'check', id: 'plan-order',
      title: 'Plan before data',
      question: 'Put the planning of a study in order.',
      answer: {
        kind: 'order',
        items: ['Name the smallest difference that would matter', S`Divide it by the standard deviation to get $d$`, S`Compute $n$ for the chosen level and power`, 'Collect the data and report the estimate with an interval'],
        feedback: { 1: S`$d$ needs a difference first.`, 2: S`$n$ needs $d$ first.` }
      },
      reveal: S`Every choice comes before the data. An effect picked after seeing the results would make the plan meaningless.`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Tell a false alarm from a miss, and read power as a probability under a stated effect.',
        S`Compute $d$ and the sample size for two groups.`,
        'Expect a weak study with a significant result to overstate the effect.',
        'Report the size of an effect, not only its p-value.'
      ]
    }
  ]
});

register('analysis-of-variance', {
  objective: S`Compare the variation between group means with the variation inside groups, and read the F statistic.`,
  minutes: 10,
  cards: [
    {
      type: 'discover', id: 'clear-gap',
      title: 'Make groups stand apart',
      body: S`The <strong>gap</strong> moves the outer group means away from the middle one. The <strong>noise</strong> is the standard deviation inside each group. A small $p$ is hard to explain by chance.`,
      figure: { widget: 'stat.anova', params: { gap: 1, noise: 3, n: 6 }, controls: ['gap', 'noise'] },
      answer: { kind: 'manipulate', goal: { named: 'clear' }, prompt: S`Change the figure until $p$ is at most $0.05$.` },
      reveal: S`A wider gap or less noise can do it, and so would more values per group. In each case the means differ by more than the scatter inside the groups would suggest.`
    },
    {
      type: 'check', id: 'why-clear',
      title: 'Read the change',
      body: S`You have three groups with fixed means and a fixed number of values.`,
      question: 'What happens when the noise inside each group gets smaller?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'The same gaps between means count as stronger evidence.', correct: true, feedback: S`Chance alone would move the means less, so these gaps stand out more.` },
          { text: 'The group means move farther apart.', feedback: S`The means stay where they are. Only the scatter around them shrinks.` },
          { text: 'The evidence gets weaker, since there is less variation.', feedback: S`Less scatter inside groups makes a given gap between means harder to explain by chance.` }
        ]
      },
      reveal: S`A gap between means is judged against the scatter inside the groups. The test in this lesson turns that comparison into one number.`
    },
    {
      type: 'check', id: 'many-tests',
      title: 'Many tests at once',
      body: S`Five groups truly have equal means. There are $10$ pairs. Suppose, to get a rough figure, that the $10$ tests are independent and each uses level $0.05$.`,
      question: 'What is the chance, in percent, of at least one false alarm?',
      answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 40, tolerance: 4, unit: '%', verify: () => 100 * (1 - 0.95 ** 10) },
      hint: 'First find the chance that all ten tests stay quiet.',
      reveal: S`$1 - 0.95^{10} \approx 0.40$. Real pairwise tests share data, so the exact figure differs, but it is still far above $5\%$. One overall test avoids this problem.`
    },
    {
      type: 'idea', id: 'two-kinds',
      title: 'Between and within',
      body: S`<p><strong>ANOVA</strong>, analysis of variance, splits variation in two. Variation <strong>between</strong> groups is how far the group means lie from the <strong>grand mean</strong>, the mean of all values. Variation <strong>within</strong> groups is the scatter of values around their own group mean.</p>`,
      figure: { widget: 'stat.anova', params: { gap: 2, noise: 2, n: 6 }, controls: ['gap', 'noise'] }
    },
    {
      type: 'derive', id: 'sums',
      title: 'Split the variation',
      body: S`Bean plants grow under three watering schedules. Heights in cm: $12, 14, 16$ then $17, 18, 19$ then $13, 16, 19$.`,
      steps: [
        { text: S`The group means are $14$, $18$, and $16$. The grand mean is $16$.`, why: 'All groups have three plants, so the grand mean is the mean of the means.', label: 'Means' },
        { tex: S`SSB = 3(14-16)^2 + 3(18-16)^2 + 3(16-16)^2 = 24`, why: 'Each mean counts once for every plant in its group.', label: 'Between', ask: 'How far are the means from 16?' },
        { tex: S`SSW = 8 + 2 + 18 = 28`, why: 'Each plant is compared with its own group mean.', label: 'Within', ask: 'How much do plants differ inside one group?' },
        { tex: S`MSB = \frac{24}{2} = 12, \quad MSW = \frac{28}{6} \approx 4.67`, why: S`Divide by the degrees of freedom, $3 - 1$ and $9 - 3$.`, label: 'Mean squares' },
        { tex: S`F = \frac{MSB}{MSW} \approx 2.57`, why: 'The ratio compares the two kinds of variation.', label: 'Ratio' }
      ]
    },
    {
      type: 'check', id: 'compute-f',
      title: 'Compute F',
      body: S`Three groups: $2, 4, 6$ then $5, 6, 7$ then $6, 8, 10$.`,
      question: S`What is $F$?`,
      answer: {
        kind: 'number', accept: [4], verify: () => {
          const groups = [[2, 4, 6], [5, 6, 7], [6, 8, 10]], avg = l => l.reduce((a, b) => a + b, 0) / l.length;
          const grand = avg(groups.flat());
          const between = groups.reduce((a, g) => a + g.length * (avg(g) - grand) ** 2, 0) / 2;
          const within = groups.reduce((a, g) => a + g.reduce((b, x) => b + (x - avg(g)) ** 2, 0), 0) / 6;
          return between / within;
        },
        feedback: {
          '12': S`That is $MSB$. Divide it by $MSW$.`,
          '4/3': S`That is $\frac{SSB}{SSW}$. Divide each sum by its degrees of freedom first.`
        }
      },
      hint: S`Find the three means, then $SSB$ and $SSW$.`,
      reveal: S`The means are $4$, $6$, and $8$, so $SSB = 24$ and $MSB = 12$. $SSW = 18$ and $MSW = 3$. So $F = 4$.`
    },
    {
      type: 'define', id: 'f-test',
      title: 'The F test',
      term: 'F statistic',
      symbol: S`$F = \dfrac{MSB}{MSW}$`,
      statement: S`With $k$ groups and $N$ values in all, $MSB = \frac{SSB}{k-1}$ and $MSW = \frac{SSW}{N-k}$. If all population means are equal, $F$ follows the F distribution with $k-1$ and $N-k$ degrees of freedom. Large values count against equal means.`,
      hypotheses: ['The observations are independent, within and between groups.', 'Each group comes from a normal population. Larger groups make this matter less.', 'The population variances are equal. Very unequal spreads call for another method.']
    },
    {
      type: 'predict', id: 'double-noise',
      title: 'Double the noise',
      body: S`Here $F = 6$. The noise is about to go from $2$ to $4$. The group means stay the same.`,
      question: S`What will $F$ become?`,
      figure: { widget: 'stat.anova', params: { gap: 2, noise: 2, n: 6 }, controls: [] },
      answer: {
        kind: 'choice',
        options: [
          { text: '1.5, a quarter as large', correct: true, feedback: S`$MSW$ is a variance, so doubling the standard deviation multiplies it by $4$.` },
          { text: '3, half as large', feedback: S`The denominator holds squared deviations, so it grows by $2^2 = 4$.` },
          { text: '6, since the means did not move', feedback: S`$F$ compares the means with the scatter. The scatter changed.` }
        ]
      },
      then: { set: { noise: 4 }, animate: 'glide' },
      reveal: S`$MSB$ is unchanged and $MSW$ is four times as large, so $F$ falls from $6$ to $1.5$.`
    },
    {
      type: 'check', id: 'fill-df',
      title: 'Place the degrees of freedom',
      body: S`Four groups of $8$ values give $SSB = 90$ and $SSW = 140$.`,
      question: 'Complete the ratio.',
      answer: {
        kind: 'slots',
        template: S`$F = \dfrac{ 90 }{{0}} \div \dfrac{ 140 }{{1}}$`,
        tiles: ['3', '28', '4', '31', '32'],
        solution: ['3', '28'],
        feedback: {
          '0:4': S`Four group means have $4 - 1$ free deviations from the grand mean.`,
          '1:32': S`Each group uses one degree of freedom for its mean: $32 - 4$.`,
          '1:31': S`$31$ is the total, $N - 1$. The within part is $N - k$.`
        }
      },
      hint: S`Use $k - 1$ and $N - k$.`,
      reveal: S`$MSB = 30$ and $MSW = 5$, so $F = 6$. The two degrees of freedom add to $N - 1 = 31$.`
    },
    {
      type: 'check', id: 'near-one',
      title: 'Find an ordinary F',
      body: S`When the group means differ only by chance, $F$ is often near $1$ or below it.`,
      figure: { widget: 'stat.anova', params: { gap: 3, noise: 3, n: 6 }, controls: ['gap', 'noise'] },
      answer: { kind: 'manipulate', goal: { named: 'unity' }, prompt: S`Set the figure so that $F$ is within $0.1$ of $1$.` },
      reveal: S`At $F \approx 1$ the two mean squares are about equal. The gaps between means are then about what the scatter inside groups would produce.`
    },
    {
      type: 'check', id: 'why-one',
      title: 'Why compare with 1',
      body: S`Suppose all population means are equal and the variance in each population is $\sigma^2$.`,
      question: S`Why is $F$ then usually not large?`,
      answer: {
        kind: 'choice',
        options: [
          { text: S`Both mean squares estimate $\sigma^2$.`, correct: true, feedback: S`Two estimates of one variance tend to be of similar size, though small samples can spread the ratio widely.` },
          { text: S`Both mean squares are zero.`, feedback: S`Samples differ by chance even when population means agree.` },
          { text: S`$F$ can never exceed $1$ when the means are equal.`, feedback: S`Chance can push it well above $1$. That is why a cutoff above $1$ is needed.` }
        ]
      },
      reveal: S`If the population means differ, $MSB$ tends to grow while $MSW$ still estimates $\sigma^2$.`
    },
    {
      type: 'check', id: 'bonferroni',
      title: 'Which groups differ?',
      body: S`A significant $F$ names no pair. A <strong>Bonferroni</strong> follow-up divides the overall level by the number of comparisons. You plan to compare all pairs of $4$ groups at overall level $0.05$.`,
      question: 'What level does each comparison get? Give four decimals.',
      answer: {
        kind: 'number', accept: [0.0083], tolerance: 0.0001, verify: () => 0.05 / (4 * 3 / 2),
        feedback: { '0.0125': S`You divided by the number of groups. Count the pairs.`, '0.05': S`This ignores that there are several comparisons.` }
      },
      hint: 'Count the pairs first.',
      reveal: S`There are $6$ pairs, so each uses $\frac{0.05}{6} \approx 0.0083$. The chance of any false alarm is then at most $0.05$.`
    },
    {
      type: 'counterexample', id: 'not-all',
      title: 'One group apart',
      claim: S`A significant $F$ shows that every mean differs from every other.`,
      body: S`Take group means $10$, $10$, and $20$ with little scatter. $F$ is very large, yet two of the means are equal. The test rejects "all equal", and one group apart is enough for that.`,
      drops: S`The claim reads more into the alternative than "not all means are equal".`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        S`Explain why many pairwise tests raise the chance of a false alarm.`,
        S`Split variation into between and within parts and form $F = \frac{MSB}{MSW}$.`,
        S`Check independence, normal shape, and equal spreads before trusting the p-value.`,
        S`Follow a significant result with corrected comparisons.`
      ]
    }
  ]
});

register('bootstrap-permutation', {
  objective: S`Use resampling to estimate the uncertainty of a statistic and to test a difference between groups.`,
  minutes: 10,
  cards: [
    {
      type: 'discover', id: 'pile',
      title: 'Sample from your sample',
      body: S`You have $12$ values. A <strong>resample</strong> draws $12$ values from them, and each draw may pick any value again. The histogram collects the mean of every resample so far.`,
      figure: { widget: 'stat.bootstrap', params: { stat: 'mean', draws: 1 }, controls: ['draws'] },
      answer: { kind: 'manipulate', goal: { named: 'settled' }, prompt: 'Draw at least 1000 resamples.' },
      reveal: S`With many resamples the shape settles. Its spread estimates how much the sample mean would vary from sample to sample.`
    },
    {
      type: 'check', id: 'what-spread',
      title: 'Read the histogram',
      body: S`The histogram now holds thousands of resample means.`,
      question: 'What does its standard deviation estimate?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'The standard error of the sample mean', correct: true, feedback: S`It measures how much the statistic moves when the sample changes.` },
          { text: 'The standard deviation of single values', feedback: S`Means of $12$ values spread much less than single values do.` },
          { text: 'The error of the computer', feedback: S`Computer noise shrinks with more draws. This spread stays about the same.` }
        ]
      },
      reveal: S`This method is the <strong>bootstrap</strong>. The sample stands in for the population, and resamples stand in for new samples.`
    },
    {
      type: 'check', id: 'left-out',
      title: 'Who is left out',
      body: S`Fix one of the $12$ original values. One resample makes $12$ draws with replacement.`,
      question: 'What is the chance, in percent, that this value never appears?',
      answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 35, tolerance: 4, unit: '%', verify: () => 100 * (11 / 12) ** 12 },
      hint: 'Each draw misses it with the same chance.',
      reveal: S`$\left(\frac{11}{12}\right)^{12} \approx 0.35$. So a typical resample leaves out about a third of the values and repeats others.`
    },
    {
      type: 'idea', id: 'replacement',
      title: 'With replacement',
      body: S`<p>Drawing <strong>with replacement</strong> means each value returns before the next draw. Without it, every resample of size $12$ would be the original sample in a new order, and the mean would never change.</p>`,
      figure: { widget: 'stat.bootstrap', params: { stat: 'mean', draws: 1 }, controls: [], locked: true }
    },
    {
      type: 'check', id: 'steps',
      title: 'Order the method',
      question: 'Put the bootstrap steps in order.',
      answer: {
        kind: 'order',
        items: ['Collect one random sample', 'Draw a resample of the same size with replacement', 'Compute the statistic on the resample', 'Repeat the draw and the computation many times', 'Summarize the spread of the results'],
        feedback: {
          1: 'A resample comes from the sample you already have.',
          2: 'Each resample needs its statistic before you repeat.'
        }
      },
      reveal: S`The sample is collected once. Everything after that is computation.`
    },
    {
      type: 'define', id: 'interval',
      title: 'Error and interval',
      term: 'Bootstrap standard error and percentile interval',
      symbol: S`$\mathrm{SE}^*$`,
      statement: S`$\mathrm{SE}^*$ is the standard deviation of the resample statistics. The $95\%$ <strong>percentile interval</strong> runs from their 2.5th to their 97.5th percentile. Its coverage is only approximately $95\%$.`,
      hypotheses: ['The sample is random and its observations are independent.', 'The sample is large enough to resemble the population.', 'The statistic changes smoothly with the data.']
    },
    {
      type: 'predict', id: 'median',
      title: 'Switch to the median',
      body: S`The histogram shows $2000$ resample means. It is about to show resample medians instead.`,
      question: 'What will the new histogram look like?',
      figure: { widget: 'stat.bootstrap', params: { stat: 'mean', draws: 2000 }, controls: [] },
      answer: {
        kind: 'choice',
        options: [
          { text: 'Bumpier, with a limited set of possible positions', correct: true, feedback: S`The median of $12$ values is the average of the two middle ones, so only certain numbers can occur.` },
          { text: 'Exactly the same as for the mean', feedback: S`The median reacts to the middle values only, so it moves differently.` },
          { text: 'A single bar at the sample median', feedback: S`The middle values of a resample change from draw to draw.` }
        ]
      },
      then: { set: { stat: 'median' }, animate: 'glide' },
      reveal: S`Each resample median is built from original values, so it can take only certain numbers. With small samples, the percentile interval for a median is rough.`
    },
    {
      type: 'discover', id: 'shuffle',
      title: 'Shuffle the labels',
      body: S`Chance formed two groups. A <strong>shuffle</strong> deals the labels again.`,
      figure: { widget: 'stat.permutation', params: { gap: 1, shuffles: 1000, seed: 12 }, controls: [] },
      answer: { kind: 'manipulate', goal: { named: 'rare' }, prompt: S`Drag the large dot until $p$ is at most $0.05$.` },
      reveal: S`The upright line marks the real difference of means. A large gap puts it far out, where shuffled labels rarely reach. Random assignment alone rarely produces such a difference.`
    },
    {
      type: 'predict', id: 'wider-gap',
      title: 'Widen the gap',
      question: S`We add $4$ to every value in B. What happens to $p$?`,
      figure: { widget: 'stat.permutation', params: { gap: 1, shuffles: 2000, seed: 12 }, controls: [], readout: false },
      answer: {
        kind: 'choice',
        options: [
          { text: 'It falls', correct: true, feedback: S`The observed difference grows by the full $4$. The shuffled differences spread out by less.` },
          { text: 'It stays the same or rises', feedback: S`The shuffled pile does widen, but the real difference moves out farther than the pile spreads.` }
        ]
      },
      then: { set: { gap: 5 }, animate: 'glide' },
      reveal: S`The line now sits far out in the tail, and very few shuffles reach it. The added amount belongs to group B only under the real labels.`
    },
    {
      type: 'check', id: 'p-value',
      title: 'Count the extremes',
      body: S`A test uses $999$ random shuffles. In $12$ of them the difference is at least as far from zero as the observed one.`,
      question: S`What is $p$?`,
      answer: {
        kind: 'number', accept: [0.013], tolerance: 0.0002, verify: () => (12 + 1) / (999 + 1),
        feedback: { '0.012': S`Count the observed labeling too: add $1$ on top and below.` }
      },
      hint: S`Use $\frac{b+1}{m+1}$.`,
      reveal: S`$p = \frac{13}{1000} = 0.013$. The added $1$ stands for the labeling that happened, so $p$ can never be zero. This test checks a null hypothesis. The bootstrap instead draws with replacement to measure precision.`
    },
    {
      type: 'idea', id: 'null',
      title: 'Why shuffling is fair',
      body: S`<p>If the method changes no score, every deal of the labels was equally likely. The shuffles show what chance assignment alone produces.</p>`,
      figure: { widget: 'stat.permutation', params: { gap: 1, shuffles: 1000, seed: 12 }, controls: [] }
    },
    {
      type: 'check', id: 'small-design',
      title: 'Three against three',
      body: S`Six plants are split at random into two groups of $3$. There are $20$ possible splits. All values differ, and the groups separate completely.`,
      question: S`What is the exact two-sided $p$?`,
      answer: {
        kind: 'number', accept: [0.1], verify: () => 2 / ((6 * 5 * 4) / (3 * 2 * 1)),
        feedback: { '0.05': S`The mirror split is just as extreme, so two splits count.` }
      },
      hint: 'Count the observed split and its mirror.',
      reveal: S`$p = \frac{2}{20} = 0.1$. With three per group, a two-sided test can never reach $0.05$. The design is too small.`
    },
    {
      type: 'counterexample', id: 'maximum',
      title: 'The maximum',
      claim: S`The bootstrap can give an interval for any statistic.`,
      body: S`Take the largest of $100$ distinct values. A resample contains that value with chance $1 - 0.99^{100} \approx 0.63$, and it can never exceed it. The resample maxima pile up on one number, which says little about the population maximum.`,
      drops: S`The statistic depends on one extreme value, so it does not change smoothly with the data.`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        S`Resample with replacement to get a standard error and a percentile interval.`,
        S`Shuffle labels to test a difference, and report $p = \frac{b+1}{m+1}$.`,
        'Keep pairs or blocks together when the design did.',
        'Distrust the results for tiny samples, maxima, and dependent data.'
      ]
    }
  ]
});

register('multiple-regression', {
  objective: S`Read a slope with the other variables held fixed, and check a fit with its residuals.`,
  minutes: 12,
  cards: [
    {
      type: 'discover', id: 'flat-groups',
      title: 'Flat groups, sloped line',
      body: S`Color marks a second variable. Parallel lines follow the colors. One line ignores color.`,
      figure: { widget: 'stat.adjust', params: { own: 0.5, shift: 4, link: 3, view: 'both' }, controls: ['own'] },
      answer: { kind: 'manipulate', goal: { named: 'illusion' }, prompt: 'Flatten the parallel lines. Keep the single line sloped.' },
      reveal: S`Inside each color, $y$ does not change with $x$. The colors sit at different places along $x$ and at different heights, and the single line runs from one cloud to the other.`
    },
    {
      type: 'check', id: 'why-slope',
      title: 'Where the slope comes from',
      question: 'The parallel lines are flat. What must be true for the single line to slope?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'The colors differ in height and also in their typical x', correct: true, feedback: 'Both differences are needed. With only one of them, the line through all points stays flat.' },
          { text: 'The colors differ in height only', feedback: S`If both clouds sit over the same $x$ values, the height gap does not tilt the single line.` },
          { text: 'The colors differ in their typical x only', feedback: 'If the clouds are equally high, moving them sideways leaves the line flat.' }
        ]
      },
      hint: 'Set each of the two differences to zero in turn.',
      reveal: 'The second variable is linked to x and also moves y. That is the pattern of a confounding variable.'
    },
    {
      type: 'idea', id: 'model',
      title: 'Put both in one model',
      body: S`<p><strong>Multiple regression</strong> fits $\hat{y} = b_0 + b_1 x_1 + b_2 x_2$. The slope $b_1$ compares cases that differ by one unit in $x_1$ and have the <em>same</em> $x_2$.</p><p>A variable that is $1$ inside a group and $0$ outside it is an <strong>indicator variable</strong>. Its coefficient is the gap between the parallel lines.</p>`,
      figure: { widget: 'stat.adjust', params: { own: 0.5, shift: 4, link: 3, view: 'adjusted' }, controls: ['shift'] }
    },
    {
      type: 'predict', id: 'adjust',
      title: 'Hold the color fixed',
      body: 'One line ignores color. The second variable is linked to x, and its group with larger x also lies higher.',
      question: 'When the model holds color fixed, what happens to the slope in x?',
      figure: { widget: 'stat.adjust', params: { own: 0.5, shift: 4, link: 3, view: 'raw' }, controls: [] },
      answer: {
        kind: 'choice',
        options: [
          { text: 'It gets smaller', correct: true, feedback: 'The single line also counted the height gap between the colors. The model assigns that gap to color.' },
          { text: 'It gets larger', feedback: 'The group on the right is higher, so ignoring color makes the single line steeper. Holding color fixed removes that extra.' },
          { text: 'It stays the same', feedback: 'It would stay the same only if the colors had equal heights or equal typical x.' }
        ]
      },
      then: { set: { view: 'both' }, animate: 'fade' },
      reveal: S`The single line mixes the slope inside each color with the jump between colors. The parallel lines keep only the first.`
    },
    {
      type: 'derive', id: 'bias',
      title: 'The exact size of the mix',
      body: S`Fit $y = b_0 + b_1 x_1 + b_2 x_2 + e$. Fit $x_2 = c + d x_1 + r$ too.`,
      steps: [
        { tex: S`y = b_0 + b_1 x_1 + b_2 (c + d x_1 + r) + e`, why: S`Replace $x_2$ by its fit on $x_1$.` },
        { tex: S`y = (b_0 + b_2 c) + (b_1 + b_2 d)\,x_1 + (b_2 r + e)`, why: 'Collect the terms.' },
        { ask: S`The leftovers $b_2 r + e$ are uncorrelated with $x_1$. What is the slope of $y$ on $x_1$ alone?`, tex: S`b_1 + b_2 d`, why: 'Least squares on one variable puts into the slope everything that moves with it.' }
      ]
    },
    {
      type: 'check', id: 'bias-number',
      title: 'Predict the single slope',
      question: S`Here $b_1 = 3$, $b_2 = -4$, and $d = 0.5$. What slope does a fit on $x_1$ alone give?`,
      answer: {
        kind: 'number', accept: [1], verify: () => { const x = [0, 2, 4, 6], r = [1, -1, -1, 1]; const y = x.map((v, i) => 3 * v - 4 * (0.5 * v + r[i])); const mx = 3, my = y.reduce((a, b) => a + b, 0) / 4; return x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0); },
        feedback: { 5: S`Keep the sign of $b_2$. The bias is $-4 \cdot 0.5$.`, '-2': S`That is only the bias $b_2 d$. Add it to $b_1$.` }
      },
      hint: S`Use $b_1 + b_2 d$.`,
      reveal: S`$3 + (-4)(0.5) = 1$. Leaving out $x_2$ hides most of the slope of $x_1$.`
    },
    {
      type: 'discover', id: 'straighten',
      title: 'Read the leftovers',
      body: 'The upper graph shows the data and the fit. The lower graph shows each residual, the observed value minus the fitted one.',
      figure: { widget: 'stat.residuals', params: { pattern: 'curve', degree: 1, strength: 0.7, seed: 1 }, controls: ['degree'] },
      answer: { kind: 'manipulate', goal: { named: 'straighten' }, prompt: 'Change the model until the residuals keep no curve.' },
      reveal: 'A squared term gives the fit one bend. The pattern that the line left behind disappears from the residuals.'
    },
    {
      type: 'check', id: 'what-curve',
      title: 'What the curve meant',
      question: 'With a straight line, the residuals formed a curve. What did that show?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'The line had the wrong shape for these data', correct: true, feedback: 'Structure in the residuals is structure that the model missed.' },
          { text: 'The noise was larger on one side', feedback: 'That would look like a fan: a wider scatter on one side, without a bend.' },
          { text: 'The data contained one odd point', feedback: 'A single odd point shows as one far residual. A curve involves all of them.' }
        ]
      },
      reveal: 'Good residuals look like a structureless band around zero.'
    },
    {
      type: 'discover', id: 'far-point',
      title: 'One point turns the line',
      body: 'The line is the least-squares fit, and it rises. You can drag any point.',
      figure: { widget: 'prob.regression', params: { mode: 'points', squares: false }, controls: [] },
      answer: { kind: 'manipulate', goal: { named: 'downhill' }, prompt: 'Drag points until the best line slopes down.' },
      reveal: S`A point far from the others in $x$ moves the slope most. It has high <strong>leverage</strong>.`
    },
    {
      type: 'check', id: 'leverage',
      title: 'Which point has leverage?',
      question: 'Which single point can tilt the line most when you raise it by one unit?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'A point at the far left or far right', correct: true, feedback: S`The change in slope is proportional to the distance of its $x$ from the mean $x$.` },
          { text: 'A point near the mean of x', feedback: 'Raising it mostly lifts the whole line and barely tilts it.' },
          { text: 'Every point tilts it equally', feedback: 'Try the middle point and an end point in the figure above.' }
        ]
      },
      reveal: 'A high-leverage point pulls the line toward itself, so its residual can look small. Refit without it and compare the slopes.'
    },
    {
      type: 'define', id: 'definition',
      title: 'The model and its conditions',
      term: 'Multiple linear regression',
      symbol: S`$y_i = \beta_0 + \beta_1 x_{i1} + \cdots + \beta_p x_{ip} + \varepsilon_i$`,
      statement: S`Least squares estimates the coefficients. $\beta_j$ is the change in the mean of $y$ per unit of $x_j$ with the other explanatory variables fixed.`,
      hypotheses: ['No explanatory column, including the constant, is a combination of the others.', 'The mean has this linear form.', 'For the usual standard errors: independent errors with mean zero and constant spread.', 'For exact tests in small samples: normal errors.']
    },
    {
      type: 'check', id: 'adjusted-r2',
      title: 'Charge for extra variables',
      body: S`$R^2 = 1 - \dfrac{\text{SSE}}{\text{SST}}$, where SSE sums the squared residuals and SST the squared distances from the mean of $y$. It never falls when you add a variable. <strong>Adjusted</strong> $R^2$ does fall if the gain is too small.`,
      question: S`Build the adjusted $R^2$ for $R^2 = 0.75$, $n = 21$ cases, and $p = 4$ variables.`,
      answer: {
        kind: 'slots',
        template: S`$1 - {0} \cdot \dfrac{{1}}{{2}}$`,
        tiles: ['0.25', '20', '16', '0.75', '17', '21'],
        solution: ['0.25', '20', '16'],
        feedback: {
          '0:0.75': S`The factor multiplies the unexplained share, $1 - R^2$.`,
          '2:17': S`Subtract the variables and also one for the intercept: $21 - 4 - 1$.`,
          '1:21': S`The top is $n - 1$.`
        }
      },
      hint: S`The factor is $\dfrac{n-1}{n-p-1}$.`,
      reveal: S`$1 - 0.25 \cdot \dfrac{20}{16} = 0.6875$, below the plain value $0.75$.`
    },
    {
      type: 'limits', id: 'limits',
      title: 'Where the slopes stop helping',
      tests: [
        { name: 'Two variables that move together', result: S`This is <strong>collinearity</strong>. Each slope gets a large standard error, although predictions can stay good.` },
        { name: 'Residual fan', result: 'A spread that grows along the axis breaks the constant-spread condition behind the usual standard errors.' },
        { name: 'A missing confounder', result: 'The model can hold fixed only what it contains. A slope from observed data is not yet a cause.' },
        { name: 'Prediction', result: 'A model can predict well inside the range of its data and still explain nothing.' }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        S`Read $b_j$ as a comparison with the other variables held fixed.`,
        S`Explain a changed slope with $b_1 + b_2 d$.`,
        'Spot a curve, a fan, or a high-leverage point before you trust the fit.',
        'Keep prediction apart from explanation.'
      ]
    }
  ]
});

register('logistic-regression', {
  objective: S`Turn a linear expression into a probability, read its coefficient as an odds ratio, and choose a threshold.`,
  minutes: 12,
  cards: [
    {
      type: 'discover', id: 'fit-curve',
      title: 'Bend a curve to the results',
      body: S`Each dot is a learner: passed at $1$, failed at $0$. The curve gives the chance of passing.`,
      figure: { widget: 'stat.logistic', params: { m: 3, k: 0.4, view: 'fit' }, controls: ['m', 'k'] },
      answer: { kind: 'manipulate', goal: { named: 'best-fit' }, prompt: 'Bring the deviance, the misfit score, near its lowest.' },
      reveal: 'The best curve gives high probability to the passes and low probability to the fails, as far as one S shape can.'
    },
    {
      type: 'check', id: 'what-fit',
      title: 'What the fit rewards',
      body: S`The deviance equals $-2\ln L$. Here $L$ is the <strong>likelihood</strong>: the product, over all learners, of one probability each.`,
      question: 'Which probability goes into the product for each learner?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'The probability that the curve gave to the outcome that happened', correct: true, feedback: S`That is $p$ for a pass and $1 - p$ for a fail.` },
          { text: 'The probability of passing', feedback: S`For a learner who failed, a high $p$ should count against the curve.` },
          { text: 'The distance from the dot to the curve', feedback: 'That is the idea of least squares. Likelihood multiplies probabilities.' }
        ]
      },
      reveal: S`A larger $L$ means a smaller deviance. Multiplying assumes that the learners' outcomes are independent.`
    },
    {
      type: 'idea', id: 'odds',
      title: 'Odds and log-odds',
      body: S`<p>The <strong>odds</strong> of an event are $\dfrac{p}{1-p}$: successes per failure. Their logarithm is the <strong>log-odds</strong>, which can be any real number.</p><p>Logistic regression makes the log-odds a straight line: $\ln \dfrac{p}{1-p} = \beta_0 + \beta_1 x$. In the figure, $k$ is $\beta_1$, and $m$ is the $x$ where $p = 0.5$.</p>`,
      figure: { widget: 'stat.logistic', params: { m: 5, k: 0.7, view: 'fit' }, controls: ['x'] }
    },
    {
      type: 'check', id: 'odds-number',
      title: 'Convert to odds',
      question: S`A learner passes with probability $0.8$. What are the odds of passing?`,
      answer: {
        kind: 'number', accept: [4], verify: () => 80 / (100 - 80),
        feedback: { 0.8: 'That is the probability. Divide it by the probability of failing.', 0.25: 'Those are the odds of failing.' }
      },
      hint: 'How many passes go with each fail?',
      reveal: S`$\dfrac{0.8}{0.2} = 4$: four passes for each fail.`
    },
    {
      type: 'predict', id: 'one-hour',
      title: 'One more hour',
      body: S`At $5$ hours, $p = 0.5$: odds of $1$.`,
      question: 'About what are the odds at 6 hours?',
      figure: { widget: 'stat.logistic', params: { m: 5, k: 0.7, x: 5, view: 'fit' }, controls: [] },
      answer: {
        kind: 'choice',
        options: [
          { text: 'About 2', correct: true, feedback: S`The odds are multiplied by $e^{0.7} \approx 2.01$.` },
          { text: 'About 1.7', feedback: S`Adding $0.7$ to the odds treats the model as linear in the odds. It is linear in their logarithm.` },
          { text: 'About 0.67', feedback: 'That is close to the probability at 6 hours. The question asks for the odds.' }
        ]
      },
      then: { set: { x: 6 }, animate: 'glide' },
      reveal: S`The probability moves from $0.5$ to about $0.668$, which is odds of about $2$.`
    },
    {
      type: 'derive', id: 'ratio',
      title: 'Why one factor fits every start',
      body: S`Let $z = \beta_0 + \beta_1 x$.`,
      steps: [
        { tex: S`\frac{p}{1-p} = e^{z}`, why: 'Raise e to both sides of the model.' },
        { tex: S`p = \frac{1}{1 + e^{-z}}`, why: S`Solve for $p$. This is the S curve.` },
        { ask: S`Replace $x$ by $x + 1$. What happens to the odds?`, tex: S`e^{\beta_0 + \beta_1 (x+1)} = e^{\beta_1} \cdot e^{\beta_0 + \beta_1 x}`, why: S`The factor $e^{\beta_1}$ does not contain $x$. It is the <strong>odds ratio</strong> per unit.` }
      ]
    },
    {
      type: 'check', id: 'double',
      title: 'Double the odds',
      body: S`The readout shows the odds ratio $e^{k}$ per hour.`,
      figure: { widget: 'stat.logistic', params: { m: 5, k: 0.2, view: 'fit' }, controls: ['k'] },
      answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: 'Set the steepness so that each hour doubles the odds.' },
      reveal: S`The odds double when $e^{k} = 2$, so $k = \ln 2 \approx 0.69$.`
    },
    {
      type: 'check', id: 'near-top',
      title: 'Double near the top',
      body: S`With an odds ratio of $2$, a learner now has $p = 0.9$.`,
      question: S`What is $p$ after one more hour? Give three decimals.`,
      answer: {
        kind: 'number', accept: [0.947], tolerance: 0.001, verify: () => 1 / (1 + (0.1 / 0.9) / 2),
        feedback: { 1.8: 'The ratio doubles the odds. It does not double the probability.', 18: S`Those are the new odds. Convert them back to a probability.` }
      },
      hint: S`Odds first: $\dfrac{0.9}{0.1}$.`,
      reveal: S`The odds go from $9$ to $18$, so $p = \dfrac{18}{19} \approx 0.947$. The same factor moves $p$ far less here than at $0.5$.`
    },
    {
      type: 'check', id: 'catch-all',
      title: 'Miss no pass',
      body: S`The curve now calls "pass" when $p$ is at least the threshold, or cutoff. <strong>Sensitivity</strong> is the share of real passes called pass. <strong>Specificity</strong> is the share of real fails called fail.`,
      figure: { widget: 'stat.logistic', params: { m: 5, k: 1, cut: 0.8, view: 'classify' }, controls: ['cut'] },
      answer: { kind: 'manipulate', goal: { named: 'catch-all' }, prompt: 'Move the threshold until every learner who passed is called pass.' },
      reveal: 'A low enough threshold catches every pass. Watch what it did to the fails.'
    },
    {
      type: 'check', id: 'trade',
      title: 'What the threshold trades',
      question: 'You lower the threshold and leave the curve alone. Which statements are always true? Pick every one.',
      answer: {
        kind: 'multi',
        options: [
          { text: 'Sensitivity cannot fall', correct: true, feedback: 'Every earlier pass call remains.' },
          { text: 'Specificity cannot rise', correct: true, feedback: 'More fails can be called pass, never fewer.' },
          { text: 'The fitted probabilities change', feedback: 'The threshold only turns probabilities into calls.' },
          { text: 'The share of correct calls rises', feedback: 'It can rise or fall, depending on who crosses the threshold.' }
        ]
      },
      reveal: 'Choose the threshold from the costs of the two mistakes. The fit does not choose it.'
    },
    {
      type: 'define', id: 'definition',
      title: 'The model and its conditions',
      term: 'Logistic regression',
      symbol: S`$\ln\dfrac{p_i}{1-p_i} = \beta_0 + \beta_1 x_i$`,
      statement: S`Here $p_i = P(y_i = 1)$. The estimates maximize the likelihood $\prod p_i^{y_i}(1-p_i)^{1-y_i}$.`,
      hypotheses: ['The outcomes are independent.', S`The log-odds are linear in $x$.`, S`No cut in $x$ puts passes on one side and fails on the other, ties at the cut included. Otherwise no estimate exists.`]
    },
    {
      type: 'check', id: 'base-rate',
      title: 'Who is behind a positive call?',
      body: S`A rule has sensitivity $90\%$ and specificity $95\%$. Only $1\%$ of cases are real yes cases.`,
      figure: { widget: 'prob.bayes-grid', params: { base: 0.01, sens: 0.9, spec: 0.95, stage: 0 }, controls: ['stage'], readout: false },
      question: 'About what percentage of the positive calls are real?',
      answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 15, tolerance: 5, unit: '%', verify: () => 100 * 0.009 / (0.009 + 0.99 * 0.05) },
      reveal: S`In $1000$ cases, about $9$ true calls sit among about $59$ calls. Sensitivity and specificity alone do not give this share.`
    },
    {
      type: 'counterexample', id: 'odds-risk',
      title: 'Four times the odds',
      claim: 'An odds ratio of 4 means that the event is four times as likely.',
      body: S`A probability rises from $0.5$ to $0.8$. The odds go from $1$ to $4$.`,
      question: 'By what factor did the probability grow?',
      answer: {
        kind: 'number', accept: [1.6], verify: () => 80 / 50,
        feedback: { 4: 'That is the ratio of the odds.', 0.3: 'That is the difference. The question asks for the factor.' }
      },
      reveal: S`$\dfrac{0.8}{0.5} = 1.6$. This ratio of probabilities is the <strong>risk ratio</strong>.`,
      drops: S`The odds ratio is close to the risk ratio when both probabilities are small. From $0.01$ to $0.02$ the risk ratio is $2$ and the odds ratio about $2.02$.`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Move between probability, odds, and log-odds.',
        S`Read $e^{\beta_1}$ as the factor on the odds per unit.`,
        'Say what likelihood rewards, and when no estimate exists.',
        'Trade sensitivity against specificity with a threshold.'
      ]
    }
  ]
});

register('bayesian-inference', {
  objective: S`Update a prior belief about a share with data, and report what remains uncertain.`,
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'more-data',
      title: 'Four times the trials',
      question: 'The data were 7 of 10. With 28 of 40, how does the posterior change?',
      figure: { widget: 'stat.beta', params: { a: 2, b: 2, k: 7, n: 10 }, controls: [], readout: false },
      answer: {
        kind: 'choice',
        options: [
          { text: 'Narrower, and closer to 0.7', correct: true, feedback: 'More trials say more, and they outweigh the prior.' },
          { text: 'No change', feedback: 'The share is the same, but it now rests on four times the evidence.' },
          { text: 'Narrower, same center', feedback: 'The prior counts for less, so the center moves toward the observed share.' }
        ]
      },
      then: { set: { n: 40, k: 28 }, animate: 'glide' },
      reveal: S`The posterior mean moves from about $0.64$ to about $0.68$, and the curve tightens.`
    },
    {
      type: 'idea', id: 'ingredients',
      title: 'Three curves',
      body: S`<p>Let $\theta$ be the unknown share. The prior is a density for $\theta$. The <strong>likelihood</strong> gives the chance of the data for each $\theta$.</p><p>Bayes' rule combines them: posterior $\propto$ prior $\times$ likelihood. The sign $\propto$ means "proportional to". A constant then makes the posterior area $1$.</p>`,
      figure: { widget: 'stat.beta', params: { a: 2, b: 2, k: 7, n: 10 }, controls: [], readout: false }
    },
    {
      type: 'check', id: 'prior-role',
      title: 'The same rule as before',
      body: S`Recall the screening test: the share ill before the test, the chance of a positive result, and the chance of illness after it.`,
      figure: { widget: 'prob.bayes-grid', params: { base: 0.1, sens: 0.9, spec: 0.9, stage: 2 }, controls: [], readout: false },
      question: 'Which of these plays the role of the prior?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'The share ill before the test', correct: true, feedback: 'It is what you believe before seeing the result.' },
          { text: 'The chance of a positive result for an ill person', feedback: 'This says how probable the data are under a claim. It is a likelihood.' },
          { text: 'The share ill among the positives', feedback: 'This is the belief after the data: the posterior.' }
        ]
      },
      reveal: S`The test had two claims, ill or healthy. A share $\theta$ has a whole range of them, and the same rule applies.`
    },
    {
      type: 'derive', id: 'update',
      title: 'Multiply the curves',
      body: S`A <strong>Beta</strong> prior is proportional to $\theta^{a-1}(1-\theta)^{b-1}$, with $a > 0$ and $b > 0$.`,
      steps: [
        { tex: S`\theta^{k}(1-\theta)^{n-k}`, why: S`The likelihood of $k$ successes in $n$ independent trials, without a constant.` },
        { ask: 'Multiply the prior by the likelihood. What are the exponents?', tex: S`\theta^{a+k-1}(1-\theta)^{b+n-k-1}`, why: 'Powers of the same base add.' },
        { text: S`This is the shape of Beta$(a+k,\ b+n-k)$.`, why: 'A density is fixed by its shape, because its area must be one.' }
      ]
    },
    {
      type: 'check', id: 'slots',
      title: 'Update by counting',
      question: S`The prior is Beta$(2,5)$. There are $8$ successes and $3$ failures. Fill in the posterior.`,
      answer: {
        kind: 'slots',
        template: S`Beta$({0},\ {1})$`,
        tiles: ['10', '8', '13', '16', '5'],
        solution: ['10', '8'],
        feedback: {
          '0:8': S`Add the prior $a = 2$ to the successes.`,
          '0:13': S`$13$ adds all $11$ trials to the first parameter. Add successes only.`,
          '1:16': S`Add only the failures to $b$.`,
          '1:5': S`$5$ is the prior value of $b$. Add the failures.`
        }
      },
      reveal: S`Successes join $a$ and failures join $b$: Beta$(10, 8)$.`
    },
    {
      type: 'check', id: 'mean',
      title: 'The posterior mean',
      body: S`The mean of Beta$(a,b)$ is $\dfrac{a}{a+b}$.`,
      question: S`A Beta$(2,2)$ prior meets $7$ successes in $10$. What is the posterior mean, to three decimals?`,
      answer: {
        kind: 'number', accept: [0.643], tolerance: 0.001, verify: () => (4 * 0.5 + 10 * 0.7) / 14,
        feedback: { 0.7: 'That is the observed share. The prior also counts.', 0.5: 'That is the prior mean. The data also count.' }
      },
      hint: S`First find the two posterior parameters.`,
      reveal: S`Beta$(9,5)$ has mean $\dfrac{9}{14} \approx 0.643$, between $0.5$ and $0.7$.`
    },
    {
      type: 'check', id: 'stubborn',
      title: 'A stubborn prior',
      body: S`The data: $8$ successes in $10$.`,
      figure: { widget: 'stat.beta', params: { a: 2, b: 2, k: 8, n: 10 }, controls: ['a', 'b'], readout: false },
      answer: { kind: 'manipulate', goal: { named: 'stubborn' }, prompt: 'Pick a prior with mean 0.6 or less. Make the posterior mean land nearer to it than to 0.8.' },
      reveal: 'The posterior stays near the prior when the prior counts as more trials than the data.'
    },
    {
      type: 'check', id: 'why-stubborn',
      title: 'What gives a prior its weight?',
      question: 'Which change makes a prior hold on more strongly, with its mean unchanged?',
      answer: {
        kind: 'choice',
        options: [
          { text: 'Multiply both a and b by 10', correct: true, feedback: S`The mean stays and $a + b$ grows, so the prior counts as more trials.` },
          { text: 'Add 1 to a only', feedback: 'This moves the prior mean and adds little weight.' },
          { text: 'Swap a and b', feedback: S`This mirrors the prior and keeps $a + b$.` }
        ]
      },
      reveal: S`$a + b$ acts like a number of earlier trials.`
    },
    {
      type: 'check', id: 'weight',
      title: 'Share the weight',
      body: S`The posterior mean is a weighted average: $w \cdot \dfrac{a}{a+b} + (1-w)\cdot\dfrac{k}{n}$, with $w = \dfrac{a+b}{a+b+n}$.`,
      question: S`A prior has $a + b = 20$ and the data have $n = 60$. What percentage of the weight goes to the prior?`,
      answer: { kind: 'estimate', min: 0, max: 100, step: 5, value: 25, tolerance: 2, unit: '%', verify: () => 100 * 20 / (20 + 60) },
      reveal: S`$w = \dfrac{20}{80} = 0.25$. With more trials, $w$ shrinks toward zero.`
    },
    {
      type: 'define', id: 'definition',
      title: 'The update rule',
      term: 'Beta-binomial update',
      symbol: S`Beta$(a,b) \to$ Beta$(a+k,\ b+n-k)$`,
      statement: S`After $k$ successes in $n$ trials, the posterior mean $\dfrac{a+k}{a+b+n}$ is also the chance that the next trial succeeds.`,
      hypotheses: [S`The prior is Beta$(a,b)$ with $a > 0$ and $b > 0$.`, S`Given $\theta$, the trials are independent.`, S`Every trial has the same success chance $\theta$.`]
    },
    {
      type: 'check', id: 'intervals',
      title: 'Read the interval',
      body: S`A flat Beta$(1,1)$ prior and $7$ successes in $10$ give a $95\%$ <strong>credible interval</strong> from about $0.39$ to $0.89$. It leaves $2.5\%$ of posterior probability on each side.`,
      question: 'Which statements are correct? Pick every one.',
      answer: {
        kind: 'multi',
        options: [
          { text: S`Given this prior and model, $\theta$ lies in it with probability $0.95$`, correct: true, feedback: 'This is what the posterior area states.' },
          { text: 'A different prior can give a different interval', correct: true, feedback: 'The posterior depends on the prior.' },
          { text: 'It is a 95% confidence interval by definition', feedback: 'A confidence level describes a method over repeated samples. A credible interval describes this posterior.' },
          { text: S`$95\%$ of future trials fall inside it`, feedback: S`The interval concerns the share $\theta$. A single trial is a success or a failure.` }
        ]
      },
      reveal: S`A $95\%$ confidence interval is a promise about how often the method captures a fixed $\theta$. The two can be close, and their meanings differ.`
    },
    {
      type: 'check', id: 'predict-two',
      title: 'Predict two trials',
      body: S`The posterior is Beta$(8,4)$. For the second trial, first update on the first success.`,
      question: 'What is the chance that the next two trials both succeed? Give three decimals.',
      answer: {
        kind: 'number', accept: [0.462], tolerance: 0.001, verify: () => (8 * 9) / (12 * 13),
        feedback: { 0.444: S`This squares the mean. A first success raises the chance of the second.`, 0.667: 'That is the chance for one trial.' }
      },
      hint: 'Multiply the chance of the first by the chance of the second given the first.',
      reveal: S`$\dfrac{8}{12}\cdot\dfrac{9}{13} \approx 0.462$. You do not know $\theta$, so a success teaches you something about the next trial.`
    },
    {
      type: 'limits', id: 'limits',
      title: 'Push the prior and the data',
      tests: [
        { name: 'No data', result: S`With $n = 0$ the posterior equals the prior.` },
        { name: 'Very many trials', result: 'Priors with positive density around the true share lead to nearly the same posterior.' },
        { name: 'A range ruled out', result: 'A prior with zero density there gives zero posterior density there, whatever the data show.' },
        { name: 'Reused data', result: 'A prior built from the same data counts it twice and looks too certain.' },
        { name: 'Sensitivity check', result: 'Try several defensible priors. Report whether the conclusion changes.' }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Update a Beta prior by adding successes and failures.',
        'Read the posterior mean as a weighted average.',
        'State a credible interval and how it differs from a confidence interval.',
        'Check how much the prior matters.'
      ]
    }
  ]
});
})();
