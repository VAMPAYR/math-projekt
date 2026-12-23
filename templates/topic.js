/* Template: one complete topic in an existing course. Fields are written out in full, with a note on each.
   CHANGE marks what a new topic replaces. To use it, copy the file to js/modules/new_<subject>.js and add a
   script tag to index.html after js/modules/deepen_base.js. Write every number so that code can check it. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  /* String.raw keeps the backslashes of TeX. Inside $...$ put spaces around < and >. */
  const S = String.raw;

  /* CHANGE: the course that receives the topic, and the position (the last argument, at the end of this file). */
  window.DeepenContent.addTopic('algebra-advanced', {
    /* CHANGE: progress is saved under "<module-id>::<topic-id>". Never rename an id after release. */
    id: 'template-fixed-perimeter',
    title: 'Fixed Perimeter, Largest Area',
    description: 'Why equal sides win when a sum is fixed, proved with one square and no calculus.',
    intuitionLab: false,   /* true asks for a figure from js/visualizations.js, which has none for new topics */

    /* Links back to what the reader needs. Each target must exist. */
    foundationRefs: [
      { moduleId: 'algebra-advanced', topicId: 'quadratic-equations', note: 'Completing the square turns the area into a square plus a constant.' },
      { moduleId: 'beginning-algebra', topicId: 'modeling-with-equations', note: 'A sentence about a fence becomes an equation with units.' }
    ],
    prereqRecap: [
      { term: 'Perimeter', definition: S`The distance around a figure. A rectangle with sides $x$ and $y$ has perimeter $2x + 2y$.` },
      { term: 'Square of a difference', definition: S`$(x - y)^2 = x^2 - 2xy + y^2$, and it is never negative for real numbers.` }
    ],

    /* Open with a question that the reader can guess at. The lesson answers it. */
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Twenty Meters of Fence</h4><p>You have $20$ m of fence for a rectangular pen. A pen of $1$ m by $9$ m uses all of it, and so does a pen of $4$ m by $6$ m. Do they hold the same amount of grass? Which shape holds the most?</p></div>`,
    whyExists: { html: S`<p>Many problems fix a total and ask how to split it: fence between two sides, time between two tasks, a budget between two goods. When the result is a product of the two parts, one identity settles the question.</p>` },

    /* The explanation: at least 330 words. Start from a case, build the general statement, and say why each step is allowed. */
    concept: { html: S`
      <h4>Same fence, different area</h4>
      <p>A rectangle with sides $x$ and $y$ and perimeter $20$ satisfies $2x + 2y = 20$, so $x + y = 10$. The sides $1$ and $9$ give area $9$. The sides $2$ and $8$ give $16$, then $3$ and $7$ give $21$, and $4$ and $6$ give $24$. The area grows as the sides come closer together. The table suggests that $5$ by $5$ is best, but a table checks only a few cases. Widths such as $4.9$ are missing.</p>
      <h4>Measure the distance from equal</h4>
      <p>Two numbers that add to $10$ lie at equal distances on both sides of $5$. Write them as $5 + t$ and $5 - t$. Their product is</p>
      <p>$$(5 + t)(5 - t) = 25 - t^2.$$</p>
      <p>This covers every rectangle at once, because every pair with sum $10$ has this form for some $t$. A square of a real number is never negative, so the area is at most $25$. It equals $25$ only when $t = 0$, which means equal sides. The loss $t^2$ also explains the table: $25 - 4^2 = 9$, $25 - 3^2 = 16$, $25 - 2^2 = 21$, $25 - 1^2 = 24$.</p>
      <h4>The general identity</h4>
      <p>For any real numbers $x$ and $y$, expanding both squares gives</p>
      <p>$$(x + y)^2 = (x - y)^2 + 4xy.$$</p>
      <p>Read it as a budget. If the sum $x + y$ is fixed, the left side is fixed. Whatever goes into $(x - y)^2$ is taken from $4xy$. The product is largest when the difference is zero.</p>
      <h4>The same identity, used the other way</h4>
      <p>Suppose the product is fixed instead. Then $4xy$ cannot change, and $(x + y)^2$ is smallest when $(x - y)^2 = 0$. For positive numbers, the sum is then smallest too. Among all rectangles with area $49$, the square with side $7$ needs the least fence, $28$ in all.</p>
      <h4>What the argument needs</h4>
      <p>The two parts must enter the total with equal weight. A pen along a straight river needs fence on three sides only, so $2x + y = 20$. The quantities that share the total equally are $2x$ and $y$. Their product $2xy$ is twice the area, and it is largest when $2x = y = 10$. The best pen is $5$ by $10$. It is not a square, and its area is $50$.</p>
      <p>The sides must also be free to take the value you find. If both sides must be whole numbers and the perimeter is $30$, the ideal side $7.5$ is not allowed. The best choice is $7$ by $8$, with area $56$ instead of $56.25$.</p>` },

    /* The precise statement, with its hypotheses. */
    definition: { html: S`<p>If $x$ and $y$ are real numbers with $x + y = S$, then $xy \le \frac{S^2}{4}$. Equality holds exactly when $x = y = \frac{S}{2}$.</p>` },
    formalDefinitions: [
      { term: 'Sum and product identity', symbol: S`$(x+y)^2 = (x-y)^2 + 4xy$`, definition: S`True for all real numbers $x$ and $y$. Expand both squares to verify it.` },
      { term: 'Largest product for a fixed sum', symbol: S`$xy \le \frac{S^2}{4}$`, definition: S`Holds for real $x$ and $y$ with $x + y = S$. Equality requires $x = y$.` },
      { term: 'Smallest sum for a fixed product', symbol: S`$x + y \ge 2\sqrt{P}$`, definition: S`Holds for positive $x$ and $y$ with $xy = P$. Equality requires $x = y = \sqrt{P}$.` }
    ],
    examples: [{
      title: 'A pen along a river',
      problem: S`A farmer has $60$ m of fence for a rectangular pen. One side lies along a straight river and needs no fence. What is the largest area?`,
      steps: [
        { title: 'Name the parts', content: S`Let $x$ be each side that meets the river and $y$ the side opposite the river. The fence gives $2x + y = 60$.`, why: 'Only three sides use fence.' },
        { title: 'Find the equal shares', content: S`The numbers $2x$ and $y$ add to $60$. Their product is largest when $2x = y = 30$.`, why: 'The identity applies to any two numbers with a fixed sum.' },
        { title: 'Return to the area', content: S`Then $x = 15$, $y = 30$, and the area is $450$ square meters.`, why: S`The area $xy$ is half of $(2x)y$, so both are largest together.` },
        { title: 'Check a neighbor', content: S`With $x = 14$ the pen is $14$ by $32$ and holds $448$.`, why: 'A nearby choice should do slightly worse.' }
      ]
    }],

    stuckGuide: { html: '<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write the fixed total as an equation, with units.</li><li>Ask which two quantities add up to that total.</li><li>Set those two quantities equal.</li><li>Translate back to the sides and compute the area.</li><li>Test one neighboring choice.</li></ol></div>' },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Explain why equal parts give the largest product when their sum is fixed.' },
        { title: 'Method', content: S`Write the parts as $\frac{S}{2} + t$ and $\frac{S}{2} - t$. The product is $\frac{S^2}{4} - t^2$.` },
        { title: 'Contrasting / Limiting Case', content: S`As one side shrinks to $0$, the area shrinks to $0$ although the perimeter keeps its value.` },
        { title: 'When This Method Fails', content: S`It fails when the parts carry different weights in the total, or when $x = y$ is not allowed.` }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why the form with t loses no case', content: S`Given $x + y = S$, put $t = x - \frac{S}{2}$. Then $x = \frac{S}{2} + t$ and $y = S - x = \frac{S}{2} - t$. Every pair arises from exactly one $t$.` },
        { title: 'Why equality needs equal parts', content: S`$xy = \frac{S^2}{4} - t^2$ equals $\frac{S^2}{4}$ exactly when $t^2 = 0$, and a real square is zero only at $t = 0$.` },
        { title: 'Three parts', content: S`For positive $x$, $y$, $z$ with a fixed sum, replace two unequal parts by their average. The sum stays and the product grows. So a largest product, if one exists, has three equal parts. That one exists needs a separate argument: the product is continuous, and the allowed set is closed and bounded once zero is included.` }
      ]
    },
    /* A question that leads to another topic. The target must exist. */
    cliffhanger: { question: 'What if the quantity to maximize is not a product of two parts?', targetModuleId: 'calculus-1', targetTopicId: 'derivative-applications', label: 'Continue to Derivative Applications' },

    /* ---------- Practice ----------
       Review schedules store the position of an item in its list. After release, add items at the end only.
       An added topic needs: 8 freeResponse, 5 exercises, 1 multiPart, 2 strategySelect, 3 verificationHabits,
       1 counterexample, 1 fadedExamples, 3 flashCards, and 2 formalDefinitions. */

    /* Multiple choice. Each wrong option comes from a real slip, and its explanation names that slip. */
    exercises: [
      { difficulty: 'easy', question: S`A rectangle has perimeter $20$. Which area is impossible?`, options: ['$9$', '$16$', '$26$', '$24$'], correctIndex: 2,
        hint: S`<p>Find the largest area first.</p>`, correctExplanation: S`The sides add to $10$, so the area is $25 - t^2$. It never exceeds $25$.`,
        wrongExplanations: { 0: S`The sides $1$ and $9$ give this area.`, 1: S`The sides $2$ and $8$ give this area.`, 3: S`The sides $4$ and $6$ give this area.` } },
      { difficulty: 'medium', question: S`The sum $x + y$ is fixed. Why is $xy$ largest when $x = y$?`,
        options: ['A square always has more area than a rectangle.', S`The identity gives $4xy = (x+y)^2 - (x-y)^2$, and the subtracted square is then $0$.`, S`The sum $x + y$ is largest when $x = y$.`, S`The product $xy$ is positive only when $x = y$.`], correctIndex: 1,
        hint: S`<p>Which term of the identity can still change?</p>`, correctExplanation: S`The first square is fixed. The product grows exactly as much as the second square shrinks.`,
        wrongExplanations: { 0: S`A $1$ by $100$ rectangle has more area than a $3$ by $3$ square. The comparison needs a fixed perimeter.`, 2: 'The sum is fixed, so it has the same value for every pair.', 3: S`The pair $1$ and $9$ also has a positive product. Positivity does not single out equal parts.` } },
      { difficulty: 'medium', question: S`A pen along a river needs fence on three sides. With $60$ m of fence, a student builds a $20$ by $20$ square with area $400$. What went wrong?`,
        options: ['Nothing. A square is always best.', S`The student should divide by four sides: $15$ by $15$.`, 'The sides should be as unequal as possible.', S`The shares of the fence are $2x$ and $y$, so $2x = y = 30$ and the area is $450$.`], correctIndex: 3,
        hint: S`<p>Which two quantities add up to $60$?</p>`, correctExplanation: S`The side opposite the river is fenced once and the other direction twice. Equal shares give $15$ by $30$.`,
        wrongExplanations: { 0: S`That result needs both sides to use the same amount of fence. Here $15$ by $30$ holds $450$.`, 1: S`This pen holds $225$ and leaves $15$ m of fence unused.`, 2: S`A pen of $1$ by $58$ uses all the fence and holds only $58$.` } },
      { difficulty: 'medium', question: S`The perimeter is $20$ and the width is $w$. What does the graph of the area against $w$ look like?`,
        options: [S`A parabola that opens downward, with its top at $w = 5$`, S`A straight line that rises with $w$`, S`A parabola that opens upward, with its lowest point at $w = 5$`, S`A curve that keeps rising up to $w = 10$`], correctIndex: 0,
        hint: S`<p>Compare the areas at $w = 0$, $w = 5$, and $w = 10$.</p>`, correctExplanation: S`$w(10 - w) = 25 - (w - 5)^2$, a parabola turned downward by the minus sign.`,
        wrongExplanations: { 1: S`The widths $4$ and $6$ both give area $24$, so the graph turns.`, 2: S`The area is $0$ at both ends and positive between them, so the middle is the top.`, 3: S`At $w = 10$ the height is $0$, and so is the area.` } },
      { difficulty: 'hard', question: S`In which problem is $x = y$ not the best choice?`,
        options: [S`Largest $xy$ with $x + y = 12$ and both positive`, S`Largest $xy$ with $x + 2y = 12$ and both positive`, S`Largest $xy$ with $x + y = 12$ and both real`, S`Smallest $x + y$ with $xy = 16$ and both positive`], correctIndex: 1,
        hint: S`<p>Look for a total in which the two parts carry different weights.</p>`, correctExplanation: S`The equal shares are $x$ and $2y$, so $x = 6$ and $y = 3$, with product $18$. The choice $x = y = 4$ gives $16$.`,
        wrongExplanations: { 0: S`The identity applies directly: $6 \cdot 6 = 36$ is the largest product.`, 2: S`The identity holds for all real numbers. A negative part only makes the product negative.`, 3: S`Here $(x + y)^2 = (x - y)^2 + 64$ is smallest when $x = y = 4$.` } }
    ],

    /* Typed answers. verify recomputes the answer from the givens by another route than accept, never by copying it.
       Omit tolerance for exact answers. */
    freeResponse: [
      { difficulty: 'easy', question: S`A rectangle has perimeter $24$ and width $5$. What is its area?`, accept: [35], verify: () => 5 * (24 / 2 - 5), placeholder: 'Number',
        hint: '<p>Find the height from half of the perimeter.</p>', explanation: S`The sides add to $12$, so the height is $7$ and the area is $5 \cdot 7 = 35$.` },
      { difficulty: 'easy', question: S`Two numbers add to $14$ and differ by $4$. What is their product?`, accept: [45], verify: () => ((14 + 4) / 2) * ((14 - 4) / 2), placeholder: 'Number',
        hint: '<p>Each number lies the same distance from the average.</p>', explanation: S`The average is $7$ and the distance is $2$, so the product is $49 - 4 = 45$.` },
      { difficulty: 'easy', question: S`What is the largest area of a rectangle with perimeter $36$?`, accept: [81], verify: () => Math.max(...Array.from({ length: 181 }, (_, i) => (i / 10) * (18 - i / 10))), placeholder: 'Number',
        hint: '<p>Split half of the perimeter into two equal sides.</p>', explanation: S`The sides add to $18$. Equal sides of $9$ give $81$.` },
      { difficulty: 'medium', question: S`A rectangle has perimeter $40$ and area $96$. How long is its longer side?`, accept: [12], verify: () => { let x = 10; while (x * (20 - x) > 96) x++; return x; }, placeholder: 'Number',
        hint: S`<p>Write the sides as $10 + t$ and $10 - t$.</p>`, explanation: S`$100 - t^2 = 96$ gives $t = 2$, so the sides are $12$ and $8$.` },
      { difficulty: 'medium', question: S`A pen uses $60$ m of fence, and its length must exceed its width by $6$ m. What is its area in square meters?`, accept: [216], verify: () => { let w = 0; while (2 * (w + w + 6) < 60) w += 0.5; return w * (w + 6); }, placeholder: 'Number',
        hint: '<p>The sides add to 30. How far is each one from 15?</p>', explanation: S`The sides are $15 + 3$ and $15 - 3$. The area is $225 - 9 = 216$.` },
      { difficulty: 'medium', question: S`A straight wall forms one side of a rectangular pen. The other three sides use $40$ m of fence. What is the largest area in square meters?`, accept: [200], verify: () => Math.max(...Array.from({ length: 201 }, (_, i) => (i / 10) * (40 - 2 * i / 10))), placeholder: 'Number',
        hint: '<p>Which two quantities share the 40 m?</p>', explanation: S`$2x$ and $y$ add to $40$, so $2x = y = 20$. The pen is $10$ by $20$.` },
      { difficulty: 'medium', question: S`The perimeter grows from $20$ to $40$. By what factor does the largest possible area grow?`, accept: [4], verify: () => (40 / 4) ** 2 / (20 / 4) ** 2, placeholder: 'Number',
        hint: '<p>Compute both squares.</p>', explanation: S`The side doubles from $5$ to $10$, so the area grows from $25$ to $100$.` },
      { difficulty: 'hard', question: S`What is the smallest perimeter of a rectangle with area $49$?`, accept: [28], verify: () => Math.min(...Array.from({ length: 480 }, (_, i) => 2 * ((i + 10) / 10 + 490 / (i + 10)))), placeholder: 'Number',
        hint: '<p>Now the product is fixed. Which term of the identity is free?</p>', explanation: S`$(x+y)^2 = (x-y)^2 + 196$ is smallest when $x = y = 7$, so the perimeter is $28$.` },
      { difficulty: 'hard', question: S`For $x \gt 0$, what is the smallest value of $x + \frac{9}{x}$?`, accept: [6], verify: () => Math.min(...Array.from({ length: 900 }, (_, i) => (i + 10) / 100 + 900 / (i + 10))), placeholder: 'Number',
        hint: S`<p>What is the product of $x$ and $\frac{9}{x}$?</p>`, explanation: S`The two terms have product $9$. Their sum is smallest when both equal $3$.` },
      { difficulty: 'hard', question: S`The sides of a rectangle are whole numbers and the perimeter is $30$. What is the largest area?`, accept: [56], verify: () => Math.max(...Array.from({ length: 14 }, (_, i) => (i + 1) * (14 - i))), placeholder: 'Number',
        hint: '<p>The ideal side is not a whole number. Stay as close to it as you can.</p>', explanation: S`The sides add to $15$. The closest whole numbers are $7$ and $8$, with product $56$.` }
    ],

    /* A longer problem in parts. The last part should check the result by another route. */
    multiPart: [{
      difficulty: 'medium', question: S`A gardener has $32$ m of edging for a rectangular bed of width $w$.`,
      parts: [
        { question: 'What do the width and the height add up to, in meters?', accept: [16], verify: () => 32 / 2, placeholder: 'Number', explanation: 'Half of the edging covers one width and one height.' },
        { question: S`What is the area when $w = 5$?`, accept: [55], verify: () => 5 * (16 - 5), placeholder: 'Number', explanation: S`The height is $11$, so the area is $55$.` },
        { question: 'What is the largest possible area?', accept: [64], verify: () => Math.max(...Array.from({ length: 161 }, (_, i) => (i / 10) * (16 - i / 10))), placeholder: 'Number', explanation: S`Equal sides of $8$ give $64$.` },
        { question: S`Check: how far below the largest area is the bed with $w = 5$? Use $(w - 8)^2$.`, accept: [9], verify: () => (5 - 8) ** 2, placeholder: 'Number', explanation: S`$(5 - 8)^2 = 9$, and $64 - 55 = 9$.` }
      ],
      completionMessage: 'Two routes agree on the loss, which confirms the formula for the area.'
    }],

    /* Choosing a method before computing. The field is scenario, not question. */
    strategySelect: [
      { difficulty: 'medium', scenario: S`You must prove that no rectangle with perimeter $48$ has area above $144$.`,
        options: ['Try every whole-number width and compare', S`Write the sides as $12 + t$ and $12 - t$`, S`Set the area equal to $48$`], correctIndex: 1,
        explanation: S`The area becomes $144 - t^2$, which covers every rectangle at once.`,
        wrongExplanations: { 0: S`This finds $144$ but says nothing about a width such as $12.3$. A proof must cover every case.`, 2: 'This sets an area equal to a length.' } },
      { difficulty: 'medium', scenario: S`You need the smallest sum of two positive numbers whose product is $50$.`,
        options: [S`Choose numbers far apart, such as $50$ and $1$`, S`Use the largest-product result with sum $50$`, S`Use $(x+y)^2 = (x-y)^2 + 4xy$ with $4xy = 200$ fixed`], correctIndex: 2,
        explanation: S`Only $(x - y)^2$ can change, so the sum is smallest when it is $0$: both numbers are $\sqrt{50}$.`,
        wrongExplanations: { 0: S`Their sum is $51$. Two numbers near $7$ add to about $14$.`, 1: S`Here the product is $50$. That result starts from a fixed sum.` } }
    ],

    /* A solution that fades: early lines are given, later ones are blanks. */
    fadedExamples: [{
      difficulty: 'easy', problem: S`Show that no rectangle with perimeter $28$ has area $50$.`,
      steps: [
        { given: S`The sides add to $14$. Write them as $7 + t$ and $7 - t$, so the area is $49 - t^2$.` },
        { prompt: S`What is the area when $t = 2$?`, accept: [45], explanation: S`$49 - 4 = 45$.`, wrongHint: S`Subtract $2^2$ from $49$.` },
        { prompt: 'What is the largest area?', accept: [49], explanation: S`$t^2$ is at least $0$, so the area is at most $49$.`, wrongHint: S`Which value of $t$ makes the loss vanish?` }
      ],
      completionMessage: S`$50$ is above $49$, so no such rectangle exists.`
    }],

    /* Steps in the correct order. The page shuffles them. */
    stepBuilder: [{
      difficulty: 'medium', question: S`Prove that $xy \le \frac{S^2}{4}$ for real numbers with $x + y = S$.`,
      steps: [
        { content: S`Start from a fact about real numbers: $(x - y)^2 \ge 0$.` },
        { content: S`Expand the square: $x^2 - 2xy + y^2 \ge 0$.` },
        { content: S`Add $4xy$ to both sides: $x^2 + 2xy + y^2 \ge 4xy$.` },
        { content: S`Read the left side as a square: $(x + y)^2 \ge 4xy$.` },
        { content: S`Replace $x + y$ by $S$ and divide by $4$: $xy \le \frac{S^2}{4}$.` }
      ],
      explanation: 'The proof starts from a true statement and uses steps that keep an inequality true.'
    }],

    flashCards: [
      { type: 'define', front: S`State the identity that links $x + y$, $x - y$, and $xy$.`, back: S`$(x+y)^2 = (x-y)^2 + 4xy$.` },
      { type: 'apply', front: S`Two numbers add to $S$. What is their largest product?`, back: S`$\frac{S^2}{4}$, reached when both equal $\frac{S}{2}$.` },
      { type: 'contrast', front: 'Why is the best pen along a river not a square?', back: S`The fence total is $2x + y$. The equal shares are $2x$ and $y$, so the pen is twice as long as it is wide.` }
    ],

    /* Checks that a reader can run on any answer to this topic. A compiled lesson turns this list and the next one
       into cards. The reference page does not show them. */
    verificationHabits: [
      { check: 'Test a neighbor', detail: 'Move one side slightly and recompute. A true maximum gets smaller in both directions.' },
      { check: 'Read the units', detail: 'The total is a length and the result is an area. A formula that adds them is wrong.' },
      { check: 'Limiting case', detail: S`Let one side shrink to $0$. The area must go to $0$ as well.` }
    ],
    /* A believable claim, the case that breaks it, and what the reader should keep. */
    counterexamples: [
      { claim: 'A longer fence always encloses more area.', breaks: S`A pen of $1$ by $19$ uses $40$ m for $19$ square meters. A pen of $5$ by $5$ uses $20$ m for $25$.`, lesson: 'The perimeter limits the area from above. It does not determine it.' },
      { claim: 'The square is the best rectangle in every fence problem.', breaks: S`With $40$ m on three sides, a $10$ by $20$ pen holds $200$ square meters. A square pen has side $\frac{40}{3}$ and holds about $178$.`, lesson: 'Equal shares of the total are best. The shares are the sides only when all four sides use fence.' }
    ]
  }, { after: 'quadratic-equations' });
})();
