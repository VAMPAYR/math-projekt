/* Core topics: multivariable calculus and probability. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Compact builders for the standard practice shapes. */
  const spread = (correct, notes) => {
    const out = {};
    let next = 0;
    for (let i = 0; next < notes.length; i++) if (i !== correct) out[i] = notes[next++];
    return out;
  };
  /* Move each correct choice to a rotating slot so positions stay spread. */
  let turn = 0;
  const place = (options, correct, notes) => {
    const target = turn++ % options.length;
    const list = options.slice();
    const out = spread(correct, notes);
    [list[correct], list[target]] = [list[target], list[correct]];
    if (target !== correct) { out[correct] = out[target]; delete out[target]; }
    return { options: list, correctIndex: target, wrongExplanations: out };
  };
  const mc = (difficulty, question, options, correctIndex, hint, correctExplanation, notes) =>
    ({ difficulty, question, hint: `<p>${hint}</p>`, correctExplanation, ...place(options, correctIndex, notes) });
  const fr = (difficulty, question, value, tolerance, verify, explanation, hint) =>
    ({ difficulty, question, accept: [value], tolerance, verify, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const part = (question, value, tolerance, verify, explanation) =>
    ({ question, accept: [value], tolerance, verify, placeholder: 'Number', explanation });
  const ss = (difficulty, scenario, options, correctIndex, explanation, notes) =>
    ({ difficulty, scenario, explanation, ...place(options, correctIndex, notes) });
  const card = (front, back) => ({ type: 'define', front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });
  const def = (term, symbol, definition) => ({ term, symbol, definition });
  const step = (title, content, why) => ({ title, content, why });
  const guide = (title, intro, core, method, limit, fails) => ({ title, intro, cards: [
    { title: 'Core Task', content: core }, { title: 'Method', content: method },
    { title: 'Contrasting / Limiting Case', content: limit }, { title: 'When This Method Fails', content: fails }] });
  const walk = (title, intro, a, b, c) => ({ title, intro, sections: [a, b, c].map(([heading, content]) => ({ title: heading, content })) });
  const stuck = (title, items) => ({ html: `<div class="callout callout-tip"><h4>${title}</h4><ol>${items.map(i => `<li>${i}</li>`).join('')}</ol></div>` });
  const puzzle = (title, body) => ({ html: `<div class="callout callout-puzzle"><h4>${title}</h4><p>${body}</p></div>` });
  const ref = (moduleId, topicId, note) => ({ moduleId, topicId, note });
  const given = text => ({ given: text });
  const blank = (prompt, value, explanation, wrongHint, tolerance = 0) => ({ prompt, accept: [value], tolerance, explanation, wrongHint });
  const faded = (difficulty, problem, steps, completionMessage) => ({ difficulty, problem, steps, completionMessage });
  const builder = (difficulty, question, contents, explanation) => ({ difficulty, question, steps: contents.map(content => ({ content })), explanation });
  const matching = (instruction, pairs) => [{ difficulty: 'medium', instruction, pairs: pairs.map(([left, right]) => ({ left, right })) }];
  const next = (targetModuleId, targetTopicId, question, label) => ({ question, targetModuleId, targetTopicId, label });

  /* Numerical tools, so every answer is computed independently of the stated value. */
  const simpson = (f, a, b, n = 2000) => {
    const h = (b - a) / n;
    let sum = f(a) + f(b);
    for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 ? 4 : 2);
    return sum * h / 3;
  };
  const double = (f, ax, bx, ay, by, n = 200) => simpson(x => simpson(y => f(x, y), typeof ay === 'function' ? ay(x) : ay, typeof by === 'function' ? by(x) : by, n), ax, bx, n);
  const solve = (g, lo, hi) => {
    const sign = Math.sign(g(lo));
    for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (Math.sign(g(mid)) === sign) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  };
  const diff = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
  const maxOn = (f, a, b, n = 200000) => {
    let best = -Infinity;
    for (let i = 0; i <= n; i++) best = Math.max(best, f(a + (b - a) * i / n));
    return best;
  };
  const sum = list => list.reduce((s, v) => s + v, 0);
  const mean = list => sum(list) / list.length;
  const variance = list => { const m = mean(list); return sum(list.map(v => (v - m) ** 2)) / (list.length - 1); };
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const Phi = z => 0.5 + simpson(phi, 0, z, 1000);
  const zq = p => solve(z => Phi(z) - p, -8, 8);
  const lgamma = x => {
    const c = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    const y = x - 1;
    let a = 0.99999999999980993;
    const t = y + 7.5;
    for (let i = 0; i < 8; i++) a += c[i] / (y + i + 1);
    return 0.5 * Math.log(2 * Math.PI) + (y + 0.5) * Math.log(t) - t + Math.log(a);
  };
  const tPdf = (t, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2)) / Math.sqrt(v * Math.PI) * (1 + t * t / v) ** (-(v + 1) / 2);
  const tCdf = (t, v) => 0.5 + simpson(x => tPdf(x, v), 0, t, 1000);
  const tq = (p, v) => solve(t => tCdf(t, v) - p, -60, 60);
  /* Upper tail of chi-square; the substitution x = u^2 removes the singularity at one degree of freedom. */
  const chiTail = (x, k) => 1 - simpson(u => (u === 0 && k > 1 ? 0 : 2 * Math.pow(u, k - 1) * Math.exp(-u * u / 2) / (Math.pow(2, k / 2) * Math.exp(lgamma(k / 2)))), 0, Math.sqrt(x), 2000);
  const chiStat = (obs, exp) => sum(obs.map((o, i) => (o - exp[i]) ** 2 / exp[i]));
  const expected = table => {
    const rows = table.map(sum);
    const cols = table[0].map((_, j) => sum(table.map(r => r[j])));
    const n = sum(rows);
    return rows.map(r => cols.map(c => r * c / n));
  };
  const tableStat = table => chiStat(table.flat(), expected(table).flat());
  const htmlTable = (head, rows) => `<table class="math-table"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`).join('')}</table>`;

  /* ---------- Limits and differentiability ---------- */
  window.DeepenContent.addTopic('calculus-3', {
    id: 'limits-several-variables',
    title: 'Limits, Continuity & Differentiability',
    description: 'What it means for a function of two variables to settle on a value, and why partial derivatives alone do not give a tangent plane.',
    intuitionLab: false,
    foundationRefs: [
      ref('calculus1', 'limits-continuity', 'One-variable limits supply the squeeze theorem and the meaning of continuity.'),
      ref('calculus-3', 'vectors', 'The length of a displacement vector measures how close two points are.')
    ],
    prereqRecap: [
      { term: 'One-variable limit', definition: '$f(x)$ approaches $L$ as $x$ approaches $a$ from both sides.' },
      { term: 'Distance in the plane', definition: '$r = \\sqrt{(x-a)^2+(y-b)^2}$ is the distance from $(x,y)$ to $(a,b)$.' },
      { term: 'Squeeze theorem', definition: 'If $|g| \\le h$ near a point and $h$ tends to $0$, then $g$ tends to $0$.' }
    ],
    hook: puzzle('Path dependence at the origin', S`For $f(x,y)=\frac{x^2y}{x^4+y^2}$, approaching $(0,0)$ along any straight line gives limit $0$, whereas approaching along the parabola $y=x^2$ gives the constant value $\frac12$. Because two paths yield different values, $f$ has no limit at $(0,0)$.`),
    whyExists: { html: S`<p><strong>Purpose.</strong> On the real line, a point can be approached from two directions; in the plane, a point can be approached along infinitely many straight and curved paths, and a multivariable limit must give the same value along all of them.</p><p>Limits define continuity and differentiability for functions of several variables. Differentiability guarantees a local tangent-plane approximation, which is required for gradients, optimization, and the vector integral theorems.</p>` },
    concept: { html: S`
      <h4>Distance replaces left and right</h4>
      <p>We write $\lim_{(x,y)\to(a,b)} f(x,y)=L$ when the values of $f$ stay as close to $L$ as we like for every point close enough to $(a,b)$, excluding $(a,b)$ itself. Closeness means distance. The direction of travel plays no part.</p>
      <h4>Disproving a limit: two paths</h4>
      <p>If the limit exists, every path into the point must give the same value. So two paths with different values prove that no limit exists. Take $g=\frac{xy}{x^2+y^2}$. On $y=0$ it equals $0$. On $y=x$ it equals $\frac{x^2}{2x^2}=\frac12$. The two answers differ, so $g$ has no limit at the origin.</p>
      <p>The converse is false. Agreement along many paths proves nothing, because you have not tested the rest.</p>
      <h4>Proving a limit: bound the error</h4>
      <p>To prove a limit, bound the error uniformly over all nearby points. For $h=\frac{x^2y}{x^2+y^2}$, we have $\frac{x^2}{x^2+y^2} \le 1$, so $|h| \le |y| \le r$. As $r \to 0$, the squeeze theorem gives $h \to 0$. In polar coordinates, $x=r\cos\theta$ and $y=r\sin\theta$ yield $h=r\cos^2\theta\sin\theta$, which satisfies $|h| \le r$ for every $\theta$. The upper bound must be independent of $\theta$.</p>
      <h4>Continuity</h4>
      <p>A function is continuous at $(a,b)$ when it is defined there, the limit exists, and the two agree. Polynomials are continuous everywhere. Sums, products, quotients with nonzero denominator, and compositions of continuous functions stay continuous. That is why you may substitute directly into $\frac{x+y}{1+x^2}$.</p>
      <h4>Partial derivatives see only two lines</h4>
      <p>The partial derivative $f_x(a,b)$ is the ordinary derivative of $f(x,b)$ at $x=a$. The partial $f_y$ uses $f(a,y)$. Each looks along one line parallel to an axis. The function $g$ above, with $g(0,0)=0$, is zero on both axes, so $g_x(0,0)=g_y(0,0)=0$. Yet $g$ is not even continuous there.</p>
      <h4>Differentiability: a plane that fits everywhere</h4>
      <p>$f$ is differentiable at $(a,b)$ when the linear function $L(x,y)=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)$ has an error that shrinks faster than distance: $\frac{f(x,y)-L(x,y)}{r} \to 0$. Differentiability implies continuity. A convenient sufficient test: if $f_x$ and $f_y$ exist in a disk around the point and are continuous at the point, then $f$ is differentiable there.</p>
      <h4>A worked check</h4>
      <p>For $f=x^2+y^2$ at $(1,2)$ the partials are $2$ and $4$, so $L=5+2(x-1)+4(y-2)$. Write $x=1+h$ and $y=2+k$. Then $f-L=h^2+k^2=r^2$. Dividing by $r$ leaves $r$, which tends to $0$ from every direction. So $f$ is differentiable there. The order of the argument matters: find the only possible plane first, then test its error. A surface with a ridge or a cone point fails at the second step even when the first one succeeds.</p>` },
    definition: { html: S`<p>$\lim_{(x,y)\to(a,b)}f(x,y)=L$ means: for every $\varepsilon > 0$ there is $\delta > 0$ such that $|f(x,y)-L| < \varepsilon$ whenever $(x,y)$ is in the domain and $0 < r < \delta$, where $r$ is the distance to $(a,b)$. Here $(a,b)$ must be approachable by domain points.</p>` },
    formalDefinitions: [
      def('Limit', S`$\lim f = L$`, S`For every $\varepsilon > 0$ some $\delta > 0$ keeps $|f-L| < \varepsilon$ at all domain points with $0 < r < \delta$. The point $(a,b)$ must be a limit point of the domain.`),
      def('Two-path criterion', '', S`If $f$ has different limits along two paths in its domain that both lead to $(a,b)$, then $\lim f$ does not exist at $(a,b)$.`),
      def('Continuity', S`$\lim f = f(a,b)$`, S`$f$ is continuous at a domain point $(a,b)$ that is a limit point of the domain when the limit exists and equals $f(a,b)$.`),
      def('Differentiability', S`$(f-L)/r \to 0$`, S`$f$, defined on a disk around $(a,b)$, is differentiable there when both partials exist and the error of the tangent plane $L$ divided by $r$ tends to $0$.`),
      def('Sufficient condition', '', S`If $f_x$ and $f_y$ exist on a disk around $(a,b)$ and are continuous at $(a,b)$, then $f$ is differentiable at $(a,b)$. The converse can fail.`)
    ],
    examples: [
      { title: 'A limit that fails on a parabola', problem: S`Decide whether $\lim_{(x,y)\to(0,0)}\frac{x y^2}{x^2+y^4}$ exists.`, steps: [
        step('Try lines', S`On $y=mx$: $\frac{m^2x^3}{x^2+m^4x^4}=\frac{m^2x}{1+m^4x^2}\to 0$.`, 'Lines are cheap to test, but agreement only suggests a candidate.'),
        step('Match the powers', S`The denominator balances when $x$ and $y^2$ have the same size. Try $x=y^2$.`, 'A path that makes both denominator terms equal often exposes the failure.'),
        step('Evaluate', S`$\frac{y^2\cdot y^2}{y^4+y^4}=\frac12$.`, 'Every point of this path other than the origin gives the same value.'),
        step('Conclude', S`Two paths give $0$ and $\frac12$, so the limit does not exist.`, 'The two-path criterion is enough to disprove.')
      ] },
      { title: 'A limit proved by a bound', problem: S`Show that $\lim_{(x,y)\to(0,0)}\frac{3x^2y}{x^2+y^2}=0$.`, steps: [
        step('Switch to polar form', S`$x=r\cos\theta$, $y=r\sin\theta$ gives $3r\cos^2\theta\sin\theta$.`, 'Distance to the origin becomes a single variable.'),
        step('Bound uniformly', S`$|3r\cos^2\theta\sin\theta| \le 3r$.`, 'Cosine and sine never exceed 1 in size, for any angle.'),
        step('Squeeze', S`$3r \to 0$, so the expression tends to $0$.`, 'The bound covers every point of the disk, including points on curved paths.')
      ] },
      { title: 'Is the surface locally flat?', problem: S`Test $f(x,y)=\sqrt{|xy|}$ for differentiability at the origin.`, steps: [
        step('Partials', S`$f(x,0)=0$ and $f(0,y)=0$, so $f_x(0,0)=f_y(0,0)=0$.`, 'Each partial looks along one axis only.'),
        step('Candidate plane', S`$L(x,y)=0$.`, 'If any tangent plane exists, its slopes are the partials.'),
        step('Check the error', S`Along $y=x$: $\frac{f-L}{r}=\frac{|x|}{\sqrt2|x|}=\frac{1}{\sqrt2}$.`, 'Differentiability demands that this ratio tend to 0.'),
        step('Conclude', S`$f$ is continuous and has both partials, yet it is not differentiable at the origin.`, 'One bad direction is enough.')
      ] }
    ],
    background: { title: 'Where this shows up', content: S`<p>A map of temperature, a pressure field, and the loss surface of a fitted model are all functions of several variables. Engineers replace such a surface by its tangent plane to estimate errors. That replacement is legitimate exactly when the function is differentiable.</p>` },
    stuckGuide: stuck('Limit strategy', [
      'Substitute first. If the function is continuous there, you are done.',
      S`For $\frac00$, test $y=0$, $x=0$, $y=mx$, then a curve that balances the denominator.`,
      'Two different values end the problem: no limit.',
      S`If paths agree, look for a bound in $r$ that holds for every angle.`,
      'For differentiability, divide the tangent plane error by the distance.'
    ]),
    selfStudyGuide: guide('Method notes', 'Decide which way you are arguing before you calculate.',
      'State whether you want to prove or disprove the limit.',
      'Disprove with two paths. Prove with continuity rules, algebra, or a squeeze bound.',
      S`Compare $\frac{x^2y}{x^2+y^2}$, which tends to $0$, with $\frac{xy}{x^2+y^2}$, which has no limit. The numerator degree makes the difference.`,
      S`Polar substitution misleads when the bound depends on $\theta$. A value going to $0$ for each fixed $\theta$ covers straight lines only.`),
    universityWalkthrough: walk('From paths to tangent planes', 'Three ideas of increasing strength.',
      ['Existence of partials', S`Partials test two lines. They can exist at a point of discontinuity.`],
      ['Continuity', S`Continuity tests every approach, but says nothing about slopes. The cone $\sqrt{x^2+y^2}$ is continuous at the origin with no partials there.`],
      ['Differentiability', S`Differentiability gives one plane that works in every direction. It implies continuity, the existence of partials, and the formula $D_{\mathbf u}f=\nabla f\cdot\mathbf u$ for unit vectors $\mathbf u$.`]),
    cliffhanger: next('calculus-3', 'partial-derivatives', 'How are partial derivatives combined into the gradient vector to compute directional derivatives along unit vectors?', 'Meet the gradient'),
    fadedExamples: [
      faded('medium', S`Evaluate $\lim_{(x,y)\to(1,2)}\frac{x^2y}{x+y}$.`, [
        given(S`The function is a rational function and the denominator at $(1,2)$ is $3 \ne 0$.`),
        blank('Numerator value at the point:', 2, S`$1^2\cdot 2=2$.`, 'Square only x.'),
        blank('The limit as a decimal to 3 places:', 0.667, S`Continuity gives $\frac23$.`, 'Divide the numerator value by 3.', 0.001)
      ], 'You used continuity, which is the only reason substitution is legal.')
    ],
    stepBuilder: [builder('medium', S`Prove that $\frac{x^3}{x^2+y^2}\to 0$ at the origin.`, [
      S`For $(x,y)\ne(0,0)$, the ratio satisfies $\frac{x^2}{x^2+y^2}\le 1$.`,
      S`Therefore $\left|\frac{x^3}{x^2+y^2}\right| \le |x|$.`,
      S`Also $|x| \le r$.`,
      S`Given $\varepsilon > 0$, choose $\delta=\varepsilon$.`,
      S`Then $0 < r < \delta$ gives an error smaller than $\varepsilon$.`
    ], 'A bound by the distance handles all paths together.')],
    matching: matching('Match each function, set to 0 at the origin, with its behavior there:', [
      [S`$\frac{xy}{x^2+y^2}$`, 'Partials exist, not continuous'],
      [S`$\sqrt{x^2+y^2}$`, 'Continuous, partials do not exist'],
      [S`$\sqrt{|xy|}$`, 'Continuous with partials, not differentiable'],
      [S`$x^2+y^2$`, 'Differentiable']
    ]),
    exercises: [
      mc('easy', S`Along which path does $\frac{x^2-y^2}{x^2+y^2}$ approach $-1$ at the origin?`, [S`$y=0$`, S`$y=x$`, S`$x=0$`, S`$y=-x$`], 2, 'Set one variable to zero and simplify.', S`On $x=0$ the quotient is $\frac{-y^2}{y^2}=-1$.`, ['On the x-axis the quotient equals 1.', 'On y = x the numerator vanishes, giving 0.', 'On y = -x the squares are equal, giving 0.']),
      mc('easy', 'Every line through a point gives the same limit value. What follows?', ['The limit exists and equals that value', 'Only that any existing limit must equal that value', 'The function is continuous there', 'The function is differentiable there'], 1, 'Test the parabola path $y = x^2$ alongside straight lines.', 'Lines give a candidate. Curves may still give other values.', ['Curved paths are untested, so existence does not follow.', 'Continuity needs the limit to exist, which lines alone cannot show.', 'Differentiability is stronger than continuity and is not implied either.']),
      mc('medium', S`Both partials of $f$ exist at $(a,b)$. Which statement must be true?`, [S`$f$ is continuous at $(a,b)$`, S`$f$ has a tangent plane at $(a,b)$`, S`$x \mapsto f(x,b)$ is continuous at $x=a$`, S`All directional derivatives exist at $(a,b)$`], 2, 'A partial is a one-variable derivative.', 'A differentiable one-variable slice is continuous. Nothing is claimed away from that line.', ['The function $xy/(x^2+y^2)$, given the value 0 at the origin, has both partials there and is discontinuous.', 'A tangent plane requires differentiability, which partials do not give.', 'Partials control only the two axis directions.']),
      mc('medium', S`A student writes: in polar form $\frac{xy^2}{x^2+y^4}=\frac{r\cos\theta\sin^2\theta}{\cos^2\theta+r^2\sin^4\theta}\to 0$ for each $\theta$, so the limit is $0$. What is the error?`, ['The polar substitution is algebraically wrong', 'The convergence is checked for fixed angle only, so curved paths are missed', 'Polar coordinates cannot be used at the origin', 'The limit is infinite'], 1, 'Ask whether one bound works for all angles at once.', S`Along $x=y^2$ the angle changes as $r\to0$ and the value stays $\frac12$.`, ['The algebra is correct.', 'Polar coordinates are fine when the bound is uniform in the angle.', 'The values stay bounded by one half in size.']),
      mc('hard', 'Which hypothesis guarantees differentiability at a point?', ['Both partials exist at the point', 'The function is continuous and both partials exist', 'Both partials exist near the point and are continuous at it', 'Every directional derivative exists at the point'], 2, 'Only one option controls the slopes nearby.', 'Continuous partials keep the tangent plane error small in every direction.', ['Existence at one point says nothing about the neighborhood.', 'The square root of |xy| satisfies this and is not differentiable.', 'Directional derivatives can all exist while no single plane matches them.']),
      mc('hard', S`A contour map near a point $P$ shows level curves labeled $0$, $1$, and $2$ that all run into $P$. What can you conclude?`, [S`$f$ has no limit at $P$`, S`$f$ is differentiable at $P$`, S`The limit at $P$ equals $1$`, S`The gradient at $P$ is zero`], 0, 'Each level curve is a path into P.', 'Three paths carry three different constant values.', ['A differentiable function is continuous, which these paths rule out.', 'Averaging the labels has no meaning for a limit.', 'Partial derivatives can exist even at a discontinuity. The three labels say nothing about their values.'])
    ],
    freeResponse: [
      fr('easy', S`Evaluate $\lim_{(x,y)\to(2,-1)} (x^2+3xy)$.`, -2, 0, () => { const f = (x, y) => x * x + 3 * x * y; return Math.round(f(2 + 1e-9, -1 - 1e-9) * 1e6) / 1e6; }, 'A polynomial is continuous, so substitute: 4 - 6 = -2.', 'Polynomials are continuous everywhere.'),
      fr('easy', S`Find the limit of $\frac{xy}{x^2+y^2}$ along the line $y=3x$ toward the origin. Give a decimal.`, 0.3, 1e-9, () => { const x = 1e-4, y = 3 * x; return x * y / (x * x + y * y); }, S`The quotient is $\frac{3x^2}{10x^2}=0.3$.`, 'Substitute y = 3x and cancel.'),
      { difficulty: 'medium', question: 'Evaluate $\\lim_{(x,y)\\to(0,0)}\\frac{\\sin(6(x^2+y^2))}{2(x^2+y^2)}$.', accept: ['3'], placeholder: 'e.g. 13/11', hint: '<p>Make the inside of the sine appear in the denominator.</p>', explanation: 'Let $u = 6(x^2+y^2)$. The quotient is $\\frac{6}{2} \\cdot \\frac{\\sin u}{u}$, and $\\frac{\\sin u}{u} \\to 1$. The limit is $3$.' },
      fr('medium', S`Evaluate $\lim_{(x,y)\to(1,1)}\frac{x^2-y^2}{x-y}$, taken over points with $x \ne y$.`, 2, 1e-5, () => { const x = 1 + 3e-7, y = 1 - 1e-7; return (x * x - y * y) / (x - y); }, S`Off the line $x=y$ the quotient equals $x+y$, which tends to $2$.`, 'Factor the difference of squares.'),
      fr('medium', S`A plate has temperature $T=20+\frac{6x^2}{x^2+y^2}$ away from the origin, in degrees Celsius. A probe slides to the origin along $y=x$. What value in degrees does it approach?`, 23, 1e-6, () => 20 + 6 * 1e-8 / (1e-8 + 1e-8), S`On $y=x$ the fraction is $\frac12$, so $T\to 23$. Most other lines give a different value, so no single temperature can be assigned at the origin.`, 'Substitute y = x.'),
      fr('medium', S`For the plate $T=20+\frac{6x^2}{x^2+y^2}$, find the difference between the largest and smallest limiting values along straight lines into the origin.`, 6, 1e-6, () => { const g = t => 20 + 6 * Math.cos(t) ** 2; return maxOn(g, 0, Math.PI, 20000) + maxOn(t => -g(t), 0, Math.PI, 20000); }, S`On the line at angle $\theta$ the value is $20+6\cos^2\theta$, which ranges from $20$ to $26$.`, 'Write the value in terms of the angle of the line.'),
      fr('medium', S`Let $f=3x+4y+x^2$. Its tangent plane at the origin is $L=3x+4y$. Compute $\frac{f-L}{r}$ at $(0.03,0.04)$.`, 0.018, 1e-9, () => { const x = 0.03, y = 0.04, f = 3 * x + 4 * y + x * x; return (f - 3 * x - 4 * y) / Math.hypot(x, y); }, S`The error is $0.0009$ and $r=0.05$, so the ratio is $0.018$. It shrinks with $r$.`, 'The error equals the squared term.'),
      { difficulty: 'hard', question: 'What value does $\\frac{2xy^2}{x^2+y^4}$ approach as $(x,y)\\to(0,0)$ along the curve $x = 3y^2$? Answer with a fraction or a whole number.', accept: ['3/5'], placeholder: 'e.g. 13/11', hint: '<p>Substitute the curve and cancel the power of y.</p>', explanation: 'On the curve the numerator is $6y^4$ and the denominator is $10y^4$. The limit is $\\frac{3}{5}$.' },
      fr('hard', S`The function $f=\frac{x^2y}{x^2+y^2}$ with $f(0,0)=0$. Compute the directional derivative at the origin along the unit vector $\left(\frac{1}{\sqrt2},\frac{1}{\sqrt2}\right)$. Give 3 decimals.`, 0.354, 0.001, () => { const f = (x, y) => x * x * y / (x * x + y * y), u = 1 / Math.SQRT2, t = 1e-5; return f(t * u, t * u) / t; }, S`$f(tu_1,tu_2)=t\,u_1^2u_2$, so the derivative is $u_1^2u_2=\frac{1}{2\sqrt2}\approx 0.354$. Both partials are $0$, so $\nabla f\cdot\mathbf u=0$ disagrees. The function is not differentiable.`, 'Use the limit definition, not the gradient formula.'),
      { difficulty: 'hard', question: 'Which value at the origin makes $f(x,y) = \\frac{1-\\cos(4\\sqrt{x^2+y^2})}{x^2+y^2}$ continuous there?', accept: [8], placeholder: 'Number', hint: '<p>Compare one minus the cosine with the square of its angle.</p>', explanation: 'Let $r = \\sqrt{x^2+y^2}$. For small $r$, $1 - \\cos(4r) \\approx \\frac{(4r)^2}{2}$, so the quotient tends to $\\frac{16}{2} = 8$.' },
      fr('medium', S`Use the tangent plane of $f=\sqrt{x^2+y^2}$ at $(3,4)$ to estimate $f(3.02,3.99)$.`, 5.004, 1e-6, () => { const f = (x, y) => Math.hypot(x, y); return f(3, 4) + diff(x => f(x, 4), 3) * 0.02 + diff(y => f(3, y), 4) * -0.01; }, S`$L=5+0.6(0.02)+0.8(-0.01)=5.004$. Away from the origin the partials are continuous, so the estimate is justified.`, 'The slopes are $3/5$ and $4/5$.'),
      fr('hard', S`Which exponent makes the two terms of the denominator in $\frac{x^3y}{x^6+y^2}$ balance along $y=x^k$? Enter $k$.`, 3, 0, () => [1, 2, 3, 4].find(k => { const g = x => x ** 3 * x ** k / (x ** 6 + (x ** k) ** 2); return Math.abs(g(1e-2) - 0.5) < 1e-9; }), S`$x^6$ and $y^2=x^{2k}$ match when $k=3$. On $y=x^3$ the value is $\frac12$, while on $y=0$ it is $0$.`, 'Set the powers of x equal.')
    ],
    multiPart: [
      { difficulty: 'hard', question: S`Let $f=\frac{2xy}{x^2+y^2}$ with $f(0,0)=0$.`, parts: [
        part(S`Find $f_x(0,0)$.`, 0, 1e-9, () => diff(x => (x === 0 ? 0 : 2 * x * 0 / (x * x)), 0), 'f is zero on the whole x-axis.'),
        part(S`Find the limit along $y=x$.`, 1, 1e-9, () => 2 * 1e-6 / 2e-6, 'The quotient equals 1 on this line.'),
        part(S`Find the limit along $y=-x$.`, -1, 1e-9, () => 2 * -1e-6 / 2e-6, 'The quotient equals -1 on this line.'),
        part('Check: enter 1 if f is continuous at the origin, 0 if it is not.', 0, 0, () => { const f = (x, y) => 2 * x * y / (x * x + y * y); return Math.abs(f(1e-9, 1e-9)) < 1e-3 ? 1 : 0; }, 'Partials exist, yet the function is discontinuous, so it cannot be differentiable.')
      ], completionMessage: 'Existing partial derivatives do not even guarantee continuity.' },
      { difficulty: 'medium', question: S`Let $f=x^2+y^2$ near the point $(1,2)$.`, parts: [
        part(S`Find $f_x(1,2)$.`, 2, 1e-6, () => diff(x => x * x + 4, 1), 'The x-slope is 2x.'),
        part(S`Find $f_y(1,2)$.`, 4, 1e-6, () => diff(y => 1 + y * y, 2), 'The y-slope is 2y.'),
        part(S`Find the tangent plane error $f-L$ at $(1.3,2.4)$.`, 0.25, 1e-9, () => { const f = (x, y) => x * x + y * y; return f(1.3, 2.4) - (f(1, 2) + 2 * 0.3 + 4 * 0.4); }, 'The error is 0.09 + 0.16.'),
        part(S`Divide that error by the distance to $(1,2)$.`, 0.5, 1e-9, () => 0.25 / Math.hypot(0.3, 0.4), 'The ratio equals the distance itself, so it tends to 0: f is differentiable.')
      ], completionMessage: 'The error is the squared distance, which is the clearest picture of a tangent plane.' }
    ],
    strategySelect: [
      ss('medium', S`You suspect that $\frac{x^2 y}{x^4+y^2}$ has no limit at the origin.`, ['Test lines only', S`Compare $y=0$ with $y=x^2$`, 'Differentiate numerator and denominator', 'Substitute the origin'], 1, 'The parabola balances the denominator terms and gives a different value.', ['Every line gives 0, so lines cannot settle it.', 'No L Hopital rule of this form exists for two variables.', 'Substitution gives $0/0$, which decides nothing.']),
      ss('medium', S`You want to prove $\frac{y^4}{x^2+y^2}\to 0$.`, ['Check several paths', 'Show both partials exist', S`Bound it by $y^2$`, 'Plug in small numbers'], 2, S`Since $\frac{y^2}{x^2+y^2}\le1$, the size is at most $y^2 \to 0$.`, ['Finitely many paths cannot prove a limit.', 'Partials do not control the limit.', 'Numerical samples are evidence, not proof.']),
      ss('hard', S`A function has continuous partial derivative formulas away from the origin, and you ask whether it is differentiable at $(1,1)$.`, ['Use the definition with a limit', 'Invoke the continuous-partials condition on a disk around (1,1)', 'Compare paths into (1,1)', 'Use polar coordinates'], 1, 'A small disk around (1,1) avoids the origin, so the sufficient condition applies at once.', ['The definition works but is far more work than needed.', 'Paths can only disprove limits.', 'Polar coordinates centered at the origin do not help here.'])
    ],
    flashCards: [
      card('How do you disprove a two-variable limit?', 'Find two paths into the point that give different values.'),
      card('Do matching values on all lines prove a limit?', 'No. Curved paths can still give another value.'),
      card('What does differentiable mean?', 'The tangent plane error divided by the distance tends to 0.'),
      card('A sufficient test for differentiability', 'Partials exist near the point and are continuous at it.'),
      card('Which implies which?', 'Differentiable implies continuous and partials exist. The reverses fail.')
    ],
    verificationHabits: [
      habit('Domain', 'Confirm that each test path stays in the domain and reaches the point.'),
      habit('Special value', 'Try both axes and a diagonal before attempting a proof.'),
      habit('Failure condition', 'A polar bound counts only if it is independent of the angle.'),
      habit('Order of magnitude', 'Compare the degrees of numerator and denominator to guess the answer first.')
    ],
    counterexamples: [
      counter('If both partial derivatives exist at a point, the function is continuous there.', S`$\frac{xy}{x^2+y^2}$ with value $0$ at the origin has partials $0$, but equals $\frac12$ all along $y=x$.`, 'Partials inspect only two lines. Continuity concerns every approach.'),
      counter('A continuous function with partial derivatives is differentiable.', S`$\sqrt{|xy|}$ at the origin has both partials $0$, and the plane error over distance equals $\frac{1}{\sqrt2}$ on $y=x$.`, 'The error must be small in every direction. Continuous partials would have guaranteed it.')
    ]
  }, { after: 'vectors' });

  /* ---------- Constrained optimization ---------- */
  window.DeepenContent.addTopic('calculus-3', {
    id: 'constrained-optimization',
    title: 'Constrained Optimization & Lagrange Multipliers',
    description: 'Finding largest and smallest values on closed regions and curves, and reading what the multiplier says.',
    intuitionLab: false,
    foundationRefs: [
      ref('calculus-3', 'partial-derivatives', 'Gradients and critical points are the working tools.'),
      ref('calculus-3', 'limits-several-variables', 'Continuity is the hypothesis that guarantees a maximum exists.'),
      ref('calculus1', 'derivative-applications', 'The closed-interval method is the one-variable version.')
    ],
    prereqRecap: [
      { term: 'Gradient', definition: S`$\nabla f=\langle f_x,f_y\rangle$ points toward fastest increase and is perpendicular to level curves.` },
      { term: 'Critical point', definition: 'An interior point where the gradient is zero or does not exist.' },
      { term: 'Level curve', definition: S`The set of points where $g(x,y)=c$.` }
    ],
    hook: puzzle('Constrained maximum on a circular fence', S`Suppose elevation is $f(x,y)=x+y$ and motion is restricted to the circular fence $x^2+y^2=8$. At the highest point on the fence, $\nabla f = \langle 1,1\rangle$ is nonzero, so the surface still rises outward while every tangent step along the fence produces zero first-order change in height.`),
    whyExists: { html: S`<p><strong>Purpose.</strong> Optimization problems in economics, engineering, and physics typically include equality or inequality constraints such as fixed budgets or material bounds. Constrained optima often occur on the boundary where $\nabla f \neq 0$, so the unconstrained test $\nabla f = 0$ does not identify them.</p><p>The method of Lagrange multipliers locates constrained candidates directly, and the multiplier $\lambda$ equals the rate of change of the optimal value with respect to the constraint constant.</p>` },
    concept: { html: S`
      <h4>First make sure a best value exists</h4>
      <p>The extreme value theorem says a continuous function on a closed and bounded set attains a maximum and a minimum. Closed means the set keeps its boundary. Bounded means it fits inside some disk. Drop either condition and the promise is gone: $f=x$ has no maximum on the open disk, and $x+y$ has none on the whole plane.</p>
      <h4>Closed regions: interior, then boundary</h4>
      <p>An extreme value in the interior must occur at a critical point. Any other extreme lies on the boundary. So list the interior critical points, find the candidates on each boundary piece including corners, and compare all the values. You do not need a second derivative test, because you compare numbers.</p>
      <h4>Why the gradients line up</h4>
      <p>Suppose you move along the curve $g(x,y)=c$. The rate of change of $f$ is $\nabla f\cdot\mathbf T$, where $\mathbf T$ is the tangent direction. At a highest or lowest point on the curve this rate is zero, so $\nabla f$ is perpendicular to the curve. The gradient $\nabla g$ is perpendicular to the curve too. In the plane two vectors perpendicular to the same direction are parallel: $\nabla f=\lambda\nabla g$.</p>
      <h4>The method and its hypotheses</h4>
      <p>Let $f$ and $g$ have continuous partials, and let $f$ restricted to $g=c$ have a local extremum at a point where $\nabla g \ne 0$. Then some number $\lambda$ satisfies $\nabla f=\lambda\nabla g$ there. Solve that together with $g=c$. The solutions are candidates only. Check separately any points of the curve where $\nabla g=0$, and any endpoints.</p>
      <h4>Solving the fence example</h4>
      <p>$\nabla f=\langle1,1\rangle$ and $\nabla g=\langle2x,2y\rangle$. From $1=2\lambda x=2\lambda y$ we get $x=y$. The fence gives $x=y=\pm2$. The values are $4$ and $-4$. The circle is closed and bounded, so these are the maximum and the minimum.</p>
      <h4>What the multiplier means</h4>
      <p>Let $M(c)$ be the best value on $g=c$. When the best point moves smoothly with $c$, the chain of rates gives $\frac{dM}{dc}=\lambda$. On the fence, $M(c)=\sqrt{2c}$, so $M'(8)=\frac14$, and indeed $\lambda=\frac{1}{2x}=\frac14$. In economics this is the value of one more unit of budget.</p>
      <h4>When the set runs off to infinity</h4>
      <p>A line or a parabola is not bounded, so no theorem promises an extreme value. Argue from the behavior far away. On the line $x+y=10$, the sum $x^2+y^2$ grows without bound in both directions, so its single candidate is a minimum. The product $xy$ falls without bound in both directions, so its single candidate is a maximum. State that argument. A candidate alone never says which kind it is.</p>` },
    definition: { html: S`<p><strong>Lagrange condition.</strong> At a local extremum of $f$ on the curve $g=c$, with $f,g$ continuously differentiable and $\nabla g\ne0$, there is $\lambda$ with $\nabla f=\lambda\nabla g$.</p>` },
    formalDefinitions: [
      def('Extreme value theorem', '', S`If $f$ is continuous on a nonempty closed and bounded set $D$ in the plane, then $f$ attains a maximum and a minimum on $D$.`),
      def('Interior critical point rule', S`$\nabla f=0$`, S`If $f$ has a local extremum at an interior point and both partials exist there, then both partials are $0$.`),
      def('Lagrange multiplier theorem', S`$\nabla f=\lambda\nabla g$`, S`Let $f,g$ have continuous partials near $P$, $g(P)=c$, $\nabla g(P)\ne0$, and let $P$ be a local extremum of $f$ on $g=c$. Then $\nabla f(P)=\lambda\nabla g(P)$ for some $\lambda$.`),
      def('Multiplier as sensitivity', S`$M'(c)=\lambda$`, S`If the optimal point $\mathbf x(c)$ and its multiplier exist, $\mathbf x(c)$ is differentiable, $f$ is differentiable there, and $\nabla g\ne0$, then $M(c)=f(\mathbf x(c))$ has $M'(c)=\lambda(c)$.`)
    ],
    examples: [
      { title: 'Extrema on a closed disk', problem: S`Find the largest and smallest values of $f=x^2+2y^2-2x$ on $x^2+y^2\le 4$.`, steps: [
        step('Existence', 'f is a polynomial and the disk is closed and bounded.', 'So both extrema exist and we only have to find them.'),
        step('Interior', S`$f_x=2x-2=0$ and $f_y=4y=0$ give $(1,0)$ with $f=-1$.`, 'The point lies inside the disk.'),
        step('Boundary', S`Put $y^2=4-x^2$: $h(x)=8-2x-x^2$ on $[-2,2]$.`, 'Substitution turns the circle into an interval.'),
        step('Endpoints and critical point', S`$h'(x)=-2-2x=0$ gives $x=-1$, $h=9$. Ends: $h(-2)=8$, $h(2)=0$.`, 'Endpoints of the substituted interval must be checked.'),
        step('Compare', 'Maximum 9, minimum -1.', 'Comparing all candidates settles it.')
      ] },
      { title: 'A box of fixed surface', problem: S`A rectangular box with a lid has surface area $54$. Find the largest volume.`, steps: [
        step('Model', S`Maximize $V=xyz$ subject to $g=2(xy+yz+zx)=54$ with $x,y,z > 0$.`, 'The positive octant is not closed, so existence needs an argument: a very long side forces the volume toward 0.'),
        step('Gradients', S`$yz=2\lambda(y+z)$, $xz=2\lambda(x+z)$, $xy=2\lambda(x+y)$.`, 'Three equations from the Lagrange condition.'),
        step('Use symmetry', S`Multiply by $x,y,z$ and subtract pairs: $2\lambda z(x-y)=0$, so $x=y=z$.`, S`$\lambda\ne0$ because $V > 0$.`),
        step('Solve', S`$6x^2=54$ gives $x=3$ and $V=27$.`, 'The only candidate is the maximum.')
      ] }
    ],
    background: { title: 'Where this shows up', content: '<p>Lagrange multipliers appear in least-cost engineering design, portfolio allocation, maximum-entropy models in statistical physics, and constrained estimation in statistics. In each setting, the multiplier measures the marginal sensitivity of the optimal objective value to a change in the constraint constant.</p>' },
    stuckGuide: stuck('Optimization strategy', [
      'Write the objective and the constraint as two separate formulas.',
      'Ask whether the feasible set is closed and bounded.',
      'For a region, find interior critical points first.',
      S`On a curve, solve $\nabla f=\lambda\nabla g$ with $g=c$. Also check $\nabla g=0$ and endpoints.`,
      'Compare values of f at every candidate.'
    ]),
    selfStudyGuide: guide('Method notes', 'Candidates come from equations. The decision comes from comparison.',
      'Identify the objective, the constraint, and the feasible set.',
      'Substitute when the constraint solves. Use multipliers when it does not.',
      S`If $\lambda=0$, the constraint does not bind: the point is already a critical point of $f$.`,
      'If the constraint has a cusp or the set is unbounded, the candidate list can miss the answer or no answer may exist.'),
    universityWalkthrough: walk('From fences to prices', 'Geometry first, then interpretation.',
      ['Tangency', S`At an optimum, a level curve of $f$ touches the constraint without crossing it, provided $\nabla f\ne0$. Tangent curves share a normal direction.`],
      ['Several constraints', S`With two constraints $g=c$ and $h=d$ in space, and independent gradients, $\nabla f=\lambda\nabla g+\mu\nabla h$.`],
      ['Sensitivity', S`Differentiate $g(\mathbf x(c))=c$ to get $\nabla g\cdot\mathbf x'=1$. Then $M'=\nabla f\cdot\mathbf x'=\lambda\,\nabla g\cdot\mathbf x'=\lambda$.`]),
    cliffhanger: next('calculus-3', 'multiple-integrals', 'How is a function of two or three variables integrated over a bounded region in the plane or in space?', 'Integrate over regions'),
    fadedExamples: [
      faded('medium', S`Maximize $f=xy$ on the line $x+y=10$.`, [
        given(S`The Lagrange condition is $\langle y,x\rangle=\lambda\langle1,1\rangle$, so $x=y$.`),
        blank('Value of x:', 5, 'x + x = 10.', 'Use the constraint.'),
        blank('Maximum value of xy:', 25, '5 times 5.', 'Multiply x by y.'),
        blank('Value of the multiplier:', 5, S`$\lambda=y=5$: one more unit of total adds about 5.`, S`Read $\lambda$ from the first equation.`)
      ], 'Because the line is unbounded and $xy$ decreases without bound in both directions, $25$ is the global maximum.')
    ],
    stepBuilder: [builder('medium', S`Minimize $x^2+y^2$ subject to $2x+y=5$.`, [
      S`Gradients: $\langle 2x,2y\rangle=\lambda\langle 2,1\rangle$.`,
      S`So $x=\lambda$ and $y=\lambda/2$.`,
      S`Constraint: $2\lambda+\lambda/2=5$, so $\lambda=2$.`,
      S`The point is $(2,1)$ with value $5$.`,
      'The function grows without bound along the line, so this candidate is the minimum.'
    ], 'This finds the point of a line closest to the origin.')],
    exercises: [
      mc('easy', 'Which set guarantees that every continuous function on it has a maximum?', ['The open unit disk', 'The closed unit square', 'The whole plane', 'The half plane x ≥ 0'], 1, 'Look for closed and bounded.', 'The square keeps its edges and fits inside a disk.', ['The open disk omits its boundary.', 'The plane is unbounded.', 'The half plane is closed but unbounded.']),
      mc('easy', S`At a constrained maximum with $\nabla g\ne0$ and smooth data, which holds?`, [S`$\nabla f=0$`, S`$\nabla f\cdot\nabla g=0$`, S`$\nabla f=\lambda\nabla g$`, S`$f=g$`], 2, 'Both gradients are normal to the constraint curve.', 'The two normals are parallel.', ['That is the unconstrained condition.', 'Perpendicular gradients would make f change fastest along the curve.', 'The values of f and g need not agree.']),
      mc('medium', S`On the curve $y^2=x^3$, minimize $f=x$. The minimum is at $(0,0)$. Why does the multiplier equation miss it?`, ['f is not differentiable there', S`$\nabla g=0$ at that point`, 'The curve is not continuous', 'The multiplier would be zero'], 1, S`Compute the gradient of $g=y^2-x^3$.`, S`$\nabla g=\langle -3x^2,2y\rangle$ vanishes at the origin while $\nabla f=\langle1,0\rangle$, so no $\lambda$ works.`, ['f = x is differentiable everywhere.', 'The curve is unbroken; it has a cusp.', 'A zero multiplier would force the gradient of f to vanish, and it does not.']),
      mc('medium', S`A student finds the single candidate $(1,1)$ for $f=x^2+y^2$ on $xy=1$ with $x > 0$, and calls it a maximum. What is wrong?`, ['The multiplier equation was not needed', 'It is a minimum: f grows without bound along the curve', 'There are no extrema', 'The candidate is not on the curve'], 1, 'Try x = 10.', 'Far along the curve f is huge, so the candidate is the smallest value and no maximum exists.', ['Needing the equation or not does not settle max against min.', 'A minimum does exist, with value 2.', 'The product 1 times 1 equals 1.']),
      mc('hard', S`A maximum profit under budget $c$ is $M(c)$, with $\lambda=3$ at $c=200$. What is the best reading?`, ['Profit equals three times the budget', 'One extra unit of budget raises maximum profit by about 3', 'Three constraints are active', 'The budget should be 3'], 1, 'The multiplier is a derivative.', S`$M'(200)=3$, a local rate.`, ['The multiplier is a rate, not a ratio of totals.', 'There is one constraint here.', 'The multiplier is not a budget level.']),
      mc('hard', S`The level curve of $f$ through $P$ crosses the constraint curve at a nonzero angle, where $\nabla f$ and $\nabla g$ are nonzero. What follows?`, [S`$P$ is a constrained maximum`, S`$P$ is a constrained minimum`, S`$P$ is not a constrained extremum`, S`$\lambda=0$ at $P$`], 2, 'Crossing means f changes as you move along the curve.', 'You can step one way to increase f and the other way to decrease it.', ['A maximum requires tangency here.', 'A minimum requires tangency here.', 'No multiplier exists because the gradients are not parallel.'])
    ],
    freeResponse: [
      fr('easy', S`Find the maximum of $f=3x-2y$ on the rectangle $0\le x\le2$, $0\le y\le5$.`, 6, 1e-6, () => maxOn(x => maxOn(y => 3 * x - 2 * y, 0, 5, 100), 0, 2, 100), S`$\nabla f=\langle3,-2\rangle$ is never zero, and $f$ has constant slope along each edge. So the maximum is at a corner: $f(2,0)=6$.`, 'The gradient is never zero, so look at the edges.'),
      fr('easy', S`A differentiable function on a closed square has one interior critical point, with value $3$. The critical points along its edges have values $7$, $-1$, and $4$. The corners have values $2$, $5$, $-6$, and $0$. Find the maximum minus the minimum.`, 13, 0, () => Math.max(3, 7, -1, 4, 2, 5, -6, 0) - Math.min(3, 7, -1, 4, 2, 5, -6, 0), 'The largest candidate is 7, on an edge. The smallest is -6, at a corner. The difference is 13.', 'Put all the candidates in one list.'),
      fr('medium', S`Find the maximum of $f=xy$ on $x^2+4y^2=8$.`, 2, 1e-6, () => maxOn(t => Math.sqrt(8) * Math.cos(t) * Math.sqrt(2) * Math.sin(t), 0, 2 * Math.PI), S`$y=2\lambda x$ and $x=8\lambda y$ give $x^2=4y^2=4$, so $xy=2$.`, 'Multiply the first equation by x and the second by y.'),
      fr('medium', S`A rectangle has one side along a river and uses $100$ m of fence for the other three sides. What is the largest area in square meters?`, 1250, 1e-4, () => maxOn(x => x * (100 - 2 * x), 0, 50), 'With two sides x and one side 100 - 2x the best is x = 25.', 'Model: area = x(100 - 2x) on [0, 50].'),
      fr('medium', S`Find the minimum of $f=x^2+y^2-4y$ on the disk $x^2+y^2\le 9$.`, -4, 1e-4, () => { const f = (x, y) => x * x + y * y - 4 * y; return -maxOn(y => -f(0, y), -3, 3); }, 'The interior critical point (0,2) lies in the disk with value -4.', 'Solve grad f = 0 first.'),
      fr('medium', S`Find the maximum of $f=x^2+y^2-4y$ on $x^2+y^2\le 9$.`, 21, 1e-4, () => maxOn(t => 9 - 12 * Math.sin(t), 0, 2 * Math.PI), 'On the circle f = 9 - 4y, largest at y = -3.', 'On the boundary replace $x^2 + y^2$ by 9.'),
      fr('medium', S`Maximize $f=xy$ on the triangle with $x\ge0$, $y\ge0$, $x+2y\le 8$.`, 8, 1e-4, () => maxOn(y => (8 - 2 * y) * y, 0, 4), 'The slanted edge gives (8 - 2y)y, largest at y = 2.', 'The only critical point of xy is (0,0), so look along the edges.'),
      fr('hard', S`A closed cylinder holds $V=54\pi$ cubic centimeters. Find the radius in cm that minimizes its surface area.`, 3, 1e-4, () => solve(r => diff(x => 2 * Math.PI * x * x + 2 * 54 * Math.PI / x, r), 1, 8), S`$S=2\pi r^2+108\pi/r$, so $S'=0$ gives $r^3=27$. The height is $6$, equal to the diameter.`, 'Eliminate the height with the volume.'),
      fr('hard', S`For $f=x+y$ on $x^2+y^2=c$ with $c > 0$, find $dM/dc$ at $c=2$, where $M$ is the maximum.`, 0.5, 1e-6, () => diff(c => maxOn(t => Math.sqrt(c) * (Math.cos(t) + Math.sin(t)), 0, 2 * Math.PI, 20000), 2, 1e-3), S`$M=\sqrt{2c}$, so $M'=1/\sqrt{2c}=0.5$. This equals $\lambda=1/(2x)$ at $x=1$.`, 'Find M(c) first.'),
      fr('medium', S`Utility is $U=xy$ with budget $2x+5y=100$. Find the multiplier $\lambda$ at the best choice.`, 5, 1e-6, () => diff(m => maxOn(x => x * (m - 2 * x) / 5, 0, m / 2, 20000), 100, 0.5), S`$y=2\lambda$, $x=5\lambda$, so $20\lambda=100$. Each extra unit of budget adds about 5 units of utility.`, 'Write two gradient equations and the budget.'),
      fr('hard', S`Find the distance from the origin to the surface $z^2=xy+4$. Enter the minimum distance.`, 2, 1e-4, () => { let best = Infinity; for (let i = -200; i <= 200; i++) for (let j = -200; j <= 200; j++) { const x = i / 100, y = j / 100; best = Math.min(best, x * x + y * y + x * y + 4); } return Math.sqrt(best); }, S`Minimize $x^2+y^2+xy+4$. The form $x^2+xy+y^2$ is never negative, so the minimum is $4$ at $x=y=0$.`, 'Substitute z squared into the squared distance.'),
      fr('hard', S`Find the maximum of $x+2y+2z$ on the sphere $x^2+y^2+z^2=9$.`, 9, 1e-4, () => 3 * Math.hypot(1, 2, 2), S`$\nabla f=\lambda\nabla g$ puts the point along $\langle1,2,2\rangle$: $(1,2,2)$, giving $9$.`, 'The maximizing point is parallel to the coefficient vector.')
    ],
    multiPart: [
      { difficulty: 'hard', question: S`Find the extrema of $f=x^2-y^2$ on the disk $x^2+y^2\le 4$.`, parts: [
        part('Value of f at the interior critical point:', 0, 1e-9, () => 0 * 0 - 0 * 0, 'The only critical point is the origin, a saddle.'),
        part('Maximum of f on the disk:', 4, 1e-6, () => maxOn(t => 4 * Math.cos(2 * t), 0, 2 * Math.PI), 'On the circle f = 4 cos 2t.'),
        part('Minimum of f on the disk:', -4, 1e-6, () => -maxOn(t => -4 * Math.cos(2 * t), 0, 2 * Math.PI), 'Reached at (0, ±2).'),
        part(S`Check: at $(2,0)$, find $\lambda$ with $g=x^2+y^2$.`, 1, 1e-9, () => 4 / 4, 'grad f = (4,0) and grad g = (4,0).')
      ], completionMessage: 'The saddle inside never wins; both extrema sit on the boundary.' },
      { difficulty: 'medium', question: S`Maximize $f=xy$ subject to $x+y=c$.`, parts: [
        part('Maximum value when c = 12:', 36, 1e-6, () => maxOn(x => x * (12 - x), 0, 12), 'x = y = 6.'),
        part('Multiplier when c = 12:', 6, 1e-9, () => 12 / 2, '$\\lambda = y = c/2$.'),
        part('Estimate the maximum at c = 12.1 with the multiplier:', 36.6, 1e-9, () => 36 + 6 * 0.1, 'M(c + h) ≈ M(c) + λh.'),
        part('Check: exact maximum at c = 12.1:', 36.6025, 1e-6, () => (12.1 / 2) ** 2, 'The error 0.0025 is the square of half the step.')
      ], completionMessage: 'The multiplier predicts the change to first order.' }
    ],
    strategySelect: [
      ss('medium', S`Maximize $f=x^2 y$ on $x+y=3$ with $x,y\ge0$.`, ['Substitute y = 3 - x and use the closed interval method', 'Apply only the second derivative test in two variables', S`Set $\nabla f=0$`, 'Conclude there is no maximum'], 0, 'The constraint solves and the interval keeps its endpoints.', ['The two-variable test ignores the constraint.', 'That looks for unconstrained critical points.', 'The segment is closed and bounded, so a maximum exists.']),
      ss('medium', S`Extremize $f=x+y$ on $x^4+y^4+xy=10$, which you cannot solve for $y$ by hand.`, ['Substitute', 'Lagrange multipliers', 'Set both partials of f to zero', 'Use polar area'], 1, 'Multipliers never require solving the constraint for a variable.', ['No clean substitution exists.', 'The partials of f are never zero.', 'Area is not being asked.']),
      ss('hard', S`Find extrema of a smooth $f$ on a closed square.`, ['Only Lagrange multipliers on each edge', 'Interior critical points, then each edge, then the four corners', 'Only interior critical points', 'Only the corners'], 1, 'Every possible location must be listed.', ['That misses the interior and the corners.', 'Extrema often sit on the boundary.', 'Edges and the interior can beat the corners.'])
    ],
    flashCards: [
      card('State the extreme value theorem.', 'A continuous function on a nonempty closed bounded set attains a maximum and a minimum.'),
      card('Lagrange condition and its key hypothesis', S`$\nabla f=\lambda\nabla g$, provided $\nabla g\ne0$ at the point.`),
      card('What does the multiplier measure?', 'The rate of change of the best value as the constraint level moves.'),
      card('What is the candidate list on a closed region?', 'Interior critical points, boundary candidates, and corners.'),
      card('Why can candidates be neither max nor min?', 'The condition is necessary, not sufficient.')
    ],
    verificationHabits: [
      habit('Domain', 'Confirm every candidate satisfies the constraint and any positivity conditions.'),
      habit('Failure condition', S`Look for points where $\nabla g=0$ and for endpoints.`),
      habit('Symmetry', 'If the problem treats variables alike, expect symmetric candidates, and also check for asymmetric ones.'),
      habit('Order of magnitude', 'Test one other feasible point. It must not beat your answer.')
    ],
    counterexamples: [
      counter('Every continuous function on a bounded region has a maximum.', S`$f=x$ on the open disk $x^2+y^2 < 1$ gets arbitrarily close to $1$ and never reaches it.`, 'The region must also be closed.'),
      counter('A constrained extremum always satisfies the multiplier equation.', S`$f=x$ on $y^2=x^3$ has its minimum at $(0,0)$, where $\nabla g=0$ and $\nabla f=\langle1,0\rangle$.`, S`The theorem needs $\nabla g\ne0$.`)
    ]
  }, { after: 'partial-derivatives' });

  /* ---------- Multivariable chain rule ---------- */
  window.DeepenContent.addTopic('calculus3', {
    id: 'multivariable-chain-rule',
    title: 'The Multivariable Chain Rule',
    description: 'Following every route from an input to an output, then using the same idea for implicit derivatives and directional rates.',
    intuitionLab: false,
    foundationRefs: [
      ref('calculus3', 'partial-derivatives', 'Partial derivatives and the gradient are the ingredients.'),
      ref('calculus1', 'derivatives-rules', 'The one-variable chain rule is the single-route case.'),
      ref('calculus-3', 'limits-several-variables', 'Differentiability is the hypothesis that makes the rule true.')
    ],
    prereqRecap: [
      { term: 'One-variable chain rule', definition: S`$\frac{dy}{dt}=\frac{dy}{du}\frac{du}{dt}$.` },
      { term: 'Gradient', definition: S`$\nabla f=\langle f_x,f_y\rangle$.` },
      { term: 'Unit vector', definition: 'A vector of length 1, used to name a direction.' }
    ],
    hook: puzzle('Puzzle: A Changing Cylinder', S`A can has radius $3$ cm, growing at $0.1$ cm per second, and height $10$ cm, shrinking at $0.2$ cm per second. Is its volume $V=\pi r^2h$ rising or falling right now?`),
    whyExists: { html: S`<p><strong>Purpose.</strong> Quantities rarely depend on time or on a control directly. Temperature depends on position, position depends on time. The chain rule combines these layers into one rate.</p><p>The same rule gives slopes of curves you cannot solve, rates in any direction, and the gradient updates that train models.</p>` },
    concept: { html: S`
      <h4>Draw the dependency tree</h4>
      <p>Write the output at the top, the variables it uses directly below it, and the free inputs at the bottom. For $z=f(x,y)$ with $x=x(t)$ and $y=y(t)$ the tree has two routes from $z$ to $t$. Each route multiplies the rates along its edges. The answer adds the routes:</p>
      $$\frac{dz}{dt}=f_x\,\frac{dx}{dt}+f_y\,\frac{dy}{dt}.$$
      <p>For the can, $V_r=2\pi rh=60\pi$ and $V_h=\pi r^2=9\pi$. So $V'=60\pi(0.1)+9\pi(-0.2)=4.2\pi$. The volume is rising.</p>
      <h4>Why the routes add</h4>
      <p>A differentiable $f$ changes by $\Delta z=f_x\Delta x+f_y\Delta y$ plus an error that is small compared with the step. Divide by $\Delta t$ and let $\Delta t\to0$. The error term vanishes, and two products remain. Without differentiability this argument breaks, even when both partials exist.</p>
      <h4>Several inputs</h4>
      <p>If $x$ and $y$ depend on $s$ and $t$, then $z_s=f_x x_s+f_y y_s$, and similarly for $t$. Count one term for each route that ends at the input you differentiate. Mind the notation: $f_x$ holds $y$ fixed, while $z_s$ holds $t$ fixed.</p>
      <h4>Implicit differentiation</h4>
      <p>Suppose $F(x,y)=0$ defines $y$ as a function of $x$. Differentiate both sides with respect to $x$: $F_x+F_y\,y'=0$. If $F_y\ne0$ then $y'=-F_x/F_y$. The implicit function theorem says that with continuous partials and $F_y\ne0$ at a point of the curve, such a function $y(x)$ exists near that point. For $x^2+y^2=25$ at $(3,4)$, $y'=-6/8=-\frac34$.</p>
      <h4>Directional derivatives</h4>
      <p>Walk from a point along a unit vector $\mathbf u=\langle u_1,u_2\rangle$: $x=a+su_1$ and $y=b+su_2$. The chain rule gives $\frac{df}{ds}=f_xu_1+f_yu_2=\nabla f\cdot\mathbf u$. The largest value is $|\nabla f|$, along the gradient. Where $\nabla f\ne\mathbf 0$, a zero value means you are moving tangent to a level curve.</p>
      <p>The vector must have length $1$. Using $\langle3,4\rangle$ without dividing by $5$ makes the answer five times too large, because you would be walking five units per unit of $s$.</p>
      <h4>Check by substitution</h4>
      <p>When the inside functions are simple, substitute them first and differentiate the resulting one-variable function. Both routes must agree. Take $z=xy$ with $x=t^2$ and $y=3t$. The tree gives $z'=y(2t)+x(3)=6t^2+3t^2=9t^2$. Substituting gives $z=3t^3$, whose derivative is also $9t^2$. The tree wins when the outer function is known only through measured slopes, as with a sensor reading or a table of partials, because then there is nothing to substitute.</p>` },
    definition: { html: S`<p>If $f$ is differentiable at $(x(t),y(t))$ and $x,y$ are differentiable at $t$, then $\frac{d}{dt}f(x(t),y(t))=\nabla f\cdot\langle x'(t),y'(t)\rangle$.</p>` },
    formalDefinitions: [
      def('Chain rule, one parameter', S`$z'=f_x x'+f_y y'$`, S`Requires $f$ differentiable at $(x(t),y(t))$ and $x,y$ differentiable at $t$.`),
      def('Chain rule, two parameters', S`$z_s=f_x x_s+f_y y_s$`, S`Requires $f$ differentiable at the point and the partials of $x,y$ with respect to $s$ and $t$ to exist and be continuous near the parameter point.`),
      def('Implicit derivative', S`$y'=-F_x/F_y$`, S`Requires $F$ with continuous partials near $(a,b)$, $F(a,b)=0$, and $F_y(a,b)\ne0$.`),
      def('Directional derivative', S`$D_{\mathbf u}f=\nabla f\cdot\mathbf u$`, S`Requires $f$ differentiable at the point and $|\mathbf u|=1$.`)
    ],
    examples: [
      { title: 'Temperature along a path', problem: S`A plate has $T=x^2y$. A bug moves with $x=2t$, $y=t^2+1$. Find $T'(1)$.`, steps: [
        step('Tree', 'T depends on x and y, which both depend on t.', 'Two routes means two terms.'),
        step('Partials at t = 1', S`Point $(2,2)$: $T_x=2xy=8$, $T_y=x^2=4$.`, 'Partials are evaluated where the bug is.'),
        step('Rates', S`$x'=2$, $y'=2t=2$.`, 'Differentiate each path component.'),
        step('Combine', S`$T'=8(2)+4(2)=24$.`, 'Add the routes.'),
        step('Check', S`$T=4t^2(t^2+1)=4t^4+4t^2$, so $T'(1)=24$.`, 'Substituting first confirms the result.')
      ] },
      { title: 'Slope of a curve you cannot solve', problem: S`Find the slope of $x^3+y^3=6xy$ at $(3,3)$.`, steps: [
        step('Define F', S`$F=x^3+y^3-6xy$, and $F(3,3)=27+27-54=0$.`, 'Confirm the point is on the curve.'),
        step('Partials', S`$F_x=3x^2-6y=9$ and $F_y=3y^2-6x=9$.`, S`$F_y\ne0$, so y is a function of x nearby.`),
        step('Slope', S`$y'=-9/9=-1$.`, 'Symmetry in x and y predicts this slope.')
      ] }
    ],
    background: { title: 'Where this shows up', content: '<p>Training a neural network applies this rule across a very large dependency graph. Thermodynamics uses it to change which variables are held fixed, which is why the subscript on a partial derivative matters there.</p>' },
    stuckGuide: stuck('Chain rule strategy', [
      'Draw the tree before writing any formula.',
      'Write one product for each route to your input.',
      'Evaluate partials at the current point, not at the parameter value.',
      S`For implicit slopes, check $F_y\ne0$.`,
      'Normalize the direction vector before a directional derivative.'
    ]),
    selfStudyGuide: guide('Method notes', 'The tree does the bookkeeping.',
      'Name which variable is independent and which are intermediate.',
      'Sum over routes, multiplying along each route.',
      'With a single route the rule reduces to the one-variable chain rule.',
      S`If $f$ is not differentiable, the formula can fail. For $f=\frac{x^2y}{x^2+y^2}$, $x=y=t$, the true derivative is $\frac12$ while the formula gives $0$.`),
    universityWalkthrough: walk('One rule, three uses', 'Time rates, hidden functions, and directions.',
      ['Linear approximation', 'Differentiability replaces f by a linear map near the point. Composing linear maps multiplies and adds the rates.'],
      ['Matrix form', S`For maps between spaces, the derivative is a matrix and the chain rule is matrix multiplication: $D(f\circ g)=Df\,Dg$.`],
      ['Level curves', S`Differentiating $f(\mathbf r(t))=c$ gives $\nabla f\cdot\mathbf r'=0$. The gradient is perpendicular to level curves.`]),
    cliffhanger: next('calculus3', 'multiple-integrals', 'Rates break a change into pieces. What does it take to add small pieces over a whole region?', 'Add over regions'),
    fadedExamples: [
      faded('medium', S`Let $z=xy$, $x=s+t$, $y=s-t$. Find $z_s$ at $(s,t)=(3,1)$.`, [
        given(S`The routes give $z_s=z_x x_s+z_y y_s=y(1)+x(1)$.`),
        blank('Value of x:', 4, '3 + 1 = 4.', 'x = s + t.'),
        blank('Value of y:', 2, '3 - 1 = 2.', 'y = s - t.'),
        blank('Value of $z_s$:', 6, '2 + 4 = 6.', 'Add y and x.')
      ], 'Check: $z = s^2 - t^2$, so $z_s = 2s = 6$.')
    ],
    stepBuilder: [builder('medium', S`Find $dy/dx$ for $y^2+xy=6$ at $(1,2)$.`, [
      S`Set $F=y^2+xy-6$ and confirm $F(1,2)=0$.`,
      S`$F_x=y=2$.`,
      S`$F_y=2y+x=5$.`,
      S`Since $F_y\ne0$, $y'=-F_x/F_y=-\frac25$.`
    ], 'The same steps work at any point of a level curve where the y partial is not zero.')],
    exercises: [
      mc('easy', S`For $w=f(x,y,z)$ with $x,y,z$ all functions of $t$, how many terms does $dw/dt$ have?`, ['1', '2', '3', '6'], 2, 'Count routes.', 'One route through each of x, y, z.', ['One term would ignore two dependencies.', 'There are three intermediate variables.', 'Six would count edges, not routes.']),
      mc('easy', S`At a point, $\nabla f=\langle3,4\rangle$. The greatest directional derivative is`, ['3', '4', '5', '7'], 2, 'Use the length of the gradient.', S`$|\nabla f|=5$.`, ['That is the rate along x only.', 'That is the rate along y only.', 'Adding components is not a length.']),
      mc('medium', S`A student computes $D_{\mathbf u}f$ with $\mathbf u=\langle1,1\rangle$ and gets $14$. What is the correct value?`, [S`$14$`, S`$7$`, S`$14/\sqrt2$`, S`$14\sqrt2$`], 2, 'What is the length of u?', S`Divide by $|\mathbf u|=\sqrt2$.`, ['The vector was not normalized.', 'Halving divides by the sum of components, not the length.', 'Multiplying goes the wrong way.']),
      mc('medium', S`For $F(x,y)=x^2+y^2-25=0$, at which point does the theorem fail to give $y$ as a function of $x$?`, [S`$(3,4)$`, S`$(5,0)$`, S`$(0,5)$`, S`$(-3,-4)$`], 1, S`Find where $F_y=0$.`, S`$F_y=2y=0$ at $(5,0)$, where the circle is vertical and has two y values for nearby x.`, ['$F_y = 8$ there.', '$F_y = 10$ there.', '$F_y = -8$ there.']),
      mc('hard', S`$z=f(x,y)$ with $x=r\cos\theta$, $y=r\sin\theta$. Which is $\partial z/\partial\theta$?`, [S`$f_x\cos\theta+f_y\sin\theta$`, S`$-f_x r\sin\theta+f_y r\cos\theta$`, S`$f_x r\sin\theta+f_y r\cos\theta$`, S`$-f_x\sin\theta+f_y\cos\theta$`], 1, S`Differentiate $x$ and $y$ with respect to $\theta$.`, S`$x_\theta=-r\sin\theta$ and $y_\theta=r\cos\theta$.`, ['That is the derivative with respect to r.', 'The derivative of cosine is negative sine.', 'The factor r is missing.']),
      mc('hard', S`Both partials of $f$ exist at the origin, $\nabla f(0,0)=\mathbf 0$, and $f(t,t)=t/2$. What does this show?`, [S`The chain rule gives $1/2$`, S`$f$ is not differentiable at the origin`, S`$f$ has a maximum there`, S`The path is not differentiable`], 1, 'Compare the formula with the true derivative.', S`The formula predicts $0$, the true rate is $\frac12$, so a hypothesis failed: differentiability.`, ['The formula gives 0, not $1/2$.', 'The function takes both signs along the diagonal.', 'The path (t, t) is smooth.'])
    ],
    freeResponse: [
      fr('easy', S`$z=x^2+y^2$, $x=3t$, $y=4t$. Find $dz/dt$ at $t=1$.`, 50, 1e-4, () => diff(t => (3 * t) ** 2 + (4 * t) ** 2, 1), 'z = 25 t squared, so the rate is 50.', 'Use two routes.'),
      fr('easy', S`Find $dy/dx$ at $(2,1)$ for $x^2+3y^2=7$. Give a decimal to 3 places.`, -0.667, 0.001, () => diff(x => Math.sqrt((7 - x * x) / 3), 2), S`$y'=-2x/(6y)=-2/3$.`, 'Use -F_x / F_y.'),
      fr('medium', S`You press down on a cylinder of clay. Its volume stays constant. When $r=3$ cm and $h=10$ cm, the radius grows at $0.1$ cm/s. Find $h'$ in cm/s, to 3 decimals.`, -0.667, 0.001, () => diff(t => 90 / (3 + 0.1 * t) ** 2, 0), S`$0=V'=2\pi rh\,r'+\pi r^2h'$, so $h'=-\frac{2h\,r'}{r}=-\frac{2}{3}$. The height shrinks.`, S`Write $V'$ with one term for each route, then set it to zero.`),
      fr('medium', S`Find the directional derivative of $f=x^2y$ at $(1,2)$ toward the point $(4,6)$. Give a decimal to 1 place.`, 3.2, 0.001, () => diff(s => (1 + 0.6 * s) ** 2 * (2 + 0.8 * s), 0), S`$\nabla f=\langle4,1\rangle$ and $\mathbf u=\langle0.6,0.8\rangle$, so the value is $3.2$.`, 'Normalize the displacement.'),
      fr('medium', S`A rectangle's length is $8$ m and grows at $2$ m/s. Its width is $5$ m and shrinks at $1$ m/s. How fast is the area changing in square meters per second?`, 2, 1e-4, () => diff(t => (8 + 2 * t) * (5 - t), 0), '5(2) + 8(-1) = 2.', 'Model A = LW.'),
      fr('medium', S`$z=e^{x}y$ with $x=st$ and $y=s+t$. Find $\partial z/\partial t$ at $(s,t)=(2,0)$.`, 5, 1e-4, () => diff(t => Math.exp(2 * t) * (2 + t), 0), S`$z_t=e^xy\,s+e^x(1)=2\cdot2+1=5$.`, 'Compute x, y at the point first.'),
      fr('medium', S`A table gives at $P=(2,5)$: $f_x=3$, $f_y=-2$. A path has $x(1)=2$, $y(1)=5$, $x'(1)=4$, $y'(1)=1$. Find $\frac{d}{dt}f$ at $t=1$.`, 10, 0, () => [[3, 4], [-2, 1]].reduce((s, [p, r]) => s + p * r, 0), '3(4) + (-2)(1) = 10.', 'Match each partial with its rate.'),
      fr('hard', S`Gas obeys $PV=8T$ (in consistent units). At $T=300$ and $V=2$, $T$ rises at $3$ per second and $V$ rises at $0.01$ per second. Find $dP/dt$.`, 6, 1e-4, () => diff(t => 8 * (300 + 3 * t) / (2 + 0.01 * t), 0), S`$P_T=8/V=4$ and $P_V=-8T/V^2=-600$. So $P'=4(3)-600(0.01)=6$.`, 'Treat P as a function of T and V.'),
      fr('hard', S`Find $\partial z/\partial x$ at $(1,1,1)$ for the surface $x^3+y^3+z^3+xyz=4$, where $z$ depends on $x$ and $y$.`, -1, 1e-4, () => diff(x => solve(z => x ** 3 + 1 + z ** 3 + x * z - 4, 0, 2), 1), S`$z_x=-F_x/F_z=-(3+1)/(3+1)=-1$.`, 'Differentiate holding y fixed.'),
      fr('hard', S`For $f=x^2+4y^2$ at $(2,1)$, find the smallest directional derivative, to 2 decimals.`, -8.94, 0.01, () => -maxOn(a => -(4 * Math.cos(a) + 8 * Math.sin(a)), 0, 2 * Math.PI), S`$\nabla f=\langle4,8\rangle$, so the minimum is $-\sqrt{80}\approx-8.94$.`, 'It points opposite the gradient.'),
      fr('hard', S`If $z=f(x-y)$ and $f'(2)=7$, find $z_x+z_y$ at $(5,3)$.`, 0, 1e-6, () => { const f = u => 7 * u + (u - 2) ** 3; return diff(x => f(x - 3), 5) + diff(y => f(5 - y), 3); }, S`$z_x=f'$ and $z_y=-f'$, so the sum is $0$ for every differentiable $f$.`, 'Let u = x - y.'),
      { difficulty: 'medium', question: 'At a point of the plane, $f_x = 3$ and $f_y = 7$. In polar coordinates $x = r\\cos\\theta$ and $y = r\\sin\\theta$, and at this point $\\cos\\theta = 0.6$ and $\\sin\\theta = 0.8$. What is $\\frac{\\partial f}{\\partial r}$ there?', accept: [7.4], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Both x and y change with the distance r from the origin.</p>', explanation: 'The chain rule gives $\\frac{\\partial f}{\\partial r} = f_x\\frac{\\partial x}{\\partial r} + f_y\\frac{\\partial y}{\\partial r} = f_x\\cos\\theta + f_y\\sin\\theta$. This is $3 \\cdot 0.6 + 7 \\cdot 0.8 = 7.4$.' }
    ],
    multiPart: [
      { difficulty: 'hard', question: S`A drone flies over a hill of height $h=100-x^2-2y^2$ with $x=1+2t$, $y=2-t$. Units are meters and seconds.`, parts: [
        part(S`Find $h_x$ at $t=0$.`, -2, 1e-4, () => diff(x => 100 - x * x - 8, 1), '$h_x = -2x$.'),
        part(S`Find $h_y$ at $t=0$.`, -8, 1e-4, () => diff(y => 100 - 1 - 2 * y * y, 2), '$h_y = -4y$.'),
        part(S`Find $dh/dt$ for the ground under the drone at $t=0$.`, 4, 1e-4, () => diff(t => 100 - (1 + 2 * t) ** 2 - 2 * (2 - t) ** 2, 0), '(-2)(2) + (-8)(-1) = 4.'),
        part('Check: find the slope of the ground per meter traveled horizontally, to 2 decimals.', 1.79, 0.01, () => 4 / Math.hypot(2, -1), 'Divide by the speed $\\sqrt{5}$. This is the directional derivative.')
      ], completionMessage: 'A time rate equals the directional derivative times the speed.' },
      { difficulty: 'medium', question: S`Work on the circle $x^2+y^2=100$ at $(6,8)$.`, parts: [
        part(S`Find $dy/dx$.`, -0.75, 1e-4, () => diff(x => Math.sqrt(100 - x * x), 6), '-6/8.'),
        part(S`A point on the circle has $x'=4$. Find $y'$.`, -3, 1e-4, () => -0.75 * 4, '$y^{\\prime} = (dy/dx)\\, x^{\\prime}$.'),
        part('Check: the dot product of position and velocity is', 0, 1e-9, () => 6 * 4 + 8 * -3, 'Motion on a circle is perpendicular to the radius.')
      ], completionMessage: 'Implicit slope, related rates, and geometry agree.' }
    ],
    strategySelect: [
      ss('medium', S`You need the slope of $\sin(xy)+y^5+x=1$ at a point on the curve.`, ['Solve for y first', S`Use $y'=-F_x/F_y$ after checking $F_y\ne0$`, 'Use polar coordinates', 'Differentiate only the x terms'], 1, 'No formula for y exists, and none is needed.', ['The equation does not solve for y in elementary terms.', 'Polar coordinates add nothing.', 'y depends on x, so its terms contribute.']),
      ss('medium', 'Temperature is known only through its gradient at one point. A probe passes through with known velocity.', [S`Dot the gradient with the velocity`, 'Dot the gradient with the unit direction only', 'Multiply gradient length by time', 'Integrate the gradient'], 0, 'The time rate is the gradient dotted with the velocity.', ['That gives the rate per unit distance, not per second.', 'Lengths ignore direction.', 'Integration is not needed for an instantaneous rate.']),
      ss('hard', S`A function is $\frac{xy^2}{x^2+y^2}$ with value $0$ at the origin, and you want its rate along $(t,t)$ at $t=0$.`, ['Apply the chain rule with the partials', 'Substitute the path first, then differentiate', 'Use implicit differentiation', 'Set the rate to 0'], 1, 'The function is not differentiable at the origin, so compose first: $g(t) = t/2$.', ['The partials are 0 and give the wrong answer.', 'No implicit equation is present.', 'The actual rate is $1/2$.'])
    ],
    flashCards: [
      card('How do you read a dependency tree?', 'Multiply along each route and add the routes.'),
      card('Implicit slope of F(x, y) = 0', S`$-F_x/F_y$ where $F_y\ne0$.`),
      card('Directional derivative formula and hypotheses', S`$\nabla f\cdot\mathbf u$ for differentiable $f$ and unit $\mathbf u$.`),
      card('Which hypothesis does the chain rule need of f?', 'Differentiability. Existing partials are not enough.'),
      card('Where is the gradient relative to a level curve?', 'Perpendicular to it.')
    ],
    verificationHabits: [
      habit('Dimensions', 'Each route must carry the units of output per unit of input.'),
      habit('Special value', 'When the path is simple, substitute first and differentiate as a check.'),
      habit('Sign', 'Ask whether each route should raise or lower the output.'),
      habit('Failure condition', S`Confirm differentiability, and $F_y\ne0$ for implicit slopes.`)
    ],
    counterexamples: [
      counter('The chain rule holds whenever the partial derivatives exist.', S`$f=\frac{x^2y}{x^2+y^2}$, $f(0,0)=0$, along $x=y=t$: $f=t/2$ has rate $\frac12$, while $f_x x'+f_y y'=0$.`, 'The outer function must be differentiable.'),
      counter(S`If $F_y=0$ at a point, the curve cannot define $y$ as a function of $x$ there.`, S`$F=y^3-x$ has $F_y=0$ at the origin, yet $y=x^{1/3}$ is a function of $x$ with a vertical tangent.`, 'The theorem gives a sufficient condition only.')
    ]
  }, { after: 'partial-derivatives' });

  /* ---------- Surface integrals and flux ---------- */
  const TAU = 2 * Math.PI;
  window.DeepenContent.addTopic('calculus3', {
    id: 'surface-integrals-flux',
    title: 'Surface Integrals & Flux',
    description: 'Describing surfaces with two parameters, measuring their area, and counting how much of a field passes through.',
    intuitionLab: false,
    foundationRefs: [
      ref('calculus3', 'vectors-space', 'The cross product gives both the area element and the normal.'),
      ref('calculus3', 'multiple-integrals', 'Surface integrals become double integrals over the parameter region.'),
      ref('calculus3', 'vector-fields-line-integrals', 'Line integrals are the one-parameter version of the same idea.')
    ],
    prereqRecap: [
      { term: 'Cross product', definition: S`$\mathbf a\times\mathbf b$ is perpendicular to both, with length equal to the parallelogram area.` },
      { term: 'Dot product', definition: S`$\mathbf F\cdot\mathbf n$ is the component of $\mathbf F$ along the unit vector $\mathbf n$.` },
      { term: 'Double integral', definition: 'Adds a quantity over a flat region.' }
    ],
    hook: puzzle('Vertical rainfall through a flat tarp and a pitched tent', S`Steady vertical rain falls over a flat tarp and a pitched tent that cover the same horizontal ground area. Although the tent has greater surface area, both surfaces intercept the same volume of water per unit time because only the component of flow normal to each surface contributes to flux.`),
    whyExists: { html: S`<p><strong>Purpose.</strong> Heat leaving a body, fluid passing a net, and electric field through a shell are all amounts crossing a surface. Measuring them needs a way to chop a curved surface into small flat pieces and to say which side counts as positive.</p>` },
    concept: { html: S`
      <h4>Two parameters describe a surface</h4>
      <p>A curve needs one parameter. A surface needs two: $\mathbf r(u,v)$ for $(u,v)$ in a region $D$. A graph $z=g(x,y)$ uses $\mathbf r=\langle x,y,g\rangle$. A sphere of radius $a$ uses angles $\phi$ from the north pole and $\theta$ around the axis.</p>
      <h4>The area element</h4>
      <p>A small rectangle $du$ by $dv$ maps to a patch that is nearly a parallelogram with sides $\mathbf r_u\,du$ and $\mathbf r_v\,dv$. Its area is $dS=|\mathbf r_u\times\mathbf r_v|\,du\,dv$. For a graph, $\mathbf r_x\times\mathbf r_y=\langle-g_x,-g_y,1\rangle$, so $dS=\sqrt{1+g_x^2+g_y^2}\,dA$. For the sphere, $dS=a^2\sin\phi\,d\phi\,d\theta$. The surface must be smooth, meaning $\mathbf r_u\times\mathbf r_v\ne\mathbf 0$ except possibly on a set of zero area.</p>
      <h4>Scalar surface integrals</h4>
      <p>To total a density $f$ on the surface, compute $\iint_D f(\mathbf r)\,|\mathbf r_u\times\mathbf r_v|\,dA$. With $f=1$ this is the area. The value does not depend on which way the normal points.</p>
      <h4>Orientation and flux</h4>
      <p>An orientation is a continuous choice of unit normal $\mathbf n$. A closed surface uses the outward normal unless stated otherwise. Some surfaces, such as the Möbius band, allow no such choice. The flux of $\mathbf F$ is $\iint_S\mathbf F\cdot\mathbf n\,dS$. Since $\mathbf n=\pm\frac{\mathbf r_u\times\mathbf r_v}{|\mathbf r_u\times\mathbf r_v|}$, the lengths cancel: flux is $\pm\iint_D\mathbf F(\mathbf r)\cdot(\mathbf r_u\times\mathbf r_v)\,dA$. Check the sign at one point before you integrate.</p>
      <h4>The tent and the tarp</h4>
      <p>Let rain be $\mathbf F=\langle0,0,-h\rangle$ and orient the surface upward. On a graph $\mathbf F\cdot\langle-g_x,-g_y,1\rangle=-h$. The slopes drop out. Flux is $-h$ times the ground area. Both catch the same water: the extra cloth is tilted away from the rain.</p>
      <h4>A worked flux, start to finish</h4>
      <p>Send $\mathbf F=\langle x,y,0\rangle$ outward through the wall $x^2+y^2=4$ with $0\le z\le 3$. Parametrize by $\mathbf r=\langle2\cos\theta,2\sin\theta,z\rangle$. The cross product $\mathbf r_\theta\times\mathbf r_z=\langle2\cos\theta,2\sin\theta,0\rangle$ points away from the axis, which is the orientation we want. On the wall $\mathbf F=\langle2\cos\theta,2\sin\theta,0\rangle$, so the dot product is $4$. Integrating over $0\le\theta\le2\pi$ and $0\le z\le3$ gives $24\pi$. A geometric check agrees: the outward component is $2$ everywhere and the wall has area $12\pi$.</p>
      <h4>Piecewise surfaces</h4>
      <p>A cube or a capped cylinder is smooth in pieces. Integrate each face with its own normal and add the results. Skipping a face is the most common error, so list the faces first.</p>` },
    definition: { html: S`<p>For a smooth oriented surface $S$ with parametrization $\mathbf r$ and continuous $\mathbf F$, the flux is $\iint_S\mathbf F\cdot d\mathbf S=\iint_D\mathbf F(\mathbf r(u,v))\cdot(\mathbf r_u\times\mathbf r_v)\,du\,dv$, when $\mathbf r_u\times\mathbf r_v$ agrees with the chosen normal.</p>` },
    formalDefinitions: [
      def('Smooth parametrized surface', S`$\mathbf r(u,v)$`, S`$\mathbf r$ has continuous partials on a region $D$, is one-to-one on the interior, and $\mathbf r_u\times\mathbf r_v\ne\mathbf 0$ there.`),
      def('Surface area element', S`$dS=|\mathbf r_u\times\mathbf r_v|\,dA$`, 'The area of the patch spanned by the two tangent vectors, for a smooth parametrization.'),
      def('Orientation', S`$\mathbf n$`, S`A continuous unit normal field on a smooth surface. A surface is orientable when one exists. For piecewise smooth surfaces the choices on pieces must be consistent along shared edges.`),
      def('Flux', S`$\iint_S\mathbf F\cdot\mathbf n\,dS$`, S`The integral of the normal component of a continuous field over an oriented piecewise smooth surface.`)
    ],
    examples: [
      { title: 'Area of a tilted plane piece', problem: S`Find the area of $z=2x+2y$ above the unit square.`, steps: [
        step('Partials', S`$g_x=2$, $g_y=2$.`, 'The graph formula needs the slopes.'),
        step('Element', S`$dS=\sqrt{1+4+4}\,dA=3\,dA$.`, 'Each unit of floor carries 3 units of roof.'),
        step('Integrate', S`Area $=3\cdot1=3$.`, 'The factor is constant.')
      ] },
      { title: 'Flux out of a sphere', problem: S`Find the outward flux of $\mathbf F=\langle x,y,z\rangle$ through the sphere of radius $a$.`, steps: [
        step('Normal', S`$\mathbf n=\mathbf r/a$.`, 'On a sphere the radius vector is normal.'),
        step('Component', S`$\mathbf F\cdot\mathbf n=\frac{x^2+y^2+z^2}{a}=a$.`, 'The component is constant on the surface.'),
        step('Integrate', S`Flux $=a\cdot4\pi a^2=4\pi a^3$.`, 'A constant integrand needs only the area.')
      ] },
      { title: 'Flux through a paraboloid cap', problem: S`$\mathbf F=\langle0,0,z\rangle$ through $z=1-x^2-y^2\ge0$, upward.`, steps: [
        step('Normal', S`$\langle-g_x,-g_y,1\rangle=\langle2x,2y,1\rangle$.`, 'The z component is positive, so it points up.'),
        step('Dot', S`$\mathbf F\cdot=1-x^2-y^2$.`, 'Substitute z from the surface.'),
        step('Polar', S`$\int_0^{2\pi}\int_0^1(1-r^2)r\,dr\,d\theta=\frac\pi2$.`, 'The shadow is the unit disk.')
      ] }
    ],
    background: { title: 'Where this shows up', content: '<p>Gauss’s law in electrostatics states that electric flux through a closed surface measures the charge inside. Heat transfer and fluid mechanics use flux to write conservation laws.</p>' },
    stuckGuide: stuck('Surface integral strategy', [
      'Decide: scalar integral (no orientation) or flux (orientation).',
      'Parametrize, and write the parameter region with limits.',
      S`Compute $\mathbf r_u\times\mathbf r_v$. Test its direction at one point.`,
      'Substitute the surface into the field.',
      'Look for symmetry: a field tangent to a face contributes nothing there.'
    ]),
    selfStudyGuide: guide('Method notes', 'Parametrize, orient, then integrate.',
      'State the surface, the normal direction, and what is being added.',
      'Use graphs for height functions, cylindrical angles for tubes, spherical angles for balls.',
      S`For $z=$ constant, $dS=dA$ and the formulas become ordinary double integrals.`,
      'A field with a singularity on the surface, or a non-orientable surface, has no flux integral of this kind.'),
    universityWalkthrough: walk('From patches to flux', 'Area first, then direction.',
      ['Why the cross product', 'Two tangent vectors span the local parallelogram. Its area is the cross product length.'],
      ['Independence of parameters', 'A change of parameters multiplies the cross product by the Jacobian. The absolute value in the change of variables formula cancels it, up to orientation.'],
      ['Conservation', 'For a fluid of velocity v and density ρ, the flux of ρv is the mass per unit time crossing the surface.']),
    cliffhanger: next('calculus3', 'stokes-divergence-theorems', 'Flux through a closed surface can be hard face by face. Is there a way to compute it from what happens inside?', 'Meet the integral theorems'),
    fadedExamples: [
      faded('medium', S`Find the flux of $\mathbf F=\langle 0,0,5\rangle$ upward through the plane $z=3x$ above $0\le x\le 2$, $0\le y\le 1$.`, [
        given(S`The upward normal vector for the graph is $\langle -3,0,1\rangle$.`),
        blank('Value of F dotted with that vector:', 5, 'Only the z components multiply to something.', 'Multiply components and add.'),
        blank('Area of the parameter rectangle:', 2, '2 by 1.', 'This is the shadow, not the tilted area.'),
        blank('Flux:', 10, '5 times 2.', 'Multiply the two.')
      ], 'The tilt added area and lost alignment in equal measure.')
    ],
    stepBuilder: [builder('medium', S`Find the area of the cylinder $x^2+y^2=4$ with $0\le z\le 3$.`, [
      S`Parametrize: $\mathbf r=\langle2\cos\theta,2\sin\theta,z\rangle$.`,
      S`$\mathbf r_\theta\times\mathbf r_z=\langle2\cos\theta,2\sin\theta,0\rangle$.`,
      S`Its length is $2$, so $dS=2\,d\theta\,dz$.`,
      S`Area $=\int_0^3\int_0^{2\pi}2\,d\theta\,dz=12\pi$.`
    ], 'Unrolling the cylinder gives the same rectangle, 4π by 3.')],
    exercises: [
      mc('easy', S`For $\mathbf r(u,v)$, the area element is`, [S`$du\,dv$`, S`$\mathbf r_u\cdot\mathbf r_v\,du\,dv$`, S`$|\mathbf r_u\times\mathbf r_v|\,du\,dv$`, S`$|\mathbf r_u|+|\mathbf r_v|$`], 2, 'Area of a parallelogram.', 'The cross product length is that area.', ['That ignores stretching.', 'The dot product measures alignment, not area.', 'Lengths do not add to an area.']),
      mc('easy', 'Reversing the orientation of a surface', ['changes the sign of the flux', 'changes the sign of the area', 'leaves the flux unchanged', 'doubles the flux'], 0, 'The normal flips.', 'F · n changes sign while dS does not.', ['Area is never negative.', 'The dot product with −n is the negative.', 'No magnitude changes.']),
      mc('medium', S`$\mathbf F=\langle y,-x,0\rangle$. What is its outward flux through a sphere centered at the origin?`, ['Positive', 'Negative', 'Zero', 'Depends on the radius'], 2, 'Dot F with the position vector.', S`$\mathbf F\cdot\langle x,y,z\rangle=xy-xy=0$: the field is tangent everywhere.`, ['The field never points outward.', 'The field never points inward.', 'The normal component vanishes for every radius.']),
      mc('medium', S`A student computes the area of $z=x^2$ over the unit square as $\iint 1\,dA=1$. What is wrong?`, ['Nothing', S`The factor $\sqrt{1+4x^2}$ is missing`, 'The region should be a disk', 'The normal points the wrong way'], 1, 'Compare a ramp with its floor.', 'The tilted surface is larger than its shadow.', ['The answer measures the shadow.', 'The given region is the square.', 'Area does not use a direction.']),
      mc('hard', 'Which surface cannot be given a continuous unit normal?', ['A sphere', 'A cylinder', 'A Möbius band', 'A torus'], 2, 'Follow a normal once around.', 'After one loop the normal returns reversed.', ['A sphere has an outward normal.', 'A cylinder has a radial normal.', 'A torus has an outward normal.']),
      mc('hard', S`The flux of $\mathbf F=\frac{\mathbf r}{|\mathbf r|^3}$ outward through a sphere of radius $a$ centered at the origin is`, [S`$4\pi$ for every $a$`, S`$4\pi a^2$`, S`$4\pi/a$`, S`$0$`], 0, S`On the sphere $\mathbf F\cdot\mathbf n=1/a^2$.`, S`$\frac1{a^2}\cdot4\pi a^2=4\pi$. Field strength falls exactly as area grows.`, ['That multiplies area by a unit field.', 'One power of a is missing.', 'The field points outward everywhere.'])
    ],
    freeResponse: [
      fr('easy', S`A flat roof makes a $60^\circ$ angle with the horizontal. Its shadow straight down covers $20$ m² of floor. Find the area of the roof in m².`, 40, 1e-4, () => double(() => Math.hypot(1, Math.tan(Math.PI / 3)), 0, 4, 0, 5, 10), S`$dS=\frac{dA}{\cos60^\circ}=2\,dA$, so the area is $40$ m².`, 'The shadow is smaller than the roof by the cosine of the tilt.'),
      fr('easy', S`Find the flux of $\mathbf F=\langle0,0,4\rangle$ upward through the disk $x^2+y^2\le 9$ in the plane $z=0$. Give 1 decimal.`, 113.1, 0.05, () => double((r) => 4 * r, 0, 3, 0, TAU, 40), S`$4\cdot 9\pi\approx113.1$.`, 'The normal is k.'),
      fr('medium', S`Find the surface area of the cone $z=\sqrt{x^2+y^2}$ with $z\le 2$, to 2 decimals.`, 17.77, 0.01, () => double(r => Math.SQRT2 * r, 0, 2, 0, TAU, 40), S`$dS=\sqrt2\,dA$, so the area is $4\pi\sqrt2\approx17.77$.`, 'The slopes satisfy $g_x^2 + g_y^2 = 1$.'),
      fr('medium', S`A thin hemisphere $x^2+y^2+z^2=4$, $z\ge0$, has surface density $z$ in kg/m². Find its mass in kg, to 2 decimals.`, 25.13, 0.01, () => double(p => 2 * Math.cos(p) * 4 * Math.sin(p), 0, Math.PI / 2, 0, TAU, 100), S`Mass $=\int_0^{2\pi}\int_0^{\pi/2}2\cos\phi\cdot4\sin\phi\,d\phi\,d\theta=8\pi\approx25.13$.`, 'Use spherical angles.'),
      fr('medium', S`Water flows with $\mathbf F=\langle3,0,0\rangle$ m/s. Find the volume per second through a $2$ m² flat net whose normal makes $60^\circ$ with the flow.`, 3, 1e-4, () => 3 * 2 * Math.cos(Math.PI / 3), S`$3\cdot2\cos60^\circ=3$ m³/s.`, 'Only the normal component crosses.'),
      fr('medium', S`Find the outward flux of $\mathbf F=\langle x,0,0\rangle$ through the side wall of $x^2+y^2=4$, $0\le z\le 5$. Give 2 decimals.`, 62.83, 0.01, () => double(t => 2 * Math.cos(t) * Math.cos(t) * 2, 0, TAU, 0, 5, 40), S`With $x=2\cos\theta$ and $\mathbf n=\langle\cos\theta,\sin\theta,0\rangle$, $\mathbf F\cdot\mathbf n=2\cos^2\theta$ and $dS=2\,d\theta\,dz$. The flux is $5\int_0^{2\pi}4\cos^2\theta\,d\theta=20\pi\approx62.83$.`, 'The normal is radial, and F · n changes around the wall.'),
      fr('medium', S`Outward flux of $\mathbf F=\langle0,0,z\rangle$ through the six faces of the cube $[0,2]^3$: find the total.`, 8, 1e-6, () => double(() => 2, 0, 2, 0, 2, 10) - double(() => 0, 0, 2, 0, 2, 10), 'Only the top contributes: 2 times area 4.', 'Check which faces have F · n nonzero.'),
      fr('hard', S`Find the upward flux of $\mathbf F=\langle x,y,z\rangle$ through $z=4-x^2-y^2$ with $z\ge0$. Give 1 decimal.`, 75.4, 0.05, () => double((r) => (2 * r * r + 4 - r * r) * r, 0, 2, 0, TAU, 100), S`$\mathbf F\cdot\langle2x,2y,1\rangle=r^2+4$. The integral is $2\pi\int_0^2(r^2+4)r\,dr=24\pi\approx75.4$.`, 'Substitute z first, then use polar coordinates.'),
      { difficulty: 'hard', question: 'A sphere of radius $3$ has its center at the origin. What is the area of the part of its surface between the heights $z = 0$ and $z = 2$? Give 1 decimal.', accept: [37.7], tolerance: 0.06, placeholder: 'Number', hint: '<p>Describe the height by the angle from the vertical axis, z = a cos φ.</p>', explanation: 'With $z = 3\\cos\\phi$ the area element is $3^2\\sin\\phi\\,d\\phi\\,d\\theta = 3\\,dz\\,d\\theta$ in size. So the area is $2\\pi \\cdot 3 \\cdot 2 = 12\\pi \\approx 37.7$.' },
      fr('hard', S`A point source gives $\mathbf F=\mathbf r/|\mathbf r|^3$. Find the flux upward through the disk $x^2+y^2\le 1$ at height $z=1$. Give 2 decimals.`, 1.84, 0.01, () => double(r => r / (r * r + 1) ** 1.5, 0, 1, 0, TAU, 200), S`$2\pi\int_0^1\frac{r}{(r^2+1)^{3/2}}dr=2\pi\left(1-\frac1{\sqrt2}\right)\approx1.84$.`, 'On the disk $\\mathbf{F} \\cdot \\mathbf{k} = 1/(r^2 + 1)^{3/2}$.'),
      fr('medium', S`A surface is $\mathbf r(u,v)=\langle u, v, uv\rangle$. Find $|\mathbf r_u\times\mathbf r_v|$ at $(u,v)=(2,2)$.`, 3, 1e-9, () => { const a = [1, 0, 2], b = [0, 1, 2]; return Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]); }, S`$\mathbf r_u=\langle1,0,2\rangle$, $\mathbf r_v=\langle0,1,2\rangle$, cross $\langle-2,-2,1\rangle$, length $3$.`, 'Differentiate, then cross.'),
      fr('medium', S`A heat flux is $\mathbf q=\langle0,0,-200\rangle$ W/m². Find the power in watts flowing downward through a sloped roof that covers $12$ m² of floor.`, 2400, 1e-6, () => double(() => 200, 0, 4, 0, 3, 10), 'The slope does not matter: 200 times the shadow area.', 'Project onto the floor.')
    ],
    multiPart: [
      { difficulty: 'hard', question: S`Let $S$ be $z=x+y$ above $[0,1]^2$, oriented upward, and $\mathbf F=\langle x,y,z\rangle$.`, parts: [
        part(S`Find $|\mathbf r_x\times\mathbf r_y|$, to 3 decimals.`, 1.732, 0.001, () => Math.hypot(1, 1, 1), '$\\sqrt{3}$.'),
        part('Find the area of S, to 3 decimals.', 1.732, 0.001, () => double(() => Math.hypot(1, 1, 1), 0, 1, 0, 1, 10), 'Constant factor over a unit square.'),
        part(S`Find the flux of $\mathbf F$.`, 0, 1e-9, () => double((x, y) => -x - y + (x + y), 0, 1, 0, 1, 10), 'F · (−1, −1, 1) = −x − y + z = 0.'),
        part('Check: find F · n at the point (1, 1, 2).', 0, 1e-9, () => (-1 - 1 + 2) / Math.hypot(1, 1, 1), 'F lies in the plane through the origin, so nothing crosses it.')
      ], completionMessage: 'A field tangent to a surface gives zero flux, however large the area.' },
      { difficulty: 'medium', question: S`Flux of $\mathbf F=\langle0,0,z^2\rangle$ out of the solid cylinder $x^2+y^2\le 1$, $0\le z\le 2$. Give decimals to 2 places.`, parts: [
        part('Flux through the top:', 12.57, 0.01, () => double(r => 4 * r, 0, 1, 0, TAU, 20), '4 times π.'),
        part('Flux through the bottom:', 0, 1e-9, () => 0 * Math.PI, 'z = 0 on the bottom.'),
        part('Flux through the side wall:', 0, 1e-9, () => double(t => Math.cos(t) * 0 + Math.sin(t) * 0, 0, TAU, 0, 2, 20), 'F is vertical and the normal is horizontal.'),
        part('Check: total flux equals the volume integral of 2z. Compute that integral.', 12.57, 0.01, () => double((r, z) => 2 * z * r * TAU, 0, 1, 0, 2, 20), '$2\\pi \\cdot (1/2) \\cdot 4 = 4\\pi$.')
      ], completionMessage: 'The totals agree. The next topic explains why.' }
    ],
    strategySelect: [
      ss('medium', S`Flux of $\mathbf F=\langle x,y,z\rangle$ outward through a sphere centered at the origin.`, ['Use F · n = radius and multiply by the area', 'Parametrize with x and y only', 'Compute the sphere volume and multiply by 1', 'Use a line integral'], 0, 'The normal component is constant.', ['A sphere is not one graph over the plane.', 'That gives one third of the answer.', 'A closed surface has no boundary curve to integrate on.']),
      ss('medium', S`Area of a helicoid $\mathbf r=\langle u\cos v,u\sin v,v\rangle$.`, ['Graph formula over a disk', S`Integrate $|\mathbf r_u\times\mathbf r_v|$ over the parameter rectangle`, 'Spherical coordinates', 'Multiply the edge lengths'], 1, 'A ready parametrization is the direct route.', ['The surface winds and is not a single graph.', 'It is not a sphere.', 'Edges are curved and the patch is twisted.']),
      ss('hard', S`Upward flux of $\langle0,0,1\rangle$ through a very wrinkled sheet whose rim is the unit circle in the plane $z=0$, and which is a graph over the disk.`, ['Parametrize every wrinkle', S`Use the shadow area: the flux is $\pi$`, 'Flux is unknown without the shape', 'Flux is zero'], 1, 'For a graph, only the projected area matters for a vertical uniform field.', ['That is unnecessary work.', 'The wrinkles cancel out of F · n dS.', 'The field crosses the sheet.'])
    ],
    flashCards: [
      card('Area element of a graph z = g(x, y)', S`$\sqrt{1+g_x^2+g_y^2}\,dA$.`),
      card('Area element of a sphere of radius a', S`$a^2\sin\phi\,d\phi\,d\theta$.`),
      card('Does a scalar surface integral need orientation?', 'No. Flux does.'),
      card('Default orientation of a closed surface', 'Outward.'),
      card('What is flux?', 'The integral of the normal component of a field over an oriented surface.')
    ],
    verificationHabits: [
      habit('Sign', 'Pick one point and confirm the normal points the stated way.'),
      habit('Symmetry', 'Opposite faces or odd integrands often cancel.'),
      habit('Order of magnitude', 'Flux cannot exceed the largest field strength times the area.'),
      habit('Dimensions', 'Field units times area units.')
    ],
    counterexamples: [
      counter('A larger surface with the same rim always has larger flux.', S`For $\mathbf F=\langle0,0,1\rangle$, a flat unit disk and a hemisphere on the same rim both have upward flux $\pi$, though the hemisphere has twice the area.`, 'Flux depends on the normal component.'),
      counter('Every smooth surface has two sides.', 'The Möbius band has one side: a normal carried once around returns reversed.', 'Flux needs an orientable surface.')
    ]
  });

  /* ---------- Green, Stokes, divergence ---------- */
  const circle = (F, radius, cx = 0, cy = 0) => simpson(t => {
    const [P, Q] = F(cx + radius * Math.cos(t), cy + radius * Math.sin(t));
    return radius * (-P * Math.sin(t) + Q * Math.cos(t));
  }, 0, TAU, 400);
  const vortex = (x, y) => [-y / (x * x + y * y), x / (x * x + y * y)];
  window.DeepenContent.addTopic('calculus3', {
    id: 'stokes-divergence-theorems',
    title: 'Green, Stokes & Divergence Theorems',
    description: 'Relating boundary integrals to interior integrals via Green, Stokes, and divergence theorems, selecting the simpler evaluation, and checking domain and smoothness hypotheses.',
    intuitionLab: false,
    foundationRefs: [
      ref('calculus3', 'surface-integrals-flux', 'Flux, orientation, and the area element are used throughout.'),
      ref('calculus3', 'vector-fields-line-integrals', 'Circulation is a line integral of a vector field.'),
      ref('landau-math', 'vector-integral-theorems', 'A physics view of the same theorems.')
    ],
    prereqRecap: [
      { term: 'Circulation', definition: S`$\oint_C\mathbf F\cdot d\mathbf r$, the line integral around a closed curve.` },
      { term: 'Flux', definition: S`$\iint_S\mathbf F\cdot\mathbf n\,dS$.` },
      { term: 'Curl and divergence', definition: S`$\nabla\times\mathbf F$ measures local rotation. $\nabla\cdot\mathbf F$ measures local outflow.` }
    ],
    hook: puzzle('Domain hypothesis in Green’s theorem', S`The vector field $\mathbf F=\left\langle\frac{-y}{x^2+y^2},\frac{x}{x^2+y^2}\right\rangle$ satisfies $Q_x - P_y = 0$ on $\mathbb{R}^2 \setminus \{(0,0)\}$, and its counterclockwise circulation around the unit circle is $2\pi$. Green’s theorem does not apply to the closed unit disk because $\mathbf F$ is undefined at the origin.`),
    whyExists: { html: S`<p><strong>Purpose.</strong> The fundamental theorem of calculus says an integral of a derivative depends only on the ends. These three theorems say the same in two and three dimensions. They turn hard boundary integrals into easy interior ones, and the reverse. They also let physics state laws both point by point and over whole regions.</p>` },
    concept: { html: S`
      <h4>One pattern</h4>
      <p>Each theorem equates the integral of a derivative over a region to the integral of the field over its boundary, with the derivative operator and dimension changing across the plane, surface, and solid cases.</p>
      <h4>Green’s theorem, in the plane</h4>
      <p>Let $D$ be a closed bounded region whose boundary $C$ is a finite set of piecewise smooth simple closed curves, oriented so $D$ stays on your left. Let $P,Q$ have continuous partials on an open set containing all of $D$. Then $\oint_C P\,dx+Q\,dy=\iint_D(Q_x-P_y)\,dA$. Small loops inside cancel along shared edges, leaving the outer boundary.</p>
      <p>Example: for $\mathbf F=\langle-y,x\rangle$, $Q_x-P_y=2$, so circulation is twice the area.</p>
      <h4>Stokes’ theorem, on a surface</h4>
      <p>Let $S$ be an oriented piecewise smooth surface with piecewise smooth boundary $C$, and let $\mathbf F$ have continuous partials on an open set containing $S$. Orient $C$ by the right hand: thumb along $\mathbf n$, fingers along $C$. Then $\oint_C\mathbf F\cdot d\mathbf r=\iint_S(\nabla\times\mathbf F)\cdot\mathbf n\,dS$. If $\mathbf F$ also has continuous partials near a second surface with the same oriented boundary, that surface gives the same value. So choose the flattest one you can.</p>
      <h4>Divergence theorem, in space</h4>
      <p>Let $E$ be a closed bounded solid whose boundary $S$ is piecewise smooth, oriented outward, and let $\mathbf F$ have continuous partials on an open set containing $E$. Then $\iint_S\mathbf F\cdot\mathbf n\,dS=\iiint_E\nabla\cdot\mathbf F\,dV$.</p>
      <h4>Choosing the easier side</h4>
      <p>Compare the work. If the derivative is a constant or zero, integrate inside. If the field vanishes or is tangent on most of the boundary, integrate there. If a surface is open, you may close it with a flat lid, apply the theorem, and subtract the lid.</p>
      <h4>Punctured domains</h4>
      <p>In the vortex example $\mathbf F=\langle -y,x\rangle/(x^2+y^2)$, the origin lies inside the unit circle and is outside the domain of $\mathbf F$. Because Green’s theorem requires continuous partial derivatives throughout $D$, it does not apply to the unit disk. Removing a small disk of radius $\epsilon$ around the origin leaves an annulus on which the theorem holds and the curl is zero, so the outer and inner circles have the same circulation, $2\pi$. Before converting a boundary integral to an interior integral, verify that the field and its partial derivatives are defined throughout the entire interior. The same behavior occurs in space for $\mathbf r/|\mathbf r|^3$, which has zero divergence away from the origin and outward flux $4\pi$ through any sphere enclosing the origin.</p>` },
    definition: { html: S`<p>$\displaystyle\oint_{\partial S}\mathbf F\cdot d\mathbf r=\iint_S\nabla\times\mathbf F\cdot d\mathbf S$ and $\displaystyle\iint_{\partial E}\mathbf F\cdot d\mathbf S=\iiint_E\nabla\cdot\mathbf F\,dV$, under the smoothness and orientation hypotheses below.</p>` },
    formalDefinitions: [
      def('Green’s theorem', S`$\oint P\,dx+Q\,dy=\iint(Q_x-P_y)\,dA$`, S`$D$ closed and bounded with piecewise smooth simple closed boundary curves, $D$ on the left; $P,Q$ with continuous partials on an open set containing $D$.`),
      def('Stokes’ theorem', S`$\oint_{\partial S}\mathbf F\cdot d\mathbf r=\iint_S(\nabla\times\mathbf F)\cdot\mathbf n\,dS$`, S`$S$ oriented and piecewise smooth, boundary piecewise smooth with right-hand orientation; $\mathbf F$ with continuous partials on an open set containing $S$.`),
      def('Divergence theorem', S`$\iint_{\partial E}\mathbf F\cdot\mathbf n\,dS=\iiint_E\nabla\cdot\mathbf F\,dV$`, S`$E$ a closed bounded solid region with piecewise smooth boundary oriented outward; $\mathbf F$ with continuous partials on an open set containing $E$.`),
      def('Curl test for conservative fields', '', S`If $\mathbf F$ has continuous partials on a simply connected open domain and $\nabla\times\mathbf F=\mathbf 0$ there, then $\mathbf F$ is a gradient field. Without simple connectedness this can fail.`)
    ],
    examples: [
      { title: 'Green’s theorem saves four integrals', problem: S`Find $\oint_C (x^2-y)\,dx+(x+y^2)\,dy$ counterclockwise around the square $[0,3]^2$.`, steps: [
        step('Hypotheses', 'Polynomials are smooth everywhere and the square is piecewise smooth.', 'Check before trading.'),
        step('Derivative', S`$Q_x-P_y=1-(-1)=2$.`, 'The interior integrand is constant.'),
        step('Integrate', S`$2\cdot9=18$.`, 'Area times constant replaces four edge integrals.')
      ] },
      { title: 'Close the surface', problem: S`Find the upward flux of $\mathbf F=\langle x,y,z+1\rangle$ through the hemisphere $z=\sqrt{4-x^2-y^2}$.`, steps: [
        step('Close it', 'Add the disk z = 0 with downward normal.', 'The divergence theorem needs a closed boundary.'),
        step('Inside', S`$\nabla\cdot\mathbf F=3$, so the total flux is $3\cdot\frac{2}{3}\pi\cdot8=16\pi$.`, 'The volume of a half ball is easy.'),
        step('Lid', S`On $z=0$ with $\mathbf n=-\mathbf k$: $\mathbf F\cdot\mathbf n=-1$, flux $=-4\pi$.`, 'The lid must be accounted for.'),
        step('Subtract', S`Curved flux $=16\pi-(-4\pi)=20\pi$.`, 'Total equals curved plus lid.')
      ] },
      { title: 'Stokes on a tilted loop', problem: S`$C$ is where $z=y$ meets $x^2+y^2=1$, counterclockwise from above. Find $\oint\langle -y,x,z\rangle\cdot d\mathbf r$.`, steps: [
        step('Curl', S`$\nabla\times\mathbf F=\langle0,0,2\rangle$.`, 'Differentiate the field.'),
        step('Surface', 'Take the plane piece z = y inside the cylinder, normal up.', 'Its boundary is C with matching orientation.'),
        step('Integrate', S`$\langle0,0,2\rangle\cdot\langle0,-1,1\rangle=2$ over the unit disk gives $2\pi$.`, 'The graph formula uses the shadow disk.')
      ] }
    ],
    background: { title: 'Where this shows up', content: '<p>Maxwell’s equations have an integral form and a differential form. These theorems translate between them. The punctured-domain effect is why a magnetic field circling a wire has circulation although its curl vanishes outside the wire.</p>' },
    stuckGuide: stuck('Theorem strategy', [
      'Name the boundary integral you have and the region it bounds.',
      'Check that the field has continuous partial derivatives throughout the entire interior region as well as on the boundary.',
      'Check orientation: left-hand region for Green, right-hand rule for Stokes, outward for divergence.',
      'Compute the curl or divergence. Is it simpler than the field?',
      'For an open surface or a hole, add a lid or a small circle and account for it.'
    ]),
    selfStudyGuide: guide('Method notes', 'Choose the side with less work, after the hypotheses pass.',
      'Identify which theorem matches the dimensions of your integral.',
      'Differentiate the field first. A zero or constant result decides the side.',
      'Green’s theorem is Stokes’ theorem for a flat surface in the xy-plane.',
      'A singularity inside the region, a surface that cannot be oriented, or a region that is unbounded breaks the hypotheses.'),
    universityWalkthrough: walk('Why the theorems hold', 'Cancellation on the inside.',
      ['Tile the region', 'Cut it into tiny cells. Interior edges are traversed twice in opposite directions and cancel.'],
      ['One cell', S`Around a tiny rectangle the circulation is about $(Q_x-P_y)\,dx\,dy$. That is the meaning of curl. For a tiny box the outflow is about $\nabla\cdot\mathbf F\,dV$.`],
      ['Sum and limit', 'Adding cells leaves only the outer boundary. Continuity of the derivatives makes the errors vanish.']),
    cliffhanger: next('landau-math', 'vector-integral-theorems', 'What happens when you shrink the region to a point in a physical conservation law?', 'See the physics'),
    fadedExamples: [
      faded('medium', S`Find the outward flux of $\mathbf F=\langle 2x, 3y, -z\rangle$ through the sphere of radius $3$, as a multiple of $\pi$.`, [
        given('The field is smooth and the sphere is closed, so use the divergence theorem.'),
        blank('Divergence of F:', 4, '2 + 3 - 1 = 4.', 'Add the three partials.'),
        blank('Volume of the ball as a multiple of π:', 36, '$(4/3)(27) = 36$.', 'Use $(4/3)\\pi r^{3}$.'),
        blank('Flux as a multiple of π:', 144, '4 times 36.', 'Multiply.')
      ], 'No surface parametrization was needed.')
    ],
    stepBuilder: [builder('medium', S`Use Green’s theorem to find the area inside the ellipse $x=3\cos t$, $y=2\sin t$.`, [
      S`Area $=\frac12\oint x\,dy-y\,dx$, since $Q_x-P_y=1$.`,
      S`$x\,dy-y\,dx=(6\cos^2t+6\sin^2t)\,dt=6\,dt$.`,
      S`Half the integral over $[0,2\pi]$ is $\frac12\cdot12\pi$.`,
      S`Area $=6\pi$.`
    ], 'A planimeter measures area this way.')],
    matching: matching('Match each integral to the theorem that converts it:', [
      [S`Circulation around a plane curve`, 'Green: double integral of $Q_x - P_y$'],
      [S`Circulation around a space curve`, 'Stokes: flux of the curl'],
      [S`Flux out of a closed surface`, 'Divergence: triple integral of the divergence'],
      [S`Integral of a gradient along a curve`, 'Fundamental theorem for line integrals']
    ]),
    exercises: [
      mc('easy', 'The divergence theorem requires the surface to be', ['open with a boundary', 'closed, bounding a solid, oriented outward', 'flat', 'a sphere'], 1, 'It bounds a volume.', 'The solid must be enclosed.', ['An open surface encloses no volume.', 'A flat surface cannot enclose a solid.', 'Any piecewise smooth closed boundary works.']),
      mc('easy', S`For Stokes’ theorem, two surfaces with the same oriented boundary, with $\mathbf F$ smooth on both, have curl flux that is`, ['equal', 'opposite', 'proportional to area', 'unrelated'], 0, 'Both equal the same line integral.', 'Each equals the circulation around the shared rim.', ['Opposite would mean opposite orientations.', 'Area does not enter.', 'The theorem ties them together.']),
      mc('medium', 'Which field on which region allows Green’s theorem?', [S`$\mathbf r/|\mathbf r|^2$ on the unit disk`, S`$\langle x y, x^2\rangle$ on the unit disk`, S`$\langle -y,x\rangle/(x^2+y^2)$ on the unit disk`, S`$\langle \ln x, y\rangle$ on the disk centered at the origin`], 1, 'Smooth on the whole region.', 'Polynomials are smooth everywhere.', ['Undefined at the origin, inside the disk.', 'Undefined at the origin, inside the disk.', 'ln x is undefined for x ≤ 0.']),
      mc('medium', S`A student says: the curl of the vortex field is zero, so its integral around any closed curve is zero. The statement is true for which curves?`, ['All closed curves', 'Only curves that do not wind around the origin', 'Only circles', 'No curves'], 1, 'Where is the field undefined?', 'If the curve bounds a region free of the origin, Green applies.', ['The unit circle gives 2π.', 'Shape does not matter, only winding.', 'Loops away from the origin give zero.']),
      mc('hard', S`$C$ is the unit circle in the $xy$-plane, counterclockwise. Using the hemisphere below the plane, which normal direction matches Stokes’ theorem?`, ['Outward from the ball, which points down at the bottom', 'Into the ball, which points up at the bottom', 'Either one', 'Horizontal'], 1, 'The rim must circulate counterclockwise relative to the normal.', 'The flat disk with upward normal deforms to the lower cup with normal pointing up and inward.', ['That induces the clockwise rim and flips the sign.', 'The sign depends on the choice.', 'The normal must be perpendicular to the surface.']),
      mc('hard', S`Which integral is $0$ for every closed surface and every smooth $\mathbf G$ on all of space?`, [S`Flux of $\mathbf G$`, S`Flux of $\nabla\times\mathbf G$`, S`$\iiint\nabla\cdot\mathbf G\,dV$`, S`Flux of $\nabla f$`], 1, 'What is the divergence of a curl?', S`$\nabla\cdot(\nabla\times\mathbf G)=0$ for twice continuously differentiable $\mathbf G$, so the flux vanishes.`, ['A source field has nonzero flux.', 'That equals the flux of G, which need not vanish.', 'f = x² + y² + z² has positive flux.'])
    ],
    freeResponse: [
      fr('easy', S`A simple closed curve is traced counterclockwise. The circulation of $\langle -y,x\rangle$ around it is $14$. Find the area it encloses.`, 7, 1e-4, () => Math.PI * solve(r => circle((x, y) => [-y, x], r) - 14, 0.1, 5) ** 2, S`$Q_x-P_y=2$, so the circulation is twice the area. The area is $7$ whatever the shape.`, 'What does Green’s theorem say about this field?'),
      fr('easy', S`Find the outward flux of $\langle x,y,z\rangle$ through the surface of the cube $[0,2]^3$.`, 24, 1e-6, () => 2 * 4 + 2 * 4 + 2 * 4, 'Divergence 3 times volume 8.', 'Use the divergence theorem. Check with three faces.'),
      fr('medium', S`Find $\oint (3y)\,dx+(7x)\,dy$ counterclockwise around a region of area $5$.`, 20, 1e-6, () => (7 - 3) * 5, 'The integrand $Q_x - P_y$ is 4.', 'Compute $Q_x - P_y$.'),
      fr('medium', S`Find the circulation of the vortex field $\left\langle\frac{-y}{x^2+y^2},\frac{x}{x^2+y^2}\right\rangle$ counterclockwise around the circle of radius $5$ centered at the origin, to 2 decimals.`, 6.28, 0.01, () => circle(vortex, 5), '2π for every radius.', 'The hole matters.'),
      fr('medium', S`Find the circulation of $\left\langle\frac{-y}{x^2+y^2},\frac{x}{x^2+y^2}\right\rangle$ around the circle of radius $1$ centered at $(3,0)$.`, 0, 1e-6, () => circle(vortex, 1, 3, 0), 'The disk avoids the origin, so Green’s theorem gives 0.', 'Is the singularity inside?'),
      fr('medium', S`Find the outward flux of $\langle x^3,y^3,z^3\rangle$ through the unit sphere, to 2 decimals.`, 7.54, 0.01, () => double((r, p) => 3 * r * r * r * r * Math.sin(p) * TAU, 0, 1, 0, Math.PI, 100), S`Divergence $3r^2$ gives $3\cdot\frac{4\pi}{5}=\frac{12\pi}{5}\approx7.54$.`, 'Integrate 3r² in spherical coordinates.'),
      fr('medium', S`$\nabla\times\mathbf F=\langle0,0,3\rangle$. Find the circulation around a triangle in the plane $z=1$ with vertices $(0,0,1),(4,0,1),(0,2,1)$, counterclockwise from above.`, 12, 1e-6, () => double(() => 3, 0, 4, 0, x => 2 - x / 2, 100), '3 times the area 4.', 'Flux of the curl through the flat triangle.'),
      fr('hard', S`Find the upward flux of $\langle x,y,z+2\rangle$ through the paraboloid $z=1-x^2-y^2$, $z\ge0$, to 2 decimals.`, 11, 0.01, () => double(r => (2 * r * r + (1 - r * r) + 2) * r * TAU, 0, 1, 0, 1, 100), S`Closed flux is $3\cdot\frac\pi2$. The lid $z=0$ with $\mathbf n=-\mathbf k$ gives $-2\pi$. Curved flux $=\frac{3\pi}{2}+2\pi=\frac{7\pi}{2}\approx11.00$.`, 'Close with the disk, then subtract its flux.'),
      fr('hard', S`A field has $\nabla\cdot\mathbf F=0$ between two spheres. The outward flux through the inner sphere is $11$. Find the outward flux through the outer sphere.`, 11, 1e-6, () => 11 / (4 * Math.PI) * double(p => Math.sin(p), 0, Math.PI, 0, TAU, 100), 'The shell has zero total outflow, so outer equals inner.', 'Apply the theorem to the shell.'),
      fr('hard', S`Find the flux of $\mathbf r/|\mathbf r|^3$ outward through the surface of the cube $[-1,1]^3$, to 2 decimals.`, 12.57, 0.01, () => 6 * double((x, y) => 1 / (x * x + y * y + 1) ** 1.5, -1, 1, -1, 1, 100), S`A small sphere around the origin has flux $4\pi$ and the region between has zero divergence, so the cube also gives $4\pi\approx12.57$.`, 'Replace the cube with a sphere.'),
      fr('hard', S`Let $\mathbf F=\langle z,x,y\rangle$ and $C$ the boundary of the triangle with vertices $(1,0,0),(0,1,0),(0,0,1)$, counterclockwise seen from the side of $(1,1,1)$. Find the circulation.`, 1.5, 1e-6, () => { const F = p => [p[2], p[0], p[1]]; const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; return sum(v.map((a, i) => { const b = v[(i + 1) % 3]; return simpson(t => sum(F(a.map((c, k) => c + (b[k] - c) * t)).map((f, k) => f * (b[k] - a[k]))), 0, 1, 4); })); }, S`Curl is $\langle1,1,1\rangle$. On $x+y+z=1$ with $\mathbf n\,dS=\langle1,1,1\rangle dA$ the flux is $3\cdot\frac12=1.5$.`, 'Use Stokes on the flat triangle.'),
      fr('medium', S`Use $\frac12\oint x\,dy-y\,dx$ to find the area enclosed by $x=2\cos t$, $y=5\sin t$, to 2 decimals.`, 31.42, 0.01, () => 0.5 * simpson(t => 2 * Math.cos(t) * 5 * Math.cos(t) + 5 * Math.sin(t) * 2 * Math.sin(t), 0, TAU, 100), '10π.', 'The integrand is constant.')
    ],
    multiPart: [
      { difficulty: 'hard', question: S`Verify the divergence theorem for $\mathbf F=\langle0,0,z^2\rangle$ on the unit cube $[0,1]^3$.`, parts: [
        part(S`Find $\nabla\cdot\mathbf F$ at $z=0.5$.`, 1, 1e-6, () => diff(z => z * z, 0.5), 'div F = 2z.'),
        part('Find the volume integral of the divergence.', 1, 1e-6, () => double((x, z) => 2 * z, 0, 1, 0, 1, 10), '∫₀¹ 2z dz = 1.'),
        part('Find the flux through the top face.', 1, 1e-9, () => double(() => 1, 0, 1, 0, 1, 10), 'F · n = 1.'),
        part('Check: total flux through all six faces.', 1, 1e-9, () => double(() => 1 ** 2, 0, 1, 0, 1, 10) - double(() => 0 ** 2, 0, 1, 0, 1, 10), 'Bottom is zero and the sides are tangent.')
      ], completionMessage: 'Both sides equal 1.' },
      { difficulty: 'hard', question: S`Explore $\mathbf F=\left\langle\frac{-y}{x^2+y^2},\frac{x}{x^2+y^2}\right\rangle$ on the ring $1\le r\le 3$.`, parts: [
        part(S`Circulation on the outer circle, counterclockwise, to 2 decimals.`, 6.28, 0.01, () => circle(vortex, 3), '2π.'),
        part('Circulation on the inner circle, counterclockwise, to 2 decimals.', 6.28, 0.01, () => circle(vortex, 1), '2π.'),
        part('Total circulation with the ring on the left (outer counterclockwise, inner clockwise).', 0, 1e-6, () => circle(vortex, 3) - circle(vortex, 1), 'This matches the zero curl integral over the ring.')
      ], completionMessage: 'Green’s theorem holds on the ring, where the field is smooth.' }
    ],
    strategySelect: [
      ss('medium', S`Flux of a field with $\nabla\cdot\mathbf F=5$ out of a complicated but closed smooth solid of known volume.`, ['Parametrize the surface', 'Multiply 5 by the volume', 'Use Stokes’ theorem', 'Use a line integral'], 1, 'The theorem converts the flux into a volume integral of a constant.', ['Needlessly hard.', 'Stokes concerns curl and a boundary curve.', 'A closed surface has no boundary curve.']),
      ss('medium', S`Circulation of $\langle e^{x^2},\;x\,,\;0\rangle$ around the unit circle in $z=0$.`, ['Integrate directly', 'Use Stokes or Green with curl k', 'Use the divergence theorem', 'Claim zero because the field is smooth'], 1, 'The troublesome term has no curl, and $Q_x - P_y = 1$ gives $\\pi$.', ['The exponential term resists direct integration.', 'Divergence applies to closed surfaces.', 'Smooth fields can have nonzero circulation.']),
      ss('hard', 'Flux of a smooth field through an open cup whose rim is a circle in z = 0.', ['Apply the divergence theorem directly', 'Close it with a flat disk, apply the theorem, subtract the disk flux', 'Use Stokes with the field itself', 'Flux through open surfaces is zero'], 1, 'The disk is easy and closes the region.', ['The surface is not closed.', 'Stokes needs a curl, and F may not be one.', 'Open surfaces can carry flux.'])
    ],
    flashCards: [
      card('State Green’s theorem with hypotheses.', 'Counterclockwise piecewise smooth boundary, P and Q with continuous partials on an open set containing the region.'),
      card('Right-hand rule for Stokes', 'Thumb along the normal, fingers give the boundary direction.'),
      card('When may you swap one surface for another in Stokes?', 'When both have the same oriented boundary and the field has continuous partials near both surfaces.'),
      card('Why can a zero-curl field have circulation?', 'Its domain has a hole inside the loop.'),
      card('Divergence theorem', 'Outward flux equals the volume integral of the divergence.')
    ],
    verificationHabits: [
      habit('Failure condition', 'Check both the interior of the region and its boundary for points where the field or its derivatives are undefined.'),
      habit('Sign', 'State the orientation before computing.'),
      habit('Symmetry', 'Odd integrands over symmetric regions vanish.'),
      habit('Special value', 'Test the theorem on a unit disk or cube.')
    ],
    counterexamples: [
      counter('A field with zero curl is a gradient.', 'The vortex field has zero curl on the punctured plane, yet its circulation around the unit circle is 2π. A gradient would give 0.', 'The domain must be simply connected.'),
      counter('A field with zero divergence has zero flux through every closed surface.', S`$\mathbf r/|\mathbf r|^3$ has zero divergence away from the origin, and flux $4\pi$ through the unit sphere.`, 'The field must be smooth throughout the enclosed solid.')
    ]
  });

  /* ---------- Continuous distributions ---------- */
  const expCdf = (x, rate) => (x <= 0 ? 0 : simpson(t => rate * Math.exp(-rate * t), 0, x, 2000));
  window.DeepenContent.addTopic('probability-statistics', {
    id: 'continuous-distributions',
    title: 'Continuous Distributions',
    description: 'Reading probability as area under a density, moving between densities, cumulative probabilities and quantiles, and choosing a model.',
    intuitionLab: false,
    foundationRefs: [
      ref('probability-statistics', 'random-variables', 'Random variables, expected value, and variance carry over to the continuous case.'),
      ref('calculus1', 'integration-ftc', 'Area under a curve and the fundamental theorem connect density and cumulative probability.')
    ],
    prereqRecap: [
      { term: 'Random variable', definition: 'A number determined by a random outcome.' },
      { term: 'Complement rule', definition: S`$P(\text{not }A)=1-P(A)$.` },
      { term: 'Area under a curve', definition: S`$\int_a^b f(x)\,dx$. For flat and straight pieces, rectangle and triangle areas suffice.` }
    ],
    hook: puzzle('Point probabilities in a continuous interval', S`Suppose a bus arrival time is distributed uniformly over the next $10$ minutes, so the probability of arriving in the first $3$ minutes is $0.3$. For any single exact instant such as $3.000\ldots$ minutes, the interval width is zero and the probability is $0$, while intervals of positive length retain positive probability equal to the area under the density curve.`),
    whyExists: { html: S`<p><strong>Purpose.</strong> Waiting times, lengths, masses, and measurement errors take values across continuous intervals instead of discrete counts. Continuous probability models assign probabilities to intervals by integrating a nonnegative density function.</p>` },
    concept: { html: S`
      <h4>Density is height, probability is area</h4>
      <p>A density $f$ is never negative and has total area $1$. The probability that $X$ lands between $a$ and $b$ is the area above that interval. A single point has zero width, so $P(X=c)=0$, and $P(X \le c)=P(X < c)$. A density value is probability per unit of $x$. It can exceed $1$: a uniform variable on $[0,0.5]$ has height $2$.</p>
      <h4>The cumulative distribution function</h4>
      <p>$F(x)=P(X\le x)$ is the area to the left of $x$. It never decreases, starts near $0$, and ends near $1$. Interval probability is a difference: $P(a < X \le b)=F(b)-F(a)$. Where $f$ is continuous, $F'(x)=f(x)$.</p>
      <h4>Quantiles run backward</h4>
      <p>The $p$ quantile $q$ satisfies $F(q)=p$. The median is the $0.5$ quantile. The 90th percentile is the value below which 90% of the probability lies.</p>
      <h4>Uniform and exponential</h4>
      <p>Uniform on $[a,b]$: height $\frac1{b-a}$, so probability is proportional to length. Its mean is $\frac{a+b}2$ and its variance $\frac{(b-a)^2}{12}$.</p>
      <p>Exponential with rate $\lambda$: $f(x)=\lambda e^{-\lambda x}$ for $x\ge0$, so $P(X > x)=e^{-\lambda x}$ and the mean is $\frac1\lambda$. It models the wait for an event that occurs at a constant rate. It is memoryless: $P(X > s+t\mid X > s)=P(X > t)$.</p>
      <h4>Normal</h4>
      <p>A normal variable with mean $\mu$ and standard deviation $\sigma > 0$ becomes standard after $z=\frac{x-\mu}{\sigma}$. Write $\Phi(z)$ for the standard normal cumulative probability. Useful values: $\Phi(1)\approx0.8413$, $\Phi(1.645)\approx0.95$, $\Phi(1.96)\approx0.975$, $\Phi(2)\approx0.9772$. Symmetry gives $\Phi(-z)=1-\Phi(z)$.</p>
      <p>Example: heights with $\mu=170$ and $\sigma=8$ cm. $P(X \le 186)=\Phi(2)\approx0.977$. The 97.5th percentile is $170+1.96(8)\approx185.7$ cm.</p>
      <h4>Why the complement and symmetry save work</h4>
      <p>Tables and calculators report area to the left. For an upper tail, subtract from $1$: $P(X > 186)=1-\Phi(2)\approx0.023$. For an interval centered at the mean, use symmetry: $P(-z < Z < z)=2\Phi(z)-1$. These moves are legal because the total area is $1$ and the normal curve is a mirror image about $\mu$. A skewed density has no such mirror, so compute each tail separately there.</p>
      <h4>Mean and variance as integrals</h4>
      <p>Sums become integrals weighted by the density: $\mu=\int x f(x)\,dx$ and $\sigma^2=\int (x-\mu)^2 f(x)\,dx$. For $f=2x$ on $[0,1]$, $\mu=\int_0^1 2x^2\,dx=\frac23$. The mean is the balance point of the area, and it can differ from the median, which splits the area in half. A long tail drags the balance point toward it.</p>
      <h4>Which direction is the question?</h4>
      <p>Distinguish whether a problem asks for a probability or a quantile. Asking for the fraction of bolts longer than $50.3$ mm gives a value and requires a cumulative probability from $F$, whereas asking for the length exceeded by $5$ percent of bolts gives a tail area and requires solving $F(q) = 0.95$ for the quantile $q$. Sketching the density curve with the shaded region identifies which direction is needed before computing.</p>` },
    definition: { html: S`<p>$X$ is continuous with density $f$ when $P(a\le X\le b)=\int_a^b f(x)\,dx$ for all $a\le b$, with $f\ge0$ and $\int_{-\infty}^\infty f=1$.</p>` },
    formalDefinitions: [
      def('Density', S`$f(x)\ge0$, $\int f=1$`, S`A nonnegative integrable function whose integrals over intervals give the probabilities of those intervals.`),
      def('Cumulative distribution function', S`$F(x)=P(X\le x)$`, S`Defined for every random variable. It is nondecreasing and right continuous, with limits $0$ and $1$. If $f$ is continuous at $x$, then $F'(x)=f(x)$.`),
      def('Quantile', S`$q_p$`, S`For $0 < p < 1$, the smallest $q$ with $F(q)\ge p$. When $F$ is continuous and increasing it is the solution of $F(q)=p$.`),
      def('Expected value', S`$E[X]=\int x f(x)\,dx$`, S`Defined when $\int|x|f(x)\,dx$ is finite.`),
      def('Exponential distribution', S`$P(X > x)=e^{-\lambda x}$`, S`For rate $\lambda > 0$ and $x\ge0$. The density is $0$ for negative $x$.`)
    ],
    examples: [
      { title: 'From density to percentile', problem: S`$f(x)=2x$ on $[0,1]$ and $0$ elsewhere. Find $P(X > 0.5)$ and the median.`, steps: [
        step('Check', 'Area is a triangle with base 1 and height 2, which equals 1.', 'A density must have total area 1.'),
        step('Build F', S`$F(x)=x^2$ on $[0,1]$.`, 'Area from 0 to x.'),
        step('Upper probability', S`$1-F(0.5)=0.75$.`, 'Complement rule.'),
        step('Median', S`$x^2=0.5$ gives $x\approx0.707$.`, 'Solve F(q) = 0.5.')
      ] },
      { title: 'Waiting for a call', problem: 'Calls arrive at a constant rate of 3 per hour. Find the chance of waiting more than 30 minutes.', steps: [
        step('Model', S`$X\sim$ exponential with $\lambda=3$ per hour.`, 'Constant rate and independent arrivals.'),
        step('Units', S`$30$ minutes is $0.5$ hour.`, 'Rate and time must share a unit.'),
        step('Compute', S`$P(X > 0.5)=e^{-1.5}\approx0.223$.`, 'Use the survival function.')
      ] },
      { title: 'A normal tolerance', problem: S`Bolt lengths are normal with mean $50.0$ mm and SD $0.2$ mm. What fraction fall within $49.7$ to $50.3$?`, steps: [
        step('Standardize', S`$z=\pm1.5$.`, 'Subtract the mean and divide by the SD.'),
        step('Area', S`$\Phi(1.5)-\Phi(-1.5)=2(0.9332)-1$.`, 'Symmetry.'),
        step('Result', 'About 0.866.', 'So about 13 percent are rejected.')
      ] }
    ],
    background: { title: 'Choosing a model', content: '<p>Model selection depends on the physical or statistical mechanism generating the observations: uniform distributions model values spread evenly over a fixed interval, exponential distributions model waiting times between constant-rate independent events, and normal distributions approximate sums of many small independent effects. Because any distributional assumption can fail, inspect a plot of the sample data before relying on the model.</p>' },
    stuckGuide: stuck('Continuous probability strategy', [
      'Sketch the density and shade the wanted area.',
      'Name the model and its parameters with units.',
      'Use the complement for upper tails.',
      'For percentiles, set the cumulative probability and solve backward.',
      'Check the answer lies between 0 and 1.'
    ]),
    selfStudyGuide: guide('Method notes', 'Area answers probability questions. Inversion answers percentile questions.',
      'Decide whether you need a probability from a value or a value from a probability.',
      'Use geometry for flat densities, the survival function for exponential, z-scores for normal.',
      'As an interval shrinks, probability tends to zero while the density stays fixed.',
      'Using a normal model for skewed data such as incomes or waiting times gives badly wrong tails.'),
    universityWalkthrough: walk('Density, distribution, quantile', 'Three views of one object.',
      ['Fundamental theorem', 'F is the integral of f, so differentiating F recovers f at points of continuity.'],
      ['Memorylessness', S`$P(X > s+t\mid X > s)=\frac{e^{-\lambda(s+t)}}{e^{-\lambda s}}=e^{-\lambda t}$. Among continuous waiting times only the exponential has this property.`],
      ['Simulation', S`If $U$ is uniform on $(0,1)$ then $F^{-1}(U)$ has distribution $F$, for continuous increasing $F$. Computers generate samples this way.`]),
    cliffhanger: next('probability-statistics', 'joint-distributions', 'One variable is described by one curve. How do you describe two that may move together?', 'Study two variables'),
    fadedExamples: [
      faded('medium', S`Waiting time is uniform on $[2,12]$ minutes. Find the 80th percentile.`, [
        given(S`$F(x)=\frac{x-2}{10}$ on the interval.`),
        blank('Set F(q) equal to what number?', 0.8, 'The 80th percentile has cumulative probability 0.8.', 'Convert the percent to a decimal.'),
        blank('Value of q in minutes:', 10, 'q = 2 + 0.8 × 10.', 'Solve $(q - 2)/10 = 0.8$.')
      ], 'You ran the cumulative function backward.')
    ],
    stepBuilder: [builder('medium', S`Find the median of an exponential variable with rate $\lambda$.`, [
      S`Set $F(q)=0.5$.`,
      S`$1-e^{-\lambda q}=0.5$, so $e^{-\lambda q}=0.5$.`,
      S`$-\lambda q=\ln 0.5$.`,
      S`$q=\ln 2/\lambda$, which is below the mean $1/\lambda$.`
    ], 'A long right tail pulls the mean above the median.')],
    exercises: [
      mc('easy', 'For a continuous random variable, P(X = 4) equals', ['the density at 4', '0', 'F(4)', '1 − F(4)'], 1, 'A single point has no width.', 'Area over one point is zero.', ['A density is a rate, not a probability.', 'F(4) is the probability of at most 4.', 'That is the probability above 4.']),
      mc('easy', 'A density takes the value 3 at some point. This is', ['impossible', 'allowed, because probability is area', 'allowed only for discrete variables', 'a sign the area exceeds 1'], 1, 'Consider the uniform distribution on $[0, 1/3]$.', 'Height 3 over width $1/3$ has area 1.', ['Heights are not probabilities.', 'Discrete variables have no density here.', 'A tall narrow density can have area 1.']),
      mc('medium', S`A part has lasted $5$ years. Its lifetime is exponential with mean $10$ years. The chance it lasts at least $3$ more years is`, [S`$e^{-0.8}$`, S`$e^{-0.3}$`, S`$e^{-0.5}$`, S`$1-e^{-0.3}$`], 1, 'Use memorylessness.', S`$P(X > 3)=e^{-3/10}$.`, ['That is the unconditional chance of lasting 8 years.', 'That is the chance of lasting the first 5 years.', 'That is the chance of failing within 3 more years.']),
      mc('medium', 'A cumulative distribution graph rises steeply near 20 and is flat from 30 to 40. What does the flat part say?', ['Values from 30 to 40 are very likely', 'There is almost no probability between 30 and 40', 'The density is constant and positive there', 'The median is in that range'], 1, 'The slope of F is the density.', 'No rise means no added probability.', ['Likely regions make F climb.', 'A positive constant density makes F rise in a straight line.', 'A flat stretch need not contain the median.']),
      mc('hard', S`A student models incomes with mean $50$ and SD $40$ (thousand USD) as normal. What is the clearest objection?`, ['The SD must be smaller than 10', 'The model gives sizable probability to negative incomes', 'A normal model has no percentiles', 'The mean of a normal must be 0'], 1, 'Compute the z-score of zero income.', S`$z=-1.25$, so about 11% of the model lies below zero.`, ['Any positive SD is allowed.', 'Every normal has percentiles.', 'Any mean is allowed.']),
      mc('hard', S`$X$ is standard normal. Which is largest?`, [S`$P(0 < X < 0.5)$`, S`$P(0.5 < X < 1)$`, S`$P(1 < X < 1.5)$`, S`$P(2 < X < 3)$`], 0, 'Equal widths, compare heights.', 'The density is highest near 0.', ['The density is lower there than between 0 and 0.5.', 'The density has already fallen well below its peak.', 'Twice the width still sits far out in the tail: about 0.02.'])
    ],
    freeResponse: [
      fr('easy', S`$X$ is uniform on $[0,8]$. Find $P(2\le X\le 5)$.`, 0.375, 1e-9, () => simpson(() => 1 / 8, 2, 5, 10), '$3/8$.', 'Length over total length.'),
      fr('easy', S`$X$ is uniform on $[4,10]$. Find the variance.`, 3, 1e-6, () => simpson(x => (x - 7) ** 2 / 6, 4, 10, 10), '$36/12 = 3$.', 'Use (b − a)²/12.'),
      fr('medium', S`A density is $f(x)=c(4-x)$ on $[0,4]$. Find $c$.`, 0.125, 1e-9, () => 1 / simpson(x => 4 - x, 0, 4, 10), 'The triangle area is 8c, so $c = 1/8$.', 'Total area is 1.'),
      fr('medium', S`For $f(x)=\frac{4-x}{8}$ on $[0,4]$, find $P(X > 2)$.`, 0.25, 1e-9, () => simpson(x => (4 - x) / 8, 2, 4, 10), 'The small triangle has base 2 and height $1/4$.', 'Shade the area to the right of 2.'),
      fr('medium', S`Waiting time is exponential with mean $4$ minutes. Find $P(X < 2)$ to 3 decimals.`, 0.393, 0.001, () => expCdf(2, 1 / 4), S`$1-e^{-0.5}\approx0.393$.`, 'The rate is $1/4$ per minute.'),
      fr('medium', S`Find the 90th percentile, to 2 decimals, of an exponential wait with rate $0.5$ per minute.`, 4.61, 0.01, () => solve(q => expCdf(q, 0.5) - 0.9, 0, 30), S`$q=\frac{\ln 10}{0.5}\approx4.61$ minutes.`, 'Set the survival probability to 0.1.'),
      fr('medium', S`Scores are normal with mean $500$ and SD $100$. Find $P(X > 650)$ to 3 decimals.`, 0.067, 0.001, () => 1 - Phi(1.5), S`$z=1.5$, so $1-0.9332\approx0.067$.`, 'Standardize first.'),
      fr('medium', S`Fill volumes are normal with mean $355$ mL and SD $4$ mL. Find the volume, to 1 decimal, exceeded by only 5% of cans.`, 361.6, 0.05, () => 355 + 4 * zq(0.95), S`$355+1.645(4)\approx361.6$ mL.`, 'This is the 95th percentile.'),
      fr('hard', S`A normal variable has $P(X < 40)=0.1587$ and $P(X < 70)=0.9772$. Find the standard deviation, to the nearest whole number.`, 10, 0.5, () => (70 - 40) / (zq(0.9772) - zq(0.1587)), 'The z-values are −1 and 2, so 3σ = 30.', 'Convert both probabilities to z.'),
      fr('hard', S`A CDF is $F(x)=1-\frac{1}{x^2}$ for $x\ge1$ and $0$ below. Find $E[X]$.`, 2, 1e-4, () => simpson(u => (u === 0 ? 2 : (1 / u) * (2 * u ** 3) / (u * u)), 0, 1, 2000), S`$f=2x^{-3}$, so $E[X]=\int_1^\infty 2x^{-2}dx=2$.`, 'Differentiate F for the density.'),
      fr('hard', S`Two independent waits are exponential with rate $1$ per hour. Find the chance both exceed $1$ hour, to 3 decimals.`, 0.135, 0.001, () => (1 - expCdf(1, 1)) ** 2, S`$e^{-2}\approx0.135$.`, 'Multiply independent probabilities.'),
      fr('medium', S`A table gives $F(1)=0.2$, $F(3)=0.55$, $F(6)=0.9$. Find $P(1 < X\le 6)$.`, 0.7, 1e-9, () => 0.9 - 0.2, 'Subtract: 0.9 − 0.2.', 'Use F(b) − F(a).')
    ],
    multiPart: [
      { difficulty: 'hard', question: S`A lifetime has density $f(t)=\frac{3t^2}{8}$ for $0\le t\le 2$ years.`, parts: [
        part('Check the total area.', 1, 1e-9, () => simpson(t => 3 * t * t / 8, 0, 2, 100), 't³/8 at 2 equals 1.'),
        part('Find F(1).', 0.125, 1e-9, () => simpson(t => 3 * t * t / 8, 0, 1, 100), '$1/8$.'),
        part('Find the median, to 3 decimals.', 1.587, 0.001, () => solve(q => q ** 3 / 8 - 0.5, 0, 2), '$q = 4^{1/3}$.'),
        part('Find the mean.', 1.5, 1e-9, () => simpson(t => t * 3 * t * t / 8, 0, 2, 100), '$3 \\cdot 16/32 = 1.5$.'),
        part('Check: the mean minus the median, to 3 decimals. A negative value matches a tail on the left.', -0.087, 0.001, () => 1.5 - Math.cbrt(4), 'The mean sits below the median.')
      ], completionMessage: 'A left tail pulls the mean below the median.' },
      { difficulty: 'medium', question: 'Parcel weights are normal with mean 2.0 kg and SD 0.3 kg.', parts: [
        part('z-score of 2.45 kg:', 1.5, 1e-9, () => (2.45 - 2) / 0.3, '0.45 / 0.3.'),
        part('P(weight ≤ 2.45), to 3 decimals:', 0.933, 0.001, () => Phi(1.5), 'Φ(1.5).'),
        part('Weight of the 2.5th percentile in kg, to 2 decimals:', 1.41, 0.01, () => 2 + 0.3 * zq(0.025), '2 − 1.96(0.3).'),
        part('Check: P(2.0 − 0.6 < X < 2.0 + 0.6), to 3 decimals:', 0.954, 0.001, () => Phi(2) - Phi(-2), 'The two standard deviation rule.')
      ], completionMessage: 'Standardizing turns every normal question into one table.' }
    ],
    strategySelect: [
      ss('medium', 'You need the weight that only 1% of packages exceed, under a normal model.', ['Evaluate the density at 0.99', 'Find z with cumulative 0.99, then convert to kg', 'Compute 1% of the mean', 'Use the exponential survival function'], 1, 'This is a quantile problem.', ['A density value is not a percentile.', 'Percentiles depend on the spread too.', 'The stated model is normal.']),
      ss('medium', 'Customers arrive at a steady average rate, independently. You want the chance the next one takes more than 5 minutes.', ['Binomial count', 'Exponential survival', 'Uniform on 0 to 5', 'Normal with mean 5'], 1, 'The waiting time between events at a constant rate is exponential.', ['Binomial needs a fixed number of trials.', 'Arrival waits are not evenly spread.', 'Waiting times are skewed.']),
      ss('hard', 'A sample histogram of reaction times is strongly skewed right. You want the 95th percentile.', ['Use mean plus 1.645 SD anyway', 'Use the data percentile or a fitted skewed model', 'Use the mean', 'Claim percentiles do not exist'], 1, 'Normal quantiles misplace skewed tails.', ['That assumes symmetry.', 'The mean is not the 95th percentile.', 'Every distribution has quantiles.'])
    ],
    flashCards: [
      card('What does area under a density mean?', 'The probability of landing in that interval.'),
      card('Relation between F and f', 'F is the area under f to the left; F′ = f where f is continuous.'),
      card('Exponential mean and survival', S`Mean $1/\lambda$, $P(X > x)=e^{-\lambda x}$.`),
      card('Uniform variance on [a, b]', S`$(b-a)^2/12$.`),
      card('How do you find a percentile?', 'Solve F(q) = p.')
    ],
    verificationHabits: [
      habit('Normalization', 'Confirm the total area is 1.'),
      habit('Dimensions', 'Density carries 1 over the unit of x. Probability has no unit.'),
      habit('Symmetry', 'For a normal model, equal distances from the mean give equal tails.'),
      habit('Order of magnitude', 'For a normal model, compare with the 68, 95, 99.7 rule.')
    ],
    counterexamples: [
      counter('A probability zero event is impossible.', 'A uniform value on [0, 1] equals 0.5 with probability 0, yet some exact value occurs.', 'Zero probability for a point reflects zero width.'),
      counter('A density can never exceed 1.', 'Uniform on [0, 0.1] has density 10 everywhere on the interval.', 'Only areas are probabilities.')
    ]
  }, { after: 'random-variables' });

  /* ---------- Joint distributions ---------- */
  /* Joint table used across the lesson: rows are X = 0, 1; columns are Y = 0, 1, 2. */
  const J = [[0.1, 0.2, 0.1], [0.3, 0.1, 0.2]];
  const E = (table, f) => sum(table.map((row, x) => sum(row.map((p, y) => p * f(x, y)))));
  const cov = table => E(table, (x, y) => x * y) - E(table, x => x) * E(table, (x, y) => y);
  const jointHtml = htmlTable(['', 'Y = 0', 'Y = 1', 'Y = 2'], [['X = 0', '0.10', '0.20', '0.10'], ['X = 1', '0.30', '0.10', '0.20']]);
  const dice = f => { let total = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) total += f(a, b) / 36; return total; };
  window.DeepenContent.addTopic('probability-statistics', {
    id: 'joint-distributions',
    title: 'Joint Distributions & Covariance',
    description: 'Two random quantities at once: joint, marginal, and conditional distributions, independence, covariance, and the variance of a sum.',
    intuitionLab: false,
    foundationRefs: [
      ref('probability-statistics', 'conditional-probability-bayes', 'Conditional probability is the rule that builds conditional distributions.'),
      ref('probability-statistics', 'random-variables', 'Expected value and variance are extended to pairs.'),
      ref('probability-statistics', 'continuous-distributions', 'Densities and areas, extended to two variables.')
    ],
    prereqRecap: [
      { term: 'Conditional probability', definition: S`$P(A\mid B)=P(A\text{ and }B)/P(B)$ for $P(B) > 0$.` },
      { term: 'Independent events', definition: S`$P(A\text{ and }B)=P(A)P(B)$.` },
      { term: 'Expected value and variance', definition: S`$E[X]$ is the long-run mean. $\operatorname{Var}(X)=E[X^2]-E[X]^2$.` }
    ],
    hook: puzzle('Variance of a two-asset mix', S`Two assets each have mean return $5$ and standard deviation $10$, and an equal-weight portfolio invests half in each. Depending on the correlation $\rho$ between the two returns, the portfolio standard deviation equals $10$ when $\rho = 1$, falls below $10$ when $\rho < 1$, and reaches $0$ when $\rho = -1$.`),
    whyExists: { html: S`<p><strong>Purpose.</strong> Many measurements such as height and weight or paired outcomes vary simultaneously. Marginal distributions describe each variable separately, whereas a joint distribution records their combined probabilities and covariance quantifies their linear association.</p>` },
    concept: { html: S`
      <h4>The joint table</h4>
      <p>For discrete $X$ and $Y$, the joint probability $p(x,y)=P(X=x,\;Y=y)$ fills a table whose entries total $1$. Take the table below.</p>
      ${jointHtml}
      <h4>Marginals: add across</h4>
      <p>The distribution of $X$ alone is each row total: $0.4$ and $0.6$. For $Y$ use column totals: $0.4$, $0.3$, $0.3$. Adding is legal because the events in a row are disjoint and together cover the row.</p>
      <h4>Conditionals: slice and rescale</h4>
      <p>$P(Y=y\mid X=x)=p(x,y)/p_X(x)$, for $p_X(x) > 0$. In the row $X=1$ divide $0.3,0.1,0.2$ by $0.6$ to get $\frac12,\frac16,\frac13$. Dividing restores a total of $1$.</p>
      <h4>Independence</h4>
      <p>$X$ and $Y$ are independent when $p(x,y)=p_X(x)p_Y(y)$ for every cell. One failing cell is enough to disprove it. Here $p(0,0)=0.1$, while $0.4\times0.4=0.16$. So they are dependent.</p>
      <h4>Covariance and correlation</h4>
      <p>$\operatorname{Cov}(X,Y)=E[(X-\mu_X)(Y-\mu_Y)]=E[XY]-E[X]E[Y]$. Positive means they tend to move together. Correlation $\rho=\operatorname{Cov}/(\sigma_X\sigma_Y)$ lies in $[-1,1]$ and measures linear association. Independence forces zero covariance when the means are finite. The converse fails: $Y=X^2$ with $X$ uniform on $\{-1,0,1\}$ has zero covariance and total dependence.</p>
      <h4>Sums</h4>
      <p>Expectation is always linear: $E[X+Y]=E[X]+E[Y]$. Variance has a cross term: $\operatorname{Var}(aX+bY)=a^2\operatorname{Var}X+b^2\operatorname{Var}Y+2ab\operatorname{Cov}(X,Y)$. For independent variables the cross term vanishes. In the two-asset example, an equal-weight mix gives variance $50+50\rho$. It is $100$ only if $\rho=1$, and it reaches $0$ if $\rho=-1$.</p>
      <h4>Continuous pairs</h4>
      <p>Replace sums by double integrals over a joint density $f(x,y)$. The marginal is $f_X(x)=\int f(x,y)\,dy$ and the conditional density is $f(x,y)/f_X(x)$.</p>
      <h4>Computing covariance from the table</h4>
      <p>For the table above, $E[X]=0(0.4)+1(0.6)=0.6$ and $E[Y]=0(0.4)+1(0.3)+2(0.3)=0.9$. For $E[XY]$, multiply each cell by its two values and add. Only the cells with both values nonzero matter: $1\cdot1\cdot0.1+1\cdot2\cdot0.2=0.5$. So the covariance is $0.5-0.54=-0.04$. A small negative value says the two lean slightly in opposite directions.</p>
      <h4>Check the support first</h4>
      <p>For densities, look at where $f$ is positive. On a disk or a triangle, knowing $x$ changes the range left for $y$, so the two cannot be independent. A region in one piece avoids this only when it is a rectangle with sides parallel to the axes, possibly infinite. A rectangle does not prove independence. The density must also split into a function of $x$ times a function of $y$. For instance, $x+y$ on the unit square has a square support and still fails to split.</p>` },
    definition: { html: S`<p>The joint distribution of $(X,Y)$ assigns probabilities to pairs. Discrete: $p(x,y)\ge0$ with $\sum p=1$. Continuous: $P((X,Y)\in A)=\iint_A f(x,y)\,dA$.</p>` },
    formalDefinitions: [
      def('Marginal distribution', S`$p_X(x)=\sum_y p(x,y)$`, 'The distribution of one variable, found by summing (or integrating) over the other.'),
      def('Conditional distribution', S`$p(y\mid x)=p(x,y)/p_X(x)$`, S`Defined for $x$ with $p_X(x) > 0$. For densities, for $x$ with $f_X(x) > 0$.`),
      def('Independence', S`$p(x,y)=p_X(x)\,p_Y(y)$`, S`For all pairs. For densities, $f(x,y)=f_X(x)f_Y(y)$ for all pairs outside a set of zero area.`),
      def('Covariance', S`$E[XY]-E[X]E[Y]$`, S`Requires $E|X|$, $E|Y|$, and $E|XY|$ finite. Finite variances are sufficient.`),
      def('Correlation', S`$\rho=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}$`, S`Requires finite nonzero variances. $|\rho|=1$ exactly when $Y$ is a linear function of $X$ with probability $1$.`)
    ],
    examples: [
      { title: 'Covariance from the table', problem: 'Using the lesson table, find the covariance of X and Y.', steps: [
        step('Means', S`$E[X]=0.6$, $E[Y]=0\cdot0.4+1\cdot0.3+2\cdot0.3=0.9$.`, 'Use the marginals.'),
        step('Product mean', S`$E[XY]=1\cdot1\cdot0.1+1\cdot2\cdot0.2=0.5$.`, 'Only cells with both nonzero contribute.'),
        step('Subtract', S`$0.5-0.6(0.9)=-0.04$.`, 'The computing formula.'),
        step('Read', 'Slightly negative: larger X goes with slightly smaller Y.', 'Sign gives direction, size depends on units.')
      ] },
      { title: 'A triangular density', problem: S`$f(x,y)=2$ on $0\le y\le x\le1$. Are $X$ and $Y$ independent?`, steps: [
        step('Support', 'The region is a triangle, not a rectangle.', 'Knowing X limits Y.'),
        step('Marginals', S`$f_X=2x$, $f_Y=2(1-y)$.`, 'Integrate out the other variable.'),
        step('Compare', S`$f_Xf_Y=4x(1-y)\ne2$.`, 'Independence needs the product.'),
        step('Conclude', S`Dependent: given $X=x$, $Y$ is uniform on $[0,x]$.`, 'The conditional depends on x.')
      ] }
    ],
    background: { title: 'Where this shows up', content: '<p>Portfolio risk, sensor fusion, and measurement error all rest on covariance. Averaging readings reduces noise only as far as the errors are not correlated.</p>' },
    stuckGuide: stuck('Two-variable strategy', [
      'Draw the table or the support region first.',
      'Marginals: add along the other variable.',
      'Conditionals: pick the slice, then divide by its total.',
      'To disprove independence, find one bad cell, or show that the range of one variable depends on the other.',
      'For variance of a sum, include the covariance term.'
    ]),
    selfStudyGuide: guide('Method notes', 'Every question is a sum over part of the table.',
      'Identify whether you need a joint, marginal, or conditional quantity.',
      'Sum rows or columns, divide by a marginal, or compute E[XY] minus the product of means.',
      'With independent variables, covariance is zero and variances add.',
      'Zero covariance does not prove independence, and correlation misses curved relationships.'),
    universityWalkthrough: walk('From tables to sums', 'The structure behind the formulas.',
      ['Linearity', 'E[X + Y] is a sum over the joint table, which splits into two sums. No independence is used.'],
      ['Variance of a sum', S`Expand $E[(U+V)^2]$ with $U=X-\mu_X$, $V=Y-\mu_Y$. The middle term is twice the covariance.`],
      ['Cauchy–Schwarz', S`$\operatorname{Var}(V-tU)\ge0$ for every $t$ forces $\operatorname{Cov}^2\le\operatorname{Var}X\,\operatorname{Var}Y$, so $-1\le\rho\le1$.`]),
    cliffhanger: next('probability-statistics', 'sampling-inference', 'If you average many independent measurements, how does the spread of the average behave?', 'Sample and infer'),
    fadedExamples: [
      faded('medium', S`Independent $X,Y$ have variances $4$ and $9$. Find the standard deviation of $X-Y$.`, [
        given(S`$\operatorname{Var}(X-Y)=\operatorname{Var}X+\operatorname{Var}Y$ because $(-1)^2=1$ and the covariance is $0$.`),
        blank('Variance of X − Y:', 13, '4 + 9.', 'Variances add even for a difference.'),
        blank('Standard deviation, to 3 decimals:', 3.606, '$\\sqrt{13}$.', 'Take the square root.', 0.001)
      ], 'Spreads combine through variances, never by adding standard deviations.')
    ],
    stepBuilder: [builder('medium', S`Show that $\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y+2\operatorname{Cov}(X,Y)$.`, [
      S`Let $U=X-\mu_X$ and $V=Y-\mu_Y$.`,
      S`Then $X+Y-E[X+Y]=U+V$.`,
      S`$\operatorname{Var}(X+Y)=E[(U+V)^2]$.`,
      S`Expand: $E[U^2]+2E[UV]+E[V^2]$.`,
      'These are the two variances and twice the covariance.'
    ], 'Only linearity of expectation is used.')],
    exercises: [
      mc('easy', 'A marginal distribution is found by', ['dividing a row by its total', 'adding over the other variable', 'multiplying two marginals', 'subtracting the means'], 1, 'Sum along the rows or columns to form the margins of the table.', 'Totals of rows or columns.', ['That gives a conditional distribution.', 'That gives the independence model.', 'That appears in covariance.']),
      mc('easy', 'Which always holds, dependent or not?', ['E[X + Y] = E[X] + E[Y]', 'Var(X + Y) = Var X + Var Y', 'E[XY] = E[X]E[Y]', 'SD(X + Y) = SD X + SD Y'], 0, 'One rule needs no assumption.', 'Expectation is linear whenever the means exist.', ['That needs zero covariance.', 'That needs zero covariance.', 'That holds only for perfect positive correlation.']),
      mc('medium', 'The joint support is a disk and the density is uniform on it. X and Y are', ['independent because the density is constant', 'dependent because the range of Y changes with X', 'independent because the covariance is 0', 'perfectly correlated'], 1, 'Near the edge of the disk, how large can Y be?', 'The support is not a rectangle.', ['A constant density is not enough.', 'Zero covariance does not imply independence.', 'The covariance is 0 by symmetry.']),
      mc('medium', S`A student uses this table and writes $P(Y=1\mid X=1)=P(X=1,Y=1)=0.1$. ${jointHtml} The error is`, ['using the wrong cell', 'not dividing by P(X = 1)', 'not adding the columns', 'nothing'], 1, 'Conditioning rescales.', 'The answer is $0.1/0.6 = 1/6$.', ['The cell is right.', 'Columns do not enter.', 'A conditional differs from a joint probability.']),
      mc('hard', S`$X$ and $Y$ have correlation $0$. Which must be true?`, ['They are independent', 'Var(X + Y) = Var X + Var Y', 'E[X] = E[Y]', 'Y does not depend on X'], 1, 'Look at the cross term.', 'Zero correlation means zero covariance.', ['A square relationship can have zero correlation.', 'Means are unrelated to correlation.', 'Y may be a function of X, as X squared.']),
      mc('hard', 'Changing units of X from meters to centimeters changes', ['covariance and correlation', 'covariance but not correlation', 'correlation only', 'neither'], 1, 'Divide by standard deviations.', 'Covariance scales by 100 and so does the SD.', ['Correlation is unit free.', 'Covariance carries units.', 'Covariance has units of X times Y.'])
    ],
    freeResponse: [
      fr('easy', S`Use this table to find $P(Y=2)$. ${jointHtml}`, 0.3, 1e-9, () => J[0][2] + J[1][2], '0.1 + 0.2.', 'Add the column.'),
      fr('easy', S`Use this table to find $P(X=0,\,Y\ge1)$. ${jointHtml}`, 0.3, 1e-9, () => J[0][1] + J[0][2], '0.2 + 0.1.', 'Add the cells that qualify.'),
      fr('medium', S`Use this table to find $E[Y\mid X=1]$, to 3 decimals. ${jointHtml}`, 0.833, 0.001, () => sum(J[1].map((p, y) => y * p)) / sum(J[1]), S`$0\cdot\frac12+1\cdot\frac16+2\cdot\frac13=\frac56$.`, 'Rescale the row first.'),
      fr('medium', S`Use this table to find $P(X=1\mid Y=0)$. ${jointHtml}`, 0.75, 1e-9, () => J[1][0] / (J[0][0] + J[1][0]), '0.3/0.4.', 'Divide by the column total.'),
      fr('medium', S`Two fair dice give $X$ (first) and $S$ (sum). Find $\operatorname{Cov}(X,S)$, to 3 decimals.`, 2.917, 0.001, () => dice((a, b) => a * (a + b)) - dice(a => a) * dice((a, b) => a + b), S`$\operatorname{Cov}(X,X+Y)=\operatorname{Var}X=\frac{35}{12}$.`, 'Write S = X + Y.'),
      fr('medium', S`Two fair dice. Find $E[\max]$, the mean of the larger face, to 3 decimals.`, 4.472, 0.001, () => dice((a, b) => Math.max(a, b)), S`$\frac{161}{36}\approx4.472$.`, '$P(\\max = k) = (2k - 1)/36$.'),
      fr('medium', S`$\operatorname{Var}X=16$, $\operatorname{Var}Y=25$, $\rho=0.5$. Find $\operatorname{Var}(X+Y)$.`, 61, 1e-9, () => 16 + 25 + 2 * 0.5 * 4 * 5, 'Covariance is 10, so 41 + 20.', 'Cov = ρ σx σy.'),
      fr('hard', S`Two assets each have SD $10$ and correlation $-0.6$. Find the SD of the half and half mix, to 2 decimals.`, 4.47, 0.01, () => Math.sqrt(0.25 * 100 + 0.25 * 100 + 2 * 0.25 * -0.6 * 100), S`Variance $50+50(-0.6)=20$.`, 'Include the cross term.'),
      fr('hard', S`Twenty-five independent readings each have SD $2$ mm. Find the SD of their average in mm.`, 0.4, 1e-9, () => Math.sqrt(sum(Array(25).fill(4)) / 25 ** 2), S`$2/\sqrt{25}=0.4$.`, 'Variances of independent terms add.'),
      fr('hard', S`$f(x,y)=x+y$ on the unit square. Find $E[XY]$, to 3 decimals.`, 0.333, 0.001, () => double((x, y) => x * y * (x + y), 0, 1, 0, 1, 40), S`$\int\int(x^2y+xy^2)=\frac13$.`, 'Integrate xy times the density.'),
      fr('hard', S`For the density $f(x,y)=x+y$ on the unit square, find $\operatorname{Cov}(X,Y)$ to 4 decimals.`, -0.0069, 0.00005, () => { const e = f => double((x, y) => f(x, y) * (x + y), 0, 1, 0, 1, 40); return e((x, y) => x * y) - e(x => x) * e((x, y) => y); }, S`$E[X]=\frac7{12}$, so $\frac13-\frac{49}{144}=-\frac1{144}$.`, 'Find E[X] from the joint density.'),
      fr('medium', 'A game: X is 1 if a fair coin is heads, else 0, and Y = 1 − X. Find the correlation.', -1, 1e-9, () => { const t = [[0, 0.5], [0.5, 0]]; const vx = E(t, x => x * x) - E(t, x => x) ** 2; return cov(t) / vx; }, 'Y is a decreasing linear function of X.', 'Is Y a linear function of X?')
    ],
    multiPart: [
      { difficulty: 'hard', question: S`$X$ is uniform on $\{-1,0,1\}$ and $Y=X^2$.`, parts: [
        part('Find P(Y = 1), to 3 decimals.', 0.667, 0.001, () => 2 / 3, 'Two of three values.'),
        part('Find Cov(X, Y).', 0, 1e-9, () => sum([-1, 0, 1].map(x => x ** 3 / 3)) - sum([-1, 0, 1].map(x => x / 3)) * sum([-1, 0, 1].map(x => x * x / 3)), 'E[X³] = 0 and E[X] = 0.'),
        part('Find P(X = 0, Y = 0), to 3 decimals.', 0.333, 0.001, () => 1 / 3, 'Y = 0 only when X = 0.'),
        part('Check independence: compute P(X = 0)P(Y = 0), to 3 decimals.', 0.111, 0.001, () => (1 / 3) * (1 / 3), 'It differs from $1/3$, so they are dependent.')
      ], completionMessage: 'Zero covariance and complete dependence can coexist.' },
      { difficulty: 'medium', question: 'Weigh two packages: independent, means 3 kg and 5 kg, SDs 0.3 kg and 0.4 kg.', parts: [
        part('Mean total in kg:', 8, 1e-9, () => 3 + 5, 'Means add.'),
        part('SD of the total in kg:', 0.5, 1e-9, () => Math.hypot(0.3, 0.4), '$\\sqrt{0.09 + 0.16}$.'),
        part('Mean of the difference (second minus first) in kg:', 2, 1e-9, () => 5 - 3, 'Subtract means.'),
        part('Check: SD of that difference in kg.', 0.5, 1e-9, () => Math.hypot(0.3, -0.4), 'Same as the sum.')
      ], completionMessage: 'Sums and differences of independent quantities have the same spread.' }
    ],
    strategySelect: [
      ss('medium', 'A table gives joint counts for two variables. You want to test whether they look independent in the table.', ['Compare each cell proportion with the product of its margins', 'Compare row means only', 'Check that the entries sum to 1', 'Check that one covariance is positive'], 0, 'Independence is a statement about every cell.', ['Means can agree while distributions differ.', 'Every joint table sums to 1.', 'Covariance sign does not test all cells.']),
      ss('medium', 'You need the spread of the total time of five correlated tasks.', ['Add the standard deviations', 'Add the variances only', 'Add variances and all pairwise covariances twice', 'Multiply the SDs'], 2, 'The variance of a sum includes every pair.', ['That assumes perfect correlation.', 'That assumes zero covariance.', 'Products do not give spread.']),
      ss('hard', 'You want E[number of heads] when the coins may be linked mechanically.', ['Sum the individual probabilities of heads', 'Use the binomial formula', 'Find the full joint table first', 'It cannot be found'], 0, 'Linearity needs no independence.', ['Binomial assumes independent equal trials.', 'Unnecessary work for a mean.', 'Only the individual probabilities are needed.'])
    ],
    flashCards: [
      card('How do you get a marginal from a joint table?', 'Sum along the other variable.'),
      card('Definition of independence for variables', 'The joint equals the product of marginals for all pairs.'),
      card('Computing formula for covariance', S`$E[XY]-E[X]E[Y]$.`),
      card('Variance of aX + bY', S`$a^2V_X+b^2V_Y+2ab\,\operatorname{Cov}$.`),
      card('Does zero correlation give independence?', 'No. Curved dependence can give zero correlation.')
    ],
    verificationHabits: [
      habit('Normalization', 'Joint, marginal, and conditional probabilities must each total 1.'),
      habit('Special value', 'Check a variance formula with Y = X and Y = −X.'),
      habit('Sign', 'The sign of covariance should match how the variables move together.'),
      habit('Order of magnitude', S`$|\operatorname{Cov}|$ cannot exceed $\sigma_X\sigma_Y$.`)
    ],
    counterexamples: [
      counter('Uncorrelated variables are independent.', 'X uniform on {−1, 0, 1} and Y = X² have covariance 0, yet Y is determined by X.', 'Correlation detects linear association only.'),
      counter('Matching marginals determine the joint distribution.', 'Two fair coins that are independent, or glued to always agree, have identical marginals and different joint tables.', 'The link lives in the joint distribution.')
    ]
  }, { after: 'conditional-probability-bayes' });

  /* ---------- Inference for means ---------- */
  const tstat = (xbar, mu, s, n) => (xbar - mu) / (s / Math.sqrt(n));
  const pTwo = (t, v) => 2 * (1 - tCdf(Math.abs(t), v));
  const welch = (s1, n1, s2, n2) => { const a = s1 * s1 / n1, b = s2 * s2 / n2; return (a + b) ** 2 / (a * a / (n1 - 1) + b * b / (n2 - 1)); };
  /* Power of a one-sided z test with known sigma. */
  const zPower = (delta, sigma, n, alpha) => 1 - Phi(zq(1 - alpha) - delta * Math.sqrt(n) / sigma);
  window.DeepenContent.addTopic('probability-statistics', {
    id: 'inference-for-means',
    title: 'Inference for Means',
    description: 'Sampling distributions, t intervals and tests for one mean, paired data and two groups, their conditions, power, and the meaning of a p-value.',
    intuitionLab: false,
    foundationRefs: [
      ref('probability-statistics', 'sampling-inference', 'Confidence intervals and hypothesis tests provide the overall logic.'),
      ref('probability-statistics', 'continuous-distributions', 'Normal areas and quantiles are used directly.'),
      ref('probability-statistics', 'joint-distributions', 'Variances of independent averages add.')
    ],
    prereqRecap: [
      { term: 'Standard error', definition: 'The standard deviation of a statistic across repeated samples.' },
      { term: 'Confidence interval', definition: 'Estimate plus or minus a margin from a method with a stated long-run success rate.' },
      { term: 'p-value', definition: 'The probability, computed assuming the null hypothesis, of a result at least as extreme as the one observed.' }
    ],
    hook: puzzle('Paired differences versus two separate groups', S`Ten participants complete a timed task before and after training, showing large baseline variation across individuals and a consistent individual improvement of about $2$ seconds. Analyzing the before and after scores as two independent groups masks the change inside between-person variance, whereas analyzing each person's paired difference removes that variation and detects the improvement.`),
    whyExists: { html: S`<p><strong>Purpose.</strong> Most questions about measurements concern averages: does a filling machine hit its target, does a method shorten a task? We rarely know the population standard deviation, so the procedure must pay for estimating it.</p>` },
    concept: { html: S`
      <h4>The sampling distribution of the mean</h4>
      <p>Draw $n$ independent values from a population with mean $\mu$ and standard deviation $\sigma$. The sample mean $\bar X$ has mean $\mu$ and standard deviation $\sigma/\sqrt n$. It is exactly normal when the population is normal. Otherwise it is approximately normal for large $n$, by the central limit theorem, which needs a finite nonzero variance.</p>
      <h4>Why the t distribution</h4>
      <p>We replace $\sigma$ with the sample value $s$. That adds uncertainty. For a normal population, $t=\frac{\bar X-\mu}{s/\sqrt n}$ follows the t distribution with $n-1$ degrees of freedom. Its tails are heavier than normal and approach normal as $n$ grows.</p>
      <p>The interval is $\bar x\pm t^*\,s/\sqrt n$. The test of $H_0:\mu=\mu_0$ uses $t=\frac{\bar x-\mu_0}{s/\sqrt n}$.</p>
      <h4>Conditions</h4>
      <p>Data come from a random sample or a randomized experiment. Observations are independent; sampling without replacement, keep $n$ under about 10% of the population. The population is near normal, or $n$ is large. With small samples, plot the data and watch for strong skew and outliers.</p>
      <h4>Paired or two samples</h4>
      <p>When each observation in one group has a natural partner, compute the differences and run a one-sample t procedure on them. This removes person to person variation. For two independent groups use $SE=\sqrt{\frac{s_1^2}{n_1}+\frac{s_2^2}{n_2}}$, with Welch degrees of freedom from software, or the cautious value $\min(n_1,n_2)-1$.</p>
      <h4>Errors and power</h4>
      <p>A Type I error rejects a true null. Its chance is the level $\alpha$. A Type II error keeps a false null. Power is the chance of rejecting when a particular alternative is true. Power rises with a larger sample, a larger true difference, less noise, or a larger $\alpha$.</p>
      <h4>Common misinterpretations of a p-value</h4>
      <p>A p-value is the probability, calculated under $H_0$, of observing a test statistic at least as extreme as the sample value. It differs from the posterior probability that $H_0$ is true, from the probability that the data occurred by chance alone, and from any measure of practical effect size. Similarly, a large p-value indicates only that the data are consistent with $H_0$ and leaves $H_0$ unproved, so always report the point estimate and confidence interval alongside the p-value.</p>
      <h4>A worked test</h4>
      <p>A machine should fill $500$ g. A random sample of $16$ bags gives $\bar x=498$ and $s=4$. The standard error is $4/\sqrt{16}=1$, so $t=(498-500)/1=-2$ with $15$ degrees of freedom. The two-sided p-value is about $0.064$. At the $5\%$ level we do not reject $500$ g. The interval $498\pm2.131$ says the same thing: $500$ lies inside, though near the edge. It also shows that true means around $496$ g remain compatible with the data, which matters to a buyer more than the yes or no.</p>` },
    definition: { html: S`<p>A one-sample $t$ interval at confidence $C$ is $\bar x\pm t^*_{n-1}\,\frac{s}{\sqrt n}$, where $t^*$ cuts off central area $C$.</p>` },
    formalDefinitions: [
      def('Sampling distribution', '', 'The distribution of a statistic over all samples that the sampling design could produce.'),
      def('One-sample t statistic', S`$t=\frac{\bar x-\mu_0}{s/\sqrt n}$`, S`For independent observations from a normal population it follows $t_{n-1}$ under $H_0$. For other populations with finite variance it is approximately so for large $n$.`),
      def('Two-sample standard error', S`$\sqrt{s_1^2/n_1+s_2^2/n_2}$`, 'For two independent samples. Welch degrees of freedom give a good approximation without assuming equal variances.'),
      def('p-value', '', 'The probability under the null model of a test statistic at least as extreme, in the direction of the alternative, as the observed one.'),
      def('Power', S`$1-\beta$`, 'The probability of rejecting the null hypothesis when a specified alternative is true.')
    ],
    examples: [
      { title: 'A one-sample interval', problem: S`$n=16$ bags: $\bar x=498$ g, $s=4$ g. Give a 95% interval. Use $t^*=2.131$.`, steps: [
        step('Conditions', 'Random sample, weights roughly symmetric with no outliers.', 'Small samples lean on shape.'),
        step('Standard error', S`$4/\sqrt{16}=1$ g.`, 'Spread of the sample mean.'),
        step('Interval', S`$498\pm2.131$: $(495.9,\;500.1)$.`, 'Estimate plus or minus margin.'),
        step('Read', 'The target 500 g is inside, so these data do not rule it out at the 5% level.', 'That is different from proving it.')
      ] },
      { title: 'Paired times', problem: S`Differences (before minus after), in seconds, for 5 runners: $3,1,2,2,2$. Test whether the mean change exceeds $0$.`, steps: [
        step('Summaries', S`$\bar d=2$, $s_d=\sqrt{0.5}\approx0.707$.`, 'Work with differences.'),
        step('Statistic', S`$t=\frac{2}{0.707/\sqrt5}\approx6.32$ with $4$ df.`, 'One-sample formula.'),
        step('p-value', S`One-sided $p\approx0.0016$.`, 'The direction was fixed in advance.'),
        step('Conclude', 'Strong evidence of a mean improvement, about 2 s. Without a control group the cause is not established.', 'Design limits the conclusion.')
      ] }
    ],
    background: { title: 'Where this shows up', content: '<p>Quality control, clinical trials, and software experiments all compare means. Planning a study means choosing a sample size that gives enough power for the smallest difference worth detecting.</p>' },
    stuckGuide: stuck('Inference strategy', [
      'State the parameter in words.',
      'Decide: one sample, paired, or two independent samples.',
      'Check randomness, independence, and shape.',
      'Compute the standard error, then the statistic or margin.',
      'Conclude in context, with the estimate and its uncertainty.'
    ]),
    selfStudyGuide: guide('Method notes', 'Design first, arithmetic second.',
      'Name the parameter and how the data were collected.',
      'Choose the procedure from the design, then check conditions.',
      'With large n, t and z nearly agree. With n = 3, t values are far larger.',
      'Convenience samples, dependent observations, and small skewed samples make the stated error rates wrong.'),
    universityWalkthrough: walk('What the procedure promises', 'Long-run behavior under a model.',
      ['Coverage', 'Before sampling, the interval procedure captures the true mean with probability C. After sampling, the computed interval either does or does not.'],
      ['Duality', 'A two-sided level α test rejects μ₀ exactly when μ₀ lies outside the 1 − α interval.'],
      ['Sample size', S`For margin $m$ with known $\sigma$, $n\ge(z^*\sigma/m)^2$. Halving the margin needs four times the data.`]),
    cliffhanger: next('probability-statistics', 'categorical-data-chi-square', 'Means describe measurements. What do you do when the data are counts in categories?', 'Test categories'),
    fadedExamples: [
      faded('medium', S`$n=25$, $\bar x=53$, $s=10$. Test $H_0:\mu=50$.`, [
        given(S`The statistic is $t=(\bar x-\mu_0)/(s/\sqrt n)$ with $24$ df.`),
        blank('Standard error:', 2, '$10/\\sqrt{25}$.', 'Divide s by the square root of n.'),
        blank('t statistic:', 1.5, '$3/2$.', 'Difference over standard error.')
      ], 'A two-sided p-value near 0.15 is weak evidence against 50.')
    ],
    stepBuilder: [builder('medium', 'Choose a sample size so a 95% margin for a mean is at most 2 units when σ = 10.', [
      S`The margin is $z^*\sigma/\sqrt n$ with $z^*=1.96$.`,
      S`Require $1.96(10)/\sqrt n\le2$.`,
      S`So $\sqrt n\ge9.8$.`,
      S`$n\ge96.04$, so take $n=97$.`
    ], 'Always round a required sample size up.')],
    exercises: [
      mc('easy', 'Which change narrows a confidence interval for a mean, other things equal?', ['Higher confidence level', 'Larger sample', 'Larger s', 'Smaller t-table degrees of freedom'], 1, 'Look at the margin formula.', 'The standard error shrinks like 1 over the root of n.', ['Higher confidence widens it.', 'More spread widens it.', 'Fewer degrees of freedom widen it.']),
      mc('easy', 'The same 12 patients are measured before and after treatment. Which analysis fits?', ['Two-sample t', 'Paired t on the differences', 'Chi-square', 'One-proportion z'], 1, 'Each value has a partner.', 'Differences remove patient to patient variation.', ['The samples are not independent.', 'The data are measurements, not counts.', 'No proportion is studied.']),
      mc('medium', 'A test gives p = 0.03. Which statement is correct?', ['The null has a 3% chance of being true', 'If the null were true, a result this extreme would occur about 3% of the time', 'The effect is large', 'The alternative has a 97% chance of being true'], 1, 'The p-value assumes the null.', 'It is a probability about data under the model.', ['It says nothing about the probability of the hypothesis.', 'With large samples tiny effects give small p-values.', 'The complement of p is not that probability.']),
      mc('medium', 'A study with n = 8 finds p = 0.40. The best conclusion is', ['there is no effect', 'the data are compatible with no effect and also with sizable effects', 'the null is proven', 'the test was done wrongly'], 1, 'Think about power.', 'A small study often cannot distinguish.', ['Absence of evidence is not evidence of absence.', 'Tests do not prove nulls.', 'A large p-value is a legitimate result.']),
      mc('hard', 'Six salaries include one value twenty times the others. A t interval is', ['reliable because t handles small samples', 'unreliable because the small sample has a strong outlier', 'exact because data are numbers', 'reliable if the confidence is 99%'], 1, 'Check shape conditions.', 'The mean and s are dominated by one point.', ['Heavier tails do not fix skew.', 'Exactness requires a normal population.', 'Raising confidence does not repair the model.']),
      mc('hard', 'A researcher lowers α from 0.05 to 0.01 with everything else fixed. Then', ['Type I risk falls and power falls', 'Type I risk falls and power rises', 'both error risks fall', 'power is unchanged'], 0, 'A stricter bar is harder to clear.', 'Fewer rejections of true nulls and of false ones.', ['A stricter threshold reduces power.', 'Type II risk rises.', 'Power depends on the threshold.'])
    ],
    freeResponse: [
      fr('easy', S`The mean of $36$ independent timings has standard deviation $1.5$ s. Find the standard deviation $\sigma$ of one timing, in seconds.`, 9, 1e-6, () => solve(s => Math.sqrt(s * s / 36) - 1.5, 0, 50), S`$\sigma/\sqrt{36}=1.5$, so $\sigma=9$ s.`, S`Start from $\sigma/\sqrt n$ and solve for $\sigma$.`),
      fr('easy', S`$n=16$, $\bar x=52$, $s=8$, $\mu_0=50$. Find $t$.`, 1, 1e-9, () => tstat(52, 50, 8, 16), '$2/(8/4) = 1$.', 'Difference over standard error.'),
      fr('medium', S`A sample of $9$ has $\bar x=20$, $s=3$. With $t^*=2.306$, give the upper end of the 95% interval to 2 decimals.`, 22.31, 0.01, () => 20 + tq(0.975, 8) * 3 / Math.sqrt(9), '20 + 2.306(1).', 'Upper end is mean plus margin.'),
      fr('medium', S`Data $4, 6, 8, 10, 12$ (seconds). Find the standard error of the mean to 3 decimals.`, 1.414, 0.001, () => Math.sqrt(variance([4, 6, 8, 10, 12]) / 5), S`$s^2=10$, $SE=\sqrt{2}$.`, 'Find s with n − 1.'),
      fr('medium', S`Each person is measured before and after a program. Both sets of scores have standard deviation $10$, and their correlation is $0.8$. Find the standard deviation of the differences, to 2 decimals.`, 6.32, 0.01, () => Math.sqrt(10 ** 2 + 10 ** 2 - 2 * 0.8 * 10 * 10), S`$\operatorname{Var}(A-B)=100+100-2(0.8)(10)(10)=40$, and $\sqrt{40}\approx6.32$. Unpaired groups would give $\sqrt{200}\approx14.14$, which is why pairing helps.`, 'Use the variance of a difference, including the covariance term.'),
      fr('medium', S`Two groups: $s_1=6$, $n_1=36$; $s_2=8$, $n_2=64$. Find the standard error of the difference in means, to 3 decimals.`, 1.414, 0.001, () => Math.sqrt(36 / 36 + 64 / 64), S`$\sqrt{1+1}$.`, 'Add the variances of the two means.'),
      fr('medium', S`Means $82$ and $78$, standard error $1.6$. Find the two-sample $t$ statistic.`, 2.5, 1e-9, () => (82 - 78) / 1.6, '$4/1.6$.', 'Difference over SE.'),
      fr('hard', S`A test gives $t=2.0$ with $15$ degrees of freedom. Find the two-sided p-value to 3 decimals. (The area below $2.0$ for $t_{15}$ is $0.9680$.)`, 0.064, 0.001, () => pTwo(2, 15), '2(1 − 0.9680) = 0.064.', 'Double the upper tail.'),
      fr('hard', S`With known $\sigma$, a sample of $40$ gives a margin of error of $6$. What sample size gives a margin of $2$ at the same confidence level?`, 360, 1e-6, () => solve(n => 6 * Math.sqrt(40 / n) - 2, 40, 2000), S`The margin is proportional to $1/\sqrt n$. Dividing it by $3$ takes $3^2=9$ times the data: $360$.`, 'How does the margin depend on n?'),
      fr('hard', S`A one-sided z test at $\alpha=0.05$ has $\sigma=10$, $n=25$, and the true mean is $5$ units above the null. Find the power to 3 decimals. Use $z^*=1.645$.`, 0.804, 0.001, () => zPower(5, 10, 25, 0.05), S`Reject when $z > 1.645$. Under the alternative $z$ is centered at $2.5$, so power $=\Phi(0.855)\approx0.804$.`, 'Shift the center of z by $\\delta\\sqrt{n}/\\sigma$.'),
      fr('hard', S`Welch degrees of freedom for $s_1=s_2=5$ and $n_1=n_2=10$.`, 18, 1e-6, () => welch(5, 10, 5, 10), 'Equal spreads and sizes give n1 + n2 − 2.', 'Use the Welch formula.'),
      fr('medium', S`A 90% interval for a mean is $(12.4,\,15.0)$. Find the margin of error.`, 1.3, 1e-9, () => (15 - 12.4) / 2, 'Half the width.', 'The estimate is the midpoint.')
    ],
    multiPart: [
      { difficulty: 'hard', question: S`Five volunteers type before and after practice. Differences (after minus before, words per minute): $4, 2, 6, 3, 5$.`, parts: [
        part('Mean difference:', 4, 1e-9, () => mean([4, 2, 6, 3, 5]), '$20/5$.'),
        part('Sample standard deviation of the differences, to 3 decimals:', 1.581, 0.001, () => Math.sqrt(variance([4, 2, 6, 3, 5])), '$\\sqrt{2.5}$.'),
        part('t statistic for mean difference 0, to 2 decimals:', 5.66, 0.01, () => tstat(4, 0, Math.sqrt(2.5), 5), '$4/\\sqrt{0.5}$.'),
        part('Lower end of the 95% interval, t* = 2.776, to 2 decimals:', 2.04, 0.01, () => 4 - tq(0.975, 4) * Math.sqrt(2.5 / 5), '4 − 2.776(0.707).'),
        part('Check: enter 1 if 0 lies outside the interval, else 0.', 1, 0, () => (4 - tq(0.975, 4) * Math.sqrt(0.5) > 0 ? 1 : 0), 'This agrees with a large t.')
      ], completionMessage: 'The confidence interval and hypothesis test give consistent conclusions.' },
      { difficulty: 'medium', question: S`A filler is set for $500$ mL. Sample: $n=36$, $\bar x=498.5$, $s=3$.`, parts: [
        part('Standard error:', 0.5, 1e-9, () => 3 / 6, '$3/\\sqrt{36}$.'),
        part('t statistic:', -3, 1e-9, () => tstat(498.5, 500, 3, 36), '−1.5/0.5.'),
        part('Two-sided p-value with 35 df, to 3 decimals:', 0.005, 0.001, () => pTwo(-3, 35), 'Small: the mean appears below 500.'),
        part('Check size: the shortfall as a percent of 500.', 0.3, 1e-9, () => 1.5 / 500 * 100, 'Statistically clear, practically small or not depends on the rules for the product.')
      ], completionMessage: 'Significance and size are separate questions.' }
    ],
    strategySelect: [
      ss('medium', 'Compare mean delivery times of two unrelated couriers using independent random orders.', ['Paired t', 'Two-sample t', 'Chi-square independence', 'One-sample t on all times pooled'], 1, 'Two independent groups of measurements.', ['There is no natural pairing.', 'The response is numeric.', 'Pooling erases the comparison.']),
      ss('medium', 'Each of 20 people wears sole A on one shoe and sole B on the other, with the side chosen at random. You compare the wear of the two soles.', ['Two-sample t', 'Paired t on the within-person wear differences between soles', 'One-proportion z', 'Chi-square'], 1, 'Each person gives a matched pair.', ['That ignores the large between person variation.', 'Wear is a measurement.', 'No categorical counts.']),
      ss('hard', 'A sample of 10 reaction times has two very large values. You want inference about a typical time.', ['Use a t interval without looking', 'Delete the large values', 'Plot first; consider a transformation, a median based method, or more data', 'Raise the confidence level'], 2, 'Skewed small samples break t conditions.', ['Conditions are unchecked.', 'Removing valid data biases the result.', 'Confidence level does not fix shape.'])
    ],
    flashCards: [
      card('SD of the sample mean', S`$\sigma/\sqrt n$.`),
      card('Why use t instead of z?', 'σ is estimated by s, which adds uncertainty.'),
      card('When is data paired?', 'When each value in one set is matched with one in the other.'),
      card('What is power?', 'The chance of rejecting the null when a given alternative is true.'),
      card('Is a p-value the chance the null is true?', 'No. It is computed assuming the null.')
    ],
    verificationHabits: [
      habit('Domain', 'Confirm the design supports independence and random selection.'),
      habit('Order of magnitude', 'A margin of two standard errors is typical for 95%.'),
      habit('Sign', 'The statistic should have the sign of estimate minus null.'),
      habit('Failure condition', 'Plot small samples for skew and outliers.')
    ],
    counterexamples: [
      counter('A small p-value means a large effect.', 'With n = 1,000,000 and σ = 10, a mean shift of 0.05 gives z = 5 although the shift is 0.5% of one standard deviation.', 'p mixes effect size with sample size.'),
      counter('A 95% interval has a 95% chance of containing μ after it is computed.', 'Once the interval (495.9, 500.1) is computed, a fixed μ is either inside or not. The 95% describes the method over many samples.', 'The probability belongs to the procedure.')
    ]
  }, { after: 'sampling-inference' });

  /* ---------- Categorical data ---------- */
  const rate = (a, b) => a / b;
  const prefTable = [[30, 20], [20, 30]];
  const prefHtml = htmlTable(['', 'Tea', 'Coffee'], [['Morning', 30, 20], ['Evening', 20, 30]]);
  const simpsonHtml = htmlTable(['', 'Drug A recovered / total', 'Drug B recovered / total'], [['Mild cases', '45 / 50', '170 / 200'], ['Severe cases', '130 / 200', '30 / 50']]);
  window.DeepenContent.addTopic('probability-statistics', {
    id: 'categorical-data-chi-square',
    title: 'Categorical Data & Chi-Square',
    description: 'Two-way tables, expected counts, goodness of fit and independence tests, Simpson\u2019s paradox, and what study design allows you to claim.',
    intuitionLab: false,
    foundationRefs: [
      ref('probability-statistics', 'conditional-probability-bayes', 'Conditional proportions read the rows of a table.'),
      ref('probability-statistics', 'sampling-inference', 'The logic of a null model and a p-value carries over.'),
      ref('probability-statistics', 'joint-distributions', 'Independence means the joint equals the product of the marginals.')
    ],
    prereqRecap: [
      { term: 'Proportion', definition: 'A count divided by the total it belongs to.' },
      { term: 'Independence', definition: 'The chance of one category does not change when you learn the other.' },
      { term: 'p-value', definition: 'The probability under the null model of a result at least as extreme as observed.' }
    ],
    hook: puzzle('Simpson’s paradox in recovery rates', S`Drug A achieves a higher recovery rate than Drug B among mild cases and also among severe cases, yet when the two groups are pooled, Drug B has the higher overall recovery rate. This reversal occurs without arithmetic error when the two treatments are assigned in different proportions across severity levels.`),
    whyExists: { html: S`<p><strong>Purpose.</strong> Many data are categories: yes or no, color, plan chosen. We need to tell whether observed counts differ from what a claim predicts by more than chance, and to avoid reading cause into patterns that design cannot support.</p>` },
    concept: { html: S`
      <h4>Two-way tables</h4>
      <p>A table counts cases by two categorical variables. Row percentages show how the column variable behaves within each row. If the rows look alike, the variables look unrelated. Consider 100 people.</p>
      ${prefHtml}
      <p>Tea is $60\%$ in the morning and $40\%$ in the evening.</p>
      <h4>Expected counts</h4>
      <p>If the variables were independent, the chance of a cell would be the product of its margins. So the expected count is $E=\frac{\text{row total}\times\text{column total}}{n}$. Here every $E=\frac{50\times50}{100}=25$.</p>
      <h4>The chi-square statistic</h4>
      <p>$\chi^2=\sum\frac{(O-E)^2}{E}$ over all cells. Each term measures a gap relative to the size expected. For the table, $4\cdot\frac{25}{25}=4$. Large values count against the null model. The p-value is the upper tail of a chi-square distribution.</p>
      <h4>Two tests, one formula</h4>
      <p><strong>Goodness of fit</strong> compares one variable with $k$ claimed proportions: $df=k-1$, minus one for each parameter estimated from the data. <strong>Independence</strong> or <strong>homogeneity</strong> uses a table with $r$ rows and $c$ columns: $df=(r-1)(c-1)$. For the drink table $df=1$ and $p\approx0.046$.</p>
      <h4>Conditions</h4>
      <p>The entries are counts, not percentages or means. Observations are independent, from a random sample or random assignment. Expected counts are large enough; a common rule is at least $5$ in every cell.</p>
      <h4>Simpson’s paradox</h4>
      <p>A trend inside every group can reverse when groups are combined, because the groups have different sizes under each option. In this example, A was used mostly on severe cases, which recover less often whatever the drug. Compare within severity.</p>
      <h4>What design allows</h4>
      <p>Random assignment balances hidden causes on average, so a difference can be read as an effect. An observational study shows association only. Random sampling is what lets you generalize to a population.</p>
      <h4>Reading the result</h4>
      <p>A large statistic says the counts are hard to reconcile with the null model. It does not say which cells matter or how big the difference is. Compare each term $\frac{(O-E)^2}{E}$ to find the cells that drive the value, then report the conditional percentages. In the drink table the gap is $20$ percentage points, which a reader can judge directly.</p>
      <p>A small statistic does not prove the null model. With only $20$ cases, even a large real difference can produce a modest value. State that the data are consistent with the model, and say how much data you had. Also keep the unit of observation in view: ten purchases by one shopper are not ten independent shoppers, and counting them separately overstates the evidence.</p>` },
    definition: { html: S`<p>$\chi^2=\sum_{\text{cells}}\frac{(O-E)^2}{E}$, with $O$ observed counts and $E$ counts expected under the null model.</p>` },
    formalDefinitions: [
      def('Expected count', S`$E=\frac{R\,C}{n}$`, 'Under independence, using the observed row total R, column total C, and sample size n.'),
      def('Goodness of fit test', S`$df=k-1$`, 'Requires independent observations, fully specified category probabilities, and adequate expected counts. Subtract one further df for each parameter estimated from the counts by an efficient method.'),
      def('Independence test', S`$df=(r-1)(c-1)$`, 'Requires one random sample classified two ways, independent observations, and adequate expected counts. The chi-square distribution is a large-sample approximation.'),
      def('Simpson’s paradox', '', 'A direction of association that holds in every subgroup but reverses or vanishes in the combined table.'),
      def('Confounder', '', 'A variable related to both the explanatory variable and the response, which can create or hide an association.')
    ],
    examples: [
      { title: 'Is the die fair?', problem: 'In 60 rolls the faces 1 to 6 appear 5, 8, 9, 8, 10, 20 times.', steps: [
        step('Model', 'Fair die: each expected count is 10.', 'The claim fixes the proportions.'),
        step('Statistic', S`$\chi^2=\frac{25+4+1+4+0+100}{10}=13.4$.`, 'Sum over faces.'),
        step('Reference', S`$df=5$, and $p\approx0.02$.`, 'Six categories, one constraint.'),
        step('Conclude', 'At the 5% level, the data are unusual for a fair die, mostly because of the excess of sixes.', 'Look at which cells drive the value.')
      ] },
      { title: 'Untangling Simpson', problem: S`Drugs A and B were each given to $250$ patients. Compare the recovery rates within each severity, then combined. ${simpsonHtml}`, steps: [
        step('Mild', S`A: $45/50=90\%$. B: $170/200=85\%$.`, 'A is higher.'),
        step('Severe', S`A: $130/200=65\%$. B: $30/50=60\%$.`, 'A is higher again.'),
        step('Combined', S`A: $175/250=70\%$. B: $200/250=80\%$.`, 'B looks higher.'),
        step('Explain', 'A treated 200 severe cases out of 250. B treated only 50.', 'Severity is a confounder. Compare like with like.')
      ] }
    ],
    background: { title: 'Where this shows up', content: '<p>Surveys, genetics ratios, and website experiments produce tables of counts. Reviewers ask two questions: is the pattern larger than chance, and does the design support the claim made about it?</p>' },
    stuckGuide: stuck('Table strategy', [
      'Identify the variables and whether the entries are counts.',
      'Compute conditional percentages before any test.',
      'Choose goodness of fit (one variable) or independence (two).',
      'Find expected counts and check they are large enough.',
      'Compare groups within levels of any likely confounder.'
    ]),
    selfStudyGuide: guide('Method notes', 'Percentages describe, chi-square tests, design decides the claim.',
      'State the null model in words.',
      'Compute expected counts, the statistic, and the degrees of freedom.',
      'For a 2 by 2 table, chi-square equals the square of the pooled two-proportion z statistic.',
      'Small expected counts, repeated measures on the same person, or percentages entered as counts make the test invalid.'),
    universityWalkthrough: walk('Where the formula comes from', 'Standardized gaps.',
      ['One cell', S`A count with mean $E$ has spread near $\sqrt E$ when the category is rare, so $(O-E)/\sqrt E$ is a standardized gap.`],
      ['Degrees of freedom', 'Fixed totals constrain the gaps. In a table with fixed margins only (r − 1)(c − 1) cells are free.'],
      ['Large samples', 'The sum of squared gaps tends to a chi-square distribution as n grows. Exact methods such as Fisher’s test handle small tables.']),
    cliffhanger: next('probability-statistics', 'correlation-regression', 'Categories give tables. What picture and model suit two numerical variables?', 'Model two measurements'),
    fadedExamples: [
      faded('medium', S`A claim says colors are equally likely among 4 colors. 80 items give 26, 18, 22, 14.`, [
        given(S`Each expected count is $80/4=20$.`),
        blank('Sum of (O − E)²:', 80, '36 + 4 + 4 + 36.', 'Square each gap.'),
        blank('Chi-square statistic:', 4, '$80/20$.', 'Divide by the expected count.'),
        blank('Degrees of freedom:', 3, '4 − 1.', 'Categories minus one.')
      ], 'With p near 0.26, these counts are consistent with equal shares.')
    ],
    stepBuilder: [builder('medium', 'In the morning 30 people choose tea and 20 choose coffee. In the evening 20 choose tea and 30 choose coffee. Test independence of time and drink.', [
      'Row and column totals are all 50 and n = 100.',
      'Each expected count is 25.',
      'Each cell contributes $25/25 = 1$.',
      'The statistic is 4 with df = 1.',
      'The p-value is about 0.046.'
    ], 'Check expected counts before reading the p-value.')],
    exercises: [
      mc('easy', 'A 3 by 4 table tested for independence has how many degrees of freedom?', ['6', '11', '12', '7'], 0, 'Use (r − 1)(c − 1).', '2 × 3 = 6.', ['That is the number of cells minus one.', 'That is the number of cells.', 'That adds r and c.']),
      mc('easy', 'Which can go into the chi-square formula?', ['Percentages', 'Counts', 'Means', 'Standard deviations'], 1, 'The statistic depends on sample size.', 'Only frequencies work.', ['Percentages hide the sample size.', 'Means are numeric summaries.', 'Spread is not a count.']),
      mc('medium', 'A survey finds that people who own gardens report better sleep. Which is justified?', ['Gardens cause better sleep', 'Garden ownership and reported sleep are associated', 'Better sleep causes garden ownership', 'No conclusion at all'], 1, 'No one was assigned a garden.', 'An observational study shows association.', ['Income or age could explain it.', 'The direction is not identified.', 'The association itself is a finding.']),
      mc('medium', 'In one survey of 200 people, each reports both a pet and a housing type. The right test is', ['goodness of fit', 'independence', 'paired t', 'two-sample t'], 1, 'One sample, two categorical variables.', 'The question is whether they are related.', ['Goodness of fit concerns one variable.', 'No pairs of measurements.', 'The data are not numeric.']),
      mc('hard', 'A table has an expected count of 1.2 in one cell. The best action is', ['report the p-value as usual', 'combine sensible categories or use an exact test', 'convert counts to percentages', 'delete that cell'], 1, 'The approximation needs large expected counts.', 'Merging meaningful categories or an exact method restores validity.', ['The approximation is poor.', 'Percentages do not fix small counts.', 'Deleting data distorts the test.']),
      mc('hard', 'Every department admits women at a higher rate than men, yet overall men have the higher rate. This can happen when', ['the arithmetic is wrong', 'women apply more to departments with low admission rates', 'the departments are equal in size and difficulty', 'the samples are random'], 1, 'Think about where each group applies.', 'Different mixes reweight the rates.', ['No error is needed.', 'If all departments admitted at similar rates, the mix could not reverse the comparison.', 'Random sampling does not prevent it.'])
    ],
    freeResponse: [
      fr('easy', S`Find the proportion of evening people who chose tea. ${prefHtml}`, 0.4, 1e-9, () => rate(prefTable[1][0], sum(prefTable[1])), '$20/50$.', 'Condition on the evening row.'),
      fr('easy', S`A row total is $40$, a column total $30$, and $n=120$. Find the expected count.`, 10, 1e-9, () => expected([[0, 40], [30, 50]])[0][0], '$40 \\times 30 / 120 = 10$.', 'Multiply margins, divide by n.'),
      fr('medium', S`A coin lands heads $60$ times in $100$. Find the chi-square statistic for fairness.`, 4, 1e-9, () => chiStat([60, 40], [50, 50]), '$100/50 + 100/50$.', 'Two cells.'),
      fr('medium', S`A genetics model predicts ratio $3:1$. You see $70$ and $30$. Find $\chi^2$ to 3 decimals.`, 1.333, 0.001, () => chiStat([70, 30], [75, 25]), S`$\frac{25}{75}+\frac{25}{25}=\frac43$.`, 'Expected counts are 75 and 25.'),
      fr('medium', S`Find the chi-square statistic for ${htmlTable(['', 'Yes', 'No'], [['New', 45, 15], ['Old', 30, 30]])}`, 8, 1e-9, () => tableStat([[45, 15], [30, 30]]), 'Expected 37.5 and 22.5 per row, giving 1.5 + 2.5 + 1.5 + 2.5.', 'Find expected counts first.'),
      fr('medium', S`Find the p-value, to 3 decimals, for $\chi^2=4$ with $1$ degree of freedom. It equals $P(|Z| > 2)$.`, 0.046, 0.001, () => chiTail(4, 1), '2(1 − 0.97725).', 'Use the normal connection.'),
      fr('medium', S`Three categories have claimed shares $0.5, 0.3, 0.2$ and $n=200$. Observed $90, 70, 40$. Find $\chi^2$ to 3 decimals.`, 2.667, 0.001, () => chiStat([90, 70, 40], [100, 60, 40]), '1 + 1.667 + 0.', 'Expected counts 100, 60, 40.'),
      fr('hard', S`Find the overall recovery percent for Drug A. ${simpsonHtml}`, 70, 0.05, () => 100 * rate(45 + 130, 50 + 200), '$175/250 = 70\\%$.', 'Add the counts first. Averaging the two percentages gives a different number.'),
      fr('hard', S`Among severe cases, by how many percentage points is Drug A’s recovery rate higher than Drug B’s? ${simpsonHtml}`, 5, 0.05, () => 100 * (130 / 200 - 30 / 50), '65 − 60 = 5.', 'Compute each rate within the severe row.'),
      fr('hard', S`Suppose half of Drug A’s patients had been mild cases and half severe, with the recovery rates observed here. Find Drug A’s overall recovery percent, to 1 decimal. ${simpsonHtml}`, 77.5, 0.05, () => 100 * (0.5 * 45 / 50 + 0.5 * 130 / 200), 'The average of 90 and 65 is 77.5. The same mix gives Drug B 72.5, so A stays ahead.', 'Weight the two rates equally.'),
      fr('hard', S`A $2\times2$ table with margins all equal to $50$ has $\chi^2=9$. How far is each cell from its expected count?`, 7.5, 1e-9, () => solve(d => tableStat([[25 + d, 25 - d], [25 - d, 25 + d]]) - 9, 0, 24), S`$4d^2/25=9$ gives $d=7.5$.`, 'All cells differ by the same amount.'),
      fr('medium', S`A goodness of fit test uses $7$ categories with fully specified probabilities. Find the degrees of freedom.`, 6, 0, () => [1, 2, 3, 4, 5, 6, 7].length - 1, 'k − 1.', 'One constraint: totals match.')
    ],
    multiPart: [
      { difficulty: 'hard', question: S`A study of $200$ users: ${htmlTable(['', 'Clicked', 'Did not'], [['Design 1', 30, 70], ['Design 2', 50, 50]])} Users were assigned at random.`, parts: [
        part('Expected clicks for Design 1:', 40, 1e-9, () => expected([[30, 70], [50, 50]])[0][0], '$100 \\times 80 / 200$.'),
        part('Chi-square statistic, to 3 decimals:', 8.333, 0.001, () => tableStat([[30, 70], [50, 50]]), '$100/40 + 100/60$ per row.'),
        part('p-value with 1 df, to 3 decimals:', 0.004, 0.001, () => chiTail(tableStat([[30, 70], [50, 50]]), 1), 'Small.'),
        part('Difference in click proportions:', 0.2, 1e-9, () => 50 / 100 - 30 / 100, '0.5 − 0.3.'),
        part('Check: z statistic for two proportions, squared, to 3 decimals:', 8.333, 0.001, () => { const p = 0.4; const z = 0.2 / Math.sqrt(p * (1 - p) * (1 / 100 + 1 / 100)); return z * z; }, 'It equals chi-square.')
      ], completionMessage: 'Random assignment allows a causal reading for these users.' },
      { difficulty: 'medium', question: S`A die is rolled $120$ times with counts $15, 22, 18, 25, 16, 24$.`, parts: [
        part('Expected count per face:', 20, 1e-9, () => 120 / 6, '$120/6$.'),
        part('Chi-square statistic:', 4.5, 1e-9, () => chiStat([15, 22, 18, 25, 16, 24], Array(6).fill(20)), '$90/20$.'),
        part('Degrees of freedom:', 5, 0, () => [15, 22, 18, 25, 16, 24].length - 1, '6 − 1.'),
        part('p-value to 2 decimals:', 0.48, 0.01, () => chiTail(4.5, 5), 'Consistent with a fair die.')
      ], completionMessage: 'A large p-value leaves the fair model standing, without proving it.' }
    ],
    strategySelect: [
      ss('medium', 'You have one sample of 300 votes and three party shares from last year.', ['Goodness of fit', 'Independence', 'Two-sample t', 'Linear regression'], 0, 'One categorical variable against claimed proportions.', ['There is only one variable.', 'Votes are not measurements.', 'No numerical predictor.']),
      ss('medium', 'Three schools are sampled separately and each student reports a transport mode.', ['Chi-square test of homogeneity', 'Goodness of fit', 'Paired t', 'One-proportion z'], 0, 'Compare category distributions across separate samples.', ['No claimed proportions are given.', 'No pairs.', 'There are several groups and categories.']),
      ss('hard', 'Overall, a new treatment looks worse, but it was given mainly to the sickest patients.', ['Compare within severity groups and, ideally, randomize', 'Pool all patients and report', 'Drop the sick patients', 'Run a larger pooled test'], 0, 'Severity confounds the comparison.', ['Pooling keeps the confounding.', 'That discards the patients who matter.', 'More data does not remove confounding.'])
    ],
    flashCards: [
      card('Expected count formula', S`Row total $\times$ column total $/\,n$.`),
      card('Chi-square statistic', S`$\sum (O-E)^2/E$.`),
      card('df for independence', S`$(r-1)(c-1)$.`),
      card('What is Simpson’s paradox?', 'A subgroup trend reverses when groups are combined.'),
      card('What supports a causal claim?', 'Random assignment.')
    ],
    verificationHabits: [
      habit('Conservation', 'Expected counts must have the same row and column totals as observed.'),
      habit('Failure condition', 'Check that expected counts are at least about 5.'),
      habit('Special value', 'If observed equals expected, the statistic is 0.'),
      habit('Order of magnitude', 'For a null model that holds, chi-square is near its degrees of freedom.')
    ],
    counterexamples: [
      counter('If a treatment is better in every subgroup, it must look better overall.', 'Drug A wins 90% to 85% in mild cases and 65% to 60% in severe cases, yet loses 70% to 80% overall.', 'Group mixes must match, or be adjusted, before pooling.'),
      counter('A significant chi-square test means a strong relationship.', 'Proportions of 50% and 51% with a million cases per group give a huge statistic for a one point difference.', 'The statistic grows with n; report the difference.')
    ]
  });
})();
