const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function loadEngine(overrides = {}) {
  const elements = new Map();
  const makeElement = () => {
    const classes = new Set();
    return {
      innerHTML: '', textContent: '', value: '3', disabled: false, dataset: {}, children: [],
      style: { setProperty() {} }, setAttribute() {}, addEventListener() {}, remove() {},
      appendChild(child) { this.children.push(child); }, querySelector() { return null; }, querySelectorAll() { return []; },
      classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name), toggle() {} }
    };
  };
  const element = id => {
    if (!elements.has(id)) elements.set(id, makeElement());
    return elements.get(id);
  };
  const figures = { redraws: 0, disposals: 0 };
  const context = vm.createContext({
    document: {
      documentElement: { dataset: { theme: 'dark' }, style: {} },
      getElementById: element, createElement: makeElement, querySelectorAll: () => [], addEventListener() {}
    },
    localStorage: { setItem() {} },
    window: {},
    Viz: { redrawAll() { figures.redraws++; }, destroyAll() { figures.disposals++; } },
    setTimeout() {},
    katex: { renderToString: text => text },
    ...overrides
  });
  // The engine draws and grades its cards through the real problem engine.
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/problem_engine.js'), 'utf8'), context);
  // Expose private setup/render seams only in this VM copy. Production keeps
  // its public API unchanged while the tests exercise the actual handlers.
  const source = fs.readFileSync(path.join(__dirname, '../js/engine.js'), 'utf8').replace(
    /    init,\r?\n    navigateTo,/,
    '    __test: { collectModules, renderSidebar, renderFoundationRefs, renderWelcome, buildProgressExport, applyProgressImport, loadProgress, adoptStorage, isTopicComplete, openRoute, renderExercises, settleCard, setCurrent(moduleId, topicId) { currentModule = moduleId; currentTopic = topicId; } },\n    init,\n    navigateTo,'
  );
  vm.runInContext(source, context);
  return { engine: vm.runInContext('MathEngine', context), element, figures, context, makeElement };
}

test('REGRESSION: triangle coordinates measure the slider angles, including obtuse triangles', () => {
  const { engine, element } = loadEngine();
  const angle = (vertex, a, b) => {
    const u = a.map((v, i) => v - vertex[i]);
    const v = b.map((n, i) => n - vertex[i]);
    return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI;
  };
  for (const value of [25, 60, 90, 115]) {
    engine.updateIntuitionLab('test', 'geometry', value);
    const svg = element('test-visual').innerHTML;
    const points = svg.match(/<polygon points="([^"]+)"/)[1].split(' ').map(p => p.split(',').map(Number));
    assert.ok(Math.abs(angle(points[0], points[1], points[2]) - value) < 1e-8);
    assert.ok(Math.abs(angle(points[1], points[0], points[2]) - 50) < 1e-8);
    points.forEach(([x, y]) => assert.ok(x >= 0 && x <= 560 && y >= 0 && y <= 310));
    assert.equal((svg.match(/<path/g) || []).length, 3, 'Each angle needs its own interior arc');
  }
});

test('REGRESSION: fixed set sizes prevent an impossible overlap', () => {
  const { engine, element } = loadEngine();
  engine.updateIntuitionLab('sets', 'logic-set', 8);
  const readout = element('sets-readout').innerHTML;
  assert.match(readout, /2 \+ 6 \+ 0 = 8/);
  assert.doesNotMatch(element('sets-visual').innerHTML, />-\d+</);
});

test('REGRESSION: expected success bars retain fractional expectations', () => {
  const { engine, element } = loadEngine();
  engine.updateIntuitionLab('probability', 'probability', 0.35);
  assert.match(element('probability-readout').innerHTML, /3\.5/);
  const greenBars = [...element('probability-visual').innerHTML.matchAll(/height="([^"]+)" fill="var\(--jade\)"/g)];
  assert.equal(greenBars.length, 10);
  greenBars.forEach(match => assert.ok(Math.abs(Number(match[1]) - 32.2) < 1e-10));
});

test('REGRESSION: theme toggling repaints figures without discarding learner input', () => {
  const { engine, element, figures } = loadEngine();
  element('answer-input').value = '1/4';
  element('content-inner').innerHTML = 'Existing lesson and feedback';
  engine.toggleTheme();
  assert.equal(element('answer-input').value, '1/4');
  assert.equal(element('content-inner').innerHTML, 'Existing lesson and feedback');
  assert.equal(figures.redraws, 1);
  assert.equal(figures.disposals, 0);
});

test('wide diagrams retain readable mobile dimensions and keyboard scrolling', () => {
  const { engine, context } = loadEngine();
  const mockFigure = width => {
    const classes = new Set();
    const attributes = {};
    const styles = {};
    const container = { classList: { add: name => classes.add(name) }, setAttribute: (name, value) => { attributes[name] = value; } };
    const svg = {
      viewBox: { baseVal: { width } }, classList: { add: name => classes.add(name) },
      style: { setProperty: (name, value) => { styles[name] = value; } },
      closest: () => container, getAttribute: () => 'Labeled figure'
    };
    return { svg, container, classes, attributes, styles };
  };
  const wide = mockFigure(700);
  const compact = mockFigure(360);
  context.document.querySelectorAll = selector => selector === '.math-diagram svg' ? [wide.svg, compact.svg] : [];
  engine.renderAllMath();
  assert.equal(wide.styles['--diagram-min-width'], '520px');
  assert.ok(wide.classes.has('diagram-scroll'));
  assert.equal(wide.container.tabIndex, 0);
  assert.match(wide.attributes['aria-label'], /Scroll horizontally/);
  assert.equal(compact.classes.size, 0);
});

test('REGRESSION: the graph transformation label matches the displayed curve', () => {
  const { engine, element } = loadEngine();
  engine.updateIntuitionLab('function', 'function-transform', -3);
  assert.match(element('function-visual').innerHTML, /f\(x \+ 3\) - 1\.05/);
  assert.doesNotMatch(element('function-visual').innerHTML, /NaN|Infinity/);
});

