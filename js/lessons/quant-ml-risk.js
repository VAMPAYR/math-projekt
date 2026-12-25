/* Card lessons for the module "quant-ml-risk". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('quant-ml-risk', topicId, spec);

  /* A still drawing that names the parts of an order book. One step of USD 0.01 is 32 wide. */
  const word = (x, y, text, color = 'fig-ink') => `<text x="${x}" y="${y}" text-anchor="middle" fill="var(--${color})" stroke="none">${text}</text>`;
  const bar = (x, height, color) => `<path d="M${x - 9} 130v${-height}h18v${height}Z" fill="var(--${color})" stroke="none"/>`;
  const bookNames = {
    html: `<svg viewBox="0 0 320 176" role="img" aria-label="An order book. Waiting buyers stand on the left, and the highest price among them, the bid, is 99.98. Waiting sellers stand on the right, and the lowest price among them, the offer, is 100.02. The mid price, 100.00, is halfway. The spread is the gap from bid to offer." style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="var(--fig-ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600">${[36, 48, 60].map((h, i) => bar(96 - 32 * i, h, i ? 'cobalt-soft' : 'cobalt') + bar(224 + 32 * i, h, i ? 'persimmon-soft' : 'persimmon')).join('')}<path d="M14 130H306"/><path d="M160 68V130" stroke-dasharray="2 6"/><path d="M96 80V68H224V80" stroke-width="2"/>${word(52, 40, 'buyers', 'cobalt')}${word(268, 40, 'sellers', 'persimmon')}${word(160, 58, 'spread')}${word(96, 148, 'bid')}${word(160, 148, 'mid price')}${word(224, 148, 'offer')}${word(96, 167, '99.98')}${word(160, 167, '100.00')}${word(224, 167, '100.02')}</svg>`
  };

  register('kelly-sharpe-drawdowns', {
    objective: S`Choose a stake by long-run growth, and say what a Sharpe ratio and a drawdown each leave out.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'best-stake',
        title: 'Find the fastest stake',
        body: S`A model bet wins with chance 60%. It pays what you stake, or takes it. Drag the fraction of wealth staked on every bet. The curve grows with it.`,
        figure: { widget: 'fin.kelly', params: { f: 0.05, ahead: false }, controls: ['f'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'peak' }, prompt: 'Make the growth per bet as large as it can be.' },
        reveal: S`Growth peaks at a stake of $0.20$. Near $0.39$ it is back to zero, although every bet still has a positive mean profit. Large losses cut the base that later wins multiply.`
      },
      {
        type: 'predict', id: 'better-odds',
        title: 'Better odds',
        body: S`The stake sits at the peak, $0.20$, for a $60$% chance to win. The chance now rises to $70$%.`,
        question: 'Where does the best fraction move?',
        figure: { widget: 'fin.kelly', params: { f: 0.2 }, controls: [], readout: true },
        then: { set: { p: 0.7 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`To about $0.23$, up by a sixth`, feedback: S`The chance rose by a sixth. The peak follows the edge over even odds, which grew much more.` },
            { text: S`To $0.40$, twice as far`, correct: true, feedback: S`The mean profit per unit went from $0.2$ to $0.4$, and the peak went with it.` },
            { text: S`To $0.70$, the chance to win`, feedback: S`Staking $0.7$ keeps only $0.3$ after a loss. The losses then outweigh the wins in the product.` }
          ]
        },
        reveal: S`For an even-money bet the peak sits at the win chance minus the loss chance. A small change in the odds moves the best stake a lot.`
      },
      {
        type: 'idea', id: 'growth',
        title: 'Add the logs',
        body: S`Each bet multiplies wealth by $1+fb$ or $1-f$. Logs turn that product into a sum. For independent bets with the same odds, the average log factor settles at $g(f) = p\ln(1+fb) + (1-p)\ln(1-f)$. Here $p$ is the win chance and $b$ the gain per unit.`,
        figure: { widget: 'fin.kelly', params: { f: 0.2 }, controls: [], readout: false }
      },
      {
        type: 'check', id: 'win-lose',
        title: 'One win, one loss',
        body: S`You start with USD 100 and stake half your wealth on each bet. A win pays the stake.`,
        question: S`After one win and one loss, how many USD do you hold?`,
        answer: {
          kind: 'number', accept: [75], tolerance: 0, unit: 'USD', verify: () => 100 * 1.5 * 0.5,
          feedback: {
            100: S`A gain of $50$% and a loss of $50$% do not cancel. The second acts on a different base.`,
            150: S`That is after the win only. Now lose half of $150$.`,
            50: S`That is half of the start. The win came too, so multiply by both factors.`
          }
        },
        reveal: S`$100 \times 1.5 \times 0.5 = 75$. The order does not matter, because multiplication commutes.`
      },
      {
        type: 'derive', id: 'fstar',
        title: 'Where is the peak?',
        body: S`Write $q = 1-p$. Find the stake that maximizes $g$.`,
        steps: [
          { tex: S`g'(f) = \frac{pb}{1+fb} - \frac{q}{1-f}`, why: S`Differentiate each logarithm.` },
          { ask: 'What must hold at the top of a smooth curve?', tex: S`pb(1-f) = q(1+fb)`, why: S`The slope is zero there.` },
          { tex: S`f^* = \frac{pb - q}{b}`, why: S`Collect the terms in $f$ and use $p + q = 1$. If $pb \le q$, the best stake is zero.` },
          { tex: S`g''(f) = -\frac{pb^2}{(1+fb)^2} - \frac{q}{(1-f)^2} < 0`, why: S`The curve bends down everywhere, so this stationary point is the only maximum.` }
        ]
      },
      {
        type: 'check', id: 'use-fstar',
        title: 'Use the formula',
        body: S`A bet wins $2$ per unit staked with chance $0.4$, and loses the stake otherwise.`,
        question: S`What is $f^*$, as a fraction of wealth?`,
        answer: {
          kind: 'number', accept: [0.1], tolerance: 0.001, verify: () => (0.4 * 2 - 0.6) / 2,
          feedback: {
            0.2: S`That is $pb - q$, the mean profit per unit. Divide by $b$.`,
            0.4: S`That is the chance of winning. The stake also depends on the losses and on $b$.`,
            '-0.2': S`That is $p - q$, which ignores the gain $b = 2$.`
          }
        },
        reveal: S`$(0.4 \times 2 - 0.6)/2 = 0.1$. A bet that loses more often than it wins can still have a positive best stake.`
      },
      {
        type: 'define', id: 'kelly',
        title: 'The growth-optimal fraction',
        term: 'Growth-optimal (Kelly) fraction',
        symbol: S`$f^* = \arg\max_f \mathbb{E}[\ln(1+fR)]$`,
        statement: S`$R$ is the return per unit staked in one period. The fraction $f^*$ maximizes the expected log of the wealth factor, which sets the long-run growth rate.`,
        hypotheses: [
          S`The returns are independent, with the same known distribution.`,
          S`$1 + fR > 0$ with certainty.`,
          S`You can stake any fraction, without costs or limits.`,
          S`The aim is long-run growth. Another aim can give another stake.`
        ]
      },
      {
        type: 'counterexample', id: 'estimated-odds',
        title: 'The odds were a guess',
        claim: S`$f^*$ computed from past data maximizes growth.`,
        body: S`You saw $60$ wins in $100$ even-money bets, so you stake $0.2$. The data fit any true win chance from about $0.50$ to $0.70$.`,
        figure: { widget: 'fin.kelly', params: { f: 0.2 }, controls: ['p'], readout: true },
        answer: {
          kind: 'manipulate',
          goal: { all: [{ state: 'p', between: [0.5, 0.7] }, { state: 'rate', between: [-1, -0.0001] }] },
          solution: { p: 0.5 },
          prompt: S`Find a win chance in that range for which your stake shrinks wealth.`
        },
        reveal: S`At $p = 0.5$ growth is $0.5\ln 1.2 + 0.5\ln 0.8 \approx -0.020$ per bet. Sixty wins in a hundred has a standard error near $0.049$, so a $95$% interval for $f^* = 2p-1$ runs from about $0$ to $0.4$.`,
        drops: S`The distribution was assumed known. In practice it is estimated, and the error bar on $f^*$ can be as large as $f^*$ itself.`
      },
      {
        type: 'discover', id: 'bunch',
        title: 'Reorder the same weeks',
        body: S`These weekly returns have a yearly Sharpe ratio of $1$: weekly mean over weekly standard deviation, times $\sqrt{52}$. The risk-free rate, what a safe deposit earns, is taken as zero. A drawdown is a fall from the last peak. Bunching only reorders the weeks.`,
        figure: { widget: 'fin.drawdown', params: {}, controls: ['bunch'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'deeper' }, prompt: 'Double the deepest drawdown, from 16.5% to 33% or more.' },
        reveal: S`The final value and this Sharpe ratio do not move, because neither looks at the order. The drawdown does. The factor $\sqrt{52}$ assumes uncorrelated weeks, and bunched weeks break that assumption.`
      },
      {
        type: 'check', id: 'recover',
        title: 'Climb back',
        body: S`A drawdown $D$ is the share of wealth lost since the last peak. Suppose $D = 40$%.`,
        question: S`Estimate the percent gain needed to reach the old peak.`,
        answer: { kind: 'estimate', min: 0, max: 150, step: 1, value: 67, tolerance: 4, unit: '%', verify: () => 100 * 0.4 / 0.6 },
        reveal: S`You hold $0.6$ of the peak. The gain must satisfy $0.6(1+x) = 1$, so $x = D/(1-D) \approx 67$%.`
      },
      {
        type: 'limits', id: 'two-periods',
        title: 'Test the square root',
        body: S`Two log returns share mean $\mu$ and variance $\sigma^2$, with correlation $\rho$. Their sum has mean $2\mu$ and variance $2\sigma^2(1+\rho)$.`,
        question: S`Which statements about the two-period Sharpe ratio are true, for $\mu > 0$ and zero risk-free rate?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`If $\rho = 0$, it is $\sqrt2$ times one period's.`, correct: true, feedback: S`$2\mu / (\sqrt2\sigma)$ gives the square-root rule.` },
            { text: S`If $\rho = 1$, it equals one period's.`, correct: true, feedback: S`The second return repeats the first, so time adds no averaging.` },
            { text: S`If $\rho > 0$, it beats the $\sqrt2$ rule.`, feedback: S`Positive correlation makes the variance larger, which lowers the ratio.` },
            { text: S`$\sqrt2$ holds for every $\rho$.`, feedback: S`The variance contains $1+\rho$. The rule needs it to equal $1$.` }
          ]
        },
        reveal: S`The factor is $\sqrt{2/(1+\rho)}$. Annualizing over $T$ periods by $\sqrt{T}$ assumes uncorrelated returns with a stable mean and variance.`,
        tests: [
          { name: 'Units', result: S`A Sharpe ratio per day and one per year differ. State the period.` },
          { name: 'Estimate', result: S`From $Y$ years of independent daily returns, a yearly Sharpe ratio has a standard error near $1/\sqrt{Y}$: about $0.5$ after $4$ years.` }
        ]
      },
      {
        type: 'check', id: 'transfer',
        title: 'Seeds, not coins',
        body: S`A seed stock multiplies by $1.5$ in a wet year and $0.6$ in a dry year, each with chance one half, independently.`,
        question: 'What happens to a typical stock over many years, if all of it is replanted?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows, as the mean factor is 1.05', feedback: S`The mean is pulled up by rare lucky runs. A typical run has equal numbers of each year.` },
            { text: 'It shrinks', correct: true, feedback: S`One wet and one dry year give $1.5 \times 0.6 = 0.9$.` },
            { text: 'It stays level', feedback: S`A level stock needs the two factors to multiply to $1$.` }
          ]
        },
        reveal: S`The growth per year is $\tfrac12\ln 0.9 < 0$. Storing part of the seed changes the factors, just as staking a fraction does.`
      },
      {
        type: 'check', id: 'sharpe-error',
        title: 'How sure is the ratio?',
        body: S`Three years of independent returns give a yearly Sharpe ratio of $0.9$. The standard error of such an estimate is about $1/\sqrt{\text{years}}$.`,
        question: 'How many standard errors is the estimate above zero? Round to two decimals.',
        answer: {
          kind: 'number', accept: [1.56], tolerance: 0.006, verify: () => { const mean = 0.9 * 3, sd = Math.hypot(1, 1, 1); return mean / sd; },
          feedback: {
            2.7: S`That multiplies by $3$. The error falls with the square root of the years.`,
            0.52: S`That multiplies the estimate by the error. Divide instead.`,
            0.9: S`That is the estimate. Divide it by its standard error, $1/\sqrt3$.`
          }
        },
        reveal: S`$0.9\sqrt3 \approx 1.56$. That is less than the usual limit of $1.96$, so three good years can still be luck.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Compute the growth of a stake, and find $f^* = (pb-q)/b$ when the odds are known.`,
          'Explain why uncertain odds can turn a favorable-looking stake into a shrinking one.',
          'Separate the Sharpe ratio, which ignores order, from drawdown, which depends on it.'
        ]
      }
    ]
  });

  register('factor-models-risk-decomposition', {
    objective: S`Split a holding's risk into a shared factor part and its own part, and say when a hedge or an estimate fails.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'cancel',
        title: 'Cancel the market',
        body: S`This holding moves one for one with the market, plus noise of its own. Selling the market short gains what the market loses.`,
        question: S`Add one full unit short. What standard deviation of monthly returns remains?`,
        figure: { widget: 'fin.factor-fit', params: { beta: 1, market: 4, noise: 3, hedge: 0 }, controls: [], readout: true },
        then: { set: { hedge: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'None', feedback: S`The short position removes market moves. The holding's own noise has no partner to cancel it.` },
            { text: S`$3$%, its own noise`, correct: true, feedback: S`Only the own part survives the hedge.` },
            { text: S`$1$%, the total minus the market`, feedback: S`Total risk was $5$% and the market part $4$%. Risks of unrelated parts do not subtract like lengths on one line.` }
          ]
        },
        reveal: S`The short position is a hedge. It can cancel only what the two positions share. The $3$% of own risk stays, so market-neutral differs from riskless.`
      },
      {
        type: 'idea', id: 'model',
        title: 'Two unrelated parts',
        body: S`Write a holding's excess return, what it earns beyond a safe deposit, as $R = \alpha + \beta F_m + \varepsilon$. $\alpha$ is a constant, $F_m$ the market factor, $\beta$ the sensitivity to it, and $\varepsilon$ the own part, uncorrelated with $F_m$. Their risks are the legs of a right triangle.`,
        figure: { widget: 'fin.factor-fit', params: { beta: 1, market: 4, noise: 3 }, controls: [], readout: false }
      },
      {
        type: 'check', id: 'add-risks',
        title: 'Add the legs',
        body: S`Volatility is the standard deviation of returns. Per month, the market has volatility $4$%. A holding has $\beta = 0.5$, and its own part $\varepsilon$ has volatility $1.5$%.`,
        question: S`What is the holding's total monthly volatility, in percent?`,
        answer: {
          kind: 'number', accept: [2.5], tolerance: 0.01, unit: '%', verify: () => Math.sqrt((0.5 * 4) ** 2 + 1.5 ** 2),
          feedback: {
            3.5: S`That adds the two volatilities. Variances add, so add squares and take the root.`,
            6.25: S`That is the variance. Take its square root.`,
            4.27: S`That uses the full market volatility. Multiply it by $\beta$ first.`
          }
        },
        reveal: S`$\sqrt{(0.5 \times 4)^2 + 1.5^2} = \sqrt{4 + 2.25} = 2.5$.`
      },
      {
        type: 'discover', id: 'half',
        title: 'Split it evenly',
        body: S`$R^2$ is the share of variance that the market explains. Change the holding's own risk and watch the triangle.`,
        figure: { widget: 'fin.factor-fit', params: { beta: 1, market: 4, noise: 3 }, controls: ['noise'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Make the market explain half of the variance.' },
        reveal: S`Half means equal variances, so equal legs: own risk must match $\beta\sigma_m = 4$%. Then $\sigma = 4\sqrt2 \approx 5.7$%.`
      },
      {
        type: 'define', id: 'beta',
        title: 'Beta and explained share',
        term: 'Single-factor decomposition',
        symbol: S`$\sigma^2 = \beta^2\sigma_m^2 + \sigma_\varepsilon^2$`,
        statement: S`With $\beta = \operatorname{Cov}(R,F_m)/\sigma_m^2$, the variance of $R$ splits into a factor part and an own part, and $R^2 = \beta^2\sigma_m^2/\sigma^2$.`,
        hypotheses: [
          S`$F_m$ and $R$ have finite variances, and $\sigma_m > 0$.`,
          S`$\beta$ is the least-squares coefficient, which makes $\operatorname{Cov}(F_m,\varepsilon) = 0$.`,
          S`The moments stay the same over the period studied.`,
          S`The values are known. From data they are estimates with error.`
        ]
      },
      {
        type: 'derive', id: 'why-add',
        title: 'Where the cross term goes',
        body: S`Show the split from the definition of variance.`,
        steps: [
          { tex: S`\varepsilon = R - \alpha - \beta F_m`, why: S`Define the own part as what the factor line leaves over.` },
          { ask: S`Which $\beta$ makes the leftover uncorrelated with $F_m$?`, tex: S`\operatorname{Cov}(F_m,\varepsilon) = \operatorname{Cov}(F_m,R) - \beta\sigma_m^2 = 0`, why: S`Solving gives $\beta = \operatorname{Cov}(R,F_m)/\sigma_m^2$.` },
          { tex: S`\sigma^2 = \beta^2\sigma_m^2 + \sigma_\varepsilon^2 + 2\beta\operatorname{Cov}(F_m,\varepsilon)`, why: S`Variance of a sum, with the constant $\alpha$ dropping out.` },
          { tex: S`\sigma^2 = \beta^2\sigma_m^2 + \sigma_\varepsilon^2`, why: S`The cross term is zero by the choice of $\beta$. This is algebra, with no claim that the model causes returns.` }
        ]
      },
      {
        type: 'check', id: 'best-hedge',
        title: 'Write the hedged risk',
        body: S`Short $h$ units, so you hold $R - hF_m$.`,
        question: 'Fill in its variance.',
        figure: { widget: 'fin.factor-fit', params: { beta: 1, market: 4, noise: 3, hedge: 0 }, controls: ['hedge'], readout: false },
        answer: {
          kind: 'slots',
          template: S`$\operatorname{Var} =$ {0} $\sigma_m^2 +$ {1}`,
          tiles: [S`$(\beta-h)^2$`, S`$\sigma_\varepsilon^2$`, S`$(\beta+h)^2$`, S`$\sigma_\varepsilon^2 - h^2$`],
          solution: [S`$(\beta-h)^2$`, S`$\sigma_\varepsilon^2$`],
          feedback: {
            '0:$(\\beta+h)^2$': S`A short position subtracts exposure. At $h = \beta$ the sum would double the market risk.`,
            '1:$\\sigma_\\varepsilon^2 - h^2$': S`Shorting the factor cannot reduce the own part, which is uncorrelated with it.`
          }
        },
        reveal: S`The first term vanishes at $h = \beta$, the best hedge against this factor. The second term is the floor.`
      },
      {
        type: 'discover', id: 'shared-cause',
        title: 'Grow a shared cause',
        body: S`Each dot is a day of three assets. The longest axis of the cloud is the direction of greatest variance.`,
        figure: { widget: 'lab.covariance', params: {}, controls: ['shared'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'one' }, prompt: S`Let one direction hold over $80$% of the variance.` },
        reveal: S`A strong common cause stretches the cloud into a cigar. One factor then describes most of the movement, and a mix of long positions removes little of it.`
      },
      {
        type: 'counterexample', id: 'two-factors',
        title: 'A hedge built on correlation',
        claim: S`Once two factor exposures offset each other, they stay offset.`,
        body: S`You hold $+1$ of factor one and $-1$ of factor two, each with volatility $10$%. Correlation falls from $0.9$ to $0$.`,
        question: S`What happens to the volatility of the pair?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`It rises from about $4.5$% to $14$%`, correct: true, feedback: S`The variance is $200(1-\rho)$ in percent squared: $20$ at $\rho = 0.9$ and $200$ at $\rho = 0$.` },
            { text: S`It stays, as each volatility is unchanged`, feedback: S`Portfolio variance has a cross term $2b_1b_2\rho\sigma_1\sigma_2$. It changes with $\rho$.` },
            { text: S`It falls, as the factors are now separate`, feedback: S`Here the positive correlation was doing the canceling. Without it the two variances add.` }
          ]
        },
        reveal: S`With exposures $+1$ and $-1$, the offset depends on the two factors moving together. Correlations measured in one period can change sharply in another.`,
        drops: S`The covariance of the factors was assumed stable. Stress periods often change it.`
      },
      {
        type: 'check', id: 'collinear',
        title: 'Two look-alike factors',
        body: S`You regress returns on two factor columns with correlation $r = 0.99$. The standard error of each coefficient grows by $1/\sqrt{1-r^2}$, compared with unrelated columns of the same spread and noise.`,
        question: 'Estimate that growth factor.',
        answer: { kind: 'estimate', min: 1, max: 20, step: 0.1, value: 7.1, tolerance: 1, unit: '×', verify: () => 1 / Math.sqrt(1 - 0.99 ** 2) },
        reveal: S`$1/\sqrt{1 - 0.9801} \approx 7.1$. The fit can stay good while the split between the two columns swings widely from sample to sample.`
      },
      {
        type: 'check', id: 'thermometers',
        title: 'Two thermometers',
        body: S`Two thermometers share the same room drift. Each adds its own independent error with variance $\sigma^2$.`,
        question: 'What is the variance of the difference between the readings?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$, since the drift cancels`, feedback: S`The drift cancels. The two own errors do not, since they are independent.` },
            { text: S`$2\sigma^2$`, correct: true, feedback: S`The shared part drops out and the two own variances add.` },
            { text: S`$\sigma^2$`, feedback: S`Both errors are in the difference. A minus sign squares to plus in a variance.` }
          ]
        },
        reveal: S`A difference is a hedge. It removes the common factor and keeps, even adds up, the parts each side has alone.`
      },
      {
        type: 'check', id: 'who-carries',
        title: 'Equal money, unequal risk',
        body: S`You hold USD $100$ in a calm fund with volatility $5$% and USD $100$ in a wild fund with volatility $15$%. Their returns are uncorrelated.`,
        question: 'What percent of the total variance comes from the wild fund?',
        answer: {
          kind: 'number', accept: [90], tolerance: 0.5, verify: () => { const total = (a, b) => (a * 5) ** 2 + (b * 15) ** 2; return 100 * (1 - total(1, 0) / total(1, 1)); },
          feedback: {
            50: 'That is the share of the money. Compare variances.',
            75: S`That compares $15$ with $5 + 15$. Variances add, and volatilities do not.`,
            10: 'That is the share of the calm fund.'
          }
        },
        reveal: S`$\frac{225}{25 + 225} = 0.9$, or $90$%. A list of amounts can look balanced while one position decides nearly everything.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Split variance into $\beta^2\sigma_m^2$ and $\sigma_\varepsilon^2$, and compute $R^2$.`,
          'Choose the hedge that removes one factor, and name the risk it leaves.',
          'Distrust offsets and coefficients that rest on unstable or nearly equal factors.'
        ]
      }
    ]
  });

  register('microstructure-execution-impact', {
    objective: S`Estimate what a trade costs from the spread and its size, and balance trading speed against price risk.`,
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'walk',
        title: 'Walk the book',
        body: S`Each bar is a queue of shares at one price. A buy takes the cheapest sellers first. Change the order size.`,
        figure: { widget: 'fin.order-book', params: { ahead: false }, controls: ['size'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'touch' }, prompt: S`Send the largest buy that uses only one price step.` },
        reveal: S`Only the first queue of sellers trades at the lowest price, $100.02$. A larger order pays more, because it has to walk to the next queues.`
      },
      {
        type: 'idea', id: 'names',
        title: 'Names in the book',
        body: S`The <strong>bid</strong> is the highest price a waiting buyer will pay. The <strong>offer</strong> is the lowest price a waiting seller will take. The <strong>mid price</strong> lies halfway. The <strong>spread</strong> is the gap: here $4$ <strong>basis points</strong> (bp), each $0.01$%.`,
        figure: bookNames
      },
      {
        type: 'predict', id: 'wider',
        title: 'A wider spread',
        body: S`This buy of $1200$ shares costs $4.3$ basis points per share against the mid price. The spread now widens from $4$ to $10$ basis points.`,
        question: 'What is the cost per share then?',
        figure: { widget: 'fin.order-book', params: { size: 1200, ahead: false }, controls: [], readout: true },
        then: { set: { spread: 10, ahead: true }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About 10.8, scaled with the spread', feedback: S`Only the half-spread part grows. The cost of walking to deeper prices stays the same.` },
            { text: 'About 10.3, up by 6', feedback: S`The spread grew by $6$. A buyer pays half of the spread, measured from the mid price.` },
            { text: 'About 7.3, up by 3', correct: true, feedback: S`Every seller moved $3$ basis points further from the mid price.` }
          ]
        },
        reveal: S`Cost is half the spread plus the price of depth. The lower curve now shows every size: in this simulated book, the depth part grows more slowly than in proportion.`
      },
      {
        type: 'check', id: 'round-trip',
        title: 'In and out',
        body: S`A share is bid at USD $49.99$ and offered at USD $50.01$. You buy at the offer and at once sell at the bid.`,
        question: S`What does the round trip cost, in basis points of the mid price?`,
        answer: {
          kind: 'number', accept: [4], tolerance: 0.01, unit: 'bp', verify: () => 10000 * (50.01 - 49.99) / 50,
          feedback: {
            2: S`That is one half-spread. You pay one on the way in and another on the way out.`,
            0.04: S`That is in percent. A basis point is one hundredth of a percent.`
          }
        },
        reveal: S`$0.02 / 50 = 0.0004$, or $4$ basis points. A backtest scores a strategy on past prices. One that trades at the mid price leaves this cost out.`
      },
      {
        type: 'define', id: 'root-law',
        title: 'The square-root law',
        term: 'One-way execution cost',
        symbol: S`$c(Q) = s + \eta\sigma\sqrt{Q/V}$`,
        statement: S`An empirical rule, fitted to trade records. Cost as a fraction of value is the relative half-spread $s$, plus impact: the price move that your own order causes. Impact grows with the square root of order size $Q$ over daily volume $V$. $\sigma$ is daily volatility and $\eta$ a fitted constant.`,
        hypotheses: [
          S`$Q$ is a small part of $V$.`,
          S`The order is worked over hours, as many small trades.`,
          S`$\eta$ was estimated for this market and period. It carries an error bar and can change.`,
          'Trading conditions are normal. In a sudden shortage of buyers or sellers the rule fails.'
        ]
      },
      {
        type: 'check', id: 'tenfold',
        title: 'Scale up tenfold',
        body: S`A strategy grows its order size tenfold. $\sigma$, $\eta$ and daily volume stay the same.`,
        question: S`Estimate the factor by which impact per share grows.`,
        answer: { kind: 'estimate', min: 1, max: 12, step: 0.1, value: 3.2, tolerance: 0.4, unit: '×', verify: () => Math.sqrt(10) },
        reveal: S`$\sqrt{10} \approx 3.2$. Total impact cost in money grows by $10 \times \sqrt{10} \approx 32$. A gross gain per share that stays fixed can turn into a loss after costs.`
      },
      {
        type: 'discover', id: 'horizon',
        title: 'Fast or slow',
        body: S`Trading faster raises impact. Trading slower leaves shares exposed to price moves. The horizon $\tau$ is the number of hours you take. Change it and watch the total cost $J$.`,
        figure: { widget: 'fin.execution', params: { ahead: false }, controls: ['horizon'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'best' }, prompt: 'Find the horizon with the least total cost.' },
        reveal: S`The total is least at $4$ hours, where the two costs are equal in this model. Faster adds more impact than it saves in risk, and slower does the reverse.`
      },
      {
        type: 'derive', id: 'tau-star',
        title: 'Find the best horizon',
        body: S`This simple model charges $J(\tau) = \gamma Q/\tau + \lambda\sigma^2\tau$ for trading $Q$ shares evenly over $\tau$ hours. $\gamma$ is the impact constant and $\lambda$ the aversion to risk.`,
        steps: [
          { tex: S`J'(\tau) = -\frac{\gamma Q}{\tau^2} + \lambda\sigma^2`, why: S`Differentiate each term.` },
          { ask: 'Solve for the horizon at which the slope is zero.', tex: S`\tau^* = \sqrt{\frac{\gamma Q}{\lambda\sigma^2}}`, why: S`Take the positive root, since a horizon is positive.` },
          { tex: S`J''(\tau) = \frac{2\gamma Q}{\tau^3} > 0`, why: S`The cost curve bends upward, so this is its minimum.` },
          { tex: S`\frac{\gamma Q}{\tau^*} = \lambda\sigma^2\tau^* = \sqrt{\gamma Q\lambda\sigma^2}`, why: S`Substitute $\tau^*$. The two costs match there.` }
        ]
      },
      {
        type: 'predict', id: 'double-vol',
        title: 'A rougher day',
        body: S`The order trades over its best horizon, $4$ hours. The order and both constants stay the same, and volatility $\sigma$ doubles.`,
        question: S`What happens to the best horizon $\tau^*$?`,
        figure: { widget: 'fin.execution', params: { horizon: 4 }, controls: [], readout: false },
        then: { set: { vol: 2, horizon: 2 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It halves', correct: true, feedback: S`$\tau^*$ is proportional to $1/\sigma$.` },
            { text: 'It falls to a quarter', feedback: S`$\sigma$ enters as $\sigma^2$ under a square root, which leaves one power of $\sigma$.` },
            { text: 'It doubles', feedback: S`More volatility makes waiting costlier, so the model trades sooner.` }
          ]
        },
        reveal: S`The best horizon falls to $2$ hours. The model holds $\sigma$ constant during the trade and treats impact as temporary, which real markets need not do.`
      },
      {
        type: 'counterexample', id: 'adverse',
        title: 'Earning the spread?',
        claim: S`A resting buy order at the bid earns half the spread whenever it fills.`,
        body: S`Your order waits in the book at a bid of USD $99.99$, with the mid price at USD $100.00$. It fills when a seller accepts it. The mid price then drops to $99.96$ with chance $0.6$, and stays with chance $0.4$.`,
        question: S`Valued at the new mid price, what is your mean gain per share, in cents?`,
        answer: {
          kind: 'number', accept: [-1.4], tolerance: 0.01, unit: 'cents', verify: () => 0.6 * (9996 - 9999) + 0.4 * (10000 - 9999),
          feedback: {
            1: S`That assumes the mid never moves. A fill often arrives just as the price falls.`,
            1.4: S`Check the sign. Most fills are followed by a mid below your price.`
          }
        },
        reveal: S`$0.6 \times (-3) + 0.4 \times 1 = -1.4$ cents. Resting orders tend to fill when the price is about to move against them. This is adverse selection.`,
        drops: S`The claim assumes that fills are unrelated to the next price move.`
      },
      {
        type: 'check', id: 'courier',
        title: 'The same curve on a road',
        body: S`For one delivery at $v$ km/h, fuel costs $0.5v$ and the driver's time costs $2000/v$, both in USD.`,
        question: S`Which speed costs least, in km/h? Round to a whole number.`,
        answer: {
          kind: 'number', accept: [63], tolerance: 0.5, unit: 'km/h', verify: () => Math.sqrt(2000 / 0.5),
          feedback: {
            4000: S`That is $v^2$. Take the square root.`,
            2000: S`That is the constant in the time cost. Set the two slopes equal and solve for $v$.`
          }
        },
        reveal: S`$v = \sqrt{2000/0.5} \approx 63$. A cost that rises with speed plus one that falls with it has its minimum where they match, here about USD $32$ each.`
      },
      {
        type: 'check', id: 'free-dealer',
        title: 'A dealer without a spread',
        body: 'A dealer has no costs and buys and sells at the mid price. Some customers know where the price will go next. The others trade for reasons of their own.',
        question: 'What happens to the dealer over many trades?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Breaks even, because purchases and sales balance', feedback: 'The numbers may balance. The informed customers still pick the side that wins.' },
            { text: 'Gains, because low prices attract more customers', feedback: 'At the mid price each uninformed trade brings nothing, so more of them bring nothing.' },
            { text: 'Loses to the informed customers', correct: true, feedback: 'They trade only when the price is about to move against the dealer.' }
          ]
        },
        reveal: S`The dealer needs a spread to survive. If a share $\mu$ of the customers is informed about moves of size $J$, a half-spread of $\mu J$ covers these losses.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Price a round trip from the spread, and say why mid-price fills flatter a backtest.',
          S`Scale impact by $\sqrt{Q}$, knowing it is a fitted regularity.`,
          S`Balance impact against timing risk with $\tau^* = \sqrt{\gamma Q/(\lambda\sigma^2)}$.`
        ]
      }
    ]
  });

  register('financial-ml-leakage-overfitting', {
    objective: S`Keep future information out of a validation, and discount the best result of a search.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'shuffle',
        title: 'Shuffle the test days',
        body: S`A model learns to predict each row's label. The label of row $t$ reads prices from day $t$ to day $t+5$. The yellow block is held out for testing, and $10$ training labels share days with it.`,
        question: 'Hold out 10 random rows instead. How many training labels then share days with them?',
        figure: { widget: 'fin.purged-split', params: {}, controls: [], readout: true },
        then: { set: { split: 'random' }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'None, as chance spreads them fairly', feedback: S`Each held-out row has neighbors whose labels read some of the same days.` },
            { text: 'About 10, as before', feedback: S`One block has only two edges. Ten scattered rows have many more.` },
            { text: 'Most of the 90', correct: true, feedback: S`Here $68$ of $90$ training labels overlap a held-out label.` }
          ]
        },
        reveal: S`The model trains on pieces of the answers it is later tested on. This is leakage. It can make a validation score look far better than later results.`
      },
      {
        type: 'discover', id: 'purge',
        title: 'Cut the overlap',
        body: S`Purging drops training rows whose labels overlap the block. An embargo drops a few more after it.`,
        figure: { widget: 'fin.purged-split', params: {}, controls: ['purge', 'embargo'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'count' }, prompt: 'Purge, then add an embargo until 78 training rows remain.' },
        reveal: S`Purging removes $5$ rows on each side, leaving $80$. An embargo of $2$ removes two more after the block, in case features there still echo it.`
      },
      {
        type: 'define', id: 'clean-set',
        title: 'The clean training set',
        term: 'Purged and embargoed split',
        symbol: S`$[t, t+h] \cap [t_0, t_1+h] = \emptyset$`,
        statement: S`With validation rows $t_0$ to $t_1$, keep a training row only if its label days miss $[t_0, t_1+h]$ and it is not among the $e$ rows after $t_1+h$.`,
        hypotheses: [
          S`The label of row $t$ reads only days $t$ to $t+h$.`,
          S`Every feature of row $t$ uses data available at time $t$.`,
          S`$e$ is long enough to cover the dependence that remains. It is a judgment call.`
        ]
      },
      {
        type: 'check', id: 'count-rows',
        title: 'Count what is left',
        body: S`There are $100$ rows, $0$ to $99$. Validation is rows $30$ to $39$, with $h = 4$ and an embargo $e = 3$. The figure shows the split before any row is dropped.`,
        question: 'How many training rows remain?',
        figure: { widget: 'fin.purged-split', params: { start: 30, reach: 4 }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [79], tolerance: 0, verify: () => 100 - 10 - 4 - 4 - 3,
          feedback: {
            90: S`That removes only the validation rows.`,
            82: S`That purges both sides but skips the embargo.`,
            83: S`Purge on both sides: the $4$ rows before the block read days inside it, and the $4$ rows after it read days its labels used.`
          }
        },
        reveal: S`$100 - 10$ held out, $-4$ before, $-4$ after, $-3$ embargoed leaves $79$.`
      },
      {
        type: 'counterexample', id: 'scaling',
        title: 'Harmless centering?',
        claim: S`Subtracting a mean is preprocessing, so it cannot leak.`,
        body: S`A feature reads $1, 2, 3$ on days one to three and $10$ on day four. You center every day with the mean of all four.`,
        question: 'What value does day three get?',
        answer: {
          kind: 'number', accept: [-1], tolerance: 0, verify: () => 3 - (1 + 2 + 3 + 10) / 4,
          feedback: {
            1: S`That centers with the mean of days one to three, which is the causal way. The question uses all four.`,
            '-7': S`The mean is $4$. Subtract it from day three's value, $3$.`
          }
        },
        reveal: S`The mean is $4$, so day three reads $-1$. With data up to day three only, it reads $+1$. A value from day four has flipped its sign.`,
        drops: S`Each feature must use only data known at its own time. Fit means and scales inside each training window.`
      },
      {
        type: 'discover', id: 'star',
        title: 'Search for a star',
        body: S`A backtest scores a strategy on past data. The live years come after it. Each of these simulated strategies has a true Sharpe ratio of $0$. Try more of them, and keep only the best backtest.`,
        figure: { widget: 'fin.overfit', params: {}, controls: ['trials'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'mirage' }, prompt: 'Find a winner with a Sharpe ratio above 1.5 in the backtest and below 0.5 live.' },
        reveal: S`Searching raises the best backtest, by luck alone. The live years give the winner a fresh draw, with no memory of why it won.`
      },
      {
        type: 'derive', id: 'fwer',
        title: 'Chance of a false alarm',
        body: S`Run $M$ independent tests on strategies with no edge, each at false-positive rate $\alpha$.`,
        steps: [
          { tex: S`P(\text{one test stays quiet}) = 1-\alpha`, why: S`This is the meaning of the rate $\alpha$.` },
          { ask: 'What is the chance that all of them stay quiet?', tex: S`(1-\alpha)^M`, why: S`Independent events multiply.` },
          { tex: S`P(\text{at least one alarm}) = 1-(1-\alpha)^M`, why: S`This is the complement.` }
        ]
      },
      {
        type: 'check', id: 'fifty',
        title: 'Fifty tries',
        body: S`You test $50$ independent strategies with no edge, each at $\alpha = 0.05$.`,
        question: 'Estimate the chance that at least one passes, in percent.',
        answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 92, tolerance: 6, unit: '%', verify: () => 100 * (1 - 0.95 ** 50) },
        reveal: S`$1 - 0.95^{50} \approx 92$%. A passing result is almost expected, so it says little on its own.`
      },
      {
        type: 'check', id: 'bonferroni',
        title: 'Tighten each test',
        body: S`You run $40$ tests and want at most a $5$% chance of any false alarm. The Bonferroni rule splits that budget equally.`,
        question: 'Build the threshold for each test.',
        figure: { widget: 'fin.overfit', params: { trials: 40 }, controls: [], readout: false },
        answer: {
          kind: 'slots',
          template: S`$\alpha_{\text{each}} =$ {0} $/$ {1}`,
          tiles: [S`$0.05$`, S`$40$`, S`$0.95$`, S`$39$`],
          solution: [S`$0.05$`, S`$40$`],
          feedback: {
            '0:$0.95$': S`$0.95$ is the chance that one test at $\alpha = 0.05$ stays quiet. Split the error budget, $0.05$.`,
            '1:$39$': S`All $40$ tests can raise an alarm, so all $40$ share the budget.`
          }
        },
        reveal: S`$0.05/40 = 0.00125$. In the lower chart, the bar for the whole search rises with the number of tries. The bound follows because the chance of any alarm is at most the sum of the chances, even when tests are dependent.`
      },
      {
        type: 'check', id: 'new-clinic',
        title: 'A new clinic',
        body: S`A risk model is moved to a clinic with much older patients. Age affects the illness exactly as before.`,
        question: 'Which kind of change is this?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Covariate shift: the inputs changed', correct: true, feedback: S`The distribution of $X$ moved, while the law of $Y$ given $X$ held.` },
            { text: 'Concept drift: the relation changed', feedback: S`Concept drift means that $P(Y \mid X)$ changes. Here age acts as before.` },
            { text: 'Look-ahead bias', feedback: S`No future data entered training. The population is simply different.` }
          ]
        },
        reveal: S`The model can still fail, since it meets ages it rarely saw. In markets both kinds occur, so monitor the inputs and the errors.`
      },
      {
        type: 'check', id: 'pipeline',
        title: 'Build an honest test',
        body: S`Put the steps of one validation fold in order.`,
        answer: {
          kind: 'order',
          items: [
            'Hold out one block of days',
            'Purge and embargo the training rows',
            'Fit scaling and model on those rows',
            'Score the held-out block'
          ],
          feedback: {
            1: S`Remove overlapping rows before anything learns from them.`,
            0: S`The held-out block decides which training rows overlap, so choose it first.`,
            2: S`Scaling is part of the fit. It uses the cleaned training rows only.`
          }
        },
        reveal: S`Count every variant you score this way. Trying many and keeping the best brings the search problem back.`
      },
      {
        type: 'check', id: 'frost-alarm',
        title: 'When should an alarm act?',
        body: S`Covering the plants for a night costs USD $20$. A frost on uncovered plants costs USD $100$, and covering prevents that loss. A model gives the chance $p$ of frost.`,
        question: S`Above which $p$ does covering cost less on average?`,
        answer: {
          kind: 'number', accept: [0.2], tolerance: 0.001, verify: () => { let p = 0; while (p * 100 < 20 - 1e-9) p += 0.0005; return p; },
          feedback: {
            0.5: 'That asks which outcome is more likely. The two mistakes have different costs.',
            0.8: S`That is the limit for staying uncovered, measured by the chance of no frost.`,
            0.17: S`That is $20/120$. The $20$ is paid whether frost comes or not, so it is not part of the loss avoided.`,
            0.167: S`That is $20/120$. The $20$ is paid whether frost comes or not, so it is not part of the loss avoided.`,
            '1/6': S`That is $20/120$. The $20$ is paid whether frost comes or not, so it is not part of the loss avoided.`
          }
        },
        reveal: S`Cover when $100p > 20$, so when $p > 0.2$. A trading signal works the same way: the gain, the loss, and the cost set the limit, and accuracy alone does not.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Purge and embargo a time series split, and fit preprocessing inside training rows.',
          S`Compute $1-(1-\alpha)^M$, and set a stricter threshold for a search.`,
          'Tell a change of inputs from a change of the relation.'
        ]
      }
    ]
  });

  register('model-uncertainty-regime-shifts', {
    objective: S`Plan for hidden states, heavy tails and uncertain estimates, and measure losses beyond a threshold.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'storm',
        title: 'Spot the storm',
        body: S`This simulated market is calm or stormy, and hides which. A filter reads the returns so far. Move through the days.`,
        figure: { widget: 'fin.regimes', params: {}, controls: ['day'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'sure' }, prompt: S`Find a day when the filter is $95$% sure of a storm.` },
        reveal: S`Large moves in either direction raise the chance of storm. The filter uses their size, and only the days up to today.`
      },
      {
        type: 'predict', id: 'blind',
        title: 'Two states that look alike',
        body: S`Now the storm will get the same volatility as the calm, $1$% a day. The filter starts at even odds.`,
        question: 'What chance of storm will it report?',
        figure: { widget: 'fin.regimes', params: {}, controls: [], readout: false, locked: true },
        then: { set: { storm: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$% on every day`, feedback: S`No large moves does not prove calm, since a storm would now look the same.` },
            { text: S`$50$% on every day`, correct: true, feedback: S`Each return is equally likely in both states.` },
            { text: 'The same curve as before', feedback: S`The filter judges returns by how much more likely one state makes them. That ratio is now $1$.` }
          ]
        },
        reveal: S`Data can separate two states only as far as they predict different data.`
      },
      {
        type: 'idea', id: 'average',
        title: 'Average the models',
        body: S`The filter applies Bayes' rule each day. To forecast, weight each state's variance by its chance for tomorrow: $\sigma^2 = p\,\sigma_{\text{storm}}^2 + (1-p)\,\sigma_{\text{calm}}^2$. Here both states have mean zero, and their settings are assumed known.`,
        figure: { widget: 'fin.regimes', params: {}, controls: [], readout: false }
      },
      {
        type: 'check', id: 'forecast',
        title: 'Forecast tomorrow',
        body: S`Tomorrow is a storm with chance $0.2$. Daily volatility is $1$% in calm and $3$% in storm. Both means are zero.`,
        question: S`What volatility do you forecast, in percent? Round to two decimals.`,
        answer: {
          kind: 'number', accept: [1.61], tolerance: 0.006, unit: '%', verify: () => Math.sqrt(0.8 * 1 + 0.2 * 9),
          feedback: {
            1.4: S`That averages the volatilities. Average the variances, then take the root.`,
            2.6: S`That is the variance. Take its square root.`
          }
        },
        reveal: S`$\sqrt{0.8 \times 1 + 0.2 \times 9} = \sqrt{2.6} \approx 1.61$.`
      },
      {
        type: 'check', id: 'fat-tail',
        title: 'A four-sigma day',
        body: S`A loss of $4$ standard deviations or more has daily chance $0.000032$ under a normal model, and $0.0024$ under a Student $t_4$ model with the same mean and variance.`,
        question: S`Under the $t_4$ model, about how often is that, with $252$ trading days a year?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'Once in 125 years', feedback: S`That is the normal model: $1/(0.000032 \times 252)$.` },
            { text: 'Once in 20 months', correct: true, feedback: S`$0.0024 \times 252 \approx 0.6$ days a year.` },
            { text: 'Once a month', feedback: S`Multiply the daily chance by $252$: about $0.6$ a year, below one a month.` }
          ]
        },
        reveal: S`The two models share a variance and differ about $75$ times in this tail. Ordinary days cannot easily tell them apart.`
      },
      {
        type: 'check', id: 'noisy-mean',
        title: 'How noisy is a mean?',
        body: S`Yearly returns are independent with volatility $16$%. You average $4$ of them. The figure does the same with a model population: single values above, averages of $4$ below.`,
        figure: { widget: 'prob.clt', params: { pop: 'flat', n: 4, time: 1 }, controls: [], readout: false },
        question: 'Estimate the standard error of that mean, in percent.',
        answer: { kind: 'estimate', min: 0, max: 20, step: 0.5, value: 8, tolerance: 1, unit: '%', verify: () => 16 / Math.sqrt(4) },
        reveal: S`$16/\sqrt4 = 8$%. The $16$% describes one year, and the $8$% describes the average. A measured mean of $10$% would be hard to tell from zero.`
      },
      {
        type: 'check', id: 'shrink',
        title: 'Shrink toward a prior',
        body: S`Take a normal prior with mean $\mu_0$ and variance $\tau_0^2$, and $n$ independent normal returns with known variance $\sigma^2$ and average $\bar r$. The posterior mean is $w\bar r + (1-w)\mu_0$, with $w = \tau_0^2/(\tau_0^2+\sigma^2/n)$.`,
        question: 'Which statements are true?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`More data moves $w$ toward $1$.`, correct: true, feedback: S`The error variance $\sigma^2/n$ shrinks as $n$ grows.` },
            { text: S`Noisier returns move $w$ toward $0$.`, correct: true, feedback: S`A larger $\sigma^2$ gives the prior more say.` },
            { text: S`A very sure prior moves $w$ toward $1$.`, feedback: S`A sure prior has small $\tau_0^2$, so $w$ is near $0$.` },
            { text: S`$w$ can exceed $1$.`, feedback: S`The denominator is $\tau_0^2$ plus a positive amount.` }
          ]
        },
        reveal: S`The estimate is pulled hardest toward the prior when the data say least. The result is only as sound as the prior and the normal model.`
      },
      {
        type: 'predict', id: 'half-stake',
        title: 'Double a careful stake',
        body: S`An even-money bet wins with chance $0.6$. At the stake $0.1$, growth is $1.50$% a bet. Now stake the best fraction, $0.2$.`,
        question: 'What does the growth become?',
        figure: { widget: 'fin.kelly', params: { f: 0.1, ahead: false }, controls: [], readout: true },
        then: { set: { f: 0.2, ahead: true }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About 2.0%, a third more', correct: true, feedback: S`The curve flattens toward its peak, so the second half of the stake adds little.` },
            { text: 'About 3.0%, twice as much', feedback: S`That holds for the mean profit. Growth bends down, because larger swings cost more.` },
            { text: 'About 1.5%, no change', feedback: S`The curve still climbs at $0.1$. It is flat only at the peak, $0.2$.` }
          ]
        },
        reveal: S`Half of the best stake keeps three quarters of the growth, with about half the swings. In the quadratic approximation, a fraction $c$ of $f^*$ keeps $2c - c^2$ of it. When the odds are a guess, a smaller stake leaves room for error.`
      },
      {
        type: 'counterexample', id: 'var-adds',
        title: 'Diversify and look worse',
        claim: S`Splitting money between positions never raises Value-at-Risk.`,
        body: S`For a loss $L$, $\mathrm{VaR}_{0.95}$ is the smallest $x$ with $P(L \le x) \ge 0.95$. Two independent bonds each lose USD $100$ with chance $0.04$, else nothing.`,
        question: S`What is $\mathrm{VaR}_{0.95}$ of holding both?`,
        answer: {
          kind: 'number', accept: [100], tolerance: 0, unit: 'USD', verify: () => (0.96 ** 2 >= 0.95 ? 0 : (1 - 0.04 ** 2 >= 0.95 ? 100 : 200)),
          feedback: {
            0: S`No default has chance $0.96^2 = 0.9216$, below $0.95$. The quantile must move up.`,
            200: S`Both default with chance $0.0016$. Losses up to $100$ already cover $99.84$%.`,
            8: S`That is the mean loss. Value-at-Risk is a quantile.`
          }
        },
        reveal: S`Each bond alone has $\mathrm{VaR}_{0.95} = 0$. Together they have $100$. Value-at-Risk can fail to be subadditive, and it says nothing about how bad the tail is.`,
        drops: S`The claim needs special distributions, such as jointly normal losses at levels above one half. It can fail for rare, large losses.`
      },
      {
        type: 'define', id: 'es',
        title: 'Average the worst cases',
        term: 'Expected Shortfall (CVaR)',
        symbol: S`$\mathrm{ES}_\alpha = \frac{1}{1-\alpha}\int_\alpha^1 \mathrm{VaR}_u\,du$`,
        statement: S`The average loss over the worst $1-\alpha$ share of outcomes, where loss $L = -R$ is positive when money is lost. It is subadditive: the measure of a merged position is at most the sum.`,
        hypotheses: [
          S`$L$ has a finite mean, and $0 < \alpha < 1$.`,
          S`The distribution of $L$ is given. Estimated from data, the tail has a wide error bar.`
        ]
      },
      {
        type: 'check', id: 'es-count',
        title: 'Read the tail',
        body: S`A loss is $0$ with chance $0.90$, $10$ with chance $0.06$, and $50$ with chance $0.04$, in USD.`,
        question: S`What is $\mathrm{ES}_{0.95}$?`,
        answer: {
          kind: 'number', accept: [42], tolerance: 0.01, unit: 'USD', verify: () => (0.04 * 50 + 0.01 * 10) / 0.05,
          feedback: {
            50: S`The worst $4$% lose $50$. The tail is $5$%, so one more percent of outcomes, losing $10$, belongs in it.`,
            10: S`That is $\mathrm{VaR}_{0.95}$, the start of the tail.`,
            2.1: S`Divide by the tail's share, $0.05$, to get an average.`
          }
        },
        reveal: S`$(0.04 \times 50 + 0.01 \times 10)/0.05 = 42$.`
      },
      {
        type: 'check', id: 'bakery-scale',
        title: 'Which fault shows first?',
        body: S`Loaves weigh $500$ g on average, with a standard deviation of $10$ g. In bakery A the mean drops by $1$ g. In bakery B the standard deviation doubles to $20$ g. You weigh every loaf.`,
        question: 'Where do you notice the change after fewer loaves?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'In bakery A', feedback: S`A shift of $1$ g is a tenth of the usual scatter. Hundreds of loaves are needed to see it.` },
            { text: 'In bakery B', correct: true, feedback: S`Loaves that are $30$ g off were very rare before. Now they appear every few loaves.` },
            { text: 'After about the same number in both', feedback: 'Compare each change with the usual scatter, and ask how often a loaf now looks strange.' }
          ]
        },
        reveal: S`The evidence reaches odds of $20$ to $1$ after about $4$ loaves in B and about $600$ in A, on average, if you know which change to look for. Markets are similar: a jump in volatility shows within days, and a lost edge can hide for years.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Average over hidden states, and see when data cannot tell them apart.',
          'Shrink a noisy mean, and explain why a smaller stake leaves room for error.',
          'Compute Expected Shortfall, and say what Value-at-Risk leaves out.'
        ]
      }
    ]
  });

})();
