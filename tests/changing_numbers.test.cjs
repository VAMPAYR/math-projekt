/* Problems that change their numbers: js/modules/vary_*.js, drawNumbers in js/problem_engine.js, and the tools that check them.
   Run with: node --test tests/changing_numbers.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadCurriculum, katexRenderer } = require('../tools/check_content.cjs');
const { checkTopic, oddities } = require('../tools/check_numbers.cjs');
const { value, audit } = require('../tools/tex_value.cjs');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const context = loadCurriculum();
const katex = katexRenderer();
const numbers = context.MathNumbers || {};
const topicOf = key => { const [moduleId, topicId] = key.split('::'); return context.MATH_MODULES.find(m => m.id === moduleId)?.topics.find(t => t.id === topicId); };

function engine(rules = numbers) {
  const scope = vm.createContext({ console, MATH_MODULES: [], MathNumbers: rules, setTimeout() {}, clearTimeout() {}, document: { addEventListener() {}, getElementById: () => null, querySelectorAll: () => [], querySelector: () => null } });
  scope.window = scope;
  ['js/expression_check.js', 'js/lesson_library.js', 'js/problem_engine.js'].forEach(file => vm.runInContext(read(file), scope));
  return vm.runInContext('ProblemEngine', scope);
}

test('every rule gives true, readable problems with answers that the site accepts', () => {
  const keys = Object.keys(numbers);
  const courses = ['foundations', 'mathematical-meaning', 'beginning-algebra', 'geometry', 'intermediate-algebra', 'algebra-advanced', 'precalculus', 'trigonometry'];
  const without = context.MATH_MODULES.filter(m => courses.includes(m.id)).flatMap(m => m.topics.map(t => `${m.id}::${t.id}`)).filter(key => !(numbers[key] || []).length);
  assert.equal(without.join(), '', 'every high school topic has rules');
  const faults = keys.flatMap(key => checkTopic(context, key, { draws: 40, typeset: 1, katex }).errors); /* the tool draws 200 and typesets 4 */
  assert.deepEqual(faults, []);
});

test('the tool finds the faults it is made for', () => {
  const key = 'beginning-algebra::linear-equations-one-var';
  const good = numbers[key].find(rule => rule.question === 'Solve: $x + @a = @b$. $x =$?');
  const faultOf = change => checkTopic({ ...context, MathNumbers: { [key]: [{ ...good, ...change }] } }, key, { draws: 40, katex }).errors.join('\n');
  assert.equal(faultOf({}), '');
  assert.match(faultOf({ first: { a: 7, x: 6 } }), /no problem of the topic reads/);
  assert.match(faultOf({ explanation: '$x = @b + @a = @x$.' }), /does not hold/);
  assert.match(faultOf({ explanation: 'Take away $@a$.' }), /no equation of the explanation leads to the answer/);
  assert.match(faultOf({ explanation: undefined }), /needs its own explanation/);
  assert.match(faultOf({ draw: r => ({ a: r.int(-9, -2), x: r.int(3, 15) }) }), /two signs in a row/);
  assert.match(faultOf({ draw: () => ({ a: 7, x: 5 }) }), /only 1 different questions/);
  assert.match(faultOf({ draw: r => ({ a: r.int(3, 9), x: r.int(3, 15) / 7 }) }), /long decimal|cannot be typed/);
  assert.match(faultOf({ slips: [[v => v.b - v.a, 'Try again.']] }), /is the right answer/);
  assert.match(faultOf({ explanation: '$x = @b - @a = @x$. A trip of $@k$ hours.' }), /value is missing/);
  assert.deepEqual(oddities('It takes $1$ hours, and $1x + -3 = 2^1$.').length, 4);
});