function scoringEngine(kind = 'free', dailyResult = { completed: true, xpGained: 100 }) {
  const calls = { correct: [], wrong: 0, daily: 0, mastery: [], scheduled: [] };
  const timers = [];
  const problem = kind === 'free'
    ? { question: 'What is 1 + 2?', accept: [3], difficulty: 'easy' }
    : { question: 'What is 1 + 2?', options: ['2', '3'], correctIndex: 1, difficulty: 'easy' };
  const modules = ['first', 'second'].map((id, index) => ({
    id, title: id, order: index, topics: [{ id: 'same-topic', title: id + ' topic', [kind === 'free' ? 'freeResponse' : 'exercises']: [problem] }]
  }));
  const game = {
    isDailyChallengeComplete: () => false,
    recordCorrectAnswer(...args) { calls.correct.push(args); return { xpGained: 20 }; },
    recordWrongAnswer() { calls.wrong++; },
    recordDailyChallenge() { calls.daily++; return dailyResult; },
    showXPGain() {}, showGameToast() {},
    getTopicMastery(...args) { calls.mastery.push(args); return { score: 25 }; }
  };
  const review = { recordAttempt: details => calls.scheduled.push(details) };
  const fixture = loadEngine({
    window: { MATH_MODULES: modules, ReviewEngine: review }, GameState: game, ReviewEngine: review,
    setTimeout: (callback, delay) => { timers.push({ callback, delay }); }
  });
  fixture.engine.__test.collectModules();
  return { ...fixture, calls, timers, modules, game };
}

test('REGRESSION: daily free-response cards and completion award credit once, with their module identity', () => {
  const { engine, element, context, makeElement, calls } = scoringEngine();
  engine.showDailyChallenge();
  const daily = context.window._dailyProblems;
  daily.forEach((problem, index) => {
    const submit = makeElement();
    element(problem.cardId).querySelectorAll = () => [submit];
    element(problem.cardId + '-input').value = '3';
    engine.checkDailyProblem(problem.cardId, index);
    engine.checkDailyProblem(problem.cardId, index);
    assert.equal(submit.disabled, true);
    assert.equal(element(problem.cardId).dataset.solved, 'true');
    assert.equal(element(problem.cardId + '-input').disabled, true);
  });
  assert.equal(calls.correct.length, 5);
  assert.equal(calls.daily, 1);
  assert.equal(context.window._dailyCorrect, 5);
  daily.forEach((problem, index) => assert.deepEqual(calls.correct[index], ['easy', 'freeResponse', 'same-topic', problem.moduleId]));
  assert.match(element('dc-complete-text').textContent, /\+100 XP earned/);
});

test('REGRESSION: daily empty, out-of-range, and detached-card actions do not score', () => {
  const { engine, element, context, calls } = scoringEngine();
  engine.showDailyChallenge();
  const oldProblem = context.window._dailyProblems[0];
  element(oldProblem.cardId + '-input').value = '  ';
  engine.checkDailyProblem(oldProblem.cardId, 0);
  engine.checkDailyProblem(oldProblem.cardId, -1);
  engine.checkDailyProblem(oldProblem.cardId, 100);
  engine.checkDailyProblem(oldProblem.cardId, '0');
  engine.showDailyChallenge();
  element(oldProblem.cardId + '-input').value = '3';
  engine.checkDailyProblem(oldProblem.cardId, 0);
  assert.equal(calls.correct.length, 0);
  assert.equal(calls.wrong, 0);
  assert.equal(calls.daily, 0);
});

test('REGRESSION: a daily miss counts once, keeps the typed answer, and cannot reach a replacement view', () => {
  const { engine, element, context, timers, calls } = scoringEngine();
  engine.showDailyChallenge();
  const problem = context.window._dailyProblems[0];
  const input = element(problem.cardId + '-input');
  input.value = '2';
  engine.checkDailyProblem(problem.cardId, 0);
  engine.checkDailyProblem(problem.cardId, 0);
  assert.equal(calls.wrong, 1, 'the same rejected answer is one attempt');
  assert.equal(input.value, '2');
  assert.equal(input.disabled, false, 'the learner can correct it at once');
  input.value = '4';
  engine.checkDailyProblem(problem.cardId, 0);
  assert.equal(calls.wrong, 2, 'a new wrong answer is a new attempt');

  engine.showDailyChallenge();
  const replacement = context.window._dailyProblems[0];
  element(replacement.cardId + '-input').value = 'new answer';
  timers.forEach(timer => timer.callback());
  assert.equal(element(replacement.cardId + '-input').value, 'new answer');
  input.value = '3';
  engine.checkDailyProblem(problem.cardId, 0);
  assert.equal(calls.correct.length, 0, 'the old card no longer scores');
});

test('REGRESSION: completion text reflects an already-claimed reward', () => {
  const { engine, element, context, calls } = scoringEngine('free', { completed: false, xpGained: 0 });
  engine.showDailyChallenge();
  context.window._dailyProblems.forEach((problem, index) => {
    element(problem.cardId + '-input').value = '3';
    engine.checkDailyProblem(problem.cardId, index);
  });
  assert.equal(calls.daily, 1);
  assert.match(element('dc-complete-text').textContent, /already been earned/);
  assert.doesNotMatch(element('dc-complete-text').textContent, /\+100/);
});

