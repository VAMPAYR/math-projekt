/* Verification checks for js/modules/enrich_meaning_gre.js.
   Run with: node --test tests/enrich_meaning_gre.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const meaningPath = path.join(root, 'js/modules/m_mathematical_meaning.js');
const grePath = path.join(root, 'js/modules/m10_gre.js');
const enrichPath = path.join(root, 'js/modules/enrich_meaning_gre.js');
const enginePath = path.join(root, 'js/problem_engine.js');

const MEANING_TOPIC_IDS = [
  'operations-and-quantities',
  'equality-inverses',
  'functions-and-representations',
  'rates-ratios-and-scaling',
  'structures-and-transformations',
  'models-evidence-and-limits'
];

const GRE_TOPIC_IDS = [
  'gre-quant-playbook',
  'gre-integers-primes',
  'gre-fractions-percents',
  'gre-algebra-toolkit',
  'gre-word-problems',
  'gre-statistics',
  'gre-counting-probability',
  'gre-geometry',
  'gre-coordinate-data',
  'gre-models-transfer'
];

function loadRaw() {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(meaningPath, 'utf8'), ctx, { filename: 'm_mathematical_meaning.js' });
  vm.runInContext(fs.readFileSync(grePath, 'utf8'), ctx, { filename: 'm10_gre.js' });
  return ctx;
}

function loadEnriched(runCount = 1) {
  const ctx = loadRaw();
  const enrichSrc = fs.readFileSync(enrichPath, 'utf8');
  for (let i = 0; i < runCount; i++) {
    vm.runInContext(enrichSrc, ctx, { filename: 'enrich_meaning_gre.js' });
  }
  vm.runInContext(fs.readFileSync(enginePath, 'utf8'), ctx, { filename: 'problem_engine.js' });
  return {
    modules: ctx.window.MATH_MODULES,
    problemEngine: vm.runInContext('ProblemEngine', ctx)
  };
}

function getModule(modules, id) {
  const mod = modules.find(item => item.id === id);
  assert.ok(mod, `missing module: ${id}`);
  return mod;
}

function getTopic(mod, id) {
  const topic = mod.topics.find(item => item.id === id);
  assert.ok(topic, `missing topic: ${mod.id}:${id}`);
  return topic;
}

function nonemptyText(value, label) {
  assert.equal(typeof value, 'string', `${label} must be a string`);
  assert.ok(value.trim().length > 0, `${label} must not be empty`);
}

function htmlText(value, label) {
  if (typeof value === 'string') {
    nonemptyText(value, label);
    return value;
  }
  assert.equal(typeof value, 'object', `${label} must be a string or { html }`);
  nonemptyText(value && value.html, `${label}.html`);
  return value.html;
}

test('all 16 topics exist and receive complete enrichment idempotently', () => {
  const rawModules = loadRaw().window.MATH_MODULES;
  const { modules: once } = loadEnriched(1);
  const { modules: twice } = loadEnriched(2);

  const rawMeaning = getModule(rawModules, 'mathematical-meaning');
  const onceMeaning = getModule(once, 'mathematical-meaning');
  const twiceMeaning = getModule(twice, 'mathematical-meaning');

  assert.equal(onceMeaning.topics.length, 6);
  for (const id of MEANING_TOPIC_IDS) {
    const rawTopic = getTopic(rawMeaning, id);
    const topic = getTopic(onceMeaning, id);
    const topic2 = getTopic(twiceMeaning, id);
    const loc = `mathematical-meaning:${id}`;

    htmlText(topic.hook, `${loc}.hook`);
    htmlText(topic.definition, `${loc}.definition`);
    htmlText(topic.stuckGuide, `${loc}.stuckGuide`);
    assert.ok(Array.isArray(topic.formalDefinitions) && topic.formalDefinitions.length >= 2, `${loc}.formalDefinitions`);
    for (const def of topic.formalDefinitions) {
      nonemptyText(def.term, `${loc}.formalDefinitions.term`);
      nonemptyText(def.symbol, `${loc}.formalDefinitions.symbol`);
      nonemptyText(def.definition, `${loc}.formalDefinitions.definition`);
    }

    assert.equal(topic.selfStudyGuide.cards.length, 4, `${loc}.selfStudyGuide.cards`);
    assert.ok(topic.selfStudyGuide.cards.some(c => c.title === 'When This Method Fails'), `${loc} missing failure card`);
    assert.equal(topic.universityWalkthrough.sections.length, 3, `${loc}.universityWalkthrough.sections`);
    nonemptyText(topic.cliffhanger.question, `${loc}.cliffhanger.question`);
    nonemptyText(topic.cliffhanger.targetModuleId, `${loc}.cliffhanger.targetModuleId`);
    nonemptyText(topic.cliffhanger.targetTopicId, `${loc}.cliffhanger.targetTopicId`);
    nonemptyText(topic.cliffhanger.label, `${loc}.cliffhanger.label`);

    assert.ok(topic.strategySelect.length >= 2, `${loc}.strategySelect`);
    assert.ok(topic.fadedExamples.length >= 1, `${loc}.fadedExamples`);
    assert.ok(topic.stepBuilder.length >= 1, `${loc}.stepBuilder`);
    assert.ok(topic.flashCards.length >= 3, `${loc}.flashCards`);
    assert.equal(topic.exercises.length, rawTopic.exercises.length + 1, `${loc}.exercises`);
    assert.equal(topic.freeResponse.length, rawTopic.freeResponse.length + 1, `${loc}.freeResponse`);

    // Preserve exact original indices tested by tests/mathematical_meaning.test.cjs.
    const normalize = v => JSON.parse(JSON.stringify(v));
    assert.deepEqual(normalize(topic.exercises[0]), normalize(rawTopic.exercises[0]), `${loc}.exercises[0] mutated`);
    assert.deepEqual(normalize(topic.exercises[1]), normalize(rawTopic.exercises[1]), `${loc}.exercises[1] mutated`);
    assert.deepEqual(normalize(topic.freeResponse[0]), normalize(rawTopic.freeResponse[0]), `${loc}.freeResponse[0] mutated`);

    // Every distractor on added MCQs must have a wrongExplanation.
    for (const [idx, ex] of topic.exercises.entries()) {
      assert.ok(Number.isInteger(ex.correctIndex) && ex.correctIndex >= 0 && ex.correctIndex < ex.options.length, `${loc}.exercises[${idx}]`);
      nonemptyText(ex.correctExplanation, `${loc}.exercises[${idx}].correctExplanation`);
      ex.options.forEach((_, optIdx) => {
        if (optIdx !== ex.correctIndex) {
          nonemptyText(ex.wrongExplanations && ex.wrongExplanations[optIdx], `${loc}.exercises[${idx}].wrongExplanations[${optIdx}]`);
        }
      });
    }

    // Re-running enrichment must be strictly idempotent.
    assert.deepEqual(JSON.parse(JSON.stringify(topic2)), JSON.parse(JSON.stringify(topic)), `${loc} is not idempotent`);
  }

  const rawGre = getModule(rawModules, 'gre-quant');
  const onceGre = getModule(once, 'gre-quant');
  const twiceGre = getModule(twice, 'gre-quant');

  assert.equal(onceGre.topics.length, 10);
  for (const id of GRE_TOPIC_IDS) {
    const rawTopic = getTopic(rawGre, id);
    const topic = getTopic(onceGre, id);
    const topic2 = getTopic(twiceGre, id);
    const loc = `gre-quant:${id}`;

    // Existing authored content must not be clobbered.
    assert.equal(topic.hook, rawTopic.hook, `${loc}.hook overwritten`);
    assert.equal(topic.stuckGuide, rawTopic.stuckGuide, `${loc}.stuckGuide overwritten`);
    assert.equal(topic.concept, rawTopic.concept, `${loc}.concept overwritten`);

    htmlText(topic.definition, `${loc}.definition`);
    assert.ok(Array.isArray(topic.formalDefinitions) && topic.formalDefinitions.length >= 2, `${loc}.formalDefinitions`);
    assert.equal(topic.selfStudyGuide.cards.length, 4, `${loc}.selfStudyGuide.cards`);
    assert.ok(topic.selfStudyGuide.cards.some(c => c.title === 'When This Method Fails'), `${loc} missing failure card`);
    assert.equal(topic.universityWalkthrough.sections.length, 3, `${loc}.universityWalkthrough.sections`);
    nonemptyText(topic.cliffhanger.question, `${loc}.cliffhanger.question`);
    nonemptyText(topic.cliffhanger.targetModuleId, `${loc}.cliffhanger.targetModuleId`);
    nonemptyText(topic.cliffhanger.targetTopicId, `${loc}.cliffhanger.targetTopicId`);
    nonemptyText(topic.cliffhanger.label, `${loc}.cliffhanger.label`);

    assert.ok(topic.strategySelect.length >= 1, `${loc}.strategySelect`);
    assert.ok(topic.fadedExamples.length >= 1, `${loc}.fadedExamples`);
    assert.ok(topic.stepBuilder.length >= 1, `${loc}.stepBuilder`);
    assert.ok(topic.flashCards.length >= 3, `${loc}.flashCards`);

    // Existing GRE exercises must remain 5-option MCQs with non-empty explanations.
    for (const [idx, ex] of topic.exercises.entries()) {
      assert.equal(ex.options.length, 5, `${loc}.exercises[${idx}] must have 5 options`);
      nonemptyText(ex.correctExplanation, `${loc}.exercises[${idx}].correctExplanation`);
    }

    // Re-running enrichment must be strictly idempotent.
    assert.deepEqual(JSON.parse(JSON.stringify(topic2)), JSON.parse(JSON.stringify(topic)), `${loc} is not idempotent`);
  }
});

test('all cliffhangers resolve to active module:topic keys, and the meaning course continues into algebra', () => {
  const { modules } = loadEnriched(1);
  const algebra = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/modules/m2_algebra_core.js'), 'utf8'), algebra, { filename: 'm2_algebra_core.js' });
  assert.equal(getTopic(getModule(modules, 'mathematical-meaning'), 'models-evidence-and-limits').cliffhanger.targetModuleId, 'beginning-algebra');
  const keys = new Set();
  for (const mod of [...modules, ...algebra.window.MATH_MODULES]) {
    for (const topic of mod.topics) keys.add(`${mod.id}:${topic.id}`);
  }
  for (const modId of ['mathematical-meaning', 'gre-quant']) {
    const mod = getModule(modules, modId);
    for (const topic of mod.topics) {
      const targetKey = `${topic.cliffhanger.targetModuleId}:${topic.cliffhanger.targetTopicId}`;
      assert.ok(keys.has(targetKey), `${modId}:${topic.id} cliffhanger points to missing ${targetKey}`);
    }
  }
});

test('every freeResponse and fadedExamples blank passes checkAnswer and rejects a wrong value', () => {
  const { modules, problemEngine } = loadEnriched(1);
  for (const modId of ['mathematical-meaning', 'gre-quant']) {
    const mod = getModule(modules, modId);
    for (const topic of mod.topics) {
      const loc = `${modId}:${topic.id}`;
      for (const [i, prob] of (topic.freeResponse || []).entries()) {
        assert.ok(Array.isArray(prob.accept) && prob.accept.length > 0, `${loc}.freeResponse[${i}].accept`);
        const canonical = String(prob.accept[0]);
        assert.ok(
          problemEngine.checkAnswer(canonical, prob.accept, prob.type, prob.tolerance),
          `${loc}.freeResponse[${i}] rejects canonical answer ${canonical}`
        );
        assert.equal(
          problemEngine.checkAnswer('999999.12345', prob.accept, prob.type, prob.tolerance),
          false,
          `${loc}.freeResponse[${i}] accepts bogus value`
        );
      }

      for (const [i, prob] of (topic.fadedExamples || []).entries()) {
        assert.ok(Array.isArray(prob.steps) && prob.steps.length >= 2, `${loc}.fadedExamples[${i}].steps`);
        for (const [sIdx, step] of prob.steps.entries()) {
          if (step.given !== undefined) {
            nonemptyText(step.given, `${loc}.fadedExamples[${i}].steps[${sIdx}].given`);
            continue;
          }
          nonemptyText(step.prompt, `${loc}.fadedExamples[${i}].steps[${sIdx}].prompt`);
          assert.ok(Array.isArray(step.accept) && step.accept.length > 0, `${loc}.fadedExamples[${i}].steps[${sIdx}].accept`);
          const canonical = String(step.accept[0]);
          assert.ok(
            problemEngine.checkAnswer(canonical, step.accept, step.type, step.tolerance),
            `${loc}.fadedExamples[${i}].steps[${sIdx}] rejects canonical answer ${canonical}`
          );
          assert.equal(
            problemEngine.checkAnswer('999999.12345', step.accept, step.type, step.tolerance),
            false,
            `${loc}.fadedExamples[${i}].steps[${sIdx}] accepts bogus value`
          );
        }
      }
    }
  }
});

test('every strategySelect has valid options and wrongExplanations for every distractor', () => {
  const { modules } = loadEnriched(1);
  for (const modId of ['mathematical-meaning', 'gre-quant']) {
    const mod = getModule(modules, modId);
    for (const topic of mod.topics) {
      const loc = `${modId}:${topic.id}`;
      for (const [i, ss] of (topic.strategySelect || []).entries()) {
        nonemptyText(ss.scenario, `${loc}.strategySelect[${i}].scenario`);
        assert.ok(ss.options.length >= 3 && ss.options.length <= 4, `${loc}.strategySelect[${i}] option count`);
        assert.ok(Number.isInteger(ss.correctIndex) && ss.correctIndex >= 0 && ss.correctIndex < ss.options.length, `${loc}.strategySelect[${i}] correctIndex`);
        nonemptyText(ss.explanation, `${loc}.strategySelect[${i}].explanation`);
        ss.options.forEach((opt, optIdx) => {
          nonemptyText(opt, `${loc}.strategySelect[${i}].options[${optIdx}]`);
          if (optIdx !== ss.correctIndex) {
            nonemptyText(ss.wrongExplanations && ss.wrongExplanations[optIdx], `${loc}.strategySelect[${i}].wrongExplanations[${optIdx}]`);
          }
        });
      }
    }
  }
});

test('every stepBuilder renders cleanly with 4 flat steps via ProblemEngine.renderStepBuilder', () => {
  const { modules, problemEngine } = loadEnriched(1);
  for (const modId of ['mathematical-meaning', 'gre-quant']) {
    const mod = getModule(modules, modId);
    for (const topic of mod.topics) {
      const loc = `${modId}:${topic.id}`;
      assert.ok(Array.isArray(topic.stepBuilder) && topic.stepBuilder.length >= 1, `${loc}.stepBuilder`);
      for (const sb of topic.stepBuilder) {
        assert.equal(sb.steps.length, 4, `${loc}.stepBuilder must have 4 steps`);
        for (const step of sb.steps) {
          nonemptyText(step.content, `${loc}.stepBuilder.step.content`);
          assert.equal(step.steps, undefined, `${loc}.stepBuilder step must be flat`);
        }
      }
      const html = problemEngine.renderStepBuilder(topic.stepBuilder, modId, topic.id);
      assert.ok(!/\bundefined\b/.test(html), `${loc}.stepBuilder rendered undefined`);
      for (const sb of topic.stepBuilder) {
        assert.ok(html.includes(sb.question), `${loc}.stepBuilder lost question during render`);
      }
    }
  }
});

test('source has zero control characters, zero lost TeX escapes, zero local paths, and zero forbidden references', () => {
  const rawSrc = fs.readFileSync(enrichPath, 'utf8');
  const { modules } = loadEnriched(1);
  const serialized = JSON.stringify(modules);

  // Control characters (outside normal whitespace \n \r \t in source, and NONE in JSON values except escaped \n/\t/\r which JSON escapes as two chars)
  assert.doesNotMatch(rawSrc, /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/, 'control character in source file');
  // Check JSON-parsed strings directly for unexpected control characters
  // (allow normal formatting newlines \n and \r\n inside m10_gre.js multi-line HTML fields).
  const checkStrings = (val, loc, allowNewlines = false) => {
    if (typeof val === 'string') {
      const pattern = allowNewlines ? /[\u0000-\u0009\u000B\u000C\u000E-\u001F]/ : /[\u0000-\u001F]/;
      assert.doesNotMatch(val, pattern, `control char in ${loc}: ${JSON.stringify(val)}`);
      // Check for lost TeX escapes inside math spans and corrupted TeX tokens anywhere.
      assert.doesNotMatch(val, /(?<![\\a-zA-Z])(?:rac\{|qrt\{|ext\{|dot\b|imes\b)/, `possible lost TeX escape in ${loc}: ${val}`);
      for (const math of val.matchAll(/\$([^$]+)\$/g)) {
        assert.doesNotMatch(
          math[1],
          /(?<![\\a-zA-Z])(?:frac|sqrt|text|cdot|times|div|implies|iff|neq|geq|leq)\b/,
          `un-escaped TeX command inside math in ${loc}: $${math[1]}$`
        );
      }
    } else if (Array.isArray(val)) {
      val.forEach((v, i) => checkStrings(v, `${loc}[${i}]`, allowNewlines));
    } else if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) checkStrings(v, `${loc}.${k}`, allowNewlines);
    }
  };
  for (const modId of ['mathematical-meaning', 'gre-quant']) {
    checkStrings(getModule(modules, modId), modId, modId === 'gre-quant');
  }

  // Zero local paths or filenames in enrich_meaning_gre.js.
  assert.doesNotMatch(rawSrc, /[A-Za-z]:\\/, 'Windows path found in enrichment');
  assert.doesNotMatch(rawSrc, /\/Users\/|\/home\//, 'POSIX home path found in enrichment');
  assert.doesNotMatch(rawSrc, /oral[- ]exam/i, 'oral-exam wording found in enrichment');
  assert.doesNotMatch(serialized, /C:\\Users\\/i, 'local path in enriched modules');
});
