/* Runs every program of the Python course: listings, printed answers, code tasks, and the programs in the lessons. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Python = require('../js/sdk/mini_python.js');
const { loadCurriculum } = require('../tools/check_content.cjs');
const { loadWidgets } = require('../tools/registry.cjs');
const { loadLessons } = require('../tools/check_lessons.cjs');

const course = loadCurriculum().MATH_MODULES.find(m => m.id === 'python');
const lessons = [...loadLessons(['python']).specs].map(([key, spec]) => ({ key, spec }));

const decode = html => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const listings = html => [...String(html).matchAll(/<pre class="py"><code>([\s\S]*?)<\/code><\/pre>/g)].map(m => decode(m[1]));
const squeeze = text => String(text).toLowerCase().replace(/\s+/g, '');
const run = code => Python.run(code, { ticks: 3e6 });

/* Every string in the course, with the item that holds it. */
function strings(value, where, owner, out = []) {
  if (typeof value === 'string') out.push({ text: value, where, owner });
  else if (Array.isArray(value)) value.forEach((item, i) => strings(item, `${where}[${i}]`, item && typeof item === 'object' ? item : owner, out));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => { if (typeof item !== 'function' && key !== 'template') strings(item, `${where}.${key}`, owner || value, out); });
  return out;
}
const texts = [
  ...course.topics.flatMap(topic => strings(topic, topic.id)),
  ...lessons.flatMap(({ key, spec }) => strings(spec.cards, key))
];

test('every listing runs, and an error is one that the text talks about', () => {
  let count = 0;
  texts.forEach(({ text, where, owner }) => listings(text).forEach(code => {
    count += 1;
    const result = run(code);
    if (!result.error) return;
    const about = JSON.stringify(owner) || text;
    assert.ok(!['NotInThisPython', 'InternalError', 'Stopped'].includes(result.error.type), `${where}: ${result.error.type} ${result.error.message}\n${code}`);
    assert.ok(about.includes(result.error.type) || text.includes(result.error.type), `${where}: ${result.error.type}: ${result.error.message}\n${code}`);
  }));
  assert.ok(count > 60, `${count} listings`);
});

const PRINTS = /What does (?:this|the) program print\?/;
const printed = (where, question, answers) => {
  const code = listings(question)[0];
  const inline = /What does <code class="py">print\((.*)\)<\/code> print\?/.exec(question);
  if (!code && !inline) return false;
  const result = run(code || `print(${decode(inline[1])})`);
  const shown = result.output || (result.error ? result.error.type : '');
  assert.ok(answers.some(answer => squeeze(decode(String(answer))) === squeeze(shown)), `${where} prints ${JSON.stringify(shown)}, the course says ${JSON.stringify(answers)}`);
  return true;
};

