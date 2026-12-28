const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = { console, Promise };
context.window = context;
vm.createContext(context);
['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/logic.js']
  .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
context.MotionKit.setReduced(true);
const { MathWidgets } = context;

const plain = value => JSON.parse(JSON.stringify(value));
const range = n => Array.from({ length: n }, (_, i) => i);
const def = id => MathWidgets.get(id);
const full = (id, patch) => { const s = Object.assign(MathWidgets.defaults(def(id)), patch); return Object.assign({}, def(id).derive(s), s); };
const met = (id, name, patch) => !!def(id).goals[name].check(full(id, patch));

/* States a learner can reach, found without the stored solutions. */
const SOLUTIONS = {
  'logic.truth-table': { column: { known: 15, truth: 0b1101 }, equivalent: { g: 'contra' }, split: { g: 'converse', row: 2 } },
  'logic.quantifiers': { vacuous: { n: 0 }, counterexample: { on: 0b0111 }, swap: { mode: 'two', cells: [1, 2, 4] }, shared: { mode: 'two', cells: [3, 2, 6] } },
  'logic.relation-grid': {
    reflexive: { rel: [0b0011, 0b0110, 0b0100, 0b1000, 0] }, 'two-classes': { rel: [0b0101, 0b1010, 0b0101, 0b1010, 0] },
    'not-transitive': { rel: [0b0011, 0b0111, 0b1110, 0b1100, 0] }, 'not-reflexive': { rel: [0b0011, 0b0011, 0, 0, 0] }
  }
};
const IDS = Object.keys(SOLUTIONS);

test('logic.js registers three valid widgets', () => {
  assert.deepEqual(plain(MathWidgets.errors), []);
  assert.deepEqual(plain(MathWidgets.list().map(d => d.id)), IDS);
  IDS.forEach(id => {
    assert.deepEqual(plain(MathWidgets.validate(def(id))), []);
    Object.entries(def(id).params).forEach(([key, p]) => {
      if (p.options) assert.ok(p.options.includes(p.default), `${id}.${key}`);
      if (Array.isArray(p.default)) assert.ok(p.discrete, `${id}.${key} must not interpolate`);
    });
  });
});

test('every goal starts open and can be reached', () => {
  IDS.forEach(id => {
    assert.deepEqual(Object.keys(def(id).goals), Object.keys(SOLUTIONS[id]));
    Object.entries(SOLUTIONS[id]).forEach(([name, patch]) => {
      assert.equal(met(id, name, {}), false, `${id}.${name} is met by the defaults`);
      assert.ok(met(id, name, patch), `${id}.${name}`);
    });
  });
});

test('"Show me" works from any starting formula, domain size, and grid size', () => {
  const solve = (id, name, start) => {
    const { solution } = def(id).goals[name];
    const patch = typeof solution === 'function' ? solution(full(id, start)) : solution;
    assert.ok(met(id, name, Object.assign({}, start, patch)), `${id}.${name} from ${JSON.stringify(start)}`);
  };
  def('logic.truth-table').params.f.options.forEach(f => ['none', 'converse', 'contra'].forEach(g => Object.keys(SOLUTIONS['logic.truth-table']).forEach(name => solve('logic.truth-table', name, { f, g }))));
  range(7).forEach(n => Object.keys(SOLUTIONS['logic.quantifiers']).forEach(name => solve('logic.quantifiers', name, { n, on: 0 })));
  [2, 3, 4, 5].forEach(n => Object.keys(SOLUTIONS['logic.relation-grid']).forEach(name => solve('logic.relation-grid', name, { n, rel: [0, 0, 0, 0, 0] })));
});

