/* ============================================================
   MATH GLOSSARY: Plain-English anchors across all 30 modules.
   Zero dependencies; exposes window.MathGlossary.
   ============================================================ */
const MathGlossary = (() => {
  const S = String.raw;

  const DATA = {
    'foundations': [
      {
        term: 'Commutative',
        aliases: ['commutativity', 'commutative property'],
        plain: 'Swapping the order of two numbers leaves the result unchanged.',
        formal: S`$a + b = b + a$ and $ab = ba$ for all real numbers $a, b$.`,
        example: S`$3 + 5 = 5 + 3 = 8$ and $4 \times 7 = 7 \times 4 = 28$. Subtraction fails: $5 - 3 \neq 3 - 5$.`,
        contrast: 'Associative regroups parentheses; distributive links multiplication with addition.'
      },
      {
        term: 'Associative',
        aliases: ['associativity', 'associative property'],
        plain: 'Regrouping parentheses leaves the result unchanged when the order stays fixed.',
        formal: S`$(a + b) + c = a + (b + c)$ and $(ab)c = a(bc)$.`,
        example: S`$(2 + 3) + 4 = 2 + (3 + 4) = 9$. Division fails: $(12 \div 6) \div 2 = 1$, while $12 \div (6 \div 2) = 4$.`,
        contrast: 'Commutative swaps positions; associative moves parentheses.'
      },
      {
        term: 'Distributive Property',
        aliases: ['distributive', 'distributivity'],
        plain: 'Multiplying a sum gives the same value as multiplying each term separately and adding.',
        formal: S`$a(b + c) = ab + ac$.`,
        example: S`$3(10 + 4) = 3 \times 10 + 3 \times 4 = 42$. Factoring runs this rule in reverse: $6x + 9 = 3(2x + 3)$.`,
        contrast: 'Applies across sums or differences; exponents do not distribute over sums.'
      },
      {
        term: 'Prime Number',
        aliases: ['prime', 'primes'],
        plain: 'A whole number greater than 1 with exactly two positive divisors: 1 and itself.',
        formal: S`$p \in \mathbb{Z}$, $p > 1$, whose only positive factors are $1$ and $p$.`,
        example: S`$2, 3, 5, 7, 11$ are prime. $9 = 3 \times 3$ is composite. The number $1$ is neither, since it has only one positive divisor.`,
        contrast: 'Composite numbers have three or more positive divisors.'
      },
      {
        term: 'Absolute Value',
        aliases: ['modulus of a real number'],
        plain: 'The distance from a number to zero on the number line, always nonnegative.',
        formal: S`$|x| = x$ if $x \ge 0$, and $|x| = -x$ if $x < 0$.`,
        example: S`$|-7| = 7$ and $|7| = 7$. The distance between $2$ and $-5$ is $|2 - (-5)| = 7$.`,
        contrast: 'Opposite negates a value; absolute value strips its sign.'
      },
      {
        term: 'Reciprocal',
        aliases: ['multiplicative inverse'],
        plain: 'The number that multiplies with a given nonzero number to produce 1.',
        formal: S`For $a \neq 0$, the reciprocal is $1/a$, satisfying $a \cdot (1/a) = 1$.`,
        example: S`The reciprocal of $3/5$ is $5/3$. Zero has no reciprocal because $0 \cdot x = 0 \neq 1$.`,
        contrast: 'Additive inverse negates a number so the sum equals zero.'
      },
      {
        term: 'Greatest Common Divisor',
        aliases: ['gcd', 'greatest common factor', 'gcf'],
        plain: 'The largest positive whole number that divides two integers evenly, when they are not both zero.',
        formal: S`For integers $a, b$ not both zero, $\gcd(a, b) = \max\{d \in \mathbb{Z}^+ : d \mid a \text{ and } d \mid b\}$.`,
        example: S`$\gcd(18, 24) = 6$, which simplifies $18/24$ to $3/4$.`,
        contrast: 'Least common multiple finds the smallest positive shared multiple.'
      },
      {
        term: 'Least Common Multiple',
        aliases: ['lcm'],
        plain: 'The smallest positive whole number that is a multiple of two given positive integers.',
        formal: S`For positive integers $a, b$, $\operatorname{lcm}(a, b) = ab / \gcd(a, b)$.`,
        example: S`$\operatorname{lcm}(6, 8) = 24$, used to add $1/6 + 1/8 = 7/24$.`,
        contrast: 'Greatest common divisor shrinks to shared factors; LCM scales up to shared multiples.'
      }
    ],

    'mathematical-meaning': [
      {
        term: 'Injective',
        aliases: ['injectivity', 'one-to-one', 'one to one'],
        plain: 'One-to-one; no two different inputs produce the same output.',
        formal: S`If $f(a) = f(b)$, then $a = b$ for all $a, b$ in the domain.`,
        example: S`$f(x) = x + 3$ is injective. $f(x) = x^2$ over all reals is not, because $2^2 = (-2)^2 = 4$.`,
        contrast: 'Surjective covers every target output; bijective satisfies both properties.'
      },
      {
        term: 'Non-injective',
        aliases: ['not injective', 'many-to-one'],
        plain: 'At least two distinct inputs collide on the exact same output.',
        formal: S`There exist $a \neq b$ in the domain such that $f(a) = f(b)$.`,
        example: S`$f(x) = x^2$ on $\mathbb{R}$ fails injectivity since $f(-3) = f(3) = 9$. Restricting to $x \ge 0$ restores injectivity.`,
        contrast: 'Injective forbids collisions and allows an inverse on the range.'
      },
      {
        term: 'Surjective',
        aliases: ['surjectivity', 'onto'],
        plain: 'Every element in the target set (codomain) gets hit by at least one input.',
        formal: S`For every $y \in B$, there exists $x \in A$ such that $f(x) = y$.`,
        example: S`$f: \mathbb{R} \to \mathbb{R}$, $f(x) = x^3$, is surjective. $f(x) = x^2$ into $\mathbb{R}$ misses all negative outputs.`,
        contrast: 'Injective prevents duplicate outputs; surjective prevents unreached target outputs.'
      },
      {
        term: 'Bijective',
        aliases: ['bijection', 'one-to-one correspondence'],
        plain: 'Both injective and surjective, pairing every input with exactly one output and vice versa.',
        formal: S`For every $y \in B$, there exists a unique $x \in A$ with $f(x) = y$.`,
        example: S`$f: \mathbb{R} \to \mathbb{R}$, $f(x) = 2x - 5$, is bijective with inverse $f^{-1}(y) = (y + 5)/2$.`,
        contrast: 'A bijection guarantees a two-sided inverse function.'
      },
      {
        term: 'Domain',
        aliases: ['domain of a function'],
        plain: 'The complete set of valid inputs a function accepts.',
        formal: S`For $f: A \to B$, the domain is the set $A$.`,
        example: S`For $f(x) = \sqrt{x - 2}$ over the reals, the domain is $[2, \infty)$.`,
        contrast: 'Codomain declares allowed output types; range holds outputs actually produced.'
      },
      {
        term: 'Codomain',
        aliases: ['target set'],
        plain: 'The declared container set that all outputs of a function must land inside.',
        formal: S`For $f: A \to B$, the codomain is $B$, satisfying $f(A) \subseteq B$.`,
        example: S`In $f: \mathbb{R} \to \mathbb{R}$, $f(x) = x^2$, the codomain is $\mathbb{R}$ while the range is $[0, \infty)$.`,
        contrast: 'Range is the achieved subset inside the codomain; equality holds when $f$ is surjective.'
      },
      {
        term: 'Range',
        aliases: ['image of a function'],
        plain: 'The set of outputs a function actually produces across all valid inputs.',
        formal: S`$\operatorname{im}(f) = \{f(x) : x \in A\} \subseteq B$.`,
        example: S`For $f(x) = \sin x$ on $\mathbb{R}$, the range is $[-1, 1]$ even when the codomain is $\mathbb{R}$.`,
        contrast: 'Domain lists inputs; codomain names the declared target set.'
      },
      {
        term: 'Equivalence Relation',
        aliases: ['equivalence relations'],
        find: ['equivalence class'],
        plain: 'A comparison rule that sorts objects into clean, non-overlapping groups of "same kind".',
        formal: S`A binary relation $\sim$ that is reflexive ($a \sim a$), symmetric ($a \sim b \implies b \sim a$), and transitive ($a \sim b, b \sim c \implies a \sim c$).`,
        example: S`Congruence modulo $3$ partitions $\mathbb{Z}$ into three classes: remainders $0, 1, 2$. Ordering $\le$ fails symmetry.`,
        contrast: 'A partial order requires antisymmetry instead of symmetry.'
      },
      {
        term: 'Contrapositive',
        aliases: ['contraposition'],
        plain: 'Flipping and negating an "if-then" statement produces a logically identical claim.',
        formal: S`The contrapositive of $P \implies Q$ is $\neg Q \implies \neg P$.`,
        example: S`"If $n$ is even, then $n^2$ is even" shares truth with "If $n^2$ is odd, then $n$ is odd."`,
        contrast: S`The converse ($Q \implies P$) can be false even when $P \implies Q$ is true.`
      },
      {
        term: 'Quantifier',
        aliases: ['quantifiers'],
        find: ['universal quantifier', 'existential quantifier', 'for all', 'there exists'],
        plain: 'Symbols stating whether a claim holds for every object or for at least one object.',
        formal: S`$\forall$ means "for all"; $\exists$ means "there exists at least one".`,
        example: S`$\forall x \in \mathbb{R},\, x^2 \ge 0$ holds. Swapping $\forall$ and $\exists$ changes meaning: every person has a birthday, yet no single birthday belongs to everyone.`,
        contrast: S`Negating $\forall x\, P(x)$ yields $\exists x\, \neg P(x)$.`
      }
    ],

    'beginning-algebra': [
      {
        term: 'Variable',
        aliases: ['variables'],
        find: ['unknown', 'placeholder variable'],
        plain: 'A symbol representing a number that can vary or an unknown value to be found.',
        formal: S`In $y = mx + b$, $x$ and $y$ vary across a domain while $m, b$ act as fixed parameters.`,
        example: S`In $3x + 5 = 17$, $x$ represents the single unknown value $4$.`,
        contrast: 'A constant stays fixed throughout the problem.'
      },
      {
        term: 'Coefficient',
        aliases: ['numerical coefficient', 'coefficients'],
        find: ['leading coefficient'],
        plain: 'The numerical factor multiplying a variable term.',
        formal: S`In $a x^n$, the coefficient of $x^n$ is $a$.`,
        example: S`In $-5x^2 + x - 8$, the coefficient of $x^2$ is $-5$ and the coefficient of $x$ is $1$.`,
        contrast: 'An exponent indicates repeated multiplication; a coefficient scales the term.'
      },
      {
        term: 'Like Terms',
        aliases: ['like term'],
        find: ['combining like terms'],
        plain: 'Terms that carry the exact same variables raised to the exact same powers.',
        formal: S`$a x^n + b x^n = (a + b) x^n$.`,
        example: S`$4x^2$ and $-7x^2$ combine to $-3x^2$. Terms $4x^2$ and $4x$ have different powers and stay separate.`,
        contrast: 'Unlike terms can be multiplied together; addition merges only like terms.'
      },
      {
        term: 'Slope',
        aliases: ['gradient of a line'],
        find: ['rate of change of a line'],
        plain: 'How steeply a line rises or falls per single unit step to the right.',
        formal: S`$m = \frac{y_2 - y_1}{x_2 - x_1}$ for $x_1 \neq x_2$.`,
        example: S`The line through $(1, 2)$ and $(4, 8)$ has slope $(8 - 2)/(4 - 1) = 2$. A horizontal line has slope $0$.`,
        contrast: 'A vertical line has undefined slope because the run $x_2 - x_1$ equals zero.'
      },
      {
        term: 'Linear Equation',
        aliases: ['first-degree equation'],
        plain: 'An equation in which each variable appears only to the first power and is never multiplied by another variable. With two variables, its graph is a straight line.',
        formal: S`$Ax + By = C$ with $A, B$ not both zero.`,
        example: S`$y = 3x - 2$ is linear. $y = x^2$ bends into a parabola.`,
        contrast: 'Linear expressions keep a constant rate of change.'
      },
      {
        term: 'Inequality',
        aliases: ['inequalities'],
        find: ['linear inequality'],
        plain: 'A comparison stating one expression is less than, greater than, or bounded by another.',
        formal: S`Relations $<, \le, >, \ge$; multiplying or dividing by $c < 0$ reverses the sign.`,
        example: S`$-2x > 6$ yields $x < -3$ after dividing by $-2$ and flipping the sign.`,
        contrast: 'An equation states that two sides are equal. An inequality states how they are ordered, and its solutions often fill intervals.'
      },
      {
        term: 'Intercept',
        aliases: ['intercepts'],
        find: ['x-intercept', 'y-intercept'],
        plain: 'The point where a graph crosses either the horizontal or vertical axis.',
        formal: S`$x$-intercept sets $y = 0$; $y$-intercept sets $x = 0$.`,
        example: S`For $2x + 3y = 6$, the $x$-intercept is $(3, 0)$ and the $y$-intercept is $(0, 2)$.`,
        contrast: 'Slope measures steepness; intercepts anchor position on the axes.'
      },
      {
        term: 'System of Equations',
        aliases: ['systems of equations', 'simultaneous equations'],
        find: ['linear system'],
        plain: 'Two or more equations sharing variables whose common solution satisfies every equation at once.',
        formal: S`Find $(x, y)$ satisfying $a_1 x + b_1 y = c_1$ and $a_2 x + b_2 y = c_2$.`,
        example: S`$x + y = 5$ and $x - y = 1$ meet at $(3, 2)$. Two distinct parallel lines give no solution.`,
        contrast: 'A single two-variable linear equation has infinitely many solutions.'
      }
    ],

    'geometry': [
      {
        term: 'Congruent',
        aliases: ['congruence'],
        plain: 'Two shapes share the exact same size and exact same angles, matching after a slide, turn, or flip.',
        formal: S`$\triangle ABC \cong \triangle DEF$ when corresponding sides and angles are equal.`,
        example: S`Triangles with sides $3, 4, 5$ and $3, 4, 5$ are congruent by SSS.`,
        contrast: 'Similar figures keep equal angles while scaling all side lengths proportionally.'
      },
      {
        term: 'Similar',
        aliases: ['similarity'],
        find: ['similar triangles'],
        plain: 'Two shapes match in every angle while all side lengths scale by one constant factor.',
        formal: S`$\triangle ABC \sim \triangle DEF$ means $AB/DE = BC/EF = CA/FD = k$.`,
        example: S`A $3$-$4$-$5$ triangle and a $6$-$8$-$10$ triangle are similar with scale factor $k = 2$.`,
        contrast: 'Area scales by $k^2$, whereas perimeter scales by $k$.'
      },
      {
        term: 'Parallel',
        aliases: ['parallelism'],
        find: ['parallel lines'],
        plain: 'Lines in the same flat plane that stay equally far apart and never meet.',
        formal: S`In coordinate geometry, non-vertical lines are parallel when $m_1 = m_2$ and $b_1 \neq b_2$.`,
        example: S`$y = 2x + 1$ and $y = 2x - 4$ are parallel lines.`,
        contrast: 'Skew lines in 3D never meet yet lie in different planes and point in different directions.'
      },
      {
        term: 'Perpendicular',
        aliases: ['perpendicularity'],
        find: ['right-angle crossing', 'normal line'],
        plain: S`Two lines or segments meeting at an exact $90^\circ$ square corner.`,
        formal: S`Non-vertical lines are perpendicular when $m_1 m_2 = -1$.`,
        example: S`$y = 3x$ and $y = -(1/3)x + 2$ cross at right angles.`,
        contrast: 'When neither line is vertical, parallel lines share a slope and perpendicular lines have negative reciprocal slopes.'
      },
      {
        term: 'Pythagorean Theorem',
        aliases: ['pythagorean relation'],
        plain: 'In any right triangle, the squares of the two shorter legs sum to the square of the longest side.',
        formal: S`$a^2 + b^2 = c^2$ where $c$ is the hypotenuse opposite the $90^\circ$ angle.`,
        example: S`Legs $5$ and $12$ give hypotenuse $\sqrt{25 + 144} = 13$.`,
        contrast: S`For non-right triangles, generalize with the Law of Cosines: $c^2 = a^2 + b^2 - 2ab\cos C$.`
      },
      {
        term: 'Inscribed Angle',
        aliases: ['inscribed angles'],
        find: ['central angle'],
        plain: 'An angle formed by two chords sharing a point on a circle; its measure equals half the intercepted arc.',
        formal: S`$\theta_{\text{inscribed}} = \frac{1}{2}\theta_{\text{central}}$ subtending the same arc.`,
        example: S`Any angle inscribed in a semicircle spans $180^\circ$ of arc and therefore equals $90^\circ$.`,
        contrast: 'A central angle sits at the circle center and equals the full arc measure.'
      },
      {
        term: 'Tangent Line to a Circle',
        aliases: ['tangent to a circle'],
        find: ['tangent segment'],
        plain: 'A line touching a circle at exactly one point and sitting perpendicular to the radius there.',
        formal: S`Line $L$ touches circle $(O, r)$ at $P$ iff $OP \perp L$.`,
        example: S`Two tangent segments drawn from an external point to a circle always have equal length.`,
        contrast: 'A secant crosses a circle at two distinct points.'
      },
      {
        term: 'Cyclic Quadrilateral',
        aliases: ['inscribed quadrilateral'],
        plain: 'A four-sided polygon whose four corners all lie on a single circle.',
        formal: S`Opposite angles are supplementary: $\angle A + \angle C = 180^\circ$.`,
        example: S`Every rectangle is cyclic because opposite right angles sum to $180^\circ$. A non-rectangle rhombus fails this test.`,
        contrast: 'Arbitrary quadrilaterals need not share a single circumcircle.'
      }
    ],

    'intermediate-algebra': [
      {
        term: 'Quadratic Formula',
        aliases: [],
        find: ['completing the square'],
        plain: 'A direct recipe giving both solutions of any second-degree polynomial equation.',
        formal: S`For $ax^2 + bx + c = 0$ ($a \neq 0$), $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$.`,
        example: S`$x^2 - 5x + 6 = 0$ yields $x = (5 \pm \sqrt{25 - 24})/2$, giving $2$ and $3$.`,
        contrast: 'Factoring works faster when roots are simple rationals; the formula covers every quadratic.'
      },
      {
        term: 'Discriminant',
        aliases: ['quadratic discriminant'],
        plain: 'The number inside the square root of the quadratic formula that counts real roots.',
        formal: S`For real $a, b, c$ with $a \neq 0$ and $\Delta = b^2 - 4ac$: $\Delta > 0$ gives two real roots, $\Delta = 0$ one repeated root, $\Delta < 0$ two non-real conjugate roots.`,
        example: S`$x^2 + 4x + 5 = 0$ has $\Delta = 16 - 20 = -4 < 0$, so no real solutions exist.`,
        contrast: 'The discriminant diagnoses root type without solving the entire equation.'
      },
      {
        term: 'Rational Expression',
        aliases: ['algebraic fraction'],
        plain: 'A fraction whose numerator and denominator are polynomials.',
        formal: S`$P(x)/Q(x)$ defined for all $x$ with $Q(x) \neq 0$.`,
        example: S`$\frac{x^2 - 1}{x - 1}$ simplifies to $x + 1$ for $x \neq 1$, keeping a hole at $x = 1$.`,
        contrast: 'Canceling a factor never adds the deleted zero back into the domain.'
      },
      {
        term: 'Extraneous Solution',
        aliases: ['false root'],
        plain: 'A candidate answer produced by valid algebra steps that fails the original equation.',
        formal: S`Steps like squaring both sides or multiplying by variable denominators can widen the solution set.`,
        example: S`Solving $\sqrt{x + 2} = x$ yields $x^2 - x - 2 = 0$, giving $x = 2$ and $x = -1$; checking rejects $x = -1$ because $\sqrt{1} = 1 \neq -1$.`,
        contrast: 'Genuine solutions satisfy the original unmanipulated equation.'
      },
      {
        term: 'Logarithm',
        aliases: ['log', 'logarithms'],
        find: ['natural logarithm'],
        plain: 'The exponent needed on a fixed base to produce a given positive number.',
        formal: S`$\log_b(y) = x \iff b^x = y$ for $b > 0$, $b \neq 1$, $y > 0$.`,
        example: S`$\log_2(8) = 3$ because $2^3 = 8$. $\ln(e^5) = 5$.`,
        contrast: 'Exponentials grow fast from input to output; logarithms undo that growth.'
      },
      {
        term: 'Radical',
        aliases: ['radicals'],
        find: ['nth root', 'principal root'],
        plain: 'A root sign, which undoes a power. For even roots it names the nonnegative value.',
        formal: S`$\sqrt[n]{a} = b$ means $b^n = a$, with $b \ge 0$ when $n$ is even.`,
        example: S`$\sqrt{9} = 3$ (not $\pm 3$), whereas $x^2 = 9$ has two solutions $x = \pm 3$.`,
        contrast: S`Principal square root outputs one value so $\sqrt{x}$ stays a function.`
      },
      {
        term: 'Complex Conjugate',
        aliases: ['complex conjugates'],
        find: ['conjugate pair'],
        plain: 'Flipping the sign on the imaginary part turns a complex number into its mirror partner across the real axis.',
        formal: S`For $z = a + bi$, $\bar{z} = a - bi$ and $z\bar{z} = a^2 + b^2$.`,
        example: S`Multiplying $(3 + 2i)(3 - 2i) = 9 + 4 = 13$ clears the imaginary unit from a denominator.`,
        contrast: 'Negating $-z = -a - bi$ flips both real and imaginary parts.'
      },
      {
        term: 'Direct and Inverse Variation',
        aliases: [],
        find: ['proportional', 'inversely proportional', 'direct variation', 'inverse variation'],
        plain: 'Direct variation scales together by a fixed constant; inverse variation keeps the product constant.',
        formal: S`Direct: $y = kx$. Inverse: $y = k/x$ ($k \neq 0$).`,
        example: S`Distance at constant speed varies directly with time ($d = rt$); travel time varies inversely with speed ($t = d/r$).`,
        contrast: 'Direct variation graphs as a line through $(0, 0)$; inverse variation forms a hyperbola.'
      }
    ],

    'algebra-advanced': [
      {
        term: 'Polynomial Division Theorem',
        aliases: [],
        find: ['remainder theorem', 'synthetic division'],
        plain: 'Dividing a polynomial by a nonzero polynomial leaves a unique quotient and a remainder that is zero or of smaller degree than the divisor.',
        formal: S`For $D \neq 0$, $P(x) = D(x)Q(x) + R(x)$ with $R = 0$ or $\deg R < \deg D$.`,
        example: S`Dividing $P(x) = x^3 - 2x + 5$ by $x - 2$ gives remainder $P(2) = 9$.`,
        contrast: 'If $R(x) = 0$, $D(x)$ divides $P(x)$ evenly and its roots are roots of $P$.'
      },
      {
        term: 'Fundamental Theorem of Algebra',
        aliases: [],
        find: ['complex roots theorem'],
        plain: 'Every non-constant polynomial has at least one root in the complex numbers, yielding $n$ roots counted with multiplicity.',
        formal: S`A degree-$n$ polynomial over $\mathbb{C}$ factors as $c(x - r_1)\cdots(x - r_n)$.`,
        example: S`$x^2 + 1 = 0$ has no real roots, yet factors over $\mathbb{C}$ as $(x - i)(x + i)$.`,
        contrast: 'Real-coefficient polynomials always pair non-real roots as complex conjugates.'
      },
      {
        term: 'Determinant',
        aliases: ['matrix determinant', 'determinants'],
        plain: 'A single number measuring how much a square matrix stretches or flips area (or volume).',
        formal: S`For $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$, $\det(A) = ad - bc$.`,
        example: S`$\det\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix} = 6$ scales area by $6$. $\det(A) = 0$ collapses space and destroys invertibility.`,
        contrast: 'Over the complex numbers, the determinant is the product of the eigenvalues and the trace is their sum, counted with multiplicity.'
      },
      {
        term: 'Invertible Matrix',
        aliases: ['nonsingular matrix'],
        find: ['matrix inverse'],
        plain: 'A square matrix whose linear transformation can be completely undone by another matrix.',
        formal: S`$A$ is invertible iff there exists $A^{-1}$ with $AA^{-1} = A^{-1}A = I$, equivalent to $\det(A) \neq 0$.`,
        example: S`Rotation by $\theta$ is undone by rotation by $-\theta$. Projecting onto the $x$-axis cannot be inverted.`,
        contrast: 'Singular matrices compress at least one direction to zero.'
      },
      {
        term: 'Eigenvalue',
        aliases: ['eigenvalues'],
        find: ['eigenvector', 'eigenpair'],
        plain: 'The factor by which a matrix scales one of its eigenvectors, a nonzero vector that stays on its own line.',
        formal: S`$Av = \lambda v$ with $v \neq 0$; $\lambda$ solves $\det(A - \lambda I) = 0$.`,
        example: S`Scaling $x$ by $3$ and $y$ by $-1$ leaves $(1, 0)$ along its line with eigenvalue $3$, and $(0, 1)$ with eigenvalue $-1$.`,
        contrast: 'Most vectors change direction under a matrix. Eigenvectors stay on their own line.'
      },
      {
        term: 'Linear Independence',
        aliases: ['linearly independent'],
        find: ['span'],
        plain: 'No vector in a collection can be built by scaling and adding the others.',
        formal: S`$c_1 v_1 + \cdots + c_k v_k = 0 \implies c_1 = \cdots = c_k = 0$.`,
        example: S`$(1, 0)$ and $(0, 1)$ are independent in $\mathbb{R}^2$. Adding $(2, 3)$ makes the set dependent.`,
        contrast: 'Span collects every reachable combination; independence removes redundant vectors.'
      },
      {
        term: 'Conic Section',
        aliases: ['conic', 'conic sections'],
        find: ['ellipse', 'hyperbola', 'parabola'],
        plain: 'A curve obtained by slicing a double cone with a flat plane, yielding circles, ellipses, parabolas, or hyperbolas.',
        formal: S`$Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0$. For a non-degenerate real curve, the sign of $B^2 - 4AC$ separates ellipses, parabolas, and hyperbolas.`,
        example: S`$x^2/9 + y^2/4 = 1$ is an ellipse; $x^2 - y^2 = 1$ is a hyperbola.`,
        contrast: 'Parabolas have one focus and eccentricity $e = 1$; ellipses satisfy $e < 1$, hyperbolas $e > 1$.'
      },
      {
        term: 'Binomial Theorem',
        aliases: [],
        find: ['binomial expansion', 'binomial coefficient'],
        plain: 'A closed formula expanding any whole-number power of a two-term sum.',
        formal: S`For an integer $n \ge 0$, $(a + b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{n-k} b^k$, where $\binom{n}{k} = \frac{n!}{k!(n-k)!}$.`,
        example: S`$(x + 2)^3 = x^3 + 6x^2 + 12x + 8$. Notice the middle terms $6x^2$ and $12x$.`,
        contrast: 'Freshman mistake $(x + 2)^3 = x^3 + 8$ drops all cross terms.'
      }
    ],

    'precalculus': [
      {
        term: 'Injective',
        aliases: ['injectivity', 'one-to-one', 'one to one'],
        plain: 'One-to-one; no two different inputs produce the same output, so every horizontal line crosses the graph at most once.',
        formal: S`If $f(a) = f(b)$, then $a = b$ for all $a, b$ in the domain.`,
        example: S`$f(x) = x + 3$ is injective. $f(x) = x^2$ over all reals is not, because $2^2 = (-2)^2 = 4$.`,
        contrast: 'Surjective covers every target output; bijective satisfies both properties.'
      },
      {
        term: 'Surjective',
        aliases: ['surjectivity', 'onto'],
        plain: 'Every value in the target codomain is actually reached by the graph.',
        formal: S`For every $y$ in the codomain, there exists $x$ in the domain with $f(x) = y$.`,
        example: S`$f(x) = e^x$ is surjective onto $(0, \infty)$, yet misses zero and negative numbers in $\mathbb{R}$.`,
        contrast: 'Injective passes the horizontal line test; surjective fills the entire declared codomain.'
      },
      {
        term: 'Bijective',
        aliases: ['bijection'],
        plain: 'Both injective and surjective, so the function has an inverse from the codomain back to the domain.',
        formal: S`Every horizontal line $y = c$ in the codomain crosses the graph exactly once.`,
        example: S`$f(x) = e^x$ viewed as $\mathbb{R} \to (0, \infty)$ is bijective with inverse $\ln y$.`,
        contrast: 'Non-injective functions require domain restriction before inversion.'
      },
      {
        term: 'Monotonic',
        aliases: ['monotone'],
        find: ['strictly increasing', 'strictly decreasing'],
        plain: 'A function that consistently moves in one direction, either never decreasing or never increasing.',
        formal: S`Strictly increasing: $a < b \implies f(a) < f(b)$. Strictly decreasing reverses the output inequality.`,
        example: S`$f(x) = x^3$ is strictly increasing on $\mathbb{R}$, guaranteeing injectivity. $f(x) = x^2$ turns at $0$ and fails monotonicity on $\mathbb{R}$.`,
        contrast: 'Strictly monotonic functions are automatically injective; flat intervals break strictness.'
      },
      {
        term: 'Invertible',
        aliases: ['invertibility'],
        find: ['inverse function'],
        plain: 'A function whose action can be reversed exactly so $f^{-1}(f(x)) = x$ for every input.',
        formal: S`A function $f: A \to B$ has a two-sided inverse $f^{-1}: B \to A$ iff $f$ is bijective.`,
        example: S`$f(x) = 3x - 1$ has inverse $f^{-1}(x) = (x + 1)/3$. Note $f^{-1}(x)$ means inverse function, not $1/f(x)$.`,
        contrast: 'Reciprocal $1/f(x)$ multiplies to $1$; inverse $f^{-1}(x)$ composes to $x$.'
      },
      {
        term: 'Domain',
        aliases: ['domain of a function'],
        find: ['domain restriction'],
        plain: 'All real input values for which a function rule produces a valid output.',
        formal: S`Excludes division by zero, even roots of negatives, and logarithms of nonpositive values.`,
        example: S`For $f(x) = \frac{1}{\sqrt{x - 4}}$, the domain is $(4, \infty)$.`,
        contrast: 'Codomain declares target type; range lists realized outputs.'
      },
      {
        term: 'Codomain',
        aliases: ['target space'],
        plain: 'The pre-declared set where outputs are allowed to live.',
        formal: S`In $f: A \to B$, $B$ is the codomain and $\{f(x) : x \in A\} \subseteq B$.`,
        example: S`Choosing codomain $[-1, 1]$ makes $\sin: \mathbb{R} \to [-1, 1]$ surjective.`,
        contrast: 'Changing codomain changes surjectivity without touching the formula.'
      },
      {
        term: 'Range',
        aliases: ['output set', 'image of a function'],
        plain: 'The exact span of $y$-values covered by the graph of a function.',
        formal: S`$\operatorname{range}(f) = \{y : \exists x \text{ in domain with } f(x) = y\}$.`,
        example: S`$f(x) = x^2 + 3$ on $\mathbb{R}$ has range $[3, \infty)$.`,
        contrast: 'Range is computed from the formula and domain; codomain is specified in advance.'
      },
      {
        term: 'Asymptote',
        aliases: ['asymptotes'],
        find: ['vertical asymptote', 'horizontal asymptote', 'oblique asymptote'],
        plain: 'A line that a graph approaches ever more closely, far out or near a point where the values blow up.',
        formal: S`Vertical: $|f(x)| \to \infty$ as $x \to a$ from at least one side. Horizontal: $f(x) \to L$ as $x \to \infty$ or $x \to -\infty$.`,
        example: S`$f(x) = \frac{1}{x - 2} + 3$ has vertical asymptote $x = 2$ and horizontal asymptote $y = 3$.`,
        contrast: 'The graph of a rational function never crosses its vertical asymptotes, but it can cross a horizontal one.'
      },
      {
        term: 'Function Composition',
        aliases: ['composition', 'composite function'],
        plain: 'Feeding the output of one function straight into the input of another.',
        formal: S`$(f \circ g)(x) = f(g(x))$, requiring $g(x)$ to land inside the domain of $f$.`,
        example: S`For $f(x) = x^2$ and $g(x) = x + 1$, $f(g(x)) = (x + 1)^2$ while $g(f(x)) = x^2 + 1$.`,
        contrast: 'Composition is associative yet usually non-commutative.'
      }
    ],

    'trigonometry': [
      {
        term: 'Radian',
        aliases: ['radian measure'],
        plain: 'An angle unit defined directly by arc length divided by radius along a circle.',
        formal: S`$\theta = s/r$, so one full revolution equals $2\pi$ radians ($360^\circ$).`,
        example: S`$90^\circ = \pi/2$ radians and $60^\circ = \pi/3$ radians. Radians make calculus formulas like $\frac{d}{dx}\sin x = \cos x$ clean.`,
        contrast: 'Degrees divide a full turn into 360 parts by convention.'
      },
      {
        term: 'Unit Circle',
        aliases: [],
        find: ['unit circle definition'],
        plain: 'A circle of radius 1 centered at the origin where coordinates read off cosine and sine directly.',
        formal: S`A point at angle $\theta$ from the positive $x$-axis has coordinates $(\cos\theta, \sin\theta)$.`,
        example: S`At $\theta = \pi/2$, the point is $(0, 1)$, so $\cos(\pi/2) = 0$ and $\sin(\pi/2) = 1$.`,
        contrast: 'Right-triangle ratios work for acute angles; the unit circle extends trigonometry to every real angle.'
      },
      {
        term: 'Periodic Function',
        aliases: ['periodicity', 'periodic functions'],
        find: ['period'],
        plain: 'A function whose values repeat when the input shifts by a fixed nonzero length.',
        formal: S`There exists $T > 0$ such that $x + T$ is in the domain and $f(x + T) = f(x)$ for every $x$ in the domain.`,
        example: S`$\sin(x)$ and $\cos(x)$ have fundamental period $2\pi$, while $\tan(x)$ repeats every $\pi$.`,
        contrast: 'Frequency counts cycles per unit interval ($1/T$).'
      },
      {
        term: 'Amplitude',
        aliases: ['wave amplitude'],
        plain: 'Half the vertical distance between a wave peak and its lowest trough.',
        formal: S`For $y = A\sin(Bx - C) + D$, amplitude equals $|A|$.`,
        example: S`$y = -3\sin(2x) + 1$ has amplitude $3$ and oscillates between $-2$ and $4$.`,
        contrast: 'Vertical shift $D$ moves the midline; amplitude controls peak-to-midline height.'
      },
      {
        term: 'Phase Shift',
        aliases: ['horizontal phase shift'],
        plain: 'How far a periodic wave slides left or right relative to its standard starting position.',
        formal: S`For $y = A\sin(B(x - h)) + D$, the phase shift is $h$.`,
        example: S`$y = \sin(x - \pi/4)$ shifts the sine wave $\pi/4$ units to the right.`,
        contrast: 'Period changes horizontal stretch; phase shift translates horizontally.'
      },
      {
        term: 'Pythagorean Identity',
        aliases: [],
        find: ['fundamental trig identity'],
        plain: 'The unit-circle version of the Pythagorean theorem connecting sine and cosine at every angle.',
        formal: S`$\sin^2\theta + \cos^2\theta = 1$, giving $1 + \tan^2\theta = \sec^2\theta$ upon dividing by $\cos^2\theta$.`,
        example: S`If $\sin\theta = 3/5$ in Quadrant II, then $\cos\theta = -\sqrt{1 - 9/25} = -4/5$.`,
        contrast: 'Identities hold for all valid angles; trig equations hold only at specific solutions.'
      },
      {
        term: 'Law of Sines',
        aliases: ['sine law', 'sine rule'],
        plain: 'In any triangle, the ratio of each side length to the sine of its opposite angle is constant.',
        formal: S`$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$.`,
        example: S`Works cleanly for ASA and AAS triangles; the SSA case can yield zero, one, or two valid triangles.`,
        contrast: 'Law of Cosines resolves SAS and SSS triangles without the SSA ambiguity.'
      },
      {
        term: 'Law of Cosines',
        aliases: ['cosine rule'],
        plain: 'A generalized Pythagorean theorem adding a correction term for triangles lacking a right angle.',
        formal: S`$c^2 = a^2 + b^2 - 2ab\cos C$.`,
        example: S`When $C = 90^\circ$, $\cos C = 0$ and the formula collapses to $c^2 = a^2 + b^2$.`,
        contrast: 'Law of Sines relates side ratios; Law of Cosines ties all three sides to one angle.'
      }
    ],

    'calculus-1': [
      {
        term: 'Limit',
        aliases: ['limits'],
        find: ['two-sided limit', 'epsilon-delta limit'],
        plain: 'The height a function approaches as the input gets arbitrarily close to a point, regardless of what happens right at that point.',
        formal: S`$\lim_{x \to a} f(x) = L$ iff for every $\varepsilon > 0$ there exists $\delta > 0$ with $0 < |x - a| < \delta \implies |f(x) - L| < \varepsilon$.`,
        example: S`$\lim_{x \to 1} \frac{x^2 - 1}{x - 1} = 2$ even though the formula is undefined at $x = 1$.`,
        contrast: 'Function value $f(a)$ evaluates at $a$; a limit reads behavior near $a$.'
      },
      {
        term: 'One-Sided Limit',
        aliases: ['one-sided limits'],
        find: ['left-hand limit', 'right-hand limit'],
        plain: 'The height approached while sneaking up on a point purely from the left or purely from the right.',
        formal: S`$\lim_{x \to a} f(x) = L$ exists iff $\lim_{x \to a^-} f(x) = \lim_{x \to a^+} f(x) = L$.`,
        example: S`For $f(x) = |x|/x$, the left limit at $0$ is $-1$ and the right limit is $+1$, so the two-sided limit fails.`,
        contrast: 'A jump occurs when both one-sided limits exist yet disagree.'
      },
      {
        term: 'Continuity',
        aliases: [],
        find: ['continuous function', 'continuous'],
        plain: 'No breaks, holes, or jumps occur at the point; the limit matches the actual output there.',
        formal: S`$f$ is continuous at $a$ iff $f(a)$ exists, $\lim_{x \to a} f(x)$ exists, and $\lim_{x \to a} f(x) = f(a)$.`,
        example: S`Polynomials are continuous everywhere. $f(x) = 1/x$ is continuous on its domain, and its graph still breaks at $x = 0$, where $f$ is undefined.`,
        contrast: 'Continuity forbids holes and jumps; differentiability also forbids sharp corners.'
      },
      {
        term: 'Removable Discontinuity',
        aliases: ['hole discontinuity'],
        plain: 'A single missing or misplaced dot where a curve otherwise joins seamlessly.',
        formal: S`$\lim_{x \to a} f(x)$ exists finitely, yet either $f(a)$ is undefined or $f(a) \neq \lim_{x \to a} f(x)$.`,
        example: S`$f(x) = \frac{\sin x}{x}$ has a removable discontinuity at $x = 0$ filled by setting $f(0) = 1$.`,
        contrast: 'Jump and infinite discontinuities cannot be repaired by changing one point.'
      },
      {
        term: 'Squeeze Theorem',
        aliases: ['sandwich theorem', 'pinching theorem'],
        plain: 'Trapping a tricky function between two simpler curves that meet at the same height forces the middle curve there too.',
        formal: S`If $g(x) \le f(x) \le h(x)$ near $a$ and $\lim_{x \to a} g(x) = \lim_{x \to a} h(x) = L$, then $\lim_{x \to a} f(x) = L$.`,
        example: S`$-x^2 \le x^2\sin(1/x) \le x^2$ forces $\lim_{x \to 0} x^2\sin(1/x) = 0$.`,
        contrast: 'Ideal when direct substitution fails due to fast oscillation.'
      },
      {
        term: 'Intermediate Value Theorem',
        aliases: ['ivt'],
        plain: 'An unbroken curve moving from one height to another must pass through every height in between.',
        formal: S`If $f$ is continuous on $[a, b]$ and $k$ lies between $f(a)$ and $f(b)$, some $c \in [a, b]$ satisfies $f(c) = k$.`,
        example: S`For $f(x) = x^3 - x - 1$, $f(1) = -1 < 0$ and $f(2) = 5 > 0$, guaranteeing a root in $(1, 2)$.`,
        contrast: 'IVT proves existence of a value; it gives no closed formula for where it occurs.'
      },
      {
        term: 'Indeterminate Form',
        aliases: ['indeterminate forms'],
        find: ['0/0 form', 'infinity over infinity'],
        plain: 'A limit form that does not settle the answer by itself. The limit depends on the particular functions.',
        formal: S`Classic forms include $0/0$, $\infty/\infty$, $0 \cdot \infty$, $\infty - \infty$, $1^\infty$, $0^0$, and $\infty^0$.`,
        example: S`As $x \to 0$, $\sin(x)/x \to 1$ while $x^2/x \to 0$, even though both show $0/0$.`,
        contrast: S`Forms such as $1/0$ (no finite limit) and $0^{+\infty}$ (limit $0$) are not indeterminate.`
      },
      {
        term: 'End Behavior',
        aliases: [],
        find: ['limit at infinity'],
        plain: S`Where a function settles or grows as inputs move far left toward $-\infty$ or far right toward $+\infty$.`,
        formal: S`$\lim_{x \to \pm\infty} f(x) = L$ defines a horizontal asymptote $y = L$.`,
        example: S`$\lim_{x \to \infty} \frac{3x^2 + 1}{2x^2 - 5} = 3/2$ because leading terms dominate at large $|x|$.`,
        contrast: 'Local limits examine behavior near finite $a$; end behavior examines arbitrarily large $|x|$.'
      }
    ],

    'calculus1': [
      {
        term: 'Derivative',
        aliases: ['instantaneous rate of change', 'derivatives'],
        find: ['differentiation'],
        plain: 'The exact slope of the curve at a single instant, obtained by shrinking a secant interval to zero.',
        formal: S`$f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}$.`,
        example: S`If position is $s(t) = 5t^2$, velocity is $s'(t) = 10t$. At $t = 3$, the speed is $30$.`,
        contrast: 'Average rate measures slope across a finite span; derivative reads slope at one point.'
      },
      {
        term: 'Differentiable',
        aliases: ['differentiability'],
        plain: 'Zooming in closely on the graph makes it look more and more like one straight, non-vertical line.',
        formal: S`The two-sided limit defining $f'(a)$ exists and is finite.`,
        example: S`$f(x) = |x|$ is continuous at $0$, yet fails differentiability because left slope $-1$ disagrees with right slope $+1$.`,
        contrast: 'Differentiability guarantees continuity; continuity alone does not guarantee differentiability.'
      },
      {
        term: 'Chain Rule',
        aliases: [],
        find: ['composite derivative'],
        plain: 'Rates multiply when one changing quantity feeds directly inside another.',
        formal: S`$\frac{d}{dx}[f(g(x))] = f'(g(x)) \cdot g'(x)$.`,
        example: S`$\frac{d}{dx}\sin(x^3) = \cos(x^3) \cdot 3x^2$.`,
        contrast: 'Product rule handles multiplied functions; chain rule handles nested functions.'
      },
      {
        term: 'Critical Point',
        aliases: ['critical points'],
        find: ['stationary point'],
        plain: 'An interior input where the tangent line flattens out or the slope fails to exist, making it a candidate peak or valley.',
        formal: S`$c$ in the domain of $f$ where $f'(c) = 0$ or $f'(c)$ does not exist.`,
        example: S`$f(x) = x^3$ has $f'(0) = 0$, yet $x = 0$ is a horizontal inflection point and no extremum.`,
        contrast: S`Every local extremum inside an open interval is a critical point. The converse fails, as $x^3$ shows at $0$.`
      },
      {
        term: 'Concavity',
        aliases: [],
        find: ['concave up', 'concave down', 'inflection point'],
        plain: 'Whether a curve bends upward like a cup holding water or downward like a cap shedding water.',
        formal: S`$f''(x) > 0$ implies concave up ($f'$ increasing); $f''(x) < 0$ implies concave down ($f'$ decreasing).`,
        example: S`$f(x) = x^3$ switches from concave down ($x < 0$) to concave up ($x > 0$) at the inflection point $x = 0$.`,
        contrast: 'First derivative tracks slope direction; second derivative tracks bending direction.'
      },
      {
        term: 'Monotonic',
        aliases: ['monotone'],
        find: ['monotonicity test', 'first derivative test'],
        plain: 'A function that keeps rising, or keeps falling, across an interval without reversing.',
        formal: S`If $f$ is continuous on $[a, b]$ and $f'(x) > 0$ on $(a, b)$, then $f$ is strictly increasing on $[a, b]$.`,
        example: S`$f(x) = x + \sin x$ satisfies $f'(x) = 1 + \cos x \ge 0$, zero only at isolated points, so it is strictly increasing everywhere.`,
        contrast: S`Where $f$ is continuous, a change of sign of $f'$ marks a local maximum or minimum.`
      },
      {
        term: 'Mean Value Theorem',
        aliases: ['mvt'],
        plain: 'On a smooth trip, your speedometer must hit your overall average speed at least once.',
        formal: S`If $f$ is continuous on $[a, b]$ and differentiable on $(a, b)$, some $c \in (a, b)$ satisfies $f'(c) = \frac{f(b) - f(a)}{b - a}$.`,
        example: S`Driving $120$ miles in $2$ hours requires hitting $60$ mph at some instant.`,
        contrast: S`Rolle’s Theorem is the special case where $f(a) = f(b)$, giving $f'(c) = 0$.`
      },
      {
        term: 'Linearization',
        aliases: ['tangent line approximation'],
        find: ['differential'],
        plain: 'Replacing a curved graph near a known point with its flat tangent line for quick estimates.',
        formal: S`$L(x) = f(a) + f'(a)(x - a)$.`,
        example: S`Near $a = 4$, $\sqrt{x} \approx 2 + \frac{1}{4}(x - 4)$, giving $\sqrt{4.1} \approx 2.025$.`,
        contrast: S`The error usually grows with the distance from $a$ and with the size of $f''$.`
      }
    ],

    'calculus-2': [
      {
        term: 'Antiderivative',
        aliases: ['indefinite integral', 'primitive function'],
        plain: 'A function whose derivative recovers the original one. On an interval it is unique up to an added constant.',
        formal: S`$F'(x) = f(x) \implies \int f(x)\,dx = F(x) + C$.`,
        example: S`Both $x^2$ and $x^2 + 7$ differentiate to $2x$, so $\int 2x\,dx = x^2 + C$.`,
        contrast: 'Definite integrals produce numbers; indefinite integrals produce function families.'
      },
      {
        term: 'Riemann Sum',
        aliases: ['riemann sums'],
        find: ['left sum', 'midpoint sum'],
        plain: 'Approximating signed area under a curve by stacking thin vertical rectangles.',
        formal: S`$S_n = \sum_{i=1}^{n} f(x_i^*)\,\Delta x$, approaching $\int_a^b f(x)\,dx$ as $\Delta x \to 0$.`,
        example: S`Dividing $[0, 1]$ into $n$ strips turns $f(x) = x^2$ area into $\lim_{n\to\infty} \frac{1}{n}\sum (i/n)^2 = 1/3$.`,
        contrast: 'Signed area counts regions below the $x$-axis as negative.'
      },
      {
        term: 'Fundamental Theorem of Calculus',
        aliases: ['ftc'],
        plain: 'Integration and differentiation undo each other: net change equals the accumulated sum of instantaneous rates.',
        formal: S`Let $f$ be continuous on $[a, b]$. Part 1: $\frac{d}{dx}\int_a^x f(t)\,dt = f(x)$. Part 2: if $F' = f$, then $\int_a^b f(x)\,dx = F(b) - F(a)$.`,
        example: S`Integrating velocity from $t = 0$ to $t = 5$ gives exact displacement $s(5) - s(0)$.`,
        contrast: 'Connects local tangent slope directly with global accumulated area.'
      },
      {
        term: 'Integration by Substitution',
        aliases: ['u-substitution'],
        find: ['change of variables'],
        plain: 'Running the chain rule backwards by renaming an inner expression as a single fresh variable.',
        formal: S`$\int f(g(x))g'(x)\,dx = \int f(u)\,du$ with $u = g(x)$, for continuous $f$ and continuously differentiable $g$.`,
        example: S`Setting $u = x^2 + 1$ turns $\int 2x(x^2 + 1)^4\,dx$ into $\int u^4\,du = (x^2 + 1)^5/5 + C$.`,
        contrast: S`Requires matching the inner derivative $g'(x)\,dx$ inside the integrand.`
      },
      {
        term: 'Integration by Parts',
        aliases: ['ibp'],
        plain: 'Running the product rule backwards to shift a derivative off a hard factor onto an easy one.',
        formal: S`$\int u\,dv = uv - \int v\,du$, for continuously differentiable $u$ and $v$.`,
        example: S`Choosing $u = x$ and $dv = e^x\,dx$ gives $\int xe^x\,dx = xe^x - e^x + C$.`,
        contrast: 'Substitution reverses the chain rule; parts reverses the product rule.'
      },
      {
        term: 'Partial Fraction Decomposition',
        aliases: ['partial fractions'],
        plain: 'Splitting a rational function into simple fractions whose antiderivatives are logarithms, arctangents, and rational functions.',
        formal: S`Rewrite $P(x)/Q(x)$ using factored linear and irreducible quadratic pieces of $Q(x)$.`,
        example: S`$\frac{1}{x^2 - 1} = \frac{1/2}{x - 1} - \frac{1/2}{x + 1}$, integrating to $\frac{1}{2}\ln\left|\frac{x-1}{x+1}\right| + C$.`,
        contrast: S`Requires polynomial long division first if $\deg P \ge \deg Q$.`
      },
      {
        term: 'Improper Integral',
        aliases: ['improper integrals'],
        find: ['infinite integral', 'convergent integral'],
        plain: 'An integral spanning an unbounded interval or crossing a vertical asymptote, evaluated as a limit.',
        formal: S`$\int_a^\infty f(x)\,dx = \lim_{b \to \infty} \int_a^b f(x)\,dx$.`,
        example: S`$\int_1^\infty x^{-2}\,dx = 1$ converges, whereas $\int_1^\infty x^{-1}\,dx$ diverges to $\infty$.`,
        contrast: S`Failing to replace a singularity or $\infty$ with a limit can produce false finite answers.`
      },
      {
        term: 'Solid of Revolution',
        aliases: ['solids of revolution'],
        find: ['disk method', 'shell method'],
        plain: 'A 3D shape generated by spinning a flat region around an axis, sliced into disks, washers, or hollow cylinders.',
        formal: S`Disk volume: $\pi\int_a^b [R(x)]^2\,dx$. Shell volume: $2\pi\int_a^b r(x)h(x)\,dx$.`,
        example: S`Rotating $y = \sqrt{x}$ on $[0, 4]$ around the $x$-axis gives $\pi\int_0^4 x\,dx = 8\pi$.`,
        contrast: 'Disks slice perpendicular to the spin axis; shells run parallel to it.'
      }
    ],

    'calculus2': [
      {
        term: 'Sequence',
        aliases: ['infinite sequence'],
        plain: 'An ordered infinite list of numbers indexed by positive integers.',
        formal: S`$\{a_n\}_{n=1}^{\infty}$ converges to $L$ if $\lim_{n \to \infty} a_n = L$.`,
        example: S`$a_n = 1/n$ converges to $0$. $a_n = (-1)^n$ oscillates between $-1$ and $1$ without converging.`,
        contrast: 'A sequence lists terms; a series adds them together.'
      },
      {
        term: 'Infinite Series',
        aliases: [],
        find: ['partial sum', 'convergence of series'],
        plain: 'The limit of running totals formed by adding infinitely many terms in order.',
        formal: S`$\sum_{n=1}^{\infty} a_n = \lim_{N \to \infty} S_N$, where $S_N = \sum_{n=1}^{N} a_n$.`,
        example: S`$\sum_{n=1}^{\infty} 1/2^n = 1$. The harmonic series $\sum 1/n$ diverges even though its terms shrink to $0$.`,
        contrast: S`Term limit $a_n \to 0$ is necessary for convergence yet insufficient on its own.`
      },
      {
        term: 'Geometric Series',
        aliases: ['geometric progression series'],
        find: ['common ratio'],
        plain: 'A sum where each term multiplies the previous one by the exact same fixed ratio.',
        formal: S`For $|r| < 1$, $\sum_{n=0}^{\infty} ar^n = \frac{a}{1 - r}$. For $a \neq 0$ and $|r| \ge 1$, the series diverges.`,
        example: S`$1 + 1/3 + 1/9 + \cdots = \frac{1}{1 - 1/3} = 3/2$.`,
        contrast: S`When $a \neq 0$ and $|r| \ge 1$, the terms do not shrink to zero, so the sum diverges.`
      },
      {
        term: 'Absolute Convergence',
        aliases: ['absolutely convergent'],
        plain: 'A series still settles to a finite total even after turning every negative term positive.',
        formal: S`$\sum a_n$ converges absolutely when $\sum |a_n|$ converges.`,
        example: S`$\sum (-1)^n / n^2$ converges absolutely. $\sum (-1)^n / n$ converges only conditionally since $\sum 1/n$ diverges.`,
        contrast: 'The terms of a conditionally convergent real series can be rearranged to change its sum. Absolute convergence rules this out.'
      },
      {
        term: 'Ratio Test',
        aliases: ['d alembert ratio test'],
        plain: 'Compares consecutive term sizes against a geometric ratio to detect rapid decay or growth.',
        formal: S`Let $L = \lim_{n \to \infty} |a_{n+1}/a_n|$. $L < 1$: converges absolutely; $L > 1$: diverges; $L = 1$: inconclusive.`,
        example: S`Works cleanly on factorials: for $a_n = x^n/n!$, $L = \lim |x|/(n+1) = 0 < 1$ for every $x$.`,
        contrast: S`Fails to distinguish $p$-series like $\sum 1/n$ vs $\sum 1/n^2$ because both give $L = 1$.`
      },
      {
        term: 'Power Series',
        aliases: [],
        find: ['radius of convergence', 'interval of convergence'],
        plain: 'An infinite polynomial in x minus c. It converges on an interval centered at c, which may be only the point c or the whole line.',
        formal: S`$\sum_{n=0}^{\infty} c_n (x - c)^n$, with convergence radius $R \in [0, \infty]$.`,
        example: S`$\sum_{n=0}^{\infty} x^n = \frac{1}{1 - x}$ has radius $R = 1$ and open interval $(-1, 1)$.`,
        contrast: S`Endpoint convergence at $x = c \pm R$ must be checked separately.`
      },
      {
        term: 'Taylor Series',
        aliases: [],
        find: ['maclaurin series'],
        plain: 'The power series built from all the derivatives of a smooth function at one point.',
        formal: S`$\sum_{n=0}^{\infty} \frac{f^{(n)}(c)}{n!}(x - c)^n$. It equals $f(x)$ exactly where the Taylor remainder tends to $0$.`,
        example: S`At $c = 0$, $e^x = 1 + x + x^2/2! + x^3/3! + \cdots$ converges everywhere.`,
        contrast: 'Smoothness alone fails to guarantee equality: $e^{-1/x^2}$ has all zero derivatives at $0$ yet differs from $0$.'
      },
      {
        term: 'Alternating Series Test',
        aliases: ['leibniz test'],
        plain: 'A sum bouncing between plus and minus converges when step sizes shrink steadily down to zero.',
        formal: S`If $b_n \ge 0$, $b_{n+1} \le b_n$, and $b_n \to 0$, then $\sum (-1)^n b_n$ converges.`,
        example: S`$\sum_{n=1}^{\infty} (-1)^{n-1}/n = \ln 2$. Truncation error never exceeds the first dropped term $b_{N+1}$.`,
        contrast: S`Only proves convergence; absolute convergence checks $\sum b_n$ separately.`
      }
    ],

    'calculus-3': [
      {
        term: 'Vector',
        aliases: ['vectors'],
        find: ['displacement vector', 'position vector'],
        plain: 'An arrow carrying both a length (magnitude) and a direction in space.',
        formal: S`$\mathbf{v} = \langle v_1, v_2, v_3 \rangle$ with norm $\|\mathbf{v}\| = \sqrt{v_1^2 + v_2^2 + v_3^2}$.`,
        example: S`Velocity combines speed (length) with travel direction. Moving two vectors keeps them identical if length and direction match.`,
        contrast: 'A scalar encodes magnitude alone with zero directional information.'
      },
      {
        term: 'Dot Product',
        aliases: ['scalar product'],
        find: ['inner product'],
        plain: 'A way to multiply two vectors into one number measuring how strongly they point along the same direction.',
        formal: S`$\mathbf{u} \cdot \mathbf{v} = u_1 v_1 + u_2 v_2 + u_3 v_3 = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta$.`,
        example: S`$\langle 1, 2 \rangle \cdot \langle -2, 1 \rangle = 0$ confirms the two vectors sit perpendicular.`,
        contrast: 'Cross product outputs a perpendicular vector in 3D; dot product outputs a scalar.'
      },
      {
        term: 'Orthogonal',
        aliases: ['orthogonality'],
        find: ['perpendicular vectors'],
        plain: 'Two vectors meeting at a right angle with zero projection onto each other.',
        formal: S`$\mathbf{u} \perp \mathbf{v} \iff \mathbf{u} \cdot \mathbf{v} = 0$.`,
        example: S`Basis vectors $\mathbf{i}, \mathbf{j}, \mathbf{k}$ are pairwise orthogonal. By convention, $\mathbf{0}$ is orthogonal to every vector.`,
        contrast: 'Orthonormal adds the requirement that every vector also has unit length $1$.'
      },
      {
        term: 'Cross Product',
        aliases: ['vector product'],
        plain: 'Produces a 3D vector perpendicular to both input vectors, with length equal to the parallelogram area they span.',
        formal: S`$\|\mathbf{u} \times \mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin\theta$; direction follows the right-hand rule.`,
        example: S`$\mathbf{i} \times \mathbf{j} = \mathbf{k}$, while $\mathbf{j} \times \mathbf{i} = -\mathbf{k}$.`,
        contrast: S`The cross product is anticommutative ($\mathbf{u}\times\mathbf{v} = -\mathbf{v}\times\mathbf{u}$) and, in this course, is defined only in 3D.`
      },
      {
        term: 'Space Curve',
        aliases: ['space curves'],
        find: ['parametric curve', 'vector-valued function'],
        plain: 'A moving particle trace in 3D written as position coordinates driven by a single parameter like time.',
        formal: S`$\mathbf{r}(t) = \langle x(t), y(t), z(t) \rangle$ with tangent velocity $\mathbf{r}'(t)$.`,
        example: S`$\mathbf{r}(t) = \langle \cos t, \sin t, t \rangle$ winds upward into a circular helix.`,
        contrast: 'Different parametrizations can trace the exact same geometric path at different speeds.'
      },
      {
        term: 'Arc Length',
        aliases: ['curve length'],
        plain: 'The odometer distance traveled along a curve obtained by integrating speed over time.',
        formal: S`$L = \int_a^b \|\mathbf{r}'(t)\|\,dt$.`,
        example: S`One turn of the helix $\langle \cos t, \sin t, t \rangle$ ($0 \le t \le 2\pi$) has constant speed $\sqrt{2}$ and length $2\pi\sqrt{2}$.`,
        contrast: 'Displacement measures straight-line separation; arc length measures total path length.'
      },
      {
        term: 'Curvature',
        aliases: [],
        find: ['unit tangent vector'],
        plain: 'How sharply a curve bends per unit of distance traveled along it.',
        formal: S`For a twice differentiable curve with $\mathbf{r}' \neq \mathbf{0}$: $\kappa = \left\|\frac{d\mathbf{T}}{ds}\right\| = \frac{\|\mathbf{r}' \times \mathbf{r}''\|}{\|\mathbf{r}'\|^3}$.`,
        example: S`A circle of radius $R$ has constant curvature $\kappa = 1/R$. A straight line has $\kappa = 0$.`,
        contrast: 'Torsion measures twisting out of the osculating plane; curvature measures bending inside it.'
      },
      {
        term: 'Projection',
        aliases: ['vector projection'],
        find: ['scalar projection'],
        plain: 'The shadow one vector casts straight down onto the line of another vector.',
        formal: S`For $\mathbf{b} \neq \mathbf{0}$, $\operatorname{proj}_{\mathbf{b}}\mathbf{a} = \frac{\mathbf{a} \cdot \mathbf{b}}{\mathbf{b} \cdot \mathbf{b}}\,\mathbf{b}$.`,
        example: S`Splits force $\mathbf{F}$ into a pull along a ramp and a normal press perpendicular to it.`,
        contrast: S`Scalar projection is signed length; vector projection keeps the direction of $\mathbf{b}$.`
      }
    ],

    'calculus3': [
      {
        term: 'Partial Derivative',
        aliases: ['first partial', 'partial derivatives'],
        plain: 'The rate a multivariable function changes along one axis while holding every other input completely frozen.',
        formal: S`$\frac{\partial f}{\partial x}(x, y) = \lim_{h \to 0} \frac{f(x + h, y) - f(x, y)}{h}$.`,
        example: S`For $f(x, y) = x^2 y + y^3$, $\partial f/\partial x = 2xy$ and $\partial f/\partial y = x^2 + 3y^2$.`,
        contrast: 'Total derivative accounts for all inputs moving together along a path.'
      },
      {
        term: 'Gradient',
        aliases: ['gradient vector', 'del f'],
        plain: 'The arrow pointing straight uphill in the direction of fastest increase, with length equal to the steepest slope.',
        formal: S`$\nabla f = \left\langle \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z} \right\rangle$.`,
        example: S`Where $f$ is differentiable and $\nabla f \neq \mathbf{0}$, $\nabla f$ is orthogonal to the level curve or level surface through that point.`,
        contrast: 'Gradient is a vector field; divergence outputs a scalar field.'
      },
      {
        term: 'Directional Derivative',
        aliases: ['directional derivatives'],
        find: ['rate along unit direction'],
        plain: 'The surface slope measured when walking in a chosen unit direction.',
        formal: S`For $f$ differentiable at the point, $D_{\mathbf{u}} f = \nabla f \cdot \mathbf{u}$ where $\|\mathbf{u}\| = 1$.`,
        example: S`Walking perpendicular to $\nabla f$ gives $D_{\mathbf{u}} f = 0$: at that instant you move along a contour line.`,
        contrast: S`Forgetting to normalize $\mathbf{u}$ inflates the reported slope by $\|\mathbf{u}\|$.`
      },
      {
        term: 'Jacobian',
        aliases: ['jacobian determinant'],
        find: ['change of variables factor'],
        plain: 'The local area or volume stretch factor produced when switching coordinate systems.',
        formal: S`$J = \det\left(\frac{\partial(x, y)}{\partial(u, v)}\right)$, scaling $dx\,dy = |J|\,du\,dv$.`,
        example: S`Polar coordinates give $J = r$, explaining the extra $r$ inside $\iint f(r\cos\theta, r\sin\theta)\,r\,dr\,d\theta$.`,
        contrast: 'Hessian holds second derivatives for curvature; Jacobian holds first derivatives for stretching.'
      },
      {
        term: 'Lagrange Multipliers',
        aliases: ['lagrange multiplier'],
        find: ['constrained optimization'],
        plain: 'At a constrained peak or valley, the gradient of the objective is usually parallel to the gradient of the constraint.',
        formal: S`For continuously differentiable $f, g$, a local extremum of $f$ on $g = c$ with $\nabla g \neq \mathbf{0}$ satisfies $\nabla f = \lambda \nabla g$. The solutions are candidates to test.`,
        example: S`Maximizing rectangle area $xy$ with fixed perimeter $2x + 2y = P$ forces a square $x = y$.`,
        contrast: S`Unconstrained extrema solve $\nabla f = \mathbf{0}$; constrained extrema allow $\nabla f \neq \mathbf{0}$ along the wall.`
      },
      {
        term: 'Divergence',
        aliases: [],
        find: ['flux density'],
        plain: 'How strongly a vector field expands outward from (source) or drains into (sink) a tiny region.',
        formal: S`$\nabla \cdot \mathbf{F} = \frac{\partial P}{\partial x} + \frac{\partial Q}{\partial y} + \frac{\partial R}{\partial z}$.`,
        example: S`Incompressible fluid flow satisfies $\nabla \cdot \mathbf{v} = 0$ everywhere.`,
        contrast: 'Divergence measures outward spread as a scalar; curl measures local rotation as a vector.'
      },
      {
        term: 'Curl',
        aliases: [],
        find: ['rotation density', 'vorticity'],
        plain: 'Measures how strongly a tiny paddlewheel dropped into a flow spins, and names its spin axis.',
        formal: S`$\nabla \times \mathbf{F}$ computes local circulation per unit area via the determinant with $\nabla$.`,
        example: S`A conservative field $\mathbf{F} = \nabla f$ satisfies $\nabla \times \mathbf{F} = \mathbf{0}$ when $f$ has continuous second partial derivatives.`,
        contrast: 'On a simply connected open region, a continuously differentiable field with zero curl has path-independent line integrals.'
      },
      {
        term: 'Conservative Vector Field',
        aliases: ['gradient field'],
        find: ['path independence'],
        plain: 'A vector field whose line integral between two points depends only on the endpoints, not on the route.',
        formal: S`$\mathbf{F} = \nabla \phi$, so $\int_C \mathbf{F} \cdot d\mathbf{r} = \phi(\mathbf{b}) - \phi(\mathbf{a})$.`,
        example: S`Static gravity and electrostatics are conservative. Friction dissipates energy and depends on path length.`,
        contrast: 'Closed-loop integrals vanish in a conservative field. One nonzero loop integral shows that a field is not conservative.'
      },
      {
        term: 'Orthogonal',
        aliases: ['orthogonality'],
        plain: 'Surfaces, gradients, or coordinate axes meeting cleanly at right angles.',
        formal: S`Two curves intersect orthogonally when their tangent vectors satisfy $\mathbf{T}_1 \cdot \mathbf{T}_2 = 0$.`,
        example: S`Where $\nabla f \neq \mathbf{0}$, contour lines of a differentiable $f$ cross the steepest-ascent paths at right angles.`,
        contrast: 'Non-orthogonal coordinates introduce cross terms in the metric and length element.'
      }
    ],

    'probability-statistics': [
      {
        term: 'Conditional Probability',
        aliases: ['conditional probabilities'],
        find: ['bayes rule', 'bayes theorem'],
        plain: 'The updated chance of an event after shrinking the universe to only cases where a clue already occurred.',
        formal: S`$P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ for $P(B) > 0$.`,
        example: S`A test is right $99\%$ of the time for both sick and healthy people, and $1$ in $1000$ people is sick. Only about $9\%$ of positive results come from sick people.`,
        contrast: S`Confusing $P(A \mid B)$ with $P(B \mid A)$ is the classic base-rate fallacy.`
      },
      {
        term: 'Independent Events',
        aliases: ['statistical independence'],
        plain: 'Learning that one event happened provides zero information about whether the other occurs.',
        formal: S`$P(A \cap B) = P(A)P(B)$, equivalently $P(A \mid B) = P(A)$ when $P(B) > 0$.`,
        example: S`Two fair coin flips are independent. Drawing cards without replacement breaks independence.`,
        contrast: 'Mutually exclusive events with positive probability cannot be independent: knowing one happened forces the other to $0$.'
      },
      {
        term: 'Random Variable',
        aliases: ['random variables'],
        find: ['probability distribution'],
        plain: 'A rule turning each uncertain random outcome into a number you can average and analyze.',
        formal: S`A measurable function $X: \Omega \to \mathbb{R}$ mapping sample space outcomes to real values.`,
        example: S`Counting heads in three coin tosses defines a discrete random variable taking values $0, 1, 2, 3$.`,
        contrast: 'Realized data is a fixed observation; a random variable represents the uncertain mechanism before observing.'
      },
      {
        term: 'Expected Value',
        aliases: ['expectation'],
        find: ['population mean'],
        plain: 'The probability-weighted average of a random quantity. When it is finite, the average of many independent trials approaches it.',
        formal: S`$E[X] = \sum x P(X = x)$ (discrete) or $\int x f(x)\,dx$ (density), when the sum or integral converges absolutely.`,
        example: S`A fair die averages $E[X] = 3.5$, a value that never appears on any single roll.`,
        contrast: 'Expectation stays linear ($E[X + Y] = E[X] + E[Y]$) even when variables are dependent.'
      },
      {
        term: 'Variance',
        aliases: [],
        find: ['standard deviation'],
        plain: 'Measures how widely outcomes scatter around their average, in squared units.',
        formal: S`$\operatorname{Var}(X) = E[(X - \mu)^2] = E[X^2] - (E[X])^2$; $\sigma = \sqrt{\operatorname{Var}(X)}$.`,
        example: S`Scores $\{5, 5, 5\}$ have variance $0$; $\{0, 5, 10\}$ share mean $5$ yet have variance $50/3$.`,
        contrast: 'Standard deviation shares the original units of $X$; variance squares them.'
      },
      {
        term: 'Central Limit Theorem',
        aliases: ['clt'],
        plain: 'Averages of many independent samples from one distribution with finite, nonzero variance are approximately bell-shaped, whatever its shape.',
        formal: S`$\frac{\bar{X}_n - \mu}{\sigma / \sqrt{n}} \xrightarrow{d} \mathcal{N}(0, 1)$ as $n \to \infty$ (finite $\sigma^2 > 0$).`,
        example: S`Averaging $40$ fair die rolls produces a tight bell curve near $3.5$ even though one roll is completely flat.`,
        contrast: 'Requires finite variance; heavy-tailed Cauchy draws violate the CLT.'
      },
      {
        term: 'Confidence Interval',
        aliases: ['confidence intervals'],
        find: ['95% confidence interval'],
        plain: 'An interval recipe designed so that across repeated fresh samples, the specified share of built intervals capture the true parameter.',
        formal: S`For independent normal data with known $\sigma$, $\bar{x} \pm z_{\alpha/2}\frac{\sigma}{\sqrt{n}}$. For other distributions with finite variance it is approximate for large $n$.`,
        example: S`A $95\%$ interval says the method succeeds $95\%$ of the time; the fixed true mean either sits inside this one interval or outside.`,
        contrast: 'Bayesian credible intervals state probability directly on the parameter given observed data.'
      },
      {
        term: 'Heteroskedasticity',
        aliases: ['heteroscedasticity', 'heteroskedastic'],
        find: ['nonconstant variance'],
        plain: 'Regression errors spread out unevenly, fanning wider in some regions than others instead of staying uniformly tight.',
        formal: S`$\operatorname{Var}(\varepsilon_i \mid X_i) = \sigma_i^2$ varies across observations $i$.`,
        example: S`Higher-income households show much wider variation in discretionary spending than lower-income households.`,
        contrast: 'Homoskedasticity assumes constant error variance. Heteroskedasticity alone does not bias OLS coefficients, but it makes the usual standard errors unreliable.'
      }
    ],

    'gre-quant': [
      {
        term: 'Quantitative Comparison',
        aliases: ['qc problem'],
        plain: 'Decides whether Quantity A is always greater, Quantity B is always greater, always equal, or impossible to determine.',
        formal: S`Compare across every allowed assignment; one counterexample reversing the inequality selects Choice D.`,
        example: S`Comparing $x$ and $x^2$ gives $x^2 > x$ at $x = 2$, yet $x^2 < x$ at $x = 1/2$, forcing Choice D.`,
        contrast: 'Never assume variables are positive integers unless the prompt explicitly states it.'
      },
      {
        term: 'Divisibility and Remainder',
        aliases: [],
        find: ['modulo arithmetic', 'remainder'],
        plain: 'Splits an integer into equal full groups plus the leftover piece strictly smaller than the divisor.',
        formal: S`$n = qd + r$ with $0 \le r < d$.`,
        example: S`Any integer leaving remainder $2$ when divided by $5$ takes the form $5k + 2$, such as $2, 7, 12$.`,
        contrast: 'Negative dividends require adjusting until $r$ stays nonnegative: $-1 = (-1)(5) + 4$.'
      },
      {
        term: 'Percent Change',
        aliases: ['percentage change'],
        find: ['percentage increase', 'percentage decrease'],
        plain: 'Change measured strictly relative to the original starting value, never the ending value.',
        formal: S`$\text{\% change} = \frac{\text{new} - \text{old}}{\text{old}} \times 100\%$.`,
        example: S`Rising $20\%$ then falling $20\%$ leaves $1.2 \times 0.8 = 0.96$, a net $4\%$ drop.`,
        contrast: 'Percentage points subtract two percentages directly; percent change divides by the base.'
      },
      {
        term: 'Weighted Average',
        aliases: ['weighted mean'],
        find: ['mixture average'],
        plain: 'An average pulled closer toward whichever group holds the larger share or count.',
        formal: S`$\bar{x}_w = \frac{\sum w_i x_i}{\sum w_i}$.`,
        example: S`Combining $10$ students averaging $70$ with $30$ students averaging $90$ yields $(700 + 2700)/40 = 85$, closer to $90$.`,
        contrast: 'Simple averaging ignores group sizes and miscalculates whenever weights differ.'
      },
      {
        term: 'Permutation vs Combination',
        aliases: ['permutations and combinations'],
        find: ['permutation', 'combination'],
        plain: 'Permutations count ordered rankings; combinations count unordered teams or groups.',
        formal: S`$P(n, k) = \frac{n!}{(n - k)!}$; $C(n, k) = \frac{n!}{k!(n - k)!}$.`,
        example: S`Choosing president, VP, and secretary from $5$ people gives $60$ permutations; choosing a $3$-person committee gives $10$ combinations.`,
        contrast: 'Divide permutations by $k!$ whenever swapping roles leaves the group identical.'
      },
      {
        term: 'Normal Distribution Empirical Rule',
        aliases: ['68-95-99.7 rule'],
        plain: S`In a normal distribution, roughly $68\%$, $95\%$, and $99.7\%$ of data lie within $1, 2$, and $3$ standard deviations of the mean.`,
        formal: S`About $34\%$ lies between $\mu$ and $\mu + \sigma$; $13.5\%$ lies between $\mu + \sigma$ and $\mu + 2\sigma$.`,
        example: S`With $\mu = 100$ and $\sigma = 15$, roughly $16\%$ of values exceed $115$.`,
        contrast: 'Applies strictly to normal curves; skewed distributions break symmetry.'
      },
      {
        term: 'Rate-Work Harmony',
        aliases: ['combined work rate'],
        plain: 'Individual rates add together; individual times never add together.',
        formal: S`$\frac{1}{t_{\text{together}}} = \frac{1}{t_1} + \frac{1}{t_2}$.`,
        example: S`A pipe filling a tank in $3$ hr and another in $6$ hr yield $1/3 + 1/6 = 1/2$ tank/hr, finishing in $2$ hr.`,
        contrast: 'Average speed over equal distances uses the harmonic mean, not the arithmetic mean.'
      },
      {
        term: 'Inclusive Counting',
        aliases: ['fencepost rule'],
        plain: 'Counting every integer from $a$ through $b$ inclusive requires adding $1$ to the difference.',
        formal: S`Count $= b - a + 1$; evenly spaced multiples $= \frac{\text{last} - \text{first}}{\text{step}} + 1$.`,
        example: S`Integers from $10$ through $25$ inclusive total $25 - 10 + 1 = 16$ numbers.`,
        contrast: 'Omitting $+1$ creates the classic off-by-one error.'
      }
    ],

    'landau-math': [
      {
        term: 'Orthogonal (transformation)',
        aliases: ['orthogonal', 'orthogonal matrix'],
        plain: 'Rotations and reflections that preserve every length and every right angle between vectors.',
        formal: S`$R^T R = I$, keeping $(R\mathbf{u}) \cdot (R\mathbf{v}) = \mathbf{u} \cdot \mathbf{v}$.`,
        example: S`Rigid rotations in $\mathbb{R}^3$ form $SO(3)$, the orthogonal matrices with $\det R = +1$.`,
        contrast: S`Reflections keep orthogonality yet flip handedness with $\det R = -1$.`
      },
      {
        term: 'Index Notation',
        aliases: ['einstein summation', 'summation convention'],
        plain: 'A compact shorthand where any index appearing twice in a single term is automatically summed across all coordinates.',
        formal: S`$a_i b_i \equiv \sum_{i=1}^{3} a_i b_i$; $(A\mathbf{v})_i = A_{ij} v_j$.`,
        example: S`The divergence reads $\partial_i v_i$, and the cross product reads $(\mathbf{a}\times\mathbf{b})_i = \varepsilon_{ijk} a_j b_k$.`,
        contrast: 'Free indices appear once per term and match across both sides of an equation.'
      },
      {
        term: 'Kronecker Delta',
        aliases: ['identity tensor'],
        plain: 'A selector symbol equaling 1 when both indices match and 0 whenever they differ.',
        formal: S`$\delta_{ij} = 1$ if $i = j$, and $0$ if $i \neq j$.`,
        example: S`$\delta_{ij} v_j = v_i$ extracts the $i$-th component cleanly; $\delta_{ii} = 3$ in 3D.`,
        contrast: S`Levi-Civita $\varepsilon_{ijk}$ encodes antisymmetric volume and cross products.`
      },
      {
        term: 'Levi-Civita Symbol',
        aliases: ['alternating tensor'],
        plain: 'Tracks sign changes under swapping coordinate axes, encoding handedness and cross products in 3D.',
        formal: S`$\varepsilon_{123} = +1$, flips sign on any index swap, and vanishes on repeated indices.`,
        example: S`$\varepsilon_{ijk}\varepsilon_{imn} = \delta_{jm}\delta_{kn} - \delta_{jn}\delta_{km}$ proves the BAC-CAB triple product rule.`,
        contrast: S`Under improper reflections, $\varepsilon_{ijk}$ acts as a pseudotensor.`
      },
      {
        term: 'Functional Derivative',
        aliases: ['variational derivative'],
        plain: 'Measures how a whole-path number (like total energy or action) reacts to an infinitesimal bump added to a curve.',
        formal: S`$\delta S = \int \frac{\delta S}{\delta q(t)}\,\delta q(t)\,dt$.`,
        example: S`Requiring $\delta S = 0$ for every bump vanishing at endpoints yields the Euler-Lagrange equation.`,
        contrast: 'Ordinary derivatives vary numbers; functional derivatives vary entire functions.'
      },
      {
        term: 'Tensor',
        aliases: ['tensors'],
        find: ['rank-2 tensor', 'transformation law'],
        plain: 'A geometric object whose components transform by a fixed rule when you rotate or change coordinates.',
        formal: S`Rank-2 Cartesian tensor obeys $T'_{ij} = R_{ik} R_{jl} T_{kl}$.`,
        example: S`Moment of inertia $I_{ij}$ and stress $\sigma_{ij}$ act as rank-2 tensors connecting vector inputs to vector outputs.`,
        contrast: 'A mere grid of numbers fails to be a tensor unless it obeys the transformation law.'
      },
      {
        term: 'Dirac Delta Function',
        aliases: ['delta distribution'],
        plain: 'An idealized infinitely sharp spike of total area 1 that picks out a single function value inside an integral.',
        formal: S`$\int_{-\infty}^{\infty} f(x)\delta(x - a)\,dx = f(a)$ for $f$ continuous at $a$.`,
        example: S`Charge density $\rho(\mathbf{r}) = q\delta^{(3)}(\mathbf{r} - \mathbf{r}_0)$ represents a point particle.`,
        contrast: 'Technically a generalized distribution defined under integrals rather than a pointwise real function.'
      },
      {
        term: 'Fourier Transform',
        aliases: ['fourier transforms'],
        find: ['spectral decomposition'],
        plain: 'Describes a suitable signal or wave as a blend of pure frequencies.',
        formal: S`$\hat{f}(k) = \int_{-\infty}^{\infty} f(x)e^{-ikx}\,dx$.`,
        example: S`A narrow pulse needs a broad range of frequencies. With widths measured as standard deviations of $|f|^2$ and $|\hat f|^2$, $\Delta x\,\Delta k \ge 1/2$.`,
        contrast: 'Turns differentiation into simple multiplication by $ik$.'
      }
    ],

    'landau-math-methods': [
      {
        term: 'Holomorphic',
        aliases: ['analytic function', 'complex differentiable'],
        plain: 'Complex differentiable at every point of an open set. This forces derivatives of all orders to exist there.',
        formal: S`$f = u + iv$ satisfies the Cauchy-Riemann equations $u_x = v_y$ and $u_y = -v_x$ with continuous partials.`,
        example: S`$e^z$, $\sin z$, and polynomials are entire (holomorphic everywhere). $\bar{z}$ fails Cauchy-Riemann everywhere.`,
        contrast: 'A real function can be differentiable once and not twice. A holomorphic function has derivatives of every order.'
      },
      {
        term: 'Cauchy-Riemann Equations',
        aliases: ['cr equations'],
        plain: 'The matching rule that a complex derivative forces on the real and imaginary parts. With continuous partial derivatives, the rule also guarantees the complex derivative.',
        formal: S`$\frac{\partial u}{\partial x} = \frac{\partial v}{\partial y}$ and $\frac{\partial u}{\partial y} = -\frac{\partial v}{\partial x}$.`,
        example: S`For $f(z) = z^2 = (x^2 - y^2) + i(2xy)$, $u_x = 2x = v_y$ and $u_y = -2y = -v_x$.`,
        contrast: 'Real and imaginary parts of any holomorphic function automatically solve Laplace’s equation.'
      },
      {
        term: 'Residue',
        aliases: ['residues'],
        find: ['residue theorem'],
        plain: S`The coefficient of $1/(z - z_0)$ in the Laurent expansion at an isolated singularity. Residues determine closed-loop integrals around such points.`,
        formal: S`$\oint_C f(z)\,dz = 2\pi i \sum \operatorname{Res}(f, z_k)$ for a positively oriented simple closed $C$, with $f$ holomorphic on and inside it except at isolated points $z_k$ inside.`,
        example: S`For $f(z) = \frac{1}{z(z - 1)}$, $\operatorname{Res}(f, 0) = -1$ and $\operatorname{Res}(f, 1) = +1$.`,
        contrast: S`All other powers $(z - z_0)^n$ with $n \neq -1$ integrate to zero around a closed loop.`
      },
      {
        term: 'Laurent Series',
        aliases: ['laurent expansion'],
        find: ['principal part'],
        plain: 'A generalized Taylor expansion that allows negative powers to capture behavior around an isolated singularity.',
        formal: S`A function holomorphic on the annulus $r < |z - z_0| < R$ equals $\sum_{n=-\infty}^{\infty} c_n (z - z_0)^n$ there.`,
        example: S`$e^{1/z} = \sum_{n=0}^{\infty} z^{-n}/n!$ has infinitely many negative powers, flagging an essential singularity at $0$.`,
        contrast: 'A pole stops after finitely many negative terms; an essential singularity keeps infinitely many.'
      },
      {
        term: 'Branch Cut',
        aliases: ['branch cuts'],
        find: ['branch point', 'multivalued function'],
        plain: S`A seam line cut across the complex plane to keep multivalued functions like $\sqrt{z}$ or $\ln z$ single-valued and smooth.`,
        formal: S`Walking once around branch point $z = 0$ adds $2\pi i$ to $\ln z$ and multiplies $\sqrt{z}$ by $-1$.`,
        example: S`The principal branch of $\ln z$ places the cut along the negative real axis $(-\infty, 0]$.`,
        contrast: S`Poles diverge to $\infty$; branch points permute sheets upon looping.`
      },
      {
        term: 'Conformal Map',
        aliases: ['angle-preserving map'],
        plain: 'A holomorphic map with nonzero derivative that preserves every local crossing angle while smoothly scaling sizes.',
        formal: S`A holomorphic $f$ is conformal at $z_0$ when $f'(z_0) \neq 0$.`,
        example: S`$w = z^2$ doubles angles right at the origin ($f'(0) = 0$), breaking conformality there.`,
        contrast: 'Can carry some awkward 2D electrostatic or fluid regions to simpler ones, where Laplace’s equation is easier to solve.'
      },
      {
        term: 'Green’s Function',
        aliases: ["green's function"],
        find: ['impulse response'],
        plain: 'The response of a linear system to a single unit point source. Adding up these responses solves the problem for other sources.',
        formal: S`For a linear operator $L$ with given homogeneous boundary conditions, $L G(x, x') = \delta(x - x')$ and then $u(x) = \int G(x, x') f(x')\,dx'$ solves $Lu = f$.`,
        example: S`In 3D electrostatics, $G(\mathbf{r}, \mathbf{r}') = \frac{1}{4\pi|\mathbf{r} - \mathbf{r}'|}$ solves $-\nabla^2 G = \delta^{(3)}$.`,
        contrast: 'Encodes boundary conditions once so arbitrary source terms only need integration.'
      },
      {
        term: 'Method of Steepest Descent',
        aliases: ['saddle-point method'],
        plain: 'Approximates complex integrals with a large parameter by deforming the path through saddle points, where the phase is stationary.',
        formal: S`For $\int e^{\lambda f(z)}\,dz$ as $\lambda \to \infty$, the leading term comes from the saddles $f'(z_0) = 0$ (or endpoints) that dominate the deformed path.`,
        example: S`Derives Stirling’s approximation $n! \sim \sqrt{2\pi n}\,(n/e)^n$ from the Gamma function integral.`,
        contrast: 'Oscillations cancel away from the saddle; steepest-descent contours eliminate phase oscillation.'
      }
    ],

    'landau-mechanics': [
      {
        term: 'Lagrangian',
        aliases: ['lagrange function'],
        plain: 'Kinetic energy minus potential energy, packaging all equations of motion into one single scalar expression.',
        formal: S`$L(q, \dot{q}, t) = T - U$.`,
        example: S`For a 1D harmonic oscillator, $L = \frac{1}{2}m\dot{x}^2 - \frac{1}{2}kx^2$ immediately gives $m\ddot{x} = -kx$.`,
        contrast: 'The Lagrangian uses velocities. The Hamiltonian uses momenta and equals $T + U$ only under extra conditions, such as time-independent constraints and a velocity-independent potential.'
      },
      {
        term: 'Principle of Least Action',
        aliases: ['hamilton principle', 'stationary action'],
        plain: 'Nature selects paths along which the accumulated time integral of the Lagrangian stands stationary under tiny path variations.',
        formal: S`$\delta S = \delta \int_{t_1}^{t_2} L(q, \dot{q}, t)\,dt = 0$ gives $\frac{d}{dt}\frac{\partial L}{\partial \dot{q}} - \frac{\partial L}{\partial q} = 0$.`,
        example: S`A free particle picks constant velocity because any detour increases $\int \frac{1}{2}mv^2\,dt$.`,
        contrast: 'Over long time intervals, action is guaranteed stationary rather than always a strict global minimum.'
      },
      {
        term: 'Generalized Coordinate',
        aliases: ['generalized coordinates'],
        find: ['degrees of freedom'],
        plain: 'The minimal independent numbers needed to specify a mechanical system without tracking extra constraint forces.',
        formal: S`A holonomically constrained system with $N$ particles and $k$ constraints uses $s = 3N - k$ coordinates $q_1, \dots, q_s$.`,
        example: S`A planar pendulum needs only one angle $\theta$ instead of $(x, y)$ plus rod tension.`,
        contrast: 'Automatically eliminates workless constraint forces like tension or normal reactions.'
      },
      {
        term: 'Cyclic Coordinate',
        aliases: ['ignorable coordinate'],
        plain: 'A coordinate missing from the Lagrangian, which instantly locks its partner momentum into a constant of motion.',
        formal: S`If $\frac{\partial L}{\partial q_i} = 0$, then $p_i = \frac{\partial L}{\partial \dot{q}_i} = \text{const}$.`,
        example: S`Central potentials $U(r)$ lack the polar angle $\phi$, immediately conserving angular momentum $p_\phi = mr^2\dot{\phi}$.`,
        contrast: 'Expresses Noether’s symmetry link directly in coordinates.'
      },
      {
        term: 'Effective Potential',
        aliases: ['effective potential energy'],
        find: ['centrifugal barrier'],
        plain: 'Combines real radial force with the outward angular-momentum barrier to turn a 2D orbit into a 1D roller-coaster problem.',
        formal: S`$U_{\text{eff}}(r) = U(r) + \frac{M^2}{2mr^2}$.`,
        example: S`Under attractive gravity, the angular momentum term still builds a repulsive $1/r^2$ wall that keeps a planet with $M \neq 0$ from falling into the star.`,
        contrast: 'Valid only when angular momentum $M$ is conserved.'
      },
      {
        term: 'Normal Mode',
        aliases: ['normal modes'],
        find: ['eigenfrequency'],
        plain: 'A coordinated oscillation pattern in which every coupled mass swings back and forth at the exact same single frequency.',
        formal: S`Solves $\det(V - \omega^2 T) = 0$ for small oscillations around stable equilibrium.`,
        example: S`Two identical coupled pendulums oscillate either together in-phase or opposite out-of-phase.`,
        contrast: 'General motion superposes normal modes, producing slow beating between them.'
      },
      {
        term: 'Moment of Inertia Tensor',
        aliases: ['inertia tensor'],
        find: ['principal axes'],
        plain: 'Measures how mass spreads out relative to rotation axes, allowing angular momentum to point slightly off the spin axis.',
        formal: S`$I_{ik} = \sum m(r^2\delta_{ik} - x_i x_k)$ with $M_i = I_{ik}\Omega_k$.`,
        example: S`Diagonalizing the symmetric tensor yields three orthogonal principal axes where $\mathbf{M}$ aligns with $\mathbf{\Omega}$.`,
        contrast: 'For a symmetric top, two principal moments match while the third differs.'
      },
      {
        term: 'Isotropic (space)',
        aliases: ['isotropic', 'isotropy of space'],
        plain: 'Physical laws remain identical no matter which direction in space an experiment is rotated toward.',
        formal: S`Invariance under $SO(3)$ rotations directly enforces conservation of total angular momentum $\mathbf{M}$.`,
        example: S`Free space is isotropic; placing a uniform vertical gravitational field breaks isotropy while keeping rotation around $z$ intact.`,
        contrast: 'Homogeneity means translation invariance (momentum conservation); isotropy means rotation invariance (angular momentum conservation).'
      }
    ],

    'landau-fields-relativity': [
      {
        term: 'Covariant (special relativity)',
        aliases: ['covariant', 'covariance', 'lorentz covariant'],
        plain: 'Written in a 4D spacetime form so the equation stays identical for every inertial observer moving at constant speed.',
        formal: S`Four-vectors transform as $A'^\mu = \Lambda^\mu{}_\nu A^\nu$, keeping $A_\mu A^\mu$ invariant.`,
        example: S`Maxwell’s equations collapse into $\partial_\nu F^{\mu\nu} = -\frac{4\pi}{c}j^\mu$, manifestly Lorentz covariant.`,
        contrast: 'Invariant means a scalar value stays unchanged; covariant means equation form and transformation rule stay consistent.'
      },
      {
        term: 'Spacetime Interval',
        aliases: ['spacetime intervals'],
        find: ['proper time', 'minkowski metric'],
        plain: 'The 4D separation between two events that every inertial observer agrees upon, mixing space distance against time elapsed.',
        formal: S`$ds^2 = c^2 dt^2 - dx^2 - dy^2 - dz^2$ (Landau $+---$ signature).`,
        example: S`$ds^2 > 0$ is timelike (causal), $ds^2 = 0$ tracks light rays, and $ds^2 < 0$ is spacelike (unconnected causally).`,
        contrast: 'Space distance and time difference shift between frames; the interval stays invariant.'
      },
      {
        term: 'Four-Velocity',
        aliases: ['4-velocity'],
        find: ['four-momentum'],
        plain: 'The spacetime direction tangent to a particle worldline, normalized strictly to the speed of light.',
        formal: S`$u^\mu = dx^\mu / ds$ satisfies $u_\mu u^\mu = 1$ (with $p^\mu = mc u^\mu$).`,
        example: S`For a particle at speed $v < c$, $u^\mu = \gamma(1, \mathbf{v}/c)$ with $\gamma = (1 - v^2/c^2)^{-1/2}$.`,
        contrast: 'Three-velocity has arbitrary magnitude below $c$; four-velocity always keeps unit norm.'
      },
      {
        term: 'Gauge Invariance',
        aliases: ['gauge symmetry'],
        find: ['electromagnetic gauge', 'gauge transformation'],
        plain: 'Shifting scalar and vector potentials in a paired way leaves electric and magnetic fields completely unchanged.',
        formal: S`$A'_\mu = A_\mu - \partial_\mu \chi$ preserves $F_{\mu\nu} = \partial_\mu A_\nu - \partial_\nu A_\mu$.`,
        example: S`Coulomb gauge fixes $\nabla \cdot \mathbf{A} = 0$; Lorenz gauge fixes $\partial_\mu A^\mu = 0$ covariantly.`,
        contrast: S`Potentials carry gauge redundancy; field strengths $\mathbf{E}, \mathbf{B}$ are directly measurable.`
      },
      {
        term: 'Field Strength Tensor',
        aliases: ['faraday tensor'],
        plain: S`An antisymmetric $4\times 4$ table uniting electric and magnetic fields into a single spacetime object.`,
        formal: S`$F_{\mu\nu} = \partial_\mu A_\nu - \partial_\nu A_\mu$, mixing $\mathbf{E}$ and $\mathbf{B}$ under boosts.`,
        example: S`A pure static charge creates only $\mathbf{E}$ at rest, yet generates a magnetic field $\mathbf{B}$ for a moving observer.`,
        contrast: S`Invariants $F_{\mu\nu}F^{\mu\nu} = 2(B^2 - E^2)$ and $\mathbf{E}\cdot\mathbf{B}$ stay identical in every frame.`
      },
      {
        term: 'Poynting Vector',
        aliases: ['electromagnetic energy flux'],
        plain: 'Measures the direction and flow rate of energy carried per unit area by electric and magnetic fields.',
        formal: S`$\mathbf{S} = \frac{c}{4\pi}(\mathbf{E} \times \mathbf{B})$ in Gaussian units.`,
        example: S`Even steady current in a resistive wire pulls field energy radially inward through the wire surface rather than purely along the copper.`,
        contrast: S`Energy density is $w = (E^2 + B^2)/(8\pi)$; Poynting vector tracks its flow.`
      },
      {
        term: 'Retarded Potential',
        aliases: ['retarded potentials'],
        find: ['retarded time'],
        plain: 'Accounts for light-speed delay so fields felt right now reflect where the source stood earlier when the signal departed.',
        formal: S`$t_{\text{ret}} = t - |\mathbf{r} - \mathbf{r}'|/c$.`,
        example: S`If the Sun vanished instantly, Earth would keep orbiting and seeing daylight for roughly $8.3$ minutes.`,
        contrast: 'Static Coulomb law assumes instant updates; retarded potentials enforce causality.'
      },
      {
        term: 'Energy-Momentum Tensor',
        aliases: ['stress-energy tensor'],
        plain: S`Records energy density, momentum flow, and mechanical stress of fields or matter inside a single symmetric $4\times 4$ matrix.`,
        formal: S`Local conservation reads $\partial_\nu T^{\mu\nu} = 0$ in flat spacetime.`,
        example: S`For free electromagnetic fields, $T^{00} = (E^2 + B^2)/(8\pi)$ and $T^\mu{}_\mu = 0$ reflects massless photons.`,
        contrast: 'Sources spacetime curvature directly in general relativity.'
      }
    ],

    'landau-quantum-statistical': [
      {
        term: 'Degenerate',
        aliases: ['degeneracy', 'degenerate energy level'],
        plain: 'Two or more distinct independent quantum states share the exact same energy value.',
        formal: S`$H\psi_1 = E\psi_1$ and $H\psi_2 = E\psi_2$ with linearly independent $\psi_1, \psi_2$.`,
        example: S`In the hydrogen atom (neglecting fine structure), the $n = 2$ level holds four degenerate orbital states: one $2s$ and three $2p$.`,
        contrast: 'Symmetries create degeneracy; adding a perturbation like a magnetic field often splits it.'
      },
      {
        term: 'Commutator',
        aliases: ['commutators'],
        find: ['canonical commutation relation'],
        plain: 'Tests whether applying two quantum operations in opposite orders gives the same result or leaves a nonzero mismatch.',
        formal: S`$[\hat{A}, \hat{B}] = \hat{A}\hat{B} - \hat{B}\hat{A}$; $[\hat{x}, \hat{p}_x] = i\hbar$.`,
        example: S`Zero commutator lets two observables share exact values simultaneously; a nonzero commutator generally rules out sharp values for both.`,
        contrast: S`Anticommutator adds $\hat{A}\hat{B} + \hat{B}\hat{A}$, used for fermion operators.`
      },
      {
        term: 'Eigenstate',
        aliases: ['eigenstates'],
        find: ['wavefunction collapse', 'observable operator'],
        plain: 'A quantum state carrying one sharp, repeatable measurement value for a chosen physical observable.',
        formal: S`$\hat{A}|\psi\rangle = a|\psi\rangle$ where real eigenvalue $a$ is the measured outcome.`,
        example: S`Superpositions of energy eigenstates oscillate in time; a single energy eigenstate only spins a global phase $e^{-iEt/\hbar}$.`,
        contrast: S`General states yield probabilities $|\langle a|\psi\rangle|^2$ across multiple outcomes.`
      },
      {
        term: 'Tunneling',
        aliases: ['barrier penetration'],
        plain: 'A quantum particle leaking through an energy wall taller than its classical kinetic energy.',
        formal: S`Inside $U > E$, $\psi(x)$ decays exponentially as $e^{-\kappa x}$ with $\kappa = \sqrt{2m(U - E)}/\hbar$.`,
        example: S`Alpha decay escapes the nuclear barrier via tunneling, and scanning tunneling microscopes map single atoms.`,
        contrast: S`Classically, such a wall reflects every particle. A quantum wave decays inside it and can pass through.`
      },
      {
        term: 'Partition Function',
        aliases: ['partition functions'],
        find: ['canonical partition function'],
        plain: 'The master normalization sum over every microstate weighted by its Boltzmann factor; differentiating it unlocks all thermodynamics.',
        formal: S`$Z(\beta, V, N) = \sum_n e^{-\beta E_n}$ with $\beta = 1/(k_B T)$ and $F = -k_B T \ln Z$.`,
        example: S`Mean energy follows straight from $E = -\partial \ln Z / \partial \beta$.`,
        contrast: 'Microcanonical fixes exact energy; canonical couples to a temperature bath.'
      },
      {
        term: 'Entropy',
        aliases: [],
        find: ['boltzmann entropy', 'statistical weight'],
        plain: 'Measures the log-count of microscopic arrangements producing the same macroscopic state.',
        formal: S`$S = k_B \ln \Omega$, or $S = -k_B \sum p_n \ln p_n$ for Gibbs ensembles.`,
        example: S`Spreading gas across double the volume multiplies spatial configurations by $2^N$, adding $N k_B \ln 2$ to entropy.`,
        contrast: 'Heat measures disordered energy transfer; entropy counts accessible microstates.'
      },
      {
        term: 'Adiabatic process (heat)',
        aliases: ['adiabatic', 'adiabatic process'],
        find: ['isentropic'],
        plain: 'A thermal change with no heat flow into or out of the system. When it is also reversible, entropy stays constant.',
        formal: S`$\delta Q = 0$; for a reversible ideal gas, $PV^\gamma = \text{const}$ with $\gamma = C_P/C_V$.`,
        example: S`Compressing air rapidly in a bicycle pump warms it because work raises internal energy without time for heat loss.`,
        contrast: 'Isothermal keeps constant temperature by trading heat; adiabatic blocks heat flow.'
      },
      {
        term: 'Fermi-Dirac vs Bose-Einstein',
        aliases: [],
        find: ['chemical potential', 'pauli exclusion'],
        plain: 'Identical fermions forbid sharing the same state (at most 1 per state), while bosons happily pile unlimited particles into one state.',
        formal: S`$n_k = \frac{1}{e^{(\varepsilon_k - \mu)/T} \pm 1}$ ($+$ for fermions, $-$ for bosons).`,
        example: S`Electrons build atomic shells and metals (Fermi sea); photons and cold helium atoms form blackbody modes and condensates.`,
        contrast: 'At high temperature and low density, both approach the classical Boltzmann exponential.'
      }
    ],

    'landau-continuum-kinetics': [
      {
        term: 'Isotropic (material)',
        aliases: ['isotropic', 'isotropy'],
        find: ['isotropic solid', 'lame parameters'],
        plain: 'A material whose elastic stiffness or transport response behaves identically along every direction.',
        formal: S`Isotropic linear elasticity reduces $21$ constants to just two Lamé parameters $\lambda, \mu$.`,
        example: S`Glass and polycrystalline metals act isotropic macroscopically; single quartz crystals vary with axis orientation.`,
        contrast: S`Anisotropic media require full directional tensors such as conductivity $\sigma_{ik}$.`
      },
      {
        term: 'Strain Tensor',
        aliases: [],
        find: ['displacement gradient'],
        plain: 'Measures local stretching and shearing inside a deformed body while subtracting rigid shifts and rotations.',
        formal: S`$u_{ik} = \frac{1}{2}\left(\frac{\partial u_i}{\partial x_k} + \frac{\partial u_k}{\partial x_i}\right)$ for small deformations.`,
        example: S`The trace $u_{ii} = \nabla \cdot \mathbf{u}$ records the fractional local volume change.`,
        contrast: 'Stress measures internal forces per area; strain measures geometric deformation.'
      },
      {
        term: 'Stress Tensor',
        aliases: ['cauchy stress'],
        plain: S`Packs pressure and sideways friction forces acting across internal cut planes into a symmetric $3\times 3$ matrix.`,
        formal: S`Force on surface area element $df_k$ equals $\sigma_{ik}\,df_k$; equilibrium gives $\partial \sigma_{ik}/\partial x_k = 0$.`,
        example: S`A resting ideal fluid has isotropic pressure $\sigma_{ik} = -p\delta_{ik}$ with zero shear.`,
        contrast: 'Viscous fluids and solids sustain nonzero off-diagonal shear stresses.'
      },
      {
        term: 'Navier-Stokes Equation',
        aliases: ['navier-stokes equations'],
        find: ['viscous fluid equation'],
        plain: 'Newton’s second law written for a flowing fluid parcel, balancing pressure pushes, inertia, and sticky internal friction.',
        formal: S`$\rho\left(\frac{\partial \mathbf{v}}{\partial t} + (\mathbf{v}\cdot\nabla)\mathbf{v}\right) = -\nabla p + \eta\nabla^2\mathbf{v} + (\zeta + \eta/3)\nabla(\nabla\cdot\mathbf{v})$.`,
        example: S`Dropping viscosity $\eta = 0$ yields the ideal Euler equation; neglecting inertia at low speed gives Stokes flow.`,
        contrast: S`The nonlinear convective term $(\mathbf{v}\cdot\nabla)\mathbf{v}$ drives turbulence.`
      },
      {
        term: 'Reynolds Number',
        aliases: [],
        find: ['laminar to turbulent'],
        plain: 'A dimensionless ratio comparing inertial momentum against viscous stickiness to tell smooth flow from turbulent chaos.',
        formal: S`$\mathrm{Re} = \frac{\rho U L}{\eta} = \frac{U L}{\nu}$.`,
        example: S`Bacteria swim at $\mathrm{Re} \ll 1$ (viscosity dominates); airplane wings fly at $\mathrm{Re} \gg 10^6$.`,
        contrast: S`Matching $\mathrm{Re}$ lets wind-tunnel scale models mirror full-size airflow.`
      },
      {
        term: 'Vorticity',
        aliases: [],
        find: ['kelvin circulation theorem'],
        plain: 'Twice the local spin rate of a fluid element, given by the curl of the velocity field.',
        formal: S`$\boldsymbol{\omega} = \nabla \times \mathbf{v}$; circulation $\Gamma = \oint \mathbf{v}\cdot d\mathbf{l}$.`,
        example: S`In ideal barotropic flow, circulation around a loop drifting with the fluid stays strictly constant.`,
        contrast: 'Potential flow has zero vorticity; boundary layers generate vorticity through viscosity.'
      },
      {
        term: 'Boltzmann Kinetic Equation',
        aliases: ['boltzmann equation'],
        find: ['collision integral'],
        plain: 'Tracks how the density of gas particles in position-momentum space changes via streaming and pairwise collisions.',
        formal: S`$\frac{\partial f}{\partial t} + \mathbf{v}\cdot\nabla f + \frac{\mathbf{F}}{m}\cdot\frac{\partial f}{\partial \mathbf{p}} = \operatorname{St}[f]$.`,
        example: S`Local Maxwellian distributions zero out the collision integral $\operatorname{St}[f] = 0$.`,
        contrast: 'Bridges reversible particle mechanics with irreversible entropy growth (H-theorem).'
      },
      {
        term: 'Mean Free Path',
        aliases: [],
        find: ['knudsen number'],
        plain: 'The average distance a gas molecule flies straight before bouncing off another molecule.',
        formal: S`$\ell \sim \frac{1}{n\sigma}$ where $n$ is number density and $\sigma$ is collision cross-section.`,
        example: S`Fluid continuum equations hold when $\ell$ stays much smaller than the container size ($\mathrm{Kn} = \ell/L \ll 1$).`,
        contrast: S`Rarefied gases with $\ell \gtrsim L$ require direct kinetic tracking.`
      }
    ],

    'landau-advanced-fields': [
      {
        term: 'Permittivity Tensor',
        aliases: ['dielectric tensor'],
        find: ['dielectric dispersion', 'anisotropic medium'],
        plain: 'Links electric field inside a material to induced polarization, allowing frequency dependence and directional twisting.',
        formal: S`$D_i(\omega) = \varepsilon_{ik}(\omega) E_k(\omega)$.`,
        example: S`In frequency space, $\varepsilon(\omega)$ turns complex: the imaginary part drives absorption and heating.`,
        contrast: S`Vacuum fixes $\varepsilon = 1$; real media respond dynamically with memory and lag.`
      },
      {
        term: 'Kramers-Kronig Relations',
        aliases: [],
        find: ['causality dispersion relation'],
        plain: 'Causality (no response before a push) locks the real wave-speed part of a susceptibility strictly to its imaginary absorption part.',
        formal: S`$\operatorname{Re}\varepsilon(\omega) - 1 = \frac{1}{\pi}\mathcal{P}\int_{-\infty}^{\infty} \frac{\operatorname{Im}\varepsilon(\omega')}{\omega' - \omega}\,d\omega'$.`,
        example: S`Measuring a material’s absorption spectrum across all frequencies determines its refractive index completely.`,
        contrast: 'Pure consequence of analyticity in the upper half complex frequency plane.'
      },
      {
        term: 'Skin Depth',
        aliases: [],
        find: ['skin effect'],
        plain: 'The shallow layer into which high-frequency electromagnetic waves penetrate inside a conductor before dying out.',
        formal: S`$\delta = \sqrt{\frac{c^2}{2\pi\sigma\omega}}$ in Gaussian units for good conductors.`,
        example: S`At $60$ Hz in copper, $\delta \approx 8.5$ mm; at GHz radar frequencies, current hugs the top few micrometers.`,
        contrast: 'DC current fills a wire cross-section uniformly; AC pushes current outward.'
      },
      {
        term: 'Magnetohydrodynamics',
        aliases: ['mhd'],
        find: ['frozen-in flux'],
        plain: 'Couples fluid flow directly to Maxwell’s equations for conducting fluids like plasmas and liquid metals.',
        formal: S`At high conductivity, $\frac{\partial \mathbf{B}}{\partial t} = \nabla \times (\mathbf{v} \times \mathbf{B})$ freezes magnetic field lines into the fluid.`,
        example: S`Solar coronal loops drag magnetic field lines along with plasma motion, generating Alfvén waves.`,
        contrast: S`Ordinary neutral fluid dynamics omits Lorentz force $\mathbf{j}\times\mathbf{B}/c$.`
      },
      {
        term: 'Group Velocity',
        aliases: [],
        find: ['phase velocity', 'wave packet'],
        plain: 'The speed at which a localized wave pulse and its energy travel, distinct from the speed of individual internal ripples.',
        formal: S`$v_g = \frac{d\omega}{dk}$, while $v_p = \frac{\omega}{k}$.`,
        example: S`In a plasma, $v_p > c$ occurs harmlessly while energy and signals stay strictly bounded by $v_g < c$.`,
        contrast: 'Nondispersive waves have $v_g = v_p$; dispersive waves separate pulses as frequencies outrun each other.'
      },
      {
        term: 'Cherenkov Radiation',
        aliases: ['vavilov-cherenkov radiation'],
        find: ['superluminal in medium'],
        plain: 'An electromagnetic shockwave cone emitted when a fast charged particle outruns the reduced speed of light inside a medium.',
        formal: S`Occurs when $v > c/n(\omega)$ at angle $\cos\theta = \frac{c}{nv}$.`,
        example: S`Produces the vivid blue glow inside underwater nuclear reactors.`,
        contrast: 'Never violates relativity because particle speed remains strictly below vacuum speed $c$.'
      },
      {
        term: 'Birefringence',
        aliases: ['double refraction'],
        plain: 'Crystals with direction-dependent permittivity split one incoming light beam into two perpendicular polarizations traveling at different speeds.',
        formal: S`Two distinct refractive indices $n_o$ and $n_e$ govern ordinary and extraordinary rays.`,
        example: S`Calcite crystals double text seen straight through them.`,
        contrast: 'Isotropic glass refracts all polarizations identically.'
      },
      {
        term: 'Plasma Frequency',
        aliases: ['langmuir frequency'],
        find: ['langmuir oscillation'],
        plain: 'The natural frequency at which mobile electrons slosh back and forth around heavier positive ions in a plasma.',
        formal: S`$\omega_p = \sqrt{\frac{4\pi n e^2}{m_e}}$; $\varepsilon(\omega) = 1 - \omega_p^2/\omega^2$.`,
        example: S`Radio waves with $\omega < \omega_p$ reflect off the ionosphere instead of escaping into space.`,
        contrast: S`Waves with $\omega > \omega_p$ propagate through.`
      }
    ],

    'landau-advanced-quantum': [
      {
        term: 'Second Quantization',
        aliases: [],
        find: ['creation and annihilation operators', 'fock space'],
        plain: 'Promotes field amplitudes into operators that add or remove identical particles from chosen modes automatically preserving symmetry.',
        formal: S`Bosons: $[a_i, a_j^\dagger] = \delta_{ij}$. Fermions: $\{c_i, c_j^\dagger\} = \delta_{ij}$.`,
        example: S`Many-body states write cleanly as $|n_1, n_2, \dots\rangle$ without juggling giant symmetrized wavefunctions.`,
        contrast: 'First quantization tracks fixed $N$ coordinates; second quantization handles variable particle numbers effortlessly.'
      },
      {
        term: 'Green’s Function (Many-Body)',
        aliases: ['propagator'],
        find: ['matsubara propagator', 'self-energy'],
        plain: 'Tracks the probability amplitude for adding a particle at one spacetime point and finding it still propagating at another.',
        formal: S`$G^{-1}(\omega, \mathbf{p}) = \omega - \xi_{\mathbf{p}} - \Sigma(\omega, \mathbf{p})$.`,
        example: S`Poles of $G$ give quasiparticle energies; the imaginary part of self-energy $\Sigma$ gives their decay rate.`,
        contrast: 'Bare propagators ignore interactions; dressed propagators sum repeated scattering via Dyson’s equation.'
      },
      {
        term: 'Quasiparticle',
        aliases: ['quasiparticles'],
        find: ['fermi liquid'],
        plain: 'A particle plus the surrounding cloud of pushed neighbors acting together like one slightly heavier, weakly interacting particle.',
        formal: S`Carries effective mass $m^*$ and finite lifetime $\tau \propto T^{-2}$ near the Fermi surface.`,
        example: S`Electrons in metals act almost free even with strong Coulomb repulsion thanks to screening.`,
        contrast: 'Real bare particles live in vacuum; quasiparticles emerge inside an interacting medium.'
      },
      {
        term: 'Renormalization',
        aliases: [],
        find: ['running coupling', 'renormalization group'],
        plain: 'Absorbing unobservable short-distance fluctuations into redefined measurable parameters like mass and charge that shift with energy scale.',
        formal: S`Physical observables stay independent of the high-momentum cutoff $\Lambda$, governing running coupling $g(\mu)$.`,
        example: S`QED electric charge appears slightly stronger at closer probing distances because vacuum polarization screens it farther out.`,
        contrast: 'Raw perturbative infinities signal missing scale dependence rather than failure of physics.'
      },
      {
        term: 'Dirac Equation',
        aliases: [],
        find: ['spinor', 'antiparticle'],
        plain: 'The relativistic first-order quantum wave equation uniting special relativity with intrinsic spin-1/2.',
        formal: S`$(i\gamma^\mu\partial_\mu - m)\psi = 0$ in natural units ($\hbar = c = 1$).`,
        example: S`Automatically predicts the electron magnetic moment ($g = 2$) and the existence of positrons.`,
        contrast: 'Klein-Gordon describes spin-0 scalars; Dirac describes spin-1/2 fermions.'
      },
      {
        term: 'Spontaneous Symmetry Breaking',
        aliases: [],
        find: ['goldstone boson', 'order parameter'],
        plain: 'The exact equations treat every direction identically, yet the lowest-energy state picks one specific direction.',
        formal: S`A nonzero expectation value $\langle \phi \rangle \neq 0$ breaks a continuous symmetry of the Hamiltonian.`,
        example: S`Below the Curie point, an iron magnet aligns its spins along one chosen axis even though the underlying interaction is rotationally symmetric.`,
        contrast: 'Explicit breaking puts asymmetry straight into the Hamiltonian; spontaneous breaking hides it in the ground state.'
      },
      {
        term: 'Feynman Diagram',
        aliases: ['feynman diagrams'],
        find: ['loop expansion', 'vertex'],
        plain: 'A visual bookkeeping shorthand mapping particle scattering pathways directly into terms of a perturbation integral.',
        formal: S`Lines represent propagators, junctions carry coupling constants, and closed loops integrate over unconstrained internal momenta.`,
        example: S`Tree-level Compton scattering draws two diagrams; adding one loop tracks virtual electron-positron pairs.`,
        contrast: 'Pictures represent mathematical amplitudes rather than literal classical billiard trajectories.'
      },
      {
        term: 'Cooper Pair',
        aliases: ['cooper pairs'],
        find: ['superconductivity', 'bcs gap'],
        plain: 'Two electrons near the Fermi surface weakly bound through lattice vibrations into a composite boson that flows with zero resistance.',
        formal: S`Condensation opens an energy gap $\Delta$ around the Fermi energy blocking weak scattering.`,
        example: S`Expels magnetic fields from the bulk interior (Meissner effect).`,
        contrast: 'Lone electrons obey Pauli exclusion; paired electrons condense coherently.'
      }
    ],

    'landau-gravity': [
      {
        term: 'Covariant (general relativity)',
        aliases: ['covariant', 'general covariance'],
        find: ['covariant derivative'],
        plain: 'Laws written using spacetime curvature tools so they hold in every coordinate chart, including accelerating and curved frames.',
        formal: S`$\nabla_\mu V^\nu = \partial_\mu V^\nu + \Gamma^\nu_{\mu\lambda} V^\lambda$.`,
        example: S`Replacing ordinary $\partial_\mu$ with covariant $\nabla_\mu$ turns flat-space conservation into curved-space physics.`,
        contrast: S`Christoffel symbols $\Gamma^\nu_{\mu\lambda}$ vanish locally in free fall, so they fail to be tensors.`
      },
      {
        term: 'Metric Tensor',
        aliases: ['spacetime metric'],
        find: ['line element'],
        plain: 'The rule encoding real physical distances and clock tick rates from arbitrary coordinate labels.',
        formal: S`$ds^2 = g_{\mu\nu}(x)\,dx^\mu dx^\nu$, with inverse $g^{\mu\lambda} g_{\lambda\nu} = \delta^\mu_\nu$.`,
        example: S`Schwarzschild metric scales $dt^2$ by $(1 - r_s/r)$, slowing clocks near a massive body.`,
        contrast: 'Coordinates label events; the metric turns coordinate gaps into physical lengths.'
      },
      {
        term: 'Geodesic',
        aliases: ['geodesics'],
        find: ['free-fall path'],
        plain: 'The straightest possible curve through curved spacetime, traced automatically by any freely falling object.',
        formal: S`$\frac{d^2 x^\mu}{ds^2} + \Gamma^\mu_{\alpha\beta}\frac{dx^\alpha}{ds}\frac{dx^\beta}{ds} = 0$.`,
        example: S`Earth orbits the Sun by following a spacetime geodesic with zero local gravitational force felt inside free fall.`,
        contrast: 'Standing on the ground accelerates you upward off a geodesic.'
      },
      {
        term: 'Equivalence Principle',
        aliases: [],
        find: ['local inertial frame'],
        plain: 'Inside a tiny windowless room, uniform acceleration feels completely indistinguishable from uniform gravity.',
        formal: S`At any single spacetime point, coordinates exist where $g_{\mu\nu} = \eta_{\mu\nu}$ and $\Gamma^\mu_{\alpha\beta} = 0$.`,
        example: S`Astronauts float in orbit even though Earth’s gravity still pulls strongly at orbital altitude.`,
        contrast: 'Tidal stretching (nonzero Riemann curvature) reveals real gravity across extended rooms.'
      },
      {
        term: 'Riemann Curvature Tensor',
        aliases: ['curvature tensor'],
        find: ['parallel transport'],
        plain: 'Measures how much a vector tilts after sliding it around a tiny closed loop, providing the unmistakable signature of genuine curvature.',
        formal: S`$[\nabla_\mu, \nabla_\nu] V^\rho = R^\rho{}_{\sigma\mu\nu} V^\sigma$.`,
        example: S`Vanishes identically in flat Minkowski space regardless of how curvy your chosen coordinate grid looks.`,
        contrast: 'Nonzero Christoffel symbols occur even in polar coordinates; nonzero Riemann proves true curvature.'
      },
      {
        term: 'Einstein Field Equations',
        aliases: ['einstein equations'],
        find: ['einstein tensor'],
        plain: 'Matter and energy curve spacetime geometry; that curved geometry directs how matter and light move next.',
        formal: S`$R_{\mu\nu} - \frac{1}{2}g_{\mu\nu}R = \frac{8\pi G}{c^4} T_{\mu\nu}$.`,
        example: S`Contracted Bianchi identity $\nabla^\mu G_{\mu\nu} = 0$ automatically enforces local energy-momentum conservation.`,
        contrast: 'Newton’s single Poisson equation recovers in the weak-field slow-motion limit.'
      },
      {
        term: 'Event Horizon',
        aliases: [],
        find: ['schwarzschild radius'],
        plain: 'A one-way causal boundary in spacetime beyond which every forward-in-time path points strictly inward.',
        formal: S`For a non-rotating mass $M$, $r_s = \frac{2GM}{c^2}$.`,
        example: S`The coordinate blow-up at $r = r_s$ in Schwarzschild coordinates disappears in infalling coordinates; $r = 0$ is the true curvature singularity.`,
        contrast: 'Light cones tilt inward so strongly inside $r_s$ that no signal escapes back out.'
      },
      {
        term: 'Gravitational Wave',
        aliases: ['gravitational waves'],
        find: ['quadrupole radiation'],
        plain: 'A traveling ripple in spacetime geometry stretching one transverse direction while squeezing the perpendicular direction at light speed.',
        formal: S`Linearized metric perturbation $h_{\mu\nu}$ in TT gauge obeys $\Box h_{\mu\nu} = 0$.`,
        example: S`Leading emission arises from accelerating mass quadrupole moments rather than dipole charge motion.`,
        contrast: S`Two polarizations ($+$ and $\times$) sit rotated $45^\circ$ apart rather than $90^\circ$ like light.`
      }
    ],

    'landau-analytical-mechanics': [
      {
        term: 'Hamiltonian',
        aliases: ['hamilton function'],
        find: ['canonical equations', 'hamilton equations'],
        plain: 'Total energy written using positions and momenta instead of velocities, producing symmetric first-order evolution equations.',
        formal: S`$H(q, p, t) = \sum p_i \dot{q}_i - L$; $\dot{q}_i = \frac{\partial H}{\partial p_i}$, $\dot{p}_i = -\frac{\partial H}{\partial q_i}$.`,
        example: S`For a harmonic oscillator, $H = \frac{p^2}{2m} + \frac{1}{2}kx^2$ traces ellipses in phase space.`,
        contrast: 'Lagrangian writes $s$ second-order ODEs; Hamiltonian writes $2s$ first-order ODEs.'
      },
      {
        term: 'Phase Space',
        aliases: [],
        find: ['canonical coordinates'],
        plain: 'The combined space pairing every position coordinate with its matching momentum so one single point specifies the full mechanical future.',
        formal: S`Coordinates $(q_1, \dots, q_s, p_1, \dots, p_s)$ of dimension $2s$.`,
        example: S`Trajectories of autonomous systems never cross each other in phase space.`,
        contrast: 'Configuration space holds only positions $q$, requiring velocities to know the next step.'
      },
      {
        term: 'Liouville Theorem',
        aliases: ["liouville's theorem"],
        find: ['phase volume conservation'],
        plain: 'A swarm of nearby systems may stretch thin into filaments over time, yet its total volume inside phase space stays strictly constant.',
        formal: S`$\frac{d}{dt}\int dq\,dp = 0$, giving $\frac{\partial \rho}{\partial t} + \{\rho, H\} = 0$.`,
        example: S`Justifies treating equal phase-space volumes as equally probable in statistical mechanics.`,
        contrast: 'Dissipative friction shrinks phase-space volume toward attractors.'
      },
      {
        term: 'Poisson Bracket',
        aliases: ['poisson brackets'],
        find: ['canonical bracket'],
        plain: 'Tests how fast any observable changes along a trajectory and encodes symmetries without picking a single coordinate frame.',
        formal: S`$\{f, g\} = \sum_i \left(\frac{\partial f}{\partial q_i}\frac{\partial g}{\partial p_i} - \frac{\partial f}{\partial p_i}\frac{\partial g}{\partial q_i}\right)$; $\dot{f} = \{f, H\} + \frac{\partial f}{\partial t}$.`,
        example: S`$\{f, H\} = 0$ immediately marks $f$ as a conserved quantity; $\{q_i, p_j\} = \delta_{ij}$.`,
        contrast: S`Direct classical ancestor of the quantum commutator via $\{f, g\} \to \frac{1}{i\hbar}[\hat{f}, \hat{g}]$.`
      },
      {
        term: 'Canonical Transformation',
        aliases: ['canonical transformations'],
        find: ['generating function'],
        plain: 'A clever relabeling of phase-space variables that preserves the exact symmetric form of Hamilton’s equations.',
        formal: S`New variables $(Q, P)$ satisfy $\{Q_i, P_j\}_{q,p} = \delta_{ij}$ and $\{Q_i, Q_j\}_{q,p} = \{P_i, P_j\}_{q,p} = 0$.`,
        example: S`Action-angle variables flatten periodic orbits into straight constant-speed drift.`,
        contrast: 'Arbitrary coordinate changes mix $q$ and $p$ and break Hamilton’s structure unless canonical.'
      },
      {
        term: 'Adiabatic invariant (slow change)',
        aliases: ['adiabatic invariant'],
        find: ['adiabatic'],
        plain: 'When a system parameter shifts far slower than one oscillation cycle, the enclosed phase-space loop area remains nearly constant.',
        formal: S`$I = \frac{1}{2\pi}\oint p\,dq \approx \text{const}$ as parameter $\lambda(t)$ varies slowly.`,
        example: S`Slowly shortening a pendulum string raises its energy $E$ while keeping $E/\omega$ unchanged.`,
        contrast: 'A sudden change need not preserve the action, and it can add or remove energy.'
      },
      {
        term: 'Hamilton-Jacobi Equation',
        aliases: [],
        find: ['abbreviated action'],
        plain: 'Converts particle mechanics into a wave-front PDE whose surfaces of constant action run orthogonal to trajectories.',
        formal: S`$\frac{\partial S}{\partial t} + H\left(q, \frac{\partial S}{\partial q}, t\right) = 0$.`,
        example: S`Separates variables cleanly for Kepler orbits and bridges directly to the Schrödinger wave equation.`,
        contrast: 'Replaces solving trajectory ODEs with finding one scalar action function $S$.'
      },
      {
        term: 'Scattering Cross-Section',
        aliases: [],
        find: ['differential cross-section'],
        plain: 'The effective target area a scatterer presents to an incoming beam for deflecting particles into a chosen angular direction.',
        formal: S`$d\sigma = \frac{dN_{\text{scattered}}}{n_{\text{flux}}} = \left|\frac{b}{\sin\theta}\frac{db}{d\theta}\right|\,d\Omega$.`,
        example: S`Rutherford scattering gives $d\sigma/d\Omega \propto \sin^{-4}(\theta/2)$, proving atoms contain dense tiny nuclei.`,
        contrast: S`A rainbow singularity happens where $d\theta/db = 0$, piling trajectories onto one bright angle.`
      }
    ],

    'landau-quantum-methods': [
      {
        term: 'Perturbation Theory',
        aliases: [],
        find: ['rayleigh-schrodinger'],
        plain: 'Approximates a slightly shifted quantum system by expanding energies and states in powers of a small correction term.',
        formal: S`$E_n^{(1)} = \langle n^{(0)}|V|n^{(0)}\rangle$; $E_n^{(2)} = \sum_{m \neq n} \frac{|\langle m^{(0)}|V|n^{(0)}\rangle|^2}{E_n^{(0)} - E_m^{(0)}}$.`,
        example: S`Second-order energy shift of the ground state is always strictly negative or zero.`,
        contrast: 'Breaks down whenever energy denominators vanish without diagonalizing the degenerate subspace first.'
      },
      {
        term: 'Degenerate',
        aliases: ['degeneracy'],
        find: ['degenerate perturbation theory', 'secular equation'],
        plain: 'Multiple states sharing one unperturbed energy require picking the right aligned mixtures before computing first-order splits.',
        formal: S`Diagonalize the submatrix $V_{ab} = \langle a|V|b\rangle$ inside the degenerate block via $\det(V_{ab} - E^{(1)}\delta_{ab}) = 0$.`,
        example: S`The linear Stark effect mixes $2s$ and $2p_z$ orbitals of hydrogen to split $n = 2$ symmetrically.`,
        contrast: 'Using non-degenerate formulas causes division by zero.'
      },
      {
        term: 'Variational Principle',
        aliases: [],
        find: ['rayleigh-ritz'],
        plain: 'Any guessed normalized wavefunction gives an average energy guaranteed to sit at or above the true ground-state energy.',
        formal: S`$E[\psi] = \frac{\langle \psi|\hat{H}|\psi\rangle}{\langle \psi|\psi\rangle} \ge E_0$.`,
        example: S`Lowering the trial energy by tuning parameters steers the guess closer to the exact ground state.`,
        contrast: 'Upper-bound errors shrink quadratically in wavefunction mismatch.'
      },
      {
        term: 'WKB Approximation',
        aliases: ['quasiclassical approximation'],
        find: ['bohr-sommerfeld'],
        plain: 'Fits slowly varying quantum waves across smooth potentials, turning classical turning points into quantization rules.',
        formal: S`$\oint p(x)\,dx = 2\pi\hbar\left(n + \frac{1}{2}\right)$ for a smooth single well.`,
        example: S`Valid when the de Broglie wavelength shifts little over one wavelength ($|\lambda'| \ll 1$).`,
        contrast: 'Breaks right at turning points where $p(x) = 0$; Airy matching connects both sides.'
      },
      {
        term: 'Fermi’s Golden Rule',
        aliases: ["fermi's golden rule"],
        find: ['transition rate'],
        plain: 'Calculates the constant jump rate from one state into a dense continuum driven by a weak oscillating push.',
        formal: S`$w_{i \to f} = \frac{2\pi}{\hbar}|\langle f|V|i\rangle|^2 \rho(E_f)$.`,
        example: S`Describes spontaneous photon emission rates and ionization probabilities over intermediate times.`,
        contrast: 'Discrete isolated two-level systems undergo coherent Rabi oscillations instead of steady decay.'
      },
      {
        term: 'Born Approximation',
        aliases: [],
        find: ['scattering amplitude'],
        plain: 'Treats a weak scattering potential as deflecting the incoming plane wave only once.',
        formal: S`$f(\mathbf{q}) = -\frac{m}{2\pi\hbar^2}\int V(\mathbf{r})e^{-i\mathbf{q}\cdot\mathbf{r}}\,d^3r$, where $\mathbf{q} = \mathbf{k}' - \mathbf{k}$.`,
        example: S`Fast electrons scatter according to the direct Fourier transform of the target potential.`,
        contrast: 'Fails for strong slow potentials where multiple bounces occur.'
      },
      {
        term: 'Partial Wave Expansion',
        aliases: [],
        find: ['phase shift'],
        plain: S`Splits a spherically symmetric scattering wave into separate angular momentum channels labeled by $l = 0, 1, 2, \dots$.`,
        formal: S`$f(\theta) = \frac{1}{2ik}\sum_{l=0}^{\infty}(2l + 1)(e^{2i\delta_l} - 1)P_l(\cos\theta)$.`,
        example: S`At very low energy, only the isotropic $s$-wave ($l = 0$) survives.`,
        contrast: 'Born excels at high energy; partial waves excel at low energy.'
      },
      {
        term: 'Optical Theorem',
        aliases: [],
        find: ['unitarity bound'],
        plain: 'Total particles deflected in every direction leave a matching shadow directly behind the target in the forward beam.',
        formal: S`$\sigma_{\text{tot}} = \frac{4\pi}{k}\operatorname{Im} f(0)$.`,
        example: S`Conservation of probability strictly forces a nonzero imaginary forward amplitude whenever scattering occurs.`,
        contrast: 'Applies equally to elastic and inelastic total cross-sections.'
      }
    ],

    'landau-advanced-kinetics': [
      {
        term: 'Linear Response',
        aliases: [],
        find: ['kubo formula', 'susceptibility'],
        plain: 'A tiny external nudge produces a proportional response governed entirely by spontaneous equilibrium fluctuations.',
        formal: S`$\langle \delta A(t)\rangle = \int_{-\infty}^{t} \chi_{AB}(t - t') f_B(t')\,dt'$.`,
        example: S`Electrical conductivity follows directly from equilibrium current-current correlations inside an unperturbed wire.`,
        contrast: 'Breaks down under strong fields that drive systems far from equilibrium.'
      },
      {
        term: 'Fluctuation-Dissipation Theorem',
        aliases: ['fdt'],
        find: ['nyquist noise'],
        plain: 'The exact same microscopic friction that damps out motion also drives random thermal jitter around equilibrium.',
        formal: S`In the classical limit, spectral noise satisfies $S_{xx}(\omega) = \frac{2k_B T}{\omega}\operatorname{Im}\chi(\omega)$.`,
        example: S`Thermal voltage noise across a resistor equals $4k_B T R\,\Delta f$ (Johnson-Nyquist formula).`,
        contrast: 'High dissipation implies larger spontaneous thermal noise at fixed temperature.'
      },
      {
        term: 'Onsager Reciprocity',
        aliases: ['onsager relations'],
        plain: 'Time-reversal symmetry forces cross-coupling transport coefficients to match each other identically.',
        formal: S`$L_{ik}(\mathbf{B}) = L_{ki}(-\mathbf{B})$ for conjugate thermodynamic fluxes and forces.`,
        example: S`Thermoelectric Peltier cooling and Seebeck voltage generation lock together via one shared cross-coefficient.`,
        contrast: 'External magnetic fields flip sign under time reversal.'
      },
      {
        term: 'Fokker-Planck Equation',
        aliases: ['kolmogorov forward equation'],
        find: ['drift-diffusion'],
        plain: 'Tracks how a probability cloud spreads under systematic pulling drift plus random thermal kicks.',
        formal: S`$\frac{\partial P}{\partial t} = -\frac{\partial}{\partial x}(A P) + \frac{1}{2}\frac{\partial^2}{\partial x^2}(B P)$.`,
        example: S`Describes Brownian pollen grains suspended in water and velocity relaxation of heavy particles.`,
        contrast: 'Handles frequent tiny kicks; Boltzmann handles discrete large-angle collisions.'
      },
      {
        term: 'Landau Damping',
        aliases: [],
        find: ['collisionless damping'],
        plain: 'Plasma waves fade away even with zero collisions because particles moving slightly slower than the wave steal energy from it.',
        formal: S`Proportional to the velocity-distribution slope $\left.\frac{\partial f_0}{\partial v}\right|_{v = \omega/k}$ at the wave phase speed.`,
        example: S`Thermal Maxwellian plasmas always show negative slope, guaranteeing net energy absorption by resonant particles.`,
        contrast: S`An inverted population bump ($\partial f_0/\partial v > 0$) reverses sign into wave instability.`
      },
      {
        term: 'Debye Screening',
        aliases: ['debye shielding'],
        find: ['screening length'],
        plain: 'Mobile opposite charges swarm around any placed test charge, canceling its electric field beyond a short characteristic distance.',
        formal: S`$\phi(r) = \frac{q}{r}e^{-r/\lambda_D}$, with $\lambda_D = \sqrt{\frac{k_B T}{4\pi n e^2}}$.`,
        example: S`Turns long-range $1/r$ Coulomb tails into short-range Yukawa interactions inside plasmas and electrolytes.`,
        contrast: S`Higher temperature shakes the cloud looser, lengthening $\lambda_D$.`
      },
      {
        term: 'Correlation Function',
        aliases: ['correlation functions'],
        find: ['autocorrelation', 'wiener-khinchin'],
        plain: 'Measures how strongly a fluctuating quantity at one moment predicts its value a short time later.',
        formal: S`$C(\tau) = \langle x(t)x(t + \tau)\rangle$; its Fourier transform equals the power spectrum $S(\omega)$.`,
        example: S`White noise drops to zero for every nonzero lag $\tau$; slow relaxation decays as $e^{-|\tau|/\tau_c}$.`,
        contrast: 'Zero mean hides wild swings; correlation exposes memory timescales.'
      },
      {
        term: 'Stochastic Kinetic Relaxation',
        aliases: ['bgk approximation'],
        find: ['relaxation time'],
        plain: 'Models complex collision integrals roughly by nudging any skewed distribution exponentially back toward equilibrium.',
        formal: S`$\operatorname{St}[f] \approx -\frac{f - f_{\text{eq}}}{\tau}$.`,
        example: S`Immediately yields Drude conductivity $\sigma = n e^2 \tau / m$.`,
        contrast: 'Simple and intuitive, though careless use can miss exact momentum and energy conservation.'
      }
    ],

    'quant-stochastic': [
      {
        term: 'Arbitrage',
        aliases: ['arbitrage opportunity'],
        find: ['no-arbitrage', 'free lunch'],
        plain: 'A self-financing strategy that costs nothing today, never loses money, and has a positive chance of profit.',
        formal: S`Portfolio value $V_0 = 0$, $P(V_T \ge 0) = 1$, and $P(V_T > 0) > 0$.`,
        example: S`If stock ABC trades at 100 dollars on one exchange and 101 dollars on another simultaneously with zero fees, buying cheap and selling dear locks riskless profit.`,
        contrast: 'Statistical arbitrage carries nonzero loss risk; true arbitrage carries zero downside.'
      },
      {
        term: 'Martingale',
        aliases: ['martingales'],
        find: ['fair game', 'risk-neutral measure'],
        plain: 'A random process whose best forecast for any future value, given everything known today, is simply today’s value.',
        formal: S`$E[X_{t+1} \mid \mathcal{F}_t] = X_t$ with $E[|X_t|] < \infty$.`,
        example: S`Under the risk-neutral measure $\mathbb{Q}$, discounted asset prices $S_t / B_t$ evolve as martingales.`,
        contrast: 'A submartingale drifts upward on average; a supermartingale drifts downward.'
      },
      {
        term: 'Brownian Motion',
        aliases: ['wiener process'],
        plain: 'Continuous random wandering built from independent Gaussian steps whose variance grows linearly with elapsed time.',
        formal: S`$W_0 = 0$, continuous paths, independent increments $W_t - W_s \sim \mathcal{N}(0, t - s)$ for $t > s$.`,
        example: S`Paths are nowhere differentiable and satisfy quadratic variation $[W]_t = t$.`,
        contrast: S`Smooth calculus uses $dt$; Brownian motion scales steps like $\sqrt{dt}$.`
      },
      {
        term: 'Itô’s Lemma',
        aliases: ['ito formula', "ito's lemma"],
        find: ['quadratic variation'],
        plain: 'The chain rule for random Brownian paths, picking up an extra second-derivative drift term because $(dW)^2 = dt$.',
        formal: S`$df(t, X_t) = \left(f_t + \mu f_x + \frac{1}{2}\sigma^2 f_{xx}\right)dt + \sigma f_x\,dW_t$.`,
        example: S`Applied to $\ln S_t$ under geometric Brownian motion, it creates the famous $-\frac{1}{2}\sigma^2 dt$ volatility drag.`,
        contrast: 'Ordinary calculus drops $(dx)^2$; stochastic calculus keeps $(dW)^2 = dt$.'
      },
      {
        term: 'Risk-Neutral Pricing',
        aliases: ['risk-neutral valuation'],
        find: ['fundamental theorem of asset pricing'],
        plain: 'Prices derivatives by replacing real-world expected returns with the risk-free rate so discounted payoffs average to fair value.',
        formal: S`$V_0 = e^{-rT} E^{\mathbb{Q}}[V_T]$, unique when the market is complete.`,
        example: S`Black-Scholes prices a call option without ever needing the stock’s uncertain drift $\mu$.`,
        contrast: S`Real investors demand risk premia under $\mathbb{P}$; replication hedges risk away to price under $\mathbb{Q}$.`
      },
      {
        term: 'Girsanov Theorem',
        aliases: ["girsanov's theorem"],
        find: ['change of measure', 'radon-nikodym'],
        plain: 'Shifts the drift of a Brownian motion cleanly by reweighting path probabilities while keeping volatility completely untouched.',
        formal: S`Defining $\widetilde{W}_t = W_t + \int_0^t \theta_s\,ds$ produces a standard Brownian motion under $\mathbb{Q}$.`,
        example: S`Replaces real drift $\mu$ with risk-free rate $r$ using market price of risk $\theta = (\mu - r)/\sigma$.`,
        contrast: S`Changes probability weights (drift); cannot alter volatility $\sigma$ between equivalent measures.`
      },
      {
        term: 'Black-Scholes PDE',
        aliases: ['black-scholes equation'],
        find: ['delta hedging'],
        plain: 'Dynamic rebalancing between an option and its underlying stock wipes out local randomness, forcing the portfolio to earn the risk-free rate.',
        formal: S`$\frac{\partial V}{\partial t} + rS\frac{\partial V}{\partial S} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2} - rV = 0$.`,
        example: S`Delta $\Delta = \partial V/\partial S$ sets the exact share hedge ratio at every instant.`,
        contrast: S`Assumes continuous trading, constant $\sigma$, and zero transaction costs.`
      },
      {
        term: 'Convex Optimization',
        aliases: [],
        find: ['kkt conditions', 'efficient frontier'],
        plain: 'Minimizing a bowl-shaped objective over a convex constraint set guarantees every local minimum is the true global optimum.',
        formal: S`KKT conditions pair stationarity, feasibility, dual nonnegativity, and complementary slackness.`,
        example: S`Markowitz mean-variance portfolio sizing minimizes $\frac{1}{2}w^T\Sigma w$ subject to target return and budget constraints.`,
        contrast: 'Non-convex problems can trap solvers inside suboptimal valleys.'
      }
    ],

    'quant-ml-risk': [
      {
        term: 'Stationarity',
        aliases: ['stationary'],
        find: ['weak stationarity', 'unit root'],
        plain: 'Statistical habits like average level, spread, and lag correlation stay steady over time instead of drifting unpredictably.',
        formal: S`Covariance-stationary: constant $E[X_t]$, constant $\operatorname{Var}(X_t)$, and $\operatorname{Cov}(X_t, X_{t+h})$ depending only on lag $h$.`,
        example: S`Price levels usually wander non-stationarily; log returns $r_t = \ln(P_t/P_{t-1})$ behave much closer to stationary.`,
        contrast: 'Regressing two drifting non-stationary series produces illusory spurious correlations.'
      },
      {
        term: 'Heteroskedasticity',
        aliases: ['heteroscedasticity', 'heteroskedastic'],
        find: ['volatility clustering', 'garch'],
        plain: 'Market turbulence clusters in bursts, so error variance swings wide during crises and tight during calm stretches.',
        formal: S`$\sigma_t^2 = \omega + \alpha \varepsilon_{t-1}^2 + \beta \sigma_{t-1}^2$ in $\mathrm{GARCH}(1, 1)$.`,
        example: S`Daily stock returns show calm $0.5\%$ swings followed by weeks of $3\%$ swings.`,
        contrast: 'Standard constant-volatility models understate crisis tail risk.'
      },
      {
        term: 'Subadditivity',
        aliases: ['subadditive'],
        find: ['coherent risk measure', 'expected shortfall', 'cvar'],
        plain: 'Combining two distinct portfolios never creates strictly more measured risk than adding their standalone risks.',
        formal: S`$\rho(X + Y) \le \rho(X) + \rho(Y)$.`,
        example: S`Expected Shortfall (CVaR) satisfies subadditivity; Value-at-Risk (VaR) can violate it on skewed bond or option tails.`,
        contrast: 'Violating subadditivity penalizes diversification inside risk limits.'
      },
      {
        term: 'Embargo',
        aliases: ['embargo period'],
        find: ['purged cross-validation'],
        plain: 'A deliberate gap buffer dropped right after each test window so overlapping labels or slow serial correlation cannot leak future clues into training.',
        formal: S`Remove training observations overlapping test label spans (purge) plus trailing buffer $\Delta t$ (embargo).`,
        example: S`With $20$-day forward return labels, standard random k-fold leaks future prices directly across train/test splits.`,
        contrast: 'Purging removes direct label overlap; embargo blocks indirect serial-correlation leakage.'
      },
      {
        term: 'Look-Ahead Bias',
        aliases: ['lookahead bias'],
        find: ['data leakage', 'survivorship bias'],
        plain: 'Accidentally feeding information into a historical decision that was unavailable at that exact moment in real time.',
        formal: S`Every feature $X_t$ and scaler fit must remain $\mathcal{F}_t$-measurable.`,
        example: S`Z-scoring returns with the full-decade mean and variance leaks future crashes into early backtest trades.`,
        contrast: 'Walk-forward expanding windows fit parameters strictly on past data.'
      },
      {
        term: 'Sharpe Ratio',
        aliases: [],
        find: ['deflated sharpe', 'information ratio'],
        plain: 'Measures excess return earned per unit of return volatility, rewarding steady gains over wild swings.',
        formal: S`$\mathrm{SR} = \frac{E[R_p - R_f]}{\sigma(R_p - R_f)}$ (annualized by $\sqrt{252}$ for daily IID returns).`,
        example: S`An annualized return of $10\%$ above cash with $10\%$ volatility yields $\mathrm{SR} = 1.0$.`,
        contrast: 'Testing $1000$ strategies inflates the best backtest Sharpe even when every strategy holds zero true edge.'
      },
      {
        term: 'Kelly Criterion',
        aliases: [],
        find: ['fractional kelly'],
        plain: 'Sizes bets to maximize long-run compounding growth rate, balancing payoff odds against bankruptcy drawdown.',
        formal: S`For continuous Gaussian excess return $\mu$ and variance $\sigma^2$, $f^* = \mu / \sigma^2$.`,
        example: S`Practitioners routinely bet half-Kelly ($0.5 f^*$) because parameter estimation errors make full-Kelly volatile.`,
        contrast: 'Overbetting past $2 f^*$ drives long-run expected compounding growth negative.'
      },
      {
        term: 'Adverse Selection',
        aliases: [],
        find: ['market impact', 'bid-ask spread'],
        plain: 'The risk that a posted limit order fills primarily right when better-informed traders know the price is about to move against you.',
        formal: S`Expected execution cost combines half-spread, temporary impact, and permanent information impact.`,
        example: S`Buying aggressively moves price upward mid-execution, eroding paper backtest alpha.`,
        contrast: 'Naive midpoint backtests assume free fills with zero adverse selection.'
      }
    ]
  };

  // Core cross-module terms that enhanceContainer links across lessons regardless of active module.
  const BRIDGE_TERMS = [
    'injective', 'surjective', 'bijective', 'monotonic', 'domain', 'codomain',
    'equivalence relation', 'contrapositive', 'commutative', 'orthogonal',
    'stationarity', 'arbitrage', 'covariant', 'adiabatic', 'isotropic',
    'degenerate', 'holomorphic'
  ];

  const SKIP_TAGS = new Set([
    'SVG', 'SCRIPT', 'STYLE', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A',
    'CODE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SUMMARY', 'DT'
  ]);

  const SKIP_CLASSES = [
    'katex', 'glossary-term', 'option-btn', 'exercise-header', 'sb-step-btn',
    'match-item', 'sidebar', 'content-header', 'module-glossary-section'
  ];

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function escHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escJsArg(value) {
    return String(value == null ? '' : value)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/</g, '\\x3c')
      .replace(/>/g, '\\x3e')
      .replace(/"/g, '&quot;');
  }

  function escRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function cloneEntry(entry) {
    return {
      term: entry.term,
      aliases: Array.isArray(entry.aliases) ? entry.aliases.slice() : [],
      ...(Array.isArray(entry.find) && entry.find.length ? { find: entry.find.slice() } : {}),
      plain: entry.plain || '',
      ...(entry.formal ? { formal: entry.formal } : {}),
      ...(entry.example ? { example: entry.example } : {}),
      ...(entry.contrast ? { contrast: entry.contrast } : {}),
      ...(entry.symbol ? { symbol: entry.symbol } : {}),
      ...(entry.say ? { say: entry.say } : {})
    };
  }

  function isText(value) {
    return typeof value === 'string' && value.trim().length > 0;
  }

  // Appends valid entries to a known module and returns how many were added.
  // An entry whose name is already taken is skipped; taken aliases are dropped.
  function extend(moduleId, entries) {
    if (!Object.prototype.hasOwnProperty.call(DATA, moduleId) || !Array.isArray(entries)) return 0;
    const list = DATA[moduleId];
    const names = new Set();
    for (const entry of list) {
      names.add(slugify(entry.term));
      for (const alias of entry.aliases || []) names.add(slugify(alias));
    }
    let added = 0;
    for (const entry of entries) {
      if (!entry || !isText(entry.term) || !isText(entry.plain)) continue;
      const optional = ['formal', 'example', 'contrast', 'symbol', 'say'];
      if (optional.some(field => entry[field] != null && typeof entry[field] !== 'string')) continue;
      if (['aliases', 'find'].some(field => entry[field] != null && !(Array.isArray(entry[field]) && entry[field].every(isText)))) continue;
      const slug = slugify(entry.term);
      if (!slug || names.has(slug)) continue;
      names.add(slug);
      const aliases = (entry.aliases || []).filter(alias => {
        const name = slugify(alias);
        if (name === slug) return true;
        if (names.has(name)) return false;
        names.add(name);
        return true;
      });
      list.push(cloneEntry({ ...entry, aliases }));
      added++;
    }
    return added;
  }

  function makeKey(moduleId, term) {
    return `${moduleId}::${slugify(term)}`;
  }

  function getForModule(moduleId) {
    const list = DATA[moduleId];
    return Array.isArray(list) ? list.map(cloneEntry) : [];
  }

  function getModuleTitleMap(modules) {
    const map = new Map();
    if (Array.isArray(modules)) {
      for (const mod of modules) {
        if (mod && mod.id) map.set(mod.id, mod.title || mod.id);
      }
    }
    return map;
  }

  function getAllEntries(modules) {
    const titleMap = getModuleTitleMap(modules);
    const out = [];
    for (const [moduleId, entries] of Object.entries(DATA)) {
      const moduleTitle = titleMap.get(moduleId) || moduleId;
      for (const entry of entries) {
        out.push({
          ...cloneEntry(entry),
          moduleId,
          moduleTitle,
          key: makeKey(moduleId, entry.term)
        });
      }
    }
    out.sort((a, b) => a.term.localeCompare(b.term) || a.moduleId.localeCompare(b.moduleId));
    return out;
  }

  function search(query, moduleId = 'all', modules = []) {
    const q = String(query == null ? '' : query).trim().toLowerCase();
    const filterMod = moduleId && moduleId !== 'all' ? String(moduleId) : 'all';
    const all = getAllEntries(modules);
    return all.filter(entry => {
      if (filterMod !== 'all' && entry.moduleId !== filterMod) return false;
      if (!q) return true;
      const haystack = [
        entry.term,
        ...(entry.aliases || []),
        ...(entry.find || []),
        entry.plain,
        entry.formal || '',
        entry.example || '',
        entry.contrast || '',
        entry.symbol || '',
        entry.say || ''
      ].join(' ').toLowerCase();
      return haystack.includes(q);
    });
  }

  // Resolves a key, a term, an alias, then a search word. `namesOnly` leaves out search words.
  function findEntry(keyOrTerm, preferredModuleId, namesOnly = false) {
    if (!keyOrTerm) return null;
    const raw = String(keyOrTerm).trim();
    if (!raw) return null;

    if (raw.includes('::')) {
      const sep = raw.indexOf('::');
      const modId = raw.slice(0, sep);
      const slug = raw.slice(sep + 2).toLowerCase();
      const list = DATA[modId];
      if (Array.isArray(list)) {
        const hit = list.find(e => slugify(e.term) === slug);
        if (hit) {
          return {
            ...cloneEntry(hit),
            moduleId: modId,
            key: makeKey(modId, hit.term)
          };
        }
      }
      return null;
    }

    const q = raw.toLowerCase();
    const moduleOrder = Object.keys(DATA);
    if (preferredModuleId && DATA[preferredModuleId]) {
      const idx = moduleOrder.indexOf(preferredModuleId);
      if (idx > 0) {
        moduleOrder.splice(idx, 1);
        moduleOrder.unshift(preferredModuleId);
      }
    }

    // Pass 1: exact term match
    for (const modId of moduleOrder) {
      const hit = DATA[modId].find(e => e.term.toLowerCase() === q);
      if (hit) {
        return { ...cloneEntry(hit), moduleId: modId, key: makeKey(modId, hit.term) };
      }
    }
    // Pass 2: exact alias match
    for (const modId of moduleOrder) {
      const hit = DATA[modId].find(e =>
        Array.isArray(e.aliases) && e.aliases.some(a => a.toLowerCase() === q)
      );
      if (hit) {
        return { ...cloneEntry(hit), moduleId: modId, key: makeKey(modId, hit.term) };
      }
    }
    if (namesOnly) return null;
    // Pass 3: related words that search matches but that do not name the entry
    for (const modId of moduleOrder) {
      const hit = DATA[modId].find(e =>
        Array.isArray(e.find) && e.find.some(word => word.toLowerCase() === q)
      );
      if (hit) {
        return { ...cloneEntry(hit), moduleId: modId, key: makeKey(modId, hit.term) };
      }
    }
    return null;
  }

  function renderEntryBody(entry) {
    const parts = [];
    parts.push(`<p class="glossary-plain">${escHtml(entry.plain)}</p>`);
    if (entry.symbol || entry.say) {
      // The formal class keeps this line inside the engine's math rendering pass.
      const symbol = entry.symbol ? `$${escHtml(entry.symbol)}$` : '';
      const say = entry.say ? `${symbol ? ' ' : ''}(read: ${escHtml(entry.say)})` : '';
      parts.push(`<p class="glossary-formal glossary-notation"><strong>Notation:</strong> ${symbol}${say}</p>`);
    }
    if (entry.formal) {
      parts.push(`<p class="glossary-formal"><strong>Formal:</strong> ${escHtml(entry.formal)}</p>`);
    }
    if (entry.example) {
      parts.push(`<p class="glossary-example"><strong>Example:</strong> ${escHtml(entry.example)}</p>`);
    }
    if (entry.contrast) {
      parts.push(`<p class="glossary-contrast"><strong>Contrast:</strong> ${escHtml(entry.contrast)}</p>`);
    }
    return parts.join('');
  }

  function renderModuleGlossary(moduleId, moduleTitle) {
    const entries = getForModule(moduleId);
    if (!entries.length) return '';
    const title = moduleTitle || moduleId;
    const cards = entries.map(entry => {
      const key = makeKey(moduleId, entry.term);
      return `<article class="glossary-card" data-glossary-key="${escHtml(key)}">
        <h4 class="glossary-card-term">${escHtml(entry.term)}</h4>
        ${renderEntryBody(entry)}
      </article>`;
    }).join('');
    return `<details class="phase-section module-glossary-section" id="lesson-glossary">
      <summary class="glossary-summary">Module Glossary: ${escHtml(title)} (${entries.length} terms)</summary>
      <div class="glossary-grid">${cards}</div>
    </details>`;
  }

  function hasSkipClass(el) {
    if (!el) return false;
    if (el.classList && typeof el.classList.contains === 'function') {
      for (const cls of SKIP_CLASSES) {
        if (el.classList.contains(cls)) return true;
      }
    }
    if (typeof el.className === 'string' && el.className) {
      const names = el.className.split(/\s+/);
      for (const cls of SKIP_CLASSES) {
        if (names.includes(cls)) return true;
      }
    }
    return false;
  }

  function shouldSkipElement(el) {
    if (!el) return true;
    const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
    if (tag && SKIP_TAGS.has(tag)) return true;
    return hasSkipClass(el);
  }

  /* Everyday words that search should find, although a link on each use in prose would mislead. */
  const SEARCH_ONLY = new Set(['onto']);

  function buildTermPatterns(moduleId) {
    const entries = [];
    const seenCanonical = new Set();

    // 1. Module entries first
    if (moduleId && DATA[moduleId]) {
      for (const entry of DATA[moduleId]) {
        const key = makeKey(moduleId, entry.term);
        const canonical = entry.term.toLowerCase();
        seenCanonical.add(canonical);
        entries.push({ key, canonical, phrase: entry.term });
        if (Array.isArray(entry.aliases)) {
          for (const alias of entry.aliases) {
            if (alias && alias.trim().length >= 3 && !SEARCH_ONLY.has(alias.trim().toLowerCase())) {
              entries.push({ key, canonical, phrase: alias.trim() });
            }
          }
        }
      }
    }

    // 2. Cross-module bridge terms
    for (const bridge of BRIDGE_TERMS) {
      const resolved = findEntry(bridge, moduleId, true);
      if (!resolved) continue;
      const canonical = resolved.term.toLowerCase();
      if (!seenCanonical.has(canonical)) {
        seenCanonical.add(canonical);
        entries.push({ key: resolved.key, canonical, phrase: resolved.term });
      }
      if (bridge.toLowerCase() !== canonical) {
        entries.push({ key: resolved.key, canonical, phrase: bridge });
      }
    }

    // Deduplicate phrases preferring first (module-local) binding, sort longest first.
    const byPhrase = new Map();
    for (const item of entries) {
      const lower = item.phrase.toLowerCase();
      if (!byPhrase.has(lower)) byPhrase.set(lower, item);
    }
    return Array.from(byPhrase.values()).sort((a, b) => b.phrase.length - a.phrase.length);
  }

  function isWordBoundaryChar(ch) {
    if (!ch) return false;
    return /[A-Za-z0-9-]/.test(ch);
  }

  function collectTextNodes(node, out) {
    if (!node || !node.childNodes) return;
    // Snapshot childNodes because replacement mutates live lists in browsers.
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (!child) continue;
      if (child.nodeType === 3) {
        out.push(child);
      } else if (child.nodeType === 1) {
        if (!shouldSkipElement(child)) {
          collectTextNodes(child, out);
        }
      }
    }
  }

  function enhanceContainer(containerEl, moduleId) {
    if (!containerEl || typeof document === 'undefined' || !document) return 0;
    if (shouldSkipElement(containerEl)) return 0;
    if (typeof document.createElement !== 'function' || typeof document.createTextNode !== 'function') {
      return 0;
    }

    const patterns = buildTermPatterns(moduleId);
    if (!patterns.length) return 0;

    const regex = new RegExp(
      `(${patterns.map(p => escRegex(p.phrase)).join('|')})`,
      'gi'
    );
    const phraseMap = new Map(patterns.map(p => [p.phrase.toLowerCase(), p]));
    const wrappedCanonicals = new Set();
    const textNodes = [];
    collectTextNodes(containerEl, textNodes);

    let wrapCount = 0;
    for (const textNode of textNodes) {
      const text = textNode.nodeValue != null ? String(textNode.nodeValue) : (textNode.textContent || '');
      if (!text || !text.trim()) continue;
      const parent = textNode.parentNode;
      if (!parent || typeof parent.replaceChild !== 'function') continue;

      regex.lastIndex = 0;
      const matches = [];
      let m;
      while ((m = regex.exec(text)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        const prev = start > 0 ? text[start - 1] : '';
        const next = end < text.length ? text[end] : '';
        if (isWordBoundaryChar(prev) || isWordBoundaryChar(next)) continue;

        const info = phraseMap.get(m[0].toLowerCase());
        if (!info || wrappedCanonicals.has(info.canonical)) continue;
        wrappedCanonicals.add(info.canonical);
        matches.push({ start, end, matched: m[0], key: info.key });
      }

      if (!matches.length) continue;

      const frag = typeof document.createDocumentFragment === 'function'
        ? document.createDocumentFragment()
        : null;
      const append = node => {
        if (frag) frag.appendChild(node);
        else parent.insertBefore(node, textNode);
      };

      let cursor = 0;
      for (const hit of matches) {
        if (hit.start > cursor) {
          append(document.createTextNode(text.slice(cursor, hit.start)));
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'glossary-term';
        if (typeof btn.setAttribute === 'function') {
          btn.setAttribute('type', 'button');
          btn.setAttribute('class', 'glossary-term');
          btn.setAttribute('data-glossary-key', hit.key);
          btn.setAttribute('onclick', `MathGlossary.openPopover(this, '${escJsArg(hit.key)}')`);
        }
        btn.textContent = hit.matched;
        append(btn);
        cursor = hit.end;
        wrapCount++;
      }
      if (cursor < text.length) {
        append(document.createTextNode(text.slice(cursor)));
      }
      if (frag) {
        parent.replaceChild(frag, textNode);
      } else if (typeof parent.removeChild === 'function') {
        parent.removeChild(textNode);
      }
    }
    return wrapCount;
  }

  let activeOutsideHandler = null;
  let activeEscapeHandler = null;

  function closePopover() {
    if (typeof document === 'undefined' || !document) return;
    const existing = typeof document.getElementById === 'function'
      ? document.getElementById('glossary-popover')
      : null;
    if (existing && existing.parentNode && typeof existing.parentNode.removeChild === 'function') {
      existing.parentNode.removeChild(existing);
    }
    if (activeOutsideHandler && typeof document.removeEventListener === 'function') {
      document.removeEventListener('click', activeOutsideHandler, true);
      activeOutsideHandler = null;
    }
    if (activeEscapeHandler && typeof document.removeEventListener === 'function') {
      document.removeEventListener('keydown', activeEscapeHandler);
      activeEscapeHandler = null;
    }
  }

  function openPopover(triggerEl, key) {
    if (typeof document === 'undefined' || !document || !document.body) return null;
    const entry = findEntry(key);
    if (!entry) return null;

    closePopover();

    const pop = document.createElement('div');
    pop.id = 'glossary-popover';
    pop.className = 'glossary-popover';
    if (typeof pop.setAttribute === 'function') {
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-modal', 'false');
      pop.setAttribute('aria-label', `${entry.term} definition`);
      pop.removeAttribute && pop.removeAttribute('data-math-rendered');
    }

    pop.innerHTML = `<div class="glossary-popover-header">
        <strong class="glossary-popover-title">${escHtml(entry.term)}</strong>
        <button type="button" class="glossary-popover-close" aria-label="Close definition" onclick="MathGlossary.closePopover()">&times;</button>
      </div>
      <div class="glossary-popover-body">
        ${renderEntryBody(entry)}
      </div>
      <div class="glossary-popover-footer">
        <button type="button" class="glossary-open-full-btn" onclick="MathGlossary.closePopover(); if (window.MathEngine && typeof window.MathEngine.showGlossary === 'function') window.MathEngine.showGlossary('${escJsArg(entry.moduleId)}')">Open full glossary</button>
      </div>`;

    document.body.appendChild(pop);

    if (triggerEl && typeof triggerEl.getBoundingClientRect === 'function' && pop.style) {
      const rect = triggerEl.getBoundingClientRect();
      const scrollX = (typeof window !== 'undefined' && window.scrollX) || 0;
      const scrollY = (typeof window !== 'undefined' && window.scrollY) || 0;
      const viewportW = (typeof window !== 'undefined' && window.innerWidth) || 1200;
      const maxLeft = Math.max(12, viewportW - 356);
      const top = rect.bottom + scrollY + 8;
      const left = Math.max(12, Math.min(maxLeft, rect.left + scrollX));
      pop.style.position = 'absolute';
      pop.style.top = `${top}px`;
      pop.style.left = `${left}px`;
      pop.style.zIndex = '10050';
    }

    if (typeof document.addEventListener === 'function') {
      activeEscapeHandler = evt => {
        if (evt && evt.key === 'Escape') closePopover();
      };
      activeOutsideHandler = evt => {
        const target = evt && evt.target;
        if (!target) return;
        if (pop.contains && pop.contains(target)) return;
        if (triggerEl && (target === triggerEl || (triggerEl.contains && triggerEl.contains(target)))) return;
        closePopover();
      };
      document.addEventListener('keydown', activeEscapeHandler);
      document.addEventListener('click', activeOutsideHandler, true);
    }

    if (typeof window !== 'undefined' && window.MathEngine && typeof window.MathEngine.renderAllMath === 'function') {
      if (typeof pop.removeAttribute === 'function') pop.removeAttribute('data-math-rendered');
      window.MathEngine.renderAllMath();
    }
    return pop;
  }

  function renderCardsHtml(entries) {
    if (!entries.length) {
      return '<p class="glossary-empty">No matching glossary terms found.</p>';
    }
    return entries.map(entry => `<article class="glossary-card" data-glossary-key="${escHtml(entry.key)}" data-module-id="${escHtml(entry.moduleId)}">
      <div class="glossary-card-head">
        <h3 class="glossary-card-term">${escHtml(entry.term)}</h3>
        <span class="glossary-card-module">${escHtml(entry.moduleTitle || entry.moduleId)}</span>
      </div>
      ${renderEntryBody(entry)}
    </article>`).join('');
  }

  function renderGlossaryPage(modules, opts = {}) {
    const safeModules = Array.isArray(modules) ? modules : [];
    const titleMap = getModuleTitleMap(safeModules);
    const query = opts.query || '';
    const selectedModule = opts.moduleId || 'all';
    const entries = search(query, selectedModule, safeModules);
    const moduleIds = Object.keys(DATA);

    const options = [
      `<option value="all"${selectedModule === 'all' ? ' selected' : ''}>All modules (${moduleIds.length})</option>`,
      ...moduleIds.map(id => {
        const label = titleMap.get(id) || id;
        const selected = selectedModule === id ? ' selected' : '';
        return `<option value="${escHtml(id)}"${selected}>${escHtml(label)}</option>`;
      })
    ].join('');

    return `<section class="glossary-page" aria-label="Course glossary">
      <div class="glossary-toolbar">
        <label class="glossary-search-label" for="glossary-search-input">Search terms</label>
        <input id="glossary-search-input" class="glossary-search-input" type="search" value="${escHtml(query)}" placeholder="Search term, alias, or example..." oninput="MathGlossary.filterGlossaryPage()" />
        <label class="glossary-filter-label" for="glossary-module-filter">Module</label>
        <select id="glossary-module-filter" class="glossary-module-filter" onchange="MathGlossary.filterGlossaryPage()">${options}</select>
        <span id="glossary-count" class="glossary-count" aria-live="polite">${entries.length} term${entries.length === 1 ? '' : 's'}</span>
      </div>
      <div id="glossary-results" class="glossary-grid">${renderCardsHtml(entries)}</div>
    </section>`;
  }

  function filterGlossaryPage(modules) {
    if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') {
      return [];
    }
    const inputEl = document.getElementById('glossary-search-input');
    const selectEl = document.getElementById('glossary-module-filter');
    const resultsEl = document.getElementById('glossary-results');
    const countEl = document.getElementById('glossary-count');

    const query = inputEl ? inputEl.value : '';
    const moduleId = selectEl ? selectEl.value : 'all';
    const safeModules = Array.isArray(modules)
      ? modules
      : (typeof window !== 'undefined' && Array.isArray(window.MATH_MODULES) ? window.MATH_MODULES : []);

    const matches = search(query, moduleId, safeModules);
    if (resultsEl) {
      resultsEl.innerHTML = renderCardsHtml(matches);
      if (typeof resultsEl.removeAttribute === 'function') {
        resultsEl.removeAttribute('data-math-rendered');
      }
    }
    if (countEl) {
      countEl.textContent = `${matches.length} term${matches.length === 1 ? '' : 's'}`;
    }
    if (typeof window !== 'undefined' && window.MathEngine && typeof window.MathEngine.renderAllMath === 'function') {
      window.MathEngine.renderAllMath();
    }
    return matches;
  }

  return {
    DATA,
    extend,
    getForModule,
    getAllEntries,
    search,
    findEntry,
    renderModuleGlossary,
    enhanceContainer,
    openPopover,
    closePopover,
    renderGlossaryPage,
    filterGlossaryPage
  };
})();

if (typeof window !== 'undefined') {
  window.MathGlossary = MathGlossary;
}