test('the evaluator reads the arithmetic of the lessons', () => {
  const cases = {
    '\\frac{3}{4} \\cdot 8': 6, '\\sqrt[3]{8}': 2, '\\log_2(8)': 3, '\\log_{2} 8': 3, '\\sin 30^\\circ': 0.5, '\\sin^2 30^\\circ + \\cos^2 30^\\circ': 1, '15\\%': 0.15, '|{-3}| + 1': 4, '2(3+4)': 14,
    '5!': 120, '\\ln e': 1, '-3^2': -9, '(-2)^2': 4, '3 \\times -2': -6, '\\frac12': 0.5, '10{,}000 / 4': 2500, '2^{-3}': 0.125, '\\sin^{-1}(1)': Math.PI / 2, '\\binom{5}{2}': 10, '12 \\text{ cm}': 12, '\\lfloor 7/2 \\rfloor': 3
  };
  for (const [tex, amount] of Object.entries(cases)) assert.ok(Math.abs(value(tex) - amount) < 1e-9, tex);
  assert.equal(value('x + 1'), null, 'a letter without a value');
  assert.equal(value('2x^2 - 3x + 1', { x: 4 }), 21);
  assert.deepEqual(audit('With $a = 3$ and $b = 4$, $\\sqrt{a^2 + b^2} = 5$, $\\pi \\approx 3.14$, and $2 \\cdot 3 = 7$.').wrong, ['2 \\cdot 3 = 7']);
  assert.deepEqual(audit('For $x \\ne 0$, $x = 0$ fails.').wrong, [], 'a condition speaks of other values');
});

test('each visit brings other numbers, and the grader, the explanation, and the help follow them', () => {
  const api = engine();
  const key = 'beginning-algebra::linear-equations-one-var';
  const [moduleId, topicId] = key.split('::');
  const taxi = { ...topicOf(key).freeResponse.find(p => p.question.startsWith('A taxi charges')) };
  const seen = new Set();
  let before = '';
  for (let i = 0; i < 60; i++) {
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
  assert.ok(seen.size > 40, `${seen.size} different problems in 60 visits`);
  /* A copy of a problem that was drawn before, as in the daily set, still gets new numbers. */
  assert.notEqual(api.drawNumbers({ ...taxi }, moduleId, topicId).question, before);
  const plain = { question: 'What is $1 + 1$?', accept: [2] };
  const { rule, ...rest } = api.drawNumbers(plain, moduleId, topicId);
  assert.deepEqual([rule, rest], [null, { question: 'What is $1 + 1$?', accept: [2] }], 'other problems stay as they are');
});

test('the same seed gives the same problem, and a rule can have a written answer', () => {
  const key = 'beginning-algebra::linear-equations-one-var';
  const [moduleId, topicId] = key.split('::');
  const api = engine();
  const draw = seed => api.drawNumbers({ ...topicOf(key).freeResponse[0] }, moduleId, topicId, seed).question;
  assert.equal(draw('one'), draw('one'));
  assert.ok(new Set(['one', 'two', 'three', 'four', 'five'].map(draw)).size > 1);
  const words = engine({ 'a::b': [{
    question: 'Simplify: $x^@a \\cdot x^@b$', first: { a: 4, b: 3 }, draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }), accept: v => [`x^${v.a + v.b}`],
    explanation: 'Add the exponents: $x^{@a + @b}$.', slips: [[v => `x^${v.a * v.b}`, 'You multiplied the exponents.']]
  }] });
  const prob = words.drawNumbers({ question: 'Simplify: $x^4 \\cdot x^3$', accept: ['x^7'] }, 'a', 'b', 'seed');
  const [a, b] = prob.question.match(/\d/g).map(Number);
  assert.equal(words.checkAnswer(`x^${a + b}`, prob.accept), true);
  assert.equal(words.checkAnswer(`x^${a + b + 1}`, prob.accept), false);
  assert.equal(words.typical(prob, `x^${a * b}`), 'You multiplied the exponents.');
});

test('numbers are written the way a person writes them', () => {
  const { write, withNumbers } = engine();
  assert.equal(withNumbers('@a and @b', { a: 0.1 + 0.2, b: '0.10' }), '0.3 and 0.10');
  assert.deepEqual([write.plus(3), write.plus(-3), write.lead(1), write.lead(-1), write.lead(4)], ['+ 3', '- 3', '', '-', '4']);
  assert.deepEqual([write.frac(6, 4), write.frac(-2, 6), write.frac(3, -9), write.frac(8, 4), write.frac(0, 5)], ['\\frac{3}{2}', '-\\frac{1}{3}', '-\\frac{1}{3}', '2', '0']);
  assert.deepEqual([write.slash(6, 4), write.slash(-2, 6), write.slash(10, 5)], ['3/2', '-1/3', '2']);
  assert.deepEqual([write.round(2.675, 2), write.round(1.005, 2), write.round(-0.4), write.round(17.5)], [2.68, 1.01, 0, 18]);
});
