const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));

/* The runner without a document, beside stand-ins that log what the older systems receive. */
function load({ storage = {}, complete = false } = {}) {
  const calls = [];
  const listeners = {};
  const log = name => (...args) => { calls.push([name, ...args]); };
  const context = {
    console, setTimeout, clearTimeout,
    addEventListener: (type, fn) => { listeners[type] = fn; },
    localStorage: { getItem: k => (k in storage ? storage[k] : null), setItem: (k, v) => { storage[k] = String(v); } },
    GameState: {
      recordCorrectAnswer: (...args) => { calls.push(['right', ...args]); return { xpGained: 10, streak: 1 }; },
      recordFigureTask: (...args) => { calls.push(['figure', ...args]); return { xpGained: 3, streak: 0 }; },
      recordWrongAnswer: log('wrong'),
      addXP: (amount, source, flat) => { calls.push(['xp', amount, source, flat]); return amount + flat; }
    },
    ReviewEngine: { RENDERABLE: { exercises: 'mcq', freeResponse: 'free' }, due: [], recordAttempt: log('review'), isRecoveryAttempt: () => false, getDueItems() { return this.due; } },
    TelemetryAdaptive: { recordAttempt: log('telemetry') },
    EngagementEngine: { evaluateBonus: () => ({ xpBonus: 0 }) },
    MathEngine: { markTopicComplete: log('complete'), isTopicComplete: () => complete }
  };
  context.window = context;
  vm.createContext(context);
  ['js/expression_check.js', 'js/lesson_library.js', 'js/lesson_runner.js'].forEach(file => vm.runInContext(read(file), context, { filename: file }));
  return { context, calls, storage, listeners, runner: context.LessonRunner, core: context.LessonRunner.core, named: name => calls.filter(c => c[0] === name) };
}

const card = {
  guess: { type: 'predict', id: 'guess', question: 'Guess.', answer: { kind: 'choice', options: [{ text: 'yes', correct: true }, { text: 'no', feedback: 'It happens.' }] }, reveal: 'It does.' },
  idea: { type: 'idea', id: 'idea', title: 'Idea', body: '<p>Text.</p>' },
  number: { type: 'check', id: 'number', question: 'What is 3 times 4?', answer: { kind: 'number', accept: [12], tolerance: 0, feedback: { 7: 'That is the sum.' } }, reveal: 'Twelve.', source: { field: 'freeResponse', index: 2 } },
  choice: { type: 'check', id: 'choice', question: 'Pick.', difficulty: 'hard', hint: 'Look at A.', answer: { kind: 'choice', options: [{ text: 'A', correct: true }, { text: 'B', feedback: 'B fails at zero.' }, { text: 'C', feedback: 'C fails at one.' }] }, reveal: 'A holds.' },
  recap: { type: 'recap', id: 'recap', title: 'Recap', points: ['One.', 'Two.'] }
};
const spec = { objective: 'Multiply.', cards: [card.guess, card.idea, card.number, card.choice, card.recap] };
const start = (env, extra = {}) => env.core.createSession(Object.assign({ moduleId: 'm', topicId: 't', spec }, extra));

/* Plays the lesson; answers holds the submissions for each card key. */
function play(session, answers) {
  for (;;) {
    (answers[session.key] || []).forEach(value => (value === 'show' ? session.reveal() : session.submit(value)));
    session.settle();
    if (session.index === session.total - 1) return session.finish();
    assert.ok(session.go(session.index + 1), `could not leave ${session.key}`);
  }
}
const perfect = { guess: [1], number: ['12'], choice: [0] };

