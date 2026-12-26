/* Regression tests for text hygiene rules in tools/check_content.cjs and tools/check_lessons.cjs.
   Run with: node --test tests/text_hygiene.test.cjs */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const content = require('../tools/check_content.cjs');
const lessons = require('../tools/check_lessons.cjs');

const katex = content.katexRenderer();

function loadLessonLibrary() {
  const ctx = { console, setTimeout: () => 0 };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/lesson_library.js'), 'utf8'), ctx, { filename: 'js/lesson_library.js' });
  return ctx.LessonLibrary;
}

const library = loadLessonLibrary();
const demoWidgets = new Map([
  ['demo.dial', { id: 'demo.dial', params: { theta: { default: 10, min: 0, max: 90 } }, goals: { right: { check: s => s.theta === 90 } } }]
]);

function makeLesson(mutate = () => {}) {
  const S = String.raw;
  const spec = {
    objective: 'Explain how slope measures rate of change along a line.',
    minutes: 5,
    cards: [
      { type: 'discover', title: 'Turn the dial', figure: { widget: 'demo.dial', params: { theta: 10 } }, answer: { kind: 'manipulate', goal: { state: 'theta', near: 60, tolerance: 1 }, solution: { theta: 60 }, prompt: 'Set the dial to 60 degrees.' }, reveal: 'The dial reads 60 degrees.' },
      { type: 'idea', title: 'One idea', body: S`<p>Follow the solid blue curve and the dashed red line as $x$ grows.</p>` },
      { type: 'check', question: 'What is $3$ times $4$?', answer: { kind: 'number', accept: [12], tolerance: 0, verify: () => 3 * 4 }, reveal: 'Three rows of four make $12$.' },
      { type: 'define', title: 'Product', term: 'Product', statement: 'The result of multiplying two numbers.' },
      { type: 'check', question: 'Which number is even?', answer: { kind: 'choice', options: [{ text: '4', correct: true }, { text: '7', feedback: 'Seven leaves a remainder of one.' }] }, reveal: 'Four is twice two.' },
      { type: 'derive', title: 'Steps', steps: [{ tex: 'a = b', why: 'Given.' }, { tex: 'b = a', why: 'Equality is symmetric.' }] },
      { type: 'check', question: 'Complete the square.', answer: { kind: 'slots', template: S`$x^2 + {0}x + {1}$`, tiles: ['6', '8', '9'], solution: ['6', '9'] }, reveal: 'Half of six, squared, is nine.' },
      { type: 'limits', title: 'Check the limits', tests: [{ name: 'Zero input', result: 'Multiplying by zero gives zero.' }] },
      { type: 'recap', title: 'Recap', points: ['Multiply two numbers.', 'Check a boundary case.'] }
    ]
  };
  mutate(spec, spec.cards);
  return spec;
}

function makeNonStrictContext(topicPatch = {}, extras = {}) {
  const topic = Object.assign({
    id: 'demo-topic',
    title: 'Steady Flow',
    description: 'Flow along a streamline on a simply connected domain.',
    hook: '<p>Follow a streamline through the intersection of two pipes.</p>',
    whyExists: { html: '<p>High leverage and the loss landscape appear in optimization and finance.</p>' },
    concept: { html: '<p>In steady flow, streamlines never cross.</p>' },
    definition: { html: '<p>A streamline is tangent to velocity everywhere.</p>' },
    formalDefinitions: [{ term: 'Streamline', symbol: '$\\vec{v} \\times d\\vec{r} = 0$', definition: 'Curve tangent to the velocity field.' }],
    stuckGuide: { html: '<p>Check the domain before using Bernoulli along a streamline.</p>' },
    selfStudyGuide: { title: 'Study Notes', cards: [{ title: 'Method', content: '<p>Compute the intersection first.</p>' }] },
    universityWalkthrough: { title: 'Walkthrough', sections: [{ title: 'Core Argument', content: '<p>Use a simply connected region.</p>' }] },
    exercises: [{ question: 'What stays constant along a streamline?', options: ['Head', 'Shear', 'Viscosity'], correctIndex: 0 }],
    freeResponse: [{ question: 'Find the intersection value.', accept: [4] }]
  }, topicPatch);

  return Object.assign({
    MATH_MODULES: [{ id: 'demo-mod', title: 'Demo Module', description: 'Clean module description.', topics: [topic] }],
    DeepenContent: { applied: () => [], taught: () => [] },
    ProblemEngine: { checkAnswer: () => true }
  }, extras);
}