test('every widget survives any state, at two widths, with readable text', () => {
  const log = [];
  context.console = Object.assign({}, console, { error: (...all) => log.push(all.join(' ')), warn: (...all) => log.push(all.join(' ')) });
  let seed = 11;
  const next = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
  IDS.forEach(id => [340, 700].forEach(width => {
    const widget = MathWidgets.mount(null, id, { width });
    assert.ok(!widget.missing, `${id} does not build`);
    range(60).forEach(() => {
      const patch = {};
      Object.entries(def(id).params).forEach(([key, p]) => {
        patch[key] = p.options ? p.options[next(p.options.length)] : typeof p.default === 'boolean' ? next(2) === 1
          : Array.isArray(p.default) ? p.default.map(() => next(32)) : p.min + next(p.max - p.min + 1);
      });
      widget.setState(patch, { animate: false });
      const s = full(id, patch);
      [def(id).describe(s)].concat((def(id).readout || []).filter(r => r.show(s)).map(r => String(r.value(s))))
        .forEach(text => assert.doesNotMatch(text, /NaN|undefined|Infinity|null|\[object/, `${id} ${JSON.stringify(patch)}: ${text}`));
    });
    widget.destroy();
  }));
  context.console = console;
  assert.deepEqual(log, []);
});

test('truth table: columns match a direct computation, and the known laws hold', () => {
  const cases = [[true, true], [true, false], [false, true], [false, false]];
  const mask = rule => cases.reduce((m, [p, q], i) => m | (rule(p, q) ? 1 << i : 0), 0);
  const col = f => full('logic.truth-table', { f }).fColumn;
  assert.equal(col('and'), mask((p, q) => p && q));
  assert.equal(col('or'), mask((p, q) => p || q));
  assert.equal(col('xor'), mask((p, q) => p !== q));
  assert.equal(col('if'), mask((p, q) => (p ? q : true)));
  assert.equal(col('iff'), mask((p, q) => p === q));
  const same = (f, g) => full('logic.truth-table', { f, g }).same;
  [['if', 'contra'], ['if', 'not-p-or-q'], ['converse', 'inverse'], ['not-if', 'p-and-not-q'], ['not-and', 'or-nots'], ['not-or', 'and-nots']]
    .forEach(([f, g]) => assert.ok(same(f, g), `${f} and ${g}`));
  [['if', 'converse'], ['if', 'inverse'], ['not-if', 'if-not'], ['not-if', 'inverse'], ['not-and', 'and-nots'], ['or', 'xor']]
    .forEach(([f, g]) => assert.ok(!same(f, g), `${f} and ${g}`));
  assert.deepEqual(plain(full('logic.truth-table', { f: 'if', g: 'converse' }).differ), [1, 2]);
});

test('quantifiers: each sentence and its denial always have opposite values', () => {
  range(7).forEach(n => range(64).forEach(on => {
    const s = full('logic.quantifiers', { n, on });
    const lamps = range(n).map(i => !!(on & (1 << i)));
    assert.equal(s.everyOn, lamps.every(Boolean));
    assert.equal(s.someOn, lamps.some(Boolean));
    assert.equal(s.someOff, !s.everyOn);
    assert.equal(s.everyOff, !s.someOn);
  }));
});

test('quantifiers: one key for all locks gives every lock a key, and the converse fails', () => {
  let split = 0;
  range(8).forEach(a => range(8).forEach(b => range(8).forEach(c => {
    const s = full('logic.quantifiers', { mode: 'two', cells: [a, b, c] });
    const opens = (i, j) => !!([a, b, c][i] & (1 << j));
    assert.equal(s.everyLock, range(3).every(i => range(3).some(j => opens(i, j))));
    assert.equal(s.oneKey, range(3).some(j => range(3).every(i => opens(i, j))));
    if (s.oneKey) assert.ok(s.everyLock);
    if (s.everyLock && !s.oneKey) split++;
  })));
  assert.ok(split > 0);
});

test('relation grid: properties, gaps, and classes agree with the definitions on all 512 relations of three elements', () => {
  let equivalences = 0;
  range(512).forEach(code => {
    const rel = [code & 7, (code >> 3) & 7, code >> 6, 0, 0];
    const on = (a, b) => !!(rel[a] & (1 << b));
    const all = range(3);
    const s = full('logic.relation-grid', { n: 3, rel });
    assert.equal(s.reflexive, all.every(a => on(a, a)));
    assert.equal(s.symmetric, all.every(a => all.every(b => !on(a, b) || on(b, a))));
    assert.equal(s.transitive, all.every(a => all.every(b => all.every(c => !(on(a, b) && on(b, c)) || on(a, c)))));
    Object.values(s.gaps).filter(Boolean).forEach(gap => {
      gap.given.forEach(([a, b]) => assert.ok(on(a, b)));
      assert.ok(!on(...gap.missing));
    });
    assert.deepEqual(plain(s.slots.slice(0, 3)).sort(), [0, 1, 2]);
    if (s.equivalence) {
      equivalences++;
      all.forEach(a => all.forEach(b => assert.equal(on(a, b), s.classOf[a] === s.classOf[b])));
      assert.equal(s.classes, new Set(s.classOf.slice(0, 3)).size);
    }
  });
  assert.equal(equivalences, 5, 'three elements have five partitions');
});