test('REGRESSION: daily multiple-choice scoring uses problem scope, permits a retry, and rejects detached buttons', () => {
  const { engine, element, context, makeElement, calls } = scoringEngine('mcq');
  engine.showDailyChallenge();
  const problem = context.window._dailyProblems[0];
  const buttons = [makeElement(), makeElement()];
  element(problem.cardId + '-options').querySelectorAll = () => buttons;
  engine.checkAnswer(makeElement(), 1, 1, problem.cardId);
  engine.checkAnswer(buttons[0], 0, 1, problem.cardId);
  assert.equal(calls.wrong, 1);
  assert.equal(buttons[0].disabled, true, 'the missed option is disabled on retry');
  assert.equal(buttons[1].disabled, false);
  engine.checkAnswer(buttons[0], 0, 1, problem.cardId);
  assert.equal(calls.wrong, 1, 're-clicking the missed option does not score a second miss');
  engine.checkAnswer(buttons[1], 1, 1, problem.cardId);
  engine.checkAnswer(buttons[1], 1, 1, problem.cardId);
  assert.deepEqual(calls.correct, [['easy', 'mcq', 'same-topic', problem.moduleId]]);
  assert.equal(context.window._dailyCorrect, 1);
  assert.equal(calls.daily, 0);
});

test('REGRESSION: sidebar, foundation links, review, and standard MCQ preserve duplicate-topic module scope', () => {
  const { engine, element, context, makeElement, calls } = scoringEngine('mcq');
  engine.__test.renderSidebar();
  assert.deepEqual(calls.mastery, [['same-topic', 'first'], ['same-topic', 'second']]);
  calls.mastery.length = 0;
  engine.__test.renderFoundationRefs([{ moduleId: 'second', topicId: 'same-topic' }]);
  assert.deepEqual(calls.mastery, [['same-topic', 'second']]);

  context.window._reviewQueue = [{ kind: 'free', topicId: 'same-topic', moduleId: 'second', field: 'freeResponse', index: 0, problem: { accept: [3] } }];
  context.window._reviewDone = context.window._reviewCorrect = 0;
  element('rv-0-input').value = '3';
  engine.reviewAnswerFree(0);
  engine.reviewAnswerFree(0);

  engine.__test.setCurrent('second', 'same-topic');
  const exId = 'ex-same-topic-0';
  element(exId).dataset.moduleId = 'second';
  const buttons = [makeElement(), makeElement()];
  element(exId + '-options').querySelectorAll = () => buttons;
  engine.checkAnswer(buttons[1], 1, 1, exId);
  engine.checkAnswer(buttons[1], 1, 1, exId);
  assert.deepEqual(calls.correct, [['medium', 'freeResponse', 'same-topic', 'second'], ['easy', 'mcq', 'same-topic', 'second']]);
  assert.equal(calls.scheduled.length, 2);
  calls.scheduled.forEach(details => assert.equal(details.moduleId, 'second'));
});

test('multiple choice grades by the authored index when the buttons sit in another order', () => {
  for (const [authored, correct] of [[1, 1], [0, 0]]) {
    const { engine, element, makeElement, calls } = scoringEngine('mcq');
    engine.__test.setCurrent('second', 'same-topic');
    const exId = 'ex-same-topic-0';
    element(exId).dataset.moduleId = 'second';
    // On the page the authored option 1 comes first.
    const buttons = ['1', '0'].map(index => { const button = makeElement(); button.dataset.index = index; return button; });
    element(exId + '-options').querySelectorAll = () => buttons;
    const pressed = buttons.find(button => button.dataset.index === String(authored));
    const other = buttons.find(button => button !== pressed);
    engine.checkAnswer(other, authored, 1, exId);
    assert.equal(calls.correct.length + calls.wrong, 0, 'a button cannot answer for another option');
    engine.checkAnswer(pressed, authored, 1, exId);
    assert.equal(calls.correct.length, correct);
    assert.equal(calls.wrong, 1 - correct);
    assert.equal(calls.scheduled[0].correct, correct === 1);
  }
});

test('progress import preserves mastery schema and legacy archive for GameState.load migration', () => {
  const { engine, element, context, game } = scoringEngine();
  const stored = new Map();
  let imported;
  context.localStorage = { setItem: (key, value) => stored.set(key, value), getItem: key => stored.get(key) || null };
  Object.assign(game, {
    load() { imported = JSON.parse(stored.get('math_hero_game_state')); }, getState: () => imported,
    getStreakDays: () => 0, getAccuracy: () => 0, getLevel: () => 1, getLevelTitle: () => 'Learner',
    getXP: () => 0, getXPForNextLevel: () => 100, getXPProgress: () => 0, getAchievements: () => ({})
  });
  context.window.ReviewEngine = null;
  const state = {
    xp: 10, masterySchemaVersion: 2,
    topicMastery: { 'second::same-topic': { moduleId: 'second', topicId: 'same-topic', score: 25, problemsSolved: 2 } },
    legacyTopicMastery: { 'same-topic': { score: 60, problemsSolved: 9 } }
  };
  engine.__test.applyProgressImport({ storage: { math_hero_game_state: state } });
  assert.deepEqual(imported, state);
  assert.equal(element('toast').innerHTML, 'Progress imported');
});

test('legacy v1 progress import without telemetry or engagement succeeds cleanly', () => {
  const { engine, element, context, game } = scoringEngine();
  const stored = new Map();
  let importedState = null;
  context.localStorage = {
    setItem: (k, v) => stored.set(k, v),
    getItem: k => stored.get(k) || null,
    removeItem: k => stored.delete(k)
  };
  Object.assign(game, {
    load() { importedState = JSON.parse(stored.get('math_hero_game_state')); },
    getState: () => importedState || {},
    getStreakDays: () => 0, getAccuracy: () => 0, getLevel: () => 1, getLevelTitle: () => 'Learner',
    getXP: () => 0, getXPForNextLevel: () => 100, getXPProgress: () => 0, getAchievements: () => ({})
  });
  let telemetryImported = false;
  let engagementImported = false;
  context.window.TelemetryAdaptive = { importData() { telemetryImported = true; return true; } };
  context.TelemetryAdaptive = context.window.TelemetryAdaptive;
  context.window.EngagementEngine = { importData() { engagementImported = true; return true; } };
  context.EngagementEngine = context.window.EngagementEngine;
  context.window.ReviewEngine = null;

  engine.__test.applyProgressImport({
    app: 'Math Projekt',
    schemaVersion: 1,
    storage: {
      math_hero_progress: { 'first::same-topic': { completed: true } },
      math_hero_game_state: { xp: 42, level: 1, totalProblemsCorrect: 2, totalProblemsAttempted: 2 }
    }
  });
  assert.equal(element('toast').innerHTML, 'Progress imported');
  assert.equal(telemetryImported, false);
  assert.equal(engagementImported, false);
  assert.equal(importedState.xp, 42);
});

