const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadCurriculum, katexRenderer, checkText } = require('../tools/check_content.cjs');
const { loadWidgets } = require('../tools/registry.cjs');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function loadLibrary(extra = {}) {
  const context = Object.assign({ console, setTimeout, clearTimeout }, extra);
  context.window = context;
  vm.createContext(context);
  vm.runInContext(read('js/lesson_library.js'), context, { filename: 'js/lesson_library.js' });
  return context;
}

const curriculum = loadCurriculum();
const modules = curriculum.MATH_MODULES;
const guides = { MATH_SELF_STUDY_GUIDES: curriculum.MATH_SELF_STUDY_GUIDES, MATH_UNIVERSITY_WALKTHROUGHS: curriculum.MATH_UNIVERSITY_WALKTHROUGHS };
const context = loadLibrary(guides);
const library = context.LessonLibrary;
const plain = value => JSON.parse(JSON.stringify(value));
const topics = modules.flatMap(mod => mod.topics.map(topic => ({ mod, topic, at: `${mod.id}::${topic.id}` })));

/* A small valid authored lesson. Each test breaks one thing. */
function lesson(change = () => {}) {
  const S = String.raw;
  const spec = {
    objective: 'Explain why the product rule has two terms.',
    minutes: 5,
    cards: [
      { type: 'discover', title: 'Turn the dial', figure: { widget: 'demo.dial', params: { theta: 10 } }, answer: { kind: 'manipulate', goal: { state: 'theta', near: 60, tolerance: 1 }, prompt: 'Set the dial to 60 degrees.' }, reveal: 'The dial reads 60 degrees.' },
      { type: 'idea', title: 'One idea', body: S`<p>A speed satisfies $v < c$.</p>` },
      { type: 'check', question: 'What is 3 times 4?', answer: { kind: 'number', accept: [12], tolerance: 0, verify: () => 3 * 4 }, reveal: 'Three rows of four make 12.' },
      { type: 'define', title: 'Product', term: 'Product', statement: 'The result of a multiplication.' },
      { type: 'check', question: 'Which number is even?', answer: { kind: 'choice', options: [{ text: '4', correct: true }, { text: '7', feedback: 'Seven leaves a remainder of one.' }] }, reveal: 'Four is twice two.' },
      { type: 'derive', title: 'Steps', steps: [{ tex: 'a = b', why: 'Given.' }, { tex: 'b = a', why: 'Equality is symmetric.' }] },
      { type: 'check', question: 'Complete the square.', answer: { kind: 'slots', template: S`$x^2 + {0}x + {1}$`, tiles: ['6', '8', '9'], solution: ['6', '9'] }, reveal: 'Half of six, squared, is nine.' },
      { type: 'recap', title: 'Recap', points: ['Multiply two numbers.', 'Read a dial.'] }
    ]
  };
  change(spec, spec.cards);
  return spec;
}
const registry = new Map([['demo.dial', { id: 'demo.dial', params: { theta: { default: 10, min: 0, max: 90 } }, goals: { right: { check: s => s.theta === 90 } } }]]);
const errorsOf = (change, widgets = registry) => plain(library.validate(lesson(change), widgets));
function reports(change, pattern, widgets) {
  const errors = errorsOf(change, widgets);
  assert.ok(errors.some(e => pattern.test(e)), `expected ${pattern}, got:\n${errors.join('\n') || '(no errors)'}`);
}

test('the validator accepts a well-formed lesson and needs no document', () => {
  assert.deepEqual(errorsOf(() => {}), []);
  assert.equal(typeof context.document, 'undefined');
});

test('the validator names structural mistakes precisely', () => {
  reports((s, c) => { c[1].colour = 'red'; }, /card 2 \(idea\): unknown field "colour"/);
  reports((s, c) => { c[1].type = 'lecture'; }, /lecture/);
  reports((s, c) => { c[0].type = 'idea'; delete c[0].answer; delete c[0].reveal; }, /discover|predict/);
  reports((s, c) => { c.pop(); c.push({ type: 'idea', title: 'End', body: '<p>The end.</p>' }); }, /recap/);
  reports((s, c) => { c[1].body = `<p>${'word '.repeat(90)}</p>`; }, /90|80/);
  reports((s, c) => { delete c[2].reveal; }, /reveal/);
  reports((s, c) => { c.splice(2, 0, { type: 'idea', title: 'Two', body: '<p>Two.</p>' }, { type: 'idea', title: 'Three', body: '<p>Three.</p>' }); }, /in a row|consecutive|follow/i);
});

