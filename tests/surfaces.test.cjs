/* The reading pages: reference, map, glossary, learning path, snapshot, and study methods.
   Run with: node --test tests/surfaces.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function node() {
  const classes = new Set();
  return {
    dataset: {}, style: { setProperty() {} }, innerHTML: '', textContent: '', value: '', disabled: false, hidden: false, children: [], parts: new Map(),
    classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name), toggle() {} },
    setAttribute() {}, removeAttribute() {}, appendChild(child) { this.children.push(child); }, addEventListener() {}, remove() {}, focus() {}, scrollIntoView() {},
    insertAdjacentHTML(where, html) { this.innerHTML += html; },
    querySelector() { return null; }, querySelectorAll() { return []; }
  };
}

const CONTENT = read('index.html').match(/<script[^>]+src="js\/(?:modules\/[^"]+|glossary[^"]*|learning_paths\.js)"/g)
  .map(tag => tag.match(/src="([^"]+)"/)[1]);

/* The real content behind the real engine, with a page that only remembers its HTML. */
function site({ done = [], due = {} } = {}) {
  const nodes = new Map();
  const element = id => { if (!nodes.has(id)) nodes.set(id, node()); return nodes.get(id); };
  const context = vm.createContext({
    console, btoa, atob, setTimeout() {}, clearTimeout() {}, location: { hash: '' }, history: { replaceState() {}, pushState() {} },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { documentElement: node(), body: node(), getElementById: element, createElement: node, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }
  });
  context.window = context;
  context.addEventListener = () => {};
  CONTENT.concat('js/engagement_engine.js', 'js/problem_engine.js', 'js/ui/map.js').forEach(file => vm.runInContext(read(file), context, { filename: file }));
  const finished = new Set(done);
  context.GameState = {
    getState: () => ({ topicMastery: {}, achievements: {}, modeStats: {} }), getTopicMastery: () => ({ score: 0 }), getAccuracy: () => 82, getStreakDays: () => 4,
    getProfile: () => ({}), markTopicMastered() {}, getAchievements: () => ({}), getUnlockedAchievements: () => ({})
  };
  context.ReviewEngine = { getDueCountForTopic: (topicId, moduleId) => due[`${moduleId}::${topicId}`] || 0, getCalibrationGap: () => ({ gap: 0.12, samples: 9 }) };
  const source = read('js/engine.js').replace(/    init,\r?\n    navigateTo,/, `    __test: { collectModules, renderTopic, referenceSections, referenceFigures, findTopic, practiceCount,
      finish(keys) { keys.forEach(key => { progress[key] = { completed: true }; }); }, renderCourses, renderAside, getContinue, moduleNumber,
      list: () => modules, neighbors(moduleId, topicId) { currentModule = moduleId; currentTopic = topicId; return getAdjacentTopics(); },
      glossary: () => glossaryView, glossaryRows, moreGlossaryRows, topicForEntry, inkOf, tex },\n    init,\n    navigateTo,`);
  vm.runInContext(source, context, { filename: 'js/engine.js' });
  const engine = vm.runInContext('MathEngine', context);
  engine.__test.collectModules();
  engine.__test.finish([...finished]);
  const page = element('content-inner');
  return { context, engine, inner: engine.__test, element, page, modules: context.MATH_MODULES };
}

const ids = html => [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);

test('every reference page has one heading, unique ids, a complete contents list, and no practice', () => {
  const { inner, page, modules } = site();
  modules.forEach(mod => mod.topics.forEach(topic => {
    const at = `${mod.id}/${topic.id}`;
    inner.renderTopic(mod.id, topic.id);
    const html = page.innerHTML;
    assert.equal((html.match(/<h1\b/g) || []).length, 1, at);
    const found = ids(html);
    assert.equal(new Set(found).size, found.length, `${at} repeats an id`);
    const targets = [...html.matchAll(/data-target="([^"]+)"/g)].map(match => match[1]);
    assert.ok(targets.length >= 4, `${at} lists its sections`);
    targets.forEach(id => assert.ok(found.includes(id), `${at} lists ${id}, which the page lacks`));
    ['lesson-concept', 'lesson-definition', 'lesson-practice', ...(topic.whyExists ? ['lesson-why-exists'] : [])].forEach(id => assert.ok(found.includes(id), `${at} lacks ${id}`));
    assert.ok(!/option-btn|fr-input|exercise-card/.test(html), `${at} still holds practice`);
    assert.ok(!/>undefined<|="undefined"|\[object Object\]|>NaN</.test(html), `${at} prints a missing value`);
  }));
});