test('REGRESSION: saved progress that is not an object starts fresh and can be saved again', () => {
  for (const text of ['null', '[]', '5', '"x"', 'true', '{']) {
    const { engine, context } = scoringEngine();
    const stored = new Map([['math_hero_progress', text]]);
    context.localStorage = { setItem: (k, v) => stored.set(k, v), getItem: k => stored.get(k) || null, removeItem: k => stored.delete(k) };
    engine.__test.loadProgress();
    assert.equal(engine.__test.isTopicComplete('first', 'same-topic'), false, text);
    engine.markTopicComplete('first', 'same-topic');
    assert.equal(JSON.parse(stored.get('math_hero_progress'))['first::same-topic'].completed, true, text);
  }
});

test('REGRESSION: an import that fills the storage leaves every old value in place', () => {
  const old = {
    math_hero_progress: '{"first::same-topic":{"completed":true}}', math_hero_game_state: '{"xp":777}', math_hero_streak: '3', math_hero_srs: '{"items":{}}',
    math_projekt_lessons: '{"lessons":{}}', math_projekt_profile: '{"goal":"x"}', math_projekt_code: '{"topics":{}}'
  };
  const incoming = {
    math_hero_progress: { 'second::same-topic': { completed: true } }, math_hero_game_state: { xp: 5 }, math_hero_streak: 1, math_hero_srs: { items: { a: 1 } },
    math_hero_telemetry: { events: [] }, math_hero_engagement: { seasonCompleted: {} }, math_projekt_lessons: { lessons: { 'a::b': {} } }, math_projekt_profile: { goal: 'y' },
    math_projekt_code: { topics: { 'a::b': { at: 1, explain: 'My words' } } }
  };
  const total = map => [...map.values()].reduce((sum, text) => sum + text.length, 0);
  const start = total(new Map(Object.entries(old)));
  let failed = 0;
  /* Room for the old values and a little more: the import stops at a later key each time. */
  for (let room = 0; room < 320; room += 8) {
    const { engine, element, context, game } = scoringEngine();
    const stored = new Map(Object.entries(old));
    context.localStorage = {
      setItem(k, v) { if (total(new Map(stored).set(k, v)) > start + room) throw new Error('QuotaExceededError'); stored.set(k, v); },
      getItem: k => (stored.has(k) ? stored.get(k) : null), removeItem: k => stored.delete(k)
    };
    const loads = [];
    Object.assign(game, {
      load: () => loads.push('game'), getState: () => ({}), getStreakDays: () => 0, getAccuracy: () => 0, getLevel: () => 1, getLevelTitle: () => 'Learner',
      getXP: () => 0, getXPForNextLevel: () => 100, getXPProgress: () => 0, getAchievements: () => ({})
    });
    context.window.ReviewEngine = context.ReviewEngine = { load() { loads.push('review'); } };
    context.window.LessonRunner = context.LessonRunner = { reload() { loads.push('lessons'); }, importData(data) { try { context.localStorage.setItem('math_projekt_lessons', JSON.stringify(data)); return true; } catch (error) { return false; } }, getStatus: () => null };
    context.window.localStorage = context.localStorage;
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/code_practice.js'), 'utf8'), context);
    context.CodePractice = context.window.CodePractice;
    engine.__test.loadProgress();
    engine.__test.applyProgressImport({ storage: incoming });
    if (/Progress imported/.test(element('toast').innerHTML)) continue;
    failed++;
    assert.match(element('toast').innerHTML, /Import failed.*unchanged/, `room for ${room}`);
    assert.deepEqual(Object.fromEntries(stored), old, `room for ${room}`);
    assert.equal(engine.__test.isTopicComplete('first', 'same-topic'), true);
    assert.deepEqual(loads.slice(-3), ['game', 'review', 'lessons'], 'the systems read the old values again');
  }
  assert.ok(failed > 5 && failed < 40, `${failed} imports ran out of room`);
});

test('REGRESSION: progress saved in another tab is kept when this tab saves', () => {
  const { engine, context, game } = scoringEngine();
  const stored = new Map();
  context.localStorage = { setItem: (k, v) => stored.set(k, v), getItem: k => (stored.has(k) ? stored.get(k) : null), removeItem: k => stored.delete(k) };
  let loads = 0;
  game.load = () => { loads++; };
  engine.__test.loadProgress();
  stored.set('math_hero_progress', '{"second::same-topic":{"completed":true}}');
  engine.__test.adoptStorage('math_hero_progress');
  engine.markTopicComplete('first', 'same-topic');
  assert.deepEqual(Object.keys(JSON.parse(stored.get('math_hero_progress'))).sort(), ['first::same-topic', 'second::same-topic']);
  engine.__test.adoptStorage('math_hero_game_state');
  engine.__test.adoptStorage('unrelated');
  assert.equal(loads, 1);
});

