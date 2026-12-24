const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { katexRenderer, checkText } = require('../tools/check_content.cjs');

const root = path.resolve(__dirname, '..');
const MODULES = [
  'foundations', 'mathematical-meaning', 'beginning-algebra', 'geometry',
  'intermediate-algebra', 'algebra-advanced', 'precalculus', 'trigonometry',
  'calculus-1', 'calculus1', 'calculus-2', 'calculus2', 'calculus-3', 'calculus3',
  'probability-statistics', 'statistics-2', 'landau-math', 'landau-math-methods'
];

// Loads the base glossary and then the extras. `offered` records what the extras asked to add.
function load() {
  const window = {};
  const context = vm.createContext({ window });
  const run = file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
  run('js/glossary.js');
  const glossary = window.MathGlossary;
  const before = Object.values(glossary.DATA).reduce((sum, list) => sum + list.length, 0);
  const offered = [];
  const extend = glossary.extend;
  glossary.extend = (moduleId, entries) => {
    offered.push({ moduleId, entries });
    return extend(moduleId, entries);
  };
  run('js/glossary_extra.js');
  glossary.extend = extend;
  return { glossary, offered, before };
}

const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

test('every offered entry is appended with all of its aliases', () => {
  const { glossary, offered, before } = load();
  let total = 0;
  for (const { moduleId, entries } of offered) {
    total += entries.length;
    for (const entry of entries) {
      const found = glossary.findEntry(`${moduleId}::${slug(entry.term)}`);
      assert.ok(found, `${moduleId}: "${entry.term}" was rejected`);
      assert.equal(found.plain, entry.plain, `${moduleId}: "${entry.term}" collides with an existing entry`);
      assert.deepEqual([...found.aliases], [...entry.aliases], `${moduleId}: "${entry.term}" lost a duplicate alias`);
    }
  }
  const after = Object.values(glossary.DATA).reduce((sum, list) => sum + list.length, 0);
  assert.equal(after, before + total);
});

test('mathematics modules hold 24 to 60 entries, about six of them notation', () => {
  const { glossary } = load();
  for (const moduleId of MODULES) {
    const list = glossary.getForModule(moduleId);
    assert.ok(list.length >= 24 && list.length <= 60, `${moduleId} has ${list.length} entries`);
    const notation = list.filter(entry => entry.symbol && entry.say).length;
    assert.ok(notation >= 6 && notation <= 9, `${moduleId} has ${notation} notation entries`);
  }
});

test('entries are complete, uniquely keyed, and use valid TeX', () => {
  const { glossary, offered } = load();
  const katex = katexRenderer();
  const errors = [];
  for (const moduleId of [...MODULES, 'linear-algebra']) {
    const keys = glossary.getForModule(moduleId).map(entry => slug(entry.term));
    assert.equal(new Set(keys).size, keys.length, `${moduleId} repeats a key`);
    for (const entry of glossary.getForModule(moduleId)) {
      const where = `${moduleId}::${entry.term}`;
      for (const field of ['term', 'plain', 'example', 'contrast']) {
        assert.ok(entry[field] && entry[field].trim(), `${where} lacks ${field}`);
      }
    }
  }
  for (const { moduleId, entries } of offered) {
    for (const entry of entries) {
      const where = `${moduleId}::${entry.term}`;
      for (const field of ['term', 'plain', 'formal', 'example', 'contrast', 'say']) {
        if (entry[field] !== undefined) checkText(entry[field], `${where}.${field}`, katex, errors);
      }
      for (const alias of entry.aliases) checkText(alias, `${where}.alias`, katex, errors);
      if (entry.symbol !== undefined) checkText(`$${entry.symbol}$`, `${where}.symbol`, katex, errors);
    }
  }
  assert.deepEqual(errors, []);
});

