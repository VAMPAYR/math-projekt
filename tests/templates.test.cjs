/* The starter templates pass the same registries and checkers as the site, so they cannot fall out of date unnoticed. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { root, read, loadWidgets, fullState, goalMet, goalReached } = require('../tools/registry.cjs');
const { loadCurriculum, katexRenderer, checkModule, walkText } = require('../tools/check_content.cjs');
const { checkLesson } = require('../tools/check_lessons.cjs');

const plain = value => JSON.parse(JSON.stringify(value));
const run = (context, file) => vm.runInContext(read(file), context, { filename: file });
const site = globals => { const context = vm.createContext({ console, Promise, ...globals }); context.window = context; return context; };
const katex = katexRenderer();

const TOPIC = ['algebra-advanced', 'template-fixed-perimeter'];
const COURSE = 'template-course';
const WIDGET = 'template.fixed-perimeter';
const LAB = 'lab.template-fixed-edges';

/* ================= Topic and course ================= */

const curriculum = loadCurriculum();
const existing = { modules: curriculum.MATH_MODULES.map(mod => mod.id), errors: checkModule(curriculum, TOPIC[0], katex).errors };
run(curriculum, 'templates/topic.js');
run(curriculum, 'templates/module.js');
const moduleOf = id => curriculum.MATH_MODULES.find(mod => mod.id === id);
const topicOf = (moduleId, topicId) => moduleOf(moduleId).topics.find(topic => topic.id === topicId);
const templateTopics = () => [[moduleOf(TOPIC[0]), topicOf(...TOPIC)], ...moduleOf(COURSE).topics.map(topic => [moduleOf(COURSE), topic])];

test('the topic and course templates pass the content checker', () => {
  assert.ok(!existing.modules.includes(COURSE), 'the template course has an id of its own');
  assert.ok(topicOf(...TOPIC), 'the topic joined its course');
  /* Errors that the course had before belong to its own files. */
  const added = checkModule(curriculum, TOPIC[0], katex).errors.filter(error => !existing.errors.includes(error));
  assert.deepEqual(added, []);
  assert.deepEqual(plain(checkModule(curriculum, COURSE, katex).errors), []);
  for (const [mod, topic] of templateTopics()) {
    const problems = [];
    walkText(topic, `${mod.id}::${topic.id}`, katex, problems);
    assert.deepEqual(problems, []);
  }
});

test('the topic and course templates have every part of a complete topic', () => {
  const exists = (moduleId, topicId) => { const mod = moduleOf(moduleId); return !!mod && mod.topics.some(topic => topic.id === topicId); };
  for (const [mod, topic] of templateTopics()) {
    const key = `${mod.id}::${topic.id}`;
    for (const field of ['title', 'description', 'hook', 'whyExists', 'concept', 'definition', 'stuckGuide', 'selfStudyGuide', 'universityWalkthrough', 'cliffhanger']) assert.ok(topic[field], `${key} ${field}`);
    const least = { foundationRefs: 1, prereqRecap: 1, formalDefinitions: 2, examples: 1, exercises: 5, freeResponse: 8, multiPart: 1, strategySelect: 2, fadedExamples: 1, stepBuilder: 1, flashCards: 3, verificationHabits: 3, counterexamples: 1 };
    for (const [field, count] of Object.entries(least)) assert.ok(topic[field].length >= count, `${key} needs ${count} ${field}`);
    topic.foundationRefs.forEach(ref => { assert.ok(exists(ref.moduleId, ref.topicId), `${key} refers to ${ref.moduleId}::${ref.topicId}`); assert.ok(ref.note); });
    assert.ok(exists(topic.cliffhanger.targetModuleId, topic.cliffhanger.targetTopicId), `${key} cliffhanger`);
    topic.fadedExamples.forEach(item => {
      const blanks = item.steps.filter(step => step.prompt);
      assert.ok(blanks.length && item.steps.some(step => step.given), `${key} faded example shows steps and leaves blanks`);
      blanks.forEach(step => assert.ok(step.accept.length && step.explanation && step.wrongHint, `${key}: "${step.prompt}"`));
    });
    [...topic.freeResponse, ...topic.multiPart.flatMap(item => item.parts)].forEach(item => assert.equal(typeof item.verify, 'function', `${key}: "${item.question}" has verify`));
    const words = topic.concept.html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 330, `${key} concept has ${words} words`);
  }
});