test('round-trip export and import preserves telemetry and engagement data and rejects malformed payloads', () => {
  const { engine, element, context, game } = scoringEngine();
  const stored = new Map();
  let telemetryStore = { schemaVersion: 1, events: [{ t: 100, correct: true }], sessions: [], topicRolling: {} };
  let engagementStore = { schemaVersion: 1, seasonCompleted: { '2026-C1-1': { solvedIds: ['a'], completedAt: null } }, discoveryBadges: {} };
  context.localStorage = {
    setItem: (k, v) => stored.set(k, v),
    getItem: k => stored.get(k) || null,
    removeItem: k => stored.delete(k)
  };
  Object.assign(game, {
    load() {},
    getState: () => ({ xp: 10, level: 1, totalProblemsCorrect: 1, totalProblemsAttempted: 1 }),
    getStreakDays: () => 1, getAccuracy: () => 100, getLevel: () => 1, getLevelTitle: () => 'Learner',
    getXP: () => 10, getXPForNextLevel: () => 90, getXPProgress: () => 10, getAchievements: () => ({})
  });
  context.window.ReviewEngine = { exportData: () => ({ schemaVersion: 2, items: {} }), load() {} };
  context.ReviewEngine = context.window.ReviewEngine;
  context.window.TelemetryAdaptive = {
    exportData: () => JSON.parse(JSON.stringify(telemetryStore)),
    importData: d => { telemetryStore = JSON.parse(JSON.stringify(d)); return true; }
  };
  context.TelemetryAdaptive = context.window.TelemetryAdaptive;
  context.window.EngagementEngine = {
    exportData: () => JSON.parse(JSON.stringify(engagementStore)),
    importData: d => { engagementStore = JSON.parse(JSON.stringify(d)); return true; }
  };
  context.EngagementEngine = context.window.EngagementEngine;

  const exported = engine.__test.buildProgressExport();
  assert.deepEqual(exported.storage.math_hero_telemetry, telemetryStore);
  assert.deepEqual(exported.storage.math_hero_engagement, engagementStore);

  // Mutate local stores, then restore from export.
  telemetryStore = { schemaVersion: 1, events: [] };
  engagementStore = { schemaVersion: 1, seasonCompleted: {} };
  engine.__test.applyProgressImport(exported);
  assert.equal(telemetryStore.events.length, 1);
  assert.deepEqual(engagementStore.seasonCompleted['2026-C1-1'].solvedIds, ['a']);
  assert.equal(element('toast').innerHTML, 'Progress imported');

  // Invalid non-object telemetry must be rejected.
  engine.__test.applyProgressImport({
    storage: {
      math_hero_game_state: { xp: 10 },
      math_hero_telemetry: 'bad-data'
    }
  });
  assert.match(element('toast').innerHTML, /telemetry.*invalid/i);
});

test('reviewAnswerStrategy records strategySelect with confidence and resets strategyStreak on wrong answer', () => {
  const reviewCalls = [];
  const featCalls = [];
  const telemetryCalls = [];
  const bonusCalls = [];
  const confMap = new Map([['rv-0', 2], ['rv-1', 3]]);
  const modules = [{ id: 'mod-s', title: 'Strategy Mod', order: 1, topics: [{ id: 't1', title: 'T1' }] }];
  const game = {
    isDailyChallengeComplete: () => false,
    recordCorrectAnswer: () => ({ xpGained: 15 }),
    recordWrongAnswer: () => {},
    recordConceptualFeat: (...args) => featCalls.push(args),
    showXPGain() {}, showGameToast() {},
    getTopicMastery: () => ({ score: 0 })
  };
  const review = {
    recordAttempt: details => reviewCalls.push(details),
    isRecoveryAttempt: () => false
  };
  const engagement = {
    getConfidence: id => (confMap.has(id) ? confMap.get(id) : null),
    clearConfidence: id => confMap.delete(id),
    evaluateBonus: payload => { bonusCalls.push(payload); return { bonus: false, xpBonus: 0, message: null }; }
  };
  const telemetry = { recordAttempt: payload => telemetryCalls.push(payload) };

  const { engine, context, makeElement } = loadEngine({
    window: { MATH_MODULES: modules, ReviewEngine: review, EngagementEngine: engagement, TelemetryAdaptive: telemetry },
    GameState: game, ReviewEngine: review, EngagementEngine: engagement, TelemetryAdaptive: telemetry
  });
  context.document.querySelectorAll = () => [makeElement(), makeElement()];
  context.window._reviewQueue = [
    { kind: 'strategy', moduleId: 'mod-s', topicId: 't1', field: 'strategySelect', index: 0, problem: { scenario: 'S1', options: ['A', 'B'], correctIndex: 1, difficulty: 'medium' } },
    { kind: 'strategy', moduleId: 'mod-s', topicId: 't1', field: 'strategySelect', index: 1, problem: { scenario: 'S2', options: ['A', 'B'], correctIndex: 0, difficulty: 'hard' } }
  ];
  context.window._reviewDone = 0;
  context.window._reviewCorrect = 0;

  // Correct answer with confidence 2
  engine.reviewAnswerStrategy(0, 1);
  assert.equal(reviewCalls[0].field, 'strategySelect');
  assert.equal(reviewCalls[0].conf, 2);
  assert.equal(reviewCalls[0].correct, true);
  assert.equal(bonusCalls.length, 1);
  assert.equal(telemetryCalls[0].field, 'strategySelect');
  assert.equal(telemetryCalls[0].conf, 2);

  // Wrong answer with confidence 3: ZERO LDW (no bonus call) + strategyStreak reset
  engine.reviewAnswerStrategy(1, 1);
  assert.equal(reviewCalls[1].field, 'strategySelect');
  assert.equal(reviewCalls[1].conf, 3);
  assert.equal(reviewCalls[1].correct, false);
  assert.equal(bonusCalls.length, 1);
  assert.deepEqual(featCalls, [['strategyStreak', 0]]);
});

