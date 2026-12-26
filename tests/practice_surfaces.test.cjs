/* Option order, practice sets, review timing, drill questions, and mini-game figures.
   Run with: node --test tests/practice_surfaces.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

function node(id) {
  const classes = new Set();
  return {
    id, dataset: {}, style: { setProperty() {} }, innerHTML: '', textContent: '', value: '', disabled: false, children: [],
    classList: { add: (...names) => names.forEach(name => classes.add(name)), remove: (...names) => names.forEach(name => classes.delete(name)), contains: name => classes.has(name), toggle() {} },
    setAttribute() {}, removeAttribute() {}, appendChild(child) { this.children.push(child); }, focus() {}, querySelector: () => null, querySelectorAll: () => []
  };
}

function load(files, modules = []) {
  const nodes = new Map();
  const calls = { correct: 0, wrong: 0, review: [], telemetry: [] };
  const context = vm.createContext({
    console, MATH_MODULES: modules, setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {},
    document: {
      body: node('body'), addEventListener() {}, createElement: () => node(''), querySelectorAll: () => [], querySelector: () => null,
      getElementById: id => { if (!nodes.has(id)) nodes.set(id, node(id)); return nodes.get(id); }
    },
    GameState: { recordCorrectAnswer() { calls.correct++; return { xpGained: 10 }; }, recordWrongAnswer() { calls.wrong++; }, showXPGain() {} },
    ReviewEngine: { recordAttempt: entry => calls.review.push(entry) },
    TelemetryAdaptive: { recordAttempt: entry => calls.telemetry.push(entry) },
    MathEngine: { renderAllMath() {} }
  });
  context.window = context;
  files.forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return { context, calls, nodes, get: name => vm.runInContext(name, context) };
}

const LIBRARY = 'js/lesson_library.js';
const PROBLEMS = 'js/problem_engine.js';

/* The buttons as a learner sees them, top to bottom. */
const readButtons = html => [...html.matchAll(/<button type="button" class="option-btn" data-index="(\d+)"[^>]*?onclick="([^"]*)"[^>]*>\s*<span class="option-letter">([A-Z])<\/span>\s*<span class="option-text">([\s\S]*?)<\/span>\s*<\/button>/g)]
  .map(([, index, onclick, letter, text]) => ({ index: Number(index), onclick, letter, text }));

function strategyModule(count = 12) {
  const strategySelect = Array.from({ length: count }, (_, i) => ({
    scenario: `Scenario number ${i + 1} asks for a method.`, options: ['Substitute', 'Factor the sum', 'Complete the square', 'Compare slopes'], correctIndex: 0,
    wrongExplanations: { 1: 'Slip for factoring.', 2: 'Slip for the square.', 3: 'Slip for slopes.' }, explanation: 'Substitution fits.'
  }));
  return [{ id: 'mod', topics: [{ id: 'topic', strategySelect }] }];
}

test('options change places each time a page draws them, while every button keeps its authored index', () => {
  const modules = strategyModule();
  const { get } = load([LIBRARY, PROBLEMS], modules);
  const engine = get('ProblemEngine');
  const problems = modules[0].topics[0].strategySelect;
  const before = engine.renderStrategySelect(problems, 'mod', 'topic');
  const html = engine.renderStrategySelect(problems, 'mod', 'topic');
  assert.notEqual(html, before, 'a second visit shows a new order');
  const buttons = readButtons(html);
  assert.equal(buttons.length, problems.length * 4);
  const places = new Set();
  problems.forEach((problem, i) => {
    const shown = buttons.slice(4 * i, 4 * i + 4);
    assert.deepEqual(shown.map(button => button.letter), ['A', 'B', 'C', 'D'], 'letters follow the page');
    assert.deepEqual(shown.map(button => button.index).sort(), [0, 1, 2, 3], 'each option appears once');
    shown.forEach((button, place) => {
      assert.equal(button.text, problem.options[button.index], 'the text belongs to its authored index');
      assert.ok(button.onclick.includes(`selectStrategy('ss-topic-${i}',${button.index},${i},`), 'the click sends the authored index');
      assert.equal(engine.optionLetter(problem, button.index, 'mod', 'topic'), 'ABCD'[place], 'the letter in feedback is the letter on the page');
    });
    places.add(shown.findIndex(button => button.index === problem.correctIndex));
  });
  assert.ok(places.size >= 3, 'the correct option does not stay in one place');
});

