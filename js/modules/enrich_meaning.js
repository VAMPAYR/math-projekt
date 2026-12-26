/* Original curriculum enrichment for mathematical-meaning. */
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

    if (!topic.__enrichedMeaning) {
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

      topic.__enrichedMeaning = true;
    }

    return true;
  }

  /* =====================================================================
     mathematical-meaning (6 topics)
     Original exercises[0], exercises[1], and freeResponse[0] stay untouched.
     ===================================================================== */

  enrich('mathematical-meaning', 'operations-and-quantities', {
    forceAppend: true,
    hook: {
      html: S`<div class="callout callout-puzzle"><h4>Example: Two Interpretations of One Quotient</h4><p>Both problems evaluate to $4$: dividing $12$ liters equally among $3$ containers gives $4$ liters per container, while dividing $12$ liters into $3$-liter jugs gives $4$ jugs. The numerical quotient is the same, and the units specify which quantity $4$ measures.</p></div>`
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
      html: S`<div class="callout callout-tip"><h4>Unit-First Check</h4><p>Write the unit beside every number before choosing an operation. If your proposed sum adds meters to seconds, stop and look for a rate or conversion factor.</p></div><div class="callout callout-warning"><h4>Check Operation Order</h4><p>Real multiplication is commutative ($ab = ba$), whereas combined operations such as scaling followed by addition, function composition, and matrix multiplication generally depend on order.</p></div>`
    },
    selfStudyGuide: {
      title: 'Reading Operations Through Units',
      intro: 'Treat each arithmetic symbol as a relation between quantities.',
      cards: [
        { title: 'Core Task', content: S`Identify what each quantity measures, state its unit, and predict the unit of the required answer before computing.` },
        { title: 'Method', content: S`Match the problem structure to the operation: combine like quantities with addition, find differences with subtraction, scale or accumulate constant rates with multiplication, and partition or measure equal units with division.` },
        { title: 'Contrasting Case', content: S`Compare $15\text{ km/h} \times 2\text{ h} = 30\text{ km}$ with $15\text{ km} + 2\text{ h}$. The first cancels hours; the second has no meaning without a model.` },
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
        question: S`A hose delivers $45$ liters uniformly in $9$ minutes. Order the steps to find the volume delivered in $4$ minutes.`,
        steps: [
          { content: S`Identify the known ratio: $45\text{ L}$ corresponds to $9\text{ min}$.` },
          { content: S`Divide to find the unit rate: $45\text{ L} / 9\text{ min} = 5\text{ L/min}$.` },
          { content: S`Multiply the unit rate by the new duration: $5\text{ L/min} \times 4\text{ min} = 20\text{ L}$.` },
          { content: S`Verify units: minutes cancel and the remaining unit is liters.` }
        ],
        explanation: S`Converting to a unit rate first isolates the scaling factor and keeps the units consistent.`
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
      html: S`<div class="callout callout-puzzle"><h4>Example: A Lost Solution</h4><p>Dividing both sides of $x^2 = 5x$ by $x$ produces $x = 5$, which omits the valid solution $x = 0$ because division by $x$ assumes $x \neq 0$. Each algebraic transformation must be checked for excluded cases and extraneous candidates.</p></div>`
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
        definition: S`Over the real numbers, a product equals zero precisely when at least one factor equals zero. Factoring preserves the zero root that dividing by a variable removes.`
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
        { title: 'Contrasting Case', content: S`Adding $3$ to both sides of $x - 3 = 7$ is reversible over $\mathbb{R}$. Squaring both sides of $\sqrt{x + 6} = x$ merges positive and negative values of $x$, so $x = -2$ emerges as a false candidate.` },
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
      question: 'When a rule is not one-to-one, how do tables, graphs, and domain restrictions specify the relation?',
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
        explanation: S`Setting each factor to zero gives $x = 0$ and $x = 7$ without discarding the zero root.`,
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
          { content: S`Squaring is two-to-one on $\mathbb{R}$, so both positive and negative square roots satisfy the equation.` },
          { content: S`Take square roots with both signs: $x - 2 = 3$ or $x - 2 = -3$.` },
          { content: S`Add $2$ to both sides of each branch to get $x = 5$ or $x = -1$.` },
          { content: S`Verify both candidates in the original equation: $3^2 = 9$ and $(-3)^2 = 9$.` }
        ],
        explanation: S`Keeping both signs when reversing a square preserves the entire solution set.`
      }
    ],
    flashCards: [
      { type: 'define', front: 'When is a function one-to-one (injective)?', back: 'When f(a) = f(b) implies a = b on the stated domain: no two distinct inputs share the same output.' },
      { type: 'why', front: 'Why can dividing both sides of an equation by x break equivalence?', back: 'Because division requires x to be nonzero, deleting x = 0 if it was a valid solution.' },
      { type: 'how', front: 'How do you handle a non-injective step such as squaring both sides?', back: 'Track domain constraints before squaring and substitute every candidate solution back into the original equation.' }
    ]
  });

  enrich('mathematical-meaning', 'functions-and-representations', {
    forceAppend: true,
    hook: {
      html: S`<div class="callout callout-puzzle"><h4>Example: Two Formulas Matching One Table</h4><p>Both the linear function $f(x) = 1 + 2x$ and the quadratic function $g(x) = 1 + 2x + x(x - 1)$ pass through $(0, 1)$ and $(1, 3)$, while at $x = 2$ they give $f(2) = 5$ and $g(2) = 7$. A finite set of data points constrains a function without determining it uniquely.</p></div>`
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
      intro: 'Move among representations while tracking what each view reveals and hides.',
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
      html: S`<div class="callout callout-puzzle"><h4>Example: Successive Percent Changes</h4><p>Increasing a $100$-dollar price by $20\%$ and then decreasing the new price by $20\%$ gives $100 \times 1.20 \times 0.80 = 96$ dollars. Because the second $20\%$ applies to the increased base of $120$ dollars, the two percentage changes do not cancel.</p></div>`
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
      html: S`<div class="callout callout-puzzle"><h4>Example: Order Dependence in Operations</h4><p>Real multiplication satisfies $ab = ba$, whereas composed operations generally depend on order. Doubling $3$ and adding $1$ gives $7$, while adding $1$ to $3$ and doubling gives $8$, so operation order must be verified before rearranging expressions.</p></div>`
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
        { title: 'Core Argument', content: S`An argument transfers from real numbers to matrices or functions only when every axiom used in the proof still holds in the target setting. Commutativity fails in general matrix multiplication, while associativity $(AB)C = A(BC)$ continues to hold.` },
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
      html: S`<div class="callout callout-puzzle"><h4>Example: Finite Checks and a Counterexample</h4><p>The polynomial $p(n) = n^2 + n + 41$ produces prime values $41, 43, 47, 53$ for $n = 0, 1, 2, 3$. At $n = 40$, however, $p(40) = 40^2 + 40 + 41 = 41(40 + 1) = 41^2$, which is composite. One counterexample disproves a universal statement.</p></div>`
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
      intro: 'Match the strength of your conclusion to the evidence you hold.',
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
      question: 'How do algebraic variables represent unknown quantities while keeping units and operations consistent?',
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
})();
