/* Original curriculum module: Stochastic Modeling, Optimization, and Asset Pricing.
   Scope disclaimer: These lessons teach mathematical modeling concepts and do not
   constitute investment advice. */
(function () {
  if (!window.MATH_MODULES) window.MATH_MODULES = [];
  const S = String.raw;

  window.MATH_MODULES.push({
    id: 'quant-stochastic',
    order: 29,
    title: 'Stochastic Modeling, Optimization, and Asset Pricing',
    description: 'Connect probability, calculus, linear algebra, and differential equations to inference, time series, simulation, optimization, and no-arbitrage valuation.',
    topics: [
      /* ============================================================
         TOPIC 1: statistical-inference-rigor
         ============================================================ */
      {
        id: 'statistical-inference-rigor',
        title: 'Estimation, Likelihood, and Multiple Testing',
        description: 'Derive maximum likelihood estimators, compute Fisher information bounds, adjust for simultaneous hypothesis tests, and diagnose misspecified likelihoods and optional stopping.',
        foundationRefs: [
          {
            moduleId: 'probability-statistics',
            topicId: 'sampling-inference',
            note: 'Sampling distributions, p-values, and confidence intervals ground parameter estimation and hypothesis testing.'
          },
          {
            moduleId: 'calculus-1',
            topicId: 'derivatives',
            note: 'First and second derivatives locate likelihood maxima and quantify local curvature.'
          }
        ],
        hook: {
          html: S`<div class="callout callout-puzzle"><h4>Puzzle: Twenty Tests and One Lucky Pattern</h4><p>A researcher evaluates $20$ independent noise series against a null hypothesis of zero mean at significance level $\alpha = 0.05$. Even when every true mean equals zero, the probability of observing at least one p-value below $0.05$ is $1 - 0.95^{20} \approx 0.642$. Reporting only the single surviving test turns random fluctuation into an apparent discovery.</p></div>`
        },
        whyExists: {
          html: S`<p>Statistical parameters govern stochastic models, yet real datasets provide finite samples corrupted by noise. Maximum likelihood supplies a principled estimation rule, Fisher information sets a fundamental variance floor for unbiased estimators, and multiplicity adjustments preserve error control when many hypotheses share one dataset. <em>Scope note: these lessons teach mathematical modeling concepts and do not constitute investment advice.</em></p>`
        },
        concept: {
          html: S`
            <p>Suppose observations $x_1, \dots, x_n$ are drawn independently from a density family $f(x \mid \theta)$. The <strong>likelihood function</strong> $L(\theta) = \prod_{i=1}^n f(x_i \mid \theta)$ evaluates how probable the observed data appear as a function of $\theta$. Because the logarithm is strictly increasing, maximizing the <strong>log-likelihood</strong> $\ell(\theta) = \sum_{i=1}^n \ln f(x_i \mid \theta)$ produces the same maximizer $\hat{\theta}_{\mathrm{MLE}}$ while converting products into sums.</p>
            <p>For an exponential waiting-time model $f(x \mid \lambda) = \lambda e^{-\lambda x}$ on $x > 0$, the log-likelihood is $\ell(\lambda) = n\ln\lambda - \lambda \sum_{i=1}^n x_i$. Setting $\ell'(\lambda) = n/\lambda - \sum_{i=1}^n x_i = 0$ yields $\hat{\lambda} = \frac{n}{\sum_{i=1}^n x_i} = 1/\bar{x}$, and $\ell''(\lambda) = -n/\lambda^2 < 0$ confirms a unique global maximum.</p>
            <p>The <strong>Fisher information</strong> $I_n(\theta) = \mathbb{E}[-\ell''(\theta)]$ measures the expected curvature of the log-likelihood. Sharp peaks carry large information and tight precision. Under regularity conditions, every unbiased estimator $\tilde{\theta}$ obeys the <strong>Cramér–Rao lower bound</strong> $\mathrm{Var}(\tilde{\theta}) \ge 1/I_n(\theta)$. For $n$ exponential observations, $I_n(\lambda) = n/\lambda^2$, so the asymptotic variance floor is $\lambda^2/n$.</p>
            <p><strong>Multiple testing</strong> breaks nominal error rates. Testing $m$ hypotheses simultaneously at threshold $\alpha$ allows false positives to accumulate. The <strong>Bonferroni correction</strong> replaces $\alpha$ with $\alpha/m$ to bound the family-wise error rate (FWER), the probability of even one false rejection. When moderate power matters more than zero tolerance for false alarms, the <strong>Benjamini–Hochberg (BH) procedure</strong> controls the expected <strong>false discovery rate (FDR)</strong> at level $q$: sort $p_{(1)} \le \dots \le p_{(m)}$, find the largest $k$ such that $p_{(k)} \le (k/m)q$, and reject hypotheses $1, \dots, k$.</p>
            <p><strong>Model misspecification</strong> alters estimator efficiency and robustness. Gaussian likelihood corresponds to squared-error loss, giving outliers quadratic leverage. When data follow heavy-tailed distributions such as Laplace noise $f(x \mid \mu) \propto e^{-|x-\mu|/b}$, the MLE is the sample median, which resists extreme spikes that destabilize the sample mean.</p>
            <p><strong>Adaptive stopping</strong> invalidates fixed-horizon p-values. Checking a running test statistic after every new batch and halting as soon as $p < 0.05$ compounds false-positive opportunities across looks. Valid sequential inference requires pre-specified alpha-spending boundaries or always-valid martingales.</p>
            <div class="callout callout-note"><h4>Scope Disclaimer</h4><p>All examples in this module illustrate mathematical and statistical modeling principles. They do not constitute investment, trading, or financial advice.</p></div>
          `
        },
        definition: {
          html: S`<p><strong>Maximum Likelihood and Information Bound:</strong> Given independent draws $x_1, \dots, x_n \sim f(\cdot \mid \theta)$, the maximum likelihood estimator is $\hat{\theta}_{\mathrm{MLE}} = \arg\max_\theta \sum_{i=1}^n \ln f(x_i \mid \theta)$. Under standard smoothness conditions allowing differentiation under the integral sign, Fisher information is $I_n(\theta) = \mathbb{E}[-\ell''(\theta)] = n\,\mathrm{Var}(\partial_\theta \ln f(X \mid \theta))$, and any unbiased estimator satisfies $\mathrm{Var}(\tilde{\theta}) \ge 1/I_n(\theta)$.</p>`
        },
        formalDefinitions: [
          {
            term: 'Fisher Information & Cramér–Rao Lower Bound',
            symbol: S`$\mathrm{Var}(\tilde{\theta}) \ge I_n(\theta)^{-1}$`,
            definition: S`For a regular parametric family with log-likelihood $\ell(\theta) = \sum_{i=1}^n \ln f(x_i \mid \theta)$, the Fisher information is $I_n(\theta) = \mathbb{E}[-\ell''(\theta)]$. Every unbiased estimator $\tilde{\theta}$ has variance bounded below by $1/I_n(\theta)$.`
          },
          {
            term: 'Bonferroni FWER vs. Benjamini–Hochberg FDR',
            symbol: S`$p_i \le \frac{\alpha}{m} \quad\text{vs.}\quad p_{(k)} \le \frac{k}{m}q$`,
            definition: S`Bonferroni rejects only p-values at or below $\alpha/m$ to bound $\mathbb{P}(\text{at least one false positive}) \le \alpha$. Benjamini–Hochberg rejects all $p_{(1)}, \dots, p_{(k^*)}$ up to the largest index $k^*$ satisfying $p_{(k^*)} \le (k^*/m)q$, controlling $\mathbb{E}[\text{false positives}/\max(\text{rejections}, 1)] \le q$ under independence.`
          }
        ],
        examples: [
          {
            title: 'Exponential arrival rate MLE and Fisher information',
            problem: S`An automated server records $n = 4$ inter-arrival waiting times (in minutes): $2, 3, 5, 6$. Compute the MLE $\hat{\lambda}$ for $f(x \mid \lambda) = \lambda e^{-\lambda x}$ and evaluate the plug-in Fisher information $I_4(\hat{\lambda})$ and variance floor.`,
            steps: [
              {
                title: 'Form the log-likelihood and stationary point',
                predict: S`Which derivative condition locates the maximum of $\ell(\lambda) = 4\ln\lambda - \lambda\sum x_i$?`,
                content: S`The sum of waiting times is $\sum_{i=1}^4 x_i = 2 + 3 + 5 + 6 = 16$. Differentiating $\ell(\lambda) = 4\ln\lambda - 16\lambda$ gives $\ell'(\lambda) = 4/\lambda - 16 = 0$, so $\hat{\lambda} = 4/16 = 0.25\text{ min}^{-1}$.`,
                why: S`Taking the logarithm turns the likelihood product into an additive function whose derivative isolates $\lambda$.`
              },
              {
                title: 'Verify concavity and compute information',
                content: S`The second derivative is $\ell''(\lambda) = -4/\lambda^2 < 0$ everywhere on $(0, \infty)$, confirming a global maximum. Plugging in $\hat{\lambda} = 0.25$ gives $I_4(\hat{\lambda}) = 4 / (0.25)^2 = 4 / 0.0625 = 64$.`,
                why: S`Large negative curvature indicates sharper localization of $\lambda$ around the peak.`
              },
              {
                title: 'Evaluate the Cramér–Rao variance floor',
                content: S`The lower bound on variance is $1/I_4(\hat{\lambda}) = 1/64 = 0.015625$, corresponding to a standard error scale of $1/\sqrt{64} = 0.125\text{ min}^{-1}$.`,
                why: S`Fisher information scales linearly with $n$, so the variance floor falls as $1/n$.`
              }
            ]
          },
          {
            title: 'Benjamini–Hochberg step-up screening',
            problem: S`Five independent tests yield p-values $0.055, 0.012, 0.420, 0.025, 0.090$. Determine which hypotheses are rejected under BH FDR control at $q = 0.10$, and compare with Bonferroni at $\alpha = 0.10$.`,
            steps: [
              {
                title: 'Sort p-values and assign rank thresholds',
                content: S`Sorted p-values are $p_{(1)}=0.012$, $p_{(2)}=0.025$, $p_{(3)}=0.055$, $p_{(4)}=0.090$, $p_{(5)}=0.420$. The BH thresholds $(k/5)(0.10)$ are $0.02, 0.04, 0.06, 0.08, 0.10$.`,
                why: 'The step-up rule compares each ordered p-value to its rank-proportional threshold.'
              },
              {
                title: 'Find the largest qualifying index',
                content: S`Checking from the largest rank downward: $p_{(5)}=0.420 > 0.10$ (fail), $p_{(4)}=0.090 > 0.08$ (fail), and $p_{(3)}=0.055 \le 0.06$ (pass). Therefore BH rejects ranks $1, 2,$ and $3$ ($0.012, 0.025, 0.055$).`,
                why: S`Even if an earlier rank failed, BH rejects every test with rank at most $k^*$.`
              },
              {
                title: 'Contrast with Bonferroni',
                content: S`Bonferroni requires $p_i \le 0.10/5 = 0.020$, so Bonferroni rejects only $p_{(1)} = 0.012$. BH trades a controlled expected fraction of false discoveries for greater detection power.`,
                why: 'FWER bounds the probability of any false alarm; FDR bounds the expected proportion of false alarms among discoveries.'
              }
            ]
          }
        ],
        selfStudyGuide: {
          title: 'Likelihood, Curvature, and Error Control',
          intro: 'Build a disciplined inference checklist before trusting any point estimate or p-value.',
          cards: [
            { title: 'Core Task', content: S`Estimate unknown model parameters from finite samples, bound estimation variance, and control false discoveries across simultaneous tests.` },
            { title: 'Method', content: S`Maximize $\ell(\theta) = \sum \ln f(x_i \mid \theta)$, verify $\ell''(\hat{\theta}) < 0$, compute $I_n(\theta)^{-1}$, and apply Bonferroni or Benjamini–Hochberg adjustments according to the error target.` },
            { title: 'Contrasting/Limiting Case', content: S`Under Gaussian noise, the sample mean minimizes squared error and achieves the Cramér–Rao bound. Under heavy-tailed Laplace noise, the sample median corresponds to the exact MLE and avoids extreme outlier distortion.` },
            { title: 'When This Method Fails', content: S`Fixed-horizon p-values and naive MLE standard errors fail under optional stopping (peeking until $p < 0.05$), unmodeled heavy tails, or strong dependence across observations that invalidates effective sample size $n$.` }
          ]
        },
        universityWalkthrough: {
          title: 'From Likelihood Score to Error-Rate Guarantees',
          intro: S`Trace how calculus on $\ell(\theta)$ connects to asymptotic uncertainty and hypothesis screening.`,
          sections: [
            { title: 'Core Argument', content: S`The score function $U(\theta) = \ell'(\theta)$ has zero expectation at the true parameter $\theta_0$ under regularity conditions. Its variance equals $\mathbb{E}[-\ell''(\theta_0)] = I_n(\theta_0)$, linking parameter sensitivity directly to estimator variance through Cauchy–Schwarz.` },
            { title: 'Worked Transfer Chain', content: S`For $X_i \sim \mathrm{Exp}(\lambda)$, $U(\lambda) = n/\lambda - \sum X_i$. Solving $U(\hat{\lambda}) = 0$ gives $\hat{\lambda} = 1/\bar{X}$. Since $I_n(\lambda) = n/\lambda^2$, doubling sample precision (halving standard error) requires quadrupling $n$. Testing $m$ such rate estimates simultaneously multiplies naive false-positive exposure unless adjusted.` },
            { title: 'Check for Understanding', content: S`Suppose a researcher runs a fixed-sample test every day for 30 days and stops immediately when $p < 0.05$. Explain why the reported $p$-value understates the true false-positive probability: it evaluates a single fixed look instead of the maximum statistic across 30 correlated looks.` }
          ]
        },
        exercises: [
          {
            difficulty: 'medium',
            question: S`For $n$ independent draws from $\mathrm{Exp}(\lambda)$ with density $\lambda e^{-\lambda x}$, what is the Fisher information $I_n(\lambda)$?`,
            options: [
              S`$n / \lambda^2$`,
              S`$n \lambda^2$`,
              S`$\lambda^2 / n$`,
              S`$n / \lambda$`
            ],
            correctIndex: 0,
            hint: S`<p>Compute the negative second derivative of $\ell(\lambda) = n\ln\lambda - \lambda\sum x_i$.</p>`,
            correctExplanation: S`$\ell'(\lambda) = n/\lambda - \sum x_i$, so $\ell''(\lambda) = -n/\lambda^2$ and $I_n(\lambda) = \mathbb{E}[-\ell''(\lambda)] = n/\lambda^2$.`,
            wrongExplanations: {
              1: S`The second derivative of $\ln\lambda$ contains $\lambda^{-2}$, placing $\lambda^2$ in the denominator.`,
              2: S`$\lambda^2/n$ is the Cramér–Rao variance lower bound $1/I_n(\lambda)$, the reciprocal of Fisher information.`,
              3: S`$n/\lambda$ is the magnitude of the first derivative term, omitting a second differentiation.`
            }
          },
          {
            difficulty: 'hard',
            question: S`A team tests a strategy continuously as new observations arrive, peeks at the Gaussian $z$-statistic after every $10$ observations, and stops as soon as $p < 0.05$. Why does the final reported p-value fail as evidence?`,
            options: [
              S`Repeated peeking selects the maximum across multiple looks, inflating the actual Type I error rate above $0.05$`,
              S`The Gaussian likelihood automatically reduces false positives when samples arrive sequentially`,
              S`Adaptive stopping lowers the Fisher information of every earlier observation to zero`,
              S`Checking more frequently forces the true parameter $\theta$ to shift toward zero`
            ],
            correctIndex: 0,
            hint: S`<p>Compare the event $\{|Z_T| > 1.96\}$ for fixed $T$ against $\{\max_{k} |Z_{t_k}| > 1.96\}$.</p>`,
            correctExplanation: S`Stopping at the first crossing tests the union of rejection events across all looks. That union probability exceeds the single-look threshold $0.05$, producing severe false-positive inflation.`,
            wrongExplanations: {
              1: S`Sequential peeking increases false positives; it never suppresses them.`,
              2: S`Fisher information depends on the likelihood curvature of the sample, leaving earlier observations informative.`,
              3: S`Observation schedules alter the sampling distribution of the test statistic while leaving the underlying parameter unchanged.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`Six independent exponential waiting times sum to $\sum_{i=1}^6 x_i = 24$. Compute the maximum likelihood estimate $\hat{\lambda}$.`,
            accept: [0.25, '1/4'],
            tolerance: 0.001,
            placeholder: 'Enter a decimal or fraction',
            hint: S`<p>Use $\hat{\lambda} = \frac{n}{\sum_{i=1}^n x_i}$.</p>`,
            explanation: S`Setting $\ell'(\lambda) = 6/\lambda - 24 = 0$ yields $\hat{\lambda} = 6/24 = 0.25$.`,
            solution: S`$\hat{\lambda} = \dfrac{6}{24} = 0.25$.`
          },
          {
            difficulty: 'medium',
            question: S`You run $m = 20$ simultaneous hypothesis tests with a family-wise error target $\alpha = 0.05$. Enter the Bonferroni per-test significance threshold.`,
            accept: [0.0025],
            tolerance: 0.0001,
            placeholder: 'Enter a decimal',
            hint: S`<p>Divide the family-wise error rate $\alpha$ by the total number of tests $m$.</p>`,
            explanation: S`Bonferroni sets $\alpha_{\mathrm{adj}} = 0.05 / 20 = 0.0025$ so the union bound limits FWER to $20 \times 0.0025 = 0.05$.`,
            solution: S`$\alpha_{\mathrm{adj}} = \dfrac{0.05}{20} = 0.0025$.`
          }
        ],
        strategySelect: [
          {
            difficulty: 'medium',
            scenario: S`Sensor residuals exhibit symmetric spikes far larger than Gaussian tails predict, and you must estimate the center parameter $\mu$ without letting single extreme outliers dominate.`,
            options: [
              S`Switch from Gaussian squared-error MLE to a heavy-tailed Laplace likelihood, yielding the sample median`,
              S`Apply Bonferroni correction to the sample mean formula`,
              S`Stop collecting observations the moment the sample mean equals the target value`,
              S`Square every residual twice before minimizing to amplify signal`
            ],
            correctIndex: 0,
            explanation: S`A Laplace likelihood maximizes $-\sum |x_i - \mu|$, producing the sample median whose influence function is bounded against extreme outliers.`,
            wrongExplanations: {
              1: S`Bonferroni adjusts hypothesis rejection thresholds; it leaves point-estimator outlier sensitivity unchanged.`,
              2: S`Optional stopping induces selection bias and degrades statistical validity.`,
              3: S`Fourth-power loss penalizes outliers even more aggressively than squared error, worsening sensitivity.`
            }
          }
        ],
        fadedExamples: [
          {
            difficulty: 'medium',
            problem: S`Four independent draws from $\mathrm{Exp}(\lambda)$ have total waiting time $\sum_{i=1}^4 x_i = 20$. Compute the MLE $\hat{\lambda}$ and the plug-in Fisher information $I_4(\hat{\lambda})$.`,
            steps: [
              { given: S`The log-likelihood is $\ell(\lambda) = 4\ln\lambda - 20\lambda$, so $\ell'(\lambda) = 4/\lambda - 20$ and $I_4(\lambda) = 4/\lambda^2$.` },
              {
                prompt: S`Solve $\ell'(\hat{\lambda}) = 0$ and enter $\hat{\lambda}$.`,
                accept: [0.2, '1/5'],
                tolerance: 0.001,
                explanation: S`$4/\hat{\lambda} = 20$ gives $\hat{\lambda} = 4/20 = 0.2$.`,
                wrongHint: S`Divide the sample count $n = 4$ by the sum $20$.`
              },
              {
                prompt: S`Evaluate the plug-in Fisher information $I_4(\hat{\lambda}) = 4/\hat{\lambda}^2$.`,
                accept: [100],
                tolerance: 0.01,
                explanation: S`$I_4(0.2) = 4 / (0.2)^2 = 4 / 0.04 = 100$.`,
                wrongHint: S`Square $0.2$ to get $0.04$, then divide $4$ by $0.04$.`
              }
            ],
            completionMessage: S`You obtained both the exponential MLE ($\hat{\lambda} = 0.2$) and its curvature-based information ($I_4 = 100$).`
          }
        ],
        stepBuilder: [
          {
            difficulty: 'medium',
            question: S`Construct the correct workflow for computing an MLE and guarding against multiplicity across $m$ candidate models.`,
            steps: [
              { content: S`Write the log-likelihood $\ell(\theta) = \sum_{i=1}^n \ln f(x_i \mid \theta)$ matching the plausible tail behavior of the residuals.` },
              { content: S`Solve $\ell'(\hat{\theta}) = 0$ and verify $\ell''(\hat{\theta}) < 0$ so the stationary point is a maximum.` },
              { content: S`Evaluate $I_n(\hat{\theta}) = \mathbb{E}[-\ell''(\hat{\theta})]$ to establish the Cramér–Rao variance floor $1/I_n(\hat{\theta})$.` },
              { content: S`Apply Bonferroni ($\alpha/m$) for strict FWER control or Benjamini–Hochberg ($p_{(k)} \le (k/m)q$) for FDR control before reporting discoveries.` }
            ],
            explanation: S`Checking tail assumptions, curvature, and multiplicity in sequence prevents overconfident estimates and inflated false positives.`
          }
        ],
        flashCards: [
          { type: 'define', front: 'What does Fisher information measure?', back: 'The expected negative second derivative of the log-likelihood, measuring curvature at the parameter value and setting the reciprocal Cramér–Rao variance floor.' },
          { type: 'why', front: 'Why does optional stopping inflate false-positive rates?', back: 'Repeatedly checking and stopping when p drops below 0.05 evaluates the union of rejection events across looks, raising Type I error above the single-look threshold.' },
          { type: 'how', front: 'How do you apply Benjamini–Hochberg FDR control at level q?', back: 'Sort m p-values in ascending order, find the largest rank k with $p_{(k)} \\le (k/m)q$, and reject all hypotheses ranked 1 through k.' }
        ],
        stuckGuide: {
          html: S`<div class="callout callout-tip"><h4>Verify Tails and Looks First</h4><p>Before computing a test statistic, ask two questions: does the likelihood match heavy tails, and was the stopping sample size fixed in advance?</p></div><div class="callout callout-warning"><h4>Do Not Invert Information Twice</h4><p>Fisher information is $I_n(\theta) = n/\lambda^2$ for $\mathrm{Exp}(\lambda)$; the variance floor is its reciprocal $\lambda^2/n$.</p></div>`
        },
        cliffhanger: {
          question: 'When observations arrive in time order and depend on their own past values, how do independence assumptions fail and what replaces variance as the test of stability?',
          targetModuleId: 'quant-stochastic',
          targetTopicId: 'time-series-stationarity',
          label: 'Continue to Time Series and Stationarity'
        }
      },

      /* ============================================================
         TOPIC 2: time-series-stationarity
         ============================================================ */
      {
        id: 'time-series-stationarity',
        title: 'Time Series: Stationarity, ARMA, and Volatility Clustering',
        description: 'Analyze AR(1) stationarity conditions, unconditional variance, spurious random-walk regressions, deterministic versus stochastic trends, and GARCH conditional heteroskedasticity.',
        foundationRefs: [
          {
            moduleId: 'probability-statistics',
            topicId: 'correlation-regression',
            note: 'Covariance, correlation, and least-squares regression underpin autocorrelation diagnostics and trend estimation.'
          },
          {
            moduleId: 'landau-math',
            topicId: 'eigenmodes',
            note: 'Eigenvalues of companion matrices determine whether linear recurrence modes decay or explode.'
          }
        ],
        hook: {
          html: S`<div class="callout callout-puzzle"><h4>Puzzle: High $R^2$ Between Two Coin-Flip Walks</h4><p>Generate two completely independent random walks $X_t = X_{t-1} + \varepsilon_t$ and $Y_t = Y_{t-1} + \eta_t$ over $T = 500$ steps. Regress $Y_t$ on $X_t$ and you routinely obtain $|t| > 10$ and $R^2 > 0.6$, even though the two series share zero causal connection.</p></div>`
        },
        whyExists: {
          html: S`<p>Sequential observations violate independence. ARMA models separate predictable persistence from unpredictable shocks, unit-root diagnostics prevent spurious regression illusions, and ARCH/GARCH processes capture volatility clustering where calm periods follow calm periods and turbulent shocks arrive in bursts.</p>`
        },
        concept: {
          html: S`
            <p>A time series $\{X_t\}$ is <strong>weakly (covariance) stationary</strong> if its mean $\mathbb{E}[X_t] = \mu$ is constant, its variance $\mathrm{Var}(X_t) = \gamma_0 < \infty$ is constant, and its autocovariance $\mathrm{Cov}(X_t, X_{t-k}) = \gamma_k$ depends solely on lag $k$.</p>
            <p>Consider the first-order autoregressive process $\mathrm{AR}(1)$: $X_t = \phi X_{t-1} + \varepsilon_t$, where $\varepsilon_t$ is zero-mean white noise with variance $\sigma^2$ independent of $X_{t-1}$. Taking variances of a stationary solution yields $\gamma_0 = \phi^2 \gamma_0 + \sigma^2$, so $\gamma_0 = \sigma^2 / (1 - \phi^2)$. This finite positive variance exists precisely when <strong>$|\phi| < 1$</strong>, matching the eigenmode decay condition for a one-dimensional linear map. Its lag-$k$ autocorrelation decays geometrically as $\rho_k = \phi^{|k|}$.</p>
            <p>Combining autoregressive memory with moving-average shocks yields <strong>$\mathrm{ARMA}(p, q)$</strong>: $X_t = \sum_{i=1}^p \phi_i X_{t-i} + \varepsilon_t + \sum_{j=1}^q \theta_j \varepsilon_{t-j}$. Writing the AR part as a first-order companion matrix reduces stationarity to requiring all eigenvalues to lie strictly inside the unit circle ($|\lambda| < 1$).</p>
            <p>When $\phi = 1$, the process is a <strong>random walk</strong> (unit root) with growing variance $\mathrm{Var}(X_t) = t\sigma^2$. Regressing one independent random walk on another generates <strong>spurious regression</strong>: ordinary least squares $t$-statistics diverge as sample length $T \to \infty$ because sample variance grows faster than sampling denominators assume. Always compare a <strong>trend-stationary</strong> series ($Y_t = a + bt + \varepsilon_t$, where deviations decay back to a linear trend after detrending) against a <strong>difference-stationary</strong> series ($Y_t = Y_{t-1} + c + \varepsilon_t$, where shocks persist permanently until first-differencing $\Delta Y_t = Y_t - Y_{t-1}$ removes the unit root).</p>
            <p>Even when returns or residuals are uncorrelated, their squared magnitudes often correlate strongly. In an <strong>$\mathrm{ARCH}(1)$</strong> or <strong>$\mathrm{GARCH}(1,1)$</strong> model, $\varepsilon_t = \sigma_t z_t$ with $z_t \sim (0,1)$ i.i.d. and conditional variance $\sigma_t^2 = \omega + \alpha \varepsilon_{t-1}^2 + \beta \sigma_{t-1}^2$ ($\omega > 0, \alpha \ge 0, \beta \ge 0$). Covariance stationarity requires <strong>$\alpha + \beta < 1$</strong>, giving unconditional variance $\mathbb{E}[\sigma_t^2] = \omega / (1 - \alpha - \beta)$.</p>
          `
        },
        definition: {
          html: S`<p><strong>AR(1) Stationarity and GARCH Variance Persistence:</strong> The $\mathrm{AR}(1)$ recurrence $X_t = \phi X_{t-1} + \varepsilon_t$ with $\mathrm{Var}(\varepsilon_t) = \sigma^2$ admits a unique weakly stationary solution when $|\phi| < 1$, with $\mathrm{Var}(X_t) = \sigma^2 / (1 - \phi^2)$ and $\rho_k = \phi^{|k|}$. The $\mathrm{GARCH}(1,1)$ variance recursion $\sigma_t^2 = \omega + \alpha \varepsilon_{t-1}^2 + \beta \sigma_{t-1}^2$ is weakly stationary when $\alpha + \beta < 1$, with long-run variance $\omega / (1 - \alpha - \beta)$.</p>`
        },
        formalDefinitions: [
          {
            term: 'AR(1) Weak Stationarity',
            symbol: S`$|\phi| < 1,\quad \gamma_0 = \frac{\sigma^2}{1 - \phi^2}$`,
            definition: S`For $X_t = \phi X_{t-1} + \varepsilon_t$ with uncorrelated zero-mean noise $\mathrm{Var}(\varepsilon_t) = \sigma^2$, the condition $|\phi| < 1$ guarantees bounded variance $\gamma_0 = \sigma^2/(1 - \phi^2)$ and exponentially decaying autocorrelation $\rho_k = \phi^{|k|}$.`
          },
          {
            term: 'GARCH(1,1) Conditional Variance',
            symbol: S`$\sigma_t^2 = \omega + \alpha \varepsilon_{t-1}^2 + \beta \sigma_{t-1}^2$`,
            definition: S`With $\omega > 0$ and $\alpha, \beta \ge 0$, the conditional variance adapts to recent squared shocks $\varepsilon_{t-1}^2$ and prior variance $\sigma_{t-1}^2$. When $\alpha + \beta < 1$, unconditional variance converges to $\bar{\sigma}^2 = \omega / (1 - \alpha - \beta)$.`
          }
        ],
        examples: [
          {
            title: 'AR(1) unconditional variance and autocorrelation decay',
            problem: S`An $\mathrm{AR}(1)$ process satisfies $X_t = 0.6 X_{t-1} + \varepsilon_t$ with $\mathrm{Var}(\varepsilon_t) = 4$. Verify stationarity and compute its unconditional variance, standard deviation, and lag-2 autocorrelation.`,
            steps: [
              {
                title: 'Check the stability condition',
                predict: S`Does $\phi = 0.6$ yield a bounded unconditional variance, and how do you compute $\gamma_0$?`,
                content: S`Because $|\phi| = 0.6 < 1$, the process is weakly stationary. Solving $\gamma_0 = 0.6^2 \gamma_0 + 4$ gives $0.64 \gamma_0 = 4$, so $\gamma_0 = 4 / 0.64 = 6.25$.`,
                why: S`Each prior shock shrinks geometrically by factor $\phi^2$ in variance contribution, yielding a convergent geometric series.`
              },
              {
                title: 'Extract standard deviation and lag-2 autocorrelation',
                content: S`The unconditional standard deviation is $\sqrt{6.25} = 2.5$. The lag-2 autocorrelation is $\rho_2 = \phi^2 = 0.6^2 = 0.36$.`,
                why: S`Autocorrelations satisfy the Yule–Walker recursion $\rho_k = \phi \rho_{k-1}$ starting from $\rho_0 = 1$.`
              }
            ]
          },
          {
            title: 'GARCH(1,1) volatility shock response',
            problem: S`A $\mathrm{GARCH}(1,1)$ model has $\omega = 0.2$, $\alpha = 0.1$, and $\beta = 0.8$. Find the long-run variance and the updated variance $\sigma_t^2$ following a shock $\varepsilon_{t-1} = 2$ when $\sigma_{t-1}^2 = 2$.`,
            steps: [
              {
                title: 'Compute long-run variance',
                content: S`Since $\alpha + \beta = 0.1 + 0.8 = 0.9 < 1$, the variance process is stationary with $\bar{\sigma}^2 = 0.2 / (1 - 0.9) = 2.0$.`,
                why: S`Persistence below $1$ ensures volatility shocks eventually revert toward $\bar{\sigma}^2$.`
              },
              {
                title: 'Update one step forward',
                content: S`Substituting $\varepsilon_{t-1}^2 = 4$ and $\sigma_{t-1}^2 = 2$ gives $\sigma_t^2 = 0.2 + 0.1(4) + 0.8(2) = 0.2 + 0.4 + 1.6 = 2.2$.`,
                why: S`Because $\alpha$ weights the squared innovation and $\beta$ weights prior variance, large shocks elevate future conditional variance.`
              }
            ]
          }
        ],
        selfStudyGuide: {
          title: 'Diagnosing Persistence and Variance Clustering',
          intro: 'Check mean stability, unit roots, and conditional variance before fitting regression models to sequential data.',
          cards: [
            { title: 'Core Task', content: S`Determine whether a time series is stationary, quantify its variance and autocorrelation decay, and model time-varying dispersion.` },
            { title: 'Method', content: S`Verify $|\phi| < 1$ (or companion eigenvalue magnitudes $< 1$) for ARMA, inspect unit roots via differencing tests, and check squared residuals for ARCH/GARCH clustering with $\alpha + \beta < 1$.` },
            { title: 'Contrasting/Limiting Case', content: S`A trend-stationary series $Y_t = a + bt + \varepsilon_t$ reverts to the line $a + bt$ after detrending. A random walk with drift $Y_t = Y_{t-1} + c + \varepsilon_t$ absorbs every shock permanently and requires first-differencing $\Delta Y_t$.` },
            { title: 'When This Method Fails', content: S`Standard OLS regression fails on non-stationary random walks by producing spurious high $R^2$ and divergent $t$-statistics. Constant-variance ARMA fails to warn of elevated risk during clustered volatility bursts.` }
          ]
        },
        universityWalkthrough: {
          title: 'Unit Roots, Eigenmodes, and Conditional Heteroskedasticity',
          intro: 'Link linear recurrence stability directly to econometric regression safety.',
          sections: [
            { title: 'Core Argument', content: S`Rewriting an $\mathrm{AR}(p)$ equation as a first-order vector system $z_t = A z_{t-1} + e_t$ shows that its stability is identical to eigenmode decay: $\lim_{k \to \infty} A^k = 0$ holds precisely when the spectral radius satisfies $\rho(A) < 1$.` },
            { title: 'Worked Transfer Chain', content: S`For $\mathrm{AR}(1)$, $A = (\phi)$ has eigenvalue $\lambda = \phi$. At $\phi = 1$, the eigenvalue sits on the unit circle, shocks accumulate as $X_t = \sum_{s=1}^t \varepsilon_s$, and $\mathrm{Var}(X_t) = t\sigma^2 \to \infty$. Differencing applies the operator $(1 - L)$ to eliminate that unit eigenvalue, restoring a stationary series suitable for regression.` },
            { title: 'Check for Understanding', content: S`A series displays zero sample autocorrelation across all lags, yet its squared values display $\hat{\rho}_1(\varepsilon^2) = 0.45$. Explain why the series is uncorrelated yet dependent, and name an appropriate variance model.` }
          ]
        },
        exercises: [
          {
            difficulty: 'medium',
            question: S`Which condition guarantees that the $\mathrm{AR}(1)$ model $X_t = \phi X_{t-1} + \varepsilon_t$ has a unique weakly stationary solution with finite variance $\sigma^2/(1 - \phi^2)$?`,
            options: [
              S`$|\phi| < 1$`,
              S`$\phi > 0$`,
              S`$|\phi| = 1$`,
              S`$\phi^2 > 1$`
            ],
            correctIndex: 0,
            hint: S`<p>Examine the denominator $1 - \phi^2$ and the geometric decay of $\phi^k$.</p>`,
            correctExplanation: S`Both $\gamma_0 = \sigma^2/(1 - \phi^2) > 0$ and decaying autocovariances require $\phi^2 < 1$, equivalently $|\phi| < 1$.`,
            wrongExplanations: {
              1: S`Positive values such as $\phi = 1.5$ cause exponential explosion, while $\phi = -0.5$ is stationary.`,
              2: S`At $|\phi| = 1$ the denominator vanishes and variance grows linearly with time as a unit-root process.`,
              3: S`When $\phi^2 > 1$, the variance formula becomes negative and shocks amplify geometrically.`
            }
          },
          {
            difficulty: 'hard',
            question: S`Two analysts examine a trending series $Y_t$. Analyst A removes a fitted straight line $a + bt$, whereas Analyst B takes first differences $\Delta Y_t = Y_t - Y_{t-1}$. When does Analyst A's detrending fail to achieve stationarity?`,
            options: [
              S`When $Y_t$ is difference-stationary (a random walk with drift), because accumulated shocks leave growing variance around any fixed line`,
              S`When $Y_t$ is trend-stationary with i.i.d. Gaussian noise around $a + bt$`,
              S`When $\alpha + \beta < 1$ in the residual GARCH(1,1) equation`,
              S`Whenever the sample size $T$ exceeds $100$ observations`
            ],
            correctIndex: 0,
            hint: S`<p>Compute $\mathrm{Var}(Y_t - a - bt)$ when $Y_t = Y_0 + ct + \sum_{s=1}^t \varepsilon_s$.</p>`,
            correctExplanation: S`Subtracting $ct$ from a random walk with drift leaves $\sum_{s=1}^t \varepsilon_s$, whose variance $t\sigma^2$ still diverges with time. Only first-differencing removes the stochastic trend.`,
            wrongExplanations: {
              1: S`Linear detrending recovers stationary white noise exactly when the process is trend-stationary.`,
              2: S`Stationary GARCH variance bounds unconditional variance rather than creating a unit root.`,
              3: S`Larger sample sizes clarify whether a trend is deterministic or stochastic; they never break valid detrending.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`An $\mathrm{AR}(1)$ process satisfies $X_t = 0.8 X_{t-1} + \varepsilon_t$ with innovation variance $\sigma^2 = 9$. Compute its unconditional variance $\gamma_0$.`,
            accept: [25],
            tolerance: 0.01,
            placeholder: 'Enter a number',
            hint: S`<p>Substitute $\phi = 0.8$ and $\sigma^2 = 9$ into $\gamma_0 = \sigma^2 / (1 - \phi^2)$.</p>`,
            explanation: S`$1 - 0.8^2 = 1 - 0.64 = 0.36$, so $\gamma_0 = 9 / 0.36 = 25$.`,
            solution: S`$\gamma_0 = \dfrac{9}{1 - 0.8^2} = \dfrac{9}{0.36} = 25$.`
          },
          {
            difficulty: 'medium',
            question: S`A stationary $\mathrm{GARCH}(1,1)$ model has parameters $\omega = 0.15$, $\alpha = 0.12$, and $\beta = 0.78$. Compute its unconditional long-run variance.`,
            accept: [1.5, '3/2'],
            tolerance: 0.001,
            placeholder: 'Enter a decimal or fraction',
            hint: S`<p>Use $\bar{\sigma}^2 = \omega / (1 - \alpha - \beta)$.</p>`,
            explanation: S`$\alpha + \beta = 0.12 + 0.78 = 0.90$, so $\bar{\sigma}^2 = 0.15 / (1 - 0.90) = 0.15 / 0.10 = 1.5$.`,
            solution: S`$\bar{\sigma}^2 = \dfrac{0.15}{1 - 0.12 - 0.78} = 1.5$.`
          }
        ],
        strategySelect: [
          {
            difficulty: 'medium',
            scenario: S`An analyst reports $R^2 = 0.84$ from regressing cumulative level series $Y_t$ on another cumulative level series $X_t$, both exhibiting drifting wandering paths without obvious mean reversion.`,
            options: [
              S`Test both series for unit roots first and regress stationary transformations such as first differences $\Delta Y_t$ on $\Delta X_t$`,
              S`Accept the high $R^2$ immediately as proof of strong causation`,
              S`Increase the polynomial degree of $X_t$ to raise $R^2$ closer to $1$`,
              S`Assume the residual variance equals $\sigma^2/(1 - \phi^2)$ with $\phi = 1$`
            ],
            correctIndex: 0,
            explanation: S`Independent random walks generate spurious high $R^2$ values; checking unit roots and differencing removes non-stationary drift before evaluating linear association.`,
            wrongExplanations: {
              1: S`High $R^2$ between integrated series frequently arises from independent wandering paths with zero true relation.`,
              2: S`Adding nonlinear powers compounds overfitting on non-stationary trends.`,
              3: S`At $\phi = 1$ the denominator $1 - \phi^2$ vanishes, so the stationary variance formula fails to apply.`
            }
          }
        ],
        fadedExamples: [
          {
            difficulty: 'easy',
            problem: S`For the $\mathrm{AR}(1)$ process $X_t = 0.5 X_{t-1} + \varepsilon_t$ with $\mathrm{Var}(\varepsilon_t) = 3$, compute the unconditional variance $\gamma_0$.`,
            steps: [
              { given: S`Since $|\phi| = 0.5 < 1$, the process is stationary and $\gamma_0 = \sigma^2 / (1 - \phi^2)$.` },
              {
                prompt: S`Compute the denominator $1 - \phi^2$.`,
                accept: [0.75, '3/4'],
                tolerance: 0.001,
                explanation: S`$1 - (0.5)^2 = 1 - 0.25 = 0.75$.`,
                wrongHint: S`Square $0.5$ first, then subtract from $1$.`
              },
              {
                prompt: S`Compute the unconditional variance $\gamma_0 = 3 / 0.75$.`,
                accept: [4],
                tolerance: 0.001,
                explanation: S`$3 / 0.75 = 3 / (3/4) = 4$.`,
                wrongHint: S`Divide the innovation variance $3$ by $0.75$.`
              }
            ],
            completionMessage: S`You verified stationarity and evaluated the exact AR(1) unconditional variance $\gamma_0 = 4$.`
          }
        ],
        stepBuilder: [
          {
            difficulty: 'medium',
            question: S`Order the diagnostic steps before interpreting a regression between two sequential series $X_t$ and $Y_t$.`,
            steps: [
              { content: S`Plot both level series and check for persistent drift, wandering behavior, or changing dispersion over time.` },
              { content: S`Test whether each series is trend-stationary or difference-stationary (unit root).` },
              { content: S`Transform non-stationary series via detrending or first-differencing to remove unit roots and prevent spurious regression.` },
              { content: S`Fit the regression and inspect residuals and squared residuals for autocorrelation and ARCH/GARCH volatility clustering.` }
            ],
            explanation: S`Establishing stationarity first protects hypothesis tests from spurious correlations while residual diagnostics expose conditional heteroskedasticity.`
          }
        ],
        flashCards: [
          { type: 'define', front: 'What defines weak (covariance) stationarity?', back: 'Constant finite mean, constant finite variance, and autocovariances that depend solely on time lag k rather than calendar time t.' },
          { type: 'why', front: 'Why do regressions between independent random walks appear strongly significant?', back: 'Non-stationary variance grows with time t, causing OLS t-statistics and $R^2$ values to diverge even when true correlation is zero.' },
          { type: 'how', front: 'How do you check whether a GARCH(1,1) model has a finite long-run variance?', back: 'Verify $\\alpha \\ge 0$, $\\beta \\ge 0$, $\\omega > 0$, and $\\alpha + \\beta < 1$; then compute $\\omega / (1 - \\alpha - \\beta)$.' }
        ],
        stuckGuide: {
          html: S`<div class="callout callout-tip"><h4>Square $\phi$ Inside the Denominator</h4><p>For AR(1) variance $\sigma^2/(1 - \phi^2)$, square $\phi$ before subtracting from $1$. Using $1 - \phi$ is the GARCH-like mistake for linear persistence.</p></div><div class="callout callout-warning"><h4>Zero Autocorrelation Does Not Imply Independence</h4><p>GARCH innovations have zero linear correlation across lags yet strong correlation in squared magnitudes $\varepsilon_t^2$.</p></div>`
        },
        cliffhanger: {
          question: 'Once you estimate means and covariances from stationary series, how do you turn those matrices into optimal allocations without magnifying tiny estimation errors?',
          targetModuleId: 'quant-stochastic',
          targetTopicId: 'applied-convex-optimization',
          label: 'Continue to Convex Optimization and Portfolios'
        }
      },

      /* ============================================================
         TOPIC 3: applied-convex-optimization
         ============================================================ */
      {
        id: 'applied-convex-optimization',
        title: 'Convex Optimization, KKT Conditions, and Mean-Variance Portfolios',
        description: 'Solve constrained quadratic programs using Lagrange multipliers and KKT active constraints, contrast convex global optima with non-convex traps, and diagnose ill-conditioned covariance amplification.',
        foundationRefs: [
          {
            moduleId: 'calculus3',
            topicId: 'partial-derivatives',
            note: 'Gradients and Hessians identify stationary points and local curvature in multivariable optimization.'
          },
          {
            moduleId: 'precalculus',
            topicId: 'systems-matrices',
            note: 'Matrix inverses, positive definiteness, and linear systems solve quadratic optimality equations.'
          },
          {
            moduleId: 'landau-math',
            topicId: 'variational-calculus',
            note: 'Stationarity of constrained objectives generalizes directly to Lagrange multiplier rules.'
          }
        ],
        hook: {
          html: S`<div class="callout callout-puzzle"><h4>Puzzle: Why the Noisier Asset Gets Zero Penalty</h4><p>Suppose two uncorrelated assets have variances $\sigma_1^2 = 1$ and $\sigma_2^2 = 3$. Putting $100\%$ into the safer asset gives portfolio variance $1.00$. Shifting $25\%$ into the riskier asset lowers total portfolio variance to $(0.75)^2(1) + (0.25)^2(3) = 0.75$. Diversification strictly beats choosing the safest single asset.</p></div>`
        },
        whyExists: {
          html: S`<p>Allocation and calibration problems minimize quadratic objectives subject to budgets and bounds. Convexity guarantees that every Karush–Kuhn–Tucker (KKT) stationary point is globally optimal, whereas non-convex objectives trap local solvers and ill-conditioned covariance matrices turn small data noise into extreme, unstable weights.</p>`
        },
        concept: {
          html: S`
            <p>Consider the minimum-variance portfolio problem with covariance matrix $\Sigma \succ 0$ and budget constraint $\mathbf{1}^T w = 1$: minimize $\frac{1}{2} w^T \Sigma w$ subject to $\mathbf{1}^T w = 1$. Introducing Lagrange multiplier $\nu$, the Lagrangian is $\mathcal{L}(w, \nu) = \frac{1}{2} w^T \Sigma w - \nu(\mathbf{1}^T w - 1)$. Setting $\nabla_w \mathcal{L} = \Sigma w - \nu\mathbf{1} = 0$ yields $w^* = \Sigma^{-1}\mathbf{1} / (\mathbf{1}^T \Sigma^{-1}\mathbf{1})$.</p>
            <p>For two <strong>uncorrelated</strong> assets with variances $\sigma_1^2$ and $\sigma_2^2$, $\Sigma = \mathrm{diag}(\sigma_1^2, \sigma_2^2)$, giving the inverse-variance weighting:</p>
            $$w_1^* = \frac{\sigma_2^2}{\sigma_1^2 + \sigma_2^2}, \qquad w_2^* = \frac{\sigma_1^2}{\sigma_1^2 + \sigma_2^2}, \qquad \mathrm{Var}(w^*) = \frac{\sigma_1^2 \sigma_2^2}{\sigma_1^2 + \sigma_2^2}.$$
            <p>Adding inequality constraints such as long-only bounds $w_i \ge 0$ (written $g_i(w) = -w_i \le 0$) requires the <strong>KKT conditions</strong>. For a convex problem, $w^*$ is globally optimal if there exist multipliers $\lambda_i$ and $\nu$ satisfying: (1) <em>primal feasibility</em> ($g_i(w^*) \le 0$, $\mathbf{1}^T w^* = 1$), (2) <em>dual feasibility</em> ($\lambda_i \ge 0$), (3) <em>complementary slackness</em> ($\lambda_i g_i(w^*) = 0$), and (4) <em>stationarity</em> ($\nabla f(w^*) + \sum_i \lambda_i \nabla g_i(w^*) + \nu \nabla h(w^*) = 0$). Whenever $w_i^* > 0$, complementary slackness forces $\lambda_i = 0$; whenever the constraint binds at $w_i^* = 0$, $\lambda_i \ge 0$ acts as the marginal shadow penalty keeping the weight nonnegative.</p>
            <p>When an objective is <strong>non-convex</strong>, vanishing gradient points can be local minima, maxima, or saddle points. Gradient solvers initialized in the wrong basin stall at suboptimal local traps with no global optimality certificate.</p>
            <p>Finally, even a strictly convex quadratic problem suffers from <strong>ill-conditioning</strong> when assets are strongly correlated. The <strong>condition number</strong> $\kappa(\Sigma) = \lambda_{\max} / \lambda_{\min}$ bounds relative sensitivity of linear solves $\Sigma w = b$: a relative perturbation $\delta b / \|b\|$ can amplify into $\kappa(\Sigma)$ times larger relative weight errors $\delta w / \|w\|$. Shrinkage or ridge regularization ($\Sigma + \tau I$) lifts $\lambda_{\min}$ and stabilizes optimization.</p>
          `
        },
        definition: {
          html: S`<p><strong>KKT Conditions for Constrained Optimization:</strong> For minimizing $f(w)$ subject to $g_i(w) \le 0$ and $h_j(w) = 0$, the KKT conditions are primal feasibility, dual feasibility ($\lambda_i \ge 0$), complementary slackness ($\lambda_i g_i(w^*) = 0$), and Lagrangian stationarity $\nabla f(w^*) + \sum_i \lambda_i \nabla g_i(w^*) + \sum_j \nu_j \nabla h_j(w^*) = 0$. When $f$ and all $g_i$ are convex and $h_j$ are affine (under mild constraint qualification), KKT conditions are both necessary and sufficient for global optimality.</p>`
        },
        formalDefinitions: [
          {
            term: 'Complementary Slackness',
            symbol: S`$\lambda_i \ge 0,\; g_i(w^*) \le 0,\; \lambda_i g_i(w^*) = 0$`,
            definition: S`For each inequality constraint $g_i(w) \le 0$, either the constraint is strictly inactive ($g_i(w^*) < 0$) and its multiplier vanishes ($\lambda_i = 0$), or the constraint binds actively ($g_i(w^*) = 0$) with a nonnegative shadow multiplier $\lambda_i \ge 0$.`
          },
          {
            term: 'Spectral Condition Number',
            symbol: S`$\kappa(\Sigma) = \frac{\lambda_{\max}(\Sigma)}{\lambda_{\min}(\Sigma)}$`,
            definition: S`For a symmetric positive-definite covariance matrix $\Sigma$, $\kappa(\Sigma)$ measures the ratio of largest to smallest eigenvalue variance directions. Large $\kappa(\Sigma)$ amplifies input estimation errors during matrix inversion $\Sigma^{-1}$.`
          }
        ],
        examples: [
          {
            title: 'Minimum-variance two-asset portfolio',
            problem: S`Two uncorrelated assets have variances $\sigma_1^2 = 4$ and $\sigma_2^2 = 12$. Use Lagrange multipliers to find optimal weights $(w_1^*, w_2^*)$ summing to $1$ and the resulting portfolio variance.`,
            steps: [
              {
                title: 'Solve the constrained first-order system',
                predict: S`Which asset should receive the larger weight when minimizing $4w_1^2 + 12(1 - w_1)^2$?`,
                content: S`Asset 1 is less volatile, so it takes the larger weight. Setting $\frac{d}{dw_1}[4w_1^2 + 12(1 - w_1)^2] = 8w_1 - 24(1 - w_1) = 32w_1 - 24 = 0$ gives $w_1^* = 24/32 = 0.75$ and $w_2^* = 0.25$.`,
                why: S`Weights allocate inversely proportional to asset variance: $w_1^*/w_2^* = \sigma_2^2/\sigma_1^2 = 3$.`
              },
              {
                title: 'Verify minimum portfolio variance',
                content: S`Portfolio variance is $(0.75)^2(4) + (0.25)^2(12) = 2.25 + 0.75 = 3$, matching $\frac{4 \cdot 12}{4 + 12} = 3$.`,
                why: S`The combined variance is strictly lower than either individual asset variance ($4$ and $12$).`
              }
            ]
          },
          {
            title: 'Active inequality constraint via KKT',
            problem: S`Minimize $f(w) = (w - 3)^2$ subject to $g(w) = w - 1 \le 0$. Verify the KKT solution and multiplier $\lambda^*$.`,
            steps: [
              {
                title: 'Check the unconstrained optimum',
                content: S`The unconstrained minimizer $w = 3$ violates $w - 1 \le 0$, so the boundary constraint must be active at $w^* = 1$.`,
                why: S`Because $f$ is strictly decreasing on $(-\infty, 3]$, pushing $w$ as large as feasibility allows minimizes $f$.`
              },
              {
                title: 'Verify stationarity and dual feasibility',
                content: S`Stationarity requires $f'(w^*) + \lambda^* g'(w^*) = 2(1 - 3) + \lambda^*(1) = 0$, giving $\lambda^* = 4 \ge 0$. Complementary slackness holds because $\lambda^*(w^* - 1) = 4(0) = 0$.`,
                why: 'A strictly positive multiplier confirms that relaxing the upper bound would lower the objective value.'
              }
            ]
          }
        ],
        selfStudyGuide: {
          title: 'Optimality Conditions and Numerical Stability',
          intro: 'Check convexity, active constraints, and matrix conditioning before trusting optimizer outputs.',
          cards: [
            { title: 'Core Task', content: S`Minimize portfolio variance or quadratic loss subject to linear budget and inequality constraints.` },
            { title: 'Method', content: S`Write the Lagrangian, verify KKT primal/dual feasibility and complementary slackness, and compute $\kappa(\Sigma) = \lambda_{\max}/\lambda_{\min}$ before inverting $\Sigma$.` },
            { title: 'Contrasting/Limiting Case', content: S`Unconstrained variance minimization allows short weights ($w_i < 0$) that cancel correlated exposures, whereas long-only KKT bounds ($w_i \ge 0$) clamp negative allocations onto the boundary and act as implicit regularization.` },
            { title: 'When This Method Fails', content: S`Non-convex objectives allow KKT points to be local traps rather than global minima. Ill-conditioned sample covariance matrices ($\kappa(\Sigma) \gg 1$) invert estimation noise into extreme, fragile portfolio weights.` }
          ]
        },
        universityWalkthrough: {
          title: 'From Quadratic Geometry to Regularized Allocation',
          intro: 'Connect positive-definite Hessians to stable inverse-variance weights.',
          sections: [
            { title: 'Core Argument', content: S`In eigen-coordinates of $\Sigma = Q \Lambda Q^T$, the quadratic form $w^T \Sigma w = \sum_k \lambda_k y_k^2$ stretches directions by $\lambda_k$. The inverse $\Sigma^{-1} = Q \Lambda^{-1} Q^T$ flips those scales to $1/\lambda_k$, concentrating sensitivity onto the smallest eigenvalue direction $\lambda_{\min}$.` },
            { title: 'Worked Transfer Chain', content: S`When two assets correlate at $\rho = 0.99$, the difference direction $y_- = (w_1 - w_2)/\sqrt{2}$ has tiny variance $\lambda_{\min} \approx 0.01 \sigma^2$. Inverting $\Sigma$ multiplies tiny mean estimation error along $y_-$ by $100$, producing huge offsetting long-short weights. Adding diagonal ridge $\tau I$ shifts every eigenvalue to $\lambda_k + \tau$, lowering $\kappa(\Sigma + \tau I)$ dramatically.` },
            { title: 'Check for Understanding', content: S`For a convex quadratic program with $w_i \ge 0$, if the unconstrained optimum gives $w_2 = -0.3$ and the constrained KKT optimum gives $w_2^* = 0$, what sign must the multiplier $\lambda_2$ for $g_2(w) = -w_2 \le 0$ carry?` }
          ]
        },
        exercises: [
          {
            difficulty: 'medium',
            question: S`In a convex minimization problem with inequality constraint $g_i(w) \le 0$, if the optimal point satisfies $g_i(w^*) < 0$ strictly inside the feasible region, what must its KKT multiplier $\lambda_i$ equal?`,
            options: [
              S`$\lambda_i = 0$`,
              S`$\lambda_i > 0$`,
              S`$\lambda_i < 0$`,
              S`$\lambda_i = g_i(w^*)$`
            ],
            correctIndex: 0,
            hint: S`<p>Apply the complementary slackness equation $\lambda_i g_i(w^*) = 0$.</p>`,
            correctExplanation: S`Because $g_i(w^*) \ne 0$, complementary slackness forces $\lambda_i = 0$; an inactive constraint exerts zero marginal pressure on the optimum.`,
            wrongExplanations: {
              1: S`A strictly positive multiplier violates $\lambda_i g_i(w^*) = 0$ whenever $g_i(w^*) < 0$.`,
              2: S`Dual feasibility requires $\lambda_i \ge 0$ for every inequality constraint.`,
              3: S`Setting $\lambda_i = g_i(w^*) < 0$ violates both dual feasibility and complementary slackness.`
            }
          },
          {
            difficulty: 'hard',
            question: S`Why does adding a long-only constraint ($w_i \ge 0$) often stabilize an empirical mean-variance portfolio when $\Sigma$ is ill-conditioned ($\kappa(\Sigma) \gg 1$)?`,
            options: [
              S`Blocking large offsetting short positions caps error amplification along tiny-eigenvalue covariance directions`,
              S`Inequality constraints force every eigenvalue of $\Sigma$ to equal $1$`,
              S`Long-only bounds make non-convex problems have zero stationary points`,
              S`Setting $w_i \ge 0$ guarantees that $\Sigma$ has zero correlation between assets`
            ],
            correctIndex: 0,
            hint: S`<p>Think about how $\Sigma^{-1}$ acts on tiny-eigenvalue difference directions $(w_1 - w_2)$.</p>`,
            correctExplanation: S`Ill-conditioned inversions explode estimation noise by assigning massive positive weight to one asset and massive negative weight to a near-duplicate. Nonnegativity clips those extreme offsetting bets.`,
            wrongExplanations: {
              1: S`Portfolio constraints restrict the feasible set $w$; they leave the matrix $\Sigma$ unchanged.`,
              2: S`The minimum-variance objective with positive-definite $\Sigma$ is already convex and has a unique feasible minimizer.`,
              3: S`Constraints on weights never alter asset correlations inside $\Sigma$.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`Two uncorrelated assets have variances $\sigma_1^2 = 1$ and $\sigma_2^2 = 3$. Enter the optimal minimum-variance weight $w_1^*$ on asset 1.`,
            accept: [0.75, '3/4'],
            tolerance: 0.001,
            placeholder: 'Enter a decimal or fraction',
            hint: S`<p>Apply the inverse-variance formula $w_1^* = \sigma_2^2 / (\sigma_1^2 + \sigma_2^2)$.</p>`,
            explanation: S`$w_1^* = 3 / (1 + 3) = 3/4 = 0.75$, giving minimum variance $0.75$.`,
            solution: S`$w_1^* = \dfrac{3}{1 + 3} = 0.75$.`
          },
          {
            difficulty: 'medium',
            question: S`A covariance matrix has eigenvalues $\lambda_{\max} = 10$ and $\lambda_{\min} = 0.25$. Compute its spectral condition number $\kappa(\Sigma)$.`,
            accept: [40],
            tolerance: 0.01,
            placeholder: 'Enter a number',
            hint: S`<p>Divide the largest eigenvalue by the smallest eigenvalue.</p>`,
            explanation: S`$\kappa(\Sigma) = 10 / 0.25 = 40$, indicating substantial amplification potential during matrix inversion.`,
            solution: S`$\kappa(\Sigma) = \dfrac{10}{0.25} = 40$.`
          }
        ],
        strategySelect: [
          {
            difficulty: 'medium',
            scenario: S`An optimizer minimizing a highly correlated $50$-asset sample covariance matrix outputs weights of $+420\%$ and $-410\%$ on two nearly identical assets.`,
            options: [
              S`Diagnose ill-conditioning via $\kappa(\Sigma)$ and apply regularization (such as ridge shrinkage $\Sigma + \tau I$) or bound constraints`,
              S`Accept the weights because KKT stationarity holds exactly on the raw sample matrix`,
              S`Switch to a steeper learning rate in gradient descent without changing the objective`,
              S`Drop the budget constraint $\mathbf{1}^T w = 1$ so weights grow larger`
            ],
            correctIndex: 0,
            explanation: S`Near-collinear assets create tiny eigenvalues $\lambda_{\min} \approx 0$ that amplify estimation error into extreme offsetting weights. Regularization lifts $\lambda_{\min}$ and stabilizes the solution.`,
            wrongExplanations: {
              1: S`Algebraic exactness on a noisy sample matrix can still yield catastrophically fragile out-of-sample allocations.`,
              2: S`Changing step sizes leaves the ill-conditioned minimizer unchanged and risks divergence.`,
              3: S`Removing the budget constraint leaves an unconstrained minimum at $w = 0$ rather than resolving collinearity.`
            }
          }
        ],
        fadedExamples: [
          {
            difficulty: 'medium',
            problem: S`Two uncorrelated assets have variances $\sigma_1^2 = 2$ and $\sigma_2^2 = 8$. Find $w_1^*$ and the minimum portfolio variance.`,
            steps: [
              { given: S`For two uncorrelated assets, $w_1^* = \sigma_2^2 / (\sigma_1^2 + \sigma_2^2)$ and $\mathrm{Var}(w^*) = (w_1^*)^2 \sigma_1^2 + (1 - w_1^*)^2 \sigma_2^2$.` },
              {
                prompt: S`Compute the optimal weight $w_1^*$.`,
                accept: [0.8, '4/5'],
                tolerance: 0.001,
                explanation: S`$w_1^* = 8 / (2 + 8) = 8/10 = 0.8$.`,
                wrongHint: S`Put the variance of asset 2 in the numerator and the sum of both variances in the denominator.`
              },
              {
                prompt: S`Compute the resulting minimum portfolio variance.`,
                accept: [1.6, '8/5'],
                tolerance: 0.001,
                explanation: S`$(0.8)^2(2) + (0.2)^2(8) = 1.28 + 0.32 = 1.6$.`,
                wrongHint: S`Square each weight, multiply by its variance, and add both terms.`
              }
            ],
            completionMessage: S`Optimal weighting ($w_1^* = 0.8, w_2^* = 0.2$) lowers portfolio variance to $1.6$, below both $2$ and $8$.`
          }
        ],
        stepBuilder: [
          {
            difficulty: 'medium',
            question: S`Assemble the procedure to solve and audit a constrained mean-variance optimization problem.`,
            steps: [
              { content: S`Verify $\Sigma$ is symmetric positive definite and compute $\kappa(\Sigma) = \lambda_{\max}/\lambda_{\min}$ to detect collinearity.` },
              { content: S`Formulate the Lagrangian incorporating equality constraints ($\mathbf{1}^T w = 1$) and inequality bounds ($g_i(w) \le 0$).` },
              { content: S`Enforce KKT stationarity, primal feasibility, dual feasibility ($\lambda_i \ge 0$), and complementary slackness ($\lambda_i g_i(w^*) = 0$).` },
              { content: S`Check out-of-sample sensitivity and apply shrinkage regularization ($\Sigma + \tau I$) if tiny eigenvalues amplify weight noise.` }
            ],
            explanation: S`Combining KKT exactness with eigenvalue conditioning checks prevents fragile mathematical optima on noisy covariance estimates.`
          }
        ],
        flashCards: [
          { type: 'define', front: 'What does complementary slackness require in KKT conditions?', back: 'For every inequality constraint $g_i(w) \\le 0$, the product $\\lambda_i g_i(w^*) = 0$, so inactive constraints have zero multiplier.' },
          { type: 'why', front: 'Why do non-convex optimization problems resist simple gradient guarantees?', back: 'Zero-gradient stationary points can be local minima, maxima, or saddle points, so stopping there does not certify global optimality.' },
          { type: 'how', front: 'How do you stabilize an ill-conditioned sample covariance matrix?', back: 'Measure the condition number kappa(Sigma) = lambda_max / lambda_min and apply regularization such as ridge shrinkage Sigma + tau I to lift small eigenvalues.' }
        ],
        stuckGuide: {
          html: S`<div class="callout callout-tip"><h4>Invert the Variances</h4><p>In an uncorrelated two-asset minimum-variance problem, the weight $w_1^*$ has $\sigma_2^2$ (the other asset's variance) in the numerator.</p></div><div class="callout callout-warning"><h4>Check Dual Sign Convention</h4><p>For minimizing $f(w)$ with constraint $g(w) \le 0$, the Lagrangian is $f + \lambda g$ with $\lambda \ge 0$. Flipping $g$ to $h \ge 0$ reverses the sign convention.</p></div>`
        },
        cliffhanger: {
          question: 'When closed-form integrals and matrix formulas disappear for nonlinear path-dependent payoffs, how fast does random simulation converge and how can symmetry accelerate it?',
          targetModuleId: 'quant-stochastic',
          targetTopicId: 'monte-carlo-variance-reduction',
          label: 'Continue to Monte Carlo and Variance Reduction'
        }
      },

      /* ============================================================
         TOPIC 4: monte-carlo-variance-reduction
         ============================================================ */
      {
        id: 'monte-carlo-variance-reduction',
        title: 'Monte Carlo Simulation and Variance Reduction',
        description: 'Quantify square-root Monte Carlo error scaling, apply antithetic variates to monotone payoffs, recognize symmetry failure on even payoffs, and compare quasi-Monte Carlo dimension tradeoffs.',
        foundationRefs: [
          {
            moduleId: 'probability-statistics',
            topicId: 'random-variables',
            note: 'Expectation, variance, and covariance quantify unbiased estimators and pairing reductions.'
          },
          {
            moduleId: 'calculus-2',
            topicId: 'integration-fundamentals',
            note: S`Monte Carlo estimates integrals $\mathbb{E}[g(X)]$ where analytic antiderivatives do not exist.`
          }
        ],
        hook: {
          html: S`<div class="callout callout-puzzle"><h4>Puzzle: Four Times the Work for Half the Error</h4><p>A simulation using $N = 1{,}000$ independent paths produces a standard error of $\$0.40$. Cutting that error to $\$0.20$ requires $4{,}000$ paths; cutting it to $\$0.04$ demands $100{,}000$ paths. Brute force converges slowly, yet smart pairing cuts variance dramatically at zero extra sampling cost.</p></div>`
        },
        whyExists: {
          html: S`<p>High-dimensional integrals and path-dependent expectations rarely admit closed-form formulas. Monte Carlo turns expectation evaluation into sample averaging whose error scales cleanly as $\sigma / \sqrt{N}$, independent of dimension, while variance-reduction techniques exploit structure such as monotonicity to achieve higher precision per compute budget.</p>`
        },
        concept: {
          html: S`
            <p>To estimate $I = \mathbb{E}[g(X)]$ using $N$ independent identically distributed draws $X_1, \dots, X_N$, form the sample average $\hat{I}_N = \frac{1}{N} \sum_{i=1}^N g(X_i)$. Letting $\sigma^2 = \mathrm{Var}(g(X)) < \infty$, the estimator is unbiased with variance $\sigma^2 / N$ and <strong>standard error</strong>:</p>
            $$\mathrm{SE}(\hat{I}_N) = \frac{\sigma}{\sqrt{N}}.$$
            <p>Reducing standard error by a factor $k$ requires multiplying sample count $N$ by $k^2$. Cutting error in half requires $4\times$ as many samples; gaining one extra decimal digit ($10\times$ smaller error) requires $100\times$ more work.</p>
            <p><strong>Antithetic variates</strong> replace two independent standard normal draws with a negatively paired couple $(Z, -Z)$. The pair average $\bar{Y} = \frac{1}{2}[g(Z) + g(-Z)]$ has the same expectation $I$ and variance:</p>
            $$\mathrm{Var}(\bar{Y}) = \frac{1}{4}\bigl[\mathrm{Var}(g(Z)) + \mathrm{Var}(g(-Z)) + 2\mathrm{Cov}(g(Z), g(-Z))\bigr] = \frac{\sigma^2}{2}\bigl(1 + \rho\bigr),$$
            <p>where $\rho = \mathrm{Corr}(g(Z), g(-Z))$. Compared with two independent draws (variance $\sigma^2/2$), antithetic pairing reduces variance whenever $\rho < 0$. By symmetry, any <strong>monotone</strong> payoff $g$ guarantees negative correlation $\rho < 0$, making antithetic variates effective for linear payoffs, exponential returns, and standard call options.</p>
            <p><strong>When antithetic variates fail:</strong> Consider a symmetric <strong>even payoff</strong> such as $g(Z) = Z^2$ (or a symmetric straddle $|Z|$). Because $g(-Z) = g(Z)$, the pair correlation equals $\rho = +1$. Then $\mathrm{Var}(\bar{Y}) = \sigma^2$, which is <em>twice</em> the variance of two independent draws ($\sigma^2/2$): half the function evaluations were wasted duplicating the exact same payoff value.</p>
            <p><strong>Quasi-Monte Carlo (QMC)</strong> replaces pseudorandom draws with deterministic low-discrepancy sequences (such as Sobol points) that fill $[0,1]^d$ evenly without clumps. Asymptotic error scales as $O((\ln N)^d / N)$, beating $O(N^{-1/2})$ in low dimensions. In very high dimension $d$, the $(\ln N)^d$ factor dominates for practical $N$ unless effective dimension is reduced by ordering or coordinate transformations.</p>
          `
        },
        definition: {
          html: S`<p><strong>Monte Carlo Convergence and Antithetic Variance:</strong> For i.i.d. draws with finite payoff variance $\sigma^2$, the sample average achieves $\mathrm{SE}(\hat{I}_N) = \sigma / \sqrt{N}$. For an antithetic pair $(Z, -Z)$ sharing the same marginal distribution, $\mathrm{Var}\!\left(\frac{g(Z)+g(-Z)}{2}\right) = \frac{\sigma^2}{2}(1 + \rho)$, where $\rho = \mathrm{Corr}(g(Z), g(-Z))$, beating two independent draws if and only if $\rho < 0$.</p>`
        },
        formalDefinitions: [
          {
            term: 'Monte Carlo Standard Error Scaling',
            symbol: S`$\mathrm{SE}(\hat{I}_N) = \frac{\sigma}{\sqrt{N}}$`,
            definition: S`Independent sampling yields standard error inversely proportional to $\sqrt{N}$ regardless of ambient dimension $d$. Achieving error reduction factor $k$ requires $k^2 N$ draws.`
          },
          {
            term: 'Antithetic Pair Variance Factor',
            symbol: S`$\frac{\mathrm{Var}(\bar{Y}_{\mathrm{anti}})}{\mathrm{Var}(\bar{Y}_{\mathrm{iid}})} = 1 + \rho$`,
            definition: S`For equal total payoff evaluations ($2$ draws per pair), antithetic sampling reduces variance when $\rho = \mathrm{Corr}(g(Z), g(-Z)) < 0$ and increases variance (up to $2\times$ at $\rho = +1$) when $\rho > 0$.`
          }
        ],
        examples: [
          {
            title: 'Sample budget required to cut standard error',
            problem: S`A Monte Carlo run with $N = 100$ independent samples yields standard deviation $\sigma = 10$, so $\mathrm{SE} = 1.0$. How many total samples are required to reduce the standard error to $0.25$?`,
            steps: [
              {
                title: 'Identify the error reduction factor',
                predict: S`If you want error $4\times$ smaller, by what factor must $N$ increase?`,
                content: S`Because $\mathrm{SE} \propto 1/\sqrt{N}$, shrinking error by factor $k = 1.0 / 0.25 = 4$ requires multiplying $N$ by $k^2 = 16$.`,
                why: S`Variance falls linearly in $N$, so standard deviation (error) falls as the square root of $N$.`
              },
              {
                title: 'Compute and verify the new sample size',
                content: S`Required samples: $N' = 100 \times 16 = 1{,}600$. Checking directly: $\mathrm{SE}' = 10/\sqrt{1600} = 10/40 = 0.25$.`,
                why: 'Direct substitution confirms the exact target standard error.'
              }
            ]
          },
          {
            title: 'Antithetic payoff comparison: monotone vs. even',
            problem: S`Suppose $\mathrm{Var}(g(Z)) = 16$ and a monotone payoff gives $\mathrm{Cov}(g(Z), g(-Z)) = -12$. Compare the variance of one antithetic pair average with two independent draws, and contrast with $h(Z) = Z^2$.`,
            steps: [
              {
                title: S`Evaluate antithetic pair variance for $g$`,
                content: S`Here $\rho = -12/16 = -0.75$. Thus $\mathrm{Var}(\bar{Y}_{\mathrm{anti}}) = \frac{16}{2}(1 - 0.75) = 8(0.25) = 2$. Two independent draws give variance $16/2 = 8$, so antithetic pairing achieves a $4\times$ variance reduction.`,
                why: 'Negative covariance cancels random upward and downward excursions inside each pair.'
              },
              {
                title: S`Contrast with the even payoff $h(Z) = Z^2$`,
                content: S`Since $(-Z)^2 = Z^2$, $\rho = +1$. The variance ratio is $1 + 1 = 2$, meaning antithetic pairing gives <em>twice</em> the variance of two independent draws.`,
                why: 'Pairing identical payoff values generates zero new information on the second evaluation.'
              }
            ]
          }
        ],
        selfStudyGuide: {
          title: 'Designing Efficient Simulations',
          intro: 'Check variance scaling and payoff symmetry before spending compute cycles.',
          cards: [
            { title: 'Core Task', content: S`Estimate high-dimensional expectations accurately within a fixed computational budget.` },
            { title: 'Method', content: S`Use $\mathrm{SE} = \sigma/\sqrt{N}$ for sample planning, pair $(Z, -Z)$ for monotone payoffs, and deploy low-discrepancy QMC sequences in low-to-moderate effective dimension.` },
            { title: 'Contrasting/Limiting Case', content: S`On linear or monotone call payoffs, antithetic pairing yields $\rho < 0$ and cuts variance. On even symmetric payoffs such as $Z^2$, $\rho = +1$ doubles variance compared to independent sampling.` },
            { title: 'When This Method Fails', content: S`Antithetic variates fail on symmetric even functions, and pure QMC loses its convergence advantage over standard Monte Carlo when the effective dimension $d$ is very large for practical $N$.` }
          ]
        },
        universityWalkthrough: {
          title: 'Convergence Rates Across Sampling Schemes',
          intro: 'Compare crude Monte Carlo, variance reduction, and low-discrepancy integration.',
          sections: [
            { title: 'Core Argument', content: S`Crude Monte Carlo depends only on $\sigma$ and $N$, giving a dimension-free $O(N^{-1/2})$ rate. Variance-reduction schemes lower the constant $\sigma$ without altering the exponent, whereas QMC alters the asymptotic rate to $O((\ln N)^d / N)$ at the cost of explicit dimension dependence.` },
            { title: 'Worked Transfer Chain', content: S`For a smooth integral over $d = 2$ variables, QMC rapidly fills the unit square evenly and achieves error near $N^{-1}$. For $d = 250$ independent steps with no dimension reduction, $(\ln N)^{250}$ overwhelms $N$ for feasible budgets, leaving standard MC plus control/antithetic variates more reliable unless principal-component ordering concentrates variance into the first few coordinates.` },
            { title: 'Check for Understanding', content: S`Suppose $g(Z) = |Z|$ for standard normal $Z$. Predict the correlation $\rho = \mathrm{Corr}(|Z|, |-Z|)$ and decide whether antithetic variates help or hurt relative to independent sampling.` }
          ]
        },
        exercises: [
          {
            difficulty: 'easy',
            question: S`To cut the standard error of a crude independent Monte Carlo estimate by a factor of $2$, by what factor must the number of samples $N$ increase?`,
            options: [
              S`$4\times$`,
              S`$2\times$`,
              S`$\sqrt{2}\times$`,
              S`$8\times$`
            ],
            correctIndex: 0,
            hint: S`<p>Solve $\sigma/\sqrt{cN} = \frac{1}{2}(\sigma/\sqrt{N})$ for $c$.</p>`,
            correctExplanation: S`Because $\mathrm{SE} = \sigma/\sqrt{N}$, setting $\sqrt{c} = 2$ requires $c = 4$.`,
            wrongExplanations: {
              1: S`Doubling $N$ shrinks standard error only by $1/\sqrt{2} \approx 0.707$.`,
              2: S`Multiplying $N$ by $\sqrt{2}$ shrinks error by $2^{-1/4} \approx 0.841$.`,
              3: S`Increasing $N$ by $8\times$ shrinks error by $2\sqrt{2} \approx 2.83$, beyond the factor of $2$.`
            }
          },
          {
            difficulty: 'hard',
            question: S`An analyst uses antithetic variates $(Z, -Z)$ to estimate $\mathbb{E}[Z^4]$ for $Z \sim \mathcal{N}(0, 1)$. Compared with the same total number of independent draws, what happens to the estimator variance?`,
            options: [
              S`It doubles, because $(-Z)^4 = Z^4$ creates correlation $\rho = +1$ and duplicates every observation`,
              S`It drops to zero, because $Z$ and $-Z$ cancel symmetrically`,
              S`It drops by half, because even powers are smoother than odd powers`,
              S`It matches the quasi-Monte Carlo rate $O((\ln N)/N)$`
            ],
            correctIndex: 0,
            hint: S`<p>Evaluate $g(-Z)$ for $g(Z) = Z^4$ and substitute into $\frac{\sigma^2}{2}(1 + \rho)$.</p>`,
            correctExplanation: S`Because $g(Z) = Z^4$ is an even function, $g(-Z) = g(Z)$ identically, giving $\rho = +1$ and variance factor $1 + \rho = 2$ (double the variance of independent draws).`,
            wrongExplanations: {
              1: S`Exact cancellation occurs for odd functions like $Z^3$, where $g(Z) + g(-Z) = 0$; even functions double instead of canceling.`,
              2: S`Smoothness does not overcome perfect positive correlation between paired evaluations.`,
              3: S`Antithetic pairing leaves the $O(N^{-1/2})$ convergence rate unchanged.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`An independent Monte Carlo simulation produces payoff standard deviation $\sigma = 12$ across $N = 144$ draws. Compute its standard error.`,
            accept: [1],
            tolerance: 0.001,
            placeholder: 'Enter a number',
            hint: S`<p>Compute $\sigma / \sqrt{N}$.</p>`,
            explanation: S`$\mathrm{SE} = 12 / \sqrt{144} = 12 / 12 = 1$.`,
            solution: S`$\mathrm{SE} = \dfrac{12}{\sqrt{144}} = 1$.`
          },
          {
            difficulty: 'medium',
            question: S`A simulation currently uses $N = 500$ independent samples. How many total samples are needed to reduce its standard error to one-third of its current value?`,
            accept: [4500],
            tolerance: 1,
            placeholder: 'Enter a number',
            hint: S`<p>Multiply $N$ by the square of the error reduction factor $k = 3$.</p>`,
            explanation: S`Reducing error by factor $3$ requires $3^2 = 9$ times more samples: $500 \times 9 = 4{,}500$.`,
            solution: S`$N' = 500 \times 3^2 = 4{,}500$.`
          }
        ],
        strategySelect: [
          {
            difficulty: 'medium',
            scenario: S`You need to evaluate a smooth, strictly increasing payoff function of a single standard normal shock $Z$, and you want lower variance without increasing the total number of function evaluations.`,
            options: [
              S`Apply antithetic variates pairing $(Z, -Z)$, which induces negative correlation $\rho < 0$ between paired payoffs`,
              S`Replace $g(Z)$ with $|g(Z)|^2$ so values stay positive`,
              S`Duplicate every draw $Z$ twice to increase the recorded count $N$`,
              S`Stop the simulation whenever the running average looks close to the median`
            ],
            correctIndex: 0,
            explanation: S`For any monotone function $g$, $g(Z)$ and $g(-Z)$ move in opposite directions ($\rho < 0$), guaranteeing strictly lower variance per evaluation.`,
            wrongExplanations: {
              1: S`Squaring the payoff computes a different expectation and destroys the target problem.`,
              2: S`Duplicating draws sets $\rho = +1$ and wastes half of the computational budget.`,
              3: S`Adaptive stopping introduces bias into the Monte Carlo estimator.`
            }
          }
        ],
        fadedExamples: [
          {
            difficulty: 'medium',
            problem: S`Suppose a monotone payoff has $\sigma^2 = \mathrm{Var}(g(Z)) = 20$ and antithetic correlation $\rho = \mathrm{Corr}(g(Z), g(-Z)) = -0.6$. Find the pair-average variance and the variance reduction factor versus two independent draws.`,
            steps: [
              { given: S`An antithetic pair average $\bar{Y} = \frac{1}{2}(g(Z) + g(-Z))$ has variance $\frac{\sigma^2}{2}(1 + \rho)$, whereas two independent draws give variance $\frac{\sigma^2}{2} = 10$.` },
              {
                prompt: S`Compute $\mathrm{Var}(\bar{Y}) = 10(1 + \rho)$.`,
                accept: [4],
                tolerance: 0.01,
                explanation: S`$10 \times (1 - 0.6) = 10 \times 0.4 = 4$.`,
                wrongHint: S`Add $-0.6$ to $1$ to get $0.4$, then multiply by $10$.`
              },
              {
                prompt: S`Compute the variance reduction factor $\mathrm{Var}(\bar{Y}_{\mathrm{iid}}) / \mathrm{Var}(\bar{Y}_{\mathrm{anti}})$.`,
                accept: [2.5, '5/2'],
                tolerance: 0.01,
                explanation: S`$10 / 4 = 2.5$, meaning antithetic sampling achieves the same accuracy with $2.5\times$ fewer evaluations.`,
                wrongHint: S`Divide the independent pair variance $10$ by the antithetic pair variance $4$.`
              }
            ],
            completionMessage: S`Negative pairing correlation $\rho = -0.6$ cuts variance from $10$ down to $4$ (a $2.5\times$ efficiency gain).`
          }
        ],
        stepBuilder: [
          {
            difficulty: 'easy',
            question: S`Build the workflow for planning and accelerating a Monte Carlo integral estimate.`,
            steps: [
              { content: S`Express the target quantity as an expectation $I = \mathbb{E}[g(X)]$ over a known sampling distribution.` },
              { content: S`Run a pilot batch to estimate payoff standard deviation $\hat{\sigma}$ and plan $N \approx (\hat{\sigma}/\mathrm{SE}_{\mathrm{target}})^2$.` },
              { content: S`Inspect monotonicity and symmetry: apply antithetic pairs $(Z, -Z)$ if $\rho < 0$, and avoid them on symmetric even payoffs.` },
              { content: S`Consider low-discrepancy QMC points if the effective dimension is low, and always report the standard error alongside the estimate.` }
            ],
            explanation: S`Checking error scaling and symmetry before full runs maximizes accuracy per unit of compute.`
          }
        ],
        flashCards: [
          { type: 'define', front: 'What is the standard error scaling of independent Monte Carlo?', back: '$\\sigma/ \\sqrt{N}$, so halving the error requires four times as many independent samples.' },
          { type: 'why', front: 'Why do antithetic variates fail on symmetric even payoffs like $Z^2$?', back: 'Because g(-Z) = g(Z), the correlation equals +1, which doubles variance relative to using the same number of independent draws.' },
          { type: 'how', front: 'How does quasi-Monte Carlo error trade off with dimension d?', back: 'Low-discrepancy error scales as $O((\\ln N)^d / N)$, outperforming $O(N^{-1/2})$ in low dimension while degrading when $d$ is very large.' }
        ],
        stuckGuide: {
          html: S`<div class="callout callout-tip"><h4>Check Equal Compute Budgets</h4><p>Always compare one antithetic pair $(Z, -Z)$ against <em>two</em> independent draws ($\sigma^2/2$), ensuring you account for both payoff evaluations.</p></div><div class="callout callout-warning"><h4>Do Not Forget the Square</h4><p>Standard error shrinks with $\sqrt{N}$, so cutting error by factor $k$ requires $k^2$ times the sample count.</p></div>`
        },
        cliffhanger: {
          question: 'When a contract can be replicated exactly across two discrete market outcomes, why does the true probability $p$ vanish completely from its fair price?',
          targetModuleId: 'quant-stochastic',
          targetTopicId: 'binomial-risk-neutral-pricing',
          label: 'Continue to Binomial Risk-Neutral Valuation'
        }
      },

      /* ============================================================
         TOPIC 5: binomial-risk-neutral-pricing
         ============================================================ */
      {
        id: 'binomial-risk-neutral-pricing',
        title: 'Discrete Binomial Trees and Risk-Neutral Valuation',
        description: 'Construct one-step replicating portfolios, enforce no-arbitrage bounds, compute risk-neutral probabilities, and distinguish real-world probability p from pricing measure q.',
        foundationRefs: [
          {
            moduleId: 'probability-statistics',
            topicId: 'counting-probability',
            note: 'Discrete probability weights and expected values form the structure of risk-neutral expectations.'
          },
          {
            moduleId: 'beginning-algebra',
            topicId: 'systems-linear',
            note: S`Solving two linear equations in two unknowns determines the exact replicating portfolio $(\Delta, B)$.`
          }
        ],
        hook: {
          html: S`<div class="callout callout-puzzle"><h4>Puzzle: Two Analysts Disagree on $p$ Yet Agree on Price</h4><p>Suppose a stock worth $\$100$ either rises to $\$120$ or falls to $\$80$. Analyst A thinks an up-move has $90\%$ probability; Analyst B thinks it has only $10\%$ probability. With a $5\%$ risk-free rate, both analysts must price a $\$100$-strike call option at the exact same value, $\$11.90$. How can beliefs vanish from valuation?</p></div>`
        },
        whyExists: {
          html: S`<p>Replication replaces subjective forecasting with linear algebra. If a portfolio of the underlying asset and cash reproduces every possible future payoff of a derivative, the law of one price locks its present cost to the cost of the hedge. The resulting algebra produces an artificial probability $q$ that prices every claim cleanly by discounted expectation.</p>`
        },
        concept: {
          html: S`
            <div class="math-diagram">
              <svg viewBox="0 0 420 190" style="width:100%;max-width:420px;height:auto;" role="img" aria-labelledby="qs-binom-title qs-binom-desc" xmlns="http://www.w3.org/2000/svg">
                <title id="qs-binom-title">One-step binomial tree</title>
                <desc id="qs-binom-desc">At time zero the asset price is S0 and the derivative is V0. At step one it moves up to uS0 with payoff Vu under risk-neutral weight q, or down to dS0 with payoff Vd under weight 1 minus q.</desc>
                <line x1="85" y1="95" x2="255" y2="42" stroke="var(--accent-blue)" stroke-width="2.5"/>
                <line x1="85" y1="95" x2="255" y2="148" stroke="var(--accent-amber)" stroke-width="2.5"/>
                <circle cx="85" cy="95" r="6" fill="var(--text-primary)"/>
                <circle cx="255" cy="42" r="6" fill="var(--accent-blue)"/>
                <circle cx="255" cy="148" r="6" fill="var(--accent-amber)"/>
                <text x="16" y="99" fill="var(--text-primary)" font-size="13">S<tspan dy="3.5" font-size="9.5">0</tspan><tspan dy="-3.5">, V</tspan><tspan dy="3.5" font-size="9.5">0</tspan></text>
                <text x="270" y="46" fill="var(--text-primary)" font-size="13">uS<tspan dy="3.5" font-size="9.5">0</tspan><tspan dy="-3.5">, V</tspan><tspan dy="3.5" font-size="9.5">u</tspan></text>
                <text x="270" y="152" fill="var(--text-primary)" font-size="13">dS<tspan dy="3.5" font-size="9.5">0</tspan><tspan dy="-3.5">, V</tspan><tspan dy="3.5" font-size="9.5">d</tspan></text>
                <text x="150" y="53" fill="var(--accent-blue)" font-size="12">q</text>
                <text x="142" y="142" fill="var(--accent-amber)" font-size="12">1 − q</text>
                <text x="35" y="176" fill="var(--text-secondary)" font-size="11">t = 0</text>
                <text x="242" y="176" fill="var(--text-secondary)" font-size="11">t = Δt</text>
              </svg>
            </div>
            <p>In a one-step market, an asset trades at $S_0$ and moves to either $S_u = u S_0$ or $S_d = d S_0$ ($u > d > 0$), while a risk-free bond grows by gross factor $R = 1 + r$ (or $R = e^{r\Delta t}$ under continuous compounding). To replicate a derivative with payoffs $(V_u, V_d)$, hold $\Delta$ shares and invest $B$ in the bond:</p>
            $$\Delta u S_0 + B R = V_u, \qquad \Delta d S_0 + B R = V_d.$$
            <p>Subtracting eliminates $B$, giving the exact <strong>hedge ratio</strong> $\Delta$ and bond position $B$:</p>
            $$\Delta = \frac{V_u - V_d}{(u - d)S_0}, \qquad B = \frac{u V_d - d V_u}{(u - d)R}.$$
            <p>By no-arbitrage, the derivative's fair value at $t = 0$ must equal the portfolio setup cost $V_0 = \Delta S_0 + B$. Rearranging algebraically yields <strong>risk-neutral valuation</strong>:</p>
            $$V_0 = \frac{1}{R}\bigl[q V_u + (1 - q)V_d\bigr], \qquad q = \frac{R - d}{u - d}.$$
            <p>The <strong>no-arbitrage condition</strong> is strictly <strong>$d < R < u$</strong>, which guarantees $0 < q < 1$. If $R \le d$, borrowing at $R$ to buy the asset never loses and gains in at least one state. If $R \ge u$, shorting the asset and lending at $R$ never loses and gains in at least one state. Either is an arbitrage.</p>
            <p><strong>Real-world $p$ vs. risk-neutral $q$:</strong> The physical probability $p$ describes how often outcomes happen in reality and governs risk premiums and expected returns. The number $q$ is a pure pricing weight determined by $(u, d, R)$ so that $\mathbb{E}_q[S_1] = R S_0$. Because the replicating portfolio matches every outcome state-by-state, $p$ cancels completely from $V_0$.</p>
          `
        },
        definition: {
          html: S`<p><strong>One-Step Risk-Neutral Pricing:</strong> Given asset factors $u > d > 0$ and risk-free growth factor $R = 1 + r$ (or $e^{r\Delta t}$), absence of arbitrage requires $d < R < u$. Under this bound, the unique risk-neutral probability is $q = \frac{R - d}{u - d} \in (0, 1)$, and every replicable claim with payoffs $(V_u, V_d)$ has unique no-arbitrage price $V_0 = \frac{1}{R}[q V_u + (1 - q)V_d]$.</p>`
        },
        formalDefinitions: [
          {
            term: S`Replicating Portfolio $(\Delta, B)$`,
            symbol: S`$\Delta = \frac{V_u - V_d}{S_u - S_d},\quad B = \frac{V_d - \Delta S_d}{R}$`,
            definition: S`Holding $\Delta$ units of the underlying asset and $B$ units of cash matches both terminal payoffs $(V_u, V_d)$ exactly, locking the initial fair price at $V_0 = \Delta S_0 + B$.`
          },
          {
            term: 'No-Arbitrage Bound & Risk-Neutral Measure',
            symbol: S`$d < R < u \iff 0 < q = \frac{R - d}{u - d} < 1$`,
            definition: S`Strict ordering between $d$, $R$, and $u$ rules out riskless zero-capital profits and makes $(q, 1-q)$ a valid probability distribution under which the discounted asset price is a martingale: $\mathbb{E}_q[S_1/R] = S_0$.`
          }
        ],
        examples: [
          {
            title: S`Pricing a call option by replication and by $q$`,
            problem: S`Let $S_0 = 100$, $u = 1.2$, $d = 0.8$, and $R = 1.05$. Price a call option with strike $K = 100$ ($V_u = 20, V_d = 0$) using both replication $(\Delta, B)$ and risk-neutral probability $q$.`,
            steps: [
              {
                title: 'Construct the replicating hedge',
                predict: S`How many shares $\Delta$ match a payoff spread of $20$ across a stock spread of $40$?`,
                content: S`$\Delta = \frac{20 - 0}{120 - 80} = 0.5$ shares. In the down state, $0.5(80) + 1.05 B = 0$, so $B = -40/1.05 \approx -38.0952$. Initial cost is $V_0 = 0.5(100) - 40/1.05 \approx 11.9048$.`,
                why: S`Matching the payoff slope determines $\Delta$; matching the level determines the financed cash position $B$.`
              },
              {
                title: 'Verify via risk-neutral valuation',
                content: S`Since $0.8 < 1.05 < 1.2$, no-arbitrage holds with $q = \frac{1.05 - 0.8}{1.2 - 0.8} = \frac{0.25}{0.40} = 0.625$. Then $V_0 = \frac{0.625(20) + 0.375(0)}{1.05} = \frac{12.5}{1.05} \approx 11.9048$.`,
                why: S`Replication and discounted $q$-expectation are algebraically identical.`
              }
            ]
          },
          {
            title: S`Explicit arbitrage when $d < R < u$ fails`,
            problem: S`Suppose $S_0 = 100$, $u = 1.2$, $d = 1.05$, and $R = 1.02$. Show how to construct a riskless profit with zero initial capital.`,
            steps: [
              {
                title: 'Identify the dominated asset',
                content: S`Even the worst stock outcome ($105$) strictly beats the risk-free bond return ($102$), violating $d < R$.`,
                why: 'Riskless borrowing costs less than the guaranteed minimum return of the stock.'
              },
              {
                title: 'Execute the zero-cost trade',
                content: S`Borrow $\$100$ at $2\%$ ($B = -100$) and buy $1$ share ($\Delta = 1$). Net cost at $t = 0$ is $0$. At $t = 1$, repay $\$102$ and sell the share for at least $\$105$, locking in a guaranteed profit of at least $\$3$ (and $\$18$ in the up state).`,
                why: S`Violating $d < R < u$ allows a pure arbitrage portfolio with nonnegative payoffs and strictly positive upside.`
              }
            ]
          }
        ],
        selfStudyGuide: {
          title: 'Replication Before Expectation',
          intro: 'Ground every no-arbitrage price in hedge construction rather than subjective probabilities.',
          cards: [
            { title: 'Core Task', content: S`Compute the exact no-arbitrage price and hedge portfolio $(\Delta, B)$ for a one-step contingent claim.` },
            { title: 'Method', content: S`Verify $d < R < u$, compute $\Delta = (V_u - V_d)/(S_u - S_d)$ and $B = (V_d - \Delta S_d)/R$, and cross-check $V_0 = \Delta S_0 + B$ against $\frac{1}{R}[qV_u + (1-q)V_d]$.` },
            { title: 'Contrasting/Limiting Case', content: S`For a put option, $V_u < V_d$, so the replicating hedge ratio $\Delta$ is negative (short the underlying, lend cash). For a riskless bond payoff $V_u = V_d = 1$, $\Delta = 0$ and $V_0 = 1/R$.` },
            { title: 'When This Method Fails', content: S`Exact replication fails if the tree has three or more outcomes driven by only two traded instruments (incomplete market), or when transaction costs and borrowing constraints prevent forming $(\Delta, B)$.` }
          ]
        },
        universityWalkthrough: {
          title: 'Why Subjective Drift Cancels Out',
          intro: 'Trace how solving the linear hedge system eliminates the physical probability $p$.',
          sections: [
            { title: 'Core Argument', content: S`If a derivative trades above $\Delta S_0 + B$, selling the derivative and buying the replicating portfolio pockets instant riskless profit. No probability belief appears in the arbitrage inequality, because the cash flows match identically in every outcome.` },
            { title: 'Worked Transfer Chain', content: S`In a multi-period binomial tree, apply the one-step formula backward from expiration $T$ to $0$. At each node, the replicating portfolio rebalances dynamically to track the next step's payoffs. As step size $\Delta t \to 0$ with $u = e^{\sigma\sqrt{\Delta t}}$ and $d = e^{-\sigma\sqrt{\Delta t}}$, the discrete tree converges directly to continuous-time geometric Brownian motion.` },
            { title: 'Check for Understanding', content: S`If real-world probability $p$ increases from $0.5$ to $0.8$ while $S_0, u, d,$ and $R$ remain unchanged, what happens to the call price $V_0$ and hedge ratio $\Delta$?` }
          ]
        },
        exercises: [
          {
            difficulty: 'easy',
            question: S`Which inequality guarantees that no riskless arbitrage exists between a one-step binomial asset $(u, d)$ and a risk-free gross factor $R$?`,
            options: [
              S`$d < R < u$`,
              S`$R < d < u$`,
              S`$d < u < R$`,
              S`$0 < p < 1$`
            ],
            correctIndex: 0,
            hint: S`<p>Determine when $q = (R - d)/(u - d)$ lies strictly between $0$ and $1$.</p>`,
            correctExplanation: S`With $u > d$, $0 < q < 1$ holds precisely when $d < R < u$, ensuring the risk-free bond neither dominates nor is dominated by the stock.`,
            wrongExplanations: {
              1: S`When $R < d$, borrowing at $R$ to buy the asset creates a guaranteed profit in both states.`,
              2: S`When $R > u$, shorting the asset to lend at $R$ creates a guaranteed profit in both states.`,
              3: S`The real-world probability $p$ can lie in $(0,1)$ even when $R$ violates the no-arbitrage interval.`
            }
          },
          {
            difficulty: 'hard',
            question: S`Suppose a stock trades in a no-arbitrage binomial tree with fixed $(u, d, R)$. An investor learns the true physical probability $p$ of an up-move jumped from $0.45$ to $0.75$. How does the fair no-arbitrage price $V_0$ of a European call option change?`,
            options: [
              S`It stays completely unchanged, because $q = (R - d)/(u - d)$ and the replicating hedge $(\Delta, B)$ are independent of $p$`,
              S`It increases proportionally to $0.75 / 0.45$`,
              S`It decreases because the stock drift exceeds the risk-free rate`,
              S`It jumps immediately to the intrinsic value $\max(S_0 - K, 0)$`
            ],
            correctIndex: 0,
            hint: S`<p>Look for the letter $p$ in $q = (R - d)/(u - d)$ and $\Delta = (V_u - V_d)/(S_u - S_d)$.</p>`,
            correctExplanation: S`Provided $S_0, u, d,$ and $R$ remain unchanged, the exact hedge cost $\Delta S_0 + B$ matches both payoffs identically regardless of $p$.`,
            wrongExplanations: {
              1: S`Option pricing uses risk-neutral weights $q$ rather than physical odds $p$.`,
              2: S`Higher physical probability does not reduce the cost of replicating the call payoff.`,
              3: S`Time value persists whenever uncertainty remains across both branches.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`A one-step binomial model has $u = 1.25$, $d = 0.85$, and gross risk-free factor $R = 1.05$. Compute the risk-neutral probability $q$.`,
            accept: [0.5, '1/2'],
            tolerance: 0.001,
            placeholder: 'Enter a decimal or fraction',
            hint: S`<p>Compute $q = (R - d) / (u - d)$.</p>`,
            explanation: S`$q = (1.05 - 0.85) / (1.25 - 0.85) = 0.20 / 0.40 = 0.5$.`,
            solution: S`$q = \dfrac{1.05 - 0.85}{1.25 - 0.85} = 0.5$.`
          },
          {
            difficulty: 'medium',
            question: S`A stock at $S_0 = 50$ moves to $S_u = 60$ or $S_d = 40$. For a put option struck at $K = 50$ ($V_u = 0$, $V_d = 10$), compute the replicating share ratio $\Delta$.`,
            accept: [-0.5, '-1/2'],
            tolerance: 0.001,
            placeholder: 'Enter a signed decimal or fraction',
            hint: S`<p>Compute $\Delta = (V_u - V_d) / (S_u - S_d)$ and retain the negative sign.</p>`,
            explanation: S`$\Delta = (0 - 10) / (60 - 40) = -10 / 20 = -0.5$, indicating a short position of half a share.`,
            solution: S`$\Delta = \dfrac{0 - 10}{60 - 40} = -0.5$.`
          }
        ],
        strategySelect: [
          {
            difficulty: 'medium',
            scenario: S`You are given $(S_0, u, d, R)$ and a one-step option payoff $(V_u, V_d)$, along with a survey estimate of the physical up-move probability $p = 0.72$.`,
            options: [
              S`Verify $d < R < u$, ignore $p$, and price using $q = (R - d)/(u - d)$ or exact replication $(\Delta, B)$`,
              S`Discount the physical expectation $\frac{1}{R}[p V_u + (1 - p) V_d]$`,
              S`Average $p$ and $q$ to blend beliefs with no-arbitrage`,
              S`Use $p$ as the discount rate instead of $R$`
            ],
            correctIndex: 0,
            explanation: S`No-arbitrage fixes the price uniquely to the hedge cost $\Delta S_0 + B = \frac{1}{R}[q V_u + (1 - q)V_d]$; using $p$ creates exploitable arbitrage.`,
            wrongExplanations: {
              1: S`Physical probabilities disregard risk compensation and misprice the replicating hedge.`,
              2: S`Blending $p$ and $q$ violates the law of one price whenever $p \ne q$.`,
              3: S`Probabilities are dimensionless weights, never valid interest or discount rates.`
            }
          }
        ],
        fadedExamples: [
          {
            difficulty: 'easy',
            problem: S`For $S_0 = 80$, $u = 1.25$ ($S_u = 100$), $d = 0.75$ ($S_d = 60$), and $R = 1.00$ ($r = 0$), price a call option struck at $K = 80$ ($V_u = 20, V_d = 0$).`,
            steps: [
              { given: S`Check no-arbitrage: $0.75 < 1.00 < 1.25$ holds strictly, so $q = (R - d)/(u - d) \in (0, 1)$.` },
              {
                prompt: S`Compute the risk-neutral probability $q$.`,
                accept: [0.5, '1/2'],
                tolerance: 0.001,
                explanation: S`$q = (1.00 - 0.75) / (1.25 - 0.75) = 0.25 / 0.50 = 0.5$.`,
                wrongHint: S`Subtract $d = 0.75$ from $R = 1.00$ and divide by $u - d = 0.50$.`
              },
              {
                prompt: S`Compute the option price $V_0 = \frac{1}{R}[q V_u + (1 - q)V_d]$.`,
                accept: [10],
                tolerance: 0.01,
                explanation: S`$V_0 = [0.5(20) + 0.5(0)] / 1.00 = 10$.`,
                wrongHint: S`Weight $V_u = 20$ by $q = 0.5$ and divide by $R = 1.00$.`
              }
            ],
            completionMessage: S`The risk-neutral price is $V_0 = 10$, matching a hedge of $\Delta = 0.5$ shares financed by $B = -30$ in cash.`
          }
        ],
        stepBuilder: [
          {
            difficulty: 'medium',
            question: S`Arrange the steps to price a one-step derivative without arbitrage.`,
            steps: [
              { content: S`Verify the strict no-arbitrage bound $d < R < u$ so riskless profit opportunities are absent.` },
              { content: S`Compute terminal option payoffs $(V_u, V_d)$ from the up and down asset values $(u S_0, d S_0)$.` },
              { content: S`Solve the replicating system for $\Delta = (V_u - V_d)/(S_u - S_d)$ and bond position $B = (V_d - \Delta S_d)/R$.` },
              { content: S`Confirm $V_0 = \Delta S_0 + B$ agrees identically with the discounted risk-neutral expectation $\frac{1}{R}[q V_u + (1 - q)V_d]$.` }
            ],
            explanation: S`Double-checking replication against $q$-expectation catches sign errors and guarantees arbitrage-free valuation.`
          }
        ],
        flashCards: [
          { type: 'define', front: 'What is the risk-neutral probability q in a one-step binomial model?', back: '$q = (R - d) / (u - d)$, the unique weight making the discounted expected asset price equal its current price $S_0$.' },
          { type: 'why', front: 'Why does the physical probability p disappear from binomial option prices?', back: 'Because a replicating portfolio (Delta, B) reproduces every future payoff exactly, locking the fair price to the setup cost independent of beliefs about p.' },
          { type: 'how', front: 'How do you check whether a binomial market permits arbitrage?', back: 'Compare the gross risk-free factor R against d and u: arbitrage is ruled out if and only if d < R < u.' }
        ],
        stuckGuide: {
          html: S`<div class="callout callout-tip"><h4>Keep Sign of $\Delta$ Explicit</h4><p>Calls satisfy $V_u \ge V_d$ giving $\Delta \ge 0$; puts satisfy $V_u \le V_d$ giving $\Delta \le 0$.</p></div><div class="callout callout-warning"><h4>Consistent Factor Convention</h4><p>Always compare $d < R < u$ using matching compounding periods: $R = 1 + r$ for discrete step return or $R = e^{r\Delta t}$ for continuous rate $r$ over step $\Delta t$.</p></div>`
        },
        cliffhanger: {
          question: S`When the discrete time step $\Delta t$ shrinks to zero, why does the ordinary chain rule miss a crucial $-\frac{1}{2}\sigma^2 t$ drift term?`,
          targetModuleId: 'quant-stochastic',
          targetTopicId: 'ito-diffusion-black-scholes',
          label: 'Continue to Ito Calculus and Black-Scholes Scaling'
        }
      },

      /* ============================================================
         TOPIC 6: ito-diffusion-black-scholes
         ============================================================ */
      {
        id: 'ito-diffusion-black-scholes',
        title: 'From Random Walks to Ito Calculus and Black-Scholes Scaling',
        description: S`Apply quadratic variation $(dW_t)^2 = dt$ and Ito lemma, derive the $-\frac{1}{2}\sigma^2 t$ convexity drag in GBM, map Black-Scholes to the heat equation, and recognize model incompleteness under jumps or stochastic volatility.`,
        foundationRefs: [
          {
            moduleId: 'calculus-2',
            topicId: 'taylor-series',
            note: S`Second-order Taylor expansions expose why non-vanishing $(dW_t)^2 = dt$ introduces a curvature term.`
          },
          {
            moduleId: 'landau-math',
            topicId: 'pde-green-functions',
            note: 'Linear diffusion and heat-equation kernels solve the transformed Black-Scholes pricing PDE.'
          },
          {
            moduleId: 'quant-stochastic',
            topicId: 'binomial-risk-neutral-pricing',
            note: 'Continuous-time delta hedging extends discrete binomial replication into an infinitesimal PDE.'
          }
        ],
        hook: {
          html: S`<div class="callout callout-puzzle"><h4>Puzzle: Why $+20\%$ Followed by $-20\%$ Leaves You Behind</h4><p>An asset gaining $+20\%$ and then losing $-20\%$ ends at $1.20 \times 0.80 = 0.96$, losing $4\%$ despite zero average arithmetic return. In continuous time, Brownian motion repeats infinitesimal up-and-down moves relentlessly, creating a permanent $-\frac{1}{2}\sigma^2 t$ convexity drag inside $\ln S_t$.</p></div>`
        },
        whyExists: {
          html: S`<p>Smooth deterministic paths have zero quadratic variation, so $(dx)^2 = O((dt)^2)$ disappears in ordinary calculus. Brownian paths fluctuate at scale $\sqrt{dt}$, forcing $(dW_t)^2 = dt$ to survive at first order in $dt$. Itô's lemma handles this curvature rigorously and converts dynamic delta hedging into a tractable parabolic PDE.</p>`
        },
        concept: {
          html: S`
            <p>Scaling a symmetric random walk by step size $\sqrt{\Delta t}$ produces standard <strong>Brownian motion</strong> $W_t$ with independent Gaussian increments $W_{t+dt} - W_t \sim \mathcal{N}(0, dt)$. Because variance accumulates linearly in time, the path has <strong>quadratic variation</strong> $[W]_t = t$. Informally, Itô calculus records the multiplication table:</p>
            $$(dW_t)^2 = dt, \qquad dt\,dW_t = 0, \qquad (dt)^2 = 0.$$
            <p>Expanding a smooth function $f(t, X_t)$ of an Itô diffusion $dX_t = \mu\,dt + \sigma\,dW_t$ to second order in Taylor series retains the $\frac{1}{2}f_{xx}(dX_t)^2 = \frac{1}{2}\sigma^2 f_{xx}\,dt$ term, producing <strong>Itô's lemma</strong>:</p>
            $$df(t, X_t) = \left(\frac{\partial f}{\partial t} + \mu \frac{\partial f}{\partial x} + \frac{1}{2}\sigma^2 \frac{\partial^2 f}{\partial x^2}\right)dt + \sigma \frac{\partial f}{\partial x}\,dW_t.$$
            <p><strong>Failure of ordinary chain rule:</strong> For $f(W_t) = W_t^2$, ordinary calculus would guess $2W_t\,dW_t$, which has zero expectation! Itô's lemma correctly gives $d(W_t^2) = 2W_t\,dW_t + dt$, whose expectation integrates to $\mathbb{E}[W_t^2] = t$.</p>
            <p><strong>Convexity drag in geometric Brownian motion (GBM):</strong> Suppose $dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$. Setting $f(S) = \ln S$ gives $f'(S) = 1/S$ and $f''(S) = -1/S^2$. Substituting into Itô's lemma yields:</p>
            $$d(\ln S_t) = \left(\mu - \frac{1}{2}\sigma^2\right)dt + \sigma\,dW_t \implies S_t = S_0 \exp\!\left[\left(\mu - \frac{1}{2}\sigma^2\right)t + \sigma W_t\right].$$
            <p>The negative correction $-\frac{1}{2}\sigma^2 t$ causes the <strong>median</strong> price $S_0 e^{(\mu - \frac{1}{2}\sigma^2)t}$ to grow more slowly than the <strong>mean</strong> price $\mathbb{E}[S_t] = S_0 e^{\mu t}$.</p>
            <p><strong>Black–Scholes PDE to the heat equation:</strong> Forming a locally riskless delta-hedged portfolio $\Pi = V(t, S) - V_S S$ cancels the $dW_t$ term and yields the Black–Scholes PDE:</p>
            $$\frac{\partial V}{\partial t} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2} + r S \frac{\partial V}{\partial S} - r V = 0.$$
            <p>Switching to log-price $x = \ln S$, time-to-maturity $\tau = T - t$, and discounting out the drift via $V = e^{-r\tau} u(\tau, x + (r - \frac{1}{2}\sigma^2)\tau)$ reduces the PDE directly to the standard one-dimensional <strong>heat equation</strong> $u_\tau = \frac{1}{2}\sigma^2 u_{xx}$, solved via the Gaussian diffusion kernel (Green's function).</p>
            <p><strong>Limits of completeness:</strong> Dynamic delta hedging eliminates risk only for continuous diffusions with known volatility $\sigma$. Sudden <strong>jumps</strong> (Poisson discontinuities) or unhedgeable <strong>stochastic volatility</strong> add extra sources of randomness beyond a single underlying asset, breaking exact replication and leaving markets incomplete.</p>
          `
        },
        definition: {
          html: S`<p><strong>Itô's Lemma:</strong> For an Itô process $dX_t = \mu(t, X_t)\,dt + \sigma(t, X_t)\,dW_t$ and a $C^{1,2}$ function $f(t, x)$, the differential satisfies $df = (f_t + \mu f_x + \frac{1}{2}\sigma^2 f_{xx})\,dt + \sigma f_x\,dW_t$. The additional $\frac{1}{2}\sigma^2 f_{xx}\,dt$ term arises directly from the nonzero quadratic variation $(dW_t)^2 = dt$.</p>`
        },
        formalDefinitions: [
          {
            term: 'Quadratic Variation of Brownian Motion',
            symbol: S`$(dW_t)^2 = dt,\quad [W]_t = t$`,
            definition: S`The sum of squared increments of standard Brownian motion over refining partitions of $[0, t]$ converges in probability to $t$ rather than $0$, forcing second-order Taylor terms to persist in stochastic calculus.`
          },
          {
            term: 'Log-Price GBM & Heat-Equation Scaling',
            symbol: S`$\ln(S_t/S_0) = (\mu - \tfrac{1}{2}\sigma^2)t + \sigma W_t$`,
            definition: S`Applying Itô's lemma to $\ln S_t$ isolates the $-\frac{1}{2}\sigma^2 t$ convexity drag. Applying the same log coordinate $x = \ln S$ with $\tau = T - t$ and drift removal reduces the Black–Scholes PDE to $u_\tau = \frac{1}{2}\sigma^2 u_{xx}$.`
          }
        ],
        examples: [
          {
            title: 'GBM log-drift versus arithmetic drift',
            problem: S`An asset follows GBM $dS_t = 0.08 S_t\,dt + 0.20 S_t\,dW_t$. Compare the expected growth rate $\mu$ with the log-price (median) drift rate $\mu - \frac{1}{2}\sigma^2$.`,
            steps: [
              {
                title: S`Apply Itô lemma to $f(S) = \ln S$`,
                predict: S`Why does taking the logarithm introduce a negative term proportional to $\sigma^2$?`,
                content: S`Because $\ln S$ is strictly concave ($f''(S) = -1/S^2 < 0$), the Itô curvature term $\frac{1}{2}(\sigma S)^2(-1/S^2) = -\frac{1}{2}\sigma^2$ pulls log-growth downward.`,
                why: 'Concavity penalizes symmetric random variance (Jensen inequality in infinitesimal form).'
              },
              {
                title: 'Compute numerical drift difference',
                content: S`With $\sigma = 0.20$, $\frac{1}{2}\sigma^2 = 0.5(0.04) = 0.02$. Hence log-drift is $0.08 - 0.02 = 0.06$ per year, so median price grows as $e^{0.06t}$ while mean price grows as $e^{0.08t}$.`,
                why: 'Positive right-skewness in the lognormal distribution lifts the mean above the median.'
              }
            ]
          },
          {
            title: 'Severe volatility drag over multi-year horizons',
            problem: S`An asset has positive arithmetic drift $\mu = 0.05$ and high volatility $\sigma = 0.40$. Determine the drift of $\ln S_t$ and the accumulated convexity drag over $t = 2$ years.`,
            steps: [
              {
                title: 'Compute annual Itô drag',
                content: S`$\frac{1}{2}\sigma^2 = 0.5(0.40)^2 = 0.5(0.16) = 0.08$ per year.`,
                why: S`Drag grows quadratically in volatility $\sigma$.`
              },
              {
                title: S`Evaluate annual log-drift and $2$-year drag`,
                content: S`Annual log-drift is $\mu - \frac{1}{2}\sigma^2 = 0.05 - 0.08 = -0.03$. Over $t = 2$ years, the accumulated drag is $-0.08 \times 2 = -0.16$, so the median price decays even though $\mu > 0$.`,
                why: 'High volatility can force the typical path downward while rare extreme surges sustain a positive expected value.'
              }
            ]
          }
        ],
        selfStudyGuide: {
          title: 'Applying Itô Calculus Safely',
          intro: 'Account for quadratic variation every time you differentiate or transform a random process.',
          cards: [
            { title: 'Core Task', content: S`Differentiate nonlinear functions of Brownian-driven processes and recognize when PDE reduction maps pricing to diffusion.` },
            { title: 'Method', content: S`Expand $df$ to second order in $dX_t$, apply $(dW_t)^2 = dt$, $dt\,dW_t = 0$, $(dt)^2 = 0$, and change coordinates $x = \ln S$, $\tau = T - t$ to eliminate multiplicative coefficients.` },
            { title: 'Contrasting/Limiting Case', content: S`Setting $\sigma = 0$ cancels the Itô curvature term and recovers the ordinary deterministic chain rule $df = (f_t + \mu f_x)\,dt$ with zero gap between mean and median.` },
            { title: 'When This Method Fails', content: S`Ordinary chain rule omits $\frac{1}{2}\sigma^2 f_{xx}\,dt$. Black–Scholes PDE hedging breaks down under discontinuous price jumps or stochastic volatility that cannot be spanned by trading $S_t$ and cash alone.` }
          ]
        },
        universityWalkthrough: {
          title: 'From Discrete Trees to the Heat Equation',
          intro: 'Connect every continuous-time term back to Taylor expansion and binomial replication.',
          sections: [
            { title: 'Core Argument', content: S`In the binomial model, step size scales as $S_u - S_d \sim S\sigma\sqrt{\Delta t}$. Squaring that move yields variance $S^2 \sigma^2 \Delta t$, which matches the $\frac{1}{2}\sigma^2 S^2 V_{SS}$ diffusion term inside the Black–Scholes PDE as $\Delta t \to 0$.` },
            { title: 'Worked Transfer Chain', content: S`Switching variables from $(t, S)$ to $(\tau, x) = (T - t, \ln S)$ converts variable diffusion $\frac{1}{2}\sigma^2 S^2 V_{SS}$ into constant diffusion $\frac{1}{2}\sigma^2 u_{xx}$. Removing discount $e^{-r\tau}$ and drift $(r - \frac{1}{2}\sigma^2)\tau$ produces the exact heat equation whose Gaussian Green function integrates to the closed-form Black–Scholes pricing formula.` },
            { title: 'Check for Understanding', content: S`Why does adding a Poisson jump term $J\,dN_t$ to $dS_t$ prevent choosing a single share count $\Delta$ that removes all instantaneous randomness from $\Pi = V - \Delta S$?` }
          ]
        },
        exercises: [
          {
            difficulty: 'medium',
            question: S`Applying Itô's lemma to $f(W_t) = W_t^2$ for standard Brownian motion $W_t$ produces which stochastic differential?`,
            options: [
              S`$2W_t\,dW_t + dt$`,
              S`$2W_t\,dW_t$`,
              S`$2W_t\,dW_t - dt$`,
              S`$W_t\,dt + 2\,dW_t$`
            ],
            correctIndex: 0,
            hint: S`<p>Compute $f'(x) = 2x$ and $f''(x) = 2$, then include $\frac{1}{2}f''(W_t)(dW_t)^2$.</p>`,
            correctExplanation: S`With $f''(x) = 2$ and $(dW_t)^2 = dt$, Itô's lemma yields $2W_t\,dW_t + \frac{1}{2}(2)\,dt = 2W_t\,dW_t + dt$.`,
            wrongExplanations: {
              1: S`Omitting $+dt$ applies ordinary calculus and yields the impossible implication $\mathbb{E}[W_t^2] = 0$.`,
              2: S`The second derivative $f''(x) = +2$ is positive, so the correction enters with a plus sign.`,
              3: S`This swaps the coefficients of $dW_t$ and $dt$ incorrectly.`
            }
          },
          {
            difficulty: 'hard',
            question: S`Why do sudden price jumps or stochastic volatility break the completeness of the Black–Scholes delta-hedging argument?`,
            options: [
              S`A single stock and bond cannot hedge jump-size uncertainty or independent volatility shocks simultaneously, leaving unhedgeable residual risk`,
              S`Logarithms fail to exist when volatility changes over time`,
              S`Quadratic variation becomes negative whenever jumps occur`,
              S`The heat equation stops having solutions if $t$ is measured in years`
            ],
            correctIndex: 0,
            hint: S`<p>Count independent sources of instantaneous risk versus available hedging instruments.</p>`,
            correctExplanation: S`Exact replication requires at least as many linearly independent hedge instruments as risk factors. Jumps and stochastic volatility introduce risks that trading only $S_t$ and cash cannot cancel.`,
            wrongExplanations: {
              1: S`As long as asset prices remain strictly positive, $\ln S_t$ stays well-defined.`,
              2: S`Quadratic variation is a sum of squared increments and is always nonnegative.`,
              3: S`Time units only rescale constants; they never eliminate PDE existence.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`An asset follows GBM with $\mu = 0.10$ and $\sigma = 0.20$. Compute the annual drift rate $\mu - \frac{1}{2}\sigma^2$ of $\ln S_t$.`,
            accept: [0.08, '2/25'],
            tolerance: 0.001,
            placeholder: 'Enter a decimal or fraction',
            hint: S`<p>Square $\sigma = 0.20$, multiply by $0.5$, and subtract from $\mu = 0.10$.</p>`,
            explanation: S`$\mu - \frac{1}{2}\sigma^2 = 0.10 - 0.5(0.04) = 0.10 - 0.02 = 0.08$.`,
            solution: S`$0.10 - \dfrac{1}{2}(0.20)^2 = 0.08$.`
          },
          {
            difficulty: 'medium',
            question: S`Using Itô's lemma $d(W_t^2) = 2W_t\,dW_t + dt$ with $W_0 = 0$, compute $\mathbb{E}[W_9^2]$ from the integral of the drift term over $[0, 9]$.`,
            accept: [9],
            tolerance: 0.001,
            placeholder: 'Enter a number',
            hint: S`<p>The martingale stochastic integral $\int_0^9 2W_t\,dW_t$ has expectation $0$.</p>`,
            explanation: S`Taking expectations gives $\mathbb{E}[W_9^2] = \int_0^9 1\,dt = 9$.`,
            solution: S`$\mathbb{E}[W_9^2] = \int_0^9 dt = 9$.`
          }
        ],
        strategySelect: [
          {
            difficulty: 'medium',
            scenario: S`You need to evaluate the exact stochastic differential $d(e^{W_t})$ for standard Brownian motion $W_t$ without dropping leading $dt$ terms.`,
            options: [
              S`Apply Itô's lemma with $f(x) = e^x$, keeping $\frac{1}{2}f''(W_t)(dW_t)^2 = \frac{1}{2}e^{W_t}\,dt$`,
              S`Apply the ordinary chain rule $e^{W_t}\,dW_t$ and drop higher-order terms`,
              S`Replace $dW_t$ with $dt$ inside the exponent before differentiating`,
              S`Assume $(dW_t)^2 = 0$ because $dt$ is infinitesimal`
            ],
            correctIndex: 0,
            explanation: S`Because $f(x) = e^x$ has $f'(x) = f''(x) = e^x$, Itô's lemma gives $d(e^{W_t}) = e^{W_t}\,dW_t + \frac{1}{2}e^{W_t}\,dt$, matching $\mathbb{E}[e^{W_t}] = e^{t/2}$.`,
            wrongExplanations: {
              1: S`Dropping the $\frac{1}{2}e^{W_t}\,dt$ term incorrectly predicts $\mathbb{E}[e^{W_t}] = 1$ instead of $e^{t/2}$.`,
              2: S`Replacing $dW_t$ with $dt$ discards the entire random fluctuation term.`,
              3: S`Brownian motion scales as $\sqrt{dt}$, so $(dW_t)^2 = dt$ persists at leading order.`
            }
          }
        ],
        fadedExamples: [
          {
            difficulty: 'medium',
            problem: S`An asset follows GBM with $\mu = 0.12$ and $\sigma = 0.40$. Compute the Itô convexity correction $\frac{1}{2}\sigma^2$ and the resulting log-price drift $\mu - \frac{1}{2}\sigma^2$.`,
            steps: [
              { given: S`Itô's lemma applied to $\ln S_t$ gives $d(\ln S_t) = (\mu - \frac{1}{2}\sigma^2)\,dt + \sigma\,dW_t$.` },
              {
                prompt: S`Compute the Itô correction magnitude $\frac{1}{2}\sigma^2$.`,
                accept: [0.08, '2/25'],
                tolerance: 0.001,
                explanation: S`$0.5 \times (0.40)^2 = 0.5 \times 0.16 = 0.08$.`,
                wrongHint: S`Square $0.40$ to get $0.16$, then divide by $2$.`
              },
              {
                prompt: S`Compute the log-price drift $\mu - \frac{1}{2}\sigma^2$.`,
                accept: [0.04, '1/25'],
                tolerance: 0.001,
                explanation: S`$0.12 - 0.08 = 0.04$ per year.`,
                wrongHint: S`Subtract the Itô correction $0.08$ from $\mu = 0.12$.`
              }
            ],
            completionMessage: S`Volatility $\sigma = 0.40$ reduces the annual median drift from $0.12$ down to $0.04$.`
          }
        ],
        stepBuilder: [
          {
            difficulty: 'medium',
            question: S`Order the steps transforming a GBM stock model and Black-Scholes PDE into the heat equation.`,
            steps: [
              { content: S`Apply Itô's lemma with $(dW_t)^2 = dt$ to $V(t, S_t)$ to expand $dV$ up to second order in $S$.` },
              { content: S`Form the delta-hedged portfolio $\Pi = V - V_S S$ to eliminate the random $dW_t$ term and set its return equal to $r\Pi\,dt$.` },
              { content: S`Substitute log-price $x = \ln S$ and time-to-maturity $\tau = T - t$ to remove variable $S^2$ and $S$ coefficients.` },
              { content: S`Factor out discounting $e^{-r\tau}$ and drift $(r - \frac{1}{2}\sigma^2)\tau$ to recover $u_\tau = \frac{1}{2}\sigma^2 u_{xx}$.` }
            ],
            explanation: S`Each coordinate transformation strips one complicating feature until only pure Gaussian diffusion remains.`
          }
        ],
        flashCards: [
          { type: 'define', front: 'What is the core differentiation rule added by Ito calculus?', back: 'Because Brownian motion has $(dW_t)^2 = dt$, Taylor expansion keeps the curvature term $\\frac{1}{2}\\sigma^2 f_{xx}\\,dt$ inside $df$.' },
          { type: 'why', front: 'Why does the median of geometric Brownian motion grow slower than its mean?', back: 'Concavity of $\\ln S$ introduces a $-\\frac{1}{2}\\sigma^2 t$ convexity drag, pushing the typical path below the positively skewed expected value $e^{\\mu t}$.' },
          { type: 'how', front: 'How does the Black-Scholes PDE reduce to the heat equation?', back: 'Change to log-price $x = \\ln S$, reverse time $\\tau = T - t$, factor out $e^{-r\\tau}$, and shift out the drift $(r - \\frac{1}{2}\\sigma^2)\\tau$.' }
        ],
        stuckGuide: {
          html: S`<div class="callout callout-tip"><h4>Carry Second Derivatives Immediately</h4><p>Whenever transforming a stochastic process $X_t$ by $f(X_t)$, write $f'(x)$ and $f''(x)$ side by side before expanding.</p></div><div class="callout callout-warning"><h4>Mean vs. Median Are Distinct</h4><p>Remember $\mathbb{E}[S_t] = S_0 e^{\mu t}$, whereas $\mathrm{Median}(S_t) = S_0 e^{(\mu - \frac{1}{2}\sigma^2)t}$. Never mix the two rates.</p></div>`
        },
        cliffhanger: {
          question: S`Every diffusion parameter $\mu$ and $\sigma$ in Black-Scholes must still be estimated from finite, noisy, time-ordered data. How do estimation uncertainty and multiple testing affect your calibrated model?`,
          targetModuleId: 'probability-statistics',
          targetTopicId: 'sampling-inference',
          label: 'Revisit Sampling and Inference Foundations'
        }
      }
    ]
  });
})();
