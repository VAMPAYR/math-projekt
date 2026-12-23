/* Suggested connections between lessons. These are paths, not a claim that
   all prerequisites are linear or that the full examination is covered. */
(function () {
  const stages = [
    { title: '1. Quantities and reasoning', description: 'Make sense of operations, units, statements, and proof before using them in models.', items: [
      ['foundations', 'number-systems', 'What number systems permit and why division needs a nonzero divisor.'],
      ['foundations', 'basic-arithmetic', 'Use operations as relationships between quantities, not only as procedures.'],
      ['foundations', 'factors-primes-divisibility', 'See the multiplicative structure of whole numbers.'],
      ['foundations', 'ratios-percents-rates', 'Compare quantities by scale, and name the base of every percent.'],
      ['mathematical-meaning', null, 'Explore what operations, functions, equality, and models mean across different situations.'],
      ['foundations', 'proof-techniques', 'Distinguish examples from arguments that cover every allowed case.']
    ] },
    { title: '2. Equations, shape, and functions', description: 'Translate a situation into constraints; use diagrams and equations to check each other.', items: [
      ['beginning-algebra', 'linear-equations-one-var', 'Use equality-preserving operations to solve and check an equation.'],
      ['beginning-algebra', 'modeling-with-equations', 'Turn a described situation into an equation with named units.'],
      ['beginning-algebra', 'systems-linear', 'Find conditions that hold together and interpret intersections.'],
      ['geometry', 'triangles', 'Use triangle relationships only under their stated assumptions.'],
      ['geometry', 'geometric-proof', 'Build a chain of reasons from given facts to a conclusion.'],
      ['geometry', 'transformations-symmetry', 'Describe congruence and symmetry through motions.'],
      ['intermediate-algebra', 'inequalities-sign-charts', 'Solve inequalities by tracking the signs of factors.'],
      ['precalculus', 'functions-domain-range', 'Treat a function as a rule with an explicit domain and outputs.'],
      ['precalculus', 'systems-matrices', 'Use matrices as a first language for linear systems.']
    ] },
    { title: '3. Oscillation and change', description: 'Angles, limits, derivatives, and integrals provide complementary descriptions of motion and accumulation.', items: [
      ['trigonometry', 'right-triangle-ratios', 'See why a side ratio depends only on the angle.'],
      ['trigonometry', 'unit-circle', 'Connect angle, coordinates, and periodic motion.'],

      ['trigonometry', 'trig-graphs-inverse', 'Understand periodic graphs and inverse-function branches.'],
      ['calculus-1', 'limits-continuity', 'Explain a limiting value before applying derivative and integral rules.'],
      ['calculus-1', 'derivatives', 'Interpret a derivative as local rate and linear approximation.'],
      ['calculus-1', 'linearization-differentials', 'Estimate values and errors with a tangent line.'],
      ['calculus1', 'integration-ftc', 'Connect rates to signed accumulation and initial conditions.'],
      ['calculus2', 'choosing-convergence-tests', 'Decide whether an infinite sum has a value.'],
      ['calculus-2', 'taylor-series', 'Approximate locally and check the range and error.']
    ] },
    { title: '4. Mathematical methods', description: 'Linear maps, differential equations, vector calculus, and probability branch from the earlier tools and meet again in physical models.', items: [
      ['calculus-3', 'vectors', 'Represent magnitude, direction, and components.'],
      ['calculus3', 'vector-fields-line-integrals', 'Describe fields and accumulation along paths.'],
      ['calculus3', 'stokes-divergence-theorems', 'Relate what happens inside a region to what crosses its boundary.'],
      ['linear-algebra', 'vectors-span-independence', 'Ask which vectors a set of directions can reach.'],
      ['linear-algebra', 'linear-maps-matrices', 'Read a matrix as a map that moves space.'],
      ['linear-algebra', 'eigenvalues-diagonalization', 'Find the directions that a map only stretches.'],
      ['calculus2', 'first-order-differential-equations', 'Use a rate law and an initial condition to predict change.'],
      ['probability-statistics', 'random-variables', 'Model outcomes, expectations, and uncertainty.'],
      ['probability-statistics', 'continuous-distributions', 'Use area under a density as probability.'],
      ['landau-math', 'complex-phase', 'Use complex numbers to represent phase and oscillation.'],
      ['landau-math', 'eigenmodes', 'Use eigenvectors and eigenvalues to study modes.'],
      ['landau-math', 'differential-equations', 'Connect differential equations with initial and boundary conditions.'],
      ['landau-math', 'vector-integral-theorems', 'Relate local field behavior to boundary integrals.'],
      ['landau-math', 'fourier-analysis', 'Decompose functions into oscillatory components.'],
      ['landau-math', 'variational-calculus', 'Turn a stationary functional into an equation of motion.'],
      ['landau-math', 'pde-green-functions', 'Represent distributed response with equations and Green functions.'],
      ['landau-math', 'tensor-basics', 'Track how components transform when coordinates change.'],
      ['landau-math-methods', null, 'Extend mathematical tools to contour integrals, asymptotics, and special functions.']
    ] },
    { title: '5. Physics applications', description: 'Use those tools in mechanics, fields, quantum and statistical physics, and continuous media. The available lessons are preparation; they do not establish complete exam-level coverage.', items: [
      ['landau-mechanics', null, 'Use constraints, conservation laws, and variational reasoning in mechanics.'],
      ['landau-analytical-mechanics', null, 'Extend mechanics to canonical methods, constraints, and perturbative systems.'],
      ['landau-fields-relativity', null, 'Connect field equations with symmetry and relativity.'],
      ['landau-quantum-statistical', null, 'Use states, probabilities, and ensembles in microscopic models.'],
      ['landau-continuum-kinetics', null, 'Use fields and conservation balances in continuous media.'],
      ['landau-advanced-fields', null, 'Apply relativistic field methods to scattering and media.'],
      ['landau-advanced-quantum', null, 'Extend quantum methods to approximations, angular momentum, and scattering.'],
      ['landau-quantum-methods', null, 'Apply quantum techniques to further systems and approximation methods.'],
      ['landau-advanced-kinetics', null, 'Extend continuum and statistical models to kinetic descriptions.'],
      ['landau-gravity', null, 'Connect special relativity and tensor methods to spacetime curvature and gravitation.']
    ] },
    { title: '6. Quantitative finance and stochastic modeling', description: 'Apply probability, calculus, linear algebra, and differential equations to inference, time series, optimization, simulation, valuation, risk sizing, and financial ML validation. These lessons teach mathematical modeling concepts and are not investment advice.', items: [
      ['quant-stochastic', 'statistical-inference-rigor', 'Estimation, likelihood, Fisher bounds, and multiple-testing control.'],
      ['quant-stochastic', 'time-series-stationarity', 'AR(1) stationarity, spurious regression, and volatility clustering.'],
      ['quant-stochastic', 'applied-convex-optimization', 'Lagrange multipliers, KKT constraints, and ill-conditioned covariance matrices.'],
      ['quant-stochastic', 'monte-carlo-variance-reduction', 'Monte Carlo scaling, antithetic variates, and when variance reduction fails.'],
      ['quant-stochastic', 'binomial-risk-neutral-pricing', 'Replication portfolios, no-arbitrage bounds, and risk-neutral probabilities.'],
      ['quant-stochastic', 'ito-diffusion-black-scholes', 'Ito convexity drag, heat-equation scaling, and hedging limitations.'],
      ['quant-ml-risk', 'kelly-sharpe-drawdowns', 'Log-wealth optimality, over-betting crossover, and Sharpe annualization limits.'],
      ['quant-ml-risk', 'factor-models-risk-decomposition', 'Systematic vs idiosyncratic variance, factor orthogonality, and stress correlations.'],
      ['quant-ml-risk', 'microstructure-execution-impact', 'Spread costs, square-root impact scaling, and nonlinear strategy capacity.'],
      ['quant-ml-risk', 'financial-ml-leakage-overfitting', 'Purged cross-validation, embargo intervals, and backtest selection bias.'],
      ['quant-ml-risk', 'model-uncertainty-regime-shifts', 'Tail risk (VaR vs CVaR subadditivity), Bayesian shrinkage, and regime shifts.']
    ] }
  ];
  // Each edge states a meaningful dependency or transfer, not a universal prerequisite.
  const edges = [
    [['foundations','basic-arithmetic'], ['mathematical-meaning',null], 'Interpret arithmetic operations as relationships that can be transferred to other contexts.'],
    [['foundations','set-theory'], ['foundations','number-systems'], 'Sets let us specify the collections to which numbers belong.'],
    [['foundations','propositional-logic'], ['foundations','proof-techniques'], 'A proof uses valid logical implications to justify a conclusion.'],
    [['foundations','number-systems'], ['foundations','basic-arithmetic'], 'Number systems set the allowed inputs and answers for arithmetic.'],
    [['foundations','basic-arithmetic'], ['beginning-algebra','integer-operations'], 'Extending arithmetic to signed numbers requires consistent sign rules.'],
    [['foundations','basic-arithmetic'], ['beginning-algebra','linear-equations-one-var'], 'Inverse operations help isolate an unknown while preserving equality.'],
    [['foundations','basic-arithmetic'], ['geometry','area-volume'], 'Products and ratios connect measurements with areas and volumes.'],
    [['beginning-algebra','integer-operations'], ['beginning-algebra','linear-inequalities'], 'Multiplication by a negative reverses an inequality, unlike an equality.'],
    [['beginning-algebra','linear-equations-one-var'], ['beginning-algebra','systems-linear'], 'A system asks for values that satisfy several equations together.'],
    [['beginning-algebra','systems-linear'], ['geometry','coordinate-geometry'], 'A solution of two linear equations can describe an intersection of their lines.'],
    [['beginning-algebra','linear-equations-one-var'], ['intermediate-algebra','polynomials-exponents'], 'Algebraic expressions generalize operations on numbers to variables.'],
    [['intermediate-algebra','polynomials-exponents'], ['intermediate-algebra','factoring'], 'Factoring rewrites a polynomial as a product to expose its structure.'],
    [['intermediate-algebra','factoring'], ['intermediate-algebra','quadratic-equations'], 'A zero product can identify roots after a quadratic has been factored.'],
    [['beginning-algebra','systems-linear'], ['precalculus','systems-matrices'], 'Matrices organize the coefficients of a system and its linear transformations.'],
    [['geometry','triangles'], ['trigonometry','unit-circle'], 'Angle and triangle relationships motivate coordinates on the unit circle.'],
    [['trigonometry','unit-circle'], ['trigonometry','trig-graphs-inverse'], 'A changing angle traces the periodic sine and cosine graphs.'],
    [['trigonometry','unit-circle'], ['trigonometry','trig-identities'], 'The unit circle makes the Pythagorean identity visible in coordinates.'],
    [['precalculus','inverse-functions-modeling'], ['trigonometry','trig-graphs-inverse'], 'Restricting a function to a one-to-one domain defines a principal inverse branch.'],
    [['precalculus','graph-transformations'], ['precalculus','poly-rational-graphs'], 'Transformations and domain restrictions help predict graph features.'],
    [['precalculus','functions-domain-range'], ['calculus-1','limits-continuity'], 'A limit describes behavior near an input while the domain determines which inputs are allowed.'],
    [['beginning-algebra','linear-functions-slope'], ['calculus-1','derivatives'], 'A derivative extends slope from a line to instantaneous change along a curve.'],
    [['calculus-1','limits-continuity'], ['calculus-1','derivatives'], 'The derivative is a limit of difference quotients when that limit exists.'],
    [['calculus-1','derivatives'], ['calculus1','integration-ftc'], 'The fundamental theorem relates derivatives to accumulated change under its hypotheses.'],
    [['geometry','area-volume'], ['calculus-2','integration-fundamentals'], 'Integration can extend geometric area to regions with curved boundaries.'],
    [['calculus1','integration-ftc'], ['calculus2','first-order-differential-equations'], 'A differential equation constrains a rate; an initial condition selects a solution.'],
    [['calculus2','sequences'], ['calculus2','series-convergence'], 'A series is defined through the limit of its sequence of partial sums.'],
    [['calculus2','series-convergence'], ['calculus-2','taylor-series'], 'A Taylor series requires convergence analysis before it can represent a function.'],
    [['calculus-1','derivatives'], ['calculus-2','taylor-series'], 'Derivatives determine the coefficients of a local Taylor approximation.'],
    [['trigonometry','trig-graphs-inverse'], ['landau-math','complex-phase'], 'Complex phases compactly represent sine, cosine, and oscillation.'],
    [['precalculus','systems-matrices'], ['landau-math','eigenmodes'], 'Eigenvectors describe directions preserved by a linear map.'],
    [['calculus-3','vectors'], ['landau-math','eigenmodes'], 'Vectors provide the states on which a linear operator acts.'],
    [['calculus-3','vectors'], ['calculus3','vector-functions-motion'], 'A position vector depending on time describes a path and its velocity.'],
    [['calculus-3','partial-derivatives'], ['calculus-3','multiple-integrals'], 'Local rates and accumulation are complementary tools for multivariable functions.'],
    [['calculus-3','vectors'], ['calculus3','vector-fields-line-integrals'], 'A vector field assigns a vector to each point in its domain.'],
    [['calculus2','first-order-differential-equations'], ['landau-math','differential-equations'], 'Initial and boundary conditions choose solutions of physical rate laws.'],
    [['calculus3','vector-fields-line-integrals'], ['landau-math','vector-integral-theorems'], 'Local field behavior and boundary integrals are linked by integral theorems.'],
    [['calculus-2','taylor-series'], ['landau-math','fourier-analysis'], 'Series approximate functions in different bases; their assumptions and convergence differ.'],
    [['calculus-1','derivatives'], ['landau-math','variational-calculus'], 'Variational methods extend the idea of a stationary value to functions.'],
    [['landau-math','differential-equations'], ['landau-math','pde-green-functions'], 'Partial differential equations extend rate laws to spatially distributed systems.'],
    [['landau-math','complex-phase'], ['landau-math-methods',null], 'Complex numbers and analytic structure provide a starting point for contour methods.'],
    [['landau-math','variational-calculus'], ['landau-mechanics',null], 'Stationary action yields equations of motion under suitable assumptions.'],
    [['landau-math','vector-integral-theorems'], ['landau-fields-relativity',null], 'Integral theorems relate local field equations to flux through boundaries.'],
    [['landau-math','eigenmodes'], ['landau-quantum-statistical',null], 'Eigenvalues and eigenvectors describe possible outcomes and states in quantum models.'],
    [['probability-statistics','counting-probability'], ['probability-statistics','random-variables'], 'Probabilities for outcomes determine the distribution of a random variable.'],
    [['probability-statistics','counting-probability'], ['probability-statistics','conditional-probability-bayes'], 'Conditional probability changes the reference set when evidence is known.'],
    [['probability-statistics','random-variables'], ['landau-quantum-statistical',null], 'Probabilities and expectations help interpret states and ensembles.'],
    [['landau-math','pde-green-functions'], ['landau-continuum-kinetics',null], 'Distributed systems evolve through field equations with initial and boundary conditions.'],
    [['landau-fields-relativity',null], ['landau-advanced-fields',null], 'Relativity and classical fields provide context for quantum fields and the response of media.'],
    [['landau-quantum-statistical',null], ['landau-advanced-quantum',null], 'Quantum states and observables ground later approximation and scattering methods.'],
    [['landau-mechanics',null], ['landau-analytical-mechanics',null], 'Classical dynamics provides the foundation for canonical and constrained descriptions.'],
    [['landau-advanced-quantum',null], ['landau-quantum-methods',null], 'Advanced quantum methods extend the state, operator, and approximation tools developed earlier.'],
    [['landau-continuum-kinetics',null], ['landau-advanced-kinetics',null], 'Continuum conservation laws connect with kinetic descriptions of particle populations.'],
    [['landau-math','tensor-basics'], ['landau-gravity',null], 'Tensors describe geometric relations independently of a particular coordinate system.'],
    [['landau-fields-relativity',null], ['landau-gravity',null], 'General relativity extends locally the spacetime ideas introduced in special relativity.'],

    // Mathematical meaning bridges across core curriculum
    [['mathematical-meaning','operations-and-quantities'], ['foundations','number-systems'], 'Interpreting operations on quantities clarifies why each number system supports specific closures and inverses.'],
    [['mathematical-meaning','equality-inverses'], ['beginning-algebra','linear-equations-one-var'], 'Viewing equality as a balance justified by inverse operations guides equation solving.'],
    [['mathematical-meaning','functions-and-representations'], ['precalculus','functions-domain-range'], 'Connecting formulas, tables, and graphs sharpens domain and output reasoning.'],
    [['mathematical-meaning','rates-ratios-and-scaling'], ['beginning-algebra','linear-functions-slope'], 'Proportional scaling and unit rates prepare the constant-rate interpretation of slope.'],
    [['mathematical-meaning','structures-and-transformations'], ['precalculus','systems-matrices'], 'Preserved structure under transformations motivates matrix representations of linear maps.'],
    [['mathematical-meaning','models-evidence-and-limits'], ['foundations','proof-techniques'], 'Separating model assumptions from evidence aligns with verifying conditions inside a proof.'],

    // New core topics: number sense to linear algebra
    [['foundations','number-systems'], ['foundations','factors-primes-divisibility'], 'Whole numbers have a multiplicative structure: every integer above 1 factors into primes in one way.'],
    [['foundations','factors-primes-divisibility'], ['foundations','ratios-percents-rates'], 'Common factors reduce a ratio to its simplest whole-number form.'],
    [['foundations','ratios-percents-rates'], ['beginning-algebra','modeling-with-equations'], 'A rate or ratio in a sentence becomes a coefficient in an equation.'],
    [['mathematical-meaning','rates-ratios-and-scaling'], ['foundations','ratios-percents-rates'], 'Scaling both quantities together keeps their ratio; a percent is a ratio with base 100.'],
    [['foundations','proof-techniques'], ['foundations','induction-recursion'], 'Induction proves a claim for every natural number with a base case and a step.'],
    [['foundations','induction-recursion'], ['precalculus','sequences-series-sums'], 'A recursive rule defines a sequence, and induction proves its sum formula.'],
    [['foundations','set-theory'], ['foundations','functions-as-maps'], 'A function assigns to each element of one set exactly one element of another.'],
    [['foundations','functions-as-maps'], ['precalculus','inverse-functions-modeling'], 'A function has an inverse on its range exactly when it is one-to-one.'],
    [['foundations','functions-as-maps'], ['linear-algebra','linear-maps-matrices'], 'A linear map is a function between vector spaces that respects sums and multiples.'],
    [['beginning-algebra','linear-equations-one-var'], ['beginning-algebra','modeling-with-equations'], 'Solving is useful once a situation has been written as an equation with named units.'],
    [['beginning-algebra','modeling-with-equations'], ['calculus-1','related-rates'], 'Both begin by naming quantities and writing the relation that ties them together.'],
    [['intermediate-algebra','polynomials-exponents'], ['intermediate-algebra','radicals-rational-exponents'], 'Roots extend the exponent laws to fractions, with conditions on even roots.'],
    [['intermediate-algebra','radicals-rational-exponents'], ['algebra-advanced','exponents-logarithms'], 'Rational exponents fill in the values between whole powers, which leads to exponential functions.'],
    [['beginning-algebra','linear-functions-slope'], ['intermediate-algebra','functions-intro'], 'A line is the first example of a rule with inputs, outputs, and a graph.'],
    [['intermediate-algebra','functions-intro'], ['precalculus','functions-domain-range'], 'Function notation and graphs prepare a careful treatment of domain and range.'],
    [['beginning-algebra','linear-inequalities'], ['intermediate-algebra','inequalities-sign-charts'], 'A product or quotient changes sign only where a factor is zero or undefined.'],
    [['intermediate-algebra','factoring'], ['intermediate-algebra','inequalities-sign-charts'], 'Factoring turns a polynomial inequality into a question about signs of factors.'],
    [['intermediate-algebra','inequalities-sign-charts'], ['calculus1','curve-sketching'], 'The sign chart of a derivative shows where a function rises and falls.'],
    [['foundations','proof-techniques'], ['geometry','geometric-proof'], 'A geometric proof is a chain of implications in which every step cites a reason.'],
    [['geometry','triangles'], ['geometry','geometric-proof'], 'Congruence criteria let a proof transfer equal lengths and angles between triangles.'],
    [['geometry','geometric-proof'], ['geometry','quadrilaterals-polygons'], 'A diagonal splits a quadrilateral into triangles, so triangle proofs settle its properties.'],
    [['geometry','geometric-proof'], ['geometry','transformations-symmetry'], 'Two figures are congruent exactly when a rigid motion carries one onto the other.'],
    [['mathematical-meaning','structures-and-transformations'], ['geometry','transformations-symmetry'], 'A symmetry is a transformation that leaves a figure unchanged.'],
    [['geometry','transformations-symmetry'], ['precalculus','graph-transformations'], 'Shifts, reflections, and stretches act on graphs as they act on figures.'],
    [['geometry','transformations-symmetry'], ['linear-algebra','linear-maps-matrices'], 'Rotations and reflections about the origin are linear maps with their own matrices.'],
    [['geometry','triangles'], ['trigonometry','right-triangle-ratios'], 'Similar right triangles share side ratios, so each ratio depends only on the angle.'],
    [['trigonometry','right-triangle-ratios'], ['trigonometry','unit-circle'], 'A hypotenuse of length 1 turns the ratios into coordinates and extends them to every angle.'],
    [['trigonometry','angle-measure-radians'], ['trigonometry','unit-circle'], 'A radian measures an angle by the arc it cuts from the unit circle.'],
    [['trigonometry','angle-measure-radians'], ['calculus-1','derivatives'], 'The derivative of sine is cosine only when angles are measured in radians.'],
    [['trigonometry','trig-graphs-inverse'], ['trigonometry','trig-equations'], 'Periodic graphs show why one trigonometric equation has many solutions.'],
    [['trigonometry','trig-identities'], ['trigonometry','trig-equations'], 'An identity rewrites an equation in terms of a single trigonometric function.'],
    [['beginning-algebra','linear-functions-slope'], ['precalculus','average-rate-difference-quotient'], 'The average rate of change is the slope of the line through two points of a graph.'],
    [['precalculus','average-rate-difference-quotient'], ['calculus-1','derivatives'], 'The derivative is the limit of the difference quotient as the interval shrinks.'],
    [['precalculus','sequences-series-sums'], ['calculus2','sequences'], 'Explicit and recursive rules prepare the question of what a sequence approaches.'],
    [['precalculus','sequences-series-sums'], ['probability-statistics','counting-probability'], 'Binomial coefficients count both the terms of an expansion and the ways to choose.'],
    [['trigonometry','unit-circle'], ['precalculus','polar-complex-plane'], 'A distance and an angle locate a point as precisely as two coordinates.'],
    [['precalculus','polar-complex-plane'], ['landau-math','complex-phase'], 'Multiplying complex numbers adds their angles, which makes them natural for oscillation.'],
    [['precalculus','polar-complex-plane'], ['calculus-3','multiple-integrals'], 'Polar coordinates replace the area element dx dy with r dr dθ.'],
    [['calculus-1','derivatives'], ['calculus-1','linearization-differentials'], 'Near a point, a differentiable function is close to its tangent line.'],
    [['calculus-1','linearization-differentials'], ['calculus-2','taylor-series'], 'The tangent line is the first Taylor polynomial; higher derivatives refine it.'],
    [['calculus-1','derivatives'], ['calculus-1','related-rates'], 'Differentiating a relation with respect to time links the rates of its quantities.'],
    [['calculus-1','related-rates'], ['calculus3','multivariable-chain-rule'], 'With several changing inputs, each one contributes a term to the total rate.'],
    [['calculus-1','limits-continuity'], ['calculus1','lhopital-indeterminate-forms'], 'An indeterminate form is a limit that substitution alone cannot decide.'],
    [['calculus1','lhopital-indeterminate-forms'], ['calculus-2','improper-integrals'], 'Comparing growth rates helps decide whether an infinite tail has finite area.'],
    [['calculus-1','derivative-applications'], ['calculus1','curve-sketching'], 'Signs of the first and second derivatives assemble the shape of a graph.'],
    [['calculus1','curve-sketching'], ['calculus-3','constrained-optimization'], 'Finding extreme values extends from intervals to regions and constraints.'],
    [['calculus1','integration-ftc'], ['calculus-2','numerical-integration'], 'When no elementary antiderivative exists, sums with an error bound estimate the integral.'],
    [['calculus1','integration-ftc'], ['calculus-2','improper-integrals'], 'An integral over an unbounded interval is a limit of ordinary integrals.'],
    [['calculus-2','improper-integrals'], ['calculus2','choosing-convergence-tests'], 'The integral test compares a series with the area under a decreasing curve.'],
    [['calculus2','series-convergence'], ['calculus2','choosing-convergence-tests'], 'Knowing the hypotheses of each test tells you which one the series allows.'],
    [['calculus2','choosing-convergence-tests'], ['calculus2','power-series'], 'The ratio test finds where a power series converges; the endpoints need their own test.'],
    [['calculus2','power-series'], ['calculus-2','taylor-series'], 'A Taylor series is a power series whose coefficients come from derivatives.'],
    [['calculus-1','limits-continuity'], ['calculus-3','limits-several-variables'], 'In the plane a limit must agree along every path, and there are infinitely many.'],
    [['calculus-3','limits-several-variables'], ['calculus-3','partial-derivatives'], 'Partial derivatives can exist at a point where the function is not differentiable.'],
    [['calculus-3','partial-derivatives'], ['calculus-3','constrained-optimization'], 'At a constrained extremum the gradients of objective and constraint are parallel, if the constraint gradient is nonzero.'],
    [['calculus-3','partial-derivatives'], ['calculus3','multivariable-chain-rule'], 'Each partial derivative measures one route by which a change reaches the output.'],
    [['calculus-3','constrained-optimization'], ['quant-stochastic','applied-convex-optimization'], 'Lagrange multipliers become shadow prices in constrained portfolio problems.'],
    [['calculus-3','multiple-integrals'], ['calculus3','surface-integrals-flux'], 'A surface integral adds small patches, each scaled by its area factor.'],
    [['calculus3','surface-integrals-flux'], ['calculus3','stokes-divergence-theorems'], 'Flux through a closed surface equals the total divergence inside, under smoothness conditions.'],
    [['calculus3','vector-fields-line-integrals'], ['calculus3','stokes-divergence-theorems'], 'Circulation around a boundary equals the flux of curl through any smooth surface it bounds.'],
    [['calculus3','stokes-divergence-theorems'], ['landau-math','vector-integral-theorems'], 'The same theorems turn integral laws of physics into local equations.'],
    [['probability-statistics','random-variables'], ['probability-statistics','continuous-distributions'], 'A density replaces a list of probabilities, and area replaces a sum.'],
    [['calculus1','integration-ftc'], ['probability-statistics','continuous-distributions'], 'The cumulative distribution accumulates the density, so its derivative returns the density.'],
    [['probability-statistics','continuous-distributions'], ['probability-statistics','joint-distributions'], 'A joint density describes two quantities together; integrating out one leaves the other.'],
    [['calculus-3','multiple-integrals'], ['probability-statistics','joint-distributions'], 'Probabilities for two variables are double integrals over regions.'],
    [['probability-statistics','joint-distributions'], ['probability-statistics','correlation-regression'], 'Covariance measures linear association, and regression turns it into a prediction.'],
    [['probability-statistics','sampling-inference'], ['probability-statistics','inference-for-means'], 'Replacing the unknown spread by an estimate changes the reference curve from normal to t.'],
    [['probability-statistics','inference-for-means'], ['quant-stochastic','statistical-inference-rigor'], 'Tests for one mean prepare likelihood methods and multiple-testing control.'],
    [['calculus-3','vectors'], ['linear-algebra','vectors-span-independence'], 'Sums and multiples of vectors reach a line, a plane, or the whole space.'],
    [['precalculus','systems-matrices'], ['linear-algebra','solving-linear-systems'], 'Elimination gives a systematic answer to how many solutions a system has.'],
    [['linear-algebra','vectors-span-independence'], ['linear-algebra','linear-maps-matrices'], 'The images of a basis determine a linear map completely.'],
    [['linear-algebra','linear-maps-matrices'], ['linear-algebra','solving-linear-systems'], 'Solving Ax = b asks which input the map sends to b.'],
    [['linear-algebra','solving-linear-systems'], ['linear-algebra','subspaces-rank-nullity'], 'Pivots count the rank, and free columns count the directions the map collapses.'],
    [['linear-algebra','linear-maps-matrices'], ['linear-algebra','determinants-volume'], 'The determinant is the signed factor by which a linear map scales volume.'],
    [['linear-algebra','subspaces-rank-nullity'], ['linear-algebra','orthogonality-least-squares'], 'When b lies outside the column space, projection finds the closest reachable vector.'],
    [['linear-algebra','orthogonality-least-squares'], ['probability-statistics','correlation-regression'], 'The least-squares line is a projection of the data onto a plane of predictions.'],
    [['linear-algebra','determinants-volume'], ['linear-algebra','eigenvalues-diagonalization'], 'An eigenvalue makes the matrix A minus λI singular, so its determinant is zero.'],
    [['linear-algebra','eigenvalues-diagonalization'], ['linear-algebra','symmetric-matrices-svd'], 'A real symmetric matrix has perpendicular eigenvectors; the SVD extends the picture to every matrix.'],
    [['linear-algebra','eigenvalues-diagonalization'], ['landau-math','eigenmodes'], 'Eigenvectors become the independent modes of coupled systems.'],
    [['linear-algebra','eigenvalues-diagonalization'], ['landau-math','differential-equations'], 'Eigenvalues give the growth rates and frequencies of linear systems of equations.'],
    [['linear-algebra','symmetric-matrices-svd'], ['quant-ml-risk','factor-models-risk-decomposition'], 'A covariance matrix is symmetric, and its eigenvectors are the main directions of risk.'],
    [['linear-algebra','determinants-volume'], ['calculus-3','multiple-integrals'], 'The Jacobian determinant is the local area or volume factor in a change of variables.'],

    // Advanced algebra bridges
    [['intermediate-algebra','factoring'], ['algebra-advanced','polynomials-factoring'], 'Basic polynomial factoring extends to higher-degree structure and root extraction.'],
    [['intermediate-algebra','quadratic-equations'], ['algebra-advanced','quadratic-equations'], 'Core quadratic solving prepares discriminant, vertex, and parameter-dependent analysis.'],
    [['algebra-advanced','exponents-logarithms'], ['precalculus','exponentials-logarithms'], 'Algebraic exponent and log rules support modeling with exponential and logarithmic functions.'],

    // GRE Quant bridges across all ten topics
    [['mathematical-meaning','models-evidence-and-limits'], ['gre-quant','gre-quant-playbook'], 'Checking assumptions, units, and edge cases supports quantitative comparison strategy.'],
    [['foundations','number-systems'], ['gre-quant','gre-integers-primes'], 'Divisibility, parity, and primes rely on the arithmetic structure of the integers.'],
    [['mathematical-meaning','rates-ratios-and-scaling'], ['gre-quant','gre-fractions-percents'], 'Ratio and scaling intuition prevents base-value errors in percent change problems.'],
    [['beginning-algebra','linear-equations-one-var'], ['gre-quant','gre-algebra-toolkit'], 'Equivalence-preserving manipulation provides the toolkit for rapid equation and inequality checks.'],
    [['mathematical-meaning','operations-and-quantities'], ['gre-quant','gre-word-problems'], 'Translating verbal relationships into typed quantities guides word-problem setup.'],
    [['probability-statistics','descriptive-statistics'], ['gre-quant','gre-statistics'], 'Center, spread, and distribution shape ground data-summary comparison questions.'],
    [['probability-statistics','counting-probability'], ['gre-quant','gre-counting-probability'], 'Systematic counting and sample-space reasoning prevent double counting on exam items.'],
    [['geometry','triangles'], ['gre-quant','gre-geometry'], 'Triangle angle and similarity facts support general geometric deduction.'],
    [['geometry','coordinate-geometry'], ['gre-quant','gre-coordinate-data'], 'Slope, intercepts, and distance link plotted equations with graphical data reading.'],
    [['gre-quant','gre-quant-playbook'], ['gre-quant','gre-models-transfer'], 'General test heuristics extend to mixed modeling items that combine several topics.'],

    // Landau mathematical methods internal and cross-module progression
    [['landau-math-methods','analytic-functions'], ['landau-math-methods','residues-and-contours'], 'Holomorphic structure enables contour deformation and residue evaluation of integrals.'],
    [['landau-math-methods','residues-and-contours'], ['landau-math-methods','laplace-response'], 'Inverse Laplace transforms evaluate causal response integrals via Bromwich contours.'],
    [['landau-math-methods','analytic-functions'], ['landau-math-methods','asymptotic-methods'], 'Saddle-point and steepest-descent estimates depend on analytic continuation in the complex plane.'],
    [['landau-math','differential-equations'], ['landau-math-methods','gamma-bessel'], 'Special functions arise as canonical solutions to linear differential equations in curvilinear coordinates.'],
    [['landau-math-methods','gamma-bessel'], ['landau-math-methods','legendre-boundary-modes'], 'Orthogonal special-function families expand spherical and cylindrical boundary-value modes.'],
    [['landau-math-methods','legendre-boundary-modes'], ['landau-math-methods','elliptic-hypergeometric'], 'Higher transcendental functions unify solutions when regular singular points multiply.'],

    // Landau mechanics internal progression
    [['landau-mechanics','mechanics-models-newton'], ['landau-mechanics','mechanics-work-energy'], 'Integrating Newton equations along a path produces work and conserved mechanical energy.'],
    [['landau-mechanics','mechanics-work-energy'], ['landau-mechanics','mechanics-oscillations'], 'Expanding potential energy near a stable minimum produces harmonic oscillation.'],
    [['landau-mechanics','mechanics-work-energy'], ['landau-mechanics','mechanics-symmetry-orbits'], 'Energy and angular momentum reduce central-force motion to effective one-dimensional dynamics.'],
    [['landau-mechanics','mechanics-work-energy'], ['landau-mechanics','mechanics-lagrange'], 'Generalized coordinates recast energy relations into variational Lagrangian equations.'],
    [['landau-mechanics','mechanics-lagrange'], ['landau-mechanics','mechanics-hamilton'], 'A Legendre transform replaces velocities with canonical momenta to yield Hamilton equations.'],
    [['landau-mechanics','mechanics-oscillations'], ['landau-mechanics','mechanics-normal-modes'], 'Coupled oscillators diagonalize into independent normal modes around equilibrium.'],
    [['landau-mechanics','mechanics-lagrange'], ['landau-mechanics','mechanics-rigid-bodies'], 'Orientation coordinates and inertia tensors extend Lagrangian dynamics to rigid rotation.'],
    [['landau-mechanics','mechanics-models-newton'], ['landau-mechanics','mechanics-noninertial-frames'], 'Transforming acceleration into rotating frames adds centrifugal, Coriolis, and Euler terms.'],

    // Landau analytical mechanics internal and cross-module progression
    [['landau-mechanics','mechanics-rigid-bodies'], ['landau-analytical-mechanics','euler-rigid-body'], 'Principal-axis inertia tensors yield Euler equations for torque-free and forced rigid rotation.'],
    [['landau-analytical-mechanics','constraints-rolling'], ['landau-analytical-mechanics','canonical-transformations'], 'Analyzing constrained phase spaces motivates structure-preserving canonical maps.'],
    [['landau-mechanics','mechanics-hamilton'], ['landau-analytical-mechanics','canonical-transformations'], 'Canonical transformations preserve the symplectic form of Hamilton equations.'],
    [['landau-analytical-mechanics','canonical-transformations'], ['landau-analytical-mechanics','hamilton-jacobi-actions'], 'Generating functions that trivialize the Hamiltonian lead to the Hamilton-Jacobi equation.'],
    [['landau-mechanics','mechanics-symmetry-orbits'], ['landau-analytical-mechanics','central-force-scattering'], 'Central-force orbit geometry directly yields deflection angles and scattering cross sections.'],

    // Landau fields and relativity internal progression
    [['landau-fields-relativity','field-language'], ['landau-fields-relativity','electrostatic-fields'], 'Potentials, divergence, and curl formulate static electric fields from charge densities.'],
    [['landau-fields-relativity','electrostatic-fields'], ['landau-fields-relativity','magnetic-induction'], 'Time-varying electric and magnetic fluxes couple static laws into induction.'],
    [['landau-fields-relativity','magnetic-induction'], ['landau-fields-relativity','maxwell-waves'], 'Displacement current closes Maxwell equations and yields propagating electromagnetic waves.'],
    [['landau-fields-relativity','maxwell-waves'], ['landau-fields-relativity','fields-in-matter'], 'Macroscopic polarization and magnetization modify wave propagation inside material media.'],
    [['landau-fields-relativity','maxwell-waves'], ['landau-fields-relativity','special-relativity'], 'Invariant light speed and Lorentz covariance unify electric and magnetic field components.'],
    [['landau-fields-relativity','special-relativity'], ['landau-fields-relativity','classical-field-action'], 'Lorentz-invariant field actions derive Maxwell equations via stationary action.'],
    [['landau-fields-relativity','classical-field-action'], ['landau-fields-relativity','qed-introduction'], 'Quantizing classical electromagnetic field interactions introduces photon exchange amplitudes.'],

    // Landau advanced fields internal and cross-module progression
    [['landau-fields-relativity','qed-introduction'], ['landau-advanced-fields','advanced-scattering-cross-sections'], 'Perturbative QED amplitudes map directly to observable differential scattering cross sections.'],
    [['landau-advanced-fields','advanced-scattering-cross-sections'], ['landau-advanced-fields','advanced-propagators-and-cutoffs'], 'Loop corrections in scattering require momentum-space propagators and UV/IR regularization.'],
    [['landau-fields-relativity','fields-in-matter'], ['landau-advanced-fields','advanced-anisotropic-dielectrics'], 'Tensor permittivity extends isotropic material response to crystals and anisotropic media.'],
    [['landau-advanced-fields','advanced-anisotropic-dielectrics'], ['landau-advanced-fields','advanced-dispersion-lorentz'], 'Frequency-dependent susceptibility connects resonance absorption with dispersion relations.'],
    [['landau-advanced-fields','advanced-propagators-and-cutoffs'], ['landau-advanced-fields','advanced-running-couplings'], 'Scale dependence of regularized loop integrals yields running coupling constants.'],

    // Landau gravity internal progression
    [['landau-gravity','gravity-equivalence'], ['landau-gravity','gravity-metric'], 'Local indistinguishability of gravity and acceleration motivates a spacetime metric tensor.'],
    [['landau-gravity','gravity-metric'], ['landau-gravity','gravity-geodesics'], 'Proper-time extremization in the metric produces geodesic equations of free fall.'],
    [['landau-gravity','gravity-geodesics'], ['landau-gravity','gravity-curvature'], 'Relative acceleration between nearby geodesics defines spacetime Riemann curvature.'],
    [['landau-gravity','gravity-curvature'], ['landau-gravity','gravity-weak-field'], 'Linearizing Einstein field equations recovers Newtonian gravity and gravitational waves.'],
    [['landau-gravity','gravity-curvature'], ['landau-gravity','gravity-schwarzschild'], 'Spherical vacuum solutions exhibit curvature horizons and relativistic orbital precession.'],

    // Landau quantum and statistical internal progression
    [['landau-quantum-statistical','quantum-states-amplitudes'], ['landau-quantum-statistical','quantum-observables-uncertainty'], 'State superpositions and noncommuting operators determine measurement statistics and uncertainty bounds.'],
    [['landau-quantum-statistical','quantum-observables-uncertainty'], ['landau-quantum-statistical','quantum-dynamics'], 'The Hamiltonian operator generates unitary time evolution of quantum states.'],
    [['landau-quantum-statistical','quantum-dynamics'], ['landau-quantum-statistical','quantum-bound-states'], 'Stationary solutions of the Schrodinger equation yield quantized bound-state spectra.'],
    [['landau-quantum-statistical','quantum-observables-uncertainty'], ['landau-quantum-statistical','quantum-spin'], 'Two-level angular momentum algebras model intrinsic spin and Pauli operators.'],
    [['landau-quantum-statistical','quantum-bound-states'], ['landau-quantum-statistical','quantum-oscillator'], 'Ladder operators algebraically solve the harmonic oscillator bound-state spectrum.'],
    [['landau-quantum-statistical','quantum-spin'], ['landau-quantum-statistical','density-matrices'], 'Statistical mixtures of spin and general states are represented compactly by density operators.'],
    [['landau-quantum-statistical','thermodynamics-entropy'], ['landau-quantum-statistical','statistical-ensembles'], 'Microstate counting links thermodynamic entropy with canonical and microcanonical ensembles.'],
    [['landau-quantum-statistical','statistical-ensembles'], ['landau-quantum-statistical','grand-canonical'], 'Allowing particle exchange with a reservoir introduces chemical potential and grand partition functions.'],
    [['landau-quantum-statistical','grand-canonical'], ['landau-quantum-statistical','quantum-statistics'], 'Indistinguishability splits grand-canonical occupation numbers into Bose-Einstein and Fermi-Dirac laws.'],
    [['landau-quantum-statistical','density-matrices'], ['landau-quantum-statistical','quantum-statistics'], 'Thermal density operators encode equilibrium quantum occupations across many-body states.'],
    [['landau-quantum-statistical','statistical-ensembles'], ['landau-quantum-statistical','phase-transitions'], 'Nonanalytic behavior of partition-function derivatives signals thermodynamic phase transitions.'],

    // Landau advanced quantum internal and cross-module progression
    [['landau-advanced-quantum','nondegenerate-perturbation'], ['landau-advanced-quantum','degenerate-perturbation'], 'Removing energy denominators requires diagonalizing the perturbation inside degenerate subspaces.'],
    [['landau-quantum-statistical','quantum-spin'], ['landau-advanced-quantum','angular-momentum-coupling'], 'Combining multiple spin and orbital momenta yields total angular momentum multiplets.'],
    [['landau-quantum-statistical','quantum-bound-states'], ['landau-advanced-quantum','scattering-cross-sections'], 'Continuum eigenstates extend bound-state wavefunctions to partial-wave and Born scattering.'],
    [['landau-quantum-statistical','quantum-statistics'], ['landau-advanced-quantum','exchange-and-identical-particles'], 'Symmetry and antisymmetry of many-body states induce effective exchange interactions.'],
    [['landau-quantum-statistical','phase-transitions'], ['landau-advanced-quantum','mean-field-criticality'], 'Landau free-energy expansions organize order parameters and critical exponents.'],
    [['landau-advanced-quantum','mean-field-criticality'], ['landau-advanced-quantum','ising-mean-field'], 'The Ising lattice realizes spontaneous symmetry breaking within mean-field theory.'],

    // Landau quantum methods internal and cross-module progression
    [['landau-quantum-statistical','quantum-observables-uncertainty'], ['landau-quantum-methods','spectral-measurement'], 'Projective spectral decompositions formalize observable outcomes and expectation values.'],
    [['landau-quantum-statistical','quantum-bound-states'], ['landau-quantum-methods','central-potential-hydrogen'], 'Radial separation in a Coulomb potential yields the discrete hydrogen spectrum.'],
    [['landau-advanced-quantum','nondegenerate-perturbation'], ['landau-quantum-methods','variational-bounds'], 'When perturbations fail to converge cleanly, trial states still bound the ground-state energy.'],
    [['landau-quantum-methods','variational-bounds'], ['landau-quantum-methods','wkb-turning-points'], 'Semiclassical WKB quantization complements variational bounds near classical turning points.'],

    // Landau continuum and kinetics internal progression
    [['landau-continuum-kinetics','continuum-conservation'], ['landau-continuum-kinetics','fluid-flow-energy'], 'Mass and momentum balances combine with pressure work to govern ideal fluid energy flow.'],
    [['landau-continuum-kinetics','continuum-conservation'], ['landau-continuum-kinetics','elasticity-and-tensors'], 'Force balance inside deformable solids couples stress tensors with strain fields.'],
    [['landau-continuum-kinetics','elasticity-and-tensors'], ['landau-continuum-kinetics','elastic-waves'], 'Linearized stress-strain dynamics support longitudinal and transverse elastic waves.'],
    [['landau-continuum-kinetics','fluid-flow-energy'], ['landau-continuum-kinetics','viscosity-and-reynolds'], 'Shear stresses add viscous dissipation scaled by the dimensionless Reynolds number.'],
    [['landau-continuum-kinetics','viscosity-and-reynolds'], ['landau-continuum-kinetics','viscous-pipe-flow'], 'Laminar boundary conditions turn Navier-Stokes equations into parabolic pipe-flow profiles.'],
    [['landau-continuum-kinetics','continuum-conservation'], ['landau-continuum-kinetics','diffusion-from-kinetics'], 'Random-walk particle fluxes satisfy macroscopic continuity and Fickian diffusion equations.'],
    [['landau-continuum-kinetics','diffusion-from-kinetics'], ['landau-continuum-kinetics','kinetic-relaxation'], 'Relaxation-time approximations quantify how microscopic collisions drive local equilibrium.'],
    [['landau-continuum-kinetics','kinetic-relaxation'], ['landau-continuum-kinetics','drude-transport'], 'Applying kinetic relaxation to charge carriers produces electrical conductivity in the Drude model.'],

    // Landau advanced kinetics internal and cross-module progression
    [['landau-advanced-kinetics','collision-invariants'], ['landau-advanced-kinetics','h-theorem-equilibrium'], 'Microscopic conservation laws constrain collision terms and drive monotonic entropy growth.'],
    [['landau-advanced-kinetics','h-theorem-equilibrium'], ['landau-advanced-kinetics','relaxation-and-transport'], 'Linearizing near equilibrium extracts transport coefficients such as viscosity and conductivity.'],
    [['landau-advanced-kinetics','relaxation-and-transport'], ['landau-advanced-kinetics','fluctuation-response'], 'Equilibrium thermal fluctuations govern linear dissipation and response functions.'],
    [['landau-quantum-statistical','quantum-statistics'], ['landau-advanced-kinetics','quantum-occupations'], 'Quantum statistical weights replace classical Maxwell-Boltzmann terms in collision integrals.'],

    // Quantitative finance and stochastic modeling cross-module and internal progression
    [['probability-statistics','sampling-inference'], ['quant-stochastic','statistical-inference-rigor'], 'Sampling distributions and confidence intervals generalize to likelihood, Fisher bounds, and multiple-testing control.'],
    [['probability-statistics','correlation-regression'], ['quant-stochastic','time-series-stationarity'], 'Regression assumptions fail under serial dependence and unit roots, motivating AR(1) stationarity checks.'],
    [['precalculus','systems-matrices'], ['quant-stochastic','applied-convex-optimization'], 'Matrix algebra and quadratic forms support constrained portfolio optimization and covariance conditioning.'],
    [['calculus-2','taylor-series'], ['quant-stochastic','ito-diffusion-black-scholes'], 'Second-order Taylor terms do not vanish for Brownian increments, producing Ito convexity drag.'],
    [['landau-math','pde-green-functions'], ['quant-stochastic','ito-diffusion-black-scholes'], 'The Black-Scholes PDE transforms into the heat equation with Green-function pricing solutions.'],
    [['probability-statistics','random-variables'], ['quant-stochastic','monte-carlo-variance-reduction'], 'Expectations and variance identities drive Monte Carlo error scaling and antithetic variance reduction.'],
    [['probability-statistics','counting-probability'], ['quant-stochastic','binomial-risk-neutral-pricing'], 'Binomial path counting combines with no-arbitrage replication to define risk-neutral probabilities.'],
    [['quant-stochastic','binomial-risk-neutral-pricing'], ['quant-stochastic','ito-diffusion-black-scholes'], 'Continuous-time diffusion limits extend discrete binomial replication to Black-Scholes pricing.'],
    [['quant-stochastic','applied-convex-optimization'], ['quant-ml-risk','kelly-sharpe-drawdowns'], 'Concave maximization links optimal leverage, Kelly log-wealth growth, and risk-adjusted return tradeoffs.'],
    [['landau-math','eigenmodes'], ['quant-ml-risk','factor-models-risk-decomposition'], 'Eigenvalue decomposition separates systematic covariance modes from idiosyncratic residual variance.'],
    [['mathematical-meaning','rates-ratios-and-scaling'], ['quant-ml-risk','microstructure-execution-impact'], 'Nonlinear square-root scaling governs execution impact and constrains realistic strategy capacity.'],
    [['quant-stochastic','statistical-inference-rigor'], ['quant-ml-risk','financial-ml-leakage-overfitting'], 'Multiple-testing discipline exposes selection bias across repeated financial backtests.'],
    [['quant-stochastic','time-series-stationarity'], ['quant-ml-risk','financial-ml-leakage-overfitting'], 'Overlapping labels and temporal dependence require purged cross-validation and embargo intervals.'],
    [['probability-statistics','conditional-probability-bayes'], ['quant-ml-risk','model-uncertainty-regime-shifts'], 'Bayesian updating and shrinkage temper parameter uncertainty across shifting market regimes.'],
    [['quant-ml-risk','kelly-sharpe-drawdowns'], ['quant-ml-risk','model-uncertainty-regime-shifts'], 'Position sizing must account for tail risk, non-subadditive VaR, and regime-dependent drawdowns.']
  ];

  function resolve(modules, ref) {
    const module = modules.find(item => item.id === ref[0]);
    if (!module || !Array.isArray(module.topics)) return null;
    const topic = ref[1] == null ? module.topics[0] : module.topics.find(item => item.id === ref[1]);
    return topic ? { moduleId: module.id, topicId: topic.id, moduleTitle: module.title, topicTitle: topic.title } : null;
  }
  function availableStages(modules) {
    return stages.map(stage => ({ title: stage.title, description: stage.description,
      items: stage.items.map(item => { const target = resolve(modules, item); return target && { ...target, note: item[2] }; }).filter(Boolean)
    })).filter(stage => stage.items.length);
  }
  function connections(modules, moduleId, topicId) {
    return edges.flatMap(([from, to, note]) => {
      const source = resolve(modules, from), target = resolve(modules, to);
      if (!source || !target) return [];
      if (source.moduleId === moduleId && source.topicId === topicId) return [{ ...target, note, direction: 'Apply this idea' }];
      if (target.moduleId === moduleId && target.topicId === topicId) return [{ ...source, note, direction: 'Build on this idea' }];
      return [];
    });
  }
  window.MathLearningPaths = { stages, edges, resolve, availableStages, connections };
})();