test('grading a number accepts equal forms and names the slip in a wrong one', () => {
  const { core } = load();
  const grade = (value, answer) => core.grade({ answer: Object.assign({ kind: 'number', tolerance: 0 }, answer) }, value);
  assert.equal(grade('3/4', { accept: [0.75] }).correct, true);
  assert.equal(grade('2π', { accept: [6.28], tolerance: 0.01 }).correct, true);
  assert.equal(grade('7', { accept: [12], feedback: { 7: 'That is the sum.' } }).message, 'That is the sum.');
  assert.match(grade('-12', { accept: [12] }).message, /sign/);
  assert.match(grade('4/3', { accept: [0.75] }).message, /reciprocal/);
  assert.match(grade('1200', { accept: [12] }).message, /powers of ten/);
  assert.match(grade('144', { accept: [12] }).message, /square root/);
  assert.match(grade('24', { accept: [12] }).message, /factor of two/);
  assert.match(grade('12.2', { accept: [12] }).message, /round/);
  assert.ok(grade('twelve', { accept: [12] }).invalid, 'unreadable input is not a miss');
  assert.ok(!grade('5', { accept: [12] }).correct && grade('5', { accept: [12] }).message);
});

test('grading choices, sets, orders, gaps, estimates, and figures', () => {
  const { core } = load();
  const { grade } = core;
  assert.ok(grade(card.choice, undefined).invalid);
  assert.equal(grade(card.choice, 1).message, 'B fails at zero.');

  const multi = { answer: { kind: 'multi', options: [{ text: 'a', correct: true, feedback: 'a holds too.' }, { text: 'b', correct: true }, { text: 'c', feedback: 'c fails.' }] } };
  assert.equal(grade(multi, [0, 1]).correct, true);
  assert.equal(grade(multi, [1]).message, 'a holds too.');
  assert.equal(grade(multi, [0, 1, 2]).message, 'c fails.');

  const order = { answer: { kind: 'order', items: ['p', 'q', 'r'], feedback: { 1: 'q uses p.' } } };
  assert.equal(grade(order, [0, 1, 2]).correct, true);
  assert.deepEqual(plain(grade(order, [0, 2, 1])), { correct: false, named: true, detail: { at: 1 }, message: 'q uses p.' });
  assert.match(grade(order, [1, 0, 2]).message, /first line/);
  assert.equal(grade(order, [1, 0, 2]).named, false, 'a place to look again is not the name of a mistake');

  const slots = { answer: { kind: 'slots', template: '$x^2 + {0}x + {1}$', tiles: ['6', '8', '2'], solution: ['6', '8'], feedback: { '0:8': 'Eight is the product.' } } };
  assert.equal(grade(slots, ['6', '8']).correct, true);
  assert.ok(grade(slots, ['6', null]).invalid);
  assert.equal(grade(slots, ['8', '6']).message, 'Eight is the product.');
  const factors = { answer: { kind: 'slots', template: '$({0})({1})$', tiles: ['x+2', 'x+3', 'x+6'], solution: ['x+2', 'x+3'] } };
  assert.equal(grade(factors, ['x+3', 'x+2']).correct, true, 'factors may stand in either order');
  assert.equal(grade(factors, ['x+6', 'x+2']).correct, false);

  const estimate = { answer: { kind: 'estimate', min: 0, max: 10, value: 4, tolerance: 1 } };
  assert.equal(grade(estimate, 5).correct, true);
  assert.equal(grade(estimate, 6).correct, false);
  assert.equal(grade({ answer: { kind: 'manipulate', prompt: 'Turn it.' } }, { reached: false }).correct, false);
});

test('figure goals follow the widget contract', () => {
  const { core } = load();
  const met = (goal, state, def) => core.goalMet(goal, state, def);
  assert.ok(met({ state: 'n', near: 6, tolerance: 0.5 }, { n: 6.4 }));
  assert.ok(!met({ state: 'n', near: 6 }, { n: 6.4 }));
  assert.ok(met({ all: [{ state: 'n', between: [1, 3] }, { state: 'on', is: true }] }, { n: 2, on: true }));
  assert.ok(met({ any: [{ state: 'n', is: 1 }, { state: 'n', is: 2 }] }, { n: 2 }));
  assert.ok(met({ named: 'big' }, { n: 9 }, { goals: { big: { check: s => s.n > 5 } } }));
  assert.deepEqual(plain(core.goalState({ all: [{ state: 'n', near: 6 }, { state: 'on', is: true }] })), { n: 6, on: true });
});