test('a shuffled choice is graded, explained, and stored by its authored index', () => {
  const modules = strategyModule();
  const problems = modules[0].topics[0].strategySelect;
  const { get, calls, nodes } = load([LIBRARY, PROBLEMS], modules);
  const engine = get('ProblemEngine');
  const moved = problems.findIndex(problem => engine.optionLetter(problem, 0, 'mod', 'topic') !== 'A');
  assert.ok(moved >= 0);
  engine.selectStrategy(`ss-topic-${moved}`, 2, moved, 'topic', 'mod');
  assert.equal(calls.wrong, 1);
  const text = nodes.get(`ss-topic-${moved}-incorrect-text`).innerHTML;
  assert.ok(text.includes('Slip for the square.'), 'the slip belongs to the chosen option');
  assert.ok(text.includes(`Better fit: ${engine.optionLetter(problems[moved], 0, 'mod', 'topic')}.`));
  assert.deepEqual([calls.review[0].index, calls.review[0].correct, calls.telemetry[0].index], [moved, false, moved]);

  const other = (moved + 1) % problems.length;
  engine.selectStrategy(`ss-topic-${other}`, 0, other, 'topic', 'mod');
  assert.equal(calls.correct, 1);
});

test('the right option visits every place, and items that name a letter or a position keep the authored order', () => {
  const { get } = load([LIBRARY, PROBLEMS]);
  const engine = get('ProblemEngine');
  const options = ['red', 'green', 'blue', 'grey'];
  const item = extra => ({ question: 'Which color?', options, correctIndex: 0, ...extra });
  const order = problem => [...engine.drawOptions(problem, 'mod', 'topic')];
  const places = [0, 0, 0, 0];
  for (let i = 0; i < 400; i++) places[order(item()).indexOf(0)]++;
  places.forEach(n => assert.ok(n > 50 && n < 150, `the right option lands evenly: ${places}`));
  const shown = order(item());
  assert.deepEqual([...engine.optionOrder(item(), 'mod', 'topic')], shown, 'the feedback uses the order on the page');
  engine.drawOptions(item(), 'other', 'topic');
  assert.deepEqual([...engine.optionOrder(item(), 'mod', 'topic')], shown, 'topics with the same name stay separate');
  const fixed = [0, 1, 2, 3];
  assert.deepEqual(order(item({ explanation: 'Option C has the wrong hue.' })), fixed);
  assert.deepEqual(order(item({ options: ['1', '2', 'All of the above', 'None of the above'] })).slice(2), [2, 3], 'options about the others stay at the end');
  assert.ok(['0123', '3210'].includes(order(item({ options: ['2', '4', '6', '8'] })).join('')), 'sorted numbers stay sorted');
});

test('quantitative comparison keeps its four fixed choices', () => {
  const { get } = load([LIBRARY, PROBLEMS]);
  const engine = get('ProblemEngine');
  const html = engine.renderQuantComparison([0, 1, 2, 3].map(i => ({ quantityA: `$${i}$`, quantityB: '$2$', correctIndex: i, explanation: 'Compare.' })), 'mod', 'topic');
  const buttons = readButtons(html);
  assert.equal(buttons.length, 16);
  buttons.forEach((button, i) => { assert.equal(button.index, i % 4); assert.equal(button.text, engine.ui.QC_CHOICES[i % 4]); });
});

test('no choice problem in the curriculum shows its right option in the same place on every visit', () => {
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...page.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1].split('?')[0]).filter(src => src.startsWith('js/modules/'));
  const { context, get } = load([LIBRARY, PROBLEMS, ...scripts]);
  const engine = get('ProblemEngine');
  const stuck = [];
  let checked = 0;
  context.MATH_MODULES.forEach(module => module.topics.forEach(topic => {
    [...(topic.exercises || []), ...(topic.strategySelect || [])].filter(item => Array.isArray(item.options) && item.options.length > 1).forEach(item => {
      checked++;
      const all = Array.from(item.options, (_, i) => i);
      const places = new Set();
      for (let visit = 0; visit < 60; visit++) {
        const order = [...engine.drawOptions(item, module.id, topic.id)];
        if (!visit) assert.deepEqual([...order].sort(), all, `${topic.id} shows every option once`);
        places.add(order.indexOf(item.correctIndex));
        if (places.size > 1) return;
      }
      stuck.push(`${module.id}/${topic.id}: ${item.options[item.correctIndex]}`);
    });
  }));
  assert.ok(checked > 1500, `checked ${checked} problems`);
  /* "Both" and "None of the above" close their list, so only such an answer may stay in its place. */
  assert.deepEqual(stuck.filter(line => !/: \W*(?:both|neither|none|all of|any of)\b/i.test(line)), []);
});

