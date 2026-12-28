/* Longer explanations for foundations through trigonometry. Appended by DeepenContent.teach. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const teach = window.DeepenContent.teach;

  teach('foundations', {
    'relations-equivalence': String.raw`
<h4>Equivalence relations</h4>
<p>Different mathematical expressions can represent the same object under a stated criterion: the fractions $\frac{1}{2}$ and $\frac{2}{4}$ represent the same rational number, and clock times differing by 12 hours display the same dial position. An equivalence relation formalizes when distinct elements may be grouped together under such a criterion.</p>
<p>A relation $\sim$ on a set $S$ records which ordered pairs are related. "Same for this purpose" needs three properties, each for all elements of $S$:</p>
<ul>
<li><strong>Reflexive:</strong> $a \sim a$.</li>
<li><strong>Symmetric:</strong> if $a \sim b$, then $b \sim a$.</li>
<li><strong>Transitive:</strong> if $a \sim b$ and $b \sim c$, then $a \sim c$.</li>
</ul>
<h4>Disjointness of equivalence classes</h4>
<p>Write $[a]$ for the set of all $x$ with $x \sim a$. Suppose two classes $[a]$ and $[b]$ share an element $c$. Then $c \sim a$ and $c \sim b$. Symmetry gives $a \sim c$, and transitivity gives $a \sim b$. Now take any $x$ in $[a]$. From $x \sim a$ and $a \sim b$ you get $x \sim b$, so $x$ is in $[b]$. The same argument runs the other way, so $[a] = [b]$. Reflexivity puts every element in at least one class. Together these facts give a partition: nonempty, non-overlapping blocks that cover $S$.</p>
<p>The reverse also works. Given any partition, declare two elements related when they share a block. All three properties hold at once.</p>
<p>Removing any one of the three properties invalidates the partition. The relation $\le$ on the reals is reflexive and transitive, yet $1 \le 2$ while $2 \le 1$ fails. It orders elements and does not sort them into blocks.</p>
<h4>A worked example</h4>
<p>On the integers, let $a \sim b$ mean that $3$ divides $a - b$. It is reflexive because $a - a = 0$. It is symmetric because $b - a = -(a-b)$. It is transitive because $a - c = (a-b) + (b-c)$, a sum of multiples of $3$. The classes are the integers with remainder $0$, $1$, or $2$.</p>
<p>You can add classes: replacing $a$ by $a+3j$ and $b$ by $b+3k$ changes the sum by $3(j+k)$, so the class of the sum stays the same. Always check this before defining an operation on classes. A rule such as "take the larger representative" depends on which member you chose.</p>
<p><strong>Check yourself:</strong> restrict to $\{1, \ldots, 10\}$. The classes are $\{3,6,9\}$, $\{1,4,7,10\}$, and $\{2,5,8\}$. Their sizes add to $3+4+3 = 10$, so nothing is missing or counted twice.</p>`,

    'quantificational-logic': String.raw`
<h4>Universal and existential quantifiers</h4>
<p>An open sentence such as $x^2 \ge x$ has no truth value until the variable $x$ is bound by a quantifier over a specified <strong>domain</strong>: either every element ($\forall$) or at least one element ($\exists$). The domain determines truth value: "for all $x$, $x^2 \ge x$" holds over the integers but fails over the real numbers, where $x = \frac{1}{2}$ gives $\frac{1}{4} < \frac{1}{2}$.</p>
<h4>Matching the proof to the quantifier</h4>
<ul>
<li>To prove $\forall x\, P(x)$, take an arbitrary $x$ and use only what every member of the domain satisfies.</li>
<li>To prove $\exists x\, P(x)$, name one witness and verify it.</li>
<li>To disprove $\forall x\, P(x)$, give one counterexample.</li>
</ul>
<p>Restricted quantifiers hide a connective. "Every $x$ in $A$ has property $P$" means $\forall x\,(x \in A \to P(x))$. "Some $x$ in $A$ has property $P$" means $\exists x\,(x \in A \wedge P(x))$. If $A$ is empty, the first statement is true, because no counterexample exists, and the second is false.</p>
<h4>Order of quantifiers</h4>
<p>In $\forall x\, \exists y$, the choice of $y$ may depend on $x$. In $\exists y\, \forall x$, you must commit to one $y$ before seeing $x$. The second form implies the first: if a single $y_0$ works for everyone, then each $x$ can use $y_0$. The converse implication fails in general.</p>
<h4>A worked line</h4>
<p>Claim: $\forall \varepsilon > 0\; \exists \delta > 0\; \forall x\,(|x| < \delta \to |3x| < \varepsilon)$.</p>
<p>Reading from left to right determines the dependence of each variable. Given an arbitrary $\varepsilon > 0$, choose $\delta = \varepsilon / 3 > 0$, which depends on $\varepsilon$. For every $x$ satisfying $|x| < \delta$, we obtain $|3x| = 3|x| < 3\delta = \varepsilon$. Quantifier order specifies which parameters are fixed before each existential choice is made.</p>
<p>To negate the statement, alternate each quantifier and negate the inner implication: there exists $\varepsilon > 0$ such that for every $\delta > 0$, there exists $x$ satisfying $|x| < \delta$ and $|3x| \ge \varepsilon$. The negation of $A \to B$ is $A \wedge \neg B$.</p>
<p><strong>Verification:</strong> Substituting numerical values checks consistency. With $\varepsilon = 0.6$, the formula gives $\delta = 0.2$; choosing $x = 0.19$ yields $|3x| = 0.57 < 0.6$. Passing one numerical check is consistent with the proof, whereas a single failing value reveals an invalid choice of $\delta$.</p>`,

    'proof-techniques': String.raw`
<h4>Why a proof is needed</h4>
<p>Testing cases can show that a claim fails, but it cannot cover infinitely many cases. A proof is a chain of steps, each justified by a definition, an assumption, or an earlier result, that covers every case the claim names.</p>
<h4>Why the indirect methods are valid</h4>
<p>"If $P$, then $Q$" is false only when $P$ is true and $Q$ is false. A contrapositive proof shows that $\neg Q$ forces $\neg P$, which rules out exactly that situation. Contradiction works for a related reason: valid steps from true assumptions cannot produce a falsehood, so if they do, the added assumption was false.</p>
<p>Use the contrapositive when the conclusion gives you more to work with than the hypothesis. To show "if $n^2$ is even, then $n$ is even", assume $n$ is odd, so $n = 2k+1$. Then $n^2 = 2(2k^2+2k) + 1$, which is odd, establishing the contrapositive.</p>
<h4>A contradiction you can follow</h4>
<p>Claim: $\sqrt{2}$ is irrational. Suppose $\sqrt{2} = \frac{p}{q}$ with integers $p$ and $q$ that share no factor above $1$. Squaring gives $p^2 = 2q^2$, so $p^2$ is even, and by the result above $p$ is even. Write $p = 2m$. Then $4m^2 = 2q^2$, so $q^2 = 2m^2$ and $q$ is even too. Both share the factor $2$, which contradicts the choice of $p$ and $q$.</p>
<h4>Induction, for claims about every positive integer</h4>
<p>Prove the base case $n = 1$, and prove that the statement for $k$ implies the statement for $k+1$. By the well-ordering principle, if the statement failed for some positive integer, there would be a least counterexample $m$. Because the base case holds, $m > 1$, so the statement holds for $m - 1$; the inductive step then implies it holds for $m$, a contradiction.</p>
<p>For $1 + 2 + \cdots + n = \frac{n(n+1)}{2}$, the case $n=1$ reads $1 = 1$. Assume it for $k$ and add $k+1$:</p>
<p>$$\frac{k(k+1)}{2} + (k+1) = \frac{(k+1)(k+2)}{2}$$</p>
<p>The right side is the formula at $k+1$.</p>
<p><strong>Check yourself:</strong> find where the proof used each hypothesis, and test a small case. At $n = 4$ the sum is $10$ and the formula gives $\frac{4 \cdot 5}{2} = 10$. If a hypothesis never appears in your proof, look again: either it is unnecessary or a step has a gap.</p>`,

    'set-theory': String.raw`
<h4>Sets and membership</h4>
<p>A set is determined completely by which elements belong to it. Order and repetition have no effect on membership, so $\{1,2,2\} = \{2,1\}$, and two sets are equal if and only if they contain the same elements.</p>
<p>Keep membership and inclusion apart. $x \in A$ says that $x$ is one element of $A$. $B \subseteq A$ says that every element of $B$ is in $A$. For $A = \{1, \{2\}\}$, the statement $\{2\} \in A$ is true, $2 \in A$ is false, and $\{\{2\}\} \subseteq A$ is true. The empty set is a subset of every set, since it has no element that could fail the test.</p>
<h4>How to prove two sets equal</h4>
<p>Show each is contained in the other, usually by following one arbitrary element. Set operations mirror logic: union corresponds to "or", intersection to "and", and complement to "not". Each set-algebra identity corresponds directly to a propositional logic equivalence.</p>
<p>Take $A \cap (B \cup C) = (A \cap B) \cup (A \cap C)$. An element on the left is in $A$, and also in $B$ or in $C$. If it is in $B$, it lies in $A \cap B$. If it is in $C$, it lies in $A \cap C$. Either way it is on the right. Conversely, an element on the right is in $A$ together with one of $B$ or $C$, which places it on the left.</p>
<h4>Counting without counting twice</h4>
<p>For finite sets, $|A| + |B|$ counts each shared element twice, once for each set. Subtract the overlap once:</p>
<p>$$|A \cup B| = |A| + |B| - |A \cap B|$$</p>
<p>Among the integers from $1$ to $30$, there are $15$ multiples of $2$ and $10$ multiples of $3$. The overlap holds the multiples of $6$, and there are $5$. So $15 + 10 - 5 = 20$ integers are multiples of $2$ or $3$, and $30 - 20 = 10$ are neither.</p>
<p>The complement in that last step needs a stated universal set. "Everything outside $A$" has no meaning until you say what "everything" is.</p>
<p><strong>Check yourself:</strong> test an extreme case. If $A$ and $B$ are disjoint, then $|A \cap B| = 0$ and $|A \cup B| = |A| + |B|$. If $B \subseteq A$, the formula returns $|A|$. For power sets, list $\{a,b\}$: you get $\emptyset$, $\{a\}$, $\{b\}$, $\{a,b\}$, which is $2^2 = 4$.</p>`,

    'propositional-logic': String.raw`
<h4>Propositions and truth tables</h4>
<p>A proposition is a declarative statement that is either true or false. Propositional logic determines the truth value of a compound statement from the truth values of its components and characterizes which argument forms preserve truth under every assignment.</p>
<p>With $n$ basic propositions there are $2^n$ possible assignments, one per row of a truth table. Two formulas are <strong>equivalent</strong> when they agree in every row. A <strong>tautology</strong> is true in every row.</p>
<h4>Negating a conditional</h4>
<p>A conditional has one false row: $P$ true and $Q$ false. Its negation must be true in that row only, so</p>
<p>$$\neg(P \to Q) \equiv P \wedge \neg Q$$</p>
<p>The negation is an "and" statement, with no "if" left in it. To refute "if it is a square, then it is red", show a square that is not red.</p>
<h4>Which arguments are valid</h4>
<p>An argument is valid when no row makes all premises true and the conclusion false. From $P \to Q$ and $P$ you may conclude $Q$: the only row with both premises true has $Q$ true. From $P \to Q$ and $Q$ you may not conclude $P$. The row with $P$ false and $Q$ true satisfies both premises and breaks the conclusion.</p>
<p>Language maps onto arrows in a fixed way. "$P$ only if $Q$" means $P \to Q$, so $Q$ is <em>necessary</em> for $P$. "$P$ if $Q$" means $Q \to P$, so $Q$ is <em>sufficient</em> for $P$.</p>
<h4>A worked simplification</h4>
<p>Simplify $\neg(P \to Q) \vee Q$. Replace the negated conditional to get $(P \wedge \neg Q) \vee Q$. Distribute "or" over "and":</p>
<p>$$(P \vee Q) \wedge (\neg Q \vee Q)$$</p>
<p>The second factor is always true, so it drops out, leaving $P \vee Q$.</p>
<p><strong>Check yourself:</strong> test rows. With $P$ and $Q$ both false, $P \to Q$ is true, so the original reads "false or false", matching $P \vee Q$. With $P$ true and $Q$ false, both sides are true. When $Q$ is true, both sides are true regardless of $P$. All four rows agree.</p>`
  });

  teach('mathematical-meaning', {
    'equality-inverses': String.raw`
<h4>Why one direction is automatic</h4>
<p>If $a = b$, then $a$ and $b$ are two names for one object. A function assigns one output to that object, so $f(a) = f(b)$. Nothing about $f$ is needed beyond being defined there. Reversing the implication requires injectivity: if two distinct inputs produce the same output, knowing $f(a) = f(b)$ does not determine whether $a = b$.</p>
<h4>Solving is a chain of implications</h4>
<p>Each step says "if the old equation holds, then the new one holds". The final line therefore lists every <em>candidate</em>. When every step also reverses, each candidate is a solution. When some step does not, test each candidate in the original.</p>
<h4>A worked case</h4>
<p>Solve $\sqrt{x+6} = x$. Squaring gives $x + 6 = x^2$, so $(x-3)(x+2) = 0$. The candidates are $3$ and $-2$. Substitute: $\sqrt{9} = 3$ works. At $x = -2$ the left side is $\sqrt{4} = 2$ while the right side is $-2$, so it fails. Squaring maps both $2$ and $-2$ to $4$, so it can introduce extraneous solutions.</p>
<p>Loss can also run the other way. Dividing $x^2 = 5x$ by $x$ leaves $x = 5$ and discards the solution $x = 0$. Factoring $x(x-5) = 0$ keeps both.</p>
<h4>Undoing several steps</h4>
<p>To undo a chain, reverse the order. If you multiply by $3$ and then subtract $4$, you undo it by adding $4$ and then dividing by $3$:</p>
<p>$$f(x) = 3x - 4, \qquad f^{-1}(y) = \frac{y+4}{3}$$</p>
<p>The last operation applied is inverted first because $(g \circ h)^{-1} = h^{-1} \circ g^{-1}$. This inversion requires every step to be one-to-one on its domain. Multiplication by $0$ fails this condition because it maps every real input to $0$ and has no inverse.</p>
<p><strong>Check yourself:</strong> compose in both orders. Here $f(5) = 11$ and $f^{-1}(11) = 5$. In symbols, $f^{-1}(f(x)) = \frac{3x - 4 + 4}{3} = x$. For an equation, the matching check is substitution into the original line, never into a squared or divided version.</p>`,

    'structures-and-transformations': String.raw`
<h4>Structural abstraction</h4>
<p>Numbers, geometric rotations, and matrices are distinct objects, yet identical proofs apply across all three domains when the proofs rely only on shared axioms. Identifying the exact axioms used in a derivation allows one proof to hold in every structure that satisfies those axioms.</p>
<h4>One argument, many settings</h4>
<p>An <strong>identity</strong> for a binary operation $*$ is an element that leaves every element unchanged on both sides. To prove uniqueness, suppose $e$ and $e'$ are both identities and evaluate $e * e'$ in two ways. Because $e$ is an identity, the result is $e'$. Because $e'$ is an identity, the result is $e$. So $e = e'$. The proof never mentions numbers. It holds for $0$ under addition, $1$ under multiplication, the identity matrix, and the rotation by zero degrees.</p>
<p>Composition of functions is always associative, since both $(h \circ g) \circ f$ and $h \circ (g \circ f)$ send $x$ to $h(g(f(x)))$. That is why you may chain transformations without brackets, though you may not reorder them.</p>
<p>The symmetries of a square show the pattern. There are four rotations and four reflections. Doing one and then another gives another of the eight, and each can be undone.</p>
<h4>What fails when a rule is missing</h4>
<p>Solving by factoring relies on this rule: if $ab = 0$, then $a = 0$ or $b = 0$. Clock arithmetic with six hours breaks it, because $2 \cdot 3 = 6$, which counts as $0$. There the equation $x(x-1) = 0$ has four solutions: $0$, $1$, $3$, and $4$. For $x = 3$ the product is $6$, and for $x = 4$ it is $12$, both equal to $0$ on this clock. The familiar method finds only two of them.</p>
<h4>How to transfer an argument</h4>
<ul>
<li>List each step and the rule that permits it.</li>
<li>Test each rule in the new setting.</li>
<li>If a rule fails, find the step that needed it.</li>
</ul>
<p><strong>Check yourself:</strong> try a small case. Take a paper square with labeled corners, rotate it a quarter turn, then flip it left to right. Start again and do the steps in the other order. The labels land in different places, so these two transformations do not commute, although both leave the outline of the square unchanged.</p>`,

    'functions-and-representations': String.raw`
<h4>Single-valued assignment</h4>
<p>A function assigns each element of its domain to a unique element of its codomain. Uniqueness makes function evaluation unambiguous and enables composition: the single output $g(x)$ serves directly as the input to $f(g(x))$. A multi-valued correspondence cannot be composed without adding a selection rule.</p>
<p>On a graph, the inputs lie along the horizontal axis. A vertical line at $x = c$ collects every output for the input $c$. So a graph shows a function exactly when no vertical line meets it twice.</p>
<h4>Finding the domain</h4>
<p>A formula comes with two kinds of limits. Arithmetic limits forbid dividing by zero and, over the reals, taking the square root of a negative number. The situation adds its own limits, such as whole numbers of items or nonnegative time.</p>
<p>For $f(x) = \frac{\sqrt{x-1}}{x-3}$, the root needs $x - 1 \ge 0$ and the fraction needs $x \ne 3$. The domain is $[1, 3) \cup (3, \infty)$.</p>
<h4>What each representation can tell you</h4>
<ul>
<li>A <strong>formula</strong> gives any permitted value and supports exact argument.</li>
<li>A <strong>table</strong> gives exact values at listed inputs and says nothing between them.</li>
<li>A <strong>graph</strong> shows shape, trend, and roots at limited precision.</li>
</ul>
<p>A finite table of values does not uniquely determine a function. The points $(0,0)$, $(1,1)$, $(2,2)$ fit $y = x$. They also fit</p>
<p>$$y = x + x(x-1)(x-2)$$</p>
<p>because the added product vanishes at $0$, $1$, and $2$. At $x = 3$ the two rules give $3$ and $9$. To choose between them you need more information, such as a reason the rate of change should be constant.</p>
<h4>Outputs and inputs need not pair off</h4>
<p>Two inputs may share an output, as $2$ and $-2$ do under squaring. That is still a function. It only means you cannot recover the input from the output.</p>
<p><strong>Check yourself:</strong> evaluate at a convenient point and at the edges of the domain. For the rule above, $f(5) = \frac{2}{2} = 1$ and $f(1) = 0$. Near $x = 3$ the denominator becomes tiny while the numerator stays near $\sqrt{2}$, so large values there are expected.</p>`,

    'operations-and-quantities': String.raw`
<h4>Why the rules of arithmetic hold</h4>
<p>Count a rectangle of dots with $3$ rows. If each row holds $4$ dots and then $2$ more, you can count whole rows, $3 \times 6$, or count the two blocks, $3 \times 4 + 3 \times 2$. Both count the same dots. This identity is the distributive law, $a(b+c) = ab + ac$, which connects addition and multiplication.</p>
<p>Extending the distributive law to negative numbers determines the sign rules. Start with $(-1)\,(1 + (-1)) = (-1)\cdot 0 = 0$. Expanding the left side gives $-1 + (-1)(-1) = 0$, which forces $(-1)(-1) = 1$.</p>
<h4>Units tell you which operation makes sense</h4>
<p>You add or subtract only quantities of the same kind, expressed in the same unit. Since $2$ m is $200$ cm, the sum $2\ \text{m} + 30\ \text{cm}$ is $2.3$ m. Multiplication and division may mix kinds, and they produce new units: meters divided by seconds gives a speed.</p>
<h4>A worked line</h4>
<p>A car holds a steady $72$ km per hour. How far does it travel in $15$ seconds? The units disagree, so convert first:</p>
<p>$$72\ \tfrac{\text{km}}{\text{h}} = \frac{72000\ \text{m}}{3600\ \text{s}} = 20\ \tfrac{\text{m}}{\text{s}}$$</p>
<p>Then $20 \times 15 = 300$ m. Seconds cancel and meters remain. If the speed changed during those seconds, this product would no longer give the distance.</p>
<h4>Dividing by a fraction</h4>
<p>To find how many segments of length $\frac{2}{3}$ m fit in $4$ m, observe that each meter contains $\frac{3}{2}$ segments, so $4$ m contain $4 \times \frac{3}{2} = 6$ segments. In general, dividing by a nonzero fraction $\frac{c}{d}$ equals multiplying by its reciprocal $\frac{d}{c}$.</p>
<p><strong>Check yourself:</strong> run the operation backward, since six pieces of $\frac{2}{3}$ m make $4$ m. Then estimate the size. A speed of $20$ m per second for a quarter of a minute should give a few hundred meters, so an answer of $1080$ would signal that units were mixed.</p>`,

    'rates-ratios-and-scaling': String.raw`
<h4>Ratios and unit rates</h4>
<p>Comparing $3$ liters over $5$ square meters with $12$ liters over $20$ square meters requires reducing each pair to a unit rate: both equal $0.6$ liters per square meter. Forming a ratio removes sample scale while preserving the proportional relationship.</p>
<p>The familiar cross-multiplication rule follows from equality. If $\frac{a}{b} = \frac{c}{d}$ with $b$ and $d$ nonzero, multiply both sides by $bd$ to get $ad = bc$.</p>
<h4>Rates that combine</h4>
<p>Suppose one pump fills a tank in $6$ hours and another fills it in $3$ hours. When both pumps operate independently at the same time, their fill rates add:</p>
<p>$$\frac{1}{6} + \frac{1}{3} = \frac{1}{2}\ \text{tank per hour}$$</p>
<p>Together they need $2$ hours. The answer must be shorter than the faster pump alone, and it is.</p>
<h4>Why percentages multiply</h4>
<p>Raising $N$ by $25$ percent gives $N + 0.25N = 1.25N$. To return to $N$ you need the factor $\frac{1}{1.25} = 0.8$, which is a $20$ percent cut. Each percentage is measured against whatever amount exists when it is applied.</p>
<h4>Why area and volume scale differently</h4>
<p>Cover a flat shape with tiny squares. Scaling by $s$ turns each square of side $h$ into a square of side $sh$, with $s^2$ times the area. Every tile gains the same factor, so the whole shape does too. Filling a solid with tiny cubes gives $s^3$.</p>
<p>On a map at scale $1 : 50000$, one centimeter stands for $0.5$ km. A lake covering $3$ square centimeters on the map therefore covers $3 \times 0.25 = 0.75$ square kilometers. Using the length factor alone would double the true figure here, giving $1.5$.</p>
<p><strong>Check yourself:</strong> try $s = 1$, which must change nothing, and $s = 2$, which should fit four copies of a square and eight copies of a cube. In a rate calculation, track the units: hours per tank and tanks per hour are reciprocals, and only the second adds in the pump problem.</p>`,

    'models-evidence-and-limits': String.raw`
<h4>From question to model and back</h4>
<p>A useful routine has four steps: state the question, choose quantities and assumptions, solve, then test the answer against the situation. The last step can send you back to the second.</p>
<h4>A worked model</h4>
<p>How long does a stone take to fall $20$ m from rest? Assume no air resistance and constant gravity of $9.8$ meters per second squared. The height after $t$ seconds is</p>
<p>$$h(t) = 20 - 4.9t^2$$</p>
<p>Setting $h = 0$ gives $t^2 = \frac{20}{4.9}$, so $t \approx 2.02$ s. The equation also has a negative root. It solves the algebra but lies before the release, outside the model's domain.</p>
<p>Now look at speed. Over the first $2$ seconds the height falls from $20$ m to $0.4$ m, an average rate of $-9.8$ m per second. The instantaneous rate at $t = 2$ is $-19.6$ m per second, twice as large. A single average hides how the motion builds up.</p>
<h4>Where the model stops</h4>
<p>The assumptions mark the limits. A feather in air falls nothing like this, because drag is no longer small compared with its weight. The formula also stops applying after impact, even though you can still substitute $t = 3$ and get a negative height.</p>
<h4>What data can and cannot show</h4>
<p>Agreement with measurements supports a model over the tested range. Predictions far outside that range rest on the assumption that nothing new happens there. Two quantities that rise together need not cause one another, since a third factor may drive both.</p>
<p><strong>Check yourself:</strong> first the units, meters divided by meters per second squared gives seconds squared. Then limiting cases: at $t = 0$ the height is $20$, and a drop height of zero gives zero fall time. Finally the dependence: $t = \sqrt{h_0 / 4.9}$, so four times the height should take twice as long. If an experiment disagrees with that, question the assumptions.</p>`
  });

  teach('beginning-algebra', {
    'linear-functions-slope': String.raw`
<h4>Slope as constant rate of change</h4>
<p>A linear function changes at a constant rate across its entire domain. For any two distinct points $(x_1, y_1)$ and $(x_2, y_2)$ on the line $y = mx + b$, the difference quotient is independent of the chosen points:</p>
<p>$$\frac{y_2 - y_1}{x_2 - x_1} = \frac{(mx_2 + b) - (mx_1 + b)}{x_2 - x_1} = m$$</p>
<p>The $b$ cancels and so does the difference in $x$. So it does not matter which two points you pick, as long as $x_1 \ne x_2$.</p>
<p>The reverse is also true. If every pair of points has the same slope $m$, then each point $(x,y)$ satisfies $\frac{y - y_1}{x - x_1} = m$ against a fixed point. That gives the <strong>point-slope form</strong> $y - y_1 = m(x - x_1)$.</p>
<p>Slope carries units: output units per input unit. A slope of $3$ might mean $3$ dollars per ticket or $3$ meters per second.</p>
<h4>Vertical lines and other forms</h4>
<p>If $x_1 = x_2$, the formula divides by zero. A vertical line has the equation $x = c$ and no slope. A horizontal line $y = c$ has a well-defined slope equal to $0$.</p>
<p>The form $ax + by = c$, with $a$ and $b$ not both zero, covers every line, vertical ones included. When $b \ne 0$, solving for $y$ shows the slope is $-\frac{a}{b}$.</p>
<p>Nonvertical lines with equal slopes and different intercepts are parallel. Turning a direction of run $1$ and rise $m$ by a right angle gives run $-m$ and rise $1$. So perpendicular slopes, when both exist, multiply to $-1$.</p>
<h4>A worked line</h4>
<p>Find the line through $(2,5)$ and $(6,13)$. The slope is $\frac{13 - 5}{6 - 2} = 2$. Then $y - 5 = 2(x - 2)$, so $y = 2x + 1$. It crosses the vertical axis at $1$ and the horizontal axis where $2x + 1 = 0$, at $x = -\frac{1}{2}$.</p>
<p><strong>Verification:</strong> Substitute both original points into the final equation to confirm both satisfy it: $2 \cdot 2 + 1 = 5$ and $2 \cdot 6 + 1 = 13$. Verify the sign geometrically as well: a line rising from left to right has a positive slope.</p>`,

    'absolute-value-variation': String.raw`
<h4>Where the two cases come from</h4>
<p>Distance never counts direction. The size of $u$ is $u$ itself when $u \ge 0$, and $-u$ when $u < 0$. In the second case $-u$ is positive. The same value is $\sqrt{u^2}$.</p>
<p>So $|x - a|$ is the gap between $x$ and $a$ on the number line. Each equation or inequality becomes a picture. For $r > 0$:</p>
<ul>
<li>$|x-a| < r$ means within $r$ of $a$: $a - r < x < a + r$.</li>
<li>$|x-a| > r$ means farther than $r$: $x < a - r$ or $x > a + r$.</li>
</ul>
<p>A distance cannot be negative, so $|x - a| = -2$ has no solution, and $|x-a| = 0$ has only $x = a$.</p>
<h4>A worked line</h4>
<p>Solve $|2x - 3| = 7$. The quantity inside is $7$ or $-7$. From $2x - 3 = 7$ you get $x = 5$. From $2x - 3 = -7$ you get $x = -2$. As a picture, $2|x - 1.5| = 7$, so both answers sit $3.5$ from $1.5$.</p>
<h4>Kinds of variation</h4>
<p>Variation asks how one quantity responds when another is multiplied by some factor.</p>
<ul>
<li><strong>Direct:</strong> $y = kx$. Doubling $x$ doubles $y$.</li>
<li><strong>Inverse:</strong> $y = \frac{k}{x}$ with $x \ne 0$. Doubling $x$ halves $y$, and the product $xy$ stays fixed.</li>
<li><strong>Direct square:</strong> $y = kx^2$. Doubling $x$ multiplies $y$ by four.</li>
</ul>
<p>Suppose braking distance varies with the square of speed, a fair simplification on one surface with steady braking. A car needs $20$ m at $40$ km per hour. Then $20 = k \cdot 1600$, so $k = 0.0125$ in matching units. At $80$ km per hour the distance is $0.0125 \cdot 6400 = 80$ m.</p>
<h4>A limit on size</h4>
<p>Absolute values obey the <strong>triangle inequality</strong>, $|a+b| \le |a| + |b|$. Add the facts $-|a| \le a \le |a|$ and $-|b| \le b \le |b|$, and the sum $a+b$ is trapped between $-(|a|+|b|)$ and $|a|+|b|$. Equality fails when $a$ and $b$ have opposite signs, because the two moves partly cancel.</p>
<p><strong>Check yourself:</strong> substitute the answers. $|2 \cdot 5 - 3| = 7$ and $|2 \cdot (-2) - 3| = 7$. For variation, use the scaling shortcut: speed doubled, so distance should be $2^2 = 4$ times $20$ m. Both routes give $80$ m.</p>`,

    'linear-inequalities': String.raw`
<h4>What a solution is</h4>
<p>An inequality asks which values make a comparison true. The answer is usually a whole stretch of the number line, so you cannot list it value by value. You rewrite the inequality into simpler ones that exactly the same numbers satisfy. That is why each step must keep the set of solutions unchanged.</p>
<h4>Why the rules hold</h4>
<p>The statement $a < b$ means that $b - a$ is positive. Adding $c$ to both sides leaves the difference unchanged, since $(b+c) - (a+c) = b - a$. Multiplying by $c$ turns the difference into $c(b-a)$. That stays positive when $c > 0$ and turns negative when $c < 0$. This single fact is the whole reason for the reversal. Multiplying by $0$ destroys the comparison.</p>
<h4>When the multiplier contains the unknown</h4>
<p>You cannot multiply by $x$ without knowing its sign. To solve $\frac{1}{x} > 2$, split into cases. If $x > 0$, then $1 > 2x$, so $x < \frac{1}{2}$. If $x < 0$, the direction flips and $1 < 2x$, which needs $x > \frac{1}{2}$ and contradicts the case. The solution is $(0, \tfrac{1}{2})$.</p>
<h4>A compound inequality</h4>
<p>Solve $-3 < 1 - 2x \le 5$. Both conditions must hold at once. Subtract $1$ from all three parts: $-4 < -2x \le 4$. Divide by $-2$ and reverse both signs: $2 > x \ge -2$. In interval form, $[-2, 2)$. A condition joined by "or" instead keeps any number that satisfies at least one part.</p>
<p>Sometimes the unknown cancels. $x + 1 > x$ reduces to $1 > 0$, true for every real number. $x > x + 1$ reduces to a false statement and has no solution.</p>
<p>Inequalities also chain: if $a < b$ and $b < c$, then $a < c$, because two positive differences add to a positive one.</p>
<p><strong>Check yourself:</strong> test the endpoints and one point on each side. At $x = -2$ the middle expression is $5$, which is allowed. At $x = 2$ it is $-3$, which is excluded. At $x = 0$ it is $1$, inside the range, and at $x = 3$ it is $-5$, outside it.</p>`,

    'integer-operations': String.raw`
<h4>Why two negatives multiply to a positive</h4>
<p>Follow a pattern. $3 \cdot (-2) = -6$, $2 \cdot (-2) = -4$, $1 \cdot (-2) = -2$, $0 \cdot (-2) = 0$. Each time the first factor drops by $1$, the product rises by $2$. Continue: $(-1)(-2) = 2$ and $(-2)(-2) = 4$. The pattern is the distributive law at work, so keeping that law leaves no other choice.</p>
<p>It follows that a product of nonzero integers is negative exactly when it has an odd number of negative factors.</p>
<h4>Division and zero</h4>
<p>Division undoes multiplication: $a \div b$ is the number $q$ with $bq = a$. So the sign rules carry over directly. When $b = 0$ and $a \ne 0$, no $q$ works. When both are $0$, every $q$ works. Neither case names one number, so division by zero is undefined. Also, a quotient of integers need not be an integer.</p>
<h4>Order of operations</h4>
<p>Evaluate expressions inside grouping symbols first, then exponents, then multiplication and division from left to right, and finally addition and subtraction from left to right. This convention gives every expression a single value. In particular, $-3^2 = -9$ because exponentiation applies to $3$ before negation, whereas $(-3)^2 = 9$.</p>
<h4>A worked line</h4>
<p>Evaluate $-4 - 3 \cdot (-2)^2 \div (-6)$. The power gives $4$. The product is $12$, and $12 \div (-6) = -2$. Last, $-4 - (-2) = -4 + 2 = -2$.</p>
<p><strong>Verification:</strong> Use displacement on the number line to check signs: adding a positive integer shifts right, adding a negative integer shifts left, and subtracting reverses the direction of the shift. Starting at $-4$, subtracting $-2$ shifts two units right to $-2$. Check any quotient by multiplying back: $(-6)(-2) = 12$.</p>`,

    'systems-linear': String.raw`
<h4>Why elimination keeps the solutions</h4>
<p>A solution makes every equation true at once. If it satisfies $E_1$ and $E_2$, it also satisfies $E_2 + kE_1$. You can recover $E_2$ by subtracting $kE_1$ again, so the old system and the new one have exactly the same solutions. Scaling an equation is safe only for a nonzero factor, for the same reason.</p>
<h4>Condition for a unique solution</h4>
<p>Take $a_1x + b_1y = c_1$ and $a_2x + b_2y = c_2$. Multiply the first by $b_2$, the second by $b_1$, and subtract:</p>
<p>$$(a_1b_2 - a_2b_1)\,x = c_1b_2 - c_2b_1$$</p>
<p>If $a_1b_2 - a_2b_1 \ne 0$, you can divide, and $x$ is fixed. A matching step fixes $y$. If $a_1b_2 - a_2b_1 = 0$, the left-hand sides are proportional; provided neither equation has both $a_i$ and $b_i$ equal to zero, the constant terms determine whether the lines are parallel (no solution) or identical (infinitely many solutions).</p>
<h4>A worked line</h4>
<p>Solve $2x + 3y = 12$ and $4x - y = 10$. The second equation gives $y = 4x - 10$ with no fractions, so substitute: $2x + 3(4x - 10) = 12$. Then $14x = 42$, so $x = 3$ and $y = 2$.</p>
<p><strong>Check yourself:</strong> substitute into both original equations: $6 + 6 = 12$ and $12 - 2 = 10$. A check against only the equation you solved for $y$ proves nothing, since $y$ was built to satisfy it. In a word problem, also ask whether the values make sense: a count of objects should not be negative or fractional.</p>`
  });

  teach('intermediate-algebra', {
    'rational-expressions': String.raw`
<h4>What these expressions are</h4>
<p>A rational expression is a quotient of two polynomials. It obeys the rules of numerical fractions, with the requirement that every input making a denominator equal to zero is excluded from its domain.</p>
<p>Canceling a common factor such as $x - 1$ divides numerator and denominator by that factor, which is valid only where $x - 1 \ne 0$. The domain restriction therefore remains even after the factor is canceled:</p>
<p>$$\frac{x^2 - 1}{x - 1} = x + 1 \quad (x \ne 1)$$</p>
<h4>Why addition needs a common denominator</h4>
<p>You can add counts only of equal-sized parts. Rewriting each fraction over one denominator, by multiplying by a form of $1$, makes the parts match. The least common denominator uses each distinct factor at its highest power.</p>
<p>For example,</p>
<p>$$\frac{3}{x-2} - \frac{2}{x+1} = \frac{3(x+1) - 2(x-2)}{(x-2)(x+1)} = \frac{x+7}{(x-2)(x+1)}$$</p>
<p>with $x \ne 2$ and $x \ne -1$. The brackets around $x - 2$ matter, because the minus sign applies to both of its terms.</p>
<p>For division, the divisor must be nonzero too. In $\frac{A}{B} \div \frac{C}{D}$ you need $B$, $C$, and $D$ all nonzero.</p>
<h4>Solving an equation</h4>
<p>Multiplying both sides by the common denominator clears the fractions, but that factor could be zero, so candidates must be checked. Solve $\frac{1}{x-1} = \frac{2}{x^2-1}$. Multiply by $(x-1)(x+1)$ to get $x + 1 = 2$, so $x = 1$. That value makes both denominators zero. The equation has no solution.</p>
<p><strong>Check yourself:</strong> substitute an easy allowed number into the original and the simplified forms. At $x = 0$ the difference above is $-\frac{3}{2} - 2 = -\frac{7}{2}$, and the result gives $\frac{7}{-2}$. They agree. For large $x$, the left side behaves like $\frac{3}{x} - \frac{2}{x} = \frac{1}{x}$, and so does the right.</p>`,

    'factoring': String.raw`
<h4>Purpose of factoring</h4>
<p>A polynomial written as a sum does not display its roots directly. Writing it as a product exposes them via the zero-product property: a product of real numbers equals zero if and only if at least one factor equals zero. This works only with zero on one side. From $(x-1)(x-2) = 6$ you cannot set either factor equal to $6$. Move everything to one side first.</p>
<h4>Why the AC method works</h4>
<p>To factor $ax^2 + bx + c$, look for $p$ and $q$ with $p + q = b$ and $pq = ac$. Splitting $bx$ into $px + qx$ changes nothing in value. The product condition makes the first pair of terms and the last pair stand in the same ratio, so grouping produces a shared bracket.</p>
<p>Factor $6x^2 + x - 12$. Here $ac = -72$, and $9 + (-8) = 1$ with $9 \cdot (-8) = -72$. Then</p>
<p>$$6x^2 + 9x - 8x - 12 = 3x(2x+3) - 4(2x+3) = (3x-4)(2x+3)$$</p>
<p>So the roots are $\frac{4}{3}$ and $-\frac{3}{2}$.</p>
<h4>Knowing when to stop</h4>
<p>Complete factorization depends on the coefficient set specified. Over the integers, $x^2 - 2$ is irreducible; over the real numbers, it factors as $(x - \sqrt{2})(x + \sqrt{2})$. A quadratic with integer coefficients factors over the rational numbers if and only if its discriminant $b^2 - 4ac$ is a perfect square. In the example, $1 + 288 = 289 = 17^2$.</p>
<p><strong>Check yourself:</strong> expanding is the complete test. A quick screen is substitution: at $x = 1$ the original is $-5$ and the factors give $(-1)(5) = -5$. A mismatch proves an error. A match at one point does not prove correctness, so expand when it matters.</p>`,

    'polynomials-exponents': String.raw`
<h4>Where the rules come from</h4>
<p>For a positive integer $n$, $a^n$ is a product of $n$ copies of $a$. Multiplying $a^3$ by $a^2$ puts three copies next to two, five in all. Repeating $a^3$ twice gives six copies. Counting factors is the whole content of the product and power rules. The definitions for zero and negative exponents are chosen so those rules keep working, and they need $a \ne 0$ because they divide by $a$.</p>
<p>None of the rules combines powers across a sum. $a^2 + a^3$ is not $a^5$: at $a = 2$ it is $12$, while $2^5 = 32$.</p>
<h4>Degree of a product</h4>
<p>Multiply polynomials of degrees $m$ and $n$. The highest power comes only from the two leading terms, and their coefficients are nonzero numbers, so their product is nonzero. The degree of the product is exactly $m + n$. (The zero polynomial is excluded.)</p>
<h4>A worked simplification</h4>
<p>Simplify $\dfrac{(2x^3y^{-1})^2}{4x^2y^{-4}}$ for nonzero $x$ and $y$. The square applies to every factor of the numerator, giving $4x^6y^{-2}$. Divide the numbers and subtract exponents for each base:</p>
<p>$$x^{6-2}\,y^{-2-(-4)} = x^4y^2$$</p>
<p><strong>Check yourself:</strong> substitute numbers that avoid $0$, such as $x = 2$ and $y = 1$. The original is $\frac{16^2}{16} = 16$, and $x^4y^2 = 16$. Using $x = 1$ would be a weak test, since every power of $1$ looks the same.</p>`
  });

  teach('algebra-advanced', {
    'polynomials-factoring': String.raw`
<h4>The remainder and factor theorems</h4>
<p>The roots of a polynomial correspond directly to its linear factors. For every positive integer $k$, the difference $x^k - r^k$ is divisible by $x - r$, and summing across all terms shows that $P(x) - P(r)$ is also divisible by $x - r$:</p>
<p>$$P(x) = (x - r)\,Q(x) + P(r)$$</p>
<p>The remainder on dividing by $x - r$ is $P(r)$. It follows that $x - r$ is a factor exactly when $P(r) = 0$. Each factor removed lowers the degree by one, so a nonzero polynomial of degree $n$ has at most $n$ roots.</p>
<h4>Where to search for rational roots</h4>
<p>Suppose all coefficients are integers and $\frac{p}{q}$ is a root in lowest terms. Multiply $P(\frac{p}{q}) = 0$ by $q^n$:</p>
<p>$$a_np^n + a_{n-1}p^{n-1}q + \cdots + a_0q^n = 0$$</p>
<p>Every term except the last contains $p$, so $p$ divides $a_0q^n$. Since $p$ and $q$ share no factor, $p$ divides $a_0$. The same argument on the first term shows that $q$ divides $a_n$. This produces a finite list of candidates. It says nothing about irrational or complex roots, and it fails to apply if the coefficients are not integers.</p>
<h4>A worked line</h4>
<p>Factor $P(x) = 2x^3 - 3x^2 - 8x - 3$. The candidates are $\pm 1$, $\pm 3$, $\pm\frac{1}{2}$, and $\pm\frac{3}{2}$. Testing gives $P(-1) = -2 - 3 + 8 - 3 = 0$, so $x + 1$ is a factor. Division leaves $2x^2 - 5x - 3$, which factors as $(2x+1)(x-3)$. So the roots are $-1$, $-\frac{1}{2}$, and $3$:</p>
<p>$$P(x) = (x+1)(2x+1)(x-3)$$</p>
<p><strong>Check yourself:</strong> compare the constant term, $1 \cdot 1 \cdot (-3) = -3$, and the leading coefficient, $1 \cdot 2 \cdot 1 = 2$. Then test a number that was not a root: $P(1) = -12$ and $(2)(3)(-2) = -12$. The degrees of the factors add to $3$, as they should.</p>`
  });

  teach('precalculus', {
    'inverse-functions-modeling': String.raw`
<h4>The question an inverse answers</h4>
<p>A function tells you the output for a given input. Its inverse answers the reverse question: which input produced this output? That question has one answer only if different inputs give different outputs. Such a function is <strong>one-to-one</strong>.</p>
<p>A function that always increases, or always decreases, on an interval is one-to-one there: two different inputs have an order, and their outputs keep or reverse it. On a graph, no horizontal line meets the curve twice.</p>
<h4>What the inverse swaps</h4>
<p>If $f(a) = b$, then $f^{-1}(b) = a$. So the domain of $f^{-1}$ is the range of $f$, and the range of $f^{-1}$ is the domain of $f$. The point $(a,b)$ on one graph matches $(b,a)$ on the other, which is its mirror image in the line $y = x$.</p>
<p>The notation $f^{-1}$ does not mean $\frac{1}{f}$. For $f(x) = 2x$, the inverse is $\frac{x}{2}$, while the reciprocal is $\frac{1}{2x}$.</p>
<h4>A worked line with a restriction</h4>
<p>Invert $f(x) = (x-2)^2 + 1$ on $x \ge 2$. The outputs are all numbers at least $1$. Solve $y = (x-2)^2 + 1$ for $x$: first $(x-2)^2 = y - 1$. Because $x - 2 \ge 0$ on the chosen domain, take the nonnegative root:</p>
<p>$$f^{-1}(y) = 2 + \sqrt{y - 1}, \qquad y \ge 1$$</p>
<p>Had you chosen $x \le 2$, the inverse would use the minus sign. The restriction is part of the answer.</p>
<h4>Inverses inside models</h4>
<p>When the letters stand for real quantities, solve for the input and keep the names. Swapping them would suggest that cost and gigabytes traded meanings. The units do trade places: $f$ maps gigabytes to dollars, and $f^{-1}$ maps dollars to gigabytes.</p>
<p>For $C(g) = 35 + 12g$, a bill of $95$ dollars corresponds to $g = \frac{95 - 35}{12} = 5$ gigabytes. A bill below $35$ dollars has no matching usage, since it lies outside the range of $C$ for $g \ge 0$.</p>
<p><strong>Check yourself:</strong> compose with numbers and symbols. $f(5) = 10$, and $f^{-1}(10) = 2 + 3 = 5$. In general $f^{-1}(f(x)) = 2 + |x - 2| = x$ when $x \ge 2$. At the boundary, $f(2) = 1$ and $f^{-1}(1) = 2$.</p>`,

    'conic-sections': String.raw`
<h4>Curves defined by distance</h4>
<p>Each conic section is the locus of points satisfying a fixed distance condition relative to given points or lines, and the distance formula translates that locus into an equation. A circle is the set of points at distance $r$ from a center $(h,k)$, giving</p>
<p>$$(x-h)^2 + (y-k)^2 = r^2$$</p>
<h4>The parabola</h4>
<p>Take points equally far from the focus $(0,p)$ and the line $y = -p$, with $p \ne 0$. Then $x^2 + (y-p)^2 = (y+p)^2$. Expanding and canceling gives $x^2 = 4py$. The sign of $p$ says which way it opens.</p>
<h4>Ellipse and hyperbola</h4>
<p>An ellipse keeps the <em>sum</em> of distances to two foci equal to $2a$. A hyperbola keeps the absolute <em>difference</em> equal to $2a$. With foci at $(\pm c, 0)$:</p>
<ul>
<li>Ellipse: $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ with $b^2 = a^2 - c^2$. At the top point both distances equal $a$, so the right triangle gives $b^2 + c^2 = a^2$.</li>
<li>Hyperbola: $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$ with $b^2 = c^2 - a^2$. Far from the center it approaches the lines $y = \pm\frac{b}{a}x$.</li>
</ul>
<p>These forms assume the axes of the curve are parallel to the coordinate axes. An $xy$ term usually signals a tilted conic. Some equations describe only a point, a pair of lines, or nothing at all.</p>
<h4>A worked line</h4>
<p>Identify $4x^2 - y^2 - 8x - 4y = 4$. Group and complete the squares:</p>
<p>$$4(x-1)^2 - 4 - (y+2)^2 + 4 = 4$$</p>
<p>So $(x-1)^2 - \frac{(y+2)^2}{4} = 1$. This hyperbola has center $(1,-2)$, with $a = 1$ and $b = 2$. It opens left and right, its foci are $\sqrt{5}$ from the center, and its asymptotes are $y + 2 = \pm 2(x - 1)$.</p>
<p>The order of work matters when you complete a square inside a factored group. The $1$ added inside $4(x-1)^2$ is worth $4$, so subtract $4$ to keep the equation balanced. The $4$ added inside $(y+2)^2$ sits behind a minus sign, so add $4$ back.</p>
<p><strong>Check yourself:</strong> a vertex should satisfy the original equation. At $(2,-2)$ you get $16 - 4 - 16 + 8 = 4$. Also, setting $a = b$ in the ellipse gives a circle, with $c = 0$ and both foci at the center.</p>`,

    'systems-matrices': String.raw`
<h4>Why a matrix helps</h4>
<p>Elimination only ever changes coefficients and constants. A matrix keeps just those numbers in position, so the method becomes mechanical and works for any number of unknowns. Three row operations are allowed:</p>
<ul>
<li>swap two rows,</li>
<li>multiply a row by a nonzero number,</li>
<li>add a multiple of one row to another.</li>
</ul>
<p>Each can be undone, so none creates or loses solutions.</p>
<h4>A worked line</h4>
<p>For the system above, swap the rows so the first starts with $1$, then subtract twice row one from row two:</p>
<p>$$\left[\begin{array}{cc|c}1&-1&2\\2&1&7\end{array}\right] \to \left[\begin{array}{cc|c}1&-1&2\\0&3&3\end{array}\right]$$</p>
<p>The second row says $3y = 3$, so $y = 1$, and the first gives $x = 3$. A row of zeros with a nonzero constant would mean no solution. A row entirely of zeros carries no information and may leave a free variable.</p>
<p>You can also read the system as a question about columns: which multiples of $(2,1)$ and $(1,-1)$ add to $(7,2)$? The answer is $3$ of the first and $1$ of the second. A solution exists exactly when the target can be built from the columns. If both columns point along one line, only targets on that line can be reached.</p>
<h4>Determinant and inverse</h4>
<p>For $ax + by = e$ and $cx + dy = f$, eliminating $y$ gives $(ad - bc)x = ed - bf$. The number $ad - bc$ is the determinant. When it is nonzero you can always divide, so there is exactly one solution for every choice of $e$ and $f$. Geometrically, its size is the factor by which the matrix scales area, and zero means the plane is flattened onto a line or a point.</p>
<p>The same elimination gives</p>
<p>$$\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1} = \frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$$</p>
<p>For the system above the determinant is $2(-1) - 1 \cdot 1 = -3$. Determinants and inverses apply only to square matrices, while row reduction works for any shape.</p>
<p><strong>Check yourself:</strong> substitute $x = 3$, $y = 1$ into the original equations: $6 + 1 = 7$ and $3 - 1 = 2$. The inverse gives the same pair: $-\frac{1}{3}$ times $(-9, -3)$ is $(3, 1)$.</p>`,

    'exponentials-logarithms': String.raw`
<h4>What each function answers</h4>
<p>An exponential function models change by a constant <em>factor</em> over equal increments: $a^{x+1} = a \cdot a^x$. The logarithm is its inverse, returning the exponent $x$ required for $a^x$ to equal a given positive value.</p>
<p>The base must be positive so that real powers such as $a^{1/2}$ exist for every exponent. The base $1$ is excluded because $1^x$ is always $1$, so no inverse exists. Every other positive base gives a function that always rises or always falls, which makes it one-to-one.</p>
<h4>Changing the base</h4>
<p>Let $y = \log_a x$, so $a^y = x$. Take natural logarithms of both sides and use the power rule: $y \ln a = \ln x$. Therefore</p>
<p>$$\log_a x = \frac{\ln x}{\ln a}$$</p>
<h4>Two worked equations</h4>
<p>When does $200 \cdot 1.05^t$ reach $400$? Divide to get $1.05^t = 2$, then $t = \frac{\ln 2}{\ln 1.05} \approx 14.21$. The starting amount $200$ only mattered through the ratio.</p>
<p>Solve $\log_2 x + \log_2(x-2) = 3$. The logs require $x > 2$. Combining gives $x(x-2) = 8$, so $x = 4$ or $x = -2$. Only $4$ lies in the domain. Combining logarithms can widen the domain, so record it before you start.</p>
<p><strong>Verification:</strong> Substitute solutions and bound exponential roots by integer powers. For the logarithmic equation, $\log_2 4 + \log_2 2 = 2 + 1 = 3$. For the growth equation, $1.05^{14} < 2 < 1.05^{15}$, confirming that $t \approx 14.21$ lies between $14$ and $15$. Logarithms do not distribute over sums: $\log_{10}(10 + 10) = \log_{10} 20 \approx 1.301$, whereas $\log_{10} 10 + \log_{10} 10 = 2$.</p>`,

    'graph-transformations': String.raw`
<h4>Coordinate mapping for transformations</h4>
<p>Every graph transformation tracks the image of an arbitrary point $(u, v)$ on $y = f(x)$ under</p>
<p>$$g(x) = a\,f\big(b(x-h)\big) + k, \qquad b \ne 0$$</p>
<p>The new graph reads the value $v$ when the inside equals $u$, that is, when $x = \frac{u}{b} + h$. There it outputs $av + k$. So</p>
<p>$$(u, v) \mapsto \left(\frac{u}{b} + h,\; av + k\right)$$</p>
<p>Changes outside $f$ act on heights in the order of ordinary arithmetic. Changes inside act on inputs, and you undo them to find $x$. That is why they appear reversed.</p>
<h4>A worked line</h4>
<p>Graph $g(x) = -2\sqrt{3 - x} + 4$. Write it as $-2\sqrt{-(x-3)} + 4$, so $a = -2$, $b = -1$, $h = 3$, and $k = 4$. The point $(0,0)$ on $y = \sqrt{x}$ moves to $(3,4)$. The point $(4,2)$ moves to $(-1, 0)$. The domain was $u \ge 0$, so now $-(x-3) \ge 0$, which means $x \le 3$. The range was $v \ge 0$, and multiplying by $-2$ then adding $4$ gives outputs at most $4$.</p>
<p>So the curve starts at $(3,4)$ and runs left and downward.</p>
<p><strong>Check yourself:</strong> substitute a moved point: $g(-1) = -2\sqrt{4} + 4 = 0$. Then test an input outside your domain, such as $x = 4$. The formula asks for $\sqrt{-1}$, which confirms that the graph stops at $x = 3$.</p>`
  });

  teach('trigonometry', {
    'trig-graphs-inverse': String.raw`
<h4>Periodicity of sine and cosine</h4>
<p>On the unit circle, the point at angle $x$ has vertical coordinate $\sin x$ and horizontal coordinate $\cos x$. As $x$ increases through one full revolution of $2\pi$ radians, $\sin x$ attains a maximum of $1$, decreases to a minimum of $-1$, and returns to its initial value, making the function $2\pi$-periodic. The cosine function equals a horizontal shift of sine: $\cos x = \sin(x + \frac{\pi}{2})$.</p>
<h4>Reading the constants</h4>
<p>In $y = A\sin(Bx - C) + D$ with $A, B \ne 0$, the sine stays between $-1$ and $1$, so $y$ stays between $D - |A|$ and $D + |A|$. One cycle happens while $Bx - C$ changes by $2\pi$, which takes $\frac{2\pi}{|B|}$ in $x$. Writing $Bx - C = B(x - \frac{C}{B})$ shows that the horizontal shift is $\frac{C}{B}$ rather than $C$.</p>
<p>Graph $y = 3\sin(2x - \frac{\pi}{2}) + 1$. The midline is $1$, the amplitude $3$, the period $\pi$, and the start $\frac{\pi}{4}$. Step by quarter periods: at $x = \frac{\pi}{4}, \frac{\pi}{2}, \frac{3\pi}{4}, \pi, \frac{5\pi}{4}$ the heights are $1, 4, 1, -2, 1$.</p>
<h4>Why inverses need a restriction</h4>
<p>A horizontal line at height $\frac{1}{2}$ crosses the sine wave again and again. To get one answer, keep a piece where the function takes each value once.</p>
<ul>
<li>$\arcsin s$ lies in $[-\frac{\pi}{2}, \frac{\pi}{2}]$, for $-1 \le s \le 1$.</li>
<li>$\arccos s$ lies in $[0, \pi]$, for $-1 \le s \le 1$.</li>
<li>$\arctan s$ lies in $(-\frac{\pi}{2}, \frac{\pi}{2})$, for every real $s$.</li>
</ul>
<p>The inverse returns one angle. An equation may have many. When $|s| \le 1$, all solutions of $\sin x = s$ are $\arcsin s + 2\pi n$ and $\pi - \arcsin s + 2\pi n$, for integers $n$. For $\cos x = s$ they are $\pm\arccos s + 2\pi n$.</p>
<h4>Fitting a wave</h4>
<p>A tide ranges from $1$ m to $5$ m, repeats every $12$ hours, and peaks at $t = 3$. The midline is $3$, the amplitude $2$, and $B = \frac{2\pi}{12}$. Cosine starts at a peak, so</p>
<p>$$h(t) = 3 + 2\cos\left(\frac{\pi}{6}(t - 3)\right)$$</p>
<p><strong>Check yourself:</strong> half a period after the peak, at $t = 9$, the model gives $3 + 2\cos\pi = 1$, the low tide.</p>`
  });
})();
