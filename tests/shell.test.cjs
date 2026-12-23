const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function loadGlobal(file, name) {
  const window = {};
  vm.runInContext(read(file), vm.createContext({ window }));
  return window[name];
}

/* A browser small enough to follow: one address, one history list, and elements that hold markup. */
function loadShell({ hash = '', globals = {}, runner = true } = {}) {
  const elements = new Map();
  const listeners = {};
  const calls = [];
  const makeElement = () => {
    const classes = new Set();
    return {
      innerHTML: '', textContent: '', dataset: {}, children: [], hidden: false, attributes: {}, isConnected: true,
      style: { setProperty() {} }, focus() {}, remove() {}, addEventListener() {},
      setAttribute(name, value) { this.attributes[name] = String(value); }, removeAttribute(name) { delete this.attributes[name]; },
      appendChild(child) { this.children.push(child); return child; }, querySelector() { return null; }, querySelectorAll() { return []; },
      classList: { add: n => classes.add(n), remove: n => classes.delete(n), contains: n => classes.has(n), toggle: (n, on) => (on ? classes.add(n) : classes.delete(n)) }
    };
  };
  const element = id => {
    if (!elements.has(id)) elements.set(id, makeElement());
    return elements.get(id);
  };
  const entries = [{ hash, state: null }];
  let at = 0;
  const location = { get hash() { return entries[at].hash; }, set hash(v) { entries.splice(at + 1, Infinity, { hash: v, state: null }); at++; } };
  const history = {
    get state() { return entries[at].state; },
    pushState(state, title, url) { entries.splice(at + 1, Infinity, { hash: url, state }); at++; },
    replaceState(state, title, url) { entries[at] = { hash: url || entries[at].hash, state }; }
  };
  const window = { location, history, scrollY: 0, addEventListener(type, fn) { listeners[type] = fn; }, removeEventListener(type) { delete listeners[type]; } };
  if (runner) window.LessonRunner = { open(options) { calls.push(['open', options]); return true; }, close() { calls.push(['close']); }, getStatus: () => ({ started: false, completed: false, card: 0, total: 0, percent: 0 }) };
  const store = { math_projekt_profile: '{"seen":true}' };
  const document = {
    title: '', documentElement: { dataset: {}, style: {} }, head: makeElement(), body: makeElement(),
    getElementById: element, createElement: makeElement, querySelectorAll: () => [], addEventListener() {}
  };
  const context = vm.createContext({
    window, document, LessonRunner: window.LessonRunner,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    Viz: { redrawAll() {}, destroyAll() {} }, setTimeout() {}, clearTimeout() {}, katex: { renderToString: text => text }, ...globals
  });
  vm.runInContext(read('js/problem_engine.js'), context);
  vm.runInContext(`${read('js/game_state.js')}\nGameState.init();`, context);
  const source = read('js/engine.js').replace(/    init,\r?\n    navigateTo,/,
    '    __test: { startRouter, mountGraph, collectModules, MODULE_CATEGORIES, setModules(list) { modules = list; } },\n    init,\n    navigateTo,');
  vm.runInContext(source, context);
  const engine = vm.runInContext('MathEngine', context);
  engine.__test.setModules([
    { id: 'm1', title: 'First Course', order: 1, topics: [{ id: 't1', title: 'Topic One', exercises: [] }, { id: 't2', title: 'Topic Two', exercises: [] }] },
    { id: 'm2', title: 'Second Course', order: 2, topics: [{ id: 't1', title: 'Other Topic', exercises: [] }] }
  ]);
  return {
    engine, element, calls, document, store, seams: engine.__test, content: () => element('content-inner').innerHTML,
    hashes: () => entries.map(e => e.hash), hash: () => entries[at].hash,
    say: event => listeners.message && listeners.message(event),
    go(step) { at += step; listeners.hashchange(); }, visit(h) { location.hash = h; listeners.hashchange(); }
  };
}

test('a lesson address opens the card runner in focus chrome with its container and topic', () => {
  const shell = loadShell({ hash: '#/learn/m1/t2' });
  shell.seams.startRouter();
  const [, options] = shell.calls.find(([name]) => name === 'open');
  assert.equal(options.moduleId, 'm1');
  assert.equal(options.topicId, 't2');
  assert.equal(options.topic.title, 'Topic Two');
  assert.equal(options.mod.title, 'First Course');
  assert.equal(options.container, shell.element('content-inner'));
  assert.equal(shell.document.documentElement.dataset.chrome, 'focus');
  assert.equal(shell.document.title, 'Topic Two | Math Projekt');
});

test('views add history entries, and Back and Forward return to them', () => {
  const shell = loadShell();
  shell.seams.startRouter();
  shell.engine.showCourse('m1');
  assert.match(shell.content(), /First Course/);
  shell.engine.openReference('m1', 't1');
  assert.deepEqual(shell.hashes().slice(1), ['#/course/m1', '#/reference/m1/t1']);
  assert.equal(shell.document.documentElement.dataset.chrome, 'full');
  shell.go(-1);
  assert.equal(shell.document.title, 'First Course | Math Projekt');
  shell.go(1);
  assert.equal(shell.document.title, 'Topic One | Math Projekt');
  assert.equal(shell.hashes().length, 3, 'moving through history must not add entries');
});

test('leaving a lesson closes the runner', () => {
  const shell = loadShell({ hash: '#/learn/m1/t1' });
  shell.seams.startRouter();
  shell.calls.length = 0;
  shell.visit('#/course/m2');
  assert.deepEqual(shell.calls.map(([name]) => name), ['close']);
  assert.equal(shell.document.documentElement.dataset.chrome, 'full');
});

