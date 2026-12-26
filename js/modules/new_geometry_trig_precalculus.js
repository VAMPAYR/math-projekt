/* New core lessons for geometry, trigonometry, and precalculus. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;
  const rad = d => d * Math.PI / 180;

  /* Compact constructors for the shared topic record shapes. */
  const F = (difficulty, question, accept, verify, explanation, tolerance = 0, hint) => ({
    difficulty, question, accept: [accept], tolerance, verify, placeholder: 'Number', explanation,
    ...(hint ? { hint: `<p>${hint}</p>` } : {})
  });
  const place = (correct, wrong, at) => {
    const options = wrong.map(w => w[0]);
    options.splice(at, 0, correct);
    const wrongExplanations = {};
    let next = 0;
    options.forEach((_, i) => { if (i !== at) wrongExplanations[i] = wrong[next++][1]; });
    return { options, correctIndex: at, wrongExplanations };
  };
  const C = (difficulty, question, correct, wrong, at, correctExplanation, hint) => ({
    difficulty, question, ...place(correct, wrong, at), hint: `<p>${hint}</p>`, correctExplanation
  });
  const SS = (difficulty, scenario, correct, wrong, at, explanation) => ({
    difficulty, scenario, ...place(correct, wrong, at), explanation
  });
  const P = (question, accept, verify, explanation, tolerance = 0) => ({
    question, accept: [accept], tolerance, verify, placeholder: 'Number', explanation
  });
  const MP = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const card = (front, back) => ({ type: 'define', front, back });
  const H = (check, detail) => ({ check, detail });
  const X = (claim, breaks, lesson) => ({ claim, breaks, lesson });
  const D = (term, symbol, definition) => ({ term, symbol, definition });
  const R = (term, definition) => ({ term, definition });
  const ref = (moduleId, topicId, note) => ({ moduleId, topicId, note });
  const Ex = (title, problem, steps) => ({
    title, problem, steps: steps.map(([t, content, why]) => ({ title: t, content, why }))
  });
  const faded = (difficulty, problem, given, blanks, completionMessage) => ({
    difficulty, problem,
    steps: [{ given }].concat(blanks.map(([prompt, accept, explanation, wrongHint]) => ({ prompt, accept: [accept], explanation, wrongHint }))),
    completionMessage
  });
  const build = (difficulty, question, steps, explanation) => ({
    difficulty, question, steps: steps.map(content => ({ content })), explanation
  });
  const guide = (title, intro, task, method, contrast, fails) => ({
    title, intro,
    cards: [
      { title: 'Core Task', content: task }, { title: 'Method', content: method },
      { title: 'Contrasting / Limiting Case', content: contrast }, { title: 'When This Method Fails', content: fails }
    ]
  });
  const walk = (title, intro, sections) => ({ title, intro, sections: sections.map(([t, content]) => ({ title: t, content })) });
  const html = body => ({ html: body });
  const next = (moduleId, topicId, question, label) => ({ question, targetModuleId: moduleId, targetTopicId: topicId, label });
  const add = (moduleId, position, topic) => window.DeepenContent.addTopic(moduleId, Object.assign(topic, { intuitionLab: false }), position);

  /* ===== geometry: geometric proof ===== */
  add('geometry', { after: 'triangles' }, {
    id: 'geometric-proof',
    title: 'Geometric Proof: Reasons, Parallels, and Congruence',
    description: 'Turn a marked figure into an argument in which every statement has a reason.',
    foundationRefs: [
      ref('geometry', 'triangles', 'Supplies the congruence tests SSS, SAS, ASA, AAS, and HL.'),
      ref('foundations', 'proof-techniques', 'Introduces direct proof and proof by contradiction.'),
      ref('foundations', 'propositional-logic', 'Separates a conditional statement from its converse.')
    ],
    prereqRecap: [
      R('Vertical angles', 'The two opposite angles formed by two crossing lines. They are congruent.'),
      R('Linear pair', 'Two adjacent angles whose outer sides form a line. Their measures add to $180^\\circ$.'),
      R('Congruent triangles', 'Triangles whose corresponding sides and angles all match.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Measurement and proof</h4><p>Measuring the base angles of one drawn isosceles triangle gives $64^\circ$ and $64^\circ$, which verifies only that single figure. A geometric proof uses stated hypotheses and logical deductions to establish that the base angles are congruent in every isosceles triangle.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> A figure shows one case, drawn with limited accuracy. A proof starts from stated facts and reaches a conclusion that holds for every figure satisfying those facts.</p><p>The habit matters well beyond geometry: say what you assume, give a reason for each step, and notice when a step needs something you were never told.</p>`),
    concept: html(S`
<h4>Givens, goal, and reasons</h4>
<p>A proof has three ingredients. The <strong>givens</strong> are the facts you may assume. The <strong>goal</strong> is the statement to reach. Each line between them pairs a <strong>statement</strong> with a <strong>reason</strong>: a given, a definition, a postulate (an accepted starting rule), or a theorem proved earlier. If you cannot name the reason, you have a guess, and the guess needs more work.</p>
<h4>What a diagram may tell you</h4>
<p>You may usually read from a figure which points lie on which lines, the order of points on a line, and which side of a line a point sits on. You may not read lengths, angle sizes, right angles, parallel lines, or midpoints. Those need a given or a proof. Tick marks and arrows on a figure record givens; unmarked sides that appear equal carry no geometric assumption.</p>
<h4>Parallel lines and a transversal</h4>
<p>A <strong>transversal</strong> is a line that crosses two other lines at two different points. If the two lines are parallel, then corresponding angles are congruent, alternate interior angles are congruent, and same-side interior angles add to $180^\circ$. For example, if one alternate interior angle measures $72^\circ$, its partner measures $72^\circ$ and the angle beside the partner measures $180^\circ - 72^\circ = 108^\circ$.</p>
<h4>The converse runs the other way</h4>
<p>"If the lines are parallel, then the alternate interior angles are congruent" uses parallelism to learn about angles. Its <strong>converse</strong>, "if the alternate interior angles are congruent, then the lines are parallel," uses angles to learn about parallelism. A converse is a separate claim. It happens to be true here. In other cases it fails: every square has four right angles, but a quadrilateral with four right angles need not be a square.</p>
<h4>Proof by congruent triangles</h4>
<p>To show two segments or angles are congruent, find two triangles that contain them. Prove the triangles congruent with SSS, SAS, ASA, AAS, or HL (hypotenuse and leg in right triangles). Then use <strong>CPCTC</strong>: corresponding parts of congruent triangles are congruent. CPCTC comes after the congruence, never before it.</p>
<p>Two patterns do not work. SSA can give two different triangles, and AAA fixes shape but not size.</p>
<h4>A full argument</h4>
<p>Claim: in triangle $ABC$ with $AB = AC$, the angles at $B$ and $C$ are congruent. Let $M$ be the midpoint of $BC$ and draw $AM$. Then $AB = AC$ (given), $BM = CM$ (definition of midpoint), and $AM = AM$ (shared side). So triangle $ABM$ is congruent to triangle $ACM$ by SSS, and angle $B$ is congruent to angle $C$ by CPCTC. The argument used no measurement, so it covers every isosceles triangle.</p>`),
    definition: html(S`<p>A <strong>geometric proof</strong> is a finite chain of statements from the givens to the goal in which each statement is justified by a given, a definition, a postulate, or an earlier theorem.</p>`),
    formalDefinitions: [
      D('Parallel postulate (Euclidean plane)', S`$\ell \parallel m$`, S`Given a line $\ell$ in a plane and a point $P$ not on $\ell$, exactly one line in that plane passes through $P$ and is parallel to $\ell$.`),
      D('Corresponding and alternate interior angle theorem', S`$\ell \parallel m \Rightarrow \angle 1 \cong \angle 2$`, S`If two parallel lines in a plane are cut by a transversal, then corresponding angles are congruent, alternate interior angles are congruent, and same-side interior angles are supplementary.`),
      D('Converse of the parallel angle theorems', S`$\angle 1 \cong \angle 2 \Rightarrow \ell \parallel m$`, S`If two coplanar lines cut by a transversal form congruent corresponding angles or congruent alternate interior angles, or supplementary same-side interior angles, then the two lines are parallel.`),
      D('Isosceles triangle theorem and converse', S`$AB = AC \iff \angle B \cong \angle C$`, S`In a nondegenerate triangle $ABC$, sides $AB$ and $AC$ are congruent if and only if the angles opposite them, at $C$ and at $B$, are congruent.`),
      D('Exterior angle theorem (Euclidean)', S`$\angle_{ext} = \angle A + \angle B$`, S`In a triangle in the Euclidean plane, an exterior angle formed by extending one side equals the sum of the two interior angles not adjacent to it.`)
    ],
    examples: [
      Ex('The angle sum of a triangle', S`Prove that the angles of any triangle $ABC$ add to $180^\circ$.`, [
        ['Add a helper line', S`Draw the line through $A$ parallel to $BC$.`, 'The parallel postulate guarantees exactly one such line.'],
        ['Match angles', S`The angle between the new line and $AB$ equals angle $B$. The angle between the new line and $AC$ equals angle $C$.`, 'Alternate interior angles of parallel lines are congruent.'],
        ['Use the straight angle', S`Those two angles and angle $A$ fill one side of the line: $\angle B + \angle A + \angle C = 180^\circ$.`, 'Angles that make up a straight angle add to 180 degrees.']
      ]),
      Ex('Segments that bisect each other', S`Segments $AC$ and $BD$ cross at $M$, and $M$ is the midpoint of both. Prove $AB \parallel CD$.`, [
        ['Collect the sides', S`$AM = CM$ and $BM = DM$.`, 'Definition of midpoint.'],
        ['Find the angle', S`$\angle AMB \cong \angle CMD$.`, 'They are vertical angles.'],
        ['Prove congruence', S`Triangle $AMB$ is congruent to triangle $CMD$ by SAS.`, 'The congruent angle lies between the two pairs of sides.'],
        ['Turn angles into parallels', S`$\angle BAM \cong \angle DCM$ by CPCTC, so $AB \parallel CD$.`, 'These are alternate interior angles for the transversal AC, and the converse theorem applies.']
      ])
    ],
    background: { title: 'Axioms and their consequences', content: S`<p>Every chain of reasons has to start somewhere, so geometry accepts a few statements without proof. Changing the parallel postulate produces other consistent geometries. On a sphere, triangle angle sums exceed $180^\circ$. This is why the theorems above name the Euclidean plane.</p>` },
    stuckGuide: html(S`<ol><li>Mark every given on the figure and write the goal underneath.</li><li>Work backward: what would be enough to conclude the goal?</li><li>Look for shared sides, vertical angles, and parallel lines.</li><li>If no useful triangles exist, add a segment or a parallel line and justify that it exists.</li></ol>`),
    selfStudyGuide: guide('Writing a proof you can defend', 'Read your proof as a doubtful classmate would.',
      'Distinguish stated givens and the conclusion to be proved from visual appearance in the diagram.',
      'Plan backward from the goal, then write forward with one reason per line.',
      'Slide the top vertex of an isosceles triangle far away or close to the base. The proof still holds, although the picture changes a lot.',
      'A proof that uses a fact read from the drawing, such as a right angle, only covers figures where that fact happens to be true.'),
    universityWalkthrough: walk('Conditionals, converses, and hidden assumptions', 'The logic behind the geometry.', [
      ['Core Argument', S`A theorem has the form "if $p$, then $q$". The converse "if $q$, then $p$" and the inverse "if not $p$, then not $q$" do not follow from it. The contrapositive "if not $q$, then not $p$" always does.`],
      ['Worked Transfer Chain', S`Theorem: if $\ell \parallel m$, alternate interior angles match. Contrapositive: if the angles measure $71^\circ$ and $73^\circ$, the lines are not parallel. They meet on the side where the same-side interior angles add to less than $180^\circ$.`],
      ['Check for Understanding', S`State the converse of "if a triangle is equilateral, then it is isosceles" and find a triangle that breaks it, such as one with sides $5, 5, 6$.`]
    ]),
    cliffhanger: next('geometry', 'quadrilaterals-polygons', 'Congruent triangles prove facts about triangles. What happens when you cut a four-sided figure along a diagonal?', 'Prove facts about quadrilaterals'),
    fadedExamples: [faded('medium', S`Lines $\ell$ and $m$ are parallel. A transversal makes a same-side interior angle of $(3x + 10)^\circ$ on $\ell$ and $(2x + 20)^\circ$ on $m$. Find the angles.`,
      S`Same-side interior angles of parallel lines are supplementary: $(3x+10) + (2x+20) = 180$.`, [
        [S`Solve for $x$.`, 30, S`$5x + 30 = 180$, so $x = 30$.`, 'Combine like terms first.'],
        [S`Find the angle on $\ell$ in degrees.`, 100, S`$3(30) + 10 = 100$.`, S`Substitute into $3x + 10$.`],
        [S`Find the angle on $m$ in degrees.`, 80, S`$2(30) + 20 = 80$, and $100 + 80 = 180$.`, S`Substitute into $2x + 20$.`]
      ], 'You chose the theorem first, then did the algebra.')],
    stepBuilder: [build('medium', S`Order the proof. Given: $AB = AD$ and $CB = CD$. Goal: $\angle B \cong \angle D$.`, [
      S`Draw segment $AC$. Two points determine a segment.`,
      S`$AB = AD$ and $CB = CD$. These are given.`,
      S`$AC = AC$. A segment is congruent to itself.`,
      S`Triangle $ABC$ is congruent to triangle $ADC$ by SSS.`,
      S`$\angle B \cong \angle D$ by CPCTC.`
    ], 'The helper segment creates the two triangles the argument needs.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each statement to its reason.', pairs: [
      { left: 'Opposite angles at a crossing are congruent', right: 'Vertical angle theorem' },
      { left: 'A midpoint makes two congruent segments', right: 'Definition of midpoint' },
      { left: 'Matching parts of proven congruent triangles', right: 'CPCTC' },
      { left: 'Congruent alternate angles give parallel lines', right: 'Converse of the parallel angle theorem' }
    ] }],
    freeResponse: [
      F('easy', S`A transversal crosses two parallel lines and makes eight angles. One of them measures $47^\circ$. How many of the eight measure $47^\circ$?`, 4, () => [47, 180 - 47, 47, 180 - 47, 47, 180 - 47, 47, 180 - 47].filter(a => a === 47).length, S`At each crossing, the $47^\circ$ angle and its vertical angle match, and the other two measure $133^\circ$. Corresponding angles copy this pattern to the second crossing: $2 + 2 = 4$.`, 0, 'Fill in one crossing first, then copy it to the other.'),
      F('easy', S`Parallel lines are cut by a transversal. One same-side interior angle is $112^\circ$. Find the other in degrees.`, 68, () => 180 - 112, S`Same-side interior angles add to $180^\circ$.`),
      F('easy', S`In triangle $ABC$, $AB = AC$ and the angle at $A$ is $40^\circ$. Find the angle at $B$ in degrees.`, 70, () => (180 - 40) / 2, S`The base angles match and share $180 - 40 = 140$ degrees.`),
      F('easy', S`Two remote interior angles of a triangle measure $35^\circ$ and $62^\circ$. Find the exterior angle in degrees.`, 97, () => 35 + 62, S`An exterior angle equals the sum of the two remote interior angles.`),
      F('medium', S`Corresponding angles on two lines measure $(5x - 8)^\circ$ and $(3x + 26)^\circ$. For which $x$ are the lines parallel?`, 17, () => (26 + 8) / (5 - 3), S`The converse requires $5x - 8 = 3x + 26$, so $x = 17$.`),
      F('medium', S`Triangle $PQR$ has angles of $52^\circ$ at $P$ and $52^\circ$ at $Q$. If $PR = 9$ cm, find $QR$ in cm.`, 9, () => 9 * Math.sin(rad(52)) / Math.sin(rad(52)), S`By the converse of the isosceles triangle theorem, sides opposite congruent angles are congruent.`),
      F('medium', S`Point $P$ lies between two parallel lines. Segments from $P$ to one point on each line make acute angles of $38^\circ$ and $47^\circ$ with those lines, both opening to the left. Find the angle at $P$ between the segments, in degrees.`, 85, () => 38 + 47, S`Draw the parallel through $P$. It splits the angle into two alternate interior angles: $38 + 47 = 85$.`, 0, 'Add a third parallel line through P.'),
      F('medium', S`Triangle $ABC$ is congruent to triangle $DEF$ with that vertex order. $AB = 2y + 1$, $DE = 11$, and $BC = 3y$. Find $EF$.`, 15, () => 3 * ((11 - 1) / 2), S`$AB$ matches $DE$, so $y = 5$. Then $EF = BC = 15$.`),
      F('medium', S`Find the error: a student says angle $B$ is $90^\circ$ "because it looks square". The givens are angle $A = 34^\circ$ and angle $C = 58^\circ$ in triangle $ABC$. Find the true measure of angle $B$ in degrees.`, 88, () => 180 - 34 - 58, S`The angle sum gives $88^\circ$. A drawing cannot distinguish 88 from 90 reliably.`),
      F('hard', S`In triangle $ABC$, $AB = AC$. Point $D$ lies on side $AC$ with $BD = BC = AD$. Find the angle at $A$ in degrees.`, 36, () => 180 / 5, S`Let angle $A = t$. Since $AD = BD$, angle $ABD = t$, so angle $BDC = 2t$. Since $BD = BC$, angle $C = 2t$, and angle $B = 2t$. Then $5t = 180$.`, 0, 'Call the angle at A by a letter and chase it around the figure.'),
      F('hard', S`A zigzag runs from the top of two parallel lines to the bottom one, bending at $P$ and then at $Q$. Its acute angle with the top line is $25^\circ$, the angle at $P$ is $60^\circ$, and the angle at $Q$ is $75^\circ$. The bends alternate direction. Find the acute angle with the bottom line in degrees.`, 40, () => 25 + 75 - 60, S`With parallels through each bend, the angles opening one way equal those opening the other: $25 + 75 = 60 + x$, so $x = 40$.`, 0, 'Draw a parallel through each bend and label alternate angles.'),
      F('hard', S`Two sides of a triangle are $8$ and $5$, and the angle opposite the side of length $5$ is $30^\circ$. How many non-congruent triangles fit these data?`, 2, () => { const s = 8 * Math.sin(rad(30)); return 5 > s && 5 < 8 ? 2 : 1; }, S`Drop the height from the vertex between the two sides. It is the short leg of a 30-60-90 triangle with hypotenuse $8$, so it is $4$. Since $4 < 5 < 8$, the side of length 5 reaches the base line at two usable points. This is why SSA is not a congruence test.`)
    ],
    exercises: [
      C('easy', 'Which fact may you take from an unmarked diagram?', 'Point B lies between A and C on the drawn line', [['The two angles that look equal are congruent', 'Angle size cannot be read from appearance. It needs a given or a proof.'], ['The segment that looks level is parallel to the base', 'Parallelism needs a given or a converse theorem, not a visual impression.'], ['The marked point is the midpoint because it looks central', 'A midpoint is a length claim, and lengths are not read from drawings.']], 0, 'Incidence and order on drawn lines are what a figure conventionally records.', 'Think about what survives a slightly inaccurate drawing.'),
      C('easy', 'Which set of matching parts does not prove two triangles congruent in general?', 'Two sides and a non-included angle', [['Three sides', 'SSS is a congruence test.'], ['Two sides and the included angle', 'SAS is a congruence test because the included angle fixes the third side.'], ['Two angles and a non-included side', 'AAS works because the third angle is then determined, which gives ASA.']], 2, 'SSA can produce two different triangles.', 'One pattern lets the third side swing.'),
      C('medium', S`A transversal crosses two lines and makes two alternate interior angles of $65^\circ$ each. Which reason proves that the lines are parallel?`, 'The converse of the alternate interior angle theorem', [['The alternate interior angle theorem', 'That theorem assumes the lines are already parallel, so it would make the argument circular.'], ['CPCTC', 'CPCTC concerns congruent triangles, and none have been established.'], ['The vertical angle theorem', 'Vertical angles sit at one crossing and say nothing about a second line.']], 1, 'You start from angles and end with parallel lines, so you need the converse.', 'Which direction does the arrow run?'),
      C('medium', S`Given $AB = CD$ and $AB \parallel CD$, with $AD$ and $BC$ crossing at $E$. Which test proves triangles $ABE$ and $DCE$ congruent?`, 'ASA, using alternate interior angles at both ends of the equal sides', [['SSS', 'Only one pair of sides is known. The segments to E are not given equal.'], ['SAS, using the vertical angles', 'The vertical angle at E is not between known sides, because AE and DE are unknown.'], ['AAA', 'AAA proves similarity and leaves the size free.']], 3, S`Parallel lines give $\angle BAE \cong \angle CDE$ and $\angle ABE \cong \angle DCE$, and the included sides are equal.`, 'The known side is AB and CD. Find the angles at its two ends.'),
      C('medium', 'A proof says: "The triangles are congruent by CPCTC." What is wrong?', 'CPCTC draws conclusions from a congruence and cannot establish one', [['CPCTC only applies to right triangles', 'It applies to every pair of congruent triangles.'], ['CPCTC only gives angles, never sides', 'It gives both corresponding sides and corresponding angles.'], ['Nothing is wrong', 'The reasoning is circular: the parts are matched only after congruence is proved.']], 2, 'First use a congruence test, then CPCTC.', 'Read what the letters stand for.'),
      C('hard', 'Which statement has a false converse?', 'If two angles are vertical angles, then they are congruent', [['If two sides of a triangle are congruent, then the angles opposite them are congruent', 'Its converse is the converse isosceles theorem, which is true.'], ['If parallel lines are cut by a transversal, then corresponding angles are congruent', 'Its converse is true and is how parallel lines are proved.'], [S`If a triangle is right with hypotenuse $c$, then $a^2 + b^2 = c^2$`, 'The converse of the Pythagorean theorem is true.']], 0, 'Congruent angles need not be vertical: two corners of a square are congruent and far apart.', 'Swap the two halves of each sentence and test it.')
    ],
    multiPart: [
      MP('medium', S`In triangle $ABC$, $AB = AC$, angle $A = 44^\circ$, and side $BC$ is extended past $C$ to $D$.`, [
        P(S`Find angle $ABC$ in degrees.`, 68, () => (180 - 44) / 2, 'Base angles of an isosceles triangle are equal.'),
        P(S`Find the exterior angle $ACD$ in degrees.`, 112, () => 44 + 68, 'It equals the sum of the remote angles A and B.'),
        P(S`Check by the linear pair: subtract your exterior angle from $180^\circ$.`, 68, () => 180 - 112, 'This recovers the base angle at C, so the two routes agree.')
      ], 'Two independent routes gave the same base angle.'),
      MP('hard', S`$\ell \parallel m$. A transversal crosses $\ell$ at $A$ and $m$ at $B$. The bisectors of the two same-side interior angles meet at $P$. The angle at $A$ is $(4x)^\circ$ and the angle at $B$ is $(2x + 30)^\circ$.`, [
        P(S`Find $x$.`, 25, () => (180 - 30) / 6, 'The same-side interior angles are supplementary.'),
        P(S`Find angle $PAB$ in degrees.`, 50, () => 4 * 25 / 2, 'The bisector halves 100 degrees.'),
        P(S`Find angle $PBA$ in degrees.`, 40, () => (2 * 25 + 30) / 2, 'The bisector halves 80 degrees.'),
        P(S`Find angle $APB$ in degrees.`, 90, () => 180 - 50 - 40, 'The half-angles always add to half of 180, so the bisectors meet at a right angle.')
      ], S`The right angle does not depend on $x$: half of $180^\circ$ is always $90^\circ$.`)
    ],
    strategySelect: [
      SS('medium', S`You must show $AB = CD$ in a figure where $AB$ and $CD$ are sides of two different triangles.`, 'Prove the two triangles congruent, then use CPCTC', [['Measure both segments on the figure', 'Measurement checks one drawing and is not a reason.'], ['Prove the triangles similar by AA', 'Similarity gives proportional sides and needs a ratio of 1 as well.'], ['Assume the segments are equal and check for contradictions in the drawing', 'Assuming the goal makes the argument circular.']], 0, 'Congruent triangles are the standard route to equal segments.'),
      SS('hard', S`You must prove that two opposite sides of a quadrilateral are parallel. The givens are only angle measures at the corners.`, 'Use a converse parallel theorem on a side treated as a transversal', [['Extend the sides on the drawing and see that they do not cross', 'The extended lines could cross far off the page.'], ['Use CPCTC immediately', 'No triangle congruence has been shown.'], ['Use the parallel theorem that gives angles from parallel lines', 'That theorem needs the parallel lines you are trying to prove.']], 2, 'Supplementary same-side interior angles imply parallel lines.')
    ],
    flashCards: [
      card('What may appear as a reason in a proof?', 'A given, a definition, a postulate, or a previously proved theorem.'),
      card('What is the converse of "if p, then q"?', '"If q, then p". It needs its own proof.'),
      card('Which triangle patterns are not congruence tests?', 'SSA and AAA. HL is the right-triangle case where two sides and a non-included angle do suffice.'),
      card('When may you use CPCTC?', 'Only after the two triangles have been proved congruent.'),
      card('What does a diagram not prove?', 'Equal lengths, equal angles, right angles, parallels, and midpoints, unless they are given or derived.')
    ],
    verificationHabits: [
      H('Failure condition', 'Redraw the figure badly, keeping only the givens. Every step should still make sense.'),
      H('Special value', 'Test the conclusion in a symmetric case, such as an equilateral triangle. A disagreement shows an error.'),
      H('Limiting case', 'Shrink one angle toward zero and check that the claimed angle relation remains sensible.')
    ],
    counterexamples: [
      X('Two triangles with two equal sides and one equal angle are congruent.', S`With sides $8$ and $5$ and a $30^\circ$ angle opposite the side of length 5, the third side can be $4\sqrt{3} + 3$ or $4\sqrt{3} - 3$.`, 'Two sides and an angle prove congruence in general when the angle lies between the sides (SAS). A right angle opposite the longer side also works (HL). A smaller angle opposite the shorter side, as here, can leave two triangles.'),
      X('Two lines cut by a transversal have equal alternate interior angles.', S`Take lines that meet and cross them with a third line. The alternate interior angles differ by the angle between the two lines.`, 'The equality needs the two lines to be parallel.')
    ]
  });

  /* ===== geometry: quadrilaterals and polygons ===== */
  add('geometry', { after: 'geometric-proof' }, {
    id: 'quadrilaterals-polygons',
    title: 'Quadrilaterals and Polygons',
    description: 'Sort quadrilaterals by what you can prove about them, and count angles in any polygon.',
    foundationRefs: [
      ref('geometry', 'geometric-proof', 'Each quadrilateral property below comes from parallel angles and congruent triangles.'),
      ref('geometry', 'triangles', 'Polygon angle sums come from cutting a polygon into triangles.')
    ],
    prereqRecap: [
      R('Diagonal', 'A segment joining two vertices that are not neighbors.'),
      R('Triangle angle sum', 'In the Euclidean plane, the three interior angles add to $180^\\circ$.'),
      R('Alternate interior angles', 'Congruent when the crossed lines are parallel.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Opposite sides and parallelism</h4><p>Four rigid bars are pinned at their endpoints with opposite bars equal in length. When the frame leans, opposite bars remain parallel because congruent opposite sides force the quadrilateral to be a parallelogram at every angle of lean.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Classifying a quadrilateral as a parallelogram, rectangle, rhombus, or square establishes a fixed set of geometric properties. Sufficient conditions verify that a figure belongs to a class so those properties may be applied directly.</p>`),
    concept: html(S`
<h4>A family, arranged by inclusion</h4>
<p>A <strong>parallelogram</strong> has both pairs of opposite sides parallel. A <strong>rectangle</strong> is a parallelogram with a right angle. A <strong>rhombus</strong> is a parallelogram with four congruent sides. A <strong>square</strong> is both. So every square is a rectangle and a rhombus, and anything proved for parallelograms holds for all three.</p>
<h4>Why parallelogram properties hold</h4>
<p>Draw diagonal $AC$ in parallelogram $ABCD$. Since $AB \parallel CD$ and $BC \parallel DA$, two pairs of alternate interior angles match. Side $AC$ is shared, so triangles $ABC$ and $CDA$ are congruent by ASA. It follows that opposite sides are equal and opposite angles are equal. A second congruence shows that the diagonals bisect each other. Neighboring angles add to $180^\circ$ because they are same-side interior angles.</p>
<h4>Tests that prove a parallelogram</h4>
<p>For a quadrilateral, any one of these is enough: both pairs of opposite sides parallel; both pairs of opposite sides congruent; both pairs of opposite angles congruent; diagonals that bisect each other; or <em>one</em> pair of opposite sides both parallel and congruent. "One pair parallel and the other pair congruent" is not a test, because a slanted-sided trapezoid satisfies it.</p>
<h4>Tests for the special kinds</h4>
<p>A parallelogram with congruent diagonals is a rectangle. A parallelogram with perpendicular diagonals is a rhombus. The word "parallelogram" matters: many other quadrilaterals have congruent or perpendicular diagonals.</p>
<h4>Trapezoids and kites</h4>
<p>In this lesson a <strong>trapezoid</strong> has at least one pair of parallel sides, called bases. Some books require exactly one pair, so check the convention. The <strong>midsegment</strong> joins the midpoints of the other two sides, is parallel to the bases, and has length $(b_1 + b_2)/2$. A <strong>kite</strong> has two separate pairs of congruent neighboring sides. Its diagonals are perpendicular, and one of them bisects the other. A convex kite, or any quadrilateral with perpendicular diagonals that cross inside, has area $d_1 d_2 / 2$.</p>
<h4>Any polygon</h4>
<p>From one vertex of a convex polygon with $n$ sides you can draw $n - 3$ diagonals, which cut it into $n - 2$ triangles. So the interior angles add to $(n-2) \cdot 180^\circ$. For a hexagon that is $4 \cdot 180^\circ = 720^\circ$. Walking once around a convex polygon turns you through one full revolution, so the exterior angles, one per vertex, add to $360^\circ$ for every $n$.</p>
<p>A <strong>regular</strong> polygon has all sides and all angles congruent. Each exterior angle is $360^\circ / n$, and each interior angle is $180^\circ - 360^\circ / n$. A regular decagon has exterior angles of $36^\circ$ and interior angles of $144^\circ$. The total number of diagonals of an $n$-gon is $n(n-3)/2$, since each of $n$ vertices reaches $n-3$ others and each diagonal is counted twice.</p>`),
    definition: html(S`<p>A <strong>polygon</strong> is a closed plane figure made of finitely many segments that meet only at their endpoints, two at each vertex, with neighboring segments not collinear. A polygon with four sides is a <strong>quadrilateral</strong>.</p>`),
    formalDefinitions: [
      D('Parallelogram properties', S`$AB \parallel CD,\; BC \parallel DA$`, S`If a quadrilateral has both pairs of opposite sides parallel, then opposite sides are congruent, opposite angles are congruent, consecutive angles are supplementary, and the diagonals bisect each other.`),
      D('Parallelogram test by one pair', S`$AB \parallel CD$ and $AB = CD$`, S`If the same pair of opposite sides of a simple quadrilateral is both parallel and congruent, then the quadrilateral is a parallelogram.`),
      D('Polygon angle sum', S`$(n-2) \cdot 180^\circ$`, S`The interior angles of a simple polygon with $n \geq 3$ sides in the Euclidean plane add to $(n-2) \cdot 180^\circ$.`),
      D('Exterior angle sum', S`$\sum \theta_{ext} = 360^\circ$`, S`For a convex polygon, taking one exterior angle at each vertex in the same turning direction gives a total of $360^\circ$.`),
      D('Trapezoid midsegment theorem', S`$m = \frac{b_1 + b_2}{2}$`, S`In a trapezoid with bases $b_1$ and $b_2$, the segment joining the midpoints of the two non-base sides is parallel to the bases and has length equal to their average.`)
    ],
    examples: [
      Ex('Identify a shape from coordinates', S`Classify $A(0,0)$, $B(4,1)$, $C(5,5)$, $D(1,4)$.`, [
        ['Test the diagonals', S`The midpoint of $AC$ is $(2.5, 2.5)$, and the midpoint of $BD$ is $(2.5, 2.5)$.`, 'Diagonals that bisect each other prove a parallelogram.'],
        ['Compare neighboring sides', S`$AB = \sqrt{16 + 1} = \sqrt{17}$ and $AD = \sqrt{1 + 16} = \sqrt{17}$.`, 'A parallelogram with equal neighboring sides has all four sides equal.'],
        ['Test for a right angle', S`The slopes of $AB$ and $AD$ are $1/4$ and $4$, with product $1$, not $-1$. It is a rhombus and not a square.`, 'Perpendicular lines with defined slopes have slope product negative one.']
      ]),
      Ex('Find the number of sides', S`Each interior angle of a regular polygon is $156^\circ$. Find $n$.`, [
        ['Switch to the exterior angle', S`$180^\circ - 156^\circ = 24^\circ$.`, 'Interior and exterior angles form a linear pair.'],
        ['Use the full turn', S`$n = 360 / 24 = 15$.`, 'The n equal exterior angles add to 360 degrees.']
      ])
    ],
    background: { title: 'Why hinged shapes lean', content: S`<p>Side lengths fix a triangle (SSS) but not a quadrilateral. That is why a four-bar frame can lean and why builders add a diagonal brace to make it rigid.</p>` },
    stuckGuide: html(S`<ol><li>List what is known: parallels, equal lengths, diagonals, or angles.</li><li>Match that list to a parallelogram test before using a property.</li><li>Draw a diagonal and look for congruent triangles.</li><li>For regular polygons, start with the exterior angle $360^\circ / n$.</li></ol>`),
    selfStudyGuide: guide('Test first, property second', 'Keep track of which direction each statement runs.',
      'Decide which family member the givens prove, then use its properties.',
      'Use a test to earn the name, then apply every property that comes with the name.',
      S`As $n$ grows, each exterior angle $360^\circ / n$ shrinks toward $0^\circ$ and the regular polygon approaches a circle.`,
      'The exterior angle statement as written fails for polygons with an inward corner unless turns are given signs.'),
    universityWalkthrough: walk('Turning numbers', 'Why the exterior angles add to one full turn.', [
      ['Core Argument', S`Walk the boundary of a polygon. At each vertex you turn by the exterior angle. You return facing the start direction after one net revolution, so the signed turns add to $360^\circ$.`],
      ['Worked Transfer Chain', S`Each interior angle is $180^\circ$ minus a turn. Adding over $n$ vertices gives $180n - 360 = 180(n-2)$ degrees, the same result as the triangle cut.`],
      ['Check for Understanding', S`A five-pointed star drawn in one continuous stroke turns $144^\circ$ at each of its five tips; five turns total $720^\circ$, which equals two full revolutions.`]
    ]),
    cliffhanger: next('geometry', 'circles', 'Regular polygons with more and more sides close in on a circle. What happens to their perimeter and area?', 'Study circles'),
    fadedExamples: [faded('easy', S`In parallelogram $ABCD$, angle $A = (2x + 15)^\circ$ and angle $B = (3x - 5)^\circ$.`,
      S`Consecutive angles are supplementary: $(2x+15) + (3x-5) = 180$.`, [
        [S`Solve for $x$.`, 34, S`$5x + 10 = 180$, so $x = 34$.`, 'Combine the constants first.'],
        [S`Find angle $A$ in degrees.`, 83, S`$2(34) + 15 = 83$.`, S`Substitute into $2x + 15$.`],
        [S`Find angle $C$ in degrees.`, 83, S`Opposite angles of a parallelogram are congruent.`, 'C is opposite A.']
      ], 'You used two properties of the same figure.')],
    stepBuilder: [build('medium', S`Order the proof that a parallelogram with congruent diagonals is a rectangle.`, [
      S`In parallelogram $ABCD$, $AC = BD$ is given.`,
      S`$AD = BC$ because opposite sides of a parallelogram are congruent.`,
      S`Triangles $DAB$ and $CBA$ share side $AB$, so they are congruent by SSS.`,
      S`Angle $DAB$ is congruent to angle $CBA$ by CPCTC.`,
      S`These consecutive angles add to $180^\circ$, so each is $90^\circ$.`
    ], 'Equal and supplementary angles must both be right angles.')],
    matching: [{ difficulty: 'easy', instruction: 'Match the diagonal fact to the guaranteed shape.', pairs: [
      { left: 'Diagonals bisect each other', right: 'Parallelogram' },
      { left: 'Bisect each other and are congruent', right: 'Rectangle' },
      { left: 'Bisect each other and are perpendicular', right: 'Rhombus' },
      { left: 'Bisect, congruent, and perpendicular', right: 'Square' }
    ] }],
    freeResponse: [
      F('easy', S`Find the sum of the interior angles of an octagon, in degrees.`, 1080, () => (8 - 2) * 180, S`$(8-2) \cdot 180 = 1080$.`),
      F('easy', S`Find each exterior angle of a regular 12-gon, in degrees.`, 30, () => 360 / 12, S`$360 / 12 = 30$.`),
      F('easy', S`A trapezoid has bases 9 and 17. Find the length of its midsegment.`, 13, () => (9 + 17) / 2, 'The midsegment is the average of the bases.'),
      F('easy', S`How many diagonals does a heptagon have?`, 14, () => 7 * (7 - 3) / 2, S`$7 \cdot 4 / 2 = 14$.`),
      F('medium', S`A kite has diagonals of length 10 cm and 16 cm that cross inside it. Find its area in square centimeters.`, 80, () => 10 * 16 / 2, S`Perpendicular diagonals give area $d_1 d_2 / 2 = 80$.`),
      F('medium', S`A rhombus has diagonals 10 and 24. Find its side length.`, 13, () => Math.hypot(10 / 2, 24 / 2), S`The half-diagonals 5 and 12 are legs of a right triangle.`, 0, 'Diagonals of a rhombus cross at right angles and bisect each other.'),
      F('medium', S`Five angles of a hexagon measure $100^\circ$, $110^\circ$, $120^\circ$, $130^\circ$, and $140^\circ$. Find the sixth, in degrees.`, 120, () => 720 - (100 + 110 + 120 + 130 + 140), S`The six angles add to $720^\circ$.`),
      F('medium', S`A regular polygon has 54 diagonals. How many sides does it have?`, 12, () => (3 + Math.sqrt(9 + 8 * 54)) / 2, S`$n(n-3)/2 = 54$ gives $n^2 - 3n - 108 = 0$, so $n = 12$.`),
      F('medium', S`A garden frame should be a rectangle 6 m by 8 m. Opposite sides already match. What diagonal length in meters confirms the corners are square?`, 10, () => Math.hypot(6, 8), S`Matching opposite sides give a parallelogram. It is a rectangle when a diagonal equals $\sqrt{36 + 64} = 10$, by the converse of the Pythagorean theorem.`),
      F('hard', S`The interior angle of a regular polygon is 8 times its exterior angle. How many sides does it have?`, 18, () => 360 / (180 / 9), S`With exterior angle $e$, $9e = 180$, so $e = 20$ and $n = 18$.`),
      F('hard', S`Parallelogram $PQRS$ has $P(1,2)$, $Q(6,3)$, $R(8,7)$. Find the $y$-coordinate of $S$.`, 6, () => 2 + 7 - 3, S`Diagonals share a midpoint, so $S = P + R - Q = (3, 6)$.`, 0, 'Use the common midpoint of the diagonals.'),
      F('hard', S`An isosceles trapezoid has bases 6 and 16 and slanted sides 13. Find its area.`, 132, () => (6 + 16) / 2 * Math.sqrt(13 ** 2 - ((16 - 6) / 2) ** 2), S`Each overhang is 5, so the height is $\sqrt{169 - 25} = 12$. The area is $11 \cdot 12 = 132$.`)
    ],
    exercises: [
      C('easy', 'Which statement is always true?', 'Every square is a rhombus', [['Every rhombus is a square', 'A rhombus need not have a right angle.'], ['Every parallelogram is a rectangle', 'A leaning parallelogram has no right angle.'], ['Every kite is a parallelogram', 'A kite has equal neighboring sides, and opposite sides need not be parallel.']], 1, 'A square is a parallelogram with four equal sides, so it meets the rhombus definition.', 'Check each claim against the definition on the right side.'),
      C('easy', 'Which condition alone proves that a quadrilateral is a parallelogram?', 'Its diagonals bisect each other', [['Its diagonals are congruent', 'An isosceles trapezoid has congruent diagonals.'], ['Its diagonals are perpendicular', 'A kite can have perpendicular diagonals without being a parallelogram.'], ['One pair of sides is parallel', 'That describes a trapezoid.']], 3, 'Bisecting diagonals give congruent triangles and then both pairs of parallels.', 'Look for the parallelogram test.'),
      C('medium', S`One pair of opposite sides is parallel and the other pair is congruent. What follows?`, 'It may be a parallelogram or an isosceles trapezoid', [['It must be a parallelogram', 'An isosceles trapezoid satisfies the data and is not a parallelogram.'], ['It must be a rectangle', 'Nothing forces a right angle.'], ['No such quadrilateral exists', 'Both parallelograms and isosceles trapezoids exist with these properties.']], 0, 'The test needs the same pair to be parallel and congruent.', 'Sketch a trapezoid with matching slanted sides.'),
      C('medium', 'For a convex polygon, what happens to the exterior angle sum when the number of sides doubles?', 'It stays the same', [['It doubles', 'That is closer to the behavior of the interior sum, which more than doubles.'], ['It halves', 'Each exterior angle of a regular polygon halves, but there are twice as many.'], ['It increases by 360 degrees', 'The walk around the figure is still one revolution.']], 2, 'One trip around is one full turn.', 'Sum the exterior turns made once around the boundary.'),
      C('medium', 'Can a regular polygon have an interior angle of 100 degrees?', S`No, because $360 / 80 = 4.5$ is not a whole number`, [['Yes, it has 5 sides', 'A regular pentagon has interior angles of 108 degrees.'], ['Yes, it has 4 sides', 'A regular quadrilateral has interior angles of 90 degrees.'], ['No, because interior angles must be multiples of 30', 'A regular pentagon with 108 degrees shows this rule is false.']], 0, 'The exterior angle would be 80 degrees, and the number of sides must be a whole number.', 'Compute the exterior angle first.'),
      C('hard', S`In quadrilateral $ABCD$, $AC = BD$ and $AC \perp BD$. Is it necessarily a square?`, 'No, the diagonals might not bisect each other', [['Yes, those two facts define a square', 'A square also needs the diagonals to bisect each other.'], ['No, it must be a rectangle instead', 'A rectangle needs bisecting diagonals too.'], ['No, such a figure has area zero', S`Its area is $AC \cdot BD / 2$, which is positive.`]], 3, 'Slide one diagonal along the other: equal length and the right angle remain while the shape changes.', 'Which parallelogram test is missing?')
    ],
    multiPart: [
      MP('medium', S`A regular hexagon has side length 4.`, [
        P('Find each interior angle in degrees.', 120, () => 180 - 360 / 6, S`$180 - 60 = 120$.`),
        P('Segments from the center cut it into six triangles. Find each central angle in degrees.', 60, () => 360 / 6, 'So each triangle is equilateral with side 4.'),
        P(S`Find the area of the hexagon, to 2 decimal places.`, 41.57, () => 6 * Math.sqrt(3) / 4 * 16, S`Six equilateral triangles of area $4\sqrt{3}$ give $24\sqrt{3} \approx 41.57$.`, 0.005),
        P(S`Check: the area must be less than that of the circle through the vertices. Compute that circle's area, to 2 decimal places.`, 50.27, () => Math.PI * 16, S`$16\pi \approx 50.27$, which exceeds 41.57 as it should.`, 0.005)
      ], 'The regular hexagon splits into equilateral triangles, and the circle bound confirms the size.'),
      MP('hard', S`A trapezoid has parallel sides 8 and 20 and height 9.`, [
        P('Find the midsegment length.', 14, () => (8 + 20) / 2, 'Average the bases.'),
        P('Find the area.', 126, () => 14 * 9, 'Area equals midsegment times height.'),
        P('A diagonal splits it into two triangles. Find the area of the one with base 20.', 90, () => 20 * 9 / 2, 'Its height is the trapezoid height.'),
        P('Find the area of the other triangle and check the total.', 36, () => 8 * 9 / 2, S`$90 + 36 = 126$.`)
      ], 'The trapezoid area formula is the sum of two triangle areas.')
    ],
    strategySelect: [
      SS('medium', 'You know the coordinates of four vertices and want to show the figure is a parallelogram with as little work as possible.', 'Compute the midpoints of the two diagonals', [['Compute all four angles', 'Angles from coordinates take more work and are unnecessary.'], ['Plot the points and judge by eye', 'A plot suggests but does not prove.'], ['Compare only one pair of side lengths', 'One pair of equal sides is not a test.']], 1, 'Two midpoint calculations settle it.'),
      SS('medium', 'You are given one interior angle of a regular polygon and need the number of sides.', S`Find the exterior angle and divide $360^\circ$ by it`, [['Divide 360 by the interior angle', 'The angles that add to 360 are the exterior ones.'], ['Divide 180 by the interior angle', 'This has no basis in either angle sum.'], ['Draw polygons until one matches', 'This is slow and cannot confirm an exact angle.']], 2, 'The exterior angle route is one subtraction and one division.')
    ],
    flashCards: [
      card('Name five parallelogram tests.', 'Both pairs parallel; both pairs of sides congruent; both pairs of angles congruent; diagonals bisect each other; one pair both parallel and congruent.'),
      card('What makes a parallelogram a rectangle?', 'One right angle, or congruent diagonals.'),
      card('What makes a parallelogram a rhombus?', 'Two congruent neighboring sides, or perpendicular diagonals.'),
      card(S`Interior angle sum of an $n$-gon?`, S`$(n-2) \cdot 180^\circ$.`),
      card('Kite diagonal facts?', 'They are perpendicular, and the axis of symmetry bisects the other diagonal.')
    ],
    verificationHabits: [
      H('Special value', S`Test polygon formulas at $n = 3$ and $n = 4$: sums of $180^\circ$ and $360^\circ$.`),
      H('Failure condition', 'Before using a property, confirm a test or definition that grants it.'),
      H('Symmetry', 'A claimed property should survive flipping or relabeling a symmetric figure.'),
      H('Order of magnitude', 'A regular polygon inside a circle has area below the circle area.')
    ],
    counterexamples: [
      X('A quadrilateral with perpendicular diagonals is a rhombus.', 'A kite with sides 5, 5, 8, 8 has perpendicular diagonals and unequal sides.', 'The test assumes the quadrilateral is already a parallelogram.'),
      X('A polygon with all sides equal is regular.', S`A rhombus with angles $60^\circ$ and $120^\circ$ has four equal sides and unequal angles.`, 'Regular requires equal angles as well as equal sides.')
    ]
  });

  /* ===== geometry: transformations and symmetry ===== */
  add('geometry', undefined, {
    id: 'transformations-symmetry',
    title: 'Transformations and Symmetry',
    description: 'Move, flip, turn, and scale figures, then use those moves to define congruence, similarity, and symmetry.',
    foundationRefs: [
      ref('geometry', 'coordinate-geometry', 'Distance and slope verify what a transformation preserves.'),
      ref('geometry', 'triangles', 'Congruence and similarity reappear here as motions.'),
      ref('geometry', 'quadrilaterals-polygons', 'The symmetries of a shape reveal its properties.')
    ],
    prereqRecap: [
      R('Coordinates', 'An ordered pair $(x, y)$ locating a point in the plane.'),
      R('Perpendicular bisector', 'The line through the midpoint of a segment at a right angle to it.'),
      R('Scale factor', 'The ratio of corresponding lengths in similar figures.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Composing two reflections</h4><p>Reflecting a plane figure across one line and then across a second intersecting line restores its original orientation. The composite transformation equals a single rotation about the intersection point through twice the angle between the lines.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Transformations describe "same shape" with a motion instead of a list of parts. The same language applies to curves, graphs, patterns, and, later, matrices.</p>`),
    concept: html(S`
<h4>A transformation is a rule for points</h4>
<p>A <strong>transformation</strong> of the plane sends each point $P$ to exactly one image $P'$, with different points going to different images and every point reached. To transform a figure, transform all of its points.</p>
<h4>The three rigid motions and their rules</h4>
<p>A <strong>translation</strong> slides every point by the same vector: $(x, y) \to (x + a, y + b)$. A <strong>reflection</strong> flips across a mirror line. The line is the perpendicular bisector of each segment from a point to its image. Common rules are $(x, -y)$ for the $x$-axis, $(-x, y)$ for the $y$-axis, and $(y, x)$ for the line $y = x$. A <strong>rotation</strong> turns about a center by a fixed angle, counterclockwise when the angle is positive. About the origin, a $90^\circ$ turn is $(x, y) \to (-y, x)$ and a $180^\circ$ turn is $(x, y) \to (-x, -y)$.</p>
<p>These preserve distance, so they preserve angles and area. Check one case: under the quarter turn, $(3, 4)$ goes to $(-4, 3)$, and both points are 5 units from the origin.</p>
<h4>Orientation</h4>
<p>Read the vertices of a triangle counterclockwise. After a translation or rotation they still run counterclockwise. After a reflection they run clockwise. A composition of two reflections restores orientation.</p>
<h4>Dilation</h4>
<p>A <strong>dilation</strong> with center $O$ and factor $k > 0$ sends $P$ to the point on ray $OP$ at distance $k \cdot OP$. About the origin, $(x, y) \to (kx, ky)$. Every length is multiplied by $k$, every area by $k^2$, and angles stay the same. About another center $(h, m)$, subtract the center, scale, and add it back: $(h + k(x-h),\; m + k(y-m))$.</p>
<h4>Congruence and similarity through motions</h4>
<p>Two figures are <strong>congruent</strong> when a sequence of rigid motions maps one exactly onto the other. They are <strong>similar</strong> when a sequence of rigid motions and dilations does so. This definition covers curves and irregular regions, where comparing sides and angles does not apply. All circles are similar: translate the center, then dilate.</p>
<h4>Order and composition</h4>
<p>Order can matter. Translate $(1, 0)$ right by 2 and then turn a quarter turn: you get $(0, 3)$. Turn first and then translate: you get $(2, 1)$. Two reflections in parallel lines a distance $d$ apart make a translation by $2d$. Two reflections in lines crossing at angle $\theta$ make a rotation by $2\theta$ about the crossing point.</p>
<h4>Symmetry</h4>
<p>A <strong>symmetry</strong> of a figure is a rigid motion that maps the figure onto itself. Doing one symmetry and then another gives a symmetry, "do nothing" counts, and every symmetry can be undone. A collection with these properties is called a <strong>group</strong>. An equilateral triangle has 6 symmetries (3 rotations including $0^\circ$, and 3 reflections), a square has 8, a non-square rectangle has 4, and a regular $n$-gon has $2n$.</p>`),
    definition: html(S`<p>A <strong>rigid motion</strong> (isometry) is a transformation $T$ of the plane with $d(T(P), T(Q)) = d(P, Q)$ for all points $P$ and $Q$.</p>`),
    formalDefinitions: [
      D('Congruence by motion', S`$F \cong G$`, S`Plane figures $F$ and $G$ are congruent if some rigid motion $T$ satisfies $T(F) = G$.`),
      D('Dilation', S`$D_{O,k}$`, S`For a point $O$ and a real number $k > 0$, the dilation fixes $O$ and sends each $P \neq O$ to the point $P'$ on ray $OP$ with $OP' = k \cdot OP$.`),
      D('Similarity', S`$F \sim G$`, S`Figures $F$ and $G$ are similar if a composition of rigid motions and dilations with positive factors maps $F$ onto $G$.`),
      D('Symmetry group', S`$\mathrm{Sym}(F)$`, S`The set of all rigid motions $T$ with $T(F) = F$, with composition as the operation.`),
      D('Two-reflection theorem', S`$r_m \circ r_\ell$`, S`If lines $\ell$ and $m$ meet at $O$ and the angle from $\ell$ to $m$ is $\theta$, then reflecting in $\ell$ and then in $m$ is the rotation about $O$ by $2\theta$.`)
    ],
    examples: [
      Ex('A sequence of motions', S`Reflect $A(2, 5)$ in the $x$-axis, then translate by $(-3, 4)$.`, [
        ['Reflect', S`$(2, 5) \to (2, -5)$.`, 'The x-axis reflection changes the sign of y.'],
        ['Translate', S`$(2, -5) \to (-1, -1)$.`, 'A translation adds the vector to each coordinate.']
      ]),
      Ex('Prove similarity with motions', S`Show the circle $x^2 + y^2 = 4$ is similar to $(x-5)^2 + (y-1)^2 = 36$.`, [
        ['Dilate', S`Dilate about the origin by factor 3. The radius changes from 2 to 6.`, 'A dilation multiplies all distances from its center by k.'],
        ['Translate', S`Translate by $(5, 1)$.`, 'This moves the center without changing size.'],
        ['Conclude', S`The composition maps the first circle onto the second, so they are similar with ratio 3.`, 'This is the definition of similarity.']
      ])
    ],
    background: { title: 'Symmetry beyond shapes', content: S`<p>A symmetry is any change that leaves something looking the same. Crystals, wallpaper patterns, and the laws of physics are all studied through the changes that leave them unchanged.</p>` },
    stuckGuide: html(S`<ol><li>Track one or two key points, then the rest follow.</li><li>For a rotation or dilation about another center, subtract the center first.</li><li>To identify a motion, compare orientation: reversed means an odd number of reflections.</li><li>For symmetry counts, follow where one vertex and one neighbor can go.</li></ol>`),
    selfStudyGuide: guide('Seeing figures as objects that move', 'Always ask what stays fixed.',
      'Describe a motion precisely: type, plus its vector, mirror, center, angle, or factor.',
      'Apply coordinate rules point by point, then check a distance.',
      S`A dilation with $k = 1$ changes nothing. As $k$ approaches $0$, the image shrinks toward the center.`,
      'A shear preserves area but not lengths, so rigid-motion conclusions do not apply to it.'),
    universityWalkthrough: walk('Counting a symmetry group', 'A short argument gives the size for regular polygons.', [
      ['Core Argument', S`A symmetry of a regular $n$-gon permutes its vertices and preserves neighbors. Vertex 1 has $n$ possible destinations. Its neighbor then has 2 choices. Both choices are realized, so the group has $2n$ elements.`],
      ['Worked Transfer Chain', S`For a square, let $r$ be the quarter turn and $s$ a reflection. Doing $r$ then $s$ gives a different reflection from $s$ then $r$, so the group is not commutative.`],
      ['Check for Understanding', S`A non-square rhombus has 4 symmetries: two diagonal reflections, the half turn, and the identity.`]
    ]),
    cliffhanger: next('trigonometry', 'right-triangle-ratios', 'Dilations keep every angle and every side ratio. So can an angle alone tell you a ratio of sides?', 'Begin trigonometry'),
    fadedExamples: [faded('medium', S`Dilate $P(7, 5)$ by factor 3 about $C(1, 2)$.`,
      S`Subtract the center: $P - C = (6, 3)$.`, [
        [S`Scale the difference and give its $x$-part.`, 18, S`$3 \cdot 6 = 18$.`, 'Multiply by the factor.'],
        [S`Add the center back. What is the image $x$-coordinate?`, 19, S`$1 + 18 = 19$.`, 'Add the x-coordinate of C.'],
        [S`What is the image $y$-coordinate?`, 11, S`$2 + 3 \cdot 3 = 11$.`, 'Repeat for y.']
      ], 'Subtract, scale, add back: the same pattern handles rotations.')],
    stepBuilder: [build('medium', S`Order the steps that rotate $P(4, 3)$ by $90^\circ$ about $C(1, 1)$.`, [
      S`Subtract the center: $(3, 2)$.`,
      S`Apply $(x, y) \to (-y, x)$: $(-2, 3)$.`,
      S`Add the center: $(-1, 4)$.`,
      S`Check: both $CP$ and $CP'$ equal $\sqrt{13}$.`
    ], 'Rotate about the origin after moving the center there.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each rule to the motion.', pairs: [
      { left: S`$(x, y) \to (-x, y)$`, right: 'Reflection in the y-axis' },
      { left: S`$(x, y) \to (y, x)$`, right: S`Reflection in $y = x$` },
      { left: S`$(x, y) \to (-y, x)$`, right: 'Quarter turn counterclockwise' },
      { left: S`$(x, y) \to (x - 2, y + 5)$`, right: 'Translation' }
    ] }],
    freeResponse: [
      F('easy', S`Translate $(4, -1)$ by $(-6, 3)$. Give the image $x$-coordinate.`, -2, () => 4 - 6, S`The image is $(-2, 2)$.`),
      F('easy', S`Reflect $(3, 8)$ in the $x$-axis. Give the image $y$-coordinate.`, -8, () => 2 * 0 - 8, S`The rule is $(x, -y)$.`),
      F('easy', S`A regular pentagon is turned about its center. What is the smallest positive angle, in degrees, that maps it onto itself?`, 72, () => 360 / 5, S`$360 / 5 = 72$.`),
      F('easy', S`A figure of area 7 is dilated by factor 4. Find the image area.`, 112, () => 7 * 4 ** 2, S`Area scales by $k^2 = 16$.`),
      F('medium', S`Rotate $(5, -2)$ by $90^\circ$ counterclockwise about the origin. Give the image $y$-coordinate.`, 5, () => Math.round(5 * Math.sin(rad(90)) - 2 * Math.cos(rad(90))), S`$(-y, x) = (2, 5)$.`),
      F('medium', S`A map uses a dilation with factor $1/2000$. A field has area 8000 square meters. Find its area on the map in square centimeters.`, 20, () => 8000 * 10000 / 2000 ** 2, S`$8000 \text{ m}^2 = 8 \times 10^7 \text{ cm}^2$. Divide by $4 \times 10^6$ to get 20.`),
      F('medium', S`Reflect in the line $x = 1$, then in the line $x = 6$. The result is a translation. How far does each point move?`, 10, () => 2 * (6 - 1), 'Two parallel mirrors translate by twice their separation.'),
      F('medium', S`Two mirror lines cross at $35^\circ$. Reflecting in one and then the other rotates figures by what angle, in degrees?`, 70, () => 2 * 35, 'The rotation angle is twice the angle between the mirrors.'),
      F('medium', S`How many symmetries does a regular octagon have?`, 16, () => 2 * 8, S`$2n = 16$: eight rotations and eight reflections.`),
      F('hard', S`Reflect $(6, 2)$ in the line $y = x + 1$. Give the image $x$-coordinate.`, 1, () => 2 - 1, S`Move the line to $y = x$ by shifting down 1: the point becomes $(6, 1)$. Swap to $(1, 6)$ and shift back up to $(1, 7)$.`, 0, 'Shift so the mirror passes through the origin, reflect, then shift back.'),
      F('hard', S`A half turn sends $(2, 9)$ to $(8, -3)$. Give the $x$-coordinate of its center.`, 5, () => (2 + 8) / 2, 'A half turn places the center at the midpoint of each point and its image.'),
      F('hard', S`A dilation sends $(2, 1)$ to $(5, 1)$ and $(4, 3)$ to $(11, 7)$. Find the scale factor.`, 3, () => Math.hypot(11 - 5, 7 - 1) / Math.hypot(4 - 2, 3 - 1), S`Image distance divided by original distance is $\frac{6\sqrt2}{2\sqrt2} = 3$.`, 0, 'A dilation multiplies the distance between any two points by k.')
    ],
    exercises: [
      C('easy', 'Which transformation does not preserve distance?', 'A dilation with factor 2', [['A translation', 'Sliding keeps every distance.'], ['A reflection', 'Flipping keeps every distance while reversing orientation.'], ['A rotation', 'Turning keeps every distance.']], 3, 'Factor 2 doubles all lengths.', 'Which one changes size?'),
      C('easy', 'Which motion reverses the orientation of a triangle?', 'A reflection', [['A translation', 'A slide keeps the vertex order.'], ['A rotation by 180 degrees', 'A half turn keeps the vertex order, even though the figure looks upside down.'], ['Two reflections in a row', 'The second reflection restores the orientation.']], 0, 'One flip swaps clockwise and counterclockwise.', 'Compare the vertex order before and after reflecting across a line.'),
      C('medium', S`A rigid motion fixes no point and keeps every segment parallel to its image, in the same direction. What is it?`, 'A translation', [['A rotation', 'A rotation by a nonzero angle fixes its center and changes directions.'], ['A reflection', 'A reflection fixes every point of its mirror.'], ['The identity', 'The identity fixes every point.']], 1, 'Unchanged directions and no fixed point mean a nonzero slide.', 'Which motions have fixed points?'),
      C('medium', 'Which figure has a half-turn symmetry but, in general, no line of symmetry?', 'A parallelogram that is neither a rectangle nor a rhombus', [['An isosceles trapezoid', 'It has a line of symmetry and no half-turn symmetry unless it is a rectangle.'], ['An equilateral triangle', 'It has three mirror lines and no half turn.'], ['A kite that is not a rhombus', 'It has a mirror line and no half turn.']], 2, 'The half turn about the diagonal crossing maps it to itself.', 'Check the effect of a half turn about the intersection of the diagonals.'),
      C('medium', 'Are all rectangles similar to one another?', 'No, their side ratios can differ', [['Yes, all their angles are equal', 'Equal angles suffice for triangles, not for quadrilaterals.'], ['Yes, a dilation can always fix the lengths', 'A dilation multiplies both sides by the same factor, so the ratio stays.'], ['No, because rectangles can be rotated', 'Rotation never prevents similarity.']], 0, 'A 1 by 2 rectangle cannot be scaled into a 1 by 3 rectangle.', 'What does a dilation keep?'),
      C('hard', S`$T$ is a translation by $(4, 0)$ and $R$ is a half turn about the origin. What is "first $T$, then $R$"?`, S`A half turn about $(-2, 0)$`, [[S`A half turn about $(2, 0)$`, S`That is the other order: first $R$, then $T$.`], ['A translation by (-4, 0)', 'The composition reverses directions, so it cannot be a translation.'], ['A half turn about the origin', 'The origin moves to (-4, 0), so it is not fixed.']], 3, S`$(x, y) \to (-x - 4, -y)$, which fixes $(-2, 0)$.`, 'Compose the coordinate rules and solve for the fixed point.')
    ],
    multiPart: [
      MP('medium', S`Triangle $ABC$ has $A(0,0)$, $B(3,0)$, $C(0,4)$. Apply a dilation of factor 2 about the origin.`, [
        P('Find the image hypotenuse length.', 10, () => 2 * Math.hypot(3, 4), 'The original hypotenuse 5 doubles.'),
        P('Find the original area.', 6, () => 3 * 4 / 2, 'Half the product of the legs.'),
        P('Find the image area.', 24, () => 6 * 2 ** 2, 'Area scales by the square of the factor.'),
        P('Check with the image legs: compute half their product.', 24, () => 6 * 8 / 2, 'Both routes give 24.')
      ], 'Lengths scale by k and areas by k squared.'),
      MP('hard', S`Point $P(5, 1)$ is reflected in the $x$-axis, then in the line $y = x$.`, [
        P(S`Give the $y$-coordinate after the first reflection.`, -1, () => 2 * 0 - 1, S`The point is $(5, -1)$.`),
        P(S`Give the $x$-coordinate after the second reflection.`, -1, () => [5, 2 * 0 - 1].reverse()[0], S`Swapping gives $(-1, 5)$.`),
        P('The mirrors cross at 45 degrees. What rotation angle in degrees does the theorem predict?', 90, () => 2 * 45, 'Twice the angle between the mirrors.'),
        P(S`Check: apply the quarter turn $(x, y) \to (-y, x)$ to $P$ and give the $y$-coordinate.`, 5, () => Math.round(5 * Math.sin(rad(90)) + Math.cos(rad(90))), S`It gives $(-1, 5)$, matching the two reflections.`)
      ], 'Two reflections made one quarter turn.')
    ],
    strategySelect: [
      SS('medium', 'You must show that two irregular curved outlines are congruent.', 'Exhibit rigid motions that carry one exactly onto the other', [['Compare corresponding side lengths', 'Curved outlines have no sides to compare.'], ['Show they have the same area', 'Different shapes can share an area.'], ['Show they have the same perimeter', 'Equal perimeter does not fix shape.']], 1, 'The motion definition applies to any figure.'),
      SS('hard', 'You need to rotate a figure about the point (3, 7).', 'Translate the center to the origin, rotate, and translate back', [['Apply the origin rotation rule directly', 'That turns the figure about the origin and lands it in the wrong place.'], ['Rotate, then translate by (3, 7) without translating first', 'The missing first shift leaves the center moved.'], ['Dilate by factor 1 about (3, 7)', 'That changes nothing and performs no rotation.']], 0, 'Shifting the center to the origin, turning, and shifting back works for every center.')
    ],
    flashCards: [
      card('What does a rigid motion preserve?', 'Distances, and therefore angles and areas.'),
      card('Define similarity by transformations.', 'Some composition of rigid motions and dilations maps one figure onto the other.'),
      card('Two reflections in crossing lines give what?', 'A rotation about the crossing point by twice the angle between the lines.'),
      card(S`How many symmetries does a regular $n$-gon have?`, S`$2n$: $n$ rotations and $n$ reflections.`),
      card(S`How does a dilation with factor $k$ change area?`, S`It multiplies area by $k^2$.`)
    ],
    verificationHabits: [
      H('Special value', 'Check the rule on the center or a mirror point: it should not move.'),
      H('Conservation', 'For a rigid motion, recompute one distance after the move. It must not change.'),
      H('Sign', 'Test a quarter turn on (1, 0). It should land at (0, 1).'),
      H('Symmetry', 'Count symmetries two ways: list them, and count destinations of a vertex times choices for its neighbor.')
    ],
    counterexamples: [
      X('Order never matters when combining transformations.', S`Translating $(1,0)$ right by 2 and then turning $90^\circ$ gives $(0,3)$. The other order gives $(2,1)$.`, 'Composition is order dependent in general.'),
      X('A map that preserves area is a rigid motion.', S`The shear $(x, y) \to (x + y, y)$ keeps areas but sends $(0,1)$ to $(1,1)$, changing its distance from the origin from 1 to $\sqrt{2}$.`, 'Rigid motions must preserve every distance.')
    ]
  });
  /* ===== trigonometry: right-triangle ratios ===== */
  add('trigonometry', { first: true }, {
    id: 'right-triangle-ratios',
    title: 'Right-Triangle Ratios',
    description: 'Use similar triangles to define sine, cosine, and tangent, then measure heights and distances you cannot reach.',
    foundationRefs: [
      ref('geometry', 'triangles', 'Supplies similarity by two angles and the Pythagorean theorem.'),
      ref('geometry', 'transformations-symmetry', 'Dilations keep angles and side ratios.')
    ],
    prereqRecap: [
      R('AA similarity', 'Two triangles with two pairs of congruent angles are similar.'),
      R('Pythagorean theorem', 'In a right triangle, $a^2 + b^2 = c^2$, where $c$ is the hypotenuse.'),
      R('Ratio', 'A comparison of two quantities by division.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Indirect height measurement</h4><p>From a point 20 meters from the base of a tree on level ground, the line of sight to the top makes a $35^\circ$ angle with the horizontal. Together with the right angle at the base, that distance and angle determine the height of the tree above eye level.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> All right triangles with a given acute angle are similar, so the ratios of their side lengths depend only on that angle. Computing these ratios once allows them to be applied to right triangles of any scale.</p>`),
    concept: html(S`
<h4>Naming the sides</h4>
<p>Pick an acute angle $\theta$ in a right triangle. The <strong>hypotenuse</strong> is the side opposite the right angle. The <strong>opposite</strong> leg faces $\theta$. The <strong>adjacent</strong> leg touches $\theta$ and is not the hypotenuse. If you switch to the other acute angle, the opposite and adjacent legs swap names.</p>
<h4>Why the ratios are fixed</h4>
<p>Take two right triangles that share an acute angle $\theta$. Each has a right angle and an angle $\theta$, so they are similar by AA. Corresponding sides are proportional, so opposite divided by hypotenuse is the same number in both. That number gets a name:</p>
<p>$$\sin\theta = \frac{\text{opp}}{\text{hyp}}, \quad \cos\theta = \frac{\text{adj}}{\text{hyp}}, \quad \tan\theta = \frac{\text{opp}}{\text{adj}}.$$</p>
<p>In a 3-4-5 triangle, the angle facing the side of length 3 has $\sin\theta = 0.6$, $\cos\theta = 0.8$, and $\tan\theta = 0.75$. A 30-40-50 triangle gives the same three numbers.</p>
<h4>Two special triangles</h4>
<p>Cut a square of side 1 along a diagonal. The legs are 1 and 1 and the hypotenuse is $\sqrt 2$, so $\sin 45^\circ = \cos 45^\circ = \sqrt2/2$ and $\tan 45^\circ = 1$.</p>
<p>Cut an equilateral triangle of side 2 down its axis. The halves have hypotenuse 2, short leg 1, and long leg $\sqrt{4-1} = \sqrt3$. So $\sin 30^\circ = 1/2$, $\cos 30^\circ = \sqrt3/2$, and $\sin 60^\circ = \sqrt3/2$.</p>
<h4>Solving for a side or an angle</h4>
<p>Choose the ratio that contains the side you know and the side you want. For the tree, the horizontal distance is adjacent and the height above your eye is opposite, so $\tan 35^\circ = h/20$ and $h = 20\tan 35^\circ \approx 14.0$ m. Then add your eye height. To recover an angle from a ratio, use an inverse function: if $\tan\theta = 0.75$, then $\theta = \arctan 0.75 \approx 36.87^\circ$. Set your calculator to degrees.</p>
<p>An <strong>angle of elevation</strong> is measured up from the horizontal. An <strong>angle of depression</strong> is measured down from the horizontal. The depression from a cliff top equals the elevation from the boat below, because the two horizontals are parallel.</p>
<h4>The altitude to the hypotenuse</h4>
<p>In a right triangle, drop the altitude $h$ from the right angle. It splits the hypotenuse $c$ into pieces $p$ and $q$. Each small triangle shares an acute angle with the big one, so all three are similar. From the two small ones, $h/p = q/h$, so $h^2 = pq$: the altitude is the <strong>geometric mean</strong> of the pieces. From a small one and the big one, $a^2 = cp$ and $b^2 = cq$, where $p$ lies next to leg $a$. Adding gives $a^2 + b^2 = c(p+q) = c^2$, a second proof of the Pythagorean theorem. With $p = 4$ and $q = 9$, $h = 6$.</p>`),
    definition: html(S`<p>For an acute angle $\theta$ of a right triangle, $\sin\theta$, $\cos\theta$, and $\tan\theta$ are the ratios opposite to hypotenuse, adjacent to hypotenuse, and opposite to adjacent.</p>`),
    formalDefinitions: [
      D('Trigonometric ratios of an acute angle', S`$\sin\theta, \cos\theta, \tan\theta$`, S`Let $0^\circ < \theta < 90^\circ$ be an angle in a right triangle with hypotenuse $c$, opposite leg $a$, and adjacent leg $b$. Then $\sin\theta = a/c$, $\cos\theta = b/c$, and $\tan\theta = a/b$. AA similarity makes these independent of the triangle chosen.`),
      D('Cofunction identity', S`$\sin\theta = \cos(90^\circ - \theta)$`, S`For $0^\circ < \theta < 90^\circ$, the sine of $\theta$ equals the cosine of its complement, because one leg is opposite one acute angle and adjacent to the other.`),
      D('Altitude geometric mean theorem', S`$h^2 = pq$`, S`In a right triangle, the altitude from the right angle to the hypotenuse has length equal to the geometric mean of the two segments it cuts on the hypotenuse.`),
      D('Leg geometric mean theorem', S`$a^2 = cp$`, S`In a right triangle with hypotenuse $c$, each leg is the geometric mean of $c$ and the segment of the hypotenuse adjacent to that leg.`)
    ],
    examples: [
      Ex('A ladder against a wall', S`A 5 m ladder makes a $70^\circ$ angle with level ground. How high does it reach on a vertical wall?`, [
        ['Label', 'The ladder is the hypotenuse. The height is opposite the 70 degree angle.', 'Naming sides tells you which ratio to use.'],
        ['Write the ratio', S`$\sin 70^\circ = h/5$.`, 'Sine links opposite and hypotenuse.'],
        ['Solve', S`$h = 5\sin 70^\circ \approx 4.70$ m.`, 'The answer is below 5 m, as a leg must be.']
      ]),
      Ex('Two sightings', S`From point $A$ the elevation of a tower top is $30^\circ$. After walking 40 m closer on level ground it is $60^\circ$. Find the height, ignoring eye height.`, [
        ['Name the unknowns', S`Let $h$ be the height and $x$ the distance from the second point.`, 'Two unknowns need two equations.'],
        ['Write both ratios', S`$h = x\tan 60^\circ$ and $h = (x+40)\tan 30^\circ$.`, 'Each sighting gives a right triangle with the same height.'],
        ['Solve', S`$x\sqrt3 = (x+40)/\sqrt3$, so $3x = x + 40$ and $x = 20$. Then $h = 20\sqrt3 \approx 34.6$ m.`, 'Multiplying by the positive number root three keeps the equation equivalent.']
      ])
    ],
    background: { title: 'Tables before calculators', content: S`<p>Surveyors and astronomers once read these ratios from printed tables computed by hand. The idea that made the tables possible is the one above: similar triangles let one number serve every size.</p>` },
    stuckGuide: html(S`<ol><li>Sketch the triangle and mark the right angle.</li><li>Label hypotenuse, opposite, and adjacent from the angle you are using.</li><li>Pick the ratio with one known side and one unknown side.</li><li>Check that a leg comes out shorter than the hypotenuse.</li></ol>`),
    selfStudyGuide: guide('Choosing the ratio', 'The labels depend on which angle you stand at.',
      'Turn a situation into a right triangle with one known side and one known acute angle, or two known sides.',
      'Label sides from the chosen angle, write one ratio, solve, and keep extra digits until the end.',
      S`As $\theta$ approaches $90^\circ$, $\sin\theta$ approaches 1, $\cos\theta$ approaches 0, and $\tan\theta$ grows without bound.`,
      'These side ratios need a right angle. Other triangles need an altitude or the laws of sines and cosines.'),
    universityWalkthrough: walk('Similarity as the source', 'Why a function of an angle alone exists.', [
      ['Core Argument', 'A ratio defined from one triangle would be useless if it changed with size. AA similarity proves it does not, so the ratio is a function of the angle.'],
      ['Worked Transfer Chain', S`A road rises 6 m over 100 m of horizontal distance. Its angle is $\arctan 0.06 \approx 3.43^\circ$. A road sign calls this a 6 percent grade: the grade is the tangent.`],
      ['Check for Understanding', S`If $\sin\theta = 5/13$, find $\cos\theta$ without finding $\theta$. The missing leg is 12, so $\cos\theta = 12/13$.`]
    ]),
    cliffhanger: next('trigonometry', 'angle-measure-radians', 'Right triangles stop at 90 degrees. How do you measure a wheel that has turned seven times?', 'Measure any angle'),
    fadedExamples: [faded('medium', S`A right triangle has hypotenuse 25 and the altitude from the right angle cuts off a segment of length 9 next to leg $a$.`,
      S`Use $a^2 = cp$ with $c = 25$ and $p = 9$.`, [
        [S`Find leg $a$.`, 15, S`$a^2 = 225$, so $a = 15$.`, 'Multiply, then take the positive root.'],
        [S`Find the altitude $h$.`, 12, S`$h^2 = 9 \cdot 16 = 144$.`, 'The other segment is 25 minus 9.'],
        [S`Find the other leg $b$.`, 20, S`$b^2 = 25 \cdot 16 = 400$.`, 'Use the other segment.']
      ], 'The 15-20-25 triangle confirms all three results.')],
    stepBuilder: [build('easy', S`Order the solution: the elevation to a kite is $40^\circ$ and the taut string is 60 m long. Find its height above the hand.`, [
      'Draw a right triangle with the string as hypotenuse.',
      'The height is opposite the 40 degree angle.',
      S`Write $\sin 40^\circ = h/60$.`,
      S`Solve: $h = 60 \sin 40^\circ \approx 38.6$ m.`
    ], 'Sine connects the known hypotenuse to the unknown opposite side.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each value.', pairs: [
      { left: S`$\sin 30^\circ$`, right: S`$1/2$` }, { left: S`$\cos 30^\circ$`, right: S`$\sqrt3/2$` },
      { left: S`$\tan 45^\circ$`, right: S`$1$` }, { left: S`$\tan 60^\circ$`, right: S`$\sqrt3$` }
    ] }],
    freeResponse: [
      F('easy', S`A right triangle has legs 7 (opposite $\theta$) and 24 (adjacent). Find $\sin\theta$.`, 0.28, () => 7 / Math.hypot(7, 24), S`The hypotenuse is 25, so $\sin\theta = 7/25$.`, 1e-6),
      F('easy', S`In a 30-60-90 triangle the hypotenuse is 14. Find the side opposite $30^\circ$.`, 7, () => 14 * Math.sin(rad(30)), 'The short leg is half the hypotenuse.', 1e-9),
      F('easy', S`A 45-45-90 triangle has legs of length $3\sqrt2$. Find the hypotenuse.`, 6, () => 3 * Math.SQRT2 * Math.SQRT2, S`Multiply a leg by $\sqrt2$.`, 1e-9),
      F('easy', S`The altitude to the hypotenuse cuts it into pieces of 3 and 12. Find the altitude.`, 6, () => Math.sqrt(3 * 12), S`$h^2 = 36$.`),
      F('medium', S`From 25 m away on level ground, the elevation of a tree top is $32^\circ$. Your eyes are 1.6 m high. Find the tree height in meters, to 1 decimal place.`, 17.2, () => 25 * Math.tan(rad(32)) + 1.6, S`$25 \tan 32^\circ \approx 15.62$, plus 1.6 gives 17.2.`, 0.05, 'The elevation is measured from eye level, so the ratio gives only the height above your eyes.'),
      F('medium', S`A ramp must rise 0.75 m at an angle of $4.8^\circ$. Find the length along the ramp in meters, to 2 decimal places.`, 8.96, () => 0.75 / Math.sin(rad(4.8)), S`The ramp is the hypotenuse, so $L = 0.75 / \sin 4.8^\circ$.`, 0.005),
      F('medium', S`From the top of a 60 m cliff, the angle of depression to a boat is $22^\circ$. Find the horizontal distance to the boat in meters, to the nearest meter.`, 149, () => 60 / Math.tan(rad(22)), S`The elevation from the boat is also $22^\circ$, so $d = 60/\tan 22^\circ \approx 149$.`, 0.5),
      F('medium', S`A roof rises 5 units for every 12 units of horizontal run. Find its angle with the horizontal in degrees, to 1 decimal place.`, 22.6, () => Math.atan(5 / 12) * 180 / Math.PI, S`$\theta = \arctan(5/12)$.`, 0.05),
      F('medium', S`$\theta$ is acute and $\cos\theta = 8/17$. Find $\tan\theta$.`, 1.875, () => Math.sqrt(17 ** 2 - 8 ** 2) / 8, S`The missing leg is 15, so $\tan\theta = 15/8$.`, 1e-6),
      F('hard', S`From point $A$ the elevation of a peak is $25^\circ$. From point $B$, 500 m closer on level ground, it is $40^\circ$. Find the height in meters, to the nearest meter.`, 525, () => 500 / (1 / Math.tan(rad(25)) - 1 / Math.tan(rad(40))), S`The horizontal distances are $h/\tan 25^\circ$ and $h/\tan 40^\circ$, and they differ by 500. So $h\left(\frac{1}{\tan 25^\circ} - \frac{1}{\tan 40^\circ}\right) = 500$, where the bracket is about $0.9528$, and $h \approx 525$.`, 0.5, 'Write each horizontal distance in terms of h, then subtract.'),
      F('hard', S`A right triangle has legs 6 and 8. Find the length of the altitude to the hypotenuse.`, 4.8, () => 6 * 8 / Math.hypot(6, 8), S`Twice the area is $6 \cdot 8 = 10h$.`, 1e-6, 'Compute the area two ways.'),
      F('hard', S`A regular pentagon is inscribed in a circle of radius 10. Find its side length, to 2 decimal places.`, 11.76, () => 2 * 10 * Math.sin(rad(36)), S`Split a central triangle of angle $72^\circ$ into two right triangles: $s = 20\sin 36^\circ$.`, 0.005, 'Drop a perpendicular from the center to one side.')
    ],
    exercises: [
      C('easy', S`For the angle $\theta$, which ratio is $\frac{\text{adjacent}}{\text{hypotenuse}}$?`, S`$\cos\theta$`, [[S`$\sin\theta$`, 'Sine uses the opposite leg.'], [S`$\tan\theta$`, 'Tangent does not use the hypotenuse.'], [S`$1/\cos\theta$`, 'This is hypotenuse over adjacent, the reciprocal.']], 1, 'Cosine compares the adjacent leg with the hypotenuse.', 'Recall the three definitions.'),
      C('easy', S`$\sin 28^\circ$ equals which of these?`, S`$\cos 62^\circ$`, [[S`$\cos 28^\circ$`, 'The same angle gives the other leg.'], [S`$\sin 62^\circ$`, 'Sine of the complement is the cosine of the original angle.'], [S`$\tan 62^\circ$`, 'Tangent is a ratio of legs and can exceed 1.']], 2, 'Complementary angles swap opposite and adjacent.', 'What is 90 minus 28?'),
      C('medium', S`You double every side of a right triangle. What happens to $\tan\theta$?`, 'It stays the same', [['It doubles', 'Both legs double, so their ratio does not change.'], ['It is multiplied by 4', 'Areas scale by 4, ratios of lengths do not.'], ['It halves', 'Nothing divides the ratio by two.']], 0, 'Similar triangles share ratios.', 'Think about what a dilation keeps.'),
      C('medium', S`A student computes $h = 20\tan 35^\circ$ and gets about 9.48. What went wrong?`, 'The calculator was in radian mode', [['Tangent was the wrong ratio', 'Tangent is correct for a known adjacent leg and an unknown opposite leg.'], ['The angle should be subtracted from 90', 'That would give about 28.6, the height for a different angle.'], ['The student should have divided by 20', 'Solving $h/20 = \\tan 35^\\circ$ requires multiplication.']], 3, S`In radian mode $\tan 35 \approx 0.4738$, giving 9.48 instead of 14.0.`, 'Estimate: tan 35 degrees is about 0.7.'),
      C('medium', 'In triangle ABC the angle at C is not a right angle. Can you write sin A as BC divided by AB?', 'No, the ratio definition needs a right angle at C', [['Yes, this holds in every triangle', 'An equilateral triangle gives a ratio of 1, but sin 60 degrees is not 1.'], ['Yes, if AB is the longest side', 'Being longest does not create a right angle.'], ['Only if A is obtuse', 'An obtuse angle A cannot sit in a right triangle at all.']], 2, 'First drop an altitude to make a right triangle.', 'Test an equilateral triangle.'),
      C('hard', S`As an acute angle $\theta$ increases, which statement is true?`, S`$\sin\theta$ and $\tan\theta$ increase while $\cos\theta$ decreases`, [['All three increase', 'The adjacent leg shrinks relative to the hypotenuse, so cosine falls.'], ['All three stay below 1', 'Tangent exceeds 1 past 45 degrees.'], [S`$\sin\theta$ increases at a steady rate`, 'Sine of 30 is 0.5 and sine of 60 is about 0.87, not 1.0, so the rate is not steady.']], 1, 'With a fixed hypotenuse, the opposite leg grows and the adjacent leg shrinks.', 'Track how the opposite and adjacent legs change for a fixed hypotenuse as the angle increases.')
    ],
    multiPart: [
      MP('medium', S`A 6 m pole casts a 4.5 m shadow on level ground.`, [
        P('Find the tangent of the elevation angle of the sun, to 2 decimal places.', 1.33, () => 6 / 4.5, S`$6/4.5 = 4/3$.`, 0.004),
        P('Find the elevation angle in degrees, to 1 decimal place.', 53.1, () => Math.atan(6 / 4.5) * 180 / Math.PI, S`$\arctan(4/3) \approx 53.13^\circ$.`, 0.05),
        P('At the same moment a building casts a 33 m shadow. Find its height in meters.', 44, () => 33 * 6 / 4.5, 'Same angle, same ratio.'),
        P('Check: find the distance from the roof to the tip of the shadow, in meters.', 55, () => Math.hypot(44, 33), S`It is 55, a scaled 3-4-5 triangle.`)
      ], 'One ratio measured on a small object scales to a large one.'),
      MP('hard', S`A right triangle has hypotenuse $c = 10$ and an acute angle of $30^\circ$. Drop the altitude from the right angle.`, [
        P(S`Find the leg opposite $30^\circ$.`, 5, () => 10 * Math.sin(rad(30)), 'Half the hypotenuse.', 1e-9),
        P('Find the hypotenuse segment next to that leg.', 2.5, () => 25 / 10, S`$a^2 = cp$ gives $p = 2.5$.`, 1e-9),
        P('Find the altitude, to 2 decimal places.', 4.33, () => Math.sqrt(2.5 * 7.5), S`$h = \sqrt{2.5 \cdot 7.5}$.`, 0.005),
        P(S`Check: compute $h$ as $5 \sin 60^\circ$, to 2 decimal places.`, 4.33, () => 5 * Math.sin(rad(60)), 'The second route agrees.', 0.005)
      ], 'The geometric mean and the sine ratio give the same altitude.')
    ],
    strategySelect: [
      SS('medium', 'You know a horizontal distance and an angle of elevation and want the height.', 'Use tangent', [['Use sine', 'Sine needs the slanted line of sight, which you do not have.'], ['Use cosine', 'Cosine links the distance with the line of sight, not the height.'], ['Use the Pythagorean theorem', 'It needs two sides, and you know only one.']], 0, 'Tangent links the two legs.'),
      SS('hard', 'Two elevation angles are measured from points a known distance apart, and the base of the object is unreachable.', 'Write the height from both triangles and solve the two equations', [['Average the two angles and use tangent once', 'Averaging angles has no geometric meaning here.'], ['Treat the known distance as the adjacent leg of one angle', 'That distance is between observers, not to the base.'], ['Use the 30-60-90 ratios', 'Those apply only to those particular angles.']], 3, 'The shared height links two unknown distances.')
    ],
    flashCards: [
      card('Why does a trigonometric ratio depend only on the angle?', 'Right triangles with the same acute angle are similar by AA.'),
      card(S`Exact values of $\sin 30^\circ$, $\sin 45^\circ$, $\sin 60^\circ$?`, S`$1/2$, $\sqrt2/2$, $\sqrt3/2$.`),
      card('What is an angle of depression?', 'The angle measured downward from the horizontal to the line of sight.'),
      card('State the altitude geometric mean theorem.', S`$h^2 = pq$, where $p$ and $q$ are the hypotenuse segments.`),
      card('What is the grade of a road in trigonometric terms?', 'The tangent of its angle of incline.')
    ],
    verificationHabits: [
      H('Order of magnitude', 'Sine and cosine of an acute angle lie between 0 and 1. A leg longer than the hypotenuse signals an error.'),
      H('Special value', S`Compare with $45^\circ$: below it the opposite leg is shorter than the adjacent leg.`),
      H('Dimensions', 'A ratio has no unit. A side length carries the unit of the given side.'),
      H('Limiting case', 'Let the angle approach 0 degrees: the height should approach 0.')
    ],
    counterexamples: [
      X('Doubling an angle doubles its sine.', S`$\sin 30^\circ = 0.5$ but $\sin 60^\circ \approx 0.866$, not 1.`, 'Sine is not proportional to the angle.'),
      X('Opposite divided by hypotenuse gives the sine in any triangle.', 'In an equilateral triangle every side ratio is 1, while the sine of 60 degrees is about 0.866.', 'The triangle must have a right angle.')
    ]
  });

  /* ===== trigonometry: radian measure ===== */
  add('trigonometry', { after: 'right-triangle-ratios' }, {
    id: 'angle-measure-radians',
    title: 'Angle Measure and Radians',
    description: 'Measure turns of any size by arc length over radius, then find arcs, sectors, and rotation speeds.',
    foundationRefs: [
      ref('geometry', 'circles', 'Circumference, area, arcs, and sectors.'),
      ref('trigonometry', 'right-triangle-ratios', 'Reference angles reduce any angle to an acute one.')
    ],
    prereqRecap: [
      R('Circumference', 'A circle of radius $r$ has circumference $2\\pi r$.'),
      R('Circle area', 'A circle of radius $r$ has area $\\pi r^2$.'),
      R('Proportion', 'A fraction of a full turn takes the same fraction of the circumference and area.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Intrinsic angle measure</h4><p>Dividing a full turn into $360^\circ$ is a historical convention. Radian measure defines an angle directly from circle geometry as the ratio of intercepted arc length to radius.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Radians tie an angle to a length. The arc formula becomes $s = r\theta$ with no conversion factor, and later the derivative of sine becomes cosine with no extra constant.</p>`),
    concept: html(S`
<h4>Angles as rotations</h4>
<p>Place the vertex at the origin with one ray, the <strong>initial side</strong>, along the positive $x$-axis. Turn a second ray, the <strong>terminal side</strong>, away from it. Counterclockwise turns are positive and clockwise turns negative. A rotation can exceed one full turn, so $750^\circ$ and $-90^\circ$ are meaningful angles.</p>
<h4>The radian</h4>
<p>Draw a circle of radius $r$ about the vertex. The <strong>radian measure</strong> of a central angle is the arc length it cuts off divided by the radius: $\theta = s/r$. A bigger circle gives a longer arc in the same proportion, because circles are similar, so the ratio depends only on the angle. It is a length over a length and carries no unit. One radian cuts an arc equal to the radius, about $57.3^\circ$.</p>
<h4>Converting</h4>
<p>A full turn has arc $2\pi r$, so it measures $2\pi r / r = 2\pi$ radians. Therefore $180^\circ = \pi$ radians. Multiply degrees by $\pi/180$ to get radians, and radians by $180/\pi$ to get degrees. For example, $150^\circ = 150\pi/180 = 5\pi/6$.</p>
<h4>Coterminal and reference angles</h4>
<p>Angles that end on the same terminal side are <strong>coterminal</strong>. They differ by whole turns: $\theta + 2\pi k$ for an integer $k$. To place $17\pi/3$, subtract $2\cdot 2\pi = 12\pi/3$ to get $5\pi/3$.</p>
<p>The <strong>reference angle</strong> is the acute angle between the terminal side and the $x$-axis. For an angle $\theta$ in $[0, 2\pi)$ it is $\theta$ in quadrant I, $\pi - \theta$ in II, $\theta - \pi$ in III, and $2\pi - \theta$ in IV. For $5\pi/3$, in quadrant IV, it is $\pi/3$. The next lesson defines sine and cosine for every angle. Their values there match the values at the reference angle, with a sign set by the quadrant.</p>
<h4>Arcs and sectors</h4>
<p>Rearranging the definition gives $s = r\theta$. A sector is the fraction $\theta/(2\pi)$ of the disk, so its area is $\frac{\theta}{2\pi}\cdot \pi r^2 = \frac12 r^2\theta$. Both formulas require radians. With $r = 6$ cm and $\theta = 2$, the arc is 12 cm and the area is 36 cm$^2$.</p>
<h4>Angular speed</h4>
<p><strong>Angular speed</strong> $\omega$ is angle turned per unit time. A point at radius $r$ on a rotating body then has linear speed $v = r\omega$, obtained by dividing $s = r\theta$ by time. A wheel at 120 revolutions per minute turns $240\pi$ radians per minute, which is $4\pi$ radians per second. A point 0.3 m from the axle moves at $0.3\cdot 4\pi \approx 3.77$ m/s.</p>`),
    definition: html(S`<p>The radian measure of a central angle is $\theta = s/r$, the directed arc length divided by the radius.</p>`),
    formalDefinitions: [
      D('Radian measure', S`$\theta = s/r$`, S`For a circle of radius $r > 0$ and a rotation that sweeps a directed arc of length $s$ (positive counterclockwise, counting full turns), the radian measure is $s/r$.`),
      D('Coterminal angles', S`$\theta + 2\pi k$`, S`Two angles in standard position are coterminal if and only if their radian measures differ by $2\pi k$ for some integer $k$.`),
      D('Reference angle', S`$\theta_{ref}$`, S`For an angle in standard position whose terminal side is not on an axis, the reference angle is the acute angle between the terminal side and the $x$-axis.`),
      D('Arc and sector', S`$s = r\theta,\; A = \tfrac12 r^2\theta$`, S`In a circle of radius $r$, a central angle of $\theta$ radians with $0 \leq \theta \leq 2\pi$ cuts an arc of length $r\theta$ and a sector of area $r^2\theta/2$.`),
      D('Linear and angular speed', S`$v = r\omega$`, S`A point at distance $r$ from a fixed axis of a body rotating with angular speed $\omega$ radians per unit time moves with speed $r\omega$.`)
    ],
    examples: [
      Ex('A large negative angle', S`Find the coterminal angle in $[0, 2\pi)$ and the reference angle for $-11\pi/4$.`, [
        ['Add full turns', S`$-11\pi/4 + 4\pi = 5\pi/4$.`, 'Two turns of $8\\pi/4$ keep the terminal side.'],
        ['Locate', S`$5\pi/4$ lies between $\pi$ and $3\pi/2$, in quadrant III.`, 'Compare with the quadrant boundaries.'],
        ['Reduce', S`$5\pi/4 - \pi = \pi/4$.`, 'In quadrant III subtract a half turn.']
      ]),
      Ex('A windshield wiper', S`A blade covers the region from 10 cm to 50 cm from its pivot and sweeps $110^\circ$. Find the area cleaned.`, [
        ['Convert', S`$\theta = 110\pi/180 = 11\pi/18$.`, 'The sector formula needs radians.'],
        ['Subtract sectors', S`$A = \tfrac12(50^2 - 10^2)\theta = 1200\theta$.`, 'The cleaned region is a large sector minus a small one.'],
        ['Evaluate', S`$A = 1200 \cdot 11\pi/18 \approx 2304$ cm$^2$.`, 'The unit is square length because $\\theta$ has no unit.']
      ])
    ],
    background: { title: 'Sixties and circles', content: S`<p>The 360 degree turn comes from ancient base-sixty arithmetic, where 360 divides evenly in many ways. The radian arrived much later, when calculus made the natural ratio useful.</p>` },
    stuckGuide: html(S`<ol><li>Check whether the angle is in degrees or radians before using a formula.</li><li>Sketch the terminal side and name the quadrant.</li><li>For rotation problems, convert revolutions to radians by multiplying by $2\pi$.</li><li>Track units: radians can be dropped, seconds and meters cannot.</li></ol>`),
    selfStudyGuide: guide('Turning into length', 'One definition produces every formula here.',
      'Connect an angle with an arc, an area, or a speed.',
      'Convert to radians, apply the ratio definition, then check units.',
      S`A full turn gives $s = 2\pi r$ and $A = \pi r^2$, the familiar circle formulas.`,
      'With the angle in degrees, $s = r\\theta$ overstates the arc by a factor of about 57.3.'),
    universityWalkthrough: walk('Small angles', 'A first look at why radians suit calculus.', [
      ['Core Argument', S`For a small angle, the arc $r\theta$ and the vertical height $r\sin\theta$ nearly coincide, so $\sin\theta \approx \theta$ when $\theta$ is in radians.`],
      ['Worked Transfer Chain', S`$\sin 0.1 \approx 0.09983$, within 0.2 percent of 0.1. An object 1 m wide seen from 100 m spans about 0.01 radians.`],
      ['Check for Understanding', S`Estimate the width of an object spanning 0.002 radians at 3 km. The estimate is $3000 \cdot 0.002 = 6$ m.`]
    ]),
    cliffhanger: next('trigonometry', 'unit-circle', 'How are sine and cosine defined on the unit circle for angles of any size, including obtuse and negative rotations?', 'Extend to the unit circle'),
    fadedExamples: [faded('medium', S`A sector has arc length 10 cm and area 40 cm$^2$.`,
      S`Since $s = r\theta$, the area is $\tfrac12 r^2\theta = \tfrac12 rs$.`, [
        [S`Find $r$ in cm.`, 8, S`$40 = \tfrac12 \cdot r \cdot 10$, so $r = 8$.`, 'Solve the area equation for r.'],
        [S`Find $\theta$ in radians.`, 1.25, S`$10/8 = 1.25$.`, 'Divide arc by radius.'],
        ['Find the perimeter of the sector in cm.', 26, S`$10 + 2 \cdot 8 = 26$.`, 'Include both radii.']
      ], 'Arc and area together fix the whole sector.')],
    stepBuilder: [build('medium', S`Order the steps to find the reference angle of $1000^\circ$.`, [
      S`Subtract two full turns: $1000^\circ - 720^\circ = 280^\circ$.`,
      S`Identify the quadrant: $280^\circ$ lies in quadrant IV.`,
      S`Use the quadrant IV rule: $360^\circ - 280^\circ$.`,
      S`The reference angle is $80^\circ$.`
    ], 'First find the coterminal angle, then the quadrant, then reduce.')],
    matching: [{ difficulty: 'easy', instruction: 'Match degrees with radians.', pairs: [
      { left: S`$45^\circ$`, right: S`$\pi/4$` }, { left: S`$120^\circ$`, right: S`$2\pi/3$` },
      { left: S`$270^\circ$`, right: S`$3\pi/2$` }, { left: S`$210^\circ$`, right: S`$7\pi/6$` }
    ] }],
    freeResponse: [
      F('easy', S`Convert $135^\circ$ to radians, to 3 decimal places.`, 2.356, () => 135 * Math.PI / 180, S`$3\pi/4 \approx 2.356$.`, 0.0005),
      F('easy', S`Convert $7\pi/12$ radians to degrees.`, 105, () => 7 / 12 * 180, S`$7 \cdot 15 = 105$.`, 1e-9),
      F('easy', S`Find the angle in $[0^\circ, 360^\circ)$ coterminal with $-50^\circ$.`, 310, () => -50 + 360, 'Add one turn.'),
      F('easy', S`A circle has radius 9 cm. Find the arc length in cm for a central angle of 1.5 radians.`, 13.5, () => 9 * 1.5, S`$s = r\theta$.`),
      F('medium', S`Find the reference angle of $290^\circ$ in degrees.`, 70, () => 360 - 290, 'Quadrant IV.'),
      F('medium', S`A sprinkler reaches 8 m and sweeps $135^\circ$. Find the watered area in square meters, to 1 decimal place.`, 75.4, () => 0.5 * 64 * rad(135), S`$\tfrac12 \cdot 64 \cdot 3\pi/4 = 24\pi$.`, 0.05),
      F('medium', S`A fan turns at 90 revolutions per minute. Find its angular speed in radians per second, to 2 decimal places.`, 9.42, () => 90 * 2 * Math.PI / 60, S`$3\pi \approx 9.42$.`, 0.005),
      F('medium', S`A bicycle wheel of radius 0.35 m turns at 3 revolutions per second without slipping. Find the bicycle speed in m/s, to 2 decimal places.`, 6.6, () => 0.35 * 3 * 2 * Math.PI, S`$v = r\omega = 0.35 \cdot 6\pi$.`, 0.005),
      F('medium', S`Find the radian measure of the angle between the hands of a clock at 4:00, taking the smaller angle, to 3 decimal places.`, 2.094, () => 4 / 12 * 2 * Math.PI, S`Four of twelve equal parts is $2\pi/3$.`, 0.0005),
      F('hard', S`The minute hand of a clock is 14 cm long. How far does its tip travel in 100 minutes, in cm, to 1 decimal place?`, 146.6, () => 14 * (100 / 60) * 2 * Math.PI, S`It turns $5/3$ revolutions, or $10\pi/3$ radians.`, 0.05),
      F('hard', S`Two pulleys share a belt that does not slip. The radii are 12 cm and 4 cm. The large one turns at 50 revolutions per minute. Find the rate of the small one in revolutions per minute.`, 150, () => 50 * 12 / 4, S`Equal belt speed gives $r_1\omega_1 = r_2\omega_2$.`, 0, 'What do the two rims share?'),
      F('hard', S`A sector has perimeter 20 and radius $r$. Which $r$ gives the largest area?`, 5, () => { let best = 1; for (let i = 100; i <= 1000; i++) { const r = i / 100; if (r * (20 - 2 * r) / 2 > best * (20 - 2 * best) / 2) best = r; } return best; }, S`The area is $\tfrac12 r(20 - 2r) = 10r - r^2$, a parabola with vertex at $r = 5$.`, 0, 'Write the arc as 20 minus two radii.')
    ],
    exercises: [
      C('easy', 'What is one radian?', 'The central angle whose arc equals the radius', [['The central angle whose arc equals the diameter', 'That angle measures 2 radians.'], ['One 360th of a turn', 'That is one degree.'], ['The angle of an equilateral triangle', S`That is $\pi/3 \approx 1.047$ radians, slightly more than one.`]], 0, 'Arc over radius equals 1.', 'Use $\\theta = s / r$.'),
      C('easy', 'Which angle is coterminal with 40 degrees?', S`$-320^\circ$`, [[S`$220^\circ$`, 'Adding a half turn points the opposite way.'], [S`$-40^\circ$`, 'This is the reflection of the terminal side in the x-axis.'], [S`$320^\circ$`, 'This also reflects the terminal side across the x-axis.']], 2, '40 minus 360 is -320.', 'Coterminal angles differ by whole turns.'),
      C('medium', S`A student finds the arc for $r = 5$ and $\theta = 60^\circ$ as $s = 300$. What is the error?`, 'The angle was not converted to radians', [['The formula should be $s = r / \\theta$', 'The definition gives arc equals radius times angle.'], ['The radius should be doubled', 'The formula uses the radius.'], ['The answer is correct', 'The whole circle is only about 31.4 long.']], 1, S`$s = 5\pi/3 \approx 5.24$.`, 'Compare with the circumference.'),
      C('medium', 'Two points sit on a spinning disk, one twice as far from the center. How do their speeds compare?', 'The outer point has the same angular speed and twice the linear speed', [['Both have the same linear speed', 'The outer point covers a longer circle in the same time.'], ['The outer point has twice the angular speed', 'A rigid disk turns every point through the same angle.'], ['The inner point moves faster', 'Its path is shorter for the same period.']], 3, S`$v = r\omega$ with a shared $\omega$.`, 'Which quantity is shared by all points?'),
      C('medium', S`In which quadrant does an angle of $4$ radians end?`, 'Third', [['First', '4 radians is well past a quarter turn of about 1.57.'], ['Second', '4 is past the half turn of about 3.14.'], ['Fourth', '4 has not reached three quarters of a turn, about 4.71.']], 1, S`$\pi < 4 < 3\pi/2$.`, 'Compare with multiples of $\\pi/2$.'),
      C('hard', 'A sector keeps its central angle while the radius triples. What happens to arc length and area?', 'Arc triples and area becomes nine times larger', [['Both triple', 'Area depends on the square of the radius.'], ['Both become nine times larger', 'Arc length is linear in the radius.'], ['Arc stays fixed and area triples', 'The arc grows with the radius at a fixed angle.']], 2, 'This is dilation: lengths by k, areas by k squared.', 'Look at the power of r in each formula.')
    ],
    multiPart: [
      MP('medium', S`A Ferris wheel of radius 18 m turns once every 6 minutes.`, [
        P('Find the angular speed in radians per minute, to 3 decimal places.', 1.047, () => 2 * Math.PI / 6, S`$\pi/3$.`, 0.0005),
        P('Find the speed of a seat in m/min, to 2 decimal places.', 18.85, () => 18 * 2 * Math.PI / 6, S`$v = r\omega = 6\pi$.`, 0.005),
        P('How far does a seat travel in 2 minutes, to 2 decimal places?', 37.7, () => 18 * (2 * Math.PI / 3), S`A third of a turn: $12\pi$.`, 0.005),
        P('Check: compute one third of the circumference, to 2 decimal places.', 37.7, () => 2 * Math.PI * 18 / 3, 'Both routes agree.', 0.005)
      ], 'Angular speed converts time into angle, and the radius converts angle into distance.'),
      MP('hard', S`Take Earth as a sphere of radius 6370 km. Two towns lie on one meridian at latitudes $12^\circ$ N and $30^\circ$ N.`, [
        P('Find the central angle between them in radians, to 4 decimal places.', 0.3142, () => rad(30 - 12), S`$18^\circ = \pi/10$.`, 0.00005),
        P('Find the north-south distance in km, to the nearest km.', 2001, () => 6370 * rad(18), S`$6370\pi/10 \approx 2001$.`, 0.5),
        P(S`Earth turns once in 24 hours. A town at the equator moves at what speed in km/h, to the nearest km/h?`, 1668, () => 2 * Math.PI * 6370 / 24, S`$v = r\omega$ with $\omega = \pi/12$ per hour.`, 0.5),
        P(S`Check the first distance as a fraction of a full meridian circle: what percent is $18^\circ$ of $360^\circ$?`, 5, () => 18 / 360 * 100, '5 percent of about 40024 km is 2001 km.')
      ], 'One formula handles distances along the ground and speeds from rotation.')
    ],
    strategySelect: [
      SS('medium', 'You need the quadrant and the reference angle of a very large angle such as 2000 degrees.', 'Remove whole turns, then compare the remainder with the quadrant boundaries', [['Divide the angle by 360 and use the quotient as the new angle', 'The quotient counts turns; the remainder is the angle.'], ['Subtract 180 repeatedly and ignore how many times', 'An odd number of half turns points the terminal side the opposite way.'], ['Treat it as 2000 radians', 'That changes the angle entirely.']], 1, S`$2000^\circ - 5 \cdot 360^\circ = 200^\circ$, which lies in quadrant III with reference angle $20^\circ$.`),
      SS('medium', 'You know a wheel radius and its revolutions per second and want the rim speed.', S`Convert revolutions to radians per second, then use $v = r\omega$`, [['Multiply radius by revolutions per second', S`This drops the factor $2\pi$ per revolution.`], [S`Use $A = \tfrac12 r^2 \theta$`, 'That gives area, not speed.'], ['Divide the revolutions by the radius', 'The units do not give a speed.']], 2, 'Each revolution is $2\\pi$ radians.')
    ],
    flashCards: [
      card('Define radian measure.', 'Directed arc length divided by radius.'),
      card('How do you convert degrees to radians?', S`Multiply by $\pi/180$.`),
      card('What are coterminal angles?', 'Angles with the same terminal side; they differ by whole turns.'),
      card('Give the sector area formula and its unit requirement.', S`$A = r^2\theta/2$ with $\theta$ in radians.`),
      card('Relate linear and angular speed.', S`$v = r\omega$.`)
    ],
    verificationHabits: [
      H('Dimensions', 'Arc length has length units and sector area has squared length units.'),
      H('Limiting case', S`Set $\theta = 2\pi$: the formulas must give the full circumference and area.`),
      H('Order of magnitude', 'One radian is about 57 degrees. A conversion far from that ratio is wrong.'),
      H('Sign', 'Negative angles are clockwise; check the quadrant before assigning signs.')
    ],
    counterexamples: [
      X(S`$s = r\theta$ works with any angle unit.`, S`With $r = 1$ and a full turn entered as 360, it predicts an arc of 360 instead of $2\pi \approx 6.28$.`, 'The formula assumes radian measure.'),
      X('Angles with the same reference angle are coterminal.', S`$30^\circ$ and $150^\circ$ share the reference angle $30^\circ$ and end in different quadrants.`, 'Coterminal angles must differ by whole turns.')
    ]
  });

  /* ===== trigonometry: trigonometric equations ===== */
  add('trigonometry', { after: 'trig-identities' }, {
    id: 'trig-equations',
    title: 'Trigonometric Equations and Inverse Functions',
    description: 'Find every solution, handle multiple angles and quadratic forms, and use inverse functions within their ranges.',
    foundationRefs: [
      ref('trigonometry', 'unit-circle', 'Solutions are points on the circle.'),
      ref('trigonometry', 'trig-identities', 'Identities rewrite an equation in one function.'),
      ref('intermediate-algebra', 'quadratic-equations', 'Quadratic-type equations reduce to factoring or the formula.')
    ],
    prereqRecap: [
      R('Unit circle', 'The point at angle $\\theta$ is $(\\cos\\theta, \\sin\\theta)$.'),
      R('Period', 'Sine and cosine repeat every $2\\pi$; tangent repeats every $\\pi$.'),
      R('One-to-one', 'A function with an inverse gives each output only once.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Multiple solutions of trigonometric equations</h4><p>A calculator returns $30^\circ$ for $\arcsin(1/2)$, while $150^\circ$, $390^\circ$, and infinitely many other angles also satisfy $\sin x = 1/2$. Solving trigonometric equations requires writing every solution family using periodicity and unit-circle symmetry.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Because periodic functions repeat their values, an equation such as $\sin x = a$ has infinitely many solutions. Solving these equations requires describing the complete solution set, whereas inverse trigonometric functions select a single principal value from a restricted range.</p>`),
    concept: html(S`
<h4>Two families per turn</h4>
<p>To solve $\sin x = a$ with $|a| \leq 1$, intersect the horizontal line $y = a$ with the unit circle; for $|a| < 1$, this line meets the circle at two points. If $\alpha = \arcsin a$, the solutions are $x = \alpha + 2\pi k$ or $x = \pi - \alpha + 2\pi k$, where $k$ is any integer. For $\cos x = a$ the two points mirror each other in the $x$-axis: $x = \pm\arccos a + 2\pi k$. For $\tan x = a$, one family covers everything: $x = \arctan a + \pi k$. If $|a| > 1$, sine and cosine equations have no real solution.</p>
<h4>Multiple angles</h4>
<p>For $\sin 3x = \tfrac12$, solve for the whole angle first: $3x = \pi/6 + 2\pi k$ or $5\pi/6 + 2\pi k$. Then divide <em>every</em> term by 3: $x = \pi/18 + 2\pi k/3$ or $5\pi/18 + 2\pi k/3$. On $[0, 2\pi)$ each family gives 3 values, so there are 6. Dividing before adding the period loses solutions.</p>
<h4>Quadratic type</h4>
<p>In $2\cos^2 x - \cos x - 1 = 0$, set $u = \cos x$. Then $(2u+1)(u-1) = 0$, so $\cos x = -\tfrac12$ or $\cos x = 1$. On $[0, 2\pi)$ this gives $x = 0, 2\pi/3, 4\pi/3$. Reject any value of $u$ outside $[-1, 1]$. If two functions appear, use an identity to keep one, such as $\sin^2 x = 1 - \cos^2 x$.</p>
<p>Never divide by an expression that can be zero. In $\sin x \cos x = \sin x$, dividing by $\sin x$ erases solutions. Factor instead: $\sin x(\cos x - 1) = 0$. Squaring both sides can add false solutions, so test each one.</p>
<h4>Inverse functions need restricted domains</h4>
<p>Sine takes each value many times, so it has no inverse on all real numbers. Keep a piece where it takes every value exactly once. The standard choices give: $\arcsin$ outputs in $[-\pi/2, \pi/2]$, $\arccos$ outputs in $[0, \pi]$, and $\arctan$ outputs in $(-\pi/2, \pi/2)$. The inverse returns one angle; the equation may have infinitely many.</p>
<h4>Composing the two</h4>
<p>$\sin(\arcsin a) = a$ for every $a$ in $[-1, 1]$. The other order returns $x$ only if $x$ already lies in the output range: $\arcsin(\sin x) = x$ for $x \in [-\pi/2, \pi/2]$. Otherwise find the angle in that range with the same sine. So $\arcsin(\sin(5\pi/6)) = \pi/6$. For mixed pairs, draw a triangle: if $\theta = \arccos(3/5)$, then $\sin\theta = 4/5$, positive because $\theta \in [0, \pi]$.</p>`),
    definition: html(S`<p>A <strong>trigonometric equation</strong> asks for all angles that make a statement about trigonometric functions true. Its <strong>general solution</strong> lists them with an integer parameter.</p>`),
    formalDefinitions: [
      D('General solution for sine', S`$\sin x = a$`, S`For real $a$ with $|a| \leq 1$ and $\alpha = \arcsin a$, $\sin x = a$ if and only if $x = \alpha + 2\pi k$ or $x = \pi - \alpha + 2\pi k$ for some integer $k$.`),
      D('General solutions for cosine and tangent', S`$\pm\arccos a + 2\pi k$`, S`For $|a| \leq 1$, $\cos x = a$ exactly when $x = \pm\arccos a + 2\pi k$. For any real $a$, $\tan x = a$ exactly when $x = \arctan a + \pi k$. Here $k$ is an integer.`),
      D('Arcsine and arccosine', S`$\arcsin, \arccos$`, S`For $a \in [-1, 1]$, $\arcsin a$ is the unique $y \in [-\pi/2, \pi/2]$ with $\sin y = a$, and $\arccos a$ is the unique $y \in [0, \pi]$ with $\cos y = a$.`),
      D('Arctangent', S`$\arctan$`, S`For every real $a$, $\arctan a$ is the unique $y \in (-\pi/2, \pi/2)$ with $\tan y = a$.`),
      D('Composition rule', S`$\arccos(\cos x)$`, S`$\arccos(\cos x) = x$ if and only if $x \in [0, \pi]$, while $\cos(\arccos a) = a$ for all $a \in [-1, 1]$.`)
    ],
    examples: [
      Ex('A hidden quadratic in cosine', S`Solve $2\sin^2 x + 3\cos x = 0$ for $x \in [0, 2\pi)$.`, [
        ['Use one function', S`$2(1 - \cos^2 x) + 3\cos x = 0$, so $2\cos^2 x - 3\cos x - 2 = 0$.`, 'The Pythagorean identity holds for every x.'],
        ['Factor', S`$(2\cos x + 1)(\cos x - 2) = 0$.`, 'A product is zero exactly when a factor is zero.'],
        ['Reject and solve', S`$\cos x = 2$ is impossible. $\cos x = -\tfrac12$ gives $x = 2\pi/3, 4\pi/3$.`, 'Cosine stays between -1 and 1.']
      ]),
      Ex('A tide model', S`Water depth is $d(t) = 5 + 2\cos(\pi t/6)$ meters, $t$ in hours. When in $0 \leq t \lt 12$ is the depth 4 m?`, [
        ['Isolate', S`$\cos(\pi t/6) = -\tfrac12$.`, 'Subtract 5 and divide by 2.'],
        ['Solve for the angle', S`$\pi t/6 = 2\pi/3$ or $4\pi/3$.`, 'These are both points with cosine $-1/2$ in one turn.'],
        ['Solve for time', S`$t = 4$ or $t = 8$.`, 'Multiply by $6/\\pi$. The period is 12 hours.']
      ])
    ],
    background: { title: 'Choosing a branch', content: S`<p>The ranges of the inverse functions are agreements. They are chosen to be single unbroken pieces containing the acute angles, so that right-triangle answers come out as expected.</p>` },
    stuckGuide: html(S`<ol><li>Isolate one trigonometric function, or factor.</li><li>Find the reference angle and the quadrants where the sign fits.</li><li>Add the period to the whole angle, then solve for $x$.</li><li>List the values in the requested interval and substitute one back.</li></ol>`),
    selfStudyGuide: guide('All solutions, no extras', 'Count solutions on the circle before computing them.',
      'Find the complete solution set on the stated interval or in general form.',
      'Reduce to a basic equation, write both families, then restrict.',
      S`$\sin x = 1$ has only one point per turn, so the two families merge.`,
      S`Equations such as $\cos x = x$ mix an angle with a plain number and need a graph or numerical method.`),
    universityWalkthrough: walk('Inverses as choices', 'An inverse exists only after a choice of domain.', [
      ['Core Argument', 'A function has an inverse on a set where it is one-to-one. Restricting sine to the interval from $-\\pi/2$ to $\\pi/2$ makes it increasing, so each value occurs once.'],
      ['Worked Transfer Chain', S`Find $\arccos(\cos 4)$. Since $4 > \pi$, use $\cos 4 = \cos(2\pi - 4)$. The value $2\pi - 4 \approx 2.283$ lies in $[0, \pi]$.`],
      ['Check for Understanding', S`Find $\arctan(\tan 2)$. The answer is $2 - \pi \approx -1.142$.`]
    ]),
    cliffhanger: next('trigonometry', 'law-sines-cosines', 'An inverse sine returns only an acute or negative angle. What happens when a triangle needs the obtuse one?', 'Solve any triangle'),
    fadedExamples: [faded('medium', S`Solve $\tan 2x = 1$ on $[0^\circ, 360^\circ)$.`,
      S`$2x = 45^\circ + 180^\circ k$, so $x = 22.5^\circ + 90^\circ k$.`, [
        ['How many solutions lie in the interval?', 4, S`$k = 0, 1, 2, 3$.`, 'Add 90 until you pass 360.'],
        ['Give the largest solution in degrees.', 292.5, S`$22.5 + 270 = 292.5$.`, 'Use k = 3.'],
        ['Give the sum of all solutions in degrees.', 630, S`$22.5 + 112.5 + 202.5 + 292.5 = 630$.`, 'List them first.']
      ], 'Dividing the period along with the angle found all four.')],
    stepBuilder: [build('medium', S`Order the solution of $\sin x \cos x = \sin x$ on $[0, 2\pi)$.`, [
      S`Move everything to one side: $\sin x \cos x - \sin x = 0$.`,
      S`Factor: $\sin x(\cos x - 1) = 0$.`,
      S`Set each factor to zero: $\sin x = 0$ or $\cos x = 1$.`,
      S`Solve: $x = 0$ or $x = \pi$.`
    ], 'Factoring keeps the solutions that division would remove.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each inverse function to its range.', pairs: [
      { left: S`$\arcsin$`, right: S`$[-\pi/2, \pi/2]$` },
      { left: S`$\arccos$`, right: S`$[0, \pi]$` },
      { left: S`$\arctan$`, right: S`$(-\pi/2, \pi/2)$` }
    ] }],
    freeResponse: [
      F('easy', S`Find $\arccos(-1/2)$ in degrees.`, 120, () => Math.acos(-0.5) * 180 / Math.PI, 'The range of arccos runs from 0 to 180 degrees.', 1e-6),
      F('easy', S`Find the smallest positive solution of $\sin x = \sqrt3/2$ in degrees.`, 60, () => Math.asin(Math.sqrt(3) / 2) * 180 / Math.PI, 'The reference angle is 60 degrees.', 1e-6),
      F('easy', S`How many solutions does $\cos x = 0.3$ have on $[0, 2\pi)$?`, 2, () => Array.from({ length: 3600 }, (_, i) => i).filter(i => (Math.cos(i * Math.PI / 1800) - 0.3) * (Math.cos((i + 1) * Math.PI / 1800) - 0.3) < 0).length, 'One in quadrant I and one in quadrant IV.'),
      F('easy', S`Solve $\tan x = -1$ on $(90^\circ, 270^\circ)$. Give $x$ in degrees.`, 135, () => Math.atan(-1) * 180 / Math.PI + 180, S`$\arctan(-1) = -45^\circ$, and adding one period gives $135^\circ$.`, 1e-6),
      F('medium', S`Find $\arcsin(\sin 160^\circ)$ in degrees.`, 20, () => Math.asin(Math.sin(rad(160))) * 180 / Math.PI, S`$\sin 160^\circ = \sin 20^\circ$, and 20 lies in the range.`, 1e-6),
      F('medium', S`Find $\sin(\arctan(8/15))$, to 3 decimal places.`, 0.471, () => Math.sin(Math.atan(8 / 15)), S`A triangle with legs 8 and 15 has hypotenuse 17, so the value is $8/17$.`, 0.0005),
      F('medium', S`How many solutions does $\sin 4x = 0.5$ have on $[0, 2\pi)$?`, 8, () => { const g = i => Math.sin(4 * (i + 0.5) * Math.PI / 3600) - 0.5; return Array.from({ length: 7200 }, (_, i) => i).filter(i => g(i) * g(i + 1) < 0).length; }, 'Four periods fit, with two solutions in each.'),
      F('medium', S`Solve $3\sin x - 1 = 0$. Give the solution in $(90^\circ, 180^\circ)$ to 1 decimal place.`, 160.5, () => 180 - Math.asin(1 / 3) * 180 / Math.PI, S`$180^\circ - \arcsin(1/3) \approx 160.5^\circ$.`, 0.05),
      F('medium', S`Find the sum of all solutions of $2\sin^2 x - \sin x = 0$ on $[0^\circ, 360^\circ)$, in degrees.`, 360, () => [0, 0.5].flatMap(v => [Math.asin(v), Math.PI - Math.asin(v)]).reduce((t, x) => t + x, 0) * 180 / Math.PI, S`$\sin x = 0$ gives 0 and 180; $\sin x = 1/2$ gives 30 and 150.`, 1e-6),
      F('hard', S`A point moves with height $h(t) = 3 + 2\sin(\pi t/4)$ m. Find the first $t > 0$ in seconds at which $h = 2$, to 3 decimal places.`, 4.667, () => (Math.PI - Math.asin(-0.5)) * 4 / Math.PI, S`$\sin(\pi t/4) = -1/2$ first at $\pi t/4 = 7\pi/6$, so $t = 14/3$.`, 0.0005, 'The first positive angle with sine $-1/2$ is past a half turn.'),
      F('hard', S`Solve $\sin x + \cos x = 1$ on $[0^\circ, 360^\circ)$. Give the nonzero solution in degrees.`, 90, () => { for (let d = 1; d < 360; d++) if (Math.abs(Math.sin(rad(d)) + Math.cos(rad(d)) - 1) < 1e-9) return d; return NaN; }, S`Squaring gives $\sin 2x = 0$, so $x = 0, 90, 180, 270$. Only 0 and 90 satisfy the original.`, 0, 'Check every candidate after squaring.'),
      F('hard', S`Find $\arccos(\cos 5)$ in radians, to 3 decimal places.`, 1.283, () => Math.acos(Math.cos(5)), S`$2\pi - 5 \approx 1.283$ lies in $[0, \pi]$ and has the same cosine.`, 0.0005)
    ],
    exercises: [
      C('easy', S`Which is the general solution of $\cos x = 1$?`, S`$x = 2\pi k$`, [[S`$x = \pi k$`, 'Odd multiples of $\\pi$ give cosine -1.'], [S`$x = 0$ only`, 'Cosine repeats every full turn.'], [S`$x = \pi/2 + 2\pi k$`, 'Cosine is zero there.']], 2, 'Only the rightmost point of the circle works, once per turn.', 'Where is the x-coordinate equal to 1?'),
      C('easy', S`What is $\arcsin(-1/2)$?`, S`$-\pi/6$`, [[S`$7\pi/6$`, 'The sine matches, but this angle is outside the range of arcsine.'], [S`$11\pi/6$`, 'This is coterminal with the answer and outside the range.'], [S`$\pi/6$`, 'This angle has sine $+1/2$.']], 1, 'Arcsine returns values from $-\\pi/2$ to $\\pi/2$.', 'Stay in the range.'),
      C('medium', S`A student solves $\tan x \sin x = \sin x$ by dividing by $\sin x$. Which solutions are lost?`, S`$x = \pi k$`, [[S`$x = \pi/4 + \pi k$`, 'These come from tan x = 1 and are kept.'], [S`$x = \pi/2 + \pi k$`, 'Tangent is undefined there, so these were never solutions.'], ['None', 'At x = 0 both sides are zero, and division removes it.']], 0, S`Factoring gives $\sin x(\tan x - 1) = 0$.`, 'When is the divisor zero?'),
      C('medium', S`How many solutions does $\cos x = -1.2$ have?`, 'None', [['Two per period', 'That holds for values strictly between -1 and 1.'], ['One per period', 'That holds only for -1 or 1.'], [S`Infinitely many given by $\arccos(-1.2)$`, 'Arccosine is undefined outside [-1, 1].']], 3, 'Cosine never leaves the interval from -1 to 1.', 'Check the range of cosine.'),
      C('medium', S`Which gives all solutions of $\sin 2x = 0$?`, S`$x = \pi k/2$`, [[S`$x = \pi k$`, 'The period was not divided by 2, so half the solutions are missing.'], [S`$x = 2\pi k$`, 'This keeps only one solution per turn.'], [S`$x = \pi/2 + 2\pi k$`, 'This misses zero and $\\pi$.']], 2, S`$2x = \pi k$.`, 'Divide the whole right side.'),
      C('hard', S`For which $x$ is $\arctan(\tan x) = x - \pi$ true?`, S`$\pi/2 < x < 3\pi/2$`, [[S`$-\pi/2 < x < \pi/2$`, 'There the composition returns x itself.'], [S`$0 < x < \pi$`, 'This interval straddles the break at $\\pi/2$.'], ['All real x', 'The shift changes from one period to the next.']], 1, 'Subtracting one period brings x into the range.', 'Which interval lands in the range after subtracting $\\pi$?')
    ],
    multiPart: [
      MP('medium', S`Solve $2\cos^2 x + \cos x - 1 = 0$ on $[0^\circ, 360^\circ)$.`, [
        P(S`With $u = \cos x$, give the positive root.`, 0.5, () => (-1 + Math.sqrt(1 + 8)) / 4, S`$(2u - 1)(u + 1) = 0$.`, 1e-9),
        P('How many solutions does the equation have in the interval?', 3, () => 2 + 1, 'Two angles for $u = 1/2$ and one for $u = -1$.'),
        P('Give the sum of the solutions in degrees.', 540, () => 60 + 300 + 180, 'The solutions are 60, 180, and 300.'),
        P(S`Check by substituting $180^\circ$ into the left side.`, 0, () => Math.round(2 * Math.cos(rad(180)) ** 2 + Math.cos(rad(180)) - 1), '2 - 1 - 1 = 0.')
      ], 'A substitution turned a trigonometric equation into a quadratic.'),
      MP('hard', S`Daylight in a town is modeled by $L(d) = 12 + 3\sin\left(\frac{2\pi (d - 80)}{365}\right)$ hours on day $d$.`, [
        P('What is the greatest daylight in hours?', 15, () => 12 + 3, 'The sine is at most 1.'),
        P(S`Find the first day with $L = 13.5$ hours, to the nearest day.`, 110, () => 80 + 365 / 12, S`The angle is $\pi/6$, so $d = 80 + 365/12$.`, 0.5),
        P('Find the second such day, to the nearest day.', 232, () => 80 + 365 * 5 / 12, S`The angle is $5\pi/6$.`, 0.5),
        P('Check symmetry: what is the average of the two days, to the nearest day?', 171, () => (80 + 365 / 12 + 80 + 365 * 5 / 12) / 2, 'It is day 171.25, the day of the maximum.', 0.5)
      ], 'The two solutions sit evenly around the peak.')
    ],
    strategySelect: [
      SS('medium', S`You face $\cos 2x = \sin x$.`, S`Rewrite with $\cos 2x = 1 - 2\sin^2 x$ and solve a quadratic in $\sin x$`, [['Divide both sides by sin x', 'This does not isolate anything, because the angles differ.'], ['Set 2x equal to x', 'The two sides use different functions.'], [S`Apply $\arccos$ to both sides and cancel`, 'Arccosine does not cancel sine directly.']], 0, 'One function and one angle give a quadratic.'),
      SS('hard', S`Your equation is $\sin x = \cos x$.`, S`Divide by $\cos x$ after checking it cannot be zero at a solution, then solve $\tan x = 1$`, [['Divide by cos x without checking', 'The step is valid here, but only after noting that cos x = 0 would force sin x = 0, which is impossible.'], ['Square both sides and keep every result', 'Squaring adds false solutions such as 135 degrees.'], ['Take arcsine of both sides', 'The right side does not simplify to a single angle that way.']], 2, 'A justified division is safe.')
    ],
    flashCards: [
      card(S`General solution of $\sin x = a$, $|a| \leq 1$?`, S`$x = \arcsin a + 2\pi k$ or $\pi - \arcsin a + 2\pi k$.`),
      card(S`General solution of $\tan x = a$?`, S`$x = \arctan a + \pi k$.`),
      card(S`Range of $\arccos$?`, S`$[0, \pi]$.`),
      card(S`When is $\arcsin(\sin x) = x$?`, S`Exactly when $x \in [-\pi/2, \pi/2]$.`),
      card('Why must you check solutions after squaring?', 'Squaring also solves the equation with one side negated.')
    ],
    verificationHabits: [
      H('Domain', 'Confirm every solution keeps each function defined, such as cos x not zero for tangent.'),
      H('Special value', 'Substitute one solution from each family into the original equation.'),
      H('Symmetry', 'Sine solutions in one turn are symmetric about 90 or 270 degrees; cosine solutions about 0 or 180.'),
      H('Failure condition', 'After dividing or squaring, look for lost or false solutions.')
    ],
    counterexamples: [
      X(S`$\arcsin(\sin x) = x$ for every $x$.`, S`$\arcsin(\sin \pi) = \arcsin 0 = 0$, not $\pi$.`, 'The input must lie in the range of arcsine.'),
      X(S`If $\sin x = \sin y$, then $x = y + 2\pi k$.`, S`$\sin 30^\circ = \sin 150^\circ$, and the angles differ by $120^\circ$.`, S`The second family $x = \pi - y + 2\pi k$ was omitted.`)
    ]
  });
  /* ===== precalculus: average rate of change ===== */
  add('precalculus', { after: 'graph-transformations' }, {
    id: 'average-rate-difference-quotient',
    title: 'Average Rate of Change and the Difference Quotient',
    description: 'Read how fast a function changes, from secant lines to piecewise and step functions.',
    foundationRefs: [
      ref('beginning-algebra', 'linear-functions-slope', 'Slope is the rate of change of a line.'),
      ref('precalculus', 'functions-domain-range', 'Function notation such as $f(x+h)$.'),
      ref('precalculus', 'graph-transformations', 'Parent graphs whose behavior you now measure.')
    ],
    prereqRecap: [
      R('Slope', 'Change in $y$ divided by change in $x$.'),
      R('Function value', '$f(a)$ is the output at input $a$.'),
      R('Expanding', '$(x+h)^2 = x^2 + 2xh + h^2$.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Average speed from two cameras</h4><p>Two speed cameras 6 km apart record a travel time of 3 minutes on a road with a 100 km/h speed limit. Although neither camera measures instantaneous speed, the average rate of change over the interval is 120 km/h, which shows the speed limit was exceeded.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Curves have no single slope. The average rate of change gives a slope over an interval, and the difference quotient writes that slope for any interval at once. Shrinking the interval is the first step of calculus.</p>`),
    concept: html(S`
<h4>The average rate of change</h4>
<p>For a function defined at $a$ and $b$ with $a \neq b$, the <strong>average rate of change</strong> from $a$ to $b$ is $$\frac{f(b) - f(a)}{b - a}.$$ It is the slope of the <strong>secant line</strong> through the points $(a, f(a))$ and $(b, f(b))$. For $f(x) = x^2$ from 1 to 4 it is $(16-1)/3 = 5$. Its units are output units per input unit. The cameras found $6 \text{ km} / 0.05 \text{ h} = 120$ km/h. A car that never exceeds 100 km/h covers at most 5 km in 3 minutes, so this car broke the limit somewhere. The cameras cannot say where.</p>
<p>The average uses only the two endpoint values, so it does not show the path between them. A function can rise and fall and still average zero.</p>
<h4>The difference quotient</h4>
<p>Call the start $x$ and the step $h \neq 0$. The <strong>difference quotient</strong> is $\dfrac{f(x+h) - f(x)}{h}$. For $f(x) = x^2$:</p>
<p>$$\frac{(x+h)^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h.$$</p>
<p>Canceling $h$ is valid because $h \neq 0$. For $f(x) = 1/x$, combine the fractions first: $\frac{1}{x+h} - \frac1x = \frac{-h}{x(x+h)}$, so the quotient is $\frac{-1}{x(x+h)}$. In general, $f(x+h)$ differs from both $f(x) + h$ and $f(x) + f(h)$; evaluate it by replacing every occurrence of $x$ with $(x+h)$.</p>
<h4>Increasing and decreasing</h4>
<p>A function is <strong>increasing</strong> on an interval if $x_1 < x_2$ always gives $f(x_1) < f(x_2)$ there, and <strong>decreasing</strong> if it gives $f(x_1) > f(x_2)$. So an increasing function has a positive average rate over every subinterval. On a graph, read left to right. State these intervals using $x$-values. The function $x^2$ decreases on $(-\infty, 0]$ and increases on $[0, \infty)$.</p>
<h4>Piecewise functions</h4>
<p>A <strong>piecewise function</strong> uses different rules on different parts of its domain. Check which condition the input meets, then use that rule only. A parking fee might be $3$ dollars for up to the first hour and then $3 + 2(t - 1)$ dollars for $1 < t \leq 8$. At $t = 1$ both descriptions give 3, so the graph has no jump there.</p>
<h4>Step functions</h4>
<p>A <strong>step function</strong> is constant on pieces and jumps between them. The <strong>floor</strong> $\lfloor x \rfloor$ is the greatest integer not exceeding $x$, and the <strong>ceiling</strong> $\lceil x \rceil$ is the least integer not below $x$. So $\lfloor 2.7 \rfloor = 2$, $\lfloor -2.7 \rfloor = -3$, and $\lceil 2.2 \rceil = 3$. Billing "per started hour" uses the ceiling. On a graph, a filled dot marks the value that is included and an open dot the value that is not.</p>`),
    definition: html(S`<p>The average rate of change of $f$ over $[a, b]$ is $\frac{f(b)-f(a)}{b-a}$.</p>`),
    formalDefinitions: [
      D('Average rate of change', S`$\frac{\Delta y}{\Delta x}$`, S`If $a < b$ and $f$ is defined at $a$ and $b$, the average rate of change from $a$ to $b$ is $(f(b) - f(a))/(b - a)$.`),
      D('Difference quotient', S`$\frac{f(x+h)-f(x)}{h}$`, S`For $h \neq 0$ with both $x$ and $x + h$ in the domain of $f$, the difference quotient is $(f(x+h) - f(x))/h$.`),
      D('Increasing and decreasing', S`$x_1 < x_2$`, S`$f$ is increasing on an interval $I$ in its domain if for all $x_1, x_2 \in I$ with $x_1 < x_2$ we have $f(x_1) < f(x_2)$; it is decreasing if $f(x_1) > f(x_2)$.`),
      D('Floor and ceiling', S`$\lfloor x \rfloor, \lceil x \rceil$`, S`For real $x$, $\lfloor x \rfloor$ is the unique integer $n$ with $n \leq x < n+1$, and $\lceil x \rceil$ is the unique integer $m$ with $m - 1 < x \leq m$.`)
    ],
    examples: [
      Ex('A difference quotient', S`Simplify the difference quotient of $f(x) = 3x^2 - x$.`, [
        ['Substitute', S`$f(x+h) = 3(x+h)^2 - (x+h) = 3x^2 + 6xh + 3h^2 - x - h$.`, 'Every x becomes x + h, inside parentheses.'],
        ['Subtract', S`$f(x+h) - f(x) = 6xh + 3h^2 - h$.`, 'All terms without h cancel.'],
        ['Divide', S`The quotient is $6x + 3h - 1$ for $h \neq 0$.`, 'h is a nonzero common factor.']
      ]),
      Ex('A toll with two rates', S`A toll charges 0.20 per km for the first 50 km and 0.12 per km after that. Find the cost of 80 km and the average rate from 40 to 80 km.`, [
        ['Write the pieces', S`$C(d) = 0.2d$ for $0 \leq d \leq 50$ and $10 + 0.12(d - 50)$ for $d > 50$.`, 'The second piece starts from the cost already paid at 50.'],
        ['Evaluate', S`$C(80) = 10 + 3.6 = 13.6$ and $C(40) = 8$.`, 'Each input uses the rule whose condition it meets.'],
        ['Average', S`$(13.6 - 8)/40 = 0.14$ per km.`, 'The average lies between the two rates per km, 0.12 and 0.20.']
      ])
    ],
    background: { title: 'Toward instantaneous rates', content: S`<p>In the quotient $2x + h$, smaller steps $h$ give values ever closer to $2x$. Calculus makes "ever closer" precise with limits and calls the result a derivative.</p>` },
    stuckGuide: html(S`<ol><li>Write $f(x+h)$ alone first, with parentheses.</li><li>Subtract all of $f(x)$, keeping signs.</li><li>Look for the common factor $h$; for fractions or roots, combine or use the conjugate.</li><li>For piecewise inputs, test the condition before computing.</li></ol>`),
    selfStudyGuide: guide('Measuring change', 'Slope, stretched to curves.',
      'Find a rate over an interval and say what it means with units.',
      'Evaluate both ends, subtract in matching order, divide by the input change.',
      'For a line every secant has the same slope. For a curve the slope depends on the interval.',
      'An average rate hides turns and jumps inside the interval.'),
    universityWalkthrough: walk('Roots and conjugates', 'The quotient for a square root.', [
      ['Core Argument', S`$\sqrt{x+h} - \sqrt{x}$ does not contain an obvious factor $h$. Multiplying by the conjugate over itself produces one.`],
      ['Worked Transfer Chain', S`For $x \geq 0$ and $h > 0$: $\frac{\sqrt{x+h}-\sqrt x}{h} = \frac{1}{\sqrt{x+h}+\sqrt x}$. At $x = 9$ and $h = 7$ this is $1/7$.`],
      ['Check for Understanding', S`At $x = 9$, as $h$ approaches $0$, the quotient $\frac{1}{\sqrt{9+h} + 3}$ approaches $1/6$.`]
    ]),
    cliffhanger: next('precalculus', 'exponentials-logarithms', 'A line adds the same amount each step. Which function multiplies by the same factor each step?', 'Explore exponential growth'),
    fadedExamples: [faded('medium', S`Find the difference quotient of $f(x) = x^2 - 5x$ and use it.`,
      S`$f(x+h) - f(x) = 2xh + h^2 - 5h$, so the quotient is $2x + h - 5$.`, [
        [S`Evaluate the quotient at $x = 4$, $h = 2$.`, 5, S`$8 + 2 - 5 = 5$.`, 'Substitute both values.'],
        [S`Check with $f(6) - f(4)$ divided by 2.`, 5, S`$(6 - (-4))/2 = 5$.`, 'f(6) is 6 and f(4) is -4.'],
        [S`At which $x$ does the quotient equal $h$?`, 2.5, S`$2x - 5 = 0$.`, 'Set 2x + h - 5 equal to h.']
      ], 'The formula and the direct computation agree.')],
    stepBuilder: [build('medium', S`Order the simplification of the difference quotient of $1/x$.`, [
      S`Write $\frac{1}{h}\left(\frac{1}{x+h} - \frac{1}{x}\right)$.`,
      S`Use the common denominator: $\frac{1}{h}\cdot\frac{x - (x+h)}{x(x+h)}$.`,
      S`Simplify the numerator to $-h$.`,
      S`Cancel $h$: $\frac{-1}{x(x+h)}$.`
    ], 'The factor h appears only after the fractions are combined.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each value.', pairs: [
      { left: S`$\lfloor 4.9 \rfloor$`, right: S`$4$` }, { left: S`$\lceil 4.1 \rceil$`, right: S`$5$` },
      { left: S`$\lfloor -1.5 \rfloor$`, right: S`$-2$` }, { left: S`$\lceil -1.5 \rceil$`, right: S`$-1$` }
    ] }],
    freeResponse: [
      F('easy', S`Find the average rate of change of $f(x) = x^3$ from 1 to 3.`, 13, () => (27 - 1) / 2, S`$26/2 = 13$.`),
      F('easy', S`A table gives $f(2) = 11$ and $f(8) = -7$. Find the average rate of change.`, -3, () => (-7 - 11) / (8 - 2), S`$-18/6 = -3$.`),
      F('easy', S`Find $\lfloor -6.2 \rfloor$.`, -7, () => Math.floor(-6.2), 'The greatest integer not above -6.2.'),
      F('easy', S`Let $g(x) = 2x + 1$ for $x < 3$ and $g(x) = x^2$ for $x \geq 3$. Find $g(3)$.`, 9, () => (3 < 3 ? 7 : 3 ** 2), 'The second condition includes 3.'),
      F('medium', S`Evaluate the difference quotient of $f(x) = x^2$ at $x = 5$ with $h = 0.1$.`, 10.1, () => (5.1 ** 2 - 25) / 0.1, S`$2x + h = 10.1$.`, 1e-6),
      F('medium', S`A parking garage charges 4 dollars per started hour. What is the fee for 3 hours 5 minutes, in dollars?`, 16, () => 4 * Math.ceil(3 + 5 / 60), S`Four hours have started: $4 \cdot 4 = 16$.`),
      F('medium', S`A ball has height $h(t) = 30t - 5t^2$ meters. Find its average velocity from $t = 1$ to $t = 4$, in m/s.`, 5, () => ((30 * 4 - 5 * 16) - (30 - 5)) / 3, S`$(40 - 25)/3 = 5$.`),
      F('medium', S`The function $f(x) = x^2 - 8x$ increases for $x \geq c$. Find the smallest such $c$.`, 4, () => 8 / 2, 'The vertex is where the graph turns.'),
      F('medium', S`For which $b > 1$ is the average rate of change of $x^2$ from 1 to $b$ equal to 12?`, 11, () => 12 - 1, S`The rate is $(b^2 - 1)/(b - 1) = b + 1$.`),
      F('hard', S`Evaluate $\frac{f(x+h)-f(x)}{h}$ for $f(x) = \sqrt{x}$ at $x = 16$, $h = 9$, to 3 decimal places.`, 0.111, () => (Math.sqrt(25) - 4) / 9, S`$(5 - 4)/9 = 1/9 \approx 0.111$.`, 0.0005, 'Find f(25) and f(16) first.'),
      F('hard', S`Let $p(x) = 3x + k$ for $x \leq 2$ and $p(x) = x^2 + 5$ for $x > 2$. Find $k$ so the graph has no jump.`, 3, () => (2 ** 2 + 5) - 3 * 2, S`The pieces must agree at 2: $6 + k = 9$.`),
      F('hard', S`You drive 60 km at 40 km/h and another 60 km at 60 km/h. Find your average speed in km/h.`, 48, () => 120 / (60 / 40 + 60 / 60), S`Total distance over total time: $120 / 2.5 = 48$. Averaging the two speeds is wrong because the times differ.`)
    ],
    exercises: [
      C('easy', 'What is the geometric meaning of the average rate of change?', 'The slope of the secant line', [['The area under the graph', 'Area measures accumulation, not rate.'], ['The midpoint of the two outputs', 'That is an average of values, not a rate.'], ['The y-intercept of the graph', 'The intercept is a single output value.']], 1, 'Rise over run between two points of the graph.', 'Consider the line joining the two graph points $(a, f(a))$ and $(b, f(b))$.'),
      C('easy', S`For $f(x) = x^2$, what is $f(x+h)$?`, S`$x^2 + 2xh + h^2$`, [[S`$x^2 + h$`, 'This adds h to the output instead of the input.'], [S`$x^2 + h^2$`, 'This drops the cross term 2xh.'], [S`$x^2 + 2h$`, 'Squaring is applied to the whole input x + h.']], 0, 'Replace x by x + h and expand.', 'Put parentheses around the new input.'),
      C('medium', 'A graph falls from (0, 5) to (2, 1), then rises to (6, 5). What is the average rate of change from 0 to 6, and is the function constant?', 'Zero, and it is not constant', [['Zero, and it is constant', 'The value at 2 differs from the values at the ends.'], ['Positive, because it ends rising', 'The average depends only on the two endpoint values.'], ['Negative, because it starts falling', 'The later rise cancels the fall.']], 2, 'Equal endpoint values give an average of zero.', 'Compare only the ends first.'),
      C('medium', 'Why may you cancel h in a difference quotient?', 'Because h is assumed to be nonzero', [['Because h is zero', 'Division by zero is undefined, so the quotient excludes h = 0.'], ['Because h is very small', 'Size is irrelevant; a large nonzero h cancels too.'], ['Because f(x + h) equals f(x) + f(h)', 'That is false for most functions.']], 3, 'Division by a nonzero common factor keeps the value.', 'When is cancellation legal?'),
      C('medium', 'Which function models a taxi fare that charges a fixed amount for each started kilometer?', 'A multiple of the ceiling of the distance', [['A multiple of the floor of the distance', 'The floor would ignore the kilometer in progress.'], ['A linear function of the distance', 'A line charges for fractions continuously.'], ['A quadratic function', 'The charge per kilometer is constant.']], 1, 'Started units round up.', 'What is charged at 2.3 km?'),
      C('hard', S`Is $f(x) = -1/x$ increasing on its whole domain?`, 'No, although it increases on each of its two intervals', [['Yes, because it increases on both sides of 0', S`$f(-1) = 1$ and $f(1) = -1$, so the value drops across the gap.`], ['No, it decreases on both intervals', S`On $(0, \infty)$ the values rise toward 0.`], ['Yes, its difference quotient is always positive', 'The quotient 1/(x(x+h)) is negative when x and x + h have opposite signs.']], 2, 'Increasing is a statement about every pair in the stated set.', 'Compare a negative and a positive input.')
    ],
    multiPart: [
      MP('medium', S`A tank holds $V(t) = 400 - 2t^2$ liters after $t$ minutes, $0 \leq t \leq 10$.`, [
        P('Find the average rate of change from 0 to 5 in liters per minute.', -10, () => (350 - 400) / 5, S`$(350 - 400)/5 = -10$.`),
        P('Find it from 5 to 10.', -30, () => (200 - 350) / 5, S`$(200 - 350)/5 = -30$.`),
        P(S`The quotient is $-4t - 2h$. Evaluate at $t = 5$, $h = 0.5$.`, -21, () => -4 * 5 - 2 * 0.5, 'Substitute.'),
        P('Check: what is the average of your first two answers, compared with the rate from 0 to 10?', -20, () => (200 - 400) / 10, 'Both equal -20 because the intervals have equal length.')
      ], 'The tank drains faster as time passes.'),
      MP('hard', S`Shipping costs 8 dollars up to 2 kg, then 3 dollars for each started kilogram above 2 kg.`, [
        P('Find the cost for 1.5 kg.', 8, () => 8 + 3 * Math.max(0, Math.ceil(1.5 - 2)), 'The base price applies.'),
        P('Find the cost for 4.2 kg.', 17, () => 8 + 3 * Math.ceil(4.2 - 2), 'Three extra kilograms have started.'),
        P('Find the average rate of change from 2 kg to 5 kg in dollars per kg.', 3, () => (8 + 3 * Math.ceil(5 - 2) - 8) / 3, S`$(17 - 8)/3 = 3$.`),
        P('Check a limit of the model: find the cost just above 2 kg, at 2.01 kg.', 11, () => 8 + 3 * Math.ceil(2.01 - 2), 'The graph jumps from 8 to 11 at 2 kg.')
      ], 'A step function can have a sensible average rate and still jump.')
    ],
    strategySelect: [
      SS('medium', S`You must simplify the difference quotient of $\sqrt{x}$.`, 'Multiply numerator and denominator by the conjugate', [['Cancel the square roots with h', 'h is not a factor inside the radicals.'], [S`Write $\sqrt{x+h} = \sqrt x + \sqrt h$`, 'Roots do not split over sums.'], ['Set h = 0 immediately', 'That gives $0/0$.']], 0, 'The conjugate turns a difference of roots into h.'),
      SS('medium', 'You want the average speed for a trip made of legs driven at different speeds.', 'Divide total distance by total time', [['Average the speeds', 'This is correct only when the legs take equal times.'], ['Use the speed of the longest leg', 'It ignores the other legs.'], ['Add the speeds and divide by total time', 'The units do not form a speed.']], 1, 'Average rate of change of position is total change over total time.')
    ],
    flashCards: [
      card('Average rate of change formula?', S`$(f(b) - f(a))/(b - a)$.`),
      card('What is a secant line?', 'A line through two points on a graph.'),
      card('Define the difference quotient.', S`$(f(x+h) - f(x))/h$ with $h \neq 0$.`),
      card(S`What is $\lfloor x \rfloor$?`, S`The greatest integer not exceeding $x$.`),
      card('What does an open dot on a graph mean?', 'That point is not part of the graph.')
    ],
    verificationHabits: [
      H('Special value', S`Test your simplified quotient with simple numbers, such as $x = 1$, $h = 1$, against the direct computation.`),
      H('Dimensions', 'A rate carries output units per input unit.'),
      H('Sign', 'A negative rate means the output fell overall across the interval.'),
      H('Failure condition', 'Check that both endpoints are in the domain and h is not zero.')
    ],
    counterexamples: [
      X(S`$f(x + h) = f(x) + f(h)$.`, S`For $f(x) = x^2$: $f(1+1) = 4$ but $f(1) + f(1) = 2$.`, 'This holds only for special functions such as f(x) = mx.'),
      X('If the average rate of change is positive, the function is increasing on the interval.', S`$f(x) = x^2$ on $[-1, 2]$ averages 1 but decreases on $[-1, 0]$.`, 'An increasing function must rise on every subinterval, because checking the two endpoints alone misses intermediate decreases.')
    ]
  });

  /* ===== precalculus: sequences and sums ===== */
  add('precalculus', undefined, {
    id: 'sequences-series-sums',
    title: 'Sequences, Sums, and the Binomial Theorem',
    description: 'Describe patterns term by term, add them efficiently, and expand powers of a sum.',
    foundationRefs: [
      ref('precalculus', 'exponentials-logarithms', 'Geometric sequences are exponential functions on the integers.'),
      ref('beginning-algebra', 'linear-functions-slope', 'Arithmetic sequences are linear functions on the integers.'),
      ref('foundations', 'induction-recursion', 'Induction confirms patterns for every integer, and recursion defines a sequence step by step.')
    ],
    prereqRecap: [
      R('Sequence', 'A list of numbers indexed by integers, such as $a_1, a_2, a_3, \\ldots$'),
      R('Exponent', '$r^n$ is $n$ factors of $r$, and $r^0 = 1$ for $r \\neq 0$.'),
      R('Factorial', '$n! = n(n-1)\\cdots 2 \\cdot 1$, with $0! = 1$.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Infinite geometric sums</h4><p>Covering half of a unit distance, then half of the remaining distance, and repeating indefinitely produces the infinite sum $\frac12 + \frac14 + \frac18 + \cdots$. Although there are infinitely many positive terms, their partial sums converge to the finite limit $1$.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Savings plans, loan payments, probabilities, and algorithms all add long patterned lists. A formula replaces the addition and shows how the total grows.</p>`),
    concept: html(S`
<h4>Two ways to define a sequence</h4>
<p>An <strong>explicit</strong> formula gives term $n$ directly. A <strong>recursive</strong> definition gives a starting value and a rule from one term to the next. An <strong>arithmetic</strong> sequence adds a fixed difference: $a_n = a_{n-1} + d$, so $a_n = a_1 + (n-1)d$. A <strong>geometric</strong> sequence multiplies by a fixed ratio: $a_n = r a_{n-1}$, so $a_n = a_1 r^{n-1}$. There are $n-1$ steps from the first term to term $n$. For $5, 8, 11, \ldots$ the difference is 3, so term 10 is $5 + 9 \cdot 3 = 32$. For $2, 6, 18, \ldots$ the ratio is 3, so term 6 is $2 \cdot 3^5 = 486$. To classify a list, compare neighbors: subtract them for a common difference, divide them for a common ratio. A few matching terms suggest a pattern but cannot prove it, so rely on the stated rule.</p>
<h4>Sigma notation</h4>
<p>$\sum_{k=1}^{n} a_k$ means $a_1 + a_2 + \cdots + a_n$. The index $k$ is a placeholder. Sums split over addition and constants factor out: $\sum (c a_k + b_k) = c\sum a_k + \sum b_k$. The number of terms from $k = m$ to $k = n$ is $n - m + 1$.</p>
<h4>Arithmetic sums</h4>
<p>Write $S$ forward and backward and add. Each column equals $a_1 + a_n$ and there are $n$ columns, so $2S = n(a_1 + a_n)$ and $S = n(a_1+a_n)/2$. For $1 + 2 + \cdots + 100$ this is $100 \cdot 101/2 = 5050$.</p>
<h4>Geometric sums</h4>
<p>Let $S = a + ar + \cdots + ar^{n-1}$. Then $rS = ar + \cdots + ar^n$. Subtracting cancels all middle terms: $S(1 - r) = a(1 - r^n)$. For $r \neq 1$, $S = a\frac{1-r^n}{1-r}$. For $r = 1$, $S = na$.</p>
<h4>The infinite sum</h4>
<p>If $|r| < 1$, the power $r^n$ approaches 0, so the partial sums approach $\frac{a}{1-r}$. This limit is what the infinite sum means. If $|r| \geq 1$ and $a \neq 0$, the terms do not shrink to 0 and there is no sum. In the opening example, $\tfrac12 + \tfrac14 + \cdots = \frac{1/2}{1 - 1/2} = 1$, the full unit distance.</p>
<h4>The binomial theorem</h4>
<p>Expanding $(a+b)^n$ means choosing $a$ or $b$ from each of $n$ factors. The term $a^{n-k}b^k$ arises once for each way to choose which $k$ factors give $b$. That count is $\binom nk = \frac{n!}{k!(n-k)!}$. So $$(a+b)^n = \sum_{k=0}^{n} \binom nk a^{n-k} b^k.$$ For example, $(a+b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$. These coefficients are row 4 of Pascal's triangle, where each entry is the sum of the two above it.</p>`),
    definition: html(S`<p>A <strong>series</strong> is the sum of the terms of a sequence. An infinite series has a sum when its partial sums approach a finite limit.</p>`),
    formalDefinitions: [
      D('Arithmetic sum', S`$S_n = \tfrac{n}{2}(a_1 + a_n)$`, S`For an arithmetic sequence with first term $a_1$ and common difference $d$, the sum of the first $n \geq 1$ terms is $n(a_1 + a_n)/2$, where $a_n = a_1 + (n-1)d$.`),
      D('Finite geometric sum', S`$S_n = a\frac{1-r^n}{1-r}$`, S`For $r \neq 1$ and integer $n \geq 1$, $\sum_{k=0}^{n-1} a r^k = a(1 - r^n)/(1 - r)$.`),
      D('Infinite geometric series', S`$\sum_{k=0}^{\infty} ar^k = \frac{a}{1-r}$`, S`If $a \neq 0$, the series $\sum_{k \geq 0} ar^k$ converges exactly when $|r| < 1$, and then its sum is $a/(1-r)$.`),
      D('Binomial theorem', S`$(a+b)^n$`, S`For any real or complex $a$, $b$ and integer $n \geq 0$, $(a+b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{n-k} b^k$. Inside this sum, a zero exponent gives the factor 1, even when $a$ or $b$ is 0.`)
    ],
    examples: [
      Ex('A seating plan', S`A theater has 20 seats in row 1 and 3 more in each later row. Find the seats in 15 rows.`, [
        ['Identify', S`Arithmetic with $a_1 = 20$, $d = 3$.`, 'The difference between rows is constant.'],
        ['Last term', S`$a_{15} = 20 + 14 \cdot 3 = 62$.`, 'There are 14 steps from row 1 to row 15.'],
        ['Sum', S`$S = 15(20 + 62)/2 = 615$.`, 'Pairing gives the average row times the number of rows.']
      ]),
      Ex('A repeating decimal', S`Write $0.272727\ldots$ as a fraction.`, [
        ['See the series', S`$\tfrac{27}{100} + \tfrac{27}{100^2} + \cdots$ with $r = 1/100$.`, 'Each block is the previous one divided by 100.'],
        ['Apply the sum', S`$\frac{27/100}{1 - 1/100} = \frac{27}{99}$.`, 'The ratio has absolute value below 1.'],
        ['Reduce', S`$27/99 = 3/11$.`, 'Divide both by 9.']
      ])
    ],
    background: { title: 'Pairing terms', content: S`<p>The forward-and-backward trick for adding $1$ to $100$ is old and widely rediscovered. It works whenever terms equally far from the two ends have the same total.</p>` },
    stuckGuide: html(S`<ol><li>Compute differences and ratios of neighboring terms.</li><li>Count the terms carefully: from $m$ to $n$ there are $n - m + 1$.</li><li>Check $|r| < 1$ before using the infinite formula.</li><li>For one binomial term, find $k$ from the exponent you want.</li></ol>`),
    selfStudyGuide: guide('Recognize, count, sum', 'Most errors are off by one.',
      'Classify the pattern, then find a term or a total.',
      'Test differences and ratios, write the first term and the count, then apply the formula.',
      S`As $r$ approaches 1 from below, $a/(1-r)$ grows without bound.`,
      'A sequence that is neither arithmetic nor geometric needs another idea, such as telescoping.'),
    universityWalkthrough: walk('Induction and telescoping', 'Two ways to certify a sum formula.', [
      ['Core Argument', S`If a formula $F(n)$ satisfies $F(1) = a_1$ and $F(n+1) - F(n) = a_{n+1}$, induction shows $F(n)$ is the sum of the first $n$ terms.`],
      ['Worked Transfer Chain', S`Since $\frac{1}{k(k+1)} = \frac1k - \frac{1}{k+1}$, the sum from 1 to $n$ telescopes to $1 - \frac{1}{n+1}$.`],
      ['Check for Understanding', S`The first 9 terms sum to $9/10$. The infinite sum is 1.`]
    ]),
    cliffhanger: next('calculus2', 'series-convergence', 'Geometric series converge when the ratio is small. How do you decide for series with no fixed ratio?', 'Test infinite series'),
    fadedExamples: [faded('medium', S`A geometric sequence has $a_2 = 6$ and $a_5 = 162$.`,
      S`From term 2 to term 5 there are 3 steps, so $r^3 = 162/6 = 27$.`, [
        [S`Find $r$.`, 3, S`$r = 3$.`, 'Take the cube root.'],
        [S`Find $a_1$.`, 2, S`$a_1 = 6/3 = 2$.`, 'Step back once from term 2.'],
        ['Find the sum of the first 5 terms.', 242, S`$2(3^5 - 1)/2 = 242$.`, 'Use the finite geometric sum.']
      ], 'Two terms determined the whole sequence.')],
    stepBuilder: [build('medium', S`Order the derivation of the finite geometric sum for $r \neq 1$.`, [
      S`Write $S = a + ar + \cdots + ar^{n-1}$.`,
      S`Multiply by $r$: $rS = ar + ar^2 + \cdots + ar^n$.`,
      S`Subtract: $S - rS = a - ar^n$.`,
      S`Factor and divide by $1 - r$: $S = a\frac{1 - r^n}{1-r}$.`
    ], 'Multiplying by r shifts the list so that almost everything cancels.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each sequence to its type.', pairs: [
      { left: S`$4, 7, 10, 13$`, right: 'Arithmetic' }, { left: S`$4, 12, 36, 108$`, right: 'Geometric' },
      { left: S`$1, 1, 2, 3, 5$`, right: 'Recursive from two earlier terms' }, { left: S`$1, 4, 9, 16$`, right: 'Squares of the index' }
    ] }],
    freeResponse: [
      F('easy', S`An arithmetic sequence has $a_1 = 5$ and $d = 4$. Find $a_{20}$.`, 81, () => 5 + 19 * 4, S`$5 + 19 \cdot 4 = 81$.`),
      F('easy', S`A geometric sequence has $a_1 = 3$ and $r = 2$. Find $a_8$.`, 384, () => 3 * 2 ** 7, S`$3 \cdot 2^7 = 384$.`),
      F('easy', S`A sequence has $a_1 = 5$ and $a_{n+1} = 2a_n - 3$. Find $a_5$.`, 35, () => [1, 2, 3, 4].reduce(a => 2 * a - 3, 5), S`The terms are $5, 7, 11, 19, 35$. The rule is neither arithmetic nor geometric, so step through it.`),
      F('easy', S`Evaluate $\sum_{k=1}^{4} k^2$.`, 30, () => [1, 2, 3, 4].reduce((s, k) => s + k * k, 0), S`$1 + 4 + 9 + 16 = 30$.`),
      F('medium', S`Evaluate $\sum_{k=3}^{40} 2k$.`, 1634, () => Array.from({ length: 38 }, (_, i) => 2 * (i + 3)).reduce((s, v) => s + v, 0), S`There are 38 terms from 6 to 80: $38 \cdot 43 = 1634$.`),
      F('medium', S`Find the sum $80 + 40 + 20 + \cdots$ (infinitely many terms).`, 160, () => 80 / (1 - 0.5), S`$80/(1 - 1/2) = 160$.`),
      F('medium', S`Find the coefficient of $x^3$ in $(x + 2)^5$.`, 40, () => 10 * 2 ** 2, S`$\binom52 x^3 2^2 = 40x^3$.`),
      F('medium', S`You save 100 dollars in month 1 and increase the amount by 15 dollars each month. Find the total saved after 24 months, in dollars.`, 6540, () => 24 * (2 * 100 + 23 * 15) / 2, S`The last deposit is 445, so the total is $12 \cdot 545 = 6540$.`),
      F('medium', S`A ball drops from 2 m and each bounce reaches $3/4$ of the previous height. Find the total vertical distance traveled, in meters.`, 14, () => 2 + 2 * (2 * 0.75) / (1 - 0.75), S`The fall is 2. Each later height is covered twice: $2 + 2 \cdot \frac{1.5}{0.25} = 14$.`, 1e-9, 'Count up and down separately after the first drop.'),
      F('hard', S`Find the constant term in $\left(x + \frac{1}{x}\right)^6$.`, 20, () => 720 / (6 * 6), S`The powers cancel when $k = 3$: $\binom63 = 20$.`),
      F('hard', S`A loan of 1000 dollars grows by 1 percent each month, and you pay 100 dollars at the end of each month. Find the balance after 3 payments, to 2 decimal places.`, 727.29, () => [1, 2, 3].reduce(b => b * 1.01 - 100, 1000), S`$1000 \cdot 1.01^3 - 100(1 + 1.01 + 1.01^2) \approx 727.29$.`, 0.005),
      F('hard', S`How many terms of $1 + 2 + 4 + \cdots$ are needed for the sum to exceed 1000?`, 10, () => { let s = 0, n = 0; while (s <= 1000) { s += 2 ** n; n++; } return n; }, S`The sum of $n$ terms is $2^n - 1$, and $2^{10} - 1 = 1023$.`)
    ],
    exercises: [
      C('easy', 'Which sequence is geometric?', S`$5, -10, 20, -40$`, [[S`$5, 10, 15, 20$`, 'This has a constant difference, so it is arithmetic.'], [S`$1, 4, 9, 16$`, 'Ratios 4, $9/4$, $16/9$ are not constant.'], [S`$2, 3, 5, 8$`, 'Neither differences nor ratios are constant.']], 3, 'Each term is -2 times the one before.', 'Divide neighbors.'),
      C('easy', S`How many terms does $\sum_{k=5}^{12} a_k$ have?`, '8', [['7', 'Subtracting the limits misses one endpoint.'], ['12', 'This counts from 1, not from 5.'], ['17', 'Adding the limits does not count terms.']], 0, '12 - 5 + 1 = 8.', 'Count both ends.'),
      C('medium', S`Which series has a finite sum?`, S`$1 - \frac23 + \frac49 - \cdots$`, [[S`$1 + \frac32 + \frac94 + \cdots$`, 'The ratio $3/2$ exceeds 1, so the terms grow.'], [S`$1 - 1 + 1 - 1 + \cdots$`, 'The ratio -1 makes partial sums alternate between 1 and 0.'], [S`$1 + 1 + 1 + \cdots$`, 'The ratio is 1 and the partial sums grow without bound.']], 1, S`The ratio is $-2/3$, with absolute value below 1.`, 'Check the size of r.'),
      C('medium', S`What is wrong with $1 + 2 + 4 + 8 + \cdots = \frac{1}{1-2} = -1$?`, S`The formula requires $|r| < 1$`, [['The first term should be 2', 'The first term of this series is 1.'], ['The formula should be 1/(1 + r)', 'The correct denominator is 1 - r.'], ['Nothing is wrong', 'A sum of positive growing terms cannot be negative.']], 2, 'The partial sums grow without bound.', 'Test the hypothesis of the formula.'),
      C('medium', S`Which is the $x^2$ term of $(1 - 3x)^4$?`, S`$54x^2$`, [[S`$-54x^2$`, 'The factor (-3) is squared, which gives a positive number.'], [S`$6x^2$`, 'The coefficient -3 was not raised to the second power.'], [S`$18x^2$`, 'The binomial coefficient 6 times 9 is 54, not 2 times 9.']], 0, S`$\binom42 (-3x)^2 = 54x^2$.`, 'Include the sign inside the power.'),
      C('hard', S`If $S_n = n^2 + 2n$ is the sum of the first $n$ terms, what is $a_n$?`, S`$2n + 1$`, [[S`$n^2 + 2n$`, 'This is the total, not a single term.'], [S`$2n + 2$`, S`This fails at $n = 1$, where $a_1 = S_1 = 3$.`], [S`$2n - 1$`, 'This is the term for the sum n squared without the extra 2n.']], 1, S`$a_n = S_n - S_{n-1} = 2n + 1$, which also gives $a_1 = 3$.`, 'Subtract consecutive partial sums.')
    ],
    multiPart: [
      MP('medium', S`Consider $7 + 11 + 15 + \cdots + 99$.`, [
        P('Find the common difference.', 4, () => 11 - 7, 'Subtract neighbors.'),
        P('How many terms are there?', 24, () => (99 - 7) / 4 + 1, S`$23$ steps give 24 terms.`),
        P('Find the sum.', 1272, () => 24 * (7 + 99) / 2, S`$12 \cdot 106 = 1272$.`),
        P('Check: what is the average term?', 53, () => 1272 / 24, 'It equals the average of the first and last terms.')
      ], 'A sum equals the number of terms times the average term.'),
      MP('hard', S`A medicine dose of 200 mg is taken daily. Each day the body keeps 40 percent of the amount present before the next dose.`, [
        P('Find the amount just after the second dose, in mg.', 280, () => 200 + 0.4 * 200, S`$200 + 80$.`, 1e-9),
        P('Find the amount just after the fourth dose, in mg.', 324.8, () => [0, 1, 2, 3].reduce((s, k) => s + 200 * 0.4 ** k, 0), S`$200(1 + 0.4 + 0.16 + 0.064)$.`, 1e-9),
        P('Find the long-run level just after a dose, to 1 decimal place.', 333.3, () => 200 / (1 - 0.4), S`$200/0.6$.`, 0.05),
        P('Check: at the steady level, 40 percent remains. Add 200 to 40 percent of 333.33, to 1 decimal place.', 333.3, () => 0.4 * (200 / 0.6) + 200, 'The level reproduces itself.', 0.05)
      ], 'A geometric series predicts a stable level.')
    ],
    strategySelect: [
      SS('medium', 'You need the sum of the odd numbers from 1 to 199.', 'Use the arithmetic sum with 100 terms', [['Use the geometric sum', 'The odd numbers have a constant difference, not a ratio.'], ['Use the infinite series formula', 'There are finitely many terms and they grow.'], ['Add them one at a time', 'This is slow and error prone.']], 2, 'The sum is 100 times 100.'),
      SS('hard', S`You need only the coefficient of $x^7$ in $(2x - 1)^{10}$.`, S`Use the general binomial term with $k = 3$`, [['Multiply out all ten factors', 'This is correct but wasteful.'], [S`Raise $2x$ and $-1$ to the tenth power separately`, 'A power does not distribute over a sum.'], [S`Use the term with $k = 7$`, S`In $\binom{10}{k}(2x)^{10-k}(-1)^k$, the exponent of x is 10 - k.`]], 1, S`$\binom{10}{3} 2^7 (-1)^3$ gives the coefficient.`)
    ],
    flashCards: [
      card(S`Term $n$ of an arithmetic sequence?`, S`$a_1 + (n-1)d$.`),
      card(S`Term $n$ of a geometric sequence?`, S`$a_1 r^{n-1}$.`),
      card('Finite geometric sum?', S`$a(1 - r^n)/(1 - r)$ for $r \neq 1$.`),
      card('When does an infinite geometric series converge?', S`When $|r| < 1$ (or trivially when the first term is 0).`),
      card(S`What does $\binom nk$ count?`, S`The ways to choose $k$ of $n$ items.`)
    ],
    verificationHabits: [
      H('Special value', S`Test a sum formula at $n = 1$ and $n = 2$.`),
      H('Failure condition', S`Confirm $|r| < 1$ before summing infinitely many terms.`),
      H('Normalization', S`Set $a = b = 1$: binomial coefficients in row $n$ add to $2^n$.`),
      H('Order of magnitude', 'A sum of n terms lies between n times the smallest and n times the largest term.')
    ],
    counterexamples: [
      X('If the terms approach 0, the infinite sum is finite.', S`$1 + \tfrac12 + \tfrac13 + \tfrac14 + \cdots$ grows without bound: each block such as $\tfrac13 + \tfrac14$ exceeds $\tfrac12$.`, 'Shrinking terms are necessary but not sufficient.'),
      X(S`$(a+b)^n = a^n + b^n$.`, S`$(1+1)^3 = 8$ but $1 + 1 = 2$.`, 'The mixed binomial terms were omitted.')
    ]
  });

  /* ===== precalculus: polar coordinates and complex numbers ===== */
  add('precalculus', undefined, {
    id: 'polar-complex-plane',
    title: 'Polar Coordinates and the Complex Plane',
    description: 'Locate points by distance and angle, multiply complex numbers as turns and stretches, and find roots of unity.',
    foundationRefs: [
      ref('trigonometry', 'unit-circle', 'Cosine and sine give coordinates from an angle.'),
      ref('trigonometry', 'trig-identities', 'The angle-sum formulas explain complex multiplication.'),
      ref('geometry', 'transformations-symmetry', 'Multiplication by a complex number is a rotation with a dilation.')
    ],
    prereqRecap: [
      R('Imaginary unit', '$i^2 = -1$.'),
      R('Complex arithmetic', 'Add real and imaginary parts separately; multiply by distributing.'),
      R('Angle sum formulas', '$\\cos(A+B) = \\cos A\\cos B - \\sin A\\sin B$ and $\\sin(A+B) = \\sin A\\cos B + \\cos A\\sin B$.')
    ],
    hook: html(S`<div class="callout callout-puzzle"><h4>Geometric effect of multiplying by $i$</h4><p>Multiplying $3 + i$ repeatedly by $i$ produces $-1 + 3i$, $-3 - i$, $1 - 3i$, and back to $3 + i$. Plotting these four numbers in the complex plane shows that each multiplication by $i$ rotates a point $90^\circ$ counterclockwise about the origin.</p></div>`),
    whyExists: html(S`<p><strong>Purpose.</strong> Some curves and motions are simple in terms of distance and angle. For complex numbers this viewpoint turns multiplication, powers, and roots into adding and dividing angles.</p>`),
    concept: html(S`
<h4>Polar coordinates</h4>
<p>A point has polar coordinates $(r, \theta)$: go distance $r$ from the origin, the <strong>pole</strong>, in the direction $\theta$. Then $x = r\cos\theta$ and $y = r\sin\theta$. In reverse, $r = \sqrt{x^2 + y^2}$, and $\theta$ satisfies $\tan\theta = y/x$ when $x \neq 0$. Choose the quadrant from the signs of $x$ and $y$; a calculator's $\arctan$ only returns quadrants I and IV.</p>
<p>One point has many names: $(r, \theta + 2\pi k)$ for every integer $k$, and $(-r, \theta + \pi)$. Simple curves include $r = 3$, a circle, and $\theta = \pi/4$, a line when negative $r$ is allowed.</p>
<h4>The complex plane</h4>
<p>Plot $z = a + bi$ at $(a, b)$. The <strong>modulus</strong> $|z| = \sqrt{a^2+b^2}$ is its distance from 0, and an <strong>argument</strong> is its angle. So for $z \neq 0$, $$z = r(\cos\theta + i\sin\theta).$$ For $z = -1 + i$: $r = \sqrt2$ and, in quadrant II, $\theta = 3\pi/4$.</p>
<h4>Why multiplication rotates</h4>
<p>Multiply $r(\cos\alpha + i\sin\alpha)$ by $s(\cos\beta + i\sin\beta)$. The real part is $rs(\cos\alpha\cos\beta - \sin\alpha\sin\beta)$ and the imaginary part is $rs(\sin\alpha\cos\beta + \cos\alpha\sin\beta)$. The angle-sum formulas turn these into $rs\cos(\alpha+\beta)$ and $rs\sin(\alpha+\beta)$. So <strong>moduli multiply and arguments add</strong>. Multiplying by $i$, with modulus 1 and argument $\pi/2$, is a quarter turn.</p>
<h4>De Moivre's theorem</h4>
<p>Repeating the rule $n$ times gives $$[r(\cos\theta + i\sin\theta)]^n = r^n(\cos n\theta + i\sin n\theta)$$ for every integer $n \geq 1$. For example, $1 + i = \sqrt2(\cos 45^\circ + i\sin 45^\circ)$, so $(1+i)^8 = 16(\cos 360^\circ + i \sin 360^\circ) = 16$.</p>
<h4>Roots</h4>
<p>To solve $z^n = 1$, write $z = r(\cos\theta + i\sin\theta)$. Then $r^n = 1$, so $r = 1$, and $n\theta = 2\pi k$, so $\theta = 2\pi k/n$. The values $k = 0, 1, \ldots, n-1$ give $n$ distinct <strong>roots of unity</strong>, equally spaced on the unit circle at the corners of a regular polygon when $n \geq 3$. Every nonzero complex number likewise has exactly $n$ distinct $n$th roots, with modulus $r^{1/n}$ and arguments $(\theta + 2\pi k)/n$. For $n \geq 2$, the roots of unity add to 0. To see why, call the sum $S$ and multiply it by the root $w$ with $k = 1$. This turns the polygon by one corner, so the same roots appear in a new order and $wS = S$. Since $w \neq 1$, $S = 0$.</p>`),
    definition: html(S`<p>The <strong>polar form</strong> of a nonzero complex number is $r(\cos\theta + i\sin\theta)$ with $r > 0$.</p>`),
    formalDefinitions: [
      D('Polar to rectangular', S`$(r, \theta) \to (x, y)$`, S`The point with polar coordinates $(r, \theta)$ has $x = r\cos\theta$ and $y = r\sin\theta$. Negative $r$ means distance $|r|$ in the direction $\theta + \pi$.`),
      D('Modulus and argument', S`$|z|, \arg z$`, S`For $z = a + bi$, $|z| = \sqrt{a^2 + b^2}$. For $z \neq 0$, an argument is any $\theta$ with $z = |z|(\cos\theta + i\sin\theta)$; arguments differ by multiples of $2\pi$.`),
      D('Product rule in polar form', S`$|zw| = |z||w|$`, S`For nonzero complex $z, w$, $|zw| = |z|\,|w|$, and the sum of an argument of $z$ and an argument of $w$ is an argument of $zw$.`),
      D(`De Moivre's theorem`, S`$(\cos\theta + i\sin\theta)^n$`, S`For every real $\theta$ and integer $n$, $(\cos\theta + i\sin\theta)^n = \cos n\theta + i\sin n\theta$.`),
      D('Roots of unity', S`$z^n = 1$`, S`For an integer $n \geq 1$, the equation $z^n = 1$ has exactly the $n$ distinct solutions $\cos(2\pi k/n) + i\sin(2\pi k/n)$, $k = 0, \ldots, n-1$.`)
    ],
    examples: [
      Ex('Convert to polar form', S`Write $z = -2 - 2\sqrt3\, i$ in polar form.`, [
        ['Modulus', S`$r = \sqrt{4 + 12} = 4$.`, 'Distance from the origin.'],
        ['Quadrant', 'Both parts are negative, so z is in quadrant III.', 'The signs choose the quadrant.'],
        ['Angle', S`The reference angle is $\arctan\sqrt3 = 60^\circ$, so $\theta = 240^\circ$.`, 'Add the half turn to the reference angle.']
      ]),
      Ex('Cube roots', S`Solve $z^3 = 8i$.`, [
        ['Polar form', S`$8i = 8(\cos 90^\circ + i\sin 90^\circ)$.`, 'It lies on the positive imaginary axis.'],
        ['Take roots', S`$r = 2$ and $\theta = (90^\circ + 360^\circ k)/3 = 30^\circ, 150^\circ, 270^\circ$.`, 'Divide the whole angle, including the turns.'],
        ['Write', S`$z = \sqrt3 + i,\; -\sqrt3 + i,\; -2i$.`, 'Evaluate cosine and sine.']
      ])
    ],
    background: { title: 'Numbers as motions', content: S`<p>Once complex numbers were drawn as points in a plane, their arithmetic had a picture: adding slides, multiplying turns and stretches. The same language now describes alternating currents and waves.</p>` },
    stuckGuide: html(S`<ol><li>Plot the number before computing an angle.</li><li>Find $r$, then the reference angle, then the quadrant.</li><li>For powers, raise $r$ and multiply the angle.</li><li>For roots, add $2\pi k$ before dividing by $n$ and list all $n$.</li></ol>`),
    selfStudyGuide: guide('Turn and stretch', 'Choose the form that makes the operation easy.',
      'Move between rectangular and polar forms and use each for what it does well.',
      'Add in rectangular form; multiply, raise, and take roots in polar form.',
      S`A number with modulus 1 only rotates. A positive real number only stretches.`,
      'Addition has no simple polar rule, and the number 0 has no argument.'),
    universityWalkthrough: walk('Identities from one theorem', 'De Moivre produces multiple-angle formulas.', [
      ['Core Argument', S`Expand $(\cos\theta + i\sin\theta)^2 = \cos^2\theta - \sin^2\theta + 2i\sin\theta\cos\theta$ and compare with $\cos 2\theta + i\sin 2\theta$.`],
      ['Worked Transfer Chain', S`Equal real and imaginary parts give both double-angle formulas at once. Cubing gives $\cos 3\theta = 4\cos^3\theta - 3\cos\theta$.`],
      ['Check for Understanding', S`At $\theta = 60^\circ$ the triple formula gives $4/8 - 3/2 = -1 = \cos 180^\circ$.`]
    ]),
    cliffhanger: next('linear-algebra', 'linear-maps-matrices', 'Multiplying by a complex number rotates and stretches the plane. What other maps can you write as a multiplication?', 'Meet linear maps'),
    fadedExamples: [faded('medium', S`Compute $(\sqrt3 + i)^6$.`,
      S`In polar form $\sqrt3 + i = r(\cos\theta + i\sin\theta)$.`, [
        [S`Find $r$.`, 2, S`$\sqrt{3 + 1} = 2$.`, 'Use the modulus formula.'],
        [S`Find $\theta$ in degrees.`, 30, S`$\tan\theta = 1/\sqrt3$ in quadrant I.`, 'Plot the point.'],
        ['Find the real part of the sixth power.', -64, S`$2^6(\cos 180^\circ + i\sin 180^\circ) = -64$.`, 'Raise r and multiply the angle.']
      ], 'Six turns of 30 degrees make a half turn.')],
    stepBuilder: [build('medium', S`Order the solution of $z^4 = -16$.`, [
      S`Write $-16 = 16(\cos 180^\circ + i\sin 180^\circ)$.`,
      S`Take the modulus: $r = 2$.`,
      S`Set $4\theta = 180^\circ + 360^\circ k$, so $\theta = 45^\circ + 90^\circ k$.`,
      S`The roots are $\pm\sqrt2 \pm \sqrt2\, i$.`
    ], 'Four roots sit at the corners of a square.')],
    matching: [{ difficulty: 'easy', instruction: 'Match each number to its argument.', pairs: [
      { left: S`$5$`, right: S`$0$` }, { left: S`$2i$`, right: S`$\pi/2$` },
      { left: S`$-3$`, right: S`$\pi$` }, { left: S`$1 - i$`, right: S`$-\pi/4$` }
    ] }],
    freeResponse: [
      F('easy', S`Find $|5 - 12i|$.`, 13, () => Math.hypot(5, -12), S`$\sqrt{25 + 144} = 13$.`),
      F('easy', S`A point has polar coordinates $(6, 60^\circ)$. Find its $x$-coordinate.`, 3, () => 6 * Math.cos(rad(60)), S`$6 \cdot 1/2 = 3$.`, 1e-9),
      F('easy', S`Find the argument of $-4 + 4i$ in degrees, in $[0^\circ, 360^\circ)$.`, 135, () => Math.atan2(4, -4) * 180 / Math.PI, 'Quadrant II with a 45 degree reference angle.', 1e-9),
      F('easy', S`Find the real part of $i^{22}$.`, -1, () => Math.round(Math.cos(22 * Math.PI / 2)), S`$22 = 20 + 2$, so $i^{22} = i^2 = -1$.`),
      F('medium', S`$z$ has modulus 3 and argument $40^\circ$; $w$ has modulus 5 and argument $80^\circ$. Find the real part of $zw$.`, -7.5, () => 15 * Math.cos(rad(120)), S`$15\cos 120^\circ = -7.5$.`, 1e-9),
      F('medium', S`Find $(1 + i)^{10}$. Give the imaginary part.`, 32, () => Math.round(Math.sqrt(2) ** 10 * Math.sin(rad(450))), S`$(\sqrt2)^{10} = 32$ and the angle is $450^\circ$.`),
      F('medium', S`A point has polar coordinates $(-4, 120^\circ)$. Find its $x$-coordinate.`, 2, () => -4 * Math.cos(rad(120)), S`$x = r\cos\theta = -4 \cdot (-1/2) = 2$. The negative radius sends the point into quadrant IV, opposite the direction $120^\circ$.`, 1e-9, 'The conversion formulas also hold for negative r.'),
      F('medium', S`The polar equation $r = 4\cos\theta$ is a circle. Find its radius.`, 2, () => 4 / 2, S`Multiply by $r$: $x^2 + y^2 = 4x$, so $(x-2)^2 + y^2 = 4$.`, 0, 'Multiply both sides by r.'),
      F('medium', S`How many distinct complex numbers satisfy $z^7 = 1$ and have positive imaginary part?`, 3, () => [0, 1, 2, 3, 4, 5, 6].filter(k => Math.sin(2 * Math.PI * k / 7) > 1e-9).length, 'The arguments for k = 1, 2, 3 are below a half turn.'),
      F('hard', S`Find the distance between the polar points $(3, 20^\circ)$ and $(5, 80^\circ)$, to 2 decimal places.`, 4.36, () => Math.sqrt(9 + 25 - 30 * Math.cos(rad(60))), S`The law of cosines gives $\sqrt{19}$.`, 0.005, 'The two radii and the segment form a triangle.'),
      F('hard', S`Find the area of the triangle whose vertices are the three cube roots of 1, to 3 decimal places.`, 1.299, () => 3 * 0.5 * Math.sin(rad(120)), S`Three triangles from the center, each $\tfrac12 \sin 120^\circ$: $3\sqrt3/4$.`, 0.0005),
      F('hard', S`$z = \cos 12^\circ + i\sin 12^\circ$. Find the smallest positive integer $n$ with $z^n = -1$.`, 15, () => 180 / 12, S`$12n = 180 + 360k$, smallest at $n = 15$.`)
    ],
    exercises: [
      C('easy', 'What does multiplication by i do to a point in the complex plane?', 'Turns it 90 degrees counterclockwise about the origin', [['Reflects it in the real axis', 'That is complex conjugation.'], ['Moves it up by 1', 'That is adding i.'], ['Turns it 90 degrees clockwise', 'Multiplying 1 by i gives i, which is counterclockwise.']], 0, 'i has modulus 1 and argument 90 degrees.', 'Multiply 1 by i and plot.'),
      C('easy', S`Which polar pair names the same point as $(2, 30^\circ)$?`, S`$(-2, 210^\circ)$`, [[S`$(-2, 30^\circ)$`, 'This is the opposite point.'], [S`$(2, 210^\circ)$`, 'This is also the opposite point.'], [S`$(2, -30^\circ)$`, 'This is the mirror image in the x-axis.']], 2, 'A negative radius and a half turn cancel.', 'Negative r reverses direction.'),
      C('medium', S`A student says the argument of $-1 - i$ is $\arctan(1) = 45^\circ$. What is correct?`, S`$225^\circ$`, [[S`$45^\circ$`, 'That points into quadrant I, but both parts are negative.'], [S`$135^\circ$`, 'That is quadrant II, where the imaginary part is positive.'], [S`$315^\circ$`, 'That is quadrant IV, where the real part is positive.']], 1, 'The reference angle is 45 degrees in quadrant III.', 'Plot the point.'),
      C('medium', 'How many distinct fifth roots does the number 32 have among the complex numbers?', '5', [['1', 'Only 2 is real, but four others are not.'], ['2', 'Negative 2 has fifth power negative 32.'], ['Infinitely many', 'The angles repeat after k = 4.']], 3, 'A nonzero number has exactly n distinct nth roots.', 'Count the values of k.'),
      C('medium', S`If $|z| = 2$, what is $|z^3|$?`, '8', [['6', 'Moduli multiply when complex numbers are multiplied.'], ['2', 'The modulus is raised to the power.'], ['It depends on the argument', 'The argument affects direction only.']], 0, S`$|z^n| = |z|^n$.`, 'Use the product rule.'),
      C('hard', S`What is the sum of the six solutions of $z^6 = 1$?`, '0', [['1', 'That is only the root at angle 0.'], ['6', 'That would require every root to equal 1.'], [S`$-1$`, S`That is one root, not the total.`]], 2, 'Roots come in opposite pairs here, and they cancel.', 'Look at the symmetry of the hexagon.'),
      C('easy', S`What is the graph of the polar equation $r = 5$?`, 'A circle of radius 5 centered at the pole', [[S`The vertical line $x = 5$`, S`That line has the equation $r\cos\theta = 5$.`], ['A ray from the pole', 'A ray fixes the angle. This equation fixes the distance.'], ['A circle of diameter 5 through the pole', S`An example is $r = 5\cos\theta$.`]], 1, 'Every point at distance 5 from the pole satisfies the equation, whatever its angle.', 'Ask which coordinate is fixed and which one can vary.')
    ],
    multiPart: [
      MP('medium', S`Let $z = 2(\cos 75^\circ + i\sin 75^\circ)$ and $w = 4(\cos 15^\circ + i\sin 15^\circ)$.`, [
        P('Find the modulus of zw.', 8, () => 2 * 4, 'Moduli multiply.'),
        P('Find the argument of zw in degrees.', 90, () => 75 + 15, 'Arguments add.'),
        P('Find the argument of z divided by w in degrees.', 60, () => 75 - 15, 'Arguments subtract.'),
        P(S`Check: find the imaginary part of $zw$.`, 8, () => 8 * Math.sin(rad(90)), S`$zw = 8i$.`, 1e-9)
      ], 'Polar form reduces products and quotients to arithmetic on two numbers each.'),
      MP('hard', S`Solve $z^2 = -5 + 12i$ for $z = a + bi$, with $a > 0$.`, [
        P('Find the modulus of z, to 4 decimal places.', 3.6056, () => Math.sqrt(Math.hypot(-5, 12)), S`$\sqrt{13}$.`, 0.00005),
        P(S`From $a^2 - b^2 = -5$ and $a^2 + b^2 = 13$, find $a$.`, 2, () => Math.sqrt((13 - 5) / 2), S`$a^2 = 4$.`),
        P(S`Use $2ab = 12$ to find $b$.`, 3, () => 12 / (2 * 2), S`$b = 3$.`),
        P(S`Check by squaring: give the real part of $(2 + 3i)^2$.`, -5, () => 2 * 2 - 3 * 3, 'It is -5, as required.')
      ], 'The modulus rule and the real part together solve a square root.')
    ],
    strategySelect: [
      SS('medium', S`You need $(1 - \sqrt3\, i)^9$.`, 'Convert to polar form and use De Moivre', [['Multiply the binomial out nine times', 'This works but invites errors.'], ['Raise each part to the ninth power separately', 'A power does not distribute over a sum.'], ['Multiply the argument by the modulus', 'The modulus is raised to the power and the argument is multiplied by 9.']], 1, 'The angle -60 degrees times 9 is easy to reduce.'),
      SS('medium', 'You need the sum of two complex numbers given in polar form.', 'Convert both to rectangular form, then add', [['Add the moduli and add the arguments', 'That rule has no basis for sums.'], ['Multiply the moduli and add the arguments', 'That gives the product.'], ['Add the moduli and keep the first argument', 'This holds only when the arguments agree.']], 2, 'Addition is componentwise.')
    ],
    flashCards: [
      card('Convert polar to rectangular.', S`$x = r\cos\theta$, $y = r\sin\theta$.`),
      card('How do modulus and argument behave under multiplication?', 'Moduli multiply and arguments add.'),
      card(`State De Moivre's theorem.`, S`$(\cos\theta + i\sin\theta)^n = \cos n\theta + i\sin n\theta$.`),
      card(S`What are the $n$th roots of unity?`, S`$n$ points equally spaced on the unit circle at angles $2\pi k/n$.`),
      card('Which number has no argument?', 'Zero.')
    ],
    verificationHabits: [
      H('Sign', 'Confirm the angle lands in the quadrant shown by the signs of the parts.'),
      H('Conservation', 'The modulus of a product must equal the product of the moduli.'),
      H('Symmetry', 'The nth roots of a number must be evenly spaced by $360/n$ degrees.'),
      H('Special value', 'Raise a root to the nth power and recover the original number.')
    ],
    counterexamples: [
      X(S`$\theta = \arctan(y/x)$ for every point with $x \neq 0$.`, S`For $(-1, -1)$ it gives $45^\circ$, the direction of $(1, 1)$.`, 'Arctangent only covers quadrants I and IV; add 180 degrees when x is negative.'),
      X('The modulus of a sum equals the sum of the moduli.', S`$|1 + i| = \sqrt2 \approx 1.414$, while $|1| + |i| = 2$.`, 'Equality needs both numbers to point the same way.')
    ]
  });
})();