test('the validator checks answers, not only their shape', () => {
  reports((s, c) => { c[0].question = 'What is 60 degrees?'; }, /answer\.prompt.*cannot be answered/);
  reports((s, c) => { delete c[4].answer.options[1].feedback; }, /options\[1\].*feedback|feedback.*options\[1\]/);
  reports((s, c) => { c[4].answer.options[0].correct = false; }, /correct/);
  reports((s, c) => { c[6].answer.solution = ['6', '10']; }, /10/);
  reports((s, c) => { c[6].answer.template = '$x^2 + {0}x$'; }, /\{1\}|slot/i);
  reports((s, c) => { delete c[2].answer.verify; }, /verify/);
  reports((s, c) => { c[2].answer.verify = () => 13; }, /verify|13/);
  reports((s, c) => { c[2].answer.verify = () => { throw new Error('no givens'); }; }, /no givens|threw/);
  reports((s, c) => { c[4].answer = { kind: 'estimate', min: 0, max: 10, value: 4, tolerance: 1, verify: () => 7 }; }, /verify|7/);
  reports((s, c) => { c[4].answer = { kind: 'estimate', min: 0, max: 10, value: 14, tolerance: 1 }; }, /14|between|range/);
});

test('the validator checks figures and goals against the registry', () => {
  reports((s, c) => { c[0].figure.widget = 'demo.missing'; }, /demo\.missing/);
  reports((s, c) => { c[0].figure.params = { phi: 3 }; }, /phi/);
  reports((s, c) => { c[0].answer.goal = { state: 'phi', near: 3 }; }, /phi/);
  reports((s, c) => { c[0].answer.goal = { named: 'left' }; }, /left/);
  reports((s, c) => { c[0].answer.goal = { state: 'theta' }; }, /near|between|is/);
  assert.deepEqual(errorsOf((s, c) => { c[0].figure.widget = 'demo.missing'; }, null), [], 'widgets are not checked without a registry');
});

test('the validator finds broken TeX', () => {
  reports((s, c) => { c[1].body = '<p>Here $v<c$ holds.</p>'; }, /</);
  reports((s, c) => { c[1].body = '<p>Here $frac{1}{2}$ is a half.</p>'; }, /backslash|frac/);
  reports((s, c) => { c[1].body = '<p>It costs $5 today.</p>'; }, /\$|dollar/i);
  reports((s, c) => { c[1].body = '<p>Open <strong>bold.</p>'; }, /strong|tag|markup/i);
});

test('typed numbers are read the way learners write them', () => {
  const cases = { '12': 12, '-3/4': -0.75, '−2.5': -2.5, '1.5e-3': 0.0015, '3×10^8': 3e8, '1,250': 1250, '√3/2': Math.sqrt(3) / 2, '5√2': 5 * Math.SQRT2, '2π/3': 2 * Math.PI / 3 };
  for (const [text, value] of Object.entries(cases)) assert.ok(Math.abs(library.parseNumber(text) - value) < 1e-9 * Math.max(1, Math.abs(value)), `${text} gave ${library.parseNumber(text)}`);
  for (const text of ['', 'x', '1+1', '3/0', '--2']) assert.equal(library.parseNumber(text), null, `"${text}" is not a number`);
});

test('option order follows the seed, is complete, and keeps sorted numbers sorted', () => {
  const words = ['alpha', 'beta', 'gamma', 'delta'].map(text => ({ text }));
  const first = plain(library.displayOrder(4, 'seed', words));
  assert.deepEqual(plain(library.displayOrder(4, 'seed', words)), first);
  assert.deepEqual(first.slice().sort(), [0, 1, 2, 3]);
  const numbers = ['1', '2', '5', '9'].map(text => ({ text }));
  const ways = new Set(Array.from({ length: 40 }, (_, i) => library.displayOrder(4, `visit-${i}`, numbers).join('')));
  assert.deepEqual([...ways].sort(), ['0123', '3210'], 'numbers run up or down');
  const seen = texts => new Set(Array.from({ length: 60 }, (_, i) => library.displayOrder(texts.length, `visit-${i}`, texts).join('')));
  assert.deepEqual([...seen(['None of the above', 'It grows', 'It shrinks'])].sort(), ['120', '210'], 'an option about the others stays last');
  assert.deepEqual([...seen(['Rising', 'Falling', 'Both'])].sort(), ['012', '102']);
  assert.equal(seen(['Add 2 to both sides', 'Lies above it', 'Both limits are 1, yet one series converges']).size, 6, 'the same words inside a sentence change places like any other option');
  assert.deepEqual([...seen(['One', 'Two', 'Both A and B'])], ['012'], 'letters must match the authored list');
  assert.notEqual(library.newVisit(), library.newVisit());
  const places = [0, 0, 0, 0];
  for (let i = 0; i < 400; i++) places[library.displayOrder(4, `lesson-${i}`, words).indexOf(0)]++;
  places.forEach(n => assert.ok(n > 60 && n < 140, `the first option lands evenly: ${places}`));
});