test('a topic that does not exist opens its course, and an unknown address opens Home', () => {
  const shell = loadShell({ hash: '#/learn/m1/missing' });
  shell.seams.startRouter();
  assert.equal(shell.hash(), '#/course/m1');
  shell.visit('#/nowhere/at/all');
  assert.equal(shell.hash(), '#/');
  assert.match(shell.content(), /id="continue-title"/);
  /* Anchors inside a page belong to the page. */
  shell.visit('#section-3');
  assert.equal(shell.hash(), '#section-3');
});

test('without the card runner a lesson address still renders the long page', () => {
  const shell = loadShell({ hash: '#/learn/m1/t1', runner: false });
  shell.seams.startRouter();
  assert.match(shell.content(), /Topic One/);
  assert.equal(shell.document.documentElement.dataset.chrome, 'full');
  assert.doesNotMatch(shell.content(), /Open the lesson/, 'there is no lesson to offer');
});

test('the course map leaves every topic open and names each state in text', () => {
  const shell = loadShell();
  shell.store.math_hero_progress = JSON.stringify({ 'm1::t1': { completed: true } });
  shell.seams.startRouter();
  shell.engine.showCourse('m1');
  const html = shell.content();
  assert.equal((html.match(/class="stop-button"/g) || []).length, 2);
  assert.doesNotMatch(html, /disabled/);
  assert.match(html, /You are here/);
});

test('the graph service loads on demand, in a sandboxed frame that cannot read this page', async () => {
  assert.doesNotMatch(read('index.html'), /<script[^>]+desmos/i, 'the graph service must not load with the page');
  const shell = loadShell();
  shell.seams.startRouter();
  assert.equal(shell.document.head.children.length, 0, 'Home must not contact the graph service');
  const place = shell.document.createElement('div');
  const start = () => shell.seams.mountGraph(place, 'graph-1', [{ latex: 'y = x' }, { latex: '</script><b>' }], { bounds: { left: -2, right: 2 } }, 'Lines');
  const first = start();
  const [frame] = place.children;
  assert.equal(frame.attributes.sandbox, 'allow-scripts', 'allow-same-origin would hand over storage, where a tutor key may be');
  assert.match(frame.srcdoc, /<script src="https:\/\/www\.desmos\.com\//);
  assert.doesNotMatch(frame.srcdoc, /<\/script><b>/, 'an expression cannot end the setup script');
  assert.match(frame.title, /Lines/);
  assert.equal(shell.document.head.children.length, 0, 'the script never joins this page');
  const page = frame.contentWindow = { postMessage() {} };
  shell.say({ source: {}, data: { graph: 'ready' } });
  shell.say({ source: page, data: { graph: 'failed' } });
  assert.equal(await first, false, 'only the frame itself can report');
  const second = start();
  assert.equal(place.children.length, 2, 'a failure allows another try');
  const sent = [];
  place.children[1].contentWindow = { postMessage: data => sent.push(data) };
  shell.say({ source: place.children[1].contentWindow, data: { graph: 'ready' } });
  assert.equal(await second, true);
  assert.equal(sent.length, 1, 'a graph that finishes loading takes the current theme');
  assert.equal(sent[0].dark, false);
});

test('every course has its own illustration, and an unknown course gets a usable one', () => {
  const IsoArt = loadGlobal('js/ui/iso_art.js', 'IsoArt');
  const listed = Array.from(loadShell().seams.MODULE_CATEGORIES).flatMap(category => Array.from(category.moduleIds));
  const drawn = new Set(IsoArt.ids.modules);
  assert.deepEqual(listed.filter(id => !drawn.has(id)), []);
  const pictures = listed.map(id => IsoArt.module(id, { size: 200 }));
  assert.equal(new Set(pictures).size, listed.length, 'two courses share a picture');
  for (const svg of [...pictures, IsoArt.module('not-a-course'), ...IsoArt.ids.categories.map(id => IsoArt.category(id)), ...IsoArt.ids.badges.map(id => IsoArt.badge(id))]) {
    assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  }
  listed.forEach(id => assert.ok(IsoArt.alt(id).length > 10, `${id} needs a text description`));
});

test('the mark is the cube seen along its diagonal: the outline is a regular hexagon', () => {
  const Brand = loadGlobal('js/ui/brand.js', 'Brand');
  const { left, right } = Brand.markShapes(Brand.ISO.yaw, Brand.ISO.pitch, 0);
  const center = left.find(p => right.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9 && Math.hypot(...p) < 1e-6));
  assert.ok(center, 'the near corner projects onto the center');
  const outline = [...left, ...right].filter(p => Math.hypot(...p) > 1e-6);
  const radii = outline.map(p => Math.hypot(...p));
  assert.ok(Math.max(...radii) - Math.min(...radii) < 1e-9, 'every outer corner is one side length from the center');
  assert.match(Brand.mark({ size: 40, mono: true }), /mark-mono/);
  for (const pose of ['idle', 'thinking', 'correct', 'retry', 'celebrate', 'sleep']) {
    assert.ok(Brand.poses.includes(pose));
    assert.doesNotMatch(Brand.lidSvg(pose), /NaN|undefined/);
  }
});

test('shell styles and drawings take every color from the tokens', () => {
  for (const file of ['js/ui/brand.js', 'js/ui/iso_art.js', 'css/base.css', 'css/shell.css', 'css/home.css']) {
    const literal = read(file).replace(/\/\*[\s\S]*?\*\//g, '').match(/#[0-9a-f]{3,8}\b(?!['"]?\s*[.{:>])|\b(?:rgba?|hsla?)\(/gi);
    assert.equal(literal, null, `${file} holds a color literal`);
  }
});
