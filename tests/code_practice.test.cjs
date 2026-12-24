/* The "Explain and build" part of a reference page: its markup, its saved drafts, and their place in a progress file. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadCurriculum } = require('../tools/check_content.cjs');

const KEY = 'math_projekt_code';
const course = loadCurriculum().MATH_MODULES.find(m => m.id === 'python');

function load({ stored = {}, full = false } = {}) {
  const storage = { ...stored };
  let now = 1000;
  const window = {
    localStorage: {
      getItem: key => (key in storage ? storage[key] : null),
      setItem(key, value) { if (full) throw new Error('QuotaExceededError'); storage[key] = value; },
      removeItem: key => { delete storage[key]; }
    },
    PyText: { block: code => `<pre class="py"><code>${code.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>` }
  };
  const context = vm.createContext({ window, Date: { now: () => (now += 1) } });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/code_practice.js'), 'utf8'), context);
  return { practice: window.CodePractice, storage };
}
const copy = value => JSON.parse(JSON.stringify(value));

test('every topic with code tasks shows its prompt, its tasks, and closed hints and solutions', () => {
  const { practice } = load();
  const topics = course.topics.filter(topic => topic.codeTasks);
  assert.equal(topics.length, 13);
  topics.forEach(topic => {
    const html = practice.render(course, topic);
    assert.ok(html.includes(topic.codeTasks.explain.prompt), topic.id);
    topic.codeTasks.tasks.forEach(task => {
      assert.ok(html.includes(task.title) && html.includes(task.prompt) && html.includes(task.hint), `${topic.id}: ${task.title}`);
    });
    assert.equal((html.match(/class="cp-task"/g) || []).length, topic.codeTasks.tasks.length);
    assert.equal((html.match(/<details/g) || []).length, topic.codeTasks.tasks.length * 2, 'a hint and a solution for each task');
    assert.ok(!/<details[^>]* open/.test(html), `${topic.id} opens a solution by itself`);
    topic.codeTasks.explain.points.forEach(point => assert.ok(!html.includes(point), `${topic.id} shows a key point before the learner wrote anything`));
  });
  assert.equal(practice.render(course, { id: 'plain' }), '');
});

test('task titles are unique in a topic, since a draft is saved under its title', () => {
  course.topics.forEach(topic => {
    const titles = topic.codeTasks.tasks.map(task => task.title);
    assert.equal(new Set(titles).size, titles.length, topic.id);
  });
});

test('a draft comes back, and code that equals the start is not saved', () => {
  const { practice, storage } = load();
  practice.store.code('python', 'closures', 'Count the calls', 'x = 1\n', 'x = 0\n');
  practice.store.solved('python', 'closures', 'Count the calls');
  practice.store.explain('python', 'closures', 'It remembers names.');
  const again = load({ stored: storage }).practice;
  const entry = again.store.read('python', 'closures');
  assert.equal(entry.explain, 'It remembers names.');
  assert.deepEqual(copy(entry.tasks['Count the calls']), { code: 'x = 1\n', solved: true });
  again.store.code('python', 'closures', 'Count the calls', 'x = 0\n', 'x = 0\n');
  assert.deepEqual(copy(again.store.read('python', 'closures').tasks['Count the calls']), { solved: true });
  assert.deepEqual(copy(again.store.read('python', 'other')), { explain: '', said: [], tasks: {} });
});

test('damaged or foreign data in the storage does no harm', () => {
  for (const raw of ['{damaged', 'null', '[]', '7', '{"topics":[]}', '{"topics":{"python::closures":{"explain":5,"said":"x","tasks":{"T":7,"U":{"code":3}}}}}']) {
    const { practice } = load({ stored: { [KEY]: raw } });
    const entry = practice.store.read('python', 'closures');
    assert.equal(entry.explain, '', raw);
    assert.deepEqual(copy(entry.said), [], raw);
    Object.values(entry.tasks).forEach(task => assert.notEqual(typeof task.code, 'number', raw));
    practice.store.explain('python', 'closures', 'ok');
    assert.equal(practice.store.read('python', 'closures').explain, 'ok', raw);
  }
  const { practice } = load({ stored: { [KEY]: '{"topics":{"__proto__":{"explain":"x","at":1}}}' } });
  practice.store.explain('python', 'closures', 'ok');
  assert.equal({}.explain, undefined);
});

test('drafts stay on the page when the storage is full', () => {
  const { practice } = load({ full: true });
  assert.equal(practice.store.explain('python', 'closures', 'kept'), false);
  assert.equal(practice.store.read('python', 'closures').explain, 'kept');
});

test('an import keeps the newer draft of each topic', () => {
  const a = load();
  a.practice.store.explain('python', 'closures', 'old');
  const file = copy(a.practice.exportData());
  a.practice.store.explain('python', 'closures', 'new');
  assert.equal(a.practice.importData(file), true);
  assert.equal(a.practice.store.read('python', 'closures').explain, 'new');
  const b = load();
  assert.equal(b.practice.importData(file), true);
  assert.equal(b.practice.store.read('python', 'closures').explain, 'old');
  assert.equal(b.practice.importData('nonsense'), false);
  assert.equal(load({ full: true }).practice.importData(file), false);
});

test('a learner\'s text reaches the page as text', () => {
  const { practice } = load();
  const text = '</textarea><img src=x onerror=alert(1)>';
  practice.store.explain('python', 'closures', text);
  const topic = course.topics.find(t => t.id === 'closures');
  assert.ok(!practice.render(course, topic).includes('<img src=x'));
});
