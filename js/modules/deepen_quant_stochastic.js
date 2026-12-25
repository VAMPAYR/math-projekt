/* Deeper practice and explanations for quant-stochastic. See docs/contributor-blueprint.md. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Short forms of the practice formats in CONTRIBUTING.md. */
  const mc = (difficulty, question, options, correctIndex, hint, correctExplanation, wrongExplanations) => ({ difficulty, question, options, correctIndex, hint, correctExplanation, wrongExplanations });
  const fr = (difficulty, question, answer, tolerance, verify, hint, explanation) => ({ difficulty, question, accept: [answer], tolerance, verify, placeholder: 'Number', hint, explanation });
  const part = (question, answer, tolerance, verify, explanation) => ({ question, accept: [answer], tolerance, verify, placeholder: 'Number', explanation });

  /* Numerical helpers: each verify computes the answer from the givens, by another route than the explanation where one exists. */
  const sum = list => list.reduce((a, b) => a + b, 0);
  const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
  const integral = (f, a, b, n = 2000) => { const h = (b - a) / n; let t = f(a) + f(b); for (let i = 1; i < n; i++) t += (i % 2 ? 4 : 2) * f(a + i * h); return t * h / 3; };
  const density = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const below = z => 0.5 + integral(density, 0, z);
  const solve = (f, lo, hi) => { const up = f(hi) > f(lo); for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if ((f(mid) > 0) === up) hi = mid; else lo = mid; } return (lo + hi) / 2; };
  /* The minimizer of a function with one valley, by golden section. */
  const lowest = (f, a, b) => { const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 120; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) < f(d)) b = d; else a = c; } return (a + b) / 2; };

  window.DeepenContent.teach('quant-stochastic', {
    'statistical-inference-rigor': S`
      <h4>A function of an estimate</h4>
      <p>You estimate a rate $\lambda$ and want the mean wait $1/\lambda$. The maximum likelihood estimate of a function $g(\theta)$ is $g(\hat\theta)$, so no second fit is needed. The error carries over through the slope. The <strong>delta method</strong> says that for a small error $$\mathrm{SE}\bigl(g(\hat\theta)\bigr) \approx |g'(\theta)|\,\mathrm{SE}(\hat\theta).$$ With $\hat\lambda = 2 \pm 0.2$ per minute, the mean wait is $0.5$ minutes, and its standard error is about $\frac{1}{2^2}(0.2) = 0.05$ minutes. The rule replaces $g$ by its tangent line. It fails where the slope is zero, and it is poor where the curve bends within one standard error.</p>
      <h4>Observations that repeat each other</h4>
      <p>The formula $\sigma/\sqrt{n}$ needs uncorrelated observations. Suppose neighbors have correlation $\phi$, and values $k$ steps apart have correlation $\phi^k$. For large $n$, the mean then varies as if you had only $$n_{\mathrm{eff}} \approx n\,\frac{1-\phi}{1+\phi}$$ independent values. With $\phi = 0.5$, a record of $900$ readings carries the information of $300$ about the mean. A test that uses $n = 900$ reports a standard error that is too small and finds effects that do not exist.</p>
      <h4>The best of many estimates</h4>
      <p>Test $m$ rules that all have a true mean of zero, and keep the one with the largest sample mean. Each estimate is unbiased, but the largest one is not. With independent normal errors of equal standard error, the winner of $2$ rules averages $0.56$ standard errors, the winner of $20$ averages $1.87$, and the winner of $100$ averages $2.51$. The bias grows with the number of rules tried and with the noise in each estimate. It is smaller when the rules resemble each other, because then you made fewer separate attempts.</p>
      <p>Two repairs work. Measure the chosen rule on data that played no part in the choice. Or build the null distribution of the winner: shuffle the returns against the signals so that no rule can have skill, repeat the whole search, and record the best result each time. This assumes returns without serial dependence.</p>`,

    'time-series-stationarity': S`
      <h4>Read the fingerprints of a model</h4>
      <p>The <strong>partial autocorrelation</strong> at lag $k$ is the correlation between $X_t$ and $X_{t-k}$ after a linear fit on the values between them has been removed from both. Two patterns separate the simplest models. For $\mathrm{AR}(p)$ the partial autocorrelation is zero beyond lag $p$, and the autocorrelation fades. For $\mathrm{MA}(q)$ the autocorrelation is zero beyond lag $q$, and the partial autocorrelation fades.</p>
      <p>For $X_t = \varepsilon_t + \theta\varepsilon_{t-1}$, only neighbors share a shock, and $\rho_1 = \theta/(1+\theta^2)$. This never exceeds $\frac12$ in size. The values $\theta$ and $1/\theta$ give the same $\rho_1$. With a matching shock variance all autocovariances agree, so autocorrelations cannot separate them. The convention is to take $|\theta| < 1$. The model is then <strong>invertible</strong>: the current shock can be computed from present and past values.</p>
      <p>A sample autocorrelation is an estimate. For $n$ independent values it scatters around zero with standard error about $1/\sqrt{n}$, which gives the usual band $\pm 1.96/\sqrt{n}$. About one lag in twenty falls outside that band by chance.</p>
      <h4>Forecast, and say how wrong you may be</h4>
      <p>Let an $\mathrm{AR}(1)$ series have mean $\mu$. Its best forecast $k$ steps ahead is $\mu + \phi^k (X_t - \mu)$, and the variance of the forecast error is $$\sigma^2\bigl(1 + \phi^2 + \dots + \phi^{2(k-1)}\bigr) = \sigma^2\,\frac{1-\phi^{2k}}{1-\phi^2}.$$ The forecast slides back to the mean, and the error variance climbs to the stationary variance. A random walk behaves differently. Its forecast stays at the last value, and the error variance $k\sigma^2$ grows without limit.</p>
      <p>In a $\mathrm{GARCH}(1,1)$ model with long-run variance $V$, the expected variance $k$ steps after tomorrow is $V + (\alpha+\beta)^k(\sigma_{t+1}^2 - V)$. A calm or violent spell is expected to fade: its distance from $V$ shrinks by the factor $\alpha + \beta$ per step.</p>
      <h4>Choose a model, then test what is left</h4>
      <p>Adding parameters to a model never lowers its maximized likelihood. The criteria $\mathrm{AIC} = 2k - 2\ell$ and $\mathrm{BIC} = k\ln n - 2\ell$ charge for the number of parameters $k$, where $\ell$ is the maximized log-likelihood. Lower is better. After the choice, the residuals should look like white noise. Check their squares as well, because leftover correlation there means that the variance still moves.</p>
      <h4>Seasons, linked trends, and overlapping horizons</h4>
      <p>A pattern that repeats every $s$ steps makes the mean depend on the date. The <strong>seasonal difference</strong> $X_t - X_{t-s}$ removes a fixed pattern of this kind. For monthly data, $s = 12$. It also turns a straight trend into a constant. Apply only the differences that the data need, because each one adds noise and shortens the record.</p>
      <p>Two random walks can share one trend. If $X_t$ and $Y_t$ both wander, but $Y_t - \beta X_t$ is stationary, the pair is called <strong>cointegrated</strong>. Then the gap between them returns to its mean, although neither series does. Two unrelated random walks also give convincing regressions, so test the residuals for a unit root. The usual critical values are too lenient here, because $\beta$ was chosen to make the residuals small.</p>
      <p>Returns over $k$ steps, recorded at every step, share most of their parts. For uncorrelated one-step returns with constant variance, the $k$-step returns have autocorrelation $1 - j/k$ at lag $j < k$. A regression of long returns on a slowly moving predictor then shows a large $R^2$ and a large naive $t$-statistic more often than chance should allow. Use standard errors that account for the overlap, or keep only returns that share no steps.</p>`,

    'applied-convex-optimization': S`
      <h4>How fast does descent arrive?</h4>
      <p>Take a quadratic valley whose curvature lies between $\lambda_{\min} > 0$ and $\lambda_{\max}$. The best fixed step for gradient descent is $2/(\lambda_{\min} + \lambda_{\max})$, and each step then multiplies the error by at most $$\frac{\kappa - 1}{\kappa + 1}, \qquad \kappa = \frac{\lambda_{\max}}{\lambda_{\min}}.$$ With $\kappa = 3$ the error is at least halved at every step. With $\kappa = 99$ the factor is $0.98$, and halving takes about $34$ steps. The long axis of the valley sets the pace, while the steep axis limits the step. A change of units that makes the curvatures similar repairs this.</p>
      <h4>A lower bound from the multipliers</h4>
      <p>Minimize $f(x)$ subject to $g(x) \le 0$, and pick any $\lambda \ge 0$. At a feasible point the term $\lambda g(x)$ is zero or negative, so $f(x) + \lambda g(x) \le f(x)$. The unconstrained minimum of the left side, called the <strong>dual function</strong> $d(\lambda)$, is a lower bound on the answer you want. A solver can stop when a feasible value and a bound are close, because the answer lies between them. For a convex problem with a strictly feasible point, the best bound equals the minimum.</p>
      <h4>The optimizer finds your errors</h4>
      <p>Suppose the objective contains estimates. The optimizer looks for the choice that seems best, and a choice can seem best because its error was lucky. So the promised value is too good on average. Correlation makes this worse. Maximize $\mu^T w - \frac{\gamma}{2} w^T \Sigma w$ for two assets with equal variance $\sigma^2$ and correlation $\rho$. The solution satisfies $$w_1 - w_2 = \frac{\mu_1 - \mu_2}{\gamma\sigma^2(1-\rho)}.$$ At $\rho = 0.95$, an error in the estimated difference of means is multiplied by $20$ compared with $\rho = 0$. The mathematics of the optimum is right. The inputs do not deserve that much trust, which is why limits on the weights and shrinkage of the estimates help.</p>`
  });

  window.DeepenContent.add('quant-stochastic', {
    'statistical-inference-rigor': {
      prereqRecap: [
        { term: 'Standard error', definition: S`The standard deviation of an estimate over repeated samples. For the mean of $n$ independent values it is $\sigma/\sqrt{n}$.` },
        { term: 'p-value', definition: 'The probability, computed as if the null hypothesis were true, of a result at least as extreme as the one observed.' },
        { term: 'Second derivative', definition: 'It measures how a curve bends. At a maximum it is zero or negative, and a larger size means a sharper peak.' }
      ],
      formalDefinitions: [
        { term: 'Delta Method', symbol: S`$\mathrm{SE}(g(\hat\theta)) \approx |g'(\theta)|\,\mathrm{SE}(\hat\theta)$`, definition: S`If $\hat\theta$ is approximately normal around $\theta$ with a small standard error and $g$ is differentiable with $g'(\theta) \neq 0$, then $g(\hat\theta)$ is approximately normal around $g(\theta)$ with this standard error.` },
        { term: 'Effective Sample Size', symbol: S`$n_{\mathrm{eff}} \approx n\,\dfrac{1-\phi}{1+\phi}$`, definition: S`The number of independent values whose mean would have the same variance as the mean of $n$ dependent values. This form holds for large $n$ and autocorrelation $\phi^k$ at lag $k$, with $|\phi| < 1$.` },
        { term: 'Selection Bias of a Maximum', symbol: S`$\mathbb{E}\bigl[\max_i \hat\mu_i\bigr] \ge \max_i \mu_i$`, definition: S`The expected value of the largest of several unbiased estimates is at least the largest true value. When the true values are equal, the excess grows with the number of independent candidates and with their standard errors.` }
      ],
      examples: [
        {
          title: 'From a rate to a probability',
          problem: S`From $n = 100$ independent exponential waits you estimate $\hat\lambda = 0.5$ per hour. Estimate the probability that a wait exceeds $2$ hours, and give its standard error.`,
          steps: [
            { title: 'Carry the estimate over', content: S`For an exponential wait, $P(X > 2) = e^{-2\lambda}$. Its estimate is $e^{-2(0.5)} = e^{-1} \approx 0.368$.`, why: S`The maximum likelihood estimate of a function is the function of the estimate.` },
            { title: 'Find the error of the rate', content: S`$\mathrm{SE}(\hat\lambda) \approx \hat\lambda/\sqrt{n} = 0.5/10 = 0.05$ per hour.`, why: S`The information is $n/\lambda^2$.` },
            { title: 'Multiply by the slope', content: S`$g(\lambda) = e^{-2\lambda}$ has $|g'(\lambda)| = 2e^{-2\lambda} \approx 0.736$. So the standard error is about $0.736 \times 0.05 \approx 0.037$.`, why: 'Over a small error, the curve is close to its tangent line.' },
            { title: 'Test the straight-line step', content: S`Moving $\hat\lambda$ by $\pm 1.96 \times 0.05$ and transforming the ends gives $0.302$ to $0.448$. The delta method gives $0.296$ to $0.440$. The two agree to about $0.01$.`, why: S`If they disagreed strongly, the curve would bend too much for the tangent line.` }
          ]
        }
      ],
      exercises: [
        mc('easy', S`A maximum likelihood fit gives $\hat\lambda = 3$ per hour. What is the maximum likelihood estimate of $\lambda^2$?`,
          [S`$9$, minus the variance of $\hat\lambda$`, S`$9$`, S`It needs a new fit in terms of $\lambda^2$`, S`$3$`], 1,
          'Relabeling the parameter does not change which model fits best.', S`The best-fitting model has rate $3$, and in that model $\lambda^2 = 9$.`,
          { 0: S`This adjustment aims at an unbiased estimate. Maximum likelihood makes no such correction.`, 2: S`A new fit would find the same model, so it would return $9$.`, 3: S`This is the estimate of $\lambda$. The question asks about its square.` }),
        mc('medium', S`A sensor reports once per second, and neighboring readings are strongly and positively correlated. An analyst uses $s/\sqrt{n}$ as the standard error of the mean. What goes wrong?`,
          ['The sample mean becomes biased', 'The standard error is too large, so real effects are missed', 'The standard error is too small, so tests reject too often', 'Nothing, because the number of readings is large'], 2,
          'How much new information does each reading add?', S`Readings that repeat each other add less information than $n$ independent ones, so the true error is larger than the formula says.`,
          { 0: 'Correlation between readings leaves the expected value of the mean unchanged.', 1: 'This happens with negative correlation, where errors cancel.', 3: S`The ratio $(1-\phi)/(1+\phi)$ does not approach $1$ as $n$ grows.` }),
        mc('medium', S`Fifty independent rules have a true mean of zero. You report the sample mean of the best one. Which statement is correct?`,
          ['Its expected value is above zero, although each single estimate is unbiased', 'Its expected value is zero, because each estimate is unbiased', 'It is biased only if the returns are not normal', 'The bias disappears when you test more rules'], 0,
          'Which rule wins, on average: one with a lucky sample or one with an unlucky sample?', S`Winning selects for lucky errors. The average of the winner is therefore above zero.`,
          { 1: 'Each rule is unbiased when it is chosen in advance. The winner was chosen because of its result.', 2: 'The bias appears for any distribution with spread.', 3: 'More rules give more chances for a lucky error, so the bias grows.' }),
        mc('hard', S`The true parameter is $\theta = 1$, and $\hat\theta$ has a small standard error. For which function does the delta method give a standard error of zero, which is misleading?`,
          [S`$\ln\theta$`, S`$1/\theta$`, S`$\theta^2$`, S`$(\theta - 1)^2$`], 3,
          S`Compute each slope at $\theta = 1$.`, S`The slope $2(\theta - 1)$ is $0$ at $\theta = 1$. The estimate still varies, because $(\hat\theta - 1)^2$ is above zero whenever $\hat\theta \neq 1$.`,
          { 0: S`The slope is $1/\theta = 1$, so the method works.`, 1: S`The slope is $-1/\theta^2 = -1$, so the method works.`, 2: S`The slope is $2\theta = 2$, so the method works.` })
      ],
      freeResponse: [
        fr('easy', S`A counter records $3, 5, 4, 0, 8$ particles in five equal intervals. The model is Poisson with one rate $\lambda$ per interval. What is the maximum likelihood estimate of $\lambda$?`, 4, 0.001,
          () => lowest(l => sum([3, 5, 4, 0, 8].map(k => l - k * Math.log(l))), 0.5, 12), S`Set the slope of $\sum (k_i \ln\lambda - \lambda)$ to zero.`, S`$\frac{20}{\lambda} - 5 = 0$ gives $\hat\lambda = 4$, the mean count.`),
        fr('easy', S`In $100$ independent trials, $20$ succeed. Use the plug-in formula to find the standard error of the estimated success probability. Give two decimals.`, 0.04, 0.0005,
          () => 1 / Math.sqrt(20 / 0.2 ** 2 + 80 / 0.8 ** 2), S`The variance of a proportion is $p(1-p)/n$.`, S`$\sqrt{0.2 \times 0.8/100} = 0.04$. The Fisher information gives the same value.`),
        fr('medium', S`A fit gives $\hat\lambda = 4$ per hour with standard error $0.4$ per hour. Use the delta method to find the standard error of the mean wait $1/\hat\lambda$, in hours. Give three decimals.`, 0.025, 0.0002,
          () => Math.abs(slope(l => 1 / l, 4)) * 0.4, S`The slope of $1/\lambda$ is $-1/\lambda^2$.`, S`$\frac{1}{16} \times 0.4 = 0.025$ hours, or $1.5$ minutes.`),
        fr('medium', S`A long record holds $1200$ values with autocorrelation $0.6^k$ at lag $k$. About how many independent values would give the same precision for the mean?`, 300, 0.5,
          () => 1200 / (1 + 2 * sum(Array.from({ length: 200 }, (_, k) => 0.6 ** (k + 1)))), S`Use $n(1-\phi)/(1+\phi)$.`, S`$1200 \times \frac{0.4}{1.6} = 300$.`),
        fr('medium', S`A thermometer gives $400$ readings with standard deviation $10$ mK and autocorrelation $0.28^k$ at lag $k$. What is the standard error of the mean, in mK? Give two decimals.`, 0.67, 0.005,
          () => Math.sqrt(100 / 400 * (1 + 2 * sum(Array.from({ length: 399 }, (_, k) => (1 - (k + 1) / 400) * 0.28 ** (k + 1))))), 'Find the effective sample size first.', S`$n_{\mathrm{eff}} \approx 400 \times \frac{0.72}{1.28} = 225$, so the error is $10/15 \approx 0.67$ mK. Independence would have given $0.5$ mK.`),
        fr('medium', S`Twelve independent tests of true null hypotheses each use the level $0.01$. What is the probability of at least one false alarm? Give three decimals.`, 0.114, 0.0005,
          () => { let none = 1; for (let i = 0; i < 12; i++) none *= 0.99; return 1 - none; }, 'Find the probability of no false alarm first.', S`$1 - 0.99^{12} \approx 0.114$.`),
        fr('medium', S`Eight sorted p-values are $0.003$, $0.011$, $0.019$, $0.032$, $0.040$, $0.21$, $0.35$, $0.60$. How many does the Benjamini-Hochberg procedure reject at $q = 0.05$?`, 2, 0,
          () => { const p = [0.003, 0.011, 0.019, 0.032, 0.04, 0.21, 0.35, 0.6]; let k = 0; p.forEach((v, i) => { if (v <= (i + 1) * 0.05 / 8) k = i + 1; }); return k; }, S`Compare $p_{(k)}$ with $k \times 0.00625$.`, S`The limits begin $0.00625$, $0.0125$, $0.01875$, $0.025$, $0.03125$. The third value, $0.019$, just misses its limit, and no later value passes. So $k = 2$.`),
        fr('hard', S`Two unbiased estimates have the same true value and independent normal errors with standard error $0.6$. You always report the larger one. By how much does it exceed the true value on average? Give three decimals.`, 0.339, 0.0006,
          () => 0.6 * integral(z => 2 * z * density(z) * below(z), -7, 7, 400), S`For two independent standard normal values, the mean of the larger one is $1/\sqrt{\pi}$.`, S`$0.6/\sqrt{\pi} \approx 0.339$. The bias is more than half a standard error with only two candidates.`),
        fr('hard', S`Fifty independent exponential waits add up to $40$ minutes. Compute the likelihood ratio statistic $2[\ell(\hat\lambda) - \ell(1)]$ for the null hypothesis $\lambda = 1$ per minute. Give two decimals.`, 2.31, 0.005,
          () => { const l = r => 50 * Math.log(r) - 40 * r; return 2 * (l(lowest(r => -l(r), 0.2, 5)) - l(1)); }, S`Here $\ell(\lambda) = 50\ln\lambda - 40\lambda$ and $\hat\lambda = 1.25$.`, S`$2[50\ln 1.25 - 50 + 40] \approx 2.31$. For large samples, values above $3.84$ are rejected at the 5% level, so these waits agree with a rate of $1$.`),
        fr('hard', S`A laboratory screens $1000$ compounds, of which $40$ are active. Its test uses level $0.05$ and finds an active compound with probability $0.8$. What fraction of the positive results are false, on average? Use expected counts and give one decimal.`, 0.6, 0.001,
          () => { const f = 0.05 * (1000 - 40), t = 0.8 * 40; return f / (f + t); }, 'Count false positives and true positives separately.', S`$960 \times 0.05 = 48$ false positives and $40 \times 0.8 = 32$ true ones. $\frac{48}{80} = 0.6$, although every single test has a 5% false-positive rate.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`Ten independent rules have no skill. Each has an estimated mean daily return with a normal error and a standard error of $0.04$ percentage points. You keep the rule with the largest estimate. How large must the winner look before it is surprising?`,
          parts: [
            part(S`One rule passes when $z > 1.645$, which has probability $0.05$. What is the probability that at least one of the ten passes? Give three decimals.`, 0.401, 0.0005, () => 1 - Math.exp(10 * Math.log(0.95)), S`$1 - 0.95^{10} \approx 0.401$.`),
            part(S`What tail probability per rule makes the chance for the best of ten exactly $0.05$? Give four decimals.`, 0.0051, 0.00005, () => solve(a => 1 - (1 - a) ** 10 - 0.05, 0, 0.1), S`Solve $1 - (1-a)^{10} = 0.05$: $a = 1 - 0.95^{0.1} \approx 0.0051$. Bonferroni gives the slightly stricter $0.0050$.`),
            part(S`Which value of $z$ has this tail probability above it? Use software or a table, and give two decimals.`, 2.57, 0.006, () => solve(z => below(z) ** 10 - 0.95, 1, 4), S`$\Phi(2.57) \approx 0.9949$.`),
            part(S`What estimated mean must the winner exceed, in percentage points per day? Give three decimals.`, 0.103, 0.0006, () => 0.04 * solve(z => below(z) ** 10 - 0.95, 1, 4), S`$2.57 \times 0.04 \approx 0.103$, compared with $0.066$ for a single rule chosen in advance.`),
            part(S`Check a limit. If the ten rules were exact copies of one rule, what would be the probability that at least one passes $z > 1.645$?`, 0.05, 0.0005, () => integral(z => (Array(10).fill(z).some(v => v > 1.6448536) ? density(z) : 0), -8, 8, 16000), S`Copies pass or fail together, so the chance is that of one rule, $0.05$. The number of separate attempts matters, and copies add none.`)
          ],
          completionMessage: S`The hurdle for the best of ten is $2.57$ standard errors, where a single planned test needs $1.645$.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'hard', scenario: 'You tried 200 signals on one ten-year data set and kept the signal with the largest mean. You want an honest p-value for it.',
          options: ['Run a t-test on the returns of the chosen signal', 'Compute a bootstrap interval for the chosen signal alone', 'Shuffle the returns against the signals to remove any skill, repeat the search over all 200 signals, and compare the real winner with the winners of the shuffles', 'Report the average p-value of the 200 signals'], correctIndex: 2,
          explanation: 'The reference distribution must contain the step that created the bias, and that step is the search.',
          wrongExplanations: { 0: 'A t-test assumes that the signal was fixed before anyone saw the data.', 1: 'This measures the noise of one signal. It ignores how that signal was chosen.', 3: 'The average mixes 200 different questions and says nothing about the winner.' }
        }
      ],
      flashCards: [
        { type: 'apply', front: S`How does an error in $\hat\theta$ carry over to $g(\hat\theta)$?`, back: S`Multiply the standard error by the size of the slope: $|g'(\theta)|\,\mathrm{SE}(\hat\theta)$. It needs a small error and a slope that is not zero.` },
        { type: 'apply', front: S`How many independent values are $n$ values with autocorrelation $\phi^k$ worth?`, back: S`About $n\,\frac{1-\phi}{1+\phi}$ for estimating the mean, when $n$ is large.` },
        { type: 'contrast', front: 'Each estimate is unbiased. Is the largest of them unbiased?', back: 'No. The largest estimate tends to have a lucky error. Its bias grows with the number of candidates and with their noise.' }
      ],
      verificationHabits: [
        { check: 'Dimensions', detail: S`A rate per minute has a standard error per minute, and its Fisher information is in minutes squared. After a delta-method step, check that the unit changed with the quantity.` },
        { check: 'Limiting case', detail: S`Set $\phi = 0$ in the effective sample size and you get $n$. Set $m = 1$ in a correction for many tests and you get the ordinary test.` },
        { check: 'Count the attempts', detail: 'Write down how many rules, windows, and settings were tried before the reported one. Include the ones that were dropped.' },
        { check: 'Independence', detail: 'Plot the residuals in time order and compute their autocorrelation before you trust a formula with the square root of the sample size.' }
      ],
      counterexamples: [
        { claim: 'If every estimate is unbiased, then the largest one is unbiased too.', breaks: S`Take two estimates of a true value $0$ with independent standard normal errors. The larger one averages $1/\sqrt{\pi} \approx 0.56$.`, lesson: 'Unbiasedness holds for a quantity that was fixed in advance. Choosing by the result breaks it.' },
        { claim: S`Twice as many observations always shrink the standard error by the factor $\sqrt{2}$.`, breaks: S`Copy each of $100$ readings once. The mean is unchanged, so its true error is unchanged, but $s/\sqrt{200}$ claims an error about $29\%$ smaller.`, lesson: S`The factor $\sqrt{n}$ counts independent information.` }
      ]
    },

    'time-series-stationarity': {
      prereqRecap: [
        { term: 'White noise', definition: S`Uncorrelated values with mean $0$ and one constant variance.` },
        { term: 'Autocorrelation', definition: S`The correlation $\rho_k$ between values of one series that are $k$ steps apart.` },
        { term: 'Variance of a sum', definition: 'For uncorrelated terms, the variance of the sum is the sum of the variances. Multiplying a term by a constant multiplies its variance by the square of the constant.' }
      ],
      formalDefinitions: [
        { term: 'Partial Autocorrelation', symbol: S`$\phi_{kk}$`, definition: S`The correlation between $X_t$ and $X_{t-k}$ after the best linear prediction from $X_{t-1}, \dots, X_{t-k+1}$ has been subtracted from both. For an $\mathrm{AR}(p)$ process it is zero for $k > p$.` },
        { term: 'Invertibility of MA(1)', symbol: S`$|\theta| < 1$`, definition: S`The process $X_t = \varepsilon_t + \theta\varepsilon_{t-1}$ is invertible when the shock can be written as the convergent sum $\varepsilon_t = X_t - \theta X_{t-1} + \theta^2 X_{t-2} - \cdots$. Among models with equal autocorrelations, this condition picks one.` },
        { term: 'Forecast Error Variance of AR(1)', symbol: S`$\sigma^2\,\dfrac{1-\phi^{2k}}{1-\phi^2}$`, definition: S`The variance of $X_{t+k}$ minus its best forecast from the values up to time $t$, with known $\phi$ and $|\phi| < 1$. It rises with $k$ to the stationary variance. Estimated parameters add further error.` }
      ],
      examples: [
        {
          title: 'Forecast a series that returns to its mean',
          problem: S`Let $X_t - 20 = 0.5(X_{t-1} - 20) + \varepsilon_t$ with shock variance $12$, and suppose today's value is $28$. Forecast three steps ahead and give an approximate 95% interval for normal shocks.`,
          steps: [
            { title: 'Shrink the distance to the mean', content: S`The distance is $8$ today. The next three forecasts are $20 + 4 = 24$, $20 + 2 = 22$, and $20 + 1 = 21$.`, why: S`Future shocks have mean zero, so each step multiplies the distance by $\phi$.` },
            { title: 'Add up the unknown shocks', content: S`The third value contains $\varepsilon_{t+3} + 0.5\varepsilon_{t+2} + 0.25\varepsilon_{t+1}$. Its variance is $12(1 + 0.25 + 0.0625) = 15.75$.`, why: 'Uncorrelated shocks add their variances.' },
            { title: 'Write the interval', content: S`$21 \pm 1.96\sqrt{15.75}$, which is about $13.2$ to $28.8$.`, why: 'A forecast without its error is only half an answer.' },
            { title: 'Compare with the limit', content: S`The stationary variance is $12/(1 - 0.25) = 16$. After three steps the model already knows almost nothing beyond the mean.`, why: S`The memory is $\phi^3 = 0.125$.` }
          ]
        }
      ],
      exercises: [
        mc('easy', 'In a long record, the autocorrelation is large at lag 1 and inside the noise band at every later lag. The partial autocorrelation fades slowly. Which model fits this pattern?',
          ['AR(1)', 'MA(1)', 'A random walk', 'White noise'], 1, 'Which of the two functions stops, and where?', 'The autocorrelation of MA(1) stops after lag 1, because values two steps apart share no shock.',
          { 0: 'AR(1) shows the reverse: its partial autocorrelation stops after lag 1, and its autocorrelation fades.', 2: 'The sample autocorrelation of a random walk stays large over many lags.', 3: 'White noise has no large value at lag 1.' }),
        mc('medium', S`A very long record has lag-1 autocorrelation $0.7$. A colleague wants to fit $X_t = \varepsilon_t + \theta\varepsilon_{t-1}$. What do you say?`,
          [S`Take $\theta = 0.7$`, S`Take $\theta = 0.49$`, S`Take $\theta$ close to $1$, which gives the largest correlation`, S`No value of $\theta$ gives $0.7$, so choose another model`], 3,
          S`Find the largest value of $\theta/(1+\theta^2)$.`, S`The largest value is $\frac12$, reached at $\theta = 1$. A lag-1 autocorrelation of $0.7$ is out of reach.`,
          { 0: S`In MA(1), $\rho_1 = \theta/(1+\theta^2)$, which is about $0.47$ here.`, 1: S`This squares the target. It gives $\rho_1 \approx 0.40$.`, 2: S`$\theta = 1$ gives only $0.5$.` }),
        mc('medium', S`You compute the first $40$ sample autocorrelations of a residual series. Two of them lie just outside the band $\pm 1.96/\sqrt{n}$. What is the best reading?`,
          ['Two outside is about what white noise gives by chance', 'The residuals are certainly correlated', 'The band must be widened until every lag fits', 'The series is not stationary'], 0,
          S`What is $5\%$ of $40$?`, S`White noise puts about $0.05 \times 40 = 2$ lags outside. A joint test of all lags, or fresh data, can look further.`,
          { 1: 'This treats 40 looks as if they were one look.', 2: 'The band states the size of chance variation. It is not a target to adjust.', 3: 'Slow decay over many lags would suggest that. Two scattered values do not.' }),
        mc('hard', S`In a stock index, a fall of $3\%$ is followed by a larger rise in volatility than a gain of $3\%$. Why can a $\mathrm{GARCH}(1,1)$ model not reproduce this?`,
          [S`Its $\beta$ must be zero`, 'It assumes that returns have a constant variance', 'It sees only the square of the shock, which loses the sign', 'It needs returns that are correlated over time'], 2,
          S`Look at the term $\alpha\varepsilon_{t-1}^2$.`, S`$(-3)^2 = 3^2$, so both shocks raise the variance equally. Extended models add a term that is active only for negative shocks.`,
          { 0: S`Any $\beta \ge 0$ with $\alpha + \beta < 1$ is allowed.`, 1: 'The conditional variance moves from day to day. Only the long-run variance is constant.', 3: 'GARCH models usually describe returns that are uncorrelated.' })
      ],
      freeResponse: [
        fr('easy', S`For $X_t = \varepsilon_t + 0.5\,\varepsilon_{t-1}$ with white noise $\varepsilon_t$, what is the lag-1 autocorrelation?`, 0.4, 0.001,
          () => { const c = [1, 0.5], cov = k => sum(c.map((a, i) => a * (c[i + k] || 0))); return cov(1) / cov(0); }, 'Only one shock is shared by neighbors.', S`$\gamma_1 = 0.5\sigma^2$ and $\gamma_0 = 1.25\sigma^2$, so $\rho_1 = 0.4$.`),
        fr('easy', S`A stationary $\mathrm{AR}(1)$ series has $\phi = 0.7$. What is its autocorrelation at lag $3$? Give three decimals.`, 0.343, 0.0005,
          () => [1, 1, 1].reduce(r => r * 0.7, 1), 'Each step back multiplies the correlation once more.', S`$0.7^3 = 0.343$.`),
        fr('easy', S`A residual series has $400$ values. How large may a sample autocorrelation be before it leaves the band $\pm 1.96/\sqrt{n}$? Give three decimals.`, 0.098, 0.0005,
          () => solve(z => below(z) - 0.975, 1, 3) / Math.sqrt(400), S`$\sqrt{400} = 20$.`, S`$1.96/20 = 0.098$.`),
        fr('medium', S`The water temperature of a tank follows $X_t - 50 = 0.8(X_{t-1} - 50) + \varepsilon_t$, in degrees Celsius per hourly reading. It is $60$ now. What is the best forecast two hours ahead?`, 56.4, 0.01,
          () => { let x = 60; for (let i = 0; i < 2; i++) x = 50 + 0.8 * (x - 50); return x; }, S`Shrink the distance to the mean twice.`, S`$50 + 0.8^2 \times 10 = 56.4$ degrees.`),
        fr('medium', S`In the model $X_t = 0.8X_{t-1} + \varepsilon_t$ the shock variance is $25$. What is the variance of the two-step forecast error?`, 41, 0.01,
          () => 25 / (1 - 0.64) * (1 - 0.8 ** 4), S`The error is $\varepsilon_{t+2} + 0.8\,\varepsilon_{t+1}$.`, S`$25(1 + 0.64) = 41$. The limit for distant forecasts is $25/0.36 \approx 69.4$.`),
        fr('medium', S`A mean-reverting series follows $\mathrm{AR}(1)$ with $\phi = 0.9$. After how many steps is an expected distance from the mean cut in half? Give two decimals.`, 6.58, 0.01,
          () => solve(k => 0.5 - 0.9 ** k, 0, 50), S`Solve $0.9^k = 0.5$.`, S`$k = \ln 0.5/\ln 0.9 \approx 6.58$. This is called the half-life.`),
        fr('medium', S`A $\mathrm{GARCH}(1,1)$ model has $\omega = 0.1$, $\alpha = 0.1$, $\beta = 0.85$. Tomorrow's variance is $6$. What variance is expected two steps after tomorrow? Give two decimals.`, 5.61, 0.005,
          () => { let v = 6; for (let i = 0; i < 2; i++) v = 0.1 + 0.95 * v; return v; }, S`The long-run variance is $0.1/0.05 = 2$.`, S`$2 + 0.95^2(6 - 2) = 5.61$. High variance fades slowly when $\alpha + \beta$ is close to $1$.`),
        fr('hard', S`A long series matches $\mathrm{MA}(1)$ and has lag-1 autocorrelation $0.3$. Find the invertible value of $\theta$. Give three decimals.`, 0.333, 0.0006,
          () => solve(t => t / (1 + t * t) - 0.3, 0, 1), S`Solve $0.3\theta^2 - \theta + 0.3 = 0$.`, S`The roots are $\frac13$ and $3$. Only $\theta = \frac13$ has size below $1$.`),
        fr('hard', S`For $X_t = 0.5X_{t-1} + 0.24X_{t-2} + \varepsilon_t$, find the largest absolute value among the eigenvalues of the companion matrix.`, 0.8, 0.001,
          () => { let a = 1, b = 0, r = 0; for (let i = 0; i < 200; i++) { const next = 0.5 * a + 0.24 * b; r = next / a; b = a; a = next; } return r; }, S`The eigenvalues solve $\lambda^2 = 0.5\lambda + 0.24$.`, S`$\lambda = 0.8$ or $\lambda = -0.3$. Both lie inside the unit circle, so the process is stationary, and its memory fades like $0.8^k$.`),
        fr('hard', S`Two models are fitted to the same $n = 200$ values. Model A has $2$ parameters and $\ell = -310.2$. Model B has $4$ parameters and $\ell = -307.5$. By how much is the BIC of B larger than the BIC of A? Give one decimal.`, 5.2, 0.05,
          () => { const bic = (k, l) => k * Math.log(200) - 2 * l; return bic(4, -307.5) - bic(2, -310.2); }, S`$\mathrm{BIC} = k\ln n - 2\ell$.`, S`$2\ln 200 - 2(2.7) \approx 5.2$, so BIC prefers A. AIC gives $623.0$ for B and $624.4$ for A, so it prefers B. The criteria charge different prices for a parameter.`),
        fr('easy', S`A monthly series is $X_t = 5t + s_t$, where the pattern $s_t$ repeats every $12$ months. What is $X_t - X_{t-12}$?`, 60, 0.001,
          () => { const season = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8], x = t => 5 * t + season[t % 12]; return x(29) - x(17); }, 'The pattern takes the same value in both months.', S`$5t - 5(t-12) = 60$. The seasonal difference removed the pattern and turned the trend into a constant.`),
        fr('medium', S`One-month returns are uncorrelated and have equal variance. You record the return over the last $12$ months at the end of every month. What is the autocorrelation of this record at lag $3$ months?`, 0.75, 0.001,
          () => { const cov = j => { let c = 0; for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) if (a === b + j) c++; return c; }; return cov(3) / cov(0); }, 'Count the months that both sums contain.', S`Two sums that lie $3$ months apart share $9$ of their $12$ months, so $\rho_3 = 1 - \frac{3}{12} = 0.75$. The one-month returns have no memory at all.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`Let $\varepsilon_t = \sigma_t z_t$ with independent standard normal $z_t$ and $\sigma_t^2 = 0.6 + 0.4\,\varepsilon_{t-1}^2$. Each shock is normal once $\sigma_t$ is known. Is the series normal in the long run? Assume stationarity with a finite fourth moment, and use $\mathbb{E}[z^2] = 1$ and $\mathbb{E}[z^4] = 3$.`,
          parts: [
            part(S`Find $m_2 = \mathbb{E}[\varepsilon_t^2]$.`, 1, 0.001, () => { let m = 5; for (let i = 0; i < 200; i++) m = 0.6 + 0.4 * m; return m; }, S`$m_2 = 0.6 + 0.4m_2$ gives $m_2 = 1$.`),
            part(S`The fourth moment satisfies $m_4 = 3\,\mathbb{E}\bigl[(0.6 + 0.4\varepsilon_{t-1}^2)^2\bigr]$. After expanding the square, which number multiplies $m_4$ on the right side? Give two decimals.`, 0.48, 0.001, () => { const right = m4 => 3 * (0.36 + 0.48 + 0.16 * m4); return right(1) - right(0); }, S`The term is $3 \times 0.4^2 m_4 = 0.48\,m_4$.`),
            part(S`Solve for $m_4$. Give two decimals.`, 4.85, 0.005, () => { let m = 3; for (let i = 0; i < 400; i++) m = 3 * (0.36 + 2 * 0.6 * 0.4 * 1 + 0.16 * m); return m; }, S`$m_4(1 - 0.48) = 3(0.36 + 0.48)$ gives $m_4 = 2.52/0.52 \approx 4.85$. A normal value with variance $1$ has $3$, so large moves are more frequent here.`),
            part(S`Check a limit. Replace $0.4$ by $\alpha$ and choose $\omega = 1 - \alpha$, so that $m_2 = 1$. What does $m_4$ become at $\alpha = 0$?`, 3, 0.001, () => { const a = 0, variance = x => (1 - a) + a * x * x; return integral(z => variance(5) ** 2 * z ** 4 * density(z), -9, 9); }, 'Without feedback the variance is constant, and the normal value returns.'),
            part(S`At which $\alpha$ does the fourth moment stop being finite? Give three decimals.`, 0.577, 0.0006, () => solve(a => 3 * a * a - 1, 0, 1), S`The equation needs $3\alpha^2 < 1$, so the limit is $\alpha = 1/\sqrt{3} \approx 0.577$. The variance is still finite there.`)
          ],
          completionMessage: 'Changing variance alone creates heavy tails, even when every single shock is drawn from a normal distribution.'
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium', scenario: 'Monthly ice cream sales show a peak every summer. Their level also drifts by random steps that never fade.',
          options: ['Fit a straight line and model what is left', 'Take the change from the same month one year earlier, then check whether a first difference is still needed', 'Fit an AR(1) model to the raw sales', 'Average the sales of each year and drop the months'], correctIndex: 1,
          explanation: 'The yearly change removes the repeating pattern. If the drift remains, one more difference removes it. Then the result can be tested for stationarity.',
          wrongExplanations: { 0: 'A line removes neither the summer peak nor a drift made of random steps.', 2: 'The mean of the raw series depends on the month, so it is not stationary.', 3: 'This throws away eleven of twelve values and the pattern you want to forecast.' }
        }
      ],
      flashCards: [
        { type: 'contrast', front: 'Which function stops for AR models, and which for MA models?', back: S`The partial autocorrelation stops after lag $p$ for $\mathrm{AR}(p)$. The autocorrelation stops after lag $q$ for $\mathrm{MA}(q)$.` },
        { type: 'apply', front: S`Forecast an $\mathrm{AR}(1)$ series with mean $\mu$, $k$ steps ahead.`, back: S`$\mu + \phi^k(X_t - \mu)$, with error variance $\sigma^2\,\frac{1-\phi^{2k}}{1-\phi^2}$.` },
        { type: 'why', front: S`Why does $\mathrm{BIC}$ prefer smaller models than $\mathrm{AIC}$?`, back: S`It charges $\ln n$ per parameter, and AIC charges $2$. For $n \ge 8$, $\ln n$ is larger than $2$.` }
      ],
      verificationHabits: [
        { check: 'Limiting case', detail: S`At $\phi = 0$ every forecast is the mean, with error variance $\sigma^2$. For $k \to \infty$ the error variance must reach the stationary variance.` },
        { check: 'Domain', detail: S`An autocorrelation lies between $-1$ and $1$, and that of $\mathrm{MA}(1)$ between $-\frac12$ and $\frac12$. A fitted $\alpha + \beta \ge 1$ leaves no finite long-run variance.` },
        { check: 'Residuals', detail: 'Plot the residuals and their squares, with the noise band. Structure in either one means that the model has missed something.' },
        { check: 'Dimensions', detail: S`A variance of returns in percent is in percent squared. Changing from percent to decimals divides $\omega$ by $10{,}000$ and leaves $\alpha$ and $\beta$ alone.` }
      ],
      counterexamples: [
        { claim: 'A stationary series visibly returns to its mean in any sample.', breaks: S`With $\phi = 0.99$ the half-life is about $69$ steps. A window of $50$ steps can look like a steady trend.`, lesson: 'Stationarity is a statement about the process. Seeing it needs a sample much longer than the half-life.' },
        { claim: 'Models with different parameters have different autocorrelations.', breaks: S`Take $\theta = 0.5$ with shock variance $4$, and $\theta = 2$ with shock variance $1$. Both give $\gamma_0 = 5$ and $\gamma_1 = 2$.`, lesson: 'Second moments cannot separate the two. Invertibility is the convention that picks one.' }
      ]
    },

    'applied-convex-optimization': {
      prereqRecap: [
        { term: 'Gradient', definition: S`The vector $\nabla f$ of partial derivatives. It points in the direction of steepest increase.` },
        { term: 'Positive definite matrix', definition: S`A symmetric matrix $A$ with $x^T A x > 0$ for every $x \neq 0$. All its eigenvalues are positive.` },
        { term: 'Lagrange multiplier', definition: 'The factor that balances the gradient of the objective against the gradient of a constraint at the optimum.' }
      ],
      formalDefinitions: [
        { term: 'Dual Function and Weak Duality', symbol: S`$d(\lambda) = \min_x\,[f(x) + \lambda g(x)] \le f(x^*)$`, definition: S`For every $\lambda \ge 0$, $d(\lambda)$ is a lower bound on the minimum of $f$ subject to $g(x) \le 0$. No convexity is needed. For a convex problem with a point where $g(x) < 0$, the largest bound equals the minimum.` },
        { term: 'Contraction Factor of Gradient Descent', symbol: S`$\dfrac{\kappa - 1}{\kappa + 1}$`, definition: S`On a quadratic with condition number $\kappa$, the best fixed step $2/(\lambda_{\min}+\lambda_{\max})$ multiplies the distance to the minimum by at most this factor per step.` },
        { term: "Optimizer's Curse", symbol: S`$\mathbb{E}\bigl[\max_i \hat f_i\bigr] \ge \max_i f_i$`, definition: S`When $\hat f_i$ are unbiased estimates of the values $f_i$, the estimated value of the best-looking choice is too high on average.` }
      ],
      examples: [
        {
          title: 'Bound a minimum from below',
          problem: S`Minimize $f(x, y) = x^2 + y^2$ subject to $x + y \ge 4$. Find a lower bound for every multiplier, then the best bound, and compare it with a feasible point.`,
          steps: [
            { title: 'Write the Lagrangian', content: S`Write the constraint as $4 - x - y \le 0$. Then $\mathcal{L} = x^2 + y^2 + \lambda(4 - x - y)$ with $\lambda \ge 0$.`, why: 'The sign makes the added term zero or negative at every feasible point.' },
            { title: 'Minimize without the constraint', content: S`$2x - \lambda = 0$ and $2y - \lambda = 0$ give $x = y = \lambda/2$. So $d(\lambda) = 4\lambda - \frac{\lambda^2}{2}$.`, why: 'This minimum is easy because the constraint is gone.' },
            { title: 'Read off bounds', content: S`$d(2) = 6$, so no feasible point has a value below $6$. The best bound is at $\lambda = 4$, where $d(4) = 8$.`, why: S`$d'(\lambda) = 4 - \lambda$ is zero at $\lambda = 4$.` },
            { title: 'Close the gap', content: S`The feasible point $(2, 2)$ has the value $8$. It meets the bound, so it is optimal.`, why: 'A value and a bound that agree prove optimality without any search.' }
          ]
        }
      ],
      exercises: [
        mc('easy', S`Is $f(x, y) = x^2 + 4xy + y^2$ convex?`,
          [S`Yes, because $f_{xx}$ and $f_{yy}$ are positive`, 'Yes, because every quadratic is convex', S`No, because it curves downward along the direction $(1, -1)$`, S`No, because it has no point with zero gradient`], 2,
          S`Evaluate $f(t, -t)$.`, S`$f(t, -t) = t^2 - 4t^2 + t^2 = -2t^2$. The Hessian has eigenvalues $6$ and $-2$.`,
          { 0: 'Curving upward along both axes says nothing about the directions between them.', 1: S`$-x^2$ is a quadratic and is not convex.`, 3: S`The gradient is zero at the origin. That point is a saddle.` }),
        mc('medium', S`In a minimization problem, a feasible point has the value $10.3$. A multiplier gives the lower bound $10.1$. What follows?`,
          [S`The point is within $0.2$ of the minimum value`, S`The minimum is $10.1$`, 'The point is optimal', 'Nothing, because the multiplier may not be optimal'], 0,
          'The minimum lies between a bound and any feasible value.', S`$10.1 \le f^* \le 10.3$, so the point is at most $0.2$ too high.`,
          { 1: 'The bound may be loose. The minimum can lie anywhere between the two numbers.', 2: 'This would need a gap of zero.', 3: S`Every $\lambda \ge 0$ gives a valid bound, optimal or not.` }),
        mc('medium', S`At the optimum of a minimization problem, the constraint $g(x) \le 0$ has the multiplier $\lambda = 3$. The limit is relaxed to $g(x) \le 0.1$. What happens to the minimum value, to first order?`,
          [S`It rises by $0.3$`, S`It falls by $0.3$`, S`It falls by $3$`, 'It stays the same'], 1,
          'A relaxed constraint allows more points.', S`The multiplier is the rate of decrease per unit of slack, so the change is about $-3 \times 0.1$.`,
          { 0: 'More freedom can never raise a minimum.', 2: S`This is the rate per unit. The change in the limit is $0.1$.`, 3: S`This holds for $\lambda = 0$, when the constraint does not bind.` }),
        mc('hard', S`Thirty portfolios all have a true mean return of $5\%$. Their estimated means scatter around it with independent errors. You choose the largest estimate, which is $9\%$. What is the true mean of the chosen portfolio?`,
          [S`$9\%$`, S`$7\%$, halfway between the two`, S`Below $5\%$, because luck turns`, S`$5\%$`], 3,
          'The estimate was chosen for its size. Did the choice change the portfolio?', S`All have the true mean $5\%$. The extra $4$ points are the error that made this one win.`,
          { 0: 'This takes the winning estimate at face value.', 1: S`Shrinking halfway is right only when true values differ as much as the errors do. Here the true values are all equal.`, 2: 'Past luck does not cause later bad luck. The result returns to the true mean on average.' })
      ],
      freeResponse: [
        fr('easy', S`A current of $6$ A splits between two parallel resistors of $2\ \Omega$ and $4\ \Omega$. The split minimizes the total heat $2i_1^2 + 4i_2^2$ subject to $i_1 + i_2 = 6$. Find $i_1$ in amperes.`, 4, 0.001,
          () => lowest(i => 2 * i * i + 4 * (6 - i) ** 2, 0, 6), 'Set the two marginal costs equal.', S`$4i_1 = 8i_2$ and $i_1 + i_2 = 6$ give $i_1 = 4$ A. This is the same problem as a minimum-variance mix of two uncorrelated assets.`),
        fr('easy', S`A quadratic valley has condition number $\kappa = 9$. By which factor does the best fixed-step gradient descent multiply the error in one step, at worst?`, 0.8, 0.001,
          () => { const eta = 2 / (1 + 9); return Math.max(Math.abs(1 - eta * 1), Math.abs(1 - eta * 9)); }, S`Use $(\kappa-1)/(\kappa+1)$.`, S`$\frac{8}{10} = 0.8$.`),
        fr('medium', S`Each step of a method multiplies the error by $0.8$. How many whole steps bring the error below $1\%$ of its start?`, 21, 0,
          () => { let e = 1, n = 0; while (e >= 0.01) { e *= 0.8; n++; } return n; }, S`Solve $0.8^n < 0.01$.`, S`$n > \ln 0.01/\ln 0.8 \approx 20.6$, so $21$ steps.`),
        fr('medium', S`Three uncorrelated assets have variances $1$, $2$, and $4$. What weight does the minimum-variance portfolio give the first asset? Give three decimals.`, 0.571, 0.0006,
          () => { let best = [9, 0]; for (let a = 0; a <= 1; a += 0.001) { const b = (1 - a) * 4 / 6, c = 1 - a - b, v = a * a + 2 * b * b + 4 * c * c; if (v < best[0]) best = [v, a]; } return best[1]; }, S`The weights are proportional to $1/\sigma_i^2$.`, S`$\frac{1}{1 + 0.5 + 0.25} = \frac47 \approx 0.571$.`),
        fr('medium', S`What is the largest $c$ for which $f(x, y) = x^2 + 2cxy + 9y^2$ is convex?`, 3, 0.001,
          () => solve(c => -(10 - Math.sqrt(64 + 4 * c * c)) / 2, 0, 10), 'The determinant of the Hessian must not be negative.', S`The Hessian has determinant $4(9 - c^2)$, so $|c| \le 3$. At $c = 3$, $f = (x + 3y)^2$, which is flat along one line.`),
        fr('medium', S`Two assets have standard deviations $10\%$ and $20\%$ and correlation $0.25$. What weight does the minimum-variance mix give the first asset? Give three decimals.`, 0.875, 0.0005,
          () => lowest(w => 0.01 * w * w + 0.04 * (1 - w) ** 2 + 2 * 0.005 * w * (1 - w), -1, 2), S`The covariance is $0.25 \times 0.1 \times 0.2 = 0.005$.`, S`$w_1 = \frac{\sigma_2^2 - c}{\sigma_1^2 + \sigma_2^2 - 2c} = \frac{0.035}{0.04} = 0.875$.`),
        fr('medium', S`Minimize $x^2$ subject to $x \ge 3$. Which lower bound does the multiplier $\lambda = 4$ give for the constraint $3 - x \le 0$?`, 8, 0.001,
          () => { const L = x => x * x + 4 * (3 - x); return L(lowest(L, -10, 10)); }, S`Minimize $x^2 + 4(3 - x)$ over all $x$.`, S`The minimum is at $x = 2$, and $4 + 4 = 8$. The true minimum is $9$, reached with $\lambda = 6$.`),
        fr('medium', S`A covariance matrix has eigenvalues $4$ and $0.01$. Adding $0.1$ to every variance adds $0.1$ to both eigenvalues. What is the new condition number? Give one decimal.`, 37.3, 0.05,
          () => (4 + 0.1) / (0.01 + 0.1), 'Shift both eigenvalues, then divide.', S`$4.1/0.11 \approx 37.3$. It was $400$ before.`),
        fr('hard', S`You maximize $\mu^T w - \frac{\gamma}{2}w^T\Sigma w$ with $\gamma = 4$. Both assets have variance $0.04$, and their correlation is $0.9$. Your estimate of $\mu_1 - \mu_2$ is too large by $0.01$. By how much is $w_1 - w_2$ too large? Give three decimals.`, 0.625, 0.0005,
          () => { const v = 0.04, c = 0.036, det = v * v - c * c, w = m => [(v * m[0] - c * m[1]) / det / 4, (v * m[1] - c * m[0]) / det / 4]; const a = w([0.06, 0.05]), b = w([0.05, 0.05]); return (a[0] - a[1]) - (b[0] - b[1]); }, S`Divide the error by $\gamma\sigma^2(1-\rho)$.`, S`$\frac{0.01}{4 \times 0.04 \times 0.1} = 0.625$. If the total stays fixed, an error of one percentage point moves almost a third of the wealth from one asset to the other.`),
        fr('hard', S`Gradient descent runs on $f(x, y) = \frac12(x^2 + 25y^2)$ with step size $0.04$, which removes the error in $y$ in one step. How many whole steps are needed until the error in $x$ is at most half of its start?`, 17, 0,
          () => { let x = 1, n = 0; while (x > 0.5) { x -= 0.04 * x; n++; } return n; }, S`Each step multiplies $x$ by $1 - 0.04$.`, S`$0.96^n \le 0.5$ gives $n \ge 16.98$, so $17$ steps. A step above $2/25 = 0.08$ would make $y$ diverge.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`Two assets have standard deviations $0.1$ and $0.2$ and correlation $0.8$. Minimize $\frac12 w^T\Sigma w$ subject to $w_1 + w_2 = 1$. First allow short positions, then forbid them with $-w_2 \le 0$.`,
          parts: [
            part(S`Without the bound, what is $w_1$? Give three decimals.`, 1.333, 0.0006, () => lowest(w => 0.01 * w * w + 0.04 * (1 - w) ** 2 + 2 * 0.016 * w * (1 - w), -3, 4), S`The covariance is $0.016$, so $w_1 = \frac{0.04 - 0.016}{0.05 - 0.032} \approx 1.333$. The mix sells asset 2 short.`),
            part(S`With the bound, what is $w_2$?`, 0, 0.0001, () => Math.max(0, 1 - (0.04 - 0.016) / (0.05 - 0.032)), S`The variance rises with $w_2$ over the whole allowed range, so the bound binds at $w_2 = 0$.`),
            part(S`At $w = (1, 0)$, stationarity reads $\Sigma w - \nu\mathbf{1} - \lambda(0, 1)^T = 0$. Find $\lambda$. Give three decimals.`, 0.006, 0.00001, () => -slope(e => 0.5 * (0.01 * (1 + e) ** 2 + 0.04 * e * e - 2 * 0.016 * (1 + e) * e), 0), S`$\Sigma w = (0.01, 0.016)$. The first row gives $\nu = 0.01$, and the second gives $\lambda = 0.016 - 0.01 = 0.006$. It is positive, as the conditions require.`),
            part(S`At which correlation does the bound begin to bind?`, 0.5, 0.001, () => solve(r => (0.04 - r * 0.02) / (0.05 - 2 * r * 0.02) - 1, 0, 0.99), S`The bound binds when the covariance $0.02\rho$ reaches $\sigma_1^2 = 0.01$, so $\rho = \sigma_1/\sigma_2 = 0.5$. At that point $\lambda = 0$.`)
          ],
          completionMessage: S`The riskier asset enters a long-only minimum-variance mix only when its correlation is below $\sigma_1/\sigma_2$.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium', scenario: 'Gradient descent fits a model with two inputs. One input is a height in meters, the other a width in micrometers. The loss is convex, but progress is very slow.',
          options: ['Raise the step size until progress is visible', 'Restart from many random points', 'Rescale the inputs to similar spread and fit again', 'Replace the loss by a non-convex one'], correctIndex: 2,
          explanation: 'The units give the loss very different curvatures along the two axes. Rescaling lowers the condition number, and it leaves the best predictions unchanged for a loss without a penalty on the coefficients.',
          wrongExplanations: { 0: 'The steep direction already limits the step. A larger one diverges there.', 1: 'A convex loss has no false valleys to escape from.', 3: 'This gives up the guarantee and leaves the scaling problem in place.' }
        }
      ],
      flashCards: [
        { type: 'define', front: 'What does the dual function give?', back: S`For every $\lambda \ge 0$, a lower bound on the constrained minimum. A feasible value that meets the bound is optimal.` },
        { type: 'why', front: 'Why does a large condition number slow gradient descent?', back: S`The steep direction limits the step, and the flat direction needs many such steps. The error factor is $(\kappa-1)/(\kappa+1)$.` },
        { type: 'why', front: "Why does an optimizer promise too much when its inputs are estimates?", back: 'It selects choices whose errors look favorable. Part of the promised value is that error.' }
      ],
      verificationHabits: [
        { check: 'Feasibility', detail: 'Put the answer into every constraint before you look at its value. Weights must add to the budget.' },
        { check: 'Sign', detail: S`With constraints written as $g \le 0$ in a minimization, each multiplier must be zero or positive. A negative one means that the constraint should not bind.` },
        { check: 'Symmetry', detail: 'Exchange two assets in the inputs. Their weights must exchange too.' },
        { check: 'Perturb the inputs', detail: 'Move each estimated mean by one standard error and solve again. If the weights jump, the answer depends on noise.' }
      ],
      counterexamples: [
        { claim: 'A function that is convex along each axis is convex.', breaks: S`$f(x, y) = x^2 + y^2 + 3xy$ is convex in $x$ and in $y$. Along $(t, -t)$ it equals $-t^2$.`, lesson: 'Test every direction. For smooth functions, the Hessian must have no negative eigenvalue anywhere.' },
        { claim: 'At every constrained minimum, multipliers exist that satisfy the KKT conditions.', breaks: S`Minimize $x$ subject to $x^2 \le 0$. Only $x = 0$ is allowed, so it is the minimum. Stationarity asks for $1 + 2\lambda \cdot 0 = 0$, which no $\lambda$ solves.`, lesson: S`The guarantee needs a constraint qualification, such as a point that satisfies $g(x) < 0$ strictly.` }
      ]
    }
  });

  window.DeepenContent.teach('quant-stochastic', {
    'monte-carlo-variance-reduction': S`
      <h4>Make the draws</h4>
      <p>A computer supplies uniform numbers $U$ between $0$ and $1$. To get a variable with distribution function $F$, take $X = F^{-1}(U)$. This is <strong>inversion</strong>. It works because $P(F^{-1}(U) \le x) = P(U \le F(x)) = F(x)$. For an exponential wait, $X = -\ln(1-U)/\lambda$. Record the seed, so that the same run can be repeated.</p>
      <p>To compare two designs, feed both with the same random numbers. Their results then rise and fall together, and $\mathrm{Var}(A - B) = \mathrm{Var}(A) + \mathrm{Var}(B) - 2\,\mathrm{Cov}(A, B)$ becomes small.</p>
      <h4>Use what you already know</h4>
      <p>Suppose a <strong>control variate</strong> $C$ has a known mean and is correlated with $Y$. Average $Y - c\,(C - \mathbb{E}[C])$. The mean is unchanged for every fixed $c$. The best choice is $c = \mathrm{Cov}(Y, C)/\mathrm{Var}(C)$, and the variance falls to $(1-\rho^2)\,\mathrm{Var}(Y)$. The sign of $\rho$ does not matter.</p>
      <p><strong>Stratified sampling</strong> cuts the range of $U$ into equal parts and draws the same number from each. The number of draws per part is no longer random, so the variance between the parts disappears. Only the variance inside the parts is left.</p>
      <h4>Go where the rare event is</h4>
      <p>Let an event have a small probability $p$. The relative standard error of its estimated frequency is about $1/\sqrt{Np}$, so $p = 10^{-4}$ and an error of $10\%$ need about a million draws. <strong>Importance sampling</strong> draws from another density $h$ that visits the event often, and it corrects each draw by a weight: $$\mathbb{E}_f[g(X)] = \mathbb{E}_h\!\left[g(X)\,\frac{f(X)}{h(X)}\right].$$ The density $h$ must be positive wherever $g f$ is not zero. If its tails are too thin, a few huge weights carry the whole answer. The variance can then be infinite while a short run looks calm.</p>
      <h4>Noise is only one part of the error</h4>
      <p>A path simulated with time step $\delta$ follows an approximation of the model. This leaves a bias that more draws cannot remove. The mean squared error is $\text{bias}^2 + \text{variance}$. Halve $\delta$ and compare: if the answer moves by more than about two standard errors of the difference, the step is too coarse.</p>`
  });

  window.DeepenContent.add('quant-stochastic', {
    'monte-carlo-variance-reduction': {
      prereqRecap: [
        { term: 'Expected value', definition: 'The probability-weighted average of a random quantity. An integral over a density is an expected value.' },
        { term: 'Covariance', definition: S`$\mathrm{Cov}(A, B) = \mathbb{E}[AB] - \mathbb{E}[A]\,\mathbb{E}[B]$. It is positive when the two quantities tend to be high together.` },
        { term: 'Distribution function', definition: S`$F(x) = P(X \le x)$. It rises from $0$ to $1$.` }
      ],
      formalDefinitions: [
        { term: 'Inversion Sampling', symbol: S`$X = F^{-1}(U)$`, definition: S`If $U$ is uniform on $(0, 1)$ and $F$ is a continuous, strictly increasing distribution function, then $F^{-1}(U)$ has distribution function $F$.` },
        { term: 'Control Variate Estimator', symbol: S`$\bar Y - c\,(\bar C - \mathbb{E}[C])$`, definition: S`An unbiased estimator for every fixed $c$. With the best $c = \mathrm{Cov}(Y,C)/\mathrm{Var}(C)$, its variance is $(1-\rho^2)$ times that of $\bar Y$. Estimating $c$ from the same draws adds a small bias.` },
        { term: 'Importance Sampling', symbol: S`$\mathbb{E}_f[g] = \mathbb{E}_h\bigl[g\,\tfrac{f}{h}\bigr]$`, definition: S`Draws come from the density $h$, and each is weighted by $\frac{f}{h}$. It requires $h > 0$ wherever $g f \neq 0$. The variance is finite only if $\int \frac{g^2 f^2}{h}$ is finite.` }
      ],
      examples: [
        {
          title: 'A rare long wait',
          problem: S`A wait $X$ is exponential with rate $1$ per minute. Compare two ways to estimate $p = P(X > 10)$: counting ordinary draws, and importance sampling with draws of mean $10$ minutes.`,
          steps: [
            { title: 'Know the target', content: S`$p = e^{-10} \approx 4.5 \times 10^{-5}$. About one ordinary draw in $22{,}000$ hits the event.`, why: 'An exact answer lets you test the method.' },
            { title: 'Rate the count', content: S`One draw has variance $p(1-p)$. Relative to $p^2$ this is $e^{10} - 1 \approx 22{,}025$.`, why: 'The relative variance per draw fixes how many draws you need.' },
            { title: 'Change the density', content: S`Draw from $h(x) = 0.1e^{-0.1x}$. The weight is $\frac{e^{-x}}{0.1e^{-0.1x}} = 10e^{-0.9x}$, counted only when $x > 10$.`, why: S`Now a share $e^{-1} \approx 37\%$ of the draws hits the event.` },
            { title: 'Rate the new method', content: S`The second moment is $\int_{10}^{\infty} 10e^{-1.9x}\,dx = \frac{10}{1.9}e^{-19}$. Dividing by $p^2 = e^{-20}$ gives $5.26 \times e \approx 14.3$. Subtract $1$ to get a relative variance of $13.3$.`, why: 'Variance is the second moment minus the squared mean.' },
            { title: 'Compare', content: S`$\frac{22{,}025}{13.3} \approx 1656$. The new method needs about $1650$ times fewer draws for the same precision.`, why: 'Nearly all of the ordinary draws taught us nothing about the event.' }
          ]
        }
      ],
      exercises: [
        mc('easy', S`$U$ is uniform on $(0, 1)$. Which formula gives an exponential variable with rate $\lambda$?`,
          [S`$\lambda e^{-\lambda U}$`, S`$e^{-\lambda U}$`, S`$U/\lambda$`, S`$-\ln(1 - U)/\lambda$`], 3,
          S`Solve $U = 1 - e^{-\lambda X}$ for $X$.`, S`Inverting $F(x) = 1 - e^{-\lambda x}$ gives $x = -\ln(1-U)/\lambda$.`,
          { 0: S`This is the density evaluated at $U$. A density value is not a draw.`, 1: S`This lies between $e^{-\lambda}$ and $1$, but a wait can be any positive number.`, 2: S`This is uniform on $(0, 1/\lambda)$.` }),
        mc('medium', S`Control $A$ has correlation $0.9$ with the payoff. Control $B$ has correlation $-0.9$. Both have known means. Which one removes more variance?`,
          ['They remove the same amount', S`$A$, because positive correlation is needed`, S`$B$, because errors must cancel`, S`Neither, because $0.9$ is below $1$`], 0,
          S`The variance left is $(1-\rho^2)\sigma^2$.`, S`Only $\rho^2$ enters. With negative correlation, the best $c$ is negative.`,
          { 1: S`The coefficient $c$ can be negative, so its sign adapts to the correlation.`, 2: 'Antithetic pairs need negative correlation. A control variate has a coefficient that adapts.', 3: S`Any $\rho \neq 0$ removes some variance. Here it removes $81\%$.` }),
        mc('medium', 'You simulate two checkout layouts and want the difference of their mean waiting times. Why feed both simulations with the same customer arrivals?',
          ['It removes the bias of each layout', 'Shared noise cancels in the difference, so its variance falls', 'It makes the two results independent', 'It lowers the variance of each single layout'], 1,
          S`Write $\mathrm{Var}(A - B)$ with its covariance term.`, 'A busy day raises both waits. The covariance is positive, and it is subtracted twice.',
          { 0: 'Shared input changes only the noise of the comparison.', 2: 'Shared arrivals make the results dependent. This dependence is what helps.', 3: 'Each layout alone keeps its variance. Only the difference improves.' }),
        mc('hard', S`The target $f$ is a normal density with standard deviation $1$. You draw from $h$, a normal density with the same mean and standard deviation $\frac12$, and weight by $f/h$. A run of $1000$ draws reports a small standard error. What is the problem?`,
          ['None, because the weights correct every mismatch', S`$h$ is zero far from the center, so parts are never reached`, 'The weights have infinite variance, so the reported error cannot be trusted', S`$h$ must be shifted away from the center`], 2,
          S`Look at $\frac{f^2}{h}$ for large $x$.`, S`$\frac{f^2}{h}$ grows like $e^{-x^2 + 2x^2} = e^{x^2}$. Draws in the tail are rare, and each one carries an enormous weight. A short run has probably not met them yet.`,
          { 0: 'The weights make the mean right. They do not make the variance finite.', 1: 'A normal density is positive everywhere, so the method is unbiased. The trouble is the size of the weights.', 3: S`A shift does not repair thin tails. The spread of $h$ is the problem.` })
      ],
      freeResponse: [
        fr('easy', S`A generator returns $U = 0.5$. Use inversion to find the exponential wait with rate $2$ per minute, in minutes. Give three decimals.`, 0.347, 0.0005,
          () => solve(x => 1 - Math.exp(-2 * x) - 0.5, 0, 10), S`Solve $1 - e^{-2x} = 0.5$.`, S`$x = \frac{\ln 2}{2} \approx 0.347$, the median of this distribution.`),
        fr('easy', S`A simulation has $2500$ independent draws with standard deviation $20$. What is the half-width of the approximate 95% interval for the mean? Use $1.96$ and give two decimals.`, 0.78, 0.005,
          () => 1.96 * Math.sqrt(2500 * 400) / 2500, S`$\sqrt{2500} = 50$.`, S`$1.96 \times \frac{20}{50} = 0.784$.`),
        fr('medium', S`A part fails with probability $0.001$ per trial. How many independent simulated trials give a relative standard error of $10\%$ for the failure rate? Round to the nearest hundred.`, 99900, 100,
          () => solve(n => 0.1 - Math.sqrt(0.001 * 0.999 / n) / 0.001, 1e4, 1e6), S`Set $\sqrt{p(1-p)/N} = 0.1p$.`, S`$N = \frac{0.999}{0.001 \times 0.01} = 99{,}900$. On average only about $100$ of these trials show a failure.`),
        fr('medium', S`A payoff $Y$ has variance $25$. A control $C$ has variance $16$, and $\mathrm{Cov}(Y, C) = 16$. What is the smallest variance of $Y - c\,(C - \mathbb{E}[C])$?`, 9, 0.001,
          () => { const v = c => 25 - 2 * c * 16 + c * c * 16; return v(lowest(v, -5, 5)); }, S`The best $c$ is $\mathrm{Cov}(Y,C)/\mathrm{Var}(C)$.`, S`$c = 1$ gives $25 - 32 + 16 = 9$. This equals $(1 - 0.8^2) \times 25$.`),
        fr('medium', S`To estimate $P(Z > 3)$ for a standard normal $Z$, you draw from a normal density with mean $3$ and variance $1$. What weight does a draw at exactly $x = 3$ get? Give four decimals.`, 0.0111, 0.00005,
          () => density(3) / density(0), S`Divide the two densities at $x = 3$.`, S`$\frac{f(3)}{h(3)} = e^{-9/2} \approx 0.0111$. Draws near the edge are frequent now, so each one counts little.`),
        fr('medium', S`You estimate the mean of $U$, uniform on $(0, 1)$, with ten draws. First they are independent. Then you take one draw from each tenth of the interval. By what factor does stratification divide the variance of the average?`, 100, 0.01,
          () => { const v = (a, b) => integral(x => x * x, a, b, 10) / (b - a) - (integral(x => x, a, b, 10) / (b - a)) ** 2; return (v(0, 1) / 10) / (sum(Array.from({ length: 10 }, (_, i) => v(i / 10, (i + 1) / 10))) / 100); }, S`A uniform variable on an interval of width $w$ has variance $\frac{w^2}{12}$.`, S`Inside each tenth the variance is $100$ times smaller than on the whole interval. The variance between the tenths is gone.`),
        fr('medium', S`Two queue designs have waiting times with variance $9$ each. With shared arrivals their correlation is $0.8$. By what factor does sharing divide the variance of the difference, compared with independent runs?`, 5, 0.001,
          () => { const v = r => 9 + 9 - 2 * r * Math.sqrt(9 * 9); return v(0) / v(0.8); }, S`$\mathrm{Cov} = 0.8 \times 9$.`, S`Independent runs give $18$. Shared arrivals give $18 - 14.4 = 3.6$. The ratio is $5$.`),
        fr('medium', S`Five importance-sampling draws have weights $1, 1, 1, 1, 16$. The effective number of draws is $\frac{(\sum w)^2}{\sum w^2}$. Compute it to two decimals.`, 1.54, 0.005,
          () => { const w = [1, 1, 1, 1, 16]; return sum(w) ** 2 / sum(w.map(x => x * x)); }, 'Add the weights first, then their squares.', S`$\frac{400}{260} \approx 1.54$. One draw dominates, so five draws do the work of fewer than two.`),
        fr('hard', S`A path simulation has a time-step bias of $0.03$. Its payoffs have standard deviation $12$, and it uses $40{,}000$ paths. What is the root mean squared error? Give three decimals.`, 0.067, 0.0005,
          () => Math.hypot(0.03, 12 / Math.sqrt(40000)), 'Add the squared bias and the squared standard error.', S`The standard error is $0.06$, and $\sqrt{0.03^2 + 0.06^2} \approx 0.067$. With endless paths the error would still be $0.03$.`),
        fr('hard', S`The bias of a scheme is proportional to its time step. With step $\frac18$ the answer is $10.30$, and with step $\frac1{16}$ it is $10.25$. Noise is negligible. What answer do you predict for a step of zero? Give one decimal.`, 10.2, 0.001,
          () => { const m = (10.30 - 10.25) / (1 / 8 - 1 / 16); return 10.25 - m / 16; }, 'Draw a straight line through the two results.', S`Halving the step removed $0.05$, which is half of the first bias. The other half is $0.05$, so the limit is $10.20$.`)
      ],
      multiPart: [
        {
          difficulty: 'medium', question: S`A point $(U, V)$ is uniform in the unit square. It lies under the quarter circle with probability $\frac{\pi}{4} \approx 0.7854$. Method 1 records $1$ if $U^2 + V^2 < 1$ and $0$ otherwise. Method 2 draws only $U$ and records the exact chance $\sqrt{1 - U^2}$.`,
          parts: [
            part('What is the variance of one record in method 1? Give three decimals.', 0.169, 0.0005, () => { const p = integral(t => Math.cos(t) ** 2, 0, Math.PI / 2); return p - p * p; }, S`$p(1-p) = 0.7854 \times 0.2146 \approx 0.169$.`),
            part('What is the variance of one record in method 2? Give three decimals.', 0.05, 0.0005, () => integral(x => 1 - x * x, 0, 1) - integral(t => Math.cos(t) ** 2, 0, Math.PI / 2) ** 2, S`$\mathbb{E}[1 - U^2] - \frac{\pi^2}{16} = \frac23 - 0.6169 \approx 0.050$.`),
            part('How many draws does method 1 need for each draw of method 2, at equal precision? Give one decimal.', 3.4, 0.05, () => { const p = Math.PI / 4; return (p - p * p) / (2 / 3 - p * p); }, S`$\frac{0.1685}{0.0498} \approx 3.4$. Method 1 also uses two random numbers per draw.`),
            part(S`How many draws does method 2 need for a standard error of $0.001$? Use the unrounded variance, and round to the nearest hundred.`, 49800, 50, () => (integral(x => 1 - x * x, 0, 1) - (Math.PI / 4) ** 2) / 1e-6, S`$\frac{0.049817}{0.001^2} \approx 49{,}800$.`),
            part(S`Check the scale. You multiply this estimate by $4$ to get $\pi$. What is the standard error of the result?`, 0.004, 0.00001, () => Math.sqrt(16 * 0.001 ** 2), S`A constant factor multiplies the standard error: $4 \times 0.001 = 0.004$.`)
          ],
          completionMessage: 'Replace a random yes or no by its exact chance whenever you can compute it. The variance cannot rise. This is called conditional Monte Carlo.'
        }
      ],
      strategySelect: [
        {
          difficulty: 'hard', scenario: 'You simulate a contract that pays on the arithmetic average of daily prices. A nearly identical contract on the geometric average has an exact price in the same model.',
          options: ['Use the exact geometric price as the answer', 'Draw more paths until the result stops moving', 'Use antithetic paths and ignore the second contract', 'Simulate both contracts on the same paths and use the geometric one as a control variate'], correctIndex: 3,
          explanation: 'The two payoffs are strongly correlated, and the mean of one is known exactly. The known error of the control corrects the other.',
          wrongExplanations: { 0: 'The arithmetic average is never below the geometric one, so this price is biased.', 1: 'This works, but each further digit costs a hundred times more paths.', 2: 'Antithetic paths may help a little. They leave the most useful fact unused.' }
        }
      ],
      flashCards: [
        { type: 'define', front: S`How does inversion turn a uniform number into a draw from $F$?`, back: S`$X = F^{-1}(U)$. For an exponential with rate $\lambda$, $X = -\ln(1-U)/\lambda$.` },
        { type: 'apply', front: 'What does importance sampling do with each draw?', back: S`It draws from $h$ and multiplies by $\frac{f}{h}$. The density $h$ must cover the important region and have tails that are thick enough.` },
        { type: 'contrast', front: 'Which part of the error do more draws remove, and which part stays?', back: 'More draws shrink the noise. The bias from the time step, the model, and wrong inputs stays.' }
      ],
      verificationHabits: [
        { check: 'Known answer', detail: 'Run the same code on a case with an exact answer. The estimate should fall within two standard errors in about 95 of 100 runs.' },
        { check: 'New seed', detail: 'Repeat the run with other seeds. The spread of the results must match the reported standard error.' },
        { check: 'Weights', detail: S`In importance sampling, $\frac{f}{h}$ has expected value $1$ when $h$ covers all of $f$. For rare events its average can still be very noisy. Look at the largest weighted term, and distrust a run that depends on it.` },
        { check: 'Halve the step', detail: 'For simulated paths, repeat with half the time step. A change larger than the noise shows a bias.' }
      ],
      counterexamples: [
        { claim: 'A standard error of zero means a perfect estimate.', breaks: S`An event has probability $10^{-4}$. With probability $0.9999^{1000} \approx 0.905$, a run of $1000$ draws never sees it. The run reports $0$ with a standard error of $0$.`, lesson: 'The standard error is itself estimated from the draws. It says nothing about regions that no draw has reached.' },
        { claim: 'Importance sampling always lowers the variance.', breaks: S`For $P(Z > 3)$, draws with mean $3$ divide the variance per draw by about $218$. Draws with mean $-3$ multiply it by about three million.`, lesson: 'The method is unbiased for both choices. Its value depends on where the new density puts the draws.' }
      ]
    }
  });

  /* Backward induction on a recombining tree. pay(price) is the payoff; early allows exercise at each node. */
  const tree = (s, u, d, R, n, pay, early) => {
    const q = (R - d) / (u - d), price = (step, ups) => s * u ** ups * d ** (step - ups);
    let v = Array.from({ length: n + 1 }, (_, j) => pay(price(n, j)));
    for (let step = n - 1; step >= 0; step--) v = Array.from({ length: step + 1 }, (_, j) => { const wait = (q * v[j + 1] + (1 - q) * v[j]) / R; return early ? Math.max(wait, pay(price(step, j))) : wait; });
    return v[0];
  };
  const call = k => s => Math.max(s - k, 0);
  const put = k => s => Math.max(k - s, 0);

  window.DeepenContent.teach('quant-stochastic', {
    'binomial-risk-neutral-pricing': S`
      <h4>Many steps without new money</h4>
      <p>In a tree with several steps, compute the last payoffs first. Then apply the one-step formula at every node, moving toward the start. The hedge $\Delta$ differs from node to node, so the portfolio is rebalanced after each move. Shares are bought with borrowed money, and sold shares repay the loan. The value just after rebalancing equals the value just before it. Such a strategy is called <strong>self-financing</strong>, and it is the reason why the cost at the start is the fair price.</p>
      <p>If every step has the same $u$, $d$, and $R$, the weight of $j$ rises in $n$ steps is $\binom{n}{j}q^j(1-q)^{n-j}$. A payoff that depends only on the final price can use this formula. A payoff that depends on the path needs the value along each path.</p>
      <h4>Discounted prices are fair games under the pricing weights</h4>
      <p>Under the weights $q$, the expected discounted share price tomorrow equals the discounted price today. A process with this property is a <strong>martingale</strong>. The value of every self-financing portfolio inherits it. So no portfolio can start at zero and end with a gain in some states and a loss in none. Under the real probabilities $p$, a risky share usually has a higher expected growth than the bond.</p>
      <h4>The right to stop early</h4>
      <p>An American option can be exercised at any step. At each node, its value is the larger of two numbers: the payoff from exercising now and the discounted $q$-average of the next values. A put far in the money may be worth exercising, because the strike then earns interest. For a call on a share without dividends and with $R \ge 1$, waiting is never worse. Its value is at least $S - K/R$, which is at least $S - K$.</p>
      <h4>Three outcomes, two assets</h4>
      <p>Now let the share move to three possible prices. Two unknowns, shares and bonds, must match three payoffs, and in general they cannot. Many sets of weights reproduce the share price. No arbitrage then gives an interval of possible option prices, and the single price is lost.</p>
      <h4>What does one dollar in one state cost?</h4>
      <p>A claim that pays $1$ in a single state and $0$ in all others has a <strong>state price</strong>. In the one-step tree these prices are $\psi_u = q/R$ and $\psi_d = (1-q)/R$. Every payoff is a stack of such claims, so its price is $\psi_u C_u + \psi_d C_d$. Two traded assets whose payoffs are not multiples of each other determine both state prices, and no arbitrage means that both are positive. The ratio $\psi/p$ compares the price of a state with its real probability $p$. It is usually higher for bad states, because money is more welcome there. State prices contain the time value of money and the price of risk. Multiplying by $R$ removes the time value, so $q$ differs from $p$ only through the price of risk.</p>`,

    'ito-diffusion-black-scholes': S`
      <h4>What a stochastic integral does on average</h4>
      <p>The Itô integral $\int_0^T H_t\,dW_t$ is the limit of sums $\sum H_{t_i}(W_{t_{i+1}} - W_{t_i})$. The factor $H$ is read at the start of each step, before the noise arrives. When $\mathbb{E}\int_0^T H_t^2\,dt$ is finite, the integral has mean zero and $$\mathbb{E}\!\left[\left(\int_0^T H_t\,dW_t\right)^{\!2}\right] = \mathbb{E}\!\left[\int_0^T H_t^2\,dt\right].$$ This is the <strong>Itô isometry</strong>. For example, $\int_0^T t\,dW_t$ has variance $\frac{T^3}{3}$. Taking expectations therefore removes the $dW$ term, and moments follow from the $dt$ term alone.</p>
      <h4>The formula and its parts</h4>
      <p>For a European call with strike $K$ and time $\tau$ left, the discounted mean payoff under the pricing measure is $$C = S\,\Phi(d_1) - K e^{-r\tau}\,\Phi(d_2),$$ $$d_1 = \frac{\ln\frac{S}{K} + \left(r + \frac12\sigma^2\right)\tau}{\sigma\sqrt{\tau}},$$ $$d_2 = d_1 - \sigma\sqrt{\tau}.$$ Here $\Phi$ is the standard normal distribution function. $\Phi(d_2)$ is the risk-neutral probability of ending above the strike, and $\Phi(d_1)$ is the hedge $\Delta$. The real drift $\mu$ does not appear. The formula assumes constant $r$ and $\sigma$, continuous trading without costs, no jumps, and no dividends.</p>
      <h4>Hedging in finite steps</h4>
      <p>Nobody trades continuously. Let $\Gamma$ be the second derivative of the value in $S$. Over a short time $\delta t$, a seller who charged for volatility $\sigma$ and holds $\Delta$ shares gains about $$\tfrac12\,\Gamma S^2\left(\sigma^2\,\delta t - \left(\tfrac{\delta S}{S}\right)^{2}\right).$$ The seller loses when the squared moves are larger than the variance that was charged. With $n$ rebalancing times, the random part of the final error shrinks like $1/\sqrt{n}$. A wrong $\sigma$ leaves a gap that more trades cannot close.</p>
      <h4>Implied volatility</h4>
      <p>The call value rises with $\sigma$. So a market price between the no-arbitrage limits matches exactly one $\sigma$, the <strong>implied volatility</strong>. If the model were right, all strikes and dates would give the same number. In real markets they do not. Implied volatility is a way to quote a price. It also contains payment for risk, so it is no pure forecast.</p>
      <h4>Measured variance and priced variance</h4>
      <p>The squared log returns of a diffusion add up to its variance over the period, and the sum becomes exact as the steps shrink. This sum is called <strong>realized variance</strong>. For constant $\sigma$ and $n$ equal steps, its relative standard error is about $\sqrt{2/n}$. Smaller steps help until the jumps between bid and ask start to dominate the sum. The mean return can stay unknown, because it hardly enters over short steps.</p>
      <p>Realized variance describes what happened under the real probabilities. Implied variance comes from option prices, so it belongs to the pricing weights. For large share indexes, implied variance has been higher than the later realized variance on average. The gap is called the <strong>variance risk premium</strong>. It pays the seller for losses that arrive when markets are violent. An average over calm years hides how large those losses can be.</p>`
  });

  window.DeepenContent.add('quant-stochastic', {
    'binomial-risk-neutral-pricing': {
      prereqRecap: [
        { term: 'Arbitrage', definition: 'A portfolio that costs nothing, can never lose, and gains in at least one possible outcome.' },
        { term: 'Discounting', definition: S`An amount $X$ due after one step is worth $X/R$ today, where $R$ is the growth factor of the bond.` },
        { term: 'Weighted average', definition: S`$qA + (1-q)B$ lies between $A$ and $B$ when $0 \le q \le 1$.` }
      ],
      formalDefinitions: [
        { term: 'Self-Financing Strategy', symbol: S`$\Delta_t S_{t+1} + B_t R = \Delta_{t+1}S_{t+1} + B_{t+1}$`, definition: 'A trading plan in which each rebalancing is paid for by the portfolio itself. No money is added or taken out after the start.' },
        { term: 'Martingale', symbol: S`$\mathbb{E}_t[M_{t+1}] = M_t$`, definition: S`A process whose expected next value, given everything known now, is its current value. Under $q$, the discounted share price $S_t/R^t$ is a martingale.` },
        { term: 'American Option Value', symbol: S`$V_t = \max\bigl(g(S_t),\ \tfrac1R\,\mathbb{E}^q_t[V_{t+1}]\bigr)$`, definition: S`At each node the holder takes the better of exercising for $g(S_t)$ and waiting. At the last step, $V = \max(g(S), 0)$.` }
      ],
      examples: [
        {
          title: 'A put that is better exercised early',
          problem: S`A share at $100$ moves by $u = 1.2$ or $d = 0.8$ in each of two steps, and $R = 1.05$. Value an American put with strike $100$, and compare it with the European put.`,
          steps: [
            { title: 'Find the weight and the last payoffs', content: S`$q = \frac{1.05 - 0.8}{0.4} = 0.625$. The final prices $144, 96, 64$ give payoffs $0, 4, 36$.`, why: 'Work starts where the values are known.' },
            { title: 'Decide at the lower node', content: S`At price $80$, waiting is worth $\frac{0.625 \times 4 + 0.375 \times 36}{1.05} \approx 15.24$. Exercising pays $20$. Exercise.`, why: 'The holder takes the larger value.' },
            { title: 'Decide at the upper node', content: S`At price $120$, waiting is worth $\frac{0.375 \times 4}{1.05} \approx 1.43$, and exercising pays nothing. Wait.`, why: 'The decision differs from node to node.' },
            { title: 'Return to the start', content: S`Waiting is worth $\frac{0.625 \times 1.43 + 0.375 \times 20}{1.05} \approx 7.99$, more than the $0$ from exercising now. The European put uses $15.24$ at the lower node and is worth about $6.29$.`, why: S`The right to stop early is worth about $1.70$ here.` }
          ]
        }
      ],
      exercises: [
        mc('easy', S`In a two-step tree, the hedge rises from $0.6$ to $0.9$ shares after an up-move. Who pays for the extra $0.3$ shares?`,
          ['The buyer of the option pays a second premium', 'The option pays its gain early', 'The portfolio borrows the money, so its total value is unchanged', S`Nobody, because the hedge must stay at $0.6$`], 2,
          'Compare the total value just before and just after the trade.', 'Buying shares at the market price with borrowed money changes the mix and leaves the value alone.',
          { 0: 'A self-financing hedge needs no money after the start.', 1: 'The option pays only at its end.', 3: 'A constant hedge would miss the final payoffs, because the slope differs between the nodes.' }),
        mc('medium', S`Under the weights $q$, what is the expected growth factor of a call option over one step?`,
          [S`More than $R$, because an option is riskier than the share`, S`Exactly $R$, as for every traded asset in the tree`, S`Less than $R$, because an option loses value over time`, S`It depends on the real probability $p$`], 1,
          S`Rearrange $V_0 = \frac1R[qV_u + (1-q)V_d]$.`, S`$qV_u + (1-q)V_d = RV_0$. The weights are defined so that every asset grows like the bond on average.`,
          { 0: S`This describes real expected growth under $p$. The weights $q$ already contain the price of risk.`, 2: 'Time value fades when the share stands still. The average over both moves still grows like the bond.', 3: S`$p$ appears nowhere in the pricing formula.` }),
        mc('medium', 'You hold an American call on a share that pays no dividends, and interest rates are positive. The option is far in the money. You want to end the position today. What is best?',
          ['Sell the option, because it is worth more than its exercise value', 'Exercise at once to secure the gain', 'Exercise only if you expect the share to fall', 'Wait, because an option can never be sold early'], 0,
          S`Compare $S - K$ with $S - K/R$.`, S`The call is worth at least $S - K/R$, which exceeds $S - K$. Exercising throws the difference away.`,
          { 1: S`Exercising pays $K$ now instead of later and gives up the interest.`, 2: 'With that view, selling the option still pays more than exercising it.', 3: 'Options trade before their end date. The question allows a sale.' }),
        mc('hard', 'A share can move to three prices in one step. You may trade only the share and a bond, and there is no arbitrage. A call pays in one of the three states. What can you say about its price?',
          [S`It is unique, because $q$ is always unique`, 'It equals its expected payoff under the real probabilities', 'No arbitrage says nothing at all about it', 'Every price in some interval is free of arbitrage'], 3,
          'Count the unknowns and the equations.', S`The three weights must add to $1$ and reproduce the share price. One degree of freedom is left, and each choice gives a price.`,
          { 0: 'Uniqueness needs as many independent assets as outcomes.', 1: 'Real probabilities give an average, and they do not fix a price for risk.', 2: 'Prices outside the interval allow arbitrage, so the bounds do carry information.' })
      ],
      freeResponse: [
        fr('easy', S`One ticket pays $1$ USD if a team wins and costs $0.62$ USD. Another pays $1$ USD if the team does not win and costs $0.35$ USD. Ignore interest and fees. What sure profit does one pair give, in USD?`, 0.03, 0.0001,
          () => Math.min(1 + 0, 0 + 1) - (0.62 + 0.35), 'One of the two tickets always pays.', S`The pair costs $0.97$ and always pays $1$. The profit is $0.03$, whatever the chance of a win.`),
        fr('easy', S`With $q = 0.6$ per step, what is the risk-neutral weight of exactly two rises in three steps? Give three decimals.`, 0.432, 0.0005,
          () => { let t = 0; for (let m = 0; m < 8; m++) { const ups = (m & 1) + (m >> 1 & 1) + (m >> 2 & 1); if (ups === 2) t += 0.6 ** ups * 0.4 ** (3 - ups); } return t; }, 'Three paths have two rises.', S`$3 \times 0.6^2 \times 0.4 = 0.432$.`),
        fr('medium', S`A share at $50$ USD moves by $u = 1.2$ or $d = 0.9$ in each of two steps, with $R = 1.05$ per step. What is a European put with strike $54$ USD worth today? Give two decimals.`, 3.06, 0.005,
          () => tree(50, 1.2, 0.9, 1.05, 2, put(54)), S`$q = 0.5$. Only one final price is below the strike.`, S`The final prices are $72$, $54$, and $40.5$. The put pays $13.5$ with weight $0.25$, so $\frac{0.25 \times 13.5}{1.05^2} \approx 3.06$.`),
        fr('medium', S`A share at $50$ USD moves by $u = 1.2$ or $d = 0.9$ in each of two steps, with $R = 1.05$. You copy a European put with strike $54$ USD. How many shares do you hold at the start? Give three decimals, with the sign.`, -0.429, 0.0006,
          () => (tree(60, 1.2, 0.9, 1.05, 1, put(54)) - tree(45, 1.2, 0.9, 1.05, 1, put(54))) / 15, 'Find the put values at the two middle nodes first.', S`They are $0$ at price $60$ and $6.43$ at price $45$. So $\Delta = \frac{0 - 6.43}{15} \approx -0.429$. A put is copied by selling shares short.`),
        fr('medium', S`A share at $60$ USD moves to $66$ or $48$ USD in one step, with $R = 1.05$. What is an American put with strike $75$ USD worth today, in USD?`, 15, 0.001,
          () => tree(60, 1.1, 0.8, 1.05, 1, put(75), true), 'Compare exercising now with waiting.', S`$q = \frac{0.25}{0.3} = \frac56$, and waiting is worth $\frac{\frac56 \times 9 + \frac16 \times 27}{1.05} \approx 11.43$. Exercising pays $15$, so exercise.`),
        fr('medium', S`A tree uses $u = e^{\sigma\sqrt{\delta t}}$ and $d = 1/u$ with $\sigma = 0.2$ per square root of a year and $\delta t = 0.25$ years. Interest is zero. What is $q$? Give three decimals.`, 0.475, 0.0005,
          () => { const u = Math.exp(0.2 * 0.5), d = 1 / u; return solve(q => q * u + (1 - q) * d - 1, 0, 1); }, S`$u = e^{0.1}$ and $R = 1$.`, S`$q = \frac{1 - d}{u - d} = \frac{1}{1 + u} \approx 0.475$. The weight is below one half because an up-move is larger in USD than a down-move.`),
        fr('medium', S`A share at $100$ USD goes to $120$ or $90$ USD in one step, with $R = 1.05$. A call with strike $100$ USD is quoted at $11$ USD. You sell it and hedge exactly. What sure profit do you have at the end, in USD? Give two decimals.`, 1.55, 0.005,
          () => { const delta = 20 / 30, bank = 11 - delta * 100, up = delta * 120 + bank * 1.05 - 20, down = delta * 90 + bank * 1.05; return Math.abs(up - down) > 1e-9 ? NaN : up; }, S`Find the fair price with $q = 0.5$, then let the difference earn interest.`, S`The fair price is $\frac{0.5 \times 20}{1.05} \approx 9.524$. The surplus $1.476$ grows to $1.55$ in both outcomes.`),
        fr('hard', S`A share at $100$ goes to $120$ with real probability $0.6$ and to $90$ otherwise. The bond grows by $R = 1.02$. What is the real expected growth factor of a call with strike $100$? Give two decimals.`, 1.53, 0.005,
          () => { const delta = 20 / 30, bond = -delta * 90 / 1.02; return 0.6 * 20 / (delta * 100 + bond); }, S`Price the call with $q = 0.4$, then compute its real expected payoff.`, S`The price is $\frac{0.4 \times 20}{1.02} \approx 7.84$, and the real expected payoff is $12$. The ratio is $1.53$. The share grows by $1.08$ on average. The call acts like a share bought with borrowed money, so its expected growth and its risk are both larger.`),
        fr('hard', S`A share at $100$ moves to $120$, $100$, or $80$ in one step, with $R = 1$. A call has strike $100$. No arbitrage allows every price between $0$ and which upper limit?`, 10, 0.001,
          () => { let top = 0; for (let i = 0; i <= 1000; i++) { const up = i / 1000; if (1 - 2 * up >= -1e-9) top = Math.max(top, 20 * up); } return top; }, S`The weights of $120$ and $80$ must be equal to reproduce the price $100$.`, S`Equal weights can be at most $\frac12$ each, which gives $\frac12 \times 20 = 10$.`),
        fr('hard', S`A share at $100$ moves by $u = 1.1$ or $d = 0.9$ in each of two steps, with $R = 1$. A contract pays the highest of the three prices seen, including the start. What is it worth today? Give two decimals.`, 107.75, 0.005,
          () => { let t = 0; for (const a of [1.1, 0.9]) for (const b of [1.1, 0.9]) t += Math.max(100, 100 * a, 100 * a * b) / 4; return t; }, 'List the four paths. Two paths can end at the same price and still pay different amounts.', S`$q = \frac12$. The maxima are $121$, $110$, $100$, and $100$, with mean $107.75$. The paths up-down and down-up both end at $99$, but they pay $110$ and $100$.`),
        fr('medium', S`A bond costs USD $0.95$ and pays $1$ in both states. A share costs USD $10$ and pays $12$ in the up state and $9$ in the down state. What is the state price $\psi_u$ of the up state? Give three decimals.`, 0.483, 0.0006,
          () => solve(u => 12 * u + 9 * (0.95 - u) - 10, 0, 0.95), S`Write one pricing equation for each asset: $\psi_u + \psi_d = 0.95$ and $12\psi_u + 9\psi_d = 10$.`, S`Subtract nine times the first equation from the second: $3\psi_u = 1.45$, so $\psi_u \approx 0.483$ and $\psi_d \approx 0.467$.`),
        fr('medium', S`A bond costs USD $0.95$ and pays $1$ in both states. A share costs USD $10$ and pays $12$ in the up state and $9$ in the down state. A claim pays USD $30$ in the down state and nothing in the up state. What is its price in USD?`, 14, 0.01,
          () => { const shares = (0 - 30) / (12 - 9), bonds = 0 - 12 * shares; return shares * 10 + bonds * 0.95; }, S`Multiply the payoff by $\psi_d$, or build the claim from shares and bonds.`, S`$30\psi_d = 30(0.4667) \approx 14$. The replicating portfolio is short $10$ shares and holds $120$ bonds: $-100 + 114 = 14$.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`Follow one hedge through a tree. A share at $100$ USD moves by $u = 1.2$ or $d = 0.9$ in each of two steps, with $R = 1.05$. You sell a European call with strike $100$ USD at its fair price and copy it.`,
          parts: [
            part(S`What is the call worth after one rise, at the price $120$? Give two decimals.`, 24.76, 0.005, () => tree(120, 1.2, 0.9, 1.05, 1, call(100)), S`$q = 0.5$. The next payoffs are $44$ and $8$, so $\frac{26}{1.05} \approx 24.76$.`),
            part('What do you receive for the call today? Give two decimals.', 13.61, 0.011, () => tree(100, 1.2, 0.9, 1.05, 2, call(100)), S`At the price $90$ the call is worth $\frac{4}{1.05} \approx 3.81$. Then $\frac{0.5(24.76 + 3.81)}{1.05} \approx 13.61$.`),
            part('How many shares do you hold at the start? Give three decimals.', 0.698, 0.0006, () => (tree(120, 1.2, 0.9, 1.05, 1, call(100)) - tree(90, 1.2, 0.9, 1.05, 1, call(100))) / 30, S`$\frac{24.76 - 3.81}{120 - 90} \approx 0.698$.`),
            part('The share rises. How much must you borrow, in USD, to reach the new hedge? Give one decimal.', 36.2, 0.05, () => { const first = (tree(120, 1.2, 0.9, 1.05, 1, call(100)) - tree(90, 1.2, 0.9, 1.05, 1, call(100))) / 30; return ((44 - 8) / (144 - 108) - first) * 120; }, S`The new hedge is $\frac{44 - 8}{144 - 108} = 1$ share. You buy $0.302$ shares at $120$ USD each.`),
            part(S`Check the end. The share then falls to $108$. What is your portfolio worth before you pay the holder?`, 8, 0.001, () => 108 + (tree(120, 1.2, 0.9, 1.05, 1, call(100)) - 120) * 1.05, S`You hold one share and a debt of $120 - 24.76 = 95.24$, which grows to $100$. So $108 - 100 = 8$, exactly what the call pays.`)
          ],
          completionMessage: 'The hedge ends with the payoff on every path, and the only money that came in was the price at the start.'
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium', scenario: 'You must value an American put in a tree with 200 steps.',
          options: ['Start at the last step, move back, and at each node take the larger of the exercise value and the discounted average', 'Average the final payoffs with binomial weights and discount once', 'Compute the European price and add the exercise value of today', 'Simulate paths with the real probabilities and exercise at the lowest price of each path'], correctIndex: 0,
          explanation: 'The choice at a node depends on what waiting is worth there. Only a backward pass has that number ready.',
          wrongExplanations: { 1: 'This is the European price. It gives the holder no choice on the way.', 2: 'The holder can exercise or keep the option. Adding the two counts one right twice.', 3: 'The lowest price is known only after the path has ended, and pricing uses the risk-neutral weights.' }
        }
      ],
      flashCards: [
        { type: 'define', front: 'What makes a trading strategy self-financing?', back: 'After the start, no money is added or removed. Each purchase is paid for by a sale or a loan inside the portfolio.' },
        { type: 'why', front: S`Why is $q$ called a martingale measure?`, back: S`Under $q$, the expected discounted price tomorrow equals the discounted price today, for the share and for every portfolio made from the share and the bond.` },
        { type: 'apply', front: 'How do you value an American option at one node?', back: 'Take the larger of the payoff from exercising now and the discounted risk-neutral average of the next two values.' }
      ],
      verificationHabits: [
        { check: 'Domain', detail: S`$q$ must lie strictly between $0$ and $1$. If it does not, check $d < R < u$ before anything else.` },
        { check: 'Reprice the share', detail: S`Send the share itself through your tree. The discounted average must return $S_0$.` },
        { check: 'Special value', detail: S`A call with strike $0$ is the share. A put with strike $0$ is worthless.` },
        { check: 'Sign', detail: S`A call has $0 \le \Delta \le 1$, and a put has $-1 \le \Delta \le 0$.` }
      ],
      counterexamples: [
        { claim: 'The fair price of an option is its discounted expected payoff under the real probabilities.', breaks: S`A share at $100$ goes to $120$ with real probability $0.6$ or to $90$, and $R = 1.02$. The claim prices a call with strike $100$ at $\frac{12}{1.02} \approx 11.76$. A hedge produces the same payoffs for $7.84$, so a seller at $11.76$ gains $3.92$ without risk.`, lesson: 'A price comes from the cost of copying the payoff. The real probabilities do not enter that cost.' },
        { claim: 'A share and a bond can copy every payoff.', breaks: S`Let the share end at $80$, $100$, or $120$. A call with strike $100$ pays $0, 0, 20$. Shares and bonds give payoffs on a straight line in the price, and these three points do not lie on one line.`, lesson: 'Exact copying needs as many independent assets as there are outcomes.' }
      ]
    },

    'ito-diffusion-black-scholes': {
      prereqRecap: [
        { term: 'Taylor expansion', definition: S`$f(x + h) \approx f(x) + f'(x)h + \frac12 f''(x)h^2$ for small $h$.` },
        { term: 'Normal distribution', definition: S`$\mathcal{N}(0, v)$ has mean $0$ and variance $v$. Independent normal values add to a normal value, and their variances add.` },
        { term: 'Risk-neutral weights', definition: 'Pricing weights under which every traded asset grows at the interest rate on average. They are not forecasts.' }
      ],
      formalDefinitions: [
        { term: 'Itô Isometry', symbol: S`$\mathbb{E}\bigl[(\int_0^T H\,dW)^2\bigr] = \mathbb{E}\bigl[\int_0^T H^2\,dt\bigr]$`, definition: S`It holds when $H_t$ uses only information available at time $t$ and the right side is finite. The integral then also has mean zero.` },
        { term: 'Black–Scholes Call Formula', symbol: S`$S\,\Phi(d_1) - K e^{-r\tau}\,\Phi(d_2)$`, definition: S`The value of a European call when the share follows geometric Brownian motion with constant $\sigma$, the rate $r$ is constant, there are no dividends or costs, and trading is continuous.` },
        { term: 'Implied Volatility', symbol: S`$C(\sigma_{\mathrm{imp}}) = C_{\mathrm{market}}$`, definition: S`The value of $\sigma$ at which the formula returns the market price. It exists and is unique for a call price strictly between $\max(S - Ke^{-r\tau}, 0)$ and $S$.` }
      ],
      examples: [
        {
          title: 'Price a call and read its parts',
          problem: S`A share costs $50$ USD. Find the model value of a European call with strike $52$ USD and half a year left, with $r = 0.03$ and $\sigma = 0.3$ per year.`,
          steps: [
            { title: 'Scale the noise', content: S`$\sigma\sqrt\tau = 0.3\sqrt{0.5} \approx 0.2121$.`, why: 'Volatility grows with the square root of time.' },
            { title: 'Compute the two arguments', content: S`$d_1 = \frac{\ln\frac{50}{52} + (0.03 + 0.045)(0.5)}{0.2121} \approx -0.008$, and $d_2 = d_1 - 0.2121 \approx -0.220$.`, why: S`$d_2$ measures how far the median final price lies above the strike, in units of noise.` },
            { title: 'Look up the normal distribution', content: S`$\Phi(d_1) \approx 0.4968$ and $\Phi(d_2) \approx 0.4128$.`, why: S`The risk-neutral chance of ending above $52$ is about $41\%$, and the hedge holds about half a share.` },
            { title: 'Combine', content: S`$C \approx 50(0.4968) - 52e^{-0.015}(0.4128) \approx 3.69$ USD.`, why: 'The first term is the value of the share received, and the second is the value of the strike paid.' },
            { title: 'Check the limits', content: S`The value lies between $\max(50 - 51.23, 0) = 0$ and $50$, as no arbitrage requires.`, why: 'A result outside these limits would show an error at once.' }
          ]
        }
      ],
      exercises: [
        mc('easy', S`What is the expected value of $\int_0^2 W_t\,dW_t$?`,
          [S`$2$`, S`$0$`, S`$1$`, 'It depends on the path'], 1,
          S`$W_t$ is known before the increment $dW_t$ arrives.`, S`Each term multiplies a known number by an independent increment with mean zero. The integral equals $\frac12(W_2^2 - 2)$, which also has mean zero.`,
          { 0: S`This is $\mathbb{E}[W_2^2]$. The integral is half of $W_2^2$ minus a correction.`, 2: S`This is $\mathbb{E}[\frac12W_2^2]$. Ordinary calculus gives it because it drops the correction $-\frac12T$.`, 3: 'The integral varies with the path. Its expected value is one number.' }),
        mc('medium', S`In the Black–Scholes formula for a call, what is $\Phi(d_2)$?`,
          ['The real probability that the share ends above the strike', 'The number of shares in the hedge', 'The risk-neutral probability that the share ends above the strike', 'The discounted payoff'], 2,
          S`Which drift does $d_2$ contain?`, S`$d_2$ contains $r$, the drift under the pricing measure. The event is $S_T > K$.`,
          { 0: S`The real probability would use $\mu$ in place of $r$.`, 1: S`That is $\Phi(d_1)$.`, 3: 'The discounted mean payoff is the whole formula.' }),
        mc('medium', S`A dealer sells a call at an implied volatility of $20\%$ and hedges every day with that value. The share then moves with a volatility of $30\%$ and no jumps. What is the likely result?`,
          ['A loss, because the squared moves exceed the variance that was charged', 'A gain, because larger moves help every hedge', 'Zero, because the hedge removes all risk', 'A loss only if the share rises'], 0,
          S`Look at the sign of $\sigma^2\,\delta t - \left(\frac{\delta S}{S}\right)^2$.`, S`Each day costs the dealer about $\frac12\Gamma S^2$ times the excess of the squared move. $\Gamma$ is positive, so the losses add up.`,
          { 1: S`Larger moves help the side that owns $\Gamma$. The seller of the option is on the other side.`, 2: 'The hedge removes the direction. It removes volatility risk only when the charged volatility is right.', 3: 'The loss comes from the squared move, so a fall costs as much as a rise.' }),
        mc('hard', S`Options with a strike at today's price have an implied volatility of $20\%$. Options with a strike far below have $35\%$. Which statement is correct?`,
          ['The share has two volatilities at the same time', S`Puts with a low strike cost more than the model with $20\%$ says`, 'The low strike allows an arbitrage', S`The share will move with $35\%$ if it falls`], 1,
          'Implied volatility restates a price.', S`The market charges more for large falls than the model with one constant $\sigma$. The model assumes no jumps and a fixed volatility, and real markets violate both.`,
          { 0: 'The share has one path. The two numbers describe two option prices.', 2: 'Different implied volatilities can come from prices that fit together without arbitrage.', 3: 'The number contains payment for risk and an average over time. It promises nothing about later moves.' })
      ],
      freeResponse: [
        fr('easy', S`For standard Brownian motion, what is the variance of $W_5 - W_2$?`, 3, 0.001,
          () => 5 + 2 - 2 * Math.min(5, 2), 'The variance of an increment is the elapsed time.', S`$5 - 2 = 3$.`),
        fr('easy', S`An asset has a volatility of $24\%$ per square root of a year. What is its volatility per day, in percent, with $252$ trading days? Give two decimals.`, 1.51, 0.005,
          () => solve(d => 252 * d * d - 24 * 24, 0, 24), 'Variances add over days, so volatility scales with the square root of time.', S`$\frac{24}{\sqrt{252}} \approx 1.51$ percent per day.`),
        fr('medium', S`What is the variance of $\int_0^3 t\,dW_t$?`, 9, 0.001,
          () => integral(t => t * t, 0, 3), 'Use the Itô isometry.', S`$\int_0^3 t^2\,dt = 9$.`),
        fr('medium', S`What is $\mathbb{E}[e^{W_2}]$? Give three decimals.`, 2.718, 0.001,
          () => integral(z => Math.exp(Math.SQRT2 * z) * density(z), -9, 11), S`Itô's lemma gives $m'(t) = \frac12 m(t)$ for $m(t) = \mathbb{E}[e^{W_t}]$.`, S`$m(t) = e^{t/2}$, so $m(2) = e \approx 2.718$. The value $e^0 = 1$ would ignore the curvature of the exponential.`),
        fr('medium', S`The voltage error of a circuit follows $dX = -0.5X\,dt + 0.3\,dW$, in volts and seconds. What is its long-run variance, in volts squared? Give two decimals.`, 0.09, 0.0005,
          () => { let v = 0; for (let i = 0; i < 4000; i++) v += (-2 * 0.5 * v + 0.09) * 0.01; return v; }, S`Apply Itô's lemma to $X^2$ and set the change of its mean to zero.`, S`$\frac{d}{dt}\mathbb{E}[X^2] = -2(0.5)\mathbb{E}[X^2] + 0.3^2 = 0$ gives $0.09$. Read once per second, this is an $\mathrm{AR}(1)$ series with $\phi = e^{-0.5}$.`),
        fr('medium', S`A share follows geometric Brownian motion with $\mu = 0.08$ and $\sigma = 0.4$ per year. By what factor does its mean price exceed its median price after $10$ years? Give two decimals.`, 2.23, 0.005,
          () => integral(z => Math.exp(0.4 * Math.sqrt(10) * z) * density(z), -9, 12), S`The mean is $S_0e^{\mu t}$ and the median is $S_0e^{(\mu - \frac12\sigma^2)t}$.`, S`$e^{\frac12\sigma^2 t} = e^{0.8} \approx 2.23$. Here the median does not grow at all. A few very high paths carry the mean.`),
        fr('medium', S`A share costs $80$, $r = 0$, and $\sigma = 0.25$ per year. What is the risk-neutral probability that it ends above $100$ in $4$ years? Give three decimals.`, 0.243, 0.0015,
          () => 1 - below(solve(x => 80 * Math.exp(-0.125 + 0.5 * x) - 100, -5, 5)), S`Compute $d_2$.`, S`$d_2 = \frac{\ln 0.8 - 0.125}{0.5} \approx -0.696$, and $\Phi(-0.696) \approx 0.243$.`),
        fr('hard', S`Take $r = 0$, a share at $100$ USD, a strike of $100$ USD, $\sigma = 0.2$ per year, and three months left. What is the call worth in USD? Give two decimals.`, 3.99, 0.011,
          () => integral(z => density(z) * (100 * Math.exp(-0.005 + 0.1 * z) - 100), 0.05, 12), S`Here $d_1 = 0.05$ and $d_2 = -0.05$.`, S`$100[\Phi(0.05) - \Phi(-0.05)] \approx 3.99$. A quick estimate for this case is $0.4\,S\sigma\sqrt\tau = 4$.`),
        fr('hard', S`An option has value $10$, $\Delta = 0.6$, and $\Gamma = 0.02$ at $S = 100$, with $\sigma = 0.2$ and $r = 0.05$ per year. What does the Black–Scholes equation give for its change with time, $V_t$, per year?`, -6.5, 0.001,
          () => solve(theta => theta + 0.5 * 0.04 * 1e4 * 0.02 + 0.05 * 100 * 0.6 - 0.05 * 10, -100, 100), S`Solve $V_t + \frac12\sigma^2S^2\Gamma + rS\Delta - rV = 0$.`, S`$V_t = 0.5 - 3 - 4 = -6.5$ per year. The holder of the curvature $\Gamma$ pays for it with lost time value.`),
        fr('hard', S`A hedged seller charged $\sigma = 0.2$ per year. The option has $\Gamma = 0.02$ at $S = 100$ USD. One day ($\frac{1}{252}$ year) the share moves by $3\%$. What is the seller's gain that day, in USD? Use $\frac12\Gamma S^2\left(\sigma^2\,\delta t - \left(\frac{\delta S}{S}\right)^2\right)$ and give three decimals.`, -0.074, 0.0005,
          () => { const paid = 0.5 * 0.02 * 3 * 3, charged = 0.5 * 0.02 * (100 * 0.2) ** 2 / 252; return charged - paid; }, 'Compute the variance charged for one day, then the squared move.', S`$100(0.000159 - 0.0009) \approx -0.074$. The day breaks even for a move of about $1.26\%$.`),
        fr('medium', S`Five daily log returns are $1\%$, $-2\%$, $0.5\%$, $1.5\%$, and $-1\%$. Add their squares, scale the sum to $252$ days, and take the root. What yearly realized volatility do you get, in percent? Give one decimal.`, 20.7, 0.05,
          () => Math.sqrt(252) * Math.hypot(1, -2, 0.5, 1.5, -1) / Math.sqrt(5), S`The realized variance of the five days is the sum of the squared returns.`, S`The squares add up to $8.5$ in squared percent. $\sqrt{8.5 \times \frac{252}{5}} \approx 20.7$. Five days give only a rough estimate.`),
        fr('medium', S`The volatility is constant during a day, and you have $78$ returns over equal steps. About how large is the relative standard error of the realized variance? Give two decimals.`, 0.16, 0.002,
          () => Math.sqrt(integral(z => (z * z - 1) ** 2 * density(z), -9, 9) / 78), S`The square of a standard normal value has mean $1$ and variance $2$.`, S`$\sqrt{2/78} \approx 0.16$. One value per day would carry a relative error of $\sqrt2$, or $141\%$.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`Itô's lemma gives the moments of Brownian motion without any integral over a density. Start from $d(W^4) = 4W^3\,dW + 6W^2\,dt$ with $W_0 = 0$.`,
          parts: [
            part(S`Where does the $6$ come from? Compute $\frac12 f''(w)$ for $f(w) = w^4$ at $w = 1$.`, 6, 0.001, () => { const f = w => w ** 4, h = 1e-3; return 0.5 * (f(1 + h) - 2 * f(1) + f(1 - h)) / (h * h); }, S`$f''(w) = 12w^2$, and half of it is $6$ at $w = 1$.`),
            part(S`Take expectations and use $\mathbb{E}[W_t^2] = t$. What is $\mathbb{E}[W_2^4]$?`, 12, 0.001, () => integral(z => (Math.SQRT2 * z) ** 4 * density(z), -12, 12), S`$\int_0^2 6t\,dt = 12$. In general it is $3t^2$.`),
            part(S`Repeat the step for $W^6$, whose $dt$ term is $15W^4$. What is $\mathbb{E}[W_2^6]$?`, 120, 0.01, () => integral(z => (Math.SQRT2 * z) ** 6 * density(z), -12, 12), S`$\int_0^2 15 \times 3t^2\,dt = 15 \times 8 = 120$.`),
            part(S`Check with a known fact. What is $\mathbb{E}[W_2^4]$ divided by $(\mathbb{E}[W_2^2])^2$?`, 3, 0.001, () => integral(z => z ** 4 * density(z), -12, 12) / integral(z => z * z * density(z), -12, 12) ** 2, S`$\frac{12}{2^2} = 3$, the value for every normal distribution with mean zero.`)
          ],
          completionMessage: S`Each moment is a multiple of the time integral of a lower one. The $dW$ term never contributes, because its expected value is zero.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium', scenario: 'In the Black–Scholes model, a contract pays the amount by which the average price over the year exceeds a strike. No simple formula exists for the arithmetic average.',
          options: ['Put the average of past prices into the call formula', 'Simulate paths that grow at the interest rate, average the payoffs, and discount', 'Simulate paths that grow at the real rate, average the payoffs, and discount', 'Use the call formula with the final price, because the average ends there'], correctIndex: 1,
          explanation: 'The price is the discounted mean payoff under the pricing measure, where the share grows at the interest rate. Simulation can average any payoff that depends on the path.',
          wrongExplanations: { 0: 'The future average is random. Past prices do not contain it.', 2: 'The real growth rate gives a forecast of the payoff. The cost of the hedge does not contain it.', 3: 'An average moves less than the final price, so this overstates the volatility.' }
        }
      ],
      flashCards: [
        { type: 'define', front: 'State the Itô isometry.', back: S`$\mathbb{E}[(\int_0^T H\,dW)^2] = \mathbb{E}[\int_0^T H^2\,dt]$, for $H$ that uses only present and past information and has a finite right side.` },
        { type: 'define', front: S`What do $\Phi(d_1)$ and $\Phi(d_2)$ mean in the call formula?`, back: S`$\Phi(d_1)$ is the hedge $\Delta$. $\Phi(d_2)$ is the risk-neutral probability that the call ends in the money.` },
        { type: 'why', front: 'When does a hedged option seller lose money?', back: 'When the squared moves of the share add up to more variance than the price of the option contained, or when the price jumps.' }
      ],
      verificationHabits: [
        { check: 'Dimensions', detail: S`$\sigma$ is per square root of a year, so $\sigma\sqrt\tau$ has no unit. Convert days to years before you use the formula.` },
        { check: 'Limiting case', detail: S`As $\sigma \to 0$ or $\tau \to 0$, a call must approach $\max(S - Ke^{-r\tau}, 0)$.` },
        { check: 'Put-call parity', detail: S`Compute the put separately and test $C - P = S - Ke^{-r\tau}$.` },
        { check: 'Which measure', detail: S`Forecasts use the real drift $\mu$. Prices use $r$. Write the measure next to every probability.` }
      ],
      counterexamples: [
        { claim: 'It does not matter where in each step the integrand is read, because the steps become small.', breaks: S`For $\int_0^T W\,dW$, reading $W$ at the start of each step gives $\frac12W_T^2 - \frac12T$ in the limit. Reading it at the middle gives $\frac12W_T^2$.`, lesson: S`The steps of $W$ have size about $\sqrt{\delta t}$, so the difference adds up. The start-of-step rule keeps the mean at zero.` },
        { claim: S`If a price $S$ has no drift, then $1/S$ has no drift.`, breaks: S`Let $dS = \sigma S\,dW$. Then $\mathbb{E}[1/S_t] = \frac{1}{S_0}e^{\sigma^2t}$. With $\sigma = 0.3$ and $t = 1$, the mean of $1/S$ rises by about $9.4\%$.`, lesson: 'A curved function of a noisy quantity gains a drift. If an exchange rate has no drift, its inverse has one.' }
      ]
    }
  });
})();
