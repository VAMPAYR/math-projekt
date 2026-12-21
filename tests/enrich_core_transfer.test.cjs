/* Verification suite for js/modules/enrich_core_transfer.js
   Run with: node --test tests/enrich_core_transfer.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const modulesDir = path.join(root, 'js/modules');

const CORE_FILES = [
  'm1_foundations.js',
  'm2_algebra_core.js',
  'm_geometry.js',
  'm3_intermediate_algebra.js',
  'm3_algebra_advanced.js',
  'm4_precalculus.js',
  'm5_trigonometry.js',
  'm5_calculus1.js',
  'm6_calculus1.js',
  'm6_calculus2.js',
  'm7_calculus2.js',
  'm7_calculus3.js',
  'm8_calculus3.js',
  'm9_probability.js',
  'm9_statistics_extensions.js',
  'topic_extensions.js'
];

const CORE_MODULE_IDS = [
  'foundations',
  'beginning-algebra',
  'geometry',
  'intermediate-algebra',
  'algebra-advanced',
  'precalculus',
  'trigonometry',
  'calculus-1',
  'calculus1',
  'calculus-2',
  'calculus2',
  'calculus-3',
  'calculus3',
  'probability-statistics'
];

const ENRICH_PATH = path.join(modulesDir, 'enrich_core_transfer.js');
const ENGINE_PATH = path.join(root, 'js/problem_engine.js');

function loadEnvironment() {
  const ctx = vm.createContext({
    window: { MATH_MODULES: [] },
    console,
    Math,
    Date,
    RegExp,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Error,
    JSON,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout: () => {},
    clearTimeout: () => {},
    document: {}
  });

  for (const file of CORE_FILES) {
    vm.runInContext(fs.readFileSync(path.join(modulesDir, file), 'utf8'), ctx, { filename: file });
  }

  const snapshot = new Map();
  for (const mod of ctx.window.MATH_MODULES) {
    for (const topic of mod.topics) {
      snapshot.set(`${mod.id}:${topic.id}`, {
        hookHtml: topic.hook?.html || null,
        formalDefsJson: topic.formalDefinitions ? JSON.stringify(topic.formalDefinitions) : null,
        definitionJson: topic.definition ? JSON.stringify(topic.definition) : null,
        cliffhangerJson: topic.cliffhanger ? JSON.stringify(topic.cliffhanger) : null,
        strategyLen: (topic.strategySelect || []).length,
        fadedLen: (topic.fadedExamples || []).length
      });
    }
  }

  const enrichCode = fs.readFileSync(ENRICH_PATH, 'utf8');
  vm.runInContext(enrichCode, ctx, { filename: 'js/modules/enrich_core_transfer.js' });
  vm.runInContext(fs.readFileSync(ENGINE_PATH, 'utf8'), ctx, { filename: 'js/problem_engine.js' });

  return {
    ctx,
    modules: ctx.window.MATH_MODULES,
    problemEngine: vm.runInContext('ProblemEngine', ctx),
    snapshot,
    enrichCode
  };
}

function getAllCoreTopics(modules) {
  const out = [];
  for (const id of CORE_MODULE_IDS) {
    const mod = modules.find(m => m.id === id);
    assert.ok(mod, `Missing core module: ${id}`);
    for (const topic of mod.topics) {
      out.push({ mod, topic, key: `${mod.id}:${topic.id}` });
    }
  }
  return out;
}

function collectStrings(value, out = [], where = 'root') {
  if (typeof value === 'string') {
    out.push({ text: value, where });
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => collectStrings(item, out, `${where}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectStrings(v, out, `${where}.${k}`);
    }
  }
  return out;
}

test('covers all 14 core modules and 67 topics without overwriting existing fields', () => {
  const { modules, snapshot } = loadEnvironment();
  const entries = getAllCoreTopics(modules);
  assert.equal(CORE_MODULE_IDS.length, 14);
  assert.equal(entries.length, 67);

  for (const { topic, key } of entries) {
    const prev = snapshot.get(key);
    assert.ok(prev, `Snapshot missing for ${key}`);
    assert.equal(topic.__enrichedCoreTransfer, true, `${key} missing __enrichedCoreTransfer flag`);

    if (prev.hookHtml !== null) {
      assert.equal(topic.hook.html, prev.hookHtml, `${key} overwrote existing hook`);
    }
    if (prev.formalDefsJson !== null && prev.formalDefsJson !== '[]') {
      assert.equal(JSON.stringify(topic.formalDefinitions), prev.formalDefsJson, `${key} overwrote existing formalDefinitions`);
    }
    if (prev.definitionJson !== null) {
      assert.equal(JSON.stringify(topic.definition), prev.definitionJson, `${key} overwrote existing definition`);
    }
    if (prev.cliffhangerJson !== null) {
      assert.equal(JSON.stringify(topic.cliffhanger), prev.cliffhangerJson, `${key} overwrote existing cliffhanger`);
    }
    assert.ok(topic.strategySelect.length >= prev.strategyLen + 1, `${key} did not append strategySelect`);
    assert.ok(topic.fadedExamples.length >= prev.fadedLen + 1, `${key} did not append fadedExamples`);
  }
});

test('zero missing hooks and zero missing formalDefinitions (>= 2 cards each) across all 67 topics', () => {
  const { modules, snapshot } = loadEnvironment();
  for (const { topic, key } of getAllCoreTopics(modules)) {
    const prev = snapshot.get(key);
    const addedFD = !prev.formalDefsJson || prev.formalDefsJson === '[]';
    assert.ok(topic.hook && typeof topic.hook.html === 'string' && topic.hook.html.trim().length > 20,
      `${key} missing valid hook`);
    assert.ok(Array.isArray(topic.formalDefinitions) && topic.formalDefinitions.length >= 2,
      `${key} requires at least 2 formalDefinitions cards`);
    for (const [i, card] of topic.formalDefinitions.entries()) {
      assert.ok(typeof card.term === 'string' && card.term.trim().length > 0, `${key} formalDef[${i}] missing term`);
      if (addedFD) {
        assert.ok(typeof card.symbol === 'string' && card.symbol.trim().length > 0, `${key} added formalDef[${i}] missing symbol`);
      }
      assert.ok(typeof card.definition === 'string' && card.definition.trim().length > 0, `${key} formalDef[${i}] missing definition`);
    }
  }
});

test('every topic has valid strategySelect with 4 options and complete wrongExplanations', () => {
  const { modules, problemEngine } = loadEnvironment();
  for (const { mod, topic, key } of getAllCoreTopics(modules)) {
    assert.ok(Array.isArray(topic.strategySelect) && topic.strategySelect.length >= 1,
      `${key} missing strategySelect`);
    const item = topic.strategySelect[topic.strategySelect.length - 1];
    assert.ok(typeof item.scenario === 'string' && item.scenario.trim().length > 10, `${key} invalid scenario`);
    assert.ok(Array.isArray(item.options) && item.options.length === 4, `${key} must have 4 options`);
    assert.ok(Number.isInteger(item.correctIndex) && item.correctIndex >= 0 && item.correctIndex < 4,
      `${key} invalid correctIndex`);
    assert.ok(typeof item.explanation === 'string' && item.explanation.trim().length > 10, `${key} invalid explanation`);
    assert.ok(item.wrongExplanations && typeof item.wrongExplanations === 'object',
      `${key} missing wrongExplanations`);
    for (let i = 0; i < 4; i++) {
      if (i === item.correctIndex) continue;
      assert.ok(typeof item.wrongExplanations[i] === 'string' && item.wrongExplanations[i].trim().length > 10,
        `${key} missing distractor explanation for index ${i}`);
    }
    const html = problemEngine.renderStrategySelect(topic.strategySelect, mod.id, topic.id);
    assert.ok(html.includes(item.scenario), `${key} strategySelect failed to render scenario`);
  }
});

test('every topic has valid 3-step fadedExamples verified by ProblemEngine.checkAnswer', () => {
  const { modules, problemEngine } = loadEnvironment();
  let totalBlanks = 0;
  for (const { mod, topic, key } of getAllCoreTopics(modules)) {
    assert.ok(Array.isArray(topic.fadedExamples) && topic.fadedExamples.length >= 1,
      `${key} missing fadedExamples`);
    const item = topic.fadedExamples[topic.fadedExamples.length - 1];
    assert.ok(typeof item.problem === 'string' && item.problem.trim().length > 10, `${key} invalid faded problem`);
    assert.ok(Array.isArray(item.steps) && item.steps.length === 3, `${key} fadedExamples must have 3 steps`);
    assert.ok(typeof item.steps[0].given === 'string' && item.steps[0].given.trim().length > 10,
      `${key} step 1 must be given`);
    assert.ok(typeof item.completionMessage === 'string' && item.completionMessage.trim().length > 10,
      `${key} missing completionMessage`);

    for (const sIdx of [1, 2]) {
      const step = item.steps[sIdx];
      totalBlanks++;
      assert.equal(step.given, undefined, `${key} step ${sIdx + 1} should be a blank, not given`);
      assert.ok(typeof step.prompt === 'string' && step.prompt.trim().length > 5, `${key} step ${sIdx + 1} missing prompt`);
      assert.ok(Array.isArray(step.accept) && step.accept.length > 0, `${key} step ${sIdx + 1} missing accept`);
      assert.ok(typeof step.explanation === 'string' && step.explanation.trim().length > 5,
        `${key} step ${sIdx + 1} missing explanation`);
      assert.ok(typeof step.wrongHint === 'string' && step.wrongHint.trim().length > 5,
        `${key} step ${sIdx + 1} missing wrongHint`);

      const tol = step.tolerance ?? 0;
      const acceptedSample = String(step.accept[0]);
      assert.equal(
        problemEngine.checkAnswer(acceptedSample, step.accept, 'freeResponse', tol),
        true,
        `${key} step ${sIdx + 1} rejected its own accept[0]=${acceptedSample}`
      );
      for (const alt of step.accept) {
        assert.equal(
          problemEngine.checkAnswer(String(alt), step.accept, 'freeResponse', tol),
          true,
          `${key} step ${sIdx + 1} rejected alternate accept=${alt}`
        );
      }
      assert.equal(
        problemEngine.checkAnswer('999999', step.accept, 'freeResponse', tol),
        false,
        `${key} step ${sIdx + 1} falsely accepted 999999`
      );
    }

    const html = problemEngine.renderFadedExamples(topic.fadedExamples, mod.id, topic.id);
    assert.ok(html.includes(item.problem), `${key} fadedExamples failed to render problem`);
  }
  assert.equal(totalBlanks, 134);
});

test('every cliffhanger resolves to an existing active moduleId:topicId pair', () => {
  const { modules } = loadEnvironment();
  const entries = getAllCoreTopics(modules);
  const validKeys = new Set(entries.map(e => e.key));

  for (const { topic, key } of entries) {
    assert.ok(topic.cliffhanger, `${key} missing cliffhanger`);
    assert.ok(typeof topic.cliffhanger.question === 'string' && topic.cliffhanger.question.trim().length > 15,
      `${key} cliffhanger missing question`);
    assert.ok(typeof topic.cliffhanger.label === 'string' && topic.cliffhanger.label.trim().length > 3,
      `${key} cliffhanger missing label`);
    const targetKey = `${topic.cliffhanger.targetModuleId}:${topic.cliffhanger.targetTopicId}`;
    assert.ok(validKeys.has(targetKey), `${key} cliffhanger points to nonexistent target ${targetKey}`);
  }
});

test('zero control characters, zero lost TeX escapes, and zero local paths', () => {
  const source = fs.readFileSync(ENRICH_PATH, 'utf8');
  assert.doesNotMatch(source, /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/, 'raw control char in enrich_core_transfer.js');
  assert.doesNotMatch(source, /\t/, 'tab character in enrich_core_transfer.js');
  assert.doesNotMatch(source, /(?:C:\\|C:\/|\/Users\/|file:\/\/|\\brain\\)/i, 'local filesystem path leaked');
  assert.doesNotMatch(source, /\u2014/, 'em dash found in enrich_core_transfer.js');

  const { modules } = loadEnvironment();
  const lostEscapePattern = /(^|[^\\a-zA-Z])(frac|dfrac|tfrac|sqrt|theta|cdot|times|nabla|partial|infty|mathbb|mathcal|operatorname|begin|end)\{/;
  const lostCtrlPattern = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\t]/;

  for (const { topic, key } of getAllCoreTopics(modules)) {
    const addedObjects = {
      hook: topic.hook,
      formalDefinitions: topic.formalDefinitions,
      strategySelect: topic.strategySelect[topic.strategySelect.length - 1],
      fadedExamples: topic.fadedExamples[topic.fadedExamples.length - 1],
      cliffhanger: topic.cliffhanger
    };
    for (const { text, where } of collectStrings(addedObjects, [], key)) {
      assert.doesNotMatch(text, lostCtrlPattern, `control character in ${where}`);
      assert.doesNotMatch(text, lostEscapePattern, `possible lost TeX escape in ${where}: ${text.slice(0, 120)}`);
      // Check balanced dollar signs for inline TeX (ignore escaped \$)
      const unescapedDollars = text.replace(/\\\$/g, '').match(/\$/g) || [];
      assert.equal(unescapedDollars.length % 2, 0, `unbalanced $ in ${where}: ${text.slice(0, 140)}`);
    }
  }
});

test('double-loading enrich_core_transfer.js is strictly idempotent', () => {
  const { ctx, modules, enrichCode } = loadEnvironment();
  const before = getAllCoreTopics(modules).map(({ key, topic }) => ({
    key,
    stratLen: topic.strategySelect.length,
    fadedLen: topic.fadedExamples.length,
    hookHtml: topic.hook.html,
    formalLen: topic.formalDefinitions.length,
    cliff: JSON.stringify(topic.cliffhanger)
  }));

  vm.runInContext(enrichCode, ctx, { filename: 'js/modules/enrich_core_transfer.js (reload)' });

  const after = getAllCoreTopics(modules).map(({ key, topic }) => ({
    key,
    stratLen: topic.strategySelect.length,
    fadedLen: topic.fadedExamples.length,
    hookHtml: topic.hook.html,
    formalLen: topic.formalDefinitions.length,
    cliff: JSON.stringify(topic.cliffhanger)
  }));

  assert.deepEqual(after, before);
});
