/* Completion guards, graduated help, fraction feedback, non-repeat, and topic metadata in mini-games. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function makeNode(initial = {}) {
  const classes = new Set();
  return {
    dataset: {},
    style: { display: 'none', setProperty() {} },
    innerHTML: '',
    textContent: '',
    value: '',
    disabled: false,
    hidden: true,
    className: '',
    classList: {
      add: (...names) => names.forEach(n => classes.add(n)),
      remove: (...names) => names.forEach(n => classes.delete(n)),
      contains: n => classes.has(n),
      toggle: (n, force) => (force === undefined ? (classes.has(n) ? (classes.delete(n), false) : (classes.add(n), true)) : (force ? classes.add(n) : classes.delete(n), force))
    },
    setAttribute() {},
    focus() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    ...initial
  };
}

function harness({ withHelp = false } = {}) {
  const nodes = new Map();
  const attempts = { correct: 0, wrong: 0 };
  const sfx = { correct: 0, incorrect: 0 };
  const helpCalls = [];
  const context = vm.createContext({
    document: {
      getElementById: id => nodes.get(id) || null,
      querySelectorAll: () => []
    },
    setTimeout() {},
    GameState: {
      recordCorrectAnswer() { attempts.correct++; sfx.correct++; return { xpGained: 15 }; },
      recordWrongAnswer() { attempts.wrong++; sfx.incorrect++; },
      showXPGain() {}
    },
    MathEngine: { renderAllMath() {} }
  });
  if (withHelp) {
    context.ProblemHelp = {
      lessonLinks(moduleId, topicId, opts) {
        helpCalls.push({ moduleId, topicId, opts });
        return `<p class="help-links"><a href="#/learn/${moduleId}/${topicId}${opts && opts.card ? '/' + opts.card : ''}">Open the lesson</a><a href="#/reference/${moduleId}/${topicId}/lesson-method">Read the method</a></p>`;
      }
    };
  }
  context.window = context;
  for (const file of ['problem_engine.js', 'mini_games.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', file), 'utf8'), context);
  }
  const games = vm.runInContext('MiniGames', context);
  function mount(id, dataset = {}) {
    const button = { disabled: false };
    const span = { textContent: 'Strategy' };
    let focused = false;
    const solveBtn = makeNode({ focus() { focused = true; }, isFocused: () => focused });
    const helpBtn = makeNode({ querySelector: () => span, span });
    const card = makeNode({ dataset, querySelector: sel => (sel === '.gm-solve-btn' ? solveBtn : null), querySelectorAll: () => [button] });
    const input = makeNode();
    const feedback = makeNode();
    const steps = makeNode();
    const strategy = makeNode();
    const picture = makeNode();
    const firstSteps = makeNode();
    const next = makeNode();
    const figure = makeNode();
    const equation = makeNode();
    const mystery = makeNode();
    const count = makeNode();
    nodes.set(id, card);
    nodes.set(`${id}-input`, input);
    nodes.set(`${id}-feedback`, feedback);
    nodes.set(`${id}-steps`, steps);
    nodes.set(`${id}-hint`, steps);
    nodes.set(`${id}-help-btn`, helpBtn);
    nodes.set(`${id}-strategy`, strategy);
    nodes.set(`${id}-picture`, picture);
    nodes.set(`${id}-first-steps`, firstSteps);
    nodes.set(`${id}-next`, next);
    nodes.set(`${id}-figure`, figure);
    nodes.set(`${id}-equation`, equation);
    nodes.set(`${id}-mystery`, mystery);
    nodes.set(`${id}-count`, count);
    return { card, input, feedback, button, helpBtn, solveBtn, steps, strategy, picture, firstSteps, next, figure, equation, mystery, count };
  }
  return { games, attempts, sfx, helpCalls, mount, nodes };
}

for (const [label, method, answer] of [['balance', 'checkBalance', 4], ['pattern', 'checkPattern', 10]]) {
  test(`${label} accepts only a complete exact numeric answer and awards a solved card once`, () => {
    const { games, attempts, mount } = harness();
    const elements = mount(label, { rule: 'Add 2 each time.' });
    const check = () => games[method](label, answer);
    check();
    assert.equal(attempts.wrong, 0, 'empty input is not an attempted answer');
    elements.input.value = `${answer}garbage`;
    check(); check();
    assert.equal(attempts.correct, 0, 'a correct numeric prefix cannot earn credit');
    assert.equal(attempts.wrong, 1, 'repeated Enter/click on the same answer is one attempt');
    elements.input.value = String(answer - 0.0001);
    check();
    assert.equal(attempts.correct, 0, 'nearby decimals cannot pass an exact integer problem');
    elements.input.value = `${answer}e0`;
    check();
    assert.equal(attempts.correct, 1);
    assert.equal(elements.card.dataset.solved, 'true');
    assert.equal(elements.input.disabled, true);
    assert.equal(elements.button.disabled, true);
    const feedback = elements.feedback.innerHTML;
    elements.input.value = '999';
    check();
    assert.equal(attempts.correct, 1);
    assert.equal(attempts.wrong, 2, 'solved card cannot record another wrong attempt');
    assert.equal(elements.feedback.innerHTML, feedback, 'completion feedback is stable');
    assert.doesNotThrow(() => games[method]('removed-card', answer));
  });
}

test('expression completion disables its controls and cannot earn duplicate credit', () => {
  const { games, attempts, mount } = harness();
  const elements = mount('expression', { answer: 'x+5' });
  elements.input.value = '5+x';
  games.checkExpression('expression');
  games.checkExpression('expression');
  assert.equal(attempts.correct, 1);
  assert.equal(elements.input.disabled, true);
  assert.equal(elements.button.disabled, true);
});

test('graduated help advances Strategy -> Hint -> First steps -> Solution with no error sound or XP', () => {
  for (const [game, dataset] of [
    ['balance', { game: 'balance', helpStage: '0', a: '3', b: '2', c: '14', answer: '4' }],
    ['pattern', { game: 'pattern', helpStage: '0', pattern: '0', rule: 'Add 2 each time.' }],
    ['expression', { game: 'expression', helpStage: '0', phrase: '0', answer: 'x+5' }]
  ]) {
    const { games, attempts, sfx, mount } = harness({ withHelp: true });
    const el = mount(game, dataset);
    games.advanceHelp(game);
    assert.equal(el.strategy.style.display, 'block', `${game}: step 1 shows Strategy`);
    assert.equal(el.helpBtn.span.textContent, 'Hint');
    games.advanceHelp(game);
    assert.equal(el.picture.style.display, 'block', `${game}: step 2 shows Hint`);
    assert.equal(el.helpBtn.span.textContent, 'First steps');
    games.advanceHelp(game);
    assert.equal(el.firstSteps.style.display, 'block', `${game}: step 3 shows First steps`);
    assert.equal(el.solveBtn.isFocused(), true, `${game}: focus moves to .gm-solve-btn before hiding .gm-help-btn`);
    assert.equal(el.helpBtn.hidden, true, `${game}: help button hides after step 3 so Show the solution is not duplicated`);
    assert.equal(el.helpBtn.style.display, 'none', `${game}: help button display is none after step 3`);
    assert.equal(el.card.dataset.solved, undefined, `${game}: not solved before step 4`);
    games.advanceHelp(game);
    assert.equal(el.card.dataset.solved, 'true', `${game}: step 4 solves as asked`);
    assert.equal(el.input.disabled, true);
    assert.equal(el.next.hidden, false);
    assert.match(el.feedback.className, /is-asked/);
    assert.match(el.feedback.innerHTML, /class="help-links"/);
    assert.equal(attempts.wrong, 0, `${game}: revealing never records a wrong answer`);
    assert.equal(attempts.correct, 0, `${game}: revealing never awards credit`);
    assert.equal(sfx.incorrect, 0, `${game}: revealing never plays error sound`);
    assert.equal(sfx.correct, 0, `${game}: revealing never plays correct sound`);
  }
});

test('checkBalance evaluates fraction guesses like 10/3 for the balance tilt message', () => {
  const { games, attempts, mount } = harness({ withHelp: true });
  const el = mount('bal-frac', { a: '3', b: '2', c: '14' });
  el.input.value = '10/3';
  games.checkBalance('bal-frac', 4);
  assert.equal(attempts.wrong, 1);
  assert.match(el.feedback.innerHTML, /10\/3/);
  assert.match(el.feedback.innerHTML, /left side is worth 12/);
  assert.match(el.feedback.innerHTML, /larger value/);
  assert.match(el.figure.innerHTML, /--tilt:4deg/);
});

test('MiniGames.open never draws the same item twice in a row', () => {
  const { games, nodes } = harness({ withHelp: true });
  const host = makeNode();
  nodes.set('game-host', host);
  for (const [game, extract] of [
    ['balance', html => html.match(/data-a="(\d+)" data-b="(-?\d+)" data-c="(\d+)"/)?.slice(1).join(',')],
    ['pattern', html => html.match(/data-pattern="(\d+)"/)?.[1]],
    ['expression', html => html.match(/data-phrase="(\d+)"/)?.[1]]
  ]) {
    games.open(game);
    let prev = extract(host.innerHTML);
    assert.ok(prev !== undefined, `${game}: initial problem rendered`);
    for (let i = 0; i < 25; i++) {
      games.open(game);
      const next = extract(host.innerHTML);
      assert.notEqual(next, prev, `${game}: draw ${i} must not repeat previous item`);
      prev = next;
    }
  }
});

test('balanceFirstStep with a=1 and b!=0 does not leak the solved value', () => {
  const { games, nodes } = harness({ withHelp: true });
  const id = 'bal-one';
  const firstText = makeNode();
  const card = makeNode({ dataset: { game: 'balance', a: '1', b: '0', c: '4', answer: '4' } });
  nodes.set(id, card);
  nodes.set(`${id}-first-steps-text`, firstText);
  games.balanceMove(id, 1);
  assert.doesNotMatch(firstText.innerHTML, /x\s*=\s*4/, 'must not print solved value when a=1');
  assert.match(firstText.innerHTML, /Subtract 1 from both sides/);
});

test('expression reveal does not duplicate the answer sentence or open .gm-reveal alongside .gm-feedback', () => {
  const { games, mount } = harness({ withHelp: true });
  const el = mount('expr-once', { game: 'expression', phrase: '0', answer: 'x+5' });
  games.revealExpression('expr-once');
  assert.equal(el.steps.style.display, 'none', '.gm-reveal stays hidden on revealExpression');
  assert.match(el.feedback.innerHTML, /One correct form is/);
  assert.match(el.feedback.innerHTML, /class="help-links"/);
});

test('every mini-game topic and lesson card id exists in the curriculum', () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script[^>]*src="(js\/[^"]+)"/g)].map(m => m[1]);
  const ctx = vm.createContext({ Math, Date, RegExp, Array, Object, Number, String, Boolean, JSON, Map, Set, setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {} });
  ctx.window = ctx;
  for (const s of scripts) if (s.startsWith('js/modules/') || s === 'js/lesson_library.js') vm.runInContext(fs.readFileSync(path.join(root, s), 'utf8'), ctx);
  for (const f of fs.readdirSync(path.join(root, 'js/lessons'))) vm.runInContext(fs.readFileSync(path.join(root, 'js/lessons', f), 'utf8'), ctx);
  const { games } = harness();
  const checkTopic = ({ moduleId, topicId, card }, label) => {
    const mod = ctx.MATH_MODULES.find(m => m.id === moduleId);
    assert.ok(mod, `${label}: module ${moduleId} exists`);
    const topic = mod.topics.find(t => t.id === topicId);
    assert.ok(topic, `${label}: topic ${moduleId}/${topicId} exists`);
    if (card) {
      const spec = ctx.LessonLibrary.get(moduleId, topicId);
      assert.ok(spec && spec.cards.some(c => c.id === card), `${label}: card ${card} exists in ${moduleId}/${topicId}`);
    }
  };
  checkTopic(games.BALANCE_TOPIC, 'balance');
  games.PATTERNS.forEach((p, i) => checkTopic(p.topic, `pattern[${i}]`));
  games.PHRASES.forEach((p, i) => checkTopic(p.topic, `phrase[${i}]`));
});
