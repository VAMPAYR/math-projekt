/* Topics for the course statistics-2: multiple regression, logistic regression, and Bayesian inference. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;
  const COURSE = 'statistics-2';
  const PRIOR = 'probability-statistics';

  /* ---- Item builders ---- */
  const ref = (moduleId, topicId, note) => ({ moduleId, topicId, note });
  const choice = (difficulty, question, options, correctIndex, hint, correctExplanation, wrongExplanations) =>
    ({ difficulty, question, options, correctIndex, hint, correctExplanation, wrongExplanations });
  const typed = (difficulty, question, answer, verify, hint, explanation, tolerance) =>
    Object.assign({ difficulty, question, accept: [answer], verify, placeholder: 'Number', hint, explanation }, tolerance ? { tolerance } : {});
  const part = (question, answer, verify, explanation, tolerance) =>
    Object.assign({ question, accept: [answer], verify, placeholder: 'Number', explanation }, tolerance ? { tolerance } : {});
  const strategy = (difficulty, scenario, options, correctIndex, explanation, wrongExplanations) =>
    ({ difficulty, scenario, options, correctIndex, explanation, wrongExplanations });
  const given = text => ({ given: text });
  const blank = (prompt, answer, explanation, wrongHint, tolerance) =>
    Object.assign({ prompt, accept: [answer], explanation, wrongHint }, tolerance ? { tolerance } : {});
  const steps = (...contents) => contents.map(content => ({ content }));
  const card = (type, front, back) => ({ type, front, back });
  const formal = (term, symbol, definition) => ({ term, symbol, definition });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });
  const step = (title, content, why) => ({ title, content, why });
  const note = (title, content) => ({ title, content });

  /* ---- Arithmetic for verify ---- */
  const sum = values => values.reduce((a, b) => a + b, 0);
  /* Least squares by solving the normal equations. Each row holds the predictors; an intercept is added. */
  const leastSquares = (rows, ys) => {
    const X = rows.map(row => [1, ...row]);
    const m = X[0].map((_, i) => [...X[0].map((__, j) => sum(X.map(r => r[i] * r[j]))), sum(X.map((r, k) => r[i] * ys[k]))]);
    for (let i = 0; i < m.length; i++) {
      for (let r = 0; r < m.length; r++) {
        if (r === i) continue;
        const f = m[r][i] / m[i][i];
        m[r] = m[r].map((v, c) => v - f * m[i][c]);
      }
    }
    return m.map((row, i) => row[m.length] / row[i]);
  };
  const logistic = z => 1 / (1 + Math.exp(-z));
  /* Area under x^(a-1) (1-x)^(b-1) from 0 to t, as a share of the whole area (midpoint rule). */
  const betaArea = (a, b, t) => {
    const area = to => {
      const h = to / 4000;
      return h * sum(Array.from({ length: 4000 }, (_, i) => ((i + 0.5) * h) ** (a - 1) * (1 - (i + 0.5) * h) ** (b - 1)));
    };
    return area(t) / area(1);
  };
  const betaMean = (a, b) => {
    const top = betaIntegral(a + 1, b), bottom = betaIntegral(a, b);
    return top / bottom;
  };
  function betaIntegral(a, b) {
    return sum(Array.from({ length: 4000 }, (_, i) => ((i + 0.5) / 4000) ** (a - 1) * (1 - (i + 0.5) / 4000) ** (b - 1))) / 4000;
  }

  /* Six flats: size in tens of square meters, near the station or not, rent in hundreds per month. */
  const FLATS = [[6, 0], [7, 0], [8, 0], [3, 1], [4, 1], [5, 1]];
  const RENTS = [8, 9, 10, 11, 12, 13];
  /* Six plants: hours of light, fertilizer or not, height gain in centimeters. */
  const PLANTS = [[2, 0], [4, 0], [6, 0], [4, 1], [6, 1], [8, 1]];
  const GAINS = [5, 9, 13, 12, 16, 20];

  /* ============ 5. Multiple regression ============ */
  window.DeepenContent.addTopic(COURSE, {
    id: 'multiple-regression',
    title: 'Multiple Regression and Diagnostics',
    description: 'Fit one outcome with several variables, read each slope with the others held fixed, and check the residuals.',
    intuitionLab: false,

    foundationRefs: [
      ref(PRIOR, 'correlation-regression', 'The least-squares line with one explanatory variable is the starting point.'),
      ref(COURSE, 'experiments-causality', 'Confounding explains why a slope from observed data need not describe a cause.')
    ],
    prereqRecap: [
      { term: 'Residual', definition: 'The observed value minus the fitted value. It is positive when the point lies above the fit.' },
      { term: 'Least squares', definition: 'The rule that picks the fit with the smallest total of squared residuals.' },
      { term: 'Confounding variable', definition: 'A variable that is linked to both the explanatory variable and the outcome, so that their effects mix.' }
    ],

    hook: S`<div class="callout callout-puzzle"><h4>Example: Reversed Trend Across Groups</h4><p>In a dataset of six rental flats, larger flats cost less overall when all six are pooled, yet larger flats cost more within the subgroup near the station and within the subgroup far from the station. Show how all three statements can hold simultaneously.</p></div>`,
    whyExists: { html: S`<p>Most outcomes depend on more than one thing. A rent depends on size and location, and a test score on study time and earlier preparation. A line with one variable mixes these influences. A model with several variables compares cases that agree on the other variables, as far as the data and the model allow.</p>` },

    concept: { html: S`
      <h4>Six flats</h4>
      <p>Size is measured in tens of square meters and rent in hundreds per month. Three flats far from a station have sizes $6, 7, 8$ and rents $8, 9, 10$. Three flats near it have sizes $3, 4, 5$ and rents $11, 12, 13$. Inside each group, one more unit of size goes with one more unit of rent.</p>
      <p>A least-squares line through all six points has slope $-\frac{19}{35}$, about $-0.54$. It falls, because the small flats in this list are mostly the expensive ones near the station. The line compares flats that differ in size and also differ in location.</p>
      <h4>A model with two variables</h4>
      <p>Let $x_1$ be the size, and let $x_2$ be $1$ for a flat near the station and $0$ for a flat far from it. A variable that only records membership in a group this way is called an <strong>indicator variable</strong>. The <strong>multiple regression</strong> model is</p>
      <p>$$y = \beta_0 + \beta_1 x_1 + \beta_2 x_2 + \varepsilon,$$</p>
      <p>where $\varepsilon$ is the part of the rent that the two variables leave unexplained. Least squares chooses the estimates $b_0, b_1, b_2$. For the six flats, $\hat{y} = 2 + x_1 + 6x_2$ passes through every point. Real data leave residuals.</p>
      <h4>Holding the others fixed</h4>
      <p>Change $x_1$ by one and keep $x_2$ the same. The fitted value changes by $b_1$. This is the meaning of $b_1$: the difference in fitted rent between two flats one size unit apart at the same kind of location. Likewise, $b_2 = 6$ compares a near flat with a far flat of equal size.</p>
      <p>This coefficient describes a comparison between cases in the model. Predicting what happens to a single flat if a room is added is a causal claim that requires an appropriate study design.</p>
      <h4>Why the slope changed</h4>
      <p>Fit the location variable against size, and call that slope $d$. Here $d = -\frac{9}{35}$. The slope from size alone is exactly</p>
      <p>$$b_1 + b_2 d = 1 + 6 \cdot \left(-\frac{9}{35}\right) = -\frac{19}{35}.$$</p>
      <p>The term $b_2 d$ is the <strong>omitted-variable bias</strong>. It vanishes when the left-out variable has no slope of its own ($b_2 = 0$) or is uncorrelated with the variable that stays ($d = 0$).</p>
      <h4>How much is explained</h4>
      <p>$R^2 = 1 - \dfrac{\text{SSE}}{\text{SST}}$, where SSE is the sum of squared residuals and SST is the sum of squared distances of $y$ from its mean. Adding any variable cannot lower $R^2$, even a variable of pure noise. <strong>Adjusted</strong> $R^2$ charges for each of the $p$ explanatory variables:</p>
      <p>$$R^2_{\text{adj}} = 1 - (1 - R^2)\,\frac{n - 1}{n - p - 1}.$$</p>
      <h4>Look at what is left over</h4>
      <p>Plot the residuals against each explanatory variable and against the fitted values. A curve says that a straight term misses the shape. A fan, narrow on one side and wide on the other, says that the noise does not have a constant spread. A point far from the others in $x$ has high <strong>leverage</strong>: it can pull the fit toward itself and then show only a small residual. Refit without it and compare.</p>
      <h4>Collinearity</h4>
      <p>When two explanatory variables move almost together, the data contain few cases where one changes and the other does not. The separate slopes then have large standard errors, although the fitted values may still be accurate. This is <strong>collinearity</strong>.</p>
      <h4>Prediction or explanation</h4>
      <p>A model that predicts new cases well can rest on variables that cause nothing. A model meant to explain needs variables chosen for causal reasons. A high $R^2$ cannot show that they are. Decide which job you have before you choose the variables.</p>` },

    definition: { html: S`<p>Given $n$ cases with outcome $y_i$ and explanatory values $x_{i1}, \dots, x_{ip}$, multiple linear regression models $y_i = \beta_0 + \beta_1 x_{i1} + \cdots + \beta_p x_{ip} + \varepsilon_i$. The least-squares estimates minimize $\sum (y_i - \hat{y}_i)^2$. They are unique when no explanatory column, including the constant column, is a linear combination of the others. The usual standard errors and tests also assume that the model has the right shape and that the errors are independent with mean $0$ and constant variance. Exact small-sample tests add normal errors.</p>` },
    formalDefinitions: [
      formal('Partial slope', S`$b_j$`, S`The change in the fitted value for a one-unit increase in $x_j$ while every other explanatory variable in the model stays fixed.`),
      formal('Omitted-variable bias', S`$b_2 d$`, S`The slope with $x_1$ alone minus the slope $b_1$ from the model with $x_1$ and $x_2$. Here $d$ is the slope of $x_2$ fitted on $x_1$.`),
      formal('Adjusted R squared', S`$1 - (1 - R^2)\frac{n-1}{n-p-1}$`, S`A version of $R^2$ that falls when a new variable lowers the residual sum too little. It requires $n > p + 1$.`),
      formal('Variance inflation factor', S`$\frac{1}{1 - R_j^2}$`, S`The factor by which collinearity multiplies the variance of $b_j$. Here $R_j^2$ comes from fitting $x_j$ on the other explanatory variables.`)
    ],
    examples: [{
      title: 'Use a fitted model with an indicator',
      problem: S`A repair shop fits the time of a job in minutes as $\hat{y} = 20 + 8x_1 + 15x_2$, where $x_1$ counts the parts replaced and $x_2$ is $1$ for an electric bicycle and $0$ otherwise. Predict a job on an electric bicycle with $3$ parts. The job took $66$ minutes. Find the residual.`,
      steps: [
        step('Set the variables', S`$x_1 = 3$ and $x_2 = 1$.`, 'The indicator records the type of bicycle.'),
        step('Predict', S`$\hat{y} = 20 + 24 + 15 = 59$ minutes.`, 'Each term adds its own contribution.'),
        step('Subtract', S`The residual is $66 - 59 = 7$ minutes.`, 'Observed minus fitted.'),
        step('Read the slope', S`At the same type of bicycle, one more part goes with $8$ more minutes in the fit.`, 'The other variable is held fixed.')
      ]
    }],

    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write what each variable measures and its unit.</li><li>To read one slope, change that variable by one and freeze the rest.</li><li>If a slope moved after you added a variable, ask how the two variables are related.</li><li>Plot the residuals before you trust a summary number.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        note('Core Task', 'Read each slope as a comparison with the other variables held fixed.'),
        note('Method', 'Fit by least squares, plot the residuals, then judge the slopes and the adjusted R squared.'),
        note('Contrasting / Limiting Case', S`If $x_2$ is uncorrelated with $x_1$, adding $x_2$ leaves the slope of $x_1$ unchanged.`),
        note('When This Method Fails', 'It misleads when an important confounder is missing, when the shape is wrong, or when the fit is used far outside the data.')
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        note('Why the bias identity is exact', S`Write the fit as $y = b_0 + b_1 x_1 + b_2 x_2 + e$, where the residuals $e$ sum to zero and are uncorrelated with $x_1$ and $x_2$. Take the covariance with $x_1$ and divide by the variance of $x_1$. The result is the simple slope, $b_1 + b_2 d$, since $e$ contributes nothing.`),
        note('What a partial slope uses', S`Fit $x_1$ on the other variables and keep the residuals. Fitting $y$ on those residuals gives the slope $b_1$. The slope uses only the variation in $x_1$ that the other variables do not reproduce.`),
        note('Why collinearity costs precision', S`If the other variables reproduce most of $x_1$, little independent variation remains. A slope measured over a short spread has a large standard error.`)
      ]
    },
    cliffhanger: { question: 'How can a linear predictor model a binary outcome while keeping every predicted probability between 0 and 1?', targetModuleId: COURSE, targetTopicId: 'logistic-regression', label: 'Continue to Logistic Regression' },

    exercises: [
      choice('easy', S`A fit is $\hat{y} = 30 + 4x_1 - 2x_2$, with $x_1$ hours of practice and $x_2$ days of absence. What does $-2$ mean?`,
        [S`Each extra day of absence lowers every score by exactly $2$.`, S`Between two learners with equal practice, one more day of absence goes with a fitted score $2$ lower.`, S`Learners with more absence practice $2$ hours less.`, S`Absence explains $2\%$ of the variation.`], 1,
        S`<p>Which variable is held fixed?</p>`, S`A partial slope compares cases that agree on the other variables in the model.`,
        { 0: 'The model describes fitted averages. Single learners scatter around them, and the slope alone proves no cause.', 2: 'This would describe a fit of practice on absence.', 3: S`A slope carries units. The share of variation is measured by $R^2$.` }),
      choice('medium', S`You fit $y$ on $x_1$ and then add $x_2$. In which case must the slope of $x_1$ stay the same?`,
        [S`$x_2$ is strongly related to $x_1$`, S`$x_2$ raises $R^2$ a lot`, S`$x_1$ and $x_2$ are uncorrelated in the sample`, S`$x_2$ is an indicator variable`], 2,
        S`<p>The change is $b_2 d$.</p>`, S`If the two are uncorrelated, then $d = 0$ and the simple slope equals $b_1$.`,
        { 0: S`Then $d$ is far from zero, and the slope usually changes.`, 1: S`$R^2$ can rise a lot while $d = 0$, which leaves the slope of $x_1$ alone.`, 3: 'An indicator can be related to the other variable, as location was to size.' }),
      choice('medium', S`A residual plot shows points close to zero for small fitted values and widely spread for large ones. What does it suggest?`,
        ['The noise does not have a constant spread.', 'The relationship is curved.', 'There is one outlier with high leverage.', 'The two explanatory variables are collinear.'], 0,
        S`<p>Compare the vertical spread on the left and on the right.</p>`, 'A fan shape shows a spread that changes with the fitted value. The usual standard errors then cannot be trusted as they stand.',
        { 1: 'A curve shows a bend in the middle of the residuals, with runs of one sign.', 2: 'An outlier is a single point apart from the rest. Here the spread widens steadily.', 3: 'Collinearity concerns the explanatory variables and does not show as a fan.' }),
      choice('medium', S`Two predictors, height in centimeters and arm span, have correlation $0.98$. A model uses both to predict weight. What is the likely effect?`,
        [S`$R^2$ becomes negative.`, 'The predictions become useless.', 'The two slopes must be equal.', 'Each separate slope has a large standard error.'], 3,
        S`<p>How often does one of them change while the other does not?</p>`, 'The data say little about their separate roles, although their joint contribution can be well measured.',
        { 0: S`With an intercept, the least-squares $R^2$ lies between $0$ and $1$.`, 1: 'Predictions for people with the usual pairs of height and arm span can stay accurate.', 2: 'Nothing forces equal slopes. They are only hard to separate.' }),
      choice('hard', S`A model of house prices has $R^2 = 0.62$. Adding the last digit of the house number raises it to $0.621$. Adjusted $R^2$ falls. What is the best reading?`,
        ['The digit causes a small part of the price.', 'The gain in fit is too small to pay for one more variable.', 'The computation must contain an error.', 'The first model was overfitted.'], 1,
        S`<p>What can $R^2$ do when a useless variable is added?</p>`, S`$R^2$ cannot fall when a variable is added. Adjusted $R^2$ charges for the variable and can fall.`,
        { 0: 'A rise in the fit appears for almost any added column, noise included.', 2: S`Both facts fit together: $R^2$ rose slightly and the penalty was larger.`, 3: 'Nothing here says so. The comparison concerns only the added digit.' }),
      choice('hard', S`A study of towns fits fire damage on the number of fire trucks sent and finds a positive slope. Which step addresses the obvious confounder?`,
        ['Send fewer trucks.', 'Collect the same two variables for more towns.', 'Add the size of each fire to the model.', 'Remove the towns with the largest damage.'], 2,
        S`<p>What drives both the number of trucks and the damage?</p>`, 'A larger fire brings more trucks and more damage. Comparing fires of equal size removes this part of the link, if size is measured well.',
        { 0: 'This acts on a cause that the data have not shown.', 1: 'More of the same data estimates the same mixed slope more precisely.', 3: 'This discards information and leaves fire size uncontrolled.' })
    ],

    freeResponse: [
      typed('easy', S`A fit is $\hat{y} = 4 + 2.5x_1 + 3x_2$. Find the fitted value at $x_1 = 6$ and $x_2 = 1$.`, 22, () => sum([1, 6, 1].map((v, i) => v * [4, 2.5, 3][i])), 'Put both values into the fit.', S`$4 + 15 + 3 = 22$.`),
      typed('easy', S`A fit is $\hat{y} = 10 + 4x_1 - 2x_2$. A case has $x_1 = 12$, $x_2 = 3$, and $y = 47$. What is its residual?`, -5, () => 47 - 10 - 4 * 12 + 2 * 3, 'Observed minus fitted.', S`The fitted value is $10 + 48 - 6 = 52$, so the residual is $47 - 52 = -5$.`),
      typed('easy', 'A model with an intercept includes a variable for region with five categories. How many indicator variables does it need?', 4, () => ['north', 'south', 'east', 'west', 'center'].slice(1).length, 'One category serves as the reference.', 'Each indicator compares one category with the reference category, so five categories need four.'),
      typed('easy', S`A regression has SSE $= 36$ and SST $= 120$. Find $R^2$.`, 0.7, () => (120 - 36) / 120, S`$R^2$ is one minus the unexplained share.`, S`$1 - \frac{36}{120} = 0.7$.`),
      typed('medium', S`A model with $p = 5$ explanatory variables is fitted to $n = 26$ cases and has $R^2 = 0.6$. Find the adjusted $R^2$.`, 0.5, () => 1 - (40 / (26 - 5 - 1)) / (100 / (26 - 1)), S`The factor is $\frac{n-1}{n-p-1}$.`, S`$1 - 0.4 \cdot \frac{25}{20} = 0.5$.`),
      typed('medium', S`In a model with $x_1$ and $x_2$, the slopes are $b_1 = 2$ and $b_2 = 5$. The slope of $x_2$ fitted on $x_1$ is $0.4$. What slope does a fit on $x_1$ alone give?`, 4, () => { const x = [0, 1, 2, 3, 4], e = [1, -2, 2, -2, 1]; const y = x.map((v, i) => 2 * v + 5 * (0.4 * v + e[i])); return leastSquares(x.map(v => [v]), y)[1]; }, S`Add the bias $b_2 d$.`, S`$2 + 5 \cdot 0.4 = 4$.`),
      typed('medium', S`A fit on $x_1$ alone gives slope $1.8$. With $x_2$ added, the slope of $x_1$ is $1.2$. The slope of $x_2$ fitted on $x_1$ is $0.2$. Find the slope of $x_2$ in the larger model.`, 3, () => { let lo = 0, hi = 10; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (1.2 + mid * 0.2 > 1.8) hi = mid; else lo = mid; } return lo; }, S`Solve $1.8 = 1.2 + b_2 \cdot 0.2$.`, S`$b_2 = \frac{0.6}{0.2} = 3$.`, 0.001),
      typed('medium', 'A fit gives 0.4 kg of extra mass per centimeter of extra length. What is the slope in kg per meter?', 40, () => 0.4 / 0.01, 'How many centimeters make one meter?', S`One meter is $100$ cm, so the slope is $0.4 \cdot 100 = 40$.`),
      typed('medium', S`A model of rent is $\hat{y} = 20 + 5B + 8C + 2x$, where $B$ and $C$ are indicators for districts B and C and district A is the reference. At equal $x$, how much higher is the fitted rent in C than in B?`, 3, () => { const fit = (B, C) => 20 + 5 * B + 8 * C + 2 * 7; return fit(0, 1) - fit(1, 0); }, 'Both indicators compare with district A.', S`The difference is $8 - 5 = 3$.`),
      typed('hard', S`Two explanatory variables have correlation $0.8$. By what factor is the standard error of each slope larger than it would be with correlation $0$, if the error variance and the spreads are the same? Give two decimals.`, 1.67, () => { const r = 0.8, det = 1 - r * r; return Math.sqrt(1 / det); }, S`The variance grows by $\frac{1}{1 - r^2}$. The standard error is its square root.`, S`$\frac{1}{1 - 0.64} \approx 2.78$, and $\sqrt{2.78} \approx 1.67$.`, 0.01),
      typed('hard', S`With $n = 12$, adding a third variable raises $R^2$ from $0.50$ to $0.52$. What is the new adjusted $R^2$?`, 0.34, () => 1 - (0.48 / 8) / (1 / 11), S`Now $p = 3$.`, S`$1 - 0.48 \cdot \frac{11}{8} = 0.34$. The old value was $1 - 0.50 \cdot \frac{11}{9} \approx 0.39$, so it fell.`, 0.005),
      typed('hard', S`Four points have $x = 1, 2, 3, 4$ and residuals $1, -1, -1, 1$ from the line $\hat{y} = 2x$. The model $\hat{y} = 2x + c\,(x - 2.5)^2 + k$ fits these points exactly. Find $c$.`, 1, () => leastSquares([1, 2, 3, 4].map(x => [x, (x - 2.5) ** 2]), [3, 3, 5, 9])[2], S`The squared term takes the values $2.25, 0.25, 0.25, 2.25$.`, S`The squared term rises by $2$ from the middle points to the ends, and so do the residuals. Then $c = 1$ and $k = -1.25$.`)
    ],

    multiPart: [{
      difficulty: 'medium', question: S`Six plants get light for $x_1$ hours a day. Without fertilizer, the hours $2, 4, 6$ give height gains of $5, 9, 13$ cm. With fertilizer, the hours $4, 6, 8$ give $12, 16, 20$ cm. Let $x_2 = 1$ with fertilizer.`,
      parts: [
        part('Inside either group, how many centimeters does one more hour of light add?', 2, () => leastSquares(PLANTS, GAINS)[1], S`Each step of $2$ hours adds $4$ cm, so the slope is $2$.`),
        part(S`The fit is $\hat{y} = 1 + 2x_1 + b_2 x_2$. Find $b_2$.`, 3, () => leastSquares(PLANTS, GAINS)[2], S`At $4$ hours the two plants differ by $12 - 9 = 3$ cm.`),
        part('Predict the gain of a fertilized plant with 7 hours of light.', 18, () => sum(leastSquares(PLANTS, GAINS).map((b, i) => b * [1, 7, 1][i])), S`$1 + 14 + 3 = 18$ cm.`),
        part('Now fit all six plants on light alone. Give the slope to two decimals.', 2.41, () => leastSquares(PLANTS.map(row => [row[0]]), GAINS)[1], S`The slope is $\frac{53}{22} \approx 2.41$. Fertilized plants also had more light, so light alone takes some credit for the fertilizer.`, 0.005)
      ],
      completionMessage: S`The gap $\frac{53}{22} - 2$ equals $3 \cdot \frac{3}{22}$, which is $b_2 d$.`
    }],

    strategySelect: [
      strategy('medium', 'A school finds that pupils with private lessons score lower. You suspect that weaker pupils are the ones who take lessons. What do you do first with the data you have?',
        ['Fit the score on lessons and an earlier score together', 'Remove the pupils with the lowest scores', 'Report the raw difference with more decimals'], 0,
        'The earlier score lets the model compare pupils with similar preparation. Other confounders may remain.',
        { 1: 'This changes who is in the study and builds in a new distortion.', 2: 'Precision does not remove confounding.' }),
      strategy('medium', 'A fitted line has a high R squared, and the residuals form a smile: positive at both ends and negative in the middle. What next?',
        ['Accept the line because R squared is high', 'Delete the points at both ends', 'Add a squared term and check the residuals again'], 2,
        'A curve in the residuals is structure that the model missed. A squared term can capture a single bend.',
        { 0: 'A high R squared can go with a wrong shape.', 1: 'The ends carry the evidence for the bend.' })
    ],

    fadedExamples: [{
      difficulty: 'medium', problem: S`A model with $p = 2$ is fitted to $n = 13$ cases. SST $= 240$ and SSE $= 60$. Find the adjusted $R^2$.`,
      steps: [
        given(S`The formula is $1 - (1 - R^2)\frac{n-1}{n-p-1}$.`),
        blank(S`What is $R^2$?`, 0.75, S`$1 - \frac{60}{240} = 0.75$.`, 'Divide SSE by SST and subtract from one.'),
        blank(S`What is $\frac{n-1}{n-p-1}$?`, 1.2, S`$\frac{12}{10} = 1.2$.`, S`Use $n = 13$ and $p = 2$.`),
        blank(S`What is the adjusted $R^2$?`, 0.7, S`$1 - 0.25 \cdot 1.2 = 0.7$.`, 'Multiply the unexplained share by the factor, then subtract from one.')
      ],
      completionMessage: 'The adjusted value is below the plain value, as it is whenever the fit is not perfect.'
    }],

    stepBuilder: [{
      difficulty: 'medium', question: 'Order the steps of a regression analysis that aims to compare groups fairly.',
      steps: steps('State the question and list the variables that could confound it.', 'Plot the outcome against each explanatory variable.', 'Fit the model by least squares.', 'Plot the residuals and look for curves, fans, and far points.', 'Revise the model if a pattern remains.', 'Report the slopes with their uncertainty and say what was held fixed.'),
      explanation: 'The variables follow from the question, and the slopes are read only after the residuals have been checked.'
    }],

    flashCards: [
      card('define', S`What does a partial slope $b_j$ measure?`, S`The change in the fitted value per unit of $x_j$ with the other variables in the model held fixed.`),
      card('apply', 'When does leaving out a variable leave the other slope unchanged?', 'When the left-out variable has zero slope in the full model, or is uncorrelated with the variable that stays.'),
      card('contrast', 'Plain and adjusted R squared: what differs?', 'Plain R squared never falls when a variable is added. The adjusted value charges for each variable and can fall.'),
      card('apply', 'What three warning shapes can a residual plot show?', 'A curve, a fan, and a far point with high leverage.')
    ],
    verificationHabits: [
      habit('Plot the residuals', 'A summary number cannot show a curve or a fan.'),
      habit('Refit without the far point', 'If a slope changes a lot, the conclusion rests on one case.'),
      habit('Check the units', 'Each slope is in units of the outcome per unit of its variable.')
    ],
    counterexamples: [
      counter('A higher R squared means a better explanation.', 'Across school-age children, shoe size predicts reading skill closely because both increase with age, even though shoe size has no causal effect on reading.', 'Fit measures closeness, and cause needs a design or a careful argument.'),
      counter('If every group has a rising trend, the pooled trend rises too.', S`The six flats have slope $1$ inside each location and a pooled slope of $-\frac{19}{35}$.`, 'Differences between groups can reverse a trend.')
    ]
  });

  /* ============ 6. Logistic regression ============ */
  window.DeepenContent.addTopic(COURSE, {
    id: 'logistic-regression',
    title: 'Logistic Regression',
    description: 'Model the probability of a yes or no outcome with odds, an S-shaped curve, and likelihood.',
    intuitionLab: false,

    foundationRefs: [
      ref(COURSE, 'multiple-regression', 'The right side of the model is the same kind of linear expression.'),
      ref('precalculus', 'exponentials-logarithms', 'The model is linear on a logarithmic scale.'),
      ref(PRIOR, 'conditional-probability-bayes', 'Sensitivity and specificity are conditional probabilities.')
    ],
    prereqRecap: [
      { term: 'Natural logarithm', definition: S`$\ln x$ is the power to which $e$ must be raised to give $x$. It turns products into sums.` },
      { term: 'Sensitivity and specificity', definition: 'The share of actual yes cases that are called yes, and the share of actual no cases that are called no.' },
      { term: 'Independence', definition: 'The probability of several independent outcomes together is the product of their probabilities.' }
    ],

    hook: S`<div class="callout callout-puzzle"><h4>Example: Linear Probability Out of Bounds</h4><p>A linear model predicts pass probability from study hours $x$ as $0.15 + 0.12x$. At $x = 8$ hours, this gives $1.11$, outside $[0, 1]$. Determine a model form that keeps predicted probabilities inside $(0, 1)$ for all real $x$.</p></div>`,
    whyExists: { html: S`<p>Many outcomes have two values: pass or fail, open or ignore, ill or well. The quantity to model is then a probability, which must stay between $0$ and $1$. A straight line leaves that range. Logistic regression keeps the linear expression and moves it to a scale on which every real number is allowed.</p>` },

    concept: { html: S`
      <h4>From probability to odds</h4>
      <p>The <strong>odds</strong> of an event with probability $p < 1$ are $\dfrac{p}{1 - p}$. A probability of $0.8$ means odds of $4$, or four successes for each failure. A probability of $0.5$ means odds of $1$. Odds run from $0$ upward without limit. Their logarithm, the <strong>log-odds</strong>, runs over all real numbers, and $p = 0.5$ sits at zero.</p>
      <h4>The model</h4>
      <p>For $0 < p < 1$, let the log-odds be a straight line in $x$:</p>
      <p>$$\ln \frac{p}{1 - p} = \beta_0 + \beta_1 x.$$</p>
      <p>Solve for $p$. Raise $e$ to both sides to get the odds, then use $p = \frac{\text{odds}}{1 + \text{odds}}$:</p>
      <p>$$p(x) = \frac{1}{1 + e^{-(\beta_0 + \beta_1 x)}}.$$</p>
      <p>The graph is an S-shaped curve. It stays between $0$ and $1$. When $\beta_1$ is not zero, it can be written as $p(x) = \frac{1}{1 + e^{-k(x - m)}}$ with $k = \beta_1$ and $m = -\frac{\beta_0}{\beta_1}$, the value of $x$ where $p = 0.5$.</p>
      <h4>Reading the coefficient</h4>
      <p>Increase $x$ by one. The log-odds rise by $\beta_1$, so the odds are multiplied by $e^{\beta_1}$. This factor is the <strong>odds ratio</strong> for one unit. With $k = 0.7$ it is about $2.01$ at every starting point. The change in probability depends on the start: the slope of the curve is $k\,p(1 - p)$, which is largest at $p = 0.5$ and small near $0$ and $1$.</p>
      <h4>Which curve fits best?</h4>
      <p>Each learner either passes ($y = 1$) or fails ($y = 0$). A proposed curve gives each one a probability $p_i$. If the outcomes are independent, the probability of the whole record is the <strong>likelihood</strong></p>
      <p>$$L = \prod_i p_i^{\,y_i} (1 - p_i)^{1 - y_i}.$$</p>
      <p>For each learner, the factor is the probability that the curve gave to what happened. <strong>Maximum likelihood</strong> picks the coefficients with the largest $L$. Software reports the <strong>deviance</strong> $-2 \ln L$, where smaller is better. No formula solves for the coefficients in general, so a computer searches step by step.</p>
      <p>One case has no answer. If a cut in $x$ puts every failure on one side and every pass on the other, a steeper curve always has a larger likelihood. The estimate of $\beta_1$ then does not exist.</p>
      <h4>From probability to decision</h4>
      <p>To call each case yes or no, pick a <strong>threshold</strong> and say yes when $p$ reaches it. A lower threshold keeps every earlier yes call and may add more. So sensitivity cannot fall and specificity cannot rise. The right threshold depends on the cost of each mistake. It does not follow from the fit.</p>
      <h4>Odds ratio and risk ratio</h4>
      <p>A <strong>risk ratio</strong> divides two probabilities. An odds ratio divides two odds. Raising a probability from $0.5$ to $0.8$ gives a risk ratio of $1.6$ and an odds ratio of $4$. The two numbers are close when both probabilities are small.</p>` },

    definition: { html: S`<p>Let outcomes $y_i \in \{0, 1\}$ be independent with $P(y_i = 1) = p_i$. Logistic regression assumes $\ln \frac{p_i}{1 - p_i} = \beta_0 + \beta_1 x_{i1} + \cdots + \beta_p x_{ip}$. The maximum-likelihood estimates maximize $\prod p_i^{y_i}(1 - p_i)^{1 - y_i}$. With independent columns, they exist and are unique when no linear rule in the explanatory variables puts all yes cases on one side and all no cases on the other, where cases on the boundary may count for either side.</p>` },
    formalDefinitions: [
      formal('Odds', S`$\frac{p}{1-p}$`, S`The probability of an event divided by the probability that it does not happen, for $p < 1$.`),
      formal('Logistic model', S`$\ln\frac{p}{1-p} = \beta_0 + \beta_1 x$`, S`The log-odds are linear in $x$, and the outcomes are independent.`),
      formal('Odds ratio per unit', S`$e^{\beta_1}$`, S`The factor by which the odds are multiplied when $x$ rises by one, with other variables fixed.`),
      formal('Deviance', S`$-2 \ln L$`, 'A measure of misfit for yes or no data. Smaller values mean that the model gave more probability to what happened.')
    ],
    examples: [{
      title: 'Read a fitted model',
      problem: S`A garden center fits the probability that a cutting takes root from the days it was kept moist: $\ln\frac{p}{1-p} = -2 + 0.5x$. Find $p$ at $x = 4$ and at $x = 6$, and the odds ratio per day.`,
      steps: [
        step('Compute the log-odds', S`At $x = 4$ the log-odds are $0$. At $x = 6$ they are $1$.`, 'The linear part lives on the log-odds scale.'),
        step('Convert to probability', S`$p(4) = 0.5$ and $p(6) = \frac{1}{1 + e^{-1}} \approx 0.731$.`, S`The formula $\frac{1}{1 + e^{-z}}$ undoes the log-odds.`),
        step('Read the ratio', S`Each day multiplies the odds by $e^{0.5} \approx 1.65$.`, 'Adding to the logarithm multiplies the odds.'),
        step('Check', S`The odds go from $1$ to $e \approx 2.72$ in two days, and $1.6487^2 \approx 2.72$.`, 'Two days apply the factor twice.')
      ]
    }],

    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write down which outcome counts as 1.</li><li>Compute the linear part first. It is a log-odds.</li><li>Turn it into odds with the exponential, then into a probability.</li><li>Say whether a ratio compares odds or probabilities.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        note('Core Task', 'Move between probability, odds, and log-odds, and read a coefficient.'),
        note('Method', 'Fit by maximum likelihood, read each odds ratio, then choose a threshold for decisions.'),
        note('Contrasting / Limiting Case', S`With $\beta_1 = 0$ the curve is flat and $x$ tells nothing about the probability.`),
        note('When This Method Fails', 'It fails when outcomes depend on one another, when the log-odds are far from a straight line, or when the data are perfectly separated.')
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        note('Why the slope is k p (1 - p)', S`Differentiate $\ln p - \ln(1 - p) = k(x - m)$. The left side gives $\frac{p'}{p(1-p)}$, so $p' = k\,p(1-p)$.`),
        note('Why the logarithm of the likelihood', S`The logarithm turns the product into $\sum [y_i \ln p_i + (1 - y_i)\ln(1 - p_i)]$. It has the same maximizer and is easier to differentiate.`),
        note('What the maximum satisfies', S`Setting the derivatives to zero gives $\sum (y_i - p_i) = 0$ and $\sum x_i (y_i - p_i) = 0$. The fitted probabilities add up to the observed number of successes.`)
      ]
    },
    cliffhanger: { question: 'How does Bayesian inference combine prior information with observed likelihood to update a probability estimate?', targetModuleId: COURSE, targetTopicId: 'bayesian-inference', label: 'Continue to Bayesian Inference' },

    exercises: [
      choice('easy', S`Which statement about $p = 0.2$ is correct?`,
        [S`The odds are $0.2$.`, S`The odds are $0.25$.`, S`The odds are $4$.`, S`The log-odds are positive.`], 1,
        S`<p>Divide by the probability of the other outcome.</p>`, S`$\frac{0.2}{0.8} = 0.25$.`,
        { 0: 'This is the probability itself.', 2: 'These are the odds against the event.', 3: S`Odds below $1$ have a negative logarithm.` }),
      choice('medium', S`A model has $\beta_1 = 0.4$ for age in years. Which reading is correct?`,
        [S`Each year adds $0.4$ to the probability.`, S`Each year multiplies the probability by $e^{0.4}$.`, S`Each year multiplies the odds by $e^{0.4}$.`, S`Each year adds $0.4$ to the odds.`], 2,
        S`<p>The model is linear in the log-odds.</p>`, S`Adding $0.4$ to the log-odds multiplies the odds by $e^{0.4} \approx 1.49$.`,
        { 0: 'The change in probability varies along the curve.', 1: S`A probability multiplied again and again would pass $1$.`, 3: 'The model adds on the log scale, which multiplies the odds.' }),
      choice('medium', S`A threshold is lowered from $0.5$ to $0.3$. What can happen to sensitivity and specificity?`,
        ['Sensitivity stays or rises, and specificity stays or falls.', 'Both rise.', 'Sensitivity falls and specificity rises.', 'Neither can change, because the model is the same.'], 0,
        S`<p>More cases are now called yes.</p>`, 'Every case that was called yes is still called yes, and some more join them.',
        { 1: 'The new yes calls help with actual yes cases and hurt with actual no cases.', 2: 'This describes a higher threshold.', 3: 'The model gives probabilities. The threshold turns them into calls.' }),
      choice('medium', S`A study reports an odds ratio of $3$ for a common outcome, with a baseline probability of $0.4$. What is the probability in the other group?`,
        [S`$1.2$`, S`Three times $0.4$, but capped at $1$`, S`$\frac{2}{3}$`, S`It cannot be found from these numbers.`], 2,
        S`<p>Convert $0.4$ to odds, multiply, and convert back.</p>`, S`The baseline odds are $\frac{2}{3}$. Three times that is $2$, and $\frac{2}{1+2} = \frac{2}{3}$.`,
        { 0: 'A probability cannot exceed one. The factor applies to odds.', 1: 'The ratio multiplies odds. Convert to odds first.', 3: 'The baseline probability and the odds ratio fix the other probability.' }),
      choice('hard', S`All learners with more than $5$ hours passed and all with fewer failed. What happens when a computer fits a logistic model?`,
        [S`It finds $k = 1$.`, 'The likelihood keeps growing as the curve gets steeper.', S`The likelihood is zero for every $k$.`, 'It finds a flat curve.'], 1,
        S`<p>Try a very steep curve centered at $5$ hours.</p>`, 'Every steeper curve gives the observed outcomes a higher probability, so no finite maximum exists.',
        { 0: S`A larger $k$ fits better than $k = 1$.`, 2: 'Every logistic curve gives positive probability to each outcome.', 3: 'A flat curve gives the separated data a low likelihood.' }),
      choice('hard', S`A spam filter has sensitivity $0.99$ and specificity $0.95$. Only $1$ in $100$ messages is spam. What share of flagged messages is spam?`,
        [S`$99\%$`, S`$95\%$`, S`Less than $1\%$`, S`About $17\%$`], 3,
        S`<p>Count in $10{,}000$ messages.</p>`, S`Of $100$ spam messages, $99$ are flagged. Of $9900$ others, $495$ are flagged. The share is $\frac{99}{594} \approx 0.17$.`,
        { 0: 'This is the share of spam that gets flagged.', 1: 'This is the share of good messages that pass.', 2: 'The filter raises the share far above the base rate.' })
    ],

    freeResponse: [
      typed('easy', S`An event has probability $0.75$. What are its odds?`, 3, () => 75 / (100 - 75), 'Divide by the probability of failure.', S`$\frac{0.75}{0.25} = 3$.`),
      typed('easy', S`The odds of an event are $4$. What is its probability?`, 0.8, () => { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (mid / (1 - mid) > 4) hi = mid; else lo = mid; } return lo; }, S`Use $\frac{\text{odds}}{1 + \text{odds}}$.`, S`$\frac{4}{5} = 0.8$.`, 0.001),
      typed('easy', S`A model is $\ln\frac{p}{1-p} = -3 + 0.5x$. At which $x$ is $p = 0.5$?`, 6, () => -(-3) / 0.5, 'The log-odds are zero there.', S`$-3 + 0.5x = 0$ gives $x = 6$.`),
      typed('medium', S`A model is $\ln\frac{p}{1-p} = -1 + 0.8x$. Find $p$ at $x = 2$, to three decimals.`, 0.646, () => { const odds = Math.exp(0.6); return odds / (1 + odds); }, S`First compute the log-odds.`, S`The log-odds are $0.6$, so $p = \frac{1}{1 + e^{-0.6}} \approx 0.646$.`, 0.001),
      typed('medium', S`A coefficient is $\beta_1 = \ln 3$. The odds at some value of $x$ are $0.5$. What are the odds two units higher?`, 4.5, () => Math.exp(Math.log(0.5) + 2 * Math.log(3)), 'Each unit multiplies the odds by the same factor.', S`$0.5 \cdot 3^2 = 4.5$.`),
      typed('medium', S`A curve gives three independent learners the pass probabilities $0.2$, $0.6$, and $0.9$. The first fails and the other two pass. Find the likelihood.`, 0.432, () => [[0.2, 0], [0.6, 1], [0.9, 1]].reduce((L, [p, y]) => L * p ** y * (1 - p) ** (1 - y), 1), 'Take the probability of what happened for each one.', S`$0.8 \cdot 0.6 \cdot 0.9 = 0.432$.`),
      typed('medium', S`A test calls $90$ cases. Among $50$ actual yes cases it says yes $42$ times. What is its sensitivity?`, 0.84, () => (50 - 8) / 50, 'Look only at the actual yes cases.', S`$\frac{42}{50} = 0.84$.`),
      typed('medium', S`Among $80$ actual no cases, a test says yes to $12$. What is its specificity?`, 0.85, () => 1 - 12 / 80, 'Specificity counts correct no calls.', S`$\frac{68}{80} = 0.85$.`),
      typed('medium', S`A risk rises from $0.2$ to $0.5$. What is the odds ratio?`, 4, () => Math.exp(Math.log(0.5 / 0.5) - Math.log(0.2 / 0.8)), 'Turn both risks into odds.', S`The odds are $1$ and $0.25$, so the ratio is $4$.`),
      typed('hard', S`For the curve with $k = 0.6$, what is the slope of $p$ with respect to $x$ at the point where $p = 0.5$?`, 0.15, () => { const h = 1e-5; return (logistic(0.6 * h) - logistic(-0.6 * h)) / (2 * h); }, S`The slope is $k\,p(1-p)$.`, S`$0.6 \cdot 0.5 \cdot 0.5 = 0.15$.`, 0.001),
      typed('hard', S`A model has $\beta_1 = 0.7$ per hour. How many hours multiply the odds by $8$? Give two decimals.`, 2.97, () => { let lo = 0, hi = 10; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (Math.exp(0.7 * mid) > 8) hi = mid; else lo = mid; } return lo; }, S`Solve $e^{0.7h} = 8$.`, S`$h = \frac{\ln 8}{0.7} \approx 2.97$.`, 0.01)
    ],

    multiPart: [{
      difficulty: 'medium', question: S`A library fits the probability that a loan returns late: $\ln\frac{p}{1-p} = -2.2 + 1.1x$, where $x$ is the number of earlier late returns.`,
      parts: [
        part(S`By what factor does each earlier late return multiply the odds? Give two decimals.`, 3, () => logistic(-1.1) / (1 - logistic(-1.1)) / (logistic(-2.2) / (1 - logistic(-2.2))), S`$e^{1.1} \approx 3.00$.`, 0.01),
        part(S`Find $p$ for a reader with $x = 2$.`, 0.5, () => logistic(-2.2 + 1.1 * 2), S`The log-odds are zero.`),
        part(S`Find $p$ for a reader with $x = 0$, to three decimals.`, 0.1, () => 1 / (1 + Math.exp(2.2)), S`$\frac{1}{1 + e^{2.2}} \approx 0.100$.`, 0.001),
        part(S`The library sends a reminder when $p \ge 0.3$. What is the smallest whole $x$ that receives one?`, 2, () => [0, 1, 2, 3, 4].find(x => logistic(-2.2 + 1.1 * x) >= 0.3), S`$p(1) \approx 0.25$ is below $0.3$ and $p(2) = 0.5$ is above it.`)
      ],
      completionMessage: S`The odds rose from about $\frac19$ at $x = 0$ to $1$ at $x = 2$, a factor of $3^2$.`
    }],

    strategySelect: [
      strategy('medium', 'A clinic wants the chance that a patient misses an appointment, from age and distance. Which model fits the task?',
        ['A straight line fitted to the values 0 and 1', 'Logistic regression with both variables', 'A comparison of two means'], 1,
        'The outcome is yes or no, and the target is a probability that depends on two variables.',
        { 0: 'The line can give values below 0 or above 1.', 2: 'This compares one variable between two groups and gives no probability.' }),
      strategy('medium', 'A screening test feeds a cheap second test. A missed case is very costly and a false alarm is cheap. How do you set the threshold?',
        ['Keep 0.5, because it is the standard', 'Raise it, so that fewer people are flagged', 'Lower it, so that fewer cases are missed'], 2,
        'A lower threshold trades more false alarms for fewer misses, which matches the costs.',
        { 0: 'The value 0.5 treats the two mistakes as equally costly.', 1: 'This misses more cases.' })
    ],

    fadedExamples: [{
      difficulty: 'medium', problem: S`A probability is $0.6$. The coefficient of $x$ is $\ln 2$. Find the probability after $x$ rises by one.`,
      steps: [
        given('Convert to odds, multiply by the odds ratio, and convert back.'),
        blank('What are the starting odds?', 1.5, S`$\frac{0.6}{0.4} = 1.5$.`, S`Divide $p$ by $1 - p$.`),
        blank('What are the new odds?', 3, S`$1.5 \cdot 2 = 3$.`, S`The odds ratio is $e^{\ln 2} = 2$.`),
        blank('What is the new probability?', 0.75, S`$\frac{3}{4} = 0.75$.`, 'Divide the odds by one plus the odds.')
      ],
      completionMessage: 'The odds doubled while the probability grew by a factor of only 1.25.'
    }],

    stepBuilder: [{
      difficulty: 'medium', question: S`Derive $p$ from $\ln\frac{p}{1-p} = z$.`,
      steps: steps(S`Start with $\ln\frac{p}{1-p} = z$.`, S`Raise $e$ to both sides: $\frac{p}{1-p} = e^{z}$.`, S`Multiply by $1 - p$: $p = e^{z} - p\,e^{z}$.`, S`Collect the terms with $p$: $p\,(1 + e^{z}) = e^{z}$.`, S`Divide: $p = \frac{e^{z}}{1 + e^{z}} = \frac{1}{1 + e^{-z}}$.`),
      explanation: 'Each step can be reversed, so the two forms of the model are equivalent.'
    }],

    flashCards: [
      card('define', 'What are the odds of an event?', S`$\frac{p}{1-p}$, the probability of the event over the probability of its absence.`),
      card('apply', S`What does $e^{\beta_1}$ tell you?`, S`The factor on the odds for each unit of $x$.`),
      card('contrast', 'Odds ratio and risk ratio: when are they close?', 'When both probabilities are small.'),
      card('apply', 'What does a lower threshold do?', 'It calls more cases yes: sensitivity cannot fall and specificity cannot rise.')
    ],
    verificationHabits: [
      habit('Stay inside the range', 'Every fitted probability lies between 0 and 1. A value outside means the last conversion was skipped.'),
      habit('Name the scale', 'Say whether a number is a probability, odds, or a log-odds before you use it.'),
      habit('Report the base rate', 'A share of correct flags means little without the share of actual yes cases.')
    ],
    counterexamples: [
      counter('An odds ratio of 4 means the event is four times as likely.', S`Going from $p = 0.5$ to $p = 0.8$ multiplies the odds by $4$ and the probability by $1.6$.`, 'An odds ratio is a good stand-in for a risk ratio when both probabilities are small.'),
      counter('A classifier with high accuracy is useful.', S`If $1\%$ of cases are yes, a rule that always says no is right $99\%$ of the time and finds nothing.`, 'Report sensitivity and specificity, and the base rate.')
    ]
  });

  /* ============ 7. Bayesian inference ============ */
  window.DeepenContent.addTopic(COURSE, {
    id: 'bayesian-inference',
    title: 'Bayesian Inference',
    description: 'Start with a prior belief about a share, update it with data, and report what remains uncertain.',
    intuitionLab: false,

    foundationRefs: [
      ref(PRIOR, 'conditional-probability-bayes', 'Bayes\u2019 rule turns the probability of data given a claim into the probability of the claim given data.'),
      ref(PRIOR, 'continuous-distributions', 'A density gives probability as area under a curve.'),
      ref(COURSE, 'logistic-regression', 'The likelihood that was maximized there is one of the two ingredients here.')
    ],
    prereqRecap: [
      { term: 'Bayes\u2019 rule', definition: S`$P(H \mid D) = \dfrac{P(D \mid H)\,P(H)}{P(D)}$, when $P(D) > 0$.` },
      { term: 'Binomial probability', definition: S`The chance of $k$ successes in $n$ independent trials with share $\theta$ is $\binom{n}{k}\theta^k(1-\theta)^{n-k}$.` },
      { term: 'Density', definition: 'A curve whose area over an interval gives the probability of that interval.' }
    ],

    hook: S`<div class="callout callout-puzzle"><h4>Example: Combining Prior Knowledge with Small Samples</h4><p>Ten trials of a new seed variety produce $7$ sprouts, while related seed varieties historically sprout with probability near $0.5$. Determine how to combine the prior rate with the small sample instead of relying solely on the raw proportion $0.7$.</p></div>`,
    whyExists: { html: S`<p>A share estimated from few trials jumps around. Often you know something before the trials start. Bayesian inference puts that knowledge in a distribution, combines it with the data by Bayes' rule, and answers with a distribution for the unknown share.</p>` },

    concept: { html: S`
      <h4>A share as an unknown</h4>
      <p>Call the chance that a seed sprouts $\theta$. Its value is fixed but unknown. Bayesian inference describes what is known about it by a density on the interval from $0$ to $1$. Where the density is high, values of $\theta$ are more plausible.</p>
      <h4>Prior, likelihood, posterior</h4>
      <p>The <strong>prior</strong> density states the knowledge before the data. The <strong>likelihood</strong> states how probable the observed data are for each value of $\theta$. For $k$ sprouts in $n$ independent plantings it is proportional to $\theta^k (1 - \theta)^{n - k}$. The <strong>posterior</strong> is the density after the data. Bayes' rule gives</p>
      <p>$$\text{posterior} \propto \text{prior} \times \text{likelihood}.$$</p>
      <p>The sign $\propto$ means "proportional to". The missing constant makes the area equal to $1$.</p>
      <h4>The Beta family</h4>
      <p>A <strong>Beta</strong> density with parameters $a > 0$ and $b > 0$ is proportional to $\theta^{a-1}(1-\theta)^{b-1}$. Its mean is $\frac{a}{a+b}$. Beta$(1,1)$ is flat. Multiply a Beta$(a,b)$ prior by the likelihood and add the powers:</p>
      <p>$$\theta^{a-1}(1-\theta)^{b-1} \cdot \theta^{k}(1-\theta)^{n-k} = \theta^{a+k-1}(1-\theta)^{b+n-k-1}.$$</p>
      <p>The posterior is Beta$(a + k,\; b + n - k)$. A prior that stays in its family after updating is called <strong>conjugate</strong>. With a Beta$(2,2)$ prior and $7$ of $10$, the posterior is Beta$(9,5)$.</p>
      <h4>A weighted average</h4>
      <p>The posterior mean is</p>
      <p>$$\frac{a + k}{a + b + n} = \frac{a+b}{a+b+n}\cdot\frac{a}{a+b} + \frac{n}{a+b+n}\cdot\frac{k}{n}.$$</p>
      <p>It lies between the prior mean and the observed share $\frac{k}{n}$. The prior counts like $a + b$ extra trials. With the seeds, $4$ prior trials meet $10$ real ones, and the mean is $\frac{9}{14} \approx 0.64$.</p>
      <h4>Credible and confidence intervals</h4>
      <p>A $95\%$ <strong>credible interval</strong> holds $95\%$ of the posterior probability. The equal-tailed version leaves $2.5\%$ on each side. Given the prior and the model, you may say that $\theta$ lies in it with probability $0.95$. A $95\%$ confidence interval makes a different promise: over repeated samples, the method that builds it captures the fixed $\theta$ about $95\%$ of the time.</p>
      <h4>How much the prior matters</h4>
      <p>Try several reasonable priors and report whether the conclusion changes. With $7$ of $10$, the priors Beta$(1,1)$, Beta$(2,2)$, and Beta$(20,20)$ give means $0.67$, $0.64$, and $0.54$. With $140$ of $200$ they give $0.70$, $0.70$, and $0.67$. More data shrink the influence of the prior. A prior that gives zero density to a range never recovers it.</p>
      <h4>Prediction</h4>
      <p>The chance that the next seed sprouts is the average of $\theta$ over the posterior, which is the posterior mean. For several future seeds, average over the posterior too. Do not plug in one value of $\theta$ and treat it as certain.</p>` },

    definition: { html: S`<p>Let $\theta \in [0, 1]$ have prior Beta$(a, b)$ with $a, b > 0$, and let $k$ successes be observed in $n$ trials that are independent with the same success probability $\theta$. Then the posterior is Beta$(a + k, b + n - k)$, with mean $\frac{a+k}{a+b+n}$, and the probability that the next trial succeeds equals that mean.</p>` },
    formalDefinitions: [
      formal('Prior and posterior', S`$p(\theta \mid D) \propto p(D \mid \theta)\,p(\theta)$`, S`The posterior is proportional to the likelihood times the prior.`),
      formal('Beta-binomial update', S`Beta$(a+k,\; b+n-k)$`, S`The posterior for a share with a Beta$(a,b)$ prior after $k$ successes in $n$ independent trials.`),
      formal('Posterior mean', S`$\frac{a+k}{a+b+n}$`, 'A weighted average of the prior mean and the observed share.'),
      formal('Credible interval', S`$P(L \le \theta \le U \mid D) = 0.95$`, 'An interval that holds a stated share of the posterior probability.')
    ],
    examples: [{
      title: 'Update a belief about a delivery',
      problem: S`A shop believes a courier is on time about $80\%$ of the time and encodes this as Beta$(8,2)$. Then $6$ of $10$ parcels arrive on time. Find the posterior, its mean, and the chance that the next parcel is on time.`,
      steps: [
        step('Add the counts', S`The posterior is Beta$(8 + 6,\; 2 + 4) =$ Beta$(14, 6)$.`, 'Successes join the first parameter and failures the second.'),
        step('Take the mean', S`$\frac{14}{20} = 0.7$.`, S`The mean of Beta$(a,b)$ is $\frac{a}{a+b}$.`),
        step('Predict', S`The next parcel is on time with probability $0.7$.`, 'The predictive probability is the posterior mean.'),
        step('Check the weights', S`The prior counts as $10$ trials and the data as $10$, so the mean is halfway between $0.8$ and $0.6$.`, 'The answer must lie between the two.')
      ]
    }],

    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Name the unknown quantity and its range.</li><li>Write the prior as imagined successes and failures.</li><li>Add the observed successes and failures.</li><li>Check that the mean lies between the prior mean and the observed share.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        note('Core Task', 'Update a Beta prior with counts and state the result as a distribution.'),
        note('Method', 'Choose a prior, add the counts, report the mean and an interval, then try other priors.'),
        note('Contrasting / Limiting Case', S`With no data the posterior is the prior. With very many trials the mean approaches the true value of $\theta$, if the prior gives positive density around it.`),
        note('When This Method Fails', 'The simple update fails when trials are dependent or the chance changes from trial to trial.')
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        note('Why constants can be dropped', S`Bayes' rule divides by the probability of the data, which does not depend on $\theta$. The binomial coefficient does not depend on $\theta$ either. A density is fixed by its shape, since its area must be $1$.`),
        note('Why the predictive chance is the mean', S`For each value of $\theta$ the next success has probability $\theta$. Average over the posterior: $\int \theta\, p(\theta \mid D)\, d\theta$, which is the posterior mean.`),
        note('Two successes in a row', S`The first has probability $\frac{a'}{a'+b'}$ under Beta$(a', b')$. After it, the posterior is Beta$(a'+1, b')$. Multiply to get $\frac{a'}{a'+b'} \cdot \frac{a'+1}{a'+b'+1}$.`)
      ]
    },
    cliffhanger: { question: 'Which statistical assumptions fail for financial time series and asset prices, and what diagnostic checks apply?', targetModuleId: 'quant-stochastic', targetTopicId: 'statistical-inference-rigor', label: 'Continue to Statistical Inference' },

    exercises: [
      choice('easy', S`A prior for a share is Beta$(3,7)$. What does it say?`,
        [S`The share is exactly $0.3$.`, S`Values near $0.3$ are more plausible than values near $0.9$, and much uncertainty remains.`, S`There have been $3$ successes in $7$ trials.`, S`The share is most likely above $0.7$.`], 1,
        S`<p>The mean is $\frac{a}{a+b}$.</p>`, S`The mean is $0.3$, and a sum of $10$ leaves a wide spread.`,
        { 0: 'A prior is a distribution over many values.', 2: S`In the counting picture the parameters act like $3$ successes and $7$ failures. They express belief and are not observed data.`, 3: S`The density is concentrated around $0.3$.` }),
      choice('medium', S`Two analysts have priors Beta$(2,2)$ and Beta$(30,30)$ and see the same data: $9$ successes in $10$. Whose posterior mean is closer to $0.9$?`,
        [S`The analyst with Beta$(2,2)$`, S`The analyst with Beta$(30,30)$`, 'Both means are equal.', 'It depends on the order of the outcomes.'], 0,
        S`<p>Which prior counts as fewer trials?</p>`, S`The means are $\frac{11}{14} \approx 0.79$ and $\frac{39}{70} \approx 0.56$.`,
        { 1: S`This prior counts as $60$ trials and holds the mean near $0.5$.`, 2: 'The priors carry different weight.', 3: 'Only the counts enter the likelihood for independent trials.' }),
      choice('medium', S`A posterior gives a $95\%$ credible interval $(0.2, 0.4)$. Which reading is correct?`,
        [S`$95\%$ of future data fall in it.`, S`The method captures the true value in $95\%$ of repeated samples whatever the prior.`, S`Given the model and the prior, $\theta$ lies in it with probability $0.95$.`, S`The share is $0.3$ with probability $0.95$.`], 2,
        S`<p>What is the probability a statement about?</p>`, 'The credible interval is a statement about the unknown share under the posterior.',
        { 0: 'The interval concerns the share. Single observations are successes or failures.', 1: 'Repeated-sample coverage is the frequentist property of a confidence interval, which a Bayesian credible interval does not guarantee for every prior.', 3: 'A single exact value has probability zero under a density.' }),
      choice('medium', S`A prior gives zero density to every share above $0.5$. The data are $95$ successes in $100$. What is true of the posterior?`,
        ['It moves to about 0.95.', 'It gives zero density above 0.5.', 'It becomes flat.', 'It cannot be computed, because the data are impossible.'], 1,
        S`<p>The posterior is a product.</p>`, 'Zero times any likelihood is zero. The posterior piles up just below 0.5.',
        { 0: 'The prior has ruled out that range.', 2: 'The data favor the largest share that the prior allows.', 3: 'The data are very unlikely under these values, yet possible.' }),
      choice('hard', S`The posterior is Beta$(8,4)$. Why is the chance of two successes in the next two trials not exactly $\left(\frac{8}{12}\right)^2$?`,
        ['The trials cannot be independent for any fixed share.', 'The mode should be used in place of the mean.', 'The formula needs the confidence interval.', 'A first success raises the plausibility of large shares, which raises the chance of the second.'], 3,
        S`<p>What do you learn from the first of the two trials?</p>`, S`The chance is $\frac{8}{12}\cdot\frac{9}{13} \approx 0.46$, above $\frac{4}{9} \approx 0.44$.`,
        { 0: S`Given $\theta$, they are independent. The dependence comes from not knowing $\theta$.`, 1: 'Plugging in any single value ignores the uncertainty.', 2: 'No interval enters the computation.' }),
      choice('hard', S`You check a posterior for $\theta$ after choosing the prior to match the data you had already seen. What is the problem?`,
        ['The data are counted twice, so the result looks more certain than it is.', 'The posterior is no longer a Beta density.', 'The mean moves away from the observed share.', 'Nothing, since priors are free.'], 0,
        S`<p>How often do the data enter?</p>`, 'The prior must rest on other knowledge. Reusing the data narrows the posterior without new evidence.',
        { 1: 'The family does not change.', 2: 'A prior fitted to the data pulls the mean toward the observed share.', 3: 'A prior must be defensible from information apart from these data.' })
    ],

    freeResponse: [
      typed('easy', S`A prior is Beta$(6,4)$. What is its mean?`, 0.6, () => betaMean(6, 4), S`Use $\frac{a}{a+b}$.`, S`$\frac{6}{10} = 0.6$.`, 0.001),
      typed('easy', S`A flat prior Beta$(1,1)$ meets $13$ successes in $20$ trials. What is the second parameter of the posterior?`, 8, () => 1 + [...Array(20).keys()].filter(i => i >= 13).length, 'Add the failures.', S`$1 + 7 = 8$.`),
      typed('easy', S`A posterior is Beta$(12,8)$. What is the chance that the next trial succeeds?`, 0.6, () => betaMean(12, 8), 'The predictive chance is the posterior mean.', S`$\frac{12}{20} = 0.6$.`, 0.001),
      typed('medium', S`A prior Beta$(2,6)$ meets $9$ successes in $12$ trials. Find the posterior mean.`, 0.55, () => betaMean(11, 9), S`Add $9$ and $3$ to the parameters.`, S`The posterior is Beta$(11,9)$ with mean $\frac{11}{20} = 0.55$.`, 0.001),
      typed('medium', S`A prior has $a + b = 20$. The data have $n = 60$. What weight does the prior mean receive in the posterior mean?`, 0.25, () => 1 - 60 / 80, S`Use $\frac{a+b}{a+b+n}$.`, S`$\frac{20}{80} = 0.25$.`),
      typed('medium', S`A prior is Beta$(4,4)$. After $10$ trials the posterior mean is $0.5$. How many successes occurred?`, 5, () => [...Array(11).keys()].find(k => Math.abs((4 + k) / 18 - 0.5) < 1e-9), S`Solve $\frac{4+k}{18} = 0.5$.`, S`$4 + k = 9$, so $k = 5$.`),
      typed('medium', S`For the flat prior and $0$ successes in $8$ trials, what is the chance that the next trial succeeds?`, 0.1, () => betaMean(1, 9), 'The posterior is not concentrated at zero.', S`The posterior is Beta$(1,9)$ with mean $0.1$. The observed share is $0$.`, 0.001),
      typed('medium', S`A Beta$(9,5)$ posterior has its peak, the mode, at $\frac{a-1}{a+b-2}$. Give the mode to three decimals.`, 0.667, () => { let best = 0, top = 0; for (let i = 1; i < 30000; i++) { const t = i / 30000, v = t ** 8 * (1 - t) ** 4; if (v > top) { top = v; best = t; } } return best; }, S`Here $a - 1 = 8$.`, S`$\frac{8}{12} \approx 0.667$.`, 0.001),
      typed('hard', S`A posterior is Beta$(3,1)$. What is the probability that $\theta > 0.5$?`, 0.875, () => 1 - betaArea(3, 1, 0.5), S`The density is $3\theta^2$.`, S`$P(\theta > 0.5) = 1 - 0.5^3 = 0.875$.`, 0.001),
      typed('hard', S`A posterior is Beta$(8,4)$. Find the chance that both of the next two trials succeed, to three decimals.`, 0.462, () => betaIntegral(10, 4) / betaIntegral(8, 4), S`Update after the first success.`, S`$\frac{8}{12} \cdot \frac{9}{13} \approx 0.462$.`, 0.001),
      typed('hard', S`A flat prior meets $n$ successes in $n$ trials. How large must $n$ be for the chance of another success to reach $0.95$?`, 18, () => { let n = 0; while ((n + 1) / (n + 2) < 0.95) n++; return n; }, S`The posterior is Beta$(n+1, 1)$.`, S`$\frac{n+1}{n+2} \ge 0.95$ gives $n \ge 18$.`)
    ],

    multiPart: [{
      difficulty: 'medium', question: S`A factory expects few faulty parts and uses the prior Beta$(1,9)$. An inspection finds $4$ faulty parts in $30$.`,
      parts: [
        part('What is the first parameter of the posterior?', 5, () => 1 + 4, S`$1 + 4 = 5$.`),
        part('What is the second parameter of the posterior?', 35, () => 9 + 30 - 4, S`$9 + 26 = 35$.`),
        part('What is the posterior mean?', 0.125, () => betaMean(5, 35), S`$\frac{5}{40} = 0.125$.`, 0.001),
        part(S`The prior mean is $0.1$ and the observed share is $\frac{4}{30}$. What weight does the observed share receive?`, 0.75, () => (0.125 - 0.1) / (4 / 30 - 0.1), S`$\frac{30}{40} = 0.75$.`, 0.001)
      ],
      completionMessage: 'The mean lies three quarters of the way from the prior mean to the observed share.'
    }],

    strategySelect: [
      strategy('medium', 'A new drug is tried on 8 patients and all improve. A colleague wants to report that the success share is 1. What do you do?',
        ['Report 1, because every patient improved', 'State a prior from earlier evidence and report the posterior with an interval', 'Wait to report anything until a failure occurs'], 1,
        'A share of 1 from 8 patients hides the uncertainty. The posterior shows which shares remain plausible.',
        { 0: 'Eight successes are compatible with many shares below 1.', 2: 'The data already carry information.' }),
      strategy('medium', 'Two teams disagree about the right prior. The data are moderate in number. What makes the report honest?',
        ['Use the prior of the senior team', 'Average the two priors and hide the difference', 'Report the posterior under both priors and say whether the conclusion changes'], 2,
        'A sensitivity analysis shows how much the conclusion depends on the choice.',
        { 0: 'Rank is not evidence about the share.', 1: 'The reader cannot then see that the choice matters.' })
    ],

    fadedExamples: [{
      difficulty: 'medium', problem: S`A prior is Beta$(3,3)$. The data are $14$ successes in $18$ trials. Find the posterior mean.`,
      steps: [
        given('Add successes to the first parameter and failures to the second.'),
        blank('What is the new first parameter?', 17, S`$3 + 14 = 17$.`, 'Add the successes.'),
        blank('What is the new second parameter?', 7, S`$3 + 4 = 7$.`, S`There were $18 - 14$ failures.`),
        blank('What is the posterior mean, to three decimals?', 0.708, S`$\frac{17}{24} \approx 0.708$.`, 'Divide the first parameter by the sum.', 0.001)
      ],
      completionMessage: S`The mean lies between $0.5$ and $\frac{14}{18} \approx 0.778$.`
    }],

    stepBuilder: [{
      difficulty: 'medium', question: S`Derive the posterior for a share with a Beta$(a,b)$ prior.`,
      steps: steps(S`Write the prior as proportional to $\theta^{a-1}(1-\theta)^{b-1}$.`, S`Write the likelihood of $k$ successes in $n$ trials as proportional to $\theta^{k}(1-\theta)^{n-k}$.`, 'Multiply the prior by the likelihood.', S`Add the exponents: $\theta^{a+k-1}(1-\theta)^{b+n-k-1}$.`, S`Recognize the shape of Beta$(a+k,\; b+n-k)$, whose constant makes the area $1$.`),
      explanation: 'The shape identifies the density, so the constant never has to be computed by hand.'
    }],

    flashCards: [
      card('define', 'What is the posterior proportional to?', 'The prior times the likelihood.'),
      card('apply', S`Update Beta$(a,b)$ with $k$ successes in $n$ trials.`, S`Beta$(a+k,\; b+n-k)$.`),
      card('contrast', 'Credible interval against confidence interval?', 'A credible interval holds posterior probability for the unknown. A confidence level describes how often the method captures the fixed value over repeated samples.'),
      card('apply', 'What does the posterior mean average?', S`The prior mean and the observed share, with weights in the ratio $a+b$ to $n$.`)
    ],
    verificationHabits: [
      habit('Stay between', 'The posterior mean lies between the prior mean and the observed share.'),
      habit('Try another prior', 'If a reasonable prior changes the conclusion, say so.'),
      habit('No data, no change', S`Set $n = 0$. The update must return the prior.`)
    ],
    counterexamples: [
      counter('A flat prior expresses no opinion at all.', S`A uniform density on $\theta \in [0, 1]$ assigns probability $0.5$ to odds in $[0, 1]$ and $0.5$ to odds in $(1, \infty)$, so the induced prior on the odds scale is strongly nonuniform.`, 'Every prior takes a position on some scale.'),
      counter('With enough data any two priors lead to the same posterior.', S`A prior with zero density above $0.5$ stays at zero there, however many successes arrive.`, 'Data overrule priors only where the prior allows the value.')
    ]
  });
})();