test('what the course says a program prints is what it prints', () => {
  let count = 0;
  course.topics.forEach(topic => {
    topic.freeResponse.forEach((item, i) => { if (PRINTS.test(item.question) || /<\/code> print\?/.test(item.question)) count += printed(`${topic.id} free ${i}`, item.question, item.accept); });
    topic.exercises.forEach((item, i) => { if (PRINTS.test(item.question)) count += printed(`${topic.id} choice ${i}`, item.question, [item.options[item.correctIndex]]); });
  });
  lessons.forEach(({ key, spec }) => spec.cards.forEach((card, i) => {
    if (!card.answer || !/What does (?:this|the) program print\?|What is printed\?/.test(card.question || '')) return;
    const program = card.figure && card.figure.params && card.figure.params.code;
    const source = `${card.body || ''}${card.question}${program ? `<pre class="py"><code>${program.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>` : ''}`;
    const right = card.answer.accept || (card.answer.options || []).filter(o => o.correct).map(o => o.text);
    count += printed(`${key} card ${i + 1}`, source.replace(/What is printed\?/, 'What does this program print?'), right);
  }));
  assert.ok(count > 40, `${count} printed answers`);
});

test('the value of an expression in a question is right', () => {
  let count = 0;
  course.topics.forEach(topic => topic.freeResponse.forEach((item, i) => {
    const match = /^What is <code class="py">([^<]*)<\/code>\?$/.exec(item.question);
    if (!match) return;
    count += 1;
    const result = run(`print(${decode(match[1])})`);
    assert.ok(item.accept.some(answer => squeeze(answer) === squeeze(result.output)), `${topic.id} ${i}: ${match[1]} is ${result.output || result.error.message}`);
  }));
  assert.ok(count >= 3);
});

test('each code task starts unsolved, and its solution passes every test', () => {
  course.topics.forEach(topic => {
    assert.ok(topic.codeTasks, topic.id);
    const { explain, tasks } = topic.codeTasks;
    assert.ok(explain.prompt && explain.points.length >= 3, `${topic.id} explain`);
    assert.ok(tasks.length >= 2, `${topic.id} has ${tasks.length} tasks`);
    tasks.forEach(task => {
      const where = `${topic.id}: ${task.title}`;
      for (const field of ['title', 'prompt', 'starter', 'tests', 'hint', 'solution', 'explanation']) assert.ok(task[field], `${where} ${field}`);
      const before = Python.check(task.starter, task.tests, { ticks: 3e5 });
      const after = Python.check(task.solution, task.tests, { ticks: 1.5e6 });
      assert.ok(!before.passed, `${where} starts solved`);
      assert.ok(!before.error || before.error.type === 'Stopped' || /Error$/.test(before.error.type), where);
      assert.ok(!before.error || !['SyntaxError', 'IndentationError', 'NotInThisPython', 'InternalError'].includes(before.error.type), `${where}: ${before.error && before.error.message}`);
      assert.deepEqual(after.results.filter(r => !r.ok).map(r => [r.test, r.got, r.error && r.error.message]), [], where);
      assert.equal(after.error, null, where);
    });
  });
});

test('programs in the figures of the lessons can be read, and listings fit a phone', () => {
  lessons.forEach(({ key, spec }) => spec.cards.forEach((card, i) => {
    const params = card.figure && card.figure.params;
    const programs = [params && params.code, card.then && card.then.set && card.then.set.code].filter(Boolean);
    programs.forEach(code => {
      const result = run(code);
      assert.ok(!result.error || !['SyntaxError', 'NotInThisPython', 'InternalError'].includes(result.error.type), `${key} card ${i + 1}: ${result.error && result.error.message}`);
    });
    [...programs, ...listings(card.body), ...listings(card.question)].forEach(code => {
      const lines = code.trimEnd().split('\n');
      assert.ok(lines.length <= 17, `${key} card ${i + 1}: ${lines.length} lines`);
      lines.forEach(line => assert.ok(line.length <= 40, `${key} card ${i + 1}: ${line.length} characters: ${line}`));
    });
  }));
});

/* Without the code mark the runner reads a tile as a formula: n != 0 turns into a factorial, and __mul__ fails. */
test('tiles are pieces of code, and a filled listing can be read', () => {
  let seen = 0;
  lessons.forEach(({ key, spec }) => spec.cards.forEach((card, i) => {
    if (!card.answer || card.answer.kind !== 'slots') return;
    seen += 1;
    card.answer.tiles.forEach(tile => assert.match(tile, /^<code class="py">[^<]+<\/code>$/, `${key} card ${i + 1}`));
    Object.keys(card.answer.feedback).forEach(at => assert.ok(card.answer.tiles.includes(at.slice(at.indexOf(':') + 1)), `${key} card ${i + 1}: ${at}`));
  }));
  assert.ok(seen >= 8, `${seen} cards`);
});
test('a program on one line is one that Python accepts', () => {
  const bad = [];
  texts.forEach(({ where, text }) => [...text.matchAll(/<code class="py">([^<]*)<\/code>/g)].forEach(([, code]) => {
    if (/^\s*(?:def|for|while|if|class|with)\b[^:]*:\s+(?:def|for|while|if|class|with|try)\b/.test(code)) bad.push(`${where}: ${code}`);
  }));
  assert.deepEqual(bad, []);
});

test('code can be read aloud: no sign is left, and the words say what the code does', () => {
  const window = {};
  new Function('window', fs.readFileSync(path.join(__dirname, '../js/modules/m_python.js'), 'utf8'))(window);
  const { say, speak } = window.PyText;
  const cases = {
    'b = a': 'b gets a', 'a == b': 'a equals b', 'a.append(2)': 'a dot append of 2', 'word[1:4]': 'word from 1 to 4', '[]': 'the empty list', 'f(f(x))': 'f of f of x',
    'return items[0] + total(items[1:])': 'return items at 0 plus total of items from 1 on', '(hour + shift) % 24': 'hour plus shift, modulo 24', '__init__': 'double underscore init', 't.count(" ")': 't dot count of a space'
  };
  Object.entries(cases).forEach(([code, words]) => assert.equal(say(code), words));
  assert.equal(speak('Is <code class="py">a &lt; b</code>?<pre class="py"><code>a = 1</code></pre>'), 'Is a is less than b?<p>Read the program.</p>');
  texts.forEach(({ text, where }) => [...text.matchAll(/<code class="py">([^<]*)<\/code>/g)].forEach(([, code]) => {
    const words = say(decode(code)).replace(/"[^"]*"/g, '');
    assert.match(words + 'x', /[a-z0-9]/i, where);
    assert.doesNotMatch(words, /[=<>*%@[\]{}()\uE001]|undefined/, `${where}: ${decode(code)}`);
  }));
});
test('the number line shows both floats at full zoom', () => {
  const { params, derive, goals } = loadWidgets().widgets.get('python.floats');
  const at = zoom => derive({ zoom });
  for (const { stored, sum, apart } of [at(params.zoom.max), at(goals.split.solution.zoom)]) {
    assert.ok(apart && Math.abs(stored) < 0.9 && Math.abs(sum) < 0.9, `${stored} and ${sum} must lie between -1 and 1`);
  }
  const { half, stored, sum } = at(params.zoom.max);
  assert.ok(Math.abs((sum - stored) * half - (0.1 + 0.2 - 0.3)) < 1e-30);
});
module.exports = { course, lessons, texts, listings };
