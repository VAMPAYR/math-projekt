const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({ console });
vm.runInContext(fs.readFileSync(path.join(root, 'js/expression_check.js'), 'utf8'), context);
const { same } = context.ExpressionCheck;

test('order and notation do not matter', () => {
  const pairs = [
    ['cos(3x)*3', '3cos(3x)'],
    ['3 \\cos(3x)', '3cos(3x)'],
    ['C + x^3/3', 'x^3/3+C'],
    ['1/3 x^3 + C', 'x^3/3+C'],
    ['(1/3)x³ + c', 'x^3/3+C'],
    ['\\frac{x^3}{3} + C', 'x^3/3+C'],
    ['-3 + x', 'x-3'],
    ['(x+2)(x-2)', '(x-2)(x+2)'],
    ['(-2+x)*(x+2)', '(x-2)(x+2)'],
    ['√3/2', 'sqrt(3)/2'],
    ['0.5 sqrt(3)', 'sqrt(3)/2'],
    ['x^(1/2)', 'sqrt(x)'],
    ['exp(2x)', 'e^(2x)'],
    ['π/4', 'pi/4'],
    ['1/x^2', 'x^(-2)'],
    ['x y^2 / z', 'y^2x/z'],
    ['sin^2(x)', 'sin(x)^2'],
    ['tan x + C', 'tan(x)+C'],
    ['-ln|cos x| + C', '-ln|cos(x)|+C'],
    ['5 >= x > 2', '2 < x <= 5'],
    ['2 < x ≤ 5', '2 < x <= 5'],
    ['1 + 2x = y', 'y = 2x + 1'],
    ['(4, 6)', '<4,6>'],
    ['3 y^2 x^2', '3x^2y^2']
  ];
  pairs.forEach(([typed, key]) => assert.equal(same(typed, key), true, `${typed} should match ${key}`));
});

test('different or unfinished answers are refused', () => {
  const pairs = [
    ['x^4-16', '(x-2)(x+2)(x^2+4)'],
    ['(x^2-9)/(x+3)', 'x-3'],
    ['x^2*x^3', 'x^5'],
    ['2*3x', '6x'],
    ['3-x', 'x-3'],
    ['x^3/3', 'x^3/3+C'],
    ['3cos(x)', '3cos(3x)'],
    ['3x^2y', '3xy^2'],
    ['2 < x < 5', '2 < x <= 5'],
    ['(4,6]', '(4,6)'],
    ['(6,4)', '(4,6)'],
    ['x^2 + 1 )', 'x^2+1'],
    ['alert(1)', 'x+1'],
    ['', 'x+1'],
    ['x-(y-z)', 'x-y-z']
  ];
  pairs.forEach(([typed, key]) => assert.equal(same(typed, key), false, `${typed} should not match ${key}`));
});

test('words never match by rearranging letters', () => {
  assert.equal(same('rute', 'true'), false);
  assert.equal(same('on', 'no'), false);
  assert.equal(same('law of cosines', 'law of sines'), false);
  assert.equal(same('n-zero', 'non-zero'), false);
});

test('odd input returns quickly without throwing', () => {
  const start = Date.now();
  ['('.repeat(150), '|'.repeat(150), 'sin'.repeat(60), '^'.repeat(100), '1'.repeat(199), 'x'.repeat(5000)].forEach(text => assert.equal(same(text, 'x+1'), false));
  assert.ok(Date.now() - start < 500);
});

test('practice answers use the check unless an item asks for the exact written form', () => {
  const page = vm.createContext({ console, document: { addEventListener() {} } });
  page.window = page;
  ['js/expression_check.js', 'js/problem_engine.js'].forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), page));
  const check = vm.runInContext('ProblemEngine.checkAnswer', page);
  assert.equal(check('C + x^3/3', ['x^3/3+C']), true);
  assert.equal(check('a+b', ['b+a']), true);
  assert.equal(check('a+b', ['b+a'], 'exact'), false);
  assert.equal(check('b + a', ['b+a'], 'exact'), true);
  assert.equal(check('2x+1', [5]), false);
});

test('practice refuses an answer whose missing brackets change its value', () => {
  const page = vm.createContext({ console, document: { addEventListener() {} } });
  page.window = page;
  ['js/expression_check.js', 'js/problem_engine.js'].forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), page));
  const check = vm.runInContext('ProblemEngine.checkAnswer', page);
  for (const [typed, accept] of [['1/x+1', '1/(x+1)'], ['x+3x-3', '(x+3)(x-3)'], ['ad+bc/bd', '(ad+bc)/bd'], ['2(x+3)', '2x+3']]) assert.equal(check(typed, accept), false, `${typed} is not ${accept}`);
  for (const [typed, accept] of [['1/(x+1)', '1/(x+1)'], ['(1)/(x+1)', '1/(x+1)'], ['cosx', 'cos(x)'], ['2,3', '(2, 3)'], ['(x-3)(x+3)', '(x+3)(x-3)']]) assert.equal(check(typed, accept), true, `${typed} is ${accept}`);
});

