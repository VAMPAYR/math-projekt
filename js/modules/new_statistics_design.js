/* Statistics 2: experiments and causes, then power and sample size. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Routes for verify: enumeration of splits, and a normal area by Simpson integration. */
  const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
  /* All ways to pick k of the positions 0..n-1 (n at most 20). */
  const splits = (n, k) => {
    const out = [];
    for (let mask = 0; mask < (1 << n); mask++) {
      const set = [];
      for (let i = 0; i < n; i++) if (mask & (1 << i)) set.push(i);
      if (set.length === k) out.push(set);
    }
    return out;
  };
  const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
  const Phi = z => {
    const steps = 400, h = z / steps;
    let sum = 0;
    for (let i = 0; i <= steps; i++) sum += (i === 0 || i === steps ? 1 : i % 2 ? 4 : 2) * Math.exp(-((i * h) ** 2) / 2);
    return 0.5 + sum * h / 3 / Math.sqrt(2 * Math.PI);
  };
  const zUpper = tail => { let lo = 0, hi = 8; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (1 - Phi(m) > tail) lo = m; else hi = m; } return lo; };
  const powerTwo = (d, n, alpha) => { const z = zUpper(alpha / 2), shift = d * Math.sqrt(n / 2); return Phi(shift - z) + Phi(-shift - z); };
  const needed = (d, alpha, target) => { let n = 2; while (powerTwo(d, n, alpha) < target) n++; return n; };

  /* ---------- Experiments and causes ---------- */
  window.DeepenContent.addTopic('statistics-2', {
    id: 'experiments-causality',
    title: 'Experiments and Causes',
    description: 'Confounding, random assignment and random sampling, control groups, blinding, blocking, and what each design lets you conclude.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'probability-statistics', topicId: 'correlation-regression', note: 'Two variables can move together without one causing the other.' },
      { moduleId: 'probability-statistics', topicId: 'sampling-inference', note: 'A random sample supports statements about a population.' },
      { moduleId: 'probability-statistics', topicId: 'inference-for-means', note: 'A test for two means asks whether chance alone can explain a difference.' }
    ],
    prereqRecap: [
      { term: 'Difference of group means', definition: 'The mean outcome of one group minus the mean outcome of the other.' },
      { term: 'Random sample', definition: 'Units chosen from a population by a chance method with known probabilities.' },
      { term: 'Weighted average', definition: S`If a share $p$ of a group averages $a$ and the rest averages $b$, the group averages $pa + (1-p)b$.` }
    ],
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: The Morning Class</h4><p>A school offers an optional revision class before lessons. On the final test, students who attended average $78$ and the others average $70$. A teacher says the class adds $8$ points. What else could produce this gap?</p></div>`,
    whyExists: { html: S`<p>Many decisions rest on a causal claim: a fertilizer raises the yield, a reminder message reduces missed visits. Comparing people who got something with people who did not is easy. Knowing that the thing caused the difference takes a suitable design.</p>` },
    concept: { html: S`
      <h4>Two effects in one number</h4>
      <p>Return to the revision class. Suppose some students are keen and score $10$ points more than the others, whether or not they attend. Among those who attend, $80\%$ are keen. Among those who stay away, $20\%$ are keen. Suppose the class adds the same number $e$ of points to everyone, and ignore other sources of variation. The keen share alone separates the groups by $10 \times (0.8 - 0.2) = 6$ points. The observed gap is therefore $e + 6 = 8$, so the class added $2$ points.</p>
      <h4>Confounding</h4>
      <p>Keenness is a <strong>confounder</strong>: it affects the score, and it is also linked to who gets the class. In the simple model above,</p>
      <p>$$\text{gap} = e + h\,(p_T - p_C),$$</p>
      <p>where $h$ is what the trait adds, and $p_T$ and $p_C$ are its shares in the treated and control groups. The second term is the error. It vanishes if $h = 0$ or if $p_T = p_C$. You can measure and compare some traits. Others you never think of.</p>
      <h4>Let chance choose</h4>
      <p>In <strong>random assignment</strong>, a chance method decides who gets the treatment. Keenness cannot steer a coin. Each person has the same chance of the treatment, so on average over all possible assignments $p_T = p_C$. This holds for every trait fixed before the assignment, measured or not. One particular assignment can still be unequal by luck. The typical size of that imbalance shrinks as the groups grow, and a test or interval accounts for it.</p>
      <h4>Blocking</h4>
      <p>If you know an important trait in advance, do not leave it to luck. Sort people into <strong>blocks</strong> by the trait, then assign at random inside each block. With half of each block in each group, the two groups match on that trait exactly. Randomness still handles everything else.</p>
      <h4>Control, placebo, blinding</h4>
      <p>A <strong>control group</strong> shows what happens without the treatment. People may improve because time passes or because they expect help. A <strong>placebo</strong> is a dummy treatment that looks like the real one, so both groups share that expectation. In a <strong>blind</strong> study the participants do not know their group. In a <strong>double-blind</strong> study, the people who measure the outcome do not know it either.</p>
      <h4>Two different uses of chance</h4>
      <p>Random sampling decides who enters the study, and it supports statements about the population. Random assignment decides who gets the treatment, and it supports statements about cause. A study can have one, both, or neither.</p>
      <h4>Observational studies</h4>
      <p>An <strong>observational study</strong> records what happens without assigning treatments. It is the only choice when assignment would be harmful or impossible. Comparing within groups that share a measured trait removes that trait as an explanation. Unmeasured traits remain, so a causal reading needs more evidence and more caution.</p>` },
    definition: { html: S`<p>In a <strong>randomized experiment</strong> a chance method assigns a fixed number of units to each group, with every such choice equally likely. Suppose one unit's assignment does not change another unit's outcome, both groups are handled alike apart from the treatment, and every outcome is recorded. Then the difference of group means is an unbiased estimator of the average treatment effect among the units in the study.</p>` },
    formalDefinitions: [
      { term: 'Confounder', symbol: '', definition: 'A variable that affects the outcome and is associated with which treatment a unit receives, without being a result of the treatment.' },
      { term: 'Random assignment', symbol: '', definition: 'A chance method decides the treatment of each unit. It balances traits on average and supports causal conclusions about the units studied.' },
      { term: 'Block', symbol: '', definition: 'A set of units that share a trait known before the study. Treatments are assigned at random separately within each block.' },
      { term: 'Placebo', symbol: '', definition: 'A treatment with no active part, made to look like the real treatment.' },
      { term: 'Observational study', symbol: '', definition: 'A study that records treatments and outcomes without assigning the treatments.' }
    ],
    examples: [
      { title: 'Separate the effect from the mix', problem: S`A trait adds $15$ points to a score. It is present in $60\%$ of the treated group and $40\%$ of the control group. The observed gap is $8$ points. What is the treatment effect, if it is the same for everyone and nothing else differs?`, steps: [
        { title: 'Find the share difference', content: S`$p_T - p_C = 0.6 - 0.4 = 0.2$.`, why: 'Only the difference in shares can separate the groups.' },
        { title: 'Find the part due to the trait', content: S`$15 \times 0.2 = 3$ points.`, why: 'A fifth more of the group carries the extra points.' },
        { title: 'Subtract', content: S`The effect is $8 - 3 = 5$ points.`, why: 'The gap is the sum of the two parts.' },
        { title: 'State the limit', content: 'The answer relies on knowing the trait and what it adds.', why: 'A second unmeasured trait would change it again.' }
      ] },
      { title: 'A blocked plant study', problem: S`A gardener tests a fertilizer on $12$ sunny and $12$ shaded pots, with half of each set chosen at random for the fertilizer. Mean heights in cm: sunny with $30$, sunny without $26$, shaded with $18$, shaded without $16$. Estimate the effect.`, steps: [
        { title: 'Compare inside each block', content: S`Sunny: $30 - 26 = 4$. Shaded: $18 - 16 = 2$.`, why: 'Light is the same within a block.' },
        { title: 'Combine', content: S`The blocks have equal size, so average them: $\frac{4 + 2}{2} = 3$ cm.`, why: 'Each block counts in proportion to its number of pots.' },
        { title: 'Read the design', content: 'Chance assigned the fertilizer, so it can be named as a cause for these pots if chance is an unlikely explanation of the difference.', why: 'A test or interval handles the luck of the assignment.' }
      ] }
    ],
    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Name the treatment and the outcome.</li><li>Ask who decided the treatment: chance, the person, or someone else.</li><li>Name a trait that could affect both the decision and the outcome.</li><li>Ask how the participants were found.</li><li>State separately what you can say about cause and about a wider population.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Say what a study design allows you to conclude.' },
        { title: 'Method', content: 'Look for random assignment to judge cause. Look for random sampling to judge how far the result reaches.' },
        { title: 'Contrasting / Limiting Case', content: 'With very large observational groups, chance variation becomes small and confounding stays.' },
        { title: 'When This Method Fails', content: 'Randomization loses its protection when people switch groups or drop out in ways linked to the treatment.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why the estimate is unbiased', content: S`Give each unit two possible outcomes: $y_i(1)$ with treatment and $y_i(0)$ without. The average treatment effect is the mean of $y_i(1) - y_i(0)$. If $m$ of $n$ units are chosen for treatment at random, every unit has chance $\frac{m}{n}$ to be chosen. The expected treated mean is then the mean of all $y_i(1)$, and the expected control mean is the mean of all $y_i(0)$. Their difference is the average effect.` },
        { title: 'How far luck can go', content: S`Let $n$ people, half of them with a trait, be split at random into two equal groups. The difference in trait shares between the groups has mean $0$ and standard deviation $\frac{1}{\sqrt{n-1}}$. For about $100$ people it is near $0.1$.` },
        { title: 'Keep the groups as assigned', content: 'If some people in the treatment group skip the treatment, comparing only those who took it brings self-selection back. Analyze people in the groups that chance gave them. This estimates the effect of being assigned the treatment.' }
      ]
    },
    cliffhanger: { question: 'An experiment finds no clear difference. Was there no effect, or was the study too small to see it?', targetModuleId: 'statistics-2', targetTopicId: 'power-effect-size', label: 'Plan the Size of a Study' },

    exercises: [
      { difficulty: 'easy', question: S`Towns with more ice cream stalls record more sunburn cases. Which variable is the most likely confounder?`, options: ['The number of sunburn cases', 'The amount of hot sunny weather', 'The number of ice cream stalls', 'The alphabetical order of town names'], correctIndex: 1,
        hint: '<p>Which variable could raise both of the other two?</p>', correctExplanation: 'Sunny weather brings both stalls and sunburn.',
        wrongExplanations: { 0: 'This is the outcome.', 2: 'This is the suspected cause under study.', 3: 'A name order affects neither stalls nor skin.' } },
      { difficulty: 'easy', question: 'A study picks $500$ adults at random from a city and records their sleep and their memory scores. People with more sleep score higher. What may you conclude?', options: ['More sleep causes better memory in this city', 'More sleep causes better memory in every city', 'Sleep and memory are associated in this city, with no causal conclusion from this study alone', 'Nothing at all about the city'], correctIndex: 2,
        hint: '<p>Was anything assigned by chance?</p>', correctExplanation: 'Random sampling carries the association to the city. Without random assignment, confounding stays possible.',
        wrongExplanations: { 0: 'Nobody assigned the sleep. Health or work hours could affect both.', 1: 'The sample came from one city, and no treatment was assigned.', 3: 'A random sample does support statements about the city.' } },
      { difficulty: 'medium', question: 'Why does a drug trial give the control group a pill with no active ingredient?', options: ['So that both groups have the same expectation of help', 'So that the two groups have equal sizes', 'So that the sample represents the whole population', 'So that no participant ever improves in the control group'], correctIndex: 0,
        hint: '<p>What can change how people feel, apart from the ingredient?</p>', correctExplanation: 'Taking a pill can change reports and behavior. The placebo gives this to both groups, so the difference isolates the ingredient.',
        wrongExplanations: { 1: 'Group sizes come from the assignment plan.', 2: 'Representing a population depends on sampling.', 3: 'Control participants often improve. The placebo lets you subtract that improvement.' } },
      { difficulty: 'medium', question: 'In a double-blind trial, who does not know the group of a participant while the study runs?', options: ['Only the participant', 'Only the person who analyzes the final data', 'Both the participant and the people who measure the outcome', 'Everyone, including those who keep the assignment list'], correctIndex: 2,
        hint: '<p>Who could shade a result without meaning to?</p>', correctExplanation: 'Knowledge of the group can change what a participant reports and what an assessor records.',
        wrongExplanations: { 0: 'That is a single-blind study.', 1: 'Hiding the group from the analyst can help, and it does not protect the measurements.', 3: 'Someone must hold the list, or the data cannot be compared.' } },
      { difficulty: 'medium', question: 'A study of a training plan includes beginners and experts, and experience strongly affects the outcome. Why form blocks by experience before randomizing?', options: ['It removes the need for random assignment', 'It keeps the experience mix equal in both groups and removes much of that variation from the comparison', 'It makes the participants a random sample', 'It lets experts choose the plan'], correctIndex: 1,
        hint: '<p>What could a single coin toss per person do by bad luck?</p>', correctExplanation: 'Comparisons inside a block share the experience level, so luck cannot load one group with experts.',
        wrongExplanations: { 0: 'Chance still has to assign the plans inside each block.', 2: 'Blocking concerns assignment. Sampling is a separate step.', 3: 'Self-choice would bring confounding back.' } },
      { difficulty: 'hard', question: 'A survey finds that people who exercise report fewer sleep problems. Which explanation does the survey fail to rule out?', options: ['Good sleep gives people the energy to exercise', 'The two variables have no association in the survey', 'Exercise was assigned by chance', 'The survey measured sleep problems'], correctIndex: 0,
        hint: '<p>Which way could the arrow point?</p>', correctExplanation: 'The cause may run from sleep to exercise. A survey taken at one time cannot tell the direction.',
        wrongExplanations: { 1: 'The survey found an association.', 2: 'Nobody assigned exercise, which is the source of the doubt.', 3: 'Measuring the outcome is part of the study, not a rival explanation.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: S`Treated values are $14, 17, 17$. Control values are $11, 13, 12$. Find the difference of means, treated minus control.`, accept: [4], verify: () => (14 + 17 + 17 - 11 - 13 - 12) / 3, placeholder: 'Number', hint: '<p>Average each group first.</p>', explanation: S`The means are $16$ and $12$.` },
      { difficulty: 'easy', question: S`A blocked study has $24$ fit people and splits each block equally between two groups. How many fit people join the treated group?`, accept: [12], verify: () => { let t = 0; for (let i = 0; i < 24; i++) if (i % 2 === 0) t++; return t; }, placeholder: 'Number', hint: '<p>Each block is halved.</p>', explanation: S`Half of $24$ is $12$.` },
      { difficulty: 'easy', question: S`A trait is present in $70$ of $100$ treated people and $45$ of $100$ controls. Find the imbalance, treated share minus control share.`, accept: [0.25], tolerance: 0.001, verify: () => (70 - 45) / 100, placeholder: 'Decimal', hint: '<p>Turn each count into a share.</p>', explanation: S`$0.70 - 0.45 = 0.25$.` },
      { difficulty: 'medium', question: S`A trait adds $12$ points. Its share is $75\%$ in the treated group and $35\%$ in the control group. The treatment adds $3$ points to everyone and nothing else differs. What gap between the group means do you expect?`, accept: [7.8], tolerance: 0.001, verify: () => (0.75 * (50 + 12 + 3) + 0.25 * (50 + 3)) - (0.35 * (50 + 12) + 0.65 * 50), placeholder: 'Number', hint: S`<p>Add the effect to $h(p_T - p_C)$.</p>`, explanation: S`$3 + 12 \times 0.4 = 7.8$.` },
      { difficulty: 'medium', question: S`The observed gap is $9$ points. A trait adds $10$ points and has shares $0.8$ in the treated group and $0.3$ in the control group. Under the same simple model, find the treatment effect.`, accept: [4], verify: () => { let e = 0; while (e + 10 * (0.8 - 0.3) < 9 - 1e-9) e += 1; return e; }, placeholder: 'Number', hint: '<p>Remove the part that the trait explains.</p>', explanation: S`The trait accounts for $5$ points, so the effect is $4$.` },
      { difficulty: 'medium', question: S`In how many ways can $8$ people be split into a treatment group of $4$ and a control group of $4$?`, accept: [70], verify: () => splits(8, 4).length, placeholder: 'Whole number', hint: '<p>Choosing the treated people fixes the controls.</p>', explanation: S`$\binom{8}{4} = 70$.` },
      { difficulty: 'medium', question: S`Six people include $3$ who are fit. A random split puts $3$ in the treatment group. Find the probability that all three fit people are treated.`, accept: [0.05], tolerance: 0.001, verify: () => splits(6, 3).filter(g => g.every(i => i < 3)).length / splits(6, 3).length, placeholder: 'Decimal', hint: S`<p>Count the possible treatment groups.</p>`, explanation: S`Only one of the $\binom{6}{3} = 20$ groups works, so the probability is $0.05$.` },
      { difficulty: 'medium', question: S`In a treated group, $80\%$ of people are young. Young people average $60$ with treatment and older people average $40$. Find the mean of the treated group.`, accept: [56], verify: () => mean([60, 60, 60, 60, 40]), placeholder: 'Number', hint: '<p>Use a weighted average.</p>', explanation: S`$0.8 \times 60 + 0.2 \times 40 = 56$.` },
      { difficulty: 'hard', question: S`Without treatment, young people average $56$ and older people average $38$. The control group is $20\%$ young. With treatment the averages are $60$ and $40$, and the treated group is $80\%$ young. Find the raw gap, treated minus control.`, accept: [14.4], tolerance: 0.001, verify: () => mean([60, 60, 60, 60, 40]) - mean([56, 38, 38, 38, 38]), placeholder: 'Number', hint: '<p>Compute each group mean from its own mix.</p>', explanation: S`The means are $56$ and $41.6$. The gap is $14.4$, although the gap inside each age group is only $4$ or $2$.` },
      { difficulty: 'hard', question: S`A blocked experiment has $30$ people in block A, where the estimated effect is $5$, and $10$ people in block B, where it is $1$. Weight each block by its size and find the overall estimate.`, accept: [4], verify: () => mean([...Array(30).fill(5), ...Array(10).fill(1)]), placeholder: 'Number', hint: S`<p>Block A holds $\frac{3}{4}$ of the people.</p>`, explanation: S`$\frac{3}{4} \times 5 + \frac{1}{4} \times 1 = 4$.` },
      { difficulty: 'hard', question: S`In a trial, symptom scores improve by $11$ points with a drug, $7$ with a placebo, and $4$ with no treatment. All three groups were formed at random. How many points does the drug add beyond the placebo?`, accept: [4], verify: () => (11 - 4) - (7 - 4), placeholder: 'Number', hint: '<p>Which two groups differ only in the active ingredient?</p>', explanation: S`$11 - 7 = 4$. The placebo adds a further $3$ over no treatment.` },
      { difficulty: 'hard', question: S`$82$ people, $41$ of them fit, are split at random into two groups of $41$. The imbalance in fit shares has standard deviation $\frac{1}{\sqrt{n-1}}$. Find it for this study, to 3 decimals.`, accept: [0.111], tolerance: 0.001, verify: () => { let total = 0, sq = 0; for (let x = 0; x <= 41; x++) { const p = choose(41, x) * choose(41, 41 - x) / choose(82, 41); total += p; sq += p * ((x - (41 - x)) / 41) ** 2; } return Math.sqrt(sq / total); }, placeholder: 'Decimal', hint: S`<p>Here $n$ counts all the people.</p>`, explanation: S`$\frac{1}{\sqrt{81}} = \frac{1}{9} \approx 0.111$.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: S`Students choose whether to use a practice app. Users average $74$ and others $65$. Suppose students with strong earlier grades score $20$ points more, and their share is $70\%$ among users and $30\%$ among others. Treat the effect of the app as the same for everyone, with nothing else different.`,
      parts: [
        { question: 'What is the observed gap?', accept: [9], verify: () => 74 - 65, placeholder: 'Number', explanation: S`$74 - 65 = 9$.` },
        { question: 'How many points of the gap come from the earlier grades?', accept: [8], verify: () => 20 * 0.7 - 20 * 0.3, tolerance: 0.001, placeholder: 'Number', explanation: S`$20 \times (0.7 - 0.3) = 8$.` },
        { question: 'What effect remains for the app?', accept: [1], tolerance: 0.001, verify: () => (74 - 20 * 0.7) - (65 - 20 * 0.3), placeholder: 'Number', explanation: S`Remove the grade points from each mean: $60$ and $59$. The difference is $1$.` },
        { question: 'With blocks by earlier grades and random assignment inside each block, what imbalance in strong students do you expect when every block splits equally?', accept: [0], verify: () => { const strong = 40, weak = 60; return (strong / 2) / ((strong + weak) / 2) - (strong / 2) / ((strong + weak) / 2); }, placeholder: 'Number', explanation: 'Each block sends half of its members to each group.' }
      ],
      completionMessage: 'The gap of 9 points was mostly the grades. A blocked experiment would have shown this directly.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'You want to know whether a text reminder reduces missed appointments at one clinic. You may send or withhold reminders.', options: ['Compare patients who asked for reminders with those who did not', 'Assign reminders at random to booked patients and compare the missed shares', 'Survey patients about whether reminders help'], correctIndex: 1,
        explanation: 'Chance assignment breaks any link between a patient trait and the reminder.', wrongExplanations: { 0: 'Patients who ask may be more careful about appointments already.', 2: 'Opinions about reminders do not measure missed visits.' } },
      { difficulty: 'medium', scenario: 'You want to know whether years of loud workplace noise harm hearing.', options: ['Assign workers to loud and quiet jobs at random', 'Record noise exposure and hearing, and compare workers of similar age and history', 'Test hearing only in the loud group'], correctIndex: 1,
        explanation: 'Assigning a likely harm is not acceptable, so an observational study that compares similar workers is the honest option.', wrongExplanations: { 0: 'It would expose people to harm on purpose.', 2: 'Without a comparison group you cannot tell what hearing would be without noise.' } }
    ],
    fadedExamples: [{
      difficulty: 'easy', problem: S`A trait adds $20$ points. Its share is $0.6$ among treated people and $0.5$ among controls. The observed gap is $5$. Find the effect in the simple model.`,
      steps: [
        { given: S`Write the gap as $e + h(p_T - p_C)$ with $h = 20$.` },
        { prompt: 'What is the difference in shares?', accept: [0.1], explanation: S`$0.6 - 0.5 = 0.1$.`, wrongHint: 'Subtract the control share from the treated share.' },
        { prompt: 'How many points does the trait explain?', accept: [2], explanation: S`$20 \times 0.1 = 2$.`, wrongHint: 'Multiply by what the trait adds.' },
        { prompt: 'What is the effect?', accept: [3], explanation: S`$5 - 2 = 3$.`, wrongHint: 'Take the trait part away from the gap.' }
      ],
      completionMessage: 'The treatment explains 3 of the 5 points.'
    }],
    stepBuilder: [{
      difficulty: 'medium', question: 'Order the steps of a blocked, double-blind trial.',
      steps: [
        { content: 'Choose the treatment, the outcome, and the analysis before any data arrive.' },
        { content: 'Recruit participants and record the trait that will form the blocks.' },
        { content: 'Within each block, assign the treatment or the placebo by chance, using coded labels.' },
        { content: 'Give the coded treatments and measure the outcome without knowing the codes.' },
        { content: 'Reveal the codes and compare the groups inside each block.' }
      ],
      explanation: 'The plan comes first, the blocks exist before chance assigns, and the codes open only after measurement.'
    }],
    flashCards: [
      { type: 'define', front: 'What is a confounder?', back: 'A variable that affects the outcome and is linked to who receives the treatment.' },
      { type: 'contrast', front: 'Random sampling or random assignment: which one supports a claim of cause?', back: 'Random assignment. Random sampling supports claims about a population.' },
      { type: 'apply', front: 'Why block on a trait?', back: 'To give both groups the same mix of that trait and to remove its variation from the comparison.' },
      { type: 'define', front: 'What does double-blind mean?', back: 'Neither the participants nor the people measuring the outcome know who got which treatment.' },
      { type: 'contrast', front: 'Does a very large observational study remove confounding?', back: 'No. It shrinks chance variation and leaves the biased comparison in place.' }
    ],
    verificationHabits: [
      { check: 'Name the assigner', detail: 'Write down who or what decided each treatment. Only a chance method supports the causal reading by design.' },
      { check: 'Name the target', detail: 'State whom the participants stand for. Without random sampling, treat the reach of the result as a judgment.' },
      { check: 'Count the dropouts', detail: 'Compare how many people left each group and why. Unequal loss can undo the balance.' }
    ],
    counterexamples: [
      { claim: 'Random assignment makes the two groups identical.', breaks: S`Split $4$ people, $2$ of them fit, into two groups of $2$. In $2$ of the $6$ equally likely splits, both fit people land in the same group.`, lesson: 'Randomization balances traits on average. A single split can be unequal, so the analysis must allow for chance.' },
      { claim: 'A large enough sample turns an association into a cause.', breaks: 'Record a million fires. Those attended by more firefighters show more damage, since large fires draw more firefighters and also destroy more.', lesson: 'Size reduces chance variation. It does nothing to a confounder.' }
    ]
  }, { first: true });

  /* ---------- Power, effect size, and sample size ---------- */
  window.DeepenContent.addTopic('statistics-2', {
    id: 'power-effect-size',
    title: 'Power, Effect Size, and Sample Size',
    description: 'Two kinds of error, power, Cohen\'s d, the sample size a study needs, and why significance differs from importance.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'statistics-2', topicId: 'experiments-causality', note: 'Design decides what a difference means. Size decides whether the study can see it.' },
      { moduleId: 'probability-statistics', topicId: 'inference-for-means', note: 'The two-group test and its p-value are the starting point.' },
      { moduleId: 'probability-statistics', topicId: 'continuous-distributions', note: 'Power is an area under a normal curve.' }
    ],
    prereqRecap: [
      { term: 'Level', definition: S`The probability $\alpha$, fixed in advance, of rejecting a true null hypothesis.` },
      { term: 'Standard error of a difference', definition: S`For two independent groups of size $n$ with standard deviation $\sigma$, it is $\sigma\sqrt{\dfrac{2}{n}}$.` },
      { term: 'Normal area', definition: S`$\Phi(z)$ is the area under the standard normal curve to the left of $z$.` }
    ],
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Nothing Found</h4><p>A new study method raises scores by half a standard deviation. A teacher tests it with $20$ students per group at the $5\%$ level. How often will such a study report a significant difference? Guess before reading.</p></div>`,
    whyExists: { html: S`<p>A study costs time and money, and sometimes it asks people to take a risk. A study that is too small will often miss the effect it was built to find. Planning the size in advance shows what the study can and cannot detect.</p>` },
    concept: { html: S`
      <h4>Two ways to be wrong</h4>
      <p>A test compares a null hypothesis $H_0$, such as "the two means are equal", with an alternative. A <strong>Type I error</strong> rejects $H_0$ although it is true, a false alarm. A <strong>Type II error</strong> fails to reject $H_0$ although it is false, a miss. The level $\alpha$ limits the first. The probability of a miss is called $\beta$, and <strong>power</strong> is $1 - \beta$, the chance of detecting a stated effect.</p>
      <h4>Measure the effect in standard deviations</h4>
      <p><strong>Cohen's d</strong> is the difference of the two means divided by the standard deviation inside the groups:</p>
      <p>$$d = \frac{\mu_1 - \mu_2}{\sigma}.$$</p>
      <p>A gain of $4$ points with $\sigma = 8$ gives $d = 0.5$. With data, replace the means by sample means and $\sigma$ by the pooled standard deviation.</p>
      <h4>Power of a two-group test</h4>
      <p>Take two groups of $n$ independent values each, with known $\sigma$ and normal means. The statistic $Z$ is the difference of sample means divided by $\sigma\sqrt{2/n}$. If the true effect is $d$, then $Z$ is normal with standard deviation $1$ and mean $d\sqrt{n/2}$. A two-sided test rejects when $|Z| > z$, where $z$ leaves an area $\alpha/2$ above it. So</p>
      <p>$$\text{power} = \Phi\!\left(d\sqrt{n/2} - z\right) + \Phi\!\left(-d\sqrt{n/2} - z\right).$$</p>
      <p>For $d = 0.5$, $n = 20$ and $\alpha = 0.05$, the power is about $0.35$. The study in the puzzle misses the effect about two times in three.</p>
      <h4>Choose n before the study</h4>
      <p>Ask for power $0.8$. The second term is tiny, so $d\sqrt{n/2} - z$ must equal $z_{\beta} = 0.842$. With $z = 1.960$, this gives</p>
      <p>$$n \approx 2\left(\frac{1.960 + 0.842}{d}\right)^2,$$</p>
      <p>rounded up. For $d = 0.5$ it gives $63$ per group. Halving $d$ multiplies $n$ by about $4$. Choose $d$ as the smallest effect that would matter for the decision. A t test, which estimates $\sigma$, needs slightly more.</p>
      <h4>Why weak studies exaggerate</h4>
      <p>A small study can reach significance only if its estimate is large. With $n = 20$ the estimate of $d$ must be at least about $0.62$ in size. If the true effect is $0.3$, every significant result in the right direction overstates it by more than double.</p>
      <h4>Significant and important</h4>
      <p>Significance says that the data fit the null poorly. With a huge sample, a trivial difference can do that. Report the estimate with an interval and judge its size in the units of the problem.</p>` },
    definition: { html: S`<p>The <strong>power</strong> of a test against a specified alternative is the probability that the test rejects $H_0$ when that alternative is true. It depends on the effect, the variation, the sample size, the level, and the design.</p>` },
    formalDefinitions: [
      { term: 'Type I error', symbol: S`$\alpha$`, definition: S`Rejecting a true null hypothesis. A test of level $\alpha$ does this with probability at most $\alpha$.` },
      { term: 'Type II error', symbol: S`$\beta$`, definition: 'Failing to reject a false null hypothesis. Its probability depends on the true effect.' },
      { term: 'Power', symbol: S`$1 - \beta$`, definition: 'The probability of rejecting the null hypothesis when a specified alternative is true.' },
      { term: "Cohen's d", symbol: S`$d = \dfrac{\mu_1 - \mu_2}{\sigma}$`, definition: 'The difference of two means in units of the common standard deviation inside the groups.' },
      { term: 'Sample size for two groups', symbol: S`$n \approx 2\left(\dfrac{z_{\alpha/2} + z_{\beta}}{d}\right)^2$`, definition: 'Values needed in each group for a two-sided z test with equal group sizes, independent values, and known common standard deviation.' }
    ],
    examples: [
      { title: 'Plan a study', problem: S`A test score has $\sigma = 10$. A gain of $4$ points would justify a new program. How many students per group give power $0.8$ at $\alpha = 0.05$, two-sided?`, steps: [
        { title: 'Effect size', content: S`$d = \frac{4}{10} = 0.4$.`, why: 'The smallest gain that matters sets d.' },
        { title: 'Add the two normal points', content: S`$1.960 + 0.842 = 2.802$.`, why: S`The first point is for the level, the second for power $0.8$.` },
        { title: 'Compute', content: S`$2 \times (2.802 / 0.4)^2 \approx 98.1$, so take $99$ per group.`, why: 'Round up to keep at least the planned power.' },
        { title: 'Check', content: S`The mean of $Z$ is $0.4\sqrt{99/2} \approx 2.814$, and $\Phi(2.814 - 1.960) = \Phi(0.854) \approx 0.80$.`, why: 'Returning to the power formula confirms the count.' }
      ] },
      { title: 'How much a weak study overstates', problem: S`The true effect is $d = 0.3$, with $20$ values per group and $\alpha = 0.05$. What estimate is needed for a significant result?`, steps: [
        { title: 'Standard error of the estimate', content: S`With known $\sigma$, the estimate of $d$ has standard error $\sqrt{2/20} \approx 0.316$.`, why: 'It is the standard error of the difference divided by sigma.' },
        { title: 'Threshold', content: S`Significance needs $|\hat d| > 1.96 \times 0.316 \approx 0.620$.`, why: 'The statistic must pass the critical value.' },
        { title: 'Compare', content: S`$0.620$ is more than twice the true $0.3$.`, why: 'Every positive significant estimate lies above the threshold.' }
      ] }
    ],
    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Name the smallest effect that matters, in real units.</li><li>Divide it by the standard deviation to get d.</li><li>Fix the level and the target power.</li><li>Compute the mean of Z, which is d times the square root of n divided by 2.</li><li>Round the sample size up and allow for people who drop out.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Find the sample size that gives a study a fair chance to detect an effect that matters.' },
        { title: 'Method', content: S`Turn the effect into $d$, then use $n \approx 2\left(\dfrac{z_{\alpha/2} + z_{\beta}}{d}\right)^2$.` },
        { title: 'Contrasting / Limiting Case', content: S`As $d$ goes to $0$, the two-sided power falls to $\alpha$: only false alarms remain.` },
        { title: 'When This Method Fails', content: 'The formula does not fit paired data, unequal groups, dependent values, or small skewed samples.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'The mean of Z', content: S`The difference of sample means has mean $\mu_1 - \mu_2$ and variance $\frac{\sigma^2}{n} + \frac{\sigma^2}{n}$. Dividing by $\sigma\sqrt{2/n}$ gives variance $1$ and mean $d\sqrt{n/2}$.` },
        { title: 'Solving for n', content: S`Drop the small second term and set $\Phi(d\sqrt{n/2} - z_{\alpha/2}) = 1 - \beta$. Then $d\sqrt{n/2} = z_{\alpha/2} + z_{\beta}$, and squaring gives the formula.` },
        { title: 'Power computed from the result', content: 'Putting the observed effect back into the power formula gives a number that depends only on the p-value and the level. It adds no new information. For a result that was not significant, report the confidence interval.' }
      ]
    },
    cliffhanger: { question: 'You now have three or more groups. Can you run a t test for every pair?', targetModuleId: 'statistics-2', targetTopicId: 'analysis-of-variance', label: 'Compare Several Means' },

    exercises: [
      { difficulty: 'easy', question: S`A screening test of $H_0$: "the machine works correctly" raises an alarm although the machine works correctly. What is this?`, options: ['A Type I error', 'A Type II error', 'The power of the test', 'The effect size'], correctIndex: 0,
        hint: '<p>Is the null hypothesis true here?</p>', correctExplanation: 'The null is true and the test rejects it.',
        wrongExplanations: { 1: 'A Type II error misses a real fault.', 2: 'Power is the probability of detecting a real fault.', 3: 'Effect size measures how large a difference is.' } },
      { difficulty: 'easy', question: 'Which change raises the power of a test, with everything else fixed?', options: ['A smaller sample', 'A smaller true effect', 'More variation inside the groups', 'A larger sample'], correctIndex: 3,
        hint: S`<p>Look at $d\sqrt{n/2}$.</p>`, correctExplanation: 'A larger sample moves the statistic farther from zero when the effect is real.',
        wrongExplanations: { 0: 'Fewer values give a larger standard error.', 1: 'A smaller effect is harder to see.', 2: 'More variation makes d smaller.' } },
      { difficulty: 'medium', question: S`A study with power $0.8$ fails to reject $H_0$. Which statement is correct?`, options: [S`$H_0$ is true with probability $0.8$`, S`If the planned effect is real, such a miss happens with probability $0.2$`, S`The effect is exactly zero`, S`The probability of a Type I error was $0.2$`], correctIndex: 1,
        hint: '<p>Power is computed assuming the alternative.</p>', correctExplanation: S`Power $0.8$ means $\beta = 0.2$ under the alternative used in planning.`,
        wrongExplanations: { 0: 'Power is not a probability about the hypothesis.', 2: 'A small or moderate effect can still be real.', 3: S`The Type I error rate is the level $\alpha$.` } },
      { difficulty: 'medium', question: S`Why choose the sample size before the study and not add people until $p < 0.05$?`, options: ['Adding people after peeking makes the false alarm rate larger than the stated level', 'Small samples are always better', 'The level cannot be computed with large samples', 'People added late have a different effect size'], correctIndex: 0,
        hint: '<p>How many chances to cross the line does repeated testing give?</p>', correctExplanation: 'Each look is another chance for a false alarm. A plan with repeated looks needs a stricter rule at each look.',
        wrongExplanations: { 1: 'Small samples lose power.', 2: 'The level can be set for any sample size.', 3: 'The problem arises even if everyone has the same effect.' } },
      { difficulty: 'medium', question: S`With $100{,}000$ people per group, a test finds $p < 0.001$ for a difference of $0.05$ points on a $100$ point scale. What follows?`, options: ['The difference is large', 'The difference is detectable, and its practical size still needs judgment', 'The null hypothesis is certainly false', 'The study had no power'], correctIndex: 1,
        hint: '<p>Which number tells you the size?</p>', correctExplanation: 'The test says the data fit no difference poorly. The estimate says the difference is tiny.',
        wrongExplanations: { 0: 'The p-value mixes size with sample size.', 2: 'A small p-value is evidence, not proof.', 3: 'A huge study has high power, even for small effects.' } },
      { difficulty: 'hard', question: 'A weak study reports a significant effect. What should you expect about its estimate?', options: ['It tends to be larger in size than the true effect', 'It is unbiased, because the result is significant', 'It tends to be smaller than the true effect', 'It equals the true effect'], correctIndex: 0,
        hint: '<p>Which estimates are able to pass the threshold?</p>', correctExplanation: 'Only unusually large estimates pass, so the ones that pass overstate.',
        wrongExplanations: { 1: 'Selecting significant results filters out the small estimates.', 2: 'The filter keeps the large ones.', 3: 'One estimate varies around the truth.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: S`Two means are $74$ and $70$, and the standard deviation inside each group is $8$. Find Cohen's $d$.`, accept: [0.5], verify: () => 74 / 8 - 70 / 8, placeholder: 'Number', hint: '<p>Difference over standard deviation.</p>', explanation: S`$d = \frac{4}{8} = 0.5$.` },
      { difficulty: 'easy', question: S`A test has power $0.85$. What is the probability of a Type II error against that alternative?`, accept: [0.15], tolerance: 0.001, verify: () => (100 - 85) / 100, placeholder: 'Decimal', hint: S`<p>Power is $1 - \beta$.</p>`, explanation: S`$\beta = 1 - 0.85 = 0.15$.` },
      { difficulty: 'easy', question: S`$200$ independent studies each test a true null hypothesis at $\alpha = 0.05$. How many false alarms do you expect?`, accept: [10], verify: () => 200 / 20, placeholder: 'Number', hint: '<p>Each study has a 5% chance.</p>', explanation: S`$200 \times 0.05 = 10$.` },
      { difficulty: 'medium', question: S`Two groups of equal size have sample standard deviations $6$ and $8$. Find the pooled standard deviation, to 3 decimals.`, accept: [7.071], tolerance: 0.001, verify: () => Math.hypot(6, 8) / Math.SQRT2, placeholder: 'Decimal', hint: '<p>Average the two variances, then take the root.</p>', explanation: S`$\sqrt{\frac{36 + 64}{2}} = \sqrt{50} \approx 7.071$.` },
      { difficulty: 'medium', question: S`Of $1000$ tested ideas, $100$ are real. Tests use $\alpha = 0.05$ and have power $0.8$ for the real ones. What share of the significant results are false alarms, as a decimal?`, accept: [0.36], tolerance: 0.001, verify: () => { const fa = (1000 - 100) * 5 / 100, hit = 100 * 8 / 10; return fa / (fa + hit); }, placeholder: 'Decimal', hint: '<p>Count the false alarms and the true detections.</p>', explanation: S`There are $45$ false alarms and $80$ detections, so $\frac{45}{125} = 0.36$.` },
      { difficulty: 'medium', question: S`With $d = 0.4$ and $50$ values per group, find the mean of the statistic $Z$.`, accept: [2], tolerance: 0.001, verify: () => 0.4 / Math.sqrt(1 / 50 + 1 / 50), placeholder: 'Number', hint: S`<p>Compute $d\sqrt{n/2}$.</p>`, explanation: S`$0.4 \times \sqrt{25} = 2$.` },
      { difficulty: 'medium', question: S`Find the power of a two-sided test at $\alpha = 0.05$ with $d = 0.5$ and $32$ per group, to 2 decimals. Use $\Phi(0.04) \approx 0.516$ and ignore areas below $0.001$.`, accept: [0.52], tolerance: 0.006, verify: () => powerTwo(0.5, 32, 0.05), placeholder: 'Decimal', hint: S`<p>The mean of $Z$ is $2$.</p>`, explanation: S`$\Phi(2 - 1.96) = \Phi(0.04) \approx 0.52$.` },
      { difficulty: 'medium', question: S`How many values per group give power $0.8$ for $d = 0.3$ at $\alpha = 0.05$, two-sided? Use $z_{\alpha/2} = 1.960$ and $z_{\beta} = 0.842$.`, accept: [175], verify: () => needed(0.3, 0.05, 0.8), placeholder: 'Whole number', hint: '<p>Use the sample size formula and round up.</p>', explanation: S`$2 \times (2.802 / 0.3)^2 \approx 174.5$, so $175$.` },
      { difficulty: 'hard', question: S`A test has $50$ values per group and $\alpha = 0.05$, two-sided, with known $\sigma$. Find the smallest size of the estimate of $d$ that is significant, to 3 decimals.`, accept: [0.392], tolerance: 0.001, verify: () => zUpper(0.025) * Math.sqrt(1 / 50 + 1 / 50), placeholder: 'Decimal', hint: S`<p>The estimate has standard error $\sqrt{2/n}$.</p>`, explanation: S`$1.96 \times \sqrt{2/50} = 1.96 \times 0.2 = 0.392$.` },
      { difficulty: 'hard', question: S`With $100$ values per group and $\alpha = 0.05$, which $d$ has power $0.8$? Give 3 decimals. Use $1.960$ and $0.842$.`, accept: [0.396], tolerance: 0.001, verify: () => { let lo = 0, hi = 2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (powerTwo(m, 100, 0.05) < 0.8) lo = m; else hi = m; } return lo; }, placeholder: 'Decimal', hint: S`<p>Solve $d\sqrt{100/2} = 1.960 + 0.842$.</p>`, explanation: S`$d = \frac{2.802}{\sqrt{50}} \approx 0.396$.` },
      { difficulty: 'hard', question: S`With $20{,}000$ values per group, the estimate of $d$ is $0.03$. Find the statistic $Z$, with known $\sigma$.`, accept: [3], tolerance: 0.001, verify: () => 0.03 / Math.sqrt(2 / 20000), placeholder: 'Number', hint: S`<p>Divide the estimate by $\sqrt{2/n}$.</p>`, explanation: S`$0.03 \times \sqrt{10000} = 3$, far past $1.96$ for a very small effect.` },
      { difficulty: 'hard', question: S`For $d = 0.5$, $63$ per group, and $\alpha = 0.01$ (two-sided, $z = 2.576$), find the power to 2 decimals. Use $\Phi(0.23) \approx 0.591$.`, accept: [0.59], tolerance: 0.006, verify: () => powerTwo(0.5, 63, 0.01), placeholder: 'Decimal', hint: S`<p>Find the mean of $Z$ first.</p>`, explanation: S`$0.5\sqrt{31.5} \approx 2.806$, and $\Phi(2.806 - 2.576) = \Phi(0.23) \approx 0.59$.` }
    ],
    multiPart: [{
      difficulty: 'hard', question: S`A clinic expects a standard deviation of $12$ units. A change of $6$ units would matter. It plans two equal groups, $\alpha = 0.05$ two-sided, and power $0.8$.`,
      parts: [
        { question: S`What is $d$?`, accept: [0.5], verify: () => 6 / 12, placeholder: 'Number', explanation: S`$\frac{6}{12} = 0.5$.` },
        { question: 'How many people does each group need?', accept: [63], verify: () => needed(0.5, 0.05, 0.8), placeholder: 'Whole number', explanation: S`$2 \times (2.802 / 0.5)^2 \approx 62.8$, so $63$.` },
        { question: S`About $10\%$ of people are expected to leave. How many should each group enroll so that $63$ remain?`, accept: [70], verify: () => { let n = 63; while (n * 9 < 63 * 10) n++; return n; }, placeholder: 'Whole number', explanation: S`$\frac{63}{0.9} = 70$.` },
        { question: S`With $63$ per group, the observed difference is $5$ units and $\sigma = 12$ is taken as known. Find $Z$ to 2 decimals.`, accept: [2.34], tolerance: 0.006, verify: () => 5 / Math.sqrt(144 / 63 + 144 / 63), placeholder: 'Decimal', explanation: S`$\frac{5}{12\sqrt{2/63}} \approx 2.34$, past $1.96$.` }
      ],
      completionMessage: 'The plan came from the difference that matters. The observed difference of 5 units is then judged against that standard.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'You plan a trial and must choose a sample size. A small pilot study gave a large estimate of the effect.', options: ['Use the pilot estimate as the planned effect', 'Use the smallest effect that would change a decision', 'Use the largest effect in any earlier report'], correctIndex: 1,
        explanation: 'The study should be able to see an effect that matters, even a modest one.', wrongExplanations: { 0: 'A small pilot estimate is very noisy and may be far too large, which leads to a study that is too small.', 2: 'The largest reported value is the one most likely to overstate.' } },
      { difficulty: 'medium', scenario: 'A finished study with 15 people per group was not significant. A colleague asks whether there is no effect.', options: ['Compute power from the observed effect and accept the null if it is low', 'Report the estimate with its confidence interval and see which effects remain compatible', 'Add people until the result becomes significant'], correctIndex: 1,
        explanation: 'The interval shows which effects the data can and cannot rule out.', wrongExplanations: { 0: 'Power from the observed effect only restates the p-value.', 2: 'Stopping on significance raises the false alarm rate.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: S`Find $n$ per group for $d = 0.4$, $\alpha = 0.05$ two-sided, and power $0.9$. Use $z_{\alpha/2} = 1.960$ and $z_{\beta} = 1.282$.`,
      steps: [
        { given: S`$n \approx 2\left(\dfrac{z_{\alpha/2} + z_{\beta}}{d}\right)^2$.` },
        { prompt: 'What is the sum of the two normal points?', accept: [3.242], explanation: S`$1.960 + 1.282 = 3.242$.`, wrongHint: 'Add the two points.' },
        { prompt: S`How many per group, rounded up?`, accept: [132], explanation: S`$2 \times (3.242 / 0.4)^2 \approx 131.4$, so $132$.`, wrongHint: S`Divide by $d$, square, double, then round up.` }
      ],
      completionMessage: 'A target of 0.9 instead of 0.8 costs about one third more people.'
    }],
    stepBuilder: [{
      difficulty: 'medium', question: 'Order the steps for planning the size of a two-group study.',
      steps: [
        { content: 'Choose the outcome and the smallest difference that would matter.' },
        { content: 'Estimate the standard deviation inside the groups from earlier work.' },
        { content: S`Divide the difference by the standard deviation to get $d$.` },
        { content: 'Fix the level and the target power.' },
        { content: 'Compute the size per group, round up, and add room for dropouts.' }
      ],
      explanation: 'The size follows from choices made before any result is seen.'
    }],
    flashCards: [
      { type: 'define', front: 'What is power?', back: 'The probability of rejecting the null hypothesis when a specified alternative is true.' },
      { type: 'contrast', front: 'Type I error against Type II error.', back: 'Type I is a false alarm on a true null. Type II is a miss of a real effect.' },
      { type: 'apply', front: S`You halve the effect size you want to detect. What happens to $n$?`, back: 'It grows about four times.' },
      { type: 'define', front: "What is Cohen's d?", back: 'The difference of two means divided by the standard deviation inside the groups.' },
      { type: 'contrast', front: 'Significant against important.', back: 'Significant means the data fit the null poorly. Important depends on the size of the effect and its consequences.' }
    ],
    verificationHabits: [
      { check: 'Limit of no effect', detail: S`Put $d = 0$ into the two-sided power formula. It must give $\alpha$.` },
      { check: 'Scale of n', detail: S`Halving $d$ should multiply $n$ by about $4$.` },
      { check: 'Back substitute', detail: S`Put the rounded $n$ into the power formula and confirm the power reaches the target.` }
    ],
    counterexamples: [
      { claim: 'A significant result shows an important effect.', breaks: S`With $50{,}000$ values per group, an estimate of $d = 0.02$ gives $Z \approx 3.16$ and $p \approx 0.002$, although the groups almost completely overlap.`, lesson: 'Significance depends on the sample size. Report the size of the effect.' },
      { claim: 'A result that is not significant shows there is no effect.', breaks: S`With $d = 0.5$ and $20$ per group, the test is not significant about $65\%$ of the time although the effect is real.`, lesson: 'A weak study often misses. Look at the confidence interval.' }
    ]
  }, { after: 'experiments-causality' });
})();
