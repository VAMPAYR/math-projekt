/* A stuck learner always finds a way on: js/problem_help.js cuts an explanation before its result, and
   js/problem_engine.js gives more help with every miss. Run with: node --test tests/problem_help.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const { loadCurriculum } = require('../tools/check_content.cjs');

const curriculum = loadCurriculum();
const { wayIn } = curriculum.ProblemHelp;
/* Every problem and part that takes a typed answer. */
const typed = curriculum.MATH_MODULES.flatMap(mod => mod.topics.flatMap(topic => [
  ...(topic.freeResponse || []).map((prob, i) => [prob, `${mod.id}::${topic.id} short answer ${i + 1}`]),
  ...(topic.multiPart || []).flatMap((prob, i) => (prob.parts || []).map(part => [part, `${mod.id}::${topic.id} parts ${i + 1}`])),
  ...(topic.fadedExamples || []).flatMap((prob, i) => prob.steps.filter(step => step.given === undefined).map(step => [step, `${mod.id}::${topic.id} example ${i + 1}`]))
]));

test('the first steps end where the explanation states its result', () => {
  for (const [explanation, accept, wanted] of [
    ['$7 + 3d = 31$, so $3d = 24$ and $d = 8$ km.', 8, '$7 + 3d = 31$, so $3d = 24$ …'],
    ['Each side has $\\frac{26}{2} = 13$ cm.', 13, 'Each side has $\\frac{26}{2}$ …'],
    ['Subtract $4$ from both sides. The answer is $5$.', 5, 'Subtract $4$ from both sides.'],
    ['Divide both sides by the coefficient of $x$.', 'divide', ''],
    ['$2^9 = 512$ is too small, and $2^{10} = 1024$ is enough.', 10, ''],
    ['$x = 3$.', 3, ''],
    ['', 3, '']
  ]) assert.equal(wayIn({ explanation, accept }), wanted, explanation);
  assert.equal(wayIn({}), '');
  assert.equal(wayIn(null), '');
});

test('in the whole curriculum the first steps are the start of the explanation, and never all of it with the result', () => {
  assert.ok(typed.length > 4000);
  const faults = [];
  let shown = 0;
  for (const [prob, place] of typed) {
    const whole = String(prob.explanation || '').trim();
    const way = wayIn(prob);
    if (!way) continue;
    shown++;
    const start = way.replace(/\s*…$/, '').replace(/\$\$?$/, '').trim();
    if (!whole.startsWith(start)) faults.push(`${place}: "${way}" is not the start of "${whole}"`);
    if ((way.match(/\$/g) || []).length % 2) faults.push(`${place}: a formula is left open in "${way}"`);
    const numbers = [].concat(prob.accept).filter(a => typeof a === 'number' || /^-?\d+(?:\.\d+)?$/.test(String(a))).map(Number);
    /* A result stands after an equals sign and before the end of the formula. */
    const results = [...way.replace(/ …$/, '').matchAll(/=\s*(-?\d+(?:\.\d+)?)\s*(?=\$|,|\.\s|$)/g)].map(found => Number(found[1]));
    if (numbers.some(n => results.includes(n))) faults.push(`${place}: "${way}" gives ${numbers[0]} away`);
  }
  assert.deepEqual(faults, []);
  assert.ok(shown > typed.length * 0.8, `${shown} of ${typed.length} have first steps`);
});

/* ---------- The practice cards, on a page of plain objects ---------- */
function element(id = '') {
  const classes = new Set();
  return {
    id, dataset: {}, style: {}, attributes: {}, innerHTML: '', textContent: '', value: '', disabled: false, children: [],
    classList: {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      contains: name => classes.has(name),
      toggle(name, force) { const on = force === undefined ? !classes.has(name) : !!force; if (on) classes.add(name); else classes.delete(name); return on; }
    },
    setAttribute(name, value) { this.attributes[name] = String(value); if (name.startsWith('data-')) this.dataset[name.slice(5)] = String(value); },
    removeAttribute(name) { delete this.attributes[name]; },
    addEventListener() {}, focus() {}, remove() {}, append() {}, insertAdjacentHTML(place, html) { this.innerHTML += html; },
    appendChild(child) { this.children.push(child); },
    querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null; }
  };
}

