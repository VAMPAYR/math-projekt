/* Original curriculum enrichment for mathematical-meaning and gre-quant. */
(function () {
  if (!window.MATH_MODULES) window.MATH_MODULES = [];
  const S = String.raw;

  function findTopic(moduleId, topicId) {
    const mod = window.MATH_MODULES.find(item => item && item.id === moduleId);
    if (!mod || !Array.isArray(mod.topics)) return null;
    return mod.topics.find(topic => topic && topic.id === topicId) || null;
  }

  function hasNonEmptyArray(value) {
    return Array.isArray(value) && value.length > 0;
  }

  function enrich(moduleId, topicId, patch) {
    const topic = findTopic(moduleId, topicId);
    if (!topic) return false;

    const scalarFields = [
      'hook',
      'definition',
      'stuckGuide',
      'selfStudyGuide',
      'universityWalkthrough',
      'cliffhanger'
    ];
    for (const field of scalarFields) {
      if (patch[field] !== undefined && !topic[field]) {
        topic[field] = patch[field];
      }
    }

    if (hasNonEmptyArray(patch.formalDefinitions) && !hasNonEmptyArray(topic.formalDefinitions)) {
      topic.formalDefinitions = patch.formalDefinitions;
    }

    if (!topic.__enrichedMeaningGre) {
      const appendAlways = ['exercises', 'freeResponse', 'stepBuilder'];
      for (const field of appendAlways) {
        if (hasNonEmptyArray(patch[field])) {
          if (!Array.isArray(topic[field])) topic[field] = [];
          topic[field].push(...patch[field]);
        }
      }

      const conditionalLimits = {
        strategySelect: patch.strategyMin ?? 1,
        fadedExamples: patch.fadedMin ?? 1,
        flashCards: patch.flashMin ?? 3
      };
      for (const [field, minCount] of Object.entries(conditionalLimits)) {
        if (!hasNonEmptyArray(patch[field])) continue;
        const currentLen = Array.isArray(topic[field]) ? topic[field].length : 0;
        if (patch.forceAppend || currentLen < minCount) {
          if (!Array.isArray(topic[field])) topic[field] = [];
          topic[field].push(...patch[field]);
        }
      }

      topic.__enrichedMeaningGre = true;
    }

    return true;
  }

  /* =====================================================================
     MODULE 1: mathematical-meaning (6 topics)
     Original exercises[0], exercises[1], and freeResponse[0] stay untouched.
     ===================================================================== */

  enrich('mathematical-meaning', 'operations-and-quantities', {
    forceAppend: true,
    hook: {
      html: S`<div class="callout callout-puzzle"><h4>Puzzle: Two Stories for One Quotient</h4><p>Both expressions evaluate to $4$: sharing $12$ liters equally among $3$ containers gives $4$ liters per container, while filling $3$-liter jugs from $12$ liters gives $4$ jugs. The arithmetic is identical, yet the output units answer different questions.</p></div>`
    },
    definition: {
      html: S`<p><strong>Quantity-Consistent Operation:</strong> A binary operation applied to dimensioned quantities preserves valid units: addition and subtraction require identical dimensions, multiplication multiplies units, and division forms a ratio or rate. Division $a/b$ is defined only when $b \neq 0$, because $0q = a$ has either zero solutions ($a \neq 0$) or infinitely many solutions ($a = 0$).</p>`
    },
    formalDefinitions: [
      {
        term: 'Partitive vs. Measurement Division',
        symbol: S`$a / b = q \iff bq = a,\; b \neq 0$`,
        definition: S`In partitive division, $b$ is a count of equal groups and $q$ carries the unit of $a$ per group. In measurement division, $b$ carries the same unit as $a$ and $q$ counts how many segments of size $b$ fit into $a$.`
      },
      {
        term: 'Dimensional Homogeneity',
        symbol: S`$\mathrm{dim}(x + y) = \mathrm{dim}(x) = \mathrm{dim}(y)$`,
        definition: S`Two quantities can be added or subtracted directly only when they share the same physical dimension and compatible units. Multiplication and division combine dimensions algebraically.`
      }
    ],
    stuckGuide: {
      html: S`<div class="callout callout-tip"><h4>Unit-First Check</h4><p>Write the unit beside every number before choosing an operation. If your proposed sum adds meters to seconds, stop and look for a rate or conversion factor.</p></div><div class="callout callout-warning"><h4>Order Trap</h4><p>Real multiplication commutes ($ab = ba$), yet sequential operations such as scaling and adding, function composition, or matrix multiplication depend on order.</p></div>`
    },
    selfStudyGuide: {
      title: 'Reading Operations Through Units',
      intro: 'Treat every arithmetic symbol as a relationship among quantities rather than a bare button press.',
      cards: [
        { title: 'Core Task', content: S`Identify what each quantity measures, state its unit, and predict the unit of the required answer before computing.` },
        { title: 'Method', content: S`Match the story to the operation: combine like totals with addition, measure gaps with subtraction, scale or accumulate constant rates with multiplication, and split or measure equal chunks with division.` },
        { title: 'Contrasting Case', content: S`Compare $15\text{ km/h} \times 2\text{ h} = 30\text{ km}$ with $15\text{ km} + 2\text{ h}$. The first cancels hours cleanly; the second has no meaning without a model.` },
        { title: 'When This Method Fails', content: S`Multiplying a rate by duration fails when the rate changes over time. In that case, split the interval into constant pieces or integrate the rate function.` }
      ]
    },
    universityWalkthrough: {
      title: 'Dimensional Reasoning and Rate Accumulation',
      intro: 'Transfer unit analysis from elementary arithmetic into modeling and calculus.',
      sections: [
        { title: 'Core Argument', content: S`Every valid formula between physical quantities satisfies dimensional consistency. Checking units before evaluating symbols eliminates invalid operations and reveals whether a constant factor carries hidden units.` },
        { title: 'Worked Transfer Chain', content: S`A pump fills a tank at $6\text{ L/min}$ for $5\text{ min}$ and then at $10\text{ L/min}$ for $3\text{ min}$. Each segment obeys $\text{volume} = \text{rate} \times \text{time}$, giving $30\text{ L} + 30\text{ L} = 60\text{ L}$. The same structure extends directly to Riemann sums when the flow rate varies continuously.` },
        { title: 'Check for Understanding', content: S`If someone writes $\text{cost} = 4 + 2d$ where $d$ is distance in kilometers and cost is in dollars, the number $4$ must carry units of dollars and the number $2$ must carry units of dollars per kilometer.` }
      ]
    },
    cliffhanger: {
      question: 'Once an operation preserves units, when can you safely reverse it without losing valid solutions?',
      targetModuleId: 'mathematical-meaning',
      targetTopicId: 'equality-inverses',
      label: 'Continue to Equality, Reversing, and Lost Information'
    },
    exercises: [
      {
        difficulty: 'medium',
        question: S`A tank holds $18$ liters of juice and fills $3$-liter bottles. Which statement accurately describes the quotient $18 \div 3 = 6$?`,
        options: [
          '6 bottles, because liters cancel in measurement division',
          '6 liters per bottle, because the divisor counts bottles',
          '6 liters of juice remaining after one fill',
          '6 bottle-liters, because division multiplies the units'
        ],
        correctIndex: 0,
        hint: S`<p>Compute the unit ratio $\dfrac{\text{liters}}{\text{liters per bottle}}$.</p>`,
        correctExplanation: S`Both $18$ and $3$ measure liters, so dividing counts how many $3$-liter bottles can be filled: $6$ bottles.`,
        wrongExplanations: {
          1: 'That describes partitive division across 3 bottles, which answers a different question.',
          2: 'Subtracting $3$ once leaves $15$ liters; division counts all equal bottles.',
          3: 'Dividing units cancels liters and yields bottles, never a product of units.'
        }
      }
    ],
    freeResponse: [
      {
        difficulty: 'medium',
        question: S`A uniform $35$-meter cable has a total mass of $70$ kilograms. Enter the mass in kilograms of one meter of cable.`,
        accept: [2],
        placeholder: 'Enter a number',
        hint: S`<p>Divide total mass by total length to obtain mass per meter.</p>`,
        explanation: S`$\dfrac{70\text{ kg}}{35\text{ m}} = 2\text{ kg/m}$, so one meter of cable has mass $2$ kilograms.`,
        solution: S`$\dfrac{70}{35} = 2\text{ kg}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'easy',
        scenario: S`A cyclist rides at $20\text{ km/h}$ for $1\text{ hour}$ and then at $40\text{ km/h}$ for $2\text{ hours}$. Find total distance.`,
        options: [
          S`Average the two speeds to $30\text{ km/h}$ and multiply by $3$`,
          'Compute distance separately on each constant-speed leg and add',
          'Add the speeds and multiply by the sum of the times',
          'Divide total time by the faster speed'
        ],
        correctIndex: 1,
        explanation: S`Because the speed changes, compute $(20)(1) + (40)(2) = 100\text{ km}$. Equal-weight averaging fails because the durations differ.`,
        wrongExplanations: {
          0: S`Unweighted averaging gives $90\text{ km}$, ignoring that the cyclist rode twice as long at $40\text{ km/h}$.`,
          2: S`That treats both speeds as applying over all $3$ hours, giving $180\text{ km}$.`,
          3: S`Dividing time by speed yields units of $\text{h}^2/\text{km}$, which is meaningless here.`
        }
      },
      {
        difficulty: 'medium',
        scenario: S`You need to interpret $48 \div 6 = 8$ when cutting a $48$-meter rope into $6$-meter lengths.`,
        options: [
          'Use measurement division: $8$ counts the number of lengths',
          'Use partitive division: $8$ means meters per second',
          'Treat $8$ as a dimensionless length in square meters',
          S`Reverse the division to $6 \div 48$ to keep units positive`
        ],
        correctIndex: 0,
        explanation: S`Dividing total length in meters by segment length in meters cancels meters and yields $8$ segments.`,
        wrongExplanations: {
          1: 'Time does not appear in the problem, so meters per second is unrelated.',
          2: 'Square meters arise from multiplying two lengths, never dividing them.',
          3: 'Reversing the operands computes the fraction of a rope in one segment, not the segment count.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A bicycle travels at $18\text{ km/h}$ for $3\text{ h}$ and then at $12\text{ km/h}$ for $2\text{ h}$. Find the total distance in kilometers.`,
        steps: [
          { given: S`The speed changes between the two legs, so apply $\text{distance} = \text{rate} \times \text{time}$ separately to each leg.` },
          { prompt: S`Distance on the first leg ($18\text{ km/h} \times 3\text{ h}$):`, accept: [54], explanation: S`$18 \times 3 = 54\text{ km}$.`, wrongHint: 'Multiply $18$ by $3$.' },
          { prompt: S`Distance on the second leg ($12\text{ km/h} \times 2\text{ h}$):`, accept: [24], explanation: S`$12 \times 2 = 24\text{ km}$.`, wrongHint: 'Multiply $12$ by $2$.' },
          { prompt: 'Total distance in kilometers:', accept: [78], explanation: S`$54 + 24 = 78\text{ km}$.`, wrongHint: 'Add the two leg distances together.' }
        ],
        completionMessage: S`Separating constant-rate segments preserves both units and accuracy: $78\text{ km}$ total.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'easy',
        question: S`A hose delivers $45$ liters uniformly in $9$ minutes. Build the reasoning chain to find the volume delivered in $4$ minutes.`,
        steps: [
          { content: S`Identify the known ratio: $45\text{ L}$ corresponds to $9\text{ min}$.` },
          { content: S`Divide to find the unit rate: $45\text{ L} / 9\text{ min} = 5\text{ L/min}$.` },
          { content: S`Multiply the unit rate by the new duration: $5\text{ L/min} \times 4\text{ min} = 20\text{ L}$.` },
          { content: S`Verify units: minutes cancel and the remaining unit is liters.` }
        ],
        explanation: S`Converting to a unit rate first isolates the scaling factor and ensures dimensional consistency.`
      }
    ],
    flashCards: [
      { type: 'define', front: 'What distinguishes partitive division from measurement division?', back: 'Partitive division splits a total across a count of groups to find size per group; measurement division divides by a chunk size to count how many chunks fit.' },
      { type: 'why', front: 'Why is division by zero undefined in the real numbers?', back: 'Because 0q = a has no real solution when a is nonzero and infinitely many solutions when a = 0, so no unique quotient exists.' },
      { type: 'how', front: 'How do you catch an invalid operation before computing?', back: 'Attach units to every input, confirm additions share the same dimension, and verify the resulting unit matches the question.' }
    ]
  });

  enrich('mathematical-meaning', 'equality-inverses', {
    forceAppend: true,
    hook: {
      html: S`<div class="callout callout-puzzle"><h4>Puzzle: The Vanishing Solution</h4><p>Divide both sides of $x^2 = 5x$ by $x$ and you obtain $x = 5$. Yet substituting $x = 0$ gives $0 = 0$, a completely valid solution that vanished during the division. Every algebraic step must be checked for lost or added information.</p></div>`
    },
    definition: {
      html: S`<p><strong>Reversible Transformation (Injection):</strong> Applying a defined function $f$ to $a = b$ always yields $f(a) = f(b)$. The reverse implication $f(a) = f(b) \implies a = b$ holds exactly when $f$ is one-to-one (injective) on the permitted domain. Non-injective steps can create extraneous roots, while dividing by a variable risks deleting the zero case.</p>`
    },
    formalDefinitions: [
      {
        term: 'Injective (One-to-One) Function',
        symbol: S`$f(a) = f(b) \implies a = b$`,
        definition: S`A function $f: D \to R$ is injective if distinct inputs in $D$ always produce distinct outputs. Only injective functions preserve equivalence in both directions when applied to an equation.`
      },
      {
        term: 'Zero-Product Property',
        symbol: S`$ab = 0 \iff a = 0 \text{ or } b = 0$`,
        definition: S`Over the real numbers, a product equals zero precisely when at least one factor equals zero. Factoring preserves the zero root that dividing by a variable silently removes.`
      }
    ],
    stuckGuide: {
      html: S`<div class="callout callout-tip"><h4>Factor Before Dividing</h4><p>Never divide an equation by an expression containing the unknown until you handle the case where that expression equals zero.</p></div><div class="callout callout-warning"><h4>Substitute Candidates Back</h4><p>Whenever you square both sides or clear a variable denominator, substitute every candidate back into the original equation before reporting the solution set.</p></div>`
    },
    selfStudyGuide: {
      title: 'Tracking Information Across Equation Steps',
      intro: 'Classify every equation manipulation as reversible, candidate-adding, or root-losing.',
      cards: [
        { title: 'Core Task', content: S`Determine the exact solution set of an equation while keeping all domain restrictions visible from the first line.` },
        { title: 'Method', content: S`Use one-to-one moves freely (adding constants, multiplying by nonzero constants). Factor instead of dividing by unknowns. Verify all candidates after squaring or clearing denominators.` },
        { title: 'Contrasting Case', content: S`Adding $3$ to both sides of $x - 3 = 7$ is strictly reversible over $\mathbb{R}$. Squaring both sides of $\sqrt{x + 6} = x$ merges positive and negative values of $x$, so $x = -2$ emerges as a false candidate.` },
        { title: 'When This Method Fails', content: S`Back-substitution alone verifies candidates that you found; it cannot recover a valid solution (like $x = 0$) that was discarded early by dividing by $x$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Logical Implications in Equation Solving',
      intro: S`Replace mechanical step-taking with clear forward ($\implies$) and two-way ($\iff$) reasoning.`,
      sections: [
        { title: 'Core Argument', content: S`Write $\iff$ only when a step is invertible on the domain. When a step is non-invertible, write $\implies$ to signal that the new equation contains every true solution along with possible extraneous candidates.` },
        { title: 'Worked Transfer Chain', content: S`To solve $\sqrt{x + 6} = x$, first note the domain requirement $x \ge 0$. Squaring gives $x + 6 = x^2 \iff (x - 3)(x + 2) = 0$, so $x \in \{3, -2\}$. Filtering by $x \ge 0$ retains only $x = 3$, which checks out: $\sqrt{9} = 3$.` },
        { title: 'Check for Understanding', content: S`The equation $x(x - 4) = 0$ yields two solutions, $0$ and $4$. Moving to $x - 4 = 0$ by dividing by $x$ breaks $\iff$ because the case $x = 0$ is excluded.` }
      ]
    },
    cliffhanger: {
      question: 'When a rule fails to be one-to-one, how do tables, graphs, and domains clarify which relationship you actually have?',
      targetModuleId: 'mathematical-meaning',
      targetTopicId: 'functions-and-representations',
      label: 'Continue to Functions, Inputs, and Representations'
    },
    exercises: [
      {
        difficulty: 'medium',
        question: S`When solving $\sqrt{x + 6} = x$ over the reals, squaring gives $x^2 - x - 6 = 0$ with roots $x = 3$ and $x = -2$. Which statement is accurate?`,
        options: [
          S`Only $x = 3$ satisfies the original equation because $\sqrt{x+6} \ge 0$`,
          'Both $3$ and $-2$ satisfy the original equation',
          'Only $x = -2$ satisfies the original equation',
          'Neither root works because squaring invalidates the equation'
        ],
        correctIndex: 0,
        hint: S`<p>Substitute both $3$ and $-2$ into the original equation $\sqrt{x + 6} = x$.</p>`,
        correctExplanation: S`At $x = 3$, $\sqrt{9} = 3$ holds. At $x = -2$, $\sqrt{4} = 2 \neq -2$, so $-2$ is extraneous.`,
        wrongExplanations: {
          1: 'The principal square root is always nonnegative, so it cannot equal $-2$.',
          2: 'At $x = 3$ the equation gives $3 = 3$, which is true, whereas $-2$ fails.',
          3: 'Squaring can introduce extra candidates, yet it preserves every genuine solution.'
        }
      }
    ],
    freeResponse: [
      {
        difficulty: 'medium',
        question: S`Find the unique real solution of $\sqrt{2x + 3} = x$.`,
        accept: [3],
        placeholder: 'Enter a number',
        hint: S`<p>Square both sides, factor the quadratic, and verify each candidate in the original equation.</p>`,
        explanation: S`Squaring gives $x^2 - 2x - 3 = 0$, or $(x - 3)(x + 1) = 0$. Testing in the original equation accepts $x = 3$ ($\sqrt{9} = 3$) and rejects $x = -1$ ($\sqrt{1} = 1 \neq -1$).`,
        solution: S`$x = 3$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'easy',
        scenario: S`Solve $x(x - 7) = 0$ over the real numbers without losing any solutions.`,
        options: [
          'Divide both sides by $x$ to isolate $x - 7 = 0$',
          'Apply the zero-product property to inspect both factors',
          'Square both sides to eliminate the product',
          'Assume $x > 0$ because zero is trivial'
        ],
        correctIndex: 1,
        explanation: S`Setting each factor to zero gives $x = 0$ and $x = 7$ cleanly without discarding the zero root.`,
        wrongExplanations: {
          0: S`Dividing by $x$ assumes $x \neq 0$ and loses the valid solution $x = 0$.`,
          2: 'Squaring complicates the equation unnecessarily when it is already factored.',
          3: 'Nothing in the statement restricts $x$ to positive values.'
        }
      },
      {
        difficulty: 'medium',
        scenario: S`Determine whether $f(x) = x^2 + 1$ has a single-valued inverse on all real numbers.`,
        options: [
          'Test whether two distinct real inputs produce the same output',
          'Compute $f(0)$ and check whether it is positive',
          'Evaluate $f(1)$ and $f(2)$ to confirm the formula increases',
          'Replace $x$ with $y$ without checking the domain'
        ],
        correctIndex: 0,
        explanation: S`Because $f(2) = f(-2) = 5$, $f$ is not one-to-one on $\mathbb{R}$. Restricting the domain to $x \ge 0$ restores invertibility.`,
        wrongExplanations: {
          1: 'The value at a single input never proves injectivity across the domain.',
          2: 'Checking only positive inputs misses the symmetry between $x$ and $-x$.',
          3: 'Swapping variables algebraically yields a two-valued relation unless you restrict the domain.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Solve $\sqrt{x + 12} = x$ over the real numbers.`,
        steps: [
          { given: S`The principal square root is nonnegative, so $x \ge 0$. Squaring gives $x + 12 = x^2$, or $(x - 4)(x + 3) = 0$.` },
          { prompt: 'Enter the positive candidate root:', accept: [4], explanation: S`$x - 4 = 0$ gives $x = 4$.`, wrongHint: 'Solve $x - 4 = 0$.' },
          { prompt: 'Enter the extraneous negative candidate root:', accept: [-3], explanation: S`$x + 3 = 0$ gives $x = -3$, which violates $x \ge 0$.`, wrongHint: 'Solve $x + 3 = 0$.' },
          { prompt: S`Evaluate $\sqrt{x + 12}$ at $x = 4$ to verify:`, accept: [4], explanation: S`$\sqrt{4 + 12} = \sqrt{16} = 4$, matching the right-hand side.`, wrongHint: S`Compute $\sqrt{16}$.` }
        ],
        completionMessage: S`Domain tracking and substitution confirm that $x = 4$ is the unique real solution.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Build the complete solution to $(x - 2)^2 = 9$ without losing a root.`,
        steps: [
          { content: S`Note that squaring is two-to-one on $\mathbb{R}$, so both positive and negative roots are permitted.` },
          { content: S`Take square roots with both signs: $x - 2 = 3$ or $x - 2 = -3$.` },
          { content: S`Add $2$ to both sides of each branch to get $x = 5$ or $x = -1$.` },
          { content: S`Verify both candidates in the original equation: $3^2 = 9$ and $(-3)^2 = 9$.` }
        ],
        explanation: S`Keeping both signs when reversing a square preserves the entire solution set.`
      }
    ],
    flashCards: [
      { type: 'define', front: 'When is a function one-to-one (injective)?', back: 'When f(a) = f(b) implies a = b on the stated domain: no two distinct inputs share the same output.' },
      { type: 'why', front: 'Why can dividing both sides of an equation by x break equivalence?', back: 'Because division requires x to be nonzero, silently deleting x = 0 if it was a valid solution.' },
      { type: 'how', front: 'How do you handle a non-injective step such as squaring both sides?', back: 'Track domain constraints before squaring and substitute every candidate solution back into the original equation.' }
    ]
  });

  enrich('mathematical-meaning', 'functions-and-representations', {
    forceAppend: true,
    hook: {
      html: S`<div class="callout callout-puzzle"><h4>Puzzle: Two Formulas, One Table</h4><p>Suppose measurements give $(0, 1)$ and $(1, 3)$. The line $f(x) = 1 + 2x$ matches both points, yet $g(x) = 1 + 2x + x(x - 1)$ matches them identically while predicting $g(2) = 7$ instead of $f(2) = 5$. Data points constrain a model; they rarely determine it uniquely.</p></div>`
    },
    definition: {
      html: S`<p><strong>Function and Domain:</strong> A function $f: D \to Y$ assigns exactly one output $f(x) \in Y$ to each permitted input $x \in D$. Changing the domain changes the function, and distinct formulas can agree on any finite table while diverging outside it.</p>`
    },
    formalDefinitions: [
      {
        term: 'Function (Single-Valued Rule)',
        symbol: S`$\forall x \in D,\; \exists! y \in Y \text{ with } y = f(x)$`,
        definition: S`Every input in the domain $D$ pairs with a unique output in the codomain $Y$. Geometrically, each vertical line $x = c$ with $c \in D$ intersects the graph once.`
      },
      {
        term: 'Underdetermination by Finite Data',
        symbol: S`$f(x_i) = g(x_i)\; (i=1,\dots,k) \nRightarrow f = g$`,
        definition: S`Agreement at finitely many observed points does not guarantee agreement at unobserved inputs without an extra structural assumption (such as linearity or bounded degree).`
      }
    ],
    stuckGuide: {
      html: S`<div class="callout callout-tip"><h4>Translate Representations</h4><p>Convert a word problem into a table of two or three inputs first, then check which formula matches both the values and the stated domain.</p></div><div class="callout callout-warning"><h4>Relation vs. Function</h4><p>Equations like $y^2 = x$ or $x^2 + y^2 = 1$ define curves, yet assign two $y$-values to interior inputs. Restrict the range (for example, $y \ge 0$) to obtain a function.</p></div>`
    },
    selfStudyGuide: {
      title: 'Comparing Tables, Graphs, and Formulas',
      intro: 'Move cleanly among representations while tracking what each view reveals and hides.',
      cards: [
        { title: 'Core Task', content: S`Verify whether a rule defines a unique output per input, state its domain, and interpret coefficients in context.` },
        { title: 'Method', content: S`Use tables to test concrete values, graphs to spot symmetry and vertical-line failures, and equations to compute general predictions and parameter meanings.` },
        { title: 'Contrasting Case', content: S`$y = \sqrt{x}$ assigns one nonnegative output to each $x \ge 0$. By contrast, $y^2 = x$ assigns both $2$ and $-2$ to $x = 4$.` },
        { title: 'When This Method Fails', content: S`Extrapolating from a finite table fails when an underlying mechanism changes curvature or hits a domain boundary between or beyond the observed rows.` }
      ]
    },
    universityWalkthrough: {
      title: 'From Finite Measurements to Specified Models',
      intro: 'Understand why domain and model family are explicit assumptions.',
      sections: [
        { title: 'Core Argument', content: S`A formula without a domain is incomplete, and a finite sample without a model assumption leaves infinitely many interpolating curves open. Stating both makes every prediction testable.` },
        { title: 'Worked Transfer Chain', content: S`Given points $(0, 2)$ and $(2, 6)$, the linear model $f(x) = 2x + 2$ and the quadratic model $g(x) = x^2 + 2$ both match both rows. Evaluating at $x = 1$ distinguishes them immediately: $f(1) = 4$ while $g(1) = 3$.` },
        { title: 'Check for Understanding', content: S`If $C(n) = 5 + 2n$ models total dollars for $n$ whole items, the domain is nonnegative integers, $C(0) = 5$ is the fixed charge, and $2$ is the marginal cost per item.` }
      ]
    },
    cliffhanger: {
      question: 'When a function grows at a constant rate, how do proportional models differ from models with a fixed starting fee?',
      targetModuleId: 'mathematical-meaning',
      targetTopicId: 'rates-ratios-and-scaling',
      label: 'Continue to Ratios, Rates, and Scaling'
    },
    exercises: [
      {
        difficulty: 'medium',
        question: S`A table records $(0, 2)$ and $(2, 6)$. Which function also passes through both points while giving a different output from $f(x) = 2x + 2$ at $x = 1$?`,
        options: [
          '$g(x) = x^2 + 2$',
          '$g(x) = 2x + 2$',
          '$g(x) = 3x + 2$',
          '$g(x) = x^2 + 3$'
        ],
        correctIndex: 0,
        hint: S`<p>Test both $(0, 2)$ and $(2, 6)$ in each formula, then compare at $x = 1$.</p>`,
        correctExplanation: S`$g(0) = 2$ and $g(2) = 4 + 2 = 6$, matching both rows, yet $g(1) = 3 \neq 4 = f(1)$.`,
        wrongExplanations: {
          1: 'That is the same formula as $f(x)$, so it agrees at $x = 1$.',
          2: S`At $x = 2$, $3(2) + 2 = 8 \neq 6$, so it misses the second point.`,
          3: S`At $x = 0$, $0 + 3 = 3 \neq 2$, so it misses the first point.`
        }
      }
    ],
    freeResponse: [
      {
        difficulty: 'easy',
        question: S`Let $f(x) = 2x + 2$ and $g(x) = x^2 + 2$. Enter the positive difference $|f(1) - g(1)|$.`,
        accept: [1],
        placeholder: 'Enter a number',
        hint: S`<p>Compute $f(1)$ and $g(1)$ separately and subtract.</p>`,
        explanation: S`$f(1) = 4$ and $g(1) = 3$, so $|f(1) - g(1)| = |4 - 3| = 1$.`,
        solution: S`$|4 - 3| = 1$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'easy',
        scenario: S`Decide whether the equation $y^2 = 4x$ defines $y$ as a function of $x$ for $x \ge 0$.`,
        options: [
          'Plug in one positive $x$ such as $x = 1$ and count permitted $y$-values',
          'Check whether the graph passes through the origin',
          'Differentiate $x$ with respect to $y$',
          'Assume every equation involving $x$ and $y$ is a function'
        ],
        correctIndex: 0,
        explanation: S`At $x = 1$, $y^2 = 4$ permits both $y = 2$ and $y = -2$, so the equation fails the single-output requirement.`,
        wrongExplanations: {
          1: 'Passing through $(0, 0)$ does not prevent multiple $y$-values at positive $x$.',
          2: 'Differentiation is unnecessary to detect a direct violation of uniqueness.',
          3: 'Many algebraic equations define multi-valued relations rather than single-valued functions.'
        }
      },
      {
        difficulty: 'medium',
        scenario: S`A graph plots total rental cost in dollars on the vertical axis against hours rented on the horizontal axis as a straight line.`,
        options: [
          'Read the vertical intercept as the fixed fee and the slope as the hourly rate',
          'Read the horizontal intercept as the hourly rate',
          'Divide the vertical intercept by the horizontal intercept to get total revenue',
          'Read any single point $(t, C)$ as proving proportionality'
        ],
        correctIndex: 0,
        explanation: S`On a cost-versus-time line $C(t) = b + mt$, $b$ is the fixed charge at $t = 0$ and $m$ is dollars per hour.`,
        wrongExplanations: {
          1: 'The horizontal intercept locates where cost equals zero, which does not represent the hourly rate.',
          2: 'That ratio ignores the units and sign of the line.',
          3: 'Proportionality requires passing through the origin $(0, 0)$ as well as linearity.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'easy',
        problem: S`A linear cost model passes through $(0, 12)$ and $(5, 32)$, where input is items and output is dollars.`,
        steps: [
          { given: S`Use the affine form $C(n) = b + mn$ for whole numbers $n \ge 0$.` },
          { prompt: 'Enter the fixed charge $b = C(0)$:', accept: [12], explanation: S`At $n = 0$, $C(0) = 12$ dollars.`, wrongHint: 'Read the output when the input is $0$.' },
          { prompt: S`Enter the slope $m = \dfrac{32 - 12}{5 - 0}$:`, accept: [4], explanation: S`$20 / 5 = 4$ dollars per item.`, wrongHint: 'Divide the change in cost ($20$) by the change in items ($5$).' },
          { prompt: S`Compute $C(7)$ in dollars:`, accept: [40], explanation: S`$12 + 4(7) = 12 + 28 = 40$ dollars.`, wrongHint: 'Substitute $n = 7$ into $12 + 4n$.' }
        ],
        completionMessage: S`You extracted $C(n) = 12 + 4n$ from the table and predicted $C(7) = 40$ dollars.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Show why $x^2 + y^2 = 25$ fails to define a single function $y(x)$ and construct a valid function from it.`,
        steps: [
          { content: S`Select a permitted interior input, such as $x = 3$.` },
          { content: S`Substitute $x = 3$ into the equation to obtain $y^2 = 16$.` },
          { content: S`Observe two distinct real outputs, $y = 4$ and $y = -4$, showing it is a relation.` },
          { content: S`Restrict to $y \ge 0$ to define the single-valued function $y = \sqrt{25 - x^2}$ on $[-5, 5]$.` }
        ],
        explanation: S`One counterexample disproves uniqueness; restricting the output sign restores function status.`
      }
    ],
    flashCards: [
      { type: 'define', front: 'What is included in specifying a function completely?', back: 'The rule mapping inputs to unique outputs, together with its permitted domain.' },
      { type: 'why', front: 'Why can two distinct formulas match the exact same finite table?', back: 'Because adding a term that vanishes at all listed inputs leaves every table entry unchanged while altering unlisted predictions.' },
      { type: 'how', front: 'How can you turn a two-valued relation like $y^2 = x$ into a function?', back: 'Restrict the permitted outputs to a single branch, such as $y \\ge 0$, yielding $y = \\sqrt{x}$.' }
    ]
  });

  enrich('mathematical-meaning', 'rates-ratios-and-scaling', {
    forceAppend: true,
    hook: {
      html: S`<div class="callout callout-puzzle"><h4>Puzzle: The Asymmetric Round Trip</h4><p>Raise a price by $20\%$ and lower the new price by $20\%$. Intuitively the changes seem to cancel, yet $100 \times 1.20 \times 0.80 = 96$ dollars. The second percent acts on a larger baseline than the first, so the loss exceeds the gain.</p></div>`
    },
    definition: {
      html: S`<p><strong>Proportionality and Dimensional Scaling:</strong> A relation is proportional when $y = kx$ ($k$ constant, $y(0) = 0$). Adding a nonzero offset $b$ produces an affine relation $y = b + kx$ with constant rate $k$ that does not scale inputs and outputs by the same factor. Under uniform spatial scaling by factor $s > 0$, lengths scale by $s$, areas by $s^2$, and volumes by $s^3$.</p>`
    },
    formalDefinitions: [
      {
        term: 'Multiplicative Percent Change',
        symbol: S`$V_{\mathrm{new}} = V_{\mathrm{old}}(1 + r)$`,
        definition: S`A signed relative change $r$ multiplies the current baseline by $(1 + r)$. Successive changes $r_1, r_2$ compose by multiplying factors $(1 + r_1)(1 + r_2)$, never by adding $r_1 + r_2$.`
      },
      {
        term: 'Uniform Dimensional Scaling',
        symbol: S`$L' = sL,\; A' = s^2 A,\; V' = s^3 V$`,
        definition: S`Scaling every spatial axis uniformly by $s > 0$ raises the scaling factor to the dimension of the measured quantity.`
      }
    ],
    stuckGuide: {
      html: S`<div class="callout callout-tip"><h4>Anchor Every Percentage</h4><p>Rewrite "up $p\%$" as multiplication by $(1 + p/100)$ and "down $p\%$" as $(1 - p/100)$ before combining changes.</p></div><div class="callout callout-warning"><h4>Fixed-Fee Warning</h4><p>Doubling distance doubles only the variable charge in $C(d) = b + kd$; the fixed charge $b$ remains unchanged.</p></div>`
    },
    selfStudyGuide: {
      title: 'Baselines, Offsets, and Scaling Exponents',
      intro: 'Choose the right reference quantity before comparing ratios, percentages, or scaled figures.',
      cards: [
        { title: 'Core Task', content: S`Identify the baseline of each percentage, check for additive offsets, and match scaling exponents to dimension.` },
        { title: 'Method', content: S`Translate sequential percentages into multiplied factors. Separate fixed offsets from proportional terms. Replace every length dimension with $s$ to obtain the area or volume factor.` },
        { title: 'Contrasting Case', content: S`Raising by $25\%$ then lowering by $20\%$ yields $1.25 \times 0.80 = 1.00$, returning to the baseline. Equal percentages up and down ($1.25 \times 0.75 = 0.9375$) fall short.` },
        { title: 'When This Method Fails', content: S`The $s^2$ area rule fails if a shape stretches in only one direction. Compute the transformed area from its separate horizontal and vertical scale factors instead.` }
      ]
    },
    universityWalkthrough: {
      title: 'Reference Frames in Ratios, Scaling, and Probability',
      intro: 'See how one principle unifies percent changes, geometry, and conditional probability.',
      sections: [
        { title: 'Core Argument', content: S`A ratio has meaning only relative to its denominator. Whenever an action changes the total, remaining count, or physical dimension, update the denominator or exponent before computing.` },
        { title: 'Worked Transfer Chain', content: S`A circle's radius grows by $50\%$, multiplying lengths by $s = 1.5$. Its circumference scales by $1.5$, while its area scales by $1.5^2 = 2.25$, an increase of $125\%$ rather than $50\%$ or $100\%$.` },
        { title: 'Check for Understanding', content: S`Drawing without replacement updates both numerator and denominator for the second draw because the reference population shrinks by one token.` }
      ]
    },
    cliffhanger: {
      question: 'When transformations happen in sequence, how do we tell whether order changes the outcome?',
      targetModuleId: 'mathematical-meaning',
      targetTopicId: 'structures-and-transformations',
      label: 'Continue to Patterns, Structure, and Order'
    },
    exercises: [
      {
        difficulty: 'medium',
        question: S`The radius of a circle is multiplied by $1.5$. By what factor is its area multiplied?`,
        options: ['$1.5$', '$2.25$', '$3$', '$3.375$'],
        correctIndex: 1,
        hint: S`<p>Area is a two-dimensional quantity, so it scales with the square of the linear factor.</p>`,
        correctExplanation: S`Because $A = \pi r^2$, multiplying $r$ by $1.5$ multiplies area by $1.5^2 = 2.25$.`,
        wrongExplanations: {
          0: 'The factor $1.5$ applies to one-dimensional lengths such as radius and circumference.',
          2: 'Multiplying the factor by $2$ confuses squaring with doubling.',
          3: 'The factor $1.5^3 = 3.375$ governs three-dimensional volume, not area.'
        }
      }
    ],
    freeResponse: [
      {
        difficulty: 'medium',
        question: S`A $200$-dollar item drops in price by $25\%$ and then increases by $20\%$. Enter the final price in dollars.`,
        accept: [180],
        placeholder: 'Enter a number',
        hint: S`<p>Multiply $200$ by $0.75$ and then by $1.20$.</p>`,
        explanation: S`$200 \times 0.75 = 150$, then $150 \times 1.20 = 180$ dollars.`,
        solution: S`$200(0.75)(1.20) = 180$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'easy',
        scenario: S`A taxi charges $5$ dollars plus $3$ dollars per kilometer. Compare the total cost of $2\text{ km}$ and $4\text{ km}$.`,
        options: [
          S`Double the $2\text{ km}$ total cost because distance doubled`,
          'Evaluate the affine formula $C(d) = 5 + 3d$ at both distances',
          'Ignore the $5$-dollar fee whenever comparing two trips',
          'Square the distance ratio because cost acts like area'
        ],
        correctIndex: 1,
        explanation: S`Evaluating gives $C(2) = 11$ and $C(4) = 17$. The fixed $5$-dollar fee keeps the total cost from doubling.`,
        wrongExplanations: {
          0: 'That works only for a proportional model passing through $(0, 0)$.',
          2: 'Omitting the fixed fee understates total cost and distorts their ratio.',
          3: 'Cost here is linear in distance, with no squared geometric term.'
        }
      },
      {
        difficulty: 'medium',
        scenario: S`A jar contains $4$ green and $2$ white marbles. Find the probability of drawing two green marbles without replacement.`,
        options: [
          'Compute $(4/6)(4/6)$ since the jar started with $4$ green marbles',
          'Update both numerator and denominator for the second draw: $(4/6)(3/5)$',
          'Add $4/6 + 3/5$ to combine the two events',
          'Subtract $1/6$ from $4/6$'
        ],
        correctIndex: 1,
        explanation: S`After one green draw, $3$ green marbles remain out of $5$ total, so multiply the conditional probabilities: $(4/6)(3/5) = 2/5$.`,
        wrongExplanations: {
          0: 'Keeping $(4/6)$ assumes the first marble was replaced.',
          2: 'Sequential intersections multiply conditional probabilities; adding yields a number above $1$.',
          3: 'Subtracting probabilities does not represent two consecutive draws.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'easy',
        problem: S`A $5\text{ cm} \times 3\text{ cm}$ rectangle has both dimensions scaled by $s = 4$. Verify how its area scales.`,
        steps: [
          { given: S`Original area: $5 \times 3 = 15\text{ cm}^2$. New width: $3 \times 4 = 12\text{ cm}$.` },
          { prompt: 'Enter the new length in cm:', accept: [20], explanation: S`$5 \times 4 = 20\text{ cm}$.`, wrongHint: 'Multiply $5$ by $4$.' },
          { prompt: S`Enter the new area in $\text{cm}^2$:`, accept: [240], explanation: S`$20 \times 12 = 240\text{ cm}^2$.`, wrongHint: 'Multiply the new length by the new width ($12$).' },
          { prompt: 'Enter the ratio (new area) / (original area):', accept: [16], explanation: S`$240 / 15 = 16 = 4^2$.`, wrongHint: 'Divide $240$ by $15$.' }
        ],
        completionMessage: S`Scaling lengths by $4$ scales the area by $4^2 = 16$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Build the proof that a $25\%$ increase followed by a $20\%$ decrease returns any positive baseline $B$ to its original value.`,
        steps: [
          { content: S`Express the $25\%$ increase as multiplying by $1.25$.` },
          { content: S`Express the $20\%$ decrease on the new amount as multiplying by $0.80$.` },
          { content: S`Combine the successive changes by multiplying factors: $1.25 \times 0.80 = 1.00$.` },
          { content: S`Conclude that $B(1.25)(0.80) = B$ for every positive baseline $B$.` }
        ],
        explanation: S`Successive percentages multiply factors rather than adding signed percentages.`
      }
    ],
    flashCards: [
      { type: 'define', front: 'What separates a proportional model from an affine model?', back: 'A proportional model $y = kx$ passes through the origin with constant ratio $y/x = k$; an affine model $y = b + kx$ includes a nonzero fixed offset b.' },
      { type: 'why', front: 'Why do a 20% gain and a 20% loss fail to cancel?', back: 'The second 20% applies to the larger post-gain amount, producing $1.20 \\cdot 0.80 = 0.96$ rather than 1.00.' },
      { type: 'how', front: 'How do you scale length, area, and volume under uniform factor s > 0?', back: 'Multiply lengths by s, areas by $s^2$, and volumes by $s^3$.' }
    ]
  });

  enrich('mathematical-meaning', 'structures-and-transformations', {
    forceAppend: true,
    hook: {
      html: S`<div class="callout callout-puzzle"><h4>Puzzle: Putting On Socks and Shoes</h4><p>Arithmetic teaches $ab = ba$, yet everyday actions rarely commute. Doubling $3$ and adding $1$ yields $7$; adding $1$ and doubling yields $8$. Whenever symbols represent transformations, test order before rearranging.</p></div>`
    },
    definition: {
      html: S`<p><strong>Structure, Composition, and Symmetry:</strong> A mathematical structure consists of objects together with operations obeying explicit axioms. Composition $(f \circ g)(x) = f(g(x))$ applies $g$ first and $f$ second; it need not commute. A transformation is a symmetry of an object when it maps the object onto itself while preserving the stated property.</p>`
    },
    formalDefinitions: [
      {
        term: 'Function Composition',
        symbol: S`$(f \circ g)(x) = f(g(x))$`,
        definition: S`Given compatible domain and range, compose $g$ followed by $f$. In general, $f \circ g \neq g \circ f$ even when both compositions are defined.`
      },
      {
        term: 'Symmetry Transformation',
        symbol: S`$T(S) = S$`,
        definition: S`A transformation $T$ is a symmetry of object $S$ if applying $T$ leaves $S$ (and its relevant structure) invariant.`
      }
    ],
    stuckGuide: {
      html: S`<div class="callout callout-tip"><h4>Read Inside Out</h4><p>Evaluate $f(g(x))$ from the innermost parentheses outward, saving the intermediate result explicitly before applying $f$.</p></div><div class="callout callout-warning"><h4>Scalar Habit Trap</h4><p>Never assume commutativity ($AB = BA$) for matrices, reflections, rotations, or function compositions without checking the specific pair.</p></div>`
    },
    selfStudyGuide: {
      title: 'Checking Rules Before Transferring Them',
      intro: 'Treat every algebraic law as valid only for structures known to satisfy it.',
      cards: [
        { title: 'Core Task', content: S`Determine the exact order of operations in a composition and verify whether a transformation leaves a figure or property invariant.` },
        { title: 'Method', content: S`Test non-commutativity with one concrete input or vector. Sketch or track vertices under rotations and reflections to verify symmetry.` },
        { title: 'Contrasting Case', content: S`A $90^\circ$ rotation about the center maps a square onto itself. The same $90^\circ$ rotation turns a $3\text{ cm} \times 7\text{ cm}$ rectangle into a $7\text{ cm} \times 3\text{ cm}$ footprint, so only $180^\circ$ rotation works.` },
        { title: 'When This Method Fails', content: S`Matching on a single special input (like $x = 0$) does not prove two transformations commute everywhere. Check a general input $x$ to establish commutativity.` }
      ]
    },
    universityWalkthrough: {
      title: 'Axioms Govern Transfer Across Domains',
      intro: 'Bridge scalar algebra to linear algebra and geometric symmetry.',
      sections: [
        { title: 'Core Argument', content: S`An argument transfers cleanly from real numbers to matrices or functions only when every axiom used in the proof still holds in the target setting. Commutativity fails in general matrix multiplication, while associativity $(AB)C = A(BC)$ continues to hold.` },
        { title: 'Worked Transfer Chain', content: S`Let $f(x) = 3x$ and $g(x) = x - 2$. Applying $f$ then $g$ at $x = 4$ gives $g(f(4)) = g(12) = 10$. Reversing the order gives $f(g(4)) = f(2) = 6$. The gap of $4$ shows the two maps fail to commute.` },
        { title: 'Check for Understanding', content: S`Matrix multiplication is associative, so grouping changes do not alter $(AB)C$, yet swapping adjacent factors can change the product.` }
      ]
    },
    cliffhanger: {
      question: 'Once a model and its rules are chosen, how much evidence is needed to confirm or disprove a claim?',
      targetModuleId: 'mathematical-meaning',
      targetTopicId: 'models-evidence-and-limits',
      label: 'Continue to Models, Checks, and Evidence'
    },
    exercises: [
      {
        difficulty: 'medium',
        question: S`Let $f(x) = 3x$ and $g(x) = x - 2$. What is $g(f(4)) - f(g(4))$?`,
        options: ['$4$', '$0$', '$-4$', '$6$'],
        correctIndex: 0,
        hint: S`<p>Evaluate $g(f(4))$ and $f(g(4))$ from the inside out, then subtract.</p>`,
        correctExplanation: S`$g(f(4)) = g(12) = 10$ and $f(g(4)) = f(2) = 6$, so $10 - 6 = 4$.`,
        wrongExplanations: {
          1: 'Zero would occur only if the two compositions agreed at $x = 4$.',
          2: 'That reverses the subtraction order: $f(g(4)) - g(f(4)) = -4$.',
          3: 'Six is the value of $f(g(4))$ alone, before subtracting from $10$.'
        }
      }
    ],
    freeResponse: [
      {
        difficulty: 'easy',
        question: S`Let $f(x) = 3x$ and $g(x) = x - 2$. Compute $g(f(4))$.`,
        accept: [10],
        placeholder: 'Enter a number',
        hint: S`<p>Apply $f$ to $4$ first, then apply $g$ to the result.</p>`,
        explanation: S`$f(4) = 12$, and then $g(12) = 12 - 2 = 10$.`,
        solution: S`$g(f(4)) = g(12) = 10$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'easy',
        scenario: S`Check whether a $90^\circ$ rotation about the center is a symmetry of a $3\text{ cm} \times 7\text{ cm}$ rectangle.`,
        options: [
          'Compare the horizontal and vertical side lengths after rotating',
          S`Check whether the area stays $21\text{ cm}^2$`,
          'Compute the perimeter before and after rotating',
          'Assume all rectangles share every symmetry of a square'
        ],
        correctIndex: 0,
        explanation: S`Rotating swaps the $3\text{ cm}$ and $7\text{ cm}$ sides, so the new shape fails to occupy the original footprint.`,
        wrongExplanations: {
          1: 'Rigid rotations preserve area for every shape, so equal area cannot confirm positional symmetry.',
          2: 'Rigid rotations preserve perimeter even when the shape fails to coincide with itself.',
          3: 'A square is a special rectangle with equal sides, granting extra rotational symmetries.'
        }
      },
      {
        difficulty: 'medium',
        scenario: S`Decide whether two given $2 \times 2$ matrices $A$ and $B$ satisfy $AB = BA$.`,
        options: [
          'Assume equality because scalar multiplication commutes',
          'Compute both products $AB$ and $BA$ explicitly and compare entries',
          'Compare only the top-left entry of $A$ and $B$',
          'Check whether both matrices have the same dimensions'
        ],
        correctIndex: 1,
        explanation: S`Matrix multiplication need not commute, so computing both $AB$ and $BA$ entry by entry settles equality.`,
        wrongExplanations: {
          0: 'Scalar commutativity fails to transfer to general matrices.',
          2: 'Matching a single entry fails to verify the remaining three entries.',
          3: 'Square dimensions allow both products to exist without forcing them to be equal.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'easy',
        problem: S`For $f(x) = x + 5$ and $g(x) = 2x$, compare $(f \circ g)(3)$ with $(g \circ f)(3)$.`,
        steps: [
          { given: S`Start with $f(g(3))$: first evaluate the inner call $g(3) = 2(3) = 6$.` },
          { prompt: S`Evaluate $f(g(3)) = f(6)$:`, accept: [11], explanation: S`$f(6) = 6 + 5 = 11$.`, wrongHint: 'Add $5$ to $6$.' },
          { prompt: S`Now start the reversed order by evaluating $f(3)$:`, accept: [8], explanation: S`$f(3) = 3 + 5 = 8$.`, wrongHint: 'Add $5$ to $3$.' },
          { prompt: S`Evaluate $g(f(3)) = g(8)$:`, accept: [16], explanation: S`$g(8) = 2(8) = 16 \neq 11$.`, wrongHint: 'Multiply $8$ by $2$.' }
        ],
        completionMessage: S`Because $11 \neq 16$, function composition does not commute for this pair.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Build a disproof showing that $T_1(x) = 2x$ and $T_2(x) = x + 4$ do not commute.`,
        steps: [
          { content: S`Select a concrete test input, such as $x = 3$.` },
          { content: S`Compute $T_1(T_2(3)) = T_1(7) = 14$.` },
          { content: S`Compute the reversed order $T_2(T_1(3)) = T_2(6) = 10$.` },
          { content: S`Observe $14 \neq 10$ and conclude the two operations do not commute.` }
        ],
        explanation: S`One input where both orders produce distinct outputs completely disproves commutativity.`
      }
    ],
    flashCards: [
      { type: 'define', front: 'What is a symmetry of a geometric object?', back: 'A transformation that maps the object back onto itself while preserving the specified property.' },
      { type: 'why', front: 'Why does AB = BA fail for general matrices?', back: 'Matrix multiplication encodes sequential linear transformations, and applying transformations in opposite order can yield different results.' },
      { type: 'how', front: 'How do you evaluate (f o g)(x) reliably?', back: 'Evaluate g(x) first, record its output, and feed that value as the input into f.' }
    ]
  });

  enrich('mathematical-meaning', 'models-evidence-and-limits', {
    forceAppend: true,
    hook: {
      html: S`<div class="callout callout-puzzle"><h4>Puzzle: Four Primes Do Not Make a Theorem</h4><p>Test $p(n) = n^2 + n + 41$ for $n = 0, 1, 2, 3$: you get $41, 43, 47, 53$, all prime. Yet at $n = 40$, $p(40) = 40^2 + 40 + 41 = 41(40 + 1) = 41^2$, which is composite. A single valid counterexample overturns a universal claim immediately.</p></div>`
    },
    definition: {
      html: S`<p><strong>Evidence, Counterexample, and Rate Distinction:</strong> A universal statement holds across its entire domain; one permitted counterexample refutes it, while finite matching examples only suggest a hypothesis. Over an interval $[a, b]$ with $b \neq a$, the average rate of change $(s(b) - s(a))/(b - a)$ differs from the instantaneous rate $s'(t)$ whenever the rate varies.</p>`
    },
    formalDefinitions: [
      {
        term: 'Counterexample',
        symbol: S`$\neg(\forall x \in D,\; P(x)) \iff \exists x \in D,\; \neg P(x)$`,
        definition: S`Exhibiting a single member $x \in D$ for which $P(x)$ fails completely disproves the universal claim over $D$.`
      },
      {
        term: 'Average Rate of Change',
        symbol: S`$\bar{v}_{[a,b]} = \dfrac{s(b) - s(a)}{b - a},\; b \neq a$`,
        definition: S`The secant slope measures net change per unit input across the interval $[a, b]$. If the function is continuous on $[a, b]$ and differentiable on $(a, b)$, at least one interior point has an instantaneous rate equal to this average rate. The converse does not hold: a function without these properties may still have such a point.`
      }
    ],
    stuckGuide: {
      html: S`<div class="callout callout-tip"><h4>Try Boundary Cases First</h4><p>When checking a claim, test $0$, $1$, negative numbers, fractions between $0$ and $1$, and large values to hunt for a counterexample.</p></div><div class="callout callout-warning"><h4>Average vs. Instantaneous Trap</h4><p>An average speed of $60\text{ km/h}$ over an hour implies $60\text{ km}$ traveled, never that the speedometer stayed at $60\text{ km/h}$ continuously.</p></div>`
    },
    selfStudyGuide: {
      title: 'Separating Pattern, Proof, and Counterexample',
      intro: 'Match the strength of your conclusion strictly to the evidence you hold.',
      cards: [
        { title: 'Core Task', content: S`Distinguish statements proved across a domain from patterns supported only by finite examples, and separate average from instantaneous rates.` },
        { title: 'Method', content: S`Name the exact domain, state every assumption, look for a counterexample before attempting a general proof, and test limiting cases and units.` },
        { title: 'Contrasting Case', content: S`Evaluating $n^2 + n + 41$ for $n = 0, 1, 2, 3$ yields primes without proving universality; $n = 40$ yields $41^2$ and refutes it in one line.` },
        { title: 'When This Method Fails', content: S`Testing ten, a hundred, or a million cases never proves a claim on an infinite domain. A deductive argument covering every element is required for proof.` }
      ]
    },
    universityWalkthrough: {
      title: 'From Average Ratios to Rigorous Justification',
      intro: 'Connect finite checking to proofs and calculus.',
      sections: [
        { title: 'Core Argument', content: S`Mathematical claims obey strict logical asymmetry: proof requires covering the whole domain, whereas disproof requires one permitted counterexample.` },
        { title: 'Worked Transfer Chain', content: S`For position $s(t) = 3t^2$ meters on $[1, 4]$ seconds, net displacement is $s(4) - s(1) = 48 - 3 = 45\text{ m}$, giving average velocity $45/3 = 15\text{ m/s}$. The instantaneous velocity $s'(t) = 6t$ ranges from $6\text{ m/s}$ at $t = 1$ to $24\text{ m/s}$ at $t = 4$.` },
        { title: 'Check for Understanding', content: S`Knowing the displacement and elapsed time uniquely determines average velocity; it leaves initial position and instantaneous velocity undetermined.` }
      ]
    },
    cliffhanger: {
      question: 'You have named quantities in words and units. How does one letter stand for a quantity you do not know yet?',
      targetModuleId: 'beginning-algebra',
      targetTopicId: 'variables-expressions',
      label: 'Continue to Variables and Expressions'
    },
    exercises: [
      {
        difficulty: 'medium',
        question: S`A student evaluates $p(n) = n^2 + n + 41$ for $n = 0, 1, 2, 3$ and finds $41, 43, 47, 53$, all prime. Which conclusion follows logically?`,
        options: [
          'The examples suggest a pattern but do not prove it holds for all nonnegative integers',
          'The formula produces prime numbers for every integer $n$',
          'The formula must fail at $n = 4$',
          'The examples prove that $p(n)$ has no composite values below $100$'
        ],
        correctIndex: 0,
        hint: S`<p>Ask whether four tests cover an infinite domain.</p>`,
        correctExplanation: S`Finite agreement cannot prove a universal statement; at $n = 40$, $p(40) = 41^2$ is composite.`,
        wrongExplanations: {
          1: 'Four tests never establish a claim for infinitely many integers.',
          2: 'At $n = 4$, $p(4) = 61$, which is prime; the first failure occurs at $n = 40$.',
          3: 'Testing up to $n = 3$ provides no guarantee about values up to $100$.'
        }
      }
    ],
    freeResponse: [
      {
        difficulty: 'medium',
        question: S`For position $s(t) = 3t^2$ meters, enter the average velocity in m/s on the interval $[1, 4]$ seconds.`,
        accept: [15],
        placeholder: 'Enter a number',
        hint: S`<p>Compute $\dfrac{s(4) - s(1)}{4 - 1}$.</p>`,
        explanation: S`$s(4) = 48$ and $s(1) = 3$, so the average velocity is $(48 - 3)/(4 - 1) = 45/3 = 15\text{ m/s}$.`,
        solution: S`$\dfrac{48 - 3}{3} = 15\text{ m/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'easy',
        scenario: S`Assess the universal claim: "For every real number $x$, $x^2 > x$."`,
        options: [
          'Test $x = 2$ and $x = 10$ to confirm the claim',
          'Search boundary and fraction values such as $x = 0$, $x = 1$, or $x = 0.5$',
          'Divide both sides by $x$ assuming $x > 0$',
          'Graph only integers from $2$ to $5$'
        ],
        correctIndex: 1,
        explanation: S`Testing $x = 0.5$ yields $0.25 < 0.5$, disproving the universal claim in one step.`,
        wrongExplanations: {
          0: 'Numbers above $1$ satisfy the inequality and miss the interval $[0, 1]$ where it fails.',
          2: 'Dividing by $x$ ignores zero and reverses the inequality for negative $x$.',
          3: 'Skipping $[0, 1]$ conceals all counterexamples.'
        }
      },
      {
        difficulty: 'medium',
        scenario: S`A car accelerates continuously from $0\text{ m/s}$ to $20\text{ m/s}$ over $5\text{ seconds}$. Estimate distance traveled.`,
        options: [
          'Multiply the final speed $20$ by $5$ to get the exact distance',
          'Recognize the rate changes and accumulate velocity over the interval',
          'Assume the car stopped because its starting speed was $0$',
          'Divide $20$ by $5$ and call the result distance'
        ],
        correctIndex: 1,
        explanation: S`With changing speed, exact distance requires integrating velocity (or using area under the velocity curve) rather than multiplying one endpoint speed by time.`,
        wrongExplanations: {
          0: S`Multiplying $20 \times 5 = 100\text{ m}$ overestimates because the car moved slower during most of the interval.`,
          2: 'An initial speed of $0$ describes only the start instant, not the full trip.',
          3: S`Dividing speed by time gives average acceleration ($4\text{ m/s}^2$), not distance.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'easy',
        problem: S`For position $s(t) = t^2 + 2t$ meters, compute the average velocity on $[1, 3]$ seconds.`,
        steps: [
          { given: S`Evaluate at the left endpoint: $s(1) = 1^2 + 2(1) = 3\text{ m}$.` },
          { prompt: 'Evaluate $s(3)$ in meters:', accept: [15], explanation: S`$s(3) = 3^2 + 2(3) = 9 + 6 = 15\text{ m}$.`, wrongHint: 'Compute $9 + 6$.' },
          { prompt: 'Enter the net displacement $s(3) - s(1)$ in meters:', accept: [12], explanation: S`$15 - 3 = 12\text{ m}$.`, wrongHint: 'Subtract $3$ from $15$.' },
          { prompt: 'Enter the average velocity on $[1, 3]$ in m/s:', accept: [6], explanation: S`$12 / (3 - 1) = 12 / 2 = 6\text{ m/s}$.`, wrongHint: S`Divide displacement by elapsed time ($2\text{ s}$).` }
        ],
        completionMessage: S`Displacement divided by elapsed time gives $6\text{ m/s}$ average velocity across $[1, 3]$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to audit a universal claim before accepting it.`,
        steps: [
          { content: S`State the claim and its exact permitted domain.` },
          { content: S`Test boundary values, zero, fractions, and negatives to hunt for a counterexample.` },
          { content: S`If any permitted case fails, stop and cite it as a disproof.` },
          { content: S`If all tested cases pass, write a general proof covering the entire domain.` }
        ],
        explanation: S`Checking counterexamples first avoids wasting effort trying to prove a false statement.`
      }
    ],
    flashCards: [
      { type: 'define', front: 'What is a counterexample?', back: 'A single permitted input in the domain for which a universal claim evaluates to false.' },
      { type: 'why', front: 'Why can average velocity differ from instantaneous velocity?', back: 'Average velocity divides total displacement by elapsed time across an interval, smoothing out speed changes within the interval.' },
      { type: 'how', front: 'What are the five checks in a transferable solution?', back: 'Name the goal, state conditions, select the matching relationship, check the result (units and bounds), and note what breaks if an assumption fails.' }
    ]
  });

  /* =====================================================================
     MODULE 2: gre-quant (10 topics)
     Preserve all existing authored fields; add missing definition,
     formalDefinitions, selfStudyGuide, universityWalkthrough, cliffhanger,
     stepBuilder, and fill missing strategySelect / fadedExamples (< 1).
     ===================================================================== */

  enrich('gre-quant', 'gre-quant-playbook', {
    definition: {
      html: S`<p><strong>Monotone Comparison Principle:</strong> In Quantitative Comparison, adding the same quantity or multiplying by the same positive number preserves order. A claim of (D) holds precisely when two permitted inputs produce conflicting orderings among A and B.</p>`
    },
    formalDefinitions: [
      {
        term: 'Order-Preserving Operations',
        symbol: S`$A < B \iff A + c < B + c \iff kA < kB\; (k > 0)$`,
        definition: S`Adding any real number $c$ or multiplying by any positive real number $k$ preserves the order relation between Quantity A and Quantity B. Multiplying by $k < 0$ reverses the inequality.`
      },
      {
        term: 'Sufficiency for QC Choice (D)',
        symbol: S`$\exists x_1, x_2 \in D \text{ with differing order of } (A, B)$`,
        definition: S`Two permitted cases giving different outcomes (such as A greater and B greater, or A greater and equal) prove (D) conclusively. Constant quantities never yield (D).`
      }
    ],
    selfStudyGuide: {
      title: 'Selecting Fast, Exact GRE Methods',
      intro: 'Match each of the four GRE formats to the lightest valid method.',
      cards: [
        { title: 'Core Task', content: S`Identify the question format (QC, single-choice, multi-select, or numeric entry) and solve only as precisely as the format requires.` },
        { title: 'Method', content: S`Simplify QC comparisons by canceling shared terms and factoring. Test FONZ values to hunt for (D). Estimate on spaced MC choices and backsolve ordered choices when the expression is monotonic.` },
        { title: 'Contrasting Case', content: S`Comparing $23 \cdot 17 - 23 \cdot 7$ to $23 \cdot 10$ resolves instantly by factoring to equality. Comparing $x$ and $x^2$ for $x > 0$ flips between $x = 1/2$ and $x = 2$, proving (D).` },
        { title: 'When This Method Fails', content: S`Backsolving from the middle choice cannot eliminate half the list when the expression is non-monotonic (such as $x^2$ across zero). Testing values never proves (A), (B), or (C) on an infinite domain.` }
      ]
    },
    universityWalkthrough: {
      title: 'Structure of Valid Format-Specific Reasoning',
      intro: 'Turn the five core strategies into explicit deductive checks.',
      sections: [
        { title: 'Core Argument', content: S`Efficiency on the GRE comes from choosing the smallest amount of valid information required: order relations for QC, interval bounds for spaced choices, and exact simplified values for numeric entry.` },
        { title: 'Worked Transfer Chain', content: S`To compare $\frac{5}{11} + \frac{7}{13}$ with $1$, measure deviations from $\frac{1}{2}$: $\frac{5}{11} = \frac{1}{2} - \frac{1}{22}$ and $\frac{7}{13} = \frac{1}{2} + \frac{1}{26}$. Because $\frac{1}{22} > \frac{1}{26}$, the sum falls short of $1$, so B is greater.` },
        { title: 'Check for Understanding', content: S`Before picking (D), verify that both test cases obey every given constraint and exclude division by zero.` }
      ]
    },
    cliffhanger: {
      question: 'How do parity, sign rules, and prime exponents settle integer comparisons without heavy arithmetic?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-integers-primes',
      label: 'Continue to Integers, Divisibility, and Primes'
    },
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Compare Quantity A $= \dfrac{5}{11} + \dfrac{7}{13}$ with Quantity B $= 1$ using $\dfrac{1}{2}$ as a benchmark.`,
        steps: [
          { given: S`Write $\dfrac{1}{2} = \dfrac{5.5}{11} = \dfrac{6.5}{13}$ so each term decomposes around $\dfrac{1}{2}$.` },
          { prompt: S`Enter the positive shortfall $\dfrac{1}{2} - \dfrac{5}{11}$ as a fraction (a/b):`, accept: ['1/22', 1 / 22], tolerance: 1e-6, explanation: S`$\frac{11 - 10}{22} = \frac{1}{22}$.`, wrongHint: 'Compute $1/2 - 5/11$ using denominator $22$.' },
          { prompt: S`Enter the positive surplus $\dfrac{7}{13} - \dfrac{1}{2}$ as a fraction (a/b):`, accept: ['1/26', 1 / 26], tolerance: 1e-6, explanation: S`$\frac{14 - 13}{26} = \frac{1}{26}$.`, wrongHint: 'Compute $7/13 - 1/2$ using denominator $26$.' },
          { prompt: S`Enter the signed difference $\left(\dfrac{5}{11} + \dfrac{7}{13}\right) - 1 = \dfrac{1}{26} - \dfrac{1}{22}$ as a reduced fraction:`, accept: ['-1/143', -1 / 143], tolerance: 1e-6, explanation: S`$\frac{22 - 26}{572} = \frac{-4}{572} = -\frac{1}{143} < 0$, so Quantity B is greater.`, wrongHint: 'Compute $1/26 - 1/22$ and reduce by $4$.' }
        ],
        completionMessage: S`Benchmarking against $\frac{1}{2}$ proves Quantity B is greater by $\frac{1}{143}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'easy',
        question: S`Build the fastest valid proof for QC: $x > 0$; Quantity A $= x$, Quantity B $= x^2$.`,
        steps: [
          { content: S`Verify the constraint allows both fractions in $(0, 1)$ and values above $1$.` },
          { content: S`Test $x = 1/2$: Quantity A $= 1/2$ exceeds Quantity B $= 1/4$.` },
          { content: S`Test $x = 2$: Quantity B $= 4$ exceeds Quantity A $= 2$.` },
          { content: S`Stop and select (D) because two valid cases reverse the order.` }
        ],
        explanation: S`Two conflicting permitted cases establish (D) completely.`
      }
    ]
  });

  enrich('gre-quant', 'gre-integers-primes', {
    definition: {
      html: S`<p><strong>Division Algorithm and Factor Count:</strong> For any integer $n$ and positive integer $d$, unique integers $q$ and $r$ satisfy $n = qd + r$ with $0 \le r < d$. For any positive integer $n = p_1^{a_1} p_2^{a_2} \cdots p_k^{a_k}$ factored into distinct primes, the total number of positive divisors is $\prod_{i=1}^k (a_i + 1)$.</p>`
    },
    formalDefinitions: [
      {
        term: 'Positive Divisor Count',
        symbol: S`$d(n) = (a_1 + 1)(a_2 + 1)\cdots(a_k + 1)$`,
        definition: S`Each distinct prime $p_i$ in the prime factorization of $n$ can appear in a positive factor with exponent $0, 1, \dots, a_i$, giving $(a_i + 1)$ independent choices.`
      },
      {
        term: 'GCD and LCM via Exponents',
        symbol: S`$v_p(\gcd) = \min,\quad v_p(\mathrm{lcm}) = \max$`,
        definition: S`In prime-exponent form, the greatest common divisor takes the minimum exponent of each prime and the least common multiple takes the maximum exponent.`
      }
    ],
    selfStudyGuide: {
      title: 'Reasoning in Parity and Prime Exponents',
      intro: 'Solve integer questions by tracking structural invariants rather than multiplying large numbers.',
      cards: [
        { title: 'Core Task', content: S`Classify parity, signs, remainders, distinct prime factors, and total divisor counts accurately.` },
        { title: 'Method', content: S`Rewrite divisibility statements using prime factorizations. Track even/odd with arithmetic rules. Use $n = qd + r$ to predict remainders after shifting or multiplying.` },
        { title: 'Contrasting Case', content: S`$128 = 2^7$ is larger than $84 = 2^2 \cdot 3 \cdot 7$, yet $84$ has $3$ distinct prime factors while $128$ has only $1$.` },
        { title: 'When This Method Fails', content: S`Parity and sign rules alone cannot determine the sign of a sum of opposite-signed integers such as $a + b$ when $a > 0$ and $b < 0$. Magnitude information is required.` }
      ]
    },
    universityWalkthrough: {
      title: 'Prime Factorizations as Coordinate Vectors',
      intro: 'Turn divisibility, GCD, LCM, and divisor counting into elementary integer comparisons.',
      sections: [
        { title: 'Core Argument', content: S`The Fundamental Theorem of Arithmetic guarantees a unique prime factorization up to order. Multiplication adds prime exponents, so divisibility becomes componentwise inequality.` },
        { title: 'Worked Transfer Chain', content: S`Factor $180 = 18 \cdot 10 = 2^2 \cdot 3^2 \cdot 5^1$. Exponent choices are $(2+1)(2+1)(1+1) = 18$ positive factors. The exponent vector immediately flags $180$ as non-square because the exponent of $5$ is odd.` },
        { title: 'Check for Understanding', content: S`Remember three boundary facts: $0$ is even (and neither positive nor negative), $1$ is neither prime nor composite, and $2$ is the only even prime.` }
      ]
    },
    cliffhanger: {
      question: 'When integers give way to ratios, decimals, and shifting percentage baselines, which number sets make scaling effortless?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-fractions-percents',
      label: 'Continue to Fractions, Percents, and Ratios'
    },
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`How many positive divisors does $n = 2^4 \cdot 3^2 \cdot 7$ have?`,
        options: [
          S`Multiply the prime bases $2 \cdot 3 \cdot 7$`,
          'Multiply $(4+1)(2+1)(1+1)$ from the prime exponents',
          S`Multiply the raw exponents $4 \cdot 2 \cdot 1$`,
          'List every divisor from $1$ to $1008$ by hand'
        ],
        correctIndex: 1,
        explanation: S`Each prime offers (exponent $+ 1$) choices, so the divisor count is $5 \cdot 3 \cdot 2 = 30$.`,
        wrongExplanations: {
          0: 'Multiplying the distinct prime bases computes the squarefree kernel ($42$), not the divisor count.',
          2: 'Skipping the $+1$ omits factors with exponent $0$ for any prime.',
          3: 'Manual listing on $n = 1008$ is slow and prone to omissions.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'easy',
        problem: S`Find the number of positive factors of $180 = 2^2 \cdot 3^2 \cdot 5^1$.`,
        steps: [
          { given: S`The prime factorization is $180 = 2^2 \cdot 3^2 \cdot 5^1$, so each positive factor selects an exponent for $2$, $3$, and $5$.` },
          { prompt: S`Number of exponent choices for prime $2$ ($2^0, 2^1, 2^2$):`, accept: [3], explanation: S`$2 + 1 = 3$ choices.`, wrongHint: 'Add $1$ to the exponent of $2$.' },
          { prompt: S`Number of exponent choices for prime $3$ ($3^0, 3^1, 3^2$):`, accept: [3], explanation: S`$2 + 1 = 3$ choices.`, wrongHint: 'Add $1$ to the exponent of $3$.' },
          { prompt: S`Total number of positive factors of $180$:`, accept: [18], explanation: S`$3 \cdot 3 \cdot 2 = 18$ positive factors.`, wrongHint: S`Multiply the three choice counts: $3 \times 3 \times 2$.` }
        ],
        completionMessage: S`Exponent counting finds all $18$ divisors without listing them.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Build the proof that when integer $k$ leaves remainder $5$ upon division by $6$, $k + 3$ leaves remainder $2$.`,
        steps: [
          { content: S`Express $k$ via the division algorithm: $k = 6q + 5$ for some integer $q$.` },
          { content: S`Add $3$ to both sides to obtain $k + 3 = 6q + 8$.` },
          { content: S`Regroup multiples of $6$: $k + 3 = 6(q + 1) + 2$.` },
          { content: S`Note $0 \le 2 < 6$, so the remainder upon division by $6$ is always $2$.` }
        ],
        explanation: S`Writing $k = 6q + 5$ proves the result holds for every valid integer $k$, beyond a single test value.`
      }
    ]
  });

  enrich('gre-quant', 'gre-fractions-percents', {
    definition: {
      html: S`<p><strong>Relative Change and Ratio Scaling:</strong> A ratio $a : b$ scales all parts by a single common multiplier $k$ ($ak$ and $bk$). A percent change of $p\%$ transforms baseline $B$ to $B(1 \pm p/100)$. Converting between parts, wholes, and percent changes always requires naming the denominator.</p>`
    },
    formalDefinitions: [
      {
        term: 'Percent Change Formula',
        symbol: S`$\text{Percent change} = \dfrac{\text{New} - \text{Old}}{\text{Old}} \times 100\%$`,
        definition: S`The denominator is strictly the original (Old) quantity before the change, assuming $\text{Old} \neq 0$.`
      },
      {
        term: 'Ratio Multiplier Representation',
        symbol: S`$a : b : c \implies (ak,\; bk,\; ck),\; k > 0$`,
        definition: S`Assigning one multiplier $k$ converts a ratio into concrete quantities whose total is $(a + b + c)k$.`
      }
    ],
    selfStudyGuide: {
      title: 'Baselines, Cross-Products, and Ratio Multipliers',
      intro: 'Eliminate denominator errors in fraction comparisons and percentage chains.',
      cards: [
        { title: 'Core Task', content: S`Compare positive fractions rapidly, distinguish "percent of" from "percent more than," and turn ratios into solvable equations.` },
        { title: 'Method', content: S`Use cross-multiplication for positive fractions $a/b$ vs $c/d$ ($ad$ vs $bc$). Use $100$ as a smart baseline when only relative percents appear. Write $a : b$ as $ak$ and $bk$.` },
        { title: 'Contrasting Case', content: S`"$150\%$ of $40$" equals $60$, whereas "$150\%$ more than $40$" adds $60$ to $40$ and equals $100$.` },
        { title: 'When This Method Fails', content: S`Cross-multiplying reverses the inequality if either denominator is negative. Verify denominator signs before comparing $ad$ with $bc$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Composing Multiplicative Factors Without Arithmetic Errors',
      intro: 'Keep shifting denominators explicit across multi-step percent and ratio questions.',
      sections: [
        { title: 'Core Argument', content: S`Every percentage is a ratio whose denominator must be tracked. Writing percentage updates as factors $(1 + r)$ replaces repeated additions with associative multiplication.` },
        { title: 'Worked Transfer Chain', content: S`A quantity drops $20\%$ and then rises $25\%$. Multiply factors: $0.80 \times 1.25 = 1.00$. The two changes restore the original amount cleanly regardless of starting size.` },
        { title: 'Check for Understanding', content: S`Before answering a ratio problem, check whether the prompt gives a single part, the difference between parts, or the sum of all parts.` }
      ]
    },
    cliffhanger: {
      question: 'When unknown quantities obey inequalities, absolute values, or powers, which manipulation rules still preserve equivalence?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-algebra-toolkit',
      label: 'Continue to Algebra: Equations, Inequalities, Absolute Value, Exponents'
    },
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`The ratio of apples to oranges is $3 : 5$. After adding $8$ apples, the ratio becomes $1 : 1$. Find the initial number of oranges.`,
        options: [
          'Assign multiplier $k$: write $3k + 8 = 5k$ and solve for $k$',
          'Subtract $3$ from $5$ and add $8$',
          S`Convert $3 : 5$ to $60\%$ and multiply by $8$`,
          'Test $100$ as the total number of fruits'
        ],
        correctIndex: 0,
        explanation: S`Solving $3k + 8 = 5k$ gives $k = 4$, so the initial orange count is $5k = 20$.`,
        wrongExplanations: {
          1: 'That ignores the multiplicative scaling required by a ratio.',
          2: 'Multiplying $0.60$ by $8$ treats the added apples as a total count.',
          3: 'A specific count ($8$ apples added) fixes the total, so you cannot pick $100$ freely.'
        }
      }
    ],
    stepBuilder: [
      {
        difficulty: 'easy',
        question: S`Build the steps to compare $\dfrac{7}{15}$ and $\dfrac{5}{11}$ without computing decimal expansions.`,
        steps: [
          { content: S`Confirm both denominators ($15$ and $11$) are positive so cross-multiplication preserves order.` },
          { content: S`Compute the left cross-product: $7 \times 11 = 77$.` },
          { content: S`Compute the right cross-product: $5 \times 15 = 75$.` },
          { content: S`Since $77 > 75$, conclude $\dfrac{7}{15} > \dfrac{5}{11}$.` }
        ],
        explanation: S`Checking positive denominators guarantees that comparing $ad$ and $bc$ matches comparing $a/b$ and $c/d$.`
      }
    ]
  });

  enrich('gre-quant', 'gre-algebra-toolkit', {
    definition: {
      html: S`<p><strong>Absolute Value and Principal Root:</strong> For any real number $x$, $|x|$ equals the distance from $x$ to $0$, and $\sqrt{x^2} = |x|$. Multiplying or dividing an inequality by a negative number reverses its direction.</p>`
    },
    formalDefinitions: [
      {
        term: 'Principal Square Root Identity',
        symbol: S`$\sqrt{x^2} = |x| \quad (\forall x \in \mathbb{R})$`,
        definition: S`The radical symbol always denotes the nonnegative root, so $\sqrt{(-5)^2} = 5 = |-5|$, never $-5$.`
      },
      {
        term: 'Exponent Product and Power Rules',
        symbol: S`$a^m a^n = a^{m+n},\quad (a^m)^n = a^{mn},\quad a^{-n} = \dfrac{1}{a^n}\; (a \neq 0)$`,
        definition: S`For compatible bases and nonzero denominators, exponents add on multiplication, multiply on repeated powers, and negate on reciprocals.`
      }
    ],
    selfStudyGuide: {
      title: 'Preventing the Three GRE Algebra Traps',
      intro: 'Protect sign flips, negative roots, and exponent bases in every algebraic step.',
      cards: [
        { title: 'Core Task', content: S`Solve linear/quadratic equations, inequalities, absolute values, and exponent comparisons without losing roots or flipping signs.` },
        { title: 'Method', content: S`Factor quadratics using the three special identities. Split $|u| = c$ into $u = c$ and $u = -c$. Verify the sign before multiplying an inequality by a variable.` },
        { title: 'Contrasting Case', content: S`$(x + y)^2 = x^2 + 2xy + y^2$, whereas $(x + y)^2 \neq x^2 + y^2$ whenever $xy \neq 0$. Similarly, $-3^2 = -9$ while $(-3)^2 = 9$.` },
        { title: 'When This Method Fails', content: S`Dividing an inequality by a variable $x$ fails whenever $x$ can be zero or change sign across the permitted domain. Move terms to one side and factor instead.` }
      ]
    },
    universityWalkthrough: {
      title: 'Exact Equivalence in Inequalities and Radicals',
      intro: 'Turn common GRE trap choices into routine sign checks.',
      sections: [
        { title: 'Core Argument', content: S`Quadratic equations allow two sign branches, inequalities react to the sign of any multiplier, and exponents apply strictly to their immediate base unless parentheses group a negative sign.` },
        { title: 'Worked Transfer Chain', content: S`Solve $|2x - 5| \le 9$. Rewrite as $-9 \le 2x - 5 \le 9$, add $5$ across to get $-4 \le 2x \le 14$, and divide by $2 > 0$ to obtain $-2 \le x \le 7$.` },
        { title: 'Check for Understanding', content: S`If $x^2 = y^2$, you can conclude $|x| = |y|$, never $x = y$, because opposite signs have identical squares.` }
      ]
    },
    cliffhanger: {
      question: 'Once the algebra toolkit is reliable, how do you translate messy rate, distance, and work stories into clean systems?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-word-problems',
      label: 'Continue to Word Problems, Rates, and Work'
    },
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`If $xy < 0$ and you want to simplify $x^2 y > x y^2$, what is the safest first step?`,
        options: [
          'Divide both sides by $xy$ and keep the inequality direction unchanged',
          'Factor as $xy(x - y) > 0$ and use the given sign $xy < 0$',
          'Cancel $x$ and $y$ directly to write $x > y$',
          'Square both sides to remove negative values'
        ],
        correctIndex: 1,
        explanation: S`Factoring gives $xy(x - y) > 0$. Since $xy < 0$, the remaining factor must be negative: $x - y < 0$, so $x < y$.`,
        wrongExplanations: {
          0: 'Dividing by a negative number $xy$ reverses the inequality symbol.',
          2: 'Dividing by $xy$ without flipping produces the opposite conclusion.',
          3: 'Squaring is non-injective across negatives and obscures the ordering of $x$ and $y$.'
        }
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Build the steps to solve $|2x - 5| \le 9$.`,
        steps: [
          { content: S`Rewrite the absolute-value bound as a compound inequality: $-9 \le 2x - 5 \le 9$.` },
          { content: S`Add $5$ to all three parts: $-4 \le 2x \le 14$.` },
          { content: S`Divide all three parts by the positive number $2$: $-2 \le x \le 7$.` },
          { content: S`Test endpoints $x = -2$ and $x = 7$ in $|2x - 5|$ to confirm both equal $9$.` }
        ],
        explanation: S`Treating absolute value as distance from zero keeps both branches inside a single chain.`
      }
    ]
  });

  enrich('gre-quant', 'gre-word-problems', {
    definition: {
      html: S`<p><strong>Additive Work Rates and Average Speed:</strong> For distance $D$, constant rate $R$, and time $T$, $D = RT$. Average speed equals total distance divided by total time. When independent workers complete a task in times $t_1$ and $t_2$, their combined work rate is $1/t_1 + 1/t_2$ jobs per unit time.</p>`
    },
    formalDefinitions: [
      {
        term: 'Average Speed Definition',
        symbol: S`$R_{\mathrm{avg}} = \dfrac{D_{\mathrm{total}}}{T_{\mathrm{total}}}$`,
        definition: S`Average speed weights each speed by the time spent traveling at it. Equal distances at speeds $r_1, r_2$ yield the harmonic mean $\frac{2r_1 r_2}{r_1 + r_2}$, which is strictly smaller than the arithmetic mean whenever $r_1 \neq r_2$.`
      },
      {
        term: 'Combined Work Rate',
        symbol: S`$r_{\mathrm{total}} = \dfrac{1}{t_1} + \dfrac{1}{t_2} = \dfrac{1}{t_{\mathrm{together}}}$`,
        definition: S`Work rates (jobs per hour) add linearly when agents work independently without interfering; completion times never add directly.`
      }
    ],
    selfStudyGuide: {
      title: 'Translating Stories Into Structured Tables',
      intro: 'Separate translation from solving so every equation matches the English wording.',
      cards: [
        { title: 'Core Task', content: S`Define variables explicitly with units, translate phrases faithfully, and organize multi-leg motion or work into rate tables.` },
        { title: 'Method', content: S`Build a $D = RT$ row per leg and sum distances or times only in compatible columns. Invert completion times to obtain additive work rates. Plug in smart numbers when variables appear in choices.` },
        { title: 'Contrasting Case', content: S`"Five less than twice $n$" translates to $2n - 5$, whereas "five minus twice $n$" translates to $5 - 2n$.` },
        { title: 'When This Method Fails', content: S`Averaging speeds arithmetically fails whenever the time spent at each speed differs (including equal-distance round trips). Always compute total distance over total time.` }
      ]
    },
    universityWalkthrough: {
      title: 'Conservation of Distance and Job Output',
      intro: 'Use additive quantities (distance, jobs, money) rather than averaging intensive rates.',
      sections: [
        { title: 'Core Argument', content: S`Intensive quantities (speeds, unit prices, work rates per unit time) cannot be blindly averaged or added as times. Convert every statement into extensive totals (miles, total jobs, total dollars) before summing.` },
        { title: 'Worked Transfer Chain', content: S`A trip covers $60\text{ km}$ at $30\text{ km/h}$ ($2\text{ h}$) and returns $60\text{ km}$ at $60\text{ km/h}$ ($1\text{ h}$). Total distance is $120\text{ km}$ and total time is $3\text{ h}$, giving $120 / 3 = 40\text{ km/h}$, below the naive average $45\text{ km/h}$.` },
        { title: 'Check for Understanding', content: S`If machine A finishes a job in $4$ hours and machine B in $12$ hours, together they do $\frac{1}{4} + \frac{1}{12} = \frac{1}{3}$ job per hour, taking $3$ hours.` }
      ]
    },
    cliffhanger: {
      question: 'How does the exact same total-over-count idea govern weighted averages, medians, and spread?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-statistics',
      label: 'Continue to Averages, Spread, and the Normal Curve'
    },
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`Machine A prints a batch in $6$ hours and Machine B prints the same batch in $3$ hours. Working together, how long do they take?`,
        options: [
          'Average the two times: $(6 + 3)/2 = 4.5$ hours',
          'Convert to hourly rates ($1/6$ and $1/3$), add them, and invert',
          'Add the times together: $6 + 3 = 9$ hours',
          'Subtract the faster time from the slower time: $6 - 3 = 3$ hours'
        ],
        correctIndex: 1,
        explanation: S`Rates add: $1/6 + 1/3 = 1/2$ batch per hour, so together they finish in $2$ hours.`,
        wrongExplanations: {
          0: 'Working together must finish strictly faster than the faster machine alone ($3$ hours).',
          2: 'Adding times slows the team down instead of combining output.',
          3: 'Subtracting times gives $3$ hours, matching B alone as if A contributed nothing.'
        }
      }
    ],
    stepBuilder: [
      {
        difficulty: 'easy',
        question: S`Build the steps to compute the round-trip average speed for $60\text{ km}$ out at $30\text{ km/h}$ and $60\text{ km}$ back at $60\text{ km/h}$.`,
        steps: [
          { content: S`Compute outbound time: $60 / 30 = 2\text{ hours}$.` },
          { content: S`Compute return time: $60 / 60 = 1\text{ hour}$.` },
          { content: S`Sum totals: $120\text{ km}$ total distance and $3\text{ hours}$ total time.` },
          { content: S`Divide total distance by total time: $120 / 3 = 40\text{ km/h}$.` }
        ],
        explanation: S`Total distance divided by total time prevents the equal-distance average-speed trap.`
      }
    ]
  });

  enrich('gre-quant', 'gre-statistics', {
    definition: {
      html: S`<p><strong>Mean as Total, Spread, and Normal Bands:</strong> For data $x_1, \dots, x_n$, the mean satisfies $\sum x_i = n\bar{x}$. The median splits the sorted list in half. Standard deviation measures typical distance from the mean; adding a constant shifts the mean while leaving standard deviation unchanged.</p>`
    },
    formalDefinitions: [
      {
        term: 'Sum Form of the Mean',
        symbol: S`$\sum_{i=1}^n x_i = n\bar{x}$`,
        definition: S`Every arithmetic mean problem translates directly into a sum equation, making group merges and missing-value problems linear.`
      },
      {
        term: 'Location vs. Scale Transformations',
        symbol: S`$\mathrm{SD}(x + c) = \mathrm{SD}(x),\quad \mathrm{SD}(ax) = |a|\,\mathrm{SD}(x)$`,
        definition: S`Shifting all values by a constant $c$ leaves spread unchanged. Multiplying all values by $a$ scales standard deviation by $|a|$.`
      }
    ],
    selfStudyGuide: {
      title: 'Reading Center, Spread, and Distribution Shape',
      intro: 'Handle mean sums, weighted averages, quartiles, and normal-curve bands systematically.',
      cards: [
        { title: 'Core Task', content: S`Convert mean prompts to totals, compare standard deviations without full calculation, and apply approximate $68\text{–}95$ normal bands.` },
        { title: 'Method', content: S`Replace every average with $\text{count} \times \text{mean}$. Sort before reading medians or quartiles. Judge SD visually by how far values scatter from the mean.` },
        { title: 'Contrasting Case', content: S`Adding $10$ to every score raises both mean and median by $10$, while keeping range, IQR, and standard deviation identical.` },
        { title: 'When This Method Fails', content: S`The $68\text{–}95$ empirical rule applies only to approximately normal distributions. Never apply those percentages to heavily skewed data or arbitrary lists.` }
      ]
    },
    universityWalkthrough: {
      title: 'Invariance of Spread Under Shifts',
      intro: 'Compare distributions visually in QC before touching a calculator.',
      sections: [
        { title: 'Core Argument', content: S`Standard deviation depends strictly on deviations $x_i - \bar{x}$ from the mean. Constant shifts cancel in every deviation, and extreme outliers inflate SD faster than middle values.` },
        { title: 'Worked Transfer Chain', content: S`Group A has $10$ scores averaging $80$ (sum $800$). Group B has $30$ scores averaging $90$ (sum $2700$). Combined sum is $3500$ across $40$ scores, giving weighted mean $87.5$, pulled closer to the larger group B.` },
        { title: 'Check for Understanding', content: S`A mean above the median often reflects a long right tail or high outlier, because extreme values pull the sum more strongly than the middle rank.` }
      ]
    },
    cliffhanger: {
      question: 'When outcomes are uncertain or groups overlap, how do we count the exact denominator of a probability?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-counting-probability',
      label: 'Continue to Probability, Counting, and Overlapping Sets'
    },
    strategySelect: [
      {
        difficulty: 'easy',
        scenario: S`Compare the standard deviation of $\{2, 4, 6, 8\}$ with $\{102, 104, 106, 108\}$ in a QC question.`,
        options: [
          'Compute both squared-deviation tables completely',
          'Recognize the second list adds $100$ to every entry, so SD is identical',
          'Choose the second list because its numbers are larger',
          'Choose (D) because the means differ'
        ],
        correctIndex: 1,
        explanation: S`Adding a constant shifts every value and the mean identically, preserving every deviation and yielding equal standard deviations (C).`,
        wrongExplanations: {
          0: 'Full variance calculations waste time when translation invariance settles equality immediately.',
          2: 'Spread measures dispersion around the mean, not the size of the entries.',
          3: 'Both lists are concrete sets of numbers with fixed deviations.'
        }
      }
    ],
    stepBuilder: [
      {
        difficulty: 'easy',
        question: S`Build the steps to compute the combined average of $10$ scores with mean $80$ and $30$ scores with mean $90$.`,
        steps: [
          { content: S`Convert the first group to a sum: $10 \times 80 = 800$.` },
          { content: S`Convert the second group to a sum: $30 \times 90 = 2700$.` },
          { content: S`Add totals and counts: sum $= 3500$, count $= 40$.` },
          { content: S`Divide total sum by total count: $3500 / 40 = 87.5$.` }
        ],
        explanation: S`Converting means to sums handles unequal group sizes cleanly.`
      }
    ]
  });

  enrich('gre-quant', 'gre-counting-probability', {
    definition: {
      html: S`<p><strong>Sample Space, Complements, and Inclusion-Exclusion:</strong> For equally likely outcomes, $P(E) = |E|/|S|$. Complements obey $P(\text{at least one}) = 1 - P(\text{none})$. For any two events or sets, $|A \cup B| = |A| + |B| - |A \cap B|$.</p>`
    },
    formalDefinitions: [
      {
        term: 'Complement Rule',
        symbol: S`$P(E) = 1 - P(E^c)$`,
        definition: S`When computing "at least one" directly requires summing multiple overlapping cases, subtract the probability of zero occurrences from $1$.`
      },
      {
        term: 'Two-Set Inclusion-Exclusion',
        symbol: S`$|A \cup B| = |A| + |B| - |A \cap B|$`,
        definition: S`Subtracting the overlap removes the double-counting of elements belonging to both $A$ and $B$.`
      }
    ],
    selfStudyGuide: {
      title: 'Choosing Slots, Combinations, and Complements',
      intro: 'Fix the reference group and decide whether order matters before writing any formula.',
      cards: [
        { title: 'Core Task', content: S`Distinguish permutations from combinations, apply complement counting to "at least one" prompts, and track two-set overlaps.` },
        { title: 'Method', content: S`Draw slots and ask whether swapping two picks creates a new outcome. Use a $2 \times 2$ table for two overlapping categories. Multiply conditional probabilities along sequential branches.` },
        { title: 'Contrasting Case', content: S`Picking a President and Secretary from $6$ people gives $6 \cdot 5 = 30$ ordered pairs. Picking a $2$-person committee gives $\binom{6}{2} = 15$ unordered pairs.` },
        { title: 'When This Method Fails', content: S`Adding $P(A) + P(B)$ overcounts whenever $A$ and $B$ can happen together. Subtract $P(A \cap B)$ unless the events are strictly mutually exclusive.` }
      ]
    },
    universityWalkthrough: {
      title: 'Conditioning Shrinks the Sample Space',
      intro: 'Track denominators carefully in multi-stage draws and overlapping sets.',
      sections: [
        { title: 'Core Argument', content: S`Every probability depends on its conditioning event. Without replacement, each draw alters both remaining counts and the denominator.` },
        { title: 'Worked Transfer Chain', content: S`Select $2$ people from $4$ analysts and $2$ managers. Out of $\binom{6}{2} = 15$ pairs, $\binom{4}{2} = 6$ contain zero managers. Thus $P(\text{at least one manager}) = 1 - \frac{6}{15} = \frac{9}{15} = \frac{3}{5}$.` },
        { title: 'Check for Understanding', content: S`Always verify the sum of mutually exclusive regions in a $2 \times 2$ table matches the grand total.` }
      ]
    },
    cliffhanger: {
      question: 'How do hidden constraints and subtraction moves resolve geometric figures that are not drawn to scale?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-geometry',
      label: 'Continue to Geometry: Angles, Triangles, Circles, Solids'
    },
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A committee of $2$ is chosen at random from $4$ analysts and $2$ managers. Find the probability of selecting at least one manager.`,
        steps: [
          { given: S`Total unordered pairs: $\binom{6}{2} = \dfrac{6 \cdot 5}{2} = 15$.` },
          { prompt: S`Number of pairs containing zero managers ($\binom{4}{2}$):`, accept: [6], explanation: S`$\frac{4 \cdot 3}{2} = 6$ all-analyst pairs.`, wrongHint: S`Compute $\binom{4}{2} = (4 \times 3)/2$.` },
          { prompt: S`Probability of zero managers (fraction or decimal):`, accept: ['6/15', '2/5', 0.4], tolerance: 1e-6, explanation: S`$\frac{6}{15} = \frac{2}{5} = 0.4$.`, wrongHint: 'Divide all-analyst pairs ($6$) by total pairs ($15$).' },
          { prompt: S`Probability of at least one manager (fraction or decimal):`, accept: ['3/5', '9/15', 0.6], tolerance: 1e-6, explanation: S`$1 - \frac{2}{5} = \frac{3}{5} = 0.6$.`, wrongHint: 'Subtract the zero-manager probability from $1$.' }
        ],
        completionMessage: S`Complement counting avoids case splitting and returns $\frac{3}{5}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'easy',
        question: S`Build the steps to count students taking at least one of French ($20$) or Spanish ($18$) when $7$ take both.`,
        steps: [
          { content: S`Identify the two group sizes: $|F| = 20$ and $|S| = 18$.` },
          { content: S`Sum both groups to start: $20 + 18 = 38$, noting dual-enrolled students are counted twice.` },
          { content: S`Subtract the overlap once: $38 - 7 = 31$.` },
          { content: S`Check: $13$ French-only $+ 11$ Spanish-only $+ 7$ both $= 31$.` }
        ],
        explanation: S`Inclusion-exclusion corrects the double-counting of the intersection.`
      }
    ]
  });

  enrich('gre-quant', 'gre-geometry', {
    definition: {
      html: S`<p><strong>Triangle Inequality and Subtraction Method:</strong> For any triangle with side lengths $a, b, c$, each side satisfies $|a - b| < c < a + b$. Areas of irregular shaded regions equal a simple enclosing shape minus the unshaded cutouts.</p>`
    },
    formalDefinitions: [
      {
        term: 'Triangle Inequality',
        symbol: S`$|a - b| < c < a + b$`,
        definition: S`The third side length $c$ lies strictly between the positive difference and the sum of the other two sides. Degenerate equality yields a flat segment rather than a triangle.`
      },
      {
        term: 'Special Right Triangles',
        symbol: S`$45\text{–}45\text{–}90:\; 1:1:\sqrt{2},\quad 30\text{–}60\text{–}90:\; 1:\sqrt{3}:2$`,
        definition: S`Recognizing these side ratios computes missing altitudes, diagonals, and triangle areas immediately without invoking trigonometry.`
      }
    ],
    selfStudyGuide: {
      title: 'Separating Given Facts From Sketch Appearance',
      intro: 'Treat geometric figures as topological relationships unless exact measures are labeled.',
      cards: [
        { title: 'Core Task', content: S`Apply angle sums, triangle side bounds, special right triangles, circle formulas, and volume formulas strictly from stated constraints.` },
        { title: 'Method', content: S`Draw auxiliary radii or altitudes to reveal hidden right triangles. Compute shaded regions as whole minus cutouts. Test extreme flattened or stretched shapes in QC.` },
        { title: 'Contrasting Case', content: S`Two sides of lengths $5$ and $8$ admit a wide range of third sides ($3 < c < 13$) and areas (up to maximum $20$ at a right angle), so appearance never fixes an unlabeled angle.` },
        { title: 'When This Method Fails', content: S`Trusting visual proportions fails on GRE geometric sketches because they need not be drawn to scale. Only stated lengths, angle marks, and parallel markings are guaranteed.` }
      ]
    },
    universityWalkthrough: {
      title: 'Extremal Thinking in Geometric QC',
      intro: 'Flex hinges mentally to test whether geometric comparisons are fixed.',
      sections: [
        { title: 'Core Argument', content: S`Fixing two sides of a triangle leaves the included angle $\theta$ free on $(0^\circ, 180^\circ)$. Area peaks at $\theta = 90^\circ$ and shrinks toward zero at both extremes.` },
        { title: 'Worked Transfer Chain', content: S`A circle of radius $3$ sits inscribed inside a $6 \times 6$ square. Square area is $36$ and circle area is $9\pi \approx 28.26$, leaving shaded corner area $36 - 9\pi \approx 7.74$.` },
        { title: 'Check for Understanding', content: S`Confirm whether a prompt asks for radius or diameter, and area or circumference, before plugging into $\pi r^2$ or $2\pi r$.` }
      ]
    },
    cliffhanger: {
      question: 'When figures move onto a coordinate grid or data chart, which assumptions flip from approximate to strictly to scale?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-coordinate-data',
      label: 'Continue to Coordinate Plane and Data Interpretation'
    },
    fadedExamples: [
      {
        difficulty: 'easy',
        problem: S`A circle of radius $3$ is inscribed in a square of side $6$. Approximate the shaded area outside the circle (use $\pi = 3.14$), and find a second circle's radius.`,
        steps: [
          { given: S`Enclosing square area: $6^2 = 36$.` },
          { prompt: S`Approximate circle area ($3.14 \times 3^2$):`, accept: [28.26], tolerance: 0.05, explanation: S`$3.14 \times 9 = 28.26$.`, wrongHint: 'Multiply $3.14$ by $9$.' },
          { prompt: S`Approximate shaded region area ($36 - 28.26$):`, accept: [7.74], tolerance: 0.05, explanation: S`$36 - 28.26 = 7.74$.`, wrongHint: 'Subtract the circle area from $36$.' },
          { prompt: S`Exact radius of a circle whose area is $16\pi$:`, accept: [4], explanation: S`$\pi r^2 = 16\pi \implies r^2 = 16 \implies r = 4$.`, wrongHint: 'Take the positive square root of $16$.' }
        ],
        completionMessage: S`Subtracting unshaded cutouts keeps irregular-area problems straightforward.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'easy',
        question: S`Build the steps to determine the valid range for the third side $c$ of a triangle with sides $5$ and $9$.`,
        steps: [
          { content: S`Compute the positive difference: $9 - 5 = 4$.` },
          { content: S`Compute the sum: $9 + 5 = 14$.` },
          { content: S`Write the strict triangle inequality: $4 < c < 14$.` },
          { content: S`Reject boundary values $c = 4$ and $c = 14$ because they collapse to a line segment.` }
        ],
        explanation: S`Strict inequalities enforce non-degenerate triangle geometry.`
      }
    ]
  });

  enrich('gre-quant', 'gre-coordinate-data', {
    definition: {
      html: S`<p><strong>Coordinate Lines and Scaled Data Graphs:</strong> Between $(x_1, y_1)$ and $(x_2, y_2)$ with $x_2 \neq x_1$, slope is $m = (y_2 - y_1)/(x_2 - x_1)$ and distance is $\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. Coordinate systems and data charts are drawn to scale, with units and baselines read directly from their axes.</p>`
    },
    formalDefinitions: [
      {
        term: 'Slope and Perpendicularity',
        symbol: S`$m = \dfrac{y_2 - y_1}{x_2 - x_1},\quad m_\perp = -\dfrac{1}{m}\; (m \neq 0)$`,
        definition: S`Parallel lines share identical slopes (or are both vertical); perpendicular non-vertical lines have negative-reciprocal slopes.`
      },
      {
        term: 'Data Axis Unit Check',
        symbol: S`$\text{Value} = (\text{reading}) \times (\text{axis scale factor})$`,
        definition: S`Always multiply chart readings by axis units (thousands, millions, percent of subgroup) before calculating ratios or percent changes.`
      }
    ],
    selfStudyGuide: {
      title: 'Reading Axes, Slopes, and Data Baselines',
      intro: 'Extract exact units from charts and turn coordinate pairs directly into right triangles.',
      cards: [
        { title: 'Core Task', content: S`Compute slope, intercepts, midpoint, and distance cleanly, and read titles, axes, legends, and denominators on data charts.` },
        { title: 'Method', content: S`Sketch a right triangle between two points for distance and slope. On charts, record the title and unit label before reading any bar, then estimate before multiplying.` },
        { title: 'Contrasting Case', content: S`Increasing from $40$ thousand to $60$ thousand is a $50\%$ increase relative to $40$, whereas dropping from $60$ to $40$ is a $33.3\%$ decrease relative to $60$.` },
        { title: 'When This Method Fails', content: S`Extrapolating a bar chart beyond its final displayed year assumes an unstated trend. Stick strictly to relationships supported by the displayed domain.` }
      ]
    },
    universityWalkthrough: {
      title: 'Connecting Slope Geometry to Percent Change on Charts',
      intro: 'Prevent denominator swaps in multi-question Data Interpretation sets.',
      sections: [
        { title: 'Core Argument', content: S`Data charts encode exact ratios, while percent-change questions test whether you anchor the denominator on the earlier/reference bar rather than the later bar.` },
        { title: 'Worked Transfer Chain', content: S`Line through $(2, 5)$ and $(6, 17)$ has slope $m = (17 - 5)/(6 - 2) = 12/4 = 3$. Substituting $(2, 5)$ into $y = 3x + b$ yields $b = -1$, so $y = 3x - 1$.` },
        { title: 'Check for Understanding', content: S`Before comparing two pie charts, confirm whether their totals match; identical slice angles represent equal quantities only when the whole pies share the same total.` }
      ]
    },
    cliffhanger: {
      question: 'Can you select the right model, check its assumptions, and solve mixed unfamiliar problems across all four formats?',
      targetModuleId: 'gre-quant',
      targetTopicId: 'gre-models-transfer',
      label: 'Continue to Mixed Quant: Choose and Check the Model'
    },
    strategySelect: [
      {
        difficulty: 'easy',
        scenario: S`A bar chart shows sales (in thousands) rising from $40$ in January to $60$ in April. Find the percent increase.`,
        options: [
          'Divide the difference $20$ by the final value $60$',
          'Divide the difference $20$ by the initial value $40$',
          S`Subtract $60 - 40$ and report $20\%$`,
          S`Multiply $60 \times 40$ and divide by $100$`
        ],
        correctIndex: 1,
        explanation: S`Percent increase divides change by the starting value: $(60 - 40)/40 = 0.50 = 50\%$.`,
        wrongExplanations: {
          0: 'Dividing by $60$ computes the percentage relative to April rather than January.',
          2: 'The raw difference is $20$ thousand dollars, not $20$ percent.',
          3: 'Multiplying the two readings ignores the definition of percent change.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'easy',
        problem: S`A line passes through $(2, 5)$ and $(6, 17)$. Find its slope, $y$-intercept, and a segment length.`,
        steps: [
          { given: S`Slope formula: $m = \dfrac{y_2 - y_1}{x_2 - x_1}$.` },
          { prompt: S`Enter the slope $m$:`, accept: [3], explanation: S`$\frac{17 - 5}{6 - 2} = \frac{12}{4} = 3$.`, wrongHint: 'Divide $12$ by $4$.' },
          { prompt: S`Enter the $y$-intercept $b = 5 - 3(2)$:`, accept: [-1], explanation: S`$5 - 6 = -1$.`, wrongHint: 'Compute $5 - 6$.' },
          { prompt: S`Distance between $(2, 5)$ and $(5, 9)$:`, accept: [5], explanation: S`$\sqrt{(5 - 2)^2 + (9 - 5)^2} = \sqrt{9 + 16} = 5$.`, wrongHint: 'Apply the Pythagorean theorem to legs $3$ and $4$.' }
        ],
        completionMessage: S`The line is $y = 3x - 1$, and the $3\text{–}4\text{–}5$ right triangle gives distance $5$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'easy',
        question: S`Build the reading protocol for a Data Interpretation question.`,
        steps: [
          { content: S`Read the chart title, axes, legend, and unit multiplier (e.g., thousands).` },
          { content: S`Identify which exact bars or slices the prompt references and which is the baseline.` },
          { content: S`Estimate the answer magnitude from the scale before computing.` },
          { content: S`Compute with the exact baseline and verify the answer matches the requested unit.` }
        ],
        explanation: S`Checking units and baselines before computing prevents the most common chart-reading errors.`
      }
    ]
  });

  enrich('gre-quant', 'gre-models-transfer', {
    definition: {
      html: S`<p><strong>Transfer Modeling Loop:</strong> Solving an unfamiliar quantitative prompt requires four explicit actions: specify variables and constraints, select a matching model (proportion, equation, similarity, or conditional probability), solve using the lightest valid method, and check domain, units, and boundary cases.</p>`
    },
    formalDefinitions: [
      {
        term: 'Model Validity Check',
        symbol: S`$\text{Domain},\; \text{Units},\; \text{Limiting Case}$`,
        definition: S`A solution is valid only if it satisfies all original domain restrictions, carries the requested unit, and behaves sensibly at boundary cases.`
      },
      {
        term: 'Shortcut Scope Condition',
        symbol: S`$\text{Hypotheses of shortcut} \subseteq \text{Given constraints}$`,
        definition: S`Before applying a shortcut (such as uniform scaling, cross-multiplication, or equal-distance harmonic mean), verify every condition required by that shortcut holds in the current prompt.`
      }
    ],
    selfStudyGuide: {
      title: 'Choosing and Verifying Unfamiliar Models',
      intro: 'Unify arithmetic, algebra, geometry, and probability inside one verification loop.',
      cards: [
        { title: 'Core Task', content: S`Classify the mathematical structure inside a novel scenario before selecting any formula or strategy.` },
        { title: 'Method', content: S`Write the target quantity and its unit, test whether relationships are proportional, affine, quadratic, geometric, or conditional, solve, and plug back into the scenario.` },
        { title: 'Contrasting Case', content: S`Adding pure acid to a mixture increases both numerator (acid) and denominator (total volume). Treating the denominator as constant produces the wrong concentration.` },
        { title: 'When This Method Fails', content: S`Relying on surface keywords ("average," "increase," "similar") fails when underlying assumptions shift. Check the actual denominator, scaling exponent, or independence claim every time.` }
      ]
    },
    universityWalkthrough: {
      title: 'Auditing Shortcut Assumptions Under Mixed Conditions',
      intro: 'Move seamlessly from textbook templates to unseen transfer problems.',
      sections: [
        { title: 'Core Argument', content: S`Errors on mixed assessments come primarily from misidentifying the model or applying a valid formula outside its scope rather than arithmetic slips.` },
        { title: 'Worked Transfer Chain', content: S`Start with $10\text{ L}$ of $40\%$ acid ($4\text{ L}$ acid). Adding $x\text{ L}$ of pure acid gives $\frac{4 + x}{10 + x} = 0.50$. Solving $4 + x = 5 + 0.5x$ yields $0.5x = 1 \implies x = 2\text{ L}$. Check: $6/12 = 0.50$.` },
        { title: 'Check for Understanding', content: S`Whenever you finish a mixed problem, state one condition that would break your chosen method.` }
      ]
    },
    cliffhanger: {
      question: 'Want to review the foundational meanings behind every transfer move you just practiced?',
      targetModuleId: 'mathematical-meaning',
      targetTopicId: 'models-evidence-and-limits',
      label: 'Revisit Models, Checks, and Evidence'
    },
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A $10$-liter solution is $40\%$ acid. Find how many liters $x$ of pure acid must be added to reach a $50\%$ acid concentration.`,
        steps: [
          { given: S`Initial acid volume: $0.40 \times 10 = 4\text{ L}$. After adding $x\text{ L}$ of pure acid, concentration is $\dfrac{4 + x}{10 + x} = 0.5$.` },
          { prompt: S`Cross-multiply to get $4 + x = 5 + 0.5x$, then simplify to $0.5x = c$. Enter $c$:`, accept: [1], explanation: S`$5 - 4 = 1$, so $0.5x = 1$.`, wrongHint: 'Subtract $4$ from $5$ and subtract $0.5x$ from $x$.' },
          { prompt: S`Solve $0.5x = 1$ for $x$ (liters of pure acid):`, accept: [2], explanation: S`$x = 1 / 0.5 = 2\text{ L}$.`, wrongHint: 'Divide $1$ by $0.5$.' },
          { prompt: S`Verify final concentration $\dfrac{4 + 2}{10 + 2}$ as a decimal:`, accept: [0.5], tolerance: 1e-6, explanation: S`$\frac{6}{12} = 0.50 = 50\%$.`, wrongHint: 'Compute $6 / 12$.' }
        ],
        completionMessage: S`Updating both numerator and denominator ensures the mixture hits $50\%$ exactly at $x = 2\text{ L}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the four-stage modeling loop for solving an unfamiliar mixed quantitative problem.`,
        steps: [
          { content: S`Specify the target quantity, units, and every constraint stated in the prompt.` },
          { content: S`Select a matching mathematical model and verify its shortcut conditions hold.` },
          { content: S`Solve using the lightest valid method (algebra, smart numbers, estimation, or factoring).` },
          { content: S`Check the solution against the original scenario, units, and boundary values.` }
        ],
        explanation: S`Explicit specification and final verification eliminate silent model-selection errors.`
      }
    ]
  });
})();