test('practice sets use every problem once and mix the item types', () => {
  const { get } = load([PROBLEMS]);
  const stage = get('PracticeStage');
  const fields = [...Array(24).fill('exercises'), ...Array(12).fill('freeResponse'), ...Array(4).fill('matching')];
  const sets = stage.plan(fields, 8);
  assert.equal(sets.length, 5);
  assert.deepEqual([...sets.flat()].sort((a, b) => a - b), fields.map((_, i) => i));
  sets.forEach(set => assert.ok(new Set([...set].map(i => fields[i])).size >= 2, 'a set holds more than one type'));
  assert.equal(stage.plan(['exercises'], 8).length, 1);
});

test('review timing reads as plain words, and the next item is the earliest one still waiting', () => {
  const now = new Date(2026, 9, 6, 12).getTime();
  const DAY = 86400000;
  const item = (index, due) => [`mod::topic::exercises::${index}`, { moduleId: 'mod', topicId: 'topic', field: 'exercises', index, strength: 2, due, firstSeen: 1, last: 2, reps: 1, lapses: 0, history: [] }];
  class Clock extends Date { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return now; } }
  const saved = JSON.stringify({ schemaVersion: 2, items: Object.fromEntries([item(0, now - 1), item(1, now + 3 * DAY), item(2, now + DAY)]), legacyItems: {} });
  const context = vm.createContext({ Date: Clock, MATH_MODULES: [{ id: 'mod', topics: [{ id: 'topic', exercises: [{}, {}, {}] }] }], localStorage: { getItem: key => (key === 'math_hero_srs' ? saved : null), setItem() {} } });
  context.window = context;
  vm.runInContext(fs.readFileSync(path.join(root, 'js/review_engine.js'), 'utf8'), context);
  const review = context.ReviewEngine;
  review.init();
  const said = [[-5, 'now'], [600000, 'in 10 minutes'], [5 * 3600000, 'later today'], [20 * 3600000, 'tomorrow morning'], [3 * DAY, 'in 3 days'], [35 * DAY, 'in 5 weeks']];
  said.forEach(([wait, words]) => assert.equal(review.describeDue(now + wait, now), words));
  assert.equal(review.getNextDue().index, 2);
  assert.equal(review.getSchedule('mod', 'topic', 'exercises', 1).due, now + 3 * DAY);
  assert.equal(review.getSchedule('mod', 'topic', 'exercises', 9), null);
});

test('every generated drill question accepts its own answer and reads like written mathematics', () => {
  const { get } = load(['js/expression_check.js', PROBLEMS, 'js/speed_drill.js']);
  const engine = get('ProblemEngine');
  const drill = get('SpeedDrill');
  const topics = new Set();
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...page.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1].split('?')[0]).filter(src => src.startsWith('js/modules/'));
  load(scripts).context.MATH_MODULES.forEach(module => module.topics.forEach(topic => topics.add(`${module.id}/${topic.id}`)));
  for (const [name, generator] of Object.entries(drill.GENERATORS)) {
    assert.ok(topics.has(generator.topic), `${name} points to a real lesson`);
    for (const level of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 150; i++) {
        const problem = generator.generate(level);
        const grade = value => (problem.checkFn ? problem.checkFn(value) : engine.checkAnswer(value, problem.answer, problem.type, problem.tolerance));
        const where = `${name} ${level}: ${problem.question} -> ${problem.answer}`;
        assert.equal(grade(String(problem.answer)), true, where);
        assert.equal(grade('99999'), false, where);
        assert.equal(grade(`${problem.answer}junk`), false, where);
        [problem.question, problem.display, problem.why].forEach(text => {
          assert.doesNotMatch(text, /[+-] -\d|[+-] 0x|\b0x|(?<![\d.])1x|NaN|undefined|\d\.\d{5}/, where);
          assert.equal((text.replace(/\\\$/g, '').match(/\$/g) || []).length % 2, 0, `${where}: ${text}`);
        });
      }
    }
  }
  const integral = drill.GENERATORS.integrals.generate('easy');
  assert.equal(integral.checkFn(integral.answer.replace('+C', '')), false, 'an indefinite integral needs its constant');
  assert.equal(engine.ui.slip(integral.answer.replace('+C', ''), integral.accept), 'The antiderivative matches. Add the constant C.');
});

