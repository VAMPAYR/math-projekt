const test = require('node:test');
const assert = require('node:assert/strict');
const { load, lines } = require('../tools/narration.cjs');
const { checkScript } = require('../tools/check_lessons.cjs');

const { narration, specs } = load();
const plain = value => JSON.parse(JSON.stringify(value));
const words = parts => plain(parts).map(part => narration.words(part.html));

test('without a script the voice reads what a card tells, and leaves the question, the options, and the task to the learner', () => {
  const card = { type: 'idea', title: 'A line', body: '<p>It has slope $m$.</p><ul><li>One</li><li>Two</li></ul>' };
  assert.deepEqual(words(narration.cardParts(card)), ['It has slope m. One. Two.'], 'The title is a label for the eye');
  assert.deepEqual(plain(narration.cardParts(card)).map(part => part.at), ['.lr-body']);
  const asks = { type: 'discover', title: 'Which one is it?', body: 'Two lines cross.' };
  assert.deepEqual(words(narration.cardParts(asks)), ['Two lines cross.', 'Which one is it?'], 'The question follows its situation');
  const question = { type: 'check', title: 'A line', body: 'It has slope $m$.', question: 'What is $m$?', answer: { kind: 'choice', options: [{ text: 'Half' }, { text: 'None' }] } };
  const drag = { type: 'discover', title: 'Fill the area', body: 'Cover the region.', answer: { kind: 'manipulate', prompt: 'Error below 0.02.' } };
  assert.deepEqual(words(narration.cardParts(question)), ['It has slope m.'], 'The situation, without the question and the options');
  assert.deepEqual(words(narration.cardParts({ ...question, body: '' })), []);
  assert.deepEqual(words(narration.cardParts(drag)), [], 'The text of a figure task is the task');
});

test('a card with a script is read from the script', () => {
  const card = { type: 'check', title: 'A line', body: 'It has slope $m$.', question: 'What is $m$?', say: 'How steep is this line?', sayWhy: 'It rises by one for each step.', reveal: ['First.', 'Second.'], hint: 'Count.',
    answer: { kind: 'choice', options: [{ text: '1', correct: true, feedback: 'Yes.' }, { text: '2', feedback: '$2 > 1$.', say: 'Two is too steep.' }] } };
  assert.deepEqual(words(narration.cardParts(card)), ['How steep is this line?']);
  const recorded = spec => narration.lessonLines('a', 'b', { cards: [{ id: 'one', ...spec }] }).map(line => line.text);
  assert.deepEqual(plain(recorded(card)), ['How steep is this line?', 'Count.', 'Two is too steep.', 'It rises by one for each step.'], 'The explanation replaces the reveal and the line of the right option');
  assert.deepEqual(plain(recorded({ ...card, type: 'predict' })), ['How steep is this line?', 'Count.', 'It rises by one for each step.'], 'A guess is always followed by the explanation');
  const derive = { type: 'derive', title: 'Two steps', say: 'Start with one.', steps: [{ tex: 'x = 1', say: 'It is one.' }, { tex: '2x = 2', say: 'Double it.' }] };
  assert.deepEqual(words(narration.cardParts(derive, { steps: 1 })), ['Start with one.', 'It is one.']);
  const claim = { type: 'counterexample', title: 'Is it so?', claim: 'All are even.', body: 'Take 3.', drops: 'Evenness.', say: 'Is every number even?', sayWhy: 'Three is not.' };
  assert.deepEqual(words(narration.cardParts(claim, {})), ['Is every number even?']);
  assert.deepEqual(words(narration.breakParts(claim)), ['Three is not.']);
});

test('the checker refuses a script that repeats itself or reads the screen aloud', () => {
  const good = [
    { type: 'discover', title: 'Fill the area', question: 'How much?', answer: { kind: 'manipulate', prompt: 'Cover the region until the error is below 0.02.' }, say: 'Each strip is a rectangle, so its area is easy to find.', reveal: 'x', sayWhy: 'Thinner strips close the gap, and the sums approach one number.' },
    { type: 'derive', title: 'Why', say: 'You can see why the rate is the height.', steps: [{ say: 'The area gains one thin sliver.' }] }
  ];
  assert.deepEqual(checkScript(good), []);
  assert.deepEqual(checkScript([{ type: 'define', title: 'Limit' }]), [], 'A lesson without a script passes');
  const faults = (change, rest = good.slice(1)) => checkScript([{ ...good[0], ...change }, ...rest]).join('\n');
  assert.match(faults({ sayWhy: undefined }), /this part has none/);
  assert.match(faults({ say: 'Fill the area. How much is it?' }), /starts with the title/);
  assert.match(faults({ say: 'Each strip is a rectangle. How much area do they cover?' }), /ends with a question/);
  assert.match(faults({ say: 'Cover the region until the error is small.' }), /reads the question or the task aloud/);
  assert.match(faults({ sayWhy: 'You can see why the rate is the height.' }), /repeats the sentence/);
  assert.match(faults({ sayWhy: 'It is a of x plus h minus a of x over h equals one over h times the rest.' }), /long formula/);
  assert.match(faults({ sayWhy: 'More strips. Less error. It converges.' }), /clipped sentences/);
  assert.match(faults({ say: 'So how much is it?' }, [{ type: 'define', title: 'Area', say: 'So the area has a name of its own.' }]), /start with "so"/);
});

test('a new line or a paragraph ends a sentence, unless a displayed formula completes it', () => {
  assert.equal(narration.words('One line<br>Second line.<br/>Third'), 'One line. Second line. Third.');
  assert.equal(narration.words('<p>The result is</p><p>$$x = 2$$</p><p>It holds</p>'), 'The result is x equals 2. It holds.');
});