function page(topic, { voice = null } = {}) {
  const nodes = new Map();
  const log = { right: [], wrong: 0, review: [] };
  const context = {
    console, MATH_MODULES: [{ id: 'mod', order: 1, title: 'Mod', topics: [{ id: 'topic', title: 'Topic', ...topic }] }],
    document: {
      documentElement: element(), body: element(), addEventListener() {}, createElement: tagName => Object.assign(element(), { tagName }),
      getElementById: id => nodes.get(id) || null, querySelector: () => null, querySelectorAll: () => []
    },
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0,
    GameState: { recordCorrectAnswer: (...args) => { log.right.push(args); return { xpGained: 20 }; }, recordWrongAnswer() { log.wrong++; }, showXPGain() {} },
    ReviewEngine: { recordAttempt: attempt => log.review.push(attempt) },
    MathEngine: { renderAllMath() {} }, LessonNarration: voice
  };
  context.window = context;
  vm.createContext(context);
  ['js/expression_check.js', 'js/problem_help.js', 'js/problem_engine.js'].forEach(file => vm.runInContext(read(file), context, { filename: file }));
  const engine = vm.runInContext('ProblemEngine', context);
  const mount = (...ids) => ids.forEach(id => nodes.set(id, element(id)));
  return { engine, log, mount, node: id => nodes.get(id), shows: id => nodes.get(id).classList.contains('show') };
}

const taxi = { question: 'How far?', accept: 8, hint: 'Remove the fixed charge.', explanation: '$7 + 3d = 31$, so $3d = 24$ and $d = 8$ km.', difficulty: 'easy' };
const typedParts = id => [id, ...['input', 'hint', 'way', 'way-text', 'correct', 'incorrect', 'incorrect-text', 'solution', 'solution-text'].map(part => `${id}-${part}`)];

/* The card's hint button, which remembers that the hint was opened. */
function withHintButton(p, id) {
  const button = element();
  p.node(id).querySelector = selector => (selector === '.pr-hint' ? button : null);
}

test('each miss brings more help, and the third opens the solution', () => {
  const p = page({ freeResponse: [taxi] });
  const id = 'fr-topic-0';
  p.mount(...typedParts(id));
  withHintButton(p, id);
  const answer = value => { p.node(`${id}-input`).value = value; p.engine.checkFreeResponse(id, 0, 'topic', 'mod'); };
  answer('71');
  assert.equal(p.shows(`${id}-hint`), true, 'the first miss opens the hint');
  assert.equal(p.shows(`${id}-way`), false);
  answer('71');
  assert.equal(p.log.wrong, 1, 'the same answer again is not a second miss');
  answer('72');
  assert.equal(p.shows(`${id}-way`), true, 'the second miss shows the first steps');
  assert.match(p.node(`${id}-way-text`).innerHTML, /3d = 24/);
  assert.doesNotMatch(p.node(`${id}-way-text`).innerHTML, /d = 8/);
  assert.equal(p.shows(`${id}-solution`), false);
  answer('73');
  assert.equal(p.shows(`${id}-solution`), true, 'the third miss opens the solution');
  assert.match(p.node(`${id}-solution-text`).innerHTML, /The answer is <strong>8<\/strong>[\s\S]*d = 8/);
  assert.equal(p.node(`${id}-input`).disabled, true);
  answer('8');
  assert.equal(p.log.right.length, 0, 'an opened solution earns nothing');
  assert.equal(p.log.wrong, 3);
});

test('a solution can be opened before any try: a quiet miss that comes back in review', () => {
  const p = page({ freeResponse: [taxi] });
  const id = 'fr-topic-0';
  p.mount(...typedParts(id));
  p.engine.revealFRAnswer(id, 0, 'topic', 'mod');
  assert.equal(p.shows(`${id}-solution`), true);
  assert.equal(p.log.wrong, 0, 'asking is not a mistake');
  assert.deepEqual(p.log.review.map(entry => [entry.field, entry.index, entry.correct]), [['freeResponse', 0, false]]);
  p.engine.revealFRAnswer(id, 0, 'topic', 'mod');
  assert.equal(p.log.review.length, 1);
});

test('every kind of problem offers its answer', () => {
  const { engine } = page({});
  const kinds = {
    renderFreeResponse: { question: 'Enter 2.', accept: 2 },
    renderFillBlanks: { question: 'Fill in.', expression: 'It is {{0}}.', blanks: [{ accept: 2 }] },
    renderStepBuilder: { question: 'Build.', steps: [{ content: 'First.' }, { content: 'Second.' }] },
    renderMatching: { pairs: [{ left: 'In', right: 'Out' }] },
    renderMultiPart: { question: 'Solve.', parts: [{ question: 'Enter 2.', accept: 2 }] },
    renderFadedExamples: { problem: 'Complete.', steps: [{ prompt: 'Enter 2.', accept: 2 }] },
    renderQuantComparison: { quantityA: '1', quantityB: '2', correctIndex: 1 },
    renderMultiSelect: { question: 'Select.', options: ['2', '3'], correctIndices: [0] },
    renderStrategySelect: { scenario: 'Pick.', options: ['A', 'B'], correctIndex: 1 }
  };
  for (const [render, prob] of Object.entries(kinds)) assert.match(engine[render]([prob], 'mod', 'topic'), /class="btn btn-ghost pr-solve"/, render);
});