test('a perfect run pays each question once, marks the topic once, and leaves guesses out of the score', () => {
  const env = load();
  const summary = play(start(env), perfect);
  assert.equal(summary.questions, 2, 'the guess is not a question');
  assert.equal(summary.firstTry, 2);
  assert.equal(summary.weak, null);
  assert.equal(env.named('right').length, 2);
  assert.deepEqual(env.named('right').map(c => c.slice(1)), [['medium', 'freeResponse', 't', 'm'], ['hard', 'mcq', 't', 'm']]);
  assert.equal(env.named('wrong').length, 0, 'a wrong guess costs nothing');
  assert.deepEqual(env.named('xp'), [['xp', 0, 'learn', 30]]);
  assert.deepEqual(env.named('complete'), [['complete', 'm', 't']]);
  assert.equal(summary.earned, 50);
});

test('a figure task counts only on Check, pays little, and says nothing about mastery', () => {
  const figure = { type: 'check', id: 'turn', title: 'Turn', figure: { widget: 'x' }, answer: { kind: 'manipulate', goal: { state: 'n', is: 1 }, prompt: 'Turn it.' }, reveal: 'Turned.' };
  const run = turn => {
    const env = load();
    const summary = play(start(env, { spec: { objective: 'Turn.', cards: [figure, card.number, card.recap] } }), { turn, number: ['12'] });
    assert.equal(env.named('right').length, 1, 'only the number feeds mastery and the streak');
    assert.equal(env.named('wrong').length, 0, 'a missed figure keeps the streak');
    assert.equal(env.named('telemetry').length, 1, 'only the number counts as evidence');
    return { paid: env.named('figure').length, earned: summary.earned };
  };
  assert.deepEqual(run([{ reached: true }]), { paid: 1, earned: 43 });
  assert.deepEqual(run([{ reached: false }, { reached: true }]), { paid: 0, earned: 40 });
  assert.doesNotMatch(read('js/lesson_runner.js'), /onGoal/, 'the figure must not finish a card by itself');
});

test('replays and restarts pay nothing', () => {
  const env = load();
  play(start(env), { guess: [0], number: ['7', '12'], choice: [0] });
  const paid = env.named('right').length;
  const again = play(start(env), perfect);
  assert.equal(again.firstTry, 2, 'the second run is judged on its own');
  assert.equal(again.earned, 0);
  assert.equal(env.named('right').length, paid);
  assert.equal(env.named('xp').length, 1);
  assert.equal(env.named('complete').length, 1);

  const other = load();
  const session = start(other);
  session.submit(0); session.go(1); session.settle(); session.go(2); session.submit('7');
  session.restart();
  play(session, perfect);
  assert.ok(!other.named('right').some(c => c[2] === 'freeResponse'), 'starting over does not turn a miss into a paid first try');
});

test('a miss is recorded once and later tries earn nothing', () => {
  const env = load();
  const session = start(env);
  session.submit(0); session.go(1); session.settle(); session.go(2);
  const first = session.submit('7');
  assert.equal(first.correct, false);
  assert.equal(first.canShow, true, 'the explanation is offered after the first miss');
  assert.equal(session.go(3), false, 'an open question holds the lesson');
  assert.equal(session.submit('8').explain, false);
  const third = session.submit('12');
  assert.equal(third.correct, true);
  assert.equal(third.paid, 0);
  assert.equal(env.named('wrong').length, 1);
  assert.equal(env.named('review').length, 1);
  assert.deepEqual(plain(env.named('review')[0][1]), { moduleId: 'm', topicId: 't', field: 'freeResponse', index: 2, correct: false });
  assert.equal(env.named('telemetry').length, 1);
  assert.equal(session.submit('12'), null, 'a solved card takes no more answers');
});

test('the explanation opens by itself after three misses, or as soon as one option is left', () => {
  const env = load();
  const session = start(env);
  session.submit(0); session.go(1); session.settle(); session.go(2);
  assert.deepEqual(['7', '8', '9'].map(value => session.submit(value).explain), [false, false, true]);
  session.reveal(); session.go(3);
  assert.deepEqual([1, 2].map(value => session.submit(value).explain), [false, true], 'three options leave one after two misses');
  const twoWay = { objective: 'Decide.', cards: [{ type: 'check', id: 'two', question: 'True?', answer: { kind: 'choice', options: [{ text: 'Yes', correct: true }, { text: 'No' }] }, reveal: 'Yes.' }, card.recap] };
  assert.equal(start(load(), { spec: twoWay }).submit(1).explain, true);
});

