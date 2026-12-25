/* Problems that change their numbers: js/modules/vary_*.js, drawNumbers in js/problem_engine.js, and the tools that check them.
   Run with: node --test tests/changing_numbers.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadCurriculum, katexRenderer } = require('../tools/check_content.cjs');
const { checkTopic, checkTopics, oddities } = require('../tools/check_numbers.cjs');
const { value, audit } = require('../tools/tex_value.cjs');
const { secondWay } = require('../tools/calculus_value.cjs');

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

test('every rule gives true, readable problems with answers that the site accepts', async () => {
  const keys = Object.keys(numbers);
  const courses = ['foundations', 'mathematical-meaning', 'beginning-algebra', 'geometry', 'intermediate-algebra', 'algebra-advanced', 'precalculus', 'trigonometry',
    'calculus-1', 'calculus1', 'calculus-2', 'calculus2', 'calculus-3', 'calculus3', 'linear-algebra'];
  const without = context.MATH_MODULES.filter(m => courses.includes(m.id)).flatMap(m => m.topics.map(t => `${m.id}::${t.id}`)).filter(key => !(numbers[key] || []).length);
  assert.equal(without.join(), '', 'every topic of high school, calculus, and linear algebra has rules');
  const faults = await checkTopics(keys, { draws: 40, typeset: 1 }); /* the tool draws 200 and typesets 4 */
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
  assert.match(faultOf({ slips: [[v => v.a + v.b, 'You added.'], [v => v.b + v.a, 'You turned it around.']] }), /two slips give the same wrong answer/);
  assert.match(faultOf({ explanation: '$x = @b - @a = @x$. A trip of $@k$ hours.' }), /value is missing/);
  assert.deepEqual(oddities('It takes $1$ hours, and $1x + -3 = 2^1$.').length, 4);
  assert.deepEqual(['A $11$ kg stone', 'a 8 by 3 cm card', 'an $7$ m rope', 'an 118 km road'].map(text => oddities(text).length), [1, 1, 1, 1]);
  assert.deepEqual(['An $11$ kg stone', 'an 8 by 3 cm card', 'a $7$ m rope', 'a 118 km road', 'an 18,000 dollar car', 'a 1800 m run'].flatMap(text => oddities(text)), []);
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

