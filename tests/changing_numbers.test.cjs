/* Problems that change their numbers: js/modules/vary_*.js and drawNumbers in js/problem_engine.js.
   Run with: node --test tests/changing_numbers.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadCurriculum, katexRenderer, checkNotation } = require('../tools/check_content.cjs');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const context = loadCurriculum();
const katex = katexRenderer();
const lists = Object.entries(context.MathNumbers || {});
const fill = (text, row) => text.replace(/@([a-zA-Z])/g, (mark, name) => (name in row ? row[name] : mark));
const numbers = row => Object.fromEntries(Object.entries(row).map(([name, value]) => [name, Number(value)]));
const topicOf = key => { const [moduleId, topicId] = key.split('::'); return context.MATH_MODULES.find(m => m.id === moduleId)?.topics.find(t => t.id === topicId); };

function engine() {
  const scope = vm.createContext({ console, MATH_MODULES: [], MathNumbers: context.MathNumbers, setTimeout() {}, clearTimeout() {}, document: { addEventListener() {}, getElementById: () => null, querySelectorAll: () => [], querySelector: () => null } });
  scope.window = scope;
  vm.runInContext(read('js/lesson_library.js'), scope);
  vm.runInContext(read('js/problem_engine.js'), scope);
  return vm.runInContext('ProblemEngine', scope);
}

test('the first row gives one written problem of the topic, with the same answer', () => {
  assert.ok(lists.length >= 1);
  for (const [key, entries] of lists) {
    const problems = topicOf(key).freeResponse;
    entries.forEach(entry => {
      const found = problems.filter(p => p.question === fill(entry.question, entry.rows[0]));
      assert.equal(found.length, 1, `${key}: ${entry.question}`);
      assert.equal(Number([].concat(found[0].accept)[0]), numbers(entry.rows[0]).x, `${key}: ${entry.question}`);
    });
  }
});

test('every row is true, and its answers differ', () => {
  for (const [key, entries] of lists) entries.forEach(entry => {
    const where = `${key}: ${entry.question}`;
    assert.ok(entry.rows.length >= 3, `${where} needs three rows`);
    assert.equal(new Set(entry.rows.map(row => numbers(row).x)).size, entry.rows.length, `${where} repeats an answer`);
    entry.rows.forEach(row => assert.equal(entry.check(numbers(row)), true, `${where} ${JSON.stringify(row)}`));
  });
});

test('every text is complete, reads well, and typesets with every row', () => {
  for (const [key, entries] of lists) entries.forEach(entry => entry.rows.forEach(row => {
    [entry.question, entry.hint, entry.explanation, ...(entry.slips || []).map(slip => slip[1])].filter(Boolean).forEach(text => {
      const shown = fill(text, row);
      const where = `${key}: ${shown}`;
      assert.doesNotMatch(shown, /@|NaN|undefined/, where);
      assert.doesNotMatch(shown, /[-+=(]\s*[-+]\s*-|[-+]\s*-\d/, `${where} has two signs in a row`);
      const errors = [];
      checkNotation(shown, where, errors);
      assert.deepEqual(errors, []);
      for (const [, math] of shown.matchAll(/\$([^$]+)\$/g)) katex.renderToString(math, { throwOnError: true, strict: 'ignore' });
    });
  }));
});

test('no typical slip is close to the right answer', () => {
  for (const [key, entries] of lists) entries.forEach(entry => entry.rows.forEach(row => {
    const v = numbers(row);
    (entry.slips || []).forEach(([wrong, words]) => {
      const value = wrong(v);
      assert.ok(Number.isFinite(value) && Math.abs(value - v.x) > 0.02 * Math.max(1, Math.abs(v.x)), `${key}: ${fill(words, row)} (${value} against ${v.x})`);
    });
  }));
});

test('each visit brings other numbers, and the grader, the explanation, and the help follow them', () => {
  const api = engine();
  const [key] = lists[0];
  const [moduleId, topicId] = key.split('::');
  const taxi = { ...topicOf(key).freeResponse.find(p => p.question.startsWith('A taxi charges')) };
  const seen = new Set();
  let before = '';
  for (let i = 0; i < 40; i++) {
    api.drawNumbers(taxi, moduleId, topicId);
    assert.notEqual(taxi.question, before, 'the numbers of the last visit do not come back at once');
    before = taxi.question;
    const [fee, rate, total] = taxi.question.match(/\d+/g).map(Number);
    const answer = (total - fee) / rate;
    assert.equal(api.checkAnswer(String(answer), taxi.accept), true);
    assert.ok(taxi.explanation.includes(`$d=${answer}$ km`));
    assert.match(api.typical(taxi, (total / rate).toFixed(2)), /fixed fee/, 'a rounded slip counts');
    assert.equal(api.typical(taxi, '987'), '');
    seen.add(taxi.question);
  }
  assert.equal(seen.size, 4);
  const plain = { question: 'What is $1 + 1$?', accept: [2] };
  assert.equal(api.drawNumbers(plain, moduleId, topicId), plain);
  assert.deepEqual(plain, { question: 'What is $1 + 1$?', accept: [2] }, 'other problems stay as they are');
});
