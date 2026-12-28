/* Card lessons for the module "quant-stochastic". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('quant-stochastic', topicId, spec);

  register('statistical-inference-rigor', {
    objective: S`Fit a rate by maximum likelihood, state its error, and account for searching and peeking.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'peak',
        title: 'Find the best rate',
        body: S`The dots are ten waiting times, in minutes. Slide the rate and watch the lower curve, which scores how well each rate explains them.`,
        figure: { widget: 'fin.likelihood', params: { n: 10, rate: 2.4, seed: 1 }, controls: ['rate'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'peak' }, prompt: 'Bring the rate to the top of the curve.' },
        reveal: S`The curve is the log-likelihood: the logarithm of the model's density at your data, seen as a function of the rate. Its peak is at $1.22$ per minute, one over the average wait.`
      },
      {
        type: 'predict', id: 'sharpen',
        title: 'Collect more data',
        body: S`Now you record 160 waits from the same process, instead of 10.`,
        question: 'What happens to the peak?',
        figure: { widget: 'fin.likelihood', params: { n: 10, rate: 1.22, seed: 1 }, controls: [], readout: false },
        then: { set: { n: 160, rate: 0.94 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It gets narrower', correct: true, feedback: S`Rates away from the best one now explain far more data badly.` },
            { text: 'It gets wider', feedback: S`More data rules out more rates. Watch how fast the curve falls on each side.` },
            { text: 'It keeps its shape', feedback: S`Each wait adds its own term to the curve, so the curvature grows with the count.` }
          ]
        },
        reveal: S`The new peak is at $0.94$ per minute. The data came from a simulation with rate $1$. A sharp peak means the data pin the rate down.`
      },
      {
        type: 'idea', id: 'information',
        title: 'Curvature is information',
        body: S`The estimate is the peak $\hat\lambda$. Its sharpness, the downward curvature, is the <strong>information</strong>. For large samples from a correct model, the standard error is about $1/\sqrt{\text{information}}$.`,
        figure: { widget: 'fin.likelihood', params: { n: 40, rate: 1, seed: 1 }, controls: ['n'], readout: true }
      },
      {
        type: 'derive', id: 'mle',
        title: 'Where the peak comes from',
        body: S`Model: independent waits with density $\lambda e^{-\lambda x}$ for $x > 0$. Their sum is $s$.`,
        steps: [
          { tex: S`\ell(\lambda) = n\ln\lambda - \lambda s`, why: S`Independence multiplies the densities, and the logarithm turns the product into a sum.` },
          { ask: 'What is true of the slope at the top?', tex: S`\ell'(\lambda) = \frac{n}{\lambda} - s = 0`, why: S`A smooth maximum inside the range has zero slope. This slope is called the score.` },
          { tex: S`\hat\lambda = \frac{n}{s}`, why: S`Solve for $\lambda$. It is one over the average wait.` },
          { tex: S`-\ell''(\lambda) = \frac{n}{\lambda^2}`, why: S`$\ell''$ is negative at every $\lambda > 0$, so the curve has a single peak. The information is $n/\lambda^2$.` }
        ]
      },
      {
        type: 'check', id: 'error',
        title: 'State the error bar',
        body: S`From 100 independent waits you estimate $\hat\lambda = 2$ per minute.`,
        question: S`Using information $n/\hat\lambda^2$, what is the approximate standard error, per minute?`,
        answer: {
          kind: 'number', accept: [0.2], tolerance: 0.001, unit: 'per minute', verify: () => 1 / Math.sqrt(100 / (2 * 2)),
          feedback: {
            0.02: S`That is $\hat\lambda/n$. The error shrinks with $\sqrt{n}$, which is $10$ here.`,
            0.04: S`That is the variance, $\hat\lambda^2/n$. Take its square root.`,
            25: S`$25$ is the information. The standard error is one over its square root.`
          }
        },
        reveal: S`$\sqrt{2^2/100} = 0.2$. Report $2.0 \pm 0.2$ per minute, and about $2 \pm 0.4$ for an approximate 95% interval.`
      },
      {
        type: 'define', id: 'bound',
        title: 'The floor on the variance',
        term: 'Cramér-Rao bound',
        symbol: S`$\mathrm{Var}(\tilde\theta) \ge 1/I_n(\theta)$`,
        statement: S`No unbiased estimator of $\theta$ has variance below one over the Fisher information $I_n(\theta) = \mathbb{E}[-\ell''(\theta)]$.`,
        hypotheses: [
          'The data come from the stated model.',
          S`The range of possible data does not depend on $\theta$.`,
          S`The density is smooth in $\theta$, so derivatives may pass inside integrals.`,
          'The estimator is unbiased: correct on average.'
        ]
      },
      {
        type: 'counterexample', id: 'uniform',
        title: 'Move the edge of the data',
        claim: S`Every unbiased estimator has variance at least $\theta^2/n$.`,
        body: S`Draws are uniform on $(0, \theta)$. Each log density has slope $-1/\theta$, and one squared slope per draw suggests the information $n/\theta^2$. Yet the unbiased $\frac{n+1}{n}\max x_i$ has variance $\frac{\theta^2}{n(n+2)}$.`,
        question: S`With $n = 10$, how many times smaller is that variance than $\theta^2/n$?`,
        answer: {
          kind: 'number', accept: [12], tolerance: 0, verify: () => (1 / 10) / (1 / (10 * 12)),
          feedback: {
            10: S`That is $n$. The ratio is $n+2$.`,
            120: S`$120$ is $n(n+2)$. Divide it by $n$ to compare with $\theta^2/n$.`
          }
        },
        reveal: S`The ratio is $n + 2 = 12$. The range $(0, \theta)$ moves with $\theta$, so the proof of the bound fails and $n/\theta^2$ limits nothing. The likelihood peaks at an edge, where the slope is not zero.`,
        drops: 'The support of the data must not depend on the parameter.'
      },
      {
        type: 'discover', id: 'many',
        title: 'Try more, find more',
        body: S`Each line is a simulated strategy with no skill, tested at the 5% level. The tests are independent.`,
        figure: { widget: 'fin.overfit', params: { trials: 3, years: 3, skill: 0, seed: 18 }, controls: ['trials'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'coin' }, prompt: 'Make at least one false alarm about 64% likely.' },
        reveal: S`Twenty tries give $1 - 0.95^{20} \approx 0.64$. Report the number of tries with the winner. Its backtest is selected for luck, so it says little about what comes next.`
      },
      {
        type: 'check', id: 'bh',
        title: 'Climb the thresholds',
        body: S`Five p-values: $0.012$, $0.018$, $0.027$, $0.20$, $0.60$. <strong>Benjamini-Hochberg</strong> at $q = 0.05$ finds the largest rank $k$ with $p_{(k)} \le kq/5$, then rejects ranks $1$ to $k$.`,
        question: 'How many hypotheses does it reject?',
        answer: {
          kind: 'number', accept: [3], tolerance: 0, verify: () => [0.012, 0.018, 0.027, 0.2, 0.6].reduce((k, p, i) => (p <= (i + 1) * 0.05 / 5 ? i + 1 : k), 0),
          feedback: {
            0: S`You stopped at rank 1, where $0.012 > 0.01$. Look for the largest rank that passes, not the first failure.`,
            2: S`Rank 1 is also rejected. Everything below the last passing rank goes with it.`,
            4: S`At rank 4 the threshold is $0.04$, and $0.20$ is above it.`
          }
        },
        hint: S`The thresholds are $0.01, 0.02, 0.03, 0.04, 0.05$.`,
        reveal: S`Rank 3 passes, since $0.027 \le 0.03$. With independent tests, this keeps the expected share of false rejections at or below $q$. Bonferroni, at $0.05/5 = 0.01$, rejects none, because it limits the chance of even one.`
      },
      {
        type: 'check', id: 'peeking',
        title: 'Look five times',
        body: S`There is no effect. You test after each of five equal batches and stop at the first $|z| > 1.96$, where $z$ uses all data so far.`,
        question: 'Estimate the chance, in percent, that you ever declare an effect.',
        answer: {
          kind: 'estimate', min: 0, max: 30, step: 1, value: 14, tolerance: 3, unit: '%',
          verify: () => {
            const h = 0.02, bell = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
            let xs = [], d = [], step = 0;
            for (let k = 1; k <= 5; k++) {
              const edge = 1.96 * Math.sqrt(k), m = Math.round(2 * edge / h), next = 2 * edge / m;
              const nx = [], nd = [];
              for (let i = 0; i <= m; i++) {
                const x = -edge + i * next;
                nx.push(x);
                nd.push(k === 1 ? bell(x) : step * d.reduce((sum, v, j) => sum + v * bell(x - xs[j]) * (j === 0 || j === d.length - 1 ? 0.5 : 1), 0));
              }
              xs = nx; d = nd; step = next;
            }
            return 100 * (1 - step * d.reduce((sum, v, j) => sum + v * (j === 0 || j === d.length - 1 ? 0.5 : 1), 0));
          }
        },
        reveal: S`About $14\%$, nearly three times the nominal $5\%$. The looks share data, so it is less than five independent tries. A valid plan fixes stricter thresholds for every look in advance.`
      },
      {
        type: 'check', id: 'spikes',
        title: 'A sensor with spikes',
        body: S`A lab sensor reads $9.8, 10.0, 10.1, 10.2, 50$ volts. You model the noise as Laplace, with density proportional to $e^{-|x-\mu|/b}$, which allows rare large errors.`,
        question: S`What is the maximum likelihood estimate of $\mu$, in volts?`,
        answer: {
          kind: 'number', accept: [10.1], tolerance: 0.001, unit: 'V', verify: () => [9.8, 10.0, 10.1, 10.2, 50].sort((a, b) => a - b)[2],
          feedback: {
            18.02: S`That is the mean, the answer for Gaussian noise. Laplace noise penalizes absolute error, not squared error.`
          }
        },
        hint: S`Which $\mu$ makes the sum of distances $|x_i - \mu|$ smallest?`,
        reveal: S`The median, $10.1$ V, minimizes the total distance. The Gaussian mean, $18.02$ V, follows the spike. The likelihood you choose decides how much one reading can move the answer.`
      },
      {
        type: 'check', id: 'repeated-news',
        title: 'Readings that repeat',
        body: S`A sensor gives $900$ readings. Neighbors have correlation $\phi = 0.8$, and readings $k$ steps apart have $\phi^k$. For the mean, they count as about $n\,\frac{1-\phi}{1+\phi}$ independent ones.`,
        question: 'How many independent readings is that?',
        answer: {
          kind: 'number', accept: [100], tolerance: 0.5, verify: () => { let t = 1; for (let k = 1; k < 400; k++) t += 2 * 0.8 ** k; return 900 / t; },
          feedback: {
            900: S`That treats every reading as new information. Neighbors mostly repeat each other.`,
            180: S`That is $n(1-\phi)$. Divide by $1 + \phi$ as well.`,
            500: S`That is $n/(1+\phi)$. The factor $1-\phi$ is missing.`
          }
        },
        reveal: S`$900 \times \frac{0.2}{1.8} = 100$. The formula $\sigma/\sqrt{900}$ would report an error three times too small.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find a maximum likelihood estimate and read its standard error from the curvature.',
          'State what the Cramér-Rao bound assumes, and name a case where it fails.',
          'Report how many tests and looks stand behind a small p-value.'
        ]
      }
    ]
  });

  register('time-series-stationarity', {
    objective: S`Tell a series whose shocks fade from one that wanders, and handle each correctly.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'forget',
        title: 'Make the series forget',
        body: S`Each value is $\phi$ times the one before, plus a fresh shock. Drag the dot in the lower chart to change $\phi$.`,
        figure: { widget: 'fin.autocorrelation', params: { view: 'memory', phi: 0.8, seed: 1 }, controls: ['phi'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'white' }, prompt: 'Remove the memory, so one step says nothing about the next.' },
        reveal: S`At $\phi = 0$ the series is <strong>white noise</strong>: each value is a fresh shock. The bars at later lags are small, and what is left of them is sampling noise.`
      },
      {
        type: 'predict', id: 'unit',
        title: 'Turn the memory up',
        body: S`Now $\phi$ rises from $0.8$ to exactly $1$.`,
        question: 'What happens to a shock?',
        figure: { widget: 'fin.autocorrelation', params: { view: 'memory', phi: 0.8, seed: 1 }, controls: [], readout: false },
        then: { set: { phi: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It never fades', correct: true, feedback: S`Every past shock stays in the sum at full size.` },
            { text: 'It fades more slowly', feedback: S`That describes $\phi = 0.99$. At $1$ the weight $1^k$ stays $1$ for every delay $k$.` },
            { text: 'It grows without limit', feedback: S`Growth needs $|\phi| > 1$. At $1$ a shock keeps its size.` }
          ]
        },
        reveal: S`This is a <strong>random walk</strong>. Its value is the sum of all shocks so far, so its variance grows in proportion to time.`
      },
      {
        type: 'derive', id: 'variance',
        title: 'The spread that lasts',
        body: S`Let $X_t = \phi X_{t-1} + \varepsilon_t$. The shocks have mean $0$, variance $\sigma^2$, and are uncorrelated with the past.`,
        steps: [
          { tex: S`\mathrm{Var}(X_t) = \phi^2\,\mathrm{Var}(X_{t-1}) + \sigma^2`, why: S`The new shock is uncorrelated with the past, so the variances add.` },
          { ask: 'What must hold if the variance no longer changes?', tex: S`\gamma_0 = \phi^2\gamma_0 + \sigma^2`, why: S`Stationarity gives both times the same variance $\gamma_0$.` },
          { tex: S`\gamma_0 = \frac{\sigma^2}{1-\phi^2}`, why: S`This needs $|\phi| < 1$. At $\phi = 1$ the equation reads $0 = \sigma^2$.` },
          { tex: S`\rho_k = \phi^k`, why: S`Multiply by $X_{t-k}$ and average: each step back costs one factor $\phi$.` }
        ]
      },
      {
        type: 'check', id: 'compute',
        title: 'Compute the lasting variance',
        body: S`A daily series follows $X_t = 0.6\,X_{t-1} + \varepsilon_t$ with shock variance $16$.`,
        question: S`What is its stationary variance?`,
        answer: {
          kind: 'number', accept: [25], tolerance: 0, verify: () => 16 / (1 - 0.6 * 0.6),
          feedback: {
            40: S`That divides by $1 - \phi$. The variance uses $\phi^2 = 0.36$.`,
            16: S`That is one shock. Old shocks still add to today's value.`,
            5: S`That is the standard deviation. The question asks for the variance.`
          }
        },
        reveal: S`$16/(1 - 0.36) = 25$. Memory adds $9$ to the variance of a single shock.`
      },
      {
        type: 'define', id: 'stationary',
        title: 'Weak stationarity',
        term: 'Weakly (covariance) stationary series',
        symbol: S`$\mathrm{Cov}(X_t, X_{t-k}) = \gamma_k$`,
        statement: S`A series is weakly stationary when its first and second moments do not depend on the date.`,
        hypotheses: [
          S`The mean $\mathbb{E}[X_t]$ is the same at every $t$.`,
          S`The variance $\gamma_0$ is finite and the same at every $t$.`,
          S`The covariance of two values depends only on their distance $k$.`
        ]
      },
      {
        type: 'discover', id: 'spurious',
        title: 'Fake a relationship',
        body: S`Two random walks with separate shocks, and a straight-line fit of one on the other. $R^2$ is the share of variance the line explains.`,
        figure: { widget: 'fin.autocorrelation', params: { view: 'pair', phi: 1, seed: 1 }, controls: ['sample'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'match' }, prompt: S`Press New run until $R^2$ exceeds $0.6$.` },
        reveal: S`Nothing connects the two series. Both wander, and two wanderers often trend together or apart. The usual $t$ value assumes independent errors, which these are not.`
      },
      {
        type: 'predict', id: 'differences',
        title: 'Look at the changes',
        body: S`This run shows a strong fit between two unrelated walks. Now fit the step-to-step changes instead.`,
        question: S`What happens to $R^2$?`,
        figure: { widget: 'fin.autocorrelation', params: { view: 'pair', phi: 1, seed: 3 }, controls: [], readout: true },
        then: { set: { diff: true }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It falls to nearly zero', correct: true, feedback: S`The changes are the separate shocks, which have nothing in common.` },
            { text: 'It stays about the same', feedback: S`The fit came from the wandering levels. Differencing removes the wandering.` },
            { text: 'It rises further', feedback: S`The changes of the two walks are independent draws, so no line explains much.` }
          ]
        },
        reveal: S`$R^2$ drops from $0.50$ to $0.02$. The change $\Delta X_t = X_t - X_{t-1}$ of a random walk is just the shock $\varepsilon_t$.`
      },
      {
        type: 'check', id: 'trend',
        title: 'Choose the cure',
        body: S`Series A is a straight line plus fresh noise: $a + bt + \varepsilon_t$. Series B is a walk with drift: $Y_t = Y_{t-1} + c + \varepsilon_t$.`,
        question: 'Fill each slot.',
        answer: {
          kind: 'slots',
          template: S`Make A stationary by {0}. Make B stationary by {1}.`,
          tiles: ['removing the line', 'taking differences', 'adding more data', 'squaring the values'],
          solution: ['removing the line', 'taking differences'],
          feedback: {
            '0:taking differences': S`Differences remove the trend, but they also turn the noise into $\varepsilon_t - \varepsilon_{t-1}$, a needless correlation.`,
            '1:removing the line': S`A straight line leaves the accumulated shocks behind, and their variance still grows.`,
            '1:adding more data': S`More data lets a random walk wander farther.`
          }
        },
        reveal: S`In A a shock vanishes after one date: remove the line. In B a shock moves every later value: take differences. Real data rarely announce which case they are.`
      },
      {
        type: 'counterexample', id: 'arch',
        title: 'Uncorrelated, yet predictable',
        claim: 'Returns with no correlation from day to day are independent.',
        body: S`Model: $r_t = \sigma_t z_t$, with independent $z_t$ of symmetric sign. Shading marks high $\sigma_t$.`,
        figure: { widget: 'fin.regimes', params: { day: 60, truth: true, seed: 1 }, controls: [], readout: false },
        question: S`After a very large move today, what will tomorrow's move be like?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'Likely large, sign unknown', correct: true, feedback: S`A large move points to high $\sigma_t$, a storm. Storms last for days, and $z_{t+1}$ has a symmetric sign.` },
            { text: 'Same sign as today', feedback: S`The sign comes from the fresh $z_{t+1}$, which is independent of today.` },
            { text: 'Nothing: returns are uncorrelated', feedback: S`Correlation measures straight-line links only. The sizes are linked through $\sigma_t$.` }
          ]
        },
        reveal: S`The returns have zero correlation, yet their squares are correlated. This <strong>volatility clustering</strong> is a widely reported feature of real markets, and it breaks models that assume independent returns.`,
        drops: 'Zero correlation is weaker than independence.'
      },
      {
        type: 'idea', id: 'garch',
        title: 'Let variance remember',
        body: S`<strong>GARCH(1,1)</strong> is one model of clustering: $\sigma_t^2 = \omega + \alpha\,\varepsilon_{t-1}^2 + \beta\,\sigma_{t-1}^2$. Here $\varepsilon_{t-1}$ is yesterday's surprise, $\omega > 0$, and $\alpha, \beta \ge 0$. It is weakly stationary when $\alpha + \beta < 1$.`
      },
      {
        type: 'check', id: 'garch-step',
        title: 'Update the variance',
        body: S`Daily returns in percent. Take $\omega = 0.2$, $\alpha = 0.1$, $\beta = 0.85$. Yesterday $\sigma^2 = 4$ and the surprise was $-5$.`,
        question: S`What is today's variance, in percent squared?`,
        answer: {
          kind: 'number', accept: [6.1], tolerance: 0.001, verify: () => 0.2 + 0.1 * 25 + 0.85 * 4,
          feedback: {
            3.1: S`The surprise enters squared: $(-5)^2 = 25$, not $-5$.`,
            4: S`$4$ is the long-run level $\omega/(1-\alpha-\beta)$. After a large surprise, today sits above it.`
          }
        },
        reveal: S`$0.2 + 0.1 \times 25 + 0.85 \times 4 = 6.1$. The long-run variance is $0.2/0.05 = 4$. Seen from today, the forecast moves $5$% of the remaining way back to it each day.`
      },
      {
        type: 'check', id: 'workflow',
        title: 'Analyze a new series',
        body: 'A river gauge gives you a new series of daily levels.',
        question: 'Put the steps in a sensible order.',
        answer: {
          kind: 'order',
          items: ['Plot the series and look for trend or wandering', 'Remove a trend or take differences', 'Fit a model for the dependence that is left', 'Check that the residuals show no pattern', 'Forecast, with an error band'],
          feedback: {
            1: 'Make the series stationary before fitting its dependence.',
            3: 'Test the residuals before you trust a forecast.'
          }
        },
        reveal: S`The same steps serve a river, a sensor, or a price. Every forecast rests on the fitted structure lasting into the future.`
      },
      {
        type: 'check', id: 'shared-months',
        title: 'Smooth without a memory',
        body: 'Monthly returns are drawn independently from one fixed distribution. At the end of each month you write down the total of the last 12 months. The totals move smoothly from month to month.',
        question: 'Why do neighboring totals look alike?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The returns follow a trend', feedback: 'They were drawn independently, so last month says nothing about the next one.' },
            { text: 'They share 11 of their 12 months', correct: true, feedback: 'Only one month leaves the total and one enters.' },
            { text: 'The volatility is falling', feedback: 'The distribution is fixed, so the volatility is constant.' }
          ]
        },
        reveal: S`Neighboring totals have correlation $\frac{11}{12}$, although the returns have none. A study that uses overlapping totals must correct its standard errors for this.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read the memory of an AR(1) series and compute its variance when $|\phi| < 1$.`,
          'Spot a spurious fit between wandering series, and remove it by differencing or detrending.',
          'Explain why uncorrelated returns can still have predictable sizes.'
        ]
      }
    ]
  });

  register('applied-convex-optimization', {
    objective: S`Minimize portfolio variance, certify a minimum with convexity and multipliers, and spot fragile solutions.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'calmest',
        title: 'Find the calmest mix',
        body: S`A and B have return standard deviations $10\%$ and $20\%$, uncorrelated, and assumed known. Change A's share to lower the mix's risk.`,
        figure: { widget: 'fin.frontier', params: { corr: 0, weight: 0.4, riskA: 0.1, riskB: 0.2, ahead: false }, controls: ['weight'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'least' }, prompt: 'Find the mix with the least risk.' },
        reveal: S`The least risk sits at $80\%$ in A: about $8.9\%$, below the $10\%$ of A alone. Some of B's ups and downs offset A's.`
      },
      {
        type: 'predict', id: 'linked',
        title: 'Link the two assets',
        body: S`Now the correlation rises from $0$ to $0.8$. Weights must stay between $0$ and $1$.`,
        question: 'Where does the calmest mix move?',
        figure: { widget: 'fin.frontier', params: { corr: 0, weight: 0.8, riskA: 0.1, riskB: 0.2 }, controls: [], readout: true },
        then: { set: { corr: 0.8, weight: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'All into A', correct: true, feedback: S`B now moves with A and is twice as noisy, so adding it only adds risk.` },
            { text: 'It stays at 80% in A', feedback: S`The cross term $2w(1-w)\rho\sigma_A\sigma_B$ grows with $\rho$, so the best share shifts.` },
            { text: 'Toward equal halves', feedback: S`Stronger correlation removes the offsetting that made B useful.` }
          ]
        },
        reveal: S`Once the correlation passes $\sigma_A/\sigma_B = 0.5$, any share of B adds risk. Without the limits on weights, the formula would ask for $133\%$ in A and $-33\%$ in B. The limit $w \le 1$ stops it at the edge.`
      },
      {
        type: 'derive', id: 'two-assets',
        title: 'Solve the uncorrelated case',
        body: S`Put a share $w$ in asset 1 and $1-w$ in asset 2. The variances $\sigma_1^2, \sigma_2^2$ are known and the returns uncorrelated.`,
        steps: [
          { tex: S`V(w) = w^2\sigma_1^2 + (1-w)^2\sigma_2^2`, why: S`Uncorrelated returns add variances, weighted by the squares of the shares.` },
          { ask: 'What holds at the lowest point?', tex: S`V'(w) = 2w\sigma_1^2 - 2(1-w)\sigma_2^2 = 0`, why: S`A smooth function has slope zero at an interior minimum.` },
          { tex: S`w^* = \frac{\sigma_2^2}{\sigma_1^2+\sigma_2^2}`, why: S`Solve the linear equation. The noisier asset 2 is, the more goes into asset 1.` },
          { tex: S`V'' = 2(\sigma_1^2+\sigma_2^2) > 0`, why: S`The curve bends upward everywhere, so this point is the global minimum.` }
        ]
      },
      {
        type: 'check', id: 'weights',
        title: 'Weigh by the other variance',
        body: S`Two uncorrelated assets have return standard deviations $2\%$ and $1\%$ per day.`,
        question: S`What share goes into the first asset to minimize variance?`,
        answer: {
          kind: 'number', accept: [0.2], tolerance: 0.001, verify: () => 1 / (4 + 1),
          feedback: {
            0.8: S`That is the share of the second, calmer asset. The first gets the other variance over the sum.`,
            0.3333: S`That uses standard deviations. The formula uses variances, $4$ and $1$.`
          }
        },
        reveal: S`$w_1 = 1/(4+1) = 0.2$. The weights are inversely proportional to the variances.`
      },
      {
        type: 'discover', id: 'chord',
        title: 'Break the chord',
        body: S`A chord joins two points of a graph. Choose a function, and move the chord's ends if you like.`,
        figure: { widget: 'fin.convex', params: { mode: 'chord', shape: 'bowl' }, controls: ['shape'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'below' }, prompt: 'Find a chord that dips below the graph.' },
        reveal: S`In the bowl every chord stays on or above the graph. The curve with two valleys lets a chord pass under its middle hump.`
      },
      {
        type: 'define', id: 'convex',
        title: 'Convex function',
        term: 'Convex function',
        symbol: S`$f(tx + (1-t)y) \le t f(x) + (1-t) f(y)$`,
        statement: S`A function is convex when no chord dips below its graph.`,
        hypotheses: [
          S`The domain is a convex set: it contains the segment between any two of its points.`,
          S`The inequality holds for every pair $x, y$ in the domain.`,
          S`It holds for every $t$ between $0$ and $1$.`
        ]
      },
      {
        type: 'counterexample', id: 'trap',
        title: 'Where descent stops',
        claim: 'A point where downhill steps settle is the lowest point.',
        body: S`Gradient descent repeats $x \leftarrow x - \eta f'(x)$. Here it took 20 small steps from $2.6$ on a curve with two valleys.`,
        figure: { widget: 'fin.convex', params: { mode: 'descent', shape: 'wavy', start: 2.6, step: 0.2, count: 20 }, controls: [], readout: true },
        question: 'What has the walk found?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'A valley floor, but not the lowest', correct: true, feedback: S`The other valley, on the left, is deeper.` },
            { text: 'The lowest point of the curve', feedback: S`Look left of the hump. The curve goes lower there.` },
            { text: 'Nothing, since the steps never settled', feedback: S`The walk did settle. The issue is which valley it settled in.` }
          ]
        },
        reveal: S`For a differentiable convex function, zero slope guarantees a global minimum. Without convexity it says only that the ground is flat here, and a flat point can even be a maximum.`,
        drops: 'The function must be convex. This one has a hump between two valleys.'
      },
      {
        type: 'check', id: 'too-long',
        title: 'How long a step?',
        body: S`On $f(x) = 4x^2$ each step gives $x \leftarrow (1 - 8\eta)\,x$. The minimum is at $0$.`,
        question: S`Below what step size $\eta$ does the walk converge?`,
        answer: {
          kind: 'number', accept: [0.25], tolerance: 0.001, verify: () => 2 / 8,
          feedback: {
            0.125: S`At $1/8$ one step lands exactly at zero. Longer steps overshoot but still shrink up to a point.`,
            2: S`That is the limit for curvature $1$. Here $f'' = 8$.`
          }
        },
        hint: S`The walk shrinks when $|1 - 8\eta| < 1$.`,
        reveal: S`$|1 - 8\eta| < 1$ means $0 < \eta < 0.25$. Steeper curvature forces shorter steps.`
      },
      {
        type: 'discover', id: 'wall',
        title: 'Make the wall free',
        body: S`A constraint forbids every $x$ left of the wall. The wall's price $\lambda$ is the rate at which the least value falls if the wall gives way.`,
        figure: { widget: 'fin.convex', params: { mode: 'wall', shape: 'bowl', wall: 1.5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'free' }, prompt: 'Drag the wall until its price is zero.' },
        reveal: S`Once the wall sits left of the bottom of the bowl, it no longer touches the minimum, so $\lambda = 0$. A wall that holds the minimum back has $\lambda > 0$.`
      },
      {
        type: 'define', id: 'kkt',
        title: 'The KKT conditions',
        term: 'Karush-Kuhn-Tucker conditions',
        symbol: S`$\nabla f + \sum \lambda_i \nabla g_i + \sum \nu_j \nabla h_j = 0$`,
        statement: S`Minimize $f$ with every $g_i \le 0$ and $h_j = 0$. A feasible point is a global minimum exactly when multipliers $\lambda_i \ge 0$ and $\nu_j$ exist with two properties. The slopes balance as above, so the point is stationary. Every $\lambda_i g_i = 0$, which is called complementary slackness.`,
        hypotheses: [
          S`$f$ and every $g_i$ are convex and differentiable.`,
          S`Every $h_j$ is affine (linear plus a constant).`,
          S`Some feasible point has every $g_i < 0$ (Slater's condition). Only the step from minimum to multipliers needs this.`
        ]
      },
      {
        type: 'check', id: 'slackness',
        title: 'Write the conditions',
        body: S`Minimize $f(x) = x^2/2$ with $x \ge 2$, written as $2 - x \le 0$. Its multiplier is $\lambda$. Write the conditions before you solve them, so $x$ is still unknown.`,
        question: 'Complete stationarity and complementary slackness.',
        answer: {
          kind: 'slots',
          template: S`Stationarity: $x -$ {0} $= 0$. Slackness: $\lambda\,\cdot$ {1} $= 0$.`,
          tiles: [S`$\lambda$`, S`$(2 - x)$`, S`$x$`, S`$2$`],
          solution: [S`$\lambda$`, S`$(2 - x)$`],
          feedback: {
            '0:$2$': S`$x = 2$ is the solution, which you do not know yet. The balancing term is the multiplier times the slope of $2 - x$, which is $-\lambda$.`,
            '1:$x$': S`Slackness multiplies $\lambda$ by the constraint $g = 2 - x$, which is zero when the wall is touched.`,
            '1:$2$': S`$\lambda \cdot 2 = 0$ would force $\lambda = 0$, yet the wall is pushing here.`
          }
        },
        reveal: S`The solution is $x = 2$ with $\lambda = 2$. The constraint is active, so $\lambda$ may be positive. Slackness says at least one of $\lambda$ and $g$ is zero.`
      },
      {
        type: 'discover', id: 'stretch',
        title: 'Stretch the risk',
        body: S`The surface shows how three assets' returns spread. Increase the shared cause, a common driver of all three.`,
        figure: { widget: 'lab.covariance', params: { shared: 0.2 }, controls: ['shared'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'one' }, prompt: 'Make one direction hold over 80% of the variance.' },
        reveal: S`The shape becomes long and thin. Some mixes of weights now carry much risk and others almost none, which makes the best weights sensitive to small errors.`
      },
      {
        type: 'check', id: 'condition',
        title: 'Measure the stretch',
        body: S`Two assets have variance $1$ and correlation $0.95$. The covariance matrix has eigenvalues $1.95$ and $0.05$.`,
        question: S`What is the condition number $\lambda_{\max}/\lambda_{\min}$?`,
        answer: {
          kind: 'number', accept: [39], tolerance: 0.01, verify: () => (1 + 0.95) / (1 - 0.95),
          feedback: {
            1.9: S`That is the difference of the eigenvalues. Divide the larger by the smaller.`,
            0.0256: S`That is the ratio upside down.`
          }
        },
        reveal: S`$1.95/0.05 = 39$. Suppose the weights solve $\Sigma w = b$. A small relative error in $b$ can grow up to $39$ times in $w$. Adding $\tau I$ to the matrix (shrinkage) lowers that number, at the price of some bias.`
      },
      {
        type: 'check', id: 'gauges',
        title: 'Two river gauges',
        body: S`Two gauges measure the same water level without bias. Their errors are independent, with standard deviations $3$ cm and $4$ cm. You report a weighted average with weights that add to $1$.`,
        question: 'What is the smallest standard deviation it can have, in cm?',
        answer: {
          kind: 'number', accept: [2.4], tolerance: 0.001, unit: 'cm', verify: () => 1 / Math.sqrt(1 / 9 + 1 / 16),
          feedback: {
            2.5: S`That is the plain average, with equal weights. The better gauge deserves more weight.`,
            5.76: S`That is the variance. Take its square root.`,
            3: S`That uses the better gauge alone. The other still carries information.`
          }
        },
        hint: S`This is the calmest mix again, with weights $16/25$ and $9/25$.`,
        reveal: S`The variance is $\frac{9 \times 16}{9 + 16} = 5.76$, so the standard deviation is $2.4$ cm. The same convex problem mixes assets and measurements.`
      },
      {
        type: 'check', id: 'lowest-quote',
        title: 'The lowest estimate',
        body: 'Ten builders estimate the cost of the same house. Each estimate is honest and right on average, with an error of its own. You choose the lowest one.',
        question: 'How will the final cost of that builder compare with the estimate, on average?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It will be higher', correct: true, feedback: 'The lowest estimate tends to be one that was too low by luck.' },
            { text: 'It will be equal', feedback: 'That holds for a builder chosen before the estimates arrive. You chose by the estimate.' },
            { text: 'It will be lower', feedback: 'You selected for a low estimate, so its error probably lies on the low side.' }
          ]
        },
        reveal: S`An optimizer does the same with estimated returns: it picks the inputs with lucky errors. The promised optimum is too good on average.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find a minimum-variance mix, and say which inputs it treats as known.',
          'Use convexity to turn a flat point into a global minimum, and read a multiplier as a price.',
          'Use the condition number to warn that a solution is fragile.'
        ]
      }
    ]
  });

  register('monte-carlo-variance-reduction', {
    objective: S`Attach a standard error to a simulation, and buy precision with structure instead of brute force.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'quarter-error',
        title: 'Buy a sharper estimate',
        body: S`A call option pays when a share ends above a set price. Random draws of the share estimate its model price: the mean payoff, discounted to today's money. Multiply the draws and watch the standard error.`,
        figure: { widget: 'fin.monte-carlo', params: { payoff: 'call', method: 'plain', n: 100, seed: 1, ahead: false }, controls: ['four'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: 'Cut the standard error to a quarter.' },
        reveal: S`It took $1600$ draws, $16$ times as many. Each factor of $4$ in draws halves the error.`
      },
      {
        type: 'idea', id: 'se',
        title: 'An estimate with an error bar',
        body: S`Average $n$ independent draws of $Y$ with finite variance $\sigma^2$. The result is unbiased, with <strong>standard error</strong> $\sigma/\sqrt{n}$. For large $n$, about 95% of runs land within $1.96$ standard errors of the true mean.`,
        figure: { widget: 'fin.monte-carlo', params: { payoff: 'call', method: 'plain', n: 1000, seed: 1, ahead: false }, controls: ['sample'], readout: true }
      },
      {
        type: 'derive', id: 'root-n',
        title: 'Why the square root',
        body: S`Let $\hat I = \frac1n\sum Y_i$, with independent draws from one law.`,
        steps: [
          { tex: S`\mathbb{E}[\hat I] = \mathbb{E}[Y]`, why: S`The expectation is linear, so the average is unbiased.` },
          { ask: 'What is the variance of a sum of independent terms?', tex: S`\mathrm{Var}\Big(\sum Y_i\Big) = n\sigma^2`, why: S`Independent variances add; all covariances are zero.` },
          { tex: S`\mathrm{Var}(\hat I) = \frac{n\sigma^2}{n^2} = \frac{\sigma^2}{n}`, why: S`Dividing by $n$ divides the variance by $n^2$.` },
          { tex: S`\mathrm{SE} = \frac{\sigma}{\sqrt n}`, why: S`The standard error is the square root. The rate $1/\sqrt n$ is the same in any dimension, which enters only through $\sigma$.` }
        ]
      },
      {
        type: 'check', id: 'budget',
        title: 'Set the draw budget',
        body: S`One discounted payoff has standard deviation $15$ USD. You need a standard error of at most $0.05$ USD.`,
        question: 'How many independent draws are needed?',
        answer: {
          kind: 'number', accept: [90000], tolerance: 1, verify: () => Math.round((15 / 0.05) ** 2),
          feedback: {
            300: S`That is $\sigma/\mathrm{SE}$. Square it, because the error falls with $\sqrt n$.`,
            9000: S`Check the arithmetic: $300^2$ has four zeros.`
          }
        },
        reveal: S`$n = (15/0.05)^2 = 90\,000$. In practice $\sigma$ is unknown, so estimate it from a small pilot run.`
      },
      {
        type: 'predict', id: 'mirror',
        title: 'Add the mirror image',
        body: S`Instead of fresh draws, pair each normal draw $Z$ with $-Z$. The number of payoff evaluations stays at $1000$.`,
        question: 'What happens to the standard error for the call?',
        figure: { widget: 'fin.monte-carlo', params: { payoff: 'call', method: 'plain', n: 1000, seed: 1, ahead: false }, controls: [], readout: true },
        then: { set: { method: 'antithetic', ahead: true } },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It falls', correct: true, feedback: S`A high draw and its mirror give payoffs that partly offset.` },
            { text: 'It stays the same', feedback: S`That would need the two payoffs in a pair to be uncorrelated.` },
            { text: 'It rises', feedback: S`That happens when mirrored draws give similar payoffs. The call payoff rises with $Z$.` }
          ]
        },
        reveal: S`The error drops from about $0.47$ to $0.33$ USD. The same precision would need about twice as many independent draws.`
      },
      {
        type: 'define', id: 'antithetic',
        title: 'Antithetic pairs',
        term: 'Antithetic variates',
        symbol: S`$\mathrm{Var}\big(\tfrac{g(Z)+g(-Z)}{2}\big) = \tfrac{\sigma^2}{2}(1+\rho)$`,
        statement: S`Average $g(Z)$ and $g(-Z)$. Here $\rho$ is the correlation between them. The pair beats two independent draws exactly when $\rho < 0$.`,
        hypotheses: [
          S`$Z$ and $-Z$ have the same distribution, as for a standard normal.`,
          S`$g(Z)$ has finite, nonzero variance $\sigma^2$.`,
          'Different pairs are independent, so the standard error is computed from pair averages.'
        ]
      },
      {
        type: 'counterexample', id: 'square',
        title: 'Break the trick',
        claim: 'Mirroring the draws always reduces the error.',
        body: S`Change the payoff and the method.`,
        figure: { widget: 'fin.monte-carlo', params: { payoff: 'call', method: 'plain', n: 1000, seed: 1 }, controls: ['payoff', 'method'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'waste' }, prompt: 'Make pairing increase the error.' },
        reveal: S`For $g(Z) = Z^2$, both halves of a pair are equal, so $\rho = 1$. Each pair costs two evaluations and carries one value. The variance doubles.`,
        drops: S`$\rho < 0$ is required. A rising or falling payoff gives $\rho \le 0$; an even payoff gives $\rho = 1$.`
      },
      {
        type: 'idea', id: 'control',
        title: 'Use a known mean',
        body: S`Suppose $C$ is correlated with your payoff $Y$, and $\mathbb{E}[C]$ is known exactly. A <strong>control variate</strong> averages $Y - c\,(C - \mathbb{E}[C])$. The mean stays the same for a fixed $c$; the best $c$ is $\mathrm{Cov}(Y,C)/\mathrm{Var}(C)$.`,
        figure: { widget: 'fin.monte-carlo', params: { payoff: 'call', method: 'control', n: 1000, seed: 1 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'control-slots',
        title: 'Build the corrected draw',
        body: S`Each draw gives a payoff $Y$ and a final share price. Discounted, that price is the control $C$. The model fixes its mean at $S_0$, the share price today.`,
        question: 'Complete the corrected draw.',
        answer: {
          kind: 'slots',
          template: S`$Y_c =$ {0} $-\,c\,($ {1} $-$ {2} $)$`,
          tiles: [S`$Y$`, S`$C$`, S`$S_0$`, S`$\mathbb{E}[Y]$`],
          solution: [S`$Y$`, S`$C$`, S`$S_0$`],
          feedback: {
            '2:$\\mathbb{E}[Y]$': S`$\mathbb{E}[Y]$ is the unknown you want. The correction needs a mean you already know.`,
            '0:$C$': S`Start from the payoff $Y$. The control only corrects it.`,
            '1:$Y$': S`The correction measures how far the control $C$ missed its own mean.`
          }
        },
        reveal: S`When the simulated share prices run high, the call payoffs tend to run high too, and the correction pulls them down.`
      },
      {
        type: 'check', id: 'factor',
        title: 'Value of a good control',
        body: S`With the best $c$, the variance per draw becomes $(1-\rho^2)\sigma^2$. Here $\rho = \mathrm{Corr}(Y, C) = 0.9$.`,
        question: S`By what factor is the variance divided, to two decimals?`,
        answer: {
          kind: 'number', accept: [5.26], tolerance: 0.02, verify: () => 1 / (1 - 0.9 * 0.9),
          feedback: {
            0.19: S`That is the fraction of variance left. The question asks how many times smaller it is.`,
            1.11: S`That divides by $\rho$. The remaining variance is $1-\rho^2 = 0.19$.`,
            10: S`That uses $1-\rho = 0.1$. The formula squares $\rho$ first.`
          }
        },
        reveal: S`$1/0.19 \approx 5.26$. You would otherwise need more than five times the draws. The extra cost per draw of computing $C$ counts against the gain.`
      },
      {
        type: 'check', id: 'fraction',
        title: 'Count particles',
        body: S`A particle transport simulation follows $400$ independent particles, and $80$ pass through a shield.`,
        question: S`What is the standard error of the estimated fraction $0.2$?`,
        answer: {
          kind: 'number', accept: [0.02], tolerance: 0.0005, verify: () => Math.sqrt(0.2 * 0.8 / 400),
          feedback: {
            0.0004: S`That is the variance of the estimate. Take its square root.`,
            0.4: S`That is the spread of one particle's yes-or-no outcome. Divide by $\sqrt{400}$.`
          }
        },
        hint: S`A yes-or-no draw has variance $p(1-p)$.`,
        reveal: S`$\sqrt{0.2 \times 0.8/400} = 0.02$. Report $0.20 \pm 0.02$.`
      },
      {
        type: 'limits', id: 'bias',
        title: 'What more draws cannot fix',
        body: 'Errors in a simulation come from different places.',
        question: S`Which shrink as the number of independent draws grows?`,
        answer: {
          kind: 'multi',
          options: [
            { text: 'Scatter between runs with different seeds', correct: true, feedback: S`This is sampling noise, of size $\sigma/\sqrt n$.` },
            { text: 'Error from a wrong volatility in the model', feedback: S`Every draw uses the same wrong input, so the average converges to the wrong number.` },
            { text: 'Bias from coarse time steps', feedback: S`Each path carries the same discretization error. Only finer steps reduce it.` },
            { text: 'Sampling error of an estimated fraction', correct: true, feedback: S`A fraction is an average of zeros and ones.` }
          ]
        },
        reveal: S`The error bar measures sampling noise only. A tight interval around a wrong model is still wrong.`,
        tests: [
          { name: 'Infinite variance', result: S`If $\mathrm{Var}(Y)$ is infinite, $\sigma/\sqrt n$ has no meaning, and large draws dominate the average.` }
        ]
      },
      {
        type: 'check', id: 'bias-stays',
        title: 'More paths, same mistake',
        body: S`A simulation uses coarse time steps, which shift its mean by $0.30$. The standard error is $0.10$. You now run $100$ times as many paths with the same steps.`,
        question: 'Where does the estimate settle?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`About $0.30$ from the truth, with an error of $0.01$`, correct: true, feedback: S`The noise falls by the factor $\sqrt{100} = 10$. The shift stays.` },
            { text: S`About $0.03$ from the truth, with an error of $0.01$`, feedback: 'More paths shrink the noise only. The shift comes from the steps.' },
            { text: S`At the truth, with an error of $0.001$`, feedback: S`The noise falls with the square root of the number of paths, and the shift does not fall at all.` }
          ]
        },
        reveal: 'A small standard error says that the simulation agrees with itself. Halve the time step to see how far the mean still moves.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`State a simulation result with a standard error, and plan draws with $\sigma/\sqrt n$.`,
          'Decide whether antithetic pairs or a control variate will help.',
          'Separate sampling noise from errors that more draws cannot remove.'
        ]
      }
    ]
  });

  register('binomial-risk-neutral-pricing', {
    objective: S`Price an option by copying its payoff, and say why your own odds do not enter.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'floor',
        title: 'Put a floor under a share',
        body: S`The line shows what your position pays at the end, for each final share price $S_T$. You hold one share. A put option has a set price $K$, the strike, and pays $\max(K - S_T, 0)$.`,
        figure: { widget: 'fin.payoff', params: { shares: 1, calls: 0, puts: 0, bonds: 0 }, controls: ['puts', 'calls'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'protect' }, prompt: S`Make sure you never end below the strike $K$.` },
        reveal: S`Share plus put pays $\max(S_T, K)$. The put fills in exactly what the share loses below $K$.`
      },
      {
        type: 'discover', id: 'twin',
        title: 'Build it a second way',
        body: S`A call pays $\max(S_T - K, 0)$. A bond here pays $K$ at the end. Start from nothing.`,
        figure: { widget: 'fin.payoff', params: { shares: 0, calls: 0, puts: 0, bonds: 0 }, controls: ['calls', 'bonds'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'rebuild' }, prompt: S`Build $\max(S_T, K)$ again, without a share or a put.` },
        reveal: S`Both packages pay the same in every outcome. If their costs differed today, you could buy the cheap one, sell the dear one, and keep the difference. So $S_0 + P = C + B$, with $B$ today's price of a bond that pays $K$. This is <strong>put-call parity</strong>, for European options with the same strike and date on a share without dividends.`
      },
      {
        type: 'check', id: 'parity',
        title: 'Price the put',
        body: S`No arbitrage, dividends, or trading costs. A share costs 50 USD. A call costs 7.50 USD. A bond paying the strike costs 48.50 USD. Call and put are European: each pays only on its end date. They share one strike and date.`,
        question: 'What must the put cost, in USD?',
        answer: {
          kind: 'number', accept: [6], tolerance: 0.001, unit: 'USD', verify: () => 7.5 + 48.5 - 50,
          feedback: {
            9: S`That swaps the share and the bond. Share plus put equals call plus bond.`,
            56: S`That is call plus bond, the cost of the whole package. Subtract the share.`
          }
        },
        reveal: S`$P = C + B - S = 7.50 + 48.50 - 50 = 6$. No probability was needed.`
      },
      {
        type: 'discover', id: 'hope',
        title: 'Raise your optimism',
        body: S`A share at $100$ becomes $120$ or $80$. A call has strike $100$. Your own chance $p$ of a rise is yours to choose.`,
        figure: { widget: 'fin.binomial-tree', params: { steps: 1, up: 1.2, down: 0.8, growth: 1.05, strike: 100, belief: 0.5 }, controls: ['belief'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'hope' }, prompt: S`Raise $p$ to at least $0.9$ and watch the fair price.` },
        reveal: S`The fair price stays at 11.90 USD, because a portfolio of shares and a bond copies the call in both outcomes. Your $p$ changes the average payoff you expect. The price follows from the share price, its two outcomes, and the bond.`
      },
      {
        type: 'derive', id: 'replicate',
        title: 'Copy the option',
        body: S`Today's share is $S_0$. It becomes $uS_0$ or $dS_0$. A bond grows by $R$. The option pays $V_u$ or $V_d$.`,
        steps: [
          { text: S`Hold $\Delta$ shares and $B$ dollars of bond: $\Delta uS_0 + BR = V_u$ and $\Delta dS_0 + BR = V_d$.`, why: S`The copy must match the option in both outcomes.` },
          { tex: S`\Delta = \frac{V_u - V_d}{(u-d)S_0}`, why: S`Subtract the equations. The bond cancels.` },
          { ask: 'If two things pay the same in every outcome, what must they cost?', tex: S`V_0 = \Delta S_0 + B`, why: S`Otherwise you could buy the cheaper and sell the dearer for a riskless profit.` },
          { tex: S`V_0 = \frac{qV_u + (1-q)V_d}{R}, \quad q = \frac{R-d}{u-d}`, why: S`Solve for $B$ and regroup. The real-world chance $p$ never appears.` }
        ]
      },
      {
        type: 'check', id: 'price',
        title: 'Price a call by copying',
        body: S`A share at 40 USD ends at 50 USD or 32 USD. A call has strike 41 USD. One step of the bond grows by $R = 1.02$.`,
        question: 'What is the call worth today, in USD, to two decimals?',
        answer: {
          kind: 'number', accept: [4.31], tolerance: 0.01, unit: 'USD', verify: () => ((1.02 - 0.8) / (1.25 - 0.8)) * 9 / 1.02,
          feedback: {
            4.40: S`That leaves out discounting by $R$.`,
            4.41: S`That uses equal chances. The weight is $q = (R-d)/(u-d) \approx 0.489$.`,
            0.5: S`$0.5$ is the number of shares $\Delta$. Add the bond position to get the price.`
          }
        },
        hint: S`Here $u = 1.25$ and $d = 0.8$. The call pays $9$ or $0$.`,
        reveal: S`$\Delta = 9/18 = 0.5$ and $B = -16/1.02 \approx -15.69$. So $V_0 = 0.5 \times 40 - 15.69 = 4.31$. You borrow to buy half a share.`
      },
      {
        type: 'define', id: 'measure',
        title: 'The risk-neutral measure',
        term: 'One-step risk-neutral pricing',
        symbol: S`$V_0 = \frac{1}{R}\,[\,qV_u + (1-q)V_d\,]$`,
        statement: S`Under no arbitrage, the price is the discounted average with weight $q = (R-d)/(u-d)$. These <strong>risk-neutral</strong> weights are not forecasts.`,
        hypotheses: [
          S`Exactly two outcomes, $uS_0$ and $dS_0$, both known.`,
          S`$d < R < u$, so there is no arbitrage.`,
          'Borrowing and lending at the same rate, any fraction of a share, short sales allowed.',
          'No trading costs, taxes, or dividends.'
        ]
      },
      {
        type: 'counterexample', id: 'broken',
        title: 'Break the market',
        claim: S`The weight $q$ always lies between $0$ and $1$.`,
        body: S`The dots mark the factors $d$, $u$, and the bond's $R$. Drag the bond's dot.`,
        figure: { widget: 'fin.binomial-tree', params: { steps: 1, up: 1.2, down: 0.8, growth: 1.05, strike: 100 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'broken' }, prompt: 'Let the bond do at least as well as the share in both outcomes.' },
        reveal: S`Now shorting the share and lending the money cannot lose. That is an arbitrage. The formula gives $q \ge 1$, so a fall gets weight zero or less, and no option price removes the arbitrage.`,
        drops: S`$d < R < u$ is required: the bond must lose to the share in one outcome and beat it in the other.`
      },
      {
        type: 'check', id: 'backward',
        title: 'Work backward',
        body: 'With several steps, the same one-step rule runs from the end of the tree to the start.',
        question: 'Order the steps.',
        answer: {
          kind: 'order',
          items: ['Draw the share price at every node', 'Write the payoff at each final node', 'Average the next two values with q and discount', 'Repeat one step earlier until you reach today'],
          feedback: {
            1: 'Start valuing where the value is known: at the end.',
            2: 'Each average needs the two values one step later.'
          }
        },
        reveal: S`Each node is a small one-step market with its own $\Delta$. The hedge is rebalanced after each step, using money from the portfolio itself.`
      },
      {
        type: 'check', id: 'two-step',
        title: 'Price two steps',
        body: S`A share at 100 USD moves by $\times 1.1$ or $\times 0.9$ twice. The bond grows by $1.02$ per step. A call has strike 100 USD.`,
        question: 'What is it worth today, in USD, to two decimals?',
        figure: { widget: 'fin.binomial-tree', params: { steps: 2, up: 1.1, down: 0.9, growth: 1.02, strike: 100, ahead: false }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [7.27], tolerance: 0.01, unit: 'USD', verify: () => 0.6 * 0.6 * 21 / (1.02 * 1.02),
          feedback: {
            12.35: S`That discounts once. It takes $q \cdot 21/1.02$ for the upper node only. Carry it one more step.`,
            7.56: S`That leaves out discounting: $0.36 \times 21$. Divide by $1.02^2$.`
          }
        },
        hint: S`$q = (1.02 - 0.9)/0.2 = 0.6$. Only two rises pay: $121 - 100$.`,
        reveal: S`$V_0 = 0.6^2 \times 21 / 1.02^2 \approx 7.27$. The paths ending at $99$ and $81$ pay nothing.`
      },
      {
        type: 'limits', id: 'assumptions',
        title: 'Which assumption matters?',
        body: 'Real markets have trading costs, uncertain moves, and borrowing limits.',
        question: 'Which of these can break the single fair price?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'A third possible share price at the end', correct: true, feedback: S`Two holdings cannot match three outcomes in general. The market is incomplete.` },
            { text: 'A fee on every trade', correct: true, feedback: S`Copying then costs more to build than to reverse, so only a price range remains.` },
            { text: 'Two traders who disagree about p', feedback: S`The copy matches both outcomes, so $p$ never enters.` },
            { text: 'A short-sale ban, when copying needs one', correct: true, feedback: S`A put needs a negative number of shares.` }
          ]
        },
        reveal: S`Parity and replication rest on trades you can make. When a trade is blocked or costly, prices can differ by that cost.`,
        tests: [
          { name: 'Strike zero', result: S`A call with $K = 0$ is the share, so $V_0 = S_0$.` }
        ]
      },
      {
        type: 'check', id: 'forward',
        title: 'A promise to buy later',
        body: S`A forward contract fixes today a price $F$ for buying a share in one year. It costs nothing today. The share is 80 USD and $R = 1.03$. No dividends.`,
        question: 'Which fair price F, in USD, rules out arbitrage?',
        answer: {
          kind: 'number', accept: [82.4], tolerance: 0.001, unit: 'USD', verify: () => 80 * 1.03,
          feedback: {
            77.67: S`That discounts the share price. Carrying the share for a year costs interest, so $F$ is higher.`,
            80: S`You would borrow $80$ to hold the share, and repay $82.40$.`
          }
        },
        reveal: S`Borrow $80$, buy the share, and deliver it for $F$. The loan costs $82.40$, so $F = 82.40$. Forecasts of the share price do not enter.`
      },
      {
        type: 'check', id: 'rain-ticket',
        title: 'Two tickets',
        body: S`One ticket pays USD $1$ next week if it rains and costs USD $0.30$. Another pays USD $1$ if it stays dry and costs USD $0.65$. There are no fees.`,
        question: S`What does a certain payment of USD $1$ next week cost today, in USD?`,
        answer: {
          kind: 'number', accept: [0.95], tolerance: 0.001, verify: () => { const rain = 0.3, dry = 0.65; let cost = 0; for (const price of [rain, dry]) cost += price; return cost; },
          feedback: {
            1: 'Buy both tickets. What do you pay, and what do you receive in each case?',
            0.475: 'That is the mean price of a ticket. You need both tickets to be paid in every case.',
            0.35: 'That is the difference of the prices. Holding both tickets costs their sum.'
          }
        },
        reveal: S`Both tickets together pay USD $1$ in every case and cost $0.95$. Divide each price by $0.95$ and you get weights that add up to $1$. The weights $q$ in the tree arise in the same way.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Use put-call parity, and name the trades it needs.',
          'Copy a two-outcome payoff with shares and a bond, and price it.',
          'Keep pricing weights q apart from your forecast p.'
        ]
      }
    ]
  });

  register('ito-diffusion-black-scholes', {
    objective: S`Apply Itô's lemma to random paths, and follow a hedge to the Black-Scholes equation and its limits.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'rough',
        title: 'Chop the path finer',
        body: S`A simulated Brownian path over one unit of time. Cut it into more steps, and add up the sizes of the steps.`,
        figure: { widget: 'fin.quadratic-variation', params: { level: 4, kind: 'brownian', vol: 1, seed: 1, ahead: false }, controls: ['level'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'long' }, prompt: 'Make the step sizes add up to more than 15.' },
        reveal: S`The total keeps growing as the steps shrink. A Brownian path wiggles at every scale, so it has no slope you could use in ordinary calculus.`
      },
      {
        type: 'predict', id: 'squares',
        title: 'Square, then add',
        body: S`Back to $4$ steps of the same path. Now add the <em>squares</em> of the steps. We cut the path finer again, up to $4096$ steps.`,
        question: 'What happens to the sum of squares?',
        figure: { widget: 'fin.quadratic-variation', params: { level: 2, kind: 'brownian', vol: 1, seed: 1, ahead: false }, controls: [], readout: true },
        then: { set: { level: 12, ahead: true }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It settles near a fixed number', correct: true, feedback: S`There are more steps, and each square is smaller. The two effects balance.` },
            { text: 'It grows without limit, like the sizes', feedback: S`Squaring makes small steps much smaller, which holds the sum back.` },
            { text: 'It shrinks to zero', feedback: S`That happens for a smooth curve, whose steps shrink like $\Delta t$. Brownian steps shrink like $\sqrt{\Delta t}$.` }
          ]
        },
        reveal: S`It settles near $1$, the elapsed time. Each squared step averages $\Delta t$, and the steps together span the time $t$. This limit is the <strong>quadratic variation</strong>. In shorthand, $(dW_t)^2 = dt$.`
      },
      {
        type: 'check', id: 'scaled',
        title: 'Turn up the noise',
        body: S`Take the same path over one unit of time, with every step $1.5$ times as large: $X = \sigma W$ with $\sigma = 1.5$.`,
        question: 'What does the sum of squared steps settle near?',
        answer: {
          kind: 'number', accept: [2.25], tolerance: 0.001, verify: () => 1.5 ** 2,
          feedback: {
            1.5: S`The steps grow by $1.5$, and you add their squares.`,
            1: S`That is the limit for $\sigma = 1$. Larger steps have larger squares.`
          }
        },
        reveal: S`Every square grows by $1.5^2 = 2.25$. In general the quadratic variation of $\sigma W$ up to time $t$ is $\sigma^2 t$.`
      },
      {
        type: 'derive', id: 'taylor',
        title: 'Keep one more term',
        body: S`Let $X_t$ follow $dX = \mu\,dt + \sigma\,dW$, and take a smooth $f(t, x)$.`,
        steps: [
          { tex: S`df \approx f_t\,dt + f_x\,dX + \tfrac12 f_{xx}\,(dX)^2`, why: S`Taylor's formula. In ordinary calculus the square term disappears.` },
          { ask: 'Which part of the square survives?', tex: S`(dX)^2 = \sigma^2\,dt`, why: S`$(dW)^2 = dt$. The terms $dt\,dW$ and $(dt)^2$ are smaller than $dt$.` },
          { tex: S`df = \big(f_t + \mu f_x + \tfrac12\sigma^2 f_{xx}\big)dt + \sigma f_x\,dW`, why: S`Substitute $dX$ and collect the $dt$ and $dW$ terms.` }
        ]
      },
      {
        type: 'define', id: 'ito',
        title: "Itô's lemma",
        term: "Itô's lemma",
        symbol: S`$df = (f_t + \mu f_x + \tfrac12\sigma^2 f_{xx})\,dt + \sigma f_x\,dW$`,
        statement: S`A smooth function of an Itô process is again an Itô process, with a second-derivative correction in its drift.`,
        hypotheses: [
          S`$W$ is a standard Brownian motion.`,
          S`$dX = \mu\,dt + \sigma\,dW$, where $\mu, \sigma$ use only past information and $\int (|\mu| + \sigma^2)\,dt$ is finite.`,
          S`$f(t,x)$ has one continuous derivative in $t$ and two in $x$.`,
          'Paths are continuous: no jumps.'
        ]
      },
      {
        type: 'check', id: 'exp',
        title: 'Differentiate an exponential',
        body: S`Take $f(x) = e^x$ and $X = W$, so $\mu = 0$ and $\sigma = 1$.`,
        question: 'Fill in the two coefficients.',
        answer: {
          kind: 'slots',
          template: S`$d(e^{W}) =$ {0} $dW +$ {1} $dt$`,
          tiles: [S`$e^W$`, S`$\tfrac12 e^W$`, S`$W e^W$`, S`$0$`],
          solution: [S`$e^W$`, S`$\tfrac12 e^W$`],
          feedback: {
            '1:$0$': S`That is the ordinary chain rule. The term $\tfrac12 f_{xx}\,dt$ is missing.`,
            '1:$e^W$': S`The correction carries a factor $\tfrac12$.`,
            '0:$W e^W$': S`The derivative of $e^x$ is $e^x$, evaluated at $W$.`
          }
        },
        reveal: S`$d(e^W) = e^W\,dW + \tfrac12 e^W\,dt$. The extra drift comes from convexity: up and down moves of equal size raise $e^x$ on average.`
      },
      {
        type: 'discover', id: 'drag',
        title: 'Stall the typical path',
        body: S`Geometric Brownian motion with real-world drift $\mu = 8\%$ per year: $dS = \mu S\,dt + \sigma S\,dW$. Raise the volatility.`,
        figure: { widget: 'fin.paths', params: { kind: 'geometric', drift: 0.08, vol: 0.2, t: 10, count: 40, seed: 1 }, controls: ['vol'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'drag' }, prompt: 'Make the median, the blue line, end where it began, at 100.' },
        reveal: S`Itô gives $d\ln S = (\mu - \tfrac12\sigma^2)\,dt + \sigma\,dW$. So $\mu$ is not the drift of the log price. At $\sigma = 0.4$ the log drift is $0.08 - 0.08 = 0$. The mean still grows like $e^{\mu t}$, pulled up by rare large paths. For pricing, $r$ replaces $\mu$, and the log drift is $r - \tfrac12\sigma^2$.`
      },
      {
        type: 'discover', id: 'delta',
        title: 'Find half a share',
        body: S`The curve is a call's model value one year before the end. Its slope $\Delta$ says how many shares move like the option. Drag the dot.`,
        figure: { widget: 'fin.bs-curve', params: { kind: 'call', spot: 120, tau: 1, vol: 0.2, strike: 100, rate: 0.05 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: S`Find the share price where $\Delta = 0.5$.` },
        reveal: S`It is near 93 USD, below the strike 100 USD. Holding $\Delta$ shares offsets the option's small moves, and $\Delta$ changes as the price moves. So the hedge must be adjusted.`
      },
      {
        type: 'derive', id: 'hedge',
        title: 'Cancel the noise',
        body: S`The share follows $dS = \mu S\,dt + \sigma S\,dW$. Sell $V_S$ shares against one option $V(t,S)$: $\Pi = V - V_S S$.`,
        steps: [
          { tex: S`\begin{aligned} dV &= (V_t + \mu S V_S + \tfrac12\sigma^2 S^2 V_{SS})\,dt \\ &\quad + \sigma S V_S\,dW \end{aligned}`, why: S`Itô's lemma with drift $\mu S$ and noise $\sigma S$.` },
          { tex: S`d\Pi = dV - V_S\,dS = (V_t + \tfrac12\sigma^2 S^2 V_{SS})\,dt`, why: S`The holding is fixed over the instant. The $dW$ terms and $\mu$ cancel.` },
          { ask: 'What must a riskless position earn?', tex: S`d\Pi = r\,(V - V_S S)\,dt`, why: S`With no noise, it must earn the rate $r$, or there is an arbitrage.` },
          { tex: S`V_t + \tfrac12\sigma^2 S^2 V_{SS} + rSV_S - rV = 0`, why: S`Set the two equal. The real-world drift $\mu$ is gone.` }
        ]
      },
      {
        type: 'define', id: 'bs',
        title: 'The Black-Scholes model',
        term: 'Black-Scholes model',
        symbol: S`$V = e^{-r\tau}\,\mathbb{E}_Q[\text{payoff}]$`,
        statement: S`A European option's price is its discounted mean payoff under the risk-neutral measure $Q$, with $\tau$ years left. Under $Q$ the mean share price grows at rate $r$. In the real world it grows at rate $\mu$.`,
        hypotheses: [
          S`The share is a geometric Brownian motion with constant, known $\sigma$.`,
          S`A constant rate $r$ for lending and borrowing, and no dividends.`,
          'Continuous trading, no costs, short sales allowed.',
          'No jumps and no arbitrage.'
        ]
      },
      {
        type: 'counterexample', id: 'smile',
        title: 'One volatility for all?',
        claim: 'One volatility fits every option price.',
        body: S`Invented data. The height is the volatility that matches each market price.`,
        figure: { widget: 'lab.vol-surface', params: {}, controls: [], readout: false },
        question: S`How does the volatility at $K = F$, the middle, price a put with low strike $K$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'Too low', correct: true, feedback: S`The market uses a higher volatility there, and a put is worth more with more volatility.` },
            { text: 'Too high', feedback: S`The market volatility at low strikes is higher than yours, not lower.` },
            { text: 'The same as the market', feedback: S`The model value of a put rises with $\sigma$, so a different $\sigma$ gives a different price.` }
          ]
        },
        reveal: S`The <strong>smile</strong> shows that market prices do not fit one constant $\sigma$. Traders quote a different implied $\sigma$ per strike, which keeps the formula but drops the model's assumption.`,
        drops: 'The model needs one constant volatility. Quoted option prices often do not fit one.'
      },
      {
        type: 'limits', id: 'zero-vol',
        title: 'Turn the noise off',
        body: S`Let $\sigma \to 0$ under the pricing measure. The share then grows surely at rate $r$. A call has $S = 110$ USD, $K = 100$ USD, $r = 0.05$ per year, $\tau = 1$ year.`,
        question: 'What is the call worth in that limit, in USD, to two decimals?',
        answer: {
          kind: 'number', accept: [14.88], tolerance: 0.01, unit: 'USD', verify: () => 110 - 100 * Math.exp(-0.05),
          feedback: {
            10: S`That ignores interest. You pay $K$ only at the end, so discount it.`,
            15: S`Discount with $e^{-r\tau}$: $100e^{-0.05} \approx 95.12$.`
          }
        },
        reveal: S`$V = S - Ke^{-r\tau} = 110 - 95.12 = 14.88$ USD. This holds because $S > Ke^{-r\tau}$. Otherwise the call ends worthless.`,
        tests: [
          { name: 'Deep in the money', result: S`For $S \gg K$ the value tends to $S - Ke^{-r\tau}$ and $\Delta \to 1$.` },
          { name: 'At the end', result: S`As $\tau \to 0$ the value tends to the payoff.` }
        ]
      },
      {
        type: 'check', id: 'jump',
        title: 'A sudden gap',
        body: S`A share closes at 100 USD and opens at 70 USD. A hedger held $\Delta$ shares overnight and could not trade in between.`,
        question: 'Why can the hedge fail here?',
        figure: { widget: 'fin.bs-curve', params: { kind: 'call', spot: 100, tau: 1, vol: 0.2, strike: 100, rate: 0.05 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The value curves, and the hedge is straight', correct: true, feedback: S`The holding matches the slope at 100 USD, so it covers only small moves.` },
            { text: 'The interest rate changed overnight', feedback: S`One night of interest is tiny next to a 30% move.` },
            { text: 'The drift of the share is unknown', feedback: S`The drift already canceled from the hedge. The size of the move is the problem.` }
          ]
        },
        reveal: S`For a move $\delta S$ the error is about $\tfrac12 V_{SS}(\delta S)^2$ when the move is moderate, and larger moves need the whole curve. With jumps of uncertain size, shares and a bond cannot copy the option, so the market is incomplete.`
      },
      {
        type: 'check', id: 'grain',
        title: 'A grain in water',
        body: S`A pollen grain diffuses along a line from $X_0 = 0$, with $dX = \sigma\,dW$ and $\sigma^2 = 4$ μm² per second.`,
        question: S`Apply Itô's lemma to $f(x) = x^2$. What is the mean of $X^2$ after $5$ seconds, in μm²?`,
        answer: {
          kind: 'number', accept: [20], tolerance: 0.001, unit: 'μm²', verify: () => 4 * 5,
          feedback: {
            0: S`That is the ordinary chain rule, which gives only the $dW$ term. Keep $\tfrac12\sigma^2 f_{xx}\,dt$.`,
            10: S`Here $f_{xx} = 2$, which cancels the factor $\tfrac12$.`,
            100: S`That uses $t^2$. The drift of $X^2$ is $\sigma^2$, so the mean grows in proportion to $t$.`
          }
        },
        reveal: S`$d(X^2) = 2X\,dX + \sigma^2\,dt$. The $dW$ part averages to zero, so $\mathbb{E}[X_t^2] = \sigma^2 t = 20$ μm². The correction that matters for option prices also sets how far a grain spreads.`
      },
      {
        type: 'check', id: 'charged-and-real',
        title: 'Charged and real variance',
        body: S`A seller prices a call with volatility $20$% and hedges it every day. The share then moves with a volatility of $25$% until expiry. Ignore trading costs.`,
        question: 'What is the likely result for the seller?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Zero, because the position was hedged', feedback: 'The hedge removes the direction of the share. The size of its moves still counts.' },
            { text: 'A gain, because larger moves make the hedge earn more', feedback: 'After a move in either direction, a seller of a call has to trade at the worse price. Larger moves cost more.' },
            { text: 'A loss', correct: true, feedback: 'The premium paid for smaller moves than the ones that came.' }
          ]
        },
        reveal: S`Over a short time the seller gains about $\tfrac12\Gamma S^2(0.20^2\,\delta t - x^2)$, where $x$ is the return of the share in that time. On average $x^2 = 0.25^2\,\delta t$, so this is negative.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Explain why $(dW)^2 = dt$, and apply Itô's lemma with its hypotheses.`,
          S`Derive the Black-Scholes equation from a hedge, and keep $\mu$ and $r$ apart.`,
          'Name the assumptions, and say what constant volatility and jumps break.'
        ]
      }
    ]
  });
})();