test('showSkillTree and showQuickSession render cleanly with stubs', () => {
  const modules = [{ id: 'm1', title: 'Mod 1', order: 1, topics: [{ id: 't1', title: 'Topic 1', exercises: [] }, { id: 't2', title: 'Topic 2', exercises: [] }] }];
  const mounted = [];
  const map = { mount(root, options) { mounted.push(options); root.innerHTML = `<div class="atlas">${options.modules.length}</div>`; return { destroy() {} }; } };
  const engagement = {
    startQuickSession: () => '<div class="quick-session"><div class="quick-atom-card">Quick Q</div></div>',
    getCurrentSeason: () => ({ id: '2026-C1-1', theme: 'Foundations', daysRemaining: 10 }),
    getSeasonProgress: () => ({ solvedCount: 2, target: 6, completed: false }),
    formatCalibrationSummary: () => ({ label: 'No rated attempts yet', detail: 'Rate confidence.', status: 'empty' })
  };
  const telemetry = {
    getTodayMinutes: () => 5,
    getSuccessRate: () => ({ rate: 0.8, samples: 5 }),
    getNextSteps: () => ['t1', 't2'].map(topicId => ({ moduleId: 'm1', topicId, moduleTitle: 'Mod 1', topicTitle: topicId, reason: 'Next', kind: 'progression', targetDifficulty: 'medium' }))
  };
  const game = {
    getState: () => ({ totalProblemsCorrect: 0, bestStreak: 0, achievements: {}, modeStats: {} }),
    getStreakDays: () => 3,
    getStreakStatus: () => ({ days: 3, paused: false, parachute: { remaining: 2, usedDates: [] } }),
    getAccuracy: () => 80,
    isDailyChallengeComplete: () => false,
    getLevel: () => 1, getLevelTitle: () => 'Novice',
    getXP: () => 0, getXPForNextLevel: () => 100, getXPProgress: () => 0,
    getAchievements: () => ({}),
    getTopicMastery: () => ({ score: 0 })
  };
  const { engine, element } = loadEngine({
    window: { MATH_MODULES: modules, MathMap: map, EngagementEngine: engagement, TelemetryAdaptive: telemetry },
    GameState: game, MathMap: map, EngagementEngine: engagement, TelemetryAdaptive: telemetry
  });
  engine.__test.collectModules();

  engine.__test.renderWelcome();
  const homeHtml = element('content-inner').innerHTML;
  assert.match(homeHtml, /streak-parachute-bar/);
  assert.match(homeHtml, /telemetry-dashboard/);
  assert.match(homeHtml, /id="continue-title">Topic 1</);
  assert.equal((homeHtml.match(/next-step-card kind-progression/g) || []).length, 1, 'the continue lesson must not repeat among the next steps');
  assert.match(homeHtml, /Quick 60s Session/);
  assert.match(homeHtml, /onclick="MathEngine\.showSkillTree\(\)"[\s\S]*?Every course and what it builds on/);
  assert.match(homeHtml, /6-Week Cycle Challenge/);
  assert.match(homeHtml, /Study Snapshot/);

  engine.showSkillTree('due');
  assert.match(element('content-inner').innerHTML, /class="atlas">1</);
  assert.equal(mounted.length, 1);
  assert.equal(mounted[0].filter, 'due');
  const facts = mounted[0].info(modules[0]);
  assert.equal(facts.total, 2);
  assert.equal(facts.next.id, 't1', 'the map continues where Home continues');

  engine.showQuickSession();
  assert.match(element('content-inner').innerHTML, /quick-atom-card/);
});

function lessonNotices() {
  const timers = [];
  const shown = [];
  const state = { level: 1, open: false, badges: {} };
  const runner = { isOpen: () => state.open, open() { state.open = true; return true; }, close() { state.open = false; }, getStatus: () => ({ started: false, completed: false, card: 0, total: 0, percent: 0 }) };
  const game = {
    getState: () => ({}), getTopicMastery: () => ({ score: 0 }), getXP: () => 0, getStreakStatus: () => ({ days: 0 }),
    getLevel: () => state.level, getLevelTitle: () => (state.level === 1 ? 'Beginner' : 'Learner'),
    getUnlockedAchievements: () => ({ ...state.badges }), getAchievements: () => ({ first_blood: { title: 'First Problem' } }),
    showGameToast: (message, type) => shown.push([message, type])
  };
  const { engine, element } = loadEngine({
    window: { MATH_MODULES: [{ id: 'm1', title: 'Course', order: 1, topics: [{ id: 't1', title: 'One', exercises: [] }, { id: 't2', title: 'Two', exercises: [] }] }], LessonRunner: runner },
    LessonRunner: runner, GameState: game, setTimeout: fn => { timers.push(fn); return timers.length; }
  });
  engine.__test.collectModules();
  return { engine, element, state, shown, settle: () => timers.splice(0).forEach(fn => fn()) };
}

test('an open lesson announces its completion without a toast over the completion card', () => {
  const { engine, element, state } = lessonNotices();
  engine.navigateTo('m1', 't1');
  engine.markTopicComplete('m1', 't1');
  assert.equal(element('toast').innerHTML, '', 'the toast would cover the card');
  assert.equal(element('live-status').textContent, 'Topic completed');
  state.open = false;
  engine.markTopicComplete('m1', 't2');
  assert.equal(element('toast').innerHTML, 'Topic completed', 'every other surface keeps the toast');
  assert.equal(element('live-status').textContent, 'Topic completed');
});

test('level and achievement notices wait for the learner to leave the lesson, then show once', () => {
  const { engine, state, shown, settle } = lessonNotices();
  engine.navigateTo('m1', 't1');
  state.level = 2;
  state.badges = { first_blood: { unlockedAt: 1 } };
  settle();
  engine.navigateTo('m1', 't2');
  settle();
  assert.deepEqual(shown, [], 'going straight to the next lesson keeps the notices waiting');
  state.open = false;
  engine.setChrome('full');
  settle();
  assert.deepEqual(shown, [['Level 2: Learner', 'level-up'], ['Achievement: First Problem', 'achievement']]);
  engine.setChrome('full');
  settle();
  assert.equal(shown.length, 2, 'a notice shows once');
});

