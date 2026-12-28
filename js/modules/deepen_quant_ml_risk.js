/* Deeper practice and explanations for quant-ml-risk. See docs/contributor-blueprint.md. */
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
  const integral = (f, a, b, n = 2000) => { const h = (b - a) / n; let t = f(a) + f(b); for (let i = 1; i < n; i++) t += (i % 2 ? 4 : 2) * f(a + i * h); return t * h / 3; };
  const density = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const below = z => 0.5 + integral(density, 0, z);
  const solve = (f, lo, hi) => { const up = f(hi) > f(lo); for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if ((f(mid) > 0) === up) hi = mid; else lo = mid; } return (lo + hi) / 2; };
  /* The minimizer of a function with one valley, by golden section. */
  const lowest = (f, a, b) => { const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 120; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) < f(d)) b = d; else a = c; } return (a + b) / 2; };
  /* Chance that a walk with drift m and volatility s per year ever falls by the log distance -ln x, in small steps. */
  const everFalls = (x, m, s, h = 1e-3) => { const p = 0.5 * (1 + m * h / (s * s)); return ((1 - p) / p) ** (-Math.log(x) / h); };

  /* ---------- kelly-sharpe-drawdowns ---------- */

  window.DeepenContent.teach('quant-ml-risk', {
    'kelly-sharpe-drawdowns': S`
      <h4>Mean wealth and typical wealth</h4>
      <p>Suppose a bet multiplies wealth by $1.8$ or by $0.5$, each with probability one half. The mean factor is $1.15$, so mean wealth grows by $15\%$ per round. A long path has about as many wins as losses, and one win with one loss gives $1.8 \times 0.5 = 0.9$. Typical wealth therefore declines even while mean wealth rises, because a small fraction of extreme winning paths dominates the arithmetic average. The expected logarithm governs the growth rate along a typical single trajectory over many rounds.</p>
      <h4>Stake less than the optimum</h4>
      <p>Use the quadratic model with known parameters, and stake the share $c$ of $f^*$. Measure wealth relative to cash, so that a stake of zero has zero growth. Let $S = \mu/\sigma$ be the yearly Sharpe ratio. Then growth and volatility per year are $$g = c(2-c)\,\frac{S^2}{2}, \qquad \text{volatility} = cS.$$ Half of the optimum keeps $\frac34$ of the growth and half of the volatility. Because the growth curve is flat near its maximum, pursuing the final increment of expected log growth requires substantial additional volatility. In the same model, the probability that wealth ever falls to the share $x$ of its start is $x^{(2-c)/c}$. For $x = \frac12$ this is $0.5$ at the full stake and $0.125$ at half of it.</p>
      <p>The true $f^*$ is unknown, and errors on the two sides have different prices. A stake of $1.5f^*$ grows as fast as a stake of $0.5f^*$, with three times the volatility. Beyond $2f^*$ growth is negative. A wrong guess upward costs more than the same guess downward, which is a reason to shrink an estimated stake.</p>
      <h4>The largest loss sets a hard limit</h4>
      <p>The rule $\mu/\sigma^2$ knows only the mean and the variance. If one period can lose the share $L$, then the stake must satisfy $f < 1/L$, or a single period ends the game. A record may contain no rare large loss, and then the estimated variance gives no sign of it. So check $fL < 1$ separately, with a loss larger than any in your record.</p>
      <h4>A Sharpe ratio is an estimate</h4>
      <p>For $T$ independent returns with Sharpe ratio $S_1$ per period, skewness $\gamma_3$, and kurtosis $\gamma_4$, $$\mathrm{SE}(\hat S_1) \approx \sqrt{\frac{1 - \gamma_3 S_1 + \frac{\gamma_4 - 1}{4}S_1^2}{T}}.$$ Normal returns have $\gamma_3 = 0$ and $\gamma_4 = 3$. When $S_1$ is small, the error of the yearly ratio is about $1/\sqrt{\text{years}}$. Four years of data give an error of about $0.5$, so an estimate of $1$ is only two standard errors from zero. Negative skewness widens the error, and strategies that collect small gains and take rare large losses have exactly this shape.</p>
      <h4>Several bets at once</h4>
      <p>For several assets with excess means $\mu$ and covariance matrix $\Sigma$, the quadratic growth $f^T\mu - \frac12 f^T\Sigma f$ is largest at $f^* = \Sigma^{-1}\mu$, and the best growth is $\frac12\mu^T\Sigma^{-1}\mu$. That is half the square of the best Sharpe ratio of any mix. For uncorrelated bets the squares add: $S^2 = S_1^2 + S_2^2 + \cdots$. Many small independent edges can form a strong whole. The gain shrinks fast when the bets share a cause.</p>
      <h4>Interpreting maximum drawdown</h4>
      <p>The maximum drawdown increases with the length of the sample period even when the return distribution stays fixed. Compare drawdowns only across records of equal duration and equal volatility, reporting both the peak-to-trough depth and the <strong>time under water</strong> (the duration from a peak until wealth exceeds that peak again). With independent normal returns and annual Sharpe ratio $S$, the probability of a cumulative loss over $n$ years is $\Phi(-S\sqrt{n})$. For $S = 0.5$ and $n = 4$, this probability is about $16\%$, so a negative four-year stretch does not by itself refute a positive expected return.</p>`
  });

  window.DeepenContent.add('quant-ml-risk', {
    'kelly-sharpe-drawdowns': {
      prereqRecap: [
        { term: 'Logarithm of a product', definition: S`$\ln(ab) = \ln a + \ln b$. Wealth is a product of period factors, so its logarithm is a sum, and the rules for sums apply.` },
        { term: 'Mean and variance over time', definition: S`For independent returns with equal distribution, the mean and the variance of a sum both grow in proportion to $T$. The standard deviation grows in proportion to $\sqrt{T}$.` },
        { term: 'Skewness and kurtosis', definition: S`Skewness is negative when the long tail lies on the side of losses. Kurtosis measures how much weight the tails carry. A normal distribution has skewness $0$ and kurtosis $3$.` }
      ],
      formalDefinitions: [
        { term: 'Fractional Kelly Stake', symbol: S`$f = c f^*, \quad g = c(2-c)\,\dfrac{S^2}{2}$`, definition: S`A stake that is the share $c$ of the growth-optimal one. The growth formula belongs to the quadratic model with known mean and variance. The volatility of wealth is $cS$ per year, where $S$ is the yearly Sharpe ratio.` },
        { term: 'Standard Error of a Sharpe Ratio', symbol: S`$\sqrt{\dfrac{1 - \gamma_3 S_1 + \frac{\gamma_4-1}{4}S_1^2}{T}}$`, definition: S`The approximate standard error of a Sharpe ratio $S_1$ per period, estimated from $T$ independent returns with skewness $\gamma_3$ and kurtosis $\gamma_4$. Dependent returns need a further correction.` },
        { term: 'Growth-Optimal Weights', symbol: S`$f^* = \Sigma^{-1}\mu$`, definition: S`The stakes that maximize $f^T\mu - \frac12 f^T\Sigma f$ for excess means $\mu$ and an invertible covariance matrix $\Sigma$. The maximum is $\frac12\mu^T\Sigma^{-1}\mu$.` }
      ],
      examples: [
        {
          title: 'Sampling error in a three-year Sharpe ratio',
          problem: S`A strategy has $36$ monthly returns with an estimated Sharpe ratio of $0.30$ per month, skewness $-2$, and kurtosis $10$. Treat the months as independent. How sure can you be that the true ratio is above zero?`,
          steps: [
            { title: 'Convert to a yearly figure', content: S`$0.30 \times \sqrt{12} \approx 1.04$.`, why: 'A yearly figure makes the claim easy to compare with others. It carries no error bar yet.' },
            { title: 'Compute the error for normal returns', content: S`$\sqrt{\frac{1 + 0.5(0.3)^2}{36}} \approx 0.170$ per month.`, why: S`For $\gamma_3 = 0$ and $\gamma_4 = 3$ the numerator is $1 + \frac12 S_1^2$.` },
            { title: 'Put the real shape in', predict: 'The returns have a long tail of losses. Will the error grow or shrink?', content: S`$1 - (-2)(0.3) + \frac{9}{4}(0.09) = 1.8025$, so the error is $\sqrt{1.8025/36} \approx 0.224$ per month.`, why: 'A sample with few large losses can miss the tail. That makes the estimate less reliable.' },
            { title: 'Compare the estimate with its error', content: S`$z = 0.30/0.224 \approx 1.34$, a one-sided p-value of about $0.09$. A 95% interval for the yearly ratio runs from about $-0.48$ to $2.56$.`, why: 'The interval contains zero. The record agrees with a good strategy and with a worthless one.' },
            { title: 'Ask how long would be enough', content: S`For $z = 1.96$ you need $T \approx 1.8025\left(\frac{1.96}{0.3}\right)^2 \approx 77$ months, if the estimate and the shape stay the same.`, why: S`The error falls only with $\sqrt{T}$.` }
          ]
        }
      ],
      exercises: [
        mc('easy', S`In the quadratic model, the volatility of an asset doubles and its mean excess return stays the same. What happens to the growth-optimal fraction $f^* = \mu/\sigma^2$?`,
          ['It is divided by 2', 'It is divided by 4', 'It stays the same', 'It is multiplied by 4'], 1,
          'Which power of the volatility appears in the formula?', S`The variance grows by the factor $4$, so $f^*$ falls to a quarter. The exposure $f^*\sigma$ falls to a half.`,
          { 0: S`This divides by $\sigma$. The formula divides by $\sigma^2$.`, 2: 'The mean alone does not fix the stake. The variance sits in the denominator.', 3: 'This inverts the effect. More variance calls for a smaller stake.' }),
        mc('medium', S`You cut the stake from $f^*$ to $\frac12 f^*$ in the quadratic model with known parameters. What do you keep?`,
          ['Half of the growth and half of the volatility', 'Half of the growth and a quarter of the volatility', 'All of the growth and half of the volatility', 'Three quarters of the growth and half of the volatility'], 3,
          S`Put $f = \frac12 f^*$ into $\mu f - \frac12\sigma^2 f^2$ and compare with the peak.`, S`$\mu\frac{f^*}{2} - \frac{\sigma^2}{2}\frac{(f^*)^2}{4} = \frac38\frac{\mu^2}{\sigma^2}$, which is $\frac34$ of the peak $\frac12\frac{\mu^2}{\sigma^2}$. Volatility is proportional to the stake.`,
          { 0: 'Growth is not proportional to the stake. The curve is flat near its peak.', 1: 'The variance falls to a quarter. The volatility is its square root.', 2: 'The peak is flat, but a step this large costs a quarter of the growth.' }),
        mc('medium', S`Two strategies have equal volatility and equal Sharpe ratios. One record covers $3$ years, the other covers $30$ years. The longer record shows the larger maximum drawdown. What follows?`,
          ['The longer record belongs to the riskier strategy', 'The shorter record belongs to a strategy with better risk control', 'Nothing about the strategies, because a longer record offers more chances for a deep fall', 'The longer record must contain dependent returns'], 2,
          'What happens to a running maximum when you add more data?', S`The maximum drawdown of a record can only grow when you extend it. Records of different length are not comparable.`,
          { 0: 'The risk per year is the same by assumption. Only the time to collect bad luck differs.', 1: 'A short record had less time for a deep fall. That is no sign of control.', 3: 'Independent returns also give larger maximum drawdowns over longer times.' }),
        mc('hard', S`Four years of independent monthly returns give an estimated yearly Sharpe ratio of $1.0$. Which reading fits the data best?`,
          [S`The true ratio could plausibly be anywhere from about $0$ to about $2$`, S`The true ratio lies between $0.9$ and $1.1$`, 'The estimate is exact, because it uses every return in the record', S`The true ratio is $1.0$, and only future returns are uncertain`], 0,
          S`The standard error of a yearly Sharpe ratio is about $1/\sqrt{\text{years}}$.`, S`The error is about $1/\sqrt4 = 0.5$. Two errors on each side give roughly $0$ to $2$.`,
          { 1: S`An error of $0.05$ would need about $400$ years of such data.`, 2: 'The record is one sample. Another four years of the same process would give another ratio.', 3: 'The mean and the variance were estimated, so the ratio is uncertain today.' })
      ],
      freeResponse: [
        fr('easy', S`An asset has a mean excess return of $0.06$ per year and a volatility of $0.20$ per year. Which fraction of wealth maximizes $\mu f - \frac12\sigma^2f^2$?`, 1.5, 0.001,
          () => lowest(f => -(0.06 * f - 0.5 * 0.04 * f * f), 0, 5), S`The peak is at $\mu/\sigma^2$.`, S`$\frac{0.06}{0.04} = 1.5$. The model asks for borrowed money here, and it trusts both inputs completely.`),
        fr('easy', S`At six consecutive month-ends, wealth reads $80$, $72$, $76$, $60$, $66$, $84$. What is the maximum drawdown, as a fraction of the peak?`, 0.25, 0.001,
          () => { let peak = 0, worst = 0; for (const w of [80, 72, 76, 60, 66, 84]) { peak = Math.max(peak, w); worst = Math.max(worst, 1 - w / peak); } return worst; }, 'Keep the highest value so far, and compare each later value with it.', S`The peak before the fall is $80$ and the lowest later value is $60$. So $\frac{80-60}{80} = 0.25$.`),
        fr('medium', S`A bet pays $1$ or $-1$ per unit, and wins with probability $0.6$. How many independent bets per year give a yearly Sharpe ratio of $1$?`, 24, 0.01,
          () => { const mean = 0.6 - 0.4, sd = Math.sqrt(0.6 * (1 - mean) ** 2 + 0.4 * (-1 - mean) ** 2); return solve(n => n * mean / Math.sqrt(n * sd * sd) - 1, 1, 400); }, S`One bet has mean $2p-1$ and variance $4p(1-p)$.`, S`$\frac{0.2}{\sqrt{0.96}}\sqrt{n} = 1$ gives $n = \frac{0.96}{0.04} = 24$. A small edge needs many separate chances.`),
        fr('medium', S`An estimated yearly Sharpe ratio is $0.5$. How many years of independent returns make it two standard errors from zero? Use the approximation $\mathrm{SE} \approx 1/\sqrt{\text{years}}$.`, 16, 0.01,
          () => solve(n => 0.5 / (1 / Math.sqrt(n)) - 2, 1, 200), S`The ratio of estimate to error is $S\sqrt{n}$.`, S`$0.5\sqrt{n} = 2$ gives $n = 16$. Many real records are shorter than that.`),
        fr('medium', S`Two uncorrelated strategies have yearly Sharpe ratios $0.6$ and $0.8$. What is the largest Sharpe ratio of any mix of them?`, 1, 0.001,
          () => { const s = w => (0.6 * w + 0.8 * (1 - w)) / Math.hypot(w, 1 - w); return s(lowest(w => -s(w), 0, 1)); }, 'For uncorrelated bets, the squares of the Sharpe ratios add.', S`$\sqrt{0.36 + 0.64} = 1$.`),
        fr('medium', S`Two strategies each have Sharpe ratio $0.6$ and equal volatility, and their returns have correlation $0.5$. What is the best Sharpe ratio of a mix? Give two decimals.`, 0.69, 0.004,
          () => { const s = w => 0.6 / Math.sqrt(w * w + (1 - w) ** 2 + w * (1 - w)); return s(lowest(w => -s(w), 0, 1)); }, 'By symmetry, the best mix holds equal amounts.', S`An equal mix has mean $0.6$ and variance $\frac{1 + 0.5}{2} = 0.75$ in units of the single volatility. $\frac{0.6}{\sqrt{0.75}} \approx 0.69$. Without correlation it would be $0.85$.`),
        fr('medium', S`The logarithm of final wealth is normal with mean $1$ and standard deviation $1.5$. How many times larger is mean wealth than median wealth? Give two decimals.`, 3.08, 0.006,
          () => integral(x => Math.exp(x) * density((x - 1) / 1.5) / 1.5, -14, 18, 4000) / Math.E, S`For a lognormal quantity, the mean is $e^{m + s^2/2}$ and the median is $e^m$.`, S`$e^{1.125} \approx 3.08$. A few very rich paths pull the mean far above the middle one.`),
        fr('hard', S`A strategy gains $2\%$ with probability $0.99$ and loses $60\%$ with probability $0.01$ in each period. Find the fraction $f$ that maximizes $\mathbb{E}[\ln(1+fR)]$. Give two decimals.`, 1.15, 0.005,
          () => lowest(f => -(0.99 * Math.log(1 + 0.02 * f) + 0.01 * Math.log(1 - 0.6 * f)), 0, 1.66), S`Set $\frac{0.99(0.02)}{1+0.02f} = \frac{0.01(0.6)}{1-0.6f}$.`, S`The solution is $f^* = \frac{0.99}{0.6} - \frac{0.01}{0.02} = 1.15$. The rule $\mu/\sigma^2$ gives about $3.6$, and at that stake the first large loss takes more than all wealth.`),
        fr('hard', S`In the continuous model with known parameters and wealth measured relative to cash, you stake $\frac12 f^*$. What is the probability that wealth ever falls to half of its starting value?`, 0.125, 0.001,
          () => everFalls(0.5, 0.75 * 0.4 ** 2 / 2, 0.5 * 0.4), S`Use $x^{(2-c)/c}$.`, S`$c = \frac12$ gives the exponent $3$, so the probability is $0.5^3 = 0.125$. At the full stake it is $0.5$. The Sharpe ratio changes how long this takes, and it does not change the probability.`),
        fr('hard', S`A strategy has a true yearly Sharpe ratio of $0.7$ and independent normal returns. What is the probability that its excess returns add up to less than zero over $3$ years? Give three decimals.`, 0.113, 0.0006,
          () => integral(x => density((x - 3 * 0.7) / Math.sqrt(3)) / Math.sqrt(3), -14, 0, 4000), S`The sum over $n$ years has mean $nS$ and standard deviation $\sqrt n$ in units of the yearly volatility.`, S`$\Phi(-0.7\sqrt3) = \Phi(-1.212) \approx 0.113$. A good strategy loses over three years about one time in nine.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`An asset has a yearly Sharpe ratio of $S = 0.5$, and you know this value. In the continuous quadratic model, with wealth measured relative to cash, you stake half of the growth-optimal fraction, so $c = \frac12$. Work out what this choice means.`,
          parts: [
            part(S`What is the yearly volatility of the logarithm of wealth?`, 0.25, 0.0005, () => { const s = 0.2, mu = 0.5 * s; return 0.5 * lowest(f => -(mu * f - s * s * f * f / 2), 0, 10) * s; }, S`The stake $f = c\,\mu/\sigma^2$ times $\sigma$ gives $cS = 0.25$.`),
            part(S`What is the expected log growth per year? Give four decimals.`, 0.0938, 0.0001, () => { const s = 0.2, mu = 0.5 * s, f = 0.5 * mu / (s * s); return mu * f - s * s * f * f / 2; }, S`$c(2-c)\frac{S^2}{2} = 0.75 \times 0.125 = 0.09375$.`),
            part(S`What is the probability that wealth is below its start after $10$ years? Give three decimals.`, 0.118, 0.0015, () => below(-0.9375 / (0.25 * Math.sqrt(10))), S`The log has mean $0.9375$ and standard deviation $0.25\sqrt{10} \approx 0.791$. $\Phi(-1.186) \approx 0.118$.`),
            part(S`What is the probability that wealth ever falls to $60\%$ of its start? Give three decimals.`, 0.216, 0.0006, () => everFalls(0.6, 0.09375, 0.25), S`$0.6^{(2-c)/c} = 0.6^3 = 0.216$. At the full stake it would be $0.6$.`),
            part(S`Check the limit $c = 2$. What is the probability of ever falling to $60\%$ there?`, 1, 0.001, () => { const s = 0.2, mu = 0.5 * s, f = 2 * mu / (s * s); return everFalls(0.6, mu * f - s * s * f * f / 2, f * s); }, S`The exponent is $0$, so the probability is $1$. The log of wealth has no drift, and such a walk reaches every level in time.`)
          ],
          completionMessage: S`Half the stake keeps three quarters of the growth and cuts the chance of a fall to $60\%$ from $0.6$ to about $0.22$. All of this assumes that $S$ is known and constant.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'hard', scenario: S`Ten years of monthly data give an estimated growth-optimal fraction of $2.4$. Its 95% interval runs from $0.3$ to $4.5$. You must choose a stake for a study of long-run growth.`,
          options: ['Stake 2.4, because it is the best single estimate', 'Stake well below 2.4, and verify that the product of the stake and the largest plausible one-period loss stays below 1', 'Stake 4.5, because growth is highest at the upper end', 'Stake 0, because the interval is wide'], correctIndex: 1,
          explanation: S`Growth turns negative beyond $2f^*$. If the true optimum is $1.1$, a stake of $2.4$ shrinks wealth. A smaller stake gives up little growth when the estimate is right, and it carries less risk in every case.`,
          wrongExplanations: { 0: S`This treats an estimate as the truth. The interval includes true optima below $1.2$, where a stake of $2.4$ has negative growth.`, 2: S`The upper endpoint $4.5$ represents an upper bound on the parameter estimate rather than a stake guaranteeing higher growth; for most true values of $f^*$ in the interval, staking $4.5$ exceeds $2f^*$ and produces negative log growth.`, 3: 'The whole interval lies above zero, so a small stake has positive expected log growth for every value in it.' }
        }
      ],
      flashCards: [
        { type: 'apply', front: S`You stake the share $c$ of $f^*$ in the quadratic model. How do growth and volatility change?`, back: S`Growth is $c(2-c)$ times its peak, and volatility is $c$ times its value at the peak. For $c = \frac12$: three quarters and one half.` },
        { type: 'apply', front: 'About how large is the standard error of a yearly Sharpe ratio?', back: S`About $1/\sqrt{\text{years}}$ for independent returns with a small ratio per period. Negative skewness and fat tails make it larger.` },
        { type: 'contrast', front: 'Mean wealth grows. Must a typical path grow too?', back: S`No. A path follows $\mathbb{E}[\ln(1+fR)]$. This can be negative while the mean of $1+fR$ is above $1$.` }
      ],
      verificationHabits: [
        { check: 'Dimensions', detail: S`Mean and variance both carry the unit "per year", so $f^* = \mu/\sigma^2$ has no time unit. A Sharpe ratio changes with the period, so always write "per month" or "per year" next to it.` },
        { check: 'Limiting case', detail: S`Put $c = 1$ into $c(2-c)$ and you get the peak. Put $c = 2$ and you get zero growth.` },
        { check: 'Order of magnitude', detail: S`Multiply a yearly Sharpe ratio by $\sqrt{\text{years}}$. If the result is below $2$, the record alone does not separate skill from luck.` },
        { check: 'Failure condition', detail: S`Multiply the stake by the largest plausible one-period loss. If the product reaches or exceeds $1$, a single adverse period exhausts total wealth regardless of the estimated mean and variance.` }
      ],
      counterexamples: [
        { claim: 'If expected wealth grows with every bet, then most bettors gain in the long run.', breaks: S`Multiply wealth by $1.8$ or $0.5$ with equal chance. After $10$ rounds mean wealth is $1.15^{10} \approx 4.0$ times the start, but the median path has $0.9^5 \approx 0.59$ of it.`, lesson: 'Repeated bets multiply. The typical path follows the expected logarithm.' },
        { claim: S`An order to sell at $90$ limits the loss on a share bought at $100$ to $10\%$.`, breaks: S`Bad news arrives overnight, and the next price is $70$. The order fills near $70$, for a loss of about $30\%$.`, lesson: 'The rule assumes that prices move without jumps and that someone buys at every price on the way down.' }
      ]
    }
  });

  /* ---------- factor-models-risk-decomposition ---------- */

  window.DeepenContent.teach('quant-ml-risk', {
    'factor-models-risk-decomposition': S`
      <h4>Limits of diversification</h4>
      <p>Hold $N$ assets in equal amounts. Each has $\beta = 1$ and an own risk of variance $\sigma_\varepsilon^2$. If the own parts are uncorrelated, the portfolio variance is $$\sigma_m^2 + \frac{\sigma_\varepsilon^2}{N}.$$ More assets remove the second term and leave the first one untouched. If the own parts share a correlation $c > 0$, their variance stops falling at $c\,\sigma_\varepsilon^2$. That lower bound indicates an unmodeled common factor.</p>
      <h4>Dollar neutrality and beta neutrality</h4>
      <p>A factor is often built as a portfolio that is long the assets with a high score and short the assets with a low score. If both sides hold equal amounts of money, it is <strong>dollar-neutral</strong>. It is <strong>beta-neutral</strong> only if $\sum w_i\beta_i = 0$. Take $100$ long in assets with $\beta = 1.3$ and $100$ short in assets with $\beta = 0.7$. The portfolio needs no net money, and it still moves like $60$ invested in the market. Specify explicitly which exposure is constrained to zero.</p>
      <h4>Marginal and total risk contributions</h4>
      <p>Portfolio volatility $\sigma_p = \sqrt{w^T\Sigma w}$ doubles when all weights double. For such a function, the weights times the slopes add up to the function itself. So the <strong>risk contributions</strong> $$\mathrm{RC}_i = w_i\,\frac{(\Sigma w)_i}{\sigma_p}$$ sum exactly to $\sigma_p$. Equal capital weights rarely produce equal risk contributions. With two uncorrelated assets of volatility $16\%$ and $4\%$ in equal amounts, the first one carries $94\%$ of the variance. A contribution can be negative, and then the asset works as a hedge.</p>
      <h4>Alpha depends on the list of factors</h4>
      <p>The intercept $\alpha$ is the mean return that the chosen factors do not explain. Leave out a factor that earned a premium $\lambda_2$, and an exposure $\beta_2$ to it appears as an extra alpha of $\beta_2\lambda_2$, if the two factors are uncorrelated. So alpha is a statement about a return <em>and</em> a list of factors. It is also an estimate: with residual volatility $\sigma_\varepsilon$ per year, its $t$-statistic is about $\frac{\alpha}{\sigma_\varepsilon}\sqrt{\text{years}}$. The ratio $\alpha/\sigma_\varepsilon$ is called the information ratio.</p>
      <h4>Many small forecasts</h4>
      <p>Let each forecast have a small correlation $\mathrm{IC}$ with the result. For $N$ independent bets per year, sized in proportion to the forecasts, the information ratio is about $\mathrm{IC}\sqrt{N}$. The word independent does the work here. Four hundred positions that move in $40$ groups are $40$ bets. In the same way, two factor portfolios with equal volatility, equal Sharpe ratio $S$, and correlation $\rho$ combine to $S\sqrt{\frac{2}{1+\rho}}$. A negative correlation helps most, as long as it lasts.</p>
      <h4>Betas from stale prices</h4>
      <p>Some assets trade rarely or are valued by an expert. Part of a market move then reaches their reported price one period late. A regression on the current market return alone finds a beta that is too small, and the reported volatility is too low. Add the market return of the previous period as a second regressor. The <strong>sum</strong> of the two slopes estimates the full sensitivity.</p>`
  });

  window.DeepenContent.add('quant-ml-risk', {
    'factor-models-risk-decomposition': {
      prereqRecap: [
        { term: 'Covariance matrix', definition: S`The matrix $\Sigma$ with variances on the diagonal and covariances elsewhere. A portfolio with weights $w$ has variance $w^T\Sigma w$.` },
        { term: 'Regression slope and intercept', definition: S`The slope says how much the response moves per unit of the regressor. The intercept is the mean response that the regressors do not explain.` },
        { term: 'Partial derivative', definition: 'The slope of a function when one input moves and all others stay fixed. Here it says how fast portfolio risk rises with one weight.' }
      ],
      formalDefinitions: [
        { term: 'Risk Contribution', symbol: S`$\mathrm{RC}_i = w_i\,\dfrac{\partial\sigma_p}{\partial w_i} = \dfrac{w_i(\Sigma w)_i}{\sigma_p}$`, definition: S`The part of portfolio volatility assigned to asset $i$. The contributions add up to $\sigma_p$. Each depends on all other positions, so it changes when any weight changes.` },
        { term: 'Alpha', symbol: S`$\alpha = \mathbb{E}[R] - \sum_k \beta_k\,\mathbb{E}[F_k]$`, definition: S`The mean excess return left over after the exposures to a stated list of factors with excess returns $F_k$. A different list gives a different alpha.` },
        { term: 'Information Ratio and Breadth', symbol: S`$\mathrm{IR} = \dfrac{\alpha}{\sigma_\varepsilon} \approx \mathrm{IC}\sqrt{N}$`, definition: S`The alpha per unit of residual volatility. The approximation holds for $N$ independent bets per year whose forecasts all have the same small correlation $\mathrm{IC}$ with the results.` }
      ],
      examples: [
        {
          title: 'Equal money, unequal risk',
          problem: S`Asset A has volatility $18\%$, asset B has volatility $6\%$, and their correlation is $0.2$. Compare the split $50/50$ with the split in which both assets contribute equal risk.`,
          steps: [
            { title: 'Measure the 50/50 portfolio', content: S`The two parts have volatilities $9\%$ and $3\%$. The variance is $0.0081 + 0.0009 + 2(0.2)(0.09)(0.03) = 0.01008$, so the volatility is about $10.0\%$.`, why: 'Each weight scales the volatility of its asset. The last term carries the correlation.' },
            { title: 'Assign the risk', content: S`Asset A contributes $0.0081 + 0.00054 = 0.00864$ of the variance, which is $86\%$.`, why: 'The cross term belongs half to A and half to B.' },
            { title: 'Balance the contributions', predict: S`Which asset needs the larger weight, and by which factor?`, content: S`For two assets, equal contributions need $w_A\sigma_A = w_B\sigma_B$. With $w_A + w_B = 1$ this gives $w_A = 0.25$ and $w_B = 0.75$.`, why: S`The cross term is the same for both assets, so it cancels when you set the contributions equal.` },
            { title: 'Measure the balanced portfolio', content: S`Both parts have volatility $4.5\%$. The total is $0.045\sqrt{2(1 + 0.2)} \approx 7.0\%$.`, why: 'The balanced portfolio holds more of the calm asset, so its total risk is lower.' },
            { title: 'Name the price', content: S`To reach the first portfolio's $10.0\%$, multiply all positions by about $1.44$. That needs borrowed money.`, why: 'Balance has a cost: interest on the loan, and forced sales if the lender asks for the money back in a crisis. Volatilities and correlations must also stay close to their estimates.' }
          ]
        }
      ],
      exercises: [
        mc('easy', S`Hold $N$ assets in equal amounts. Each has $\beta = 1$ and an uncorrelated own risk of the same size. What does the portfolio volatility approach as $N$ grows?`,
          ['Zero', S`The average volatility of the single assets`, 'It grows without limit', S`The market volatility $\sigma_m$`], 3,
          'Which of the two parts of the variance has a factor $1/N$?', S`The own part is $\sigma_\varepsilon^2/N$ and vanishes. The factor part $\sigma_m^2$ is shared by all assets and stays.`,
          { 0: 'This would need assets without a common cause. Here every asset follows the market.', 1: 'The own risks cancel partly, so the portfolio is calmer than a typical member.', 2: S`The weights are $1/N$ each, so the total position does not grow.` }),
        mc('medium', S`Against the market alone, a fund shows a clearly positive alpha. When you add a value factor to the regression, alpha drops to about zero. What is the best reading?`,
          ['The first regression contained an arithmetic error', 'The fund earned the premium of a value exposure, which the first model could not name', 'The fund has no market exposure', 'The second regression proves that the fund will lose money'], 1,
          'Where does a premium go when its factor is missing from the model?', S`An omitted exposure with a premium lands in the intercept. Once the factor is present, its slope takes up that return.`,
          { 0: 'Both regressions can be computed correctly. They answer different questions.', 2: 'The change concerns the intercept. It says nothing about the market slope.', 3: 'The regression describes past returns. An alpha of zero means that the listed factors explain the mean.' }),
        mc('medium', S`A fund owns buildings that an expert values once per quarter. Monthly reported returns show a market beta of $0.2$. With last month's market return added, the two slopes are $0.2$ and $0.4$. What does this suggest?`,
          [S`The full sensitivity is about $0.6$, and reported prices react late`, S`The full sensitivity is $0.2$, because only the current month counts`, S`The full sensitivity is $0.3$, the average slope`, 'The fund predicts the market one month ahead'], 0,
          'What happens to the reported price over the months after a market move?', S`A move of $1\%$ shows up as $0.2\%$ now and $0.4\%$ next month. Together that is $0.6\%$. More lags may add more.`,
          { 1: 'The current month shows only the part that has reached the reports.', 2: 'The two reactions follow each other, so they add up.', 3: 'The fund follows the market with a delay. It does not lead.' }),
        mc('hard', S`You add a small position in asset X to a portfolio. The covariance between X and the portfolio is negative, and X alone is very volatile. What happens to the portfolio volatility for a small enough position?`,
          ['It rises, because X is volatile', 'It stays the same, because the position is small', 'It falls', 'It rises or falls, depending on the mean return of X'], 2,
          S`The slope of $\sigma_p$ in the direction of X is $\mathrm{Cov}(X, R_p)/\sigma_p$.`, S`For a weight $h$, the variance is $\sigma_p^2 + 2h\,\mathrm{Cov}(X,R_p) + h^2\sigma_X^2$. For small $h$ the middle term wins, and it is negative.`,
          { 0: S`The own variance of X enters with $h^2$, which is tiny for small $h$.`, 1: 'The first-order term is not zero, so the volatility changes.', 3: 'The mean return does not enter the variance.' })
      ],
      freeResponse: [
        fr('easy', S`You hold $25$ assets in equal amounts. Each has $\beta = 1$ and an uncorrelated own volatility of $0.30$. The market volatility is $0.16$. What is the portfolio volatility? Give three decimals.`, 0.171, 0.0006,
          () => { const n = 25; let v = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) v += (0.16 ** 2 + (i === j ? 0.09 : 0)) / (n * n); return Math.sqrt(v); }, S`Use $\sigma_m^2 + \sigma_\varepsilon^2/N$.`, S`$\sqrt{0.0256 + 0.0036} \approx 0.171$. The own risk has almost disappeared.`),
        fr('easy', S`A portfolio is long USD $100$ in assets with $\beta = 1.3$ and short USD $100$ in assets with $\beta = 0.7$. The market falls by $10\%$, and nothing else happens. What is the change in value, in USD? Use a minus sign for a loss.`, -6, 0.001,
          () => 100 * (1 + 1.3 * -0.1) - 100 * (1 + 0.7 * -0.1), 'Compute the dollar change of each leg; a short position gains value when its underlying assets decline.', S`$100(-0.13) - 100(-0.07) = -13 + 7 = -6$. Equal money on both sides does not cancel the market.`),
        fr('medium', S`Two uncorrelated assets have volatilities $16\%$ and $4\%$. You hold equal amounts. What share of the portfolio variance comes from the first asset? Give three decimals.`, 0.941, 0.0006,
          () => { const vol = w => Math.hypot(0.16 * w, 0.04 * 0.5), h = 1e-6; return 0.5 * (vol(0.5 + h) - vol(0.5 - h)) / (2 * h) / vol(0.5); }, 'The weights are equal, so they cancel in the ratio.', S`$\frac{256}{256 + 16} \approx 0.941$. In money the split is $50/50$, and in risk it is $94/6$.`),
        fr('medium', S`Two uncorrelated assets have volatilities $15\%$ and $5\%$. Which weight of the first asset gives both equal risk contributions, if the weights sum to $1$?`, 0.25, 0.001,
          () => solve(w => (0.15 * w) ** 2 - (0.05 * (1 - w)) ** 2, 0, 1), S`Set $w\,(0.15) = (1-w)(0.05)$.`, S`$0.20w = 0.05$ gives $w = 0.25$. The calm asset gets three times as much money.`),
        fr('medium', S`A fund earns $0.70\%$ per month above the risk-free rate. Its slopes are $1.0$ on the market and $0.5$ on a value factor. The factors are uncorrelated and earned mean excess returns of $0.40\%$ and $0.30\%$. What is the alpha against both factors, in percent per month?`, 0.15, 0.001,
          () => { const f = [[4.4, 3.3], [4.4, -2.7], [-3.6, 3.3], [-3.6, -2.7]], r = f.map(([m, v]) => 0.7 + (m - 0.4) + 0.5 * (v - 0.3)), mean = k => sum(f.map(x => x[k])) / 4, rm = sum(r) / 4; const b = k => sum(f.map((x, i) => (x[k] - mean(k)) * (r[i] - rm))) / sum(f.map(x => (x[k] - mean(k)) ** 2)); return rm - b(0) * mean(0) - b(1) * mean(1); }, 'Subtract what each exposure earned.', S`$0.70 - 1.0(0.40) - 0.5(0.30) = 0.15$. A model with the market alone would report $0.30$.`),
        fr('medium', S`Two factor portfolios have equal volatility, a Sharpe ratio of $0.5$ each, and correlation $-0.5$. What is the Sharpe ratio of the equal mix?`, 1, 0.001,
          () => { const s = 0.1; return (0.5 * 0.05 + 0.5 * 0.05) / Math.sqrt(0.25 * s * s + 0.25 * s * s + 2 * 0.25 * -0.5 * s * s); }, S`The variance of the mix is $\frac{1+\rho}{2}$ times the single variance.`, S`$\frac{0.5}{\sqrt{0.25}} = 1$. If the correlation rose to $+0.5$, the same mix would have only $0.58$.`),
        fr('medium', S`A model makes $400$ forecasts per year with $\mathrm{IC} = 0.05$. The positions move in $40$ independent groups of $10$ that always win or lose together. Estimate the information ratio with $\mathrm{IC}\sqrt N$. Give two decimals.`, 0.32, 0.005,
          () => { let mean = 0, variance = 0; for (let g = 0; g < 40; g++) { mean += 10 * 0.05; variance += 100; } return mean / Math.sqrt(variance); }, S`Use the number of independent bet groups $N$ as the breadth.`, S`$0.05\sqrt{40} \approx 0.32$. Counting all $400$ would give $1.0$, three times too much.`),
        fr('hard', S`Many assets have an own volatility of $0.30$ each, and every pair of own parts has correlation $0.1$. You hold them in equal amounts. What does the own volatility of the portfolio approach as their number grows? Give three decimals.`, 0.095, 0.0006,
          () => { const n = 1e7; return Math.sqrt(0.09 / n + (n - 1) / n * 0.1 * 0.09); }, S`The variance is $\frac{\sigma_\varepsilon^2}{N} + \frac{N-1}{N}c\,\sigma_\varepsilon^2$.`, S`$0.30\sqrt{0.1} \approx 0.095$. A small shared correlation leaves almost a third of the single volatility, however many assets you hold.`),
        fr('hard', S`Two assets have equal volatility and correlation $0.6$. What share of the total variance lies along the direction of greatest variance, the first principal component?`, 0.8, 0.001,
          () => { const v = t => 1 + 2 * 0.6 * Math.sin(t) * Math.cos(t); return v(lowest(t => -v(t), 0, Math.PI / 2)) / 2; }, S`The correlation matrix has eigenvalues $1 + \rho$ and $1 - \rho$.`, S`$\frac{1.6}{2} = 0.8$. The corresponding eigenvector assigns equal weight to both assets, capturing their shared market-like movement statistically without a pre-specified factor.`),
        fr('hard', S`True monthly returns are independent. A manager reports $0.6$ of this month's return plus $0.4$ of last month's. What is the ratio of the reported volatility to the true one? Give two decimals.`, 0.72, 0.004,
          () => { const pairs = [[1, 1], [1, -1], [-1, 1], [-1, -1]]; return Math.sqrt(sum(pairs.map(([a, b]) => (0.6 * a + 0.4 * b) ** 2)) / 4); }, 'Independent terms add their variances.', S`$\sqrt{0.36 + 0.16} \approx 0.72$. Smoothing hides $28\%$ of the volatility. It also raises the Sharpe ratio by the factor $1.39$ without any extra return.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`A portfolio holds $60\%$ in asset A with volatility $15\%$ and $40\%$ in asset B with volatility $10\%$. The correlation is $0.25$. Find out who carries the risk.`,
          parts: [
            part(S`What is the variance of the portfolio? Give four decimals.`, 0.0115, 0.00005, () => { const w = [0.6, 0.4], c = [[0.0225, 0.00375], [0.00375, 0.01]]; let v = 0; for (const i of [0, 1]) for (const j of [0, 1]) v += w[i] * w[j] * c[i][j]; return v; }, S`$0.09^2 + 0.04^2 + 2(0.25)(0.09)(0.04) = 0.0081 + 0.0016 + 0.0018 = 0.0115$.`),
            part(S`What is the volatility, in percent? Give one decimal.`, 10.7, 0.05, () => 100 * Math.sqrt(solve(v => v - (0.0081 + 0.0016 + 0.0018), 0, 1)), S`$\sqrt{0.0115} \approx 0.107$.`),
            part(S`How much volatility does asset A contribute, in percentage points? Give one decimal.`, 8.4, 0.05, () => { const vol = w => Math.sqrt((0.15 * w) ** 2 + 0.0016 + 2 * 0.25 * 0.15 * w * 0.04), h = 1e-6; return 100 * 0.6 * (vol(0.6 + h) - vol(0.6 - h)) / (2 * h); }, S`$\frac{0.0081 + 0.0009}{0.1072} \approx 0.084$.`),
            part(S`What share of the risk is that? Give two decimals.`, 0.78, 0.005, () => 0.6 * (0.6 * 0.0225 + 0.4 * 0.00375) / 0.0115, S`$\frac{0.0090}{0.0115} \approx 0.78$, for $60\%$ of the money.`),
            part(S`Check the method: compute the contribution of asset B in the same way, in percentage points with one decimal. The two must add up to the volatility.`, 2.3, 0.05, () => { const vol = w => Math.sqrt(0.0081 + (0.1 * w) ** 2 + 2 * 0.25 * 0.09 * 0.1 * w), h = 1e-6; return 100 * 0.4 * (vol(0.4 + h) - vol(0.4 - h)) / (2 * h); }, S`$\frac{0.0016 + 0.0009}{0.1072} \approx 0.023$, and $8.4 + 2.3 = 10.7$.`)
          ],
          completionMessage: S`Asset A holds $60\%$ of the money and carries $78\%$ of the risk. The contributions add up because doubling every weight doubles the volatility.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'hard', scenario: 'A fund that holds rarely traded loans reports an alpha against the current market return with a t-statistic of 2.6. You want to know whether this shows skill.',
          options: ['Accept it, because 2.6 is above 1.96', 'Repeat the regression with daily data, because more observations raise the t-statistic', 'Try many factor lists and report the one that leaves the largest alpha', 'Choose a wide list of factors in advance, add lagged market returns for the late prices, and test the alpha that remains'], correctIndex: 3,
          explanation: 'Late prices push part of the market premium into the intercept, and missing factors do the same. Fixing the list before you look keeps the test honest.',
          wrongExplanations: { 0: 'The test assumes that the model is complete and that returns do not repeat each other. Both are doubtful here.', 1: 'Rare trades make daily prices even more stale, so the beta is measured worse.', 2: 'This is a search for the best result. The largest of many alphas is too good on average.' }
        }
      ],
      flashCards: [
        { type: 'apply', front: 'How do you find the risk that one asset contributes to a portfolio?', back: S`$\mathrm{RC}_i = w_i(\Sigma w)_i/\sigma_p$. The contributions sum to the portfolio volatility.` },
        { type: 'contrast', front: 'Dollar-neutral or beta-neutral: what is the difference?', back: S`Dollar-neutral means $\sum w_i = 0$. Beta-neutral means $\sum w_i\beta_i = 0$. One does not imply the other.` },
        { type: 'apply', front: 'What happens to alpha when the model misses a factor that earned a premium?', back: S`The premium times the exposure, $\beta_2\lambda_2$, moves into the intercept, if the factors are uncorrelated. It looks like skill.` }
      ],
      verificationHabits: [
        { check: 'Conservation', detail: 'Add all risk contributions. The sum must equal the portfolio volatility. If it does not, a covariance is missing.' },
        { check: 'Dimensions', detail: S`Beta has no unit. Alpha is a return per period. Variances add for uncorrelated parts, and volatilities do not.` },
        { check: 'Limiting case', detail: S`Set $\rho = 1$ in a two-asset formula. The volatility must become the weighted sum of the two volatilities.` },
        { check: 'Failure condition', detail: 'Ask how often the prices are real trades. Positively autocorrelated returns are a warning that beta and volatility are too low.' }
      ],
      counterexamples: [
        { claim: 'A portfolio with a market beta of zero is safe when the market crashes.', breaks: S`Let the portfolio return be $1\% - 4F^2$, where the market return $F$ has a distribution symmetric around zero. Its covariance with $F$ is zero. For $F = -20\%$ it loses $15\%$.`, lesson: 'Beta measures a straight-line relation. A curved one can hide a large loss behind a slope of zero.' },
        { claim: 'Adding an uncorrelated asset always lowers the volatility.', breaks: S`Move half of a portfolio with volatility $10\%$ into an uncorrelated asset with volatility $40\%$. The result is $\sqrt{0.05^2 + 0.20^2} \approx 20.6\%$.`, lesson: 'Diversification also needs a suitable weight. A small enough position in the new asset would lower the volatility.' }
      ]
    }
  });

  /* ---------- microstructure-execution-impact ---------- */

  window.DeepenContent.teach('quant-ml-risk', {
    'microstructure-execution-impact': S`
      <h4>Temporary and permanent market impact</h4>
      <p><strong>Temporary impact</strong> is the transient price concession incurred by rapid execution; it affects the current trade and decays afterward. <strong>Permanent impact</strong> shifts the prevailing mid price for all subsequent trades, including remaining slices of the same order. In a linear model, a slice of $q$ shares incurs temporary cost $kq$ per share above the mid price, so dividing an order of $Q$ shares into $N$ equal slices reduces total temporary cost from $kQ^2$ to $kQ^2/N$. Each share purchased also raises the mid price permanently by $b$, so the average share pays half the total shift and total permanent cost equals approximately $\frac12 bQ^2$ regardless of schedule. Order splitting therefore reduces temporary impact while leaving linear permanent impact unchanged.</p>
      <h4>Optimal execution under price risk</h4>
      <p>Shares that wait are exposed to price moves. Charge $k v^2$ for trading at speed $v$, and $\lambda\sigma^2x^2$ for holding $x$ shares, both per unit of time. The best plan for a horizon $T$ leaves $$\frac{x(t)}{Q} = \frac{\sinh(\kappa(T-t))}{\sinh(\kappa T)}, \qquad \kappa = \sqrt{\frac{\lambda\sigma^2}{k}}$$ of the order at time $t$. For $\kappa$ near zero the plan is a straight line. For large $\kappa T$ most of the order trades early. The model assumes linear impact, constant volatility, and a mid price without a trend.</p>
      <h4>Adverse selection and the bid-ask spread</h4>
      <p>A dealer quotes both sides and meets two kinds of customers. An informed one, with probability $\mu$, knows that the value will move by $J$ and trades only when that hurts the dealer. The other one trades for reasons of their own. With half-spread $s$, the dealer gains $s$ from the second kind and loses $J - s$ to the first. The break-even condition $(1-\mu)s = \mu(J - s)$ gives $$s = \mu J.$$ Competition, order costs, and the risk of holding stock change this number. The spread is positive even without them. It pays for the losses to better-informed traders.</p>
      <h4>Bid-ask bounce</h4>
      <p>Trade prices jump between bid and ask even when the value stands still. Suppose each trade is a buy or a sell with equal chance, independently of the others and of the value. With half-spread $s$ and a value whose changes have variance $\sigma^2$ per trade, observed price changes have variance $\sigma^2 + 2s^2$ and first autocovariance $-s^2$. Volatility measured from trade to trade is too high, and the series seems to return to its mean. After $n$ trades the variance is $n\sigma^2 + 2s^2$, so the distortion fades at longer intervals. Mid prices avoid most of it.</p>
      <h4>Optimal limit-order placement</h4>
      <p>A limit order placed at a distance $\delta$ from the mid price earns more per share when $\delta$ is large, and it fills less often. If the fill rate falls like $e^{-\kappa_f\delta}$ and each fill costs $a$ on average through adverse moves, the expected gain $(\delta - a)e^{-\kappa_f\delta}$ is largest at $\delta^* = a + \frac{1}{\kappa_f}$. The rate $\kappa_f$ is estimated from data and changes during the day. A careful dealer asks how bad the result becomes if the estimate is wrong.</p>
      <h4>The most profitable size is smaller than the capacity</h4>
      <p>Let the gross gain per unit of money be $\alpha$, and let cost be $c\sqrt Q$. The net gain per unit reaches zero at $Q_0 = (\alpha/c)^2$. Total profit $Q(\alpha - c\sqrt Q)$ is largest where its slope is zero, at $\sqrt Q = \frac{2\alpha}{3c}$, so $Q^* = \frac49 Q_0$. At that size, two thirds of the gross gain pay for trading. Growing beyond it raises the money at work and lowers the profit.</p>`
  });

  window.DeepenContent.add('quant-ml-risk', {
    'microstructure-execution-impact': {
      prereqRecap: [
        { term: 'Basis point', definition: S`One hundredth of a percent: $1\text{ bp} = 0.01\% = 0.0001$. A cost of $5$ basis points on USD $10{,}000$ is USD $5$.` },
        { term: 'Conditional probability', definition: S`$P(A \mid B) = P(A \text{ and } B)/P(B)$. A trade is evidence, so the fair value given a buy order differs from the fair value before it.` },
        { term: 'Autocovariance', definition: 'The covariance between a series and its own past. A negative value at lag one means that a rise tends to be followed by a fall.' }
      ],
      formalDefinitions: [
        { term: 'Implementation Shortfall', symbol: S`$\text{gain on paper} - \text{gain achieved}$`, definition: 'The gain of an imagined portfolio that trades the whole order at the decision price, minus the gain of the real one. It includes the delay, the execution, and the shares that were never filled.' },
        { term: 'Break-Even Half-Spread', symbol: S`$s = \mu J$`, definition: S`In a model where a customer is informed with probability $\mu$ and the value moves by $\pm J$ with equal chance, the half-spread at which a dealer without other costs expects a gain of zero.` },
        { term: 'Bid-Ask Bounce', symbol: S`$\mathrm{Cov}(\Delta P_t, \Delta P_{t-1}) = -s^2$`, definition: S`The negative autocovariance of trade price changes with half-spread $s$, for independent buys and sells of equal chance and a value with independent changes. It exists even if the value never moves.` }
      ],
      examples: [
        {
          title: 'Decomposing implementation shortfall',
          problem: S`You decide to buy $5000$ shares at a mid price of $40.00$ USD. The order reaches the market when the mid price is $40.06$. You get $4000$ shares at an average of $40.11$, then cancel the rest. The day ends at $40.30$. Find the implementation shortfall.`,
          steps: [
            { title: 'Write down the paper portfolio', content: S`On paper you hold $5000$ shares from $40.00$. The gain is $5000 \times 0.30 = 1500$ USD.`, why: 'The decision price contains neither your delay nor your impact.' },
            { title: 'Write down the real portfolio', content: S`$4000 \times (40.30 - 40.11) = 760$ USD.`, why: 'Only the filled shares earn anything.' },
            { title: 'Subtract', predict: 'Will the missed shares count as a cost, although nobody charged for them?', content: S`$1500 - 760 = 740$ USD. The planned value was $200{,}000$ USD, so the shortfall is $37$ basis points.`, why: 'The missed shares count, because the plan would have gained on them.' },
            { title: 'Find the sources', content: S`Delay: $4000 \times 0.06 = 240$. Execution: $4000 \times 0.05 = 200$. Missed shares: $1000 \times 0.30 = 300$. Together $740$ USD.`, why: 'Each component corresponds to a different operational control: delay reflects execution latency, execution cost reflects trading speed, and missed-trade cost reflects the strictness of the limit price.' }
          ]
        }
      ],
      exercises: [
        mc('easy', S`You buy at $20.03$ USD while the mid price is $20.01$. Five minutes later the mid price is $20.025$. What did the dealer who sold to you keep per share, valued at the later mid price?`,
          [S`$0.5$ cents`, S`$2$ cents`, S`$1.5$ cents`, S`$4$ cents`], 0,
          'The dealer sold one share at your price. What is that share worth later?', S`$20.03 - 20.025 = 0.005$ USD. You paid $2$ cents above the mid price, and the price then moved $1.5$ cents against the dealer.`,
          { 1: 'This is the effective half-spread. It ignores the later move of the mid price.', 2: 'This is the part that the dealer lost to the price move.', 3: 'This doubles the effective half-spread. A single trade crosses only half of the spread.' }),
        mc('medium', S`Every share you buy lifts the mid price by the same small amount for good, and there is no temporary impact and no risk aversion. You split an order into ten slices instead of two. What happens to the impact cost?`,
          ['It falls to a fifth', 'It rises, because you trade more often', 'It stays about the same', 'It falls to zero for very many slices'], 2,
          'Draw the price against the number of shares bought so far.', S`The price climbs along the same line, whatever the timing. The cost is the area under that line, about $\frac12bQ^2$.`,
          { 0: S`The factor $1/N$ belongs to temporary impact.`, 1: 'The number of trades does not enter. Only the number of shares moves the price in this model.', 3: 'The total rise of the price stays, and the later shares must pay it.' }),
        mc('medium', S`Changes between successive trade prices of a share have autocorrelation $-0.4$. Changes of the mid price have autocorrelation close to zero. What explains both facts?`,
          ['The value of the share returns to its mean, so buying after each fall earns money', 'Trade prices jump between bid and ask while the value moves without a pattern', 'The volatility is falling', 'The sample is too short for any autocorrelation'], 1,
          'Which of the two series contains the spread?', 'A buy prints at the ask and a sell prints at the bid. The next print often undoes the jump. A trader cannot collect it, because buying costs the ask.',
          { 0: 'The mid price shows no such pattern. After a fall in the printed price, you still have to pay the ask.', 2: 'A change of volatility affects the size of moves, not the sign pattern between neighbors.', 3: 'A short sample would blur both series in the same way.' }),
        mc('hard', S`Net gain per unit of money is $\alpha - c\sqrt Q$. A strategy runs at the size where this net gain is just zero. What happens to total profit if it shrinks to $\frac49$ of that size?`,
          ['It falls, because less money is at work', 'It stays zero', 'It rises, but a smaller size than that would be better', 'It rises to its maximum'], 3,
          S`Total profit is $Q(\alpha - c\sqrt Q)$. Find where its slope is zero.`, S`The slope $\alpha - \frac32 c\sqrt Q$ vanishes at $\sqrt Q = \frac{2\alpha}{3c}$, which is $\frac23$ of the break-even value of $\sqrt Q$. Squaring gives $\frac49$.`,
          { 0: 'At the starting size the profit is zero, so less money at work cannot lower it to a loss here.', 1: 'At a smaller size each unit has a positive net gain.', 2: 'Below this size the slope of total profit is positive, so shrinking further loses profit.' })
      ],
      freeResponse: [
        fr('easy', S`A strategy earns $6\%$ per year before costs. Each full turnover of the portfolio costs $15$ basis points in total. How many turnovers per year use up the whole gain?`, 40, 0.01,
          () => { let gain = 0.06, n = 0; while (gain > 1e-9) { gain -= 0.0015; n++; } return n; }, 'Divide the yearly gain by the cost of one turnover.', S`$\frac{0.06}{0.0015} = 40$. Replacing the whole portfolio every week already comes to $52$.`),
        fr('easy', S`A dealer meets an informed customer with probability $0.2$. The value will move by USD $0.50$ up or down with equal chance. Which half-spread, in USD, gives the dealer an expected gain of zero?`, 0.1, 0.0005,
          () => solve(s => 0.8 * s - 0.2 * (0.5 - s), 0, 0.5), S`Set $(1-\mu)s = \mu(J-s)$.`, S`$s = \mu J = 0.2 \times 0.5 = 0.10$. The other customers pay for the information of the few.`),
        fr('medium', S`Independent buys and sells arrive with equal chance. The value changes from trade to trade with standard deviation $0.5$ cents, and the half-spread is $1$ cent. What is the standard deviation of trade price changes, in cents?`, 1.5, 0.001,
          () => { let t = 0; for (const a of [1, -1]) for (const b of [1, -1]) for (const v of [0.5, -0.5]) t += (v + a - b) ** 2 / 8; return Math.sqrt(t); }, S`Use $\sigma^2 + 2s^2$.`, S`$\sqrt{0.25 + 2} = 1.5$. Volatility measured trade by trade is three times too large.`),
        fr('medium', S`Independent buys and sells arrive with equal chance. The half-spread is $1$ cent, and the value changes from trade to trade with standard deviation $0.5$ cents. How large is the standard deviation of the price change over $100$ trades, divided by the true value $\sqrt{100}\times 0.5$ cents? Give three decimals.`, 1.039, 0.0006,
          () => { let v = 0; for (let i = 0; i < 100; i++) v += 0.25; return Math.sqrt(v + 1 + 1) / Math.sqrt(v); }, S`The bounce adds $2s^2$ once, however many trades lie between.`, S`$\frac{\sqrt{25 + 2}}{5} \approx 1.039$. At this distance the distortion is only $4\%$.`),
        fr('medium', S`Changes of trade prices have a first autocovariance of $-0.0004$ USD squared. The bounce model holds. What is the full spread, in USD?`, 0.04, 0.0002,
          () => 2 * solve(s => { let c = 0; for (const a of [s, -s]) for (const b of [s, -s]) for (const d of [s, -s]) c += (a - b) * (b - d) / 8; return c + 0.0004; }, 0, 1), S`The autocovariance is $-s^2$, where $s$ is half of the spread.`, S`$s = \sqrt{0.0004} = 0.02$, so the spread is $0.04$ USD. The method needs a negative autocovariance and fails when trends make it positive.`),
        fr('medium', S`A slice of $q$ shares pays a temporary extra price of $0.00002\,q$ USD per share. You buy $20{,}000$ shares in $10$ equal slices, and the impact fades between slices. What is the total temporary cost in USD?`, 800, 0.5,
          () => { let c = 0; for (let i = 0; i < 10; i++) c += 2000 * (0.00002 * 2000); return c; }, S`Each slice has $2000$ shares.`, S`Each share pays $0.04$ USD extra, so the total is $800$ USD. One single trade would have cost $8000$.`),
        fr('medium', S`You want to buy $1000$ shares at a decision price of USD $50.00$. You get $800$ at an average of $50.10$. The rest is never filled, and the price ends at $50.60$. What is the implementation shortfall in basis points of the planned value?`, 40, 0.05,
          () => { const paper = 1000 * (50.6 - 50), real = 800 * (50.6 - 50.1); return (paper - real) / (1000 * 50) * 1e4; }, 'Compare the gain on paper with the gain achieved.', S`Execution costs $800(0.10) = 80$ and the missed shares cost $200(0.60) = 120$. Together $\frac{200}{50{,}000} = 0.004$, or $40$ basis points.`),
        fr('hard', S`A limit order at distance $\delta$ USD from the mid price fills at a rate proportional to $e^{-50\delta}$. Each fill loses USD $0.005$ on average through adverse moves. Which $\delta$ maximizes the expected gain, in USD? Give three decimals.`, 0.025, 0.0002,
          () => lowest(d => -(d - 0.005) * Math.exp(-50 * d), 0, 0.2), S`Set the slope of $(\delta - a)e^{-50\delta}$ to zero.`, S`$\delta^* = 0.005 + \frac{1}{50} = 0.025$. Closer orders fill more often and earn too little on each fill.`),
        fr('hard', S`The best risk-averse plan has $\kappa T = 2$. What fraction of the order is still untraded at half of the time? Give two decimals.`, 0.32, 0.005,
          () => { const n = 4000, h = 2 / n; let a = 0, b = 1, half = 0; for (let i = 2; i <= n; i++) { const c = (2 + h * h) * b - a; a = b; b = c; if (i === n / 2) half = b; } return half / b; }, S`Put $t = T/2$ into $\frac{\sinh(\kappa(T-t))}{\sinh(\kappa T)}$.`, S`$\frac{\sinh 1}{\sinh 2} = \frac{1}{2\cosh 1} \approx 0.32$. A plan without risk aversion would still hold $0.5$.`),
        fr('hard', S`Gross gain is $30$ basis points per round trip. Cost is $10\sqrt{q}$ basis points for a size of $q$ million USD. Which size, in million USD, gives the largest total profit?`, 4, 0.002,
          () => lowest(q => -q * (30 - 10 * Math.sqrt(q)), 0, 9), S`Total profit is proportional to $30q - 10q^{3/2}$.`, S`$30 = 15\sqrt q$ gives $q = 4$. The break-even size is $9$. At $q = 4$ the net gain is $10$ basis points, or USD $4000$ per round trip.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`A share is worth $101$ or $99$ USD with equal chance, and the truth comes out tomorrow. An order comes from an informed trader with probability $0.3$. That trader buys if the value is $101$ and sells if it is $99$. All others buy or sell with equal chance. A competing dealer sets each price so that the expected gain is zero.`,
          parts: [
            part(S`The value is $101$. What is the probability that the next order is a buy?`, 0.65, 0.001, () => 0.3 * 1 + 0.7 * 0.5, S`$0.3 + 0.7 \times 0.5 = 0.65$.`),
            part(S`A buy order arrives. What is now the probability that the value is $101$?`, 0.65, 0.001, () => { const up = 0.5 * (0.3 + 0.35), down = 0.5 * 0.35; return up / (up + down); }, S`$\frac{0.5(0.65)}{0.5(0.65) + 0.5(0.35)} = 0.65$. The order is evidence.`),
            part(S`Which ask price gives the dealer an expected gain of zero, in USD? Give one decimal.`, 100.3, 0.01, () => solve(a => 0.5 * 0.65 * (a - 101) + 0.5 * 0.35 * (a - 99), 99, 101), S`$0.65(101) + 0.35(99) = 100.3$. By symmetry the bid is $99.7$, so the spread is $0.6$.`),
            part(S`The first order was a buy. Which ask price should the dealer set for the second order, in USD? Give two decimals.`, 100.55, 0.006, () => solve(a => 0.65 ** 2 * (a - 101) + 0.35 ** 2 * (a - 99), 99, 101), S`Two buys give $P(101) = \frac{0.4225}{0.4225 + 0.1225} \approx 0.775$ and a price of about $100.55$. The price moved because orders carry information.`),
            part(S`Check a limit. What would the first ask price be if every trader were informed, in USD?`, 101, 0.001, () => solve(a => 0.5 * 1 * (a - 101) + 0.5 * 0 * (a - 99), 99, 103), S`A buy would prove that the value is $101$, so the ask is $101$. Nobody without information would trade at such prices.`)
          ],
          completionMessage: S`A spread and a price move both came out of a model without any order costs. Information alone creates them.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium', scenario: 'You compute the daily volatility of a thinly traded share from trade prices at intervals of one second. The result is three times the volatility from daily closing prices.',
          options: ['Use the higher value, because it rests on far more data', 'Average the two values', 'Use mid prices or longer intervals, and check that the estimate settles as the interval grows', 'Remove the largest price changes until both values agree'], correctIndex: 2,
          explanation: S`The bounce between bid and ask adds about $2s^2$ to the squared price change between two trades. Over many short intervals this error adds up. At longer intervals, or in mid prices, it nearly vanishes.`,
          wrongExplanations: { 0: 'More data cannot repair an error that every observation contains.', 1: 'An average of a distorted value and a noisy one has no clear meaning.', 3: 'The bounce sits in the many small changes. Removing large ones deletes real moves.' }
        }
      ],
      flashCards: [
        { type: 'contrast', front: 'Temporary or permanent impact: which one does splitting an order reduce?', back: 'The temporary one. In the linear model, permanent impact costs about the same for every schedule.' },
        { type: 'apply', front: S`A dealer meets informed customers with probability $\mu$, and the value moves by $\pm J$. What is the break-even half-spread?`, back: S`$s = \mu J$, before order costs and the risk of holding stock.` },
        { type: 'apply', front: S`Cost per unit is $c\sqrt Q$. How does the most profitable size compare with the break-even size?`, back: S`It is $\frac49$ of it. There, two thirds of the gross gain pay for trading.` }
      ],
      verificationHabits: [
        { check: 'Dimensions', detail: 'Write the unit next to every cost: cents per share, basis points of value, or USD in total. Say whether it covers one way or a round trip.' },
        { check: 'Conservation', detail: 'The effective half-spread that you pay equals what the dealer keeps plus the later move of the mid price in your direction. Check that the parts of a shortfall add up in the same way.' },
        { check: 'Limiting case', detail: S`Without informed traders, $\mu = 0$ and the model spread is zero. Without risk aversion, the best schedule is a straight line.` },
        { check: 'Order of magnitude', detail: 'Divide the order by the daily volume. Above a few percent, treat every cost formula with suspicion, because it was fitted to smaller orders.' }
      ],
      counterexamples: [
        { claim: 'Printed prices fall and then rise again, so buying after each fall earns money.', breaks: S`Let the bid be $99.99$ and the ask $100.01$, with a value fixed at $100$. After a print at $99.99$ you buy at $100.01$. You sell at $99.99$ and lose $0.02$ each time.`, lesson: 'A pattern in trade prices can be the spread itself. Test a rule at prices you could get.' },
        { claim: 'Splitting an order into smaller pieces always lowers its cost.', breaks: S`With permanent impact alone, $0.00001$ USD per share, an order of $20{,}000$ shares costs about $\frac12(0.00001)(20{,}000)^2 = 2000$ USD in two pieces or in two hundred.`, lesson: 'Splitting helps only against impact that fades. It also adds time in which the price can move against you.' }
      ]
    }
  });

  /* ---------- financial-ml-leakage-overfitting ---------- */

  window.DeepenContent.teach('quant-ml-risk', {
    'financial-ml-leakage-overfitting': S`
      <h4>Selection bias across multiple trials</h4>
      <p>Suppose $M$ independent strategies with zero true expected return are tested over $n$ years of data. Each estimated yearly Sharpe ratio has mean zero and standard error approximately $1/\sqrt n$. The expected maximum across all $M$ trials is $e_M/\sqrt n$, where $e_M$ is the expected maximum of $M$ independent standard normal variables ($e_{10} \approx 1.54$, $e_{100} \approx 2.51$, $e_{1000} \approx 3.24$). Across $100$ trials on $4$ years of data, the highest-scoring zero-skill strategy reaches an expected Sharpe ratio of about $1.25$. Evaluate a selected strategy against this multiple-testing hurdle rather than against zero; correlated trials correspond to a smaller effective count $M$.</p>
      <h4>Probability of backtest overfitting</h4>
      <p>Out-of-sample stability can be estimated directly without parametric assumptions by partitioning the historical record into blocks. Select half of the blocks as an in-sample set, identify the highest-performing strategy on that half, and record its rank on the remaining out-of-sample blocks. Repeating this procedure over all equal splits estimates the <strong>probability of backtest overfitting</strong> as the fraction of splits in which the in-sample winner falls below the out-of-sample median. A value near $\frac12$ indicates that in-sample selection conveys no predictive power.</p>
      <h4>Labels that share days</h4>
      <p>A label that uses the next $h$ daily returns shares most of them with its neighbor. On each day, count the labels that are open. The <strong>uniqueness</strong> of a label is the mean of one over this count along its life. With one $h$-day label starting every day, it is close to $1/h$, so $1000$ labels hold about as much news as $1000/h$ separate ones. Weight the rows by uniqueness, and do not trust a random resample: near copies of a row end up on both sides.</p>
      <h4>A label that knows the path</h4>
      <p>A fixed horizon ignores that a position may be closed early. Set an upper limit $a$, a lower limit $-b$, and a last day. Label each start by the limit that is touched first. For a price without drift and a distant last day, the upper limit comes first with probability $\frac{b}{a+b}$. So a near profit target is hit often without any skill. Compare a hit rate with this value.</p>
      <h4>Decision-based evaluation metrics</h4>
      <p>Let a correct trade gain $g$, an incorrect trade lose $l$, and each trade incur cost $c$. A signal with win probability $p$ has positive expected net gain only when $$p > \frac{l + c}{g + l}.$$ Raw classification accuracy ignores payoff asymmetry ($g$ and $l$) and gives high scores to a trivial classifier that always predicts the majority class. <strong>Precision</strong> is the fraction of positive signals that succeed, and <strong>recall</strong> is the fraction of true positive events that receive a signal. A secondary classifier (meta-model) can filter which signals from a primary model to execute, provided it is trained strictly on out-of-sample predictions of the primary model.</p>
      <h4>Ensembling and correlated features</h4>
      <p>Averaging $B$ models whose prediction errors have variance $v$ and pairwise correlation $\rho$ produces error variance $\rho v + \frac{1-\rho}{B}v$. Increasing $B$ reduces only the second term, so ensemble accuracy improves when constituent models have low error correlation; averaging cannot eliminate shared bias. A parallel issue arises in permutation feature importance: when two features carry nearly identical information, permuting one alone leaves model performance nearly unchanged because the other compensates, making both appear uninformative unless they are permuted together.</p>
      <h4>Remove the trend, keep some memory</h4>
      <p>Prices wander, and many methods need a stationary input. Returns are much closer to stationary, and they forget the level. The operator $(1-L)^d$, where $L$ shifts the series by one step, lies between the two for $0 < d < 1$. Its weights follow $w_0 = 1$ and $w_k = -w_{k-1}\frac{d-k+1}{k}$. For $d = 0.4$ they begin $1, -0.4, -0.12, -0.064$ and fade slowly. For a random walk, the result is stationary only when $d > \frac12$, so $0.4$ would be too small there. Choose the smallest $d$ that passes a stationarity test, and choose it on training data only.</p>`
  });

  window.DeepenContent.add('quant-ml-risk', {
    'financial-ml-leakage-overfitting': {
      prereqRecap: [
        { term: 'Training, validation, test', definition: 'Fit the model on the first part, choose settings on the second, and use the third once for a final check. A part that influenced any choice can no longer serve as the final check.' },
        { term: 'Base rate', definition: S`How often an event occurs without any signal. If it occurs on $1\%$ of days, a model that never signals is right on $99\%$ of days.` },
        { term: 'Variance of an average', definition: S`For $B$ uncorrelated errors of variance $v$, the average has variance $v/B$. Correlated errors cancel less.` }
      ],
      formalDefinitions: [
        { term: 'Expected Best Sharpe Ratio Without Skill', symbol: S`$\dfrac{e_M}{\sqrt n}$`, definition: S`The approximate expected maximum of $M$ independent yearly Sharpe ratios estimated from $n$ years, when every true value is zero. $e_M$ is the expected maximum of $M$ standard normal values and is at most $\sqrt{2\ln M}$.` },
        { term: 'Average Uniqueness', symbol: S`$u_i = \dfrac{1}{|T_i|}\sum_{t \in T_i} \dfrac{1}{c_t}$`, definition: S`For a label that uses the days $T_i$, the mean of $1/c_t$, where $c_t$ counts the labels open on day $t$. It is $1$ when a label shares no day.` },
        { term: 'Probability of Backtest Overfitting', symbol: S`$P(\text{rank below median})$`, definition: 'Estimated over many splits of the record into halves: how often the strategy that is best on one half falls below the median of all strategies on the other half.' }
      ],
      examples: [
        {
          title: 'Adjusting a Sharpe ratio of 1.3 for multiple testing',
          problem: S`A team tried $50$ independent strategies on $5$ years of data. The best one shows a yearly Sharpe ratio of $1.3$. How likely is a result this good if none of the strategies has an edge?`,
          steps: [
            { title: 'Find the error of one estimate', content: S`$1/\sqrt5 \approx 0.447$.`, why: S`For a small ratio per day, the yearly Sharpe ratio has a standard error of about $1/\sqrt{\text{years}}$.` },
            { title: 'Judge the winner as if it stood alone', content: S`$z = 1.3/0.447 \approx 2.91$, with a tail probability of about $0.00182$.`, why: 'This would be the right test for one strategy chosen in advance.' },
            { title: 'Bring back the other 49', predict: 'Will the corrected probability stay below 5%?', content: S`$1 - (1 - 0.00182)^{50} \approx 0.087$.`, why: 'Any of the 50 could have been the winner, so each one is a chance for a lucky result.' },
            { title: 'Compare with the hurdle', content: S`The expected best without skill is $2.25 \times 0.447 \approx 1.01$. The reported $1.3$ lies only a little above it.`, why: S`$e_{50} \approx 2.25$.` },
            { title: 'Ask how independent the trials were', content: S`If the $50$ strategies behaved like $10$ independent ones, the probability would be about $0.018$.`, why: 'The answer depends on a number that only the honest record of all trials can supply.' }
          ]
        }
      ],
      exercises: [
        mc('easy', S`Crash days make up $1\%$ of all days. A model reports an accuracy of $99\%$. What do you know about its use as a warning?`,
          ['It finds nearly all crash days', S`It is wrong on only $1\%$ of the crash days`, 'It must have used future data', 'Nothing yet, because a model that never warns reaches the same accuracy'], 3,
          'Compute the accuracy of a model that always says "no crash".', S`Saying "no crash" every day is right on $99\%$ of days and finds no crash at all. Ask for precision and recall.`,
          { 0: 'Accuracy mixes both classes, and here almost all days belong to the calm class.', 1: 'The accuracy counts all days. It says nothing about crash days alone.', 2: 'The number is easy to reach without any future data.' }),
        mc('medium', S`Two features of a model are almost identical. Shuffling the first one leaves the score unchanged, and so does shuffling the second one. What follows?`,
          ['Both features are useless and can be removed together', 'The model is overfitted', 'Nothing yet, because each may stand in for the other, so shuffle both at once', 'The score was computed on the training data'], 2,
          'What can the model still read when one twin is destroyed?', 'The remaining twin still carries the information. Only a joint shuffle shows what the pair is worth.',
          { 0: 'Removing both destroys the information that each one replaced. The single tests cannot rule this out.', 1: 'Overfitting shows as a gap between training and new data. This test does not measure that gap.', 3: 'The effect appears on any data set, since it comes from the twin.' }),
        mc('medium', S`A data set lists company profits under the last day of each quarter. The companies published them about six weeks later, and some values were corrected a year later. You use them as features on the listed date. What happens to the backtest?`,
          ['It uses numbers that nobody had on that day, so it looks too good', 'It is too pessimistic, because profits are old news', 'Nothing, because the profits belong to that quarter', 'It improves the live model, because corrected data are more accurate'], 0,
          'For each number, ask when a trader could have read it.', 'Both the date and the corrected value come from the future. Use the publication date and the value first published.',
          { 1: 'On the quarter-end date, the earnings figures had not yet been published and were unavailable to any market participant.', 2: 'The quarter in which a profit arose differs from the day on which it became known.', 3: 'The live model will see first values, with a delay. It was trained on something else.' }),
        mc('hard', S`A team keeps a test set apart. It then tries $30$ settings, scores each one on the test set, and reports the best score. What is the test set now?`,
          ['Still a clean test set, because no model was trained on it', 'A validation set, and an honest score needs data that played no part in the choice', 'A training set, so the score is meaningless in every respect', 'A clean test set after a purge of overlapping labels'], 1,
          'Did the test data influence which model you report?', S`Choosing by the score is a way of fitting. The winner's score is too good on average, by an amount that grows with the number of settings.`,
          { 0: 'Although individual model parameters were fit without the test set, selecting the best configuration from 30 test-set scores used the test data for hyperparameter selection.', 2: 'The score still compares the settings. It is biased as a forecast of future performance.', 3: 'Purging removes shared days between rows. It cannot undo the selection.' })
      ],
      freeResponse: [
        fr('easy', S`A right trade gains $2\%$, a wrong trade loses $1\%$, and every trade costs $0.1\%$. Above which win probability does a trade have a positive expected gain? Give three decimals.`, 0.367, 0.0006,
          () => solve(p => p * 2 - (1 - p) * 1 - 0.1, 0, 1), S`Set $2p - (1-p) - 0.1 = 0$.`, S`$p = \frac{1.1}{3} \approx 0.367$. A model that is wrong more often than right can still be useful here.`),
        fr('easy', S`An event occurs on $1\%$ of days. A model signals on $60\%$ of the event days and on $5\%$ of the other days. What share of its signals is right? Give three decimals.`, 0.108, 0.0006,
          () => { const days = 1e6, hit = days * 0.01 * 0.6, wrong = days * 0.99 * 0.05; return hit / (hit + wrong); }, 'Count signals of both kinds over many days.', S`$\frac{0.006}{0.006 + 0.0495} \approx 0.108$. Rare events make most alarms false.`),
        fr('medium', S`A model gives $50$ signals, of which $30$ are right. There were $120$ real events. The score $F_1 = \frac{2PR}{P + R}$ combines precision $P$ and recall $R$. Find $F_1$ to three decimals.`, 0.353, 0.0006,
          () => 2 * 30 / (2 * 30 + (50 - 30) + (120 - 30)), S`$P = \frac{30}{50}$ and $R = \frac{30}{120}$.`, S`$\frac{2(0.6)(0.25)}{0.85} \approx 0.353$. The low recall pulls the score down.`),
        fr('medium', S`Label A uses days $1$ to $3$, label B uses days $2$ to $4$, and label C uses days $6$ and $7$. What is the mean of the three uniqueness values? Give three decimals.`, 0.778, 0.0006,
          () => { const labels = [[1, 2, 3], [2, 3, 4], [6, 7]], open = d => labels.filter(l => l.includes(d)).length; return sum(labels.map(l => sum(l.map(d => 1 / open(d))) / l.length)) / 3; }, 'Count the open labels on each day first.', S`A: $\frac{1 + 0.5 + 0.5}{3} = \frac23$. B: also $\frac23$. C: $1$. The mean is $\frac79 \approx 0.778$.`),
        fr('medium', S`A price moves without drift in small steps. You close the position at a gain of $3\%$ or at a loss of $2\%$, whichever comes first, with no time limit. What is the probability that the gain comes first?`, 0.4, 0.001,
          () => { let u = [0, 0, 0, 0, 0, 1]; for (let i = 0; i < 400; i++) u = u.map((x, k) => (k === 0 || k === 5 ? x : (u[k - 1] + u[k + 1]) / 2)); return u[2]; }, S`Use $\frac{b}{a+b}$.`, S`$\frac{2}{3+2} = 0.4$. The expected gain is $0.4(3) - 0.6(2) = 0$, as it must be without drift.`),
        fr('medium', S`Ten models have errors with variance $1$ each and pairwise correlation $0.4$. What is the variance of the error of their average?`, 0.46, 0.001,
          () => { let v = 0; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) v += (i === j ? 1 : 0.4) / 100; return v; }, S`Use $\rho v + \frac{1-\rho}{B}v$.`, S`$0.4 + \frac{0.6}{10} = 0.46$. Even infinitely many such models would leave $0.4$.`),
        fr('medium', S`For $d = 0.4$, compute the weight $w_3$ of $(1-L)^d$ with $w_0 = 1$ and $w_k = -w_{k-1}\frac{d-k+1}{k}$. Give three decimals and the sign.`, -0.064, 0.0002,
          () => -(0.4 * (0.4 - 1) * (0.4 - 2)) / 6, S`First find $w_1 = -0.4$ and $w_2$.`, S`$w_2 = 0.4 \cdot \frac{-0.6}{2} = -0.12$ and $w_3 = 0.12 \cdot \frac{-1.6}{3} = -0.064$. For $d = 1$ all weights after $w_1$ are zero, which gives plain differences.`),
        fr('hard', S`You test $100$ independent strategies without any edge on $4$ years of data. What yearly Sharpe ratio do you expect from the best one? The mean of the largest of $100$ standard normal values is $2.51$. Give two decimals.`, 1.25, 0.01,
          () => 0.5 * integral(z => z * 100 * density(z) * below(z) ** 99, -4, 7, 300), S`Each estimate has a standard error of about $1/\sqrt4$.`, S`$2.51 \times 0.5 \approx 1.25$. A reported ratio of $1.25$ after such a search carries no sign of skill.`),
        fr('hard', S`You plan to test $1000$ independent ideas. How many years of data keep the expected best yearly Sharpe ratio without skill at $1.0$? The mean of the largest of $1000$ standard normal values is $3.24$. Give one decimal.`, 10.5, 0.06,
          () => integral(z => z * 1000 * density(z) * below(z) ** 999, -3, 8, 300) ** 2, S`Solve $3.24/\sqrt n = 1$.`, S`$n = 3.24^2 \approx 10.5$ years. More ideas need more data, and data cannot be ordered.`),
        fr('hard', S`You compute the correlation of $500$ pure noise features with $100$ independent labels and keep those with $|r| > 0.25$. Each $r$ is about normal with standard error $0.1$. How many noise features pass, on average? Give one decimal.`, 6.2, 0.05,
          () => 500 * (1 - integral(density, -2.5, 2.5)), S`Find the probability that $|z| > 2.5$.`, S`$500 \times 0.0124 \approx 6.2$. If the choice used all rows, a later cross-validation on the same rows will praise these features.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`A model gives $200$ signals per year, and $45\%$ of them are right. A right trade gains $1.5\%$, a wrong one loses $1\%$, and each trade costs $0.1\%$. A second model decides which signals to skip. On new data it keeps $80\%$ of the right signals and $50\%$ of the wrong ones.`,
          parts: [
            part(S`What is the expected net gain per trade without the second model, in percent? Give three decimals.`, 0.025, 0.0005, () => { let g = 0; for (let i = 0; i < 200; i++) g += (i < 90 ? 1.5 : -1) - 0.1; return g / 200; }, S`$0.45(1.5) - 0.55(1) - 0.1 = 0.025$. The costs take most of the edge.`),
            part(S`How many trades per year remain with the second model?`, 127, 0.01, () => 200 * (0.45 * 0.8 + 0.55 * 0.5), S`$90 \times 0.8 = 72$ right and $110 \times 0.5 = 55$ wrong signals remain.`),
            part(S`What is the precision now? Give three decimals.`, 0.567, 0.0006, () => 0.45 * 0.8 / (0.45 * 0.8 + 0.55 * 0.5), S`$\frac{72}{127} \approx 0.567$.`),
            part(S`What is the expected net gain per trade now, in percent? Give three decimals.`, 0.317, 0.0006, () => { let g = 0; for (let i = 0; i < 127; i++) g += (i < 72 ? 1.5 : -1) - 0.1; return g / 127; }, S`$\frac{72(1.5) - 55(1)}{127} - 0.1 \approx 0.317$. Over a year this adds up to about $40$ percentage points, compared with $5$ before.`),
            part(S`Check a limit. A useless filter keeps $60\%$ of the right and $60\%$ of the wrong signals. What precision does it give?`, 0.45, 0.001, () => 90 * 0.6 / (90 * 0.6 + 110 * 0.6), S`$\frac{54}{120} = 0.45$, as before. A filter helps only if it treats right and wrong signals differently.`)
          ],
          completionMessage: S`The second model changed no forecast. It improved the result by skipping trades. The two rates, $80\%$ and $50\%$, must be measured on data that neither model has seen.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'hard', scenario: 'Labels are ten-day returns, one per day. A random forest reports 62% accuracy on the rows left out of each bootstrap sample. A walk-forward test with purged labels reports 51%.',
          options: ['Trust the 62%, because those rows were not used for the tree', 'Trust the 51%, because the rows left out share days with rows inside the sample', 'Average both values and report 56.5%', 'Add more trees until both values agree'], correctIndex: 1,
          explanation: 'Each out-of-bag observation shares up to nine of its ten return days with neighboring observations inside the bootstrap sample, so the trees were trained on overlapping return windows rather than independent outcomes.',
          wrongExplanations: { 0: 'The row itself was left out, but its near copies were not.', 2: 'One of the two numbers is contaminated. Averaging keeps half of the error.', 3: 'More trees reduce the variance of the forest. The shared days remain.' }
        }
      ],
      flashCards: [
        { type: 'apply', front: S`How large is the best yearly Sharpe ratio of $M$ worthless strategies on $n$ years of data?`, back: S`About $e_M/\sqrt n$, with $e_{10} \approx 1.5$, $e_{100} \approx 2.5$, and $e_{1000} \approx 3.2$ for independent trials.` },
        { type: 'apply', front: 'When does a trade with win probability p have a positive expected gain?', back: S`When $p > \frac{l + c}{g + l}$, for a gain $g$, a loss $l$, and a cost $c$ per trade.` },
        { type: 'contrast', front: 'Two twin features both look unimportant when shuffled one at a time. Are they?', back: 'No. Because each correlated feature compensates when the other is permuted individually, their joint importance must be tested by permuting both together.' }
      ],
      verificationHabits: [
        { check: 'Time stamp', detail: 'For every feature, write down the moment at which the number became public. It must lie before the moment of the decision.' },
        { check: 'Special value', detail: 'Shuffle the labels and run the whole pipeline again. It should report no skill. If it still reports skill, information leaks. Passing this test does not prove that there is no leak.' },
        { check: 'Baseline', detail: 'Score a model that always predicts the frequent class, and one that repeats the last value. Report your model next to them.' },
        { check: 'Limiting case', detail: S`With one trial the hurdle is $0$. Without shared days every uniqueness is $1$. For $d = 1$ the fractional difference is the ordinary one.` }
      ],
      counterexamples: [
        { claim: 'The model with the higher accuracy earns more.', breaks: S`Model A is right in $60\%$ of trades, gains $1$ and loses $2$: $0.6 - 0.8 = -0.2$ per trade. Model B is right in $40\%$, gains $2$ and loses $1$: $0.8 - 0.6 = +0.2$.`, lesson: 'Classification accuracy weights all errors equally, whereas trading profit depends on the sizes of gains, losses, and transaction costs.' },
        { claim: S`A thousand rows of data are a thousand pieces of evidence.`, breaks: S`One row per day, each with the return of the next $20$ days, gives $1000$ rows with a uniqueness of about $\frac{1}{20}$. They hold roughly $50$ separate outcomes.`, lesson: 'Count the outcomes that share no days.' }
      ]
    }
  });

  /* ---------- model-uncertainty-regime-shifts ---------- */

  window.DeepenContent.teach('quant-ml-risk', {
    'model-uncertainty-regime-shifts': S`
      <h4>Risk, parameter uncertainty, and model uncertainty</h4>
      <p>A die has known odds, and the next roll is still open. That is risk. A coin with an unknown bias adds uncertainty about a <strong>parameter</strong>. If you do not even know whether the tosses are independent, the <strong>model</strong> is uncertain. For several candidate models with weights, the variance of a forecast has two parts: $$\mathrm{Var}(R) = \underbrace{\mathbb{E}[\sigma_M^2]}_{\text{inside the models}} + \underbrace{\mathrm{Var}(\mu_M)}_{\text{between the models}}.$$ Picking one model and forgetting the others drops the second part. The same rule covers an estimated mean: with $n$ independent observations, the error of the next forecast has variance $\sigma^2\left(1 + \frac1n\right)$. Increasing $n$ reduces the second term toward zero while the irreducible variance $\sigma^2$ remains.</p>
      <h4>Prepare for the worst plausible model</h4>
      <p>Suppose the mean lies somewhere in $\hat\mu \pm \varepsilon$. A cautious plan maximizes the growth under the worst value in that range. For a positive stake the worst value is $\hat\mu - \varepsilon$, so the stake becomes $(\hat\mu - \varepsilon)/\sigma^2$, or zero if the range includes zero. A smooth robust formulation introduces an adversarial perturbation that lowers the mean by $\sigma h$ at a quadratic penalty $\frac{h^2}{2\theta}$. Solving the inner minimization gives $h = \theta\sigma f$, which yields the robust optimal stake $$f = \frac{\mu}{\sigma^2(1+\theta)}.$$ Model uncertainty enters mathematically as an increase in effective risk aversion, where $\theta > 0$ quantifies the chosen degree of model skepticism.</p>
      <h4>Regime switching</h4>
      <p>Consider a two-state Markov chain in which calm shifts to storm with daily probability $a$ and storm shifts to calm with probability $b$. The expected duration of a storm is $1/b$ days, and the stationary share of storm days is $\frac{a}{a+b}$. Even when returns within each regime are normal with zero mean, the unconditional mixture has kurtosis $3\,\mathbb{E}[\sigma^4]/(\mathbb{E}[\sigma^2])^2$, which strictly exceeds $3$ whenever the regime volatilities differ. Both heavy tails and volatility clustering can arise from unobserved regime switching.</p>
      <h4>Detection speed for mean and variance shifts</h4>
      <p>Each observation updates the evidence for a regime change by its log-likelihood ratio. When the mean shifts by $\delta$ standard deviations, the expected log-likelihood ratio increases by $\delta^2/2$ per observation, so reaching $20:1$ odds from even odds requires roughly $\frac{2\ln 20}{\delta^2}$ observations (about $600$ days when $\delta = 0.1$). When the variance scales by a factor $r$ instead, the expected gain is $\frac12(r - 1 - \ln r)$ per observation, so a doubling of volatility ($r = 4$) reaches the same threshold in about four days. Variance shifts are therefore detectable within days, whereas the disappearance of a small mean return can remain undetectable for years.</p>
      <h4>Backtesting risk models</h4>
      <p>If the $99\%$ Value-at-Risk is right and the days are independent, the number of worse days among $250$ is binomial with mean $2.5$. Six or more occur with probability about $0.04$. Evaluate both the total count of exceedances and their temporal clustering. Observing zero exceedances over $n$ independent days still leaves the true daily failure probability consistent with values up to approximately $3/n$ at the $95\%$ confidence level.</p>
      <h4>Small-sample limits in crisis data</h4>
      <p>Several decades of market history include fewer than ten major drawdowns. A hedge with a $50\%$ chance of gaining in each drawdown independently gains in at least $6$ of $8$ crises with probability $0.14$; when ten unrelated hedges are screened, observing one with that record is common by chance. Cross-asset correlations also shift across macroeconomic regimes: equity-bond correlation has remained negative for multi-year periods and positive during others. Evaluating a hedge therefore requires checking its economic mechanism, its carrying cost during calm regimes, and its behavior under reversed correlations.</p>`
  });

  window.DeepenContent.add('quant-ml-risk', {
    'model-uncertainty-regime-shifts': {
      prereqRecap: [
        { term: 'Bayes in odds form', definition: S`New odds equal old odds times the likelihood ratio. The ratio compares how well the two models predicted what you saw.` },
        { term: 'Binomial count', definition: S`Among $n$ independent days with probability $p$ each, the number of events has mean $np$ and variance $np(1-p)$.` },
        { term: 'Expected waiting time', definition: S`If an event has probability $p$ on each independent day, the average wait for it is $1/p$ days.` }
      ],
      formalDefinitions: [
        { term: 'Law of Total Variance', symbol: S`$\mathrm{Var}(R) = \mathbb{E}[\mathrm{Var}(R \mid M)] + \mathrm{Var}(\mathbb{E}[R \mid M])$`, definition: S`The variance over all models $M$ is the average variance inside the models plus the variance of their means. It holds for any weights on the models and finite variances.` },
        { term: 'Robust Growth Stake', symbol: S`$f = \dfrac{\mu}{\sigma^2(1+\theta)}$`, definition: S`The stake that maximizes $\min_h \left[(\mu - \sigma h)f - \frac12\sigma^2f^2 + \frac{h^2}{2\theta}\right]$ for $\mu > 0$. The number $\theta > 0$ states how much you distrust the model, and $\theta \to 0$ returns the usual stake.` },
        { term: 'Two-State Regime Chain', symbol: S`$\pi = \dfrac{a}{a+b}, \quad \text{mean stay} = \dfrac1b$`, definition: S`For daily switching probabilities $a$ into a state and $b$ out of it, $\pi$ is the long-run share of days in that state. The chance of a switch depends only on the present state.` }
      ],
      examples: [
        {
          title: 'Forecasting a two-state volatility regime',
          problem: S`Calm days turn stormy with probability $0.02$. Stormy days turn calm with probability $0.10$. Returns are normal with mean zero and daily volatility $1\%$ in calm and $3\%$ in storm. Today is stormy. Describe the next days and the long run.`,
          steps: [
            { title: 'Length and share', content: S`A storm lasts $1/0.10 = 10$ days on average. Storms fill $\frac{0.02}{0.12} = \frac16$ of all days.`, why: 'Long calm spells and short storms balance the two flows between the states.' },
            { title: 'Look ten days ahead', content: S`The chance of storm in $k$ days is $\frac16 + \frac56(0.88)^k$. For $k = 10$ that is about $0.40$.`, why: S`The distance to the long-run share shrinks by the factor $1 - a - b = 0.88$ per day.` },
            { title: 'Volatility tomorrow and in the long run', content: S`Tomorrow: $\sqrt{0.9(9) + 0.1(1)} \approx 2.86\%$. Long run: $\sqrt{\frac16(9) + \frac56(1)} \approx 1.53\%$.`, why: 'Average the variances, then take the root. Both means are zero, so no second term appears.' },
            { title: 'Shape of all returns', predict: 'Returns are normal in each state. Is the mixture normal as well?', content: S`The kurtosis is $\frac{3\left(\frac56 + \frac{81}{6}\right)}{2.333^2} \approx 7.9$, far above $3$.`, why: 'Most days are calmer than the average variance suggests, and a few are much wilder.' },
            { title: 'Say what could break this', content: S`The model needs constant switching probabilities and only two states. A new kind of crisis has no state in it.`, why: 'A filter can only choose among the regimes that you gave it.' }
          ]
        }
      ],
      exercises: [
        mc('easy', S`Two models agree that volatility is $2\%$. One predicts a mean of $+1\%$, the other $-1\%$, and you give both weight one half. How uncertain is your combined forecast?`,
          [S`More uncertain than $2\%$, because the models disagree about the mean`, S`Exactly $2\%$, because both models state it`, S`Less uncertain than $2\%$, because averaging cancels errors`, S`Zero, because the means cancel`], 0,
          'Which part of the total variance does the disagreement feed?', S`The variance is $4 + 1 = 5$ in squared percent, so the volatility is about $2.24\%$.`,
          { 1: 'This keeps the part inside the models and drops the part between them.', 2: 'You average two forecasts of one outcome. The outcome itself does not become calmer.', 3: 'The combined mean is zero. The outcome still varies.' }),
        mc('medium', S`Daily volatility is $1\%$. On the same day, the mean of strategy A drops from $0.05\%$ to $0$, and the volatility of strategy B doubles. Which change can you detect sooner from daily returns?`,
          ['The drop of the mean, because returns measure it directly', 'Both at the same time, because the data are equally many', 'The doubled volatility, by a factor of hundreds in time', 'Neither, because regimes are hidden'], 2,
          S`Compare the average evidence per day: $\delta^2/2$ against $\frac12(r - 1 - \ln r)$.`, S`The mean shift gives $\frac{0.05^2}{2} = 0.00125$ per day. The variance shift with $r = 4$ gives about $0.81$ per day.`,
          { 0: S`The mean moves by $\frac{1}{20}$ of the daily noise, so it stays buried for years.`, 1: 'The amount of evidence per day differs, although the number of days is equal.', 3: 'Hidden does not mean invisible. The size of the moves reveals the volatility within days.' }),
        mc('medium', S`A study predicts monthly energy demand with a neural network. The series had a break in one year. The authors try three dates for splitting training and test data, and they recommend the split with the smallest test error. What is the main weakness?`,
          ['Neural networks cannot predict monthly data', 'The test data chose the split, and a small test error may only mean that the test months were easy', 'Three splits are too few to train a network', 'A break in a series makes every forecast impossible'], 1,
          'Three test sets of different months were compared. What differs apart from the model?', 'Each split has its own test months. The comparison mixes the quality of the model with the calm of the months, and the choice used the test scores. A simple forecast on the same months would show which it is.',
          { 0: 'They can be fitted to such data. Short records make it hard, and that is a separate question.', 2: 'The number of splits does not set the amount of training data.', 3: 'A break hurts models that assume constancy. Forecasts after the break remain possible.' }),
        mc('hard', S`A $99\%$ Value-at-Risk is tested on $500$ days. There are exactly $5$ worse days, and all of them fall into one week. What do you conclude?`,
          ['The model passes, because the count matches its mean', 'The model is too cautious', 'Five days are always too few to say anything', 'The count is right, but the cluster shows that the model reacts too slowly to a change of volatility'], 3,
          'A right model leaves bad days independent of each other. How likely is this pattern then?', S`The mean count is $5$. Yet five bad days in one week are almost impossible for independent days with probability $0.01$ each. On those days the true risk was much higher than stated.`,
          { 0: 'The count checks the average level only. It ignores when the bad days occur.', 1: 'A cautious model would show fewer bad days than expected.', 2: 'The count alone says little, but the pattern in time carries strong evidence.' })
      ],
      freeResponse: [
        fr('easy', S`A stormy day is followed by another stormy day with probability $0.95$. How many days does a storm last on average?`, 20, 0.01,
          () => { let days = 0, alive = 1; for (let k = 1; k < 3000; k++) { days += alive; alive *= 0.95; } return days; }, S`The storm ends with probability $0.05$ per day.`, S`$1/0.05 = 20$ days.`),
        fr('easy', S`Calm turns into storm with probability $0.02$ per day, and storm into calm with probability $0.08$. What share of all days is stormy in the long run?`, 0.2, 0.001,
          () => { let s = 1; for (let i = 0; i < 1000; i++) s = s * 0.92 + (1 - s) * 0.02; return s; }, 'In the long run, as many days enter the storm as leave it.', S`$\frac{0.02}{0.02 + 0.08} = 0.2$.`),
        fr('medium', S`Model A has mean $3\%$ and volatility $4\%$. Model B has mean $-3\%$ and volatility $4\%$. Each has weight one half. What is the volatility of the combined forecast, in percent?`, 5, 0.001,
          () => { const m = integral(x => x * x * 0.5 * (density((x - 3) / 4) + density((x + 3) / 4)) / 4, -40, 40, 4000); return Math.sqrt(m); }, 'Add the variance between the means.', S`$\sqrt{16 + 9} = 5$.`),
        fr('medium', S`A correct $99\%$ Value-at-Risk is tested on $250$ independent days. What is the probability of $6$ or more worse days? Give three decimals.`, 0.041, 0.0006,
          () => { let p = 0.99 ** 250, total = p; for (let k = 1; k <= 5; k++) { p *= (250 - k + 1) / k * 0.01 / 0.99; total += p; } return 1 - total; }, S`Use the binomial distribution with $n = 250$ and $p = 0.01$, and subtract the probability of $0$ to $5$.`, S`The sum for $0$ to $5$ days is about $0.959$, so the answer is $0.041$. Six bad days are a warning.`),
        fr('medium', S`A system runs for $300$ independent days without a failure. Find the largest daily failure probability $p$, in percent, for which a record this clean still has probability $0.05$. Give two decimals.`, 0.99, 0.006,
          () => 100 * solve(p => 0.05 - (1 - p) ** 300, 0, 0.1), S`Solve $(1-p)^{300} = 0.05$.`, S`$p = 1 - 0.05^{1/300} \approx 0.99\%$, close to the quick rule $3/300 = 1\%$. A clean record does not prove safety.`),
        fr('medium', S`A hedge has no real effect and gains in half of all market falls, independently. What is the probability that it gains in at least $7$ of $8$ falls? Give three decimals.`, 0.035, 0.0006,
          () => { let n = 0; for (let m = 0; m < 256; m++) { let bits = 0; for (let i = 0; i < 8; i++) bits += (m >> i) & 1; if (bits >= 7) n++; } return n / 256; }, 'Count the ways to gain in 7 or in 8 falls.', S`$\frac{8 + 1}{256} \approx 0.035$. If you looked at ten such hedges, one of them reaches this with probability $0.30$.`),
        fr('medium', S`Returns are normal with mean zero. The volatility is $1\%$ on half of the days and $2\%$ on the other half. What is the kurtosis of all returns together? Give two decimals.`, 4.08, 0.006,
          () => { const m = k => integral(x => x ** k * 0.5 * (density(x) + density(x / 2) / 2), -24, 24, 4000); return m(4) / m(2) ** 2; }, S`Use $3\,\mathbb{E}[\sigma^4]/(\mathbb{E}[\sigma^2])^2$.`, S`$\frac{3(0.5 + 8)}{2.5^2} = 4.08$, although each half is normal with kurtosis $3$.`),
        fr('medium', S`An estimated excess mean is $0.06$ per year, and you accept errors up to $0.02$ in both directions. The volatility is $0.20$. Which stake maximizes $\mu f - \frac12\sigma^2f^2$ under the worst mean in the range?`, 1, 0.001,
          () => lowest(f => -Math.min(...[0.04, 0.05, 0.06, 0.07, 0.08].map(m => m * f - 0.02 * f * f)), 0, 4), S`For a positive stake, the worst mean is the lowest one.`, S`$\frac{0.06 - 0.02}{0.04} = 1$. Without the doubt it would be $1.5$.`),
        fr('hard', S`An opponent may lower the mean by $\sigma h$ and pays $\frac{h^2}{2\theta}$ for it. Take $\mu = 0.06$, $\sigma = 0.2$, and $\theta = 2$. Which stake $f$ maximizes the growth $\mu f - \frac12\sigma^2f^2$ after the opponent's best reply?`, 0.5, 0.002,
          () => lowest(f => { const g = h => (0.06 - 0.2 * h) * f - 0.02 * f * f + h * h / 4; return -g(lowest(g, 0, 5)); }, 0, 3), S`First minimize over $h$. The result is $h = \theta\sigma f$.`, S`The growth becomes $\mu f - \frac12\sigma^2(1+\theta)f^2$, so $f = \frac{0.06}{0.04 \times 3} = 0.5$.`),
        fr('hard', S`The daily mean of a strategy drops by $0.05$ standard deviations. After how many days does the average log-likelihood ratio in favor of the change reach $\ln 20$? Give a whole number.`, 2397, 2,
          () => Math.log(20) / integral(z => density(z + 0.05) * (0.05 * -z - 0.00125), -9, 9, 4000), S`The average gain per day is $\delta^2/2$.`, S`$\frac{2\ln 20}{0.0025} \approx 2397$ trading days, more than nine years. A small edge can vanish long before the data prove it.`)
      ],
      multiPart: [
        {
          difficulty: 'hard', question: S`Daily returns are normal with mean zero. The volatility is $1\%$ in calm and $3\%$ in storm. Before today's return arrives, the chance of storm is $0.10$. Today's return is $-4\%$. Tomorrow, a storm continues with probability $0.90$, and a calm market turns stormy with probability $0.02$.`,
          parts: [
            part(S`How many times more likely is this return in storm than in calm? Give a whole number.`, 409, 1.5, () => (density(-4 / 3) / 3) / density(-4), S`$\frac13 e^{-16/18 + 16/2} \approx \frac13e^{7.111} \approx 409$.`),
            part(S`What is the chance of storm after seeing the return? Give three decimals.`, 0.978, 0.0006, () => { const s = 0.1 * density(-4 / 3) / 3, c = 0.9 * density(-4); return s / (s + c); }, S`The odds are $\frac19 \times 409 \approx 45.4$, so the chance is $\frac{45.4}{46.4} \approx 0.978$.`),
            part(S`What is the chance of storm tomorrow? Give three decimals.`, 0.881, 0.0006, () => { const s = 0.1 * density(-4 / 3) / 3, c = 0.9 * density(-4), p = s / (s + c); return p * 0.9 + (1 - p) * 0.02; }, S`$0.978(0.90) + 0.022(0.02) \approx 0.881$.`),
            part(S`Which volatility do you forecast for tomorrow, in percent? Give two decimals.`, 2.84, 0.006, () => { const s = 0.1 * density(-4 / 3) / 3, c = 0.9 * density(-4), p = s / (s + c), q = p * 0.9 + (1 - p) * 0.02; return Math.sqrt(integral(x => x * x * (q * density(x / 3) / 3 + (1 - q) * density(x)), -40, 40, 6000)); }, S`$\sqrt{0.881(9) + 0.119(1)} \approx 2.84$.`),
            part(S`Check the filter with a special case. Which size of return, in percent, would leave the chance of storm unchanged? Give two decimals.`, 1.57, 0.006, () => solve(x => density(x / 3) / 3 - density(x), 0.5, 3), S`Set the ratio to $1$: $x^2\left(\frac12 - \frac1{18}\right) = \ln 3$ gives $x \approx 1.57$. Smaller moves speak for calm and larger ones for storm.`)
          ],
          completionMessage: S`One large move raised the chance of storm from $0.10$ to $0.98$. The filter can do this because it already knew that a storm state exists.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'hard', scenario: 'A portfolio holds shares and government bonds. Its risk limit uses their correlation of the last 20 years, which was negative. Older data contain long periods with a positive correlation.',
          options: ['Compute the risk again with a positive correlation from the older periods, and set the limit so that the portfolio survives that case', 'Keep the limit, because 20 years are a large sample', 'Average both periods and use the mean correlation', 'Fit a more complex model to the last 20 years'], correctIndex: 0,
          explanation: 'Thousands of days from one regime are still one regime. The older record shows that the relation can turn, so the plan should survive the turn.',
          wrongExplanations: { 1: 'The days are many, but they all come from one type of period.', 2: 'The mean may be close to zero, a value that describes neither period.', 3: 'No model can learn a positive correlation from data that never show it.' }
        }
      ],
      flashCards: [
        { type: 'apply', front: 'Several weighted models forecast a return. What is the total variance?', back: S`The mean of their variances plus the variance of their means: $\mathbb{E}[\sigma_M^2] + \mathrm{Var}(\mu_M)$.` },
        { type: 'contrast', front: 'Which is easier to detect: a small drop of the mean or a doubled volatility?', back: S`The doubled volatility, within days. A mean shift of $\delta$ standard deviations needs about $6/\delta^2$ observations for odds of $20$ to $1$.` },
        { type: 'apply', front: S`No event occurred in $n$ independent trials. How large may its probability still be?`, back: S`About $3/n$ at the $95\%$ level.` }
      ],
      verificationHabits: [
        { check: 'Normalization', detail: 'The filtered chances of all regimes add up to one, and so does each row of switching probabilities.' },
        { check: 'Limiting case', detail: S`With $\theta = 0$ the robust stake is the ordinary one. With equal volatilities in both regimes the filter learns nothing from the size of a move.` },
        { check: 'Order of magnitude', detail: 'Measure sample size by the number of distinct crisis episodes rather than the count of daily observations when evaluating tail-risk claims.' },
        { check: 'Failure condition', detail: 'Name the assumption whose failure would hurt most, set it to a bad value, and see whether the plan survives.' }
      ],
      counterexamples: [
        { claim: 'If returns are normal in every regime, then they are normal overall.', breaks: S`Let volatility be $1\%$ on $90\%$ of days and $5\%$ on the rest. The variance is $0.9 + 2.5 = 3.4$, and the kurtosis is $\frac{3(0.9 + 62.5)}{3.4^2} \approx 16.5$ instead of $3$.`, lesson: 'A mixture of normal distributions with unequal variances has kurtosis greater than 3 and exhibits heavier tails than a single normal distribution.' },
        { claim: 'A risk estimate from 20 years of daily data is safe, because the sample is large.', breaks: S`A $60/40$ mix has parts with volatility $9\%$ and $2.4\%$. With correlation $-0.4$ the total is about $8.3\%$. If the correlation turns to $+0.4$, it is about $10.2\%$. No amount of data from the first period shows this.`, lesson: 'A larger sample reduces estimation error within the observed regime, whereas it provides no data on regimes absent from the sample.' }
      ]
    }
  });
})();