test('checkText catches literal, escaped, and HTML-entity em dashes', () => {
  const samples = [
    'A derivative measures slope — not height.',
    'f(x) = x\u00b2 \u2014 move the slider.',
    String.raw`f(x) = x^2 \u2014 move the slider.`,
    'Rate of change &mdash; local slope.',
    'Rate of change &#8212; local slope.',
    'Rate of change &#x2014; local slope.',
    'Check $\\text{slope — rise}$ inside math.'
  ];
  for (const sample of samples) {
    const errors = [];
    content.checkText(sample, 'sample', katex, errors);
    assert.ok(errors.length > 0, `expected em dash rejection for: ${sample}`);
  }
});

test('checkText catches expanded AI kill-list words and phrases', () => {
  const samples = [
    'This forms a rich tapestry of theorems.',
    'Let us delve into quadratic forms.',
    'We are delving into vector spaces.',
    'The mathematical landscape changes with dimension.',
    'A new paradigm for solving equations.',
    'Notice the nuance of this proof.',
    'Each facet of the theorem matters.',
    'This formula is a testament to Euler.',
    'A symphony of algebraic identities.',
    'Start your journey through calculus.',
    'Dive into the integral table.',
    'Master the art of factoring.',
    'Interestingly, the series still converges.',
    'Ultimately, both routes agree.',
    'Crucially, the denominator stays nonzero.',
    'These two spaces are fundamentally distinct.',
    'An unprecedented jump in error.',
    'These axioms underpin the proof.',
    'Substitution makes the integral effortless.',
    'This step is not merely algebraic.',
    'Streamlining the algebra saves space.',
    'A streamlined derivation gives the bound.',
    'It serves to highlight the boundary term.'
  ];
  for (const sample of samples) {
    const errors = [];
    content.checkText(sample, 'sample', katex, errors);
    assert.ok(errors.length > 0, `expected avoid-list rejection for: ${sample}`);
  }
});

test('checkText catches "not only ... but also" while allowing plain scope uses of "not only"', () => {
  for (const bad of [
    'The rule not only simplifies algebra, but also clarifies the geometry.',
    'Not only does $f$ vanish at zero, but also its derivative vanishes there.',
    'It is <strong>not only</strong> continuous, <em>but also</em> differentiable.'
  ]) {
    const errors = [];
    content.checkText(bad, 'bad', katex, errors);
    assert.ok(errors.length > 0, `expected rejection for: ${bad}`);
  }
  for (const good of [
    'Bound $f\'\'$ on the whole interval, not only at $x_0$.',
    'The induction step works for every $k$, not only for large $k$.',
    'Report the size of an effect, not only its p-value.'
  ]) {
    const errors = [];
    content.checkText(good, 'good', katex, errors);
    assert.deepEqual(errors, [], `unexpected error for: ${good}`);
  }
});

test('checkText allows valid domain terms: streamline, loss landscape, leverage, intersection, simply connected', () => {
  const valid = [
    'In steady, incompressible, inviscid flow along a streamline, Bernoulli energy stays constant.',
    'Streamlines never cross in steady laminar flow.',
    'Gradient descent steps downhill on the loss landscape.',
    'Compare the curvature of the loss-landscape surface.',
    'A point far from the mean in $x$ has high leverage.',
    'With admissible leverage fraction $f$, variance grows quadratically.',
    'The intersection of $A$ and $B$ contains all shared elements.',
    'On a simply connected open domain, zero curl implies a conservative field.',
    'One unlocked door already defeats the universal claim.',
    'No program can decide an interesting semantic property of arbitrary programs.',
    'The Fundamental Theorem of Calculus connects derivatives and integrals.'
  ];
  for (const sentence of valid) {
    const errors = [];
    content.checkText(sentence, 'valid', katex, errors);
    assert.deepEqual(errors, [], `false positive on valid domain prose: ${sentence}`);
  }
});