test('a calculus answer is worked out again from the question alone', () => {
  const cases = [ /* question, right answers, a wrong answer */
    ['$\\lim_{x \\to 0} \\frac{\\sin(3x)}{x} =$?', [3], [1]],
    ['$\\lim_{x \\to \\infty} \\frac{6x + 1}{2x - 5} =$?', [3], [6]],
    ['$\\frac{d}{dx}[4\\sin(3x)] =$?', ['12cos(3x)', '12*cos(3x)'], ['4cos(3x)']],
    ['$\\int_0^2 3x^2\\,dx =$?', [8], [12]],
    ['$\\int x e^{2x}\\,dx =$?', ['e^(2x)*(2x-1)/4+C'], ['x*e^(2x)/2+C']],
    ['$\\int_1^\\infty \\frac{1}{x^3}\\,dx =$?', ['1/2', '0.5'], ['1/3']],
    ['$\\sum_{n=0}^{\\infty} \\left(\\frac{1}{3}\\right)^n =$?', ['3/2', '1.5'], ['1/2']],
    ['If $f(x, y) = x^2 y + y^3$, find $f_y$ at $(2, 1)$.', [7], [4]],
    ['Find the dot product $\\langle 1, 2, 3 \\rangle \\cdot \\langle 4, 0, -1 \\rangle$.', [1], [7]]
  ];
  for (const [question, right, wrong] of cases) {
    assert.equal(secondWay(question, right)?.holds, true, `${question} = ${right[0]}`);
    assert.equal(secondWay(question, wrong)?.holds, false, `${question} is not ${wrong[0]}`);
  }
  assert.equal(secondWay('A tank fills at $3$ liters per minute. How long does it take to fill $12$ liters?', [4]), null, 'a word problem is left to its own explanation');
  const key = 'a::b';
  const rule = { question: '$\\int_0^@b @ax\\,dx =$?', first: { a: 4, b: 3 }, draw: r => ({ a: 2 * r.int(2, 6), b: r.int(2, 9) }), work: v => ({ h: v.a / 2, x: v.a / 2 * v.b ** 2 }), explanation: 'The antiderivative is $@hx^2$, so the integral is $@h \\cdot @b^2 = @x$.' };
  const topics = [{ id: 'a', topics: [{ id: 'b', freeResponse: [{ question: '$\\int_0^3 4x\\,dx =$?', accept: [18] }] }] }];
  const faults = change => checkTopic({ ...context, MATH_MODULES: topics, MathNumbers: { [key]: [{ ...rule, ...change }] } }, key, { draws: 40, katex }).errors.join('\n');
  assert.equal(faults({}), '');
  assert.match(faults({ work: v => ({ h: v.a / 2, x: v.a / 2 * v.b ** 2 + (v.b > 6 ? 1 : 0) }), check: () => true, explanation: 'Raise the power by one, and divide by it.' }), /the question itself gives/);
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

test('the nearest typical mistake speaks, and no drawn problem lets two mistakes meet', () => {
  const api = engine({ 'a::b': [{
    question: 'What is $@a^2 + @b$?', first: { a: 5, b: 3 }, draw: r => ({ a: r.int(2, 4), b: r.int(2, 4) }), work: v => ({ x: v.a * v.a + v.b }),
    slips: [[v => 2 * v.a + v.b, 'You doubled.'], [v => v.a + v.b, 'You left out the power.'], [v => v.a * v.a * v.b, 'You multiplied.'], [v => v.b + 6, 'Six was added.']]
  }] });
  for (let i = 0; i < 80; i++) {
    const prob = api.drawNumbers({ question: 'What is $5^2 + 3$?', accept: [28] }, 'a', 'b', `visit ${i}`);
    const wrong = prob.slips.map(slip => slip[0]);
    assert.equal(new Set(wrong).size, wrong.length, `${prob.question} ${wrong}`);
    prob.slips.forEach(([number, words]) => { if (!api.checkAnswer(String(number), prob.accept)) assert.equal(api.typical(prob, String(number)), words); });
  }
  const sine = { accept: [0.1987], slips: [[0.2, 'Subtract the cubic term.'], [0.1973, 'Divide by six.'], ['1/4', 'One fourth is something else.']] };
  assert.deepEqual(['0.2', '0.1973', '0.197', '0.199', '1/4', '0.25', '0.7'].map(typed => api.typical(sine, typed)),
    ['Subtract the cubic term.', 'Divide by six.', 'Divide by six.', '', 'One fourth is something else.', 'One fourth is something else.', '']);
});

test('numbers are written the way a person writes them', () => {
  const { write, withNumbers } = engine();
  assert.equal(withNumbers('@a and @b', { a: 0.1 + 0.2, b: '0.10' }), '0.3 and 0.10');
  const stone = m => withNumbers('A $@m$ kg stone on a @m m rope.', { m });
  assert.deepEqual([8, 11, 18, 80, 8.5, '18,000', 11000].map(stone).filter(text => !/^An .* on an /.test(text)), []);
  assert.deepEqual([1, 7, 10, 12, 0.8, 110, 118, 1800].map(stone).filter(text => !/^A .* on a /.test(text)), []);
  assert.deepEqual([write.plus(3), write.plus(-3), write.lead(1), write.lead(-1), write.lead(4)], ['+ 3', '- 3', '', '-', '4']);
  assert.deepEqual([write.frac(6, 4), write.frac(-2, 6), write.frac(3, -9), write.frac(8, 4), write.frac(0, 5)], ['\\frac{3}{2}', '-\\frac{1}{3}', '-\\frac{1}{3}', '2', '0']);
  assert.deepEqual([write.slash(6, 4), write.slash(-2, 6), write.slash(10, 5)], ['3/2', '-1/3', '2']);
  assert.deepEqual([write.round(2.675, 2), write.round(1.005, 2), write.round(-0.4), write.round(17.5)], [2.68, 1.01, 0, 18]);
});