test('a part, a blank, or a step that was shown closes without a reward', () => {
  const parts = page({ multiPart: [{ question: 'Solve.', parts: [{ question: 'First?', accept: 4, explanation: 'Two and two.' }, { question: 'Second?', accept: 5 }] }] });
  const id = 'mp-topic-0';
  parts.mount(id, `${id}-complete`, ...[0, 1].flatMap(i => [`${id}-part-${i}`, `${id}-part-${i}-input`, `${id}-part-${i}-feedback`]));
  parts.engine.givePart(id, 0, 'topic', 'mod');
  assert.equal(parts.node(`${id}-part-0-input`).value, '4');
  assert.equal(parts.node(`${id}-part-0-input`).disabled, true);
  assert.match(parts.node(`${id}-part-0-feedback`).innerHTML, /The answer is 4\.[\s\S]*Two and two/);

  const blanks = page({ fillBlanks: [{ question: 'Fill in.', expression: 'It is {{0}}.', blanks: [{ accept: 'even' }], explanation: 'Two divides it.' }] });
  const card = 'fb-topic-0';
  blanks.mount(card, `${card}-blank-0`, `${card}-correct`, `${card}-incorrect`, `${card}-solution`, `${card}-solution-text`);
  blanks.engine.revealBlanks(card, 0, 'topic', 'mod');
  assert.equal(blanks.node(`${card}-blank-0`).value, 'even');
  assert.match(blanks.node(`${card}-solution-text`).innerHTML, /even[\s\S]*Two divides it/);
  assert.equal(parts.log.right.length + blanks.log.right.length, 0);
  assert.equal(parts.log.wrong + blanks.log.wrong, 0);
});

test('a choice that was not made can be shown', () => {
  const p = page({ strategySelect: [{ scenario: 'Pick.', options: ['A', 'B', 'C'], correctIndex: 1, explanation: 'B needs one step.' }] });
  const id = 'ss-topic-0';
  p.mount(id, `${id}-correct`, `${id}-incorrect`, `${id}-incorrect-text`, ...[0, 1, 2].map(i => `${id}-opt-${i}`));
  p.engine.selectStrategy(id, -1, 0, 'topic', 'mod');
  assert.equal(p.node(`${id}-opt-1`).classList.contains('correct'), true);
  assert.match(p.node(`${id}-incorrect-text`).innerHTML, /B needs one step/);
  assert.equal(p.log.wrong, 0);
  assert.equal(p.log.review[0].correct, false);
});

test('the voice gives the next help and never the instruction', () => {
  const offers = [];
  const voice = { helps: () => false, offerHelp: (host, parts, options) => offers.push([parts.map(part => part.html).join(' '), options.label]), endHelp() {} };
  const p = page({ freeResponse: [taxi, { ...taxi, hint: '', explanation: '' }] }, { voice });
  const ui = p.engine.ui;
  p.mount(...typedParts('a'), ...typedParts('b'));
  withHintButton(p, 'a');
  const first = ui.afterMiss('a', taxi, '', 1);
  assert.equal(first.say, 'Use the hint above.');
  assert.deepEqual([first.voice.label, /3d = 24/.test(first.voice.parts[0].html)], ['Hear the first steps', true], 'the hint is on the page, so the voice goes one step further');
  const bare = ui.afterMiss('b', { ...taxi, hint: '', explanation: '' }, '', 1);
  assert.equal(bare.voice, null, 'with nothing to add, the voice stays silent');
  assert.match(bare.say, /open the solution/);

  /* With "After every mistake", the help appears as it is spoken. */
  voice.helps = () => true;
  p.mount(...typedParts('c'));
  withHintButton(p, 'c');
  const aloud = ui.afterMiss('c', taxi, 'You added the fixed charge.', 1);
  assert.deepEqual([...aloud.voice.parts].map(part => part.html), ['You added the fixed charge.', taxi.hint]);
  assert.equal(p.shows('c-hint'), false);
  aloud.voice.parts[1].show();
  assert.equal(p.shows('c-hint'), true);
});

