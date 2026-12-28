/* Linear Algebra core module. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Small exact-enough matrix arithmetic, so every numeric answer is computed. */
  const dot = (u, v) => u.reduce((sum, x, i) => sum + x * v[i], 0);
  const norm = v => Math.sqrt(dot(v, v));
  const apply = (A, v) => A.map(row => dot(row, v));
  const transpose = A => A[0].map((_, j) => A.map(row => row[j]));
  const mul = (A, B) => A.map(row => transpose(B).map(col => dot(row, col)));
  const power = (A, n) => (n === 1 ? A : mul(power(A, n - 1), A));
  const det = A => (A.length === 1 ? A[0][0] : A[0].reduce((sum, x, j) =>
    sum + (j % 2 ? -1 : 1) * x * det(A.slice(1).map(row => row.filter((_, k) => k !== j))), 0));
  const rref = M => {
    const R = M.map(row => row.slice());
    const pivots = [];
    for (let col = 0; col < R[0].length && pivots.length < R.length; col++) {
      const r = pivots.length;
      let best = r;
      for (let i = r + 1; i < R.length; i++) if (Math.abs(R[i][col]) > Math.abs(R[best][col])) best = i;
      if (Math.abs(R[best][col]) < 1e-9) continue;
      [R[r], R[best]] = [R[best], R[r]];
      const lead = R[r][col];
      R[r] = R[r].map(x => x / lead);
      for (let i = 0; i < R.length; i++) {
        if (i === r) continue;
        const factor = R[i][col];
        R[i] = R[i].map((x, k) => x - factor * R[r][k]);
      }
      pivots.push(col);
    }
    return { R, pivots };
  };
  const rank = A => rref(A).pivots.length;
  /* For consistent systems with one solution. */
  const solve = (A, b) => rref(A.map((row, i) => row.concat(b[i]))).R.slice(0, A[0].length).map(row => row[row.length - 1]);
  const lstsq = (A, b) => solve(mul(transpose(A), A), apply(transpose(A), b));
  /* Real eigenvalues of a 2 by 2 matrix, larger first. */
  const eig = A => {
    const t = A[0][0] + A[1][1];
    const root = Math.sqrt(Math.max(0, t * t - 4 * det(A)));
    return [(t + root) / 2, (t - root) / 2];
  };

  /* Item builders that keep the shared field shapes. */
  const p = text => (text ? '<p>' + text + '</p>' : undefined);
  const others = (options, correct, wrong) => {
    const out = {};
    options.map((_, i) => i).filter(i => i !== correct).forEach((i, k) => { out[i] = wrong[k]; });
    return out;
  };
  const fr = (difficulty, question, answer, verify, explanation, hint, tolerance = 0) =>
    ({ difficulty, question, accept: [answer], tolerance, verify, placeholder: 'Number', hint: p(hint), explanation });
  const mc = (difficulty, question, correctIndex, options, correctExplanation, wrong, hint) =>
    ({ difficulty, question, options, correctIndex, hint: p(hint), correctExplanation, wrongExplanations: others(options, correctIndex, wrong) });
  const ss = (difficulty, scenario, correctIndex, options, explanation, wrong) =>
    ({ difficulty, scenario, options, correctIndex, explanation, wrongExplanations: others(options, correctIndex, wrong) });
  const part = (question, answer, verify, explanation, tolerance = 0) =>
    ({ question, accept: [answer], tolerance, verify, placeholder: 'Number', explanation });
  const mp = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const blank = (prompt, answer, explanation, wrongHint) => ({ prompt, accept: [answer], explanation, wrongHint });
  const faded = (difficulty, problem, given, blanks, completionMessage) =>
    ({ difficulty, problem, steps: given.map(text => ({ given: text })).concat(blanks), completionMessage });
  const sb = (difficulty, question, steps, explanation) =>
    ({ difficulty, question, steps: steps.map(content => ({ content })), explanation });
  const ex = (title, problem, steps) => ({ title, problem, steps: steps.map(([t, content, why]) => ({ title: t, content, why })) });
  const def = (term, symbol, definition) => ({ term, symbol, definition });
  const pre = (term, definition) => ({ term, definition });
  const ref = (moduleId, topicId, note) => ({ moduleId, topicId, note });
  const card = (type, front, back) => ({ type, front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });
  const html = text => ({ html: text });
  const study = (task, method, limit, fails) => ({
    title: 'Self-Sufficient Study Notes',
    cards: [
      { title: 'Core Task', content: task },
      { title: 'Method', content: method },
      { title: 'Contrasting / Limiting Case', content: limit },
      { title: 'When This Method Fails', content: fails }
    ]
  });
  const walk = (intro, sections) => ({
    title: 'Full Reasoning Walkthrough',
    intro,
    sections: sections.map(([title, content]) => ({ title, content }))
  });
  const next = (question, targetModuleId, targetTopicId, label) => ({ question, targetModuleId, targetTopicId, label });

  const topics = [];

  /* ---------------------------------------------------------------- 1 */
  topics.push({
    id: 'vectors-span-independence',
    title: 'Vectors, Span & Independence',
    description: 'Building vectors from other vectors, and deciding when one of them adds nothing new.',
    intuitionLab: false,
    foundationRefs: [
      ref('calculus3', 'vectors-space', 'Components, addition, and length give the arrows used here.'),
      ref('precalculus', 'systems-matrices', 'Elimination decides whether a combination exists.')
    ],
    prereqRecap: [
      pre('Vector', 'An ordered list of numbers, such as $(2,-1,3)$. You may picture it as an arrow from the origin.'),
      pre('Scalar', 'A single number that rescales a vector.'),
      pre('Linear system', 'Several linear equations that must hold at the same time.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Puzzle: Three Motors, Two Directions</h4>
<p>A drawing robot has three motors. Motor A moves the pen by $(2,1)$ per turn, motor B by $(1,3)$, and motor C by $(4,7)$. Motor C breaks. Which points can the robot no longer reach? The answer is none, and you can prove it with one short calculation.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Forces, colors, portfolios, and signals all combine by adding scaled copies of simpler ones. Linear algebra asks two questions about such a kit. What can you build with it? Does it contain a part you could remove without losing anything?</p>`),
    concept: html(S`
<h4>Two operations</h4>
<p>You may add vectors entry by entry, and you may multiply a vector by a number. For $\mathbf u=(2,1)$ and $\mathbf v=(1,3)$, we get $3\mathbf u = (6,3)$ and $3\mathbf u - 2\mathbf v = (6-2,\,3-6) = (4,-3)$. A result of the form $a\mathbf u + b\mathbf v$ is a <em>linear combination</em>. Everything in this course is built from that one expression.</p>
<h4>Span: everything you can build</h4>
<p>The <em>span</em> of a set of vectors is the set of all their linear combinations. One nonzero vector spans a line through the origin. Two vectors that point along different lines span a plane. The zero vector alone spans only the origin. Spans always contain the origin, because choosing every coefficient as $0$ is allowed.</p>
<h4>Is a target in the span?</h4>
<p>To test whether $(7,11)$ lies in the span of $\mathbf u$ and $\mathbf v$, write what membership means: $a(2,1)+b(1,3)=(7,11)$. Entry by entry this says $2a+b=7$ and $a+3b=11$. The first gives $b=7-2a$. Substituting, $a+21-6a=11$, so $a=2$ and $b=3$. The target is in the span. A span question is a linear system in the unknown coefficients. That translation is legal because two vectors are equal exactly when every entry matches.</p>
<h4>Independence: no spare parts</h4>
<p>A list of vectors is <em>linearly independent</em> when the only way to make the zero vector from them is to use all zero coefficients. It is <em>dependent</em> when some nonzero choice works. In the puzzle, $(4,7) = 1\cdot(2,1) + 2\cdot(1,3)$. Rearranged, $\mathbf u + 2\mathbf v - \mathbf w = \mathbf 0$. The coefficients are not all zero, so the three vectors are dependent. Motor C repeats what A and B already do, and removing it leaves the span unchanged.</p>
<h4>Why the zero test works</h4>
<p>Suppose $c_1\mathbf v_1+c_2\mathbf v_2+c_3\mathbf v_3=\mathbf 0$ with $c_3\neq 0$. Dividing by $c_3$ is allowed, and it gives $\mathbf v_3 = -(c_1/c_3)\mathbf v_1 - (c_2/c_3)\mathbf v_2$. So some vector is built from the others. The zero test finds this without guessing which vector is the spare one.</p>
<h4>Counting limits</h4>
<p>In the plane, any three vectors are dependent. The equation $c_1\mathbf v_1+c_2\mathbf v_2+c_3\mathbf v_3=\mathbf 0$ is two equations in three unknowns, with zeros on the right side, and such a system always has a nonzero solution. In the other direction, two vectors can never span all of three-dimensional space. Count the vectors and the entries before you compute anything.</p>`),
    definition: html(S`<p>Vectors $\mathbf v_1,\dots,\mathbf v_k$ are <strong>linearly independent</strong> when $c_1\mathbf v_1+\cdots+c_k\mathbf v_k=\mathbf 0$ forces $c_1=\cdots=c_k=0$.</p>`),
    formalDefinitions: [
      def('Linear combination', S`$c_1\mathbf v_1+\cdots+c_k\mathbf v_k$`, S`For vectors $\mathbf v_i$ of the same size and real numbers $c_i$, the vector obtained by scaling and adding.`),
      def('Span', S`$\operatorname{span}\{\mathbf v_1,\dots,\mathbf v_k\}$`, S`The set of all linear combinations of $\mathbf v_1,\dots,\mathbf v_k$ with real coefficients. It always contains $\mathbf 0$.`),
      def('Linear independence', S`$\sum c_i\mathbf v_i=\mathbf 0\Rightarrow c_i=0$`, S`A finite list is independent when the only coefficients that produce $\mathbf 0$ are all zero. Otherwise it is dependent.`),
      def('Too many vectors', S`$k > n$`, S`If $k > n$, then any $k$ vectors in $\mathbb R^n$ are dependent. The converse is false: $k\le n$ vectors may still be dependent.`)
    ],
    examples: [
      ex('Find the recipe', S`Write $(1,8)$ as a combination of $(3,2)$ and $(1,-2)$.`, [
        ['Name the unknowns', S`$a(3,2)+b(1,-2)=(1,8)$.`, 'The question asks for the coefficients.'],
        ['Split into entries', S`$3a+b=1$ and $2a-2b=8$.`, 'Equal vectors have equal entries.'],
        ['Solve', S`From the second, $a=4+b$. Then $12+3b+b=1$, so $b=-11/4$ and $a=5/4$.`, 'Substitution keeps the same solution set.'],
        ['Check', S`$3(5/4)-11/4=1$ and $2(5/4)+2(11/4)=8$.`, 'A check catches sign slips.']
      ]),
      ex('Test three vectors', S`Are $(1,0,2)$, $(0,1,-1)$, and $(2,3,1)$ independent?`, [
        ['Set up the zero test', S`$c_1(1,0,2)+c_2(0,1,-1)+c_3(2,3,1)=(0,0,0)$.`, 'Independence is a statement about this equation.'],
        ['Use the first two entries', S`$c_1+2c_3=0$ and $c_2+3c_3=0$.`, 'They express two unknowns through the third.'],
        ['Test the third entry', S`$2c_1-c_2+c_3 = -4c_3+3c_3+c_3 = 0$.`, 'The third equation adds no new restriction.'],
        ['Conclude', S`Choose $c_3=1$: $c_1=-2$, $c_2=-3$. So $(2,3,1)=2(1,0,2)+3(0,1,-1)$. The list is dependent.`, 'A nonzero solution exists.']
      ])
    ],
    stuckGuide: html(S`<div class="callout callout-tip"><h4>Span and Independence Strategy</h4><ol><li>Count: how many vectors, and how many entries each?</li><li>Membership question: set combination equal to target.</li><li>Independence question: set combination equal to zero.</li><li>Solve for the coefficients by elimination.</li><li>Read the answer in words: a recipe, no recipe, or a spare vector.</li></ol></div>`),
    selfStudyGuide: study(
      S`<p>Decide what a list of vectors can build and whether it contains a spare.</p>`,
      S`<p>Turn the question into an equation in the coefficients, split it into entries, and eliminate.</p>`,
      S`<p>With two vectors, dependence means one is a multiple of the other. With three or more, that shortcut is too weak.</p>`,
      S`<p>Picturing arrows stops working beyond three entries. The coefficient equation still works in any size.</p>`),
    universityWalkthrough: walk('Follow the argument that independent vectors give each result one recipe.', [
      ['Claim', S`<p>If $\mathbf v_1,\dots,\mathbf v_k$ are independent, then every vector in their span has exactly one set of coefficients.</p>`],
      ['Proof', S`<p>Suppose $\mathbf w=\sum a_i\mathbf v_i=\sum b_i\mathbf v_i$. Subtracting gives $\sum (a_i-b_i)\mathbf v_i=\mathbf 0$. Independence forces every $a_i-b_i=0$, so $a_i=b_i$.</p>`],
      ['Why it matters', S`<p>Unique coefficients can serve as coordinates. That is what a basis will provide: a span wide enough to reach everything and a list lean enough to name each point once.</p>`]
    ]),
    cliffhanger: next(S`A rule moves every arrow in the plane, and you only know where $(1,0)$ and $(0,1)$ land. Can you predict where everything else goes?`, 'linear-algebra', 'linear-maps-matrices', 'Meet linear maps'),
    fadedExamples: [
      faded('medium', S`Write $(8,1)$ as $a(2,1)+b(1,-1)$.`, [S`Entry by entry: $2a+b=8$ and $a-b=1$.`], [
        blank(S`Add the two equations and solve for $a$.`, '3', S`$3a=9$, so $a=3$.`, 'Adding cancels b.'),
        blank(S`Now find $b$.`, '2', S`$b=a-1=2$.`, 'Use the second equation.')
      ], 'You turned a span question into a small system and solved it.')
    ],
    stepBuilder: [
      sb('medium', S`Show that $(1,2)$, $(3,1)$, $(5,5)$ are dependent.`, [
        S`Set $a(1,2)+b(3,1)=(5,5)$.`,
        S`Write $a+3b=5$ and $2a+b=5$.`,
        S`Solve: $a=2$, $b=1$.`,
        S`Rearrange to $2(1,2)+1(3,1)-(5,5)=\mathbf 0$.`,
        S`A nonzero combination gives zero, so the list is dependent.`
      ], 'Finding one spare vector proves dependence.')
    ],
    matching: [{ difficulty: 'easy', instruction: 'Match each set of vectors to its span.', pairs: [
      { left: S`$\{(0,0)\}$`, right: 'Only the origin' },
      { left: S`$\{(1,2),(2,4)\}$`, right: S`The line $y=2x$` },
      { left: S`$\{(1,0),(1,1)\}$`, right: 'The whole plane' },
      { left: S`$\{(1,0,0),(0,0,1)\}$`, right: 'A plane inside three-dimensional space' }
    ] }],
    freeResponse: [
      fr('easy', S`Let $\mathbf u=(2,-1)$ and $\mathbf v=(0,3)$. Enter the second entry of $4\mathbf u+2\mathbf v$.`, 2, () => 4 * -1 + 2 * 3, S`$4(-1)+2(3)=2$.`, 'Work one entry at a time.'),
      fr('easy', S`For which number $k$ are $(3,6)$ and $(4,k)$ linearly dependent?`, 8, () => 4 * 6 / 3, S`Dependence means $(4,k)=\tfrac43(3,6)$, so $k=8$.`, 'One vector must be a multiple of the other.'),
      fr('easy', S`$(9,4)=a(1,0)+b(1,1)$. Enter $a$.`, 5, () => solve([[1, 1], [0, 1]], [9, 4])[0], S`The second entry gives $b=4$. The first gives $a=9-4=5$.`, 'Start with the entry that has one unknown.'),
      fr('medium', S`$(7,0)=a(2,1)+b(1,-3)$. Enter $a$.`, 3, () => solve([[2, 1], [1, -3]], [7, 0])[0], S`The equations are $2a+b=7$ and $a=3b$. So $7b=7$, $b=1$, $a=3$.`, 'Write one equation per entry.'),
      fr('medium', S`A paint shop mixes base A, made of red and white in amounts $(3,1)$ liters per can, with base B, $(1,2)$ liters per can. An order needs $11$ liters of red and $12$ of white. How many cans of base B are required?`, 5, () => solve([[3, 1], [1, 2]], [11, 12])[1], S`Solve $3a+b=11$ and $a+2b=12$. This gives $a=2$, $b=5$.`, 'The unknowns are the numbers of cans.'),
      fr('medium', S`Find $k$ so that $(1,1,0)$, $(0,1,1)$, $(2,5,k)$ are linearly dependent.`, 3, () => { const c = solve([[1, 0], [1, 1]], [2, 5]); return c[1]; }, S`The first entry forces the coefficient of $(1,1,0)$ to be $2$. The second forces the coefficient of $(0,1,1)$ to be $3$. The third entry is then $3$.`, 'Make the third vector a combination of the first two.'),
      fr('medium', S`How many vectors in the list $(1,2,3)$, $(2,4,6)$, $(0,1,0)$, $(1,3,3)$ are needed to span the same set as all four?`, 2, () => rank([[1, 2, 3], [2, 4, 6], [0, 1, 0], [1, 3, 3]]), S`$(2,4,6)$ is twice the first, and $(1,3,3)$ is the first plus the third. Two independent vectors remain.`, 'Remove spares one at a time.'),
      fr('medium', S`What is the largest number of linearly independent vectors that $\mathbb R^5$ can hold?`, 5, () => rank([0, 1, 2, 3, 4].map(i => [0, 1, 2, 3, 4].map(j => (i === j ? 1 : 0)))), S`The five coordinate vectors are independent, and any six vectors in $\mathbb R^5$ are dependent.`, 'Compare unknown coefficients with equations.'),
      fr('hard', S`Find the number $t$ for which $(4,1,t)$ lies in the span of $(1,0,2)$ and $(2,1,-1)$.`, 3, () => { const c = solve([[1, 2], [0, 1]], [4, 1]); return 2 * c[0] - c[1]; }, S`The first two entries give $b=1$ and $a=2$. The third is $2(2)-1=3$.`, 'Two entries fix the coefficients.'),
      fr('hard', S`A student says $(1,0)$, $(0,1)$, $(3,-2)$ are independent because no vector is a multiple of another. In the relation $c_1(1,0)+c_2(0,1)+1\cdot(3,-2)=\mathbf 0$ that exposes the error, enter $c_2$.`, 2, () => solve([[1, 0], [0, 1]], [-3, 2])[1], S`$c_1=-3$ and $c_2=2$ give the zero vector, so the list is dependent. Pairwise checks miss relations among three vectors.`, 'Solve both entries with the third coefficient equal to 1.'),
      fr('hard', S`The vectors $(1,k)$ and $(k,9)$ are dependent for two values of $k$. Enter the positive one.`, 3, () => Math.sqrt(1 * 9), S`Dependence requires $1\cdot 9-k\cdot k=0$, so $k=\pm3$.`, 'If (k,9) is t times (1,k), solve for t.'),
      fr('hard', S`Three readings are combined as $a(1,1,1)+b(0,1,2)$. A measured signal is $(5,8,11)$. Enter $b$.`, 3, () => solve([[1, 0], [1, 1], [1, 2]], [5, 8, 11])[1], S`The first entry gives $a=5$, the second $b=3$, and the third confirms $5+6=11$.`, 'Use two entries, then check the third.')
    ],
    exercises: [
      mc('easy', S`Which vector is in the span of $(2,4)$?`, 2, [S`$(1,3)$`, S`$(4,2)$`, S`$(-3,-6)$`, S`$(2,5)$`], S`$(-3,-6)=-\tfrac32(2,4)$. Negative and fractional multiples count.`, [S`$(1,3)$ is off the line $y=2x$.`, 'Swapping entries leaves the line.', S`Adding $1$ to one entry leaves the line.`], 'The span of one vector is a line.'),
      mc('easy', S`A list contains the zero vector. What follows?`, 0, ['The list is dependent', 'The list is independent', 'The span is only the origin', 'Nothing until you know the other vectors'], S`Put coefficient $1$ on $\mathbf 0$ and $0$ elsewhere. That is a nonzero choice producing $\mathbf 0$.`, ['A nonzero choice of coefficients already gives zero.', 'Other vectors in the list can still build much more.', 'The zero vector alone settles the question.'], 'Apply the zero test to the zero vector itself.'),
      mc('medium', S`Four vectors in $\mathbb R^3$. Which statement must be true?`, 1, ['They span all of three-dimensional space', 'They are linearly dependent', 'Any three of them are independent', 'One of them is a multiple of another'], 'Three equations in four unknown coefficients always have a nonzero solution.', ['All four could lie in one plane.', 'Three of them could lie in one plane.', 'Dependence can involve three or four vectors at once.'], 'Count equations and unknowns.'),
      mc('medium', S`You add a vector $\mathbf w$ to a list and the span does not change. What does that tell you?`, 3, [S`$\mathbf w=\mathbf 0$`, S`$\mathbf w$ is a multiple of one listed vector`, 'The original list was independent', S`$\mathbf w$ is a combination of the listed vectors`], S`$\mathbf w$ belongs to the new span, which equals the old one.`, ['Zero works, but many other vectors do too.', 'It may need several of the listed vectors.', 'A dependent list can also keep its span.'], 'Ask where w itself lives.'),
      mc('hard', S`$\mathbf u,\mathbf v,\mathbf w$ are independent. Which list is dependent?`, 2, [S`$\mathbf u,\ \mathbf u+\mathbf v,\ \mathbf u+\mathbf v+\mathbf w$`, S`$2\mathbf u,\ -\mathbf v,\ 5\mathbf w$`, S`$\mathbf u-\mathbf v,\ \mathbf v-\mathbf w,\ \mathbf w-\mathbf u$`, S`$\mathbf u+\mathbf v,\ \mathbf v+\mathbf w,\ \mathbf w+\mathbf u$`], S`The three differences add to $\mathbf 0$ with coefficients $1,1,1$.`, ['Each new vector introduces a new letter, so no spare exists.', 'Nonzero rescaling preserves independence.', S`Setting a combination to zero forces $a+c=a+b=b+c=0$, so all zero.`], 'Look for a combination that cancels.'),
      mc('hard', S`A table lists the outputs of two sensors: sensor P reads $(1,2,3)$ and sensor Q reads $(2,4,7)$ over three trials. Which claim is correct?`, 1, ['Q is redundant because its first two entries double those of P', 'The readings are independent because no single multiple works in all three trials', 'The readings are dependent because two vectors in three dimensions cannot be independent', 'The readings are dependent because all entries of Q exceed those of P'], S`The factor $2$ fails in trial three: $2\cdot3\neq7$.`, ['Every entry must obey the same multiple.', 'Two vectors in three dimensions are often independent.', 'Size comparisons do not decide dependence.'], 'Test one multiplier against every row.')
    ],
    multiPart: [
      mp('medium', S`Let $\mathbf v_1=(1,2)$, $\mathbf v_2=(3,1)$, and $\mathbf t=(9,8)$.`, [
        part(S`In $a\mathbf v_1+b\mathbf v_2=\mathbf t$, enter $a$.`, 3, () => solve([[1, 3], [2, 1]], [9, 8])[0], S`$a+3b=9$ and $2a+b=8$ give $a=3$.`),
        part(S`Enter $b$.`, 2, () => solve([[1, 3], [2, 1]], [9, 8])[1], S`$b=8-2(3)=2$.`),
        part(S`Now $\mathbf t-3\mathbf v_1-2\mathbf v_2=\mathbf 0$. In this relation among three vectors, enter the coefficient of $\mathbf v_2$.`, -2, () => -solve([[1, 3], [2, 1]], [9, 8])[1], 'Read the coefficient with its sign.'),
        part(S`Check: enter the number of independent vectors among $\mathbf v_1,\mathbf v_2,\mathbf t$.`, 2, () => rank([[1, 2], [3, 1], [9, 8]]), 'The plane holds at most two, and the first two are independent.')
      ], 'A recipe for t is the same thing as a dependence relation that involves t.'),
      mp('hard', S`Consider $\mathbf a=(1,0,1)$, $\mathbf b=(0,1,1)$, $\mathbf c=(1,1,k)$.`, [
        part(S`If $\mathbf c=x\mathbf a+y\mathbf b$, the first two entries fix $x$ and $y$. Enter $x+y$.`, 2, () => solve([[1, 0], [0, 1]], [1, 1]).reduce((s, v) => s + v, 0), S`$x=1$ and $y=1$.`),
        part(S`For which $k$ is the list dependent?`, 2, () => -det([[1, 0, 1], [0, 1, 1], [1, 1, 0]]), S`The third entry of $\mathbf a+\mathbf b$ is $2$.`),
        part(S`Check that $k=5$ breaks the relation: enter the third entry of $\mathbf c-\mathbf a-\mathbf b$ when $k=5$.`, 3, () => 5 - apply([[1, 0], [0, 1], [1, 1]], [1, 1])[2], S`$5-1-1=3$. The first two entries allow only $x=y=1$, and the third entry then fails, so the list is independent.`)
      ], 'One special value of k flattens three directions into a plane.')
    ],
    strategySelect: [
      ss('medium', S`You must decide whether $\mathbf b$ can be built from five given vectors with four entries each. What do you do first?`, 0, ['Set up the linear system for the coefficients and eliminate', 'Check whether b is a multiple of one of the five', 'Compare the length of b with the lengths of the five', 'Conclude yes, because five is more than four'], 'Span membership is exactly the consistency of a linear system.', ['A multiple of one vector is only one special kind of combination.', 'Lengths say nothing about membership in a span.', 'The five vectors might all lie on one line.']),
      ss('hard', S`You need to show a list of three vectors is independent. Which plan proves it?`, 3, ['Check that no two are parallel', 'Check that none is the zero vector', 'Try a few coefficient choices and see that none gives zero', 'Solve the zero-combination equation and show only the zero solution exists'], 'The definition covers every choice of coefficients, so you must solve the equation.', ['Three vectors in one plane can be pairwise nonparallel.', 'Nonzero vectors can still be dependent.', 'Finitely many trials cannot cover all coefficients.'])
    ],
    flashCards: [
      card('define', 'What is the span of a list of vectors?', 'The set of all linear combinations of the list.'),
      card('define', 'State the independence test.', 'Only the all-zero coefficients produce the zero vector.'),
      card('recall', S`What is the span of one nonzero vector?`, 'The line through the origin along that vector.'),
      card('apply', S`Six vectors in $\mathbb R^4$: independent or dependent?`, 'Dependent. There are more vectors than entries.'),
      card('contrast', 'How does a span question differ from an independence question?', 'Span sets the combination equal to a target. Independence sets it equal to zero.')
    ],
    verificationHabits: [
      habit('Special value', 'Substitute your coefficients back and rebuild every entry, including the ones you did not use to solve.'),
      habit('Failure condition', 'Compare the number of vectors with the number of entries before computing.'),
      habit('Limiting case', 'Ask what happens when two vectors become parallel: the plane they span collapses to a line.')
    ],
    counterexamples: [
      counter('If no two vectors in a list are parallel, the list is independent.', S`$(1,0)$, $(0,1)$, $(1,1)$: no pair is parallel, yet $(1,0)+(0,1)-(1,1)=\mathbf 0$.`, 'The pairwise test is complete only for a list of two.'),
      counter(S`Three vectors with three entries always span $\mathbb R^3$.`, S`$(1,0,0)$, $(0,1,0)$, $(1,1,0)$ all have third entry $0$, so $(0,0,1)$ is out of reach.`, 'The vectors must also be independent.')
    ]
  });

  /* ---------------------------------------------------------------- 2 */
  topics.push({
    id: 'linear-maps-matrices',
    title: 'Linear Maps & Matrices',
    description: 'Reading a matrix as a motion of space: columns are images of basis vectors, and composition is the matrix product.',
    intuitionLab: false,
    foundationRefs: [
      ref('linear-algebra', 'vectors-span-independence', 'Every vector is a combination of the basis vectors.'),
      ref('precalculus', 'systems-matrices', 'Matrix entries and the row-by-column product appear there as bookkeeping.')
    ],
    prereqRecap: [
      pre('Basis vectors of the plane', S`$\mathbf e_1=(1,0)$ and $\mathbf e_2=(0,1)$. Then $(x,y)=x\mathbf e_1+y\mathbf e_2$.`),
      pre('Function', 'A rule that gives one output for each input.'),
      pre('Composition', S`Apply one function, then another: $(g\circ f)(x)=g(f(x))$.`)
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Puzzle: Two Arrows Run the Whole Screen</h4>
<p>A game rotates, stretches, and shears millions of points every frame. To describe one such motion, the programmer stores only where two arrows go. Why is that enough?</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Many rules respect adding and scaling: rotating a picture, converting ingredient orders into stock, updating a population by age group. Such rules are fully described by a small table of numbers, and the table tells you how to chain them.</p>`),
    concept: html(S`
<h4>What makes a map linear</h4>
<p>A map $T$ is <em>linear</em> when $T(\mathbf u+\mathbf v)=T(\mathbf u)+T(\mathbf v)$ and $T(c\mathbf u)=cT(\mathbf u)$ for all vectors and numbers. In words, combining first and mapping second gives the same result as mapping first and combining second. Rotations about the origin, reflections through lines containing the origin, scalings, and shears are linear. Shifting every point by $(1,0)$ is not, because it moves the origin, while linearity forces $T(\mathbf 0)=\mathbf 0$.</p>
<h4>Two images decide everything</h4>
<p>Any point is $(x,y)=x\mathbf e_1+y\mathbf e_2$. Linearity gives $T(x,y)=x\,T(\mathbf e_1)+y\,T(\mathbf e_2)$. So once you know the images of $\mathbf e_1$ and $\mathbf e_2$, you know the image of every point.</p>
<h4>The matrix records those images as columns</h4>
<p>Suppose $T(\mathbf e_1)=(2,1)$ and $T(\mathbf e_2)=(-1,3)$. Write them as columns:</p>
<p>$$A=\begin{pmatrix}2&-1\\1&3\end{pmatrix}.$$</p>
<p>Then $T(4,5)=4(2,1)+5(-1,3)=(3,19)$. The product $A\mathbf x$ is defined to do exactly this: it is the combination of the columns of $A$ with the entries of $\mathbf x$ as coefficients. The familiar row-times-column rule computes the same numbers one entry at a time.</p>
<h4>Composition is the product</h4>
<p>Apply $B$ first and then $A$. The result is again linear, so it has a matrix. Its first column is the image of $\mathbf e_1$, which is $A(B\mathbf e_1)$, or $A$ applied to the first column of $B$. The same holds for each column. That matrix is called $AB$. We read it from right to left: $AB\mathbf x=A(B\mathbf x)$.</p>
<h4>Order matters</h4>
<p>Let $R$ rotate by a quarter turn counterclockwise and $S$ double the horizontal coordinate. Rotating $\mathbf e_1$ first gives $(0,1)$, and stretching leaves it at $(0,1)$. Stretching first gives $(2,0)$, and rotating gives $(0,2)$. So $SR\neq RS$. Matrix multiplication is associative, since composing functions is associative, and it is usually not commutative.</p>
<h4>Shapes</h4>
<p>A matrix with $m$ rows and $n$ columns takes vectors with $n$ entries to vectors with $m$ entries. The product $AB$ exists when the outputs of $B$ fit the inputs of $A$.</p>
<h4>Undoing a map</h4>
<p>A square matrix is invertible when some other matrix returns every output to its input. For the quarter turn, the inverse is the quarter turn the other way. For the shear $\begin{pmatrix}1&1\\0&1\end{pmatrix}$, it is $\begin{pmatrix}1&-1\\0&1\end{pmatrix}$, which slides each point back. A projection onto the horizontal axis has no inverse, because it sends both $(2,0)$ and $(2,5)$ to $(2,0)$, and no rule can tell which one you started with. When you undo a chain, reverse the order: if $A$ and $B$ are both invertible, then $(AB)^{-1}=B^{-1}A^{-1}$. You take off your shoes before your socks.</p>`),
    definition: html(S`<p>The <strong>matrix of a linear map</strong> $T:\mathbb R^n\to\mathbb R^m$ is the $m\times n$ array whose $j$th column is $T(\mathbf e_j)$.</p>`),
    formalDefinitions: [
      def('Linear map', S`$T(a\mathbf u+b\mathbf v)=aT\mathbf u+bT\mathbf v$`, S`A function $T:\mathbb R^n\to\mathbb R^m$ satisfying this identity for all $\mathbf u,\mathbf v$ and all real $a,b$.`),
      def('Matrix of a map', S`$[T]_{:,j}=T(\mathbf e_j)$`, S`With the standard basis fixed in both spaces, column $j$ of the matrix is the image of $\mathbf e_j$. A different basis gives a different matrix.`),
      def('Matrix product', S`$(AB)_{ij}=\sum_k A_{ik}B_{kj}$`, S`Defined when $A$ is $m\times n$ and $B$ is $n\times p$. It is the matrix of $\mathbf x\mapsto A(B\mathbf x)$.`),
      def('Identity and inverse', S`$AA^{-1}=A^{-1}A=I$`, S`$I$ leaves every vector unchanged. A square matrix $A$ is invertible when some matrix $A^{-1}$ undoes it on both sides.`)
    ],
    examples: [
      ex('Build a matrix from a description', 'Find the matrix that reflects the plane across the line $y=x$, then apply it to $(5,2)$.', [
        [S`Image of $\mathbf e_1$`, S`$(1,0)$ reflects to $(0,1)$.`, 'Reflection across this line swaps the axes.'],
        [S`Image of $\mathbf e_2$`, S`$(0,1)$ reflects to $(1,0)$.`, 'The same swap.'],
        ['Assemble', S`$A=\begin{pmatrix}0&1\\1&0\end{pmatrix}$.`, 'Images go in as columns.'],
        ['Apply', S`$A(5,2)=5(0,1)+2(1,0)=(2,5)$.`, 'The product combines columns.']
      ]),
      ex('Compose two maps', S`Shear with $H=\begin{pmatrix}1&1\\0&1\end{pmatrix}$, then rotate a quarter turn with $R=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$. Find the single matrix.`, [
        ['Choose the order', S`The shear acts first, so the product is $RH$.`, 'The map nearest the vector acts first.'],
        ['First column', S`$R(1,0)=(0,1)$.`, S`The first column of $H$ is $(1,0)$.`],
        ['Second column', S`$R(1,1)=(-1,1)$.`, S`The second column of $H$ is $(1,1)$.`],
        ['Result', S`$RH=\begin{pmatrix}0&-1\\1&1\end{pmatrix}$.`, 'These are the images of the basis vectors under both steps.']
      ])
    ],
    stuckGuide: html(S`<div class="callout callout-tip"><h4>Matrix Strategy</h4><ol><li>Ask where each basis vector goes.</li><li>Write each image as a column.</li><li>For a chain, place the first action on the right.</li><li>Check the shapes: inner sizes must match.</li><li>Test the result on one easy vector.</li></ol></div>`),
    selfStudyGuide: study(
      '<p>Turn a description of a linear rule into a matrix, and chain rules by multiplying.</p>',
      '<p>Track the basis vectors. Their images are the columns.</p>',
      S`<p>A shift $\mathbf x\mapsto \mathbf x+\mathbf b$ looks simple but is not linear unless $\mathbf b=\mathbf 0$.</p>`,
      '<p>Curved rules such as squaring a coordinate have no matrix. Calculus replaces them by a linear approximation near one point.</p>'),
    universityWalkthrough: walk('See why the product rule is forced rather than chosen.', [
      ['Set up', S`<p>Let $B$ send $\mathbf e_j$ to the vector with entries $B_{kj}$, so $B\mathbf e_j=\sum_k B_{kj}\mathbf e_k$.</p>`],
      ['Apply the second map', S`<p>By linearity, $A(B\mathbf e_j)=\sum_k B_{kj}A\mathbf e_k$. Entry $i$ of $A\mathbf e_k$ is $A_{ik}$.</p>`],
      ['Read the entry', S`<p>Entry $i$ is $\sum_k A_{ik}B_{kj}$. The row-by-column rule is the only rule that makes matrices compose like the maps they describe.</p>`]
    ]),
    cliffhanger: next(S`A map sends unknown inputs to a known output. How do you run it backward, and what if several inputs or none would work?`, 'linear-algebra', 'solving-linear-systems', 'Solve linear systems'),
    fadedExamples: [
      faded('medium', S`A linear map sends $(1,0)$ to $(3,1)$ and $(0,1)$ to $(2,4)$. Find the image of $(2,-1)$.`, [S`The matrix is $\begin{pmatrix}3&2\\1&4\end{pmatrix}$.`], [
        blank('Enter the first entry of the image.', 4, S`$3(2)+2(-1)=4$.`, 'Combine the first entries of the columns.'),
        blank('Enter the second entry.', -2, S`$1(2)+4(-1)=-2$.`, 'Use the second row.')
      ], 'Two column images predicted a third.')
    ],
    stepBuilder: [
      sb('medium', S`Find the matrix that doubles $x$ and then reflects across the $x$-axis.`, [
        S`The doubling matrix is $D$ with columns $(2,0)$ and $(0,1)$.`,
        S`The reflection $F$ has columns $(1,0)$ and $(0,-1)$.`,
        S`Doubling acts first, so form $FD$.`,
        S`Apply $F$ to $(2,0)$ to get $(2,0)$.`,
        S`Apply $F$ to $(0,1)$ to get $(0,-1)$.`
      ], 'The product has columns (2,0) and (0,-1).')
    ],
    matching: [{ difficulty: 'easy', instruction: 'Match each matrix to its action on the plane.', pairs: [
      { left: S`$\begin{pmatrix}0&-1\\1&0\end{pmatrix}$`, right: 'Quarter turn counterclockwise' },
      { left: S`$\begin{pmatrix}1&2\\0&1\end{pmatrix}$`, right: 'Horizontal shear' },
      { left: S`$\begin{pmatrix}1&0\\0&0\end{pmatrix}$`, right: S`Projection onto the $x$-axis` },
      { left: S`$\begin{pmatrix}-1&0\\0&-1\end{pmatrix}$`, right: 'Half turn' }
    ] }],
    freeResponse: [
      fr('easy', S`For $A=\begin{pmatrix}2&5\\-1&3\end{pmatrix}$, enter the first entry of $A(4,1)$.`, 13, () => apply([[2, 5], [-1, 3]], [4, 1])[0], S`$2(4)+5(1)=13$.`, 'Use the first row.'),
      fr('easy', S`A linear $T$ has $T\mathbf u=(1,4)$ and $T\mathbf v=(2,-3)$. Enter the second entry of $T(3\mathbf u+2\mathbf v)$.`, 6, () => 3 * 4 + 2 * -3, S`$3(1,4)+2(2,-3)=(7,6)$.`, 'Map, then combine.'),
      fr('easy', S`A $3\times 5$ matrix takes vectors with how many entries?`, 5, () => transpose([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]).length, 'One coefficient is needed for each of the five columns.', 'Count the columns.'),
      fr('medium', S`Compute the entry in row 2, column 1 of $AB$, where $A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$ and $B=\begin{pmatrix}5&0\\-2&1\end{pmatrix}$.`, 7, () => mul([[1, 2], [3, 4]], [[5, 0], [-2, 1]])[1][0], S`Row $(3,4)$ with column $(5,-2)$ gives $15-8=7$.`, 'Row of A, column of B.'),
      fr('medium', S`A bakery needs, per loaf, $500$ g flour and $10$ g salt, and per roll, $100$ g flour and $2$ g salt. An order is $12$ loaves and $40$ rolls. Enter the flour needed in grams.`, 10000, () => apply([[500, 100], [10, 2]], [12, 40])[0], S`$500(12)+100(40)=10000$ g.`, 'The columns are the recipes.'),
      fr('medium', S`A linear map has $T(1,0)=(2,3)$ and $T(1,1)=(5,4)$. Enter the first entry of $T(0,1)$.`, 3, () => 5 - 2, S`$(0,1)=(1,1)-(1,0)$, so $T(0,1)=(3,1)$.`, 'Write e2 using the given inputs.'),
      fr('medium', S`Let $N=\begin{pmatrix}1&1\\0&1\end{pmatrix}$. Enter the top right entry of $N^{6}$.`, 6, () => power([[1, 1], [0, 1]], 6)[0][1], 'Each shear adds one more unit of sideways shift.', 'Compute the square and look for a pattern.'),
      fr('medium', S`A rotation by $60^\circ$ counterclockwise is applied to $(4,0)$. Enter the second coordinate to 2 decimal places.`, 3.46, () => 4 * Math.sin(Math.PI / 3), S`The first column is $(\cos60^\circ,\sin60^\circ)$, so the value is $4\sin60^\circ\approx3.46$.`, 'The first column is the rotated (1,0).', 0.005),
      fr('hard', S`A population has juveniles $j$ and adults $a$. Each year $j'=2a$ and $a'=0.5j+0.8a$. Starting from $(j,a)=(100,50)$, how many adults are there after two years?`, 122, () => apply(power([[0, 2], [0.5, 0.8]], 2), [100, 50])[1], S`After one year the state is $(100,90)$. After two, the adults are $0.5(100)+0.8(90)=122$.`, 'Apply the matrix twice.'),
      fr('hard', S`$A=\begin{pmatrix}1&2\\0&1\end{pmatrix}$, $B=\begin{pmatrix}1&0\\3&1\end{pmatrix}$. Enter the top left entry of $AB-BA$.`, 6, () => mul([[1, 2], [0, 1]], [[1, 0], [3, 1]])[0][0] - mul([[1, 0], [3, 1]], [[1, 2], [0, 1]])[0][0], S`$AB$ has top left $1+6=7$, and $BA$ has $1$.`, 'Compute only the entries you need.'),
      fr('hard', S`A linear map satisfies $T(2,1)=(7,0)$ and $T(1,1)=(4,1)$. Enter the first entry of $T(5,4)$.`, 19, () => { const c = solve([[2, 1], [1, 1]], [5, 4]); return 7 * c[0] + 4 * c[1]; }, S`$(5,4)=(2,1)+3(1,1)$, so $T(5,4)=(7,0)+3(4,1)=(19,3)$.`, 'Write (5,4) as a combination of the two inputs you know.'),
      fr('hard', S`$A$ is $2\times3$, $B$ is $3\times4$, $C$ is $4\times 1$. How many entries does $ABC$ have?`, 2, () => mul(mul([[1, 1, 1], [1, 1, 1]], [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]), [[1], [1], [1], [1]]).length, S`The outer sizes give a $2\times1$ result.`, 'Inner sizes cancel.')
    ],
    exercises: [
      mc('easy', 'Which rule is linear?', 3, [S`$T(x,y)=(x+1,y)$`, S`$T(x,y)=(xy,y)$`, S`$T(x,y)=(x^2,y)$`, S`$T(x,y)=(3y,x-y)$`], 'Each output is a sum of constant multiples of the inputs.', ['It moves the origin.', S`A product of inputs breaks $T(c\mathbf u)=cT\mathbf u$.`, 'Squaring breaks additivity.'], 'Test the zero vector, then doubling.'),
      mc('easy', S`The second column of the matrix of $T$ is`, 1, [S`$T(\mathbf e_1)$`, S`$T(\mathbf e_2)$`, S`the second row of $T(\mathbf e_1)$`, S`$\mathbf e_2$`], S`Column $j$ is $T(\mathbf e_j)$.`, ['That is the first column.', 'That is a single entry.', S`$\mathbf e_2$ is the input, not its image.`], 'Columns are images.'),
      mc('medium', S`You first apply $P$, then $Q$, then $R$. Which product is correct?`, 2, [S`$PQR$`, S`$QRP$`, S`$RQP$`, S`$P+Q+R$`], S`$R(Q(P\mathbf x))=(RQP)\mathbf x$.`, ['This applies R first.', 'This applies P first and then R.', 'Adding maps is a different operation from chaining them.'], 'The first action sits next to the vector.'),
      mc('medium', S`For square matrices with $AB=0$, which conclusion is valid?`, 0, ['Neither factor has to be zero', S`$A=0$ or $B=0$`, S`$BA=0$`, S`$A=B$`], S`With $A=\begin{pmatrix}1&0\\0&0\end{pmatrix}$ and $B=\begin{pmatrix}0&0\\0&1\end{pmatrix}$, $AB=0$.`, ['The number rule fails for matrices.', 'The reversed product need not vanish.', 'Nothing forces the factors to agree.'], 'Think of two projections.'),
      mc('hard', S`A map sends the unit square to a segment. What follows about its $2\times2$ matrix?`, 1, ['It is the zero matrix', 'Its columns are parallel and not both zero', 'It is a rotation', 'It is invertible'], 'The images of the two edges lie along one line, and at least one is nonzero.', ['The zero matrix sends the square to a point.', 'A rotation keeps a square a square.', 'An inverse would recover the square from the segment, which is impossible.'], 'The columns are the images of two edges.'),
      mc('hard', S`Find the error: a student writes $(A+B)^2=A^2+2AB+B^2$ for square matrices.`, 2, [S`$A^2$ is undefined for square matrices`, S`The cross term should be $AB$`, S`The cross terms are $AB+BA$, which need not equal $2AB$`, 'The identity fails only for diagonal matrices'], S`Distributing gives $A^2+AB+BA+B^2$. The step $BA=AB$ needs the matrices to commute.`, ['Squares of square matrices are defined.', 'Two cross terms appear.', 'Diagonal matrices commute, so the identity holds for them.'], 'Expand without reordering.')
    ],
    multiPart: [
      mp('medium', S`A linear map $T$ of the plane has $T(1,0)=(1,2)$ and $T(0,1)=(3,-1)$.`, [
        part(S`Enter the first entry of $T(2,2)$.`, 8, () => apply([[1, 3], [2, -1]], [2, 2])[0], S`$2(1)+2(3)=8$.`),
        part(S`Enter the second entry of $T(2,2)$.`, 2, () => apply([[1, 3], [2, -1]], [2, 2])[1], S`$2(2)+2(-1)=2$.`),
        part(S`Enter the top left entry of the matrix of $T\circ T$.`, 7, () => power([[1, 3], [2, -1]], 2)[0][0], S`$1(1)+3(2)=7$.`),
        part(S`Check: apply $T$ to $T(1,0)$ directly and enter the first entry.`, 7, () => apply([[1, 3], [2, -1]], apply([[1, 3], [2, -1]], [1, 0]))[0], S`$T(1,2)=(7,0)$, which matches the column of the product.`)
      ], 'The product of matrices and the repeated map agree.'),
      mp('hard', S`Let $M$ be the reflection across the line $y=x$ and $R$ the quarter turn counterclockwise.`, [
        part(S`Enter the top left entry of $MR$.`, 1, () => mul([[0, 1], [1, 0]], [[0, -1], [1, 0]])[0][0], S`$MR$ has columns $M(0,1)=(1,0)$ and $M(-1,0)=(0,-1)$.`),
        part(S`Enter the bottom right entry of $MR$.`, -1, () => mul([[0, 1], [1, 0]], [[0, -1], [1, 0]])[1][1], 'So MR reflects across the x-axis.'),
        part(S`Enter the top left entry of $RM$.`, -1, () => mul([[0, -1], [1, 0]], [[0, 1], [1, 0]])[0][0], 'RM reflects across the y-axis.'),
        part(S`Check: enter the top left entry of $(MR)^2$.`, 1, () => power(mul([[0, 1], [1, 0]], [[0, -1], [1, 0]]), 2)[0][0], 'A reflection done twice is the identity.')
      ], 'Order changes which mirror you get.')
    ],
    strategySelect: [
      ss('medium', 'You know a linear map by its effect on two nonparallel vectors that are not the standard basis. How do you find its matrix?', 1, ['Put the two images straight into the columns', 'Write each standard basis vector as a combination of the two inputs, then use linearity', 'Invert each image entry by entry', 'It cannot be found'], 'Linearity carries the combination over to the images.', ['Columns must be images of the standard basis vectors.', 'Entrywise inversion has no meaning here.', 'Two independent inputs determine the map.']),
      ss('hard', S`You must compute $ABv$ for large square matrices $A,B$ and a vector $v$. Which order costs least?`, 2, ['Form AB first, then apply it to v', 'Form BA first, then apply it to v', 'Compute Bv, then apply A to that vector', 'Compute Av, then apply B'], 'Associativity allows two matrix-vector products, which cost far less than a matrix-matrix product.', ['Forming AB costs about n times more work.', 'BA is a different map.', 'That computes BAv.'])
    ],
    flashCards: [
      card('define', 'What goes in column j of the matrix of T?', S`$T(\mathbf e_j)$.`),
      card('define', 'What two identities make a map linear?', 'It preserves sums and it preserves scalar multiples.'),
      card('recall', S`In $AB\mathbf x$, which matrix acts first?`, 'B.'),
      card('apply', S`Matrix of the half turn in the plane?`, S`$\begin{pmatrix}-1&0\\0&-1\end{pmatrix}$.`),
      card('contrast', 'Why is a translation by a nonzero vector not linear?', 'It moves the origin.')
    ],
    verificationHabits: [
      habit('Special value', 'Apply your matrix to each basis vector and compare with the description.'),
      habit('Dimensions', 'Write the shape of each factor before multiplying. Inner sizes must agree.'),
      habit('Failure condition', 'Before swapping two factors, ask whether these two maps commute.')
    ],
    counterexamples: [
      counter('Matrix multiplication is commutative.', S`With $R$ the quarter turn and $D=\operatorname{diag}(2,1)$, $DR\,\mathbf e_1=(0,1)$ and $RD\,\mathbf e_1=(0,2)$.`, 'Commuting is a special property that must be checked.'),
      counter(S`If $A^2=0$ then $A=0$.`, S`$A=\begin{pmatrix}0&1\\0&0\end{pmatrix}$ is nonzero and $A^2=0$.`, 'A map can send its own outputs to zero.')
    ]
  });

  /* ---------------------------------------------------------------- 3 */
  topics.push({
    id: 'solving-linear-systems',
    title: 'Elimination, Pivots & Rank',
    description: 'Solving systems by elimination and reading the number of solutions from pivots, rank, and two pictures.',
    intuitionLab: false,
    foundationRefs: [
      ref('precalculus', 'systems-matrices', 'Augmented matrices and row operations start there.'),
      ref('linear-algebra', 'linear-maps-matrices', 'A system asks which input the matrix sends to the right side.')
    ],
    prereqRecap: [
      pre('Augmented matrix', 'The coefficients of a system with the right side attached as one more column.'),
      pre('Column picture', S`$A\mathbf x$ is a combination of the columns of $A$.`),
      pre('Span', 'All linear combinations of a list of vectors.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Puzzle: The Ledger That Cannot Balance</h4>
<p>A clerk records $x+y=4$, $y+z=5$, and $x+2y+z=10$. Each line looks reasonable. No numbers satisfy all three. What single step exposes the problem?</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Circuits, mixtures, networks, and fitted models all end in linear systems. Elimination solves them by a fixed procedure, and it also reports when there is no answer or more than one.</p>`),
    concept: html(S`
<h4>Two pictures of one system</h4>
<p>Take $x-2y=1$ and $3x+y=10$. In the <em>row picture</em>, each equation is a line, and a solution is a point on both lines. Here that point is $(3,1)$. In the <em>column picture</em>, the system reads $x(1,3)+y(-2,1)=(1,10)$: find the amounts of two column vectors that produce the target. The same $(3,1)$ works.</p>
<h4>Three legal moves</h4>
<p>You may swap two equations, multiply an equation by a nonzero number, or add a multiple of one equation to another. Each move can be undone by a move of the same kind. So every solution of the old system solves the new one and the reverse, which means the solution set never changes. Multiplying by zero is forbidden because it cannot be undone.</p>
<h4>Elimination and pivots</h4>
<p>Work left to right. In each column, choose a nonzero entry in an unused row, move it up, and clear the entries below it. That leading entry is a <em>pivot</em>. The resulting staircase is called <em>row echelon form</em>. Then solve from the bottom up.</p>
<p>For the ledger puzzle, subtract the first equation from the third to get $y+z=6$. Now subtract the second: $0=1$. A row that says zero equals a nonzero number proves that no solution exists.</p>
<h4>Free variables</h4>
<p>A column without a pivot belongs to a <em>free variable</em>. Choose it as you like and the pivot variables follow. If the third equation had been $x+2y+z=9$, the last row would read $0=0$. Then $z=t$ is free, $y=5-t$, and $x=t-1$. There are infinitely many solutions, one for each $t$.</p>
<h4>Rank counts the information</h4>
<p>The number of pivots is the <em>rank</em> $r$ of the matrix. It counts the independent equations, and also the independent columns. For $n$ unknowns, a consistent system has $n-r$ free variables. A system is consistent exactly when the right side adds no new pivot.</p>
<h4>Three outcomes</h4>
<p>Over the real numbers, a linear system has no solution, exactly one, or infinitely many. Two solutions are impossible as a final count: if $\mathbf x_1$ and $\mathbf x_2$ both work, then every point $\mathbf x_1+t(\mathbf x_2-\mathbf x_1)$ works too.</p>
<h4>A worked habit</h4>
<p>Write each row operation beside the matrix as you go, for example $R_3 \leftarrow R_3 - 2R_1$. The note lets you find a slip quickly, and it shows that every move you made was one of the three legal ones. At the end, substitute your answer into the original equations. A wrong entry introduced halfway through survives every later step, so only the original system can expose it.</p>`),
    definition: html(S`<p>The <strong>rank</strong> of a matrix is the number of pivots in any row echelon form of it. This number does not depend on the row operations chosen.</p>`),
    formalDefinitions: [
      def('Elementary row operation', S`$R_i\leftrightarrow R_j,\ cR_i,\ R_i+cR_j$`, S`A swap, a scaling with $c\neq0$, or adding a multiple of a different row. Each preserves the solution set.`),
      def('Pivot', '', 'The first nonzero entry of a nonzero row in echelon form. Each pivot lies to the right of the pivot above it.'),
      def('Consistency', S`$\operatorname{rank}[A\mid\mathbf b]=\operatorname{rank}A$`, S`The system $A\mathbf x=\mathbf b$ has a solution exactly when attaching $\mathbf b$ does not raise the rank.`),
      def('Solution count', S`$n-\operatorname{rank}A$`, S`For a consistent real system in $n$ unknowns, this is the number of free variables. The solution is unique exactly when it is zero.`)
    ],
    examples: [
      ex('A unique solution', S`Solve $x+y+z=6$, $2x+3y+z=11$, $x-y+2z=5$.`, [
        ['Clear the first column', S`Subtract $2R_1$ from $R_2$ and $R_1$ from $R_3$: $y-z=-1$, $-2y+z=-1$.`, 'These moves are reversible.'],
        ['Clear the second column', S`Add $2R_2$ to $R_3$: $-z=-3$.`, 'The staircase is complete.'],
        ['Back substitute', S`$z=3$, $y=2$, $x=1$.`, 'Each equation adds one new unknown.'],
        ['Check', S`$1+2+3=6$, $2+6+3=11$, $1-2+6=5$.`, 'Use the original equations.']
      ]),
      ex('A line of solutions', S`Solve $x+2y-z=3$, $2x+4y+z=9$.`, [
        ['Eliminate', S`$R_2-2R_1$ gives $3z=3$.`, 'The second column produces no pivot.'],
        ['Name the free variable', S`$y=t$.`, 'Columns without pivots are free.'],
        ['Solve the pivots', S`$z=1$ and $x=4-2t$.`, 'Substitute from the bottom up.'],
        ['Write the set', S`$(x,y,z)=(4,0,1)+t(-2,1,0)$.`, 'One particular solution plus a direction.']
      ])
    ],
    stuckGuide: html(S`<div class="callout callout-tip"><h4>Elimination Strategy</h4><ol><li>Fix the variable order.</li><li>Choose a convenient nonzero pivot and clear below it.</li><li>Watch for a row $0=c$ with $c\neq0$.</li><li>Mark columns without pivots as free.</li><li>Back substitute, then check in the original system.</li></ol></div>`),
    selfStudyGuide: study(
      '<p>Find all solutions of a linear system, or prove there are none.</p>',
      '<p>Eliminate to a staircase, count pivots, and back substitute.</p>',
      '<p>A tiny change in a coefficient can turn a unique solution into none when the equations are nearly parallel.</p>',
      '<p>Equations with products or powers of unknowns are not linear, and row operations on their coefficients do not apply.</p>'),
    universityWalkthrough: walk('Understand why solution sets have the shape of a shifted span.', [
      ['Difference of solutions', S`<p>If $A\mathbf x=\mathbf b$ and $A\mathbf y=\mathbf b$, then $A(\mathbf x-\mathbf y)=\mathbf 0$.</p>`],
      ['All solutions', S`<p>So every solution is one particular solution $\mathbf x_p$ plus a solution of $A\mathbf z=\mathbf 0$. Conversely every such sum works.</p>`],
      ['Shape', S`<p>The solutions of $A\mathbf z=\mathbf 0$ form a span of $n-r$ independent directions, one per free variable.</p>`]
    ]),
    cliffhanger: next(S`The solutions of $A\mathbf x=\mathbf 0$ and the reachable right sides each form a space. How are their sizes linked?`, 'linear-algebra', 'subspaces-rank-nullity', 'Count the dimensions'),
    fadedExamples: [
      faded('medium', S`Solve $2x+y=5$, $4x+5y=13$ by elimination.`, [S`Subtract twice the first equation from the second.`], [
        blank('Enter y.', 1, S`$3y=3$.`, 'The x terms cancel.'),
        blank('Enter x.', 2, S`$2x+1=5$.`, 'Substitute y.')
      ], 'One pivot per variable gives one solution.')
    ],
    stepBuilder: [
      sb('medium', S`Decide whether $x-y=1$, $2x-2y=5$ has a solution.`, [
        S`Write the augmented rows $(1,-1\mid 1)$ and $(2,-2\mid 5)$.`,
        S`Subtract twice the first row from the second.`,
        S`Obtain $(0,0\mid 3)$.`,
        S`Read it as $0=3$.`,
        S`Conclude that the system is inconsistent: the lines are parallel.`
      ], 'A false row ends the search.')
    ],
    matching: [{ difficulty: 'easy', instruction: 'Match each outcome of elimination to its meaning.', pairs: [
      { left: 'A pivot in every variable column, no false row', right: 'Exactly one solution' },
      { left: S`A row $0=5$`, right: 'No solution' },
      { left: 'A free variable and no false row', right: 'Infinitely many solutions' },
      { left: 'Number of pivots', right: 'Rank' }
    ] }],
    freeResponse: [
      fr('easy', S`Solve $x+y=10$, $x-y=4$. Enter $x$.`, 7, () => solve([[1, 1], [1, -1]], [10, 4])[0], 'Adding gives 2x = 14.', 'Add the equations.'),
      fr('easy', S`Solve $x+2y=8$, $3y=9$. Enter $x$.`, 2, () => solve([[1, 2], [0, 3]], [8, 9])[0], S`$y=3$, so $x=2$.`, 'Start at the bottom.'),
      fr('easy', S`Row operations turned a matrix into $\begin{pmatrix}1&3&0&2\\0&2&1&5\\0&0&0&0\end{pmatrix}$. Enter the rank of the matrix.`, 2, () => rank([[1, 3, 0, 2], [0, 2, 1, 5], [0, 0, 0, 0]]), S`Two rows have a pivot, and a row of zeros adds nothing. So the rank is $2$.`, 'Count pivots.'),
      fr('medium', S`Solve $x+y+z=2$, $x+2y+3z=3$, $x+4y+9z=7$. Enter $z$.`, 1, () => solve([[1, 1, 1], [1, 2, 3], [1, 4, 9]], [2, 3, 7])[2], S`Elimination gives $y+2z=1$ and $3y+8z=5$, so $2z=2$.`, 'Subtract the first equation from the others.'),
      fr('medium', S`A café sells small and large coffees. $5$ small and $3$ large cost USD 23. $2$ small and $4$ large cost USD 19. Enter the price of a large coffee in USD.`, 3.5, () => solve([[5, 3], [2, 4]], [23, 19])[1], S`Twice the first equation is $10x+6y=46$. Five times the second is $10x+20y=95$. Subtracting gives $14y=49$, so $y=3.50$.`, 'Write one equation per order, then eliminate the small coffees.', 1e-9),
      fr('medium', S`For which $k$ does $x+3y=2$, $2x+ky=4$ have infinitely many solutions?`, 6, () => 3 * (4 / 2), S`The second equation must be twice the first.`, 'Both sides must scale by the same factor.'),
      fr('medium', S`How many free variables has a consistent system of $4$ equations in $7$ unknowns with rank $3$?`, 4, () => 7 - 3, S`$n-r=4$.`, 'Count columns without pivots.'),
      fr('medium', S`At a junction network, flows satisfy $a+b=80$, $b+c=50$, $a-c=30$. If $c=15$ vehicles per minute, enter $a$.`, 45, () => solve([[1, 1], [0, 1]], [80, 50 - 15])[0], S`$b=35$, so $a=45$. The third equation checks: $45-15=30$.`, 'Use the second equation first.'),
      fr('hard', S`For which $c$ is $x+y+z=1$, $x+2y+4z=3$, $2x+3y+5z=c$ consistent?`, 4, () => 1 + 3, S`The third coefficient row is the sum of the first two, so the right side must be $1+3$.`, 'Compare row 3 with rows 1 and 2.'),
      fr('hard', S`For which number $k$ does $\begin{pmatrix}1&2&3\\4&5&6\\7&8&k\end{pmatrix}$ have rank $2$?`, 9, () => dot(solve([[1, 4], [2, 5]], [7, 8]), [3, 6]), S`The first two columns show that row 3 is $-1$ times row 1 plus $2$ times row 2. The last column follows: $k=-1(3)+2(6)=9$.`, 'Write row 3 as a combination of rows 1 and 2.'),
      fr('hard', S`The parabola $y=ax^2+bx+c$ passes through $(1,2)$, $(2,3)$, and $(3,6)$. Enter $a$.`, 1, () => solve([[1, 1, 1], [4, 2, 1], [9, 3, 1]], [2, 3, 6])[0], S`Differences give $3a+b=1$ and $5a+b=3$, so $a=1$.`, 'The unknowns are a, b, c, and the system is linear in them.'),
      fr('hard', S`The solution set of a linear system is a line that contains $(2,0,1)$ and $(5,1,3)$. The solution with $y=4$ has what $x$?`, 14, () => 2 + 4 * (5 - 2), S`The line is $(2,0,1)+t(3,1,2)$. Its $y$-entry is $t$, so $t=4$ and $x=2+12=14$.`, 'The difference of two solutions is the direction of the line.')
    ],
    exercises: [
      mc('easy', 'Which operation can change the solution set?', 3, ['Swapping two equations', 'Adding one equation to another', S`Multiplying an equation by $-7$`, S`Multiplying an equation by $0$`], 'Multiplying by zero erases the equation and cannot be undone.', ['A swap is reversible.', 'Subtracting recovers the original.', S`Dividing by $-7$ recovers the original.`], 'Ask which move cannot be reversed.'),
      mc('easy', S`In the column picture, solving $A\mathbf x=\mathbf b$ means`, 0, [S`finding weights that combine the columns of $A$ into $\mathbf b$`, S`finding where the columns of $A$ cross`, S`multiplying $\mathbf b$ by $A$`, S`finding weights that combine the rows into $\mathbf b$`], S`$A\mathbf x$ is a combination of columns.`, ['Crossing lines belong to the row picture.', 'That applies the map forward.', 'Rows have the length of x, not of b.'], 'Expand the product by columns.'),
      mc('medium', S`A system has $3$ equations and $5$ unknowns. Which outcome is impossible?`, 1, ['No solution', 'Exactly one solution', 'Infinitely many solutions', 'A solution set with two free variables'], 'At most three pivots exist, so at least two variables are free whenever the system is consistent.', ['Contradictory equations are possible.', 'This happens for every consistent case.', 'Rank 3 gives exactly two.'], 'Count the largest possible rank.'),
      mc('medium', S`Elimination on $[A\mid\mathbf b]$ ends with rows $(1,3\mid 2)$ and $(0,0\mid 0)$. The solution set is`, 2, ['empty', S`the single point $(2,0)$`, S`the line $x=2-3y$`, 'the whole plane'], S`$y$ is free and $x=2-3y$.`, ['A zero row with zero right side is harmless.', 'That is only one choice of the free variable.', 'The first equation still restricts the points.'], 'Read the remaining equation.'),
      mc('hard', S`A square system $A\mathbf x=\mathbf b$ has no solution for one $\mathbf b$. What follows?`, 1, [S`It has no solution for every $\mathbf b$`, S`$A\mathbf x=\mathbf 0$ has a nonzero solution`, S`$A$ has a zero row`, S`$\mathbf b=\mathbf 0$`], 'The rank is below n, so a free variable exists.', [S`$\mathbf b=\mathbf 0$ is always solvable.`, 'A zero row may appear only after elimination.', 'The zero right side always has the zero solution.'], 'What does a failed right side say about the rank?'),
      mc('hard', S`Find the error: from $x+y=3$ and $2x+2y=6$ a student subtracts to get $0=0$ and reports "no solution".`, 3, ['The subtraction was illegal', 'The system has exactly one solution', S`The row $0=0$ means $x=y=0$`, S`$0=0$ is true, so one equation was redundant and there are infinitely many solutions`], S`Every point with $x+y=3$ works.`, ['The operation is legal.', 'Only one independent equation remains for two unknowns.', 'The row places no condition on x or y.'], 'Is the final statement true or false?')
    ],
    multiPart: [
      mp('medium', S`Solve $x+2y+z=4$, $2x+5y+3z=10$, $x+3y+4z=10$.`, [
        part(S`After clearing $x$, the second equation reads $y+z=d$. Enter $d$.`, 2, () => 10 - 2 * 4, S`$10-8=2$.`),
        part(S`Clear $y$ from the third. It reads $ez=f$. Enter $f/e$.`, 2, () => solve([[1, 2, 1], [2, 5, 3], [1, 3, 4]], [4, 10, 10])[2], S`$y+3z=6$ minus $y+z=2$ gives $2z=4$.`),
        part(S`Enter $y$.`, 0, () => solve([[1, 2, 1], [2, 5, 3], [1, 3, 4]], [4, 10, 10])[1], S`$y=2-2=0$.`),
        part(S`Enter $x$ and check it in the third equation.`, 2, () => solve([[1, 2, 1], [2, 5, 3], [1, 3, 4]], [4, 10, 10])[0], S`$x=4-0-2=2$, and $2+0+8=10$.`)
      ], 'Elimination produced a staircase and a verified solution.'),
      mp('hard', S`Consider $x+y=2$, $y+z=3$, $x+2y+z=k$.`, [
        part('Enter the value of k that makes the system consistent.', 5, () => 2 + 3, 'The third coefficient row is the sum of the first two.'),
        part('For that k, enter the rank of the coefficient matrix.', 2, () => rank([[1, 1, 0], [0, 1, 1], [1, 2, 1]]), 'Two independent rows.'),
        part(S`With $z=1$, enter $x$.`, 0, () => solve([[1, 1], [0, 1]], [2, 3 - 1])[0], S`$y=2$ and $x=0$.`),
        part(S`Check the direction of freedom: in $(x,y,z)=\mathbf x_p+t(1,-1,a)$, enter $a$.`, 1, () => 0 - (-1), S`$y+z=0$ for the direction forces $a=1$.`)
      ], 'The solution set is a line, found from rank and one particular point.')
    ],
    strategySelect: [
      ss('medium', 'You must solve ten systems with the same square matrix and different right sides. What is efficient?', 2, ['Eliminate from scratch ten times', 'Compute every determinant in Cramer’s rule', 'Eliminate once with all right sides attached as extra columns', 'Solve one and reuse its answer'], 'The row operations depend only on the coefficients.', ['The same work repeats ten times.', 'Cramer’s rule costs far more.', 'Different right sides give different answers.']),
      ss('hard', 'You want to know only whether a system is solvable. What do you compare?', 0, ['The rank of A with the rank of the augmented matrix', 'The number of equations with the number of unknowns', 'The size of b with the size of A', 'The first row with the last row'], 'A solution exists exactly when b adds no pivot.', ['Counts alone cannot detect contradiction.', 'Magnitudes are irrelevant.', 'Dependence can involve any rows.'])
    ],
    flashCards: [
      card('define', 'What is a pivot?', 'The first nonzero entry of a row in echelon form.'),
      card('define', 'What is rank?', 'The number of pivots.'),
      card('recall', 'What row signals no solution?', S`$0=c$ with $c\neq0$.`),
      card('apply', S`Rank $2$, five unknowns, consistent: how many free variables?`, 'Three.'),
      card('contrast', 'Row picture and column picture?', 'Intersection of lines or planes, compared with a combination of column vectors.')
    ],
    verificationHabits: [
      habit('Special value', 'Substitute the answer into every original equation, not the reduced ones.'),
      habit('Failure condition', 'Never divide by a parameter expression without treating the case where it is zero.'),
      habit('Domain', 'In applications, check that flows, counts, and prices are allowed to have the signs you found.')
    ],
    counterexamples: [
      counter('Three equations in three unknowns have exactly one solution.', S`$x+y+z=1$, $2x+2y+2z=2$, $x-y=0$ has infinitely many.`, 'The rank must equal the number of unknowns.'),
      counter('A system with more equations than unknowns has no solution.', S`$x=1$, $y=2$, $x+y=3$ has the solution $(1,2)$.`, 'Extra equations may agree with the others.')
    ]
  });

  /* ---------------------------------------------------------------- 4 */
  topics.push({
    id: 'subspaces-rank-nullity',
    title: 'Subspaces, Basis & Rank-Nullity',
    description: 'The null space, the column space, bases, dimension, and the bookkeeping law that links them.',
    intuitionLab: false,
    foundationRefs: [
      ref('linear-algebra', 'solving-linear-systems', 'Pivots and free variables do the computing here.'),
      ref('linear-algebra', 'vectors-span-independence', 'A basis is an independent spanning list.')
    ],
    prereqRecap: [
      pre('Rank', 'The number of pivots after elimination.'),
      pre('Free variable', 'A variable whose column has no pivot.'),
      pre('Independence', 'Only zero coefficients combine the vectors to zero.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Puzzle: The Invisible Change</h4>
<p>A camera reduces three color numbers to two. Two different colors can then produce identical readings. Which changes of color are invisible to the camera, and how many directions of invisibility are there?</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Every linear map loses some inputs' differences and reaches only some outputs. Naming those two sets tells you what a measurement cannot detect and what a system can never produce.</p>`),
    concept: html(S`
<h4>Subspaces</h4>
<p>A <em>subspace</em> of $\mathbb R^n$ is a set that contains $\mathbf 0$ and stays closed under addition and scaling. Lines and planes through the origin are subspaces. A line that misses the origin is not, because doubling one of its points leaves the line.</p>
<h4>Two subspaces of a matrix</h4>
<p>Let $A$ have $m$ rows and $n$ columns. The <em>null space</em> $N(A)$ is the set of inputs with $A\mathbf x=\mathbf 0$. The <em>column space</em> $C(A)$ is the set of all outputs $A\mathbf x$. The first lives in $\mathbb R^n$ and the second in $\mathbb R^m$. Both are closed under sums: if $A\mathbf x=\mathbf 0$ and $A\mathbf y=\mathbf 0$, then $A(\mathbf x+\mathbf y)=\mathbf 0$.</p>
<h4>Basis and dimension</h4>
<p>A <em>basis</em> of a subspace is an independent list that spans it. Each vector of the subspace then has exactly one set of coordinates. All bases of a subspace have the same number of vectors, and that number is the <em>dimension</em>.</p>
<h4>Computing both</h4>
<p>Take</p>
<p>$$A=\begin{pmatrix}1&2&1\\2&4&3\end{pmatrix}.$$</p>
<p>Elimination gives rows $(1,2,1)$ and $(0,0,1)$. The pivots sit in columns 1 and 3. For the null space, set the free variable $x_2=t$. Then $x_3=0$ and $x_1=-2t$, so $N(A)$ is spanned by $(-2,1,0)$. For the column space, take columns 1 and 3 of the <em>original</em> matrix: $(1,2)$ and $(1,3)$. Row operations can change the column space, but they keep every dependence relation among the columns, because $A\mathbf x=\mathbf 0$ keeps its solutions. So the pivots correctly identify which columns to keep.</p>
<h4>The rank-nullity law</h4>
<p>Every column is either a pivot column or a free column. Pivot columns count the dimension of $C(A)$, the rank $r$. Free variables count the dimension of $N(A)$, the <em>nullity</em>. So</p>
<p>$$\operatorname{rank}A+\operatorname{nullity}A=n.$$</p>
<p>Inputs have $n$ independent directions. Each one either survives into the output or is absorbed by the null space.</p>
<h4>Rows too</h4>
<p>The row space has the same dimension $r$. Every row is orthogonal to every null vector, since each entry of $A\mathbf x$ is a row dotted with $\mathbf x$.</p>
<h4>Reading the answer</h4>
<p>In the example, $A$ takes three-number inputs to two-number outputs. Its rank is $2$, so every pair of outputs can be produced. Its nullity is $1$, so each output comes from a whole line of inputs: add any multiple of $(-2,1,0)$ to one input and the output does not move. That line is exactly what a measurement built on $A$ cannot detect. A larger null space means more information lost.</p>`),
    definition: html(S`<p>A <strong>basis</strong> of a subspace $V$ is a linearly independent list whose span is $V$. Its length is $\dim V$.</p>`),
    formalDefinitions: [
      def('Subspace', S`$V\subseteq\mathbb R^n$`, S`A subset containing $\mathbf 0$ with $a\mathbf u+b\mathbf v\in V$ for all $\mathbf u,\mathbf v\in V$ and real $a,b$.`),
      def('Null space', S`$N(A)=\{\mathbf x: A\mathbf x=\mathbf 0\}$`, S`For an $m\times n$ matrix, a subspace of $\mathbb R^n$. Its dimension is the nullity.`),
      def('Column space', S`$C(A)=\{A\mathbf x\}$`, S`For an $m\times n$ matrix, the span of its columns, a subspace of $\mathbb R^m$. Its dimension is the rank.`),
      def('Rank-nullity theorem', S`$\operatorname{rank}A+\dim N(A)=n$`, S`Holds for every $m\times n$ matrix, where $n$ is the number of columns (the input size).`)
    ],
    examples: [
      ex('Both bases at once', S`Find bases for $N(A)$ and $C(A)$ when $A=\begin{pmatrix}1&1&2\\1&2&3\\2&3&5\end{pmatrix}$.`, [
        ['Eliminate', S`Rows become $(1,1,2)$, $(0,1,1)$, $(0,0,0)$.`, 'Row 3 equals row 1 plus row 2.'],
        ['Null space', S`$x_3=t$, $x_2=-t$, $x_1=-t$. Basis $(-1,-1,1)$.`, 'One free column gives one direction.'],
        ['Column space', S`Columns 1 and 2 of $A$: $(1,1,2)$ and $(1,2,3)$.`, 'Pivot positions select original columns.'],
        ['Check', S`$2+1=3$: the dimensions add to the number of columns.`, 'Rank-nullity is a free check.']
      ]),
      ex('Is it a subspace?', S`Is $V=\{(x,y,z): x+y+z=0\}$ a subspace? Give its dimension.`, [
        ['Recognize the form', S`$V=N(\begin{pmatrix}1&1&1\end{pmatrix})$.`, 'Null spaces are subspaces.'],
        ['Find a basis', S`$y=s$, $z=t$, $x=-s-t$: basis $(-1,1,0)$, $(-1,0,1)$.`, 'Each free variable yields one basis vector.'],
        ['Count', S`$\dim V=2$, a plane.`, S`Rank $1$ plus nullity $2$ equals $3$.`]
      ])
    ],
    stuckGuide: html(S`<div class="callout callout-tip"><h4>Subspace Strategy</h4><ol><li>Note the shape $m\times n$ first.</li><li>Eliminate and mark pivot columns.</li><li>One null basis vector per free variable.</li><li>Take column space vectors from the original matrix.</li><li>Verify rank plus nullity equals $n$.</li></ol></div>`),
    selfStudyGuide: study(
      '<p>Describe what a matrix destroys and what it can reach, with bases and dimensions.</p>',
      '<p>Eliminate once. Free variables give the null space and pivot positions give the columns to keep.</p>',
      S`<p>A full-rank square matrix has $N(A)=\{\mathbf 0\}$. The zero matrix has nullity $n$.</p>`,
      '<p>With measured data, tiny rounding errors turn zero pivots into small nonzero ones. The singular values at the end of this module handle that better.</p>'),
    universityWalkthrough: walk('Prove rank-nullity without relying on a particular elimination.', [
      ['Start with the null space', S`<p>Choose a basis $\mathbf n_1,\dots,\mathbf n_k$ of $N(A)$ and extend it to a basis of $\mathbb R^n$ with $\mathbf w_1,\dots,\mathbf w_{n-k}$.</p>`],
      ['The extra vectors span the outputs', S`<p>Every $A\mathbf x$ is a combination of the $A\mathbf w_i$, since the $A\mathbf n_j$ vanish.</p>`],
      ['They are independent', S`<p>If $\sum c_iA\mathbf w_i=\mathbf 0$, then $\sum c_i\mathbf w_i\in N(A)$. Independence of the full basis forces all $c_i=0$. So the rank is $n-k$.</p>`]
    ]),
    cliffhanger: next('A square matrix has no invisible directions exactly when it can be undone. Is there a single number that detects this?', 'linear-algebra', 'determinants-volume', 'Measure signed volume'),
    fadedExamples: [
      faded('medium', S`Find a null vector of $\begin{pmatrix}1&3&-2\end{pmatrix}$ with $y=1$, $z=1$.`, [S`The equation is $x+3y-2z=0$.`], [
        blank('Enter x.', -1, S`$x=-3+2=-1$.`, 'Solve for the pivot variable.'),
        blank('Enter the dimension of the null space.', 2, S`$3-1=2$.`, 'Use rank-nullity.')
      ], 'One equation in three unknowns leaves a plane.')
    ],
    stepBuilder: [
      sb('medium', S`Find a basis for the column space of $\begin{pmatrix}1&2\\3&6\end{pmatrix}$.`, [
        S`Subtract $3R_1$ from $R_2$.`,
        'Obtain rows (1,2) and (0,0).',
        'Note one pivot, in column 1.',
        S`Take original column 1: $(1,3)$.`,
        'State that the column space is the line through (1,3).'
      ], 'Use the original column, since row operations can move the column space.')
    ],
    matching: [{ difficulty: 'easy', instruction: 'Match each matrix property to its meaning.', pairs: [
      { left: 'Nullity 0', right: 'Different inputs give different outputs' },
      { left: 'Rank equals number of rows', right: 'Every right side is reachable' },
      { left: 'Rank 0', right: 'The zero matrix' },
      { left: 'Nullity of a square matrix is positive', right: 'No inverse exists' }
    ] }],
    freeResponse: [
      fr('easy', S`A $3\times 7$ matrix has rank $3$. Enter its nullity.`, 4, () => 7 - 3, S`$7-3=4$.`, 'Use the number of columns.'),
      fr('easy', S`$(k,2)$ lies in the null space of $\begin{pmatrix}3&6\end{pmatrix}$. Enter $k$.`, -4, () => -6 * 2 / 3, S`$3k+12=0$.`, 'Multiply out.'),
      fr('easy', S`The vectors in $\mathbb R^4$ with $x_1-2x_2+x_3+3x_4=0$ form a subspace. Enter its dimension.`, 3, () => 4 - rank([[1, -2, 1, 3]]), S`The equation is a matrix with $4$ columns and rank $1$, so the dimension is $4-1=3$.`, 'It is a null space.'),
      fr('medium', S`Enter the rank of $\begin{pmatrix}1&0&2&1\\0&1&1&1\\1&1&3&2\end{pmatrix}$.`, 2, () => rank([[1, 0, 2, 1], [0, 1, 1, 1], [1, 1, 3, 2]]), 'Row 3 is the sum of rows 1 and 2.', 'Look for a row relation.'),
      fr('medium', S`For $\begin{pmatrix}1&0&2&1\\0&1&1&1\end{pmatrix}$, the null vector with $x_3=1$, $x_4=0$ has $x_1$ equal to what?`, -2, () => -solve([[1, 0], [0, 1]], [2, 1])[0], S`$x_1+2=0$.`, 'Set the free variables, then solve.'),
      fr('medium', S`A linear map $\mathbb R^6\to\mathbb R^4$ reaches all of $\mathbb R^4$. Enter the dimension of the set it sends to zero.`, 2, () => 6 - 4, S`Rank $4$, nullity $2$.`, 'Reaching everything fixes the rank.'),
      fr('medium', S`A sensor reports $(r+g,\,g+b)$ from colors $(r,g,b)$. The invisible change with $\Delta g=1$ has $\Delta r$ equal to what?`, -1, () => solve([[1, 0], [0, 1]], [-1, -1])[0], S`$\Delta r=-1$ and $\Delta b=-1$.`, 'Both readings must stay the same.'),
      fr('medium', S`Find $k$ making the column space of $\begin{pmatrix}2&6\\5&k\end{pmatrix}$ a line.`, 15, () => 5 * (6 / 2), 'The second column must be 3 times the first.', 'Columns must be parallel.'),
      fr('hard', S`A $5\times5$ matrix has two independent solutions of $A\mathbf x=\mathbf 0$ and no third one. Enter the dimension of its column space.`, 3, () => 5 - 2, S`Nullity $2$ gives rank $3$.`, 'Apply rank-nullity.'),
      fr('hard', S`The null space of a $3\times3$ matrix contains $(1,1,1)$. Its first two columns are $(1,2,0)$ and $(0,1,3)$. Enter the second entry of the third column.`, -3, () => -(2 + 1), S`$A(1,1,1)=\mathbf 0$ says the three columns add to $\mathbf 0$. So the third column is $-(1,3,3)$, with second entry $-3$.`, 'Write A times (1,1,1) as a combination of the columns.'),
      fr('hard', S`The polynomials of degree at most $4$ form a space of dimension $5$. A linear map sends each polynomial to its second derivative. Enter the rank of this map.`, 3, () => rank([0, 1, 2, 3, 4].map(i => [0, 1, 2, 3, 4].map(j => (j === i + 2 ? j * (j - 1) : 0)))), S`Exactly the polynomials of degree less than $2$ are sent to zero. They form a space of dimension $2$, so the rank is $5-2=3$.`, 'Which polynomials are sent to zero?'),
      fr('hard', S`A $3\times3$ matrix has $-4$ in every diagonal place and $2$ in every other place. Enter its rank.`, 2, () => rank([[-4, 2, 2], [2, -4, 2], [2, 2, -4]]), S`Subtract two rows of $A\mathbf x=\mathbf 0$: $-6(x_i-x_j)=0$, so all entries of $\mathbf x$ are equal. The numbers in one row add to $-4+2(2)=0$, so exactly the multiples of $(1,1,1)$ are sent to zero. The nullity is $1$, and the rank is $3-1=2$.`, 'Find all vectors that the matrix sends to zero.')
    ],
    exercises: [
      mc('easy', 'Which set is a subspace of the plane?', 2, [S`The line $y=x+1$`, S`The first quadrant $x\ge0,\ y\ge0$`, S`The line $y=-4x$`, S`The unit circle`], 'It contains zero and is closed under sums and multiples.', ['It misses the origin.', 'Multiplying by -1 leaves the quadrant.', 'Doubling a point leaves the circle.'], 'Test zero, sums, and multiples.'),
      mc('easy', S`The null space of an $m\times n$ matrix lives in`, 0, [S`$\mathbb R^n$`, S`$\mathbb R^m$`, S`$\mathbb R^{m+n}$`, S`$\mathbb R^{mn}$`], 'Null vectors are inputs.', ['That holds the outputs.', 'No vector has that length here.', 'That counts the entries of the matrix.'], 'What can you multiply A by?'),
      mc('medium', S`Row reducing $A$ can change which of these?`, 1, ['The null space', 'The column space', 'The rank', 'The row space'], 'Row operations combine entries across rows, which moves the columns.', ['Solutions of Ax = 0 are preserved.', 'The pivot count is preserved.', 'New rows are combinations of old rows, and the moves are reversible.'], 'Try the matrix with rows (1,0) and (1,0).'),
      mc('medium', S`A $3\times5$ matrix. Which is impossible?`, 3, ['Rank 1', 'Rank 3', 'Nullity 4', 'Nullity 1'], S`Rank is at most $3$, so nullity is at least $2$.`, ['One independent row is possible.', 'Three independent rows are possible.', 'Rank 1 gives nullity 4.'], 'Bound the rank.'),
      mc('hard', S`A student takes pivot columns from the reduced form as a basis of $C(A)$ for $A=\begin{pmatrix}1&2\\1&2\end{pmatrix}$ and reports $(1,0)$. What is correct?`, 2, [S`The report is correct`, S`$C(A)$ is the whole plane`, S`$C(A)$ is spanned by $(1,1)$`, S`$C(A)$ is spanned by $(2,-1)$`], 'Use the original first column.', ['(1,0) is not an output of A.', 'Rank is one.', 'That spans the null space.'], 'Is (1,0) equal to Ax for some x?'),
      mc('hard', S`$AB=0$ for $3\times3$ matrices. Which must hold?`, 0, [S`$C(B)$ lies inside $N(A)$`, S`$C(A)$ lies inside $N(B)$`, S`$A=0$ or $B=0$`, S`$\operatorname{rank}A=\operatorname{rank}B$`], 'Each column of B is sent to zero by A.', ['That would give BA = 0, which is not assumed.', 'Two nonzero projections can multiply to zero.', 'Ranks 2 and 1 are possible.'], 'Read AB = 0 column by column.')
    ],
    multiPart: [
      mp('medium', S`Let $A=\begin{pmatrix}1&2&0&1\\2&4&1&5\end{pmatrix}$.`, [
        part('Enter the rank.', 2, () => rank([[1, 2, 0, 1], [2, 4, 1, 5]]), S`$R_2-2R_1=(0,0,1,3)$.`),
        part('Enter the nullity.', 2, () => 4 - rank([[1, 2, 0, 1], [2, 4, 1, 5]]), 'Four columns minus two pivots.'),
        part(S`The null vector with $x_2=0$, $x_4=1$ has $x_3$ equal to what?`, -3, () => solve([[1, 0], [2, 1]], [-1, -5])[1], S`$x_3=-3x_4$.`),
        part(S`For the same vector enter $x_1$, and check it in row 1.`, -1, () => solve([[1, 0], [2, 1]], [-1, -5])[0], S`$x_1=-1$, and $-1+0+0+1=0$.`)
      ], 'You found a basis direction and verified it against the original matrix.'),
      mp('hard', S`A map sends $(x,y,z)$ to $(x-y,\ y-z,\ z-x)$.`, [
        part('Enter the rank of its matrix.', 2, () => rank([[1, -1, 0], [0, 1, -1], [-1, 0, 1]]), 'The three rows add to zero.'),
        part('Enter the nullity.', 1, () => 3 - rank([[1, -1, 0], [0, 1, -1], [-1, 0, 1]]), 'Constant vectors are sent to zero.'),
        part(S`Every output satisfies $u+v+w=c$. Enter $c$.`, 0, () => apply([[1, -1, 0], [0, 1, -1], [-1, 0, 1]], [4, 9, 2]).reduce((s, v) => s + v, 0), 'The differences cancel.'),
        part(S`Check: is the output $(1,2,k)$ reachable? Enter the needed $k$.`, -3, () => -(1 + 2), S`$k=-3$.`)
      ], 'Differences forget a constant shift and can never add to anything but zero.')
    ],
    strategySelect: [
      ss('medium', 'You need a basis for the column space. Which plan is right?', 1, ['Row reduce and take the nonzero rows as columns', 'Row reduce, note pivot positions, take those columns from the original matrix', 'Take all columns', 'Take the free columns'], 'Reduction reveals which columns are independent while the originals span the space.', ['That gives a row space basis.', 'All columns may be dependent.', 'Free columns depend on pivot columns.']),
      ss('hard', 'A large data matrix has 3 columns that should be related by an unknown exact linear rule. How do you find the rule?', 0, ['Compute its null space', 'Compute its column space', 'Multiply the columns together', 'Sort the rows'], 'A null vector is a set of coefficients that combines the columns to zero.', ['The column space describes what the columns build, without giving the relation.', 'Products are not linear relations.', 'Row order has no effect on the relation.'])
    ],
    flashCards: [
      card('define', 'What is a basis?', 'An independent list that spans the subspace.'),
      card('define', 'What is the null space?', S`All $\mathbf x$ with $A\mathbf x=\mathbf 0$.`),
      card('recall', 'State rank-nullity.', 'Rank plus nullity equals the number of columns.'),
      card('apply', S`Nullity of a $6\times 6$ invertible matrix?`, 'Zero.'),
      card('contrast', 'Null space and column space live where?', 'Null space among inputs, column space among outputs.')
    ],
    verificationHabits: [
      habit('Special value', 'Multiply A by each claimed null vector and confirm you get zero.'),
      habit('Dimensions', 'Check that null vectors have as many entries as A has columns.'),
      habit('Conservation', 'Rank plus nullity must equal the number of columns.')
    ],
    counterexamples: [
      counter('The reduced matrix has the same column space as the original.', S`$\begin{pmatrix}1\\1\end{pmatrix}$ reduces to $\begin{pmatrix}1\\0\end{pmatrix}$. The two span different lines.`, 'Row operations preserve the row space and the null space.'),
      counter('The solutions of any linear system form a subspace.', S`$x+y=1$ does not contain $(0,0)$.`, 'The right side must be zero.')
    ]
  });

  /* ---------------------------------------------------------------- 5 */
  topics.push({
    id: 'determinants-volume',
    title: 'Determinants & Signed Volume',
    description: 'The factor by which a matrix scales area and volume, how row operations change it, and what it cannot tell you.',
    intuitionLab: false,
    foundationRefs: [
      ref('linear-algebra', 'linear-maps-matrices', 'Columns are the images of the edges of the unit square.'),
      ref('linear-algebra', 'subspaces-rank-nullity', 'A zero determinant signals invisible directions.')
    ],
    prereqRecap: [
      pre('Matrix of a map', 'Its columns are the images of the basis vectors.'),
      pre('Invertible', 'The map can be undone.'),
      pre('Row operations', 'Swap, scale by a nonzero number, or add a multiple of another row.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Puzzle: Same Area, Very Different Shape</h4>
<p>A shear slants a square into a long thin parallelogram, yet its area never changes. Which one number records area change, and what does it miss?</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> A square linear map stretches all areas (or volumes) by one common factor. That factor detects invertibility, orientation, and the correct scale when you change variables in an integral.</p>`),
    concept: html(S`
<h4>Area of the image square</h4>
<p>The unit square has edges $\mathbf e_1$ and $\mathbf e_2$. The map $A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$ sends them to the columns $(a,c)$ and $(b,d)$. The parallelogram on those columns has signed area</p>
<p>$$\det A=ad-bc.$$</p>
<p>The sign is positive when turning from the first column to the second goes counterclockwise, and negative when the map flips orientation. In three dimensions $\det A$ is the signed volume of the box on the three columns.</p>
<h4>Three rules that determine it</h4>
<p>Signed volume obeys three rules. The identity has determinant $1$. Swapping two columns flips the sign. The determinant is linear in each column separately, with the others held fixed. Rows obey the same rules because $\det A^{\mathsf T}=\det A$.</p>
<h4>Row operations</h4>
<p>From these rules: swapping rows multiplies the determinant by $-1$. Scaling a row by $c$ multiplies it by $c$. Adding a multiple of one row to another changes nothing, because it slides a face of the box parallel to itself. So eliminate to a triangular matrix, keep track of swaps and scalings, and multiply the diagonal. For</p>
<p>$$A=\begin{pmatrix}2&1&1\\4&3&1\\2&2&5\end{pmatrix}$$</p>
<p>subtract $2R_1$ from $R_2$ and $R_1$ from $R_3$, then $R_2$ from $R_3$. The diagonal becomes $2,1,5$, so $\det A=10$.</p>
<h4>Products and inverses</h4>
<p>Doing $B$ then $A$ scales volume by $\det B$ and then by $\det A$, so $\det(AB)=\det A\det B$. If $\det A=0$, the box is flat: the columns are dependent and two inputs share an output, so no inverse exists. If $\det A\neq0$, then $\det(A^{-1})=1/\det A$.</p>
<h4>What the determinant does not say</h4>
<p>It does not say how close to singular a matrix is. The matrix with diagonal $1000,\ 0.001$ has determinant $1$ yet nearly flattens one direction. It does not give the lengths of the columns or the angles between them. It also does not scale linearly: $\det(cA)=c^n\det A$ for $n\times n$ $A$.</p>
<h4>A check by picture</h4>
<p>Take the shear $\begin{pmatrix}1&3\\0&1\end{pmatrix}$. It keeps the base of the unit square and slides the top edge three units sideways. Base and height stay $1$, so the area stays $1$, and the formula agrees: $1\cdot1-3\cdot0=1$. Now take $\begin{pmatrix}0&1\\1&0\end{pmatrix}$, which swaps the two axes. Areas keep their size, but a counterclockwise loop becomes clockwise, and the determinant is $-1$. When an answer surprises you, sketch the two column vectors and estimate the area they enclose.</p>`),
    definition: html(S`<p>The <strong>determinant</strong> is the unique function of an $n\times n$ matrix that is linear in each column, changes sign when two columns swap, and equals $1$ at $I$.</p>`),
    formalDefinitions: [
      def(S`Two by two`, S`$ad-bc$`, S`The signed area of the parallelogram spanned by $(a,c)$ and $(b,d)$.`),
      def('Cofactor expansion', S`$\det A=\sum_j(-1)^{i+j}a_{ij}M_{ij}$`, S`Along any row $i$ of a square matrix, where $M_{ij}$ is the determinant left after deleting row $i$ and column $j$.`),
      def('Invertibility test', S`$\det A\neq0$`, S`For a square matrix, $A$ is invertible if and only if $\det A\neq0$.`),
      def('Product rule', S`$\det(AB)=\det A\,\det B$`, S`For square matrices of the same size. There is no matching rule for sums.`)
    ],
    examples: [
      ex('Eliminate with a swap', S`Compute $\det\begin{pmatrix}0&2\\3&5\end{pmatrix}$ by elimination.`, [
        ['Swap rows', S`This gives $\begin{pmatrix}3&5\\0&2\end{pmatrix}$ and one sign change.`, 'A pivot is needed in the top left.'],
        ['Multiply the diagonal', S`$3\cdot2=6$.`, 'Triangular determinants are diagonal products.'],
        ['Restore the sign', S`$\det=-6$.`, S`The formula $0\cdot5-2\cdot3=-6$ agrees.`]
      ]),
      ex('Expand along a helpful row', S`Compute $\det\begin{pmatrix}2&0&1\\0&3&0\\4&0&5\end{pmatrix}$.`, [
        ['Choose row 2', 'It has two zeros.', 'Fewer terms mean fewer errors.'],
        ['One cofactor', S`$3\cdot\det\begin{pmatrix}2&1\\4&5\end{pmatrix}$, with sign $(-1)^{2+2}=+1$.`, 'Delete row 2 and column 2.'],
        ['Finish', S`$3(10-4)=18$.`, 'The box has volume 18 and keeps orientation.']
      ])
    ],
    stuckGuide: html(S`<div class="callout callout-tip"><h4>Determinant Strategy</h4><ol><li>Confirm the matrix is square.</li><li>Look for dependent rows or columns: then the answer is zero.</li><li>Use zeros with cofactor expansion, or eliminate.</li><li>Track swaps and scalings.</li><li>Read sign as orientation and size as volume factor.</li></ol></div>`),
    selfStudyGuide: study(
      '<p>Compute the volume factor of a square matrix and interpret its sign and size.</p>',
      '<p>Eliminate to triangular form, track the two operations that change the value, and multiply the diagonal.</p>',
      S`<p>As two columns approach parallel, the area tends to $0$ and the inverse entries grow without bound.</p>`,
      '<p>Large matrices make cofactor expansion impractical, and small determinants do not measure numerical closeness to singular.</p>'),
    universityWalkthrough: walk('Derive the two by two formula from the three rules.', [
      ['Expand the columns', S`<p>Write the columns as $a\mathbf e_1+c\mathbf e_2$ and $b\mathbf e_1+d\mathbf e_2$. Linearity in each column gives four terms.</p>`],
      ['Drop the repeats', S`<p>A matrix with equal columns changes sign under a swap yet stays the same, so its determinant is zero.</p>`],
      ['Collect', S`<p>The surviving terms are $ad\det(\mathbf e_1,\mathbf e_2)+cb\det(\mathbf e_2,\mathbf e_1)=ad-bc$.</p>`]
    ]),
    cliffhanger: next('When a system has no solution because the right side is out of reach, what is the best answer you can still give?', 'linear-algebra', 'orthogonality-least-squares', 'Project and fit'),
    fadedExamples: [
      faded('medium', S`Compute $\det\begin{pmatrix}1&2\\5&13\end{pmatrix}$ by elimination.`, [S`Subtract $5R_1$ from $R_2$.`], [
        blank('Enter the new bottom right entry.', 3, S`$13-10=3$.`, 'Subtract five times the first row.'),
        blank('Enter the determinant.', 3, S`$1\cdot3=3$.`, 'Multiply the diagonal.')
      ], 'Adding a multiple of a row kept the value.')
    ],
    stepBuilder: [
      sb('medium', S`Show that $\det(A^{-1})=1/\det A$ for invertible $A$.`, [
        S`Start from $AA^{-1}=I$.`,
        'Take determinants of both sides.',
        S`Apply the product rule: $\det A\,\det(A^{-1})$.`,
        S`Use $\det I=1$.`,
        S`Divide by $\det A$, which is nonzero.`
      ], 'The product rule does the work.')
    ],
    matching: [{ difficulty: 'easy', instruction: 'Match each map to its determinant.', pairs: [
      { left: 'Rotation of the plane', right: S`$1$` },
      { left: 'Reflection of the plane', right: S`$-1$` },
      { left: 'Projection onto a line', right: S`$0$` },
      { left: 'Doubling every length in space', right: S`$8$` }
    ] }],
    freeResponse: [
      fr('easy', S`Compute $\det\begin{pmatrix}4&7\\2&6\end{pmatrix}$.`, 10, () => det([[4, 7], [2, 6]]), S`$24-14=10$.`, 'ad minus bc.'),
      fr('easy', S`Enter the area of the parallelogram spanned by $(3,1)$ and $(1,4)$.`, 11, () => Math.abs(det([[3, 1], [1, 4]])), S`$12-1=11$.`, 'Area is the absolute value.'),
      fr('easy', S`A $3\times3$ matrix has $\det A=4$. Two of its rows are swapped. Enter the new determinant.`, -4, () => det([[0, 1, 0], [1, 0, 0], [0, 0, 1]]) * 4, 'One swap flips the sign.', 'Apply the swap rule.'),
      fr('medium', S`A $3\times3$ matrix has $\det A=5$. Enter $\det(2A)$.`, 40, () => det([[2, 0, 0], [0, 2, 0], [0, 0, 2]]) * 5, S`$2^3\cdot5=40$.`, 'Every one of three rows is doubled.'),
      fr('medium', S`Compute $\det\begin{pmatrix}1&2&3\\0&4&5\\0&0&6\end{pmatrix}$.`, 24, () => det([[1, 2, 3], [0, 4, 5], [0, 0, 6]]), 'The matrix is triangular.', 'Multiply the diagonal.'),
      fr('medium', S`A map with $\det=-3$ is applied to a disk of area $5\,\text{cm}^2$. Enter the image area in $\text{cm}^2$.`, 15, () => Math.abs(-3) * 5, 'Area scales by the absolute value.', 'The sign records a flip, not negative area.'),
      fr('medium', S`Find $k$ so that $\begin{pmatrix}k&2\\6&3\end{pmatrix}$ has no inverse.`, 4, () => 2 * 6 / 3, S`$3k-12=0$.`, 'Set the determinant to zero.'),
      fr('medium', S`$\det A=2$ and $\det B=-5$ for square matrices of one size. Enter $\det(A^2B^{-1})$.`, -0.8, () => Math.pow(2, 2) / -5, S`$4/(-5)$.`, 'Use the product and inverse rules.'),
      fr('hard', S`Compute $\det\begin{pmatrix}1&1&1\\1&2&4\\1&3&9\end{pmatrix}$.`, 2, () => det([[1, 1, 1], [1, 2, 4], [1, 3, 9]]), S`Elimination gives diagonal $1,1,2$.`, 'Subtract row 1 from the others.'),
      fr('hard', S`Enter the volume of the box spanned by $(1,0,2)$, $(0,3,1)$, $(1,1,0)$.`, 7, () => Math.abs(det([[1, 0, 2], [0, 3, 1], [1, 1, 0]])), S`The determinant is $-7$.`, 'Take the absolute value of the determinant.'),
      fr('hard', S`Polar coordinates use $x=r\cos\theta$, $y=r\sin\theta$. The local linear map is $\begin{pmatrix}\cos\theta&-r\sin\theta\\\sin\theta&r\cos\theta\end{pmatrix}$. Enter its determinant at $r=3$, $\theta=0.7$.`, 3, () => det([[Math.cos(0.7), -3 * Math.sin(0.7)], [Math.sin(0.7), 3 * Math.cos(0.7)]]), S`$r(\cos^2\theta+\sin^2\theta)=r$.`, 'Simplify before substituting.', 1e-9),
      fr('hard', S`A $4\times4$ matrix has $\det A=3$. Enter $\det(-A)$.`, 3, () => det([[-1, 0, 0, 0], [0, -1, 0, 0], [0, 0, -1, 0], [0, 0, 0, -1]]) * 3, S`$(-1)^4\cdot3=3$.`, 'Four rows change sign.')
    ],
    exercises: [
      mc('easy', S`If $\det A=0$, then the columns of $A$`, 2, ['are all zero', 'are independent', 'are dependent', 'have length one'], 'A flat box means one column lies in the span of the others.', ['Nonzero parallel columns also give zero.', 'Independent columns give nonzero volume.', 'Length is unrelated.'], 'Volume zero means flat.'),
      mc('easy', 'A negative determinant of a plane map means', 0, ['orientation is reversed', 'areas are negative', 'the map shrinks areas', 'no inverse exists'], 'A counterclockwise turn becomes clockwise.', ['Area itself is never negative.', 'Size is given by the absolute value.', 'Only zero prevents an inverse.'], 'Think of a mirror.'),
      mc('medium', 'Which operation leaves the determinant unchanged?', 1, ['Swapping two rows', 'Adding 4 times row 1 to row 2', 'Doubling row 1', 'Multiplying the matrix by 2'], 'It shears the box.', ['A swap flips the sign.', 'That doubles the value.', 'That multiplies by 2 to the n.'], 'Think of sliding a face.'),
      mc('medium', S`Find the error: a student writes $\det(A+B)=\det A+\det B$ with $A=B=I$ of size $2$.`, 3, ['There is no error', S`$\det I=0$`, S`$A+B$ is not defined`, S`The left side is $4$ and the right side is $2$`], S`$\det(2I)=4$.`, ['The two sides differ.', 'The identity has determinant one.', 'Equal sizes can be added.'], 'Compute both sides.'),
      mc('hard', S`$\det A=10^{-6}$ for a $2\times2$ matrix. What can you conclude?`, 1, ['It is nearly singular', 'It is invertible, and nothing more about its closeness to singular', 'It is singular', 'Both its columns are short'], S`The matrix $10^{-3}I$ has this determinant and shrinks every direction equally, so it flattens none of them relative to the others.`, ['A small multiple of the identity shows otherwise.', 'The determinant is nonzero.', 'One column may be long and the other very short.'], 'Test a small multiple of I.'),
      mc('hard', S`For $3\times3$ $A$ with $A^{\mathsf T}=-A$, what is $\det A$?`, 0, [S`$0$`, S`$1$`, S`$-1$`, 'It can be any number'], S`$\det A=\det A^{\mathsf T}=\det(-A)=-\det A$.`, ['That would need det A to equal its negative.', 'The same identity rules it out.', 'The identity forces one value.'], 'Use the transpose rule and the odd size.')
    ],
    multiPart: [
      mp('medium', S`Let $A=\begin{pmatrix}1&2&1\\2&5&4\\1&4&8\end{pmatrix}$.`, [
        part(S`After $R_2-2R_1$, enter the third entry of row 2.`, 2, () => 4 - 2 * 1, S`$4-2=2$.`),
        part(S`After $R_3-R_1$ and then $R_3-2R_2$, enter the third entry of row 3.`, 3, () => (8 - 1) - 2 * (4 - 2), S`$7-4=3$.`),
        part(S`Enter $\det A$.`, 3, () => det([[1, 2, 1], [2, 5, 4], [1, 4, 8]]), S`$1\cdot1\cdot3$.`),
        part(S`Check: enter $\det(A^{\mathsf T})$.`, 3, () => det(transpose([[1, 2, 1], [2, 5, 4], [1, 4, 8]])), 'Transposing keeps the value.')
      ], 'Elimination turned a volume into a product of three numbers.'),
      mp('hard', S`The ellipse $x^2/9+y^2/4=1$ is the image of the unit disk under $D=\operatorname{diag}(3,2)$.`, [
        part(S`Enter $\det D$.`, 6, () => det([[3, 0], [0, 2]]), S`$3\cdot2$.`),
        part(S`Enter the ellipse area to 2 decimal places.`, 18.85, () => Math.PI * det([[3, 0], [0, 2]]), S`$6\pi$.`, 0.005),
        part(S`A rotation is applied after $D$. Enter the determinant of the composite.`, 6, () => det(mul([[0, -1], [1, 0]], [[3, 0], [0, 2]])), 'Rotations contribute factor one.'),
        part(S`Check the limiting case: with $D=\operatorname{diag}(3,0)$, enter the area.`, 0, () => Math.PI * det([[3, 0], [0, 0]]), 'The ellipse flattens to a segment.')
      ], 'One determinant converts a disk area into any ellipse area.')
    ],
    strategySelect: [
      ss('medium', 'You need the determinant of a dense 6 by 6 matrix by hand. What do you choose?', 2, ['Cofactor expansion all the way', 'Multiply the diagonal directly', 'Eliminate to triangular form and track changes', 'Add the determinants of the columns'], 'Elimination costs far fewer steps than 720 terms.', ['That has 720 products.', 'The diagonal rule needs a triangular matrix.', 'Columns have no determinants.']),
      ss('hard', 'You want to judge whether a measured matrix is close to singular. What is reliable?', 3, ['A small determinant', 'A determinant below 1', 'Many small entries', 'Compare the largest and smallest amounts by which it stretches unit vectors'], 'The ratio of the two stretch amounts ignores overall scale.', ['Scale changes the determinant enormously.', 'The same scaling problem applies.', 'A small multiple of the identity has small entries and stretches every direction equally.'])
    ],
    flashCards: [
      card('define', 'What does the absolute determinant measure?', 'The factor by which areas or volumes scale.'),
      card('recall', 'Effect of a row swap?', 'The sign flips.'),
      card('recall', S`$\det(cA)$ for $n\times n$ $A$?`, S`$c^n\det A$.`),
      card('apply', 'Two equal columns give what determinant?', 'Zero.'),
      card('contrast', 'What does a zero determinant leave open for a system?', 'Whether there are no solutions or infinitely many.')
    ],
    verificationHabits: [
      habit('Sign', 'Count your swaps. Each one flips the sign.'),
      habit('Special value', 'Check for an obvious row or column relation, which forces zero.'),
      habit('Order of magnitude', 'Compare with the product of the column lengths, which bounds the absolute determinant.'),
      habit('Domain', 'Only square matrices have determinants.')
    ],
    counterexamples: [
      counter('A determinant near zero means the matrix is nearly singular.', S`$0.001I$ of size $2$ has determinant $10^{-6}$ and stretches every direction equally.`, 'The determinant mixes overall scale with shape.'),
      counter('Matrices with determinant 1 preserve lengths.', S`The shear $\begin{pmatrix}1&5\\0&1\end{pmatrix}$ sends $(0,1)$ to $(5,1)$.`, 'Preserving area is weaker than preserving length.')
    ]
  });

  /* ---------------------------------------------------------------- 6 */
  topics.push({
    id: 'orthogonality-least-squares',
    title: 'Orthogonality & Least Squares',
    description: 'Projections, orthonormal bases, the normal equations, and fitting data that no model matches exactly.',
    intuitionLab: false,
    foundationRefs: [
      ref('calculus3', 'vectors-space', 'The dot product measures length and angle.'),
      ref('linear-algebra', 'subspaces-rank-nullity', 'The column space is what a model can produce.'),
      ref('probability-statistics', 'correlation-regression', 'The regression line is the least-squares fit derived here.')
    ],
    prereqRecap: [
      pre('Dot product', S`$\mathbf u\cdot\mathbf v=\sum u_iv_i$, and $\|\mathbf u\|^2=\mathbf u\cdot\mathbf u$.`),
      pre('Column space', S`All vectors $A\mathbf x$.`),
      pre('Transpose', S`$A^{\mathsf T}$ turns rows into columns.`)
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Puzzle: Three Measurements, Two Unknowns</h4>
<p>You read a spring at three loads and want a straight line. No line passes through all three points. Which line deserves to be called best, and why is there exactly one?</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Real data carry noise, so systems built from them rarely have exact solutions. Projection gives the closest answer a model can produce, together with a clear measure of what is left over.</p>`),
    concept: html(S`
<h4>Right angles</h4>
<p>Vectors are <em>orthogonal</em> when $\mathbf u\cdot\mathbf v=0$. For orthogonal vectors, $\|\mathbf u+\mathbf v\|^2=\|\mathbf u\|^2+\|\mathbf v\|^2$, because the cross term is $2\,\mathbf u\cdot\mathbf v$. This Pythagorean identity powers the whole topic.</p>
<h4>Projection onto a line</h4>
<p>To find the point on the line through $\mathbf a\neq\mathbf 0$ nearest to $\mathbf b$, demand that the leftover $\mathbf b-t\mathbf a$ be orthogonal to $\mathbf a$. That gives $t=(\mathbf a\cdot\mathbf b)/(\mathbf a\cdot\mathbf a)$. With $\mathbf a=(1,1)$ and $\mathbf b=(5,1)$, $t=3$, the projection is $(3,3)$, and the leftover $(2,-2)$ is perpendicular to the line.</p>
<h4>Why that point is closest</h4>
<p>Any other point of the line differs from the projection by a vector along the line. The leftover is perpendicular to it, so the Pythagorean identity says the squared distance grows.</p>
<h4>The normal equations</h4>
<p>For a whole column space, require the residual $\mathbf r=\mathbf b-A\hat{\mathbf x}$ to be orthogonal to every column: $A^{\mathsf T}\mathbf r=\mathbf 0$. Rearranged,</p>
<p>$$A^{\mathsf T}A\,\hat{\mathbf x}=A^{\mathsf T}\mathbf b.$$</p>
<p>These equations always have a solution. It is unique exactly when the columns of $A$ are independent.</p>
<h4>Fitting a line</h4>
<p>For points $(0,1),(1,3),(2,4)$ and the model $y=c+mx$, the columns are $(1,1,1)$ and $(0,1,2)$, and $\mathbf b=(1,3,4)$. The normal equations are $3c+3m=8$ and $3c+5m=11$, so $m=3/2$ and $c=7/6$. The residuals are $-1/6,\ 1/3,\ -1/6$. They sum to zero because they are orthogonal to the column of ones.</p>
<h4>Orthonormal bases</h4>
<p>A list is <em>orthonormal</em> when its vectors have length $1$ and are mutually orthogonal. Then coordinates come from dot products alone: the projection is $\sum(\mathbf q_i\cdot\mathbf b)\,\mathbf q_i$. The Gram-Schmidt process builds such a list by subtracting from each new vector its projections on the earlier ones, then normalizing.</p>
<h4>Why the columns matter</h4>
<p>Each column of $A$ is one ingredient the model may use. Adding a column, such as $x^2$ for a curved fit, enlarges the column space, so the smallest residual can only stay the same or shrink. A smaller residual alone therefore does not prove a better model. With as many independent columns as data points, the fit passes through every point, noise included. Choose the columns from what you know about the situation, then look at the residuals for a leftover pattern. Residuals that curve steadily suggest a missing term, while residuals that scatter around zero suggest the model has captured the trend.</p>`),
    definition: html(S`<p>A <strong>least-squares solution</strong> of $A\mathbf x\approx\mathbf b$ is any $\hat{\mathbf x}$ that minimizes $\|\mathbf b-A\mathbf x\|$.</p>`),
    formalDefinitions: [
      def('Orthogonal projection', S`$\hat{\mathbf b}\in V,\ \mathbf b-\hat{\mathbf b}\perp V$`, S`For a subspace $V$ of $\mathbb R^n$, the unique vector of $V$ whose difference from $\mathbf b$ is orthogonal to all of $V$. It is the closest point of $V$.`),
      def('Orthonormal basis', S`$\mathbf q_i\cdot\mathbf q_j=\delta_{ij}$`, S`A basis of unit vectors that are pairwise orthogonal.`),
      def('Normal equations', S`$A^{\mathsf T}A\hat{\mathbf x}=A^{\mathsf T}\mathbf b$`, S`Their solutions are exactly the least-squares solutions, for every real matrix $A$.`),
      def('Uniqueness', S`$\operatorname{rank}A=n$`, S`The least-squares coefficient vector is unique exactly when the $n$ columns are independent.`)
    ],
    examples: [
      ex('Gram-Schmidt on two vectors', S`Make $(3,4)$ and $(1,0)$ into an orthonormal basis.`, [
        ['Normalize the first', S`$\mathbf q_1=(3/5,4/5)$.`, 'Its length is 5.'],
        ['Remove the shadow', S`$(1,0)-\tfrac35\mathbf q_1=(16/25,-12/25)$.`, 'Subtracting the projection leaves a perpendicular vector.'],
        ['Normalize', S`$\mathbf q_2=(4/5,-3/5)$.`, 'Divide by its length $4/5$.'],
        ['Check', S`$\mathbf q_1\cdot\mathbf q_2=12/25-12/25=0$.`, 'Orthogonality confirmed.']
      ]),
      ex('Best constant', S`Find the number $c$ closest in least squares to readings $2,3,7$.`, [
        ['Set up', S`$A=(1,1,1)^{\mathsf T}$, $\mathbf b=(2,3,7)$.`, 'The model says every reading equals c.'],
        ['Normal equation', S`$3c=12$.`, 'Both sides are dot products with the ones column.'],
        ['Interpret', S`$c=4$, the mean.`, 'The average is the least-squares constant.']
      ])
    ],
    stuckGuide: html(S`<div class="callout callout-tip"><h4>Least Squares Strategy</h4><ol><li>Write the model with unknown coefficients on the right.</li><li>One row per data point, one column per coefficient.</li><li>Form $A^{\mathsf T}A$ and $A^{\mathsf T}\mathbf b$.</li><li>Solve.</li><li>Check that residuals are orthogonal to each column.</li></ol></div>`),
    selfStudyGuide: study(
      '<p>Find the closest point of a subspace, and use it to fit models to data.</p>',
      '<p>Make the residual orthogonal to every column.</p>',
      S`<p>If $\mathbf b$ already lies in $C(A)$, the residual is zero and least squares returns the exact solution.</p>`,
      '<p>Squared error is sensitive to outliers, and nearly parallel columns make the coefficients unstable.</p>'),
    universityWalkthrough: walk('Show that the normal equations give the minimum.', [
      ['Split the error', S`<p>For any $\mathbf x$, $\mathbf b-A\mathbf x=\mathbf r+A(\hat{\mathbf x}-\mathbf x)$ with $A^{\mathsf T}\mathbf r=\mathbf 0$.</p>`],
      ['Use the right angle', S`<p>The two parts are orthogonal, so $\|\mathbf b-A\mathbf x\|^2=\|\mathbf r\|^2+\|A(\hat{\mathbf x}-\mathbf x)\|^2\ge\|\mathbf r\|^2$.</p>`],
      ['Existence', S`<p>The projection of $\mathbf b$ onto $C(A)$ exists, and every $\hat{\mathbf x}$ producing it satisfies the normal equations.</p>`]
    ]),
    cliffhanger: next('Some directions come out of a matrix pointing the way they went in. What do they reveal about repeating the map many times?', 'linear-algebra', 'eigenvalues-diagonalization', 'Find invariant directions'),
    fadedExamples: [
      faded('medium', S`Project $(2,6)$ onto the line through $(1,1)$.`, [S`Use $t=(\mathbf a\cdot\mathbf b)/(\mathbf a\cdot\mathbf a)$.`], [
        blank('Enter t.', 4, S`$8/2=4$.`, 'Divide the dot products.'),
        blank('Enter the first entry of the residual.', -2, S`$(2,6)-(4,4)=(-2,2)$.`, 'Subtract the projection.')
      ], 'The residual is orthogonal to the line.')
    ],
    stepBuilder: [
      sb('medium', S`Fit $y=mx$ through the origin to $(1,2)$ and $(2,3)$.`, [
        S`Set $A=(1,2)^{\mathsf T}$ and $\mathbf b=(2,3)$.`,
        S`Compute $A^{\mathsf T}A=5$.`,
        S`Compute $A^{\mathsf T}\mathbf b=8$.`,
        S`Solve $5m=8$.`,
        S`Check: residual $(0.4,-0.2)$ is orthogonal to $(1,2)$.`
      ], 'One coefficient, one normal equation.')
    ],
    matching: [{ difficulty: 'easy', instruction: 'Match each object to its description.', pairs: [
      { left: S`$\hat{\mathbf b}$`, right: 'Closest point in the column space' },
      { left: S`$\mathbf b-\hat{\mathbf b}$`, right: 'Orthogonal to every column' },
      { left: S`$A^{\mathsf T}A$`, right: 'Table of dot products between columns' },
      { left: 'Orthonormal columns', right: S`$Q^{\mathsf T}Q=I$` }
    ] }],
    freeResponse: [
      fr('easy', S`Find $k$ so that $(2,k)$ is orthogonal to $(6,-3)$.`, 4, () => 2 * 6 / 3, S`$12-3k=0$.`, 'Set the dot product to zero.'),
      fr('easy', S`Enter the length of $(2,3,6)$.`, 7, () => norm([2, 3, 6]), S`$\sqrt{4+9+36}=7$.`, 'Square, add, root.'),
      fr('easy', S`Project $(7,5)$ onto the $x$-axis. Enter the length of the residual.`, 5, () => norm([7 - 7, 5 - 0]), 'The residual is (0,5).', 'Subtract the projection.'),
      fr('medium', S`Project $(3,5,4)$ onto $(1,2,2)$. Enter the multiplier $t$ to 2 decimal places.`, 2.33, () => dot([3, 5, 4], [1, 2, 2]) / dot([1, 2, 2], [1, 2, 2]), S`$t=21/9\approx2.33$.`, 'Divide the dot product by the squared length of the target vector.', 0.005),
      fr('medium', S`Fit $y=c+mx$ to $(0,2),(1,3),(2,7)$. Enter the slope.`, 2.5, () => lstsq([[1, 0], [1, 1], [1, 2]], [2, 3, 7])[1], S`$3c+3m=12$ and $3c+5m=17$.`, 'Write the two normal equations.'),
      fr('medium', S`Fit $y=c+mx$ to $(1,1),(2,2),(3,2)$ by least squares. Use the line to predict $y$ at $x=4$, to 2 decimal places.`, 2.67, () => dot(lstsq([[1, 1], [1, 2], [1, 3]], [1, 2, 2]), [1, 4]), S`The slope is $1/2$ and the intercept is $2/3$, so the prediction is $\tfrac23+2\approx2.67$.`, 'Find both coefficients before you predict.', 0.005),
      fr('medium', S`A spring is loaded with $1,2,3$ N and stretches $2.1, 3.9, 6.0$ cm. Fit $x=kF$ through the origin. Enter $k$ in cm per N to 3 decimal places.`, 1.993, () => lstsq([[1], [2], [3]], [2.1, 3.9, 6])[0], S`$k=(2.1+7.8+18)/14=27.9/14$.`, 'One normal equation.', 0.0005),
      fr('medium', S`$\mathbf q=(0.6,0.8)$. Enter the coefficient of $\mathbf q$ in the projection of $(10,5)$.`, 10, () => dot([0.6, 0.8], [10, 5]), 'For a unit vector the coefficient is a dot product.', 'No division is needed.'),
      fr('hard', S`Enter the squared length of the residual when $(1,2,6)$ is approximated by a constant vector.`, 14, () => { const c = lstsq([[1], [1], [1]], [1, 2, 6])[0]; return [1, 2, 6].reduce((s, v) => s + (v - c) ** 2, 0); }, S`The mean is $3$ and $4+1+9=14$.`, 'The best constant is the mean.'),
      fr('hard', S`Project $(6,0,0)$ onto the plane spanned by $(1,1,0)$ and $(0,0,1)$. Enter the second entry.`, 3, () => { const x = lstsq([[1, 0], [1, 0], [0, 1]], [6, 0, 0]); return apply([[1, 0], [1, 0], [0, 1]], x)[1]; }, 'The projection is (3,3,0).', 'The two spanning vectors are orthogonal.'),
      fr('hard', S`Apply Gram-Schmidt to $(1,1,1)$, then to $(5,1,3)$. Before normalizing, enter the first entry of the new second vector.`, 2, () => 5 - dot([5, 1, 3], [1, 1, 1]) / 3, S`The projection onto $(1,1,1)$ has the multiplier $\frac{9}{3}=3$. Subtract it: the first entry is $5-3(1)=2$.`, 'Subtract the projection onto the first.'),
      fr('hard', S`A data fit has residuals $r_1=2$, $r_2=-5$, and a third $r_3$, with an intercept in the model. Enter $r_3$.`, 3, () => -(2 - 5), 'Residuals sum to zero when the model has a constant term.', 'Which column forces a condition?')
    ],
    exercises: [
      mc('easy', 'The least-squares residual is orthogonal to', 1, [S`$\mathbf b$`, S`every column of $A$`, S`$\hat{\mathbf x}$`, S`every row of $A$`], 'That condition defines the projection.', ['The residual is part of b.', 'The coefficient vector has a different length.', 'Rows have length n, the residual length m.'], 'Think of the closest point.'),
      mc('easy', 'Which list is orthonormal?', 2, [S`$(1,1),(1,-1)$`, S`$(1,0),(1,1)$`, S`$(0.6,0.8),(-0.8,0.6)$`, S`$(2,0),(0,2)$`], 'Both have length one and dot product zero.', ['Orthogonal but the lengths are not 1.', 'The dot product is 1.', 'Lengths are 2.'], 'Check length and dot product.'),
      mc('medium', S`The normal equations have more than one solution exactly when`, 3, [S`$\mathbf b\notin C(A)$`, S`$\mathbf b=\mathbf 0$`, 'there are more rows than columns', S`the columns of $A$ are dependent`], 'A null vector of A can be added without changing the fit.', ['That is the usual least-squares case.', 'The zero vector does not affect uniqueness.', 'Tall matrices usually have independent columns.'], 'When does A send two inputs to one output?'),
      mc('medium', 'Which quantity does ordinary least squares minimize for a line fit?', 0, ['The sum of squared vertical gaps', 'The sum of squared perpendicular distances to the line', 'The sum of absolute gaps', 'The largest gap'], 'The error is measured in the response values.', ['Perpendicular distance is a different method.', 'Absolute error gives a different line.', 'That is a minimax fit.'], 'Look at the vector b - Ax.'),
      mc('hard', S`A student solves $A\mathbf x=\mathbf b$ for a tall $A$ by eliminating the first two rows and ignoring the rest. What goes wrong?`, 1, ['Nothing, two equations fix two unknowns', 'The other data are discarded, and the result depends on which rows were chosen', 'The result is always infinite', 'Elimination is illegal'], 'Least squares uses every row.', ['That ignores information.', 'The result is finite when those rows are independent.', 'The row operations are legal.'], 'What happens to the third point?'),
      mc('hard', S`$P$ projects orthogonally onto a subspace. Which must hold?`, 2, [S`$P^2=2P$`, S`$P=I$ always`, S`$P^2=P$ and $P^{\mathsf T}=P$`, S`$\det P=1$ always`], 'Projecting twice changes nothing, and the orthogonal projection is symmetric.', ['A second projection adds nothing.', 'Only when the subspace is everything.', 'A proper projection has determinant zero.'], 'Project a projected vector.')
    ],
    multiPart: [
      mp('medium', S`Fit $y=c+mx$ to $(-1,0),(0,1),(1,5)$.`, [
        part(S`Enter $A^{\mathsf T}A$ entry in row 2, column 2.`, 2, () => dot([-1, 0, 1], [-1, 0, 1]), S`$1+0+1$.`),
        part('Enter the intercept.', 2, () => lstsq([[1, -1], [1, 0], [1, 1]], [0, 1, 5])[0], 'The mean of y, because x has mean zero.'),
        part('Enter the slope.', 2.5, () => lstsq([[1, -1], [1, 0], [1, 1]], [0, 1, 5])[1], S`$5/2$.`),
        part('Check: enter the sum of the residuals.', 0, () => { const x = lstsq([[1, -1], [1, 0], [1, 1]], [0, 1, 5]); const y = apply([[1, -1], [1, 0], [1, 1]], x); return [0, 1, 5].reduce((s, v, i) => s + v - y[i], 0); }, 'The residuals are 0.5, -1, 0.5.')
      ], 'Because the x values add to zero, each normal equation contains only one unknown.'),
      mp('hard', S`Let $\mathbf a=(2,1,2)$ and $\mathbf b=(9,0,0)$.`, [
        part(S`Enter $t$ for the projection of $\mathbf b$ onto $\mathbf a$.`, 2, () => dot([9, 0, 0], [2, 1, 2]) / dot([2, 1, 2], [2, 1, 2]), S`$18/9$.`),
        part('Enter the squared length of the projection.', 36, () => 4 * dot([2, 1, 2], [2, 1, 2]), 'The projection is (4,2,4).'),
        part('Enter the squared length of the residual.', 45, () => [9 - 4, -2, -4].reduce((s, v) => s + v * v, 0), 'The residual is (5,-2,-4).'),
        part(S`Check Pythagoras: enter $\|\mathbf b\|^2$.`, 81, () => dot([9, 0, 0], [9, 0, 0]), S`$36+45=81$.`)
      ], 'Projection splits a vector into two perpendicular pieces whose squares add.')
    ],
    strategySelect: [
      ss('medium', S`You want the best quadratic through 20 noisy points. What is the unknown vector?`, 0, ['The three coefficients of the quadratic', 'The twenty residuals', 'The x-values', 'The nonlinear powers of the unknowns'], 'The model is linear in its coefficients, even though it curves in x.', ['Residuals follow from the fit.', 'The x-values are data.', 'The unknowns appear only to the first power.']),
      ss('hard', 'Your columns are nearly parallel and the fitted coefficients jump with tiny data changes. What helps most?', 2, ['Add more decimal places', 'Swap the rows', 'Remove a redundant column, or replace the columns with orthogonal ones that span the same space', 'Square the data'], 'Nearly dependent columns make the normal equations sensitive.', ['Precision cannot restore missing information.', 'Order does not change the fit.', 'Squaring changes the model.'])
    ],
    flashCards: [
      card('define', 'When are two vectors orthogonal?', 'When their dot product is zero.'),
      card('recall', 'Normal equations?', S`$A^{\mathsf T}A\hat{\mathbf x}=A^{\mathsf T}\mathbf b$.`),
      card('recall', S`Projection multiplier onto the line through $\mathbf a$?`, S`$(\mathbf a\cdot\mathbf b)/(\mathbf a\cdot\mathbf a)$.`),
      card('apply', 'Best constant fit to data?', 'The mean.'),
      card('contrast', 'Exact solution and least-squares solution?', 'Exact makes the residual zero. Least squares makes it as short as possible.')
    ],
    verificationHabits: [
      habit('Special value', 'Dot the residual with every column. Each result should be zero.'),
      habit('Conservation', 'Check that squared projection plus squared residual equals the squared length of b.'),
      habit('Limiting case', 'If the data lie exactly on the model, the fit must recover it with zero residual.')
    ],
    counterexamples: [
      counter('A small residual means the fitted coefficients are reliable.', S`Columns $(1,1)$ and $(1,1.001)$ with $\mathbf b=(2,2.001)$ give exactly $(1,1)$, while $\mathbf b=(2,2.002)$ gives $(0,2)$. Both fit with zero residual.`, 'Reliability depends on how independent the columns are.'),
      counter('Fitting y on x gives the same line as fitting x on y.', S`For $(0,0),(1,0),(1,1)$, the first fit has slope $1/2$. The second gives $x=\tfrac12y+\tfrac12$, a slope of $2$ in the $(x,y)$ plane.`, 'Each fit minimizes error in a different direction.')
    ]
  });

  /* ---------------------------------------------------------------- 7 */
  topics.push({
    id: 'eigenvalues-diagonalization',
    title: 'Eigenvalues & Diagonalization',
    description: 'Invariant directions, diagonal form, defective matrices, powers of a matrix, and long-run stability.',
    intuitionLab: false,
    foundationRefs: [
      ref('linear-algebra', 'determinants-volume', 'The characteristic equation is a zero determinant.'),
      ref('linear-algebra', 'subspaces-rank-nullity', 'Eigenvectors form a null space.')
    ],
    prereqRecap: [
      pre('Determinant test', 'A square matrix has a nonzero null vector exactly when its determinant is zero.'),
      pre('Basis', 'An independent spanning list.'),
      pre('Matrix power', S`$A^n$ applies the map $n$ times.`)
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Puzzle: Year Fifty</h4>
<p>A small ecology model multiplies a population vector by the same matrix every year. Computing fifty products is tedious. Can you predict year fifty, and whether the population grows, dies, or settles, almost at a glance?</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Repeated linear processes, coupled oscillators, and ranking methods all become simple in directions that the map only stretches. Finding those directions turns a matrix power into ordinary powers of numbers.</p>`),
    concept: html(S`
<h4>Invariant directions</h4>
<p>A nonzero vector $\mathbf v$ is an <em>eigenvector</em> of $A$ when $A\mathbf v=\lambda\mathbf v$ for a number $\lambda$, the <em>eigenvalue</em>. The map keeps the line through $\mathbf v$ and scales it by $\lambda$.</p>
<h4>Finding them</h4>
<p>Rewrite as $(A-\lambda I)\mathbf v=\mathbf 0$. A nonzero solution exists exactly when $\det(A-\lambda I)=0$. For $A=\begin{pmatrix}4&1\\2&3\end{pmatrix}$ this is $(4-\lambda)(3-\lambda)-2=\lambda^2-7\lambda+10=0$, so $\lambda=5$ or $2$. Solving each null space gives $(1,1)$ for $5$ and $(1,-2)$ for $2$. Two checks: the eigenvalues add to the trace $7$ and multiply to the determinant $10$.</p>
<h4>Diagonalization</h4>
<p>If $A$ has $n$ independent eigenvectors, put them in the columns of $P$ and the eigenvalues on the diagonal of $D$. Then $AP=PD$, so $A=PDP^{-1}$ and $A^k=PD^kP^{-1}$. In words: change to eigencoordinates, scale each one, change back. Eigenvectors with distinct eigenvalues are always independent.</p>
<h4>Using it</h4>
<p>Write $\mathbf x_0=c_1\mathbf v_1+c_2\mathbf v_2$. Then $A^k\mathbf x_0=c_1\lambda_1^k\mathbf v_1+c_2\lambda_2^k\mathbf v_2$. The term with the largest $|\lambda|$ eventually dominates, provided its coefficient is nonzero.</p>
<h4>Stability</h4>
<p>For $\mathbf x_{k+1}=A\mathbf x_k$, every start tends to $\mathbf 0$ exactly when all eigenvalues, real or complex, satisfy $|\lambda| < 1$. A rotation has complex eigenvalues of size $1$, so it neither grows nor fades.</p>
<h4>When diagonalization fails</h4>
<p>$J=\begin{pmatrix}2&1\\0&2\end{pmatrix}$ has only $\lambda=2$, and $J-2I$ has a one-dimensional null space. It is <em>defective</em>: there is no basis of eigenvectors. Its powers contain a term $k\,2^{k-1}$ that grows faster than $2^k$.</p>
<h4>A fifty-step prediction</h4>
<p>Suppose a model has $A=\begin{pmatrix}0.9&0.2\\0.1&0.8\end{pmatrix}$. Its trace is $1.7$ and its determinant is $0.7$, so the eigenvalues are $1$ and $0.7$. The eigenvectors are $(2,1)$ and $(1,-1)$. Start with $\mathbf x_0=(30,60)$, which equals $30(2,1)-30(1,-1)$. Then</p>
<p>$$\mathbf x_k = 30(2,1) - 30\,(0.7)^k(1,-1).$$</p>
<p>After fifty steps the second term is smaller than one millionth, so the state is $(60,30)$ for every practical purpose. The total stays $90$ at every step, which is a useful check. No repeated multiplication was needed.</p>
<h4>Order of work</h4>
<p>Find the eigenvalues first, then the eigenvectors, then the coefficients of your starting vector. Raise only the eigenvalues to the power. Each step is legal because $A$ is linear: it acts on each term of the sum separately, and on an eigenvector it acts as multiplication by a number. When the eigenvalues are complex, the same algebra works, and the states spiral as they grow or fade.</p>`),
    definition: html(S`<p>A matrix is <strong>diagonalizable</strong> when $A=PDP^{-1}$ with $D$ diagonal and $P$ invertible.</p>`),
    formalDefinitions: [
      def('Eigenpair', S`$A\mathbf v=\lambda\mathbf v,\ \mathbf v\neq\mathbf 0$`, S`For a square matrix $A$. The zero vector is excluded. $\lambda$ may be zero or complex.`),
      def('Characteristic equation', S`$\det(A-\lambda I)=0$`, S`Its roots are the eigenvalues. For an $n\times n$ matrix it has $n$ complex roots counted with multiplicity.`),
      def('Diagonalizability', S`$A=PDP^{-1}$`, S`Holds exactly when $A$ has $n$ linearly independent eigenvectors. $n$ distinct eigenvalues suffice, and are not necessary.`),
      def('Discrete stability', S`$|\lambda_i| < 1$`, S`$A^k\mathbf x\to\mathbf 0$ for every $\mathbf x$ if and only if every eigenvalue has absolute value below $1$.`)
    ],
    examples: [
      ex('A matrix power', S`Compute $A^{5}(3,0)$ for $A=\begin{pmatrix}4&1\\2&3\end{pmatrix}$.`, [
        ['Recall eigenpairs', S`$5$ with $(1,1)$ and $2$ with $(1,-2)$.`, 'Found from the characteristic equation.'],
        ['Decompose', S`$(3,0)=2(1,1)+(1,-2)$.`, 'Solve a two by two system.'],
        ['Scale', S`$A^5(3,0)=2\cdot5^5(1,1)+2^5(1,-2)$.`, 'Each eigen-direction scales independently.'],
        ['Add', S`$=(6282,6186)$.`, 'The dominant direction nearly fixes the ratio.']
      ]),
      ex('Long-run shares', S`Each month $10\%$ of users of plan X move to Y, and $20\%$ of Y move to X. The matrix is $\begin{pmatrix}0.9&0.2\\0.1&0.8\end{pmatrix}$. Find the steady split.`, [
        ['Seek eigenvalue 1', S`$-0.1x+0.2y=0$.`, 'A steady state does not change.'],
        ['Normalize', S`$x=2y$ and $x+y=1$ give $(2/3,1/3)$.`, 'Shares total one.'],
        ['Approach', S`The other eigenvalue is $0.7$, so the gap shrinks by $0.7$ monthly.`, 'The trace is 1.7.']
      ])
    ],
    stuckGuide: html(S`<div class="callout callout-tip"><h4>Eigenvalue Strategy</h4><ol><li>Triangular matrix? Read the diagonal.</li><li>Otherwise solve $\det(A-\lambda I)=0$.</li><li>Check with trace and determinant.</li><li>Find a null vector for each $\lambda$.</li><li>Count independent eigenvectors before diagonalizing.</li></ol></div>`),
    selfStudyGuide: study(
      '<p>Find invariant directions and use them to understand repetition.</p>',
      '<p>Characteristic equation, then one null space per root, then expand the start vector in eigenvectors.</p>',
      S`<p>The identity has one repeated eigenvalue and every direction is an eigenvector. A shear has the same repeated eigenvalue and only one direction.</p>`,
      '<p>Defective matrices need a different form, and large matrices need iterative numerical methods rather than polynomials.</p>'),
    universityWalkthrough: walk('Prove that distinct eigenvalues give independent eigenvectors.', [
      ['Set up', S`<p>Suppose $c_1\mathbf v_1+c_2\mathbf v_2=\mathbf 0$ with $\lambda_1\neq\lambda_2$.</p>`],
      ['Apply two maps', S`<p>Applying $A$ gives $c_1\lambda_1\mathbf v_1+c_2\lambda_2\mathbf v_2=\mathbf 0$. Subtract $\lambda_2$ times the first equation.</p>`],
      ['Conclude', S`<p>$c_1(\lambda_1-\lambda_2)\mathbf v_1=\mathbf 0$ forces $c_1=0$, then $c_2=0$. Induction extends the argument to any number.</p>`]
    ]),
    cliffhanger: next('Symmetric matrices are never defective. What extra structure do they have, and what can it say about rectangular data?', 'linear-algebra', 'symmetric-matrices-svd', 'Spectral theorem and SVD'),
    fadedExamples: [
      faded('medium', S`Find the eigenvalues of $\begin{pmatrix}1&2\\3&2\end{pmatrix}$.`, [S`The equation is $\lambda^2-3\lambda-4=0$.`], [
        blank('Enter the larger eigenvalue.', 4, S`$(\lambda-4)(\lambda+1)=0$.`, 'Factor.'),
        blank('Enter the smaller.', -1, 'The two add to the trace 3.', 'Use the trace.')
      ], 'Trace and determinant confirmed the pair.')
    ],
    stepBuilder: [
      sb('medium', S`Show that $\begin{pmatrix}2&1\\0&2\end{pmatrix}$ is defective.`, [
        'Read the eigenvalues from the triangular form: 2 twice.',
        S`Form $A-2I=\begin{pmatrix}0&1\\0&0\end{pmatrix}$.`,
        S`Its rank is $1$.`,
        'The null space has dimension 1.',
        'One independent eigenvector cannot form a basis of the plane.'
      ], 'Repeated eigenvalues need a count of eigenvectors.')
    ],
    matching: [{ difficulty: 'easy', instruction: 'Match each matrix to its eigen-behavior.', pairs: [
      { left: S`$\operatorname{diag}(3,-1)$`, right: S`Eigenvalues $3$ and $-1$` },
      { left: 'Quarter turn', right: 'No real eigenvectors' },
      { left: 'Horizontal shear', right: 'Only one eigen-direction' },
      { left: 'Projection onto a line', right: S`Eigenvalues $1$ and $0$` }
    ] }],
    freeResponse: [
      fr('easy', S`Enter the larger eigenvalue of $\begin{pmatrix}2&1\\1&2\end{pmatrix}$.`, 3, () => eig([[2, 1], [1, 2]])[0], S`$(2-\lambda)^2=1$.`, 'Solve the quadratic.'),
      fr('easy', S`A $2\times2$ matrix has trace $8$ and one eigenvalue $5$. Enter the other.`, 3, () => 8 - 5, 'Eigenvalues add to the trace.', 'Use the trace.'),
      fr('easy', S`Enter the determinant of a $3\times3$ matrix with eigenvalues $2,-1,4$.`, -8, () => det([[2, 0, 0], [0, -1, 0], [0, 0, 4]]), 'The determinant is the product.', 'Multiply.'),
      fr('medium', S`$\mathbf v=(1,3)$ is an eigenvector of $\begin{pmatrix}5&0\\6&3\end{pmatrix}$. Enter its eigenvalue.`, 5, () => apply([[5, 0], [6, 3]], [1, 3])[0] / 1, S`$A\mathbf v=(5,15)$.`, 'Multiply and compare.'),
      fr('medium', S`For which $k$ does $\begin{pmatrix}6&k\\2&3\end{pmatrix}$ have eigenvalue $2$?`, 2, () => (6 - 2) * (3 - 2) / 2, S`$\det(A-2I)=(4)(1)-2k=0$, so $k=2$.`, 'Subtract 2 on the diagonal and require determinant 0.'),
      fr('medium', S`$A$ has eigenvalues $2$ and $3$. Enter the larger eigenvalue of $A^3$.`, 27, () => Math.max(...eig(power([[2, 0], [0, 3]], 3))), 'Powers raise eigenvalues.', 'Apply A three times to an eigenvector.'),
      fr('medium', S`A unit vector $\mathbf v$ satisfies $A\mathbf v=0.7\mathbf v$. Enter the smallest whole number $n$ for which $A^n\mathbf v$ is shorter than $0.01$.`, 13, () => { let n = 0, len = 1; while (len >= 0.01) { len *= 0.7; n += 1; } return n; }, S`The length of $A^n\mathbf v$ is $0.7^n$. Since $0.7^{12}\approx0.0138$ and $0.7^{13}\approx0.0097$, $n=13$.`, 'Each application of A multiplies the length by the eigenvalue.'),
      fr('medium', S`In a plan-switching model with matrix $\begin{pmatrix}0.7&0.2\\0.3&0.8\end{pmatrix}$, enter the long-run share in the first state.`, 0.4, () => { const s = solve([[0.3, -0.2], [1, 1]], [0, 1]); return s[0]; }, S`$0.3x=0.2y$ with $x+y=1$.`, 'Find the eigenvector for 1.', 1e-9),
      fr('hard', S`Compute the first entry of $A^4(2,0)$ for $A=\begin{pmatrix}0&1\\1&0\end{pmatrix}$.`, 2, () => apply(power([[0, 1], [1, 0]], 4), [2, 0])[0], S`$A^2=I$.`, 'Look for a cycle.'),
      fr('hard', S`A sequence follows $x_{n+1}=x_n+x_{n-1}$, so its pairs $(x_{n+1},x_n)$ evolve by $\begin{pmatrix}1&1\\1&0\end{pmatrix}$. Enter the dominant eigenvalue to 3 decimal places.`, 1.618, () => eig([[1, 1], [1, 0]])[0], S`$\lambda^2-\lambda-1=0$ gives $\lambda=\frac{1+\sqrt5}{2}\approx1.618$.`, 'Use the quadratic formula.', 0.0005),
      fr('hard', S`For $J=\begin{pmatrix}2&1\\0&2\end{pmatrix}$, enter the top right entry of $J^5$.`, 80, () => power([[2, 1], [0, 2]], 5)[0][1], S`$k\,2^{k-1}=5\cdot16$.`, 'Compute the square and cube to see the pattern.'),
      fr('hard', S`For which positive $a$ does $\begin{pmatrix}0.5&a\\a&0.5\end{pmatrix}$ have largest eigenvalue exactly $1$?`, 0.5, () => 1 - 0.5, S`The eigenvalues are $0.5\pm a$.`, 'The vectors (1,1) and (1,-1) are eigenvectors.')
    ],
    exercises: [
      mc('easy', 'Which vector can never be called an eigenvector?', 0, ['The zero vector', 'A vector with negative entries', 'A vector with eigenvalue zero', 'A unit vector'], 'The definition requires a nonzero vector.', ['Signs are irrelevant.', 'Eigenvalue zero is allowed for a nonzero vector.', 'Unit eigenvectors are common.'], 'Read the definition.'),
      mc('easy', S`If $\lambda=0$ is an eigenvalue of $A$, then`, 2, [S`$A=0$`, 'A has no eigenvectors', 'A is not invertible', 'A is diagonal'], 'A nonzero vector is sent to zero.', ['Only one direction need vanish.', 'The zero eigenvalue comes with an eigenvector.', 'No shape is implied.'], 'What does A do to that eigenvector?'),
      mc('medium', S`Find the error: "A $3\times3$ matrix with a repeated eigenvalue cannot be diagonalized."`, 3, ['It is correct', 'Repeated eigenvalues are impossible', 'Diagonalization needs complex numbers', S`A repeated eigenvalue can still have enough eigenvectors, as for $I$`], 'Count independent eigenvectors.', ['The identity disproves it.', 'The identity has one.', 'Real matrices can be diagonalized over the reals.'], 'Test the identity.'),
      mc('medium', S`A system follows $\mathbf x_{k+1}=A\mathbf x_k$, where the $2\times2$ matrix $A$ has eigenvalues $1.1$ and $0.4$. The start $\mathbf x_0$ has a nonzero component along each eigenvector. As $k$ grows, $\mathbf x_k$`, 1, ['tends to zero', 'grows, aligning with the eigenvector for 1.1', 'stays bounded and oscillates', 'aligns with the eigenvector for 0.4'], 'The larger factor dominates.', ['One eigenvalue exceeds 1.', 'Positive real eigenvalues do not oscillate.', 'That component fades.'], 'Compare the sizes.'),
      mc('hard', S`A quarter turn in the plane has eigenvalues`, 2, [S`$1$ and $-1$`, S`$0$ and $1$`, S`$i$ and $-i$`, 'none, even over the complex numbers'], S`$\lambda^2+1=0$.`, ['No real direction is preserved.', 'No direction is flattened.', 'Over the complex numbers roots always exist.'], 'Solve the characteristic equation.'),
      mc('hard', S`Which matrix is diagonalizable?`, 1, [S`$\begin{pmatrix}1&1\\0&1\end{pmatrix}$`, S`$\begin{pmatrix}1&1\\0&2\end{pmatrix}$`, S`$\begin{pmatrix}0&1\\0&0\end{pmatrix}$`, S`$\begin{pmatrix}3&5\\0&3\end{pmatrix}$`], 'Its eigenvalues 1 and 2 are distinct.', ['Only one eigen-direction.', 'Only one eigen-direction for eigenvalue 0.', 'A repeated eigenvalue with one eigen-direction.'], 'Distinct eigenvalues suffice.')
    ],
    multiPart: [
      mp('medium', S`Let $A=\begin{pmatrix}3&1\\0&2\end{pmatrix}$.`, [
        part('Enter the larger eigenvalue.', 3, () => eig([[3, 1], [0, 2]])[0], 'Read the diagonal.'),
        part(S`The eigenvector for $2$ is $(k,1)$. Enter $k$.`, -1, () => solve([[1]], [-1])[0], S`$k+1=0$ from the first row of $A-2I$.`),
        part(S`Write $(1,1)=c_1(1,0)+c_2(-1,1)$. Enter $c_1$.`, 2, () => solve([[1, -1], [0, 1]], [1, 1])[0], S`$c_2=1$, so $c_1=2$.`),
        part(S`Enter the first entry of $A^3(1,1)$.`, 46, () => apply(power([[3, 1], [0, 2]], 3), [1, 1])[0], S`$2\cdot27-8=46$.`)
      ], 'Eigencoordinates made the cube a matter of two powers.'),
      mp('hard', S`A damped two-state model is $\mathbf x_{k+1}=\begin{pmatrix}0.6&0.2\\0.2&0.6\end{pmatrix}\mathbf x_k$.`, [
        part('Enter the larger eigenvalue.', 0.8, () => eig([[0.6, 0.2], [0.2, 0.6]])[0], 'Eigenvector (1,1).', 1e-9),
        part('Enter the smaller eigenvalue.', 0.4, () => eig([[0.6, 0.2], [0.2, 0.6]])[1], 'Eigenvector (1,-1).', 1e-9),
        part(S`From $(10,0)$, enter the first entry after $3$ steps.`, 2.88, () => apply(power([[0.6, 0.2], [0.2, 0.6]], 3), [10, 0])[0], S`$5(0.8^3+0.4^3)=2.88$.`, 1e-9),
        part('Check the limit: enter the value the first entry approaches.', 0, () => 5 * Math.pow(0.8, 1000), 'Both factors are below one.', 1e-9)
      ], 'The slower factor sets the long-run decay rate.')
    ],
    strategySelect: [
      ss('medium', S`You need $A^{100}\mathbf x$ for a diagonalizable $2\times2$ matrix. What is efficient?`, 3, ['Multiply 100 times by hand', 'Raise every entry to the power 100', 'Take the determinant to the power 100', 'Expand x in eigenvectors and raise eigenvalues'], 'Each eigen-direction scales independently.', ['That is slow and error prone.', 'Entrywise powers are a different operation.', 'The determinant is only one number.']),
      ss('hard', 'You want to know whether an iteration dies out from every start. What do you check?', 1, ['That every matrix entry is below 1', 'That every eigenvalue has absolute value below 1', 'That the determinant is below 1', 'That the trace is below 1'], 'The eigenvalues decide the long-run behavior.', [S`A matrix with all entries $0.9$ has eigenvalue $1.8$.`, 'A large and a tiny eigenvalue can multiply to a small number.', 'Eigenvalues of opposite signs can cancel in the trace.'])
    ],
    flashCards: [
      card('define', 'What is an eigenvector?', S`A nonzero $\mathbf v$ with $A\mathbf v=\lambda\mathbf v$.`),
      card('recall', 'Trace and determinant in terms of eigenvalues?', 'Sum and product.'),
      card('recall', 'Power of a diagonalizable matrix?', S`$A^k=PD^kP^{-1}$.`),
      card('apply', S`Eigenvalues of a triangular matrix?`, 'The diagonal entries.'),
      card('contrast', 'What makes a matrix defective?', 'Fewer independent eigenvectors than its size.')
    ],
    verificationHabits: [
      habit('Special value', 'Multiply A by each eigenvector and compare with the scaled vector.'),
      habit('Conservation', 'Eigenvalues must add to the trace and multiply to the determinant.'),
      habit('Limiting case', 'For large powers, the direction should approach the dominant eigenvector.'),
      habit('Failure condition', 'For repeated eigenvalues, count eigenvectors before writing P inverse.')
    ],
    counterexamples: [
      counter('Every square matrix can be diagonalized.', S`$\begin{pmatrix}0&1\\0&0\end{pmatrix}$ has only eigenvalue $0$ and one eigen-direction.`, 'A full set of independent eigenvectors is required.'),
      counter('If all entries are small the iteration decays.', S`All entries $0.6$ in a $2\times2$ matrix give eigenvalue $1.2$.`, 'Entries do not bound eigenvalues one at a time.')
    ]
  });

  /* ---------------------------------------------------------------- 8 */
  topics.push({
    id: 'symmetric-matrices-svd',
    title: 'Symmetric Matrices & the SVD',
    description: 'The spectral theorem, quadratic forms, singular values, and principal components.',
    intuitionLab: false,
    foundationRefs: [
      ref('linear-algebra', 'eigenvalues-diagonalization', 'Eigenpairs are the raw material.'),
      ref('linear-algebra', 'orthogonality-least-squares', 'Orthonormal bases make the decompositions clean.'),
      ref('probability-statistics', 'correlation-regression', 'Principal components summarize correlated data.')
    ],
    prereqRecap: [
      pre('Symmetric matrix', S`$S^{\mathsf T}=S$.`),
      pre('Orthogonal matrix', S`$Q^{\mathsf T}Q=I$: its columns are orthonormal.`),
      pre('Eigenpair', S`$S\mathbf v=\lambda\mathbf v$ with $\mathbf v\neq\mathbf 0$.`)
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Puzzle: The Ellipse Inside Every Matrix</h4>
<p>Apply any $2\times2$ matrix to the unit circle and you get an ellipse, perhaps a flat one. Where are its longest and shortest radii, and which input directions produce them?</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Energy expressions, curvature, covariance, and image compression all reduce to finding perpendicular directions along which a matrix acts by pure stretching. The spectral theorem and the singular value decomposition supply them.</p>`),
    concept: html(S`
<h4>The spectral theorem</h4>
<p>A real symmetric matrix $S$ has only real eigenvalues, and it has an orthonormal basis of eigenvectors. So $S=Q\Lambda Q^{\mathsf T}$ with $Q$ orthogonal and $\Lambda$ diagonal. Eigenvectors for different eigenvalues are automatically perpendicular: from $\mathbf v\cdot S\mathbf w=S\mathbf v\cdot\mathbf w$ we get $(\mu-\lambda)\,\mathbf v\cdot\mathbf w=0$. For $S=\begin{pmatrix}2&1\\1&2\end{pmatrix}$ the pairs are $3$ with $(1,1)/\sqrt2$ and $1$ with $(1,-1)/\sqrt2$.</p>
<h4>Quadratic forms</h4>
<p>The expression $\mathbf x^{\mathsf T}S\mathbf x$ is a <em>quadratic form</em>. In eigencoordinates $\mathbf y=Q^{\mathsf T}\mathbf x$ it becomes $\sum\lambda_iy_i^2$, with no cross terms. If all $\lambda_i>0$ the form is <em>positive definite</em>: its level curves are ellipses. Mixed signs give a saddle. On the unit sphere the form ranges from the smallest to the largest eigenvalue.</p>
<h4>Singular values</h4>
<p>For any $m\times n$ matrix $A$, the matrix $A^{\mathsf T}A$ is symmetric and $\mathbf x^{\mathsf T}A^{\mathsf T}A\mathbf x=\|A\mathbf x\|^2\ge0$. Its eigenvalues are therefore nonnegative. Their square roots $\sigma_i$ are the <em>singular values</em>. Take orthonormal eigenvectors $\mathbf v_i$ and, for $\sigma_i>0$, set $\mathbf u_i=A\mathbf v_i/\sigma_i$. These $\mathbf u_i$ are orthonormal too, because</p>
<p>$$\mathbf u_i\cdot\mathbf u_j=\frac{\mathbf v_i^{\mathsf T}A^{\mathsf T}A\mathbf v_j}{\sigma_i\sigma_j}=\frac{\sigma_j^2\,\mathbf v_i\cdot\mathbf v_j}{\sigma_i\sigma_j},$$</p>
<p>which is $1$ when $i=j$ and $0$ otherwise. If there are fewer than $m$ of them, add unit vectors to complete an orthonormal basis of $\mathbb R^m$. Now $A\mathbf v_i=\sigma_i\mathbf u_i$ for every $i$. Written with matrices, this is $AV=U\Sigma$. Since $VV^{\mathsf T}=I$,</p>
<p>$$A=U\Sigma V^{\mathsf T}.$$</p>
<p>Read right to left: rotate or reflect, stretch along axes, rotate or reflect again.</p>
<h4>A worked case</h4>
<p>For $A=\begin{pmatrix}3&0\\4&5\end{pmatrix}$, $A^{\mathsf T}A=\begin{pmatrix}25&20\\20&25\end{pmatrix}$ has eigenvalues $45$ and $5$. So $\sigma_1=\sqrt{45}$ and $\sigma_2=\sqrt5$, and their product is $15=|\det A|$. The longest radius of the image ellipse is $\sqrt{45}$.</p>
<h4>Principal components</h4>
<p>Center the data, one observation per row, to get $X$. The covariance matrix $X^{\mathsf T}X/(N-1)$ is symmetric. Its top eigenvector is the direction of greatest variance, the <em>first principal component</em>. Keeping the largest singular values gives the best low-rank approximation of the data in the squared-error sense.</p>
<h4>Why symmetry is worth so much</h4>
<p>A general matrix may lack real eigenvectors, as a rotation does, or lack enough of them, as a shear does. Symmetry rules out both problems. The dot product lets a symmetric matrix move from one side to the other, $\mathbf v\cdot S\mathbf w=S\mathbf v\cdot\mathbf w$, and the whole theorem grows from that. Because $A^{\mathsf T}A$ and $AA^{\mathsf T}$ are always symmetric, every matrix inherits the benefit, including rectangular ones that have no eigenvalues at all.</p>`),
    definition: html(S`<p>The <strong>singular value decomposition</strong> writes $A=U\Sigma V^{\mathsf T}$ for an $m\times n$ matrix $A$. Here $U$ is $m\times m$ and orthogonal, $V$ is $n\times n$ and orthogonal, and $\Sigma$ is $m\times n$ with $\sigma_1\ge\sigma_2\ge\cdots\ge0$ on its main diagonal and zeros elsewhere.</p>`),
    formalDefinitions: [
      def('Spectral theorem', S`$S=Q\Lambda Q^{\mathsf T}$`, S`For every real symmetric matrix $S$: eigenvalues are real and there is an orthonormal basis of eigenvectors.`),
      def('Positive definite', S`$\mathbf x^{\mathsf T}S\mathbf x>0$`, S`For all $\mathbf x\neq\mathbf 0$, with $S$ real symmetric. Equivalent to all eigenvalues positive.`),
      def('Singular values', S`$\sigma_i=\sqrt{\lambda_i(A^{\mathsf T}A)}$`, S`Defined for every real $m\times n$ matrix. The number of nonzero ones equals the rank.`),
      def('Best low-rank approximation', S`$A_k=\sum_{i\le k}\sigma_i\mathbf u_i\mathbf v_i^{\mathsf T}$`, S`Among all matrices of rank at most $k$, $A_k$ minimizes the sum of squared entries of $A-B$.`)
    ],
    examples: [
      ex('Classify a quadratic form', S`Classify $f(x,y)=x^2+4xy+y^2$.`, [
        ['Write the matrix', S`$S=\begin{pmatrix}1&2\\2&1\end{pmatrix}$.`, 'The cross coefficient splits in half.'],
        ['Eigenvalues', S`$3$ and $-1$.`, 'Trace 2, determinant -3.'],
        ['Read the shape', S`$f=3y_1^2-y_2^2$: a saddle.`, 'Mixed signs give both rising and falling directions.']
      ]),
      ex('SVD of a rank-one matrix', S`Decompose $A=\begin{pmatrix}2&2\\1&1\end{pmatrix}$.`, [
        ['Gram matrix', S`$A^{\mathsf T}A=\begin{pmatrix}5&5\\5&5\end{pmatrix}$ with eigenvalues $10$, $0$.`, 'Rank one leaves one nonzero value.'],
        ['Right vector', S`$\mathbf v_1=(1,1)/\sqrt2$.`, 'Eigenvector for 10.'],
        ['Left vector', S`$\mathbf u_1=A\mathbf v_1/\sqrt{10}=(2,1)/\sqrt5$.`, 'Normalize the image.'],
        ['Write', S`$A=\sqrt{10}\,\mathbf u_1\mathbf v_1^{\mathsf T}$.`, 'One term rebuilds the whole matrix.']
      ])
    ],
    stuckGuide: html(S`<div class="callout callout-tip"><h4>SVD Strategy</h4><ol><li>Is the matrix symmetric? Use eigenpairs directly.</li><li>Otherwise form $A^{\mathsf T}A$.</li><li>Order eigenvalues from largest to smallest.</li><li>Take square roots and unit eigenvectors.</li><li>Build $\mathbf u_i=A\mathbf v_i/\sigma_i$ and check.</li></ol></div>`),
    selfStudyGuide: study(
      '<p>Find perpendicular directions of pure stretching, and use them to read shapes and data.</p>',
      S`<p>Diagonalize $S$, or $A^{\mathsf T}A$, with orthonormal vectors.</p>`,
      S`<p>For a symmetric positive definite matrix, singular values equal eigenvalues. For $\operatorname{diag}(-3,1)$ they are $3$ and $1$.</p>`,
      '<p>Principal components capture linear structure in scaled data. Curved patterns or mismatched units mislead them.</p>'),
    universityWalkthrough: walk('Why the largest stretch is a singular value.', [
      ['Expand the input', S`<p>Write a unit vector as $\mathbf x=\sum c_i\mathbf v_i$ with $\sum c_i^2=1$.</p>`],
      ['Measure the output', S`<p>$\|A\mathbf x\|^2=\mathbf x^{\mathsf T}A^{\mathsf T}A\mathbf x=\sum\sigma_i^2c_i^2$.</p>`],
      ['Bound it', S`<p>This is a weighted average of the $\sigma_i^2$, so it is at most $\sigma_1^2$, with equality at $\mathbf x=\mathbf v_1$.</p>`]
    ]),
    cliffhanger: next('Coupled oscillators have symmetric matrices too. What do their eigenvectors look like in motion?', 'landau-math', 'eigenmodes', 'See eigenmodes in physics'),
    fadedExamples: [
      faded('medium', S`Find the singular values of $\begin{pmatrix}0&4\\-3&0\end{pmatrix}$.`, [S`$A^{\mathsf T}A=\begin{pmatrix}9&0\\0&16\end{pmatrix}$.`], [
        blank('Enter the larger singular value.', 4, S`$\sqrt{16}$.`, 'Take the root of the larger eigenvalue.'),
        blank('Enter the smaller.', 3, S`$\sqrt9$.`, 'Take the other root.')
      ], 'A rotation combined with stretching still has plain stretch factors.')
    ],
    stepBuilder: [
      sb('medium', S`Show that eigenvectors of a symmetric $S$ with $\lambda\neq\mu$ are orthogonal.`, [
        S`Take $S\mathbf v=\lambda\mathbf v$ and $S\mathbf w=\mu\mathbf w$.`,
        S`Compute $\mathbf v^{\mathsf T}S\mathbf w=\mu\,\mathbf v\cdot\mathbf w$.`,
        S`Use symmetry: it also equals $(S\mathbf v)^{\mathsf T}\mathbf w=\lambda\,\mathbf v\cdot\mathbf w$.`,
        S`Subtract: $(\mu-\lambda)\,\mathbf v\cdot\mathbf w=0$.`,
        S`Divide by $\mu-\lambda\neq0$.`
      ], 'Symmetry lets the matrix move across the dot product.')
    ],
    matching: [{ difficulty: 'easy', instruction: 'Match each eigenvalue pattern to the shape of the form.', pairs: [
      { left: 'Both positive', right: 'Bowl with elliptical level curves' },
      { left: 'Both negative', right: 'Dome' },
      { left: 'Opposite signs', right: 'Saddle' },
      { left: 'One zero, one positive', right: 'Trough with parallel level lines' }
    ] }],
    freeResponse: [
      fr('easy', S`Enter the largest singular value of $\operatorname{diag}(-7,2)$.`, 7, () => Math.sqrt(Math.max(...eig(mul([[-7, 0], [0, 2]], [[-7, 0], [0, 2]])))), 'Singular values are never negative.', 'Use the absolute values.'),
      fr('easy', S`For $\mathbf x=(1,2)$ and $S=\begin{pmatrix}3&1\\1&2\end{pmatrix}$, enter $\mathbf x^{\mathsf T}S\mathbf x$.`, 15, () => dot([1, 2], apply([[3, 1], [1, 2]], [1, 2])), S`$S\mathbf x=(5,5)$, and $5+10=15$.`, 'Multiply, then dot.'),
      fr('easy', S`The form $5x^2+6xy+2y^2$ has a symmetric matrix. Enter its off-diagonal entry.`, 3, () => 6 / 2, 'The cross term is shared by two entries.', 'Halve the coefficient.'),
      fr('medium', S`Enter the maximum of $\mathbf x^{\mathsf T}S\mathbf x$ on the unit circle for $S=\begin{pmatrix}4&2\\2&1\end{pmatrix}$.`, 5, () => eig([[4, 2], [2, 1]])[0], 'The maximum is the largest eigenvalue.', 'Rank is one, so the other is zero.'),
      fr('medium', S`Enter the smallest eigenvalue of $\begin{pmatrix}5&4\\4&5\end{pmatrix}$.`, 1, () => eig([[5, 4], [4, 5]])[1], S`$5-4$.`, 'Try (1,-1).'),
      fr('medium', S`A matrix has singular values $6, 2, 0$. Enter its rank.`, 2, () => rank([[6, 0, 0], [0, 2, 0], [0, 0, 0]]), 'Count the nonzero values.', 'Zero values add no rank.'),
      fr('medium', S`Enter the larger singular value of $\begin{pmatrix}1&1\\0&1\end{pmatrix}$ to 3 decimal places.`, 1.618, () => Math.sqrt(eig(mul(transpose([[1, 1], [0, 1]]), [[1, 1], [0, 1]]))[0]), S`$A^{\mathsf T}A$ has $\lambda^2-3\lambda+1=0$.`, 'Form A transpose A first.', 0.0005),
      fr('medium', S`Data points $(-1,-1),(0,0),(1,1)$ are centered. Using divisor $N-1$, enter the variance along the first principal component.`, 2, () => eig([[2, 2], [2, 2]].map(r => r.map(v => v / 2)))[0], 'The covariance matrix has every entry 1.', 'Compute the covariance matrix.'),
      fr('hard', S`$A=\begin{pmatrix}1&4\\3&2\end{pmatrix}$. Enter $\sigma_1\sigma_2$, the product of its singular values.`, 10, () => { const s = eig(mul(transpose([[1, 4], [3, 2]]), [[1, 4], [3, 2]])); return Math.sqrt(s[0] * s[1]); }, S`The product is the area scale: $|\det A|=|2-12|=10$.`, 'Which quantity measures area scaling?', 1e-9),
      fr('hard', S`A rank-1 approximation keeps $\sigma_1$ from singular values $9,3,1$. Enter the sum of squared entry errors.`, 10, () => 3 * 3 + 1 * 1, S`The discarded squares add: $9+1$.`, 'Sum the squares of the dropped values.'),
      fr('hard', S`Enter the sum of the squared singular values of $\begin{pmatrix}1&2\\3&4\end{pmatrix}$.`, 30, () => { const G = mul(transpose([[1, 2], [3, 4]]), [[1, 2], [3, 4]]); return G[0][0] + G[1][1]; }, 'It equals the sum of the squared entries.', 'Use the trace of A transpose A.'),
      fr('hard', S`For what value of $c$ does $\begin{pmatrix}2&c\\c&8\end{pmatrix}$ stop being positive definite, for $c>0$?`, 4, () => Math.sqrt(2 * 8), S`The determinant $16-c^2$ reaches zero.`, 'Watch the smaller eigenvalue hit zero.')
    ],
    exercises: [
      mc('easy', 'Which matrix always has real eigenvalues and orthogonal eigenvectors available?', 1, ['Any invertible matrix', 'A real symmetric matrix', 'A rotation', 'Any triangular matrix'], 'This is the spectral theorem.', ['A rotation is invertible with complex eigenvalues.', 'Rotations usually have none that are real.', 'Triangular matrices can be defective.'], 'Think of the spectral theorem.'),
      mc('easy', 'Singular values are', 2, ['any real numbers', 'always positive', 'nonnegative', 'equal to the eigenvalues'], 'They are square roots of nonnegative eigenvalues.', ['A root of a nonnegative number is taken as nonnegative.', 'Zero occurs for rank-deficient matrices.', 'They agree only in special cases.'], 'Think of lengths.'),
      mc('medium', S`$S$ symmetric has eigenvalues $2$ and $-3$. The level set $\mathbf x^{\mathsf T}S\mathbf x=1$ is`, 0, ['a hyperbola', 'an ellipse', 'a circle', 'empty'], S`$2y_1^2-3y_2^2=1$.`, ['Both eigenvalues would need to be positive.', 'Equal positive values would be needed.', 'The positive direction supplies points.'], 'Change to eigencoordinates.'),
      mc('medium', S`Find the error: a student reports the singular values of $\begin{pmatrix}0&1\\0&0\end{pmatrix}$ as its eigenvalues $0,0$.`, 3, ['The report is right', 'The matrix has no singular values', S`They are $1,1$`, S`They are $1,0$, from $A^{\mathsf T}A$`], S`$A^{\mathsf T}A=\operatorname{diag}(0,1)$.`, ['The map stretches (0,1) to length 1.', 'Every matrix has them.', 'Rank is one.'], 'How long is the longest image?'),
      mc('hard', 'Heights in meters and incomes in dollars are fed to principal component analysis without scaling. What happens?', 1, ['Nothing changes', 'The income column dominates because of its numerical size', 'Height dominates', 'The components are undefined'], 'Variance depends on units.', ['Variance changes with units.', 'Height has a tiny numerical spread.', 'The matrix is still symmetric and defined.'], 'Compare variances numerically.'),
      mc('hard', S`For every $\mathbf x$, $\|Q\mathbf x\|=\|\mathbf x\|$ for square $Q$. Then the singular values of $Q$ are`, 2, ['all zero', 'the eigenvalues, possibly complex', 'all equal to 1', 'arbitrary'], 'Every unit vector keeps unit length.', ['Nothing is flattened.', 'Singular values are real and nonnegative.', 'Stretch is fixed at one.'], 'What is the largest and smallest stretch?')
    ],
    multiPart: [
      mp('medium', S`Let $S=\begin{pmatrix}3&1\\1&3\end{pmatrix}$.`, [
        part('Enter the larger eigenvalue.', 4, () => eig([[3, 1], [1, 3]])[0], 'Eigenvector (1,1).'),
        part('Enter the smaller eigenvalue.', 2, () => eig([[3, 1], [1, 3]])[1], 'Eigenvector (1,-1).'),
        part(S`Enter $\mathbf x^{\mathsf T}S\mathbf x$ for $\mathbf x=(1,1)/\sqrt2$.`, 4, () => dot([1, 1], apply([[3, 1], [1, 3]], [1, 1])) / 2, 'It equals the largest eigenvalue.'),
        part('Check: enter the determinant and compare with the product.', 8, () => det([[3, 1], [1, 3]]), S`$4\cdot2=8$.`)
      ], 'The form reaches its extreme values along perpendicular eigenvectors.'),
      mp('hard', S`Let $A=\begin{pmatrix}2&0\\0&1\\2&0\end{pmatrix}$.`, [
        part(S`Enter the top left entry of $A^{\mathsf T}A$.`, 8, () => mul(transpose([[2, 0], [0, 1], [2, 0]]), [[2, 0], [0, 1], [2, 0]])[0][0], S`$4+0+4$.`),
        part(S`Enter $\sigma_1$ to 3 decimal places.`, 2.828, () => Math.sqrt(eig(mul(transpose([[2, 0], [0, 1], [2, 0]]), [[2, 0], [0, 1], [2, 0]]))[0]), S`$\sqrt8$.`, 0.0005),
        part(S`Enter $\sigma_2$.`, 1, () => Math.sqrt(eig(mul(transpose([[2, 0], [0, 1], [2, 0]]), [[2, 0], [0, 1], [2, 0]]))[1]), 'The second direction has length 1.'),
        part('Check: enter the sum of squared entries of A.', 9, () => [2, 0, 0, 1, 2, 0].reduce((s, v) => s + v * v, 0), S`$8+1=9$.`)
      ], 'A tall matrix still has two perpendicular stretch directions.')
    ],
    strategySelect: [
      ss('medium', 'You must classify a two-variable quadratic form. What is the quickest reliable test?', 0, ['Look at the signs of the eigenvalues of its symmetric matrix', 'Look at the signs of the diagonal entries', 'Test the form at a few points', 'Compute the trace only'], 'Signs of eigenvalues give the shape.', [S`$x^2+4xy+y^2$ has positive diagonal and is a saddle.`, 'Sample points can miss a direction.', 'The trace cannot separate a bowl from a saddle.']),
      ss('hard', 'You want to compress a large image matrix with the smallest squared error at rank 20. What do you use?', 2, ['Keep every twentieth row', 'Keep the 20 largest entries', 'Keep the 20 largest singular value terms', 'Keep the 20 largest eigenvalues of the image matrix'], 'The truncated SVD is optimal in squared error.', ['Sampling rows discards structure.', 'That is sparse, not low rank.', 'The image need not be square or symmetric.'])
    ],
    flashCards: [
      card('define', 'What does the spectral theorem promise?', 'Real eigenvalues and an orthonormal eigenbasis for real symmetric matrices.'),
      card('define', 'What are singular values?', S`Square roots of the eigenvalues of $A^{\mathsf T}A$.`),
      card('recall', 'What does positive definite mean?', S`$\mathbf x^{\mathsf T}S\mathbf x>0$ for every nonzero $\mathbf x$.`),
      card('apply', 'What is the first principal component?', 'The direction of greatest variance in centered data.'),
      card('contrast', 'Eigenvalues versus singular values?', 'Eigenvalues need an invariant direction. Singular values measure stretch from one orthonormal basis to another.')
    ],
    verificationHabits: [
      habit('Special value', 'Confirm the eigenvectors are orthogonal by a dot product.'),
      habit('Conservation', 'The squared singular values add to the sum of squared entries.'),
      habit('Sign', 'Singular values must be nonnegative.'),
      habit('Domain', 'Center data before computing principal components.')
    ],
    counterexamples: [
      counter('A matrix with all positive entries is positive definite.', S`$\begin{pmatrix}1&3\\3&1\end{pmatrix}$ gives $-4$ at $(1,-1)$.`, 'Positive definiteness depends on eigenvalues.'),
      counter('Eigenvalues and singular values always agree in size.', S`$\begin{pmatrix}1&10\\0&1\end{pmatrix}$ has eigenvalues $1,1$ and stretches $(0,1)$ to length above $10$.`, 'The agreement needs symmetry or another special structure.')
    ]
  });


  window.DeepenContent.addModule({
    id: 'linear-algebra',
    order: 13.5,
    title: 'Linear Algebra',
    description: 'Vectors, linear maps, and matrices, from span and elimination to eigenvalues and the singular value decomposition.',
    topics
  });
})();