/* ================= Widget and lab ================= */

const figures = site();
['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/sdk/lab3d.js', 'templates/widget.js', 'templates/lab3d.js'].forEach(file => run(figures, file));
const { MathWidgets, MathFig } = figures;
const definitions = [WIDGET, LAB].map(id => MathWidgets.get(id));
const shipped = loadWidgets().widgets;
const range = param => Array.from({ length: Math.round((param.max - param.min) / param.step) + 1 }, (_, i) => param.min + i * param.step);
/* Every state that the sliders can reach. */
const states = def => Object.entries(def.params).filter(([, param]) => typeof param.default === 'number')
  .reduce((all, [key, param]) => all.flatMap(patch => range(param).map(value => ({ ...patch, [key]: value }))), [{}]);

test('the widget and lab templates register with valid definitions', () => {
  assert.deepEqual(plain(MathWidgets.errors), []);
  for (const def of definitions) {
    assert.deepEqual(plain(MathWidgets.validate(def)), []);
    assert.ok(!shipped.has(def.id), `${def.id} is not used by the site`);
    for (const [key, param] of Object.entries(def.params)) {
      assert.ok(param.label, `${def.id} ${key} has a label`);
      if (typeof param.default === 'number') assert.ok(param.default >= param.min && param.default <= param.max, `${def.id} ${key} starts in range`);
    }
    def.controls.forEach(control => assert.ok(control.label && (!control.key || control.key in def.params), `${def.id} control ${control.label}`));
  }
});

test('the figure templates describe every state, and each goal can be reached', () => {
  for (const def of definitions) {
    const start = fullState(def);
    const goals = Object.entries(def.goals);
    assert.ok(goals.length >= 2 && goals.length <= 5, `${def.id} has 2 to 5 goals`);
    const reached = new Set();
    for (const patch of states(def)) {
      const state = fullState(def, patch);
      const sentence = def.describe(state);
      assert.ok(sentence.length > 40 && !/NaN|undefined|Infinity/.test(sentence), `${def.id}: ${sentence}`);
      def.readout.forEach(item => assert.doesNotMatch(String(item.value(state)), /NaN|undefined|Infinity/, `${def.id} ${item.label}`));
      goals.forEach(([name]) => { if (goalMet({ named: name }, state, def)) reached.add(name); });
    }
    goals.forEach(([name, goal]) => {
      assert.ok(goal.prompt, `${def.id} ${name} has a prompt`);
      assert.ok(!goalMet({ named: name }, start, def), `${def.id} ${name} is open at the start`);
      assert.ok(reached.has(name), `${def.id} ${name} can be reached with the sliders`);
      assert.ok(goalReached({ named: name }, {}, def), `${def.id} ${name}: "Show me" reaches the goal`);
    });
  }
});

test('the widget template draws without collisions on a phone and on a desktop', () => {
  figures.MotionKit.setReduced(true);
  for (const width of [340, 700]) for (const w of [0, 0.5, 2.5, 5, 9.5, 10]) {
    const handle = MathWidgets.mount(null, WIDGET, { width, params: { w, square: true } });
    figures.MotionKit.testClock.advance(64);
    assert.deepEqual(plain(handle.audit()), [], `width ${w} at ${width} px`);
    handle.destroy();
  }
  figures.MotionKit.setReduced(false);
  assert.deepEqual(plain(MathWidgets.errors), []);
});

