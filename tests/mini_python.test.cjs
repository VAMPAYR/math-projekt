/* The small Python of the course against recorded results of CPython (tools/python_fixtures.cjs). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Mini = require('../js/sdk/mini_python.js');
const { programs } = require('../tools/python_fixtures.cjs');

const recorded = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/python_results.json'), 'utf8'));
const results = new Map(recorded.programs.map(item => [item.name, item]));

test('every program has a recorded result', () => {
  assert.deepEqual(programs().map(([name]) => name), recorded.programs.map(item => item.name));
});

for (const [name, code] of programs()) {
  test(`same result as CPython: ${name}`, () => {
    const want = results.get(name);
    const got = Mini.run(code);
    const error = got.error && { type: got.error.type, message: got.error.message, line: got.error.line };
    assert.deepEqual({ output: got.output, error }, { output: want.output, error: want.error });
  });
}

test('a loop without an end stops with a clear message', () => {
  const { error } = Mini.run('while True:\n    pass\n', { ticks: 100000 });
  assert.equal(error.type, 'Stopped');
  assert.match(error.message, /never ends/);
});

test('endless printing and very large values stop too', () => {
  assert.equal(Mini.run('while True:\n    print("x" * 50)\n').error.type, 'Stopped');
  assert.equal(Mini.run('x = 9 ** 9 ** 9\n').error.type, 'Stopped');
  assert.equal(Mini.run('x = [0] * 10 ** 9\n').error.type, 'Stopped');
});

test('a feature outside this small Python is named as such', () => {
  for (const code of ['import os\n', 'x = 3j\n', 'match 1:\n    case 1: pass\n', 'input()\n', 'open("a")\n']) {
    const { error } = Mini.run(code);
    assert.equal(error && error.type, 'NotInThisPython', code);
    assert.ok(error.line === 1, code);
  }
});

test('a program cannot reach JavaScript', () => {
  for (const code of ['window', 'globalThis', '[].constructor', '"".__proto__', '(1).constructor', '(lambda: 1).constructor', '{}.map', '[].items']) {
    const { error } = Mini.run(`x = ${code}\n`);
    assert.ok(error && /^(NameError|AttributeError)$/.test(error.type), `${code}: ${JSON.stringify(error)}`);
  }
});

test('the trace records names, shared objects, frames, and output', () => {
  const { steps } = Mini.run('a = [1]\nb = a\ndef f(x):\n    x.append(2)\n    return len(x)\nn = f(b)\nprint(n)\n', { trace: true });
  const last = steps[steps.length - 1];
  assert.equal(last.event, 'end');
  const names = Object.fromEntries(last.frames[0].vars.map(v => [v.name, v.value]));
  assert.equal(names.a.ref, names.b.ref);
  assert.equal(names.n.text, '2');
  assert.deepEqual(last.heap.find(h => h.id === names.a.ref).cells.map(c => c.value.text), ['1', '2']);
  const inside = steps.find(s => s.event === 'line' && s.line === 5);
  assert.deepEqual(inside.frames.map(f => f.name), ['module', 'f']);
  assert.equal(inside.frames[1].vars[0].value.ref, names.a.ref);
  assert.ok(steps.some(s => s.event === 'return' && s.value.text === '2'));
});

test('the trace shows the variable that a closure keeps, and a paused generator', () => {
  const { steps } = Mini.run('def make():\n    n = 5\n    def get():\n        return n\n    return get\ng = make()\ndef gen():\n    k = 1\n    yield k\nit = gen()\nnext(it)\n', { trace: true });
  const { heap } = steps[steps.length - 1];
  const get = heap.find(h => h.title === 'get()');
  assert.deepEqual(get.cells.map(c => [c.name, c.value.text]), [['n', '5']]);
  assert.match(heap.find(h => h.type === 'generator').state, /paused at line 9/);
});

test('a running closure lists the outer names that its body uses, with their present values', () => {
  const { steps } = Mini.run('def buttons(n):\n    result = []\n    for i in range(n):\n        result.append(lambda: i)\n    return result\nk = 7\nfs = buttons(3)\nfs[0]()\n', { trace: true });
  const inside = steps.find(s => s.frames[s.frames.length - 1].name === '<lambda>');
  const [program, lambda] = inside.frames;
  assert.deepEqual(lambda.outer.map(v => [v.name, v.value.text, v.from]), [['i', '2', 'buttons']]);
  assert.deepEqual(program.outer, [], 'the program has no outer names, and globals are not listed');
});

test('preparation lines and raises work in a list of tests', () => {
  const run = Mini.check('def half(n):\n    if n % 2:\n        raise ValueError("odd")\n    return n // 2\n', 'log = []\nlog.append(half(4));\nlog == [2]\nraises(ValueError, half, 3)\nraises(TypeError, half, None)\nraises(ValueError, half, 2)');
  assert.deepEqual(run.results.map(r => !!r.setup), [true, true, false, false, false, false]);
  assert.deepEqual(run.results.map(r => r.ok), [true, true, true, true, true, false]);
  assert.equal(run.passed, false);
});

test('an error in a traced program ends at the line of the error', () => {
  const { steps, error } = Mini.run('x = 1\ny = x / 0\nz = 3\n', { trace: true });
  assert.equal(error.line, 2);
  const last = steps[steps.length - 1];
  assert.equal(last.event, 'error');
  assert.equal(last.line, 2);
});

test('check runs each test line and reports what the left side gave', () => {
  const good = Mini.check('def double(x):\n    return 2 * x\nprint("hi")\n', '# comment\ndouble(4) == 8\ndouble("ab") == "abab"\noutput == "hi\\n"\ndouble(1) > 1\n');
  assert.equal(good.passed, true);
  assert.deepEqual(good.results.map(r => r.ok), [true, true, true, true]);
  const wrong = Mini.check('def double(x):\n    return x\n', 'double(4) == 8\nmissing(1) == 2');
  assert.equal(wrong.passed, false);
  assert.deepEqual([wrong.results[0].got, wrong.results[0].want], ['4', '8']);
  assert.equal(wrong.results[1].error.type, 'NameError');
  assert.equal(Mini.check('def double(x)\n', 'double(4) == 8').error.type, 'SyntaxError');
  assert.equal(Mini.check('x = 1', '').passed, false);
});

test('the coloring keeps every character, also of unfinished code', () => {
  for (const code of ['def f(x):  # note\n    return "a" + x[0]\n', 'print("open', "x = '''abc\n", 'f"{x!r:>10}" 0x1F 3.5e-2']) {
    assert.equal(Mini.paint(code).map(([, text]) => text).join(''), code);
  }
  assert.deepEqual(Mini.paint('def f(): return 1').filter(([kind]) => kind).map(([kind]) => kind), ['keyword', 'define', 'keyword', 'number']);
});
