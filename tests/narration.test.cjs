const test = require('node:test');
const assert = require('node:assert/strict');
const { load, lines } = require('../tools/narration.cjs');

const { narration, specs } = load();
const plain = value => JSON.parse(JSON.stringify(value));
const words = parts => plain(parts).map(part => narration.words(part.html));

test('a card is read in the order in which it is shown', () => {
  const card = { type: 'check', title: 'A line', body: '<p>It has slope $m$.</p><ul><li>One</li><li>Two</li></ul>', question: 'What is $m$?', answer: { kind: 'choice', options: [{ text: '$\\frac{1}{2}$' }, { text: 'None' }] } };
  assert.deepEqual(words(narration.cardParts(card, { order: [1, 0] })), ['A line.', 'It has slope m. One. Two.', 'What is m?', 'A: None.', 'B: one half.']);
  assert.deepEqual(plain(narration.cardParts(card, { order: [1, 0] })).map(part => part.at), ['.lr-title', '.lr-body', '.lr-question', '.lr-opt:nth-child(1)', '.lr-opt:nth-child(2)']);
});

test('a derivation is read step by step, and a claim keeps its secret', () => {
  const derive = { type: 'derive', title: 'Two steps', steps: [{ label: 'Start', tex: 'x = 1', why: 'It is given.' }, { tex: '2x = 2', text: 'Double it.' }] };
  assert.deepEqual(words(narration.cardParts(derive, { steps: 1 })), ['Two steps.', 'Start. x equals 1. It is given.']);
  assert.deepEqual(words(narration.stepParts(derive.steps[1], 1)), ['2 x equals 2. Double it.']);
  const claim = { type: 'counterexample', title: 'Is it so?', claim: 'All are even.', body: 'Take 3.', drops: 'Evenness.' };
  assert.deepEqual(words(narration.cardParts(claim, {})), ['Is it so?', 'All are even.', 'Does it always hold?']);
  assert.deepEqual(words(narration.cardParts(claim, { open: true })), ['Is it so?', 'All are even.', 'Take 3.', 'Evenness.']);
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
