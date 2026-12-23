const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
function load(...extra) {
  const log = [];
  const quiet = { log() {}, warn: (...a) => log.push(a.join(' ')), error: (...a) => log.push(a.join(' ')) };
  const context = { console: quiet, Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', ...extra]
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { log });
}
const base = extra => Object.assign({ id: 'test.sample', title: 'Sample', describe: s => `a is ${s.a}`, params: { a: { default: 1, min: 0, max: 10 } }, build(fig) { fig.point(s => [s.a / 3, 0]); } }, extra);
const find = (node, test_) => [].concat(...node.children.map(c => (test_(c) ? [c] : []).concat(find(c, test_))));

test('goals follow the contract', () => {
  const { MathWidgets: W } = load();
  const s = { k: 5, t: 'x', on: true };
  assert.equal(W.goalMet({ state: 'k', near: 5.4, tolerance: 0.5 }, s), true);
  assert.equal(W.goalMet({ state: 'k', near: 5.6, tolerance: 0.5 }, s), false);
  assert.equal(W.goalMet({ state: 'k', between: [5, 6] }, s), true);
  assert.equal(W.goalMet({ state: 't', is: 'x' }, s), true);
  assert.equal(W.goalMet({ state: 't', near: 5 }, s), false);
  assert.equal(W.goalMet({ state: 'missing', is: undefined }, s), false);
  assert.equal(W.goalMet({ all: [{ state: 'on', is: true }, { any: [{ state: 'k', is: 1 }, { state: 'k', is: 5 }] }] }, s), true);
  assert.equal(W.goalMet({ all: [] }, s), false);
  const named = { odd: { check: q => q.k % 2 === 1 }, data: { goal: { state: 'k', is: 5 } } };
  assert.equal(W.goalMet({ named: 'odd' }, s, named), true);
  assert.equal(W.goalMet({ named: 'data' }, s, named), true);
  assert.equal(W.goalMet({ named: 'none' }, s, named), false);
});

test('registration reports every problem and never throws', () => {
  const { MathWidgets: W, log } = load();
  assert.equal(W.register(base()), true);
  assert.equal(W.register(base()), false);
  assert.match(W.errors[0].issues[0], /already registered/);
  const issues = W.validate({ id: 'Bad Id', params: { a: { default: 9, max: 3 } }, view: { x: [1, 0], y: [0, 1] }, controls: [{ type: 'dial' }, { type: 'slider', key: 'z', label: 'Z' }], goals: { g: {} } }).join('\n');
  [/id must/, /title/, /build/, /describe/, /above its max/, /view needs/, /unknown type/, /unknown param "z"/, /needs a prompt/, /needs check or goal/].forEach(re => assert.match(issues, re));
  assert.equal(W.register(null), false);
  assert.ok(log.length >= 2);
});

test('unknown ids, throwing builds, and throwing primitives show a placeholder', () => {
  const { MathWidgets: W, log, MathFig } = load();
  const parent = new MathFig.dom.HeadlessNode('div');
  W.register(base({ id: 'test.throws', build() { throw new Error('boom'); } }));
  W.register(base({ id: 'test.late', build(fig) { fig.point(() => { throw new Error('late'); }); } }));
  ['test.none', 'test.throws', 'test.late'].forEach(id => {
    const handle = W.mount(parent, id);
    assert.equal(handle.missing, true, id);
    assert.equal(parent.children.length, 1);
    assert.ok(parent.children[0].classList.contains('mf-missing'));
    handle.setState({ a: 1 });
    handle.celebrate();
    handle.destroy();
    assert.equal(parent.children.length, 0);
  });
  assert.equal(log.length, 3);
});

test('a goal fires once per entry, after a dwell or on release', () => {
  const { MathWidgets: W, MotionKit } = load();
  let fired = 0;
  const handle = W.mount(null, base(), { goal: { state: 'a', between: [4, 6] }, onGoal: () => { fired += 1; } });
  const clock = MotionKit.testClock;
  handle.setState({ a: 5 }, { animate: false });
  clock.advance(120);
  assert.equal(fired, 0, 'waits for the dwell');
  clock.advance(250);
  assert.equal(fired, 1);
  handle.setState({ a: 5.5 }, { animate: false });
  clock.advance(600);
  assert.equal(fired, 1, 'moving inside the region does not repeat it');
  handle.setState({ a: 9 }, { animate: false });
  clock.advance(50);
  handle.setState({ a: 5 }, { animate: false });
  clock.advance(20);
  handle.fig.release('learner');
  assert.equal(fired, 2, 'release fires at once');
  handle.setState({ a: 0 }, { animate: false });
  clock.advance(50);
  handle.setState({ a: 5 }, { animate: false });
  clock.advance(100);
  handle.setState({ a: 9 }, { animate: false });
  clock.advance(500);
  assert.equal(fired, 2, 'passing through quickly does not count');
  handle.destroy();
});