test('a derivation is read step by step, and a claim keeps its secret', () => {
  const derive = { type: 'derive', title: 'Two steps', steps: [{ label: 'Start', tex: 'x = 1', why: 'It is given.' }, { tex: '2x = 2', text: 'Double it.' }] };
  assert.deepEqual(words(narration.cardParts(derive, { steps: 1 })), ['Two steps.', 'Start. x equals 1. It is given.']);
  assert.deepEqual(words(narration.stepParts(derive.steps[1], 1)), ['2 x equals 2. Double it.']);
  const claim = { type: 'counterexample', title: 'Every number', claim: 'All are even.', body: 'Take 3.', drops: 'Evenness.' };
  assert.deepEqual(words(narration.cardParts(claim, {})), ['All are even.', 'Does it always hold?']);
  assert.deepEqual(words(narration.cardParts(claim, { open: true })), ['All are even.', 'Take 3.', 'Evenness.']);
});

test('the size of a table is read with "by"', () => {
  assert.equal(narration.words('An $m \\times n$ matrix times a $2 \\times 2$ grid, and $3 \\times 4$.'), 'An m by n matrix times a 2 by 2 grid, and 3 times 4.');
});

test('every lesson has lines, and every line can be spoken', () => {
  const all = lines();
  const ids = new Set(all.map(line => line.lesson));
  assert.deepEqual([...specs.keys()].filter(id => !ids.has(id)), []);
  assert.deepEqual(all.filter(line => /[\\{}<>$^\uE000]|\bNaN\b|\[object/.test(line.text) || !/[a-z0-9]/i.test(line.text)).slice(0, 5), []);
  const clips = new Map();
  for (const line of all) {
    const key = `${line.lesson}/${line.clip}`;
    assert.ok(!clips.has(key) || clips.get(key) === line.text, `Two lines share the clip ${key}`);
    clips.set(key, line.text);
  }
  assert.equal(all.filter(line => line.lesson === 'shared').length, 6);
});

test('a lesson without a recording uses the device, and a recording comes first', () => {
  const { narration: own } = load({ NarrationVoices: [{ id: 'one', label: 'One', path: 'audio/one', lessons: ['a::b'] }] });
  assert.equal(own.chosen('a::b').kind, 'recorded');
  assert.equal(own.chosen('a::c').kind, 'device');
  assert.equal(own.available('a::b'), true);
  assert.equal(own.available('a::c'), false, 'Without a recording and without speech there is no button');
});

/* A page whose device speaks. A line ends only when the test calls end(). */
const said = [];
const listeners = {};
let page;
const finish = (how, event) => { const line = said[said.length - 1]; if (line && !line.over) { line.over = true; line[how](event); } };
const end = () => finish('onend');
const { narration: own } = load({
  AbortController,
  SpeechSynthesisUtterance: function (text) { this.text = text; },
  speechSynthesis: {
    getVoices: () => ['one', 'two'].map(id => ({ voiceURI: id, name: id, lang: 'en-US', localService: true })),
    cancel: () => finish('onerror', { error: 'canceled' }),
    speak: line => said.push(line)
  },
  localStorage: { getItem: key => (key === 'math_projekt_narration' ? '{"voice":"device:two","rate":1.25}' : null), setItem() {} },
  addEventListener(name, run) { page = this; listeners[name] = run; }
});

test('a film speaks with the voice and the speed of the Listen bar, within the press itself', async () => {
  said.length = 0;
  own.lend({ pause() {}, again() {} });
  const read = own.line('Now let $h$ shrink.');
  /* A phone allows no sound later than the press, so nothing may come before the first word. */
  assert.deepEqual(said.map(line => [line.text, line.rate, line.voice.voiceURI]), [['Now let h shrink.', 1.25, 'two']]);
  assert.equal(own.rate(), 1.25);
  end();
  assert.equal(await read, true);
  own.lend(null);
});

test('a film learns that its line was cut off, and it does not cut off a reply of the tutor', async () => {
  said.length = 0;
  const stopped = own.line('One.');
  own.stop();
  assert.equal(await stopped, false);
  const replaced = own.line('Two.');
  const answer = page.TutorVoice.speak('An answer.');
  assert.equal(await replaced, false);
  assert.equal(await own.line('Three.'), false);
  end();
  assert.equal(await answer, true, 'The reply is read to its end');
  assert.deepEqual(said.map(line => line.text), ['One.', 'Two.', 'An answer.']);
});

test('one voice for the card and the film: whoever starts silences the other', async () => {
  let pauses = 0;
  const film = { pause() { pauses += 1; own.lend(null); }, again() {} };
  const card = own.line('A line of the card.');
  own.lend(film);
  assert.equal(await card, false, 'A film that starts takes the voice');
  assert.equal(pauses, 0);
  own.detach();
  assert.equal(pauses, 1, 'Closing the lesson stops the film');
  own.detach();
  assert.equal(pauses, 1, 'A film that has stopped is left alone');
  own.lend(film);
  listeners.pagehide();
  assert.equal(pauses, 2, 'Leaving the page stops the film');
});

test('a browser without speech uses an AI voice when the learner has set one up', () => {
  const { narration: mute } = load({ Tutor: { speakers: () => [{ id: 'mine', label: 'Mine' }] } });
  assert.equal(mute.available('a::b'), true);
  assert.deepEqual(plain(mute.chosen('a::b')), { kind: 'service', id: 'mine' });
});