test('a skipped question lets the lesson go on and comes back after the last card', () => {
  const env = load();
  const session = start(env);
  assert.equal(session.canSkip, false, 'a guess needs no skip');
  assert.equal(session.skip(), false);
  session.submit(0); session.go(session.next()); session.settle(); session.go(session.next());
  assert.equal(session.key, 'number');
  assert.equal(session.canSkip, true);
  assert.equal(session.skip(), true);
  assert.equal(session.go(session.next()), true, 'a skipped question no longer holds the lesson');
  assert.equal(session.key, 'choice');
  assert.equal(session.progress(), 2 / 5, 'the skipped question is not done');
  session.submit(1); session.skip(); session.go(session.next());
  assert.equal(session.key, 'recap');
  assert.ok(session.next() >= 0, 'the last card does not end the lesson yet');
  session.settle(); session.go(session.next());
  assert.equal(session.key, 'number');
  assert.equal(session.returned, true);
  assert.equal(session.canSkip, false, 'the second time, the explanation stands in place of Skip');
  assert.equal(session.progress(), 3 / 5);
  assert.ok(session.secondsLeft() > 0);
  assert.equal(session.submit('12').paid, 10, 'skipping costs no reward');
  session.go(session.next());
  assert.equal(session.key, 'choice');
  session.reveal();
  assert.equal(session.next(), -1);
  assert.deepEqual(plain(session.finish().outcomes), ['first', 'shown']);
  assert.equal(env.named('wrong').length, 1, 'only the real miss counts as one');
});

test('a skipped last question is asked once more, and skipped questions survive a reload', () => {
  const ending = { objective: 'Multiply.', cards: [card.number, card.idea, card.choice] };
  const env = load();
  const session = start(env, { spec: ending });
  session.skip(); session.go(session.next()); session.settle(); session.go(session.next());
  assert.equal(session.key, 'choice');
  session.skip();
  assert.equal(session.next(), 0);
  session.go(0);
  const later = load({ storage: env.storage });
  const resumed = start(later, { spec: ending });
  assert.equal(resumed.resumed, true, 'the skipped first card is a place to come back to');
  assert.equal(resumed.returned, true);
  assert.deepEqual(plain(later.runner.getStatus('m', 't')), { started: true, completed: false, card: 1, total: 3, percent: 33 });
  resumed.submit('12');
  resumed.go(resumed.next());
  assert.equal(resumed.key, 'choice');
  assert.equal(resumed.next(), 2, 'the only open question stays in place');
  resumed.submit(0);
  assert.equal(resumed.next(), -1);
});

test('the walkthrough counts as not solved, and asking for it early makes no error sound', () => {
  const env = load();
  const summary = play(start(env), { guess: [0], number: ['show'], choice: [1, 2, 'show'] });
  assert.equal(summary.firstTry, 0);
  assert.deepEqual(plain(summary.outcomes), ['shown', 'shown']);
  assert.equal(summary.weak.card.id, 'choice', 'the card with the most misses comes first');
  assert.equal(env.named('right').length, 0);
  assert.equal(env.named('wrong').length, 1, 'only the real miss resets the streak');
});

test('confidence and hints travel with the first answer', () => {
  const env = load();
  const session = start(env);
  session.submit(0); session.go(1); session.settle(); session.go(2);
  session.submit('12', { conf: 3, latencyMs: 4000 });
  assert.equal(env.named('review')[0][1].conf, 3);
  assert.equal(env.named('telemetry')[0][1].conf, 3);
  assert.equal(env.named('telemetry')[0][1].latencyMs, 4000);
  session.go(3);
  assert.equal(session.hint(), 'Look at A.');
  session.submit(0);
  assert.equal(env.named('telemetry')[1][1].hintUsed, true);
  assert.deepEqual([env.named('telemetry')[1][1].field, env.named('telemetry')[1][1].index], ['lesson', 3]);
  assert.equal(env.named('review').length, 1, 'cards without a source stay out of the schedule');
});