test('strategyFor follows precedence order and strips markup cleanly', () => {
  const ctx = {
    MATH_MODULES: [
      {
        id: 'm1',
        topics: [
          {
            id: 't1',
            title: 'One',
            strategy: 'Topic strategy line.',
            selfStudyGuide: { cards: [{ title: 'Method', content: '<ol><li>First step.</li><li>Second step.</li></ol>' }] },
            stuckGuide: { html: '<div class="callout"><h4>Tip</h4><ol><li>First stuck rule.</li><li>Second.</li></ol></div>' }
          },
          {
            id: 't2',
            title: 'Two',
            selfStudyGuide: { cards: [{ title: 'Method Choice', content: '<p>Pick substitution when $x &lt; 2$.</p>' }] },
            stuckGuide: '<p>Check the sign.</p>'
          },
          {
            id: 't3',
            title: 'Three',
            stuckGuide: { html: '<div class="callout"><h4>Tip</h4><ul><li>Write units beside each number.</li></ul></div>' }
          },
          {
            id: 't4',
            title: 'Four'
          },
          {
            id: 't5',
            title: 'Five'
          }
        ]
      }
    ],
    MATH_SELF_STUDY_GUIDES: {
      'm1:t4': { cards: [{ title: 'Method', content: '<p>Global guide method &amp; check.</p>' }] }
    }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('js/problem_help.js'), ctx, { filename: 'js/problem_help.js' });
  const { strategyFor } = ctx.ProblemHelp;

  assert.equal(strategyFor('m1', 't1', { strategy: '<b>Prob strategy.</b>', strategyHint: 'Hint strategy.' }), 'Prob strategy.');
  assert.equal(strategyFor('m1', 't1', { strategyHint: 'Hint <em>strategy</em>.' }), 'Hint strategy.');
  assert.equal(strategyFor('m1', 't1', {}), 'Topic strategy line.');
  assert.equal(strategyFor('m1', 't2', {}), 'Pick substitution when $x < 2$.');
  assert.equal(strategyFor('m1', 't3', {}), 'Write units beside each number.');
  assert.equal(strategyFor('m1', 't4', {}), 'Global guide method & check.');
  assert.equal(strategyFor('m1', 't5', {}), '');
  assert.equal(strategyFor('missing', 'topic', {}), '');
  assert.equal(strategyFor('missing', 'topic', { strategy: 'Fallback strategy.' }), 'Fallback strategy.');
});

test('lessonHref, referenceHref, and lessonLinks build safe escaped links and hide unknown topics', () => {
  const ctx = {
    MATH_MODULES: [{ id: 'algebra-1', topics: [{ id: 'linear-eq', title: 'Linear Equations' }] }]
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('js/problem_help.js'), ctx, { filename: 'js/problem_help.js' });
  const { lessonHref, referenceHref, lessonLinks } = ctx.ProblemHelp;

  assert.equal(lessonHref('algebra-1', 'linear-eq'), '#/learn/algebra-1/linear-eq');
  assert.equal(lessonHref('algebra-1', 'linear-eq', 'derive'), '#/learn/algebra-1/linear-eq/derive');
  assert.equal(lessonHref('algebra-1', 'linear-eq', 'step 1'), '#/learn/algebra-1/linear-eq/step%201');
  assert.equal(lessonHref('', 'linear-eq'), '');

  assert.equal(referenceHref('algebra-1', 'linear-eq'), '#/reference/algebra-1/linear-eq/lesson-method');
  assert.equal(referenceHref('algebra-1', 'linear-eq', 'lesson-examples'), '#/reference/algebra-1/linear-eq/lesson-examples');
  assert.equal(referenceHref('algebra-1', ''), '');

  const defaultLinks = lessonLinks('algebra-1', 'linear-eq');
  assert.equal(
    defaultLinks,
    '<p class="help-links"><a class="link help-link" href="#/learn/algebra-1/linear-eq">Open the lesson</a> <a class="link help-link" href="#/reference/algebra-1/linear-eq/lesson-method">Read the method</a></p>'
  );

  const customLinks = lessonLinks('algebra-1', 'linear-eq', {
    card: 'derive',
    section: 'lesson-examples',
    lessonLabel: '<img src=x onerror=1> "Lesson" & more',
    referenceLabel: "Read 'examples'"
  });
  assert.ok(customLinks.includes('href="#/learn/algebra-1/linear-eq/derive"'));
  assert.ok(customLinks.includes('href="#/reference/algebra-1/linear-eq/lesson-examples"'));
  assert.ok(customLinks.includes('&lt;img src=x onerror=1&gt; &quot;Lesson&quot; &amp; more'));
  assert.ok(customLinks.includes('Read &#39;examples&#39;'));
  assert.ok(!customLinks.includes('<img'));

  assert.equal(lessonLinks('algebra-1', 'unknown'), '');
  assert.equal(lessonLinks('unknown', 'linear-eq'), '');
});