test('extend rejects invalid, duplicate, and unknown-module input', () => {
  const { glossary } = load();
  const size = glossary.DATA.foundations.length;
  assert.equal(glossary.extend('no-such-module', [{ term: 'A', plain: 'B' }]), 0);
  assert.equal(glossary.extend('constructor', [{ term: 'A', plain: 'B' }]), 0);
  assert.equal(glossary.extend('foundations', null), 0);
  assert.equal(glossary.extend('foundations', [
    null,
    { term: 'No plain sentence' },
    { term: 'Commutative', plain: 'Duplicate term.' },
    { term: 'gcd', plain: 'Duplicate of an alias.' },
    { term: 'Bad aliases', plain: 'x', aliases: 'text' },
    { term: 'Bad symbol', plain: 'x', symbol: 3 }
  ]), 0);
  assert.equal(glossary.extend('foundations', [{ term: 'Fresh Term', plain: 'New.', aliases: ['gcd', 'fresh alias'] }]), 1);
  assert.equal(glossary.DATA.foundations.length, size + 1);
  assert.deepEqual([...glossary.findEntry('foundations::fresh-term').aliases], ['fresh alias']);
});

test('symbol and say are cloned, searchable, and rendered', () => {
  const { glossary } = load();
  const entry = glossary.findEntry('calculus1::sigma-notation');
  assert.ok(entry.symbol.includes('\\sum') && entry.say);
  assert.ok(glossary.search(entry.say, 'calculus1').some(hit => hit.term === 'Sigma notation'));
  assert.ok(glossary.search('\\sum', 'calculus1').some(hit => hit.term === 'Sigma notation'));
  const html = glossary.renderModuleGlossary('calculus1', 'Calculus');
  assert.match(html, /class="glossary-formal glossary-notation"><strong>Notation:<\/strong> \$\\sum/);
  assert.match(html, /\(read: the sum of a sub i/);
});

test('linear algebra has 30 to 40 complete terms', () => {
  const { glossary } = load();
  const list = glossary.getForModule('linear-algebra');
  assert.ok(list.length >= 30 && list.length <= 40, `linear-algebra has ${list.length} entries`);
  for (const entry of list) {
    assert.ok(entry.formal && entry.example && entry.contrast, `${entry.term} is incomplete`);
  }
});

test('every newer topic has at least two terms that exist', () => {
  const { glossary } = load();
  const topics = [];
  const record = (moduleId, topic) => topics.push(`${moduleId}::${topic.id}`);
  const window = {
    DeepenContent: {
      addTopic: record,
      addModule: module => module.topics.forEach(topic => record(module.id, topic))
    }
  };
  const context = vm.createContext({ window });
  const files = fs.readdirSync(path.join(root, 'js/modules'))
    .filter(name => /^new_.*\.js$/.test(name) || name === 'm_linear_algebra.js' || name === 'm_python.js');
  for (const name of files) {
    vm.runInContext(fs.readFileSync(path.join(root, 'js/modules', name), 'utf8'), context, { filename: name });
  }
  assert.ok(topics.length >= 42, `found ${topics.length} topics`);
  assert.deepEqual(Object.keys(glossary.TOPIC_TERMS).sort(), [...topics].sort());
  for (const [topic, keys] of Object.entries(glossary.TOPIC_TERMS)) {
    assert.ok(new Set(keys).size >= 2, `${topic} has fewer than two terms`);
    for (const key of keys) assert.ok(glossary.findEntry(key), `${topic}: no term ${key}`);
  }
});

test('names shared by two meanings have distinct titles and still resolve', () => {
  const { glossary } = load();
  for (const name of ['isotropic', 'covariant']) {
    const hits = glossary.getAllEntries().filter(entry => entry.aliases.includes(name));
    assert.equal(hits.length, 2, name);
    assert.equal(new Set(hits.map(entry => entry.term)).size, 2, name);
    assert.ok(glossary.findEntry(name), name);
  }
});

test('find words are searchable and resolve after terms and aliases', () => {
  const { glossary } = load();
  const hit = glossary.findEntry('rate of change of a line');
  assert.equal(hit.term, 'Slope');
  assert.deepEqual([...hit.find], ['rate of change of a line']);
  assert.ok(glossary.search('rate of change of a line', 'beginning-algebra').some(entry => entry.term === 'Slope'));
  // A term or alias anywhere wins over a find word, even in the preferred module.
  assert.equal(glossary.findEntry('standard deviation', 'probability-statistics').term, 'Standard Deviation');
  assert.equal(glossary.findEntry('eigenvector', 'algebra-advanced').term, 'Eigenvector');
  // Extra entries keep their find words too.
  assert.ok(glossary.findEntry('calculus-3::dot-product').find.includes('inner product'));
  assert.equal(glossary.extend('foundations', [{ term: 'Bad find', plain: 'x', find: 'text' }]), 0);
});

test('find words are neither linked in prose nor shown', () => {
  const { glossary } = load();
  const html = glossary.renderModuleGlossary('beginning-algebra', 'Algebra')
    + glossary.renderGlossaryPage([], { moduleId: 'beginning-algebra' });
  assert.equal(html.includes('rate of change of a line'), false);
  const source = fs.readFileSync(path.join(root, 'js/glossary.js'), 'utf8');
  const builder = source.slice(source.indexOf('function buildTermPatterns'), source.indexOf('function isWordBoundaryChar'));
  assert.equal(/\.find\b(?!\()/.test(builder), false, 'prose patterns must not read find words');
  assert.match(builder, /findEntry\(bridge, moduleId, true\)/);
  const page = fs.readFileSync(path.join(root, 'js/engine.js'), 'utf8');
  assert.match(page, /part\('Also called', \(entry\.aliases \|\| \[\]\)\.map\(escHtml\)\.join\(', '\)\)/);
});

// Related ideas that no entry may present as two names for one thing.
const NEVER_SYNONYMS = [
  ['absolute convergence', 'conditional convergence'], ['permutation', 'combination'], ['mean', 'median'],
  ['speed', 'velocity'], ['variance', 'standard deviation'], ['eigenvalue', 'eigenvector'],
  ['linearly independent', 'linearly dependent'], ['linear independence', 'span'], ['span', 'spanning set'],
  ['numerator', 'denominator'], ['even function', 'odd function'], ['extrapolation', 'interpolation'],
  ['product rule', 'quotient rule'], ['inscribed angle', 'central angle'], ['convergent', 'divergent'],
  ['exponential growth', 'exponential decay'], ['arbitrage', 'no-arbitrage'], ['stationarity', 'unit root'],
  ['group velocity', 'phase velocity'], ['scalar field', 'vector field'], ['critical point', 'stationary point'],
  ['dot product', 'inner product'], ['null hypothesis', 'alternative hypothesis'], ['adiabatic process', 'isentropic'],
  ['strain tensor', 'displacement gradient'], ['four-velocity', 'four-momentum'], ['logarithm', 'natural logarithm']
];

test('related or opposite ideas are never listed as synonyms', () => {
  const { glossary } = load();
  for (const entry of glossary.getAllEntries()) {
    const names = new Set([entry.term, ...entry.aliases].map(word => word.toLowerCase()));
    for (const [a, b] of NEVER_SYNONYMS) {
      assert.ok(!(names.has(a) && names.has(b)), `${entry.key} calls "${a}" and "${b}" the same`);
    }
  }
});

test('no two entries in one course claim the same name', () => {
  const { glossary } = load();
  for (const moduleId of Object.keys(glossary.DATA)) {
    const owner = new Map();
    for (const entry of glossary.getForModule(moduleId)) {
      for (const name of new Set([entry.term, ...entry.aliases].map(slug))) {
        assert.equal(owner.get(name), undefined, `${moduleId}: "${name}" names ${owner.get(name)} and ${entry.term}`);
        owner.set(name, entry.term);
      }
    }
  }
});