test('a replayed question reaches the schedule only when it is due or missed', () => {
  const env = load();
  play(start(env), perfect);
  assert.equal(env.named('review').length, 1);
  play(start(env), perfect);
  assert.equal(env.named('review').length, 1);
  env.context.ReviewEngine.due = [{ moduleId: 'm', topicId: 't', field: 'freeResponse', index: 2 }];
  play(start(env), perfect);
  assert.equal(env.named('review').length, 2);
});

test('an unfinished lesson resumes at its card, also after the lesson was edited', () => {
  const env = load();
  const session = start(env);
  session.submit(0); session.go(1); session.settle(); session.go(2); session.submit('7');
  const later = load({ storage: env.storage });
  const resumed = start(later);
  assert.equal(resumed.resumed, true);
  assert.equal(resumed.key, 'number');
  assert.equal(resumed.state.t, 1);
  const longer = { objective: 'Multiply.', cards: [card.guess, { type: 'idea', id: 'new', title: 'New', body: '<p>New.</p>' }, card.idea, card.number, card.choice, card.recap] };
  const edited = load({ storage: env.storage });
  assert.equal(start(edited, { spec: longer }).index, 3);
  assert.deepEqual(plain(later.runner.getStatus('m', 't')), { started: true, completed: false, card: 2, total: 5, percent: 40 });
  play(resumed, { number: ['12'], choice: [0] });
  assert.deepEqual(plain(later.runner.getStatus('m', 't')), { started: true, completed: true, card: 0, total: 5, percent: 100 });
  assert.equal(start(later).resumed, false, 'a finished lesson starts from the first card');
});

test('jumping past open questions becomes a preview that saves, pays, and reports nothing', () => {
  const env = load();
  const events = [];
  const session = start(env, { emit: (name, detail) => events.push([name, detail.index]) });
  const saved = env.storage.math_projekt_lessons;
  assert.equal(session.jump(3), 3);
  assert.equal(session.preview, true);
  assert.equal(session.submit(0).correct, true);
  session.jump(99);
  assert.equal(session.index, 4);
  const summary = session.finish();
  assert.equal(summary.isNew, false);
  assert.equal(env.storage.math_projekt_lessons, saved);
  assert.deepEqual(env.calls, []);
  assert.deepEqual(events.map(e => e[0]), ['card', 'card'], 'no attempt or completion event');
  assert.equal(env.runner.getStatus('m', 't').completed, false);
  assert.equal(start(env).index, 0);
});

test('jumping back over answered cards keeps the session real', () => {
  const env = load();
  const session = start(env);
  session.submit(0); session.go(1); session.settle(); session.go(2);
  session.jump(0);
  assert.equal(session.preview, false);
  session.jump(2);
  session.submit('12');
  assert.equal(env.named('right').length, 1);
});

test('export and import keep completion, first tries, and the newer position', () => {
  const a = load();
  play(start(a, { now: () => 1000 }), perfect);
  const b = load();
  const session = start(b, { now: () => 2000 });
  session.submit(1); session.go(1); session.settle(); session.go(2); session.submit('7');
  assert.equal(b.runner.importData(a.runner.exportData()), true);
  const merged = plain(b.runner.exportData()).lessons['m::t'];
  assert.equal(merged.completed, true);
  assert.equal(merged.at, 'number', 'the newer position wins');
  assert.equal(merged.first.number, 1, 'the earlier first try stands');
  assert.deepEqual(merged.paid.sort(), ['choice', 'number']);
  assert.equal(b.runner.importData(null), false);
  assert.equal(b.runner.importData({ lessons: 4 }), false);
});