test('notation from a phone keyboard or from TeX reads as the same formula', () => {
  for (const [typed, key] of [
    ['exp(-x)', 'e^(-x)'], ['3*exp(-x)', '3/e^x'], ['2 exp(1)', '2e'], ['x⁻²', '1/x^2'], ['2⋅x + 1', '2x+1'], ['θ_0 + 1', 'theta_0+1'],
    ['\\frac{x^{3}}{3} + C', 'x^3/3+C'], ['\\frac{\\sqrt{3}}{2}', 'sqrt(3)/2'], ['24 \\div 25', '24/25'], ['ln|1-x| + C', 'ln|x-1|+C']
  ]) assert.equal(same(typed, key), true, `${typed} should match ${key}`);
  for (const [typed, key] of [
    ['25 \\div 24', '24 \\div 25'], ['x²4', 'x^24'], ['|x+1|', '|x-1|'], ['x+1', '|x+1|'], ['-|1-x|', '|x-1|'], ['ln|x+1|', 'ln(x+1)'], ['sqrt(x^2)', '|x|'], ['ln(x^2)+1', '2ln(x)+1'], ['x^2/x', 'x^1']
  ]) assert.equal(same(typed, key), false, `${typed} should not match ${key}`);
});

test('sin^-1 is the inverse function and never the reciprocal', () => {
  for (const typed of ['sin^-1(x)+C', '\\sin^{-1}(x)+C', 'arcsin x + C']) assert.equal(same(typed, 'arcsin(x)+C'), true, typed);
  for (const key of ['arcsin(x)+C', 'sin^{-1}(x)+C']) assert.equal(same('1/sin(x)+C', key), false, key);
  assert.equal(same('(sin x)^-1', '1/sin(x)'), true);
  assert.equal(same('cos(x)^(-1)', '1/cos(x)'), true);
});

test('generated formulas: another order is accepted, and another value is refused', () => {
  let seed = 11;
  const random = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) / 16777216; };
  const pick = list => list[Math.floor(random() * list.length)];
  const CALLS = { sin: Math.sin, cos: Math.cos, ln: Math.log, sqrt: Math.sqrt, exp: Math.exp, abs: Math.abs };
  const leaf = () => (random() < 0.5 ? [String(2 + Math.floor(random() * 7))] : [pick(['x', 'y'])]);
  /* A formula is [text] or [operator, ...parts]. */
  const grow = depth => {
    if (!depth || random() < 0.2) return leaf();
    const op = pick(['+', '-', '*', '/', '^', ...Object.keys(CALLS)]);
    return CALLS[op] ? [op, grow(depth - 1)] : op === '^' ? [op, grow(depth - 1), [String(2 + Math.floor(random() * 3))]] : [op, grow(depth - 1), grow(depth - 1)];
  };
  const value = ([op, a, b], at) => (a === undefined ? (op in at ? at[op] : Number(op)) : CALLS[op] ? CALLS[op](value(a, at))
    : op === '+' ? value(a, at) + value(b, at) : op === '-' ? value(a, at) - value(b, at) : op === '*' ? value(a, at) * value(b, at) : op === '/' ? value(a, at) / value(b, at) : value(a, at) ** value(b, at));
  const write = ([op, a, b], turned) => {
    if (a === undefined) return op;
    if (CALLS[op]) return turned && op === 'sqrt' ? `(${write(a, turned)})^(1/2)` : turned && op === 'exp' ? `e^(${write(a, turned)})` : `${op}(${write(a, turned)})`;
    const [left, right] = [a, b].map(part => `(${write(part, turned)})`);
    return !turned ? left + op + right : op === '+' || op === '*' ? right + (op === '*' ? '' : op) + left : op === '-' ? `-${right}+${left}` : left + op + right;
  };
  const points = [{ x: 1.7, y: 2.3 }, { x: 0.4, y: 0.7 }, { x: -1.3, y: 0.9 }, { x: 3.1, y: -2.2 }];
  let equal = 0;
  let unequal = 0;
  for (let i = 0; i < 400; i++) {
    const [one, two] = [grow(3), grow(2)];
    if (one[1] === undefined) continue;
    const key = write(one, false);
    if (key.length > 180) continue;
    assert.equal(same(write(one, true), key), true, `${write(one, true)} should match ${key}`);
    equal++;
    const near = one[2] === undefined ? [one[0], ['+', one[1], ['1']]] : [one[0], two, one[2]];
    if (points.every(at => Object.is(value(near, at), value(one, at)) || Math.abs(value(near, at) - value(one, at)) < 1e-9)) continue;
    assert.equal(same(write(near, true), key), false, `${write(near, true)} should not match ${key}`);
    unequal++;
  }
  assert.ok(equal > 200 && unequal > 200, `${equal} equal and ${unequal} unequal pairs`);
});