test('a reference page ends with one link to practice and its true count', () => {
  const { inner, page } = site();
  inner.renderTopic('geometry', 'triangles');
  const links = page.innerHTML.match(/href="#\/practice\/geometry\/triangles"/g) || [];
  assert.equal(links.length, 1);
  const { topic } = inner.findTopic('geometry', 'triangles');
  assert.ok(page.innerHTML.includes(`${inner.practiceCount(topic)} problem`), 'the count is on the page');
});

test('a reference page shows at most three known figures and one lab', () => {
  const { context, inner } = site();
  const known = ['fig.a', 'fig.b', 'lab.c', 'lab.d', 'fig.e'];
  context.MathWidgets = { get: id => (known.includes(id) ? { title: id } : null), mount() {}, list: ({ tag }) => (tag === 'geometry::triangles' ? known.map(id => ({ id })) : []) };
  context.LessonLibrary = { get: () => ({ cards: [{ figure: { widget: 'fig.gone' } }, { figure: { widget: 'fig.b', params: { a: 1 }, caption: 'First' } }] }) };
  const { mod, topic } = inner.findTopic('geometry', 'triangles');
  const shown = inner.referenceFigures(mod, topic);
  assert.deepEqual(Array.from(shown, figure => figure.widget), ['fig.b', 'fig.a', 'lab.c'], 'the lesson figure leads, and unknown or repeated kinds stay out');
  assert.equal(shown[0].params.a, 1);
});

test('older drawings take their colors from tokens', () => {
  const { inner } = site();
  assert.equal(inner.inkOf('<line stroke="#3b82f6"/>'), '<line stroke="var(--cobalt)"/>');
  assert.equal(inner.inkOf('<text fill="#f59e0b">a</text>'), '<text fill="var(--brand-text)">a</text>');
  assert.equal(inner.tex('$a<b$'), '$a&lt;b$', 'a less-than sign never opens a tag');
});

test('the map places every course once and points its ties along the route', () => {
  const { context, modules } = site();
  const plan = context.MathMap.plan(modules, context.MathLearningPaths, { aside: ['gre-quant'], asideTitle: 'Test Preparation' });
  const courses = plan.stages.flatMap(stage => stage.courses);
  assert.equal(courses.length, modules.length);
  assert.equal(new Set(courses.map(course => course.mod.id)).size, modules.length);
  assert.equal(plan.stages.at(-1).title, 'Test Preparation');
  const rank = new Map(courses.map((course, i) => [course.mod.id, i]));
  courses.forEach(({ mod, needs, leads }) => {
    needs.forEach(id => assert.ok(rank.get(id) < rank.get(mod.id), `${id} comes before ${mod.id}`));
    leads.forEach(id => assert.ok(rank.get(id) > rank.get(mod.id), `${id} comes after ${mod.id}`));
    assert.ok(needs.length <= 5 && leads.length <= 5);
  });
  assert.equal(courses.filter(course => course.needs.length || course.leads.length).length, courses.length, 'no course stands apart');
});