test('every topic compiles into a valid lesson of 9 to 16 cards', () => {
  assert.ok(topics.length >= 179, `found ${topics.length} topics`);
  const problems = [];
  for (const { mod, topic, at } of topics) {
    const spec = library.compile(topic, mod);
    if (spec.cards.length < 9 || spec.cards.length > 16) problems.push(`${at}: ${spec.cards.length} cards`);
    if (!/^(?:discover|predict)$/.test(spec.cards[0].type)) problems.push(`${at}: opens with ${spec.cards[0].type}`);
    if (spec.cards.at(-1).type !== 'recap') problems.push(`${at}: ends with ${spec.cards.at(-1).type}`);
    library.validate(spec).forEach(error => problems.push(`${at}: ${error}`));
  }
  assert.deepEqual(problems, []);
});

test('compiling is deterministic and leaves the curriculum untouched', () => {
  const { mod, topic } = topics.find(t => t.at === 'geometry::triangles');
  const before = JSON.stringify(topic);
  assert.equal(JSON.stringify(library.compile(topic, mod)), JSON.stringify(library.compile(topic, mod)));
  assert.equal(JSON.stringify(topic), before);
});

test('compiled lessons keep every drawing, table, and list whole', () => {
  let drawings = 0;
  for (const { mod, topic, at } of topics) {
    for (const card of library.compile(topic, mod).cards) {
      if (card.figure && card.figure.html) { drawings++; assert.match(card.figure.html, /<svg[\s\S]*<\/svg>/, `${at} lost a drawing`); }
      const body = card.body || '';
      for (const tag of ['table', 'ul', 'ol']) {
        assert.equal((body.match(new RegExp(`<${tag}\\b`, 'g')) || []).length, (body.match(new RegExp(`</${tag}>`, 'g')) || []).length, `${at} cuts a <${tag}>`);
      }
    }
  }
  assert.ok(drawings > 20, `found ${drawings} drawings`);
});

test('an opening question belongs to its hook, or the hook stands alone', () => {
  const at = key => topics.find(t => t.at === key);
  const open = key => { const { mod, topic } = at(key); return library.compile(topic, mod).cards[0]; };
  const party = open('foundations::set-theory');
  assert.equal(party.type, 'discover');
  assert.equal(party.question, undefined);
  assert.match(party.body, /How many total\?<\/p>$/, 'the card stops at the question');
  assert.match(party.more.body, /40/, 'the answer waits behind an expansion');
});

test('counterexamples, verification habits, and verify reach the compiled lesson', () => {
  const { mod, topic } = topics.find(t => t.at === 'geometry::triangles');
  const verify = () => 17;
  const richer = Object.assign({}, topic, {
    counterexamples: [{ claim: 'Every triangle has a right angle.', breaks: 'An equilateral triangle has three angles of 60 degrees.', lesson: 'A right angle is an assumption.' }],
    verificationHabits: [{ check: 'Compare with the longest side', detail: 'The hypotenuse exceeds each leg.' }, { check: 'Read the units', detail: 'Every term is an area.' }],
    freeResponse: topic.freeResponse.map(item => (item.accept && item.accept.includes('17') ? Object.assign({}, item, { verify }) : item))
  });
  const cards = library.compile(richer, mod).cards;
  const claim = cards.find(c => c.type === 'counterexample');
  assert.match(claim.claim, /Every triangle/);
  assert.match(claim.body, /equilateral/);
  assert.match(claim.drops, /assumption/);
  assert.ok(cards.find(c => c.type === 'limits').tests.some(t => /longest side/.test(t.name)));
  assert.ok(library.validate({ ...library.compile(richer, mod) }).length === 0);
  const wrong = lesson((s, c) => { s.compiled = true; c[2].answer.verify = () => 99; });
  assert.ok(library.validate(wrong, registry).some(e => /verify|99/.test(e)), 'a curriculum verify is checked too');
});

