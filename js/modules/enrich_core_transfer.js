/* ============================================================
   CORE MATH TRANSFER ENRICHMENT (14 Core Modules, 67 Topics)
   Adds missing hooks, missing formalDefinitions (2+ cards each),
   1 strategySelect per topic, 1 fadedExamples (3-step) per topic,
   and 1 Socratic cliffhanger per topic.
   Idempotent via topic.__enrichedCoreTransfer.
   Never overwrites existing hook, formalDefinitions, definition,
   cliffhanger, or existing practice items.
   ============================================================ */
(function () {
  if (!window.MATH_MODULES) window.MATH_MODULES = [];
  const S = String.raw;

  function applyEnrichment(moduleId, topicId, data) {
    const mod = window.MATH_MODULES.find(m => m.id === moduleId);
    if (!mod || !Array.isArray(mod.topics)) return;
    const topic = mod.topics.find(t => t.id === topicId);
    if (!topic || topic.__enrichedCoreTransfer) return;

    if (data.hook && !topic.hook) {
      topic.hook = { html: data.hook };
    }
    if (Array.isArray(data.formalDefinitions) && data.formalDefinitions.length > 0) {
      if (!Array.isArray(topic.formalDefinitions) || topic.formalDefinitions.length === 0) {
        topic.formalDefinitions = data.formalDefinitions;
      }
    }
    if (data.strategySelect) {
      if (!Array.isArray(topic.strategySelect)) topic.strategySelect = [];
      topic.strategySelect.push(data.strategySelect);
    }
    if (data.fadedExamples) {
      if (!Array.isArray(topic.fadedExamples)) topic.fadedExamples = [];
      topic.fadedExamples.push(data.fadedExamples);
    }
    if (data.cliffhanger && !topic.cliffhanger) {
      topic.cliffhanger = data.cliffhanger;
    }

    topic.__enrichedCoreTransfer = true;
  }

  /* ============================================================
     1. FOUNDATIONS (7 topics)
     ============================================================ */
  applyEnrichment('foundations', 'set-theory', {
    formalDefinitions: [
      {
        term: 'Set Operations & Complement',
        symbol: S`$A \cup B,\; A \cap B,\; A^c$`,
        definition: S`Given subsets $A, B$ of a universe $U$: $A \cup B = \{x \in U : x \in A \text{ or } x \in B\}$, $A \cap B = \{x \in U : x \in A \text{ and } x \in B\}$, and $A^c = \{x \in U : x \notin A\}$.`
      },
      {
        term: 'Power Set & Inclusion-Exclusion',
        symbol: S`$\mathcal{P}(A),\; |A \cup B|$`,
        definition: S`For any finite set $A$ with $|A| = n$, the power set $\mathcal{P}(A) = \{S : S \subseteq A\}$ has cardinality $2^n$. For finite sets $A, B$, $|A \cup B| = |A| + |B| - |A \cap B|$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`A survey of 120 students records how many take Calculus ($|C| = 70$), Physics ($|P| = 55$), and both ($|C \cap P| = 30$). You want the number taking neither course.`,
      options: [
        S`Inclusion-exclusion followed by complement: $120 - (|C| + |P| - |C \cap P|)$`,
        S`Add $|C| + |P|$ directly and subtract from $120$`,
        S`Compute the power set size $2^{|C \cap P|}$`,
        S`Multiply $|C| \cdot |P|$ and divide by $120$`
      ],
      correctIndex: 0,
      explanation: S`Students taking both courses are counted twice in $|C| + |P|$, so inclusion-exclusion gives $|C \cup P| = 70 + 55 - 30 = 95$. Subtracting from the universe size gives $|(C \cup P)^c| = 25$.`,
      wrongExplanations: {
        1: S`Summing $|C| + |P|$ double-counts the 30 students in $C \cap P$ and gives a negative result ($120 - 125 = -5$).`,
        2: S`The power set counts subsets of $C \cap P$, not elements outside $C \cup P$.`,
        3: S`Multiplying and dividing by $120$ computes an expected overlap under statistical independence, which contradicts the given exact overlap $|C \cap P| = 30$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`In a universe $U$ with $|U| = 35$, suppose $|A| = 18$, $|B| = 15$, and $|A \cap B| = 6$. Find $|(A \cup B)^c|$.`,
      steps: [
        { given: S`Use inclusion-exclusion: $|A \cup B| = |A| + |B| - |A \cap B| = 18 + 15 - 6$.` },
        {
          prompt: S`Compute $|A \cup B|$.`,
          accept: [27],
          explanation: S`$18 + 15 - 6 = 27$.`,
          wrongHint: S`Add 18 and 15 first, then subtract the overlap 6.`
        },
        {
          prompt: S`Now compute $|(A \cup B)^c| = |U| - |A \cup B|$.`,
          accept: [8],
          explanation: S`$35 - 27 = 8$ elements lie outside both $A$ and $B$.`,
          wrongHint: S`Subtract $|A \cup B|$ from the total universe size $35$.`
        }
      ],
      completionMessage: S`You applied inclusion-exclusion and complementation together to avoid double counting.`
    },
    cliffhanger: {
      question: S`Two finite sets can be counted with $|A \cup B| = |A| + |B| - |A \cap B|$. What happens to this accounting when you compare two infinite sets, such as $\mathbb{N}$ and $\mathbb{Q}$?`,
      targetModuleId: 'foundations',
      targetTopicId: 'number-systems',
      label: S`Explore Number Systems`
    }
  });

  applyEnrichment('foundations', 'number-systems', {
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You need to classify the number $0.142857142857\ldots$ (with the six-digit block repeating forever) as rational or irrational, without rounding it.`,
      options: [
        S`Let $x = 0.\overline{142857}$ and subtract $x$ from $10^6 x$ to write $x$ as a ratio of integers`,
        S`Truncate after six decimal places and declare it irrational because it does not terminate`,
        S`Check whether its square root is an integer`,
        S`Apply the triangle inequality to bound its distance from $0$`
      ],
      correctIndex: 0,
      explanation: S`Multiplying by $10^6$ shifts the repeating block cleanly so subtraction cancels the entire infinite tail, yielding $999{,}999x = 142{,}857$, hence $x = \frac{1}{7} \in \mathbb{Q}$.`,
      wrongExplanations: {
        1: S`Non-terminating decimals are rational whenever they repeat eventually; truncation discards information.`,
        2: S`A rational number such as $1/7$ need not have an integer square root.`,
        3: S`The triangle inequality measures magnitude, not rationality.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Convert the repeating decimal $x = 0.\overline{27}$ into a reduced fraction $\frac{p}{q}$.`,
      steps: [
        { given: S`Because the repeating block has length 2, multiply by $100$: $100x = 27.\overline{27}$ and $x = 0.\overline{27}$.` },
        {
          prompt: S`Subtract $x$ from $100x$ to get $99x = k$. Enter $k$.`,
          accept: [27],
          explanation: S`The infinite repeating tails cancel, leaving $99x = 27$.`,
          wrongHint: S`Subtract $0.\overline{27}$ from $27.\overline{27}$.`
        },
        {
          prompt: S`Simplify $\frac{27}{99}$ to lowest terms (enter a fraction like a/b).`,
          accept: ['3/11'],
          explanation: S`Divide numerator and denominator by $\gcd(27, 99) = 9$ to obtain $\frac{3}{11}$.`,
          wrongHint: S`Divide both 27 and 99 by 9.`
        }
      ],
      completionMessage: S`Every repeating decimal reduces cleanly to a ratio of integers.`
    },
    cliffhanger: {
      question: S`Once you know $\mathbb{Q}$ is closed under addition, subtraction, multiplication, and division by nonzero elements, why do exact fraction rules matter more than decimal approximations?`,
      targetModuleId: 'foundations',
      targetTopicId: 'basic-arithmetic',
      label: S`Move to Basic Arithmetic`
    }
  });

  applyEnrichment('foundations', 'basic-arithmetic', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: The Missing Penny of Order</h4>
    <p>Enter $20 - 8 \div 2 + 3$ into a basic calculator left-to-right and you get $9$; follow standard operator precedence and you get $19$. Why does the entire algebraic system depend on agreeing that division binds tighter than subtraction?</p></div>`,
    strategySelect: {
      difficulty: 'easy',
      scenario: S`To compute $\frac{5}{12} + \frac{7}{18}$ exactly without converting to rounded decimals, which first step produces the cleanest arithmetic?`,
      options: [
        S`Find the least common multiple $\operatorname{lcm}(12, 18) = 36$ and rewrite both fractions over $36$`,
        S`Add numerators and denominators separately to get $\frac{12}{30}$`,
        S`Convert each fraction to two decimal places and add`,
        S`Cross-multiply $5 \cdot 7$ over $12 \cdot 18$`
      ],
      correctIndex: 0,
      explanation: S`Rewriting over $\operatorname{lcm}(12, 18) = 36$ gives $\frac{15}{36} + \frac{14}{36} = \frac{29}{36}$, which is exact and already reduced.`,
      wrongExplanations: {
        1: S`Adding numerators and denominators yields the mediant $\frac{12}{30} = 0.4$, which is smaller than $\frac{5}{12} \approx 0.417$ alone.`,
        2: S`Rounding drops the repeating tails of $1/12$ and $1/18$ and loses exactness.`,
        3: S`Cross-multiplication gives a product formula, not a sum; addition requires a common denominator.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Evaluate exactly: $\frac{5}{6} - \frac{3}{8} \div \frac{3}{4}$.`,
      steps: [
        { given: S`Division precedes subtraction. Rewrite $\frac{3}{8} \div \frac{3}{4}$ as $\frac{3}{8} \cdot \frac{4}{3}$.` },
        {
          prompt: S`Compute $\frac{3}{8} \cdot \frac{4}{3}$ in lowest terms (e.g. a/b).`,
          accept: ['1/2', 0.5],
          explanation: S`The 3s cancel and $\frac{4}{8} = \frac{1}{2}$.`,
          wrongHint: S`Cancel the common factor of 3, then reduce $4/8$.`
        },
        {
          prompt: S`Now evaluate $\frac{5}{6} - \frac{1}{2}$ in lowest terms (e.g. a/b).`,
          accept: ['1/3'],
          explanation: S`$\frac{5}{6} - \frac{3}{6} = \frac{2}{6} = \frac{1}{3}$.`,
          wrongHint: S`Convert $\frac{1}{2}$ to $\frac{3}{6}$ before subtracting.`
        }
      ],
      completionMessage: S`You preserved operator precedence and exact fractional arithmetic throughout.`
    },
    cliffhanger: {
      question: S`Arithmetic rules tell you how to compute reliably. How do you formalize the truth of compound statements like "if a number is divisible by 6, then it is divisible by 3"?`,
      targetModuleId: 'foundations',
      targetTopicId: 'propositional-logic',
      label: S`Continue to Propositional Logic`
    }
  });

  applyEnrichment('foundations', 'propositional-logic', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: The False Promise</h4>
    <p>A teacher says: "If you score above 90, you earn an A." Suppose you score 82 and still earn an A. Did the teacher break the promise? In classical logic, $P \to Q$ is false in only one case: $P$ true and $Q$ false.</p></div>`,
    formalDefinitions: [
      {
        term: 'Conditional (Implication)',
        symbol: S`$P \to Q \equiv \neg P \lor Q$`,
        definition: S`For propositions $P, Q$, the implication $P \to Q$ is false if and only if $P$ is true and $Q$ is false. Its contrapositive $\neg Q \to \neg P$ is logically equivalent to $P \to Q$.`
      },
      {
        term: 'De Morgan\'s Laws (Logic)',
        symbol: S`$\neg(P \land Q) \equiv \neg P \lor \neg Q$`,
        definition: S`Negating a conjunction yields the disjunction of negations, and symmetrically $\neg(P \lor Q) \equiv \neg P \land \neg Q$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To disprove the claim "If $n$ is prime, then $n$ is odd," which logical equivalence tells you exactly what kind of counterexample suffices?`,
      options: [
        S`Negate the implication: $\neg(P \to Q) \equiv P \land \neg Q$ (find a prime $n$ that is even)`,
        S`Test the converse: find an odd number that is not prime`,
        S`Test the inverse: find a composite number that is even`,
        S`Build a tautology check using $P \lor \neg P$`
      ],
      correctIndex: 0,
      explanation: S`The negation of $P \to Q$ is $P \land \neg Q$. Exhibiting $n = 2$ (both prime and even) immediately falsifies the implication.`,
      wrongExplanations: {
        1: S`An odd composite like $9$ disproves the converse $Q \to P$, leaving $P \to Q$ untouched.`,
        2: S`An even composite like $4$ satisfies $P \to Q$ vacuously because $P$ is false.`,
        3: S`$P \lor \neg P$ is always true regardless of the truth value of $P \to Q$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Analyze the truth table of the compound proposition $(P \lor Q) \to R$ over three propositional variables $P, Q, R$.`,
      steps: [
        { given: S`An implication $A \to B$ is false solely when $A$ is true and $B$ is false.` },
        {
          prompt: S`How many total rows are in a truth table with 3 independent variables $P, Q, R$?`,
          accept: [8],
          explanation: S`Each variable takes 2 truth values, giving $2^3 = 8$ rows.`,
          wrongHint: S`Compute $2^n$ with $n = 3$.`
        },
        {
          prompt: S`In how many of those 8 rows is $(P \lor Q) \to R$ false?`,
          accept: [3],
          explanation: S`We need $R = F$ and $P \lor Q = T$. Of the 4 rows with $R = F$, only $(F, F, F)$ makes $P \lor Q$ false, leaving $3$ rows where the implication fails.`,
          wrongHint: S`Fix $R = F$ and count pairs $(P, Q)$ where at least one of $P, Q$ is true.`
        }
      ],
      completionMessage: S`You identified exact falsifying rows without writing unnecessary tautologies.`
    },
    cliffhanger: {
      question: S`Propositional logic handles fixed statements $P$ and $Q$. How do you capture claims like "every even integer greater than 2 is a sum of two primes," where truth depends on a variable ranging over a domain?`,
      targetModuleId: 'foundations',
      targetTopicId: 'quantificational-logic',
      label: S`Continue to Quantificational Logic`
    }
  });

  applyEnrichment('foundations', 'quantificational-logic', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Order Changes Everything</h4>
    <p>Compare "for every person $x$, there exists a mother $y$" with "there exists a single mother $y$ for every person $x$." Swapping $\forall x\,\exists y$ to $\exists y\,\forall x$ transforms a true statement into a completely different claim.</p></div>`,
    formalDefinitions: [
      {
        term: 'Quantifier Negation',
        symbol: S`$\neg(\forall x\, P(x)) \equiv \exists x\,\neg P(x)$`,
        definition: S`On any nonempty domain $D$, negating a universal statement yields an existential statement of the negated predicate, and $\neg(\exists x\, P(x)) \equiv \forall x\,\neg P(x)$.`
      },
      {
        term: 'Quantifier Order',
        symbol: S`$\exists y\,\forall x\, R(x,y) \implies \forall x\,\exists y\, R(x,y)$`,
        definition: S`A uniform witness $y$ that works for all $x \in D$ implies a witness exists for each individual $x$. The converse generally fails.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To verify the statement "For every real number $x$, there exists a real number $y$ such that $x + y = 0$," which proof move is required?`,
      options: [
        S`Fix an arbitrary $x \in \mathbb{R}$, then construct $y$ as a function of $x$ ($y = -x$)`,
        S`Pick a single constant $y_0 \in \mathbb{R}$ that works for every $x$ simultaneously`,
        S`Test $x = 0$ and $x = 1$ and verify $y = 0, -1$`,
        S`Assume $x + y \neq 0$ for one pair $(x, y)$ and deduce a contradiction`
      ],
      correctIndex: 0,
      explanation: S`In $\forall x\,\exists y$, the witness $y$ is allowed to depend on $x$. Setting $y = -x$ proves existence for every arbitrary $x \in \mathbb{R}$.`,
      wrongExplanations: {
        1: S`That proves the stronger statement $\exists y\,\forall x\,(x + y = 0)$, which is actually false.`,
        2: S`Checking two sample values does not cover all infinitely many real numbers.`,
        3: S`Showing one pair fails $x + y = 0$ only denies $\forall x\,\forall y\,(x+y=0)$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Let the domain be $D = \{1, 2, 3, 4, 5, 6\}$ and consider $P(x, y): x + y = 7$.`,
      steps: [
        { given: S`To check $\forall x \in D\,\exists y \in D\,(x + y = 7)$, solve for $y$ in terms of $x$: $y = 7 - x$.` },
        {
          prompt: S`Enter the unique witness $y \in D$ paired with $x = 2$.`,
          accept: [5],
          explanation: S`$y = 7 - 2 = 5 \in D$.`,
          wrongHint: S`Substitute $x = 2$ into $y = 7 - x$.`
        },
        {
          prompt: S`How many ordered pairs $(x, y) \in D \times D$ satisfy $x + y = 7$?`,
          accept: [6],
          explanation: S`Every $x \in \{1, 2, 3, 4, 5, 6\}$ has exactly one partner $7 - x \in D$, giving $6$ ordered pairs.`,
          wrongHint: S`Count all values of $x \in D$ for which $7 - x$ also lies in $D$.`
        }
      ],
      completionMessage: S`You constructed a dependent witness and counted all satisfying pairs in the finite domain.`
    },
    cliffhanger: {
      question: S`Once you can write mathematical statements precisely using $\forall$ and $\exists$, what structured strategies let you prove those statements beyond finite checking?`,
      targetModuleId: 'foundations',
      targetTopicId: 'proof-techniques',
      label: S`Continue to Proof Techniques`
    }
  });

  applyEnrichment('foundations', 'proof-techniques', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why Infinitely Many Dominoes Fall</h4>
    <p>Checking a formula for $n = 1, 2, 3, \dots, 1000$ still leaves infinitely many cases unchecked. Mathematical induction collapses an infinite sequence of cases into just two finite obligations: tip the first domino, and prove that every falling domino tips the next.</p></div>`,
    formalDefinitions: [
      {
        term: 'Proof by Contradiction',
        symbol: S`$(P \land \neg Q) \implies \bot$`,
        definition: S`To prove $P \implies Q$, assume both the hypothesis $P$ and the negation $\neg Q$, then derive a logical contradiction $\bot$ (such as a parity conflict).`
      },
      {
        term: 'Principle of Mathematical Induction',
        symbol: S`$P(n_0) \land \forall k \ge n_0\,[P(k) \to P(k+1)]$`,
        definition: S`If a predicate $P(n)$ holds at a base integer $n_0$, and $P(k)$ implies $P(k+1)$ for every integer $k \ge n_0$, then $P(n)$ holds for all integers $n \ge n_0$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You want to prove that for every integer $n \ge 1$, the sum $1 + 3 + 5 + \dots + (2n - 1)$ equals $n^2$.`,
      options: [
        S`Mathematical induction on $n$: verify $n=1$, then assume the formula for $k$ and add $(2k+1)$`,
        S`Verify the identity for $n = 1, 2, 3, 4, 5$ and extrapolate`,
        S`Assume $\sum_{i=1}^n (2i-1)$ is irrational and seek a parity error`,
        S`Prove the converse: if $n^2$ is a square, then $n \ge 1$`
      ],
      correctIndex: 0,
      explanation: S`The statement is indexed by all positive integers $n \ge 1$, and adding the next term $(2k+1)$ to $k^2$ directly produces $(k+1)^2$.`,
      wrongExplanations: {
        1: S`Finite testing cannot establish a universal statement over infinitely many integers.`,
        2: S`The sum of integers is always an integer, never irrational.`,
        3: S`The converse does not establish the summation formula.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Complete the inductive step for $\sum_{j=1}^n (2j - 1) = n^2$ and evaluate the sum at $n = 12$.`,
      steps: [
        { given: S`Base case $n=1$: $2(1)-1 = 1 = 1^2$. Assume $\sum_{j=1}^k (2j - 1) = k^2$. Add the next term: $k^2 + (2(k+1) - 1)$.` },
        {
          prompt: S`When you simplify $2(k+1) - 1$ to $ak + b$, enter the coefficient $a$.`,
          accept: [2],
          explanation: S`$2(k+1) - 1 = 2k + 1$, giving $k^2 + 2k + 1 = (k+1)^2$.`,
          wrongHint: S`Expand $2(k+1)$ first, then subtract $1$.`
        },
        {
          prompt: S`Using the proven formula, evaluate $1 + 3 + 5 + \dots + 23$ (where $n = 12$).`,
          accept: [144],
          explanation: S`$12^2 = 144$.`,
          wrongHint: S`Compute $n^2$ with $n = 12$.`
        }
      ],
      completionMessage: S`You bridged the inductive hypothesis to $k+1$ and evaluated a full series instantaneously.`
    },
    cliffhanger: {
      question: S`Proofs let us compare objects rigorously. What happens when two different integers, like $2$ and $12$, behave identically under division by $5$?`,
      targetModuleId: 'foundations',
      targetTopicId: 'relations-equivalence',
      label: S`Continue to Equivalence Relations`
    }
  });

  applyEnrichment('foundations', 'relations-equivalence', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why 14:00 Is 2:00</h4>
    <p>Two distinct numbers can be treated as "the same" for a specific purpose: 14 and 2 point to the same hour on a 12-hour clock. Equivalence relations formalize this exact idea of sorting a set into non-overlapping buckets.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You define a relation on $\mathbb{R}$ by $x \sim y$ if and only if $|x - y| \le 1$, and want to know whether it partitions $\mathbb{R}$ into equivalence classes.`,
      options: [
        S`Test transitivity with a counterexample: $0 \sim 1$ and $1 \sim 2$, but $0 \not\sim 2$`,
        S`Verify reflexivity ($|x - x| = 0 \le 1$) and immediately declare it an equivalence relation`,
        S`Verify symmetry ($|x - y| = |y - x|$) and immediately declare it an equivalence relation`,
        S`Count the elements of $\mathbb{R}$ using inclusion-exclusion`
      ],
      correctIndex: 0,
      explanation: S`An equivalence relation requires all three axioms: reflexivity, symmetry, and transitivity. Because $|0 - 2| = 2 > 1$, transitivity fails, so $\sim$ does not partition $\mathbb{R}$.`,
      wrongExplanations: {
        1: S`Reflexivity alone is insufficient; transitivity can still fail.`,
        2: S`Symmetry holds here, so checking symmetry fails to catch the violation of transitivity.`,
        3: S`Inclusion-exclusion applies to finite set cardinalities, not verifying relation axioms on $\mathbb{R}$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Consider congruence modulo $5$ ($a \equiv b \pmod 5 \iff 5 \mid (a - b)$) restricted to $S = \{0, 1, 2, \dots, 14\}$.`,
      steps: [
        { given: S`Congruence modulo $5$ is reflexive, symmetric, and transitive, so it partitions $S$ into equivalence classes $[r]_5 = \{a \in S : a \equiv r \pmod 5\}$.` },
        {
          prompt: S`How many distinct equivalence classes partition $S$?`,
          accept: [5],
          explanation: S`The possible remainders mod $5$ are $0, 1, 2, 3, 4$, giving $5$ disjoint classes.`,
          wrongHint: S`Count the possible remainders upon division by $5$.`
        },
        {
          prompt: S`How many elements of $S$ lie in the equivalence class $[2]_5$?`,
          accept: [3],
          explanation: S`$[2]_5 \cap S = \{2, 7, 12\}$, which has $3$ elements.`,
          wrongHint: S`List every integer in $\{0, \dots, 14\}$ that leaves remainder $2$ when divided by $5$.`
        }
      ],
      completionMessage: S`You used the partition property of an equivalence relation to classify all 15 elements cleanly.`
    },
    cliffhanger: {
      question: S`Equivalence classes replace individual numbers with symbolic representatives. How do we write and evaluate general symbolic expressions safely when letters stand in for unknown numbers?`,
      targetModuleId: 'beginning-algebra',
      targetTopicId: 'variables-expressions',
      label: S`Start Beginning Algebra`
    }
  });

  /* ============================================================
     2. BEGINNING ALGEBRA (7 topics)
     ============================================================ */
  applyEnrichment('beginning-algebra', 'variables-expressions', {
    formalDefinitions: [
      {
        term: 'Algebraic Expression',
        symbol: S`$a x + b y + c$`,
        definition: S`A finite combination of variables, numeric constants, and operations ($+, -, \times, \div$, exponents) without a relational symbol ($=, <, >$). Two terms are like terms if they share identical variable factors raised to identical exponents.`
      },
      {
        term: 'Distributive Law',
        symbol: S`$a(b + c) = ab + ac$`,
        definition: S`For all real numbers $a, b, c$, multiplication distributes over addition and subtraction. Factoring applies this identity in reverse.`
      }
    ],
    strategySelect: {
      difficulty: 'easy',
      scenario: S`You must evaluate $5 - 2(x - 3)^2$ at $x = -1$ without making a sign error.`,
      options: [
        S`Substitute $x = -1$ in parentheses, compute the squared term $(-4)^2 = 16$, multiply by $-2$, then add $5$`,
        S`Subtract $2$ from $5$ first to get $3(x - 3)^2$`,
        S`Square $x$ and $3$ separately to get $x^2 - 9$`,
        S`Multiply $-2$ into $(x - 3)$ before squaring`
      ],
      correctIndex: 0,
      explanation: S`Order of operations forces parentheses first, then exponentiation, then multiplication, then subtraction: $5 - 2(16) = 5 - 32 = -27$.`,
      wrongExplanations: {
        1: S`Subtracting $5 - 2$ violates precedence because $-2$ multiplies $(x - 3)^2$.`,
        2: S`$(x - 3)^2 = x^2 - 6x + 9$, not $x^2 - 9$.`,
        3: S`Multiplying inside before squaring computes $(-2x + 6)^2 = 4(x - 3)^2$, doubling the factor of $-2$ into $+4$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Evaluate $2x^2 - 3(y - x) + 4$ when $x = -2$ and $y = 5$.`,
      steps: [
        { given: S`Substitute carefully with parentheses: $2(-2)^2 - 3(5 - (-2)) + 4$.` },
        {
          prompt: S`Compute the value of the first term $2(-2)^2$.`,
          accept: [8],
          explanation: S`$(-2)^2 = 4$, and $2 \cdot 4 = 8$.`,
          wrongHint: S`Square $-2$ before multiplying by $2$.`
        },
        {
          prompt: S`Finish evaluating $8 - 3(7) + 4$.`,
          accept: [-9],
          explanation: S`$8 - 21 + 4 = -9$.`,
          wrongHint: S`Compute $3 \cdot 7 = 21$, then combine $8 - 21 + 4$ left to right.`
        }
      ],
      completionMessage: S`You preserved sign discipline and precedence through substitution and evaluation.`
    },
    cliffhanger: {
      question: S`Evaluating an expression turns a known $x$ into an output. How do you reverse that process to solve for an unknown $x$ when two expressions are forced to be equal?`,
      targetModuleId: 'beginning-algebra',
      targetTopicId: 'linear-equations-one-var',
      label: S`Continue to Linear Equations`
    }
  });

  applyEnrichment('beginning-algebra', 'linear-equations-one-var', {
    strategySelect: {
      difficulty: 'easy',
      scenario: S`You need to solve $\frac{2x - 1}{3} + \frac{x + 2}{4} = 5$ in the fewest error-prone steps.`,
      options: [
        S`Multiply both sides by $\operatorname{lcm}(3, 4) = 12$ first to clear all denominators`,
        S`Subtract $2$ from both sides to isolate the second numerator`,
        S`Add the numerators directly over $3 + 4 = 7$`,
        S`Multiply only the left-hand side by $12$`
      ],
      correctIndex: 0,
      explanation: S`Multiplying every term on both sides by $12$ yields $4(2x - 1) + 3(x + 2) = 60$, eliminating fractions immediately while preserving equality.`,
      wrongExplanations: {
        1: S`The $+2$ is trapped inside the numerator divided by $4$; it cannot be subtracted freely.`,
        2: S`Fractions with different denominators cannot be combined by adding denominators.`,
        3: S`Multiplying only one side breaks the equality balance.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Solve for $x$: $3(2x - 4) + 5 = 4x + 7$.`,
      steps: [
        { given: S`Distribute and combine constants on the left: $6x - 12 + 5 = 4x + 7 \implies 6x - 7 = 4x + 7$.` },
        {
          prompt: S`Subtract $4x$ and add $7$ on both sides to get $2x = k$. Enter $k$.`,
          accept: [14],
          explanation: S`$6x - 4x = 7 + 7$, so $2x = 14$.`,
          wrongHint: S`Adding $7$ to both sides turns $7$ on the right into $14$.`
        },
        {
          prompt: S`Divide both sides by $2$ to find $x$.`,
          accept: [7],
          explanation: S`$x = 14 / 2 = 7$. Check: $3(10) + 5 = 35 = 4(7) + 7$.`,
          wrongHint: S`Divide $14$ by $2$.`
        }
      ],
      completionMessage: S`You maintained equality at every step and verified the solution balances both sides.`
    },
    cliffhanger: {
      question: S`Every balancing step relies on knowing how negative numbers add, subtract, and multiply. Why does $(-1)(-1) = +1$ keep the distributive law consistent?`,
      targetModuleId: 'beginning-algebra',
      targetTopicId: 'integer-operations',
      label: S`Explore Integer Operations`
    }
  });

  applyEnrichment('beginning-algebra', 'integer-operations', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Above and Below Zero</h4>
    <p>A temperature starts at $-8^\circ$C and drops by $-5^\circ$C (meaning a $-5^\circ$C drop is actually a $5^\circ$C rise). Subtracting a negative reverses direction on the number line just like a double negation in logic.</p></div>`,
    formalDefinitions: [
      {
        term: 'Additive Inverse',
        symbol: S`$a + (-a) = 0$`,
        definition: S`Every integer $a \in \mathbb{Z}$ has a unique opposite $-a \in \mathbb{Z}$ such that $a + (-a) = 0$. Subtraction is defined as $a - b = a + (-b)$ for all $a, b \in \mathbb{Z}$.`
      },
      {
        term: 'Sign Rules for Multiplication',
        symbol: S`$(-a)(-b) = ab,\quad (-a)b = -ab$`,
        definition: S`For all $a, b \in \mathbb{Z}$, multiplying two integers of identical sign yields a non-negative integer; multiplying opposite signs yields a non-positive integer.`
      }
    ],
    strategySelect: {
      difficulty: 'easy',
      scenario: S`Which interpretation reliably resolves $-9 - (-4)$ on the number line?`,
      options: [
        S`Rewrite subtracting $-4$ as adding $+4$, moving 4 units right from $-9$ to $-5$`,
        S`Ignore both minus signs and add $9 + 4 = 13$`,
        S`Subtract $4$ from $-9$ to move left to $-13$`,
        S`Multiply $-9$ and $-4$ to get $+36$`
      ],
      correctIndex: 0,
      explanation: S`By definition $a - (-b) = a + b$, so $-9 - (-4) = -9 + 4 = -5$.`,
      wrongExplanations: {
        1: S`Dropping the leading negative on $-9$ changes the starting position.`,
        2: S`That computes $-9 - 4$, dropping the double negative.`,
        3: S`The operation between $-9$ and $(-4)$ is subtraction, not multiplication.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Evaluate $-12 - (-5) + 3 \cdot (-4)$.`,
      steps: [
        { given: S`Rewrite subtraction of a negative as addition: $-12 + 5 + 3 \cdot (-4)$.` },
        {
          prompt: S`Compute the product $3 \cdot (-4)$.`,
          accept: [-12],
          explanation: S`A positive times a negative is negative: $3 \cdot (-4) = -12$.`,
          wrongHint: S`Opposite signs multiply to a negative product.`
        },
        {
          prompt: S`Combine $-12 + 5 + (-12)$.`,
          accept: [-19],
          explanation: S`$-12 + 5 = -7$, and $-7 + (-12) = -19$.`,
          wrongHint: S`Add $-12$ and $-12$ first to get $-24$, then add $5$.`
        }
      ],
      completionMessage: S`You applied double-negative rewriting and signed multiplication in order.`
    },
    cliffhanger: {
      question: S`Multiplying an equation by $-1$ leaves the equals sign intact. What happens to the direction of an inequality sign ($<$ or $>$) when you multiply or divide both sides by a negative number?`,
      targetModuleId: 'beginning-algebra',
      targetTopicId: 'linear-inequalities',
      label: S`Continue to Linear Inequalities`
    }
  });

  applyEnrichment('beginning-algebra', 'linear-inequalities', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Flipping the Mirror</h4>
    <p>Start with the true statement $2 < 5$. Multiply both sides by $-1$: now you are comparing $-2$ and $-5$. On the number line, reflection across $0$ reverses left and right, so $-2 > -5$.</p></div>`,
    formalDefinitions: [
      {
        term: 'Order Preservation & Reversal',
        symbol: S`$a < b \land c < 0 \implies ac > bc$`,
        definition: S`For all $a, b, c \in \mathbb{R}$, adding any $c$ or multiplying by $c > 0$ preserves inequality direction; multiplying or dividing by $c < 0$ reverses the inequality direction.`
      },
      {
        term: 'Interval Notation',
        symbol: S`$(a, b],\; (-\infty, c)$`,
        definition: S`Parentheses denote excluded strict endpoints ($<$ or $>$); square brackets denote included non-strict endpoints ($\le$ or $\ge$). Unbounded endpoints $\pm\infty$ always take parentheses.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To solve $\frac{2}{x} > 1$ for $x \in \mathbb{R} \setminus \{0\}$, why is multiplying both sides by $x$ unsafe?`,
      options: [
        S`Because $x$ can be positive or negative, multiplying directly loses the sign flip when $x < 0$; collect on one side or split cases $x > 0$ and $x < 0$`,
        S`Because fractions cannot appear in inequalities`,
        S`Because multiplying by $x$ turns the inequality into an equality`,
        S`Because $x$ must be an integer to multiply`
      ],
      correctIndex: 0,
      explanation: S`If $x < 0$, multiplying by $x$ flips $>$ to $<$. Splitting by sign (or solving $\frac{2 - x}{x} > 0$) gives the true solution set $0 < x < 2$.`,
      wrongExplanations: {
        1: S`Rational inequalities are completely valid whenever denominators are nonzero.`,
        2: S`Multiplying preserves an inequality relation (with possible reversal), never turning it into $=$.`,
        3: S`The sign rule holds for all nonzero real numbers, not only integers.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Solve $-4x + 7 > 19$ and identify the largest integer solution.`,
      steps: [
        { given: S`Subtract $7$ from both sides (direction unchanged): $-4x > 12$.` },
        {
          prompt: S`Divide both sides by $-4$ and reverse the sign to get $x < c$. Enter $c$.`,
          accept: [-3],
          explanation: S`$12 / (-4) = -3$, and dividing by a negative reverses $>$ to $<$, yielding $x < -3$.`,
          wrongHint: S`Compute $12 / (-4)$ and remember to flip $>$ to $<$.`
        },
        {
          prompt: S`What is the largest integer $x$ satisfying $x < -3$?`,
          accept: [-4],
          explanation: S`Because $-3$ is excluded by strict inequality $<$, the largest integer strictly less than $-3$ is $-4$.`,
          wrongHint: S`On the number line, step one integer to the left of $-3$.`
        }
      ],
      completionMessage: S`You reversed the inequality on negative division and respected the strict endpoint.`
    },
    cliffhanger: {
      question: S`One linear equation pins down a single number on a line. What geometric object appears when two linear equations must hold at the exact same time?`,
      targetModuleId: 'beginning-algebra',
      targetTopicId: 'systems-linear',
      label: S`Continue to Systems of Equations`
    }
  });

  applyEnrichment('beginning-algebra', 'systems-linear', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Two Clues, One Meeting Point</h4>
    <p>Two straight paths cross the same map: $x + y = 10$ and $x - y = 2$. Each equation alone has infinitely many solutions, yet together they narrow the possibilities to one unique intersection point: $(6, 4)$.</p></div>`,
    formalDefinitions: [
      {
        term: 'Linear System & Solution Set',
        symbol: S`$\{(x,y) : a_1 x + b_1 y = c_1 \land a_2 x + b_2 y = c_2\}$`,
        definition: S`A solution to a $2 \times 2$ linear system is an ordered pair $(x, y) \in \mathbb{R}^2$ that satisfies both equations simultaneously. The system has exactly one solution, no solution (parallel distinct lines), or infinitely many solutions (coincident lines).`
      },
      {
        term: 'Elimination Principle',
        symbol: S`$E_1 + k E_2 = 0$`,
        definition: S`Replacing one equation by a nonzero linear combination of the two equations preserves the exact solution set of the system.`
      }
    ],
    strategySelect: {
      difficulty: 'easy',
      scenario: S`Choose the fastest, cleanest method to solve the system $3x + 4y = 18$ and $5x - 4y = 6$.`,
      options: [
        S`Elimination: add the two equations directly to cancel $+4y$ and $-4y$`,
        S`Substitution: solve the first equation for $y$ to get $y = \frac{18 - 3x}{4}$`,
        S`Graphing by hand with a grid`,
        S`Set $3x + 4y = 5x - 4y$ and drop the constants`
      ],
      correctIndex: 0,
      explanation: S`Opposite coefficients $+4y$ and $-4y$ cancel immediately on addition, giving $8x = 24 \implies x = 3$ with zero fractions.`,
      wrongExplanations: {
        1: S`Substitution works mathematically, yet introduces unnecessary fractions when elimination solves in one line.`,
        2: S`Hand graphing risks reading error when exact algebraic elimination is immediate.`,
        3: S`Dropping the distinct constants $18$ and $6$ loses the equations' actual constraints.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Solve the linear system: $2x + y = 11$ and $x - y = 1$.`,
      steps: [
        { given: S`Add the two equations to eliminate $y$: $(2x + x) + (y - y) = 11 + 1 \implies 3x = 12$.` },
        {
          prompt: S`Solve $3x = 12$ for $x$.`,
          accept: [4],
          explanation: S`$x = 12 / 3 = 4$.`,
          wrongHint: S`Divide both sides by $3$.`
        },
        {
          prompt: S`Substitute $x = 4$ into $x - y = 1$ to find $y$.`,
          accept: [3],
          explanation: S`$4 - y = 1 \implies y = 3$. Check in the first equation: $2(4) + 3 = 11$.`,
          wrongHint: S`Rearrange $4 - y = 1$ for $y$.`
        }
      ],
      completionMessage: S`You solved the system cleanly via elimination and back-substitution.`
    },
    cliffhanger: {
      question: S`How can you predict whether two lines intersect once, run parallel forever, or overlap completely before solving their system?`,
      targetModuleId: 'beginning-algebra',
      targetTopicId: 'linear-functions-slope',
      label: S`Continue to Linear Graphs & Slope`
    }
  });

  applyEnrichment('beginning-algebra', 'linear-functions-slope', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why Straight Lines Stay Straight</h4>
    <p>Walk along a staircase whose risers are always 2 cm high for every 1 cm of tread. No matter which two steps you compare, the ratio of rise to run stays constant at $2$. That invariance is the defining property of a line.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You know a line passes through $(3, -4)$ and is perpendicular to $y = \frac{1}{2}x + 7$. Which first step builds the line's equation directly?`,
      options: [
        S`Take the negative reciprocal slope $m = -2$ and write point-slope form $y - (-4) = -2(x - 3)$`,
        S`Keep the same slope $m = \frac{1}{2}$ and substitute $(3, -4)$`,
        S`Flip the slope to $m = +2$ without changing the sign`,
        S`Set $x = 0$ in $y = \frac{1}{2}x + 7$ to copy the $y$-intercept $7$`
      ],
      correctIndex: 0,
      explanation: S`Non-vertical perpendicular lines satisfy $m_1 m_2 = -1$, so $m_2 = -2$. Point-slope form incorporates $(3, -4)$ in one step.`,
      wrongExplanations: {
        1: S`Equal slopes define parallel lines, not perpendicular lines.`,
        2: S`Positive reciprocal $+2$ gives $m_1 m_2 = +1$, violating $m_1 m_2 = -1$.`,
        3: S`Perpendicular lines generally have completely different $y$-intercepts.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Find the slope-intercept equation $y = mx + b$ of the line through $(2, -1)$ and $(6, 7)$.`,
      steps: [
        { given: S`Compute the rise-over-run ratio: $m = \frac{7 - (-1)}{6 - 2} = \frac{8}{4}$.` },
        {
          prompt: S`Enter the simplified slope $m$.`,
          accept: [2],
          explanation: S`$m = \frac{8}{4} = 2$.`,
          wrongHint: S`Divide $8$ by $4$.`
        },
        {
          prompt: S`Substitute $(2, -1)$ into $y = 2x + b$ to find the $y$-intercept $b$.`,
          accept: [-5],
          explanation: S`$-1 = 2(2) + b \implies -1 = 4 + b \implies b = -5$.`,
          wrongHint: S`Subtract $4$ from $-1$.`
        }
      ],
      completionMessage: S`You determined both slope and intercept from two points: $y = 2x - 5$.`
    },
    cliffhanger: {
      question: S`Slope measures signed change (up vs down). What if you only care about the unsigned distance between two points on a number line?`,
      targetModuleId: 'beginning-algebra',
      targetTopicId: 'absolute-value-variation',
      label: S`Continue to Absolute Value & Variation`
    }
  });

  applyEnrichment('beginning-algebra', 'absolute-value-variation', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Two Places at Equal Distance</h4>
    <p>Ask "which numbers lie exactly 5 units from 3 on the number line?" There are always two answers on opposite sides: $3 + 5 = 8$ and $3 - 5 = -2$. Every absolute value equation $|x - 3| = 5$ encodes this exact symmetry.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To solve $|3x - 2| + 5 = 2$ over $\mathbb{R}$, what should you check immediately after subtracting $5$?`,
      options: [
        S`Inspect the sign of the right-hand side: $|3x - 2| = -3$ has no real solution because absolute value is always $\ge 0$`,
        S`Split into $3x - 2 = -3$ and $3x - 2 = 3$ and report both answers`,
        S`Drop the bars directly and solve $3x - 2 = -3$`,
        S`Square both sides and take the positive root`
      ],
      correctIndex: 0,
      explanation: S`Isolating the absolute value yields $|3x - 2| = -3$. Since $|u| \ge 0$ for all $u \in \mathbb{R}$, the solution set is empty ($\emptyset$).`,
      wrongExplanations: {
        1: S`Splitting before checking non-negativity fabricates two extraneous solutions ($-1/3$ and $5/3$).`,
        2: S`Dropping bars without checking sign returns a false root.`,
        3: S`Squaring introduces extraneous roots because $(-3)^2 = 3^2 = 9$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Find both solutions to $|2x - 3| = 9$.`,
      steps: [
        { given: S`Because $9 > 0$, split into two linear cases: $2x - 3 = 9$ or $2x - 3 = -9$.` },
        {
          prompt: S`Solve $2x - 3 = 9$ for the positive solution $x$.`,
          accept: [6],
          explanation: S`$2x = 12 \implies x = 6$.`,
          wrongHint: S`Add $3$ to $9$, then divide by $2$.`
        },
        {
          prompt: S`Solve $2x - 3 = -9$ for the negative solution $x$.`,
          accept: [-3],
          explanation: S`$2x = -6 \implies x = -3$.`,
          wrongHint: S`Add $3$ to $-9$ to get $-6$, then divide by $2$.`
        }
      ],
      completionMessage: S`You captured both symmetric branches of the distance equation.`
    },
    cliffhanger: {
      question: S`Distance and symmetry extend naturally from one number line to flat planes. How do angles and parallel lines govern the geometry of space?`,
      targetModuleId: 'geometry',
      targetTopicId: 'points-lines-angles',
      label: S`Start Geometry`
    }
  });

  /* ============================================================
     3. GEOMETRY (5 topics)
     ============================================================ */
  applyEnrichment('geometry', 'points-lines-angles', {
    strategySelect: {
      difficulty: 'easy',
      scenario: S`A transversal cuts two parallel lines, forming an interior angle of $(4x - 10)^\circ$ and its consecutive (same-side) interior angle of $(2x + 40)^\circ$. Which equation holds?`,
      options: [
        S`Same-side interior angles are supplementary: $(4x - 10) + (2x + 40) = 180$`,
        S`Same-side interior angles are congruent: $4x - 10 = 2x + 40$`,
        S`Same-side interior angles are complementary: $(4x - 10) + (2x + 40) = 90$`,
        S`All angles around a transversal sum to $180^\circ$`
      ],
      correctIndex: 0,
      explanation: S`For parallel lines cut by a transversal, alternate interior and corresponding angles are equal, whereas consecutive (same-side) interior angles sum to $180^\circ$.`,
      wrongExplanations: {
        1: S`Equality holds for alternate interior or corresponding angles, not consecutive interior angles (unless both are $90^\circ$).`,
        2: S`Complementary angles sum to $90^\circ$, not $180^\circ$.`,
        3: S`Angles around a single vertex sum to $360^\circ$, not all angles across two intersections.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Two supplementary angles measure $(3x + 10)^\circ$ and $(2x + 20)^\circ$. Find $x$ and the measure of the larger angle.`,
      steps: [
        { given: S`Supplementary angles sum to $180^\circ$: $(3x + 10) + (2x + 20) = 180 \implies 5x + 30 = 180$.` },
        {
          prompt: S`Solve $5x + 30 = 180$ for $x$.`,
          accept: [30],
          explanation: S`$5x = 150 \implies x = 30$.`,
          wrongHint: S`Subtract $30$ from $180$, then divide by $5$.`
        },
        {
          prompt: S`Compute the larger angle $(3x + 10)^\circ$ in degrees.`,
          accept: [100],
          explanation: S`$3(30) + 10 = 100^\circ$. (The other angle is $80^\circ$, and $100^\circ + 80^\circ = 180^\circ$.)`,
          wrongHint: S`Substitute $x = 30$ into $3x + 10$.`
        }
      ],
      completionMessage: S`You linked the angle relation to a linear equation and recovered both angle measures.`
    },
    cliffhanger: {
      question: S`When three lines intersect pairwise, they close up into the simplest rigid polygon. Why does knowing three sides fix a triangle uniquely?`,
      targetModuleId: 'geometry',
      targetTopicId: 'triangles',
      label: S`Continue to Triangles`
    }
  });

  applyEnrichment('geometry', 'triangles', {
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Two triangles share two pairs of congruent corresponding angles, and you want to prove a side ratio $\frac{AB}{DE} = \frac{BC}{EF}$. Which theorem connects them immediately?`,
      options: [
        S`AA Similarity, which guarantees all corresponding side ratios are equal`,
        S`SSS Congruence, which requires all three side lengths to match`,
        S`Triangle Inequality, which only bounds sums of two sides`,
        S`Pythagorean Theorem, which applies only to right triangles`
      ],
      correctIndex: 0,
      explanation: S`Two congruent angles force the third angle to match (sum $180^\circ$), so AA Similarity guarantees proportional corresponding sides.`,
      wrongExplanations: {
        1: S`Congruence requires equal lengths, not merely equal ratios.`,
        2: S`The triangle inequality provides strict inequalities, not exact ratios.`,
        3: S`No right angle is given, and the Pythagorean theorem connects legs to the hypotenuse within a single right triangle.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`A right triangle has legs $6$ and $8$. A similar right triangle has hypotenuse $25$. Find the scale factor and the longer leg of the larger triangle.`,
      steps: [
        { given: S`By the Pythagorean theorem, the smaller hypotenuse is $\sqrt{6^2 + 8^2} = \sqrt{100} = 10$.` },
        {
          prompt: S`Compute the scale factor $k = \frac{25}{10}$ from smaller to larger triangle.`,
          accept: [2.5, '5/2'],
          explanation: S`$k = \frac{25}{10} = \frac{5}{2} = 2.5$.`,
          wrongHint: S`Divide the larger hypotenuse $25$ by the smaller hypotenuse $10$.`
        },
        {
          prompt: S`Find the length of the longer leg of the larger triangle.`,
          accept: [20],
          explanation: S`$8 \cdot 2.5 = 20$. (Check: $15^2 + 20^2 = 225 + 400 = 625 = 25^2$.)`,
          wrongHint: S`Multiply the longer leg $8$ of the smaller triangle by the scale factor $2.5$.`
        }
      ],
      completionMessage: S`You combined the Pythagorean theorem with similarity scaling accurately.`
    },
    cliffhanger: {
      question: S`Polygons have straight edges and finite corners. What formulas govern a shape defined by constant distance from a single center?`,
      targetModuleId: 'geometry',
      targetTopicId: 'circles',
      label: S`Continue to Circles`
    }
  });

  applyEnrichment('geometry', 'circles', {
    formalDefinitions: [
      {
        term: 'Arc Length & Sector Area',
        symbol: S`$s = r\theta,\quad A = \frac{1}{2}r^2\theta$`,
        definition: S`For a circle of radius $r > 0$ and central angle $\theta$ measured in radians ($0 \le \theta \le 2\pi$), the intercepted arc has length $s = r\theta$ and the sector has area $A = \frac{1}{2}r^2\theta$.`
      },
      {
        term: 'Inscribed Angle Theorem',
        symbol: S`$\angle ABC = \frac{1}{2}\widehat{AC}$`,
        definition: S`An angle inscribed in a circle has measure equal to half the measure of its intercepted arc. In particular, an angle inscribed in a semicircle is a right angle ($90^\circ$).`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You are given a circle with radius $r = 10$ and a central angle of $72^\circ$, and asked for the sector area.`,
      options: [
        S`Multiply total circle area $\pi r^2$ by the angle fraction $\frac{72^\circ}{360^\circ} = \frac{1}{5}$`,
        S`Plug $\theta = 72$ directly into $\frac{1}{2} r^2 \theta$ without converting to radians`,
        S`Multiply circumference $2\pi r$ by $\frac{72^\circ}{360^\circ}$`,
        S`Compute $\frac{1}{2} r \cdot 72$`
      ],
      correctIndex: 0,
      explanation: S`Scaling $\pi r^2 = 100\pi$ by $\frac{72}{360} = \frac{1}{5}$ gives $20\pi$ directly, matching $\frac{1}{2}r^2\theta$ with $\theta = \frac{2\pi}{5}$ rad.`,
      wrongExplanations: {
        1: S`The formula $\frac{1}{2}r^2\theta$ strictly requires $\theta$ in radians; plugging degrees inflates the answer by $180/\pi \approx 57.3$.`,
        2: S`That computes arc length ($4\pi$), not sector area ($20\pi$).`,
        3: S`That lacks both the factor of $r$ for area dimensions and the radian conversion.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`A circle has radius $r = 12$ and a sector with central angle $60^\circ$.`,
      steps: [
        { given: S`The central angle represents $\frac{60^\circ}{360^\circ} = \frac{1}{6}$ of the full circle.` },
        {
          prompt: S`The arc length is $k\pi$. Enter the coefficient $k$.`,
          accept: [4],
          explanation: S`$s = \frac{1}{6}(2\pi \cdot 12) = 4\pi$, so $k = 4$.`,
          wrongHint: S`Compute one-sixth of the full circumference $24\pi$.`
        },
        {
          prompt: S`The sector area is $c\pi$. Enter the coefficient $c$.`,
          accept: [24],
          explanation: S`$A = \frac{1}{6}(\pi \cdot 12^2) = \frac{144\pi}{6} = 24\pi$, so $c = 24$.`,
          wrongHint: S`Compute one-sixth of the full area $144\pi$.`
        }
      ],
      completionMessage: S`You separated linear arc scaling from quadratic area scaling cleanly.`
    },
    cliffhanger: {
      question: S`Revolving or extruding flat shapes like circles lifts geometry into three dimensions. How do base area and height combine into volume and surface area?`,
      targetModuleId: 'geometry',
      targetTopicId: 'area-volume',
      label: S`Continue to Area & Volume`
    }
  });

  applyEnrichment('geometry', 'area-volume', {
    formalDefinitions: [
      {
        term: 'Cavalieri\'s Principle (Prisms & Cylinders)',
        symbol: S`$V = B h$`,
        definition: S`If two solids between parallel planes have equal cross-sectional areas at every height $z \in [0, h]$, they share the same volume. For prisms and cylinders of base area $B$ and perpendicular height $h$, $V = Bh$.`
      },
      {
        term: 'Cones, Pyramids & Spheres',
        symbol: S`$V_{\text{cone}} = \frac{1}{3}Bh,\quad V_{\text{sphere}} = \frac{4}{3}\pi r^3$`,
        definition: S`Every pyramid or cone with base area $B$ and perpendicular height $h$ has volume $\frac{1}{3}Bh$. A sphere of radius $r > 0$ has volume $\frac{4}{3}\pi r^3$ and surface area $4\pi r^2$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`If you triple every linear dimension (radius and height) of a closed metal cylinder, by what factor does its volume grow compared to its surface area?`,
      options: [
        S`Volume scales by $3^3 = 27$; surface area scales by $3^2 = 9$`,
        S`Both volume and surface area scale by $3$`,
        S`Volume scales by $3^2 = 9$; surface area scales by $3^3 = 27$`,
        S`Volume scales by $6$; surface area scales by $9$`
      ],
      correctIndex: 0,
      explanation: S`Under uniform similarity scaling by factor $k$, lengths scale by $k$, areas scale by $k^2$, and volumes scale by $k^3$. Here $k = 3$ gives $9$ and $27$.`,
      wrongExplanations: {
        1: S`Linear scaling applies to lengths like circumference, not area or volume.`,
        2: S`Area is 2D ($k^2$) and volume is 3D ($k^3$); this swaps them.`,
        3: S`Volume depends on $k^3 = 27$, not $2k = 6$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`A closed right circular cylinder has radius $r = 3$ and height $h = 10$.`,
      steps: [
        { given: S`The circular base area is $B = \pi r^2 = 9\pi$.` },
        {
          prompt: S`Its volume is $V = c\pi$. Enter $c$.`,
          accept: [90],
          explanation: S`$V = Bh = 9\pi \cdot 10 = 90\pi$.`,
          wrongHint: S`Multiply base area $9$ by height $10$.`
        },
        {
          prompt: S`Its total surface area (both circular caps plus the curved side) is $s\pi$. Enter $s$.`,
          accept: [78],
          explanation: S`$SA = 2\pi r^2 + 2\pi rh = 18\pi + 60\pi = 78\pi$.`,
          wrongHint: S`Add two base areas ($18\pi$) to the lateral area ($2\pi \cdot 3 \cdot 10 = 60\pi$).`
        }
      ],
      completionMessage: S`You computed both volume and full surface area without omitting either circular cap.`
    },
    cliffhanger: {
      question: S`Pure geometry measures shapes using lengths and angles alone. What happens when we place every point onto an $(x, y)$ grid so algebra can prove geometric theorems?`,
      targetModuleId: 'geometry',
      targetTopicId: 'coordinate-geometry',
      label: S`Continue to Coordinate Geometry`
    }
  });

  applyEnrichment('geometry', 'coordinate-geometry', {
    formalDefinitions: [
      {
        term: 'Euclidean Distance & Midpoint',
        symbol: S`$d = \sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$`,
        definition: S`For any two points $P(x_1, y_1)$ and $Q(x_2, y_2)$ in $\mathbb{R}^2$, the distance between them is $d(P, Q) = \sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$, and the midpoint is $M = \left(\frac{x_1+x_2}{2}, \frac{y_1+y_2}{2}\right)$.`
      },
      {
        term: 'Standard Equation of a Circle',
        symbol: S`$(x - h)^2 + (y - k)^2 = r^2$`,
        definition: S`The locus of all points $(x, y) \in \mathbb{R}^2$ at fixed distance $r > 0$ from center $(h, k)$ satisfies $(x - h)^2 + (y - k)^2 = r^2$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Given the endpoints of a circle's diameter $A(-2, 1)$ and $B(4, 9)$, how do you write its equation in standard form?`,
      options: [
        S`Find the midpoint $(1, 5)$ for the center and compute half of $d(A, B)$ for the radius $r$`,
        S`Use $A(-2, 1)$ as the center and $d(A, B)$ as the radius`,
        S`Compute the slope of $AB$ and plug it into $(x-h)^2 + (y-k)^2 = r^2$`,
        S`Subtract coordinates to get center $(6, 8)$`
      ],
      correctIndex: 0,
      explanation: S`The center is the midpoint $\left(\frac{-2+4}{2}, \frac{1+9}{2}\right) = (1, 5)$, and the radius is $r = \frac{1}{2}\sqrt{6^2 + 8^2} = 5$, giving $(x - 1)^2 + (y - 5)^2 = 25$.`,
      wrongExplanations: {
        1: S`That puts the center on the circle boundary and doubles the radius.`,
        2: S`Slope determines line direction, not circle radius or center.`,
        3: S`Subtracting coordinates gives the displacement vector $\overrightarrow{AB}$, not the midpoint.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`For points $A(-1, 2)$ and $B(5, 10)$, compute the midpoint $x$-coordinate and the distance $AB$.`,
      steps: [
        { given: S`The coordinate changes are $\Delta x = 5 - (-1) = 6$ and $\Delta y = 10 - 2 = 8$.` },
        {
          prompt: S`Compute the $x$-coordinate of the midpoint $M$ of segment $AB$.`,
          accept: [2],
          explanation: S`$x_M = \frac{-1 + 5}{2} = 2$. (And $y_M = 6$, so $M = (2, 6)$.)`,
          wrongHint: S`Average the two $x$-coordinates: $(-1 + 5) / 2$.`
        },
        {
          prompt: S`Compute the Euclidean distance $d(A, B)$.`,
          accept: [10],
          explanation: S`$\sqrt{6^2 + 8^2} = \sqrt{36 + 64} = \sqrt{100} = 10$.`,
          wrongHint: S`Apply $\sqrt{(\Delta x)^2 + (\Delta y)^2}$ to $6$ and $8$.`
        }
      ],
      completionMessage: S`You used coordinate averaging for the midpoint and the Pythagorean theorem for distance.`
    },
    cliffhanger: {
      question: S`Equations like $x^2 + y^2 = r^2$ introduce powers higher than 1. What systematic laws let you multiply, divide, and simplify polynomials with arbitrary integer exponents?`,
      targetModuleId: 'intermediate-algebra',
      targetTopicId: 'polynomials-exponents',
      label: S`Start Intermediate Algebra`
    }
  });

  /* ============================================================
     4. INTERMEDIATE ALGEBRA (4 topics)
     ============================================================ */
  applyEnrichment('intermediate-algebra', 'polynomials-exponents', {
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Which step properly starts simplifying $(x^2 y^{-3})^{-2}$ with positive exponents only?`,
      options: [
        S`Multiply every inner exponent by $-2$ to obtain $x^{-4} y^6 = \frac{y^6}{x^4}$`,
        S`Add $-2$ to each exponent to obtain $x^0 y^{-5}$`,
        S`Move the expression to the denominator and keep the outer $-2$ exponent`,
        S`Apply the rule $(a + b)^n = a^n + b^n$ to separate $x$ and $y$`
      ],
      correctIndex: 0,
      explanation: S`Power of a product distributes the exponent across factors, and power of a power multiplies exponents: $(x^2)^{-2}(y^{-3})^{-2} = x^{-4}y^6 = \frac{y^6}{x^4}$.`,
      wrongExplanations: {
        1: S`Exponents add when multiplying matching bases ($x^a x^b = x^{a+b}$), not when raising a power to a power.`,
        2: S`Flipping the fraction changes the outer exponent from $-2$ to $+2$, not keeping $-2$.`,
        3: S`The terms $x^2$ and $y^{-3}$ are multiplied, not added.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Simplify $\frac{(2x^3 y^{-2})^3}{4x^4 y^{-1}}$ to the form $a x^p y^q$.`,
      steps: [
        { given: S`Raise each factor in the numerator to the 3rd power: $(2x^3 y^{-2})^3 = 8x^9 y^{-6}$.` },
        {
          prompt: S`Enter the simplified numeric coefficient $a = \frac{8}{4}$.`,
          accept: [2],
          explanation: S`$8 / 4 = 2$.`,
          wrongHint: S`Remember $2^3 = 8$, then divide by $4$.`
        },
        {
          prompt: S`Enter the exponent $q$ on $y$ after dividing $y^{-6}$ by $y^{-1}$.`,
          accept: [-5],
          explanation: S`Subtract exponents: $-6 - (-1) = -6 + 1 = -5$, yielding $2x^5 y^{-5} = \frac{2x^5}{y^5}$.`,
          wrongHint: S`Compute $-6 - (-1)$.`
        }
      ],
      completionMessage: S`You distributed the power and subtracted negative exponents accurately.`
    },
    cliffhanger: {
      question: S`Expanding polynomials is automatic multiplication. How do you run that process in reverse to break a polynomial back into simpler factors?`,
      targetModuleId: 'intermediate-algebra',
      targetTopicId: 'factoring',
      label: S`Continue to Factoring`
    }
  });

  applyEnrichment('intermediate-algebra', 'factoring', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Breaking Numbers by Shape</h4>
    <p>Multiplying $(x + 2)(x + 5)$ to get $x^2 + 7x + 10$ takes two seconds, much like multiplying $13 \times 17 = 221$. Factoring reverses the arrow to reveal hidden roots, turning $x^2 + 7x + 10 = 0$ into two trivial equations.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Before trying any special pattern on $3x^3 - 12x$, which factoring step must come first?`,
      options: [
        S`Factor out the greatest common factor $3x$, leaving $3x(x^2 - 4)$, then factor the difference of squares`,
        S`Apply the ac-method directly with $a = 3$ and $c = -12$`,
        S`Assume it is a sum of cubes`,
        S`Apply the quadratic formula to a cubic polynomial`
      ],
      correctIndex: 0,
      explanation: S`Pulling out the GCF $3x$ exposes $x^2 - 4 = (x - 2)(x + 2)$, giving the complete factorization $3x(x - 2)(x + 2)$.`,
      wrongExplanations: {
        1: S`The ac-method applies to quadratics $ax^2 + bx + c$, not cubics with a missing constant term.`,
        2: S`Neither exponent is $3$ after factoring $x$, and the sign is minus.`,
        3: S`The quadratic formula solves degree-2 equations, not degree-3 directly.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Factor $6x^2 + 11x - 10 = 0$ by grouping to find both real roots.`,
      steps: [
        { given: S`Compute $ac = 6(-10) = -60$. Split $11x$ into $15x - 4x$ because $15(-4) = -60$ and $15 + (-4) = 11$. Grouping gives $(3x - 2)(2x + 5) = 0$.` },
        {
          prompt: S`Find the positive root from $3x - 2 = 0$ (enter a fraction a/b).`,
          accept: ['2/3'],
          explanation: S`$3x = 2 \implies x = \frac{2}{3}$.`,
          wrongHint: S`Solve $3x - 2 = 0$ for $x$.`
        },
        {
          prompt: S`Find the negative root from $2x + 5 = 0$ (enter a fraction or decimal).`,
          accept: ['-5/2', -2.5],
          explanation: S`$2x = -5 \implies x = -\frac{5}{2} = -2.5$.`,
          wrongHint: S`Solve $2x + 5 = 0$ for $x$.`
        }
      ],
      completionMessage: S`You factored a non-monic quadratic by grouping and extracted both exact roots.`
    },
    cliffhanger: {
      question: S`Factoring works cleanly whenever roots are rational. What universal formula solves $ax^2 + bx + c = 0$ even when factoring fails completely?`,
      targetModuleId: 'intermediate-algebra',
      targetTopicId: 'quadratic-equations',
      label: S`Continue to Quadratic Equations`
    }
  });

  applyEnrichment('intermediate-algebra', 'quadratic-equations', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Completing the Square</h4>
    <p>Babylonian scribes solved area problems like $x^2 + 6x = 40$ by cutting the $6x$ rectangle in half, swinging one strip to the bottom, and filling the missing $3 \times 3$ corner. That literal geometric corner is where the quadratic formula comes from.</p></div>`,
    formalDefinitions: [
      {
        term: 'Quadratic Formula',
        symbol: S`$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$`,
        definition: S`For any real or complex coefficients with $a \neq 0$, the solutions of $ax^2 + bx + c = 0$ are given by $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$.`
      },
      {
        term: 'Discriminant Classification',
        symbol: S`$\Delta = b^2 - 4ac$`,
        definition: S`For real coefficients $a \neq 0, b, c$: $\Delta > 0$ yields two distinct real roots; $\Delta = 0$ yields one repeated real root; $\Delta < 0$ yields two complex conjugate roots.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You only need to determine how many real $x$-intercepts the parabola $y = 3x^2 - 4x + 5$ has, without finding their exact values.`,
      options: [
        S`Evaluate the discriminant $\Delta = b^2 - 4ac = 16 - 60 = -44 < 0$ and conclude zero real intercepts`,
        S`Attempt to factor $3x^2 - 4x + 5$ over the integers`,
        S`Compute the $y$-intercept at $x = 0$`,
        S`Set the derivative to zero and ignore the vertical shift`
      ],
      correctIndex: 0,
      explanation: S`The sign of $\Delta = (-4)^2 - 4(3)(5) = -44 < 0$ instantly classifies the equation as having zero real roots.`,
      wrongExplanations: {
        1: S`Failing to factor over $\mathbb{Z}$ does not distinguish irrational real roots ($\Delta > 0$) from complex roots ($\Delta < 0$).`,
        2: S`The $y$-intercept $5$ tells you where the curve crosses the $y$-axis, not whether it dips below the $x$-axis.`,
        3: S`Ignoring the vertical shift loses whether the vertex sits above or below $y = 0$.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Solve $x^2 - 6x + 5 = 0$ by completing the square.`,
      steps: [
        { given: S`Move the constant to the right: $x^2 - 6x = -5$, then add $(-6/2)^2 = 9$ to both sides.` },
        {
          prompt: S`Rewrite as $(x - 3)^2 = k$. Enter $k$.`,
          accept: [4],
          explanation: S`$-5 + 9 = 4$, giving $(x - 3)^2 = 4$.`,
          wrongHint: S`Combine $-5$ and $+9$ on the right-hand side.`
        },
        {
          prompt: S`Take square roots and find the larger solution $x$.`,
          accept: [5],
          explanation: S`$x - 3 = \pm 2 \implies x = 5$ or $x = 1$. The larger root is $5$.`,
          wrongHint: S`Add $3$ to $+2$.`
        }
      ],
      completionMessage: S`You completed the square and recovered the exact real root from symmetry around $x = 3$.`
    },
    cliffhanger: {
      question: S`When you divide one polynomial by another, you create rational expressions. What new hazard appears whenever a variable sits in the denominator?`,
      targetModuleId: 'intermediate-algebra',
      targetTopicId: 'rational-expressions',
      label: S`Continue to Rational Expressions`
    }
  });

  applyEnrichment('intermediate-algebra', 'rational-expressions', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: The Ghost Solution</h4>
    <p>Clearing denominators in $\frac{x}{x-3} = \frac{3}{x-3} + 2$ yields $x = 3$. Plugging $3$ back into the original equation gives division by zero. Algebraic steps that multiply by expressions containing $x$ can invent phantom solutions.</p></div>`,
    formalDefinitions: [
      {
        term: 'Domain of a Rational Expression',
        symbol: S`$\operatorname{dom}\!\left(\frac{P(x)}{Q(x)}\right) = \{x : Q(x) \neq 0\}$`,
        definition: S`For polynomials $P, Q$ with $Q$ not identically zero, every real value satisfying $Q(x) = 0$ is excluded from the domain. Cancellation of common factors must preserve these exclusions.`
      },
      {
        term: 'Extraneous Solution',
        symbol: S`$x_0 \in \text{derived},\; Q(x_0) = 0$`,
        definition: S`A value obtained after multiplying an equation by a variable expression $Q(x)$ that fails to satisfy the original equation because $Q(x_0) = 0$. Every candidate root must be checked against domain exclusions.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To simplify $\frac{x^2 - 9}{x^2 - 5x + 6}$ correctly, which mistake must you avoid?`,
      options: [
        S`Do not cancel $x^2$ terms individually; factor completely into $\frac{(x-3)(x+3)}{(x-3)(x-2)}$ and record $x \neq 2, 3$`,
        S`Cancel $x^2$ over $x^2$ to get $\frac{-9}{-5x + 6}$`,
        S`Drop the exclusion $x \neq 3$ permanently after canceling $(x-3)$`,
        S`Multiply numerator and denominator by $0$`
      ],
      correctIndex: 0,
      explanation: S`Only common multiplicative factors can cancel. Factoring yields $\frac{x+3}{x-2}$ for $x \neq 2, 3$.`,
      wrongExplanations: {
        1: S`$x^2$ is an additive term, not a factor of the numerator or denominator.`,
        2: S`Even after canceling, the original expression remains undefined at $x = 3$ (a removable hole).`,
        3: S`Multiplying by $0/0$ is undefined.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Solve the rational equation $\frac{x}{x - 3} = \frac{3}{x - 3} + 2$ over $\mathbb{R}$.`,
      steps: [
        { given: S`First record the domain restriction: $x \neq 3$. Multiply both sides by $(x - 3)$ to obtain $x = 3 + 2(x - 3)$.` },
        {
          prompt: S`Solve the derived linear equation $x = 3 + 2x - 6$ for $x$.`,
          accept: [3],
          explanation: S`$x = 2x - 3 \implies x = 3$.`,
          wrongHint: S`Combine $3 - 6 = -3$, then solve $x = 2x - 3$.`
        },
        {
          prompt: S`Compare $x = 3$ with the domain restriction. How many valid real solutions does the original equation have?`,
          accept: [0],
          explanation: S`$x = 3$ makes the denominator $x - 3 = 0$, so it is extraneous. The equation has $0$ valid solutions.`,
          wrongHint: S`Check whether $x = 3$ is permitted in $\frac{x}{x-3}$.`
        }
      ],
      completionMessage: S`You caught the extraneous solution by enforcing the domain restriction before concluding.`
    },
    cliffhanger: {
      question: S`You have mastered factoring and rational expressions. How do higher-degree polynomial identities like $(a+b)^3$ and synthetic division unify factoring across every degree?`,
      targetModuleId: 'algebra-advanced',
      targetTopicId: 'polynomials-factoring',
      label: S`Continue to Advanced Algebra`
    }
  });

  /* ============================================================
     5. ALGEBRA ADVANCED (3 topics)
     ============================================================ */
  applyEnrichment('algebra-advanced', 'polynomials-factoring', {
    formalDefinitions: [
      {
        term: 'Remainder & Factor Theorems',
        symbol: S`$P(c) = 0 \iff (x - c) \mid P(x)$`,
        definition: S`For any polynomial $P(x)$ over $\mathbb{R}$ or $\mathbb{C}$ and constant $c$, dividing $P(x)$ by $(x - c)$ leaves remainder $P(c)$. Hence $(x - c)$ is a factor of $P(x)$ if and only if $P(c) = 0$.`
      },
      {
        term: 'Rational Root Theorem',
        symbol: S`$\frac{p}{q} \implies p \mid a_0,\; q \mid a_n$`,
        definition: S`If $P(x) = a_n x^n + \dots + a_0$ has integer coefficients ($a_n, a_0 \neq 0$) and $\frac{p}{q}$ is a reduced rational root, then $p$ divides $a_0$ and $q$ divides $a_n$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You need to find the remainder when $P(x) = 2x^5 - 7x^3 + 4x - 9$ is divided by $(x - 1)$.`,
      options: [
        S`Apply the Remainder Theorem and evaluate $P(1) = 2 - 7 + 4 - 9 = -10$`,
        S`Perform full polynomial long division across five terms`,
        S`Substitute $x = -1$ into $P(x)$`,
        S`Apply the quadratic formula to the leading terms`
      ],
      correctIndex: 0,
      explanation: S`The Remainder Theorem delivers the exact remainder directly via $P(1) = -10$ in one second, avoiding division errors.`,
      wrongExplanations: {
        1: S`Long division works eventually, yet invites arithmetic errors across degree-5 placeholders.`,
        2: S`Dividing by $(x - c)$ requires evaluating $P(+c)$, so $x - 1$ corresponds to $x = 1$, not $-1$.`,
        3: S`The quadratic formula solves degree-2 roots, not degree-5 remainders.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Factor $P(x) = x^3 - 6x^2 + 11x - 6$ completely using the Factor Theorem.`,
      steps: [
        { given: S`Check $x = 1$: $P(1) = 1 - 6 + 11 - 6 = 0$, so $(x - 1)$ is a factor. Synthetic division by $1$ yields coefficients $1, -5, 6$, i.e., $Q(x) = x^2 + bx + 6$.` },
        {
          prompt: S`Enter the middle coefficient $b$ of the quadratic quotient $Q(x)$.`,
          accept: [-5],
          explanation: S`Synthetic division gives $1, \;(-6 + 1) = -5,\; (11 - 5) = 6$, so $Q(x) = x^2 - 5x + 6$.`,
          wrongHint: S`Add $-6$ and $1 \cdot 1$ in synthetic division.`
        },
        {
          prompt: S`Factor $Q(x) = x^2 - 5x + 6 = (x - 2)(x - 3)$. Enter the largest root of $P(x)$.`,
          accept: [3],
          explanation: S`The complete set of roots is $\{1, 2, 3\}$; the largest root is $3$.`,
          wrongHint: S`Identify the largest value among $1, 2, 3$.`
        }
      ],
      completionMessage: S`You depressed a cubic into a quadratic via the Factor Theorem and extracted all three roots.`
    },
    cliffhanger: {
      question: S`Once you can factor degree-3 and degree-4 polynomials, how do symmetric sums and products of roots reveal properties of a quadratic without solving for the roots individually?`,
      targetModuleId: 'algebra-advanced',
      targetTopicId: 'quadratic-equations',
      label: S`Continue to Quadratic Equations`
    }
  });

  applyEnrichment('algebra-advanced', 'quadratic-equations', {
    formalDefinitions: [
      {
        term: 'Vieta\'s Formulas (Quadratic)',
        symbol: S`$r_1 + r_2 = -\frac{b}{a},\quad r_1 r_2 = \frac{c}{a}$`,
        definition: S`If $r_1, r_2 \in \mathbb{C}$ are the roots (counted with multiplicity) of $ax^2 + bx + c = 0$ with $a \neq 0$, then their sum is $-b/a$ and their product is $c/a$.`
      },
      {
        term: 'Vertex Form',
        symbol: S`$f(x) = a(x - h)^2 + k$`,
        definition: S`For $a \neq 0$, $f(x) = ax^2 + bx + c$ has vertex $(h, k)$ where $h = -\frac{b}{2a}$ and $k = f(h)$. This is a global minimum if $a > 0$ and a global maximum if $a < 0$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`If $r_1$ and $r_2$ are the roots of $3x^2 - 7x + 11 = 0$, what is the cleanest way to compute $r_1^2 + r_2^2$?`,
      options: [
        S`Use Vieta's formulas in the identity $r_1^2 + r_2^2 = (r_1 + r_2)^2 - 2r_1 r_2$`,
        S`Compute both complex roots via the quadratic formula, square each separately, and add`,
        S`Factor $3x^2 - 7x + 11$ over the integers`,
        S`Square the sum alone: $(r_1 + r_2)^2$`
      ],
      correctIndex: 0,
      explanation: S`Here $r_1 + r_2 = 7/3$ and $r_1 r_2 = 11/3$, so $r_1^2 + r_2^2 = 49/9 - 22/3 = -17/9$ without touching $\sqrt{-83}$.`,
      wrongExplanations: {
        1: S`Explicit complex arithmetic works yet is slow and error-prone compared to symmetric polynomials.`,
        2: S`The discriminant is $49 - 132 = -83 < 0$, so no integer or even real factors exist.`,
        3: S`$(r_1 + r_2)^2 = r_1^2 + 2r_1 r_2 + r_2^2$ includes an extra $+2r_1 r_2$ cross term.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Let $r_1, r_2$ be the roots of $2x^2 - 10x + 12 = 0$. Use Vieta's formulas to evaluate symmetric expressions.`,
      steps: [
        { given: S`Vieta gives $r_1 + r_2 = -\frac{-10}{2} = 5$ and $r_1 r_2 = \frac{12}{2} = 6$.` },
        {
          prompt: S`Compute $r_1^2 + r_2^2 = (r_1 + r_2)^2 - 2r_1 r_2$.`,
          accept: [13],
          explanation: S`$5^2 - 2(6) = 25 - 12 = 13$.`,
          wrongHint: S`Subtract $2 \cdot 6$ from $5^2$.`
        },
        {
          prompt: S`Compute $\frac{1}{r_1} + \frac{1}{r_2}$ as a reduced fraction (a/b).`,
          accept: ['5/6'],
          explanation: S`$\frac{1}{r_1} + \frac{1}{r_2} = \frac{r_1 + r_2}{r_1 r_2} = \frac{5}{6}$.`,
          wrongHint: S`Combine over the common denominator $r_1 r_2$.`
        }
      ],
      completionMessage: S`You computed both symmetric expressions directly from the coefficients.`
    },
    cliffhanger: {
      question: S`Polynomial equations hold the variable in the base. What completely new inverse operation is required when the unknown moves into the exponent, as in $2^x = 17$?`,
      targetModuleId: 'algebra-advanced',
      targetTopicId: 'exponents-logarithms',
      label: S`Continue to Exponents & Logarithms`
    }
  });

  applyEnrichment('algebra-advanced', 'exponents-logarithms', {
    formalDefinitions: [
      {
        term: 'Logarithm as Inverse Exponential',
        symbol: S`$\log_b(y) = x \iff b^x = y$`,
        definition: S`For base $b > 0, b \neq 1$ and argument $y > 0$, $\log_b(y)$ is the unique real exponent $x$ satisfying $b^x = y$. Its domain is $(0, \infty)$ and its range is $(-\infty, \infty)$.`
      },
      {
        term: 'Change-of-Base & Log Laws',
        symbol: S`$\log_b(u) = \frac{\ln u}{\ln b},\quad \log_b(uv) = \log_b u + \log_b v$`,
        definition: S`For $u, v > 0$, $b > 0, b \neq 1$, and any $k \in \mathbb{R}$: $\log_b(uv) = \log_b u + \log_b v$, $\log_b(u/v) = \log_b u - \log_b v$, and $\log_b(u^k) = k\log_b u$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To solve $\log_3(x) + \log_3(x - 2) = 1$, which domain check protects you from accepting an invalid root?`,
      options: [
        S`Require both original arguments positive ($x > 0$ and $x - 2 > 0$, so $x > 2$) before rejecting roots of $x^2 - 2x - 3 = 0$`,
        S`Check only that the combined product $x(x - 2) > 0$`,
        S`Require $x$ to be a power of $3$`,
        S`Replace $\log_3(x) + \log_3(x - 2)$ with $\log_3(2x - 2)$`
      ],
      correctIndex: 0,
      explanation: S`Solving $x(x - 2) = 3$ yields $x = 3$ and $x = -1$. At $x = -1$, the product $(-1)(-3) = 3$ is positive, yet both original logs are undefined. Only $x = 3$ satisfies $x > 2$.`,
      wrongExplanations: {
        1: S`Checking only the product misses $x = -1$, where two negative arguments multiply to a positive value.`,
        2: S`Log arguments can be any positive real number, not just integer powers of $3$.`,
        3: S`The sum of logs equals the log of the product, never the log of the sum.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Solve $\log_2(x - 1) + \log_2(x - 3) = 3$ over $\mathbb{R}$.`,
      steps: [
        { given: S`Enforce domain $x - 1 > 0$ and $x - 3 > 0$, so $x > 3$. Combine logs: $\log_2\!\big((x - 1)(x - 3)\big) = 3$.` },
        {
          prompt: S`Convert to exponential form: $(x - 1)(x - 3) = k$. Enter $k = 2^3$.`,
          accept: [8],
          explanation: S`$2^3 = 8$, giving $x^2 - 4x + 3 = 8$, or $x^2 - 4x - 5 = 0$.`,
          wrongHint: S`Compute $2^3$.`
        },
        {
          prompt: S`Factor $(x - 5)(x + 1) = 0$ and enter the single valid solution satisfying $x > 3$.`,
          accept: [5],
          explanation: S`Reject $x = -1$ because it violates $x > 3$. The unique valid solution is $x = 5$.`,
          wrongHint: S`Check which of $5$ and $-1$ satisfies the original domain $x > 3$.`
        }
      ],
      completionMessage: S`You enforced the original log domain and eliminated the extraneous negative root.`
    },
    cliffhanger: {
      question: S`Every algebraic rule you learned describes a rule assigning inputs to outputs. How do domain, range, and composition let you build complex models out of simple functions?`,
      targetModuleId: 'precalculus',
      targetTopicId: 'functions-domain-range',
      label: S`Start Precalculus`
    }
  });

  /* ============================================================
     6. PRECALCULUS (7 topics)
     ============================================================ */
  applyEnrichment('precalculus', 'functions-domain-range', {
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To find the domain of $h(x) = \frac{\sqrt{x - 2}}{x - 5}$ over $\mathbb{R}$, which constraints must hold simultaneously?`,
      options: [
        S`$x - 2 \ge 0$ AND $x - 5 \neq 0$, yielding $[2, 5) \cup (5, \infty)$`,
        S`$x - 2 > 0$ only, ignoring the denominator`,
        S`$x - 5 \neq 0$ only, ignoring the square root`,
        S`$x - 2 \ge 0$ OR $x - 5 \neq 0$ (union instead of intersection)`
      ],
      correctIndex: 0,
      explanation: S`A quotient involving a radical requires the radicand to be non-negative AND the denominator to be nonzero, giving $[2, 5) \cup (5, \infty)$.`,
      wrongExplanations: {
        1: S`Omitting $x \neq 5$ permits division by zero, and strict $> 0$ needlessly excludes $x = 2$ where $h(2) = 0$.`,
        2: S`Omitting $x \ge 2$ allows square roots of negative numbers.`,
        3: S`Using OR allows inputs where one part fails (for instance $x = 0$ makes $\sqrt{-2}$ non-real even though $-5 \neq 0$).`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Given $f(x) = 2x + 3$ and $g(x) = x^2 - 1$, evaluate the composition $(f \circ g)(3)$.`,
      steps: [
        { given: S`Composition works inside-out: $(f \circ g)(3) = f(g(3))$. First evaluate the inner function $g(3) = 3^2 - 1$.` },
        {
          prompt: S`Enter the value of $g(3)$.`,
          accept: [8],
          explanation: S`$g(3) = 9 - 1 = 8$.`,
          wrongHint: S`Compute $3^2 - 1$.`
        },
        {
          prompt: S`Now feed $8$ into $f(x) = 2x + 3$ to find $(f \circ g)(3)$.`,
          accept: [19],
          explanation: S`$f(8) = 2(8) + 3 = 19$.`,
          wrongHint: S`Substitute $8$ into $2x + 3$.`
        }
      ],
      completionMessage: S`You evaluated the composite function strictly from the inside out.`
    },
    cliffhanger: {
      question: S`Once you understand a single parent graph like $y = f(x)$, how do simple algebraic tweaks like $f(x - h)$ and $a f(x) + k$ shift, stretch, and reflect its entire shape?`,
      targetModuleId: 'precalculus',
      targetTopicId: 'graph-transformations',
      label: S`Continue to Graph Transformations`
    }
  });

  applyEnrichment('precalculus', 'graph-transformations', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why $f(x - 3)$ Shifts Right</h4>
    <p>Subtracting $3$ looks like moving left, yet the graph of $y = (x - 3)^2$ lands three units to the right of $y = x^2$. Why? Because $x$ must now be $3$ larger to feed the exact same input into the parent function $f$.</p></div>`,
    formalDefinitions: [
      {
        term: 'Rigid Translations',
        symbol: S`$y = f(x - h) + k$`,
        definition: S`For constants $h, k \in \mathbb{R}$, every point $(x_0, y_0)$ on the graph of $y = f(x)$ maps to $(x_0 + h, y_0 + k)$ on $y = f(x - h) + k$ (horizontal shift by $h$, vertical shift by $k$).`
      },
      {
        term: 'Scaling & Reflection',
        symbol: S`$y = a\,f(bx)$`,
        definition: S`For nonzero $a, b \in \mathbb{R}$, every point $(x_0, y_0)$ maps to $(x_0 / b, a y_0)$. Negative $a$ reflects across the $x$-axis; negative $b$ reflects across the $y$-axis.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To graph $g(x) = -2f(x - 3) + 5$ from $f(x)$, which sequence of vertical transformations produces the exact right height?`,
      options: [
        S`Stretch vertically by $2$ and reflect across the $x$-axis first, then shift up by $5$`,
        S`Shift up by $5$ first, then multiply the entire shifted value by $-2$`,
        S`Shift left by $3$, stretch by $2$, and ignore the negative sign`,
        S`Reflect across the $y$-axis and shift down by $5$`
      ],
      correctIndex: 0,
      explanation: S`Order of operations applies scaling/reflection ($-2f$) before vertical translation ($+5$). Applying them in reverse produces $-2(f + 5) = -2f - 10$.`,
      wrongExplanations: {
        1: S`Multiplying after shifting up $5$ shifts the graph to $-10$ instead of $+5$.`,
        2: S`$x - 3$ shifts right by $3$, and the minus sign outside flips the graph vertically.`,
        3: S`The negative sign multiplies the output (vertical flip across the $x$-axis), not the input.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`The point $(1, 4)$ lies on the graph of $y = f(x)$. Find its image $(x', y')$ on $g(x) = -2f(x - 3) + 5$.`,
      steps: [
        { given: S`Match inner arguments: $x' - 3 = 1 \implies x' = 4$ (shift right by 3).` },
        {
          prompt: S`Compute the vertically stretched and reflected value $-2 \cdot f(1)$.`,
          accept: [-8],
          explanation: S`$-2 \cdot 4 = -8$.`,
          wrongHint: S`Multiply the original $y$-coordinate $4$ by $-2$.`
        },
        {
          prompt: S`Add the vertical shift $+5$ to find the final $y$-coordinate $y'$.`,
          accept: [-3],
          explanation: S`$y' = -8 + 5 = -3$, so $(1, 4)$ maps to $(4, -3)$.`,
          wrongHint: S`Add $5$ to $-8$.`
        }
      ],
      completionMessage: S`You mapped both horizontal and vertical coordinates using exact transformation order.`
    },
    cliffhanger: {
      question: S`Polynomials grow as powers $x^n$. What happens when growth compounds continuously at a rate proportional to the current amount?`,
      targetModuleId: 'precalculus',
      targetTopicId: 'exponentials-logarithms',
      label: S`Continue to Exponentials & Logarithms`
    }
  });

  applyEnrichment('precalculus', 'exponentials-logarithms', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: The Constant Doubling Clock</h4>
    <p>A linear savings account adds &#36;100 every year. An exponential account doubles every 10 years. Even if the exponential account starts with a penny, it eventually overtakes every polynomial ever written.</p></div>`,
    formalDefinitions: [
      {
        term: 'Exponential Growth / Decay',
        symbol: S`$P(t) = P_0 e^{rt},\quad P_0 > 0$`,
        definition: S`For initial amount $P_0 > 0$ and continuous rate $r \in \mathbb{R}$, $P(t)$ grows exponentially when $r > 0$ and decays when $r < 0$. Its doubling time ($r > 0$) is $T_2 = \frac{\ln 2}{r}$.`
      },
      {
        term: 'Natural Logarithm',
        symbol: S`$\ln(e^x) = x,\quad e^{\ln y} = y$`,
        definition: S`The logarithm with base $e \approx 2.71828$, defined for $y > 0$ and taking values across all of $\mathbb{R}$. It is the exact inverse function of $e^x$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`A quantity obeys $P(t) = 500 e^{0.04t}$. You need to find the exact time $t$ when it reaches $2000$.`,
      options: [
        S`Divide both sides by $500$ to isolate $e^{0.04t} = 4$, then take $\ln$ of both sides`,
        S`Take $\ln$ directly of $500 + e^{0.04t}$ as if $\ln$ distributes over multiplication without separating $500$`,
        S`Divide $2000$ by $0.04$ directly`,
        S`Take the square root of $4$`
      ],
      correctIndex: 0,
      explanation: S`Isolating the exponential gives $e^{0.04t} = 4$, so $0.04t = \ln 4$ and $t = \frac{\ln 4}{0.04} = 25\ln 4$.`,
      wrongExplanations: {
        1: S`While $\ln(500e^{0.04t}) = \ln 500 + 0.04t$ works if handled properly, isolating $e^{0.04t} = 4$ first avoids extra log terms.`,
        2: S`That treats exponential growth as linear growth $0.04t = 2000$.`,
        3: S`The variable $t$ sits in the exponent, not as a base squared.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`A bacteria colony doubles every $5$ hours according to $P(t) = 100 \cdot 2^{t/5}$.`,
      steps: [
        { given: S`Every $5$-hour interval multiplies the population by $2$.` },
        {
          prompt: S`Compute the population at $t = 15$ hours.`,
          accept: [800],
          explanation: S`$15 / 5 = 3$ doubling intervals, so $P(15) = 100 \cdot 2^3 = 800$.`,
          wrongHint: S`Compute $100 \cdot 2^{15/5}$.`
        },
        {
          prompt: S`At what time $t$ (in hours) does the population reach $3200$?`,
          accept: [25],
          explanation: S`$\frac{3200}{100} = 32 = 2^5$, so $t/5 = 5$ and $t = 25$ hours.`,
          wrongHint: S`Solve $2^{t/5} = 32$ by writing $32$ as a power of $2$.`
        }
      ],
      completionMessage: S`You moved fluently forward (evaluating $P(t)$) and backward (solving for $t$).`
    },
    cliffhanger: {
      question: S`Exponentials shoot upward without bounds or breaks. What happens to the graph of a rational function $\frac{P(x)}{Q(x)}$ when $Q(x)$ approaches zero?`,
      targetModuleId: 'precalculus',
      targetTopicId: 'poly-rational-graphs',
      label: S`Continue to Polynomial & Rational Graphs`
    }
  });

  applyEnrichment('precalculus', 'poly-rational-graphs', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Holes vs. Cliffs</h4>
    <p>Both $f(x) = \frac{x^2 - 4}{x - 2}$ and $g(x) = \frac{1}{x - 2}$ are undefined at $x = 2$. Yet $f(x)$ quietly skips a single missing dot on a straight line, while $g(x)$ explodes vertically to $\pm\infty$. Factoring reveals which zeros cancel and which become walls.</p></div>`,
    formalDefinitions: [
      {
        term: 'Vertical Asymptote vs. Hole',
        symbol: S`$Q(c) = 0$`,
        definition: S`For a rational function $R(x) = P(x)/Q(x)$ reduced to lowest terms: zeros of the reduced denominator create vertical asymptotes, whereas common factors $(x - c)$ canceled from both $P$ and $Q$ create removable holes (provided the multiplicity in $P$ is at least that in $Q$).`
      },
      {
        term: 'Horizontal Asymptote Test',
        symbol: S`$\deg P \text{ vs. } \deg Q$`,
        definition: S`Let $a_n x^n$ and $b_m x^m$ be the leading terms of $P$ and $Q$. If $n < m$, the horizontal asymptote is $y = 0$; if $n = m$, it is $y = a_n / b_m$; if $n > m$, no horizontal asymptote exists.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`For $R(x) = \frac{2x^3 - 5x}{x^3 + 4x^2 - 1}$, how do you find the horizontal asymptote as $x \to \pm\infty$?`,
      options: [
        S`Compare degrees ($\deg P = \deg Q = 3$) and take the ratio of leading coefficients: $y = \frac{2}{1} = 2$`,
        S`Set the denominator equal to zero`,
        S`Evaluate $R(0)$ to get $y = 0$`,
        S`Cancel $x^3$ with $x^3$ and read the constant ratio $\frac{-5}{-1} = 5$`
      ],
      correctIndex: 0,
      explanation: S`As $|x| \to \infty$, leading terms dominate, giving $R(x) \approx \frac{2x^3}{x^3} = 2$.`,
      wrongExplanations: {
        1: S`Zeros of the denominator locate vertical asymptotes or holes, not horizontal end behavior.`,
        2: S`$R(0)$ is the $y$-intercept, unrelated to behavior as $x \to \pm\infty$.`,
        3: S`Lower-degree terms vanish relative to $x^3$ at infinity; their ratio is irrelevant.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Analyze the rational function $R(x) = \frac{3x^2 - 12}{x^2 + x - 6}$.`,
      steps: [
        { given: S`Factor completely: $R(x) = \frac{3(x - 2)(x + 2)}{(x + 3)(x - 2)}$. The common factor $(x - 2)$ creates a removable hole at $x = 2$, leaving $\frac{3(x + 2)}{x + 3}$.` },
        {
          prompt: S`At what $x$-value does the vertical asymptote lie?`,
          accept: [-3],
          explanation: S`The uncanceled denominator factor $(x + 3)$ vanishes at $x = -3$, producing a vertical asymptote there.`,
          wrongHint: S`Set the remaining denominator factor $(x + 3)$ equal to zero.`
        },
        {
          prompt: S`The horizontal asymptote is $y = L$. Enter $L$.`,
          accept: [3],
          explanation: S`Equal degrees ($\deg 2 = \deg 2$) give $L = \frac{3}{1} = 3$.`,
          wrongHint: S`Take the ratio of the leading coefficients of numerator and denominator.`
        }
      ],
      completionMessage: S`You separated the removable hole ($x = 2$), vertical asymptote ($x = -3$), and horizontal asymptote ($y = 3$).`
    },
    cliffhanger: {
      question: S`Some functions pass the horizontal line test so every output tracks back to a unique input. How do you construct $f^{-1}$ algebraically when a variable appears in both numerator and denominator?`,
      targetModuleId: 'precalculus',
      targetTopicId: 'inverse-functions-modeling',
      label: S`Continue to Inverse Functions`
    }
  });

  applyEnrichment('precalculus', 'inverse-functions-modeling', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Running the Machine Backward</h4>
    <p>A function $f$ scrambles an input $x$ into an output $y$. Its inverse $f^{-1}$ undoes $f$ completely: $f^{-1}(f(x)) = x$. Only one-to-one functions have true inverses, because if two inputs map to the same output, you cannot uniquely reverse the arrow.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`The function $f(x) = x^2 - 4$ fails the horizontal line test on $\mathbb{R}$. What must you do before defining an inverse function $f^{-1}$?`,
      options: [
        S`Restrict the domain to a one-to-one interval such as $[0, \infty)$, giving $f^{-1}(x) = \sqrt{x + 4}$`,
        S`Take the reciprocal $\frac{1}{x^2 - 4}$`,
        S`Reflect the graph across the $x$-axis only`,
        S`Write $f^{-1}(x) = \pm\sqrt{x + 4}$ and treat it as a single function`
      ],
      correctIndex: 0,
      explanation: S`Restricting to $x \ge 0$ makes $f$ strictly increasing (hence injective), so swapping $x, y$ uniquely yields $f^{-1}(x) = \sqrt{x + 4}$ on $[-4, \infty)$.`,
      wrongExplanations: {
        1: S`$\frac{1}{f(x)}$ is the multiplicative reciprocal, not the compositional inverse $f^{-1}$.`,
        2: S`Inverses reflect across the line $y = x$, not the $x$-axis.`,
        3: S`The $\pm$ gives two outputs per input, violating the definition of a function.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`For the one-to-one function $f(x) = \frac{2x + 3}{x - 1}$ ($x \neq 1$), compute $f^{-1}(5)$.`,
      steps: [
        { given: S`By definition of inverse, $x = f^{-1}(5)$ satisfies $5 = \frac{2x + 3}{x - 1}$.` },
        {
          prompt: S`Multiply both sides by $(x - 1)$ and collect $x$-terms to obtain $3x = k$. Enter $k$.`,
          accept: [8],
          explanation: S`$5x - 5 = 2x + 3 \implies 3x = 8$.`,
          wrongHint: S`Expand $5(x - 1) = 5x - 5$, subtract $2x$, and add $5$.`
        },
        {
          prompt: S`Solve for $f^{-1}(5)$ as a reduced fraction (a/b).`,
          accept: ['8/3'],
          explanation: S`$f^{-1}(5) = \frac{8}{3}$. Check: $f(8/3) = \frac{25/3}{5/3} = 5$.`,
          wrongHint: S`Divide $8$ by $3$.`
        }
      ],
      completionMessage: S`You found an inverse value cleanly without needing to memorize a formula for $f^{-1}(x)$.`
    },
    cliffhanger: {
      question: S`Equations like $y = x^2$ are parabolas. Slice a double cone at every possible angle and three more classic curves emerge: circles, ellipses, and hyperbolas.`,
      targetModuleId: 'precalculus',
      targetTopicId: 'conic-sections',
      label: S`Continue to Conic Sections`
    }
  });

  applyEnrichment('precalculus', 'conic-sections', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Echoes in a Whispering Gallery</h4>
    <p>Stand at one focus of an elliptical ceiling and whisper softly: someone standing at the opposite focus hears you clearly across the entire hall. Every conic section hides a sharp geometric locus property built from foci and distances.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Which algebraic clue immediately identifies $4x^2 - 9y^2 + 8x + 36y - 68 = 0$ as a hyperbola (non-degenerate)?`,
      options: [
        S`Both $x^2$ and $y^2$ appear with opposite signs ($+4$ and $-9$)`,
        S`Both $x^2$ and $y^2$ have the same sign and equal coefficients`,
        S`Only one variable is squared`,
        S`The constant term $-68$ is negative`
      ],
      correctIndex: 0,
      explanation: S`For $Ax^2 + Cy^2 + \dots = 0$ (no $xy$ term), $AC < 0$ signals a hyperbola, $AC > 0$ signals an ellipse (circle if $A = C$), and $AC = 0$ signals a parabola.`,
      wrongExplanations: {
        1: S`Equal same-sign coefficients define a circle, not a hyperbola.`,
        2: S`A single squared variable defines a parabola.`,
        3: S`The sign of the constant term can flip depending on completing the square and does not classify the conic alone.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Analyze the ellipse $\frac{(x - 2)^2}{25} + \frac{(y + 1)^2}{9} = 1$.`,
      steps: [
        { given: S`Its center is $(2, -1)$ with semi-major axis $a = \sqrt{25} = 5$ and semi-minor axis $b = \sqrt{9} = 3$.` },
        {
          prompt: S`Compute the focal distance $c = \sqrt{a^2 - b^2}$.`,
          accept: [4],
          explanation: S`$c = \sqrt{25 - 9} = \sqrt{16} = 4$. (Foci sit at $(-2, -1)$ and $(6, -1)$.)`,
          wrongHint: S`For an ellipse, use subtraction: $c^2 = a^2 - b^2$.`
        },
        {
          prompt: S`Compute the eccentricity $e = \frac{c}{a}$ (fraction or decimal).`,
          accept: [0.8, '4/5'],
          explanation: S`$e = \frac{4}{5} = 0.8$, confirming an elongated ellipse ($0 < e < 1$).`,
          wrongHint: S`Divide focal distance $c = 4$ by semi-major axis $a = 5$.`
        }
      ],
      completionMessage: S`You computed focal distance and eccentricity from the canonical ellipse equation.`
    },
    cliffhanger: {
      question: S`When linear systems grow from 2 unknowns to 3 or 100, writing every $x, y, z$ becomes impractical. How do matrices pack an entire linear system into one clean algebraic equation $A\mathbf{x} = \mathbf{b}$?`,
      targetModuleId: 'precalculus',
      targetTopicId: 'systems-matrices',
      label: S`Continue to Systems & Matrices`
    }
  });

  applyEnrichment('precalculus', 'systems-matrices', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: When One Number Predicts Collapse</h4>
    <p>A $2 \times 2$ matrix stretches, rotates, or squashes the entire plane. If its determinant $\det(A) = ad - bc$ equals zero, the whole 2D plane collapses onto a single line, making the transformation impossible to invert.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`For a square system $A\mathbf{x} = \mathbf{b}$, when does $\mathbf{x} = A^{-1}\mathbf{b}$ fail to produce a unique solution?`,
      options: [
        S`Whenever $\det(A) = 0$, because $A$ is singular and has no inverse`,
        S`Whenever $\mathbf{b} = \mathbf{0}$`,
        S`Whenever $A$ contains negative entries`,
        S`Whenever $A$ is a $3 \times 3$ matrix`
      ],
      correctIndex: 0,
      explanation: S`A square matrix $A$ is invertible if and only if $\det(A) \neq 0$. When $\det(A) = 0$, the system has either no solution or infinitely many.`,
      wrongExplanations: {
        1: S`When $\mathbf{b} = \mathbf{0}$ and $\det(A) \neq 0$, the unique solution is simply $\mathbf{x} = \mathbf{0}$.`,
        2: S`Negative entries are completely allowed; e.g., $-I$ is invertible.`,
        3: S`Any $n \times n$ matrix with $\det(A) \neq 0$ is invertible.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Solve the matrix equation $\begin{pmatrix} 3 & 5 \\ 1 & 2 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 11 \\ 4 \end{pmatrix}$ using $A^{-1}$.`,
      steps: [
        { given: S`Compute $\det(A) = 3(2) - 5(1) = 1$. Therefore $A^{-1} = \begin{pmatrix} 2 & -5 \\ -1 & 3 \end{pmatrix}$.` },
        {
          prompt: S`Compute $x$ from the first row of $A^{-1}\begin{pmatrix} 11 \\ 4 \end{pmatrix}$.`,
          accept: [2],
          explanation: S`$x = 2(11) + (-5)(4) = 22 - 20 = 2$.`,
          wrongHint: S`Take the dot product of row $(2, -5)$ with $(11, 4)$.`
        },
        {
          prompt: S`Compute $y$ from the second row of $A^{-1}\begin{pmatrix} 11 \\ 4 \end{pmatrix}$.`,
          accept: [1],
          explanation: S`$y = (-1)(11) + 3(4) = -11 + 12 = 1$. Check: $3(2)+5(1)=11$ and $2+2(1)=4$.`,
          wrongHint: S`Take the dot product of row $(-1, 3)$ with $(11, 4)$.`
        }
      ],
      completionMessage: S`You inverted the coefficient matrix and recovered the unique solution vector $(2, 1)$.`
    },
    cliffhanger: {
      question: S`Matrices describe linear motions and rotations of the plane. What circle-based coordinates measure rotation angle and turn every point into $(\cos\theta, \sin\theta)$?`,
      targetModuleId: 'trigonometry',
      targetTopicId: 'unit-circle',
      label: S`Start Trigonometry`
    }
  });

  /* ============================================================
     7. TRIGONOMETRY (4 topics)
     ============================================================ */
  applyEnrichment('trigonometry', 'unit-circle', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why Degrees Fail in Calculus</h4>
    <p>Dividing a circle into $360^\circ$ is a convenient ancient convention. A radian defines angle intrinsically as arc length divided by radius ($\theta = s/r$), so one full lap equals exactly $2\pi$ radians independent of circle size.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To find the exact value of $\cos\!\left(\frac{5\pi}{4}\right)$ without a calculator, which pairing captures both magnitude and sign?`,
      options: [
        S`Reference angle $\frac{\pi}{4}$ gives $\frac{\sqrt{2}}{2}$, and Quadrant III makes cosine negative: $-\frac{\sqrt{2}}{2}$`,
        S`Quadrant II makes cosine positive: $+\frac{\sqrt{2}}{2}$`,
        S`Use the sine of $\frac{\pi}{6}$ because the denominator is even`,
        S`Multiply $\frac{5\pi}{4}$ by $\frac{\pi}{180}$ to convert to degrees`
      ],
      correctIndex: 0,
      explanation: S`$\frac{5\pi}{4} = 225^\circ$ lies in Quadrant III where both $x = \cos\theta$ and $y = \sin\theta$ are negative, giving $-\frac{\sqrt{2}}{2}$.`,
      wrongExplanations: {
        1: S`Cosine is negative in both Quadrant II and Quadrant III.`,
        2: S`Reference angle is $\frac{5\pi}{4} - \pi = \frac{\pi}{4}$, not $\frac{\pi}{6}$.`,
        3: S`Converting radians to degrees multiplies by $\frac{180}{\pi}$, not $\frac{\pi}{180}$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Convert $\theta = \frac{5\pi}{3}$ radians to degrees and evaluate $\cos\theta$.`,
      steps: [
        { given: S`Use the conversion factor $\frac{180^\circ}{\pi}$ and notice $\frac{5\pi}{3}$ sits in Quadrant IV ($x > 0, y < 0$).` },
        {
          prompt: S`Enter the angle measure $\theta$ in degrees.`,
          accept: [300],
          explanation: S`$\frac{5\pi}{3} \cdot \frac{180^\circ}{\pi} = 5 \cdot 60^\circ = 300^\circ$.`,
          wrongHint: S`Compute $5 \times 180 / 3$.`
        },
        {
          prompt: S`Evaluate $\cos\!\left(\frac{5\pi}{3}\right)$ (enter a fraction or decimal).`,
          accept: [0.5, '1/2'],
          explanation: S`The reference angle is $2\pi - \frac{5\pi}{3} = \frac{\pi}{3}$, and cosine is positive in QIV: $\cos\frac{\pi}{3} = \frac{1}{2}$.`,
          wrongHint: S`Recall $\cos(60^\circ) = 1/2$ and check the sign of $x$ in Quadrant IV.`
        }
      ],
      completionMessage: S`You converted radians to degrees and read the signed $x$-coordinate off the unit circle.`
    },
    cliffhanger: {
      question: S`Every point $(\cos\theta, \sin\theta)$ satisfies $x^2 + y^2 = 1$. How does that single circle equation generate an entire toolkit of trigonometric identities and equations?`,
      targetModuleId: 'trigonometry',
      targetTopicId: 'trig-identities',
      label: S`Continue to Trig Identities`
    }
  });

  applyEnrichment('trigonometry', 'trig-identities', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: One Equation, Three Identities</h4>
    <p>Start with $\sin^2\theta + \cos^2\theta = 1$. Divide every term by $\cos^2\theta$ to unlock $\tan^2\theta + 1 = \sec^2\theta$. Divide by $\sin^2\theta$ instead to unlock $1 + \cot^2\theta = \csc^2\theta$. You only need one identity to derive all three.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To solve $\cos(2x) = \cos x$ for $x \in [0, 2\pi)$, which identity turns the equation into a clean quadratic in a single trig function?`,
      options: [
        S`Use $\cos(2x) = 2\cos^2 x - 1$ to obtain $2\cos^2 x - \cos x - 1 = 0$`,
        S`Use $\cos(2x) = 1 - 2\sin^2 x$, leaving both $\sin x$ and $\cos x$ mixed together`,
        S`Divide both sides by $\cos x$ and discard the case $\cos x = 0$`,
        S`Replace $\cos(2x)$ with $2\cos x$`
      ],
      correctIndex: 0,
      explanation: S`Writing everything in terms of $\cos x$ factors directly into $(2\cos x + 1)(\cos x - 1) = 0$, giving $x = 0, \frac{2\pi}{3}, \frac{4\pi}{3}$.`,
      wrongExplanations: {
        1: S`Using $\sin^2 x$ keeps two different trig functions in the same equation.`,
        2: S`Dividing by $\cos x$ cannot even separate $\cos(2x)$ and risks dropping solutions where $\cos x = 0$.`,
        3: S`Cosine is nonlinear: $\cos(2x) \neq 2\cos x$.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Given $\sin\theta = \frac{3}{5}$ with $\theta \in \left(\frac{\pi}{2}, \pi\right)$ (Quadrant II), compute $\cos\theta$ and $\sin(2\theta)$.`,
      steps: [
        { given: S`By the Pythagorean identity, $\cos^2\theta = 1 - \left(\frac{3}{5}\right)^2 = 1 - \frac{9}{25} = \frac{16}{25}$.` },
        {
          prompt: S`Since $\theta$ is in Quadrant II, enter $\cos\theta$ (fraction or decimal).`,
          accept: ['-4/5', -0.8],
          explanation: S`Cosine is negative in Quadrant II, so $\cos\theta = -\frac{4}{5}$.`,
          wrongHint: S`Take the negative square root of $\frac{16}{25}$ because $\cos\theta < 0$ in QII.`
        },
        {
          prompt: S`Using $\sin(2\theta) = 2\sin\theta\cos\theta$, enter $\sin(2\theta)$ (fraction or decimal).`,
          accept: ['-24/25', -0.96],
          explanation: S`$2\left(\frac{3}{5}\right)\left(-\frac{4}{5}\right) = -\frac{24}{25}$.`,
          wrongHint: S`Multiply $2 \cdot \frac{3}{5} \cdot \left(-\frac{4}{5}\right)$.`
        }
      ],
      completionMessage: S`You enforced the quadrant sign and applied the double-angle identity accurately.`
    },
    cliffhanger: {
      question: S`Unit-circle ratios assume a $90^\circ$ right triangle. How do you solve an oblique triangle with no right angles at all?`,
      targetModuleId: 'trigonometry',
      targetTopicId: 'law-sines-cosines',
      label: S`Continue to Law of Sines & Cosines`
    }
  });

  applyEnrichment('trigonometry', 'law-sines-cosines', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Pythagoras Generalized</h4>
    <p>Drop the $90^\circ$ requirement from a triangle and the Pythagorean theorem picks up a single correction term: $c^2 = a^2 + b^2 - 2ab\cos C$. When $C = 90^\circ$, $\cos C = 0$ and Pythagoras reappears intact.</p></div>`,
    formalDefinitions: [
      {
        term: 'Law of Sines',
        symbol: S`$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}$`,
        definition: S`In any triangle with sides $a, b, c$ opposite angles $A, B, C$ respectively, the ratio of each side length to the sine of its opposite angle is constant (equal to the circumdiameter $2R$).`
      },
      {
        term: 'Law of Cosines',
        symbol: S`$c^2 = a^2 + b^2 - 2ab\cos C$`,
        definition: S`In any triangle with sides $a, b, c$ and angle $C$ opposite side $c$, $c^2 = a^2 + b^2 - 2ab\cos C$. Uniquely determines the missing side (SAS) or any angle (SSS).`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You are given all three sides of an oblique triangle: $a = 7$, $b = 9$, $c = 12$ (SSS), and want to find angle $C$.`,
      options: [
        S`Law of Cosines: $\cos C = \frac{a^2 + b^2 - c^2}{2ab}$, which uniquely determines acute vs. obtuse $C$`,
        S`Law of Sines immediately`,
        S`Pythagorean theorem $7^2 + 9^2 = 12^2$`,
        S`Area formula $\frac{1}{2}ab\sin C$ without knowing the area`
      ],
      correctIndex: 0,
      explanation: S`Law of Sines requires at least one known angle-side opposite pair. Law of Cosines works directly from SSS and gives the unique sign of $\cos C$ (here negative, so $C$ is obtuse).`,
      wrongExplanations: {
        1: S`With zero angles known, every ratio $\frac{a}{\sin A}$ contains an unknown denominator.`,
        2: S`$49 + 81 = 130 \neq 144$, so the triangle is not right.`,
        3: S`Without the area value, $\frac{1}{2}ab\sin C$ has two unknowns.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`In triangle $ABC$, $a = 5$, $b = 8$, and included angle $C = 60^\circ$. Find side $c$.`,
      steps: [
        { given: S`Because we have SAS (two sides and the included angle), apply the Law of Cosines: $c^2 = a^2 + b^2 - 2ab\cos 60^\circ$.` },
        {
          prompt: S`Using $\cos 60^\circ = \frac{1}{2}$, compute $c^2 = 25 + 64 - 2(5)(8)(0.5)$.`,
          accept: [49],
          explanation: S`$c^2 = 89 - 40 = 49$.`,
          wrongHint: S`Compute $2 \cdot 5 \cdot 8 \cdot 0.5 = 40$, then subtract from $25 + 64 = 89$.`
        },
        {
          prompt: S`Enter the positive side length $c$.`,
          accept: [7],
          explanation: S`$c = \sqrt{49} = 7$.`,
          wrongHint: S`Take the positive square root of $49$.`
        }
      ],
      completionMessage: S`You selected Law of Cosines for SAS and extracted the exact integer side length.`
    },
    cliffhanger: {
      question: S`Wrap the unit circle angle $\theta$ along the horizontal axis and sine/cosine unroll into endless ocean waves. How do you control their height, wavelength, and inverse branches?`,
      targetModuleId: 'trigonometry',
      targetTopicId: 'trig-graphs-inverse',
      label: S`Continue to Trig Graphs & Inverses`
    }
  });

  applyEnrichment('trigonometry', 'trig-graphs-inverse', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why $\arcsin(\sin(150^\circ)) \neq 150^\circ$</h4>
    <p>Ask a calculator for $\arcsin(\sin(150^\circ))$ and it answers $30^\circ$, not $150^\circ$. Because sine repeats infinitely many times, defining an inverse function requires locking the output range to $[-90^\circ, 90^\circ]$.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To find the period of $y = 3\cos(4x - \pi) + 2$, which parameter alone controls the horizontal repeat length?`,
      options: [
        S`The angular frequency $B = 4$, giving period $T = \frac{2\pi}{|B|} = \frac{\pi}{2}$`,
        S`The amplitude $A = 3$`,
        S`The phase shift $-\pi$`,
        S`The vertical midline $D = 2$`
      ],
      correctIndex: 0,
      explanation: S`Multiplying the input $x$ by $4$ compresses the standard $2\pi$ cycle by a factor of $4$, producing period $T = \frac{2\pi}{4} = \frac{\pi}{2}$.`,
      wrongExplanations: {
        1: S`Amplitude scales vertical height from the midline, leaving horizontal period unchanged.`,
        2: S`Phase shift translates the wave horizontally without stretching or compressing it.`,
        3: S`The midline shifts the wave vertically without changing its period.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Analyze $y = 4\sin(2x) - 1$ and evaluate a principal inverse sine value.`,
      steps: [
        { given: S`The midline is $D = -1$ and the amplitude is $|A| = 4$. The principal range of $\arcsin$ is $[-90^\circ, 90^\circ]$.` },
        {
          prompt: S`Compute the maximum $y$-value attained by $y = 4\sin(2x) - 1$.`,
          accept: [3],
          explanation: S`The maximum occurs when $\sin(2x) = 1$, giving $4(1) - 1 = 3$.`,
          wrongHint: S`Add the amplitude $4$ to the midline $-1$.`
        },
        {
          prompt: S`Evaluate $\arcsin\!\left(\frac{1}{2}\right)$ in degrees.`,
          accept: [30],
          explanation: S`The unique angle in $[-90^\circ, 90^\circ]$ with sine $\frac{1}{2}$ is $30^\circ$.`,
          wrongHint: S`Find the acute angle whose sine is $1/2$.`
        }
      ],
      completionMessage: S`You read wave extremes from midline/amplitude and respected the principal range of inverse sine.`
    },
    cliffhanger: {
      question: S`Trigonometry equips you with $\sin\theta / \theta$ and smooth periodic motion. What happens when you let the step size approach zero without ever hitting zero?`,
      targetModuleId: 'calculus-1',
      targetTopicId: 'limits-continuity',
      label: S`Start Calculus 1`
    }
  });

  /* ============================================================
     8. CALCULUS 1 (calculus-1, 3 topics)
     ============================================================ */
  applyEnrichment('calculus-1', 'limits-continuity', {
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Direct substitution into $\lim_{x \to 0} \frac{\sqrt{x + 9} - 3}{x}$ yields the indeterminate form $\frac{0}{0}$. What move resolves it cleanly?`,
      options: [
        S`Multiply numerator and denominator by the conjugate $\sqrt{x + 9} + 3$ to cancel $x$`,
        S`Declare the limit does not exist immediately because of $0/0$`,
        S`Substitute $x = 0$ into the numerator only`,
        S`Split the fraction into $\frac{\sqrt{x}}{x} + \frac{3}{x}$`
      ],
      correctIndex: 0,
      explanation: S`Rationalizing yields $\frac{(x+9)-9}{x(\sqrt{x+9}+3)} = \frac{1}{\sqrt{x+9}+3} \to \frac{1}{6}$ as $x \to 0$.`,
      wrongExplanations: {
        1: S`The form $0/0$ is indeterminate, meaning the limit may still exist and be finite.`,
        2: S`That gives $0/0$ again without resolving the vanishing factor.`,
        3: S`Square roots do not split over addition: $\sqrt{x+9} \neq \sqrt{x} + 3$.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Find the constant $a$ that makes $g(x) = \begin{cases} \frac{x^2 - 4}{x - 2}, & x < 2 \\ ax - 2, & x \ge 2 \end{cases}$ continuous at $x = 2$.`,
      steps: [
        { given: S`Continuity at $x = 2$ requires $\lim_{x \to 2^-} g(x) = g(2)$. Factor the numerator: $x^2 - 4 = (x - 2)(x + 2)$.` },
        {
          prompt: S`Compute the left-hand limit $\lim_{x \to 2^-} \frac{x^2 - 4}{x - 2}$.`,
          accept: [4],
          explanation: S`For $x \neq 2$, the expression simplifies to $x + 2$, which approaches $2 + 2 = 4$.`,
          wrongHint: S`Cancel $(x - 2)$ and substitute $x = 2$ into $x + 2$.`
        },
        {
          prompt: S`Set $g(2) = 2a - 2$ equal to $4$ and solve for $a$.`,
          accept: [3],
          explanation: S`$2a - 2 = 4 \implies 2a = 6 \implies a = 3$.`,
          wrongHint: S`Add $2$ to $4$, then divide by $2$.`
        }
      ],
      completionMessage: S`You matched the left-hand limit to the point value to eliminate the jump discontinuity.`
    },
    cliffhanger: {
      question: S`Limits let you inspect a function arbitrarily close to a point. What specific limit measures the instantaneous slope of a tangent line at $x$?`,
      targetModuleId: 'calculus-1',
      targetTopicId: 'derivatives',
      label: S`Continue to Derivatives`
    }
  });

  applyEnrichment('calculus-1', 'derivatives', {
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To differentiate $h(x) = \sin(e^{3x})$ with respect to $x$, which rule governs the overall structure?`,
      options: [
        S`Chain Rule applied twice: $\cos(e^{3x}) \cdot e^{3x} \cdot 3$`,
        S`Product Rule treating $\sin$ and $e^{3x}$ as multiplied factors`,
        S`Power Rule bringing $3x$ down in front`,
        S`Quotient Rule`
      ],
      correctIndex: 0,
      explanation: S`The function is a triple composition $\sin(u(v(x)))$. Differentiating outside-in multiplies the three derivatives: $\cos(e^{3x}) \cdot e^{3x} \cdot 3$.`,
      wrongExplanations: {
        1: S`$e^{3x}$ is nested inside $\sin(\cdot)$, not multiplied beside $\sin(x)$.`,
        2: S`The power rule applies to $x^n$ with constant exponent $n$, not exponentials $e^{3x}$ or trig functions.`,
        3: S`No quotient is present.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Use the Chain Rule to compute $f'(1)$ for $f(x) = (x^2 + 1)^3$.`,
      steps: [
        { given: S`Outer function $u^3$ differentiates to $3u^2$; inner function $u = x^2 + 1$ differentiates to $2x$. Hence $f'(x) = 3(x^2 + 1)^2(2x) = 6x(x^2 + 1)^2$.` },
        {
          prompt: S`Evaluate the factor $(x^2 + 1)^2$ at $x = 1$.`,
          accept: [4],
          explanation: S`$(1^2 + 1)^2 = 2^2 = 4$.`,
          wrongHint: S`Plug $x = 1$ into $x^2 + 1$ first, then square the result.`
        },
        {
          prompt: S`Compute $f'(1) = 6(1) \cdot 4$.`,
          accept: [24],
          explanation: S`$f'(1) = 6 \cdot 4 = 24$.`,
          wrongHint: S`Multiply $6 \cdot 1 \cdot 4$.`
        }
      ],
      completionMessage: S`You applied the Chain Rule cleanly and evaluated the exact tangent slope at $x = 1$.`
    },
    cliffhanger: {
      question: S`Once you can compute $f'(x)$ for any function, how does setting $f'(x) = 0$ unlock optimization, curve sketching, and related rates?`,
      targetModuleId: 'calculus-1',
      targetTopicId: 'derivative-applications',
      label: S`Continue to Applications of Derivatives`
    }
  });

  applyEnrichment('calculus-1', 'derivative-applications', {
    formalDefinitions: [
      {
        term: 'Critical Point & Fermat\'s Theorem',
        symbol: S`$f'(c) = 0 \text{ or } f'(c) \text{ DNE}$`,
        definition: S`If $f$ has a local extremum at an interior point $c$ of its domain, then $c$ is a critical point where $f'(c) = 0$ or $f'(c)$ does not exist.`
      },
      {
        term: 'Mean Value Theorem (MVT)',
        symbol: S`$f'(c) = \frac{f(b) - f(a)}{b - a}$`,
        definition: S`If $f$ is continuous on $[a, b]$ and differentiable on $(a, b)$, then there exists at least one $c \in (a, b)$ whose instantaneous slope equals the average slope over $[a, b]$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To find the global maximum and minimum of a continuous function $f(x)$ on a closed bounded interval $[a, b]$, which set of points must you test?`,
      options: [
        S`All critical points inside $(a, b)$ AND both endpoints $a$ and $b$`,
        S`Only points where $f'(x) = 0$, ignoring the endpoints`,
        S`Only the endpoints $a$ and $b$`,
        S`Points where $f''(x) = 0$ only`
      ],
      correctIndex: 0,
      explanation: S`By the Extreme Value Theorem and Closed Interval Method, global extrema occur either at interior critical points ($f'=0$ or DNE) or at the boundary endpoints $a, b$.`,
      wrongExplanations: {
        1: S`Monotonic functions like $f(x) = x$ on $[0, 5]$ have no critical points and hit both extrema at endpoints.`,
        2: S`A parabola peaking inside $[a, b]$ attains its maximum at an interior critical point, not an endpoint.`,
        3: S`$f''(x) = 0$ searches for inflection points (concavity changes), not extrema.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`A rectangular garden uses $40$ meters of fencing on all four sides. Maximize its area $A(x) = x(20 - x) = 20x - x^2$ on $[0, 20]$.`,
      steps: [
        { given: S`Differentiate the area function: $A'(x) = 20 - 2x$. Note $A(0) = A(20) = 0$.` },
        {
          prompt: S`Solve $A'(x) = 0$ for the critical width $x$ (in meters).`,
          accept: [10],
          explanation: S`$20 - 2x = 0 \implies x = 10$ meters (a $10 \times 10$ square).`,
          wrongHint: S`Solve $20 - 2x = 0$.`
        },
        {
          prompt: S`Compute the maximum enclosed area $A(10)$ (in square meters).`,
          accept: [100],
          explanation: S`$A(10) = 10(20 - 10) = 100\text{ m}^2$.`,
          wrongHint: S`Plug $x = 10$ into $A(x) = x(20 - x)$.`
        }
      ],
      completionMessage: S`You applied the Closed Interval Method to prove the square maximizes area for a fixed perimeter.`
    },
    cliffhanger: {
      question: S`Differentiation breaks total change down into instantaneous rate. How does the Fundamental Theorem of Calculus reverse that process to sum infinitesimal rates back into exact area?`,
      targetModuleId: 'calculus-2',
      targetTopicId: 'integration-fundamentals',
      label: S`Continue to Calculus 2`
    }
  });

  /* ============================================================
     9. CALCULUS 1 (calculus1, 4 topics)
     ============================================================ */
  applyEnrichment('calculus1', 'limits-continuity', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Approaching Without Arriving</h4>
    <p>What is $\frac{\sin x}{x}$ when $x = 0$? Undefined ($0/0$). Yet zoom in near $x = 0$ in radians and the curve climbs smoothly toward height $1$. Limits tell you where a function is heading even when a single point is missing.</p></div>`,
    formalDefinitions: [
      {
        term: 'Epsilon-Delta Limit',
        symbol: S`$\lim_{x \to c} f(x) = L$`,
        definition: S`For every $\varepsilon > 0$ there exists $\delta > 0$ such that $0 < |x - c| < \delta \implies |f(x) - L| < \varepsilon$. The value $f(c)$ itself need not exist or equal $L$.`
      },
      {
        term: 'Intermediate Value Theorem (IVT)',
        symbol: S`$f(a) < k < f(b) \implies \exists c \in (a,b),\; f(c) = k$`,
        definition: S`If $f$ is continuous on the closed interval $[a, b]$ and $k$ lies between $f(a)$ and $f(b)$, then $f(c) = k$ for at least one $c \in (a, b)$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To prove that $f(x) = x^5 + 2x - 7$ has at least one real root between $x = 1$ and $x = 2$, which theorem finishes the proof in two evaluations?`,
      options: [
        S`Intermediate Value Theorem: $f$ is continuous, $f(1) = -4 < 0$, and $f(2) = 29 > 0$`,
        S`Mean Value Theorem comparing $f(1)$ and $f(2)$`,
        S`Squeeze Theorem on $\sin x$`,
        S`Rational Root Theorem listing integer divisors of $7$`
      ],
      correctIndex: 0,
      explanation: S`Polynomials are continuous everywhere. Because $f$ changes sign on $[1, 2]$, the IVT guarantees a root $c \in (1, 2)$.`,
      wrongExplanations: {
        1: S`MVT guarantees a point with a specific slope $f'(c)$, not a zero $f(c) = 0$.`,
        2: S`No oscillatory bounding functions are involved.`,
        3: S`The Rational Root Theorem checks rational roots only; this quintic root is irrational.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Evaluate the trigonometric limit $\lim_{x \to 0} \frac{\sin(5x)}{3x}$.`,
      steps: [
        { given: S`Match the denominator to the sine argument by rewriting: $\lim_{x \to 0} \frac{5}{3} \cdot \frac{\sin(5x)}{5x}$.` },
        {
          prompt: S`Let $u = 5x$. Enter the value of the standard limit $\lim_{u \to 0} \frac{\sin u}{u}$.`,
          accept: [1],
          explanation: S`In radians, $\lim_{u \to 0} \frac{\sin u}{u} = 1$.`,
          wrongHint: S`Recall the fundamental trigonometric limit at $0$ (in radians).`
        },
        {
          prompt: S`Multiply by the constant factor to find $\lim_{x \to 0} \frac{\sin(5x)}{3x}$ (fraction a/b).`,
          accept: ['5/3'],
          explanation: S`$\frac{5}{3} \cdot 1 = \frac{5}{3}$.`,
          wrongHint: S`Multiply $\frac{5}{3}$ by $1$.`
        }
      ],
      completionMessage: S`You rescaled the argument to deploy the fundamental sine limit without invoking L'H\^opital's Rule.`
    },
    cliffhanger: {
      question: S`Once limits handle $0/0$ ratios cleanly, what limit computes the exact slope of every smooth curve at a single point?`,
      targetModuleId: 'calculus1',
      targetTopicId: 'derivatives-rules',
      label: S`Continue to Differentiation Rules`
    }
  });

  applyEnrichment('calculus1', 'derivatives-rules', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why $(fg)' \neq f'g'$</h4>
    <p>Imagine a rectangle whose width is $f(t)$ and height is $g(t)$. As both grow slightly over time $dt$, the extra area comes from two strips ($f'g + fg'$) plus a tiny corner ($f'g'\,dt^2$) that vanishes in the limit. That picture is the Product Rule.</p></div>`,
    formalDefinitions: [
      {
        term: 'Definition of the Derivative',
        symbol: S`$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$`,
        definition: S`A function $f$ is differentiable at $x$ if this difference-quotient limit exists and is finite. Differentiability at $x$ implies continuity at $x$.`
      },
      {
        term: 'Product & Quotient Rules',
        symbol: S`$(fg)' = f'g + fg',\quad (f/g)' = \frac{f'g - fg'}{g^2}$`,
        definition: S`If $f$ and $g$ are differentiable at $x$, the Product Rule holds everywhere; the Quotient Rule holds wherever $g(x) \neq 0$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To differentiate $y = \frac{x^3 + 4x}{x}$ cleanly, which tactic saves time and avoids Quotient Rule mistakes?`,
      options: [
        S`Simplify algebraically first for $x \neq 0$ to $y = x^2 + 4$, then apply the Power Rule to get $y' = 2x$`,
        S`Apply the Quotient Rule and leave $(x^2)$ unsimplified`,
        S`Differentiate numerator and denominator separately: $\frac{3x^2 + 4}{1}$`,
        S`Apply the Chain Rule with outer function $\ln$`
      ],
      correctIndex: 0,
      explanation: S`Simplifying $\frac{x^3 + 4x}{x} = x^2 + 4$ ($x \neq 0$) reduces the problem to a one-second Power Rule derivative $2x$.`,
      wrongExplanations: {
        1: S`While technically valid, it adds unnecessary algebraic clutter.`,
        2: S`$\frac{d}{dx}(f/g) \neq f'/g'$; differentiating top and bottom separately is incorrect.`,
        3: S`No logarithm is present or needed.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Use the Product Rule to evaluate $f'(2)$ for $f(x) = (x^2 + 1)(3x - 2)$.`,
      steps: [
        { given: S`With $u = x^2 + 1$ ($u' = 2x$) and $v = 3x - 2$ ($v' = 3$), the Product Rule gives $f'(x) = (2x)(3x - 2) + (x^2 + 1)(3)$.` },
        {
          prompt: S`Evaluate the first term $(2x)(3x - 2)$ at $x = 2$.`,
          accept: [16],
          explanation: S`$2(2) \cdot (3(2) - 2) = 4 \cdot 4 = 16$.`,
          wrongHint: S`Compute $2(2) = 4$ and $3(2) - 2 = 4$, then multiply.`
        },
        {
          prompt: S`Add the second term $(x^2 + 1)(3)$ at $x = 2$ to get $f'(2)$.`,
          accept: [31],
          explanation: S`$16 + (4 + 1)(3) = 16 + 15 = 31$.`,
          wrongHint: S`Compute $(2^2 + 1) \cdot 3 = 15$ and add to $16$.`
        }
      ],
      completionMessage: S`You applied the Product Rule directly without multiplying out the cubic first.`
    },
    cliffhanger: {
      question: S`A derivative gives you the best straight-line slope at a point. How do tangent lines approximate awkward roots like $\sqrt{18}$ in your head?`,
      targetModuleId: 'calculus1',
      targetTopicId: 'derivative-applications',
      label: S`Continue to Derivative Applications`
    }
  });

  applyEnrichment('calculus1', 'derivative-applications', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Flat Enough to Be a Line</h4>
    <p>Zoom in far enough on any smooth curve and it looks indistinguishable from its tangent line. That single geometric fact lets you estimate $\sqrt{18}$ to within $0.01$ using nothing more than $4 + \frac{1}{8}(2)$.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`If $f'(c) = 0$ AND $f''(c) < 0$ for a twice-differentiable function $f$, what does the Second Derivative Test conclude about $x = c$?`,
      options: [
        S`$f$ has a local maximum at $x = c$ because the curve is concave down at a horizontal tangent`,
        S`$f$ has a local minimum at $x = c$`,
        S`$f$ has an inflection point at $x = c$`,
        S`The test is inconclusive`
      ],
      correctIndex: 0,
      explanation: S`Concave down ($f''(c) < 0$) means the curve opens downward around the flat spot $f'(c) = 0$, guaranteeing a local maximum.`,
      wrongExplanations: {
        1: S`A local minimum occurs when $f''(c) > 0$ (concave up).`,
        2: S`An inflection point requires a sign change in $f''$, not simply $f''(c) < 0$.`,
        3: S`The test is inconclusive only when $f''(c) = 0$ (or does not exist).`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Use the tangent-line linearization $L(x) = f(a) + f'(a)(x - a)$ of $f(x) = \sqrt{x}$ at $a = 16$ to approximate $\sqrt{18}$.`,
      steps: [
        { given: S`Compute $f(16) = 4$ and $f'(x) = \frac{1}{2\sqrt{x}}$, so $f'(16) = \frac{1}{2(4)} = \frac{1}{8}$.` },
        {
          prompt: S`Compute the linear increment $f'(16)(18 - 16)$ (fraction or decimal).`,
          accept: [0.25, '1/4'],
          explanation: S`$\frac{1}{8} \cdot 2 = \frac{1}{4} = 0.25$.`,
          wrongHint: S`Multiply the slope $\frac{1}{8}$ by $\Delta x = 18 - 16 = 2$.`
        },
        {
          prompt: S`Compute the approximation $L(18) = 4 + 0.25$ (decimal or fraction).`,
          accept: [4.25, '17/4'],
          explanation: S`$L(18) = 4.25$. (True value $\sqrt{18} \approx 4.2426$; error is less than $0.008$.)`,
          wrongHint: S`Add $0.25$ to $f(16) = 4$.`
        }
      ],
      completionMessage: S`You approximated an irrational square root accurately using local linearity.`
    },
    cliffhanger: {
      question: S`Derivatives move from position to velocity. How do you run the clock backward from velocity back to total distance traveled?`,
      targetModuleId: 'calculus1',
      targetTopicId: 'integration-ftc',
      label: S`Continue to Integration & FTC`
    }
  });

  applyEnrichment('calculus1', 'integration-ftc', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Adding Infinitely Many Thin Strips</h4>
    <p>Computing the exact area under $y = x^2$ by summing $n$ rectangles and taking $n \to \infty$ takes a page of algebra. The Fundamental Theorem of Calculus collapses the entire infinite sum into two evaluations: $F(b) - F(a)$.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To compute $\frac{d}{dx} \int_2^{x^3} \cos(t^2)\,dt$, which tool solves it without trying to find an antiderivative of $\cos(t^2)$?`,
      options: [
        S`FTC Part 1 combined with the Chain Rule: $\cos(x^6) \cdot 3x^2$`,
        S`Find an elementary antiderivative of $\cos(t^2)$ first`,
        S`Set $x = 2$ and report $0$`,
        S`Replace $t$ with $x$ and forget the derivative of $x^3$`
      ],
      correctIndex: 0,
      explanation: S`$\cos(t^2)$ has no elementary antiderivative. FTC Part 1 + Chain Rule differentiates directly: $f(u(x)) \cdot u'(x) = \cos((x^3)^2) \cdot 3x^2$.`,
      wrongExplanations: {
        1: S`$\cos(t^2)$ is a Fresnel integral with no elementary closed-form antiderivative.`,
        2: S`The derivative is a function of $x$; it equals $0$ only when $3x^2\cos(x^6) = 0$.`,
        3: S`Ignoring $u'(x) = 3x^2$ omits the Chain Rule factor required for a non-linear upper limit.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Evaluate the definite integral $\int_1^3 (3x^2 + 2)\,dx$ using FTC Part 2.`,
      steps: [
        { given: S`An antiderivative of $3x^2 + 2$ is $F(x) = x^3 + 2x$.` },
        {
          prompt: S`Compute the upper evaluation $F(3)$.`,
          accept: [33],
          explanation: S`$F(3) = 3^3 + 2(3) = 27 + 6 = 33$.`,
          wrongHint: S`Substitute $x = 3$ into $x^3 + 2x$.`
        },
        {
          prompt: S`Compute $F(3) - F(1)$.`,
          accept: [30],
          explanation: S`$F(1) = 1 + 2 = 3$, so $33 - 3 = 30$.`,
          wrongHint: S`Compute $F(1) = 3$ and subtract from $33$.`
        }
      ],
      completionMessage: S`You used FTC Part 2 to convert a Riemann limit into a clean difference of antiderivatives.`
    },
    cliffhanger: {
      question: S`Simple power rules handle $3x^2 + 2$. What methods unlock integrals of nested compositions, products like $xe^x$, and rational fractions?`,
      targetModuleId: 'calculus-2',
      targetTopicId: 'integration-fundamentals',
      label: S`Continue to Calculus 2`
    }
  });

  /* ============================================================
     10. CALCULUS 2 (calculus-2, 3 topics)
     ============================================================ */
  applyEnrichment('calculus-2', 'integration-fundamentals', {
    formalDefinitions: [
      {
        term: 'Riemann Integral',
        symbol: S`$\int_a^b f(x)\,dx = \lim_{\|P\| \to 0} \sum_{i=1}^n f(x_i^*)\Delta x_i$`,
        definition: S`For a bounded function $f$ on $[a, b]$, the definite integral is the limit of Riemann sums as the mesh size $\|P\|$ approaches $0$, whenever that limit exists independently of sample points $x_i^*$.`
      },
      {
        term: 'Substitution Rule ($u$-sub)',
        symbol: S`$\int_a^b f(g(x))g'(x)\,dx = \int_{g(a)}^{g(b)} f(u)\,du$`,
        definition: S`If $g$ is continuously differentiable on $[a, b]$ and $f$ is continuous on the range of $g$, setting $u = g(x)$ reverses the Chain Rule and transforms the limits of integration to $g(a)$ and $g(b)$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Which integral yields immediately to a plain $u$-substitution?`,
      options: [
        S`$\int x e^{x^2}\,dx$, because the derivative of $x^2$ is a constant multiple of the outside factor $x$`,
        S`$\int x e^x\,dx$, where $x$ does not match $\frac{d}{dx}(x) = 1$`,
        S`$\int e^{x^2}\,dx$, which lacks the factor $x$`,
        S`$\int \ln x\,dx$, which has no inner composition`
      ],
      correctIndex: 0,
      explanation: S`Setting $u = x^2$ gives $du = 2x\,dx$, turning $\int x e^{x^2}\,dx$ directly into $\frac{1}{2}\int e^u\,du = \frac{1}{2}e^{x^2} + C$.`,
      wrongExplanations: {
        1: S`$\int x e^x\,dx$ requires integration by parts, not substitution.`,
        2: S`$\int e^{x^2}\,dx$ is non-elementary; without the $x$ factor, $du = 2x\,dx$ cannot cancel.`,
        3: S`$\int \ln x\,dx$ requires integration by parts ($u = \ln x, dv = dx$).`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Evaluate $\int_0^1 2x(x^2 + 1)^2\,dx$ using $u$-substitution with transformed bounds.`,
      steps: [
        { given: S`Set $u = x^2 + 1$, so $du = 2x\,dx$. Bounds transform from $x = 0 \to u = 1$ and $x = 1 \to u = 2$, yielding $\int_1^2 u^2\,du$.` },
        {
          prompt: S`Antiderivative is $\frac{u^3}{3}$. Enter the upper evaluation $\frac{2^3}{3}$ (fraction a/b).`,
          accept: ['8/3'],
          explanation: S`$\frac{2^3}{3} = \frac{8}{3}$.`,
          wrongHint: S`Cube $2$ and divide by $3$.`
        },
        {
          prompt: S`Subtract the lower evaluation $\frac{1^3}{3}$ to get the final integral (fraction a/b).`,
          accept: ['7/3'],
          explanation: S`$\frac{8}{3} - \frac{1}{3} = \frac{7}{3}$.`,
          wrongHint: S`Subtract $1/3$ from $8/3$.`
        }
      ],
      completionMessage: S`You transformed both integrand and bounds cleanly without needing to back-substitute.`
    },
    cliffhanger: {
      question: S`Substitution handles Chain Rule integrals. What broader toolkit handles products, trigonometric powers, and rational expressions?`,
      targetModuleId: 'calculus-2',
      targetTopicId: 'integration-techniques',
      label: S`Continue to Integration Techniques`
    }
  });

  applyEnrichment('calculus-2', 'integration-techniques', {
    formalDefinitions: [
      {
        term: 'Partial Fraction Decomposition',
        symbol: S`$\frac{P(x)}{(x-r_1)(x-r_2)} = \frac{A}{x-r_1} + \frac{B}{x-r_2}$`,
        definition: S`Every proper rational function ($\deg P < \deg Q$) splits into a unique sum of simpler fractions indexed by the irreducible real factors of $Q(x)$, each integrable via logarithms or arctangents.`
      },
      {
        term: 'Trigonometric Substitution',
        symbol: S`$\sqrt{a^2-x^2} \mapsto x = a\sin\theta$`,
        definition: S`For $a > 0$: use $x = a\sin\theta$ for $\sqrt{a^2 - x^2}$, $x = a\tan\theta$ for $\sqrt{a^2 + x^2}$, and $x = a\sec\theta$ for $\sqrt{x^2 - a^2}$ to eliminate the radical via Pythagorean identities.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Which technique is best suited for $\int \frac{dx}{\sqrt{9 - x^2}}$?`,
      options: [
        S`Trigonometric substitution $x = 3\sin\theta$ (recognizing $\arcsin(x/3) + C$)`,
        S`Partial fraction decomposition`,
        S`Integration by parts with $u = \sqrt{9 - x^2}$`,
        S`Ordinary polynomial long division`
      ],
      correctIndex: 0,
      explanation: S`Setting $x = 3\sin\theta$ gives $dx = 3\cos\theta\,d\theta$ and $\sqrt{9 - x^2} = 3\cos\theta$, collapsing the integral immediately to $\int d\theta = \arcsin(x/3) + C$.`,
      wrongExplanations: {
        1: S`Partial fractions apply to rational functions of polynomials, not square roots.`,
        2: S`Parts complicates the radical instead of removing it.`,
        3: S`Long division requires a polynomial numerator and denominator.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Find the constants $A$ and $B$ in the partial fraction decomposition $\frac{5x + 1}{(x - 1)(x + 2)} = \frac{A}{x - 1} + \frac{B}{x + 2}$.`,
      steps: [
        { given: S`Multiply both sides by $(x - 1)(x + 2)$: $5x + 1 = A(x + 2) + B(x - 1)$.` },
        {
          prompt: S`Substitute $x = 1$ to solve for $A$.`,
          accept: [2],
          explanation: S`$5(1) + 1 = A(3) + 0 \implies 6 = 3A \implies A = 2$.`,
          wrongHint: S`Plug $x = 1$ into $5x + 1 = 3A$.`
        },
        {
          prompt: S`Substitute $x = -2$ to solve for $B$.`,
          accept: [3],
          explanation: S`$5(-2) + 1 = 0 + B(-3) \implies -9 = -3B \implies B = 3$.`,
          wrongHint: S`Plug $x = -2$ into $5x + 1 = -3B$.`
        }
      ],
      completionMessage: S`You used the Heaviside cover-up evaluation to isolate $A = 2$ and $B = 3$ immediately.`
    },
    cliffhanger: {
      question: S`Some functions like $e^{-x^2}$ have no elementary antiderivative at all. How can infinite polynomials called Taylor series approximate and integrate them to any desired precision?`,
      targetModuleId: 'calculus-2',
      targetTopicId: 'taylor-series',
      label: S`Continue to Taylor Series`
    }
  });

  applyEnrichment('calculus-2', 'taylor-series', {
    formalDefinitions: [
      {
        term: 'Taylor Series Centered at $a$',
        symbol: S`$\sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x - a)^n$`,
        definition: S`If $f$ is infinitely differentiable at $a$, its Taylor series matches every derivative of $f$ at $a$. When $a = 0$, it is called the Maclaurin series.`
      },
      {
        term: 'Radius & Interval of Convergence',
        symbol: S`$|x - a| < R$`,
        definition: S`Every power series converges absolutely inside $|x - a| < R$ and diverges outside $|x - a| > R$ (for some $R \in [0, \infty]$). Endpoints $x = a \pm R$ must be tested separately.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You need the Maclaurin series of $f(x) = x^2 e^{-3x}$ up to the $x^4$ term. What is the fastest rigorous method?`,
      options: [
        S`Substitute $u = -3x$ into $e^u = 1 + u + \frac{u^2}{2!} + \cdots$, then multiply by $x^2$`,
        S`Compute the first four derivatives of $x^2 e^{-3x}$ via repeated Product Rule`,
        S`Integrate $x^2 e^{-3x}$ by parts four times`,
        S`Evaluate the Ratio Test at $x = 1$`
      ],
      correctIndex: 0,
      explanation: S`Substituting $u = -3x$ into the known series for $e^u$ gives $x^2(1 - 3x + \frac{9}{2}x^2 - \cdots) = x^2 - 3x^3 + \frac{9}{2}x^4 - \cdots$ in seconds.`,
      wrongExplanations: {
        1: S`Four nested Product Rule differentiations are slow and highly error-prone.`,
        2: S`Integration changes the function rather than producing its series.`,
        3: S`The Ratio Test determines radius of convergence, not series coefficients.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Build the degree-2 Maclaurin polynomial $T_2(x)$ for $f(x) = e^{2x}$ and evaluate $T_2(0.5)$.`,
      steps: [
        { given: S`Compute derivatives at $0$: $f(0) = 1$, $f'(0) = 2$, and $f''(0) = 4$. Thus $T_2(x) = 1 + 2x + c x^2$.` },
        {
          prompt: S`Enter the coefficient $c = \frac{f''(0)}{2!}$.`,
          accept: [2],
          explanation: S`$c = \frac{4}{2!} = \frac{4}{2} = 2$, so $T_2(x) = 1 + 2x + 2x^2$.`,
          wrongHint: S`Divide $f''(0) = 4$ by $2! = 2$.`
        },
        {
          prompt: S`Evaluate $T_2(0.5)$ (decimal or fraction).`,
          accept: [2.5, '5/2'],
          explanation: S`$T_2(0.5) = 1 + 2(0.5) + 2(0.25) = 1 + 1 + 0.5 = 2.5$. (Exact $e^1 \approx 2.7183$.)`,
          wrongHint: S`Plug $x = 0.5$ into $1 + 2x + 2x^2$.`
        }
      ],
      completionMessage: S`You remembered the factorial denominator $2!$ and approximated $e$ quadratically.`
    },
    cliffhanger: {
      question: S`Power series rely on knowing how to integrate products cleanly. Let us sharpen integration by parts as a standalone tool.`,
      targetModuleId: 'calculus2',
      targetTopicId: 'integration-by-parts',
      label: S`Continue to Integration by Parts`
    }
  });

  /* ============================================================
     11. CALCULUS 2 (calculus2, 6 topics)
     ============================================================ */
  applyEnrichment('calculus2', 'integration-by-parts', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Trading a Hard Integral for an Easy One</h4>
    <p>Differentiating a product gives $(uv)' = u'v + uv'$. Integrate both sides and solve for $\int u\,dv = uv - \int v\,du$. Integration by parts does not solve an integral directly; it swaps a stubborn integral for a simpler one.</p></div>`,
    formalDefinitions: [
      {
        term: 'Integration by Parts',
        symbol: S`$\int u\,dv = uv - \int v\,du$`,
        definition: S`For continuously differentiable functions $u, v$ on $[a, b]$, $\int_a^b u(x)v'(x)\,dx = [u(x)v(x)]_a^b - \int_a^b v(x)u'(x)\,dx$.`
      },
      {
        term: 'LIATE Selection Heuristic',
        symbol: S`$\text{Log} \succ \text{InvTrig} \succ \text{Alg} \succ \text{Trig} \succ \text{Exp}$`,
        definition: S`Choose $u$ from the earliest matching family so differentiating simplifies $u$, and assign the remaining factor to $dv$ so integrating $dv$ stays elementary.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`For $\int x^2 \ln x\,dx$, which assignment of $u$ and $dv$ immediately turns the problem into a single Power Rule integral?`,
      options: [
        S`$u = \ln x$ and $dv = x^2\,dx$`,
        S`$u = x^2$ and $dv = \ln x\,dx$`,
        S`$u = x^2 \ln x$ and $dv = 1\,dx$`,
        S`Regular $u$-substitution $u = x^2$`
      ],
      correctIndex: 0,
      explanation: S`Setting $u = \ln x$ yields $du = \frac{1}{x}dx$ and $v = \frac{x^3}{3}$, so $\int v\,du = \frac{1}{3}\int x^2\,dx$, removing the logarithm completely.`,
      wrongExplanations: {
        1: S`Choosing $dv = \ln x\,dx$ requires already knowing $\int \ln x\,dx$.`,
        2: S`That simply recreates the original integral multiplied by $x$.`,
        3: S`No factor of $2x$ matches $du = 2x\,dx$ cleanly.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Evaluate $\int_0^{\pi/2} x \sin(2x)\,dx$ using integration by parts.`,
      steps: [
        { given: S`Choose $u = x$ ($du = dx$) and $dv = \sin(2x)\,dx$ ($v = -\frac{1}{2}\cos(2x)$). Then $\int_0^{\pi/2} x\sin(2x)\,dx = \left[-\frac{x}{2}\cos(2x)\right]_0^{\pi/2} + \frac{1}{2}\int_0^{\pi/2}\cos(2x)\,dx$.` },
        {
          prompt: S`The boundary term $\left[-\frac{x}{2}\cos(2x)\right]_0^{\pi/2}$ equals $c\pi$. Enter $c$ (fraction or decimal).`,
          accept: ['1/4', 0.25],
          explanation: S`At $x = \pi/2$, $\cos(\pi) = -1$, so $-\frac{\pi}{4}(-1) - 0 = \frac{\pi}{4}$, hence $c = \frac{1}{4}$.`,
          wrongHint: S`Substitute $x = \pi/2$ into $-\frac{x}{2}\cos(2x)$ and recall $\cos(\pi) = -1$.`
        },
        {
          prompt: S`Evaluate the remaining integral $\frac{1}{2}\int_0^{\pi/2} \cos(2x)\,dx$.`,
          accept: [0],
          explanation: S`$\frac{1}{4}[\sin(2x)]_0^{\pi/2} = \frac{1}{4}(\sin\pi - \sin 0) = 0$, leaving $\frac{\pi}{4}$.`,
          wrongHint: S`Integrate $\cos(2x)$ to $\frac{1}{2}\sin(2x)$ and evaluate at $\pi/2$ and $0$.`
        }
      ],
      completionMessage: S`You picked $u = x$ to eliminate the linear factor and evaluated both terms accurately.`
    },
    cliffhanger: {
      question: S`Calculus on continuous functions handles smooth curves. What happens when we step through discrete lists of numbers $a_1, a_2, a_3, \dots$ and ask whether they settle toward a limit?`,
      targetModuleId: 'calculus2',
      targetTopicId: 'sequences',
      label: S`Continue to Sequences`
    }
  });

  applyEnrichment('calculus2', 'sequences', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Zeno's Unfinished Walk</h4>
    <p>Stand at $0$ and keep walking halfway to $1$: $\frac{1}{2}, \frac{3}{4}, \frac{7}{8}, \frac{15}{16}, \dots$. No individual term ever equals $1$, yet the sequence converges to $1$ because the remaining gap shrinks below any positive threshold $\varepsilon$.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Which test directly proves that $a_n = \frac{(-1)^n}{n}$ converges to $0$?`,
      options: [
        S`Absolute value / Squeeze Theorem: $-\frac{1}{n} \le \frac{(-1)^n}{n} \le \frac{1}{n}$ and both bounds $\to 0$`,
        S`Check whether $a_n$ is monotonically decreasing`,
        S`Plug in $n = 1, 2, 3$ and stop`,
        S`Apply the Geometric Series sum formula $\frac{a}{1 - r}$`
      ],
      correctIndex: 0,
      explanation: S`Because $|a_n| = \frac{1}{n} \to 0$, the Squeeze Theorem forces $a_n \to 0$ despite its alternating sign.`,
      wrongExplanations: {
        1: S`The sequence alternates positive and negative, so it is neither increasing nor decreasing.`,
        2: S`Three finite terms never prove long-term convergence.`,
        3: S`$\frac{(-1)^n}{n}$ is a sequence, not a geometric series.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Compute a finite geometric term and an infinite rational sequence limit.`,
      steps: [
        { given: S`A geometric sequence starts at $a_1 = 81$ with common ratio $r = \frac{2}{3}$, so $a_n = 81\left(\frac{2}{3}\right)^{n-1}$.` },
        {
          prompt: S`Compute the 4th term $a_4$.`,
          accept: [24],
          explanation: S`$a_4 = 81 \cdot \left(\frac{2}{3}\right)^3 = 81 \cdot \frac{8}{27} = 24$.`,
          wrongHint: S`Raise $\frac{2}{3}$ to the power $4 - 1 = 3$, then multiply by $81$.`
        },
        {
          prompt: S`Evaluate $\lim_{n \to \infty} \frac{6n^2 + 5}{2n^2 - 1}$.`,
          accept: [3],
          explanation: S`Divide numerator and denominator by $n^2$: $\frac{6 + 5/n^2}{2 - 1/n^2} \to \frac{6}{2} = 3$.`,
          wrongHint: S`Compare the leading coefficients of $n^2$ in numerator and denominator.`
        }
      ],
      completionMessage: S`You distinguished finite geometric indexing from asymptotic limit behavior.`
    },
    cliffhanger: {
      question: S`A sequence converges when its terms settle down. What happens when you add ALL infinitely many terms together into a series?`,
      targetModuleId: 'calculus2',
      targetTopicId: 'series-convergence',
      label: S`Continue to Series Convergence`
    }
  });

  applyEnrichment('calculus2', 'series-convergence', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: The Harmonic Paradox</h4>
    <p>The terms of $1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \cdots$ march steadily to $0$, yet their running sum marches past $10$, past $100$, past every finite ceiling to $+\infty$. Having $a_n \to 0$ is necessary, never sufficient.</p></div>`,
    formalDefinitions: [
      {
        term: 'Divergence Test ($n$-th Term Test)',
        symbol: S`$\lim_{n\to\infty} a_n \neq 0 \implies \sum a_n \text{ diverges}$`,
        definition: S`If the terms $a_n$ fail to approach $0$, the series diverges. The converse is false: $\lim a_n = 0$ is inconclusive (e.g., harmonic series $\sum 1/n$).`
      },
      {
        term: 'Geometric Series Convergence',
        symbol: S`$\sum_{n=0}^{\infty} ar^n = \frac{a}{1 - r}\quad (|r| < 1)$`,
        definition: S`For $a \neq 0$, a geometric series converges if and only if $|r| < 1$, in which case its exact sum is $\frac{\text{first term}}{1 - r}$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Which test most cleanly decides whether $\sum_{n=1}^{\infty} \frac{3^n}{n!}$ converges?`,
      options: [
        S`Ratio Test: $\lim_{n\to\infty} \left|\frac{a_{n+1}}{a_n}\right| = \lim_{n\to\infty} \frac{3}{n+1} = 0 < 1$, so it converges`,
        S`Geometric Series Test`,
        S`Divergence Test showing $\lim \frac{3^n}{n!} = 0$ and concluding convergence`,
        S`$p$-Series Test`
      ],
      correctIndex: 0,
      explanation: S`Factorials and exponentials cancel cleanly inside $\frac{a_{n+1}}{a_n} = \frac{3}{n+1} \to 0 < 1$, proving absolute convergence.`,
      wrongExplanations: {
        1: S`The ratio of consecutive terms depends on $n$, so it is not geometric.`,
        2: S`$\lim a_n = 0$ is always inconclusive under the Divergence Test.`,
        3: S`A $p$-series has the form $\sum 1/n^p$, without factorials or $3^n$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Evaluate the exact sum of the infinite geometric series $\sum_{n=0}^{\infty} 12\left(\frac{1}{4}\right)^n$.`,
      steps: [
        { given: S`The first term is $a = 12$ and the common ratio is $r = \frac{1}{4}$. Because $|r| = \frac{1}{4} < 1$, the series converges.` },
        {
          prompt: S`Compute the denominator $1 - r$ (fraction or decimal).`,
          accept: [0.75, '3/4'],
          explanation: S`$1 - \frac{1}{4} = \frac{3}{4} = 0.75$.`,
          wrongHint: S`Subtract $r = \frac{1}{4}$ from $1$.`
        },
        {
          prompt: S`Compute the exact sum $S = \frac{a}{1 - r}$.`,
          accept: [16],
          explanation: S`$S = \frac{12}{3/4} = 12 \cdot \frac{4}{3} = 16$.`,
          wrongHint: S`Divide $12$ by $\frac{3}{4}$ (equivalently multiply $12$ by $\frac{4}{3}$).`
        }
      ],
      completionMessage: S`You verified $|r| < 1$ before applying the geometric sum formula.`
    },
    cliffhanger: {
      question: S`Infinite sums are discrete integrals. Switching back to continuous slicing, how do integrals compute areas between curves, volumes of revolution, and physical work?`,
      targetModuleId: 'calculus2',
      targetTopicId: 'applications-integrals',
      label: S`Continue to Applications of Integrals`
    }
  });

  applyEnrichment('calculus2', 'applications-integrals', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Slicing a Vase into Coins</h4>
    <p>No elementary geometry formula gives the volume of a trumpet horn. Slice it perpendicular to the axis into paper-thin circular disks of area $\pi [R(x)]^2$ and thickness $dx$, then integrate from start to finish.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`The region bounded by $y = x^2$ and $y = x$ ($0 \le x \le 1$) is revolved around the $x$-axis. Why must you use the Washer Method rather than a single Disk?`,
      options: [
        S`The region leaves a hollow gap between the $x$-axis and the inner curve $y = x^2$, requiring $\pi\int_0^1 (R^2 - r^2)\,dx$`,
        S`The region is unbounded`,
        S`Because $x$ is larger than $x^2$ only when $x > 1$`,
        S`Because $\int (R - r)^2\,dx$ equals $\int (R^2 - r^2)\,dx$`
      ],
      correctIndex: 0,
      explanation: S`Revolving around the $x$-axis produces outer radius $R = x$ and inner radius $r = x^2$, giving cross-sectional ring area $\pi(R^2 - r^2)$.`,
      wrongExplanations: {
        1: S`The region is compactly bounded on $[0, 1] \times [0, 1]$.`,
        2: S`For $0 < x < 1$, we have $x > x^2$, so $y = x$ is the outer curve.`,
        3: S`Squaring the difference leaves out the cross term: $(R - r)^2 \neq R^2 - r^2$.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Find the area of the region enclosed between the parabola $y = 4x - x^2$ and the line $y = x$.`,
      steps: [
        { given: S`Set the curves equal to find intersections: $4x - x^2 = x \implies 3x - x^2 = 0 \implies x(3 - x) = 0$. On this interval, $4x - x^2 \ge x$.` },
        {
          prompt: S`Enter the positive intersection value $b > 0$.`,
          accept: [3],
          explanation: S`$3 - x = 0 \implies x = 3$. The region runs from $x = 0$ to $x = 3$.`,
          wrongHint: S`Solve $x(3 - x) = 0$ for the positive root.`
        },
        {
          prompt: S`Evaluate the area $\int_0^3 (3x - x^2)\,dx$ (fraction or decimal).`,
          accept: ['9/2', 4.5],
          explanation: S`$\left[\frac{3}{2}x^2 - \frac{1}{3}x^3\right]_0^3 = \frac{27}{2} - 9 = \frac{9}{2} = 4.5$.`,
          wrongHint: S`Plug $x = 3$ into $\frac{3}{2}x^2 - \frac{1}{3}x^3$.`
        }
      ],
      completionMessage: S`You identified the upper curve, solved for intersection bounds, and integrated the exact area.`
    },
    cliffhanger: {
      question: S`Some curves like loops and spirals fail the vertical line test so badly that $y = f(x)$ cannot even describe them. How do parametric equations $(x(t), y(t))$ and polar coordinates $(r, \theta)$ set curves free?`,
      targetModuleId: 'calculus2',
      targetTopicId: 'parametric-polar',
      label: S`Continue to Parametric & Polar Curves`
    }
  });

  applyEnrichment('calculus2', 'parametric-polar', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Drawing a Circle Without Square Roots</h4>
    <p>In Cartesian coordinates, a circle requires two clumsy half-functions $y = \pm\sqrt{r^2 - x^2}$. In polar coordinates it is a single constant: $r = R$. Choosing the right coordinate system turns messy calculus into one line.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You want the area enclosed by one petal of the polar rose $r = 2\cos(3\theta)$. Which integral computes it correctly?`,
      options: [
        S`$\frac{1}{2}\int_{-\pi/6}^{\pi/6} [2\cos(3\theta)]^2\,d\theta$, using the polar sector area formula $\frac{1}{2}\int r^2\,d\theta$`,
        S`$\int_{-\pi/6}^{\pi/6} 2\cos(3\theta)\,d\theta$`,
        S`$\pi\int_{-\pi/6}^{\pi/6} [2\cos(3\theta)]^2\,d\theta$`,
        S`$\int_0^{2\pi} \sqrt{r^2 + (dr/d\theta)^2}\,d\theta$`
      ],
      correctIndex: 0,
      explanation: S`Polar area integrates infinitesimal circular sectors $\frac{1}{2}r^2\,d\theta$. Here $\cos(3\theta) = 0$ at $\theta = \pm\pi/6$, framing exactly one petal.`,
      wrongExplanations: {
        1: S`Integrating $r$ directly ignores the sector geometry $\frac{1}{2}r^2\,d\theta$.`,
        2: S`The extra factor of $\pi$ belongs to volumes of revolution, not flat polar areas.`,
        3: S`$\int\sqrt{r^2 + (r')^2}\,d\theta$ computes polar arc length, not area.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Find the tangent slope $\frac{dy}{dx}$ to the parametric curve $x(t) = t^2 + 1$, $y(t) = t^3 - 3t$ at $t = 2$.`,
      steps: [
        { given: S`Differentiate each coordinate with respect to $t$: $\frac{dx}{dt} = 2t$ and $\frac{dy}{dt} = 3t^2 - 3$.` },
        {
          prompt: S`Evaluate $\frac{dx}{dt}$ at $t = 2$.`,
          accept: [4],
          explanation: S`$x'(2) = 2(2) = 4$.`,
          wrongHint: S`Substitute $t = 2$ into $2t$.`
        },
        {
          prompt: S`Compute $\frac{dy}{dx}\Big|_{t=2} = \frac{y'(2)}{x'(2)}$ (fraction or decimal).`,
          accept: ['9/4', 2.25],
          explanation: S`$y'(2) = 3(4) - 3 = 9$, so $\frac{dy}{dx} = \frac{9}{4} = 2.25$.`,
          wrongHint: S`Evaluate $y'(2) = 3(2)^2 - 3 = 9$ and divide by $x'(2) = 4$.`
        }
      ],
      completionMessage: S`You computed the parametric slope directly from the ratio of velocity components.`
    },
    cliffhanger: {
      question: S`In nature, we rarely know a formula for $y(t)$ up front; we know how fast $y$ changes in terms of $y$ itself. How do differential equations turn rate laws into exact trajectories?`,
      targetModuleId: 'calculus2',
      targetTopicId: 'first-order-differential-equations',
      label: S`Continue to Differential Equations`
    }
  });

  applyEnrichment('calculus2', 'first-order-differential-equations', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Equations Whose Solutions Are Functions</h4>
    <p>Algebra asks "what number $x$ satisfies $x^2 = 9$?" A differential equation asks "what entire function $y(t)$ satisfies $y' = 0.05y$?" Every population model, cooling cup, and circuit obeys this kind of rate law.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Which solution method directly fits the linear first-order ODE $y' + 2y = e^{3x}$?`,
      options: [
        S`Integrating factor $\mu(x) = e^{\int 2\,dx} = e^{2x}$, multiplying through to form $(e^{2x}y)' = e^{5x}$`,
        S`Separation of variables directly as $\frac{dy}{e^{3x} - 2y} = dx$`,
        S`Integrating $e^{3x}$ alone and ignoring $2y$`,
        S`Quadratic formula on the coefficients`
      ],
      correctIndex: 0,
      explanation: S`The equation is non-separable linear of form $y' + p(x)y = q(x)$. Multiplying by $\mu = e^{2x}$ collapses the left side into a single Product Rule derivative.`,
      wrongExplanations: {
        1: S`$e^{3x} - 2y$ does not factor as $g(x)h(y)$, so variables cannot separate.`,
        2: S`Dropping $2y$ solves a different differential equation.`,
        3: S`The quadratic formula finds algebraic roots, not solutions to an inhomogeneous ODE.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Solve the initial-value problem $\frac{dy}{dx} = 2xy$ with $y(0) = 3$.`,
      steps: [
        { given: S`Separate variables ($y \neq 0$): $\frac{1}{y}\,dy = 2x\,dx$. Integrating gives $\ln|y| = x^2 + C$, so $y(x) = A e^{x^2}$.` },
        {
          prompt: S`Use the initial condition $y(0) = 3$ to find the constant $A$.`,
          accept: [3],
          explanation: S`$3 = A e^0 = A$, so $y(x) = 3e^{x^2}$.`,
          wrongHint: S`Substitute $x = 0$ and $y = 3$ into $y = A e^{x^2}$.`
        },
        {
          prompt: S`Compute $\ln\!\left(\frac{y(2)}{3}\right)$.`,
          accept: [4],
          explanation: S`$\frac{y(2)}{3} = e^{2^2} = e^4$, so $\ln(e^4) = 4$.`,
          wrongHint: S`Substitute $x = 2$ into $e^{x^2}$, then take the natural logarithm.`
        }
      ],
      completionMessage: S`You separated variables, applied the initial condition, and verified exponential growth in $x^2$.`
    },
    cliffhanger: {
      question: S`So far every function depended on a single variable $x$ or $t$. Step into three-dimensional space: how do vectors describe direction, length, and perpendicularity simultaneously?`,
      targetModuleId: 'calculus-3',
      targetTopicId: 'vectors',
      label: S`Start Calculus 3`
    }
  });

  /* ============================================================
     12. CALCULUS 3 (calculus-3, 3 topics)
     ============================================================ */
  applyEnrichment('calculus-3', 'vectors', {
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You have two nonzero 3D vectors $\mathbf{u}$ and $\mathbf{v}$ and need to test whether they are perpendicular (orthogonal).`,
      options: [
        S`Compute the dot product $\mathbf{u} \cdot \mathbf{v}$ and check whether it equals $0$`,
        S`Compute the cross product $\mathbf{u} \times \mathbf{v}$ and check whether it equals $\mathbf{0}$`,
        S`Compare their magnitudes $\|\mathbf{u}\|$ and $\|\mathbf{v}\|$`,
        S`Check whether $\mathbf{u} + \mathbf{v} = \mathbf{0}$`
      ],
      correctIndex: 0,
      explanation: S`Since $\mathbf{u} \cdot \mathbf{v} = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta$, nonzero vectors are orthogonal ($\theta = 90^\circ$) if and only if $\mathbf{u} \cdot \mathbf{v} = 0$.`,
      wrongExplanations: {
        1: S`$\mathbf{u} \times \mathbf{v} = \mathbf{0}$ tests whether the vectors are parallel ($\theta = 0^\circ$ or $180^\circ$), not perpendicular.`,
        2: S`Equal lengths say nothing about the angle between two vectors.`,
        3: S`$\mathbf{u} + \mathbf{v} = \mathbf{0}$ means $\mathbf{v} = -\mathbf{u}$ (anti-parallel).`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`For $\mathbf{u} = \langle 2, -1, 2 \rangle$ and $\mathbf{v} = \langle 1, 4, -1 \rangle$, compute $\|\mathbf{u}\|$ and $\mathbf{u} \cdot \mathbf{v}$.`,
      steps: [
        { given: S`Length is $\|\mathbf{u}\| = \sqrt{u_1^2 + u_2^2 + u_3^2}$ and dot product is $u_1 v_1 + u_2 v_2 + u_3 v_3$.` },
        {
          prompt: S`Compute the magnitude $\|\mathbf{u}\| = \sqrt{2^2 + (-1)^2 + 2^2}$.`,
          accept: [3],
          explanation: S`$\sqrt{4 + 1 + 4} = \sqrt{9} = 3$.`,
          wrongHint: S`Sum the squares $4 + 1 + 4$ and take the square root.`
        },
        {
          prompt: S`Compute the dot product $\mathbf{u} \cdot \mathbf{v}$.`,
          accept: [-4],
          explanation: S`$2(1) + (-1)(4) + 2(-1) = 2 - 4 - 2 = -4$.`,
          wrongHint: S`Multiply matching components and sum: $2 - 4 - 2$.`
        }
      ],
      completionMessage: S`You computed both vector norm and dot product cleanly (and $\mathbf{u}\cdot\mathbf{v} < 0$ signals an obtuse angle).`
    },
    cliffhanger: {
      question: S`On a 1D curve there is only one slope $f'(x)$. On a 3D surface $z = f(x, y)$, infinitely many directions leave each point; how do partial derivatives and the gradient capture all of them at once?`,
      targetModuleId: 'calculus-3',
      targetTopicId: 'partial-derivatives',
      label: S`Continue to Partial Derivatives`
    }
  });

  applyEnrichment('calculus-3', 'partial-derivatives', {
    formalDefinitions: [
      {
        term: 'Partial Derivative',
        symbol: S`$\frac{\partial f}{\partial x}(a,b) = \lim_{h \to 0} \frac{f(a+h,b) - f(a,b)}{h}$`,
        definition: S`Holding $y = b$ constant, $\partial f / \partial x$ measures the instantaneous rate of change of $f(x, y)$ strictly along the $x$-axis direction.`
      },
      {
        term: 'Gradient Vector',
        symbol: S`$\nabla f = \left\langle \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y} \right\rangle$`,
        definition: S`For a differentiable scalar function $f$, $\nabla f(a, b)$ points in the direction of steepest ascent and its magnitude $\|\nabla f(a, b)\|$ equals that maximum directional derivative.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To compute $\frac{\partial}{\partial x}\!\left(x^3 y^2 + \sin(y)\right)$, how should you treat the variable $y$?`,
      options: [
        S`Hold $y$ completely constant, giving $3x^2 y^2 + 0 = 3x^2 y^2$`,
        S`Apply the Product Rule with $\frac{dy}{dx}$`,
        S`Differentiate $\sin(y)$ into $\cos(y)$`,
        S`Treat $y$ as equal to $x$`
      ],
      correctIndex: 0,
      explanation: S`Taking $\partial/\partial x$ treats $y$ and any pure function of $y$ (like $\sin y$) as constants, so $\frac{\partial}{\partial x}\sin y = 0$.`,
      wrongExplanations: {
        1: S`$x$ and $y$ are independent variables here; no implicit dependence $y(x)$ exists.`,
        2: S`$\cos(y)$ is the derivative with respect to $y$, not $x$.`,
        3: S`$x$ and $y$ vary independently.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Compute the gradient $\nabla f(2, 1) = \langle f_x(2, 1), f_y(2, 1) \rangle$ for $f(x, y) = x^2 y + 3y^2$.`,
      steps: [
        { given: S`Differentiate partially: $f_x(x, y) = 2xy$ (holding $y$ constant) and $f_y(x, y) = x^2 + 6y$ (holding $x$ constant).` },
        {
          prompt: S`Evaluate $f_x(2, 1)$.`,
          accept: [4],
          explanation: S`$f_x(2, 1) = 2(2)(1) = 4$.`,
          wrongHint: S`Substitute $x = 2, y = 1$ into $2xy$.`
        },
        {
          prompt: S`Evaluate $f_y(2, 1)$.`,
          accept: [10],
          explanation: S`$f_y(2, 1) = 2^2 + 6(1) = 4 + 6 = 10$. So $\nabla f(2, 1) = \langle 4, 10 \rangle$.`,
          wrongHint: S`Substitute $x = 2, y = 1$ into $x^2 + 6y$.`
        }
      ],
      completionMessage: S`You constructed the steepest-ascent gradient vector $\langle 4, 10 \rangle$ at $(2, 1)$.`
    },
    cliffhanger: {
      question: S`Partial derivatives slice a surface along one axis at a time. How do iterated multiple integrals stack area slices to find exact volumes under curved surfaces?`,
      targetModuleId: 'calculus-3',
      targetTopicId: 'multiple-integrals',
      label: S`Continue to Multiple Integrals`
    }
  });

  applyEnrichment('calculus-3', 'multiple-integrals', {
    formalDefinitions: [
      {
        term: 'Fubini\'s Theorem (Rectangles)',
        symbol: S`$\iint_R f\,dA = \int_a^b \int_c^d f(x,y)\,dy\,dx$`,
        definition: S`If $f(x, y)$ is continuous on the rectangle $R = [a, b] \times [c, d]$, the double integral equals both iterated integrals in either order ($dy\,dx$ or $dx\,dy$).`
      },
      {
        term: 'Polar Area Element',
        symbol: S`$dA = r\,dr\,d\theta$`,
        definition: S`When converting a double integral to polar coordinates $(x = r\cos\theta, y = r\sin\theta)$, the Jacobian factor $r$ is mandatory: $dx\,dy = r\,dr\,d\theta$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To evaluate $\int_0^1 \int_x^1 e^{y^2}\,dy\,dx$, why is reversing the order of integration mandatory?`,
      options: [
        S`$e^{y^2}$ has no elementary $y$-antiderivative; swapping to $\int_0^1 \int_0^y e^{y^2}\,dx\,dy$ produces a factor of $y$ that enables $u$-substitution`,
        S`Because Fubini's theorem forbids $dy$ before $dx$`,
        S`Because $e^{y^2}$ is discontinuous on $[0, 1]^2$`,
        S`Because the region $0 \le x \le y \le 1$ is unbounded`
      ],
      correctIndex: 0,
      explanation: S`Swapping order integrates $dx$ first to get $y e^{y^2}$, which integrates immediately via $u = y^2$ to $\frac{1}{2}(e - 1)$.`,
      wrongExplanations: {
        1: S`Either order is mathematically valid; the obstacle is finding an elementary antiderivative.`,
        2: S`$e^{y^2}$ is smooth and continuous everywhere on $\mathbb{R}^2$.`,
        3: S`The triangular region has vertices $(0,0), (0,1), (1,1)$ and area $1/2$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Evaluate the iterated double integral $\int_0^2 \int_0^3 (2x + y)\,dy\,dx$.`,
      steps: [
        { given: S`Integrate with respect to $y$ first (holding $x$ constant): $\left[2xy + \frac{1}{2}y^2\right]_{y=0}^{y=3} = ax + \frac{9}{2}$.` },
        {
          prompt: S`Enter the coefficient $a$ of $x$ in the inner result.`,
          accept: [6],
          explanation: S`$2x(3) - 0 = 6x$, so the outer integral is $\int_0^2 \left(6x + \frac{9}{2}\right)\,dx$.`,
          wrongHint: S`Evaluate $2xy$ from $y = 0$ to $y = 3$.`
        },
        {
          prompt: S`Evaluate the outer integral $\int_0^2 \left(6x + \frac{9}{2}\right)\,dx$.`,
          accept: [21],
          explanation: S`$\left[3x^2 + \frac{9}{2}x\right]_0^2 = 3(4) + 9 = 12 + 9 = 21$.`,
          wrongHint: S`Plug $x = 2$ into $3x^2 + \frac{9}{2}x$.`
        }
      ],
      completionMessage: S`You integrated layer by layer from inside out using Fubini's theorem.`
    },
    cliffhanger: {
      question: S`Dot products output scalars. What 3D vector product produces a new vector strictly perpendicular to both inputs simultaneously?`,
      targetModuleId: 'calculus3',
      targetTopicId: 'vectors-space',
      label: S`Continue to Vectors in Space`
    }
  });

  /* ============================================================
     13. CALCULUS 3 (calculus3, 5 topics)
     ============================================================ */
  applyEnrichment('calculus3', 'vectors-space', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Turning a Wrench in 3D</h4>
    <p>Push a wrench along $\mathbf{F}$ at lever arm $\mathbf{r}$. The bolt turns perpendicular to both $\mathbf{r}$ and $\mathbf{F}$, with torque magnitude equal to the parallelogram area spanned by $\mathbf{r}$ and $\mathbf{F}$. The cross product encodes that entire physical law.</p></div>`,
    formalDefinitions: [
      {
        term: S`Cross Product (in $\mathbb{R}^3$)`,
        symbol: S`$\|\mathbf{a} \times \mathbf{b}\| = \|\mathbf{a}\|\|\mathbf{b}\|\sin\theta$`,
        definition: S`Defined uniquely in $\mathbb{R}^3$, $\mathbf{a} \times \mathbf{b}$ is orthogonal to both $\mathbf{a}$ and $\mathbf{b}$ following the right-hand rule. Its magnitude equals the area of the parallelogram they span.`
      },
      {
        term: 'Equation of a Plane',
        symbol: S`$\mathbf{n} \cdot (\mathbf{r} - \mathbf{r}_0) = 0$`,
        definition: S`A plane through $P_0(x_0, y_0, z_0)$ with nonzero normal vector $\mathbf{n} = \langle a, b, c \rangle$ consists of all points satisfying $a(x - x_0) + b(y - y_0) + c(z - z_0) = 0$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Given three non-collinear points $P, Q, R$ in $\mathbb{R}^3$, how do you find a normal vector $\mathbf{n}$ to the unique plane containing them?`,
      options: [
        S`Compute the cross product $\overrightarrow{PQ} \times \overrightarrow{PR}$`,
        S`Compute the dot product $\overrightarrow{PQ} \cdot \overrightarrow{PR}$`,
        S`Add the three position vectors $\mathbf{p} + \mathbf{q} + \mathbf{r}$`,
        S`Take the average $\frac{1}{3}(\mathbf{p} + \mathbf{q} + \mathbf{r})$`
      ],
      correctIndex: 0,
      explanation: S`Both $\overrightarrow{PQ}$ and $\overrightarrow{PR}$ lie inside the plane, so their cross product is guaranteed perpendicular to the plane.`,
      wrongExplanations: {
        1: S`The dot product outputs a scalar, not a normal vector.`,
        2: S`Summing position vectors does not produce a perpendicular direction.`,
        3: S`The average gives the triangle's centroid, which lies inside the plane.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`For $\mathbf{a} = \langle 2, 0, 0 \rangle$ and $\mathbf{b} = \langle 0, 3, 4 \rangle$, verify orthogonality and compute the spanned parallelogram area.`,
      steps: [
        { given: S`The cross product is $\mathbf{a} \times \mathbf{b} = \langle 0(4) - 0(3),\; 0(0) - 2(4),\; 2(3) - 0(0) \rangle = \langle 0, -8, 6 \rangle$.` },
        {
          prompt: S`Verify orthogonality by computing $\mathbf{a} \cdot (\mathbf{a} \times \mathbf{b})$.`,
          accept: [0],
          explanation: S`$2(0) + 0(-8) + 0(6) = 0$, confirming $\mathbf{a} \times \mathbf{b} \perp \mathbf{a}$.`,
          wrongHint: S`Dot $\langle 2, 0, 0 \rangle$ with $\langle 0, -8, 6 \rangle$.`
        },
        {
          prompt: S`Compute the area of the parallelogram spanned by $\mathbf{a}$ and $\mathbf{b}$: $\|\mathbf{a} \times \mathbf{b}\|$.`,
          accept: [10],
          explanation: S`$\sqrt{0^2 + (-8)^2 + 6^2} = \sqrt{64 + 36} = \sqrt{100} = 10$.`,
          wrongHint: S`Compute $\sqrt{64 + 36}$.`
        }
      ],
      completionMessage: S`You checked perpendicularity and calculated exact 3D parallelogram area.`
    },
    cliffhanger: {
      question: S`Once you can describe planes in 3D, how do you measure the exact slope of a surface when walking in an arbitrary diagonal direction $\mathbf{u}$?`,
      targetModuleId: 'calculus3',
      targetTopicId: 'partial-derivatives',
      label: S`Continue to Partial Derivatives & Gradient`
    }
  });

  applyEnrichment('calculus3', 'partial-derivatives', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Choosing the Steepest Trail</h4>
    <p>Stand on a mountainside with contour lines beneath your feet. Which compass direction climbs fastest? Always straight along $\nabla f$, perpendicular to the level curve passing through your boots.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To compute the directional derivative $D_{\mathbf{u}} f(1, 2)$ in the direction of $\mathbf{v} = \langle 3, 4 \rangle$, what step must happen before taking $\nabla f \cdot \mathbf{u}$?`,
      options: [
        S`Normalize $\mathbf{v}$ to the unit vector $\mathbf{u} = \frac{\mathbf{v}}{\|\mathbf{v}\|} = \left\langle \frac{3}{5}, \frac{4}{5} \right\rangle$`,
        S`Dot $\nabla f(1, 2)$ directly with $\mathbf{v} = \langle 3, 4 \rangle$`,
        S`Multiply $\nabla f(1, 2)$ by $\|\mathbf{v}\| = 5$`,
        S`Replace $\nabla f$ with the unit vector $\langle 1, 1 \rangle$`
      ],
      correctIndex: 0,
      explanation: S`Directional derivative measures rate per unit distance traveled. Using an unnormalized vector $\mathbf{v}$ scales the slope by $\|\mathbf{v}\| = 5$.`,
      wrongExplanations: {
        1: S`Dotting with $\mathbf{v}$ inflates the true directional derivative by a factor of $5$.`,
        2: S`That multiplies by $5$ instead of dividing by $5$.`,
        3: S`The gradient $\nabla f(1, 2)$ encodes the actual surface slopes and must not be overwritten.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Compute the directional derivative $D_{\mathbf{u}} f(1, 2)$ of $f(x, y) = 3x^2 - xy$ in the direction of $\mathbf{v} = \langle 3, 4 \rangle$.`,
      steps: [
        { given: S`Compute the gradient: $\nabla f(x, y) = \langle 6x - y,\; -x \rangle$, so $\nabla f(1, 2) = \langle 4, -1 \rangle$.` },
        {
          prompt: S`Compute the length $\|\mathbf{v}\| = \sqrt{3^2 + 4^2}$ needed to normalize $\mathbf{v}$.`,
          accept: [5],
          explanation: S`$\|\mathbf{v}\| = \sqrt{9 + 16} = 5$, so $\mathbf{u} = \left\langle \frac{3}{5}, \frac{4}{5} \right\rangle$.`,
          wrongHint: S`Compute the length of the 3-4-5 right triangle.`
        },
        {
          prompt: S`Evaluate $D_{\mathbf{u}} f(1, 2) = \nabla f(1, 2) \cdot \mathbf{u}$ (decimal or fraction).`,
          accept: [1.6, '8/5'],
          explanation: S`$\frac{4(3) + (-1)(4)}{5} = \frac{12 - 4}{5} = \frac{8}{5} = 1.6$.`,
          wrongHint: S`Compute $\frac{4(3) - 1(4)}{5}$.`
        }
      ],
      completionMessage: S`You normalized the direction vector and projected the gradient cleanly onto $\mathbf{u}$.`
    },
    cliffhanger: {
      question: S`Circular regions look ugly in $(x, y)$ coordinates because of $\sqrt{R^2 - x^2}$. How does changing variables in multiple integrals make round volumes effortless?`,
      targetModuleId: 'calculus3',
      targetTopicId: 'multiple-integrals',
      label: S`Continue to Double & Triple Integrals`
    }
  });

  applyEnrichment('calculus3', 'multiple-integrals', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why the Extra $r$ Appears</h4>
    <p>A tiny polar tile with sides $dr$ and $d\theta$ is wider far from the origin than close to it: its arc edge measures $r\,d\theta$. Forgetting the Jacobian factor $r$ treats outer rings as having the same area as tiny inner rings.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`Which coordinate system simplifies $\iiint_E e^{(x^2 + y^2 + z^2)^{3/2}}\,dV$ over the solid ball $x^2 + y^2 + z^2 \le 4$?`,
      options: [
        S`Spherical coordinates ($\rho^2\sin\phi\,d\rho\,d\phi\,d\theta$), because the exponent becomes $\rho^3$ and the Jacobian supplies $\rho^2$`,
        S`Cartesian coordinates ($dz\,dy\,dx$)`,
        S`Cylindrical coordinates keeping $z$ separate`,
        S`Polar coordinates alone without integrating $z$`
      ],
      correctIndex: 0,
      explanation: S`Spherical coordinates turn the integrand into $\rho^2 e^{\rho^3}\sin\phi$, matching $u = \rho^3$ directly with constant bounds $0 \le \rho \le 2$.`,
      wrongExplanations: {
        1: S`Cartesian produces non-elementary integrals with nested square-root limits.`,
        2: S`Cylindrical leaves $(r^2 + z^2)^{3/2}$ mixed together.`,
        3: S`A solid 3D ball requires a triple integral over all three coordinates.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Evaluate $\iint_D (x^2 + y^2)\,dA$ where $D$ is the disk $x^2 + y^2 \le 4$.`,
      steps: [
        { given: S`In polar coordinates, $x^2 + y^2 = r^2$ and $dA = r\,dr\,d\theta$, giving $\int_0^{2\pi} d\theta \int_0^2 r^3\,dr$.` },
        {
          prompt: S`Evaluate the radial integral $\int_0^2 r^3\,dr$.`,
          accept: [4],
          explanation: S`$\left[\frac{r^4}{4}\right]_0^2 = \frac{16}{4} = 4$.`,
          wrongHint: S`Antidifferentiate $r^3$ to $\frac{r^4}{4}$ and plug in $r = 2$.`
        },
        {
          prompt: S`Multiply by the angular integral $\int_0^{2\pi} d\theta = 2\pi$ to get $c\pi$. Enter $c$.`,
          accept: [8],
          explanation: S`$2\pi \cdot 4 = 8\pi$, so $c = 8$.`,
          wrongHint: S`Multiply $2$ by $4$.`
        }
      ],
      completionMessage: S`You included the Jacobian factor $r$ and factored the polar integral cleanly.`
    },
    cliffhanger: {
      question: S`Scalar integrals measure volume and mass over fixed regions. What happens when a particle moves along a 3D trajectory $\mathbf{r}(t)$ as time ticks forward?`,
      targetModuleId: 'calculus3',
      targetTopicId: 'vector-functions-motion',
      label: S`Continue to Vector Functions & Motion`
    }
  });

  applyEnrichment('calculus3', 'vector-functions-motion', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Accelerating at Constant Speed</h4>
    <p>A satellite orbits Earth at a steady 7.7 km/s, yet it accelerates continuously toward Earth's center. When velocity turns without changing length, acceleration points perpendicular to motion ($\mathbf{v} \cdot \mathbf{a} = 0$).</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You know a moving particle satisfies $\mathbf{r}(t) = \langle R\cos(\omega t), R\sin(\omega t), 0 \rangle$. Why is its speed constant while its acceleration is nonzero?`,
      options: [
        S`Speed $\|\mathbf{v}(t)\| = R\omega$ is constant, yet direction rotates continuously so $\mathbf{a}(t) = -\omega^2\mathbf{r}(t) \neq \mathbf{0}$`,
        S`Its derivative $\mathbf{r}'(t)$ is the zero vector`,
        S`Speed ignores the $y$-component of motion`,
        S`Circular motion has zero centripetal force`
      ],
      correctIndex: 0,
      explanation: S`Acceleration measures change in velocity vector (magnitude OR direction). Here $\mathbf{a} \perp \mathbf{v}$, curving the trajectory without altering speed.`,
      wrongExplanations: {
        1: S`$\mathbf{v}(t) = \langle -R\omega\sin\omega t, R\omega\cos\omega t, 0 \rangle \neq \mathbf{0}$.`,
        2: S`Speed combines all components: $\sqrt{v_x^2 + v_y^2 + v_z^2}$.`,
        3: S`Uniform circular motion requires continuous inward centripetal acceleration.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`A particle moves along $\mathbf{r}(t) = \langle 3t,\; 4t,\; 5t^2 \rangle$. Compute its speed at $t = 0$ and squared speed at $t = 1$.`,
      steps: [
        { given: S`Differentiate componentwise: $\mathbf{v}(t) = \mathbf{r}'(t) = \langle 3,\; 4,\; 10t \rangle$.` },
        {
          prompt: S`Compute the initial speed $\|\mathbf{v}(0)\|$.`,
          accept: [5],
          explanation: S`$\mathbf{v}(0) = \langle 3, 4, 0 \rangle$, so $\|\mathbf{v}(0)\| = \sqrt{9 + 16 + 0} = 5$.`,
          wrongHint: S`Evaluate $\sqrt{3^2 + 4^2 + 0^2}$.`
        },
        {
          prompt: S`Compute the squared speed $\|\mathbf{v}(1)\|^2$.`,
          accept: [125],
          explanation: S`$\mathbf{v}(1) = \langle 3, 4, 10 \rangle$, so $\|\mathbf{v}(1)\|^2 = 9 + 16 + 100 = 125$.`,
          wrongHint: S`Compute $3^2 + 4^2 + 10^2$.`
        }
      ],
      completionMessage: S`You differentiated a 3D trajectory into velocity and computed speed from Euclidean norm.`
    },
    cliffhanger: {
      question: S`A curve moves through ambient wind, gravity, or electric forces. How do line integrals add up the work performed by a vector field $\mathbf{F}$ along a path $C$?`,
      targetModuleId: 'calculus3',
      targetTopicId: 'vector-fields-line-integrals',
      label: S`Continue to Vector Fields & Line Integrals`
    }
  });

  applyEnrichment('calculus3', 'vector-fields-line-integrals', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: When the Path Disappears</h4>
    <p>Climb a mountain by a steep shortcut or by ten gentle switchbacks: gravity does the exact same total work against you because height only depends on start and finish. Conservative vector fields turn messy curve integrals into $f(B) - f(A)$.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`For a 2D vector field $\mathbf{F}(x, y) = \langle P, Q \rangle$ defined on all of $\mathbb{R}^2$, which test quickly verifies that $\int_C \mathbf{F}\cdot d\mathbf{r}$ depends only on endpoints?`,
      options: [
        S`Verify $\frac{\partial Q}{\partial x} = \frac{\partial P}{\partial y}$ everywhere on the simply connected plane $\mathbb{R}^2$`,
        S`Check whether $P(0, 0) = Q(0, 0)$`,
        S`Compute the divergence $\frac{\partial P}{\partial x} + \frac{\partial Q}{\partial y} = 0$`,
        S`Evaluate $\mathbf{F}$ at the midpoint of $C$`
      ],
      correctIndex: 0,
      explanation: S`On a simply connected domain like $\mathbb{R}^2$, zero 2D curl ($\partial Q/\partial x - \partial P/\partial y = 0$) guarantees $\mathbf{F} = \nabla f$ is conservative.`,
      wrongExplanations: {
        1: S`Values at a single point never imply conservativeness across the domain.`,
        2: S`Zero divergence means incompressible flow, not path independence.`,
        3: S`Point evaluation cannot detect rotation around a path.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Evaluate $\int_C \mathbf{F} \cdot d\mathbf{r}$ for $\mathbf{F} = \langle 2xy,\; x^2 + 3y^2 \rangle$ along any smooth curve $C$ from $(1, 1)$ to $(1, 2)$.`,
      steps: [
        { given: S`Note $\frac{\partial Q}{\partial x} = 2x = \frac{\partial P}{\partial y}$, so $\mathbf{F} = \nabla f$ with potential function $f(x, y) = x^2 y + y^3$.` },
        {
          prompt: S`Evaluate the potential at the endpoint: $f(1, 2)$.`,
          accept: [10],
          explanation: S`$f(1, 2) = 1^2(2) + 2^3 = 2 + 8 = 10$.`,
          wrongHint: S`Substitute $x = 1, y = 2$ into $x^2 y + y^3$.`
        },
        {
          prompt: S`Apply the Fundamental Theorem of Line Integrals: $f(1, 2) - f(1, 1)$.`,
          accept: [8],
          explanation: S`$f(1, 1) = 1 + 1 = 2$, so $\int_C \mathbf{F}\cdot d\mathbf{r} = 10 - 2 = 8$ along any curve joining $(1, 1)$ to $(1, 2)$.`,
          wrongHint: S`Compute $f(1, 1) = 2$ and subtract from $10$.`
        }
      ],
      completionMessage: S`You bypassed curve parameterization entirely using the Fundamental Theorem of Line Integrals.`
    },
    cliffhanger: {
      question: S`Calculus tracks deterministic laws with exact equations. How do we reason mathematically when outcomes are uncertain and must be counted, weighed, and inferred from data?`,
      targetModuleId: 'probability-statistics',
      targetTopicId: 'counting-probability',
      label: S`Start Probability & Statistics`
    }
  });

  /* ============================================================
     14. PROBABILITY & STATISTICS (6 topics)
     ============================================================ */
  applyEnrichment('probability-statistics', 'counting-probability', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: The Birthday Collision</h4>
    <p>How many people must gather in one room before the chance of a shared birthday exceeds $50\%$? Intuition guesses $183$; exact complement counting ($1 - P(\text{all distinct})$) proves the answer is just $23$.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`A club of $12$ members elects a President, Treasurer, and Secretary (three distinct roles). Which counting formula gives the total number of slates?`,
      options: [
        S`Permutation $P(12, 3) = 12 \cdot 11 \cdot 10 = 1{,}320$, because role order matters`,
        S`Combination $C(12, 3) = \binom{12}{3} = 220$`,
        S`$12^3 = 1{,}728$ allowing one person to hold multiple roles`,
        S`$12 + 11 + 10 = 33$`
      ],
      correctIndex: 0,
      explanation: S`Distinct officer titles make $(A, B, C)$ different from $(B, A, C)$, requiring permutations without replacement: $12 \times 11 \times 10 = 1{,}320$.`,
      wrongExplanations: {
        1: S`Combinations divide out $3! = 6$ and apply only when all 3 seats are identical.`,
        2: S`$12^3$ allows the same member to win all three offices simultaneously.`,
        3: S`Sequential independent choices multiply rather than add.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`A team consists of $6$ engineers and $4$ designers. A committee of $3$ identical roles is chosen at random. Find the probability all $3$ are engineers.`,
      steps: [
        { given: S`Order does not matter, so use combinations. Total possible committees: $\binom{10}{3} = \frac{10 \cdot 9 \cdot 8}{6} = 120$.` },
        {
          prompt: S`Compute the number of all-engineer committees: $\binom{6}{3}$.`,
          accept: [20],
          explanation: S`$\binom{6}{3} = \frac{6 \cdot 5 \cdot 4}{6} = 20$.`,
          wrongHint: S`Compute $\frac{6 \times 5 \times 4}{3!}$.`
        },
        {
          prompt: S`Enter the reduced probability $\frac{\binom{6}{3}}{\binom{10}{3}}$ as a fraction (a/b).`,
          accept: ['1/6'],
          explanation: S`$\frac{20}{120} = \frac{1}{6}$.`,
          wrongHint: S`Simplify $\frac{20}{120}$.`
        }
      ],
      completionMessage: S`You matched combinations to unordered selection and computed the exact probability.`
    },
    cliffhanger: {
      question: S`Counting handles individual events. How do you attach numerical payoffs to random outcomes and compute their long-run average and spread?`,
      targetModuleId: 'probability-statistics',
      targetTopicId: 'random-variables',
      label: S`Continue to Random Variables`
    }
  });

  applyEnrichment('probability-statistics', 'random-variables', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why Spread Matters as Much as Average</h4>
    <p>Two investments both average &#36;100 per year: one pays &#36;100 guaranteed, while the other flips a coin between &#36;1,000 and -&#36;800. Expected value sees them as identical; variance immediately exposes the hidden risk.</p></div>`,
    formalDefinitions: [
      {
        term: 'Expected Value (Discrete)',
        symbol: S`$E[X] = \sum_x x\,P(X = x)$`,
        definition: S`For a discrete random variable $X$ with probability mass function $p(x) = P(X = x) \ge 0$ summing to $1$, $E[X]$ is the probability-weighted average value (assuming absolute convergence).`
      },
      {
        term: 'Variance & Standard Deviation',
        symbol: S`$\operatorname{Var}(X) = E[X^2] - (E[X])^2$`,
        definition: S`Variance measures expected squared deviation from the mean $\mu = E[X]$. Its non-negative square root $\sigma = \sqrt{\operatorname{Var}(X)}$ carries the original units of $X$.`
      }
    ],
    strategySelect: {
      difficulty: 'medium',
      scenario: S`If $X$ and $Y$ are independent random variables with $\operatorname{Var}(X) = 9$ and $\operatorname{Var}(Y) = 16$, what is $\operatorname{Var}(X - Y)$?`,
      options: [
        S`Add variances: $\operatorname{Var}(X - Y) = 9 + 16 = 25$, because $(-1)^2 = +1$`,
        S`Subtract variances: $9 - 16 = -7$`,
        S`Take the difference of standard deviations: $4 - 3 = 1$`,
        S`Multiply variances: $9 \cdot 16 = 144$`
      ],
      correctIndex: 0,
      explanation: S`For independent variables, $\operatorname{Var}(aX + bY) = a^2\operatorname{Var}(X) + b^2\operatorname{Var}(Y)$. With $a = 1, b = -1$, variances always add: $9 + 16 = 25$.`,
      wrongExplanations: {
        1: S`Variance is never negative; subtracting uncertainties forgets $(-1)^2 = +1$.`,
        2: S`Uncertainty combines in quadrature (variances add), never subtracting standard deviations.`,
        3: S`Variances add for independent sums/differences rather than multiplying.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`A discrete random variable $X$ takes values $0, 2, 4$ with probabilities $0.2, 0.5, 0.3$ respectively.`,
      steps: [
        { given: S`Check normalization: $0.2 + 0.5 + 0.3 = 1$. Also compute $E[X^2] = 0^2(0.2) + 2^2(0.5) + 4^2(0.3) = 0 + 2 + 4.8 = 6.8$.` },
        {
          prompt: S`Compute the expected value $E[X] = 0(0.2) + 2(0.5) + 4(0.3)$.`,
          accept: [2.2, '11/5'],
          explanation: S`$E[X] = 0 + 1.0 + 1.2 = 2.2$.`,
          wrongHint: S`Sum $0(0.2) + 2(0.5) + 4(0.3)$.`
        },
        {
          prompt: S`Compute the variance $\operatorname{Var}(X) = E[X^2] - (E[X])^2$.`,
          accept: [1.96],
          tolerance: 0.005,
          explanation: S`$\operatorname{Var}(X) = 6.8 - (2.2)^2 = 6.8 - 4.84 = 1.96$.`,
          wrongHint: S`Compute $2.2^2 = 4.84$ and subtract from $6.8$.`
        }
      ],
      completionMessage: S`You computed both mean and variance cleanly using the shortcut formula $E[X^2] - (E[X])^2$.`
    },
    cliffhanger: {
      question: S`Theoretical distributions describe ideal populations. When you actually collect a messy real-world dataset, which summary numbers tell the honest story when extreme outliers appear?`,
      targetModuleId: 'probability-statistics',
      targetTopicId: 'descriptive-statistics',
      label: S`Continue to Descriptive Statistics`
    }
  });

  applyEnrichment('probability-statistics', 'descriptive-statistics', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: When a Billionaire Walks into a Cafe</h4>
    <p>Nine patrons earn &#36;50k and one billionaire earns &#36;1B. The average income shoots past &#36;100M, describing nobody in the room. The median stays calmly at &#36;50k, resisting the outlier completely.</p></div>`,
    strategySelect: {
      difficulty: 'easy',
      scenario: S`A dataset of home prices is heavily right-skewed by several luxury mansions. Which pair of summaries best describes a typical home and its spread?`,
      options: [
        S`Median and interquartile range (IQR), because both resist extreme outliers`,
        S`Mean and standard deviation, because both incorporate every extreme dollar value`,
        S`Mean and range ($\max - \min$)`,
        S`Mode alone without any measure of spread`
      ],
      correctIndex: 0,
      explanation: S`The median and IQR depend only on order ranks (quartiles), making them robust to skewness and extreme values.`,
      wrongExplanations: {
        1: S`Both mean and SD are pulled sharply upward by extreme right-tail outliers.`,
        2: S`Range depends exclusively on the two most extreme values, amplifying outliers.`,
        3: S`The mode ignores spread and may not even reflect the center of continuous prices.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`Compare the mean and median of the skewed dataset $\{4, 6, 8, 10, 42\}$.`,
      steps: [
        { given: S`The dataset is already sorted in ascending order with $n = 5$ values; notice $42$ is a strong high outlier.` },
        {
          prompt: S`Compute the sample mean $\bar{x}$.`,
          accept: [14],
          explanation: S`$\bar{x} = \frac{4 + 6 + 8 + 10 + 42}{5} = \frac{70}{5} = 14$.`,
          wrongHint: S`Sum all five numbers and divide by $5$.`
        },
        {
          prompt: S`Compute the sample median.`,
          accept: [8],
          explanation: S`The middle (3rd) ordered value is $8$, far more representative than the outlier-pulled mean $14$.`,
          wrongHint: S`Pick the 3rd value of the sorted list $\{4, 6, 8, 10, 42\}$.`
        }
      ],
      completionMessage: S`You quantified exactly how one outlier pulled the mean six units above the median.`
    },
    cliffhanger: {
      question: S`New evidence changes probabilities: a positive lab test updates your belief about disease. How does Bayes' Rule prevent you from confusing $P(+|D)$ with $P(D|+)$?`,
      targetModuleId: 'probability-statistics',
      targetTopicId: 'conditional-probability-bayes',
      label: S`Continue to Bayes' Rule`
    }
  });

  applyEnrichment('probability-statistics', 'conditional-probability-bayes', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: The Base-Rate Trap</h4>
    <p>A test is 99% accurate, yet when a rare disease affects 1 in 10{,}000 people, almost every positive result is a false alarm. Ignoring the prior base rate $P(D)$ flips $P(+|D)$ and $P(D|+)$ upside down.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`You know the disease prevalence $P(D)$, the sensitivity $P(+|D)$, and the false-positive rate $P(+|D^c)$. You want $P(D|+)$. Which formula applies?`,
      options: [
        S`Bayes' Rule with total probability: $\frac{P(+|D)P(D)}{P(+|D)P(D) + P(+|D^c)P(D^c)}$`,
        S`Assume $P(D|+) = P(+|D)$ directly`,
        S`Multiply $P(+|D) \cdot P(D)$ without normalizing by $P(+)$`,
        S`Subtract $P(+|D^c)$ from $P(+|D)$`
      ],
      correctIndex: 0,
      explanation: S`Conditioning on a positive test restricts the universe to ALL positives (true positives plus false positives), requiring normalization by $P(+)$.`,
      wrongExplanations: {
        1: S`Equating $P(D|+)$ to $P(+|D)$ commits the prosecutor's fallacy by ignoring base rates.`,
        2: S`$P(+|D)P(D)$ is the joint probability $P(D \cap +)$, not the conditional $P(D|+)$.`,
        3: S`The difference of two conditional rates is not a valid posterior probability.`
      }
    },
    fadedExamples: {
      difficulty: 'medium',
      problem: S`Suppose $P(D) = 0.2$, $P(+|D) = 0.9$, and $P(+|D^c) = 0.15$. Compute the posterior probability $P(D|+)$.`,
      steps: [
        { given: S`Compute true-positive joint probability: $P(+ \cap D) = (0.9)(0.2) = 0.18$, and false-positive joint probability: $P(+ \cap D^c) = (0.15)(0.8) = 0.12$.` },
        {
          prompt: S`Compute total probability of a positive test $P(+) = P(+ \cap D) + P(+ \cap D^c)$.`,
          accept: [0.3, 0.30, '3/10'],
          explanation: S`$P(+) = 0.18 + 0.12 = 0.30$.`,
          wrongHint: S`Add $0.18$ and $0.12$.`
        },
        {
          prompt: S`Compute $P(D|+) = \frac{0.18}{0.30}$ (decimal or fraction).`,
          accept: [0.6, '3/5'],
          explanation: S`$P(D|+) = \frac{0.18}{0.30} = 0.60$.`,
          wrongHint: S`Divide $0.18$ by $0.30$.`
        }
      ],
      completionMessage: S`You applied the law of total probability and Bayes' Rule to avoid the base-rate fallacy.`
    },
    cliffhanger: {
      question: S`In real science, you rarely observe the entire population. How do sample means, standard errors, and confidence intervals let you quantify uncertainty from a finite sample of size $n$?`,
      targetModuleId: 'probability-statistics',
      targetTopicId: 'sampling-inference',
      label: S`Continue to Sampling & Inference`
    }
  });

  applyEnrichment('probability-statistics', 'sampling-inference', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Why Polling 1,000 People Predicts Millions</h4>
    <p>Whether a country has 1 million or 300 million voters, a random sample of 1,000 gives roughly the same margin of error ($\approx \pm 3\%$). Uncertainty shrinks like $1/\sqrt{n}$, driven by sample size rather than total population size.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`To cut the margin of error of a $95\%$ confidence interval for a mean in HALF (keeping $\sigma$ and confidence level fixed), how must the sample size $n$ change?`,
      options: [
        S`Quadruple $n$ (multiply by $4$), because margin of error scales with $\frac{1}{\sqrt{n}}$`,
        S`Double $n$ (multiply by $2$)`,
        S`Halve $n$`,
        S`Add $2$ to $n$`
      ],
      correctIndex: 0,
      explanation: S`$\mathrm{ME} = z^*\frac{\sigma}{\sqrt{n}}$. Replacing $n$ with $4n$ makes $\sqrt{4n} = 2\sqrt{n}$, cutting the margin of error in half.`,
      wrongExplanations: {
        1: S`Doubling $n$ shrinks margin of error only by $\frac{1}{\sqrt{2}} \approx 0.71$, not $0.5$.`,
        2: S`Halving $n$ makes the margin of error wider, not narrower.`,
        3: S`Adding $2$ has virtually no effect on $\sqrt{n}$.`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`A random sample of size $n = 100$ has mean $\bar{x} = 100$ from a population with known standard deviation $\sigma = 20$. Compute the standard error and $95\%$ margin of error ($z^* = 1.96$).`,
      steps: [
        { given: S`The standard error formula is $\mathrm{SE} = \frac{\sigma}{\sqrt{n}} = \frac{20}{\sqrt{100}}$.` },
        {
          prompt: S`Compute the standard error $\mathrm{SE}$.`,
          accept: [2],
          explanation: S`$\mathrm{SE} = \frac{20}{10} = 2$.`,
          wrongHint: S`Divide $20$ by $\sqrt{100} = 10$.`
        },
        {
          prompt: S`Compute the $95\%$ margin of error $1.96 \cdot \mathrm{SE}$.`,
          accept: [3.92],
          tolerance: 0.01,
          explanation: S`$\mathrm{ME} = 1.96 \cdot 2 = 3.92$, yielding the interval $[96.08, 103.92]$.`,
          wrongHint: S`Multiply $1.96$ by $2$.`
        }
      ],
      completionMessage: S`You constructed the $95\%$ confidence margin using $\sigma / \sqrt{n}$.`
    },
    cliffhanger: {
      question: S`Confidence intervals summarize one variable at a time. When two numerical variables move together, how do correlation $r$ and least-squares regression separate linear trend from noise?`,
      targetModuleId: 'probability-statistics',
      targetTopicId: 'correlation-regression',
      label: S`Continue to Correlation & Regression`
    }
  });

  applyEnrichment('probability-statistics', 'correlation-regression', {
    hook: S`<div class="callout callout-puzzle"><h4>Puzzle: Zero Correlation Does Not Mean No Relationship</h4>
    <p>Plot points cleanly along the perfect parabola $y = x^2$ from $x = -3$ to $x = +3$. You know $y$ with 100% certainty from $x$, yet Pearson's correlation $r$ equals exactly $0$. Why? Because $r$ measures only straight-line association.</p></div>`,
    strategySelect: {
      difficulty: 'medium',
      scenario: S`A least-squares regression predicts test score from study hours for data spanning $1$ to $8$ hours. Which claim about a slope $b_1 = 4$ and $r = 0.85$ is valid?`,
      options: [
        S`On average, each extra study hour within $[1, 8]$ is associated with a $4$-point higher predicted score, with $r^2 \approx 72\%$ of variance explained`,
        S`Studying $40$ hours guarantees a score increase of $160$ points (extrapolation)`,
        S`Correlation $r = 0.85$ proves studying alone causes $85\%$ of every student's score`,
        S`A residual $y - \hat{y} = -3$ means the model under-predicted by $3$ points`
      ],
      correctIndex: 0,
      explanation: S`Linear regression describes association inside the observed domain, and $r^2 = 0.85^2 = 0.7225$ gives the fraction of variance accounted for linearly.`,
      wrongExplanations: {
        1: S`Extrapolating far past the observed domain $[1, 8]$ assumes linearity continues indefinitely (and scores have upper caps).`,
        2: S`Correlation does not establish causation, and variance explained is $r^2$, not $r$.`,
        3: S`Residual $e = y - \hat{y} = -3$ means observed $y$ is $3$ below predicted $\hat{y}$ (an over-prediction).`
      }
    },
    fadedExamples: {
      difficulty: 'easy',
      problem: S`A linear regression model relating study hours $x$ to exam score $y$ is $\hat{y} = 2.5x + 12$. A student studies $x = 6$ hours and scores $y = 30$.`,
      steps: [
        { given: S`Substitute $x = 6$ into the regression line: $\hat{y} = 2.5(6) + 12$.` },
        {
          prompt: S`Compute the predicted exam score $\hat{y}$.`,
          accept: [27],
          explanation: S`$\hat{y} = 15 + 12 = 27$.`,
          wrongHint: S`Compute $2.5 \times 6 = 15$, then add $12$.`
        },
        {
          prompt: S`Compute the residual $e = y - \hat{y}$.`,
          accept: [3],
          explanation: S`$e = 30 - 27 = +3$. The student scored $3$ points above the line's prediction.`,
          wrongHint: S`Subtract predicted score $\hat{y} = 27$ from actual score $y = 30$.`
        }
      ],
      completionMessage: S`You computed the regression prediction and signed residual ($y - \hat{y}$) correctly.`
    },
    cliffhanger: {
      question: S`You have bridged every pillar of core mathematics from sets through vector calculus and inference. Return to Foundations to see how axioms, equivalence, and logic now look from an advanced vantage point.`,
      targetModuleId: 'foundations',
      targetTopicId: 'set-theory',
      label: S`Revisit Foundations with New Eyes`
    }
  });

  /* ============================================================
     POLISH TOP-UP: stepBuilder for precalculus:exponentials-logarithms
     and >= 3 flashCards for all 28 core topics below threshold.
     Idempotent via topic.__enrichedCorePolish and front-text check.
     ============================================================ */
  function topUpCorePolish(moduleId, topicId, data) {
    const mod = window.MATH_MODULES.find(m => m.id === moduleId);
    if (!mod || !Array.isArray(mod.topics)) return;
    const topic = mod.topics.find(t => t.id === topicId);
    if (!topic || topic.__enrichedCorePolish) return;

    if (Array.isArray(data.stepBuilder) && data.stepBuilder.length > 0) {
      if (!Array.isArray(topic.stepBuilder)) topic.stepBuilder = [];
      if (topic.stepBuilder.length === 0) {
        topic.stepBuilder.push(...data.stepBuilder);
      }
    }

    if (Array.isArray(data.flashCards) && data.flashCards.length > 0) {
      if (!Array.isArray(topic.flashCards)) topic.flashCards = [];
      for (const card of data.flashCards) {
        if (!topic.flashCards.some(existing => existing && existing.front === card.front)) {
          topic.flashCards.push(card);
        }
      }
    }

    topic.__enrichedCorePolish = true;
  }

  /* 1. foundations:quantificational-logic (0 -> 3) */
  topUpCorePolish('foundations', 'quantificational-logic', {
    flashCards: [
      {
        type: 'define',
        front: S`How do you negate $\forall x \in D\, P(x)$ and $\exists x \in D\, P(x)$?`,
        back: S`On any nonempty domain $D$: $\neg(\forall x\, P(x)) \equiv \exists x\,\neg P(x)$ and $\neg(\exists x\, P(x)) \equiv \forall x\,\neg P(x)$. Flip every quantifier and negate the inner predicate.`
      },
      {
        type: 'why',
        front: S`Why does $\exists y\,\forall x\, R(x,y)$ imply $\forall x\,\exists y\, R(x,y)$ while the converse fails?`,
        back: S`A single uniform witness $y_0$ satisfies $R(x,y_0)$ for every $x$, so each $x$ has a witness. Conversely, allowing $y$ to depend on $x$ (such as $y = -x$ for $x+y=0$) produces no single constant $y_0$.`
      },
      {
        type: 'how',
        front: S`What breaks if you swap quantifiers without checking the domain $D$?`,
        back: S`Truth values change, and universal claims over an empty domain $D = \varnothing$ hold vacuously while existential claims fail automatically. Always fix the domain and read quantifiers strictly left to right.`
      }
    ]
  });

  /* 2. foundations:proof-techniques (0 -> 3) */
  topUpCorePolish('foundations', 'proof-techniques', {
    flashCards: [
      {
        type: 'define',
        front: S`What two obligations establish a proof by mathematical induction for all $n \ge n_0$?`,
        back: S`First prove the base case $P(n_0)$. Second assume the inductive hypothesis $P(k)$ for an arbitrary $k \ge n_0$ and prove $P(k+1)$. Both steps are mandatory.`
      },
      {
        type: 'why',
        front: S`Why is proving the contrapositive $\neg Q \implies \neg P$ logically equivalent to proving $P \implies Q$?`,
        back: S`Both statements are false solely when $P$ is true and $Q$ is false. Contrapositive proof works cleanly when $\neg Q$ yields stronger algebraic structure than $P$ alone.`
      },
      {
        type: 'how',
        front: S`What is the classic failure mode in induction proofs?`,
        back: S`Omitting the base case lets a false predicate satisfy the inductive step (e.g., $n = n+1 \implies n+1 = n+2$). Dividing by a variable expression that vanishes at an edge value such as $k = 1$ also invalidates the step.`
      }
    ]
  });

  /* 3. foundations:relations-equivalence (0 -> 3) */
  topUpCorePolish('foundations', 'relations-equivalence', {
    flashCards: [
      {
        type: 'define',
        front: S`Which three axioms define an equivalence relation $\sim$ on a set $A$?`,
        back: S`Reflexivity ($a \sim a$ for all $a \in A$), symmetry ($a \sim b \implies b \sim a$), and transitivity ($a \sim b \land b \sim c \implies a \sim c$).`
      },
      {
        type: 'why',
        front: S`Why does every equivalence relation partition $A$ into pairwise disjoint equivalence classes?`,
        back: S`Reflexivity places every element in its own class $[a]$. Symmetry and transitivity force any two overlapping classes $[a] \cap [b] \neq \varnothing$ to be identical sets.`
      },
      {
        type: 'how',
        front: S`How do you show a relation fails to be an equivalence relation, and what common mistake hides failure?`,
        back: S`Exhibit one concrete counterexample violating reflexivity, symmetry, or transitivity. Checking only two axioms misses failures such as $|x - y| \le 1$, which is reflexive and symmetric yet fails transitivity ($0 \sim 1$, $1 \sim 2$, $0 \not\sim 2$).`
      }
    ]
  });

  /* 4. beginning-algebra:linear-functions-slope (0 -> 3) */
  topUpCorePolish('beginning-algebra', 'linear-functions-slope', {
    flashCards: [
      {
        type: 'define',
        front: S`What is the slope $m$ through $(x_1, y_1)$ and $(x_2, y_2)$, and when is it undefined?`,
        back: S`$m = \frac{y_2 - y_1}{x_2 - x_1}$ for $x_2 \neq x_1$. When $x_2 = x_1$, the line is vertical and its slope is undefined due to division by zero.`
      },
      {
        type: 'why',
        front: S`How do slopes classify parallel versus perpendicular non-vertical lines?`,
        back: S`Parallel distinct lines share equal slopes ($m_1 = m_2$) and different $y$-intercepts. Perpendicular non-vertical lines satisfy $m_1 m_2 = -1$ (negative reciprocals).`
      },
      {
        type: 'how',
        front: S`How do you write a line equation directly from a point $(x_1, y_1)$ and slope $m$?`,
        back: S`Use point-slope form $y - y_1 = m(x - x_1)$, then isolate $y$ for slope-intercept form $y = mx + b$. Watch subtraction order so numerator and denominator correspond to the same endpoints.`
      }
    ]
  });

  /* 5. beginning-algebra:absolute-value-variation (0 -> 3) */
  topUpCorePolish('beginning-algebra', 'absolute-value-variation', {
    flashCards: [
      {
        type: 'define',
        front: S`What is the piecewise definition and geometric meaning of $|x - a|$?`,
        back: S`$|u| = u$ if $u \ge 0$ and $|u| = -u$ if $u < 0$. Geometrically, $|x - a|$ is the unsigned distance between $x$ and $a$ on the real number line.`
      },
      {
        type: 'how',
        front: S`How do you solve $|A| = c$, $|A| < c$, and $|A| > c$ for $c > 0$, and what if $c < 0$?`,
        back: S`For $c > 0$: $|A| = c \iff A = \pm c$; $|A| < c \iff -c < A < c$; $|A| > c \iff A < -c \text{ or } A > c$. If $c < 0$, $|A| = c$ and $|A| < c$ have no real solution, while $|A| > c$ holds for all real $A$.`
      },
      {
        type: 'why',
        front: S`How do direct variation ($y = kx$) and inverse variation ($y = k/x$) differ?`,
        back: S`Direct variation keeps the ratio $y/x = k$ constant (scaling $x$ scales $y$ identically). Inverse variation keeps the product $xy = k$ constant for $x \neq 0$ (doubling $x$ halves $y$).`
      }
    ]
  });

  /* 6. intermediate-algebra:quadratic-equations (2 -> 3, +1) */
  topUpCorePolish('intermediate-algebra', 'quadratic-equations', {
    flashCards: [
      {
        type: 'define',
        front: S`How does the discriminant $\Delta = b^2 - 4ac$ classify the roots of $ax^2 + bx + c = 0$ ($a \neq 0$, real coefficients)?`,
        back: S`$\Delta > 0$ yields two distinct real roots; $\Delta = 0$ yields one repeated real root $x = -\frac{b}{2a}$ (vertex on the $x$-axis); $\Delta < 0$ yields two complex conjugate non-real roots.`
      }
    ]
  });

  /* 7. precalculus:exponentials-logarithms (0 -> 3 + 1 4-step stepBuilder) */
  topUpCorePolish('precalculus', 'exponentials-logarithms', {
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Solve $3 \cdot 2^{x-1} - 5 = 19$ for $x$ step by step.`,
        steps: [
          { content: S`Add $5$ to both sides to isolate the exponential term: $3 \cdot 2^{x-1} = 24$.` },
          { content: S`Divide both sides by $3$ so the exponential has coefficient $1$: $2^{x-1} = 8$.` },
          { content: S`Take $\log_2$ (or rewrite $8 = 2^3$) using one-to-one invertibility: $x - 1 = 3$.` },
          { content: S`Add $1$ to get $x = 4$, and verify: $3 \cdot 2^{4-1} - 5 = 3 \cdot 8 - 5 = 19$.` }
        ]
      }
    ],
    flashCards: [
      {
        type: 'define',
        front: S`What domain and range constraints govern $y = b^x$ and $y = \log_b(x)$ for $b > 0, b \neq 1$?`,
        back: S`$b^x$ has domain $(-\infty, \infty)$ and range $(0, \infty)$; its inverse $\log_b(x)$ has domain $(0, \infty)$ and range $(-\infty, \infty)$. Logarithms of zero or negative reals are undefined over $\mathbb{R}$.`
      },
      {
        type: 'how',
        front: S`State the three logarithm laws and the change-of-base formula.`,
        back: S`For $M, N > 0$: $\log_b(MN) = \log_b M + \log_b N$, $\log_b(M/N) = \log_b M - \log_b N$, $\log_b(M^k) = k\log_b M$, and $\log_b M = \frac{\ln M}{\ln b}$.`
      },
      {
        type: 'why',
        front: S`Why must you check candidate solutions after solving a logarithmic equation by combining logs?`,
        back: S`Combining $\log_b(A) + \log_b(B) = \log_b(AB)$ widens the domain to include cases where both $A < 0$ and $B < 0$. Any candidate making an original log argument $\le 0$ is extraneous.`
      }
    ]
  });

  /* 8. precalculus:poly-rational-graphs (0 -> 3) */
  topUpCorePolish('precalculus', 'poly-rational-graphs', {
    flashCards: [
      {
        type: 'define',
        front: S`How does the multiplicity $m$ of a real root $r$ shape a polynomial graph near $(r, 0)$?`,
        back: S`Odd multiplicity crosses the $x$-axis (flattening for $m \ge 3$). Even multiplicity touches and bounces off the $x$-axis without changing sign.`
      },
      {
        type: 'how',
        front: S`How do you distinguish a vertical asymptote from a removable hole in $R(x) = \frac{P(x)}{Q(x)}$?`,
        back: S`Factor both $P$ and $Q$. Common factors $(x - r)$ that cancel completely create a hole at $x = r$; factors remaining in the denominator produce a vertical asymptote at $x = r$.`
      },
      {
        type: 'why',
        front: S`What determines the horizontal or oblique asymptote of $R(x) = \frac{P(x)}{Q(x)}$ as $|x| \to \infty$?`,
        back: S`Compare degrees $d_P$ and $d_Q$: if $d_P < d_Q$, $y = 0$; if $d_P = d_Q$, $y = \frac{a_n}{b_m}$ (ratio of leading coefficients); if $d_P = d_Q + 1$, polynomial long division gives an oblique asymptote.`
      }
    ]
  });

  /* 9. precalculus:inverse-functions-modeling (0 -> 3) */
  topUpCorePolish('precalculus', 'inverse-functions-modeling', {
    flashCards: [
      {
        type: 'define',
        front: S`When does a function $f$ possess an inverse function $f^{-1}$ on its domain?`,
        back: S`If and only if $f$ is one-to-one (injective): $f(x_1) = f(x_2) \implies x_1 = x_2$, equivalently passing the Horizontal Line Test. Otherwise you must restrict the domain first.`
      },
      {
        type: 'how',
        front: S`How do you verify algebraically that two functions $f$ and $g$ are inverses?`,
        back: S`Check both compositions: $f(g(x)) = x$ for all $x$ in the domain of $g$, and $g(f(x)) = x$ for all $x$ in the domain of $f$. Checking only one direction can miss domain mismatches.`
      },
      {
        type: 'why',
        front: S`Why is the graph of $f^{-1}$ the reflection of the graph of $f$ across $y = x$?`,
        back: S`Inverting swaps input and output pairs $(a, b) \leftrightarrow (b, a)$, which swaps the domain of $f$ with the range of $f^{-1}$ and reflects points across the line $y = x$.`
      }
    ]
  });

  /* 10. precalculus:conic-sections (0 -> 3) */
  topUpCorePolish('precalculus', 'conic-sections', {
    flashCards: [
      {
        type: 'define',
        front: S`Compare the standard centered equations of a circle, ellipse, and hyperbola.`,
        back: S`Ellipse: $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ (circle when $a = b$). Hyperbola: $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$ (horizontal transverse axis) or with terms reversed for vertical.`
      },
      {
        type: 'how',
        front: S`How does the focal distance $c$ differ between an ellipse and a hyperbola?`,
        back: S`Ellipse ($a > b$): $c^2 = a^2 - b^2$ (foci lie inside, $e = c/a < 1$). Hyperbola: $c^2 = a^2 + b^2$ (foci lie outside vertices, $e = c/a > 1$).`
      },
      {
        type: 'why',
        front: S`How do you find the asymptotes of $\frac{(x-h)^2}{a^2} - \frac{(y-k)^2}{b^2} = 1$ and why do they fail for ellipses?`,
        back: S`Replace the $1$ with $0$ to get $y - k = \pm \frac{b}{a}(x - h)$. Replacing $1$ with $0$ in an ellipse yields only the single point $(h, k)$, because an ellipse is bounded and has no asymptotes.`
      }
    ]
  });

  /* 11. precalculus:systems-matrices (0 -> 3) */
  topUpCorePolish('precalculus', 'systems-matrices', {
    flashCards: [
      {
        type: 'define',
        front: S`What does $\det(A) \neq 0$ guarantee for a square $n \times n$ matrix $A$ and linear system $A\mathbf{x} = \mathbf{b}$?`,
        back: S`$A$ is invertible, its columns are linearly independent, and $A\mathbf{x} = \mathbf{b}$ has the unique solution $\mathbf{x} = A^{-1}\mathbf{b}$. When $\det(A) = 0$, the system has either zero or infinitely many solutions.`
      },
      {
        type: 'how',
        front: S`How do you compute the determinant and inverse of a $2 \times 2$ matrix $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$?`,
        back: S`$\det(A) = ad - bc$. If $ad - bc \neq 0$, then $A^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$. Swap the main diagonal and negate the off-diagonal.`
      },
      {
        type: 'why',
        front: S`Why does matrix multiplication require matching inner dimensions and fail to commute in general?`,
        back: S`Entry $(AB)_{ij}$ is the dot product of row $i$ of $A$ with column $j$ of $B$, so an $m \times k$ matrix multiplies only a $k \times n$ matrix. Reversing order pairs different rows with different columns, so $AB \neq BA$ typically.`
      }
    ]
  });

  /* 12. trigonometry:law-sines-cosines (0 -> 3) */
  topUpCorePolish('trigonometry', 'law-sines-cosines', {
    flashCards: [
      {
        type: 'define',
        front: S`State the Law of Sines and Law of Cosines for any triangle with sides $a, b, c$ opposite angles $A, B, C$.`,
        back: S`Law of Sines: $\frac{\sin A}{a} = \frac{\sin B}{b} = \frac{\sin C}{c}$. Law of Cosines: $c^2 = a^2 + b^2 - 2ab\cos C$ (reducing to the Pythagorean theorem when $C = 90^\circ$).`
      },
      {
        type: 'how',
        front: S`Which known triangle data dictate Law of Sines versus Law of Cosines?`,
        back: S`Use Law of Sines for AAS, ASA, or SSA (an angle-opposite-side pair). Use Law of Cosines for SAS or SSS, where no complete opposite pair is given.`
      },
      {
        type: 'why',
        front: S`Why does the SSA case produce ambiguity (0, 1, or 2 triangles) under the Law of Sines?`,
        back: S`Because $\sin\theta = \sin(180^\circ - \theta)$, solving for $\sin B$ yields both an acute angle $B$ and its obtuse supplement $180^\circ - B$. You must check whether $A + (180^\circ - B) < 180^\circ$ before accepting or rejecting the second triangle.`
      }
    ]
  });

  /* 13. trigonometry:trig-graphs-inverse (0 -> 3) */
  topUpCorePolish('trigonometry', 'trig-graphs-inverse', {
    flashCards: [
      {
        type: 'define',
        front: S`For $y = A\sin(B(x - C)) + D$ ($B > 0$), state the amplitude, period, phase shift, and midline.`,
        back: S`Amplitude is $|A|$, period is $\frac{2\pi}{B}$, horizontal phase shift is $C$, and midline is $y = D$. (For $\tan(B(x - C))$, period is $\frac{\pi}{B}$ and amplitude is undefined.)`
      },
      {
        type: 'how',
        front: S`State the principal output ranges of $\arcsin$, $\arccos$, and $\arctan$.`,
        back: S`$\arcsin(x) \in [-\frac{\pi}{2}, \frac{\pi}{2}]$ ($|x| \le 1$), $\arccos(x) \in [0, \pi]$ ($|x| \le 1$), and $\arctan(x) \in (-\frac{\pi}{2}, \frac{\pi}{2})$ ($x \in \mathbb{R}$).`
      },
      {
        type: 'why',
        front: S`Why does $\arcsin(\sin(\theta))$ not always equal $\theta$?`,
        back: S`$\sin$ is not one-to-one on $\mathbb{R}$, so $\arcsin$ restricts its range to $[-\frac{\pi}{2}, \frac{\pi}{2}]$. For example, $\arcsin(\sin(\frac{5\pi}{6})) = \frac{\pi}{6}$, not $\frac{5\pi}{6}$.`
      }
    ]
  });

  /* 14. calculus-1:derivative-applications (0 -> 3) */
  topUpCorePolish('calculus-1', 'derivative-applications', {
    flashCards: [
      {
        type: 'define',
        front: S`What is a critical number of $f$, and what theorem locates global extrema on a closed interval $[a, b]$?`,
        back: S`A critical number $c$ lies in the domain of $f$ with $f'(c) = 0$ or $f'(c)$ undefined. By the Extreme Value Theorem, a continuous $f$ on $[a, b]$ attains global extrema at critical numbers or endpoints $a, b$.`
      },
      {
        type: 'how',
        front: S`When is the Second Derivative Test inconclusive, and what test replaces it?`,
        back: S`If $f'(c) = 0$ and $f''(c) = 0$ (or fails to exist), the Second Derivative Test gives no verdict (e.g., $x^4$ has a min, $x^3$ neither). Use the First Derivative Test to inspect the sign change of $f'$ across $c$.`
      },
      {
        type: 'why',
        front: S`Why does $f''(c) = 0$ alone fail to guarantee an inflection point?`,
        back: S`An inflection point requires $f''$ to actually change sign across $c$. For $f(x) = x^4$, $f''(0) = 0$, yet $f''(x) = 12x^2 \ge 0$ on both sides, so concavity never flips.`
      }
    ]
  });

  /* 15. calculus1:limits-continuity (0 -> 3) */
  topUpCorePolish('calculus1', 'limits-continuity', {
    flashCards: [
      {
        type: 'define',
        front: S`What three conditions define continuity of $f$ at $x = a$?`,
        back: S`(1) $f(a)$ is defined, (2) $\lim_{x \to a} f(x)$ exists (left- and right-hand limits agree and are finite), and (3) $\lim_{x \to a} f(x) = f(a)$.`
      },
      {
        type: 'why',
        front: S`Why does the Intermediate Value Theorem require continuity on a closed interval $[a, b]$?`,
        back: S`A jump discontinuity or missing point inside $[a, b]$ lets $f$ skip over intermediate values $L$ between $f(a)$ and $f(b)$. Continuity forces the graph to cross every horizontal line $y = L$.`
      },
      {
        type: 'how',
        front: S`What does the indeterminate form $0/0$ tell you when evaluating $\lim_{x \to a} \frac{f(x)}{g(x)}$?`,
        back: S`It tells you direct substitution gives no verdict; the limit may be finite, infinite, or nonexistent. Simplify algebraically (factor, rationalize, trig identity) or apply L'Hopital's rule when its hypotheses hold.`
      }
    ]
  });

  /* 16. calculus2:applications-integrals (0 -> 3) */
  topUpCorePolish('calculus2', 'applications-integrals', {
    flashCards: [
      {
        type: 'define',
        front: S`Compare the washer method and cylindrical shell method for rotating a region around the $x$-axis.`,
        back: S`Washers slice perpendicular to the axis ($dx$): $\pi\int_a^b (R^2 - r^2)\,dx$. Shells slice parallel to the axis ($dy$): $2\pi\int_c^d (\text{radius})(\text{height})\,dy$.`
      },
      {
        type: 'how',
        front: S`State the arc length integral for a smooth curve $y = f(x)$ on $[a, b]$ and explain why $f'$ must be continuous.`,
        back: S`$L = \int_a^b \sqrt{1 + [f'(x)]^2}\,dx$, derived from Pythagorean segments $\sqrt{dx^2 + dy^2}$. Continuity of $f'$ ensures the integrand is defined and Riemann integrable.`
      },
      {
        type: 'why',
        front: S`Why is the average value of $f$ on $[a, b]$ given by $\frac{1}{b-a}\int_a^b f(x)\,dx$ rather than $\frac{f(a)+f(b)}{2}$?`,
        back: S`Endpoint averaging ignores interior behavior. Dividing the accumulated integral by interval length yields the constant height of a rectangle with equal net signed area.`
      }
    ]
  });

  /* 17. calculus2:parametric-polar (0 -> 3) */
  topUpCorePolish('calculus2', 'parametric-polar', {
    flashCards: [
      {
        type: 'define',
        front: S`How do you compute the slope $\frac{dy}{dx}$ and arc length of a smooth parametric curve $(x(t), y(t))$?`,
        back: S`$\frac{dy}{dx} = \frac{dy/dt}{dx/dt}$ whenever $dx/dt \neq 0$, and $L = \int_\alpha^\beta \sqrt{(dx/dt)^2 + (dy/dt)^2}\,dt$ assuming the curve is traversed once.`
      },
      {
        type: 'how',
        front: S`What is the polar area formula for $r = f(\theta)$ over $\alpha \le \theta \le \beta$?`,
        back: S`$A = \frac{1}{2}\int_\alpha^\beta [f(\theta)]^2\,d\theta$, summing infinitesimal circular sectors $\frac{1}{2}r^2\,d\theta$ rather than rectangular strips $r\,d\theta$.`
      },
      {
        type: 'why',
        front: S`What is the classic mistake when computing $\frac{d^2y}{dx^2}$ for a parametric curve?`,
        back: S`Dividing $y''(t)$ by $x''(t)$ is wrong. By the chain rule, $\frac{d^2y}{dx^2} = \frac{\frac{d}{dt}(dy/dx)}{dx/dt}$, differentiating the first slope with respect to $t$ and dividing by $dx/dt$.`
      }
    ]
  });

  /* 18. calculus2:first-order-differential-equations (0 -> 3) */
  topUpCorePolish('calculus2', 'first-order-differential-equations', {
    flashCards: [
      {
        type: 'define',
        front: S`When is a first-order ODE separable, and how do you avoid losing solutions when dividing?`,
        back: S`It is separable when $\frac{dy}{dx} = g(x)h(y)$. Before dividing by $h(y)$, test every root $y = c$ where $h(c) = 0$ because constant equilibrium solutions $y(x) \equiv c$ can be lost during separation.`
      },
      {
        type: 'how',
        front: S`Write the integrating factor for the linear ODE $y' + P(x)y = Q(x)$ and state the required form.`,
        back: S`First normalize the coefficient of $y'$ to $1$. Then $\mu(x) = e^{\int P(x)\,dx}$ collapses the left side to $\frac{d}{dx}[\mu(x)y] = \mu(x)Q(x)$.`
      },
      {
        type: 'why',
        front: S`Why do autonomous equations $y' = f(y)$ allow stability classification without solving explicitly?`,
        back: S`At equilibria where $f(c) = 0$, the sign of $f(y)$ immediately above and below $c$ dictates flow direction: positive below and negative above yields a stable sink; reversed signs yield an unstable source.`
      }
    ]
  });

  /* 19. calculus-3:partial-derivatives (0 -> 3) */
  topUpCorePolish('calculus-3', 'partial-derivatives', {
    flashCards: [
      {
        type: 'define',
        front: S`Define the gradient $\nabla f(x, y)$ and directional derivative $D_{\mathbf{u}} f$ for a differentiable function $f$.`,
        back: S`$\nabla f = \langle f_x, f_y \rangle$. For a unit vector $\mathbf{u}$ ($\|\mathbf{u}\| = 1$), $D_{\mathbf{u}} f = \nabla f \cdot \mathbf{u} = \|\nabla f\|\cos\theta$, maximized in the direction of $\nabla f$.`
      },
      {
        type: 'why',
        front: S`Why does existence of both partial derivatives $f_x$ and $f_y$ at $(a, b)$ fail to guarantee differentiability or continuity?`,
        back: S`Partial derivatives probe only the two coordinate axes. A function can jump or oscillate along diagonal approaches (such as $y = x$) while remaining smooth along the axes; differentiability requires a valid tangent plane approximation.`
      },
      {
        type: 'how',
        front: S`When does Clairaut's theorem guarantee $f_{xy} = f_{yx}$?`,
        back: S`Whenever both mixed second partial derivatives $f_{xy}$ and $f_{yx}$ exist and are continuous on an open disk containing $(a, b)$. Discontinuous mixed partials can disagree.`
      }
    ]
  });

  /* 20. calculus-3:multiple-integrals (0 -> 3) */
  topUpCorePolish('calculus-3', 'multiple-integrals', {
    flashCards: [
      {
        type: 'define',
        front: S`What geometric quantities are represented by $\iint_R f(x,y)\,dA$ and $\iint_R 1\,dA$?`,
        back: S`$\iint_R f(x,y)\,dA$ measures net signed volume between $z = f(x,y)$ and the $xy$-region $R$. Setting $f \equiv 1$ gives the 2D area of $R$.`
      },
      {
        type: 'how',
        front: S`When reversing the order of integration in $\int_a^b \int_{g_1(x)}^{g_2(x)} f\,dy\,dx$, what must you re-derive?`,
        back: S`Sketch the exact 2D region $R$ first, then express the new outer $y$-bounds as constants and the new inner $x$-bounds as functions of $y$. Never swap limits verbatim when bounds depend on variables.`
      },
      {
        type: 'why',
        front: S`Why does switching to polar coordinates replace $dx\,dy$ with $r\,dr\,d\theta$ rather than $dr\,d\theta$?`,
        back: S`A polar patch spans radial width $dr$ and arc length $r\,d\theta$, so its area scales by the Jacobian determinant $r$. Omitting $r$ underweights regions far from the origin.`
      }
    ]
  });

  /* 21. calculus3:multiple-integrals (2 -> 3, +1) */
  topUpCorePolish('calculus3', 'multiple-integrals', {
    flashCards: [
      {
        type: 'how',
        front: S`State the differential volume elements in cylindrical and spherical coordinates.`,
        back: S`Cylindrical: $dV = r\,dz\,dr\,d\theta$. Spherical: $dV = \rho^2\sin\phi\,d\rho\,d\phi\,d\theta$ (with polar angle $\phi \in [0, \pi]$ measured from the positive $z$-axis). Omitting the Jacobian factor breaks scaling.`
      }
    ]
  });

  /* 22. calculus3:vector-functions-motion (0 -> 3) */
  topUpCorePolish('calculus3', 'vector-functions-motion', {
    flashCards: [
      {
        type: 'define',
        front: S`For a smooth space curve $\mathbf{r}(t)$, distinguish velocity $\mathbf{v}(t)$, speed $\|\mathbf{v}(t)\|$, and the unit tangent $\mathbf{T}(t)$.`,
        back: S`Velocity is $\mathbf{v}(t) = \mathbf{r}'(t)$ (vector), speed is $\|\mathbf{v}(t)\|$ (scalar magnitude), and $\mathbf{T}(t) = \frac{\mathbf{v}(t)}{\|\mathbf{v}(t)\|}$ is defined wherever $\|\mathbf{v}(t)\| \neq 0$.`
      },
      {
        type: 'how',
        front: S`How does acceleration decompose into tangential and normal components $a_T$ and $a_N$?`,
        back: S`$\mathbf{a} = a_T\mathbf{T} + a_N\mathbf{N}$ where $a_T = \frac{\mathbf{v}\cdot\mathbf{a}}{\|\mathbf{v}\|}$ changes speed, and $a_N = \frac{\|\mathbf{v}\times\mathbf{a}\|}{\|\mathbf{v}\|} = \kappa\|\mathbf{v}\|^2$ bends the trajectory.`
      },
      {
        type: 'why',
        front: S`Why is $\mathbf{r}'(t) \perp \mathbf{r}(t)$ whenever a particle moves with constant distance $\|\mathbf{r}(t)\| = R$?`,
        back: S`Differentiating $\mathbf{r}(t) \cdot \mathbf{r}(t) = R^2$ gives $2\mathbf{r}(t) \cdot \mathbf{r}'(t) = 0$. The same identity shows $\mathbf{T}'(t) \perp \mathbf{T}(t)$ because $\|\mathbf{T}(t)\| = 1$.`
      }
    ]
  });

  /* 23. calculus3:vector-fields-line-integrals (0 -> 3) */
  topUpCorePolish('calculus3', 'vector-fields-line-integrals', {
    flashCards: [
      {
        type: 'define',
        front: S`When is a continuous vector field $\mathbf{F}$ conservative on a domain $D$, and what does the Fundamental Theorem for Line Integrals state?`,
        back: S`$\mathbf{F}$ is conservative if $\mathbf{F} = \nabla f$ for a scalar potential $f$. Then $\int_C \mathbf{F}\cdot d\mathbf{r} = f(\mathbf{r}(b)) - f(\mathbf{r}(a))$, depending solely on endpoints (path independence).`
      },
      {
        type: 'how',
        front: S`State the component test for a $C^1$ planar field $\mathbf{F} = \langle P, Q \rangle$ to be conservative, including the topology requirement.`,
        back: S`If $D$ is open and simply connected (no holes), $\mathbf{F}$ is conservative if and only if $\frac{\partial Q}{\partial x} = \frac{\partial P}{\partial y}$ throughout $D$.`
      },
      {
        type: 'why',
        front: S`Why does $\frac{\partial Q}{\partial x} = \frac{\partial P}{\partial y}$ fail to guarantee path independence on a punctured plane $\mathbb{R}^2 \setminus \{(0,0)\}$?`,
        back: S`The vortex field $\mathbf{F} = \langle \frac{-y}{x^2+y^2}, \frac{x}{x^2+y^2} \rangle$ has zero curl everywhere it is defined, yet integrates to $2\pi \neq 0$ around the unit circle because the origin hole violates simple connectedness.`
      }
    ]
  });

  /* 24. probability-statistics:random-variables (0 -> 3) */
  topUpCorePolish('probability-statistics', 'random-variables', {
    flashCards: [
      {
        type: 'define',
        front: S`What two axioms must a discrete PMF $p(x)$ or continuous PDF $f(x)$ satisfy?`,
        back: S`Nonnegativity ($p(x) \ge 0$ or $f(x) \ge 0$ everywhere) and unit total mass ($\sum_x p(x) = 1$ or $\int_{-\infty}^{\infty} f(x)\,dx = 1$). For continuous $X$, $P(X = x) = 0$ at any single point.`
      },
      {
        type: 'how',
        front: S`State the linearity rules for expectation and variance of $aX + bY + c$.`,
        back: S`$E[aX + bY + c] = aE[X] + bE[Y] + c$ always. $\operatorname{Var}(aX + b) = a^2\operatorname{Var}(X)$, and $\operatorname{Var}(X + Y) = \operatorname{Var}(X) + \operatorname{Var}(Y) + 2\operatorname{Cov}(X,Y)$ (the covariance term vanishes when independent or uncorrelated).`
      },
      {
        type: 'why',
        front: S`Why does $E[XY] = E[X]E[Y]$ fail to imply independence of $X$ and $Y$?`,
        back: S`Zero covariance rules out linear dependence only. If $X \sim \mathrm{Uniform}(-1, 1)$ and $Y = X^2$, then $E[XY] = E[X^3] = 0 = E[X]E[Y]$, yet $Y$ is determined completely by $X$.`
      }
    ]
  });

  /* 25. probability-statistics:descriptive-statistics (0 -> 3) */
  topUpCorePolish('probability-statistics', 'descriptive-statistics', {
    flashCards: [
      {
        type: 'define',
        front: S`Compare mean and median as measures of center, and SD versus IQR as measures of spread.`,
        back: S`Mean and standard deviation (SD) incorporate every value's magnitude and are sensitive to outliers. Median and interquartile range ($\mathrm{IQR} = Q_3 - Q_1$) depend on rank order and resist extreme values.`
      },
      {
        type: 'why',
        front: S`Why does sample variance divide by $n - 1$ rather than $n$?`,
        back: S`Deviations from the sample mean $\bar{x}$ satisfy $\sum (x_i - \bar{x}) = 0$, leaving $n - 1$ degrees of freedom. Dividing by $n$ systematically underestimates the population variance $\sigma^2$; Bessel's correction $n - 1$ makes $s^2$ unbiased.`
      },
      {
        type: 'how',
        front: S`How do skewness and the $1.5 \times \mathrm{IQR}$ fence rule flag distribution shape and potential outliers?`,
        back: S`Right-skewed data pull the mean above the median (left-skewed pulls it below). Observations below $Q_1 - 1.5\,\mathrm{IQR}$ or above $Q_3 + 1.5\,\mathrm{IQR}$ are flagged as boxplot outliers.`
      }
    ]
  });

  /* 26. probability-statistics:conditional-probability-bayes (0 -> 3) */
  topUpCorePolish('probability-statistics', 'conditional-probability-bayes', {
    flashCards: [
      {
        type: 'define',
        front: S`State the definition of conditional probability $P(A \mid B)$ and Bayes' theorem.`,
        back: S`For $P(B) > 0$, $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ and $P(A \mid B) = \frac{P(B \mid A)P(A)}{P(B)}$, where $P(B) = P(B \mid A)P(A) + P(B \mid A^c)P(A^c)$ by the Law of Total Probability.`
      },
      {
        type: 'why',
        front: S`Why can a test with 99% sensitivity and 99% specificity still yield a low positive predictive value $P(\text{Disease} \mid +)$?`,
        back: S`When base prevalence $P(\text{Disease})$ is very small, the 1% false-positive rate applied to the vast healthy population outnumbers true positives from the tiny diseased group.`
      },
      {
        type: 'how',
        front: S`Distinguish mutually exclusive events from independent events (for $P(A), P(B) > 0$).`,
        back: S`Mutually exclusive means $P(A \cap B) = 0$ (one rules out the other). Independent means $P(A \cap B) = P(A)P(B) > 0$. Two positive-probability events cannot be both mutually exclusive and independent.`
      }
    ]
  });

  /* 27. probability-statistics:sampling-inference (0 -> 3) */
  topUpCorePolish('probability-statistics', 'sampling-inference', {
    flashCards: [
      {
        type: 'define',
        front: S`What is the sampling distribution of $\bar{X}$, and what does the Central Limit Theorem guarantee?`,
        back: S`For i.i.d. samples of size $n$ from a population with mean $\mu$ and finite variance $\sigma^2$, $E[\bar{X}] = \mu$, $\mathrm{SE}(\bar{X}) = \frac{\sigma}{\sqrt{n}}$, and $\bar{X}$ approaches $N(\mu, \sigma^2/n)$ as $n$ grows.`
      },
      {
        type: 'how',
        front: S`What is the exact frequentist interpretation of a 95% confidence interval?`,
        back: S`Under repeated random sampling from the same population, 95% of intervals built with this procedure contain the fixed true parameter $\mu$. It does not assign a 95% probability to one realized interval.`
      },
      {
        type: 'why',
        front: S`Define the $p$-value and distinguish a Type I error ($\alpha$) from a Type II error ($\beta$).`,
        back: S`The $p$-value is the probability of observing data at least as extreme as the sample assuming $H_0$ is true (not $P(H_0 \mid \text{data})$). Type I rejects a true $H_0$; Type II fails to reject a false $H_0$.`
      }
    ]
  });

  /* 28. probability-statistics:correlation-regression (0 -> 3) */
  topUpCorePolish('probability-statistics', 'correlation-regression', {
    flashCards: [
      {
        type: 'define',
        front: S`What do Pearson's correlation $r$, the coefficient of determination $r^2$, and a residual $e_i$ measure?`,
        back: S`$r \in [-1, 1]$ measures direction and strength of linear association. $r^2$ is the fraction of variance in $y$ explained by the linear fit on $x$. Residual $e_i = y_i - \hat{y}_i$ is signed vertical prediction error.`
      },
      {
        type: 'why',
        front: S`Why does $r = 0$ fail to imply that $x$ and $y$ are unrelated?`,
        back: S`$r$ detects straight-line trend only. Deterministic symmetric curves such as $y = x^2$ on $[-3, 3]$ yield $r = 0$ despite exact functional dependence.`
      },
      {
        type: 'how',
        front: S`How is the least-squares slope $b_1$ computed, and what two pitfalls invalidate regression claims?`,
        back: S`$b_1 = r\frac{s_y}{s_x}$ with intercept $b_0 = \bar{y} - b_1\bar{x}$ (always passing through $(\bar{x}, \bar{y})$). Extrapolating past the observed $x$-domain and inferring causation from observational data both break validity.`
      }
    ]
  });
})();