test('the lab template uses only parts that the kit has, and draws its fallback', () => {
  const def = MathWidgets.get(LAB);
  const source = read('js/sdk/lab3d.js').replace(/\r\n/g, '\n');
  const list = source.slice(source.indexOf('function createKit(')).match(/\n    return \{([\s\S]*?)\n    \};\n  \}/);
  assert.ok(list, 'createKit ends with the list of its parts');
  const parts = new Set(list[1].match(/[A-Za-z_]\w*/g));
  const used = [];
  /* Every option may be a function of state. Call each one, as the lab does on its first frame. */
  const resolve = (value, state) => {
    if (typeof value === 'function') { resolve(value(state), state); return; }
    if (Array.isArray(value)) { value.forEach(item => resolve(item, state)); return; }
    if (typeof value === 'number') assert.ok(Number.isFinite(value));
    if (typeof value === 'string') assert.doesNotMatch(value, /NaN|undefined/);
  };
  const state = fullState(def);
  const kit = new Proxy({}, { get: (_, name) => (...args) => {
    used.push(name);
    args.forEach(arg => {
      if (!arg || typeof arg !== 'object' || Array.isArray(arg)) { resolve(arg, state); return; }
      Object.entries(arg).forEach(([key, value]) => { if (key !== 'to') resolve(value, state); });
      if (name === 'handle') assert.deepEqual(Object.keys(arg.to([2, 0, 0], state)).filter(key => !(key in def.params)), []);
    });
    return {};
  } });
  def.build({ kit, state });
  assert.ok(used.includes('handle'), 'the lab offers a knob');
  used.forEach(name => assert.ok(parts.has(name), `kit.${name} exists`));
  states(def).forEach(patch => { const seen = fullState(def, patch); [def.camera.target(seen), ...def.camera.frame(seen)].flat().forEach(x => assert.ok(Number.isFinite(x), 'the camera follows real points')); });

  const fig = MathFig.create(null, { view: def.view, equal: true, state: figures.MathWidgets.defaults(def), derive: def.derive });
  const handle = fig.handle;
  let knobs = 0;
  fig.handle = (...args) => { knobs += 1; return handle.apply(fig, args); };
  def.fallback(fig);
  assert.ok(knobs > 0, 'the fallback offers a knob');
  states(def).filter((_, i) => i % 20 === 0).forEach(patch => fig.set(patch));
  fig.destroy();

  const { volume, height } = figures.TemplateLab._math;
  states(def).forEach(({ w, d }) => { assert.ok(height(w, d) >= 1); assert.ok(volume(w, d) <= 27 + 1e-9); });
});

/* ================= Lesson ================= */

test('the lesson template passes the lesson checker, and compiled lessons accept the topic templates', () => {
  const context = site({ setTimeout: () => 0 });
  run(context, 'js/lesson_library.js');
  const library = context.LessonLibrary;
  const specs = new Map();
  context.LessonLibrary = Object.assign(Object.create(library), { register: (moduleId, topicId, spec) => specs.set(`${moduleId}::${topicId}`, spec) });
  run(context, 'templates/lesson.js');
  const widgets = new Map([...shipped, ...definitions.map(def => [def.id, def])]);
  assert.deepEqual([...specs.keys()], [TOPIC.join('::')]);
  assert.deepEqual(plain(checkLesson(specs.get(TOPIC.join('::')), { topic: topicOf(...TOPIC), library, widgets, katex })), []);
  /* A topic without a card lesson gets a compiled one, so the content alone must also make a valid lesson. */
  for (const [mod, topic] of templateTopics()) {
    const compiled = library.compile(topic, mod, { widgets });
    assert.deepEqual(plain(library.validate(compiled, widgets)), [], topic.id);
  }
});

/* ================= Tutor provider ================= */

/* A fetch that answers from a table and cuts every reply into small pieces, also inside a character. */
function server(replies) {
  const calls = [];
  const fetch = async (url, options) => {
    calls.push({ url, method: options.method, body: options.body ? JSON.parse(options.body) : null });
    const body = replies[new URL(url).pathname];
    const bytes = Buffer.from(body);
    let at = 0;
    return {
      ok: true, status: 200, headers: { get: () => null }, text: async () => body,
      body: { getReader: () => ({
        read: async () => { const value = new Uint8Array(bytes.subarray(at, at + 5)); at += 5; return value.length ? { done: false, value } : { done: true }; },
        cancel: async () => {}
      }) }
    };
  };
  return { fetch, calls };
}
function provider(replies = {}) {
  const wire = server(replies);
  const context = site({ setTimeout, clearTimeout, AbortController, TextDecoder, URL, fetch: wire.fetch });
  ['js/tutor/context.js', 'js/tutor/providers.js'].forEach(file => run(context, file));
  const before = context.TutorProviders.list({ includeHidden: true }).map(adapter => adapter.id);
  run(context, 'templates/provider-adapter.js');
  const adapter = context.TutorProviders.get('template-local');
  return { T: context.TutorProviders, adapter, before, calls: wire.calls };
}
const TURN = { system: 'Teach.', messages: [{ role: 'user', content: 'Why is a square never negative?' }] };