test('openRoute forwards optional 4th segment to LessonRunner.open card and scrolls reference sections', () => {
  const opened = [];
  const scrolled = [];
  const timers = [];
  const runner = { isOpen: () => false, open(opts) { opened.push(opts); return true; }, close() {}, getStatus: () => ({ started: false, completed: false, card: 0, total: 0, percent: 0 }) };
  const modules = [{ id: 'm1', title: 'Course', order: 1, topics: [{ id: 't1', title: 'One', exercises: [] }] }];
  const game = {
    getTopicMastery: () => ({ score: 0 }),
    getStreakDays: () => 0,
    getXP: () => 0,
    getLevel: () => 1,
    getLevelTitle: () => 'Learner',
    getXPForNextLevel: () => 100,
    getXPProgress: () => 0,
    getState: () => ({}),
    isDailyChallengeComplete: () => false
  };
  const { engine, element, context } = loadEngine({
    window: { MATH_MODULES: modules, LessonRunner: runner, location: { hash: '' }, history: { state: null, pushState() {}, replaceState() {} } },
    LessonRunner: runner,
    GameState: game,
    setTimeout: fn => { timers.push(fn); }
  });
  element('lesson-method').scrollIntoView = () => scrolled.push('lesson-method');
  context.window.scrollTo = () => {};
  context.scrollTo = () => {};
  engine.__test.collectModules();

  engine.__test.openRoute('/learn/m1/t1/derive-step');
  assert.equal(opened.length, 1);
  assert.equal(opened[0].card, 'derive-step');

  engine.__test.openRoute('/reference/m1/t1/lesson-method');
  timers.splice(0).forEach(fn => fn());
  assert.deepEqual(scrolled, ['lesson-method']);
});

test('settleCard appends ProblemHelp.lessonLinks only on a final miss', () => {
  const linksHtml = '<p class="help-links"><a class="link help-link" href="#/learn/first/same-topic">Open the lesson</a></p>';
  const { engine, element, context } = scoringEngine('mcq');
  context.ProblemHelp = { lessonLinks: () => linksHtml, lessonHref: (m, t) => `#/learn/${m}/${t}` };
  context.window.ProblemHelp = context.ProblemHelp;
  const prob = { question: '1+2?', options: ['2', '3'], correctIndex: 1, explanation: 'Sum is 3.' };
  element('sc-miss-options').querySelectorAll = () => [];
  const missed = engine.__test.settleCard({ id: 'sc-miss', kind: 'mcq', prob, selected: 0, correct: false, moduleId: 'first', topicId: 'same-topic' });
  assert.match(missed, /help-links/);
  element('sc-hit-options').querySelectorAll = () => [];
  const right = engine.__test.settleCard({ id: 'sc-hit', kind: 'mcq', prob, selected: 1, correct: true, moduleId: 'first', topicId: 'same-topic' });
  assert.doesNotMatch(right, /help-links/);
});

test('renderExercises uses .pr-say inside worked solution so real explainAloud offers voice', () => {
  const offered = [];
  const { engine, element, context } = scoringEngine('mcq');
  context.LessonNarration = { offerHelp(host, parts, opts) { offered.push({ host, parts, opts }); } };
  context.window.LessonNarration = context.LessonNarration;
  const html = engine.__test.renderExercises([{ question: 'Q', options: ['a', 'b'], correctIndex: 1, explanation: 'Because.' }], 'first', 'same-topic');
  assert.match(html, /id="ex-same-topic-0-solution"><span class="hint-icon"[^>]*><svg[\s\S]*?<\/svg><\/span><div class="pr-say">/);
  const say = { innerHTML: '<p>Because.</p>', querySelector: () => null };
  const sol = element('ex-same-topic-0-solution');
  sol.classList.toggle = () => true;
  sol.querySelector = sel => (sel === 'div' || sel === '.pr-say' ? say : null);
  const card = element('ex-same-topic-0');
  card.dataset.moduleId = 'first';
  card.dataset.topicId = 'same-topic';
  card.dataset.index = '0';
  element('ex-same-topic-0-options').querySelectorAll = () => [];
  engine.showSolution('ex-same-topic-0');
  assert.equal(offered.length, 1);
  assert.equal(offered[0].opts.lesson, 'first::same-topic');
});

test('showSolution offers explainAloud and inserts ProblemHelp.lessonLinks once', () => {
  const aloudCalls = [];
  const linksHtml = '<p class="help-links"><a class="link help-link" href="#/learn/first/same-topic">Open the lesson</a></p>';
  const body = { innerHTML: '<p>Steps</p>', querySelector: () => null, insertAdjacentHTML(_pos, html) { this.innerHTML += html; } };
  const { engine, element, context } = scoringEngine('mcq');
  context.ProblemHelp = { lessonLinks: () => linksHtml, lessonHref: (m, t) => `#/learn/${m}/${t}` };
  context.window.ProblemHelp = context.ProblemHelp;
  const pe = vm.runInContext('ProblemEngine', context);
  const origExplain = pe.ui.explainAloud;
  pe.ui.explainAloud = (_el, html) => { aloudCalls.push(html); };
  engine.__test.setCurrent('first', 'same-topic');
  const exId = 'ex-same-topic-0';
  const card = element(exId);
  card.dataset.moduleId = 'first';
  card.dataset.topicId = 'same-topic';
  card.dataset.index = '0';
  const sol = element(`${exId}-solution`);
  sol.classList.toggle = () => true;
  sol.querySelector = sel => (sel === 'div' ? body : null);
  element(`${exId}-options`).querySelectorAll = () => [];
  engine.showSolution(exId);
  assert.equal(aloudCalls.length, 1);
  assert.match(body.innerHTML, /help-links/);
  pe.ui.explainAloud = origExplain;
});