test('controls, locking, and play drive the state', () => {
  const { MathWidgets: W, MotionKit } = load();
  const def = base({ controls: [{ type: 'stepper', key: 'a', label: 'A' }, { type: 'play', key: 'a', label: 'Play', from: 0, to: 10, duration: 1000 }] });
  const handle = W.mount(null, def, {});
  const [less, more] = find(handle.el, n => n.classList.contains('mf-square'));
  more.click();
  more.click();
  less.click();
  assert.equal(handle.getState().a, 2);
  handle.lock();
  more.click();
  assert.equal(handle.getState().a, 2);
  handle.lock(false);
  const play = find(handle.el, n => n.classList.contains('mf-play'))[0];
  play.click();
  MotionKit.testClock.advance(400);
  const mid = handle.getState().a;
  assert.ok(mid > 5 && mid < 7, String(mid));
  MotionKit.testClock.advance(1000);
  assert.equal(handle.getState().a, 10);
  assert.equal(play.getAttribute('aria-pressed'), 'false');
  const none = W.mount(null, def, { controls: [], readout: false });
  assert.equal(find(none.el, n => n.classList.contains('mf-ctl')).length, 0);
  W.destroyAll();
  assert.equal(W.handles().length, 0);
  assert.equal(MotionKit.testClock.pending(), 0, 'nothing keeps running');
});

test('knobs answer the pointer and the keyboard', () => {
  const { MathWidgets: W } = load();
  const def = base({ view: { x: [0, 10], y: [-3, 3] }, build(fig) { fig.handle({ x: 'a', y: 0, axis: 'x', snap: 0.5, name: 'A' }); } });
  const handle = W.mount(null, def, {});
  const knob = find(handle.el, n => n.classList.contains('mf-knob'))[0];
  const [x, y] = handle.fig.px([1, 0]);
  knob.dispatch('pointerdown', { button: 0, pointerId: 1, clientX: x, clientY: y });
  knob.dispatch('pointermove', { pointerId: 1, clientX: handle.fig.px([4.1, 0])[0], clientY: y + 40 });
  assert.equal(handle.getState().a, 4);
  knob.dispatch('pointerup', { pointerId: 1 });
  knob.dispatch('pointermove', { pointerId: 1, clientX: x, clientY: y });
  assert.equal(handle.getState().a, 4, 'released knobs ignore the pointer');
  knob.dispatch('keydown', { key: 'ArrowLeft' });
  assert.equal(handle.getState().a, 3.5);
  knob.dispatch('keydown', { key: 'ArrowRight', shiftKey: true });
  assert.equal(handle.getState().a, 8.5);
  assert.equal(knob.getAttribute('role'), 'slider');
});

test('3D definitions go to Lab3D, and to their fallback without it', () => {
  const context = load();
  const W = context.MathWidgets;
  const lab = base({ id: 'lab.sample', kind: '3d', fallback(fig) { fig.circle([0, 0], 1); } });
  W.register(lab);
  assert.equal(W.mount(null, 'lab.sample').missing, undefined);
  context.Lab3D = { mount: (container, def, options) => ({ el: null, def, options, destroy() { this.gone = true; } }) };
  const handle = W.mount(null, 'lab.sample', { params: { a: 2 } });
  assert.equal(handle.def, lab);
  W.destroyAll();
  assert.equal(handle.gone, true);
});

test('reference widgets register, mount clean, and state true mathematics', () => {
  const { MathWidgets: W, log } = load('js/widgets/reasoning.js');
  assert.deepEqual(JSON.parse(JSON.stringify(W.errors)), []);
  assert.equal(W.list({ tag: 'reasoning' }).length, 6);
  W.list().forEach(def => [340, 700].forEach(width => {
    const handle = W.mount(null, def.id, { width });
    assert.ok(!handle.missing, def.id);
    assert.deepEqual(JSON.parse(JSON.stringify(handle.audit())), [], `${def.id} at ${width}`);
    handle.destroy();
  }));
  assert.deepEqual(log, []);
  const state = (id, params) => W.mount(null, id, { params }).getState();
  for (let n = 1; n <= 8; n++) {
    let sum = 0;
    for (let k = 0; k < n; k++) sum += 2 * k + 1;
    assert.equal(state('reasoning.sum-of-odds', { n }).sum, sum);
  }
  assert.equal(state('reasoning.triangular-pairing', { n: 7 }).total, 28);
  const joined = ask => W.get('reasoning.triangular-pairing').describe(state('reasoning.triangular-pairing', { n: 6, join: 1, ask }));
  assert.match(joined(false), /6 high and 7 wide/);
  assert.doesNotMatch(joined(true), /7/);
  [[true, true], [true, false], [false, true], [false, false]].forEach(([p, q]) => assert.equal(state('reasoning.implication-switch', { p, q }).lamp, !(p && !q)));
  const pyth = state('reasoning.pythagoras-dissection', { a: 4 });
  assert.ok(Math.abs(pyth.cc - Math.hypot(4, 6) ** 2) < 1e-9);
  assert.equal(state('reasoning.visual-proof-difference-squares', { b: 5 }).area, 24);
  assert.equal(state('reasoning.set-regions', { mask: 0b1110 }).name, 'A \\cup B');
  assert.equal(state('reasoning.set-regions', { mask: 0b0001 }).name, '(A \\cup B)^c');
});
