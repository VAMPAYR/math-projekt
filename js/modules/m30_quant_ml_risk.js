/* ============================================================
   MODULE 30: Risk Sizing, Factors, Microstructure, and Financial ML Rigor
   Original mathematical modeling material derived from first principles.
   Scope disclaimer: These lessons cover mathematical modeling concepts
   for educational study and do not constitute investment advice.
   ============================================================ */
(function () {
  if (!window.MATH_MODULES) window.MATH_MODULES = [];
  const S = String.raw;

  const topics = [
    /* ============================================================
       TOPIC 1: kelly-sharpe-drawdowns
       ============================================================ */
    {
      id: 'kelly-sharpe-drawdowns',
      title: 'Growth-Optimal Sizing, Sharpe Scaling, and Drawdowns',
      description: 'Maximize expected logarithmic wealth, scale Sharpe ratios honestly under serial dependence, and quantify drawdown severity.',
      foundationRefs: [
        {
          moduleId: 'calculus-1',
          topicId: 'derivative-applications',
          note: 'First- and second-derivative tests locate and certify the unique maximum of concave log-wealth.'
        },
        {
          moduleId: 'probability-statistics',
          topicId: 'random-variables',
          note: 'Expectation, variance, and covariance underlie both log-growth and Sharpe scaling.'
        },
        {
          moduleId: 'quant-stochastic',
          topicId: 'applied-convex-optimization',
          note: 'Strict concavity guarantees a global optimum and clarifies sensitivity to parameter error.'
        }
      ],
      hook: {
        html: S`<div class="callout callout-puzzle"><h4>Puzzle: Positive Expectation, Shrinking Account</h4><p>A coin lands heads with probability $p = 0.6$ and pays even money ($+1$ on heads, $-1$ on tails). Every dollar wagered carries a positive expected profit of $\$0.20$. Yet wagering $50\%$ of your current wealth on each flip drives your median wealth toward zero as the number of flips grows. Arithmetic expectation ignores compounding volatility; logarithmic growth exposes the trap.</p></div>`
      },
      whyExists: {
        html: S`<p><strong>Scope Disclaimer:</strong> These lessons cover mathematical modeling concepts for educational study and do not constitute investment advice, trading guidance, or portfolio recommendations.</p><p>Repeated multiplicative betting behaves differently from a single additive payoff. A sequence of gains and losses compounds as a product of growth factors $\prod_{t=1}^T (1 + f R_t)$, so taking logarithms converts compounding into an additive average governed by the law of large numbers. Standard performance ratios face an analogous compounding trap: naive $\sqrt{T}$ scaling of the Sharpe ratio assumes zero serial correlation, yet positive autocorrelation inflates the apparent ratio while drawdowns compound asymmetrically.</p>`
      },
      concept: {
        html: S`<p>Let $W_0 > 0$ denote initial wealth and let a constant fraction $f$ of current wealth be risked on i.i.d. single-period returns $R_t$ with $1 + f R_t > 0$ almost surely. After $T$ periods, terminal wealth equals $W_T = W_0 \prod_{t=1}^T (1 + f R_t)$. Dividing $\ln(W_T / W_0)$ by $T$ gives the empirical compound growth rate, which converges by the law of large numbers to the expected logarithmic growth function:</p>
<p>$$g(f) = \mathbb{E}[\ln(1 + f R)].$$</p>
<p>Because $\ln(x)$ is strictly concave, $g''(f) = -\mathbb{E}[R^2 / (1 + f R)^2] < 0$ whenever $R$ is nondegenerate. Any interior critical point solving $g'(f^*) = \mathbb{E}[R / (1 + f^* R)] = 0$ is therefore the unique global maximizer.</p>
<p>For a binary gamble that wins $b > 0$ per unit risked with probability $p$ and loses $1$ per unit risked with probability $q = 1 - p$, the first-order condition is $\frac{pb}{1 + fb} - \frac{q}{1 - f} = 0$. Solving for $f$ yields the binary growth-optimal fraction:</p>
<p>$$f^* = \frac{pb - q}{b} = p - \frac{q}{b}, \qquad 0 < f^* < 1 \text{ whenever } pb > q.$$ </p>
<p>For small continuous returns with mean $\mu = \mathbb{E}[R]$ and variance $\sigma^2 = \mathrm{Var}(R)$, a second-order Taylor expansion $\ln(1 + x) \approx x - \frac{1}{2}x^2$ produces the quadratic approximation:</p>
<p>$$g(f) \approx \mu f - \frac{1}{2}\sigma^2 f^2.$$ </p>
<p>Differentiating sets $f^* \approx \mu / \sigma^2$, with peak log-growth $g(f^*) \approx \frac{1}{2}(\mu / \sigma)^2$. Substituting $f = 2f^*$ yields $g(2f^*) \approx 0$, and every allocation strictly above $2f^*$ delivers negative asymptotic log-growth despite positive arithmetic expectation $\mu f > 0$. In the exact binary case, higher-order negative terms pull $g(2f^*)$ slightly below zero as well.</p>
<p>The period Sharpe ratio measures excess return per unit standard deviation: $\mathrm{SR}_1 = \mu_1 / \sigma_1$. When $T$ periodic returns are uncorrelated with identical mean and variance, the sum has mean $T\mu_1$ and variance $T\sigma_1^2$, so $\mathrm{SR}_T = \frac{T\mu_1}{\sqrt{T}\sigma_1} = \sqrt{T}\,\mathrm{SR}_1$. Under serial dependence with autocorrelation $\rho_k = \mathrm{Corr}(R_t, R_{t+k})$, the variance of the $T$-period sum becomes:</p>
<p>$$\mathrm{Var}\!\left(\sum_{t=1}^T R_t\right) = T\sigma_1^2 \left[1 + 2\sum_{k=1}^{T-1}\left(1 - \frac{k}{T}\right)\rho_k\right].$$ </p>
<p>Positive autocorrelation makes the bracketed multiplier strictly exceed $1$, so the true multi-period Sharpe ratio is strictly smaller than the naive $\sqrt{T}\,\mathrm{SR}_1$ figure. For a stationary $\mathrm{AR}(1)$ process with $\rho_k = \rho^k$ and $\rho \in (0, 1)$, the large-$T$ scaling factor approaches $\sqrt{(1 - \rho)/(1 + \rho)} < 1$.</p>
<p>Finally, define the running peak $M_t = \max_{0 \le s \le t} W_s$ and the percentage drawdown $D_t = (M_t - W_t)/M_t$. Multiplicative losses require larger percentage gains to recover: after a drawdown $D$, returning to $M_t$ requires a gain of $D / (1 - D)$. A $50\%$ loss demands a $100\%$ gain, and higher variance deepens expected maximum drawdown even when arithmetic expectation stays fixed.</p>`
      },
      definition: {
        html: S`<p><strong>Expected Log-Wealth &amp; Drawdown:</strong> For a strategy returning $R$ per period with admissible leverage fraction $f$ satisfying $1 + fR > 0$ almost surely, the asymptotic compound growth rate is $g(f) = \mathbb{E}[\ln(1 + fR)]$. The growth-optimal fraction $f^*$ maximizes $g(f)$. Drawdown at time $t$ is $D_t = (M_t - W_t)/M_t$, where $M_t = \max_{0 \le s \le t} W_s$.</p>`
      },
      formalDefinitions: [
        {
          term: 'Growth-Optimal (Kelly) Criterion',
          symbol: S`$f^* = \arg\max_{f} \mathbb{E}[\ln(1 + fR)]$`,
          definition: S`On the open domain $\{f : 1 + fR > 0 \text{ a.s.}\}$, $g(f)$ is strictly concave for nondegenerate $R$. For a binary wager paying $+b$ with probability $p$ and $-1$ with probability $q = 1 - p$, the unique maximizer is $f^* = p - q/b$ whenever $pb > q$.`
        },
        {
          term: 'Autocorrelation-Adjusted Sharpe Scaling',
          symbol: S`$\mathrm{SR}_T = \frac{\sqrt{T}\,\mathrm{SR}_1}{\sqrt{1 + 2\sum_{k=1}^{T-1}(1 - k/T)\rho_k}}$`,
          definition: S`The ratio of $T$-period expected excess return to $T$-period standard deviation. It simplifies to $\sqrt{T}\,\mathrm{SR}_1$ precisely when all lag correlations $\rho_k$ cancel in the weighted sum; positive autocorrelation shrinks true $\mathrm{SR}_T$ below the naive $\sqrt{T}$ value.`
        }
      ],
      stuckGuide: {
        html: S`<div class="callout callout-tip"><h4>Check the Sign of Expected Log Growth</h4><p>Whenever a candidate fraction looks attractive because $f\mu > 0$, evaluate $g(f) = \mathbb{E}[\ln(1 + fR)]$ directly (or check whether $f$ exceeds $2f^*$). Positive arithmetic expectation can coexist with ruinous compounding.</p></div><div class="callout callout-warning"><h4>Autocorrelation Check Before Annualizing</h4><p>Verify lag-1 autocorrelation $\rho_1$ before multiplying a monthly or daily Sharpe ratio by $\sqrt{T}$. Smoothed or illiquid return series display $\rho_1 > 0$, which inflates naive annualized Sharpe ratios.</p></div>`
      },
      selfStudyGuide: {
        title: 'Sizing, Scaling, and Drawdown Diagnostics',
        intro: 'Connect single-period probability distributions to long-horizon compounding and multi-period risk ratios.',
        cards: [
          {
            title: 'Core Task',
            content: S`Determine the fraction $f$ that maximizes compound wealth growth, scale periodic Sharpe ratios under the actual serial-correlation structure, and compute required recovery gains after drawdowns.`
          },
          {
            title: 'Method',
            content: S`Differentiate $g(f) = \mathbb{E}[\ln(1 + fR)]$ and solve $g'(f) = 0$. For binary payoffs apply $f^* = p - q/b$. For small continuous returns use $f^* \approx \mu/\sigma^2$. Adjust $\mathrm{SR}_T$ using the variance multiplier $1 + 2\sum_{k=1}^{T-1}(1 - k/T)\rho_k$.`
          },
          {
            title: 'Contrasting/Limiting Case',
            content: S`Compare $f = f^*$ against $f = 2f^*$ in the quadratic model: expected arithmetic return doubles, yet compound log-growth drops from $\frac{1}{2}(\mu/\sigma)^2$ to $0$. Beyond $2f^*$, log-growth turns strictly negative.`
          },
          {
            title: 'When This Method Fails',
            content: S`Closed-form binary Kelly fails when returns have unbounded losses (violating $1 + fR > 0$), time-varying parameters, or estimation error in $\mu$ and $p$. Naive $\sqrt{T}$ Sharpe scaling fails whenever returns exhibit serial correlation or volatility clustering.`
          }
        ]
      },
      universityWalkthrough: {
        title: 'From Concavity to Compound Growth Limits',
        intro: 'Derive the full Kelly threshold and show how serial dependence alters multi-period risk-adjusted return.',
        sections: [
          {
            title: 'Core Argument',
            content: S`Taking logarithms converts terminal wealth $W_T = W_0 \prod_{t=1}^T (1 + fR_t)$ into a sample average of i.i.d. random variables $\frac{1}{T}\sum_{t=1}^T \ln(1 + fR_t)$. Maximizing its expectation maximizes the almost-sure exponential growth rate while penalizing large percentage losses through the steep left slope of $\ln(1 + x)$.`
          },
          {
            title: 'Worked Transfer Chain',
            content: S`Suppose $\mu = 0.04$ and $\sigma = 0.20$ ($\sigma^2 = 0.04$). The quadratic Kelly fraction is $f^* = 0.04 / 0.04 = 1.00$, giving $g(1) \approx 0.02$. Raising allocation to $f = 2.50$ pushes $g(2.50) \approx 0.04(2.5) - 0.5(0.04)(6.25) = 0.10 - 0.125 = -0.025$ per period, turning positive mean return into asymptotic decay.`
          },
          {
            title: 'Check for Understanding',
            content: S`If an $\mathrm{AR}(1)$ monthly series has $\rho = 0.5$, explain why multiplying its monthly Sharpe ratio by $\sqrt{12}$ overstates its annual Sharpe ratio: adjacent monthly shocks reinforce each other, making 12-month variance strictly larger than $12\sigma_1^2$.`
          }
        ]
      },
      examples: [
        {
          title: 'Binary Kelly and Over-Betting Beyond 2f*',
          problem: S`A binary wager wins $+1$ per unit risked with probability $p = 0.6$ and loses $-1$ with probability $q = 0.4$ ($b = 1$). Find $f^*$, then evaluate exact $g(f) = 0.6\ln(1+f) + 0.4\ln(1-f)$ at $f = f^*$, $f = 2f^*$, and $f = 0.5$.`,
          steps: [
            {
              title: 'Compute the binary Kelly fraction',
              content: S`Substitute $p = 0.6$, $q = 0.4$, and $b = 1$ into $f^* = p - q/b$: $f^* = 0.6 - 0.4/1 = 0.20$.`
            },
            {
              title: 'Evaluate log-growth at f = 0.20 and predict f = 0.40',
              content: S`At $f = 0.20$, $g(0.20) = 0.6\ln(1.2) + 0.4\ln(0.8) \approx 0.10939 - 0.08926 = +0.02014$ per trial.`,
              predict: S`Without computing yet, will exact $g(0.40)$ at $f = 2f^*$ be strongly positive, near zero (slightly negative), or equal to $2g(0.20)$?`
            },
            {
              title: 'Compare exact log-growth at $2f^*$ and $2.5f^*$',
              content: S`At $f = 0.40 = 2f^*$, $g(0.40) = 0.6\ln(1.4) + 0.4\ln(0.6) \approx 0.20188 - 0.20433 = -0.00245 < 0$. At $f = 0.50 > 2f^*$, $g(0.50) = 0.6\ln(1.5) + 0.4\ln(0.5) \approx -0.03398 < 0$, even though arithmetic expectation per trial is $0.50(0.20) = +0.10$.`
            }
          ]
        },
        {
          title: 'Positive Autocorrelation Inflates Naive Sharpe Annualization',
          problem: S`A monthly return series has $\mu_1 = 0.01$, $\sigma_1 = 0.02$ (so $\mathrm{SR}_1 = 0.5$), and $\mathrm{AR}(1)$ autocorrelation $\rho_k = (0.5)^k$. Compare naive $\sqrt{12}\,\mathrm{SR}_1$ with the autocorrelation-adjusted 12-month Sharpe ratio.`,
          steps: [
            {
              title: 'Compute the naive i.i.d. annualized Sharpe',
              content: S`Ignoring serial dependence gives $\mathrm{SR}_{12}^{\text{naive}} = 0.5\sqrt{12} = \sqrt{3} \approx 1.732$.`,
              predict: S`When $\rho = +0.5$, will the true 12-month variance be smaller than, equal to, or larger than $12\sigma_1^2$?`
            },
            {
              title: 'Compute the exact variance multiplier',
              content: S`Evaluating $M_{12} = 1 + 2\sum_{k=1}^{11}(1 - k/12)(0.5)^k$ yields $M_{12} \approx 2.667$. Thus 12-month variance is $2.667$ times larger than the i.i.d. assumption.`
            },
            {
              title: 'Compare exact and asymptotic adjusted Sharpe',
              content: S`The true 12-month Sharpe is $1.732 / \sqrt{2.667} \approx 1.061$. The large-$T$ adjustment factor $\sqrt{(1 - 0.5)/(1 + 0.5)} = 1/\sqrt{3} \approx 0.577$ approximates this near $1.000$. Naive scaling inflated the Sharpe ratio by more than $63\%$.`
            }
          ]
        }
      ],
      exercises: [
        {
          difficulty: 'medium',
          question: S`Under the quadratic log-growth approximation $g(f) \approx \mu f - \frac{1}{2}\sigma^2 f^2$ with $\mu > 0$, what happens to asymptotic log-growth when you allocate $f = 2.5f^*$?`,
          options: [
            'Asymptotic log-growth becomes strictly negative despite positive arithmetic expectation.',
            S`Asymptotic log-growth reaches $2.5$ times the optimal Kelly growth rate.`,
            'Asymptotic log-growth remains equal to the full-Kelly growth rate because variance cancels.',
            S`Asymptotic log-growth equals zero exactly for every allocation above $f^*$.`
          ],
          correctIndex: 0,
          hint: S`<p>Substitute $f = 2.5(\mu/\sigma^2)$ into $\mu f - \frac{1}{2}\sigma^2 f^2$ and simplify the coefficient.</p>`,
          correctExplanation: S`Evaluating at $f = 2.5f^*$ gives $g(2.5f^*) = \frac{\mu^2}{\sigma^2}(2.5 - \frac{6.25}{2}) = -0.625\frac{\mu^2}{\sigma^2} < 0$, while arithmetic expectation remains $2.5\frac{\mu^2}{\sigma^2} > 0$.`,
          wrongExplanations: {
            1: S`Growth is concave and peaks at $f^*$; scaling allocation linearly past $f^*$ reduces compound growth.`,
            2: S`Variance grows as $f^2$ while expected return grows as $f$, so variance dominates at high leverage.`,
            3: S`In the quadratic model, $g(f) = 0$ at $f = 2f^*$; allocations strictly above $2f^*$ yield negative log-growth.`
          }
        },
        {
          difficulty: 'medium',
          question: S`A monthly series has positive lag-1 autocorrelation $\rho_1 = 0.4$ (and nonnegative higher-lag correlations). How does the naive annualized Sharpe ratio $\sqrt{12}\,\mathrm{SR}_1$ compare to the true 12-month Sharpe ratio?`,
          options: [
            'Naive scaling matches the true Sharpe because means add linearly.',
            'Naive scaling understates the true Sharpe because autocorrelation reduces 12-month variance.',
            'Naive scaling overstates the true Sharpe because positive autocorrelation increases 12-month variance.',
            'Naive scaling is undefined whenever lag-1 autocorrelation is nonzero.'
          ],
          correctIndex: 2,
          hint: S`<p>Examine the sign of $2\sum_{k=1}^{T-1}(1 - k/T)\rho_k$ in the variance of a sum.</p>`,
          correctExplanation: S`Positive autocorrelation adds positive covariance terms to $\mathrm{Var}(\sum_{t=1}^{12} R_t)$, inflating the denominator of the true Sharpe ratio relative to $\sqrt{12}\sigma_1$.`,
          wrongExplanations: {
            0: S`Means add linearly, yet standard deviation fails to scale as $\sqrt{T}$ when returns are correlated.`,
            1: 'Negative autocorrelation reduces multi-period variance; positive autocorrelation increases it.',
            3: 'The Sharpe ratio remains well-defined whenever multi-period variance is finite and positive.'
          }
        }
      ],
      freeResponse: [
        {
          difficulty: 'easy',
          question: S`A binary wager wins $\$2$ per $\$1$ risked ($b = 2$) with probability $p = 0.5$ and loses $\$1$ with probability $q = 0.5$. Compute the growth-optimal Kelly fraction $f^*$.`,
          accept: [0.25, '1/4'],
          tolerance: 0,
          placeholder: 'Enter a decimal or fraction',
          hint: S`<p>Apply $f^* = p - q/b$ directly using $p = 0.5$, $q = 0.5$, and $b = 2$.</p>`,
          explanation: S`Substituting into the binary Kelly formula gives $f^* = 0.5 - 0.5/2 = 0.25$.`,
          solution: S`$f^* = 0.5 - \frac{0.5}{2} = 0.5 - 0.25 = 0.25$.`
        },
        {
          difficulty: 'easy',
          question: S`A strategy produces i.i.d. daily returns with daily Sharpe ratio $\mathrm{SR}_1 = 0.10$. Assuming $T = 256$ trading days per year, compute the annualized Sharpe ratio.`,
          accept: [1.6, '8/5'],
          tolerance: 0.001,
          placeholder: 'Enter a number',
          hint: S`<p>Under i.i.d. returns, multiply the daily Sharpe ratio by $\sqrt{T}$.</p>`,
          explanation: S`Since $\sqrt{256} = 16$, the annualized Sharpe ratio is $0.10 \times 16 = 1.6$.`,
          solution: S`$\mathrm{SR}_{256} = 0.10\sqrt{256} = 0.10 \times 16 = 1.6$.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium',
          scenario: S`An illiquid strategy reports monthly returns with $\mathrm{SR}_1 = 0.8$ and lag-1 autocorrelation $\rho_1 = 0.6$ due to stale marking. You need an honest annual Sharpe estimate.`,
          options: [
            S`Multiply $0.8$ by $\sqrt{12}$ directly because monthly returns are equally spaced.`,
            'Account for positive serial correlation using the multi-period variance multiplier before scaling.',
            S`Square the monthly Sharpe ratio and multiply by $12$.`,
            'Drop the negative months so the estimated volatility reflects typical conditions.'
          ],
          correctIndex: 1,
          explanation: S`Positive autocorrelation increases the variance of the 12-month sum above $12\sigma_1^2$; incorporating the covariance terms removes the upward bias caused by smoothed pricing.`,
          wrongExplanations: {
            0: S`Equal spacing alone fails to guarantee zero autocorrelation; $\sqrt{12}$ scaling severely inflates smoothed series.`,
            2: 'Sharpe ratio is linear in mean and inverse in standard deviation, so squaring destroys its units and scale.',
            3: 'Deleting loss months fabricates return history and hides true downside risk.'
          }
        }
      ],
      fadedExamples: [
        {
          difficulty: 'easy',
          problem: S`A binary wager has win probability $p = 0.55$, loss probability $q = 0.45$, and win payoff $b = 1.5$ per unit risked. Find the growth-optimal fraction $f^*$.`,
          steps: [
            {
              given: S`Start from the binary Kelly formula: $f^* = p - \frac{q}{b}$ with $p = 0.55$, $q = 0.45$, and $b = 1.5$.`
            },
            {
              prompt: S`Compute the ratio $q / b$:`,
              accept: [0.3, '3/10'],
              tolerance: 0.001,
              explanation: S`$0.45 / 1.5 = 0.30$.`,
              wrongHint: S`Divide $0.45$ by $1.5$ (equivalent to dividing $9$ by $30$).`
            },
            {
              prompt: S`Subtract to obtain the Kelly fraction $f^* = p - q/b$:`,
              accept: [0.25, '1/4'],
              tolerance: 0.001,
              explanation: S`$f^* = 0.55 - 0.30 = 0.25$.`,
              wrongHint: S`Subtract your previous result from $p = 0.55$.`
            }
          ],
          completionMessage: S`The growth-optimal fraction is $25\%$ of wealth per trial.`
        }
      ],
      stepBuilder: [
        {
          difficulty: 'medium',
          question: S`Order the steps to diagnose whether a candidate position size $f$ over-bets in the quadratic log-growth model $g(f) = \mu f - \frac{1}{2}\sigma^2 f^2$.`,
          steps: [
            { content: S`Estimate the period excess mean $\mu$ and variance $\sigma^2$ in matching time units.` },
            { content: S`Differentiate $g(f)$ with respect to $f$ and set $\mu - \sigma^2 f = 0$ to find $f^* = \mu / \sigma^2$.` },
            { content: S`Check the second derivative $g''(f) = -\sigma^2 < 0$ to confirm $f^*$ is the unique maximum.` },
            { content: S`Compare the proposed size $f$ against $2f^*$; any $f > 2f^*$ delivers negative asymptotic log-growth.` }
          ],
          explanation: S`Estimating parameters, locating the unique concave maximum, and checking the $2f^*$ boundary prevents confusing positive arithmetic expectation with compound wealth growth.`
        }
      ],
      flashCards: [
        {
          type: 'define',
          front: 'What is the binary Kelly fraction f*?',
          back: 'For a wager paying $+b$ with probability $p$ and $-1$ with probability $q = 1 - p$, $f^* = p - \\frac{q}{b}$ maximizes expected logarithmic wealth $E[\\ln(1 + fR)]$.'
        },
        {
          type: 'why',
          front: 'Why can wagering above $2f^*$ destroy wealth even when expected profit per bet is positive?',
          back: 'Compounding depends on $E[\\ln(1 + fR)]$, where variance deducts approximately $\\frac{1}{2}\\sigma^2 f^2$ from $\\mu f$; past $2f^*$, the variance drag exceeds the linear return gain.'
        },
        {
          type: 'how',
          front: 'How does positive autocorrelation distort naive $\\sqrt{T}$ Sharpe annualization?',
          back: 'Positive lag covariances push multi-period variance above $T \\cdot \\sigma^2$, so dividing by $\\sqrt{T} \\cdot \\sigma$ understates true volatility and overstates the Sharpe ratio.'
        }
      ],
      cliffhanger: {
        question: 'Once you size a single return stream safely, how do you measure hidden shared risks when dozens of positions move together?',
        targetModuleId: 'quant-ml-risk',
        targetTopicId: 'factor-models-risk-decomposition',
        label: 'Continue to Factor Models and Risk Decomposition'
      }
    },

    /* ============================================================
       TOPIC 2: factor-models-risk-decomposition
       ============================================================ */
    {
      id: 'factor-models-risk-decomposition',
      title: 'Factor Models, Cross-Sectional Risk, and Orthogonality',
      description: 'Decompose portfolio variance into systematic and idiosyncratic components, distinguish zero beta from zero risk, and diagnose correlation spikes and multicollinearity.',
      foundationRefs: [
        {
          moduleId: 'precalculus',
          topicId: 'systems-matrices',
          note: 'Matrix covariance forms and linear combinations govern multi-factor portfolio risk.'
        },
        {
          moduleId: 'probability-statistics',
          topicId: 'correlation-regression',
          note: 'Linear regression defines factor loadings, residual orthogonality, and R-squared.'
        },
        {
          moduleId: 'landau-math',
          topicId: 'eigenmodes',
          note: 'Eigenvalues and eigenvectors of the covariance matrix identify principal risk modes and near-collinearity.'
        }
      ],
      hook: {
        html: S`<div class="callout callout-puzzle"><h4>Puzzle: Zero Beta, Double-Digit Volatility</h4><p>A portfolio manager offsets every dollar of long equity exposure with an equal-beta short index future so that market beta equals exactly $\beta_p = 0$. During an earnings week, the portfolio still swings by $12\%$ annualized volatility. Eliminating sensitivity to one factor cancels one variance term while leaving residual and unmodeled factor variance intact.</p></div>`
      },
      whyExists: {
        html: S`<p><strong>Scope Disclaimer:</strong> These lessons cover mathematical modeling concepts for educational study and do not constitute investment advice, trading guidance, or portfolio recommendations.</p><p>Holding $N$ assets directly requires estimating $\frac{N(N+1)}{2}$ pairwise variances and covariances, a matrix that becomes statistically noisy when $N$ grows large. Factor models compress cross-sectional comovement into a low-dimensional linear structure, separating common systematic drivers from asset-specific noise. That decomposition clarifies what hedging removes, what survives a market-neutral constraint, and why calm-regime diversification fails when factor correlations spike.</p>`
      },
      concept: {
        html: S`<p>In a single-factor linear model, the excess return of asset $i$ decomposes as:</p>
<p>$$R_i = \alpha_i + \beta_i F_m + \varepsilon_i, \qquad \mathbb{E}[\varepsilon_i] = 0,\quad \mathrm{Cov}(F_m, \varepsilon_i) = 0.$$ </p>
<p>Here $F_m$ is the common market factor with variance $\sigma_m^2$, $\beta_i = \mathrm{Cov}(R_i, F_m)/\sigma_m^2$ measures systematic sensitivity, and $\varepsilon_i$ is the idiosyncratic residual with variance $\sigma_{\varepsilon, i}^2$. Orthogonality between $F_m$ and $\varepsilon_i$ eliminates the cross-term, yielding the exact additive variance decomposition:</p>
<p>$$\sigma_i^2 = \underbrace{\beta_i^2 \sigma_m^2}_{\text{systematic variance}} + \underbrace{\sigma_{\varepsilon, i}^2}_{\text{idiosyncratic variance}}.$$ </p>
<p>The fraction of total variance explained by the factor equals $R^2 = \beta_i^2 \sigma_m^2 / \sigma_i^2$. Setting portfolio beta to zero ($\beta_p = \sum_i w_i \beta_i = 0$) makes the portfolio <em>market-neutral</em> with respect to $F_m$: its systematic variance $\beta_p^2 \sigma_m^2$ drops to zero. Market neutrality differs strictly from zero variance because $\mathrm{Var}(R_p) = \sigma_{\varepsilon, p}^2$ persists, including any omitted common factors absorbed into $\varepsilon_i$.</p>
<p>For $K$ common factors $\mathbf{F} = (F_1, \dots, F_K)^\top$ with factor covariance matrix $\boldsymbol{\Sigma}_F$ and portfolio factor-exposure vector $\mathbf{b}_p = \mathbf{B}^\top \mathbf{w}$, total portfolio variance takes the quadratic matrix form:</p>
<p>$$\mathrm{Var}(R_p) = \mathbf{b}_p^\top \boldsymbol{\Sigma}_F \mathbf{b}_p + \sigma_{\varepsilon, p}^2.$$ </p>
<p>For two factors with exposures $b_1, b_2$, standard deviations $\sigma_1, \sigma_2$, and correlation $\rho_{12}$, the systematic variance equals $b_1^2 \sigma_1^2 + b_2^2 \sigma_2^2 + 2 b_1 b_2 \rho_{12} \sigma_1 \sigma_2$. During calm periods where $\rho_{12} \approx 0$, the cross-term vanishes and exposures appear orthogonal. During stress regimes, correlations across supposedly distinct style factors spike sharply toward $\pm 1$, multiplying portfolio variance through the cross-term even if individual factor volatilities stay unchanged.</p>
<p>Cross-sectional estimation faces a parallel geometric hazard: multicollinearity across value, momentum, and volatility factor columns in the design matrix $\mathbf{X}$. Ordinary least squares computes $\hat{\boldsymbol{\beta}} = (\mathbf{X}^\top \mathbf{X})^{-1}\mathbf{X}^\top \mathbf{y}$ with sampling covariance $\mathrm{Cov}(\hat{\boldsymbol{\beta}}) = \sigma_\varepsilon^2 (\mathbf{X}^\top \mathbf{X})^{-1}$. When factor exposures are strongly correlated, the smallest eigenvalue $\lambda_{\min}$ of $\mathbf{X}^\top \mathbf{X}$ approaches zero. Since $(\mathbf{X}^\top \mathbf{X})^{-1}$ carries eigenvalue $1 / \lambda_{\min}$, tiny data perturbations cause large, offsetting swings in estimated factor premia and unstable risk attributions.</p>`
      },
      definition: {
        html: S`<p><strong>Factor Variance Decomposition:</strong> For a linear factor model $\mathbf{R} = \boldsymbol{\alpha} + \mathbf{B}\mathbf{F} + \boldsymbol{\varepsilon}$ with $\mathrm{Cov}(\mathbf{F}, \boldsymbol{\varepsilon}) = \mathbf{0}$, a portfolio with weights $\mathbf{w}$ and exposure vector $\mathbf{b}_p = \mathbf{B}^\top \mathbf{w}$ has variance $\mathbf{b}_p^\top \boldsymbol{\Sigma}_F \mathbf{b}_p + \mathbf{w}^\top \boldsymbol{\Sigma}_\varepsilon \mathbf{w}$. A portfolio is $F_k$-neutral when component $b_{p,k} = 0$.</p>`
      },
      formalDefinitions: [
        {
          term: 'Orthogonal Variance Decomposition',
          symbol: S`$\sigma_i^2 = \beta_i^2 \sigma_m^2 + \sigma_{\varepsilon, i}^2$`,
          definition: S`Because $\mathrm{Cov}(F_m, \varepsilon_i) = 0$, total asset variance splits additively into systematic risk driven by the common factor and idiosyncratic risk unique to the residual.`
        },
        {
          term: 'Estimation Variance Under Multicollinearity',
          symbol: S`$\mathrm{Cov}(\hat{\boldsymbol{\beta}}) = \sigma_\varepsilon^2 (\mathbf{X}^\top \mathbf{X})^{-1}$`,
          definition: S`In cross-sectional regressions with homoskedastic uncorrelated residuals, parameter variance scales with the inverse eigenvalues of $\mathbf{X}^\top \mathbf{X}$. Near-collinear value, momentum, or volatility factors create tiny eigenvalues that destabilize factor loading estimates.`
        }
      ],
      stuckGuide: {
        html: S`<div class="callout callout-tip"><h4>Variance Adds, Volatility Does Not</h4><p>Always combine orthogonal risk sources by summing squared standard deviations (variances) and taking a square root at the very end. Adding $\sigma_m$ and $\sigma_\varepsilon$ directly ignores orthogonality and overstates risk.</p></div><div class="callout callout-warning"><h4>Stress-Test the Off-Diagonal Entries</h4><p>Check portfolio variance with off-diagonal factor correlations shifted toward $\pm 0.8$, rather than trusting historical calm-period correlations near zero. Eigenvalue ratios reveal hidden collinearity before a crisis arrives.</p></div>`
      },
      selfStudyGuide: {
        title: 'Decomposing and Stress-Testing Cross-Sectional Risk',
        intro: 'Use linear algebra and regression orthogonality to separate hedgeable exposure from surviving risk.',
        cards: [
          {
            title: 'Core Task',
            content: S`Split total return variance into systematic and residual parts, evaluate multi-factor portfolio variance under changing correlations, and diagnose unstable factor estimates caused by collinear regressors.`
          },
          {
            title: 'Method',
            content: S`Compute $\beta_i^2 \sigma_m^2$ and $\sigma_{\varepsilon, i}^2$ for single-factor assets, or evaluate $\mathbf{b}_p^\top \boldsymbol{\Sigma}_F \mathbf{b}_p + \sigma_{\varepsilon, p}^2$ in matrix form. Inspect eigenvalues of $\mathbf{X}^\top \mathbf{X}$ to flag multicollinearity.`
          },
          {
            title: 'Contrasting/Limiting Case',
            content: S`A market-neutral portfolio ($\beta_p = 0$) cancels $\beta_p^2 \sigma_m^2$ completely. Unlike a zero-variance riskless asset, it retains full idiosyncratic variance $\sigma_{\varepsilon, p}^2$ and any unmodeled factor loadings.`
          },
          {
            title: 'When This Method Fails',
            content: S`Static linear factor models fail during liquidity crises when factor loadings jump, correlations spike toward $1$, residuals become cross-sectionally correlated across crowded trades, or value/momentum/volatility regressors become nearly collinear.`
          }
        ]
      },
      universityWalkthrough: {
        title: 'Covariance Geometry and Factor Orthogonality',
        intro: 'Trace variance inflation from scalar single-factor hedging to matrix quadratic forms.',
        sections: [
          {
            title: 'Core Argument',
            content: S`Variance is a symmetric positive-semidefinite quadratic form $\mathbf{v}^\top \boldsymbol{\Sigma}\mathbf{v}$. Diagonal entries measure standalone risk, while off-diagonal covariances determine whether combining exposures diversifies or compounds losses.`
          },
          {
            title: 'Worked Transfer Chain',
            content: S`For $\mathbf{b}_p = (1, 1)^\top$ with $\sigma_1 = \sigma_2 = 0.10$, switching $\rho_{12}$ from $0$ to $0.8$ changes $\mathbf{b}_p^\top \boldsymbol{\Sigma}_F \mathbf{b}_p$ from $0.020$ to $0.036$, an $80\%$ jump in variance without changing either standalone factor volatility.`
          },
          {
            title: 'Check for Understanding',
            content: S`If value and volatility exposures have correlation $0.98$ across a stock universe, explain why regression coefficients on the two factors can flip sign between adjacent months while their sum remains nearly unchanged.`
          }
        ]
      },
      examples: [
        {
          title: 'Single-Factor Variance Decomposition and Market Neutrality',
          problem: S`An asset satisfies $R_i = \alpha_i + 1.5 F_m + \varepsilon_i$ with $\mathrm{Cov}(F_m, \varepsilon_i) = 0$, market volatility $\sigma_m = 0.20$, and idiosyncratic volatility $\sigma_\varepsilon = 0.10$. Find total variance and the systematic share $R^2$, then determine variance if market beta is hedged to zero.`,
          steps: [
            {
              title: 'Compute systematic and idiosyncratic variances',
              content: S`Market variance is $\sigma_m^2 = 0.20^2 = 0.04$. Systematic variance equals $\beta^2 \sigma_m^2 = 1.5^2(0.04) = 0.09$. Idiosyncratic variance equals $\sigma_\varepsilon^2 = 0.10^2 = 0.01$.`
            },
            {
              title: 'Combine using orthogonality',
              content: S`Because $\mathrm{Cov}(F_m, \varepsilon_i) = 0$, total variance is $\sigma_i^2 = 0.09 + 0.01 = 0.10$. The systematic fraction is $R^2 = 0.09 / 0.10 = 90\%$.`,
              predict: S`If you add a market future hedge to set portfolio beta equal to $0$, does total portfolio variance drop to $0$ or to another specific number?`
            },
            {
              title: 'Evaluate the market-neutral portfolio',
              content: S`Setting $\beta_p = 0$ removes the $0.09$ systematic term only. The residual variance $\sigma_\varepsilon^2 = 0.01$ ($\sigma_p = 10\%$ volatility) remains untouched.`
            }
          ]
        },
        {
          title: 'Stress-Regime Factor Correlation Spike',
          problem: S`A portfolio carries equal exposures $b_1 = b_2 = 1$ to two factors with $\sigma_1 = \sigma_2 = 0.10$ and negligible residual risk. Compare portfolio variance and volatility in a calm regime ($\rho_{12} = 0$) versus a stress regime ($\rho_{12} = 0.8$).`,
          steps: [
            {
              title: 'Evaluate calm-regime variance',
              content: S`With $\rho_{12} = 0$, $\sigma_p^2 = 0.01 + 0.01 + 0 = 0.02$, so volatility is $\sigma_p = \sqrt{0.02} \approx 14.14\%$.`,
              predict: S`When $\rho_{12}$ jumps from $0$ to $0.8$ with standalone volatilities unchanged, how much larger does variance become: $+20\%$, $+40\%$, or $+80\%$?`
            },
            {
              title: 'Add the stress-regime cross-term',
              content: S`The covariance term equals $2 b_1 b_2 \rho_{12} \sigma_1 \sigma_2 = 2(1)(1)(0.8)(0.01) = 0.016$. Total stress variance becomes $0.02 + 0.016 = 0.036$, an $80\%$ increase.`
            },
            {
              title: 'Convert to volatility',
              content: S`Stress volatility rises to $\sqrt{0.036} \approx 18.97\%$, about $34.2\%$ higher than calm-regime volatility despite zero change in either factor's standalone volatility.`
            }
          ]
        }
      ],
      exercises: [
        {
          difficulty: 'medium',
          question: S`A portfolio is constructed with exact zero market beta ($\beta_p = 0$) in a single-factor model where idiosyncratic variance is $\sigma_{\varepsilon, p}^2 > 0$. Which statement holds?`,
          options: [
            'The portfolio is guaranteed to have zero variance because systematic exposure vanished.',
            'Systematic variance is zero, while idiosyncratic variance and any omitted factor risks still produce nonzero return variance.',
            'The portfolio return is deterministically equal to its historical sample alpha each period.',
            'Market-neutrality forces all pairwise correlations among constituent stocks to equal zero.'
          ],
          correctIndex: 1,
          hint: S`<p>Substitute $\beta_p = 0$ into $\sigma_p^2 = \beta_p^2 \sigma_m^2 + \sigma_{\varepsilon, p}^2$.</p>`,
          correctExplanation: S`Zero beta eliminates the $\beta_p^2 \sigma_m^2$ term only; $\sigma_{\varepsilon, p}^2$ remains active, along with any unmodeled common risk factors.`,
          wrongExplanations: {
            0: 'Zero variance requires both zero systematic risk and zero residual risk.',
            2: 'Sample alpha is an estimated expectation; realized residuals fluctuate randomly around zero.',
            3: 'Portfolio beta equals a weighted sum of betas; individual stocks remain correlated with each other and the market.'
          }
        },
        {
          difficulty: 'medium',
          question: S`In a cross-sectional regression of returns on value, momentum, and volatility exposures, two factors become nearly collinear ($\rho \to 0.99$). What happens to ordinary least squares factor-loading estimates $\hat{\boldsymbol{\beta}}$?`,
          options: [
            'Their sampling variances collapse to zero because the factors share extra information.',
            S`The matrix $\mathbf{X}^\top \mathbf{X}$ becomes ill-conditioned with a tiny eigenvalue, inflating $\mathrm{Var}(\hat{\boldsymbol{\beta}})$ and destabilizing individual loadings.`,
            S`Estimated residuals lose orthogonality to the column space of $\mathbf{X}$.`,
            'The total portfolio variance drops strictly to the idiosyncratic baseline.'
          ],
          correctIndex: 1,
          hint: S`<p>Inspect the eigenvalues of $(\mathbf{X}^\top \mathbf{X})^{-1}$ when two columns of $\mathbf{X}$ are almost linearly dependent.</p>`,
          correctExplanation: S`Near-collinearity drives the smallest eigenvalue of $\mathbf{X}^\top \mathbf{X}$ toward zero, so its reciprocal blows up $\sigma_\varepsilon^2 (\mathbf{X}^\top \mathbf{X})^{-1}$ and causes large offsetting swings in estimated coefficients.`,
          wrongExplanations: {
            0: 'Redundant predictors reduce independent information per coefficient, increasing estimation variance.',
            2: S`Algebraic OLS normal equations still keep residuals orthogonal to the span of $\mathbf{X}$.`,
            3: 'Multicollinearity affects attribution stability, leaving realized portfolio variance unchanged.'
          }
        }
      ],
      freeResponse: [
        {
          difficulty: 'easy',
          question: S`An asset has single-factor loading $\beta = 0.8$, market volatility $\sigma_m = 0.25$, and idiosyncratic volatility $\sigma_\varepsilon = 0.15$, with $\mathrm{Cov}(F_m, \varepsilon) = 0$. Compute the total return variance $\sigma^2$.`,
          accept: [0.0625, '1/16'],
          tolerance: 0.0001,
          placeholder: 'Enter a decimal or fraction',
          hint: S`<p>Compute $\beta^2 \sigma_m^2 + \sigma_\varepsilon^2$ using $\sigma_m^2 = 0.0625$ and $\sigma_\varepsilon^2 = 0.0225$.</p>`,
          explanation: S`Systematic variance is $0.64(0.0625) = 0.04$, and idiosyncratic variance is $0.0225$. Their sum is $0.0625$.`,
          solution: S`$\sigma^2 = 0.8^2(0.25^2) + 0.15^2 = 0.04 + 0.0225 = 0.0625$.`
        },
        {
          difficulty: 'medium',
          question: S`A two-factor portfolio has exposures $b_1 = 1$, $b_2 = 1$, factor volatilities $\sigma_1 = 0.20$, $\sigma_2 = 0.20$, correlation $\rho_{12} = 0.5$, and zero residual risk. Compute the total portfolio variance.`,
          accept: [0.12, '3/25'],
          tolerance: 0.0001,
          placeholder: 'Enter a decimal or fraction',
          hint: S`<p>Include the covariance cross-term $2 b_1 b_2 \rho_{12} \sigma_1 \sigma_2$ alongside the two diagonal variance terms.</p>`,
          explanation: S`Diagonal terms contribute $0.04 + 0.04 = 0.08$, and the cross-term adds $2(1)(1)(0.5)(0.04) = 0.04$, giving $0.12$.`,
          solution: S`$\sigma_p^2 = 0.04 + 0.04 + 2(0.5)(0.20)(0.20) = 0.08 + 0.04 = 0.12$.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium',
          scenario: S`A multi-factor portfolio appears diversified with low volatility in a quiet sample where value and momentum factors show $\rho = -0.1$. Before deploying capital, you need to assess crash-regime risk.`,
          options: [
            'Report only the historical calm-regime standard deviation because sample estimates are unbiased.',
            S`Recompute $\mathbf{b}_p^\top \boldsymbol{\Sigma}_F \mathbf{b}_p$ with elevated stress correlations and inspect the condition number of factor exposures.`,
            S`Force all factor betas to zero by dividing weights by $\sqrt{K}$.`,
            'Drop one factor from the model so the off-diagonal covariance term disappears algebraically.'
          ],
          correctIndex: 1,
          explanation: S`Stress-testing the off-diagonal entries of $\boldsymbol{\Sigma}_F$ directly measures how correlation spikes amplify portfolio variance, while checking conditioning detects unstable collinear bets.`,
          wrongExplanations: {
            0: 'Unbiased calm-regime estimates fail to reflect nonlinear correlation shifts during market stress.',
            2: S`Scaling weights by $1/\sqrt{K}$ reduces magnitude without neutralizing factor exposures.`,
            3: 'Omitting a factor from the risk report hides its exposure instead of removing it from realized returns.'
          }
        }
      ],
      fadedExamples: [
        {
          difficulty: 'easy',
          problem: S`A single-factor portfolio has $\beta = 1.2$, market standard deviation $\sigma_m = 0.10$, and idiosyncratic variance $\sigma_\varepsilon^2 = 0.0056$. Find total portfolio variance $\sigma_p^2$.`,
          steps: [
            {
              given: S`With $\mathrm{Cov}(F_m, \varepsilon) = 0$, total variance equals $\beta^2 \sigma_m^2 + \sigma_\varepsilon^2$, where $\sigma_m^2 = 0.01$.`
            },
            {
              prompt: S`Compute the systematic variance $\beta^2 \sigma_m^2$:`,
              accept: [0.0144],
              tolerance: 0.0001,
              explanation: S`$1.2^2 \times 0.01 = 1.44 \times 0.01 = 0.0144$.`,
              wrongHint: S`Square $1.2$ to get $1.44$, then multiply by $0.01$.`
            },
            {
              prompt: S`Add the idiosyncratic variance $0.0056$ to obtain total variance:`,
              accept: [0.02, '1/50'],
              tolerance: 0.0001,
              explanation: S`$0.0144 + 0.0056 = 0.02$.`,
              wrongHint: S`Add $0.0144$ and $0.0056$ directly.`
            }
          ],
          completionMessage: S`Systematic risk contributes $72\%$ of the total variance $0.02$.`
        }
      ],
      stepBuilder: [
        {
          difficulty: 'medium',
          question: S`Arrange the steps to evaluate whether a two-factor hedged portfolio stays low-risk during a correlation spike.`,
          steps: [
            { content: S`Compute the net portfolio exposure vector $\mathbf{b}_p = (b_1, b_2)^\top$ from asset weights and loadings.` },
            { content: S`Specify both the calm-regime and stress-regime factor covariance matrices $\boldsymbol{\Sigma}_F$.` },
            { content: S`Evaluate $\mathbf{b}_p^\top \boldsymbol{\Sigma}_F \mathbf{b}_p + \sigma_{\varepsilon, p}^2$ under each matrix, keeping the cross-term $2 b_1 b_2 \rho_{12} \sigma_1 \sigma_2$.` },
            { content: S`Compare variance ratios and inspect residual variance to verify that non-zero risk remains even when one exposure is neutralized.` }
          ],
          explanation: S`Evaluating the full quadratic form across distinct correlation regimes exposes cross-term risk amplification and confirms remaining idiosyncratic exposure.`
        }
      ],
      flashCards: [
        {
          type: 'define',
          front: 'What is the difference between a market-neutral portfolio and a zero-variance portfolio?',
          back: 'Market neutrality sets $\\beta_p = 0$, eliminating systematic factor variance $\\beta_p^2 \\sigma_m^2$, while idiosyncratic variance $\\sigma_\\varepsilon^2$ and unmodeled factor risks remain positive.'
        },
        {
          type: 'why',
          front: 'Why does multicollinearity across style factors destabilize regression estimates?',
          back: 'Near-linear dependence produces a tiny eigenvalue in $X^T X$; inverting $X^T X$ magnifies estimation variance $\\sigma_\\varepsilon^2 (X^T X)^{-1}$ and causes unstable offsetting coefficients.'
        },
        {
          type: 'how',
          front: 'How does a stress-regime correlation spike inflate a two-factor portfolio variance?',
          back: 'It enlarges the off-diagonal cross-term $2 b_1 b_2 \\rho_{12} \\sigma_1 \\sigma_2$ inside $b_p^T \\Sigma_F b_p$ even when standalone factor volatilities stay constant.'
        }
      ],
      cliffhanger: {
        question: 'Even with zero-beta hedges and clean covariance estimates, what happens to theoretical alpha the moment real orders hit a finite order book?',
        targetModuleId: 'quant-ml-risk',
        targetTopicId: 'microstructure-execution-impact',
        label: 'Continue to Order Books and Market Impact Scaling'
      }
    },

    /* ============================================================
       TOPIC 3: microstructure-execution-impact
       ============================================================ */
    {
      id: 'microstructure-execution-impact',
      title: 'Order Books, Spread Costs, and Market Impact Scaling',
      description: 'Model spread crossing, square-root market impact, timing-risk tradeoffs, and nonlinear capacity limits.',
      foundationRefs: [
        {
          moduleId: 'mathematical-meaning',
          topicId: 'rates-ratios-and-scaling',
          note: 'Scaling laws reveal how execution drag rises faster than linear order size.'
        },
        {
          moduleId: 'calculus-1',
          topicId: 'derivatives',
          note: 'Minimizing total implementation cost balances marginal impact against marginal timing risk.'
        },
        {
          moduleId: 'quant-stochastic',
          topicId: 'applied-convex-optimization',
          note: 'Convex cost objectives select an optimal execution horizon and participation rate.'
        }
      ],
      hook: {
        html: S`<div class="callout callout-puzzle"><h4>Puzzle: Profitable at $1\times$, Losing at $10\times$</h4><p>A trading rule earns $+50$ basis points gross per round-trip trade and nets $+26$ basis points after spreads and impact at initial capital. Scaling capital up by a factor of $10$ multiplies dollar trading volume by $10$, yet net expected return drops to $-17.25$ basis points per trade. Square-root market impact grows with $\sqrt{Q/V}$ and imposes a hard nonlinear capacity ceiling.</p></div>`
      },
      whyExists: {
        html: S`<p><strong>Scope Disclaimer:</strong> These lessons cover mathematical modeling concepts for educational study and do not constitute investment advice, trading guidance, or portfolio recommendations.</p><p>Paper backtests frequently assume instant, frictionless fills at the midpoint price $P_{\text{mid}} = (P_{\text{bid}} + P_{\text{ask}})/2$. Live limit order books charge a half-spread to cross each side, exhibit latency-driven adverse selection, and move against large orders as liquidity is consumed. Without an explicit execution-cost model, strategies with strong gross signals appear infinitely scalable when in reality net profit collapses at moderate capital levels.</p>`
      },
      concept: {
        html: S`<p>Let $P_{\text{bid}} < P_{\text{ask}}$ be the best bid and ask quotes, with midpoint $P_{\text{mid}} = (P_{\text{bid}} + P_{\text{ask}})/2$. The quoted spread is $S = P_{\text{ask}} - P_{\text{bid}}$ and the half-spread is $s = S/2$. A market buy executes at $P_{\text{ask}} = P_{\text{mid}} + s$ and a market sell executes at $P_{\text{bid}} = P_{\text{mid}} - s$, so one round-trip pays two half-spreads, equal to the relative full spread $S / P_{\text{mid}} = 2 s_{\text{rel}}$.</p>
<p>Beyond top-of-book quotes, consuming deeper liquidity pushes the average fill price adversely. Empirical microstructure models approximate the one-way fractional execution cost per dollar traded by a spread term plus a square-root market impact law:</p>
<p>$$c_{\text{1-way}}(Q) = s_{\text{rel}} + \eta \sigma \sqrt{\frac{Q}{V}},$$ </p>
<p>where $Q$ is order size, $V$ is typical daily volume (same units as $Q$), $\sigma$ is daily return volatility, and $\eta > 0$ is a dimensionless impact constant. Total dollar execution cost for a one-way order of size $Q$ therefore grows superlinearly as $Q \cdot c_{\text{1-way}}(Q) = s_{\text{rel}} Q + \eta \sigma Q^{3/2} V^{-1/2}$. Assuming symmetric entry and exit, round-trip fractional cost doubles to $2 s_{\text{rel}} + 2\eta\sigma\sqrt{Q/V}$.</p>
<p>Splitting a large parent order across a trading horizon $\tau > 0$ creates a fundamental optimization tradeoff between temporary market impact and timing risk. Executing faster (small $\tau$) concentrates liquidity demand and drives impact up roughly as $\gamma Q / \tau$, while executing slower (large $\tau$) exposes the remaining unexecuted inventory to price variance proportional to $\sigma^2 \tau$. A stylized mean-variance execution objective minimizes:</p>
<p>$$J(\tau) = \frac{\gamma Q}{\tau} + \lambda \sigma^2 \tau, \qquad \gamma, \lambda > 0.$$ </p>
<p>Setting $J'(\tau) = -\gamma Q / \tau^2 + \lambda \sigma^2 = 0$ yields the optimal horizon $\tau^* = \sqrt{\gamma Q / (\lambda \sigma^2)}$: larger orders trade more patiently, while higher volatility or higher risk aversion compresses the horizon.</p>
<p>Mid-price backtests fail in two systematic ways. First, assuming fills at $P_{\text{mid}}$ omits the guaranteed round-trip spread $2s_{\text{rel}}$. Second, resting passive limit orders at the bid or ask exposes the trader to <em>adverse selection</em> and latency: fills occur disproportionately when informed order flow pushes the price through the quote, leaving losing trades filled and winning trades missed.</p>
<p>Finally, scaling capital by a factor $k$ (so $Q \to kQ$) leaves relative spread unchanged while multiplying square-root impact by $\sqrt{k}$. A $10\times$ capital increase multiplies impact cost by $\sqrt{10} \approx 3.162$. Capacity is reached when total round-trip cost equals gross alpha, turning net marginal return negative beyond that ceiling.</p>`
      },
      definition: {
        html: S`<p><strong>Square-Root Implementation Cost:</strong> For an order of size $Q$ executed in a market with daily volume $V$, daily volatility $\sigma$, relative half-spread $s_{\text{rel}}$, and impact coefficient $\eta > 0$, one-way fractional cost is $c_{\text{1-way}}(Q) = s_{\text{rel}} + \eta \sigma \sqrt{Q/V}$. Round-trip cost for identical entry and exit is $2c_{\text{1-way}}(Q)$.</p>`
      },
      formalDefinitions: [
        {
          term: 'Round-Trip Spread & Impact Cost',
          symbol: S`$c_{\text{RT}}(Q) = 2s_{\text{rel}} + 2\eta\sigma\sqrt{Q/V}$`,
          definition: S`Entering at the ask and exiting at the bid pays two relative half-spreads $2s_{\text{rel}} = (P_{\text{ask}} - P_{\text{bid}})/P_{\text{mid}}$, plus concave square-root price impact on both legs.`
        },
        {
          term: 'Impact–Timing Risk Objective',
          symbol: S`$J(\tau) = \gamma Q/\tau + \lambda\sigma^2\tau,\quad \tau^* = \sqrt{\gamma Q/(\lambda\sigma^2)}$`,
          definition: S`A convex objective in execution duration $\tau > 0$ balancing temporary liquidity impact against variance of unexecuted inventory. Second derivative $J''(\tau) = 2\gamma Q/\tau^3 > 0$ certifies a unique global minimum.`
        }
      ],
      stuckGuide: {
        html: S`<div class="callout callout-tip"><h4>Label One-Way vs. Round-Trip Explicitly</h4><p>State every cost in basis points ($1\text{ bp} = 0.01\% = 0.0001$) and explicitly mark whether the figure represents a single leg (one-way) or a complete entry-and-exit cycle (round-trip).</p></div><div class="callout callout-warning"><h4>Scale Impact Alongside Spread</h4><p>Fixed relative spread costs remain constant when capital grows $k\times$, whereas square-root impact scales by $\sqrt{k}$. Forgetting the $\sqrt{k}$ factor hides the strategy's capacity ceiling.</p></div>`
      },
      selfStudyGuide: {
        title: 'Execution Friction and Capacity Analysis',
        intro: 'Convert paper gross returns into realistic net returns across order sizes and horizons.',
        cards: [
          {
            title: 'Core Task',
            content: S`Compute round-trip spread and square-root impact costs, choose an optimal execution horizon $\tau^*$, and solve for the capital ceiling where net alpha drops to zero.`
          },
          {
            title: 'Method',
            content: S`Evaluate $s_{\text{rel}} = (P_{\text{ask}} - P_{\text{bid}})/(2P_{\text{mid}})$, add $\eta\sigma\sqrt{Q/V}$ for one-way cost, double for round-trip, and differentiate $J(\tau) = \gamma Q/\tau + \lambda\sigma^2\tau$ to balance impact against timing risk.`
          },
          {
            title: 'Contrasting/Limiting Case',
            content: S`Compare a tiny order ($Q/V \to 0$) where spread dominates against a large institutional order ($Q \to 10Q$) where impact multiplies by $\sqrt{10} \approx 3.162$ and dominates total cost.`
          },
          {
            title: 'When This Method Fails',
            content: S`The square-root law breaks down when orders exceed typical daily volume ($Q/V \gg 1$), during sudden liquidity droughts when spreads widen nonlinearly, or when predatory flow detects deterministic slicing schedules.`
          }
        ]
      },
      universityWalkthrough: {
        title: 'Convex Execution Scheduling and Superlinear Cost',
        intro: S`Connect dollar cost scaling $Q^{3/2}$ to optimal horizon selection and strategy capacity.`,
        sections: [
          {
            title: 'Core Argument',
            content: S`Even though per-dollar impact $\sqrt{Q/V}$ is concave in $Q$, total dollar cost $Q\sqrt{Q/V} = Q^{3/2}/\sqrt{V}$ is strictly convex in $Q$. Net dollar profit $\alpha Q - c_{\text{RT}}(Q)Q$ therefore bends downward and reaches a finite peak before turning negative.`
          },
          {
            title: 'Worked Transfer Chain',
            content: S`If gross round-trip alpha is $50\text{ bps}$, round-trip spread is $4\text{ bps}$, and base round-trip impact is $20\text{ bps}$, net alpha is $+26\text{ bps}$. At $10\times$ capital, impact reaches $20\sqrt{10} \approx 63.25\text{ bps}$, yielding net alpha $50 - 4 - 63.25 = -17.25\text{ bps}$.`
          },
          {
            title: 'Check for Understanding',
            content: S`Verify why $\tau^* = \sqrt{\gamma Q / (\lambda\sigma^2)}$ increases when $Q$ grows and decreases when $\sigma$ increases: larger orders need more time to absorb impact, whereas higher volatility penalizes waiting.`
          }
        ]
      },
      examples: [
        {
          title: 'Total Round-Trip Execution Cost Decomposition',
          problem: S`An asset has relative half-spread $s_{\text{rel}} = 0.0002$ ($2\text{ bps}$), daily volatility $\sigma = 0.02$ ($200\text{ bps}$), impact constant $\eta = 1$, and order participation $Q/V = 0.01$ ($1\%$ of daily volume). Calculate both one-way and round-trip fractional cost in basis points.`,
          steps: [
            {
              title: 'Evaluate the square-root impact leg',
              content: S`One-way impact is $\eta\sigma\sqrt{Q/V} = 1 \times 0.02 \times \sqrt{0.01} = 0.02 \times 0.1 = 0.0020 = 20\text{ bps}$.`
            },
            {
              title: 'Add the one-way half-spread and predict round-trip cost',
              content: S`One-way total cost equals $2 + 20 = 22\text{ bps}$.`,
              predict: S`To enter and exit the same size position symmetrically, what is the full round-trip cost in basis points?`
            },
            {
              title: 'Double for round-trip execution',
              content: S`Crossing the spread on both entry and exit pays $2(2) = 4\text{ bps}$, and symmetric impact pays $2(20) = 40\text{ bps}$, giving $44\text{ bps}$ round-trip. A mid-price backtest ignoring both terms overstates profit by $44\text{ bps}$ per cycle.`
            }
          ]
        },
        {
          title: 'Scaling Capital 10x Hits a Nonlinear Capacity Ceiling',
          problem: S`A strategy earns $50\text{ bps}$ gross alpha per round-trip trade. At $1\times$ capital, round-trip spread is $4\text{ bps}$ and round-trip impact is $20\text{ bps}$. Compute net alpha at $1\times$ capital and at $10\times$ capital.`,
          steps: [
            {
              title: 'Evaluate baseline net alpha',
              content: S`At $1\times$ capital, net alpha equals $50 - 4 - 20 = +26\text{ bps}$ per round-trip trade.`
            },
            {
              title: 'Apply square-root scaling to impact',
              content: S`Scaling $Q \to 10Q$ leaves relative spread at $4\text{ bps}$, while impact multiplies by $\sqrt{10} \approx 3.1623$ to reach $20 \times 3.1623 \approx 63.25\text{ bps}$.`,
              predict: S`Before subtracting, will the $10\times$ capital strategy remain profitable, break even, or lose money per trade?`
            },
            {
              title: 'Compute scaled net alpha',
              content: S`At $10\times$ capital, net alpha is $50 - 4 - 63.25 = -17.25\text{ bps}$. Net alpha flips negative because the impact term rises nonlinearly faster than gross profit.`
            }
          ]
        }
      ],
      exercises: [
        {
          difficulty: 'medium',
          question: S`Why does a backtest that assumes execution at the midpoint price $P_{\text{mid}}$ systematically overstate live strategy returns?`,
          options: [
            'Midpoint fills ignore the guaranteed half-spread paid on market orders and adverse selection plus latency on passive limit orders.',
            'Midpoint prices are mathematically larger than ask prices in liquid order books.',
            'Square-root market impact disappears whenever trades are executed electronically.',
            'Crossing the spread reduces total portfolio variance, canceling out the fee.'
          ],
          correctIndex: 0,
          hint: S`<p>Compare execution at $P_{\text{mid}}$ against buying at $P_{\text{ask}}$ and selling at $P_{\text{bid}}$, and consider when passive orders fill.</p>`,
          correctExplanation: S`Aggressive orders pay the half-spread on every leg, while passive midpoint or bid/ask orders suffer latency and adverse selection because fills cluster when price moves unfavorably.`,
          wrongExplanations: {
            1: S`The midpoint lies strictly between $P_{\text{bid}}$ and $P_{\text{ask}}$ whenever the spread is positive.`,
            2: 'Electronic venues transmit orders faster yet still contain finite order-book depth that moves under size.',
            3: 'Transaction costs shift expected return downward deterministically rather than reducing variance.'
          }
        },
        {
          difficulty: 'medium',
          question: S`Suppose a strategy's one-way fractional execution cost is purely square-root impact $I(Q) = \eta\sigma\sqrt{Q/V}$. When order size $Q$ increases by a factor of $10$, how do fractional cost per dollar and total dollar cost scale?`,
          options: [
            S`Both stay constant because $\eta$ and $\sigma$ are unchanged.`,
            S`Fractional cost multiplies by $\sqrt{10}$, and total dollar cost multiplies by $10\sqrt{10}$.`,
            S`Fractional cost multiplies by $10$, and total dollar cost multiplies by $100$.`,
            S`Fractional cost drops by $1/\sqrt{10}$ due to volume discounts.`
          ],
          correctIndex: 1,
          hint: S`<p>Substitute $Q' = 10Q$ into both $I(Q)$ and $Q \cdot I(Q)$.</p>`,
          correctExplanation: S`$I(10Q) = \sqrt{10}\,I(Q)$, and total dollar cost equals $(10Q) I(10Q) = 10\sqrt{10}\,Q I(Q) \approx 31.62$ times the baseline dollar cost.`,
          wrongExplanations: {
            0: S`Volume $V$ stays fixed while $Q$ grows, so participation $Q/V$ rises tenfold.`,
            2: S`Linear impact scaling corresponds to $I(Q) \propto Q/V$, not square-root scaling.`,
            3: 'Larger orders consume deeper book levels, increasing per-dollar cost rather than reducing it.'
          }
        }
      ],
      freeResponse: [
        {
          difficulty: 'easy',
          question: S`A security quotes a bid of $\$99.95$ and an ask of $\$100.05$ (midpoint $\$100.00$). Ignoring impact and commissions, compute the round-trip spread cost in basis points ($1\text{ bp} = 0.01\% = 0.0001$).`,
          accept: [10],
          tolerance: 0,
          placeholder: 'Enter basis points',
          hint: S`<p>Compute $(P_{\text{ask}} - P_{\text{bid}}) / P_{\text{mid}}$ and multiply by $10{,}000$ to express the result in basis points.</p>`,
          explanation: S`The full spread is $\$0.10$, which is $0.10/100 = 0.0010 = 10\text{ bps}$ round-trip.`,
          solution: S`$\frac{100.05 - 99.95}{100.00} \times 10{,}000 = 0.001 \times 10{,}000 = 10\text{ bps}$.`
        },
        {
          difficulty: 'medium',
          question: S`Using $I(Q) = \eta \sigma \sqrt{Q/V}$ with $\eta = 0.5$, daily volatility $\sigma = 0.04$, and participation rate $Q/V = 0.04$, compute the one-way market impact in basis points.`,
          accept: [40],
          tolerance: 0.01,
          placeholder: 'Enter basis points',
          hint: S`<p>Evaluate $\sqrt{0.04} = 0.2$, multiply by $\eta$ and $\sigma$, then multiply by $10{,}000$.</p>`,
          explanation: S`$0.5 \times 0.04 \times 0.2 = 0.0040 = 40\text{ bps}$ one-way impact.`,
          solution: S`$I(Q) = 0.5(0.04)\sqrt{0.04} = 0.004 = 40\text{ bps}$.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium',
          scenario: S`You need to liquidate a large block equal to $8\%$ of daily volume during a high-volatility session without paying excessive instantaneous book impact or holding unnecessary overnight risk.`,
          options: [
            S`Submit the full $8\%$ block as one immediate market order at the open.`,
            S`Minimize $J(\tau) = \gamma Q/\tau + \lambda\sigma^2\tau$ by slicing the order over the optimal duration $\tau^*$ that balances impact against timing risk.`,
            'Delay trading indefinitely until volatility reaches zero.',
            'Assume the order clears at yesterday’s closing midpoint price.'
          ],
          correctIndex: 1,
          explanation: S`Optimizing $J(\tau)$ schedules liquidity demand smoothly enough to dampen temporary impact while limiting exposure to adverse price moves during execution.`,
          wrongExplanations: {
            0: 'A single market order sweeps deep book levels and maximizes temporary impact.',
            2: 'Waiting indefinitely incurs unbounded timing risk and leaves the liquidation incomplete.',
            3: S`Yesterday’s midpoint quote is unavailable for an $8\%$ block in a live market.`
          }
        }
      ],
      fadedExamples: [
        {
          difficulty: 'easy',
          problem: S`At participation rate $Q/V = 0.01$, a strategy suffers $15\text{ bps}$ of one-way square-root market impact. Holding $\eta$ and $\sigma$ fixed, find the new one-way impact if capital scales up by $9\times$ ($Q/V = 0.09$).`,
          steps: [
            {
              given: S`Because $I(Q) = \eta\sigma\sqrt{Q/V}$, multiplying order size $Q$ by factor $k$ multiplies one-way impact by $\sqrt{k}$.`
            },
            {
              prompt: S`Compute the impact scaling factor $\sqrt{9}$:`,
              accept: [3],
              tolerance: 0,
              explanation: S`$\sqrt{9} = 3$.`,
              wrongHint: S`Take the positive square root of $9$.`
            },
            {
              prompt: S`Compute the new one-way impact in basis points:`,
              accept: [45],
              tolerance: 0.01,
              explanation: S`$15 \times 3 = 45\text{ bps}$.`,
              wrongHint: S`Multiply the baseline $15\text{ bps}$ by your scaling factor $3$.`
            }
          ],
          completionMessage: S`A $9\times$ increase in trade size triples per-dollar impact from $15$ to $45\text{ bps}$.`
        }
      ],
      stepBuilder: [
        {
          difficulty: 'medium',
          question: S`Arrange the steps to test whether a strategy survives scaling capital from $Q$ to $10Q$.`,
          steps: [
            { content: S`Measure gross round-trip alpha $\alpha_{\text{gross}}$ in basis points on realistic fill horizons.` },
            { content: S`Compute round-trip relative spread $2s_{\text{rel}} = (P_{\text{ask}} - P_{\text{bid}})/P_{\text{mid}}$ in basis points.` },
            { content: S`Scale round-trip square-root impact $2\eta\sigma\sqrt{Q/V}$ by $\sqrt{10} \approx 3.162$ for the $10\times$ capital level.` },
            { content: S`Subtract spread and scaled impact from $\alpha_{\text{gross}}$ to verify whether net expected return stays positive.` }
          ],
          explanation: S`Separating fixed spread from $\sqrt{k}$-scaled impact reveals the true net profit boundary before capital is committed.`
        }
      ],
      flashCards: [
        {
          type: 'define',
          front: 'What is the square-root market impact law?',
          back: 'One-way fractional execution cost equals $s_{\\text{rel}} + \\eta \\sigma \\sqrt{Q/V}$, combining half-spread crossing with impact proportional to volatility and the square root of participation.'
        },
        {
          type: 'why',
          front: 'Why does mid-price backtesting exaggerate live performance?',
          back: 'It ignores the half-spread paid per aggressive leg and omits latency and adverse selection that hit passive limit orders during unfavorable price moves.'
        },
        {
          type: 'how',
          front: 'How do you balance execution impact against timing risk?',
          back: 'Minimize the convex objective $J(\\tau) = \\frac{\\gamma Q}{\\tau} + \\lambda \\sigma^2 \\tau$, yielding optimal horizon $\\tau^* = \\sqrt{\\frac{\\gamma Q}{\\lambda \\sigma^2}}$.'
        }
      ],
      cliffhanger: {
        question: 'If realistic execution costs shrink real edge, how do subtle validation leaks make pure noise look like high-alpha signals in backtests?',
        targetModuleId: 'quant-ml-risk',
        targetTopicId: 'financial-ml-leakage-overfitting',
        label: 'Continue to Financial ML Leakage and Overfitting'
      }
    },

    /* ============================================================
       TOPIC 4: financial-ml-leakage-overfitting
       ============================================================ */
    {
      id: 'financial-ml-leakage-overfitting',
      title: 'Financial ML Rigor: Purged Cross-Validation and Backtest Overfitting',
      description: 'Eliminate temporal leakage, quantify multiple-testing selection bias, catch look-ahead preprocessing, and monitor distribution drift.',
      foundationRefs: [
        {
          moduleId: 'probability-statistics',
          topicId: 'sampling-inference',
          note: 'Independence assumptions and multiple-hypothesis testing explain why naive significance fails under search.'
        },
        {
          moduleId: 'quant-stochastic',
          topicId: 'statistical-inference-rigor',
          note: 'Selection-adjusted inference separates genuine edge from maximum-of-noise outcomes.'
        },
        {
          moduleId: 'quant-stochastic',
          topicId: 'time-series-stationarity',
          note: 'Temporal dependence and non-stationarity break i.i.d. random splitting and static training assumptions.'
        }
      ],
      hook: {
        html: S`<div class="callout callout-puzzle"><h4>Puzzle: 90% Accuracy on Random Walk Labels</h4><p>Suppose labels measure overlapping 5-day forward returns $y_t = (P_{t+5} - P_t)/P_t$. Run standard random 5-fold cross-validation on a feature matrix derived from recent prices: index $t = 40$ lands in validation while $t = 39$ and $t = 41$ land in training, sharing four out of five days of identical price movement. The model memorizes shared future realizations and reports impressive out-of-sample scores that collapse instantly in live trading.</p></div>`
      },
      whyExists: {
        html: S`<p><strong>Scope Disclaimer:</strong> These lessons cover mathematical modeling concepts for educational study and do not constitute investment advice, trading guidance, or portfolio recommendations.</p><p>Standard supervised learning workflows assume i.i.d. observations. Financial time series violate that assumption through overlapping forward labels, serial correlation, regime shifts, and massive strategy search. Evaluating $M$ candidate models on the same finite history guarantees spurious winners by extreme-value chance alone. Leakage-free validation combines temporal purging, post-validation embargoes, strictly causal preprocessing, and multiple-testing adjustments.</p>`
      },
      concept: {
        html: S`<p>Consider daily observations indexed $t = 0, 1, \dots, N-1$, where label $y_t$ depends on prices spanning the closed interval $[t, t+h]$ for horizon $h \ge 1$. Under random $k$-fold cross-validation, adjacent timestamps split across training and validation sets, causing direct overlap of realized future returns.</p>
<p><strong>Purged and embargoed time-series splitting</strong> fixes both label overlap and residual serial leakage. Let the validation block contain indices $t \in [t_0, t_1]$. Its combined label span covers $[t_0, t_1 + h]$.</p>
<ul>
<li><strong>Purging:</strong> Remove every training index $t \notin [t_0, t_1]$ whose label span $[t, t+h]$ overlaps $[t_0, t_1 + h]$ (that is, $t \in [t_0 - h, t_0 - 1]$ before the block and $t \in [t_1 + 1, t_1 + h]$ after the block).</li>
<li><strong>Embargoing:</strong> Remove an additional buffer of $e \ge 1$ consecutive indices immediately after $t_1 + h$ ($t \in [t_1 + h + 1, t_1 + h + e]$) so serially correlated features in subsequent training rows cannot mirror validation shocks.</li>
</ul>
<p>A second major pitfall is <strong>multiple-testing selection bias</strong>. When a researcher tests $M$ independent strategies with zero true edge, each at single-test false-positive rate $\alpha$, the family-wise probability of observing at least one spurious "significant" result is:</p>
<p>$$P(\text{at least one false positive}) = 1 - (1 - \alpha)^M.$$ </p>
<p>At $\alpha = 0.05$ and $M = 20$, the false-positive rate jumps to $1 - 0.95^{20} \approx 64.2\%$. To cap the family-wise error rate at $\alpha_{\text{FWER}}$, the Bonferroni correction tightens each individual test threshold to $\alpha_{\text{ind}} = \alpha_{\text{FWER}} / M$. Equivalently, the maximum of $M$ independent standard normal $t$-statistics scales asymptotically as $\sqrt{2\ln M}$ (about $3.03$ for $M = 100$ noise strategies).</p>
<p>Preprocessing introduces <strong>look-ahead bias</strong> whenever global statistics touch future rows. Standardizing features with full-sample mean $\mu_{\text{all}}$ and standard deviation $\sigma_{\text{all}}$ leaks future volatility spikes and regime shifts into early training points; scaling must be fitted inside each causal training window only. Likewise, <strong>survivorship filtering</strong> removes delisted or bankrupt entities from historical universes, artificially erasing left-tail losses and inflating average historical returns.</p>
<p>Finally, deployed models degrade under two forms of <strong>distribution drift</strong>: <em>covariate shift</em> occurs when feature distributions change ($P_{\text{train}}(X) \ne P_{\text{live}}(X)$), while <em>concept drift</em> occurs when the conditional target relation itself changes ($P_{\text{train}}(Y \mid X) \ne P_{\text{live}}(Y \mid X)$). Monitoring out-of-sample calibration and rolling feature distributions detects drift before losses accumulate.</p>`
      },
      definition: {
        html: S`<p><strong>Purging, Embargo &amp; Family-Wise Error:</strong> For validation indices $[t_0, t_1]$ with closed label intervals $[t, t+h]$, purging excludes all training rows whose label interval intersects $[t_0, t_1 + h]$, and embargoing excludes $e$ subsequent rows $[t_1 + h + 1, t_1 + h + e]$. Across $M$ independent null tests at level $\alpha$, family-wise false-positive probability is $1 - (1 - \alpha)^M$.</p>`
      },
      formalDefinitions: [
        {
          term: 'Purged & Embargoed Training Set',
          symbol: S`$\mathcal{T}_{\text{clean}} = \{t : [t, t+h] \cap [t_0, t_1+h] = \emptyset \text{ and } t \notin [t_1+h+1, t_1+h+e]\}$`,
          definition: S`Eliminates both direct overlapping forward-return label leakage before and after the validation block and residual serial-correlation leakage immediately following the validation label span.`
        },
        {
          term: 'Family-Wise False-Positive Rate & Bonferroni Bound',
          symbol: S`$\mathrm{FWER} = 1 - (1 - \alpha)^M,\quad \alpha_{\text{Bonf}} = \alpha_{\text{FWER}} / M$`,
          definition: S`Searching over $M$ independent zero-edge strategies inflates Type I error exponentially toward $1$. Bonferroni adjustment divides the target error budget equally across all $M$ trials (valid even under dependence via the union bound).`
        }
      ],
      stuckGuide: {
        html: S`<div class="callout callout-tip"><h4>Audit Every Transform for Time Direction</h4><p>Fit scalers, PCA rotations, imputers, and feature selectors strictly on past training rows inside each cross-validation fold. Never compute statistics once over the full dataset before splitting.</p></div><div class="callout callout-warning"><h4>Count Every Trial, Including Discarded Ones</h4><p>The multiple-testing count $M$ includes every hyperparameter tweak, feature drop, and dead-end strategy tested during research, not solely the single model presented in the final report.</p></div>`
      },
      selfStudyGuide: {
        title: 'Leakage-Free Financial ML Validation',
        intro: 'Replace naive random splitting with causal splits, honest trial accounting, and drift monitoring.',
        cards: [
          {
            title: 'Core Task',
            content: S`Construct purged and embargoed time-series splits, count valid remaining training samples, compute selection-adjusted significance thresholds across $M$ trials, and identify look-ahead or survivorship leakage.`
          },
          {
            title: 'Method',
            content: S`Map the validation label span $[t_0, t_1 + h]$, purge every overlapping training interval $[t, t+h]$, apply a post-span embargo of length $e$, and adjust p-value thresholds using $\alpha_{\text{FWER}}/M$.`
          },
          {
            title: 'Contrasting/Limiting Case',
            content: S`Random $k$-fold CV achieves near-perfect separation on independent rows ($h = 0, \rho_k = 0$), yet severely leaks future price realizations whenever labels overlap ($h \ge 1$) or features exhibit serial correlation.`
          },
          {
            title: 'When This Method Fails',
            content: S`Even purged CV cannot protect against severe backtest overfitting if a researcher tunes hyperparameters repeatedly against the outer test split, omits delisted assets, or ignores concept drift in live regimes.`
          }
        ]
      },
      universityWalkthrough: {
        title: 'Why Selection Bias Creates Phantom Alpha',
        intro: S`Quantify both temporal leakage and the mathematics of taking the maximum over $M$ null trials.`,
        sections: [
          {
            title: 'Core Argument',
            content: S`Standard error bars assume a single pre-registered hypothesis on independent observations. Overlapping labels violate independence, shrinking effective sample size, while unrecorded search turns a $5\%$ null test into a near-certain false discovery.`
          },
          {
            title: 'Worked Transfer Chain',
            content: S`Testing $M = 20$ independent noise strategies at $\alpha = 0.05$ yields $1 - 0.95^{20} \approx 64.2\%$ probability of finding at least one "significant" winner. Applying Bonferroni tightens the single-test bar to $0.05 / 20 = 0.0025$.`
          },
          {
            title: 'Check for Understanding',
            content: S`Explain why computing $z$-scores $(x_t - \mu_{\text{all}})/\sigma_{\text{all}}$ before a chronological train/test split violates causality even though the target vector $y_t$ is never touched during scaling.`
          }
        ]
      },
      examples: [
        {
          title: 'Counting Valid Rows Under Purging and Embargoing',
          problem: S`A dataset contains $N = 100$ daily rows indexed $t = 0, \dots, 99$. Each forward label uses the closed price interval $[t, t+5]$ ($h = 5$). The validation block is $t \in [40, 49]$ ($10$ rows). Using an embargo of $e = 2$ rows after the validation label span, how many training rows remain?`,
          steps: [
            {
              title: 'Identify the validation label span',
              content: S`Validation indices run from $40$ to $49$, and row $49$ reads forward to price index $49 + 5 = 54$. The validation label span is $[40, 54]$.`
            },
            {
              title: 'Purge overlapping training rows on both sides',
              content: S`Before validation, indices $t \in [35, 39]$ ($5$ rows) have label ends $t + 5 \in [40, 44]$, overlapping $[40, 54]$. After validation, indices $t \in [50, 54]$ ($5$ rows) start inside $[40, 54]$. Total purged rows equal $5 + 5 = 10$.`,
              predict: S`After purging $[35, 39]$ and $[50, 54]$ and adding an embargo of $e = 2$ rows ($t = 55, 56$), how many total rows are excluded from the $100$-row dataset?`
            },
            {
              title: 'Subtract validation, purged, and embargoed rows',
              content: S`Excluded rows total $10\text{ (val)} + 10\text{ (purged)} + 2\text{ (embargo)} = 22$ rows. Remaining clean training rows equal $100 - 22 = 78$ rows ($t \in [0, 34]$ and $t \in [57, 99]$).`
            }
          ]
        },
        {
          title: 'Multiple-Testing Inflation Across 20 Noise Strategies',
          problem: S`A researcher backtests $M = 20$ independent zero-edge strategies, each tested at single-test significance level $\alpha = 0.05$. Find the probability of at least one false positive and the Bonferroni threshold required to hold $\mathrm{FWER} \le 0.05$.`,
          steps: [
            {
              title: 'Compute the probability of zero false positives',
              content: S`By independence, $P(\text{all } 20 \text{ pass correctly}) = (1 - 0.05)^{20} = 0.95^{20} \approx 0.3585$.`,
              predict: S`With $20$ independent null strategies at $\alpha = 0.05$, is the chance of seeing at least one "significant" winner closer to $5\%$, $36\%$, or $64\%$?`
            },
            {
              title: 'Take the complement',
              content: S`$P(\text{at least one false positive}) = 1 - 0.3585 = 0.6415 \approx 64.2\%$. Reporting only the winning strategy disguises a $64\%$ false-discovery rate as a $5\%$ test.`
            },
            {
              title: 'Apply the Bonferroni correction',
              content: S`To cap the family-wise false-positive rate at $0.05$, each individual test must clear $\alpha_{\text{Bonf}} = 0.05 / 20 = 0.0025$.`
            }
          ]
        }
      ],
      exercises: [
        {
          difficulty: 'medium',
          question: S`Why does full-sample $z$-score standardization $z_t = (x_t - \mu_{\text{all}}) / \sigma_{\text{all}}$ applied before a train/test split create look-ahead bias?`,
          options: [
            'The global mean and standard deviation encode information from future test-period realizations into historical training rows.',
            'Subtracting the mean changes the ordering of chronological timestamps.',
            'Standardizing features eliminates all collinearity among correlated predictors.',
            'Standardization guarantees that test-period returns have zero variance.'
          ],
          correctIndex: 0,
          hint: S`<p>Ask which timestamps contributed to $\mu_{\text{all}}$ and $\sigma_{\text{all}}$ when transforming an early row $t = 5$.</p>`,
          correctExplanation: S`Future spikes and regime shifts alter $\mu_{\text{all}}$ and $\sigma_{\text{all}}$, silently leaking future distributional information into past features.`,
          wrongExplanations: {
            1: 'Affine transformation preserves time order completely.',
            2: S`Component-wise $z$-scoring leaves pairwise feature correlations unchanged.`,
            3: 'Feature scaling does not modify target return variance.'
          }
        },
        {
          difficulty: 'medium',
          question: S`A live model’s input feature distribution $P(X)$ stays stable, yet its accuracy collapses sharply after a policy change alters how interest rates affect stock valuations. What type of shift occurred?`,
          options: [
            'Survivorship bias from removing delisted tickers.',
            S`Concept drift, because the conditional mapping $P(Y \mid X)$ changed.`,
            'Overlapping-label leakage inside the live production feed.',
            'Exact multicollinearity of the validation index.'
          ],
          correctIndex: 1,
          hint: S`<p>Distinguish a shift in $P(X)$ from a shift in $P(Y \mid X)$.</p>`,
          correctExplanation: S`When $P(X)$ stays unchanged while the relationship connecting $X$ to $Y$ shifts, the process exhibits concept drift.`,
          wrongExplanations: {
            0: 'Survivorship bias is a historical data-collection error rather than a post-deployment regime change.',
            2: 'Live deployment receives realizations sequentially as time advances, eliminating forward label overlap.',
            3: 'Validation indices do not cause multicollinearity in live conditional distributions.'
          }
        }
      ],
      freeResponse: [
        {
          difficulty: 'medium',
          question: S`A researcher evaluates $M = 10$ independent strategies with zero true edge, each at single-test false-positive rate $\alpha = 0.10$. Compute the probability of observing at least one false positive (round to 3 decimal places).`,
          accept: [0.651],
          tolerance: 0.002,
          placeholder: 'e.g. 0.651',
          hint: S`<p>Compute $1 - (1 - 0.10)^{10} = 1 - 0.9^{10}$.</p>`,
          explanation: S`$0.9^{10} \approx 0.3487$, so the probability of at least one false positive is $1 - 0.3487 \approx 0.651$.`,
          solution: S`$1 - 0.9^{10} = 1 - 0.348678 = 0.651322 \approx 0.651$.`
        },
        {
          difficulty: 'easy',
          question: S`To cap the family-wise error rate at $\alpha_{\text{FWER}} = 0.05$ across $M = 25$ strategy tests using the Bonferroni correction, compute the required per-test significance threshold.`,
          accept: [0.002, '1/500'],
          tolerance: 0.0001,
          placeholder: 'Enter a decimal or fraction',
          hint: S`<p>Divide the total error budget $\alpha_{\text{FWER}}$ equally among all $M$ tests.</p>`,
          explanation: S`$\alpha_{\text{Bonf}} = 0.05 / 25 = 0.002$.`,
          solution: S`$\frac{0.05}{25} = 0.002$.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium',
          scenario: S`You are validating a gradient-boosted tree model predicting 10-day forward returns ($h = 10$) from daily price indicators across $10$ years of data.`,
          options: [
            'Shuffle all rows randomly and run standard 10-fold cross-validation.',
            S`Use chronological contiguous validation blocks, purge training rows whose $[t, t+10]$ label spans overlap validation, add a post-span embargo, and fit scalers inside each fold.`,
            'Drop all bankrupt firms first and scale the entire 10-year matrix once before splitting.',
            S`Test $200$ hyperparameter sets on the holdout year and report only the top Sharpe ratio.`
          ],
          correctIndex: 1,
          explanation: S`Contiguous blocks plus purging, embargoing, and in-fold causal scaling eliminate both overlapping-label leakage and look-ahead preprocessing errors.`,
          wrongExplanations: {
            0: 'Shuffling lets adjacent overlapping 10-day labels appear simultaneously in training and validation.',
            2: 'Dropping bankrupt firms introduces survivorship bias, and full-sample scaling leaks future statistics.',
            3: S`Selecting the best of $200$ holdout runs manufactures massive multiple-testing selection bias.`
          }
        }
      ],
      fadedExamples: [
        {
          difficulty: 'medium',
          problem: S`A dataset contains $N = 60$ daily rows indexed $0, \dots, 59$. Forward labels span closed intervals $[t, t+3]$ ($h = 3$). The validation block is $t \in [20, 29]$ ($10$ rows), and the embargo length is $e = 2$ rows after the validation label span. Find the number of valid training rows.`,
          steps: [
            {
              given: S`Validation row $29$ uses prices through $29 + 3 = 32$, so the validation label span is $[20, 32]$.`
            },
            {
              prompt: S`How many training indices outside $[20, 29]$ have $[t, t+3]$ overlapping $[20, 32]$ (total purged rows)?`,
              accept: [6],
              tolerance: 0,
              explanation: S`Indices $t \in [17, 19]$ ($3$ rows) and $t \in [30, 32]$ ($3$ rows) overlap $[20, 32]$, giving $6$ purged rows.`,
              wrongHint: S`Count $t \in [17, 19]$ before the block and $t \in [30, 32]$ after the block.`
            },
            {
              prompt: S`Subtract $10$ validation, $6$ purged, and $2$ embargo rows from $60$ to get valid training rows:`,
              accept: [42],
              tolerance: 0,
              explanation: S`$60 - 10 - 6 - 2 = 42$ clean training rows remain.`,
              wrongHint: S`Compute $60 - (10 + 6 + 2)$.`
            }
          ],
          completionMessage: S`Purging and embargoing isolate $42$ leak-free training rows.`
        }
      ],
      stepBuilder: [
        {
          difficulty: 'medium',
          question: S`Order the steps to execute a leakage-free financial ML evaluation pipeline.`,
          steps: [
            { content: S`Verify the historical universe retains delisted entities to eliminate survivorship bias.` },
            { content: S`Define contiguous validation blocks, purge all overlapping label spans $[t, t+h]$, and apply an embargo buffer.` },
            { content: S`Fit all feature scalers, imputers, and models strictly inside each clean training split.` },
            { content: S`Log total trial count $M$ and apply multiple-testing adjustment before interpreting out-of-sample significance.` }
          ],
          explanation: S`Eliminating survivorship, temporal overlap, preprocessing leakage, and unrecorded search protects against phantom backtest performance.`
        }
      ],
      flashCards: [
        {
          type: 'define',
          front: 'What do purging and embargoing remove in time-series cross-validation?',
          back: 'Purging removes training rows whose forward-return label interval overlaps the validation label span; embargoing removes an extra buffer of subsequent rows to suppress serial-correlation leakage.'
        },
        {
          type: 'why',
          front: 'Why is a single reported Sharpe ratio misleading after testing M strategies?',
          back: 'Even if all M strategies have zero edge, taking the best winner raises the false-positive probability to $1 - (1 - \\alpha)^M$, turning noise into apparent statistical significance.'
        },
        {
          type: 'how',
          front: 'How do you prevent look-ahead bias during feature preprocessing?',
          back: 'Fit scalers, imputers, and selection steps strictly inside each past training split, then apply those frozen parameters to transform validation rows.'
        }
      ],
      cliffhanger: {
        question: 'Once validation is clean and leak-free, how do you protect capital against rare fat-tailed shocks and estimation error inside your own model?',
        targetModuleId: 'quant-ml-risk',
        targetTopicId: 'model-uncertainty-regime-shifts',
        label: 'Continue to Model Uncertainty and Tail Risk'
      }
    },

    /* ============================================================
       TOPIC 5: model-uncertainty-regime-shifts
       ============================================================ */
    {
      id: 'model-uncertainty-regime-shifts',
      title: 'Model Uncertainty, Stress Testing, and Tail Risk',
      description: 'Compare VaR and CVaR subadditivity, shrink noisy return estimates, stress-test fat tails, and temper sizing with fractional Kelly.',
      foundationRefs: [
        {
          moduleId: 'probability-statistics',
          topicId: 'conditional-probability-bayes',
          note: 'Bayes rule combines noisy sample means with skeptical priors to produce shrinkage estimators.'
        },
        {
          moduleId: 'quant-stochastic',
          topicId: 'monte-carlo-variance-reduction',
          note: 'Tail simulation exposes rare-event instability where Gaussian approximations underpredict loss.'
        },
        {
          moduleId: 'quant-ml-risk',
          topicId: 'kelly-sharpe-drawdowns',
          note: 'Full Kelly amplifies estimation error and drawdown risk, motivating fractional Kelly under uncertainty.'
        }
      ],
      hook: {
        html: S`<div class="callout callout-puzzle"><h4>Puzzle: Combining Two "Zero-Risk" Positions Creates a Loss of 100</h4><p>Two independent credit positions each lose $100$ with probability $4\%$ and lose $0$ with probability $96\%$. Evaluated individually at the $95\%$ confidence level, each position reports $\mathrm{VaR}_{0.95} = 0$. Combine them into one portfolio and the $95\%$ Value-at-Risk jumps to $100$. Value-at-Risk fails subadditivity, penalizing diversification rather than rewarding it.</p></div>`
      },
      whyExists: {
        html: S`<p><strong>Scope Disclaimer:</strong> These lessons cover mathematical modeling concepts for educational study and do not constitute investment advice, trading guidance, or portfolio recommendations.</p><p>Even a leak-free model operates with estimated parameters ($\hat{\mu}, \hat{\sigma}$) and imperfect distributional assumptions. Gaussian tail models dramatically understate extreme shocks, sample expected returns carry huge sampling error relative to volatility, and Value-at-Risk ignores tail severity beyond a quantile threshold. Robust risk engineering pairs coherent tail metrics (Expected Shortfall / CVaR) with Bayesian shrinkage, heavy-tail stress tests, and fractional Kelly sizing.</p>`
      },
      concept: {
        html: S`<p>Define loss as $L = -R$, so positive values of $L$ denote financial losses. At confidence level $\alpha \in (0, 1)$, <strong>Value-at-Risk (VaR)</strong> is the lower $\alpha$-quantile of the loss distribution:</p>
<p>$$\mathrm{VaR}_\alpha(L) = \inf\{x \in \mathbb{R} : P(L \le x) \ge \alpha\}.$$ </p>
<p>VaR reveals nothing about losses strictly larger than the threshold and fails <em>subadditivity</em> ($\rho(L_A + L_B) \le \rho(L_A) + \rho(L_B)$) for skewed or discrete distributions. By contrast, <strong>Expected Shortfall</strong> (Conditional Value-at-Risk, $\mathrm{CVaR}_\alpha$) averages all losses in the upper $(1 - \alpha)$ tail:</p>
<p>$$\mathrm{CVaR}_\alpha(L) = \frac{1}{1 - \alpha}\int_\alpha^1 \mathrm{VaR}_u(L)\,du.$$ </p>
<p>For continuous distributions, this equals $\mathbb{E}[L \mid L \ge \mathrm{VaR}_\alpha(L)]$; for discrete distributions, it weights the boundary atom accurately so the tail mass equals exactly $1 - \alpha$. Moreover, $\mathrm{CVaR}_\alpha$ is a <em>coherent</em> risk measure: it satisfies monotonicity, translation invariance, positive homogeneity, and subadditivity, ensuring diversification can never increase measured portfolio tail risk.</p>
<p>Expected returns carry far more estimation noise than variances. Under a conjugate Normal-Normal model with prior $\mu \sim \mathcal{N}(\mu_0, \tau_0^2)$ and observed sample mean $\bar{r} \mid \mu \sim \mathcal{N}(\mu, \sigma^2/n)$, Bayes' rule produces the <strong>shrinkage posterior mean</strong>:</p>
<p>$$\hat{\mu}_{\text{post}} = w\,\bar{r} + (1 - w)\,\mu_0, \qquad w = \frac{\tau_0^2}{\tau_0^2 + \sigma^2/n}.$$ </p>
<p>When sample noise $\sigma^2/n$ is large compared to prior variance $\tau_0^2$, the data weight $w$ approaches $0$ and the estimate shrinks heavily toward the skeptical prior $\mu_0$ (often $0$ for excess alpha).</p>
<p>Gaussian assumptions also severely underestimate extreme left-tail events. For a standard normal $Z \sim \mathcal{N}(0, 1)$, $P(Z \le -4) \approx 3.17 \times 10^{-5}$. For a unit-variance Student-$t$ variable with $\nu = 4$ degrees of freedom ($T_4 / \sqrt{2}$, matching mean $0$ and variance $1$), the probability of a $-4\sigma$ event is $P(T_4/\sqrt{2} \le -4) \approx 0.00241$: approximately $76$ times more frequent than the Gaussian prediction.</p>
<p>Because estimated $\hat{\mu}$ is noisy, betting full estimated Kelly ($f = \hat{\mu}/\sigma^2$) risks exceeding $2f^*_{\text{true}}$. Scaling down to <strong>fractional Kelly</strong> $f = c f^*$ ($0 < c < 1$) protects against both estimation error and drawdowns. In the quadratic log-growth model $g(f) = \mu f - \frac{1}{2}\sigma^2 f^2$, fractional Kelly retains fraction:</p>
<p>$$\frac{g(c f^*)}{g(f^*)} = 2c - c^2$$ </p>
<p>of optimal growth while shrinking return variance by $c^2$. Choosing half-Kelly ($c = 0.5$) preserves $75\%$ of peak compound growth while cutting portfolio variance by $75\%$ (down to $25\%$) and preventing negative growth whenever true $\mu$ is at least half the estimated mean.</p>`
      },
      definition: {
        html: S`<p><strong>Value-at-Risk vs. Expected Shortfall:</strong> For random loss $L = -R$ and confidence level $\alpha \in (0,1)$, $\mathrm{VaR}_\alpha(L) = \inf\{x : P(L \le x) \ge \alpha\}$ is the $\alpha$-quantile, whereas $\mathrm{CVaR}_\alpha(L) = \frac{1}{1-\alpha}\int_\alpha^1 \mathrm{VaR}_u(L)\,du$ is the average loss across the worst $(1 - \alpha)$ probability mass. $\mathrm{CVaR}_\alpha$ always satisfies subadditivity.</p>`
      },
      formalDefinitions: [
        {
          term: 'Subadditivity (Coherent Risk Property)',
          symbol: S`$\rho(L_A + L_B) \le \rho(L_A) + \rho(L_B)$`,
          definition: S`Merging two portfolios must carry risk at most equal to the sum of their individual risks. $\mathrm{CVaR}_\alpha$ satisfies subadditivity for all integrable loss distributions; $\mathrm{VaR}_\alpha$ violates it on skewed or discrete tail risks.`
        },
        {
          term: 'Normal-Normal Bayesian Shrinkage & Fractional Kelly',
          symbol: S`$\hat{\mu}_{\text{post}} = w\bar{r} + (1 - w)\mu_0,\quad \frac{g(cf^*)}{g(f^*)} = 2c - c^2$`,
          definition: S`With $w = \tau_0^2 / (\tau_0^2 + \sigma^2/n)$, noisy sample means shrink toward prior $\mu_0$. Deploying fraction $c \in (0,1)$ of optimal Kelly sacrifices $(1-c)^2$ of quadratic log-growth while cutting variance to $c^2$ times full-Kelly variance.`
        }
      ],
      stuckGuide: {
        html: S`<div class="callout callout-tip"><h4>Keep Tail Mass Exact on Discrete Atoms</h4><p>When computing discrete $\mathrm{CVaR}_\alpha$, accumulate probability starting from the largest losses until total tail mass equals exactly $1 - \alpha$, splitting any boundary probability mass proportionally.</p></div><div class="callout callout-warning"><h4>Do Not Plug Unshrunk Means into Full Kelly</h4><p>Full Kelly is brutally sensitive to overestimating $\mu$: if true $\mu$ equals half of $\hat{\mu}$, full Kelly hits $2f^*_{\text{true}}$ and destroys compounding. Shrink $\hat{\mu}$ first, then apply fractional Kelly.</p></div>`
      },
      selfStudyGuide: {
        title: 'Tail Risk, Shrinkage, and Robust Sizing',
        intro: 'Replace fragile point-estimate assumptions with coherent risk bounds and uncertainty-aware sizing.',
        cards: [
          {
            title: 'Core Task',
            content: S`Evaluate $\mathrm{VaR}_\alpha$ and $\mathrm{CVaR}_\alpha$ for discrete and continuous losses, shrink noisy sample means via Bayes' rule, compare Gaussian versus heavy-tail exceedance probabilities, and compute fractional-Kelly growth retention.`
          },
          {
            title: 'Method',
            content: S`Build the sorted loss distribution to extract $\mathrm{VaR}_\alpha$ and tail-average $\mathrm{CVaR}_\alpha$. Apply $w = \tau_0^2/(\tau_0^2 + \sigma^2/n)$ for shrinkage and $2c - c^2$ for fractional-Kelly growth efficiency.`
          },
          {
            title: 'Contrasting/Limiting Case',
            content: S`Half-Kelly ($c = 0.5$) keeps $75\%$ of optimal quadratic log-growth while reducing variance to $25\%$, creating an asymmetric safety margin against overestimated expected returns.`
          },
          {
            title: 'When This Method Fails',
            content: S`Conjugate shrinkage assumes fixed variance and correctly specified prior width $\tau_0^2$; historical tail simulation cannot foresee structural regime breaks or unprecedented liquidity freezes absent from past data.`
          }
        ]
      },
      universityWalkthrough: {
        title: 'Coherence, Shrinkage, and Fragility of Extremes',
        intro: 'Prove VaR subadditivity failure constructively and quantify the variance-growth tradeoff of fractional Kelly.',
        sections: [
          {
            title: 'Core Argument',
            content: S`Quantiles discard probability-weighted loss severity past the cutoff, allowing discrete default atoms to jump across the $\alpha$ boundary upon aggregation. Averaging the quantile function over $[\alpha, 1]$ restores convexity and guarantees subadditivity.`
          },
          {
            title: 'Worked Transfer Chain',
            content: S`For two independent positions each losing $100$ with probability $0.04$, $\mathrm{VaR}_{0.95}(L_A) + \mathrm{VaR}_{0.95}(L_B) = 0 + 0 = 0 < 100 = \mathrm{VaR}_{0.95}(L_A + L_B)$. Meanwhile, $\mathrm{CVaR}_{0.95}(L_A + L_B) = 103.2 \le 80 + 80 = 160$.`
          },
          {
            title: 'Check for Understanding',
            content: S`Explain why increasing sample size $n$ pushes the Bayesian shrinkage weight $w = \tau_0^2 / (\tau_0^2 + \sigma^2/n)$ closer to $1$, yet high volatility $\sigma$ requires decades of data before sample return means dominate a skeptical prior.`
          }
        ]
      },
      examples: [
        {
          title: 'Discrete Example: VaR Fails Subadditivity While CVaR Respects It',
          problem: S`Two independent positions $A$ and $B$ each incur loss $100$ with probability $0.04$ and loss $0$ with probability $0.96$. Compare $\mathrm{VaR}_{0.95}$ and $\mathrm{CVaR}_{0.95}$ for each position individually and for the combined loss $L_{A+B} = L_A + L_B$.`,
          steps: [
            {
              title: 'Evaluate standalone VaR and CVaR at alpha = 0.95',
              content: S`For $A$ alone, $P(L_A \le 0) = 0.96 \ge 0.95$, so $\mathrm{VaR}_{0.95}(L_A) = 0$. The worst $5\%$ tail mass consists of $0.04$ at loss $100$ and $0.01$ at loss $0$, giving $\mathrm{CVaR}_{0.95}(L_A) = \frac{0.04(100) + 0.01(0)}{0.05} = 80$. Position $B$ matches identically.`
            },
            {
              title: 'Compute the combined loss distribution and predict VaR',
              content: S`By independence, $P(L_{A+B} = 0) = 0.96^2 = 0.9216$, $P(L_{A+B} = 100) = 2(0.04)(0.96) = 0.0768$, and $P(L_{A+B} = 200) = 0.04^2 = 0.0016$.`,
              predict: S`Because $P(L_{A+B} \le 0) = 0.9216 < 0.95$ and $P(L_{A+B} \le 100) = 0.9984 \ge 0.95$, what happens to $\mathrm{VaR}_{0.95}(L_{A+B})$ compared to $\mathrm{VaR}_{0.95}(L_A) + \mathrm{VaR}_{0.95}(L_B) = 0$?`
            },
            {
              title: 'Verify subadditivity failure for VaR and coherence for CVaR',
              content: S`$\mathrm{VaR}_{0.95}(L_{A+B}) = 100 > 0 + 0$, proving VaR fails subadditivity. For CVaR, the worst $5\%$ tail contains $0.0016$ at loss $200$ and $0.05 - 0.0016 = 0.0484$ at loss $100$: $\mathrm{CVaR}_{0.95}(L_{A+B}) = \frac{0.0016(200) + 0.0484(100)}{0.05} = \frac{5.16}{0.05} = 103.2 \le 160 = 80 + 80$.`
            }
          ]
        },
        {
          title: 'Bayesian Shrinkage of a Noisy Sample Return Estimate',
          problem: S`A backtest reports sample mean annual return $\bar{r} = 0.16$ with sampling error standard deviation $\sigma/\sqrt{n} = 0.06$ ($\sigma^2/n = 0.0036$). Combine this with a skeptical prior $\mu_0 = 0.04$ and prior standard deviation $\tau_0 = 0.02$ ($\tau_0^2 = 0.0004$).`,
          steps: [
            {
              title: 'Compute the posterior weight on the sample mean',
              content: S`$w = \frac{\tau_0^2}{\tau_0^2 + \sigma^2/n} = \frac{0.0004}{0.0004 + 0.0036} = \frac{0.0004}{0.0040} = 0.10$.`,
              predict: S`Because sampling variance is $9$ times larger than prior variance, will the posterior mean sit closer to $0.16$ or to $0.04$?`
            },
            {
              title: 'Form the weighted shrinkage average',
              content: S`$\hat{\mu}_{\text{post}} = 0.10(0.16) + 0.90(0.04) = 0.016 + 0.036 = 0.052$ ($5.2\%$).`
            },
            {
              title: 'Connect shrinkage to sizing',
              content: S`Plugging the unshrunk $0.16$ into Kelly would triple the recommended position size relative to using the uncertainty-adjusted $0.052$, exposing the portfolio to severe over-betting risk.`
            }
          ]
        }
      ],
      exercises: [
        {
          difficulty: 'medium',
          question: S`Why does $\mathrm{CVaR}_\alpha$ remain a coherent risk measure when $\mathrm{VaR}_\alpha$ fails subadditivity on discrete or skewed loss distributions?`,
          options: [
            S`CVaR integrates over the entire worst $(1 - \alpha)$ tail mass, producing a convex risk functional that guarantees $\mathrm{CVaR}_\alpha(L_A + L_B) \le \mathrm{CVaR}_\alpha(L_A) + \mathrm{CVaR}_\alpha(L_B)$.`,
            'CVaR assumes all asset returns follow a standard normal distribution with zero correlation.',
            'CVaR sets portfolio loss equal to zero whenever standalone VaR equals zero.',
            S`CVaR ignores extreme losses beyond the $99$th percentile to reduce sensitivity to outliers.`
          ],
          correctIndex: 0,
          hint: S`<p>Compare a single quantile cutoff against the average loss across all outcomes above that cutoff.</p>`,
          correctExplanation: S`Averaging the quantile function over $[\alpha, 1]$ measures full tail severity and preserves convexity, ensuring diversification never increases measured risk.`,
          wrongExplanations: {
            1: 'CVaR coherence holds for all integrable loss distributions without requiring normality.',
            2: S`In the two-position default example, standalone VaR equals $0$ while CVaR equals $80$.`,
            3: S`CVaR explicitly incorporates every extreme loss inside the upper $(1 - \alpha)$ tail.`
          }
        },
        {
          difficulty: 'medium',
          question: S`Suppose a risk model estimates the probability of a $-4\sigma$ daily loss using a standard normal distribution instead of a unit-variance Student-$t$ distribution with $\nu = 4$ degrees of freedom. How do the predicted tail probabilities compare?`,
          options: [
            S`They agree closely because both distributions have mean $0$ and variance $1$.`,
            S`The normal model severely understates the tail event: $P(Z \le -4) \approx 3.17 \times 10^{-5}$, whereas $P(T_4/\sqrt{2} \le -4) \approx 0.00241$ (roughly $76$ times larger).`,
            S`The normal model predicts a much larger tail probability than the Student-$t_4$ distribution.`,
            S`The Student-$t_4$ distribution places zero probability mass beyond $-4\sigma$.`
          ],
          correctIndex: 1,
          hint: S`<p>Contrast exponential decay $e^{-x^2/2}$ against power-law decay $(1 + x^2/4)^{-5/2}$.</p>`,
          correctExplanation: S`Matching mean and variance fails to match tails: polynomial decay gives the unit-variance $t_4$ model roughly $76\times$ higher probability below $-4\sigma$.`,
          wrongExplanations: {
            0: 'Equal first two moments permit radically different kurtosis and far-tail exceedance rates.',
            2: 'Gaussian tails decay quadratically in the exponent, shrinking faster than any power-law tail.',
            3: S`Student-$t$ distributions have unbounded support on the entire real line.`
          }
        }
      ],
      freeResponse: [
        {
          difficulty: 'medium',
          question: S`Two independent positions each lose $100$ with probability $0.04$ and $0$ with probability $0.96$. Compute $\mathrm{CVaR}_{0.95}(L_A + L_B)$ for the combined portfolio (round to 1 decimal place).`,
          accept: [103.2],
          tolerance: 0.05,
          placeholder: 'e.g. 103.2',
          hint: S`<p>The worst $5\%$ tail contains $0.0016$ mass at loss $200$ and $0.0484$ mass at loss $100$. Divide the weighted sum by $0.05$.</p>`,
          explanation: S`$\frac{0.0016(200) + 0.0484(100)}{0.05} = \frac{0.32 + 4.84}{0.05} = \frac{5.16}{0.05} = 103.2$.`,
          solution: S`$\mathrm{CVaR}_{0.95}(L_{A+B}) = \frac{0.32 + 4.84}{0.05} = 103.2$.`
        },
        {
          difficulty: 'easy',
          question: S`Under the quadratic log-growth model $g(f) = \mu f - \frac{1}{2}\sigma^2 f^2$, what fraction of the optimal log-growth rate $g(f^*)$ does half-Kelly ($f = 0.5 f^*$) retain?`,
          accept: [0.75, '3/4'],
          tolerance: 0,
          placeholder: 'Enter a decimal or fraction',
          hint: S`<p>Evaluate $2c - c^2$ at $c = 0.5$.</p>`,
          explanation: S`At $c = 0.5$, fractional Kelly preserves $2(0.5) - 0.5^2 = 1 - 0.25 = 0.75$ ($75\%$) of peak log-growth while cutting variance to $25\%$.`,
          solution: S`$\frac{g(0.5 f^*)}{g(f^*)} = 2(0.5) - (0.5)^2 = 0.75$.`
        }
      ],
      strategySelect: [
        {
          difficulty: 'medium',
          scenario: S`A backtest shows a strong sample mean return over a short 2-year window, yet volatility is high and fat-tailed losses have occurred historically. You must set position limits responsibly.`,
          options: [
            S`Feed the raw 2-year sample mean directly into full Kelly sizing and monitor only Gaussian $\mathrm{VaR}_{0.95}$.`,
            S`Shrink the noisy return estimate toward a skeptical prior via Bayes rule, size with fractional Kelly, and enforce stress-tested $\mathrm{CVaR}$ limits using heavy-tailed scenarios.`,
            'Ignore sample variance and maximize arithmetic expectation regardless of tail drawdowns.',
            S`Replace $\mathrm{CVaR}$ with standalone $\mathrm{VaR}$ summed separately so diversification is penalized.`
          ],
          correctIndex: 1,
          explanation: S`Shrinkage reduces mean estimation error, fractional Kelly prevents catastrophic over-betting, and heavy-tailed CVaR accounts coherently for tail severity beyond the quantile cutoff.`,
          wrongExplanations: {
            0: 'Raw short-window means paired with full Kelly and Gaussian VaR expose the portfolio to over-betting and severe tail misses.',
            2: 'Maximizing arithmetic expectation ignores ruinous compounding volatility.',
            3: 'Standalone VaR lacks tail severity and fails subadditivity on skewed risks.'
          }
        }
      ],
      fadedExamples: [
        {
          difficulty: 'easy',
          problem: S`Combine a skeptical prior $\mu_0 = 0.05$ (prior variance $\tau_0^2 = 0.001$) with a noisy sample mean $\bar{r} = 0.20$ (sampling variance $\sigma^2/n = 0.004$) to find the Bayesian posterior mean $\hat{\mu}_{\text{post}}$.`,
          steps: [
            {
              given: S`The Normal-Normal conjugate weight on the sample mean is $w = \frac{\tau_0^2}{\tau_0^2 + \sigma^2/n}$.`
            },
            {
              prompt: S`Compute the shrinkage weight $w$:`,
              accept: [0.2, '1/5'],
              tolerance: 0.001,
              explanation: S`$w = \frac{0.001}{0.001 + 0.004} = \frac{0.001}{0.005} = 0.2$.`,
              wrongHint: S`Divide $0.001$ by the sum $0.001 + 0.004 = 0.005$.`
            },
            {
              prompt: S`Compute $\hat{\mu}_{\text{post}} = w\bar{r} + (1 - w)\mu_0$:`,
              accept: [0.08, '2/25'],
              tolerance: 0.0001,
              explanation: S`$\hat{\mu}_{\text{post}} = 0.2(0.20) + 0.8(0.05) = 0.04 + 0.04 = 0.08$.`,
              wrongHint: S`Add $0.2 \times 0.20$ and $0.8 \times 0.05$.`
            }
          ],
          completionMessage: S`High sampling variance shrinks the estimate from $20\%$ down to $8\%$.`
        }
      ],
      stepBuilder: [
        {
          difficulty: 'medium',
          question: S`Arrange the steps to verify whether VaR fails subadditivity and CVaR preserves it for a two-asset discrete portfolio.`,
          steps: [
            { content: S`Compute the standalone loss distributions and evaluate $\mathrm{VaR}_\alpha$ and $\mathrm{CVaR}_\alpha$ for each asset individually.` },
            { content: S`Derive the exact joint loss distribution of $L_A + L_B$ and check cumulative probabilities around $\alpha$.` },
            { content: S`Evaluate $\mathrm{VaR}_\alpha(L_A + L_B)$ and compare it to $\mathrm{VaR}_\alpha(L_A) + \mathrm{VaR}_\alpha(L_B)$ to detect any violation.` },
            { content: S`Average the exact worst $(1 - \alpha)$ probability mass for $L_A + L_B$ to confirm $\mathrm{CVaR}_\alpha(L_A + L_B) \le \mathrm{CVaR}_\alpha(L_A) + \mathrm{CVaR}_\alpha(L_B)$.` }
          ],
          explanation: S`Constructing the full combined loss distribution separates quantile-jump anomalies from coherent tail-average risk.`
        }
      ],
      flashCards: [
        {
          type: 'define',
          front: 'How does Expected Shortfall (CVaR) differ from Value-at-Risk (VaR)?',
          back: 'VaR is the alpha-quantile threshold where loss exceeds it with probability 1 - alpha; CVaR averages the severity of all losses across the worst (1 - alpha) tail mass and satisfies subadditivity.'
        },
        {
          type: 'why',
          front: 'Why use fractional Kelly rather than full Kelly under parameter uncertainty?',
          back: 'Expected return estimates contain substantial noise; half-Kelly retains 75% of peak quadratic log-growth while cutting variance to 25% and preventing negative growth when true mu is half the estimate.'
        },
        {
          type: 'how',
          front: 'How do you shrink a noisy sample mean return toward a skeptical prior?',
          back: 'Apply the Normal-Normal posterior weighted average $\\mu_{\\text{post}} = w \\bar{r} + (1 - w) \\mu_0$, where $w = \\frac{\\tau_0^2}{\\tau_0^2 + \\sigma^2/n}$.'
        }
      ],
      cliffhanger: {
        question: 'Return to growth-optimal sizing with your new Bayesian shrinkage lens: how does halving an estimated edge reshape the entire risk-reward frontier?',
        targetModuleId: 'quant-ml-risk',
        targetTopicId: 'kelly-sharpe-drawdowns',
        label: 'Revisit Kelly Sizing and Drawdowns'
      }
    }
  ];

  window.MATH_MODULES.push({
    id: 'quant-ml-risk',
    order: 30,
    title: 'Risk Sizing, Factors, Microstructure, and Financial ML Rigor',
    description: 'Apply mathematical rigor to position sizing, factor decomposition, execution costs, leakage-free validation, and regime uncertainty.',
    topics
  });
})();