test('answerSeasonalItem records hintUsed honestly when the hint was opened', () => {
  const telemetry = [];
  const bonusCalls = [];
  const modules = [{ id: 'm1', title: 'M1', order: 1, topics: [{ id: 't1', title: 'T1', exercises: [{ question: 'Q', options: ['a', 'b'], correctIndex: 1, difficulty: 'hard', hint: 'Try b.' }] }] }];
  const engagement = {
    getCurrentSeason: () => ({ id: 'S1', theme: 'Foundations', endsAt: Date.now() + 10000 }),
    buildSeasonalChallenge: () => [{ itemId: 'm1::t1::exercises::0', moduleId: 'm1', topicId: 't1', topicTitle: 'T1', field: 'exercises', index: 0, kind: 'mcq', problem: modules[0].topics[0].exercises[0] }],
    getSeasonProgress: () => ({ solvedIds: [], solvedCount: 0, target: 6, completed: false }),
    recordSeasonItem: () => ({ solvedIds: ['m1::t1::exercises::0'], solvedCount: 1, target: 6, completed: false }),
    evaluateBonus: p => { bonusCalls.push(p); return { bonus: false, xpBonus: 0, message: null }; }
  };
  const game = {
    recordCorrectAnswer: () => ({ xpGained: 25 }),
    recordWrongAnswer() {},
    showXPGain() {}, showGameToast() {},
    getTopicMastery: () => ({ score: 0 }),
    isDailyChallengeComplete: () => false
  };
  const { engine, element, context } = loadEngine({
    window: { MATH_MODULES: modules, EngagementEngine: engagement, TelemetryAdaptive: { recordAttempt: p => telemetry.push(p) } },
    EngagementEngine: engagement,
    TelemetryAdaptive: { recordAttempt: p => telemetry.push(p) },
    GameState: game
  });
  context.document.querySelectorAll = () => [];
  engine.__test.collectModules();
  engine.showSeasonalChallenge();
  element('sc-0-hint').classList.toggle = () => true;
  engine.showHint('sc-0');
  engine.answerSeasonalItem(0, 1);
  assert.equal(telemetry.length, 1);
  assert.equal(telemetry[0].hintUsed, true);
  assert.equal(bonusCalls.length, 1);
  assert.equal(bonusCalls[0].hintUsed, true);
});

test('window resize debounces Viz.redrawAll()', () => {
  let resizeHandler = null;
  const timers = [];
  const game = {
    init() {}, load() {}, onLevelUp() {}, onAchievement() {}, recordStreak() {}, updateStreak() {},
    getState: () => ({}), getTopicMastery: () => ({ score: 0 }),
    getStreakDays: () => 0, getXP: () => 0, getLevel: () => 1,
    getLevelTitle: () => 'Learner', getXPForNextLevel: () => 100,
    getXPProgress: () => 0, getAccuracy: () => 0, getAchievements: () => ({}),
    isDailyChallengeComplete: () => false
  };
  const { engine, figures, context } = loadEngine({
    localStorage: { getItem: () => null, setItem() {} },
    window: {
      innerWidth: 1280,
      location: { hash: '' },
      history: { state: null, pushState() {}, replaceState() {} },
      addEventListener(type, fn) { if (type === 'resize') resizeHandler = fn; }
    },
    GameState: game,
    setTimeout: fn => { timers.push(fn); return timers.length; },
    clearTimeout() {}
  });
  engine.init();
  assert.equal(typeof resizeHandler, 'function');
  resizeHandler();
  assert.equal(figures.redraws, 0, 'redraw is debounced');
  timers.pop()();
  assert.equal(figures.redraws, 1, 'redraw runs after debounce');
});

test('REGRESSION: Daily varied freeResponse First steps uses the drawn problem numbers', () => {
  const original = {
    question: 'Solve x + 4 = 10.',
    accept: [6],
    solution: 'x = 10 - 4 = 6',
    difficulty: 'easy'
  };
  const rule = {
    question: 'Solve x + @a = @s.',
    solution: 'x = @s - @a = @x',
    first: { a: 4, x: 6, s: 10 },
    draw: () => ({ a: 7, x: 8 }),
    work: v => ({ s: v.a + v.x })
  };
  const modules = [{ id: 'm1', title: 'M1', order: 1, topics: [{ id: 't1', title: 'T1', freeResponse: [original] }] }];
  const telemetry = [];
  const game = {
    isDailyChallengeComplete: () => false,
    recordCorrectAnswer: () => ({ xpGained: 20 }),
    recordWrongAnswer() {},
    recordDailyChallenge: () => ({ completed: false, xpGained: 0 }),
    showXPGain() {}, showGameToast() {},
    getTopicMastery: () => ({ score: 0 })
  };
  const library = {
    random: () => () => 0.5,
    newVisit: () => 'v1',
    displayOrder: n => [...Array(n).keys()]
  };
  const help = {
    wayIn: prob => prob.solution,
    lessonHref: (m, t) => `#/learn/${m}/${t}`,
    lessonLinks: () => ''
  };
  const { engine, element, context } = loadEngine({
    window: {
      MATH_MODULES: modules,
      MathNumbers: { 'm1::t1': [rule] },
      LessonLibrary: library,
      ProblemHelp: help,
      TelemetryAdaptive: { recordAttempt: p => telemetry.push(p) }
    },
    MathNumbers: { 'm1::t1': [rule] },
    LessonLibrary: library,
    ProblemHelp: help,
    TelemetryAdaptive: { recordAttempt: p => telemetry.push(p) },
    GameState: game
  });
  engine.__test.collectModules();
  engine.showDailyChallenge();
  const prob = context.window._dailyProblems[0];
  assert.equal(prob.question, 'Solve x + 7 = 15.');
  assert.equal(original.question, 'Solve x + 4 = 10.', 'source problem stays untouched');
  const html = element('content-inner').innerHTML;
  assert.match(html, new RegExp(`MathEngine\\.showStudyWay\\('${prob.cardId}'\\)`));
  assert.doesNotMatch(html, /ProblemEngine\.ui\.showWay\(/);
  assert.equal(engine.showStudyWay(prob.cardId), true);
  assert.match(element(`${prob.cardId}-way-text`).innerHTML, /x = 15 - 7 = 8/);
  assert.doesNotMatch(element(`${prob.cardId}-way-text`).innerHTML, /10 - 4/);
  engine.solveDaily(prob.cardId, 0);
  assert.equal(telemetry.length, 1);
  assert.equal(telemetry[0].hintUsed, true);
});