test('checkModule checks non-strict and non-taught topics across all prose and practice fields', () => {
  const cleanCtx = makeNonStrictContext();
  assert.deepEqual(content.checkModule(cleanCtx, 'demo-mod', katex).errors, []);

  const cases = [
    ['description', { description: 'A journey through linear maps.' }],
    ['hook', { hook: '<p>Dive into this equation &mdash; now.</p>' }],
    ['whyExists', { whyExists: { html: '<p>This is not merely a formula.</p>' } }],
    ['concept', { concept: { html: '<p>A rich tapestry of results.</p>' } }],
    ['concept lost escape', { concept: { html: 'Compute \frac{1}{2}.' } }],
    ['definition', { definition: { html: '<p>It not only preserves length, but also angles.</p>' } }],
    ['formalDefinitions', { formalDefinitions: [{ term: 'Map', definition: 'Crucially, the kernel is trivial.' }] }],
    ['stuckGuide', { stuckGuide: { html: '<p>Ultimately, check the sign.</p>' } }],
    ['selfStudyGuide inline', { selfStudyGuide: { title: 'Guide', cards: [{ title: 'Method', content: '<p>Master the art of integration.</p>' }] } }],
    ['universityWalkthrough inline', { universityWalkthrough: { title: 'Proof', sections: [{ title: 'Core', content: '<p>Interestingly, the bound is tight.</p>' }] } }],
    ['exercises', { exercises: [{ question: 'Which paradigm applies?', options: ['A', 'B', 'C'], correctIndex: 0 }] }],
    ['freeResponse', { freeResponse: [{ question: 'Find $x$ — enter a number.', accept: [2] }] }]
  ];
  for (const [label, patch] of cases) {
    const ctx = makeNonStrictContext(patch);
    const { errors } = content.checkModule(ctx, 'demo-mod', katex);
    assert.ok(errors.length > 0, `expected checkModule to catch issue in ${label}`);
  }

  // External selfStudyGuide and universityWalkthrough maps are checked too.
  const extGuideCtx = makeNonStrictContext(
    { selfStudyGuide: undefined },
    { MATH_SELF_STUDY_GUIDES: { 'demo-mod:demo-topic': { title: 'Guide', cards: [{ title: 'Method', content: '<p>Delve into the proof.</p>' }] } } }
  );
  assert.ok(content.checkModule(extGuideCtx, 'demo-mod', katex).errors.length > 0, 'external selfStudyGuide should be checked');

  const extWalkCtx = makeNonStrictContext(
    { universityWalkthrough: undefined },
    { MATH_UNIVERSITY_WALKTHROUGHS: { 'demo-mod:demo-topic': { title: 'Proof', sections: [{ title: 'Core', content: '<p>A nuanced bound — check it.</p>' }] } } }
  );
  assert.ok(content.checkModule(extWalkCtx, 'demo-mod', katex).errors.length > 0, 'external universityWalkthrough should be checked');
});

test('checkLesson and checkFigureColors forbid dark-mode black/white/orange figure references', () => {
  assert.equal(typeof lessons.checkFigureColors, 'function', 'checkFigureColors should be exported');

  const badFigureCopy = [
    'Compare the blue curve with the thin black line.',
    'Move the slider until it touches the white curve.',
    'The black dashed line marks the asymptote.',
    'Look at the open white circle at $x = 2$.',
    'The orange bar shows the sample mean.',
    'Notice that the thin line is black.',
    'The tangent vector is drawn in white.',
    'The shaded region sits on a white background.'
  ];
  for (const sentence of badFigureCopy) {
    const errors = [];
    lessons.checkFigureColors(sentence, 'card', errors);
    assert.ok(errors.length > 0, `expected figure-color error for: ${sentence}`);
  }

  // Integration through checkLesson
  const badSpec = makeLesson((spec, cards) => {
    cards[1].body = '<p>Watch the thin black line as $x$ grows.</p>';
  });
  const badErrors = lessons.checkLesson(badSpec, { topic: {}, library, widgets: demoWidgets, katex });
  assert.ok(badErrors.some(e => /thin black line|black line|theme/i.test(e)), `expected black line rejection, got: ${badErrors.join('; ')}`);

  // Em dash and kill-list checks on lesson card prose
  const slopSpec = makeLesson((spec, cards) => {
    cards[1].body = '<p>This rule not only scales area, but also flips orientation — check it.</p>';
  });
  const slopErrors = lessons.checkLesson(slopSpec, { topic: {}, library, widgets: demoWidgets, katex });
  assert.ok(slopErrors.some(e => /em dash|not only/i.test(e)), `expected em dash/slop rejection, got: ${slopErrors.join('; ')}`);
});

test('checkLesson and checkFigureColors allow valid chess, probability, logic, physics, and finance color examples', () => {
  const validExamples = [
    'A white knight stands on a black square of the chessboard.',
    'An urn holds $3$ black balls and $5$ white balls.',
    'A standard deck has $26$ black cards and $26$ red cards.',
    'Paint is mixed from red and white in the ratio $3 : 5$.',
    'A black swan on this lake disproves the claim that every swan is white.',
    'Around a black hole, free paths follow spacetime geodesics.',
    'At $\\phi = 0$ the series is white noise.',
    'Follow a hedge to the Black-Scholes equation.',
    'White light enters a glass prism and splits by wavelength.',
    'Follow the thin solid line, the dashed blue curve, and the yellow dot.'
  ];
  for (const sentence of validExamples) {
    const errors = [];
    lessons.checkFigureColors(sentence, 'card', errors);
    assert.deepEqual(errors, [], `false positive on valid example: ${sentence}`);
  }

  const goodSpec = makeLesson((spec, cards) => {
    cards[1].body = '<p>An urn holds $3$ black balls and $5$ white balls, and a white knight sits on a black square.</p>';
  });
  const goodErrors = lessons.checkLesson(goodSpec, { topic: {}, library, widgets: demoWidgets, katex });
  assert.deepEqual(goodErrors, []);
});