test('damaged or hostile saved data never breaks a lesson', () => {
  for (const raw of ['{', '[]', 'null', '{"lessons":{"m::t":{"run":{"number":{"s":"hacked","t":-4,"a":"x"}},"at":7,"index":-3,"total":"9","paid":"all","first":{"number":5}},"bad":{}}}']) {
    const env = load({ storage: { math_projekt_lessons: raw } });
    const session = start(env);
    assert.equal(session.index, 0);
    assert.equal(play(session, perfect).firstTry, 2);
  }
  const blocked = load();
  blocked.context.localStorage.setItem = () => { throw new Error('quota'); };
  assert.equal(play(start(blocked), perfect).firstTry, 2);
});

test('a topic that is already complete is not marked again', () => {
  const env = load({ complete: true });
  play(start(env), perfect);
  assert.equal(env.named('complete').length, 0);
});

test('without a document the public API stays quiet', async () => {
  const { runner } = load();
  assert.equal(await runner.open({ moduleId: 'm', topicId: 't' }), false);
  assert.equal(runner.getContext(), null);
  assert.equal(runner.cardCount(), 0);
  assert.equal(runner.goTo(2), false);
  assert.equal(runner.isOpen(), false);
  runner.close();
  const off = runner.on('card', () => {});
  off();
  assert.doesNotThrow(() => runner.on('unknown', () => {})());
});

test('a formula keeps the punctuation after it, and the first sentence of a reveal still ends there', () => {
  const env = load();
  env.context.katex = { renderToString: source => `<k>${source.split('+').map(() => '<i class="katex-base"></i>').join('')}</k>` };
  const piece = '<k><i class="katex-base"></i></k>';
  assert.equal(env.core.tex('If $x$, then $a+b$.'), `If <span class="lr-keep">${piece},</span> then <k><i class="katex-base"></i><i class="katex-base"></i></k>.`);
  assert.equal(env.core.tex('$x$ is'), `${piece} is`);
  assert.deepEqual(plain(env.core.splitReveal({ reveal: 'The slope is $m$. It never changes.' })).message, 'The slope is $m$.');
});

test('the tray shows every tile once and never lists the right ones first and in order', () => {
  const { core } = load();
  [[['4', '5', '2', '10'], ['4', '5']], [['a', 'b'], ['a', 'b']], [['1', '2', '3'], ['1']], [['x', 'x', 'y'], ['x', 'y']]].forEach(([tiles, solution]) => {
    for (let n = 0; n < 60; n += 1) {
      const order = plain(core.trayOrder(tiles, solution, `card-${n}`));
      assert.deepEqual([...order].sort(), tiles.map((_, i) => i));
      assert.ok(!solution.every((want, i) => tiles[order[i]] === want), `${tiles} came out as ${order}`);
      assert.deepEqual(plain(core.trayOrder(tiles, solution, `card-${n}`)), order, 'the order is stable');
    }
  });
});

test('a saved answer that does not fit its card is dropped, and the rest of the run stays', () => {
  const answers = {
    choice: { kind: 'choice', options: [{ text: 'A', correct: true }, { text: 'B' }] },
    multi: { kind: 'multi', options: [{ text: 'A', correct: true }, { text: 'B', correct: true }] },
    number: { kind: 'number', accept: [12] },
    order: { kind: 'order', items: ['one', 'two', 'three'] },
    slots: { kind: 'slots', template: '{0} + {1}', tiles: ['a', 'b', 'c'], solution: ['a', 'b'] },
    estimate: { kind: 'estimate', min: 0, max: 10, value: 5, tolerance: 1 }
  };
  const script = '"><img src=x onerror=alert(1)>';
  const bad = { choice: [9, -1, 'x', [0]], multi: [[7], 'ab', [0, 0]], number: [{ toString: 1 }, 12], order: [[script, 1, 2], [0, 0, 0], [0, 1]], slots: ['ab', [script, 'b'], ['a']], estimate: ['5', null] };
  const good = { choice: 1, multi: [1, 0], number: '7', order: [2, 0, 1], slots: ['c', 'b'], estimate: 3 };
  for (const [kind, answer] of Object.entries(answers)) {
    const cards = [card.idea, { type: 'check', id: 'q', question: 'Q', answer }, card.recap];
    const resume = a => {
      const run = { idea: { s: 'seen', t: 0 }, q: { s: 'missed', t: 1, a } };
      const { core } = load({ storage: { math_projekt_lessons: JSON.stringify({ lessons: { 'm::t': { at: 'q', index: 1, total: 3, run } } }) } });
      return core.createSession({ moduleId: 'm', topicId: 't', spec: { objective: 'Try.', cards } });
    };
    for (const a of bad[kind]) {
      const session = resume(a);
      assert.equal(session.index, 1, 'the place in the lesson is kept');
      assert.deepEqual(plain(session.state), { s: 'open', t: 0 }, `${kind} ${JSON.stringify(a)}`);
      assert.equal(session.isDone(0), true);
    }
    assert.deepEqual(plain(resume(good[kind]).state.a), good[kind], kind);
  }
});

