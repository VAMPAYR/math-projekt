/* Deeper practice for probability-statistics. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Compact item builders. */
  const F = (difficulty, question, accept, tolerance, verify, hint, explanation) =>
    ({ difficulty, question, accept: [].concat(accept), tolerance, verify, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const place = (right, wrongs, at) => {
    const options = wrongs.map(w => w[0]);
    options.splice(at, 0, right);
    const wrongExplanations = {};
    wrongs.forEach((w, i) => { wrongExplanations[i < at ? i : i + 1] = w[1]; });
    return { options, correctIndex: at, wrongExplanations };
  };
  const M = (difficulty, question, right, wrongs, at, hint, correctExplanation) =>
    Object.assign({ difficulty, question, hint: `<p>${hint}</p>`, correctExplanation }, place(right, wrongs, at));
  const Y = (difficulty, scenario, right, wrongs, at, explanation) =>
    Object.assign({ difficulty, scenario, explanation }, place(right, wrongs, at));
  const P = (question, accept, tolerance, verify, explanation) =>
    ({ question, accept: [].concat(accept), tolerance, verify, placeholder: 'Number', explanation });
  const MP = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const K = (type, front, back) => ({ type, front, back });
  const H = (check, detail) => ({ check, detail });
  const X = (claim, breaks, lesson) => ({ claim, breaks, lesson });

  /* Checks by direct computation on the data and by exact summation. */
  const sum = a => a.reduce((s, x) => s + x, 0);
  const mean = a => sum(a) / a.length;
  const median = a => {
    const s = a.slice().sort((x, y) => x - y), m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const svar = a => sum(a.map(x => (x - mean(a)) ** 2)) / (a.length - 1);
  const expand = pairs => [].concat(...pairs.map(([x, f]) => Array(f).fill(x)));
  const slope = (x, y) => sum(x.map((v, i) => (v - mean(x)) * (y[i] - mean(y)))) / sum(x.map(v => (v - mean(x)) ** 2));
  const corr = (x, y) => slope(x, y) * Math.sqrt(svar(x) / svar(y));
  /* Standard normal upper tail by midpoint quadrature. */
  const tail = z => {
    const n = 20000, h = (10 - z) / n;
    let s = 0;
    for (let i = 0; i < n; i++) s += Math.exp(-((z + (i + 0.5) * h) ** 2) / 2);
    return s * h / Math.sqrt(2 * Math.PI);
  };
  const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return Math.round(c); };

  window.DeepenContent.add('probability-statistics', {
    'counting-probability': {
      freeResponse: [
        F('hard', S`A lock accepts a 4-digit code using digits $0$ to $9$. How many codes contain at least one repeated digit?`,
          4960, 1e-6, () => { let n = 0; for (let c = 0; c < 10000; c++) if (new Set(String(c).padStart(4, '0')).size < 4) n++; return n; },
          S`Count the complement: codes with four different digits.`,
          S`$10^4 - 10 \cdot 9 \cdot 8 \cdot 7 = 10000 - 5040 = 4960$.`)
      ],
      strategySelect: [
        Y('medium', S`You want the probability that at least two of $30$ people share a birthday. What is the best plan?`,
          S`Compute the chance that all birthdays differ, then subtract from $1$`,
          [[S`Multiply $30$ by $\frac{1}{365}$`, S`That ignores that there are $435$ pairs and that they overlap.`],
            [S`Add the probabilities of exactly two, exactly three, and so on`, S`It works in principle but has a great many cases.`],
            [S`Use $\frac{30}{365}$`, S`That is closer to the chance that someone shares one particular date.`]], 1,
          S`The complement is a single product of $30$ factors.`)
      ],
      flashCards: [
        K('distinguish', S`Permutation or combination: what decides?`, S`Whether order matters. Arrangements use permutations, selections use combinations.`),
        K('apply', S`State the inclusion-exclusion rule for two events.`, S`$P(A \cup B) = P(A) + P(B) - P(A \cap B)$.`),
        K('recognize', S`Which wording suggests the complement rule?`, S`"At least one". Compute the chance of none and subtract from $1$.`)
      ],
      verificationHabits: [
        H('Special value', S`Test your formula on a tiny case that you can list.`),
        H('Order of magnitude', S`A count cannot exceed the number of all arrangements.`),
        H('Normalization', S`A probability lies between $0$ and $1$, and complements add to $1$.`),
        H('Symmetry', S`$\binom{n}{k} = \binom{n}{n-k}$.`)
      ],
      counterexamples: [
        X(S`$P(A \cup B) = P(A) + P(B)$.`, S`For one die, "even" and "greater than 3" each have probability $\frac{1}{2}$, but their union is $\{2,4,5,6\}$ with probability $\frac{2}{3}$.`, S`Addition needs mutually exclusive events.`),
        X(S`All outcomes of two dice sums are equally likely.`, S`A sum of $2$ has probability $\frac{1}{36}$ and a sum of $7$ has $\frac{6}{36}$.`, S`Count equally likely ordered pairs.`)
      ]
    },
    'random-variables': {
      freeResponse: [
        F('hard', S`A game costs USD $3$. You roll a fair die and receive USD equal to the square of the roll divided by $4$. What is your expected net gain in USD, to 2 decimals?`,
          0.79, 6e-3, () => mean([1, 2, 3, 4, 5, 6].map(k => k * k / 4 - 3)),
          S`Average the payout first, then subtract the price.`,
          S`$E[X^2] = \frac{91}{6}$, so the gain is $\frac{91}{24} - 3 \approx 0.79$. Using $(E[X])^2$ gives the wrong value.`)
      ],
      strategySelect: [
        Y('medium', S`A machine makes parts that are each defective with probability $0.02$, independently. You want the chance of at most one defect in $50$. Which method is right?`,
          S`Add the binomial probabilities for $0$ and $1$ defects`,
          [[S`Multiply $50 \times 0.02$`, S`That is the expected number of defects, not a probability.`],
            [S`Use a normal approximation with mean $1$`, S`With so few expected defects the normal shape is poor.`],
            [S`Use $1 - 0.98^{50}$`, S`That is the chance of at least one defect.`]], 3,
          S`$0.98^{50} + 50 (0.02)(0.98^{49}) \approx 0.736$.`)
      ],
      flashCards: [
        K('define', S`What is the variance of $X$?`, S`$E[(X - \mu)^2] = E[X^2] - \mu^2$.`),
        K('apply', S`How do mean and variance change under $aX + b$?`, S`The mean becomes $a\mu + b$. The variance becomes $a^2\sigma^2$.`),
        K('why', S`Why is $E[X + Y] = E[X] + E[Y]$ even for dependent variables?`, S`Expectation is a weighted sum, and sums can be split regardless of dependence.`)
      ],
      verificationHabits: [
        H('Normalization', S`Probabilities of a distribution must add to $1$.`),
        H('Sign', S`A variance cannot be negative.`),
        H('Order of magnitude', S`The mean lies between the smallest and largest value.`),
        H('Dimensions', S`Variance carries squared units; standard deviation carries the unit of $X$.`)
      ],
      counterexamples: [
        X(S`$\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y)$ for any $X$ and $Y$.`, S`With $Y = -X$ and $\text{Var}(X) = 1$, the sum is $0$ and its variance is $0$, not $2$.`, S`Additivity needs zero covariance.`),
        X(S`A fair coin is due for tails after five heads.`, S`Independent tosses give tails probability $\frac{1}{2}$ on the sixth toss, whatever came before.`, S`Past outcomes of independent trials do not change the next one.`)
      ]
    },
    'descriptive-statistics': {
      exercises: [
        M('medium', S`A box plot shows minimum $10$, $Q_1 = 20$, median $24$, $Q_3 = 40$, maximum $45$. What fraction of the data lies above $40$?`,
          S`About one quarter`,
          [[S`About one half`, S`Half lies above the median, $24$.`],
            [S`About one ninth, because $40$ to $45$ is a short piece`, S`A box plot shows positions of quarters; length on the axis is spread, not count.`],
            [S`None`, S`$40$ is the third quartile, and the maximum is higher.`]], 2,
          S`$Q_3$ cuts off the top quarter.`, S`Each of the four sections holds about $25$% of the data.`)
      ],
      freeResponse: [
        F('easy', S`A dot plot of pets per home shows: $0$ pets, 3 dots; $1$ pet, 5 dots; $2$ pets, 2 dots. Find the mean number of pets.`,
          0.9, 1e-6, () => mean(expand([[0, 3], [1, 5], [2, 2]])),
          S`Each dot is one home.`, S`$\frac{0 \cdot 3 + 1 \cdot 5 + 2 \cdot 2}{10} = 0.9$.`),
        F('easy', S`A stem-and-leaf plot shows $2 \,|\, 1\,4\,7$, then $3 \,|\, 0\,5$, then $4 \,|\, 2$, where $2|1$ means $21$. Find the median.`,
          28.5, 1e-6, () => median([21, 24, 27, 30, 35, 42]),
          S`Read the leaves in order.`, S`The middle values are $27$ and $30$, so the median is $28.5$.`),
        F('medium', S`A histogram has bars for $0$ to $10$ (frequency 4), $10$ to $20$ (10), $20$ to $30$ (6). What percent of the values are $10$ or more, if each bin includes its left edge?`,
          80, 1e-6, () => 100 * (10 + 6) / (4 + 10 + 6),
          S`Add the frequencies of the bins from $10$ up.`, S`$16$ of $20$ values, or $80$%.`),
        F('medium', S`Eight quiz scores have mean $71$. A ninth score raises the mean to $73$. What is the ninth score?`,
          89, 1e-6, () => 73 * 9 - 71 * 8,
          S`Compare totals.`, S`$657 - 568 = 89$.`),
        F('medium', S`Find the sample standard deviation of $4, 8, 6, 5, 7$, to 3 decimals.`,
          1.581, 6e-4, () => Math.sqrt(svar([4, 8, 6, 5, 7])),
          S`Divide the sum of squared deviations by $n - 1$.`, S`The sum is $10$, so $s = \sqrt{2.5} \approx 1.581$.`),
        F('hard', S`Class A has 20 students with mean $60$. Class B has 30 students with mean $75$. Find the mean of all 50.`,
          69, 1e-6, () => mean(expand([[60, 20], [75, 30]])),
          S`Weight each mean by its class size.`, S`$\frac{1200 + 2250}{50} = 69$, not $67.5$.`),
        F('hard', S`Temperatures in Celsius have mean $20$ and standard deviation $5$. Find the standard deviation in Fahrenheit, where $F = 1.8C + 32$.`,
          9, 1e-6, () => { const c = [15, 20, 25], f = c.map(x => 1.8 * x + 32); return Math.sqrt(svar(f)); },
          S`Does adding a constant change spread?`, S`Only the factor $1.8$ matters: $1.8 \times 5 = 9$.`)
      ],
      multiPart: [
        MP('hard', S`Delivery times in minutes: $12, 15, 15, 18, 20, 22, 24, 26, 60$.`, [
          P(S`Find the median.`, 20, 1e-6, () => median([12, 15, 15, 18, 20, 22, 24, 26, 60]), S`The fifth of nine values is $20$.`),
          P(S`With $Q_1 = 15$ and $Q_3 = 25$, find the upper fence $Q_3 + 1.5 \times \text{IQR}$.`, 40, 1e-6, () => 25 + 1.5 * (median([22, 24, 26, 60]) - median([12, 15, 15, 18])), S`$25 + 15 = 40$, so $60$ is flagged.`),
          P(S`Find the mean, to 2 decimals.`, 23.56, 6e-3, () => mean([12, 15, 15, 18, 20, 22, 24, 26, 60]), S`$212/9 \approx 23.56$.`),
          P(S`Check: find the mean with $60$ removed.`, 19, 1e-6, () => mean([12, 15, 15, 18, 20, 22, 24, 26]), S`$152/8 = 19$. One value moved the mean by more than $4$ minutes.`)
        ], S`You summarized the data and measured how much one value matters.`)
      ],
      strategySelect: [
        Y('medium', S`You want to show how the heights of $500$ plants are distributed. Which display fits?`,
          S`A histogram`,
          [[S`A pie chart of each plant`, S`Five hundred slices cannot be read.`],
            [S`A line graph in the order measured`, S`Measurement order is not a variable of interest.`],
            [S`A scatter plot`, S`A scatter plot needs two variables.`]], 0,
          S`A histogram shows the shape of one numerical variable.`)
      ],
      flashCards: [
        K('recognize', S`In a right-skewed distribution, how do mean and median usually compare?`, S`The long right tail usually pulls the mean above the median. Check the data, since exceptions exist.`),
        K('apply', S`What do the box and whiskers of a box plot mark?`, S`The box runs from $Q_1$ to $Q_3$ with a line at the median. Whiskers reach toward the extremes.`),
        K('distinguish', S`Bar chart and histogram: what is the difference?`, S`A bar chart compares categories. A histogram groups a numerical scale into touching bins.`)
      ],
      verificationHabits: [
        H('Order of magnitude', S`The mean and median lie between the minimum and maximum.`),
        H('Sign', S`A standard deviation is zero or positive.`),
        H('Dimensions', S`Variance has squared units; report the standard deviation in data units.`),
        H('Failure condition', S`Read the axis scale and whether it starts at zero before comparing bar heights.`)
      ],
      counterexamples: [
        X(S`Two data sets with the same mean and standard deviation look alike.`, S`$\{-1,-1,1,1\}$ and $\{-\sqrt2, 0, 0, \sqrt2\}$ both have mean $0$ and the same variance, with different shapes.`, S`Plot the data.`),
        X(S`The mean is always a typical value.`, S`Incomes $20, 20, 20, 940$ (thousand) have mean $250$, far from every value.`, S`Use the median for skewed data.`)
      ]
    },
    'conditional-probability-bayes': {
      exercises: [
        M('easy', S`A bag holds $3$ red and $2$ blue balls. Two are drawn without replacement. Given the first was red, what is the chance the second is red?`,
          S`$\frac{1}{2}$`,
          [[S`$\frac{3}{5}$`, S`That ignores that a red ball has left the bag.`],
            [S`$\frac{2}{5}$`, S`Count the remaining balls: $4$, with $2$ red.`],
            [S`$\frac{3}{10}$`, S`That is the chance that both are red.`]], 3,
          S`Update the bag.`, S`Two red remain among four.`),
        M('medium', S`If $A$ and $B$ are independent with $P(B) > 0$, what is $P(A \mid B)$?`,
          S`$P(A)$`,
          [[S`$P(B)$`, S`Conditioning on $B$ asks about $A$.`],
            [S`$0$`, S`That holds for mutually exclusive events.`],
            [S`$P(A)P(B)$`, S`That is $P(A \cap B)$ before dividing by $P(B)$.`]], 0,
          S`Divide $P(A \cap B)$ by $P(B)$.`, S`$\frac{P(A)P(B)}{P(B)} = P(A)$.`),
        M('hard', S`A court hears that a match has probability $\frac{1}{10000}$ for a random innocent person. What does this number describe?`,
          S`$P(\text{match} \mid \text{innocent})$`,
          [[S`$P(\text{innocent} \mid \text{match})$`, S`That reverses the condition and needs the number of possible sources.`],
            [S`$P(\text{guilty})$`, S`A match rate alone says nothing about the prior.`],
            [S`$P(\text{innocent} \cap \text{match})$`, S`That would include the chance of being innocent.`]], 1,
          S`Which fact was assumed when computing the rate?`, S`The rate is computed assuming the person is innocent.`)
      ],
      freeResponse: [
        F('easy', S`Of $200$ people, $80$ cycle, and $20$ of the cyclists also run. Find $P(\text{runs} \mid \text{cycles})$.`,
          0.25, 1e-6, () => 20 / 80, S`Restrict to the cyclists.`, S`$20/80 = 0.25$.`),
        F('easy', S`Two cards are drawn without replacement from a standard 52-card deck. Find the probability that both are hearts, to 4 decimals.`,
          0.0588, 6e-5, () => choose(13, 2) / choose(52, 2), S`Multiply the first chance by the conditional chance.`, S`$\frac{13}{52} \cdot \frac{12}{51} \approx 0.0588$.`),
        F('medium', S`Machine A makes $60$% of parts with $2$% defects. Machine B makes $40$% with $5$% defects. Find the overall defect probability.`,
          0.032, 1e-6, () => 0.6 * 0.02 + 0.4 * 0.05, S`Add the two routes to a defect.`, S`$0.012 + 0.020 = 0.032$.`),
        F('medium', S`Machine A makes $60$% of parts with $2$% defects. Machine B makes $40$% with $5$% defects. A part turns out to be defective. Find the probability that it came from B.`,
          0.625, 1e-6, () => { let b = 0, d = 0; for (let i = 0; i < 1000; i++) { const isB = i >= 600; const bad = isB ? i < 620 : i < 12; if (bad) { d++; if (isB) b++; } } return b / d; },
          S`Divide the B route by the total.`, S`$0.020/0.032 = 0.625$.`),
        F('medium', S`A family has two children, each equally likely to be a boy or girl, independently. Given at least one is a girl, find the probability that both are girls. Give a fraction or 4 decimals.`,
          [0.3333, '1/3'], 6e-5, () => { const all = ['BB', 'BG', 'GB', 'GG'].filter(s => s.includes('G')); return all.filter(s => s === 'GG').length / all.length; },
          S`List the outcomes consistent with the condition.`, S`One of three: BG, GB, GG.`),
        F('hard', S`A test has sensitivity $0.99$ and specificity $0.95$. The condition affects $1$ in $500$. Find $P(\text{condition} \mid +)$, to 4 decimals.`,
          0.0382, 6e-5, () => (500000 * 0.002 * 0.99) / (500000 * 0.002 * 0.99 + 500000 * 0.998 * 0.05), S`Imagine $500{,}000$ people.`, S`$990$ true positives and $24{,}950$ false positives give $990/25940 \approx 0.0382$.`),
        F('hard', S`A condition affects $1$ in $500$. A test has sensitivity $0.99$ and specificity $0.95$. A randomly chosen person tests positive twice, and the two results are independent given the true status. Find the probability that the person has the condition, to 3 decimals.`,
          0.440, 6e-4, () => 0.002 * 0.99 ** 2 / (0.002 * 0.99 ** 2 + 0.998 * 0.05 ** 2), S`Use the probability after the first positive as the starting probability for the second.`, S`$\frac{0.00196}{0.00196 + 0.00250} \approx 0.440$.`),
        F('hard', S`Three boxes hold coins: one has two gold, one has two silver, one has one of each. You pick a box at random, then draw one of its two coins at random. The coin is gold. Find the probability that the other coin in that box is gold. Give a fraction or 4 decimals.`,
          [0.6667, '2/3'], 6e-5, () => { const coins = [['G', 'G'], ['S', 'S'], ['G', 'S']]; let gold = 0, both = 0; coins.forEach(box => box.forEach((c, i) => { if (c === 'G') { gold++; if (box[1 - i] === 'G') both++; } })); return both / gold; },
          S`Count gold coins, not boxes.`, S`Of the three gold coins, two sit beside gold.`),
        F('hard', S`A spam filter sees that $30$% of mail is spam. A word appears in $40$% of spam and $2$% of other mail. Find $P(\text{spam} \mid \text{word})$, to 3 decimals.`,
          0.896, 6e-4, () => 120 / (120 + 14), S`Picture $1000$ messages.`, S`$120$ spam and $14$ other messages contain the word, giving $120/134 \approx 0.896$.`)
      ],
      multiPart: [
        MP('hard', S`A factory screen flags $90$% of faulty boards and $8$% of good boards. $5$% of boards are faulty.`, [
          P(S`Find $P(\text{flag})$.`, 0.121, 1e-6, () => 0.05 * 0.9 + 0.95 * 0.08, S`$0.045 + 0.076 = 0.121$.`),
          P(S`Find $P(\text{faulty} \mid \text{flag})$, to 4 decimals.`, 0.3719, 6e-5, () => 45 / 121, S`$0.045/0.121 \approx 0.3719$.`),
          P(S`Find $P(\text{faulty} \mid \text{no flag})$, to 4 decimals.`, 0.0057, 6e-5, () => 5 / 879, S`$0.005/0.879 \approx 0.0057$.`),
          P(S`Check: average the two answers with weights $P(\text{flag})$ and $P(\text{no flag})$.`, 0.05, 1e-6, () => 0.121 * (45 / 121) + 0.879 * (5 / 879), S`It returns the prior $0.05$, as total probability requires.`)
        ], S`You reversed the condition and checked it against the prior.`)
      ],
      strategySelect: [
        Y('hard', S`Which tool finds $P(\text{at least one success})$ in $5$ independent trials with success chance $0.2$?`,
          S`$1 - 0.8^5$`,
          [[S`Bayes' theorem`, S`No condition needs reversing.`],
            [S`$5 \times 0.2$`, S`This adds overlapping events and reaches $1$.`],
            [S`$0.2^5$`, S`That is the chance that all five succeed.`]], 2,
          S`Independence lets you multiply the failure chances.`)
      ],
      flashCards: [
        K('define', S`State the law of total probability.`, S`If $B_1, \ldots, B_n$ partition the sample space, $P(A) = \sum P(A \mid B_i)P(B_i)$.`),
        K('apply', S`How do natural frequencies help with Bayes problems?`, S`Count people in a large imagined group, then take true positives over all positives.`),
        K('recognize', S`What error is called neglecting the base rate?`, S`Judging $P(\text{condition} \mid +)$ from test accuracy alone and ignoring how rare the condition is.`)
      ],
      verificationHabits: [
        H('Limiting case', S`A perfect test must give a posterior of $1$. A useless test must return the prior.`),
        H('Normalization', S`Posteriors over all hypotheses add to $1$.`),
        H('Special value', S`Redo the problem with a table of counts.`),
        H('Failure condition', S`State the independence assumption when combining tests.`)
      ],
      counterexamples: [
        X(S`$P(A \mid B) = P(B \mid A)$.`, S`Among dice rolls, $P(\text{even} \mid \text{roll is } 2) = 1$, but $P(\text{roll is } 2 \mid \text{even}) = \frac{1}{3}$.`, S`The two differ unless $P(A) = P(B)$ or the joint chance is $0$.`),
        X(S`Pairwise independent events are mutually independent.`, S`Toss two fair coins: "first heads", "second heads", "they match" are pairwise independent, yet all three occur with probability $\frac{1}{4}$, not $\frac{1}{8}$.`, S`Mutual independence also constrains every larger group.`)
      ]
    },
    'sampling-inference': {
      exercises: [
        M('easy', S`Which sample best supports a claim about all students at a school?`,
          S`A simple random sample from the full enrolment list`,
          [[S`The students in the library at noon`, S`Location filters who can be chosen.`],
            [S`Volunteers who answer an online poll`, S`Self-selection favors strong opinions.`],
            [S`One large class`, S`A single class shares a timetable and year.`]], 1,
          S`Every student should have a known chance.`, S`Random selection guards against systematic bias.`),
        M('medium', S`A $95$% interval for a mean is $(48, 52)$. Which reading is correct?`,
          S`The method that produced it captures the true mean in $95$% of repeated samples`,
          [[S`$95$% of the data lie in $(48, 52)$`, S`The interval describes the mean, not individual values.`],
            [S`The next sample mean falls in it with probability $95$%`, S`That is a different quantity with a wider spread.`],
            [S`The true mean moves within it $95$% of the time`, S`The true mean is fixed.`]], 2,
          S`What is random in the procedure?`, S`The interval varies from sample to sample.`),
        M('hard', S`A study finds $p = 0.03$. What does this mean?`,
          S`If the null hypothesis held, data this extreme or more would occur with probability $0.03$`,
          [[S`The null hypothesis has probability $0.03$`, S`A p-value is computed assuming the null.`],
            [S`The effect is large`, S`A tiny effect can give a small p-value with a large sample.`],
            [S`The result will replicate $97$% of the time`, S`Replication chance depends on the true effect and design.`]], 3,
          S`Which assumption comes first?`, S`It measures how unusual the data are under the null.`)
      ],
      freeResponse: [
        F('easy', S`A population has $\sigma = 12$. Find the standard error of the mean for $n = 36$.`,
          2, 1e-6, () => 12 / Math.sqrt(36), S`$\sigma/\sqrt{n}$.`, S`$12/6 = 2$.`),
        F('easy', S`A poll of $400$ people finds $240$ in favor. Find the sample proportion.`,
          0.6, 1e-6, () => 240 / 400, S`Divide.`, S`$0.6$.`),
        F('medium', S`In a poll of $400$ people, $240$ are in favor. Find the $95$% margin of error $1.96\sqrt{\hat p(1-\hat p)/n}$, to 4 decimals.`,
          0.0480, 6e-5, () => 1.96 * Math.sqrt(0.6 * 0.4 / 400), S`Use $\hat p = 0.6$.`, S`$1.96 \times 0.02449 \approx 0.0480$.`),
        F('medium', S`A sample of $64$ bottles has mean $498$ ml; $\sigma = 8$ ml is known. Find the $z$ statistic for $H_0: \mu = 500$.`,
          -2, 1e-6, () => (498 - 500) / (8 / Math.sqrt(64)), S`Standardize with the standard error.`, S`$-2/1 = -2$.`),
        F('medium', S`A test statistic that is standard normal under the null hypothesis comes out as $z = -2$. Find the two-sided p-value, to 4 decimals.`,
          0.0455, 6e-5, () => 2 * tail(2), S`Double one tail of the standard normal.`, S`$2 \times 0.02275 = 0.0455$.`),
        F('hard', S`You want a $95$% margin of error of at most $0.03$ for a proportion, using the worst case $p = 0.5$. What is the smallest sample size?`,
          1068, 1e-6, () => { let n = 1; while (1.96 * Math.sqrt(0.25 / n) > 0.03) n++; return n; }, S`Solve for $n$ and round up.`, S`$n \ge (1.96 \cdot 0.5/0.03)^2 \approx 1067.1$, so $1068$.`),
        F('hard', S`Weights have $\mu = 70$ kg and $\sigma = 15$ kg. Find the probability that the mean of $100$ random people exceeds $73$ kg, to 4 decimals.`,
          0.0228, 6e-5, () => tail(2), S`Use the sampling distribution of the mean.`, S`The standard error is $1.5$, so $z = 2$.`),
        F('hard', S`You run $20$ independent tests of true null hypotheses at level $0.05$. Find the probability of at least one false rejection, to 4 decimals.`,
          0.6415, 6e-5, () => 1 - Array(20).fill(0.95).reduce((a, b) => a * b, 1), S`Use the complement.`, S`$1 - 0.95^{20} \approx 0.6415$.`),
        F('hard', S`A sample mean has standard error $5$. You collect $25$ times as much data from the same population. Find the new standard error.`,
          1, 1e-6, () => 5 / Math.sqrt(25), S`Spread shrinks with $\sqrt{n}$.`, S`$5/5 = 1$.`)
      ],
      multiPart: [
        MP('hard', S`A coin lands heads $60$ times in $100$ tosses. Test $H_0: p = 0.5$.`, [
          P(S`Find the standard error under $H_0$.`, 0.05, 1e-6, () => Math.sqrt(0.5 * 0.5 / 100), S`Use the null value of $p$.`),
          P(S`Find $z$.`, 2, 1e-6, () => (0.6 - 0.5) / Math.sqrt(0.25 / 100), S`$0.1/0.05 = 2$.`),
          P(S`Find the exact two-sided binomial p-value $P(X \ge 60) + P(X \le 40)$, to 4 decimals.`, 0.0569, 6e-5, () => { let s = 0; for (let k = 0; k <= 100; k++) if (k >= 60 || k <= 40) s += choose(100, k) * 0.5 ** 100; return s; }, S`The exact value is about $0.0569$.`),
          P(S`Check: find the normal approximation with continuity correction, using $z = 1.9$, to 4 decimals.`, 0.0574, 6e-5, () => 2 * tail(1.9), S`$0.0574$ is close to the exact value. Without the correction, $0.0455$ crosses the $0.05$ line.`)
        ], S`You saw how an approximation can change a borderline decision.`)
      ],
      strategySelect: [
        Y('medium', S`A website offers two layouts and wants to know which one causes more sign-ups. What is the best design?`,
          S`Randomly assign visitors to layouts during the same period`,
          [[S`Show layout A this month and B next month`, S`Season and traffic changes mix with the layout effect.`],
            [S`Let visitors choose a layout`, S`Those who choose may differ in ways that affect sign-ups.`],
            [S`Ask staff which they prefer`, S`Opinion does not measure behavior.`]], 0,
          S`Random assignment balances other causes on average.`)
      ],
      flashCards: [
        K('define', S`What is a sampling distribution?`, S`The distribution of a statistic over repeated samples of the same size.`),
        K('distinguish', S`Standard deviation and standard error: what differs?`, S`The first describes spread of individual values. The second describes spread of an estimate.`),
        K('why', S`Why does a larger sample not fix a biased method?`, S`It reduces random spread around the wrong target.`)
      ],
      verificationHabits: [
        H('Order of magnitude', S`Standard error must be smaller than $\sigma$ for $n > 1$.`),
        H('Domain', S`Check that proportions and interval ends stay between $0$ and $1$.`),
        H('Failure condition', S`Confirm random sampling, independence, and enough successes and failures before a normal method.`),
        H('Limiting case', S`As $n$ grows, the interval should shrink toward the estimate.`)
      ],
      counterexamples: [
        X(S`A non-significant result proves no effect.`, S`Five tosses with four heads give two-sided $p = 0.375$, yet the coin may favor heads strongly.`, S`Small samples have low power.`),
        X(S`The central limit theorem applies to every population.`, S`The Cauchy distribution has no mean, and averages of its samples are as spread as one draw.`, S`The theorem needs a finite variance.`)
      ]
    },
    'correlation-regression': {
      exercises: [
        M('easy', S`What does the slope in $\hat y = 12 + 2.5x$ say, where $x$ is hours studied and $y$ is score?`,
          S`Each extra hour is associated with $2.5$ more predicted points`,
          [[S`Studying causes exactly $2.5$ more points`, S`Regression on observed data shows association, and individuals vary.`],
            [S`The score with no study is $2.5$`, S`That is the intercept, $12$.`],
            [S`The correlation is $2.5$`, S`A correlation lies between $-1$ and $1$.`]], 2,
          S`Change $x$ by one.`, S`The slope is the change in predicted value per unit of $x$.`),
        M('medium', S`If every $y$ value is multiplied by $10$, what happens to $r$ and to the slope?`,
          S`$r$ stays the same and the slope is multiplied by $10$`,
          [[S`Both are multiplied by $10$`, S`$r$ has no units and ignores a positive rescaling.`],
            [S`Both stay the same`, S`The slope is measured in units of $y$ per unit of $x$.`],
            [S`$r$ is multiplied by $10$ and the slope stays`, S`$r$ cannot exceed $1$.`]], 3,
          S`Which quantity has units?`, S`Scaling changes units of the slope only.`),
        M('hard', S`A residual plot shows a clear U shape. What does it suggest?`,
          S`A straight line misses curvature in the relationship`,
          [[S`The fit is good because residuals average zero`, S`Least squares residuals average zero even for a bad model.`],
            [S`The correlation must be negative`, S`The shape of residuals says nothing about the sign of $r$.`],
            [S`The data contain no relationship`, S`A U shape is a strong relationship of another form.`]], 0,
          S`Good residuals look patternless.`, S`Structure left in the residuals is structure the model missed.`)
      ],
      freeResponse: [
        F('easy', S`A line fitted to predict $y$ from $x$ is $\hat y = 40 - 3x$. At which $x$ does it predict $22$?`, 6, 1e-6, () => (40 - 22) / 3, S`Set $\hat y = 22$ and solve.`, S`$3x = 18$, so $x = 6$.`),
        F('easy', S`At one data point the line predicts $y = 21$ and the residual is $-3$. Find the observed $y$.`, 18, 1e-6, () => 21 + (-3), S`Residual means observed minus predicted.`, S`$21 - 3 = 18$. A negative residual means the point lies below the line.`),
        F('medium', S`Find the least squares slope for the points $(1,2), (2,3), (3,5), (4,6)$.`, 1.4, 1e-6, () => slope([1, 2, 3, 4], [2, 3, 5, 6]), S`Use deviations from the means.`, S`$S_{xy} = 7$ and $S_{xx} = 5$, so $b = 1.4$.`),
        F('medium', S`The least squares line for $(1,2), (2,3), (3,5), (4,6)$ has slope $1.4$. Find its intercept.`, 0.5, 1e-6, () => mean([2, 3, 5, 6]) - slope([1, 2, 3, 4], [2, 3, 5, 6]) * 2.5, S`The line passes through $(\bar x, \bar y)$.`, S`$4 - 1.4 \cdot 2.5 = 0.5$.`),
        F('medium', S`Find the correlation $r$ for the points $(1,2), (2,3), (3,5), (4,6)$, to 4 decimals.`, 0.9899, 6e-5, () => corr([1, 2, 3, 4], [2, 3, 5, 6]), S`Divide $S_{xy}$ by $\sqrt{S_{xx}S_{yy}}$.`, S`$\frac{7}{\sqrt{5 \cdot 10}} \approx 0.9899$.`),
        F('hard', S`A data set has $\bar x = 10$, $s_x = 2$, $\bar y = 50$, $s_y = 8$, $r = 0.75$. Predict $y$ at $x = 13$.`, 59, 1e-6, () => 50 + 0.75 * (8 / 2) * (13 - 10), S`The slope is $r s_y/s_x$.`, S`The slope is $3$, so $\hat y = 59$.`),
        F('hard', S`With $r = -0.6$, what fraction of the variation in $y$ does the line explain?`, 0.36, 1e-6, () => (-0.6) ** 2, S`Square the correlation.`, S`$r^2 = 0.36$. The sign gives direction only.`),
        F('hard', S`A parent's height is $2$ standard deviations above average and $r = 0.5$. How many standard deviations above average is the predicted child height?`, 1, 1e-6, () => 0.5 * 2, S`Predictions in standard units are $r z_x$.`, S`$1$. Predictions move toward the mean.`),
        F('hard', S`For the points $(-2,4), (-1,1), (0,0), (1,1), (2,4)$, find $r$.`, 0, 1e-6, () => corr([-2, -1, 0, 1, 2], [4, 1, 0, 1, 4]), S`Plot them first.`, S`$r = 0$, although $y = x^2$ exactly. Correlation measures linear association.`)
      ],
      multiPart: [
        MP('hard', S`Fit a line to $(0,1), (1,3), (2,4), (3,8)$.`, [
          P(S`Find the slope.`, 2.2, 1e-6, () => slope([0, 1, 2, 3], [1, 3, 4, 8]), S`$S_{xy} = 11$, $S_{xx} = 5$.`),
          P(S`Find the intercept.`, 0.7, 1e-6, () => 4 - slope([0, 1, 2, 3], [1, 3, 4, 8]) * 1.5, S`$4 - 3.3 = 0.7$.`),
          P(S`Find the sum of squared residuals.`, 1.8, 1e-6, () => sum([1, 3, 4, 8].map((y, x) => (y - 0.7 - 2.2 * x) ** 2)), S`Residuals are $0.3, 0.1, -1.1, 0.7$.`),
          P(S`Check: what do the residuals add to?`, 0, 1e-6, () => sum([1, 3, 4, 8].map((y, x) => y - 0.7 - 2.2 * x)), S`Zero, as for any least squares line with an intercept.`)
        ], S`You fitted a line and verified its residuals.`)
      ],
      strategySelect: [
        Y('hard', S`A town's ice cream sales and drowning counts have $r = 0.9$. What should you do before claiming a cause?`,
          S`Look for a common cause such as hot weather and compare within similar temperatures`,
          [[S`Ban ice cream to reduce drownings`, S`Association alone does not show that changing one changes the other.`],
            [S`Collect more months and keep the same analysis`, S`More data sharpens the same confounded association.`],
            [S`Swap the axes`, S`$r$ is symmetric and says nothing about direction.`]], 1,
          S`Temperature plausibly raises both swimming and ice cream sales.`)
      ],
      flashCards: [
        K('define', S`What does least squares minimize?`, S`The sum of squared vertical residuals.`),
        K('apply', S`Why is predicting far outside the data range risky?`, S`The linear pattern was observed only inside that range.`),
        K('recognize', S`How can one point distort a regression?`, S`A point far out in $x$ can pull the line toward itself and change the slope and $r$ sharply.`)
      ],
      verificationHabits: [
        H('Sign', S`The slope and $r$ have the same sign.`),
        H('Special value', S`The fitted line passes through $(\bar x, \bar y)$.`),
        H('Dimensions', S`The slope carries units of $y$ per unit of $x$. $r$ carries none.`),
        H('Order of magnitude', S`$r$ stays in $[-1, 1]$. A value outside it signals an error.`)
      ],
      counterexamples: [
        X(S`A correlation near $1$ means the slope is near $1$.`, S`$y = 100x$ has $r = 1$ and slope $100$.`, S`$r$ measures tightness, the slope measures steepness.`),
        X(S`A high $r$ shows that a line is the right model.`, S`For $y = x^2$ at $x = 1, \ldots, 10$, $r \approx 0.97$ while the residuals curve plainly.`, S`Inspect the residual plot.`)
      ]
    }
  });
})();