test('a widget tagged with a topic becomes a figure of its compiled lesson', () => {
  const { mod, topic } = topics.find(t => t.at === 'calculus1::derivatives-rules') || topics[0];
  const widgets = [{ id: 'demo.tagged', tags: [`${mod.id}::${topic.id}`], params: {} }];
  assert.ok(library.compile(topic, mod, { widgets }).cards.some(c => c.figure && c.figure.widget === 'demo.tagged'));
});

test('the manifest lists exactly the lesson files, and every authored lesson is sound', () => {
  const files = fs.readdirSync(path.join(root, 'js/lessons')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
  assert.deepEqual(plain(library.authored).sort(), files);
  const { widgets } = loadWidgets();
  const katex = katexRenderer();
  const own = loadLibrary(guides);
  files.forEach(id => vm.runInContext(read(`js/lessons/${id}.js`), own, { filename: `js/lessons/${id}.js` }));
  const errors = [];
  const visit = (value, where) => {
    if (typeof value === 'string') checkText(value, where, katex, errors);
    else if (Array.isArray(value)) value.forEach((v, i) => visit(v, `${where}[${i}]`));
    else if (value && typeof value === 'object') {
      Object.keys(value).forEach(key => {
        if (['type', 'id', 'kind', 'widget', 'params', 'controls', 'goal', 'verify', 'unit', 'then', 'accept'].includes(key)) return;
        if (key === 'tex') checkText(`$${value.tex}$`, `${where}.tex`, katex, errors);
        else if (key === 'template') checkText(value.template.replace(/\{\d+\}/g, 'x'), `${where}.template`, katex, errors);
        else visit(value[key], `${where}.${key}`);
      });
    }
  };
  for (const key of own.LessonLibrary.keys()) {
    const spec = own.LessonLibrary.get(...key.split('::'));
    assert.ok(topics.some(t => t.at === key), `${key} is a topic`);
    own.LessonLibrary.validate(spec, widgets).forEach(e => errors.push(`${key}: ${e}`));
    visit(spec.cards, key);
  }
  assert.deepEqual(errors, []);
  assert.ok(own.LessonLibrary.get('geometry', 'triangles'));
  assert.ok(own.LessonLibrary.get('mathematical-meaning', 'models-evidence-and-limits'));
});

test('load injects a listed file once, settles when it fails, and never requests an unlisted one', async () => {
  const added = [];
  const doc = {
    head: { appendChild(script) { added.push(script); } },
    querySelector: () => ({ getAttribute: () => 'js/lesson_library.js?v=3' }),
    createElement: () => ({ remove() {} })
  };
  const page = loadLibrary({ document: doc });
  const L = page.LessonLibrary;
  const first = L.load('geometry');
  const second = L.load('geometry');
  assert.equal(added.length, 1);
  assert.equal(added[0].src, 'js/lessons/geometry.js');
  added[0].onload();
  assert.deepEqual(await Promise.all([first, second]), [true, true]);
  assert.equal(await L.load('no-such-module'), false);
  assert.equal(await L.load('../secrets'), false);
  assert.equal(added.length, 1, 'an unlisted module costs no request');
  const failed = L.load('mathematical-meaning');
  added[1].onerror();
  assert.equal(await failed, false);
  L.load('mathematical-meaning');
  assert.equal(added.length, 3, 'a failed load may be tried again');
});

test('resolve prefers the authored lesson and falls back to the compiler', () => {
  const page = loadLibrary(guides);
  const { mod, topic } = topics.find(t => t.at === 'geometry::triangles');
  assert.equal(page.LessonLibrary.resolve(topic, mod).compiled, true);
  page.LessonLibrary.register('geometry', 'triangles', lesson());
  assert.equal(page.LessonLibrary.resolve(topic, mod).objective, 'Explain why the product rule has two terms.');
  assert.throws(() => page.LessonLibrary.register('geometry', 'triangles', {}), /register/);
});