test('test preparation stands beside the main route', () => {
  const { inner, engine, page } = site();
  const list = inner.list();
  const main = list.filter(mod => mod.id !== 'gre-quant');
  assert.equal(list.at(-1).id, 'gre-quant');
  assert.doesNotMatch(inner.renderCourses(), /gre-quant/, 'the course grid leaves it out');
  assert.match(inner.renderAside(), /Test Preparation[\s\S]*#\/course\/gre-quant/);

  const gre = list.at(-1);
  main.forEach((mod, i) => {
    assert.equal(inner.moduleNumber(mod), i + 1);
    mod.topics.forEach(topic => {
      const { prev, next } = inner.neighbors(mod.id, topic.id);
      assert.ok(![prev, next].some(step => step?.moduleId === 'gre-quant'), `${mod.id}::${topic.id} has an exam lesson as a neighbor`);
      assert.notEqual(topic.cliffhanger?.targetModuleId, 'gre-quant', `${mod.id}::${topic.id} sends the learner to the exam course`);
    });
  });
  assert.equal(inner.neighbors('gre-quant', gre.topics[0].id).prev, null);
  assert.equal(inner.neighbors('gre-quant', gre.topics.at(-1).id).next, null);

  engine.showCourse('gre-quant');
  assert.match(page.innerHTML, /class="kicker">Test Preparation</);
  engine.showCourse('landau-math');
  assert.match(page.innerHTML, new RegExp(`Course ${main.findIndex(mod => mod.id === 'landau-math') + 1} of ${main.length}<`));
});

test('the next lesson reaches test preparation only after every other course', () => {
  const all = site().modules.flatMap(mod => mod.topics.map(topic => `${mod.id}::${topic.id}`));
  const main = all.filter(key => !key.startsWith('gre-quant::'));
  const nextAfter = done => site({ done }).inner.getContinue().mod.id;
  assert.notEqual(nextAfter(main.slice(1)), 'gre-quant', 'one main lesson is still open');
  assert.equal(nextAfter(main), 'gre-quant');
});

test('the map works without paths and fits its columns to the width', () => {
  const { context, modules } = site();
  assert.equal(context.MathMap.plan(modules, null).stages.flatMap(stage => stage.courses).length, modules.length);
  assert.deepEqual([288, 358, 430, 560, 800].map(context.MathMap.columnsFor), [2, 2, 3, 4, 5]);
});

test('the map offers a due filter only when something is due', () => {
  site().engine.showSkillTree();
  const quiet = site();
  quiet.engine.showSkillTree();
  assert.doesNotMatch(quiet.page.innerHTML, /data-due/);
  const busy = site({ due: { 'geometry::triangles': 2 } });
  busy.engine.showSkillTree('due');
  assert.match(busy.page.innerHTML, /aria-pressed="true" data-due>2 to review</);
  assert.match(busy.page.innerHTML, /data-view="list"/, 'the list is one press away');
});

function openGlossary(moduleId) {
  const page = site();
  const parts = new Map();
  page.page.querySelector = selector => { if (!parts.has(selector)) parts.set(selector, node()); return parts.get(selector); };
  page.element('glossary-filter').value = moduleId || 'all';
  page.engine.showGlossary(moduleId);
  const search = (query, scope = 'all') => {
    page.element('glossary-search').value = query;
    page.element('glossary-filter').value = scope;
    page.engine.filterGlossary();
    return page.inner.glossary();
  };
  return { ...page, parts, search };
}

test('the glossary renders in portions and keeps every entry reachable', () => {
  const { inner, parts, context, modules } = openGlossary();
  const total = context.MathGlossary.getAllEntries(modules).length;
  const list = parts.get('.glo-list');
  const count = () => (list.innerHTML.match(/<details/g) || []).length;
  assert.equal(inner.glossary().rows.length, total);
  assert.ok(total > 550);
  assert.equal(count(), 50, 'the first portion');
  while (inner.glossary().shown < total) inner.moreGlossaryRows();
  assert.equal(count(), total);
  const letters = [...list.innerHTML.matchAll(/glo-letter" data-letter="(.)"/g)].map(match => match[1]);
  assert.deepEqual(letters, [...new Set(letters)], 'each letter starts once');
});

test('glossary search puts the word itself first and respects the course filter', () => {
  const { search, parts, element } = openGlossary();
  assert.equal(search('derivative').rows[0].entry.term, 'Derivative');
  assert.equal(parts.get('.glo-letters').hidden, true, 'letters rest during a search');
  const geometry = search('', 'geometry').rows;
  assert.ok(geometry.length && geometry.every(row => row.entry.moduleId === 'geometry'));
  const physics = search('energy', 'group:physics').rows;
  assert.ok(physics.length && physics.every(row => row.entry.moduleId.startsWith('landau')));
  assert.equal(search('qqqq').rows.length, 0);
  assert.match(element('glossary-count').textContent, /^No entry matches/);
});

test('a glossary route can name a course, and an entry leads to a real topic', () => {
  const { inner, page, context, modules } = openGlossary('geometry');
  assert.match(page.innerHTML, /<option value="geometry" selected>/);
  assert.ok(inner.glossary().rows.every(row => row.entry.moduleId === 'geometry'));
  let linked = 0;
  const entries = context.MathGlossary.getAllEntries(modules);
  entries.forEach(entry => {
    const { mod, topic } = inner.topicForEntry(entry);
    assert.equal(mod.id, entry.moduleId);
    if (topic) { linked++; assert.ok(mod.topics.includes(topic)); }
  });
  assert.ok(linked / entries.length > 0.9, `${linked} of ${entries.length} entries name a topic`);
});

test('the learning path opens the stage of the next lesson and states its limits', () => {
  const fresh = site();
  fresh.engine.showLearningPath();
  assert.match(fresh.page.innerHTML, /The path starts here/);
  assert.match(fresh.page.innerHTML, /does not certify examination readiness/);
  assert.equal((fresh.page.innerHTML.match(/<details class="ref-fold" open>/g) || []).length, 1);
  assert.equal((fresh.page.innerHTML.match(/btn-primary/g) || []).length, 1, 'one primary action');
  const first = fresh.context.MathLearningPaths.availableStages(fresh.modules)[0].items;
  const later = site({ done: first.map(item => `${item.moduleId}::${item.topicId}`) });
  later.engine.showLearningPath();
  assert.match(later.page.innerHTML, /Next on the path/);
  assert.match(later.page.innerHTML, new RegExp(`${first.length} of ${first.length} lessons completed`));
});

test('a snapshot shows its contents, survives a round trip, and explains a broken code', () => {
  const { engine, page, element } = site();
  engine.showSnapshotTools();
  assert.match(page.innerHTML, /<dt>Accuracy<\/dt><dd>82%<\/dd>/);
  assert.match(page.innerHTML, /<dt>Confidence compared with results<\/dt><dd>12 points higher<\/dd>/);
  assert.match(page.innerHTML, /cannot prove who made the code/);
  const code = page.innerHTML.match(/id="snapshot-export-code"[^>]*>([^<]+)</)[1];
  element('snapshot-import-code').value = code;
  engine.verifyPastedSnapshot();
  assert.match(element('snapshot-verify-result').innerHTML, /Snapshot from \d{4}-\d{2}-\d{2}/);
  element('snapshot-import-code').value = code.slice(0, -8);
  engine.verifyPastedSnapshot();
  assert.match(element('snapshot-verify-result').innerHTML, /Copy the whole code and try again/);
});

test('study methods link to the tools they describe and keep the limits of the evidence', () => {
  const { engine, page } = site();
  engine.showLearningScience();
  ['#/learn/', '#/review', '#/practice'].forEach(link => assert.ok(page.innerHTML.includes(`href="${link}`), link));
  assert.match(page.innerHTML, /under the conditions tested/);
  assert.match(page.innerHTML, /did not show gains on every kind of transfer/);
});

test('the new styles keep every color in the tokens', () => {
  ['css/reference.css', 'css/atlas.css'].forEach(file => {
    assert.doesNotMatch(read(file).replace(/\/\*[\s\S]*?\*\//g, ''), /#[0-9a-f]{3,8}\b(?![\w-]*\s*[{,])|\brgba?\(|\bhsla?\(|\boklch\(/i, file);
  });
});