test('the provider template follows the adapter interface', () => {
  const { T, adapter, before } = provider();
  assert.ok(adapter && !before.includes(adapter.id), 'the template registers under an id of its own');
  assert.ok(['device', 'local', 'remote'].includes(adapter.kind));
  assert.equal(typeof adapter.needsKey, 'boolean');
  ['endpoint', 'models', 'stream', 'test'].forEach(name => assert.equal(typeof adapter[name], 'function', name));
  adapter.fields.forEach(field => ['key', 'label', 'type', 'placeholder', 'default', 'help'].forEach(key => assert.ok(key in field, `${field.key}.${key}`)));
  const config = T.withDefaults(adapter, {});
  assert.equal(T.destination(adapter, config).place, 'computer', 'a local adapter points to the learner\'s computer');
  assert.equal(T.missing(adapter, config), 'model');
});

test('the provider template streams a reply and reports one that stops early', async () => {
  const lines = pieces => pieces.map(piece => `${JSON.stringify(piece)}\n`).join('');
  const whole = provider({ '/chat': lines([{ text: 'A square ≥ 0' }, { text: ' always.' }, { done: true }]) });
  const deltas = [];
  const config = { ...whole.T.withDefaults(whole.adapter, {}), model: 'small' };
  const result = plain(await whole.adapter.stream({ ...TURN, config, onDelta: piece => deltas.push(piece) }));
  assert.equal(result.text, 'A square ≥ 0 always.');
  assert.equal(deltas.join(''), result.text);
  assert.equal(result.truncated, false);
  assert.equal(whole.calls[0].body.model, 'small');
  assert.deepEqual(whole.calls[0].body.messages, TURN.messages);

  const cut = provider({ '/chat': lines([{ text: 'A square' }]) });
  await assert.rejects(cut.adapter.stream({ ...TURN, config }), error => error.code === 'interrupted');
  await assert.rejects(cut.adapter.stream({ ...TURN, config: { ...config, model: '' } }), error => error.code === 'model');
  await assert.rejects(cut.adapter.stream({ ...TURN, config: { ...config, baseUrl: 'http://example.com' } }), error => error.code === 'address');
  assert.equal(cut.calls.length, 1, 'nothing is sent without a model or to an unsafe address');
});

test('the provider template tests its connection', async () => {
  const ready = provider({ '/models': JSON.stringify({ models: ['small', 'large'] }) });
  const check = async model => plain(await ready.adapter.test({ ...ready.T.withDefaults(ready.adapter, {}), model }));
  assert.equal((await check('small')).ok, true);
  assert.deepEqual((await check('small')).models, ['large', 'small']);
  assert.equal((await check('missing')).ok, false);
  const empty = provider({ '/models': '{"models":[]}' });
  assert.equal((await empty.adapter.test({})).ok, false);
});

/* ================= Files ================= */

test('the site does not load the templates, and the README lists each one', () => {
  assert.doesNotMatch(read('index.html'), /templates\//);
  const readme = read('templates/README.md');
  const files = fs.readdirSync(path.join(root, 'templates')).filter(name => name.endsWith('.js'));
  assert.deepEqual(files.sort(), ['lab3d.js', 'lesson.js', 'module.js', 'provider-adapter.js', 'topic.js', 'widget.js']);
  files.forEach(name => assert.ok(readme.includes(`\`${name}\``), `templates/README.md names ${name}`));
});

test('the contributor documents name files that exist', () => {
  for (const doc of ['docs/contributor-blueprint.md', 'docs/agent-playbook.md', 'templates/README.md', 'CONTRIBUTING.md', 'README.md', 'DEPENDENCIES.md']) {
    const text = read(doc);
    const base = path.dirname(path.join(root, doc));
    for (const [, target] of text.matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)[^)]*\)/g)) assert.ok(fs.existsSync(path.join(base, target)), `${doc} links to ${target}`);
    /* A path in code marks, without a placeholder, a pattern, or arguments. tmp/ holds local files. */
    for (const [, target] of text.matchAll(/`((?:js|css|docs|tests|tools|templates|dev|vendor|assets|\.github)\/[\w./-]+\.\w+)`/g)) {
      if (!/new_topic|_mine|example/.test(target)) assert.ok(fs.existsSync(path.join(root, target)), `${doc} names ${target}`);
    }
  }
});