test('an untimed drill asks a fixed number of questions, and a timer runs only when chosen', () => {
  const { get, context } = load([PROBLEMS, 'js/speed_drill.js']);
  let clocks = 0;
  let finished = 0;
  context.setInterval = () => ++clocks;
  context.scrollTo = () => {};
  context.GameState.recordDrillComplete = (correct, attempted) => { finished++; assert.deepEqual([correct, attempted], [9, 10]); };
  const drill = get('SpeedDrill');
  drill.DRILL_CATEGORIES.arithmetic.generators = ['addition'];
  let asked = 0;
  drill.GENERATORS.addition.generate = () => ({ question: `Question ${++asked}`, answer: 1 });
  drill.startDrill();
  assert.equal(clocks, 0);
  const input = context.document.getElementById('drill-input');
  for (let i = 0; i < 10; i++) { input.value = i === 3 ? '2' : '1'; drill.go(); drill.go(); }
  assert.equal(finished, 1);
  assert.equal(asked, 10);
  drill.selectTime(60);
  drill.startDrill();
  assert.equal(clocks, 1);
});

test('REGRESSION: a double click on Check keeps the reason open, and leaving a drill ends it', () => {
  const { get, context } = load([PROBLEMS, 'js/speed_drill.js']);
  let later = null;
  let now = 1000;
  context.Date = class extends Date { static now() { return now; } };
  context.setTimeout = fn => { later = fn; return 1; };
  const drill = get('SpeedDrill');
  drill.DRILL_CATEGORIES.arithmetic.generators = ['addition'];
  let asked = 0;
  drill.GENERATORS.addition.generate = () => ({ question: `Question ${++asked}`, answer: 1 });
  drill.startDrill();
  const input = context.document.getElementById('drill-input');
  const tray = context.document.getElementById('drill-feedback');
  input.value = '2';
  drill.go({ detail: 1, timeStamp: 1000 });
  /* A slow phone handles the second tap late. What counts is when the finger came down. */
  now += 1500;
  drill.go({ detail: 2, timeStamp: 1150 });
  assert.deepEqual([asked, tray.hidden], [1, false], 'the reason stays');
  now += 900;
  drill.go({ detail: 1, timeStamp: 2050 });
  assert.equal(asked, 2);

  input.value = '1';
  drill.go({ detail: 1, timeStamp: 4000 });
  const find = context.document.getElementById;
  context.document.getElementById = () => null;
  assert.doesNotThrow(() => later(), 'the next question waits for a page that is gone');
  context.document.getElementById = find;
  drill.go();
  assert.equal(asked, 2, 'the run is over');
});

test('mini-game equations have whole answers, and pattern figures hold as many pieces as the numbers say', () => {
  const { get } = load([PROBLEMS, 'js/mini_games.js']);
  const games = get('MiniGames');
  games.EQUATIONS.forEach(([a, b, c]) => assert.ok(Number.isInteger((c - b) / a) && (c - b) / a > 0, `${a}x + ${b} = ${c}`));
  games.PATTERNS.forEach(({ seq, next, draw }) => [...seq, next].forEach((value, i) => {
    const shape = draw(i + 1);
    const pieces = shape.cube ? shape.cube ** 3 : shape.stairs ? shape.stairs * (shape.stairs + 1) / 2 : shape.rows * shape.cols;
    assert.equal(pieces, value, `${seq} at ${i + 1}`);
    if (!shape.cube) assert.equal((games.termFigure(shape, 10).match(/<rect/g) || []).length, value);
  }));
});

