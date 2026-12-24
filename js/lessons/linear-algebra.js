/* Card lessons for the module "linear-algebra". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('linear-algebra', topicId, spec);

  register('vectors-span-independence', {
    objective: 'Decide what a set of arrows can reach, and whether any arrow in the set is spare.',
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'aim',
        title: 'Aim with two arrows',
        body: S`Slide $a$ and $b$. The path goes $a$ copies of $\mathbf u = (2, 0.5)$, then $b$ copies of $\mathbf v = (-1, 1)$.`,
        figure: { widget: 'linear.combination', params: { kind: false }, controls: ['a', 'b'] },
        answer: { kind: 'manipulate', goal: { named: 'reach' }, prompt: 'End the path on the target.' },
        reveal: S`Two copies of $\mathbf u$ and two copies of $\mathbf v$ give $(4, 1) + (-2, 2) = (2, 3)$, which is the target.`
      },
      {
        type: 'predict', id: 'far-side',
        title: 'Move the target',
        body: S`The target now sits low on the left, at $(-3, -2)$. Neither arrow points down.`,
        question: S`Can $\mathbf u$ and $\mathbf v$ still reach it?`,
        figure: { widget: 'linear.combination', params: { a: 0, b: 0, tx: -3, ty: -2, kind: false }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes, with negative amounts', correct: true, feedback: S`A negative amount walks an arrow backward, so both arrows can carry you down.` },
            { text: 'No, neither arrow points down', feedback: S`$-1$ copy of $\mathbf v = (-1, 1)$ is $(1, -1)$, which does point down. Amounts may be negative.` },
            { text: 'Only points between the two arrows', feedback: S`That region is what you get with amounts of zero or more. Here each slider also goes below zero.` }
          ]
        },
        then: { set: { a: -2, b: -1 }, animate: 'glide' },
        reveal: S`$-2(2, 0.5) - 1(-1, 1) = (-3, -2)$. Walking backward is allowed.`
      },
      {
        type: 'idea', id: 'combination',
        title: 'Combinations and span',
        body: S`<p>A sum $a\mathbf u + b\mathbf v$ is a <strong>linear combination</strong>. The numbers $a$ and $b$ may be any real numbers.</p><p>The set of all points you can reach this way is the <strong>span</strong> of $\mathbf u$ and $\mathbf v$. Drag the arrow tips and watch the grid of reachable points change.</p>`,
        figure: { widget: 'linear.combination', params: { edit: true, kind: false }, controls: ['a', 'b'] }
      },
      {
        type: 'check', id: 'recipe',
        title: 'Read off a recipe',
        question: S`Which amounts of $(2,-1)$ and $(1,1)$ build $(8,-1)$?`,
        answer: {
          kind: 'slots',
          template: S`${'{0}'}$\,(2,-1)$ and ${'{1}'}$\,(1,1)$`,
          tiles: ['3', '2', '4', '-1'],
          solution: ['3', '2'],
          feedback: {
            '0:4': S`Four copies of $(2,-1)$ already give first entry $8$, leaving nothing for $(1,1)$. Then the second entry is $-4$.`,
            '0:2': S`Check both entries. Write $2a + b = 8$ and $-a + b = -1$, then subtract one from the other.`,
            '1:3': S`Put your pair back in. The second entry must come out as $-1$.`,
            '1:-1': S`A negative amount of $(1,1)$ forces $a = 4.5$ in the first entry. Solve both equations together.`
          }
        },
        hint: 'Write one equation for each entry.',
        reveal: S`$2a + b = 8$ and $-a + b = -1$. Subtracting gives $3a = 9$, so $a = 3$ and $b = 2$. A question about arrows became a small linear system.`
      },
      {
        type: 'discover', id: 'flatten',
        title: 'Shrink the reach',
        body: S`The dots mark whole-number combinations of $\mathbf u$ and $\mathbf v$. Drag the arrow tips.`,
        figure: { widget: 'linear.span', params: { kind: false }, controls: [] },
        answer: {
          kind: 'manipulate', prompt: 'Turn the arrows until they reach only one line.',
          goal: { named: 'collapse' }
        },
        reveal: S`Once the arrows lie along one line, every combination stays on it. The second arrow adds length but no new direction.`
      },
      {
        type: 'predict', id: 'third',
        title: 'Hire a third arrow',
        body: S`These two arrows already fill the plane. A third arrow $\mathbf w = (2.5, -1.5)$ is about to join.`,
        question: 'What happens to the set of reachable points?',
        figure: { widget: 'linear.span', params: { count: 2, kind: false }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays the whole plane', correct: true, feedback: S`There was nothing left to add. The two pale bands show $\mathbf w$ built from the other two.` },
            { text: 'It grows, since there is a new direction', feedback: S`$\mathbf w$ points a new way, yet $\mathbf u$ and $\mathbf v$ already reach every point in that direction.` },
            { text: 'It grows into space', feedback: S`All three arrows lie flat in the plane, so every sum of them stays in the plane.` }
          ]
        },
        then: { set: { count: 3 }, animate: 'glide' },
        reveal: S`$\mathbf w$ is itself a combination of $\mathbf u$ and $\mathbf v$. It is a spare.`
      },
      {
        type: 'idea', id: 'zero-test',
        title: 'Find spares with zero',
        body: S`<p>If $\mathbf w = a\mathbf u + b\mathbf v$, then $a\mathbf u + b\mathbf v - \mathbf w = \mathbf 0$. The arrows make a closed loop with coefficients that are not all zero.</p><p>So ask one question of any list: can you build the zero vector without setting every amount to zero?</p>`,
        figure: { widget: 'linear.span', params: { count: 3, kind: false }, controls: ['count'] }
      },
      {
        type: 'define', id: 'independence',
        title: 'Linear independence',
        term: 'Linearly independent',
        symbol: S`$c_1\mathbf v_1 + \cdots + c_k\mathbf v_k = \mathbf 0 \Rightarrow c_1 = \cdots = c_k = 0$`,
        statement: S`A list of vectors is independent when only the all-zero coefficients produce the zero vector. Otherwise it is dependent.`,
        hypotheses: [S`The list is finite.`, S`All vectors have the same number of entries.`, S`The coefficients may be any real numbers.`]
      },
      {
        type: 'check', id: 'spot',
        title: 'Spot the dependent lists',
        question: 'Which lists are dependent? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$(3,-1),\ (-6,2)$`, correct: true, feedback: S`One more fits. Look for a pair in which one vector is a multiple of the other.` },
            { text: S`$(1,0),\ (0,1),\ (5,4)$`, correct: true, feedback: S`One more fits. Count the arrows in each list. How many can be independent in the plane?` },
            { text: S`$(1,1),\ (1,-1)$`, feedback: S`$a + b = 0$ and $a - b = 0$ force $a = b = 0$. These two are independent.` },
            { text: S`$(2,3),\ (3,2)$`, feedback: S`Swapping entries does not make one vector a multiple of the other. Only $a = b = 0$ gives zero.` }
          ]
        },
        hint: 'For two vectors, look for a multiplier. For three in the plane, count.',
        reveal: S`Two vectors are dependent exactly when one is a multiple of the other: $(-6,2) = -2(3,-1)$. In the plane, any three vectors are dependent: $5(1,0) + 4(0,1) - (5,4) = \mathbf 0$.`
      },
      {
        type: 'counterexample', id: 'pairs',
        title: 'Checking pairs misses it',
        claim: S`If no vector in a list is a multiple of another, the list is independent.`,
        body: S`Take $\mathbf u = (2,1)$, $\mathbf v = (-1,1)$, and $\mathbf w = (1,2)$. No one of them is a multiple of another.`,
        question: 'Which equation shows that the claim is false?',
        figure: { widget: 'linear.span', params: { ux: 2, uy: 1, vx: -1, vy: 1, wx: 1, wy: 2, count: 3 }, controls: [], locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\mathbf u + \mathbf v - \mathbf w = \mathbf 0$`, correct: true, feedback: S`$(2 - 1 - 1,\ 1 + 1 - 2) = (0,0)$, with coefficients $1, 1, -1$.` },
            { text: S`$\mathbf u - \mathbf v - \mathbf w = \mathbf 0$`, feedback: S`The first entry is $2 + 1 - 1 = 2$, not zero.` },
            { text: S`$0\mathbf u + 0\mathbf v + 0\mathbf w = \mathbf 0$`, feedback: S`All-zero coefficients work for every list, so they prove nothing.` }
          ]
        },
        drops: S`Comparing pairs tests only combinations of two vectors. Three can be dependent together.`,
        reveal: S`$\mathbf w = \mathbf u + \mathbf v$, so $\mathbf w$ is a spare even though no two arrows are parallel.`
      },
      {
        type: 'derive', id: 'one-recipe',
        title: 'Why recipes are unique',
        body: S`Suppose the list is independent. Could one target have two different recipes?`,
        steps: [
          { text: S`Say $\mathbf t = a_1\mathbf u + a_2\mathbf v$ and $\mathbf t = b_1\mathbf u + b_2\mathbf v$.`, why: 'Suppose two recipes exist.' },
          { ask: 'What do you get by subtracting?', tex: S`(a_1 - b_1)\mathbf u + (a_2 - b_2)\mathbf v = \mathbf 0`, why: 'Both sides of the two equations subtract.' },
          { tex: S`a_1 - b_1 = 0, \quad a_2 - b_2 = 0`, why: 'Independence allows only zero coefficients.' },
          { text: S`The two recipes are the same.`, why: S`So each reachable point has one address $(a_1, a_2)$.` }
        ]
      },
      {
        type: 'check', id: 'meals',
        title: 'Two foods, two nutrients',
        body: S`One serving of food P holds $(4, 2)$ grams of protein and fat: arrow $\mathbf u$. One serving of Q holds $(3, 1.5)$ grams: arrow $\mathbf v$. The target is $3$ g of each.`,
        question: 'Can some amounts of P and Q hit the target?',
        figure: { widget: 'linear.combination', params: { ux: 4, uy: 2, vx: 3, vy: 1.5, a: 0.5, b: 0, tx: 3, ty: 3, kind: false }, controls: ['a', 'b'], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, both foods lie on one line', correct: true, feedback: S`Every mix has twice as much protein as fat. The target has equal amounts.` },
            { text: 'Yes, two foods and two nutrients are enough', feedback: S`Counting is not enough. $(3, 1.5) = \tfrac34 (4, 2)$, so Q adds no new direction.` },
            { text: 'Yes, with enough servings of P', feedback: S`More of P raises protein and fat together, always in the ratio $2 : 1$.` }
          ]
        },
        reveal: S`The span of $(4, 2)$ and $(3, 1.5)$ is the line where protein is twice fat. Dependent foods cannot steer the two nutrients separately.`
      },
      {
        type: 'limits', id: 'count',
        title: 'Count before you compute',
        body: S`Write $\mathbb R^n$ for the set of all vectors with $n$ entries. The plane is $\mathbb R^2$.`,
        tests: [
          { name: 'One vector', result: S`It is independent exactly when it is not $\mathbf 0$.` },
          { name: 'Two arrows closing up', result: S`The span stays a whole plane until $\mathbf v$ lies exactly on the line of $\mathbf u$. Then it drops to that line.` },
          { name: 'Counting', result: S`More than $n$ vectors in $\mathbb R^n$ are always dependent. Fewer than $n$ never span $\mathbb R^n$.` }
        ],
        question: S`What is the smallest number of vectors in $\mathbb R^3$ that must be dependent, whatever they are?`,
        answer: {
          kind: 'number', accept: [4], tolerance: 0, verify: () => 3 + 1,
          feedback: {
            3: S`Three can be independent: $(1,0,0)$, $(0,1,0)$, $(0,0,1)$.`,
            2: S`Two arrows on different lines are independent.`
          }
        },
        reveal: S`Three entries give three equations. A fourth vector adds a fourth unknown coefficient, so a nonzero solution appears.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Turn "can I reach this point?" into equations for the coefficients.',
          'Picture a span as a point, a line, or a plane.',
          'Test a list for spares by asking how it can build zero.'
        ]
      }
    ]
  });

  register('linear-maps-matrices', {
    objective: 'Predict where a linear map sends every point from where it sends two arrows.',
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'match',
        title: 'Match the dashed frame',
        say: S`The dashed outline shows where your square has to end up. Drag the two arrow tips until it fits, and watch the grid and the letter come along.`,
        sayWhy: S`You moved only two points, and every other point of the grid followed them into place.`,
        body: S`Drag the two arrow tips. The whole grid follows them, and so does the letter.`,
        figure: { widget: 'linear.matrix-grid', params: { a: 1, b: 0, c: 0, d: 1, target: true, ta: 2, tb: -1, tc: 1, td: 1, ask: true, showMatrix: false, firstName: '\\text{from }(1,0)', secondName: '\\text{from }(0,1)' }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'match' }, prompt: 'Make your square sit on the dashed one.' },
        reveal: S`You set two points, $(2, 1)$ and $(-1, 1)$, and every other point fell into place.`
      },
      {
        type: 'predict', id: 'lines',
        title: 'Watch the grid lines',
        say: S`Before the grid moves, make a guess about its lines. The arrow pointing right will end up two steps right and one up. The arrow pointing up will end up one step left and one up. What becomes of lines that start out straight and evenly spaced?`,
        sayWhy: S`The grid stays regular, and every small square turns into the same parallelogram. That is the behavior the word linear describes.`,
        body: S`The plain grid is about to move so that $(1,0)$ lands on $(2,1)$ and $(0,1)$ lands on $(-1,1)$.`,
        question: 'What will straight, evenly spaced grid lines become?',
        figure: { widget: 'linear.matrix-grid', params: { a: 2, c: 1, b: -1, d: 1, t: 0, ask: true, showMatrix: false, firstName: '\\text{from }(1,0)', secondName: '\\text{from }(0,1)' }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Straight and evenly spaced lines', correct: true, feedback: S`Parallel stays parallel and the spacing stays even. The origin stays put.` },
            { text: 'Curved lines', feedback: S`A linear map adds and scales, so equal steps along a line stay equal steps. Curves need something nonlinear.` },
            { text: 'Straight lines that fan out from a point', feedback: S`Lines that were parallel stay parallel. A step of $(1,0)$ turns into the same arrow everywhere.`, say: S`Lines that were parallel stay parallel, because an equal step along each of them turns into the same arrow everywhere.` }
          ]
        },
        then: { set: { t: 1 }, animate: 'glide' },
        reveal: S`Every square becomes the same parallelogram. That regularity is what "linear" looks like.`
      },
      {
        type: 'idea', id: 'two-arrows',
        title: 'Two arrows decide',
        say: S`Let e one be the arrow one step to the right, and e two the arrow one step up. The point x, y is then x times e one plus y times e two. A linear map keeps sums and multiples, so it sends the point to x times the image of e one, plus y times the image of e two.`,
        body: S`<p>Any point is $(x,y) = x\mathbf e_1 + y\mathbf e_2$, where $\mathbf e_1 = (1,0)$ and $\mathbf e_2 = (0,1)$.</p><p>A linear map $T$ keeps sums and multiples, so $T(x,y) = x\,T\mathbf e_1 + y\,T\mathbf e_2$. The recipe for a point never changes. Only the two arrows move.</p>`,
        figure: { widget: 'linear.matrix-grid', params: { a: 2, c: 1, b: -1, d: 1, ask: true, showMatrix: false, firstName: 'T\\mathbf{e}_1', secondName: 'T\\mathbf{e}_2' }, controls: [], readout: false }
      },
      {
        type: 'check', id: 'follow',
        title: 'Follow one point',
        say: S`Suppose a linear map sends the first basis arrow to the point one, two, and the second to the point negative one, one. Where does it send the point three, two? Give the second entry only.`,
        sayWhy: S`It is eight. The second entries of the two images are two and one, and three times two plus two times one makes eight.`,
        question: S`A linear map has $T\mathbf e_1 = (1,2)$ and $T\mathbf e_2 = (-1,1)$. What is the second entry of $T(3,2)$?`,
        answer: {
          kind: 'number', accept: [8], tolerance: 0, verify: () => 3 * 2 + 2 * 1,
          feedback: {
            1: S`That is the first entry, $3(1) + 2(-1)$. Take the second entries of the two images.`,
            '-1': S`That treats the image $(-1,1)$ as a row. The images are columns, so combine their second entries, $2$ and $1$.`,
            3: S`That is $2 + 1$. Give the second entries their weights $3$ and $2$ first.`
          }
        },
        hint: S`Add three copies of the first image and two copies of the second.`,
        reveal: S`$3(1,2) + 2(-1,1) = (1,8)$.`
      },
      {
        type: 'check', id: 'quarter',
        title: 'Make a quarter turn',
        say: S`Start again from the plain grid, and picture the whole plane making a quarter turn clockwise. Drag the two arrow tips to where e one and e two end up.`,
        sayWhy: S`The first arrow lands on zero, negative one, pointing down, and the second lands on one, zero, pointing right. Put these side by side as columns, and you have the matrix of the turn.`,
        body: S`Start from the plain grid. Find where $\mathbf e_1$ and $\mathbf e_2$ land when the whole plane makes a quarter turn clockwise.`,
        figure: { widget: 'linear.matrix-grid', params: { a: 1, b: 0, c: 0, d: 1, ask: true, showMatrix: false, firstName: 'T\\mathbf{e}_1', secondName: 'T\\mathbf{e}_2' }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'a', near: 0, tolerance: 0.01 }, { state: 'c', near: -1, tolerance: 0.01 }, { state: 'b', near: 1, tolerance: 0.01 }, { state: 'd', near: 0, tolerance: 0.01 }] }, prompt: 'Drag both tips to their new homes.' },
        hint: S`A clockwise turn carries east to south.`,
        reveal: S`$\mathbf e_1$ goes to $(0,-1)$ and $\mathbf e_2$ goes to $(1,0)$. Write those as columns: $\begin{pmatrix}0 & 1\\ -1 & 0\end{pmatrix}$.`
      },
      {
        type: 'define', id: 'linear',
        title: 'Linear map and matrix',
        say: S`A map is linear when it sends every combination of vectors to the same combination of their images, whatever real numbers you use. Its matrix lists the images of e one, e two, and so on, as columns. This covers inputs with n coordinates and outputs with m, written with the standard coordinate arrows.`,
        term: 'Linear map',
        symbol: S`$T(a\mathbf u + b\mathbf v) = a\,T\mathbf u + b\,T\mathbf v$`,
        statement: S`A map $T$ is linear when it sends every combination to the same combination of the images. Its matrix lists $T\mathbf e_1, T\mathbf e_2, \ldots$ as columns.`,
        hypotheses: [S`The inputs lie in $\mathbb R^n$ and the outputs in $\mathbb R^m$.`, 'The identity holds for all vectors and all real numbers.', 'The matrix uses the standard coordinate arrows.']
      },
      {
        type: 'counterexample', id: 'shift',
        title: 'Slide the whole plane',
        say: S`Try to break the claim that two arrows fix where every point goes. Take a shift that adds one to x, and build a matrix from where it sends the two arrows. The matrix sends the point one, one to three, one. By how much is that three too large?`,
        sayWhy: S`By one, since the shift sends the point one, one to two, one. The prediction fails because the shift moves the origin, which a linear map has to leave in place.`,
        claim: 'Knowing where two arrows go fixes where every point goes.',
        body: S`The shift $T(x,y) = (x+1,\ y)$ sends $(1,0)$ to $(2,0)$ and $(0,1)$ to $(1,1)$. A matrix with those columns predicts $T(1,1) = (3,1)$.`,
        question: 'By how much does the predicted first entry overshoot the true one?',
        answer: {
          kind: 'number', accept: [1], tolerance: 0, verify: () => (2 + 1) - (1 + 1),
          feedback: {
            2: S`The true point is $T(1,1) = (2,1)$. Compare it with the predicted first entry, $3$.`,
            0: S`Apply the rule itself: add $1$ to the first entry of $(1,1)$.`
          }
        },
        reveal: S`The shift moves the origin to $(1,0)$, but a linear map must keep $\mathbf 0$ at $\mathbf 0$. Without linearity, two arrows do not decide the rest.`,
        drops: 'The map must be linear. Keeping lines straight and parallel is not enough.'
      },
      {
        type: 'derive', id: 'product',
        title: 'One map after another',
        say: S`Apply the map B first, and then the map A. Can a single matrix do both jobs at once?`,
        body: S`Apply $B$ first and then $A$. Which single matrix does both?`,
        steps: [
          { say: S`Call the columns of B b one and b two. They are where the two basis arrows go first.`, tex: S`B\mathbf e_1 = \mathbf b_1, \quad B\mathbf e_2 = \mathbf b_2`, why: 'These are the columns of the first map.' },
          { say: S`Then A sends those two arrows on to A b one and A b two.`, ask: S`Where does $A$ then send those two arrows?`, tex: S`A(B\mathbf e_1) = A\mathbf b_1, \quad A(B\mathbf e_2) = A\mathbf b_2`, why: 'Follow each basis arrow through both maps.' },
          { say: S`Doing B and then A is still a linear map, because each of the two keeps sums and multiples.`, text: S`The combined map is linear.`, why: S`$A(B(a\mathbf u + b\mathbf v)) = A(aB\mathbf u + bB\mathbf v) = aAB\mathbf u + bAB\mathbf v$.` },
          { say: S`That means it has a matrix, called A B, and its columns are A b one and A b two.`, tex: S`AB = \begin{pmatrix} A\mathbf b_1 & A\mathbf b_2 \end{pmatrix}`, why: 'A matrix records where the basis arrows finish.' }
        ]
      },
      {
        type: 'check', id: 'compose',
        title: 'Stretch, then turn',
        say: S`S doubles every width, and R turns a quarter turn counterclockwise. The picture shows the plane after S alone. Turning its two arrows in your head, what are the columns of R S?`,
        sayWhy: S`The first column is zero, two, and the second is negative one, zero. S stretches the first arrow to length two, and the turn then points it up. The second arrow passes through S unchanged, and the turn lays it down to the left.`,
        body: S`$$S = \begin{pmatrix}2 & 0\\ 0 & 1\end{pmatrix}, \quad R = \begin{pmatrix}0 & -1\\ 1 & 0\end{pmatrix}$$ $S$ doubles widths. Then $R$ turns a quarter turn counterclockwise. The picture shows the plane after $S$ alone.`,
        question: S`Turn the two arrows in your head. What are the columns of $RS$?`,
        figure: { widget: 'linear.matrix-grid', params: { a: 2, b: 0, c: 0, d: 1, showMatrix: false, firstName: 'S\\mathbf{e}_1', secondName: 'S\\mathbf{e}_2' }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'slots',
          template: S`first column ${'{0}'}, second column ${'{1}'}`,
          tiles: ['(0, 2)', '(-1, 0)', '(0, 1)', '(-2, 0)'],
          solution: ['(0, 2)', '(-1, 0)'],
          feedback: {
            '0:(0, 1)': S`That is the turn alone. First $S$ sends $\mathbf e_1$ to $(2,0)$. Now turn that arrow.`,
            '1:(-2, 0)': S`That is $\mathbf e_2$ doubled first. $S$ leaves $\mathbf e_2$ alone, so only the turn acts.`
          }
        },
        hint: S`Send each basis arrow through $S$, then through $R$.`,
        reveal: S`$\mathbf e_1 \to (2,0) \to (0,2)$ and $\mathbf e_2 \to (0,1) \to (-1,0)$.`
      },
      {
        type: 'predict', id: 'order',
        title: 'Swap the order',
        say: S`Swap the order, so the turn R acts first and the stretch S second. The picture shows the plane already turned. Where will the image of e one be after S doubles the widths?`,
        sayWhy: S`It finishes at zero, one. When the stretch came first and the turn second, the same basis arrow ended at zero, two. The second map acts on whatever the first one produced, so the order matters.`,
        body: S`Now turn first and stretch second. The picture shows the plane after the turn $R$. Next, $S$ doubles every width.`,
        question: S`Where will the image of $\mathbf e_1$ finish?`,
        figure: { widget: 'linear.matrix-grid', params: { a: 0, b: -1, c: 1, d: 0, showMatrix: false, firstName: '\\text{from }\\mathbf{e}_1', secondName: '\\text{from }\\mathbf{e}_2' }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$(0,1)$`, correct: true, feedback: S`The turn sends $\mathbf e_1$ to $(0,1)$. The stretch only changes widths, so it stays.`, say: S`The turn points e one straight up, and a stretch of widths leaves an upright arrow alone.` },
            { text: S`$(0,2)$`, feedback: S`That is the old order. Here the stretch acts after the arrow already points up.` },
            { text: S`$(2,0)$`, feedback: S`The turn still happens. After it, the arrow points up and has no width to double.` }
          ]
        },
        then: { set: { a: 0, b: -2, c: 1, d: 0 }, animate: 'glide' },
        reveal: S`$SR\,\mathbf e_1 = (0,1)$, while $RS\,\mathbf e_1 = (0,2)$. Order matters because the second map acts on what the first one produced.`
      },
      {
        type: 'check', id: 'mixer',
        title: 'Size a mixing desk',
        say: S`A mixing desk takes two microphone signals and drives three speakers. Each speaker level is a weighted sum of the two signals. What shape is the matrix that does this?`,
        sayWhy: S`It has three rows and two columns. There is one column for each input and one row for each output.`,
        body: S`A desk takes $2$ microphone signals and drives $3$ speakers. Each speaker level is a weighted sum of the two signals.`,
        question: 'What shape is the matrix that does this?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$3 \times 2$: three rows, two columns`, correct: true, feedback: S`One column per input tells where that input goes. Each column has three entries.` },
            { text: S`$2 \times 3$: two rows, three columns`, feedback: S`That matrix takes three numbers in. Count columns by inputs, rows by outputs.` },
            { text: S`$3 \times 3$`, feedback: S`A square matrix needs equal numbers of inputs and outputs.` }
          ]
        },
        reveal: S`The rule $\text{matrix shape} = \text{outputs} \times \text{inputs}$ follows from columns: one per basis input.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Test the extremes',
        say: S`Columns e one and e two give the identity matrix, and two zero columns send the whole plane to the origin. If the arrows lie on one line and are not both zero, the grid folds flat onto that line. A product A B exists only when A has as many columns as B has rows. How many columns does a two by three matrix times a three by four matrix have?`,
        sayWhy: S`It has four columns. The product takes in four numbers and puts out two, so its shape is two by four.`,
        tests: [
          { name: 'Do nothing', result: S`Columns $\mathbf e_1, \mathbf e_2$ give the identity matrix $I$.` },
          { name: 'Both arrows zero', result: 'The zero matrix sends the whole plane to the origin.' },
          { name: 'Arrows on one line', result: 'Unless both are zero, the grid folds flat onto that line, and different points collide.' },
          { name: 'Shape of a product', result: S`$AB$ exists only when the number of columns of $A$ equals the number of rows of $B$.` }
        ],
        question: S`How many columns does the product of a $2 \times 3$ matrix and a $3 \times 4$ matrix have?`,
        answer: {
          kind: 'number', accept: [4], tolerance: 0, verify: () => [[2, 3], [3, 4]].pop().pop(),
          feedback: { 2: 'Two is the number of rows.', 3: 'The two threes are the inner size, which the product uses up.' }
        },
        reveal: S`The product takes $4$ inputs and returns $2$ outputs, so it is $2 \times 4$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        say: S`Once you know where the two basis arrows land, you can write the matrix and find where any point goes, even through a second map.`,
        points: [
          'Read the columns of a matrix as the landing spots of the basis arrows.',
          'Find the image of any point from those two landing spots.',
          'Compose two maps column by column, and keep the order straight.'
        ]
      }
    ]
  });

  register('solving-linear-systems', {
    objective: 'Solve a linear system by row operations and say how many solutions it has.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'cross',
        title: 'Move the point',
        body: S`Drag the point $(x, y)$. In “Rows: two lines”, each line is one equation. In “Columns: one path”, you walk $x$ copies of one arrow and $y$ copies of another, toward a ring.`,
        figure: { widget: 'linear.row-picture', params: { x: 1, y: 2 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'solve' }, prompt: 'Make both equations hold.' },
        reveal: S`At $(2,1)$ the lines cross, and $2$ copies of one column plus $1$ of the other land in the ring. These are one fact seen twice.`
      },
      {
        type: 'predict', id: 'parallel',
        title: 'Change one equation',
        body: S`The picture still shows $2x - y = 3$ and $x + 2y = 4$. The second equation is about to become $-2x + y = 1$.`,
        question: 'How many points will satisfy both?',
        figure: { widget: 'linear.row-picture', params: { system: 'one' }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'None', correct: true, feedback: S`The first says $y = 2x - 3$ and the second $y = 2x + 1$. The lines never meet.` },
            { text: 'Exactly one, far away', feedback: S`Both lines have slope $2$. Lines with equal slopes and different heights never meet.` },
            { text: 'Infinitely many', feedback: S`That needs the same line twice. These lines have different heights: $-3$ and $1$.` }
          ]
        },
        then: { set: { system: 'none' } },
        reveal: S`In “Columns: one path”, both arrows now lie on one line and the ring is off it. No walk can get there.`
      },
      {
        type: 'idea', id: 'three-cases',
        title: 'Three possible endings',
        body: S`<p>Two lines can cross once, never meet, or coincide. A linear system of any size has one solution, none, or infinitely many.</p><p>Try the three choices. Then look for a second solution in the last one.</p>`,
        figure: { widget: 'linear.row-picture', params: { system: 'many', x: 2, y: 1 }, controls: ['system'] }
      },
      {
        type: 'discover', id: 'eliminate',
        title: 'Turn a line flat',
        body: S`Row 1 is $x + y = 3$ and row 2 starts as $3x - y = 5$. The slider adds $k$ copies of row 1 to row 2.`,
        figure: { widget: 'linear.elimination', controls: ['k'] },
        answer: { kind: 'manipulate', goal: { named: 'eliminate' }, prompt: S`Remove $x$ from row 2.` },
        reveal: S`With $k = -3$, the second row reads $-4y = -4$, so $y = 1$. Then $x + 1 = 3$ gives $x = 2$.`
      },
      {
        type: 'predict', id: 'fixed-point',
        title: 'Try another multiple',
        body: S`The slider is about to jump to $k = 2$, adding two copies of row 1 to row 2.`,
        question: 'What happens to the crossing point?',
        figure: { widget: 'linear.elimination', params: { k: -3 }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays where it is', correct: true, feedback: S`The point satisfies both old rows, so it satisfies their sum.` },
            { text: 'It moves along row 1', feedback: S`The new row 2 is true at $(2,1)$: $5(2) + 1(1) = 11 = 5 + 2(3)$.` },
            { text: 'It moves along row 2', feedback: S`Row 2 turns, but it turns about $(2,1)$, the point where both sides of each row already agree.` }
          ]
        },
        then: { set: { k: 2 }, animate: 'glide' },
        reveal: S`The second line swings around the crossing. Row operations change the lines and keep the answer.`
      },
      {
        type: 'define', id: 'row-ops',
        title: 'Elementary row operations',
        term: 'Elementary row operation',
        statement: 'Swap two equations, multiply one by a nonzero number, or add a multiple of one equation to another. Each keeps the set of solutions.',
        hypotheses: ['The multiplier for scaling is not zero.', 'The multiple added comes from a different equation.', 'Each operation acts on the whole equation, both sides.']
      },
      {
        type: 'counterexample', id: 'by-zero',
        title: 'Multiply by zero',
        claim: 'Multiplying an equation by any number keeps the solutions.',
        body: S`Take $x + y = 3$ and $3x - y = 5$. Multiply the second equation by $0$. It becomes $0 = 0$, which every point satisfies.`,
        question: 'Which point solves the new system but not the old one?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$(0,3)$`, correct: true, feedback: S`$0 + 3 = 3$, so only the first equation is left to satisfy. The old second equation gives $-3$, not $5$.` },
            { text: S`$(2,1)$`, feedback: S`$(2,1)$ solves both systems.` },
            { text: S`$(1,1)$`, feedback: S`$1 + 1 = 2$, so it fails the first equation in both systems.` }
          ]
        },
        drops: 'The multiplier must not be zero. Scaling by zero throws an equation away, and you cannot undo it.',
        reveal: S`The whole line $x + y = 3$ now counts as a solution, although the old system had one point.`
      },
      {
        type: 'derive', id: 'reversible',
        title: 'Why nothing is lost',
        body: S`Write two equations as $E_1$ and $E_2$. Replace $E_2$ by $E_2 + kE_1$. Slide $k$ away and then back to $0$.`,
        figure: { widget: 'linear.elimination', params: { k: 0 }, controls: ['k'], readout: false },
        steps: [
          { text: S`A solution of $E_1$ and $E_2$ solves $E_2 + kE_1$.`, why: 'Adding equal quantities to equal quantities keeps equality.' },
          { ask: 'Can you get the old system back?', text: S`Yes. Subtract $k E_1$ from the new second equation.`, why: S`$E_1$ is still there, unchanged.` },
          { text: 'So a solution of the new system solves the old one.', why: 'The reverse step is the same kind of operation.' },
          { text: 'Both systems have the same solutions.', why: 'Each set of solutions sits inside the other.' }
        ]
      },
      {
        type: 'check', id: 'staircase',
        title: 'Run elimination',
        body: S`Solve $x - y + z = 4$, $2x - y + 3z = 11$, and $x + y + 4z = 12$.`,
        question: 'Put the steps in order.',
        answer: {
          kind: 'order',
          items: [
            S`Clear $x$ from equations 2 and 3: $y + z = 3$ and $2y + 3z = 8$.`,
            S`Subtract twice $y + z = 3$ from $2y + 3z = 8$: $z = 2$.`,
            S`Put $z = 2$ into $y + z = 3$: $y = 1$.`,
            S`Put $y$ and $z$ into equation 1: $x = 3$.`
          ],
          feedback: {
            0: S`Start by using equation 1 to remove $x$ from the others.`,
            1: S`Two equations in $y$ and $z$ remain. Remove $y$ before you solve for anything.`,
            2: S`$z$ is known now. Use it in the equation that has only $y$ and $z$.`
          }
        },
        reveal: S`Elimination builds a staircase with one fewer unknown on each step. Back-substitution climbs it. Check: $3 + 1 + 8 = 12$.`
      },
      {
        type: 'check', id: 'free',
        title: 'Write a whole line',
        body: S`Elimination leaves $x - 3y = 2$ and $z = 4$. No equation starts with $y$, so $y$ is free: set $y = t$.`,
        question: 'Complete the general solution.',
        answer: {
          kind: 'slots',
          template: S`$(x, y, z) = (2 +$ ${'{0}'} $t,\ t,$ ${'{1}'}$)$`,
          tiles: ['3', '-3', '4', '2'],
          solution: ['3', '4'],
          feedback: {
            '0:-3': S`Move $-3t$ to the other side of $x - 3t = 2$. Its sign changes.`,
            '1:2': S`$2$ is the right side of the first equation. The value of $z$ comes from the second.`
          }
        },
        reveal: S`$x = 2 + 3t$ and $z = 4$ for every $t$. One free variable gives a line of solutions.`
      },
      {
        type: 'limits', id: 'nearly-parallel',
        title: 'Nearly parallel lines',
        body: S`The system $x + y = 2$, $x + 1.01y = 2.01$ has solution $(1,1)$. Now the second right side becomes $2.02$.`,
        question: S`By how much does $y$ change?`,
        tests: [
          { name: 'Lines at a right angle', result: S`With coefficients near $1$, a small change in the data moves the crossing by a similar small amount.` },
          { name: 'Lines exactly parallel', result: 'The crossing is gone. There is no solution, or a whole line of them.' }
        ],
        answer: { kind: 'estimate', min: 0, max: 3, step: 0.05, value: 1, tolerance: 0.1, verify: () => (2.02 - 2) / 0.01 - (2.01 - 2) / 0.01 },
        reveal: S`Subtracting gives $0.01y = 0.02$, so $y = 2$, up from $1$. A change of $0.01$ in the data moved the answer by $1$. Nearly parallel lines make solutions sensitive.`
      },
      {
        type: 'check', id: 'propane',
        title: 'Balance a flame',
        body: S`Burning propane: $a\,\mathrm{C_3H_8} + b\,\mathrm{O_2} \to c\,\mathrm{CO_2} + d\,\mathrm{H_2O}$. Atoms of C, H, and O must match on both sides.`,
        question: S`With $a = 1$, what is $b$?`,
        answer: {
          kind: 'number', accept: [5], tolerance: 0, verify: () => (2 * 3 + 8 / 2) / 2,
          feedback: {
            10: S`That counts oxygen atoms. Each $\mathrm{O_2}$ holds two.`,
            3: S`$3$ is the number of $\mathrm{CO_2}$. Water needs oxygen too.`,
            7: S`Hydrogen gives $2d = 8$, so $d = 4$ water molecules, not $8$.`
          }
        },
        hint: S`Find $c$ from carbon and $d$ from hydrogen first.`,
        reveal: S`$c = 3$, $d = 4$, and $2b = 2(3) + 4 = 10$. Four unknowns and three equations leave one free: you chose the size of the batch with $a = 1$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'See a system as crossing lines and as a walk with columns.',
          'Eliminate with operations you can undo.',
          'Read one, none, or infinitely many solutions from the reduced rows.'
        ]
      }
    ]
  });

  register('subspaces-rank-nullity', {
    objective: 'Find what a matrix destroys and what it can reach, and show why their dimensions add up.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'vanish',
        title: 'Make an input vanish',
        body: S`“Inputs” holds an arrow $\mathbf x$, and “Outputs” shows where a matrix $A$ sends it. Drag $\mathbf x$ and watch $A\mathbf x$.`,
        figure: { widget: 'linear.null-image', params: { words: false }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'kernel' }, prompt: 'Send a nonzero input to zero.' },
        reveal: S`Every input along the line through $(1,-1)$ lands on the origin. The map cannot tell those inputs apart from $\mathbf 0$.`
      },
      {
        type: 'predict', id: 'slide-along',
        title: 'Slide along the line',
        body: S`Now $\mathbf x$ will move from $(0.5, 1)$ to $(2, -0.5)$, a step of $(1.5, -1.5)$.`,
        question: S`What will $A\mathbf x$ do?`,
        figure: { widget: 'linear.null-image', params: { px: 0.5, py: 1, words: false }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Stay exactly where it is', correct: true, feedback: S`The step lies in the direction $A$ sends to zero, so it adds nothing to the output.` },
            { text: 'Move along the teal line', feedback: S`That happens for steps outside the lost direction. This step is a multiple of $(1,-1)$.` },
            { text: 'Move off the teal line', feedback: S`Every output of this map lies on one line, whatever the input.` }
          ]
        },
        then: { set: { px: 2, py: -0.5 }, animate: 'glide' },
        reveal: S`$A(\mathbf x + \mathbf z) = A\mathbf x + A\mathbf z = A\mathbf x$ whenever $A\mathbf z = \mathbf 0$.`
      },
      {
        type: 'idea', id: 'two-spaces',
        title: 'Lost and reached',
        body: S`<p>The inputs sent to $\mathbf 0$ form the <strong>null space</strong> (or kernel). The outputs $A$ can produce form the <strong>column space</strong> (or image).</p><p>The <strong>rank</strong> counts the independent directions among the outputs, and the <strong>nullity</strong> counts those that are lost. Change the rank and watch.</p>`,
        figure: { widget: 'linear.null-image', params: { ring: false }, controls: ['rank'] }
      },
      {
        type: 'check', id: 'twins',
        title: 'Find a twin input',
        body: S`The rank $1$ map you just used gives the same output to two inputs exactly when their difference is a multiple of $(1,-1)$.`,
        question: S`Which input has the same output as $(2,0)$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$(1,1)$`, correct: true, feedback: S`$(1,1) - (2,0) = (-1,1)$, a multiple of $(1,-1)$.` },
            { text: S`$(2,1)$`, feedback: S`The difference $(0,1)$ is not a multiple of $(1,-1)$. It changes the output.` },
            { text: S`$(3,1)$`, feedback: S`The difference $(1,1)$ has both signs equal. The lost direction has opposite signs.` },
            { text: S`$(4,0)$`, feedback: S`Doubling an input doubles its output, and the output of $(2,0)$ is not zero.` }
          ]
        },
        reveal: S`All inputs with $x + y = 2$ form a line parallel to the null space. They share one output.`
      },
      {
        type: 'define', id: 'subspace',
        title: 'Subspace',
        term: 'Subspace',
        symbol: S`$a\mathbf u + b\mathbf v \in V$`,
        statement: S`A subset $V$ of $\mathbb R^n$ is a subspace when it is closed under adding and scaling. Its dimension is the number of vectors in a basis: an independent list that spans it.`,
        hypotheses: [S`$V$ contains the zero vector.`, S`The sum of two members of $V$ lies in $V$.`, S`Every real multiple of a member lies in $V$.`]
      },
      {
        type: 'counterexample', id: 'quadrant',
        title: 'Keep to one quadrant',
        claim: 'A set that contains zero and is closed under sums is a subspace.',
        body: S`Take the first quadrant: all $(x,y)$ with $x \ge 0$ and $y \ge 0$. It holds $(0,0)$, and sums stay inside.`,
        question: S`Which multiple of $(2,3)$ leaves the set?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$-1$ times`, correct: true, feedback: S`$(-2,-3)$ lies in the opposite quadrant.` },
            { text: S`$5$ times`, feedback: S`$(10,15)$ still has two nonnegative entries.` },
            { text: S`$0$ times`, feedback: S`$(0,0)$ belongs to the quadrant.` }
          ]
        },
        drops: 'Every real multiple must stay inside, including negative ones.',
        reveal: S`A quadrant is only a corner of the plane. A subspace that holds a nonzero arrow holds the whole line along it.`
      },
      {
        type: 'derive', id: 'kernel-proof',
        title: 'Why the null space qualifies',
        body: S`Check the three conditions for the set of all $\mathbf x$ with $A\mathbf x = \mathbf 0$.`,
        steps: [
          { tex: S`A\mathbf 0 = \mathbf 0`, why: 'So zero belongs.' },
          { ask: S`If $A\mathbf u = A\mathbf v = \mathbf 0$, what is $A(\mathbf u + \mathbf v)$?`, tex: S`A(\mathbf u + \mathbf v) = A\mathbf u + A\mathbf v = \mathbf 0`, why: 'Matrices distribute over sums.' },
          { tex: S`A(c\,\mathbf u) = c\,A\mathbf u = \mathbf 0`, why: 'Scalars pass through the matrix.' },
          { text: 'The null space is a subspace of the input space.', why: 'All three conditions hold.' }
        ]
      },
      {
        type: 'discover', id: 'lose-a-plane',
        title: 'Lose a whole plane',
        body: S`This matrix acts on space. Its outputs fill a plane, and every input on the dashed line goes to the origin. Try the other matrices.`,
        figure: { widget: 'lab.subspaces', params: { preset: 'two', target: false }, controls: ['preset'] },
        answer: { kind: 'manipulate', goal: { named: 'line' }, prompt: 'Make the null space a plane.' },
        reveal: S`Losing a plane leaves only a line of outputs. Compare the three matrices: outputs plus lost inputs give $1 + 2$, $2 + 1$, and $3 + 0$ dimensions. The total is always $3$, the dimension of the input space.`
      },
      {
        type: 'idea', id: 'rank-nullity',
        title: 'Count the directions',
        body: S`<p>Call the dimension of the column space the <strong>rank</strong> and that of the null space the <strong>nullity</strong>. For an $m \times n$ matrix,</p><p>$$\text{rank} + \text{nullity} = n.$$</p><p>Row reduce $A$. A column that holds the first nonzero entry of a row is a <strong>pivot</strong> column, and it adds one to the rank. Every other column adds one direction to the null space.</p>`,
        figure: { widget: 'linear.null-image', params: { rank: 2, ring: false }, controls: ['rank'] }
      },
      {
        type: 'check', id: 'budget',
        title: 'Split the budget',
        question: S`A $5 \times 8$ matrix has rank $3$. Complete $\text{rank} + \text{nullity} = n$.`,
        answer: {
          kind: 'slots',
          template: S`$3 +$ ${'{0}'} $=$ ${'{1}'}`,
          tiles: ['5', '8', '2', '3'],
          solution: ['5', '8'],
          feedback: {
            '0:2': S`$2 = 5 - 3$ counts rows left without pivots. The nullity counts inputs.`,
            '1:5': S`The total is the number of columns, which is the input size. $5$ is the number of rows.`,
            '1:3': S`The total counts every input direction, lost or kept.`
          }
        },
        hint: 'The total is the size of the input.',
        reveal: S`$3 + 5 = 8$. Five independent input directions vanish.`
      },
      {
        type: 'check', id: 'basis-steps',
        title: 'Build a basis',
        question: 'Put the steps for a basis of the column space in order.',
        answer: {
          kind: 'order',
          items: [
            'Row reduce a copy of the matrix.',
            'Mark which columns hold pivots.',
            'Take those same columns from the original matrix.',
            'Count the columns you took. That is the rank.'
          ],
          feedback: {
            0: 'Pivots are only visible after elimination.',
            1: 'Note where the pivots are before you pick any column.',
            2: 'Return to the original: row operations change the column space.'
          }
        },
        reveal: S`Row operations keep the relations between columns, and they move the columns themselves. So the reduced form tells you which columns to take, and the original supplies them.`
      },
      {
        type: 'check', id: 'pendulum',
        title: 'Weigh a pendulum',
        body: S`At a fixed swing angle, a pendulum's period $t$ may depend on length $\ell$, gravity $g$, and mass $m$. Give each of the four a column: its unit's powers of mass, length, and time. That $3 \times 4$ matrix has rank $3$.`,
        question: S`How many independent products of powers of $t$, $\ell$, $g$, and $m$ have no unit?`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0, verify: () => 4 - 3,
          feedback: {
            0: S`The matrix has $4$ columns, one per quantity. Rank $3$ leaves one direction over.`,
            3: S`$3$ is the rank. The products without a unit live in the null space.`,
            4: 'Four is the number of quantities. Subtract the rank.'
          }
        },
        hint: 'List the four exponents of a product as a vector. The product has no unit when the matrix sends that vector to zero.',
        reveal: S`Nullity is $4 - 3 = 1$. The combination is $g t^2 / \ell$, and mass cannot appear. So $t = C\sqrt{\ell / g}$ for a constant $C$ that units cannot fix.`
      },
      {
        type: 'limits', id: 'extremes',
        title: 'Test the extremes',
        tests: [
          { name: 'Zero matrix', result: S`Rank $0$: every input is lost.` },
          { name: 'Invertible square matrix', result: 'Nullity 0: different inputs give different outputs.' },
          { name: 'More columns than rows', result: 'The null space is never just zero.' }
        ],
        question: S`What is the smallest possible nullity of a $3 \times 5$ matrix?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0, verify: () => 5 - Math.min(3, 5),
          feedback: { 0: S`Three rows allow at most rank $3$, so two of five input directions must vanish.`, 3: S`$3$ is the largest possible rank. Subtract it from the number of columns.` }
        },
        reveal: S`The rank is at most $3$, so the nullity is at least $5 - 3 = 2$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find the inputs a matrix sends to zero and the outputs it can reach.',
          'Test a set for being a subspace.',
          'Use rank plus nullity equals the number of columns.'
        ]
      }
    ]
  });

  register('determinants-volume', {
    objective: 'Read a determinant as a signed scale factor for area and volume, and compute it safely.',
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'double-area',
        title: 'Double the square',
        say: S`The purple shape is what the unit square has become, and that square started with area one. Drag the arrow tips until the shape has area two, without turning it over.`,
        sayWhy: S`A long rectangle and a slanted parallelogram both work, because only the area counts. The determinant is the number that records it, two in this case.`,
        body: S`The purple shape is the image of the unit square. Its area starts at $1$. Drag the arrow tips.`,
        figure: { widget: 'linear.matrix-grid', params: { a: 1, b: 0, c: 0, d: 1 }, controls: [] },
        answer: {
          kind: 'manipulate', prompt: 'Give the purple shape area 2 without flipping it.',
          goal: { named: 'area-two' }
        },
        reveal: S`Many shapes work: a long rectangle or a slanted parallelogram. The readout calls their area the determinant.`
      },
      {
        type: 'predict', id: 'shear',
        title: 'Push the top over',
        say: S`This rectangle is two wide and one tall. Its top edge is about to slide two units to the right, while the bottom edge stays put. What happens to the area?`,
        sayWhy: S`The area stays two. This move is a shear, which slides layers past each other like cards in a deck. Every layer keeps its length, and the height is still one.`,
        body: S`This rectangle is $2$ wide and $1$ tall. The top edge is about to slide $2$ units to the right.`,
        question: 'What happens to the area?',
        figure: { widget: 'linear.matrix-grid', params: { a: 2, b: 0, c: 0, d: 1 }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays 2', correct: true, feedback: S`The base and the height do not change, so the area cannot.` },
            { text: 'It grows, since the sides get longer', feedback: S`The slanted side is longer, yet the height stays $1$. Area is base times height.` },
            { text: 'It shrinks, since the shape gets thinner', feedback: S`The shape looks thinner across the slant, but that thinner width pairs with a longer side.` }
          ]
        },
        then: { set: { b: 2 }, animate: 'glide' },
        reveal: S`A shear slides layers past each other like a deck of cards. Every layer keeps its length.`
      },
      {
        type: 'idea', id: 'factor',
        title: 'One factor for all shapes',
        say: S`Look at the small grid squares. A linear map treats every one of them the same way, so it multiplies every area in the plane by one common factor. That factor is the absolute value of the determinant. With a and b in the top row and c and d below, the determinant is a d minus b c.`,
        body: S`<p>A linear map multiplies <em>every</em> area in the plane by the same number, because it copies each small grid square the same way. That number is $|\det A|$.</p><p>For $A = \begin{pmatrix} a & b\\ c & d\end{pmatrix}$, $\det A = ad - bc$.</p>`,
        figure: { widget: 'linear.matrix-grid', params: { a: 2, b: 2, c: 0, d: 1 }, controls: [] }
      },
      {
        type: 'check', id: 'sides',
        title: 'Measure a field',
        say: S`Two sides of a parallelogram field are the arrows five, one and two, three. Each unit is a hundred meters, and a hectare is a square a hundred meters on a side. How many hectares does the field cover?`,
        sayWhy: S`The field covers thirteen hectares. Put the two sides into the columns of a matrix, and its determinant is five times three minus two times one.`,
        body: S`Two sides of a parallelogram field are the arrows $(5,1)$ and $(2,3)$, in units of $100$ meters. A hectare is a square with sides of $100$ meters.`,
        question: 'What is the area of the field in hectares?',
        answer: {
          kind: 'number', accept: [13], tolerance: 0, verify: () => 5 * 3 - 2 * 1,
          feedback: {
            17: S`You added. The second product is subtracted: $15 - 2$.`,
            15: S`$5 \times 3$ is the box for a rectangle. Take away the slant term $2 \times 1$.`,
            7: S`That is $5 \cdot 2 - 1 \cdot 3$. Pair each first entry with the other side's second entry: $5 \cdot 3$ and $2 \cdot 1$.`
          }
        },
        hint: S`Put the two arrows into the columns of a matrix.`,
        reveal: S`$\det\begin{pmatrix}5 & 2\\1 & 3\end{pmatrix} = 15 - 2 = 13$.`
      },
      {
        type: 'check', id: 'mirror',
        title: 'Turn the letter over',
        say: S`A map can keep every area and still turn the plane over, the way a mirror does. Make the letter F read backward, and watch the sign of the determinant as you do it.`,
        sayWhy: S`The determinant turns negative, and that minus sign records that the plane has changed its handedness.`,
        body: S`A map can keep every area and still turn the plane over, as a mirror does. Watch the sign of the determinant.`,
        figure: { widget: 'linear.matrix-grid', params: { a: 1, b: 0, c: 0, d: 1 }, controls: [] },
        answer: {
          kind: 'manipulate', prompt: 'Make the letter F read backward.',
          goal: { named: 'flip' }
        },
        reveal: S`The determinant turns negative. Its size measures area, and its sign records whether the plane kept its handedness.`
      },
      {
        type: 'discover', id: 'flat-cube',
        title: 'Flatten a cube',
        say: S`In space, the determinant tells you how volume scales. Choose a map that squeezes this cube down to zero volume.`,
        sayWhy: S`A projection does it, by squashing space onto a plane, where many different points land together. The determinant is then zero.`,
        body: S`In space the determinant scales volume. Choose a map that squeezes this cube to zero volume.`,
        figure: { widget: 'lab.linear-map', controls: ['preset', 't'] },
        answer: { kind: 'manipulate', goal: { named: 'flatten' }, prompt: 'Make the volume zero.' },
        reveal: S`A projection squashes space onto a plane. Volume $0$ means $\det A = 0$, and the flattening cannot be undone.`
      },
      {
        type: 'define', id: 'det',
        title: 'The determinant',
        say: S`For a square matrix, the determinant is the signed volume of the box that its columns span. No other function of the columns is linear in each one separately, flips its sign when two are swapped, and gives the identity the value one.`,
        term: 'Determinant',
        symbol: S`$\det A$`,
        statement: S`The determinant is the signed volume of the box spanned by the columns. For square matrices, it is the only function of the columns that obeys the last three conditions below.`,
        hypotheses: ['The matrix is square.', 'It is linear in each column separately.', 'Swapping two columns flips its sign.', S`$\det I = 1$.`]
      },
      {
        type: 'derive', id: 'ad-bc',
        title: S`Where $ad - bc$ comes from`,
        say: S`In two dimensions, the rules for determinants are enough to produce the whole formula. The first column is a times e one plus c times e two, and the second is b times e one plus d times e two.`,
        body: S`Write the columns as $a\mathbf e_1 + c\mathbf e_2$ and $b\mathbf e_1 + d\mathbf e_2$.`,
        steps: [
          { say: S`Expand the determinant one column at a time, which linearity in each column allows.`, text: 'Expand the determinant, one column at a time.', why: 'It is linear in each column.' },
          { say: S`That gives four terms, one for each way of picking a basis arrow from each column. D of u and v stands for the determinant with columns u and v.`, tex: S`ab\,D(\mathbf e_1,\mathbf e_1) + ad\,D(\mathbf e_1,\mathbf e_2) + cb\,D(\mathbf e_2,\mathbf e_1) + cd\,D(\mathbf e_2,\mathbf e_2)`, why: S`Here $D(\mathbf u,\mathbf v)$ is the determinant with columns $\mathbf u$ and $\mathbf v$.` },
          { say: S`A term with two equal columns must be zero. Swapping those columns changes nothing, yet it has to flip the sign.`, ask: 'What is a determinant with two equal columns?', tex: S`D(\mathbf e_1,\mathbf e_1) = D(\mathbf e_2,\mathbf e_2) = 0`, why: 'Swapping them changes nothing but must flip the sign.' },
          { say: S`Only the two mixed terms survive. D is one when e one comes first, and negative one when the columns are swapped, so the total is a d minus b c.`, tex: S`ad - bc`, why: S`$D(\mathbf e_1,\mathbf e_2) = 1$ and $D(\mathbf e_2,\mathbf e_1) = -1$.` }
        ]
      },
      {
        type: 'check', id: 'eliminate',
        title: 'Eliminate, then multiply',
        say: S`Take the matrix with top row two, one and bottom row four, five, and subtract twice the first row from the second. That is a shear, so the determinant stays the same. The first nonzero entry left in each row is its pivot. Which two pivots multiply to give the determinant?`,
        sayWhy: S`The pivots are two and three, so the determinant is six. The second row has become zero, three, which makes the matrix triangular. Two times five minus one times four gives six as well.`,
        body: S`Subtract twice row 1 of $\begin{pmatrix}2 & 1\\4 & 5\end{pmatrix}$ from row 2. That is a shear, so the determinant stays. The first nonzero entry left in each row is its pivot.`,
        question: 'Write the determinant as a product of the pivots.',
        answer: {
          kind: 'slots',
          template: S`$\det =$ ${'{0}'} $\cdot$ ${'{1}'}`,
          tiles: ['2', '3', '5', '4'],
          solution: ['2', '3'],
          also: [['3', '2']],
          feedback: {
            '1:5': S`Row 2 changes: $5 - 2 \cdot 1 = 3$.`,
            '0:4': S`The $4$ is cleared to $0$ by the subtraction.`,
            '1:4': S`The $4$ is cleared to $0$ by the subtraction.`,
            '0:5': S`The first pivot sits top left. The second is $5 - 2 \cdot 1$.`
          }
        },
        reveal: S`The result is triangular with diagonal $2, 3$, so $\det = 6$. Check: $2 \cdot 5 - 1 \cdot 4 = 6$.`
      },
      {
        type: 'counterexample', id: 'scaling',
        title: 'Double every entry',
        say: S`Does doubling a matrix double its determinant? This one has determinant one point five. Drag both arrow tips out to twice their length, which doubles every entry, and watch what happens.`,
        sayWhy: S`The determinant goes from one point five to six, four times as much, since each of the two columns doubles the area once. An n by n matrix picks up a factor of two from every column, two to the n altogether.`,
        claim: S`Doubling a matrix doubles its determinant.`,
        body: S`This matrix has determinant $1.5$. Doubling every entry doubles both columns.`,
        figure: { widget: 'linear.matrix-grid', params: { a: 1.5, b: 0.5, c: 0, d: 1 }, controls: [] },
        answer: {
          kind: 'manipulate', prompt: 'Drag both arrow tips to twice their length and watch the determinant.',
          goal: { all: [{ state: 'a', near: 3, tolerance: 0.02 }, { state: 'c', near: 0, tolerance: 0.02 }, { state: 'b', near: 1, tolerance: 0.02 }, { state: 'd', near: 2, tolerance: 0.02 }] }
        },
        drops: 'The determinant is linear in one column at a time. Doubling every column doubles it once per column.',
        reveal: S`The determinant went from $1.5$ to $6$. Each column doubles the area once, so $\det(2A) = 2^2 \det A$. For an $n \times n$ matrix the factor is $2^n$.`
      },
      {
        type: 'check', id: 'photo',
        title: 'Stretch a photo',
        say: S`An editor makes a photo one point five times as wide, then shears it, and then multiplies its height by zero point eight. A logo on the photo covered forty square centimeters. How large is the logo now?`,
        sayWhy: S`The logo now covers forty-eight square centimeters. The determinants multiply, with a factor of one for the shear, so the total factor is one point two.`,
        body: S`An editor multiplies a photo's width by $1.5$, then shears it, then multiplies its height by $0.8$. A logo covered $40$ cm².`,
        question: 'How large is the logo now?',
        answer: { kind: 'estimate', min: 0, max: 150, step: 1, value: 48, tolerance: 3, unit: 'cm²', verify: () => 40 * 1.5 * 1 * 0.8 },
        reveal: S`Determinants multiply: $1.5 \times 1 \times 0.8 = 1.2$. The area is $48$ cm². The shear changes the shape only.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        say: S`Two equal columns make a flat box, so the determinant is zero. Whenever that happens there is no inverse, because different inputs share an output. A tiny determinant need not mean trouble, since zero point zero zero one times the identity is as easy to invert as the identity.`,
        tests: [
          { name: 'Two equal columns', result: S`The box is flat, so $\det = 0$.` },
          { name: 'Swap two columns', result: 'The size stays and the sign flips.' },
          { name: 'Zero determinant', result: 'No inverse exists, because different inputs share an output.' },
          { name: 'Tiny determinant', result: S`It need not mean trouble: $0.001 I$ is as easy to invert as $I$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        say: S`When you meet a matrix, its determinant tells you how much it scales area or volume, and the sign tells you whether orientation flipped. For a small matrix you can compute it, using shears to clear entries first.`,
        points: [
          'Read a determinant as an area or volume factor with a sign.',
          'Compute it for small matrices and after shears.',
          'Say that zero means the map cannot be undone.'
        ]
      }
    ]
  });

  register('orthogonality-least-squares', {
    objective: 'Fit data that no line passes through, using a right angle to find the best answer.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'fit',
        title: 'Fit a line by hand',
        body: S`Two measurements: $2$ at $x = 1$ and $1$ at $x = 2$. The line $y = mx$ cannot pass through both. Slide $m$. The shaded squares add up to the squared error.`,
        figure: { widget: 'linear.least-squares', controls: ['m'] },
        answer: { kind: 'manipulate', goal: { named: 'right-angle' }, prompt: 'Make the squared error as small as you can.' },
        reveal: S`At $m = 0.8$ the squared error is $1.8$, the smallest possible. Now look at “Data as one arrow”. The two misses form one arrow $\mathbf r$, and it meets the line of possible fits at exactly $90^\circ$.`
      },
      {
        type: 'predict', id: 'new-data',
        title: 'Change the data',
        body: S`The measurements are now $1$ at $x = 1$ and $3$ at $x = 2$. The line still has the old slope, $0.8$.`,
        question: 'Which slope fits best now?',
        figure: { widget: 'linear.least-squares', params: { y1: 1, y2: 3, m: 0.8 }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$1.4$`, correct: true, feedback: S`$\frac{(1,2)\cdot(1,3)}{(1,2)\cdot(1,2)} = \frac{7}{5}$. The point farther out counts more.` },
            { text: S`$1.25$`, feedback: S`That averages the two slopes $1$ and $1.5$. A point at larger $x$ pulls harder on a line through the origin.` },
            { text: S`$1.5$`, feedback: S`That passes through the second point exactly and leaves all the error on the first.` }
          ]
        },
        then: { set: { m: 1.4 }, animate: 'glide' },
        reveal: S`The best fit balances the two misses, weighted by how much $m$ moves each one.`
      },
      {
        type: 'discover', id: 'zero-dot',
        title: 'Make a dot product vanish',
        body: S`The dot product $\mathbf u \cdot \mathbf v = u_1 v_1 + u_2 v_2$ is the length of $\mathbf u$ times the signed length of the thick purple bar, the shadow of $\mathbf v$. Drag the arrows.`,
        figure: { widget: 'linear.dot-projection', controls: [] },
        answer: {
          kind: 'manipulate', prompt: 'Make the dot product zero.',
          goal: { named: 'perpendicular' }
        },
        reveal: S`The shadow has length zero exactly when the arrows are at a right angle. Such vectors are <strong>orthogonal</strong>.`
      },
      {
        type: 'idea', id: 'projection',
        title: 'The closest point casts a shadow',
        body: S`<p>To get as close to $\mathbf b$ as possible along a line, drop onto it at a right angle. The leftover, the <strong>residual</strong>, is orthogonal to the line.</p><p>The point you land on is the <strong>projection</strong>.</p>`,
        figure: { widget: 'linear.least-squares', params: { m: 0.8 }, controls: ['m'] }
      },
      {
        type: 'check', id: 'project',
        title: 'Project one vector',
        question: S`Project $\mathbf b = (4,3)$ onto $\mathbf a = (1,3)$. What multiple $t$ of $\mathbf a$ do you land on?`,
        answer: {
          kind: 'number', accept: [1.3], tolerance: 0.001, verify: () => (4 * 1 + 3 * 3) / (1 * 1 + 3 * 3),
          feedback: {
            13: S`That is $\mathbf a \cdot \mathbf b$. Divide by $\mathbf a \cdot \mathbf a = 10$.`,
            0.52: S`You divided by $\mathbf b \cdot \mathbf b$. You land on $\mathbf a$, so divide by its squared length, $\mathbf a \cdot \mathbf a$.`
          }
        },
        hint: S`Require $\mathbf a \cdot (\mathbf b - t\mathbf a) = 0$.`,
        reveal: S`$t = \mathbf a\cdot\mathbf b / \mathbf a\cdot\mathbf a = 13/10$. The residual $(2.7, -0.9)$ has dot product $0$ with $\mathbf a$.`
      },
      {
        type: 'discover', id: 'plane',
        title: 'Drop onto a plane',
        body: S`Two columns $\mathbf a_1$ and $\mathbf a_2$ reach only the points of a plane, and $\mathbf b$ floats above it. Slide the two amounts to move $A\mathbf x$ around the plane.`,
        figure: { widget: 'lab.least-squares', controls: ['x1', 'x2'] },
        answer: { kind: 'manipulate', goal: { named: 'closest' }, prompt: 'Bring the sum of squares as low as it goes.' },
        reveal: S`At $x_1 = x_2 = 1$ the sum is $1.5$, and both dot products read $0$. The shortest error stands at a right angle to both columns at once.`
      },
      {
        type: 'derive', id: 'normal',
        title: 'Why the right angle wins',
        body: S`The columns of $A$ span a subspace. We want $A\mathbf x$ closest to $\mathbf b$.`,
        steps: [
          { text: S`Pick $\hat{\mathbf x}$ so that $\mathbf r = \mathbf b - A\hat{\mathbf x}$ is orthogonal to every column.`, why: 'This is the right angle you saw.' },
          { ask: 'What happens for any other choice?', tex: S`\mathbf b - A\mathbf x = \mathbf r + A(\hat{\mathbf x} - \mathbf x)`, why: 'Add and subtract the same vector.' },
          { tex: S`\|\mathbf b - A\mathbf x\|^2 = \|\mathbf r\|^2 + \|A(\hat{\mathbf x} - \mathbf x)\|^2`, why: S`The two parts are orthogonal, so their squares add.` },
          { text: S`The squared error is never smaller than $\|\mathbf r\|^2$.`, why: 'The second square is at least zero.' },
          { tex: S`A^{\mathsf T}A\,\hat{\mathbf x} = A^{\mathsf T}\mathbf b`, why: S`Orthogonal to each column means $A^{\mathsf T}\mathbf r = \mathbf 0$.` }
        ]
      },
      {
        type: 'define', id: 'least-squares',
        title: 'Least-squares solution',
        term: 'Least-squares solution',
        symbol: S`$A^{\mathsf T}A\,\hat{\mathbf x} = A^{\mathsf T}\mathbf b$`,
        statement: S`A vector $\hat{\mathbf x}$ that makes $\|A\mathbf x - \mathbf b\|$ as small as possible. It solves the normal equations above.`,
        hypotheses: [S`$A$ is a real $m \times n$ matrix.`, 'Distance is the ordinary Euclidean length.', S`The solution is unique only when the columns of $A$ are independent.`]
      },
      {
        type: 'check', id: 'normal-build',
        title: 'Set up the equations',
        body: S`Fit $y = c + mx$ to $(0,1)$, $(1,2)$, $(2,4)$. The columns of $A$ are $(1,1,1)$ and $(0,1,2)$.`,
        question: 'Fill in the right sides.',
        answer: {
          kind: 'slots',
          template: S`$3c + 3m =$ ${'{0}'} and $3c + 5m =$ ${'{1}'}`,
          tiles: ['7', '10', '4', '8'],
          solution: ['7', '10'],
          feedback: {
            '1:7': S`The second equation uses the column of $x$ values: $0\cdot1 + 1\cdot2 + 2\cdot4$.`,
            '0:10': S`The first equation sums the $y$ values: $1 + 2 + 4$.`,
            '1:8': S`$0\cdot1 + 1\cdot2 + 2\cdot4 = 10$.`
          }
        },
        hint: S`Compute $A^{\mathsf T}\mathbf b$: each column of $A$ dotted with the data.`,
        reveal: S`$A^{\mathsf T}\mathbf b = (1+2+4,\ 2+8) = (7,10)$. Solving gives $m = 1.5$ and $c = 5/6$.`
      },
      {
        type: 'counterexample', id: 'twins',
        title: 'Two identical columns',
        claim: 'The best fit always has exactly one coefficient vector.',
        body: S`Let $A$ have columns $(1,1)$ and $(2,2)$, and $\mathbf b = (1,3)$. The closest reachable vector is $(2,2)$, so any $x_1 + 2x_2 = 2$ works.`,
        question: 'Which choices give a best fit? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$(2,0)$`, correct: true, feedback: S`At least one more fits. Put each pair into $x_1 + 2x_2$.` },
            { text: S`$(0,1)$`, correct: true, feedback: S`At least one more fits. Put each pair into $x_1 + 2x_2$.` },
            { text: S`$(4,-1)$`, correct: true, feedback: S`One more fits. A negative amount is allowed: test $4 + 2(-1)$.` },
            { text: S`$(1,1)$`, feedback: S`$1 + 2 = 3$, which gives the vector $(3,3)$. It is farther from $\mathbf b$.` }
          ]
        },
        drops: 'Uniqueness needs independent columns.',
        reveal: S`The closest point $(2,2)$ is unique. The recipe that builds it is not, because one column is a spare.`
      },
      {
        type: 'check', id: 'exact',
        title: 'Remove all error',
        body: S`In “Data as one arrow”, drag the tip of $\mathbf b$ to change the data. Find values that a line $y = mx$ fits exactly, then set $m$.`,
        figure: { widget: 'linear.least-squares', controls: ['m'] },
        answer: { kind: 'manipulate', goal: { named: 'zero-error' }, prompt: 'Bring the squared error to zero.' },
        reveal: S`The error vanishes exactly when the data vector lies on the line of possible fits, $y_2 = 2y_1$.`
      },
      {
        type: 'check', id: 'ramp',
        title: 'Split a weight',
        body: S`A $100$ N box sits on a frictionless ramp at $30^\circ$. Project its weight onto the downhill direction.`,
        question: 'How much force pulls it down the ramp?',
        answer: { kind: 'estimate', min: 0, max: 130, step: 1, value: 50, tolerance: 4, unit: 'N', verify: () => 100 * Math.sin(Math.PI / 6) },
        reveal: S`The weight points straight down, $60^\circ$ away from the slope direction. Its shadow is $100 \cos 60^\circ = 50$ N. The rest presses into the ramp.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Test the extremes',
        tests: [
          { name: 'Data already reachable', result: 'The residual is zero and least squares returns the exact solution.' },
          { name: S`$\mathbf b$ orthogonal to all columns`, result: S`The projection is $\mathbf 0$.` },
          { name: 'One wild reading', result: 'Squaring lets a single outlier pull the line far.' },
          { name: 'Errors in x too', result: S`Ordinary least squares measures only vertical misses. It assumes the $x$ values are exact.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Test a right angle with a dot product.',
          'Project onto a line or a subspace.',
          'Set up normal equations and say when the answer is unique.'
        ]
      }
    ]
  });

  register('eigenvalues-diagonalization', {
    objective: 'Find the directions a matrix keeps, and use them to predict repeated application.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'keep-line',
        title: 'Find a line that stays',
        body: S`Here $\mathbf v$ has length $1$ and $A\mathbf v$ is where the matrix sends it. Turn $\mathbf v$.`,
        figure: { widget: 'linear.eigen-2d', params: { a: 2, b: 1, c: 1, d: 2, showPlot: false, values: false }, controls: ['theta'] },
        answer: {
          kind: 'manipulate', prompt: S`Put both arrows on one line, with $A\mathbf v$ the longer one.`,
          goal: { any: [{ state: 'theta', near: 45, tolerance: 0.6 }, { state: 'theta', near: -135, tolerance: 0.6 }] }
        },
        reveal: S`Along $45^\circ$ the image is three times as long, on the same line. At nearly every other angle the matrix turns the arrow.`
      },
      {
        type: 'predict', id: 'second-line',
        title: 'Hunt for another',
        body: S`You have one kept line at $45^\circ$. Another one exists.`,
        question: 'At which angle is it?',
        figure: { widget: 'linear.eigen-2d', params: { a: 2, b: 1, c: 1, d: 2, theta: 45, showPlot: false, values: false }, controls: [] },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$135^\circ$, at a right angle`, correct: true, feedback: S`$A(-1,1) = (-1,1)$. This direction is kept with factor $1$.` },
            { text: S`$0^\circ$, along the $x$-axis`, feedback: S`$A(1,0) = (2,1)$ leaves the $x$-axis.` },
            { text: S`$90^\circ$, along the $y$-axis`, feedback: S`$A(0,1) = (1,2)$ leaves the $y$-axis.` }
          ]
        },
        then: { set: { theta: 135, showLines: true }, animate: 'glide' },
        reveal: S`The two kept lines meet at a right angle here. That happens because this matrix is symmetric.`
      },
      {
        type: 'idea', id: 'eigen-words',
        title: 'Eigenvector and eigenvalue',
        body: S`<p>A kept direction is an <strong>eigenvector</strong> $\mathbf v$. Its stretch factor is the <strong>eigenvalue</strong> $\lambda$:</p><p>$$A\mathbf v = \lambda \mathbf v.$$</p><p>A negative $\lambda$ reverses the arrow. On its eigenvector a matrix acts like a single number.</p>`,
        figure: { widget: 'linear.eigen-2d', params: { a: 2, b: 1, c: 1, d: 2, theta: 45, showLines: true , showPlot: false }, controls: ['theta'] }
      },
      {
        type: 'check', id: 'test-vector',
        title: 'Test a vector',
        question: S`For $A = \begin{pmatrix}4 & 1\\0 & 2\end{pmatrix}$ and $\mathbf v = (1,-2)$, what is the eigenvalue?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0, verify: () => (4 * 1 + 1 * -2) / 1,
          feedback: {
            4: S`$4$ is the other eigenvalue, for $(1,0)$. Multiply $A\mathbf v$ and compare with $\mathbf v$.`,
            '-4': S`That is the second entry of $A\mathbf v$. Find the one number that turns $(1,-2)$ into $A\mathbf v$.`
          }
        },
        hint: S`Compute $A\mathbf v$, then ask what multiple of $\mathbf v$ it is.`,
        reveal: S`$A\mathbf v = (4 - 2,\ -4) = (2,-4) = 2\mathbf v$.`
      },
      {
        type: 'discover', id: 'flip-3d',
        title: 'Find a reversed direction',
        body: S`This matrix $A$ swaps $x$ and $y$, and stretches $z$ by $1.4$. Drag $\mathbf v$ around the sphere.`,
        figure: { widget: 'lab.eigenvectors', params: { preset: 'swap' }, controls: ['reveal'] },
        answer: {
          kind: 'manipulate', prompt: S`Find a $\mathbf v$ whose image $A\mathbf v$ points exactly backward.`,
          goal: { named: 'reversed' }
        },
        reveal: S`$\mathbf v = (1,-1,0)$ becomes $(-1,1,0) = -\mathbf v$. Swapping flips the difference of $x$ and $y$.`
      },
      {
        type: 'define', id: 'eigenpair',
        title: 'Eigenpair',
        term: 'Eigenvalue and eigenvector',
        symbol: S`$A\mathbf v = \lambda\mathbf v$`,
        statement: S`A number $\lambda$ is an eigenvalue when some nonzero vector $\mathbf v$ satisfies the equation. $A$ is diagonalizable when it has enough independent eigenvectors to form a basis.`,
        hypotheses: [S`$A$ is square.`, S`$\mathbf v \ne \mathbf 0$.`, S`$\lambda$ may be zero or negative. If it is complex, $\mathbf v$ has complex entries too.`]
      },
      {
        type: 'counterexample', id: 'turn',
        title: 'A matrix that keeps nothing',
        claim: 'Every square matrix keeps some real direction.',
        body: S`$A = \begin{pmatrix}0 & -1\\1 & 0\end{pmatrix}$ turns every arrow by $90^\circ$. Drag $\mathbf v$ and look for a kept line.`,
        question: 'Why can no real eigenvalue exist?',
        figure: { widget: 'linear.eigen-2d', params: { a: 0, b: -1, c: 1, d: 0, theta: 20, showPlot: false, values: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No nonzero arrow stays on its own line', correct: true, feedback: S`Every image is perpendicular to its input.` },
            { text: S`$A$ preserves length, so $\lambda = 1$`, feedback: S`Length is kept, yet the direction changes, so $A\mathbf v \ne \mathbf v$.` },
            { text: S`$A$ has no inverse`, feedback: S`$\det A = 1$, so it has an inverse: the turn the other way.` }
          ]
        },
        drops: 'Real eigenvalues are not guaranteed. The eigenvalues here are complex.',
        reveal: S`The characteristic equation is $\lambda^2 + 1 = 0$, with roots $\pm i$.`
      },
      {
        type: 'derive', id: 'characteristic',
        title: 'Find them without searching',
        body: S`Turn the search into one equation.`,
        steps: [
          { tex: S`(A - \lambda I)\mathbf v = \mathbf 0`, why: S`Move $\lambda\mathbf v$ to the left. $I$ lets us factor out $\mathbf v$.` },
          { ask: 'What must be true of a matrix that sends a nonzero vector to zero?', tex: S`\det(A - \lambda I) = 0`, why: 'It loses a direction, so it flattens area.' },
          { tex: S`\lambda^2 - (a + d)\lambda + (ad - bc) = 0`, why: S`Expand for $A$ with rows $(a,b)$ and $(c,d)$.` },
          { text: S`The eigenvalues add up to $a + d$, called the <strong>trace</strong>. Their product is the determinant $ad - bc$.`, why: 'Compare with the two roots of a quadratic.' }
        ]
      },
      {
        type: 'check', id: 'quadratic',
        title: 'Build the equation',
        question: S`Which equation gives the eigenvalues of $\begin{pmatrix}4 & 2\\1 & 3\end{pmatrix}$?`,
        answer: {
          kind: 'slots',
          template: S`$\lambda^2 -$ ${'{0}'} $\lambda +$ ${'{1}'} $= 0$`,
          tiles: ['7', '10', '12', '5'],
          solution: ['7', '10'],
          feedback: {
            '1:12': S`$12$ is the product of the diagonal. Subtract $2 \cdot 1$.`,
            '0:5': S`$5$ is one root. The coefficient is the trace $4 + 3$.`,
            '1:5': S`$5$ is one root. The constant is the determinant.`
          }
        },
        reveal: S`Trace $7$ and determinant $10$ give $(\lambda - 5)(\lambda - 2) = 0$.`
      },
      {
        type: 'predict', id: 'many-steps',
        title: 'Apply it many times',
        body: S`This matrix stretches one line by $1.1$ and another by $0.6$. The blue arrow $A\mathbf x$ is one step from the start $\mathbf x$. It is about to take $13$ more.`,
        question: 'Where will the blue arrow point?',
        figure: { widget: 'linear.power-iteration', params: { n: 1 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`Near the line with $\lambda = 1.1$`, correct: true, feedback: S`The other part shrinks by $0.6$ each step and fades from view.` },
            { text: S`Near the line with $\lambda = 0.6$`, feedback: S`$0.6^{14}$ is below $0.001$. That part nearly disappears.` },
            { text: 'Halfway between the two lines', feedback: S`The parts do not stay equal. One grows while the other shrinks.` }
          ]
        },
        then: { set: { n: 14 }, animate: 'glide' },
        reveal: S`Write the start as $c_1\mathbf v_1 + c_2\mathbf v_2$. Then $A^k$ gives $c_1\lambda_1^k\mathbf v_1 + c_2\lambda_2^k\mathbf v_2$. The larger $|\lambda|$ takes over, as long as its coefficient is not zero.`
      },
      {
        type: 'check', id: 'springs',
        title: 'Two coupled masses',
        body: S`Two equal masses sit between walls, joined by three equal springs. They obey $\ddot{\mathbf x} = -\omega_0^2 K \mathbf x$ with $K = \begin{pmatrix}2 & -1\\-1 & 2\end{pmatrix}$. Each eigenvalue of $K$ equals $\omega^2 / \omega_0^2$ for one frequency $\omega$ of the pair.`,
        question: 'The faster frequency is how many times the slower one?',
        answer: { kind: 'estimate', min: 1, max: 4, step: 0.01, value: 1.73, tolerance: 0.15, unit: '×', verify: () => Math.sqrt((2 + 1) / (2 - 1)) },
        hint: 'Try the two masses moving together, then moving opposite.',
        reveal: S`Together, $(1,1)$ has eigenvalue $1$. Opposite, $(1,-1)$ has eigenvalue $3$. The frequency ratio is $\sqrt3 \approx 1.73$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Test the extremes',
        tests: [
          { name: S`$\lambda = 0$`, result: 'That direction is flattened, and no inverse exists.' },
          { name: S`All $|\lambda| < 1$`, result: 'Every start dies out under repetition.' },
          { name: 'Identity', result: S`Every direction is kept, with $\lambda = 1$.` },
          { name: 'Shear', result: S`$\begin{pmatrix}1 & 1\\0 & 1\end{pmatrix}$ keeps one line only, so it cannot be diagonalized.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Test whether a vector satisfies $A\mathbf v = \lambda\mathbf v$.`,
          'Find eigenvalues from the trace and determinant.',
          'Predict long-run behavior from the largest eigenvalue size.'
        ]
      }
    ]
  });

  register('symmetric-matrices-svd', {
    objective: 'Describe any matrix as a turn, a stretch, and a turn, and say what symmetry adds.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'three-moves',
        title: 'Take a circle apart',
        body: S`A matrix is about to reshape this circle in three moves. Step through them.`,
        figure: { widget: 'linear.svd-2d', params: { names: false }, controls: ['stage'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'finish' }, prompt: 'Reach the last move.' },
        reveal: S`Turn, stretch along the axes, turn again. The two arrows stay perpendicular all the way.`
      },
      {
        type: 'predict', id: 'collapse',
        title: 'Remove one stretch',
        body: S`The red arrow was stretched by $2.5$ and the teal arrow by $1$. The teal factor is about to drop to $0$.`,
        question: 'What will the ellipse become?',
        figure: { widget: 'linear.svd-2d', params: { stage: 3, names: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'A line segment', correct: true, feedback: S`Only the first direction survives, so the image is flat and the rank is $1$.` },
            { text: 'A smaller circle', feedback: S`A circle needs two equal stretches. One of them is now zero.` },
            { text: 'A single point', feedback: S`That needs both factors to be zero.` }
          ]
        },
        then: { set: { s2: 0 }, animate: 'glide' },
        reveal: S`The number of nonzero stretch factors is the rank.`
      },
      {
        type: 'idea', id: 'singular-values',
        title: 'Stretches have names',
        body: S`<p>The stretch factors $\sigma_1 \ge \sigma_2 \ge 0$ are the <strong>singular values</strong>. They are the longest and shortest radii of the ellipse.</p><p>The input arrows are $\mathbf v_i$, and $A\mathbf v_i = \sigma_i\mathbf u_i$ with perpendicular outputs $\mathbf u_i$.</p>`,
        figure: { widget: 'linear.svd-2d', params: { stage: 3, s1: 2.5, s2: 1 }, controls: ['stage'] }
      },
      {
        type: 'check', id: 'keep-area',
        title: 'Keep the area',
        body: S`At the stretch stage, the knobs set $\sigma_1$ and $\sigma_2$. The area factor is $\sigma_1\sigma_2$. A new shape can still have the old area.`,
        figure: { widget: 'linear.svd-2d', params: { stage: 2 }, controls: ['stage'] },
        answer: {
          kind: 'manipulate', prompt: 'Make a long ellipse with the area of the circle.',
          goal: { named: 'same-area' }
        },
        reveal: S`Take $\sigma_1 = 2$ and $\sigma_2 = 0.5$: the product is $1$. Also $|\det A| = \sigma_1\sigma_2$.`
      },
      {
        type: 'check', id: 'two-columns',
        title: 'Read a stretch',
        question: S`What is the largest singular value of $\begin{pmatrix}3 & 0\\4 & 0\end{pmatrix}$?`,
        answer: {
          kind: 'number', accept: [5], tolerance: 0, verify: () => Math.hypot(3, 4),
          feedback: {
            3: S`$3$ is an eigenvalue. The input $(1,0)$ goes to $(3,4)$; measure its length.`,
            25: S`$25$ is the eigenvalue of $A^{\mathsf T}A$. Take the square root.`,
            7: S`Lengths of $(3,4)$ use squares: $\sqrt{9 + 16}$.`
          }
        },
        hint: 'Which unit input is stretched most, and where does it go?',
        reveal: S`The second column is zero, so only the $x$ part counts: $(1,0) \to (3,4)$, of length $5$.`
      },
      {
        type: 'idea', id: 'spectral',
        title: 'Symmetric matrices',
        body: S`<p>A real matrix with $S^{\mathsf T} = S$ has real eigenvalues and an orthonormal basis of eigenvectors. So $S = Q\Lambda Q^{\mathsf T}$: turn, stretch, turn back.</p><p>If every eigenvalue is positive, $\mathbf x^{\mathsf T}S\mathbf x > 0$ for all $\mathbf x \ne \mathbf 0$. Such an $S$ is <strong>positive definite</strong>.</p>`,
        figure: { widget: 'linear.eigen-2d', params: { a: 3, b: 1, c: 1, d: 1.5, theta: 20, showLines: true , showPlot: false }, controls: ['theta'] }
      },
      {
        type: 'counterexample', id: 'slanted',
        title: 'Drop the symmetry',
        claim: 'Eigenvectors for different eigenvalues are always perpendicular.',
        body: S`$\begin{pmatrix}2 & 1\\0 & 1\end{pmatrix}$ keeps $(1,0)$ with $\lambda = 2$ and $(-1,1)$ with $\lambda = 1$.`,
        question: 'What is the dot product of those two eigenvectors?',
        answer: {
          kind: 'number', accept: [-1], tolerance: 0, verify: () => 1 * -1 + 0 * 1,
          feedback: {
            0: S`Compute $1 \cdot (-1) + 0 \cdot 1$. It is not zero.`,
            1: S`Keep the sign of $-1$.`
          }
        },
        drops: S`Symmetry forces the right angle. This matrix is not symmetric, and its two kept lines meet at $45^\circ$.`,
        reveal: S`A dot product of $-1$ means the lines are not perpendicular.`
      },
      {
        type: 'define', id: 'svd',
        title: 'Singular value decomposition',
        term: 'Singular value decomposition',
        symbol: S`$A = U\Sigma V^{\mathsf T}$`,
        statement: S`Every real matrix factors into orthogonal $U$ and $V$ and a diagonal-shaped $\Sigma$ holding $\sigma_1 \ge \sigma_2 \ge \cdots \ge 0$.`,
        hypotheses: [S`$A$ is real, of any shape $m \times n$.`, S`$U$ is $m \times m$ and $V$ is $n \times n$, both with orthonormal columns.`, S`The diagonal entries of $\Sigma$ are not negative.`]
      },
      {
        type: 'check', id: 'undo',
        title: 'Turn, stretch, turn back',
        body: S`Here $V^{\mathsf T}$, $\Sigma$, and $U$ act on a sphere in turn. For most matrices the second turn does not undo the first.`,
        figure: { widget: 'lab.svd', params: { preset: 'general', stage: 0 }, controls: ['preset', 'stage'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'undo' }, prompt: 'Find a matrix whose second turn undoes the first. Run all three moves.' },
        reveal: S`The symmetric matrix does. Its input arrows and output arrows share the same lines, because they are its eigenvectors. Here every eigenvalue is positive, so the stretch factors are the eigenvalues.`
      },
      {
        type: 'derive', id: 'where-from',
        title: 'Where the stretches come from',
        body: S`Look for inputs that stretch in the most and least directions.`,
        steps: [
          { tex: S`\|A\mathbf x\|^2 = \mathbf x^{\mathsf T}(A^{\mathsf T}A)\mathbf x`, why: 'A squared length is a dot product with itself.' },
          { text: S`$A^{\mathsf T}A$ is symmetric with eigenvalues $\lambda_i \ge 0$.`, why: S`For a unit eigenvector $\mathbf v_i$, step 1 gives $\lambda_i = \|A\mathbf v_i\|^2$.` },
          { text: S`Take orthonormal eigenvectors $\mathbf v_i$.`, why: 'Symmetric matrices have them.' },
          { ask: S`Are the images $A\mathbf v_i$ perpendicular?`, tex: S`(A\mathbf v_i)\cdot(A\mathbf v_j) = \lambda_j\,\mathbf v_i\cdot\mathbf v_j = 0`, why: S`Use $A^{\mathsf T}A\mathbf v_j = \lambda_j\mathbf v_j$ with $i \ne j$.` },
          { tex: S`\sigma_i = \sqrt{\lambda_i}, \quad \mathbf u_i = A\mathbf v_i / \sigma_i`, why: S`For $\sigma_i > 0$, divide by the length.` }
        ]
      },
      {
        type: 'check', id: 'recipe',
        title: 'Compute one by hand',
        question: S`Put the steps for finding $U$, $\Sigma$, and $V$ in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Form $A^{\mathsf T}A$.`,
            S`Find its eigenvalues and orthonormal eigenvectors $\mathbf v_i$.`,
            S`Sort them and set $\sigma_i = \sqrt{\lambda_i}$.`,
            S`For each $\sigma_i > 0$, set $\mathbf u_i = A\mathbf v_i / \sigma_i$.`
          ],
          feedback: {
            0: S`Start from a symmetric matrix made from $A$.`,
            1: S`You need eigenvalues before you can take roots.`,
            2: S`$\mathbf u_i$ needs $\sigma_i$, so compute it first.`
          }
        },
        reveal: S`If $A$ has more rows than rank, extend the $\mathbf u_i$ to an orthonormal basis.`
      },
      {
        type: 'check', id: 'compress',
        title: 'Shrink an image',
        body: S`A $100 \times 100$ grayscale image is stored as $10\,000$ numbers. Keep the $5$ largest $\sigma_i$ with their $\mathbf u_i$ and $\mathbf v_i$.`,
        question: 'How many numbers do you store now, as a percent of the original count?',
        answer: { kind: 'estimate', min: 0, max: 60, step: 1, value: 10, tolerance: 3, unit: '%', verify: () => Math.round(100 * 5 * (100 + 100 + 1) / 10000) },
        reveal: S`Each term stores $201$ numbers, so $5$ terms store $1005$: about $10\%$. No matrix of rank $5$ or less has a smaller squared error. How good it looks depends on how fast the $\sigma_i$ fall.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Test the extremes',
        tests: [
          { name: 'Orthogonal matrix', result: S`Every $\sigma_i = 1$: the circle keeps its size.` },
          { name: 'Zero matrix', result: S`Every $\sigma_i = 0$.` },
          { name: 'Positive definite', result: 'Singular values equal eigenvalues.' },
          { name: 'Symmetric with a negative eigenvalue', result: S`$\sigma = |\lambda|$, and $\mathbf u = -\mathbf v$ for that direction.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read singular values as the radii of the image ellipse.',
          'Use orthogonal eigenvectors of a symmetric matrix.',
          S`Compute singular values from the eigenvalues of $A^{\mathsf T}A$.`
        ]
      }
    ]
  });
})();
