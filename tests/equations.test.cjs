/* Every equation between plain numbers in the courses and lessons is recalculated, and no answer field shows its own answer.
   Run with: node --test tests/equations.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCurriculum, showsAnswer } = require('../tools/check_content.cjs');
const { load } = require('../tools/narration.cjs');
const { audit } = require('../tools/tex_value.cjs');

/* Two plain numbers are a statement and no calculation. A text may show it as false: "6 = 5, so there is no solution". */
const STATEMENT = /^-?\d+ (?:=|<|>|\\[a-z]+) -?\d+$/;
/* Wrong options and typed answers are not claims of the text. */
const NOT_CLAIMS = new Set(['accept', 'placeholder', 'options', 'wrongExplanations', 'verify', 'feedback', 'pairs', 'draw', 'work', 'slips']);

/* Here e is the electric charge, and 1101 is a binary number. */
const OTHER_MEANING = new Set(['e^2 \\approx 0.092', '1101 = 8 + 4 + 1']);

function* texts(value, path = '') {
  /* {0} in a card is a slot for the learner. */
  if (typeof value === 'string') { if (/\$/.test(value) && /\d/.test(value) && !/\{\d\}(?:.*\{\d\})?/.test(value.replace(/[\^_a-z}]\{\d\}/g, ''))) yield [path, value]; }
  else if (value && typeof value === 'object') for (const key of Object.keys(value)) if (!NOT_CLAIMS.has(key)) yield* texts(value[key], path ? `${path}.${key}` : key);
}

function falseLines(entries) {
  let checked = 0;
  const wrong = [];
  for (const [where, value] of entries) for (const [path, text] of texts(value)) {
    const found = audit(text, {}, { letters: false });
    checked += found.checked;
    found.wrong.filter(line => !STATEMENT.test(line) && !OTHER_MEANING.has(line)).forEach(line => wrong.push(`${where} ${path}: ${line}`));
  }
  return { checked, wrong };
}

test('the equations of every practice and reference text hold', () => {
  const { checked, wrong } = falseLines(loadCurriculum(file => !/\/vary_/.test(file)).MATH_MODULES.flatMap(m => m.topics.map(t => [`${m.id}::${t.id}`, t])));
  assert.ok(checked > 3500, `only ${checked} equations were read`);
  assert.deepEqual(wrong, []);
});

test('the equations of every lesson card hold', () => {
  const { checked, wrong } = falseLines([...load().specs]);
  assert.ok(checked > 500, `only ${checked} equations were read`);
  assert.deepEqual(wrong, []);
});

test('the grey example in an answer field is not the answer', () => {
  const shown = [];
  const walk = (value, where) => {
    if (!value || typeof value !== 'object') return;
    if (showsAnswer(value)) shown.push(`${where}: ${value.placeholder}`);
    Object.keys(value).forEach(key => walk(value[key], `${where}.${key}`));
  };
  loadCurriculum(file => !/\/vary_/.test(file)).MATH_MODULES.forEach(m => m.topics.forEach(t => walk(t, `${m.id}::${t.id}`)));
  [...load().specs].forEach(([key, spec]) => walk(spec, `lesson ${key}`));
  assert.deepEqual(shown, []);
  assert.equal(showsAnswer({ accept: ['8x'], placeholder: 'e.g. 8 x' }), true);
});