test('a saved figure value must fit its parameter', () => {
  const { fitsParam } = load().core;
  const mode = { default: 'add', options: ['add', 'distance'] };
  for (const [param, base, value] of [[mode, 'add', 'distance'], [{}, '', 'LRL'], [{}, 2, -3.5], [{}, true, false], [{}, [1, 2], [3]]]) assert.equal(fitsParam(param, base, value), true, JSON.stringify(value));
  for (const [param, base, value] of [[mode, 'add', 'other'], [{}, 'water', '<img src=x onerror=alert(1)>'], [{}, 2, '2'], [{}, 2, null], [{}, true, 1], [{}, [1], ['<b>']], [{}, ['A', 'B'], ['<b>', 'B']], [{}, undefined, 'x']]) assert.equal(fitsParam(param, base, value), false, JSON.stringify(value));
});

test('a lesson finished in another tab is not overwritten by this one', () => {
  const env = load();
  const session = start(env);
  const other = { 'm::u': { completed: true, completedAt: 5, runs: 1, updatedAt: 5 }, 'm::t': { at: 'recap', index: 4, total: 5, updatedAt: 1 } };
  env.storage.math_projekt_lessons = JSON.stringify({ lessons: other });
  env.listeners.storage({ key: 'math_projekt_lessons', newValue: env.storage.math_projekt_lessons });
  session.submit(0);
  const saved = JSON.parse(env.storage.math_projekt_lessons).lessons;
  assert.equal(saved['m::u'].completed, true);
  env.listeners.storage({ key: 'math_projekt_lessons', newValue: '{damaged' });
  env.listeners.storage({ key: 'unrelated', newValue: null });
  assert.equal(env.runner.getStatus('m', 'u').completed, true);
});

test('findCardIndex matches exact id first, falls back to first matching type, and returns -1 for unknown targets', () => {
  const { core } = load();
  const sample = {
    cards: [
      { id: 'intro', type: 'discover' },
      { id: 'derive', type: 'idea' },
      { id: 'proof-1', type: 'derive' },
      { id: 'proof-2', type: 'derive' },
      { id: 'end', type: 'recap' }
    ]
  };
  assert.equal(core.findCardIndex(sample, 'proof-2'), 3);
  assert.equal(core.findCardIndex(sample, 'derive'), 1, 'exact id takes priority over type');
  assert.equal(core.findCardIndex(sample, 'recap'), 4, 'falls back to first matching type');
  assert.equal(core.findCardIndex(sample, '  idea  '), 1);
  assert.equal(core.findCardIndex(sample, 'unknown'), -1);
  assert.equal(core.findCardIndex(sample, ''), -1);
  assert.equal(core.findCardIndex(null, 'intro'), -1);

  const env = load();
  const deferred = start(env, { deferSave: true });
  deferred.jump(core.findCardIndex(spec, 'choice'));
  assert.equal(deferred.preview, true);
  assert.equal(env.storage.math_projekt_lessons, undefined, 'deep-link preview must not write saved progress');
});