test('every drill generator has a strategy and a valid lesson card id', () => {
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...page.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1].split('?')[0]).filter(src => src.startsWith('js/modules/'));
  const lessonFiles = fs.readdirSync(path.join(root, 'js/lessons')).filter(f => f.endsWith('.js')).map(f => `js/lessons/${f}`);
  const { get } = load([LIBRARY, ...scripts, ...lessonFiles, 'js/expression_check.js', PROBLEMS, 'js/speed_drill.js']);
  const drill = get('SpeedDrill');
  const lib = get('LessonLibrary');
  for (const [name, gen] of Object.entries(drill.GENERATORS)) {
    assert.ok(typeof gen.strategy === 'string' && gen.strategy.trim().length > 20, `${name} has a substantive strategy`);
    if (gen.card) {
      const [moduleId, topicId] = gen.topic.split('/');
      const spec = lib.get(moduleId, topicId);
      assert.ok(spec && spec.cards.some(c => c.id === gen.card), `${name} card "${gen.card}" exists in ${gen.topic}`);
    }
  }
  assert.match(drill.GENERATORS.exponents.strategy, /as a factor/, 'exponents strategy avoids off-by-one phrasing');
  assert.doesNotMatch(drill.GENERATORS.percents.strategy, /multiple of \$5\\%\$/, 'percents strategy avoids unit mismatch');
  assert.match(drill.GENERATORS.addition.strategy, /hundreds, tens, ones/, 'addition strategy covers 3-digit hard problems');
  assert.match(drill.GENERATORS.subtraction.strategy, /hundreds, tens, ones/, 'subtraction strategy covers 3-digit hard problems and sequential subtraction');
  assert.doesNotMatch(drill.GENERATORS.subtraction.strategy, /separately/i, 'subtraction strategy avoids inviting borrowing slips');
});

test('drill Hint, Show answer, and Skip work without false penalties and include lesson links', () => {
  const { get, context, calls } = load([PROBLEMS, 'js/speed_drill.js']);
  context.scrollTo = () => {};
  context.GameState.recordDrillComplete = () => {};
  context.ProblemHelp = {
    lessonLinks: (m, t, opts) => `<p class="help-links"><a href="#/learn/${m}/${t}${opts && opts.card ? '/' + opts.card : ''}">Open the lesson</a><a href="#/reference/${m}/${t}/lesson-method">Read the method</a></p>`
  };
  let summary = null;
  context.PracticeStage = {
    announce() {},
    summary(data) { summary = data; return 'done'; },
    present() {}
  };
  const drill = get('SpeedDrill');
  drill.DRILL_CATEGORIES.arithmetic.generators = ['addition'];
  let n = 0;
  drill.GENERATORS.addition.generate = () => ({ question: `$${++n} + 1$`, answer: n + 1, display: `$${n + 1}$`, why: `Add one to ${n}.` });
  drill.selectCount(3);
  drill.startDrill();

  // Hint opens strategy and lesson links without recording an attempt or wrong answer.
  drill.showHint();
  const hintBox = context.document.getElementById('drill-hint');
  assert.equal(hintBox.hidden, false);
  assert.match(hintBox.innerHTML, /Strategy:/);
  assert.match(hintBox.innerHTML, /class="help-links"/);
  assert.equal(calls.wrong, 0);
  assert.equal(calls.correct, 0);

  // Skip advances to the next question without recording a wrong answer or consuming the count.
  const firstQ = context.document.getElementById('drill-question').innerHTML;
  drill.skip();
  assert.notEqual(context.document.getElementById('drill-question').innerHTML, firstQ);
  assert.equal(hintBox.hidden, true, 'hint resets for the next question');
  assert.equal(calls.wrong, 0);

  // Show the answer reveals neutrally with lesson links and no error/credit.
  drill.showAnswer();
  const tray = context.document.getElementById('drill-feedback');
  assert.equal(tray.hidden, false);
  assert.match(tray.innerHTML, /The answer/);
  assert.match(tray.innerHTML, /class="help-links"/);
  assert.equal(context.document.getElementById('drill-foot').dataset.tone, 'plain');
  assert.equal(calls.wrong, 0);
  assert.equal(calls.correct, 0);
  drill.go();

  // A wrong answer includes lesson links in showReason.
  context.document.getElementById('drill-input').value = '999';
  drill.go();
  assert.equal(calls.wrong, 1);
  assert.match(tray.innerHTML, /class="help-links"/);
  drill.go();

  // One correct answer finishes the 3-question run.
  context.document.getElementById('drill-input').value = String(n + 1);
  drill.go();
  drill.go();
  assert.ok(summary, 'summary rendered');
  assert.match(summary.rows[0], /Answer opened\./);
  assert.match(summary.rows[1], /You typed 999\./);
});