test('an out-of-tolerance estimate records the attempt without error sound or streak loss', () => {
  const env = load();
  const estimate = {
    type: 'check', id: 'est', question: 'Estimate.', reveal: 'It is 4.',
    answer: { kind: 'estimate', min: 0, max: 10, value: 4, tolerance: 1 },
    source: { field: 'freeResponse', index: 5 }
  };
  const s = start(env, { spec: { objective: 'Estimate.', cards: [estimate, card.recap] } });
  const miss = s.submit(9);
  assert.equal(miss.correct, false);
  assert.equal(miss.done, true);
  assert.equal(miss.sounded, false);
  assert.equal(env.named('wrong').length, 0, 'estimate outside tolerance must not call recordWrongAnswer');
  assert.equal(env.named('telemetry').length, 1);
  assert.equal(env.named('telemetry')[0][1].correct, false);
  assert.equal(env.named('review').length, 1);
  assert.equal(env.named('review')[0][1].correct, false);

  const envOk = load();
  const sOk = start(envOk, { spec: { objective: 'Estimate.', cards: [estimate, card.recap] } });
  const hit = sOk.submit(4.5);
  assert.equal(hit.correct, true);
  assert.equal(envOk.named('right').length, 1);
});

test('show me why is available before any miss, and Listen mode waits after answer sound', () => {
  const src = read('js/lesson_runner.js');
  assert.match(src, /\bconst WALK_AFTER = 0\b/, 'walkthrough must be reachable before any miss');
  assert.match(src, /\bconst SAY_DELAY = 450\b/, 'Listen mode must wait 450ms before reading the feedback sheet');
  assert.match(src, /setTimeout\(\(\) => \{ if \(view === owner && !view\.sheet\.hidden && view\.said === said\) narrate\(said\); \}, SAY_DELAY\)/);
  assert.match(src, /clearTimeout\(view\.sayTimer\)/);
});

test('deep-link preview stays isolated on card 0 and on already-reached cards', () => {
  /* Unstarted lesson, deep link to card 0. */
  const fresh = load();
  const s0 = start(fresh, { deferSave: true });
  s0.jump(0);
  assert.equal(s0.preview, true, 'deep link to card 0 must stay in preview');
  assert.equal(fresh.storage.math_projekt_lessons, undefined, 'deep link to card 0 must not write localStorage');
  assert.equal(s0.finish().preview, true);
  assert.equal(fresh.named('right').length, 0);
  assert.equal(fresh.named('complete').length, 0);

  /* In-progress lesson at card 3, deep link to card 0 and to card 2 (cards 0..1 already done). */
  const env = load();
  const real = start(env);
  real.submit(1); real.go(1); real.settle(); real.go(2); real.submit('12'); real.go(3);
  const savedBefore = env.storage.math_projekt_lessons;

  for (const target of [0, 2]) {
    const reader = load({ storage: { math_projekt_lessons: savedBefore } });
    const deep = start(reader, { deferSave: true });
    deep.jump(target);
    assert.equal(deep.preview, true, `deep link to card ${target} must stay in preview`);
    deep.settle();
    assert.equal(reader.storage.math_projekt_lessons, savedBefore, `deep link to card ${target} must not overwrite saved run`);
    const resumed = start(load({ storage: { math_projekt_lessons: reader.storage.math_projekt_lessons } }));
    assert.equal(resumed.resumed, true);
    assert.equal(resumed.index, 3, 'saved position must stay intact');
    assert.equal(resumed.stateAt(2).s, 'right', 'saved answers must stay intact');
  }
});

test('restarting from a deep-link preview exits preview and saves completion normally', () => {
  const env = load();
  const session = start(env, { deferSave: true });
  session.jump(3);
  assert.equal(session.preview, true);
  assert.equal(env.storage.math_projekt_lessons, undefined);

  session.restart();
  assert.equal(session.preview, false, 'restart must exit preview');
  assert.equal(session.index, 0);
  const summary = play(session, perfect);
  assert.equal(summary.preview, undefined);
  assert.equal(summary.isNew, true);
  assert.equal(summary.earned, 50);
  assert.equal(env.named('right').length, 2);
  assert.equal(env.named('telemetry').length, 2);
  assert.equal(env.named('complete').length, 1);
  const saved = JSON.parse(env.storage.math_projekt_lessons).lessons['m::t'];
  assert.equal(saved.completed, true);
  assert.equal(saved.total, 5);
});
