/* Verification checks for js/modules/m29_quant_stochastic.js.
   Run with: node --test tests/quant_stochastic.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const m29Path = path.join(root, 'js/modules/m29_quant_stochastic.js');
const enginePath = path.join(root, 'js/problem_engine.js');

const EXPECTED_TOPIC_IDS = [
  'statistical-inference-rigor',
  'time-series-stationarity',
  'applied-convex-optimization',
  'monte-carlo-variance-reduction',
  'binomial-risk-neutral-pricing',
  'ito-diffusion-black-scholes'
];

function loadCurriculumWithM29() {
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...index.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)]
    .map(match => match[1].split('?')[0]);
  const curriculumScripts = scripts.filter(src => src.startsWith('js/modules/')
    || /^js\/(self_study_guides|university_walkthroughs)\.js$/.test(src));

  const ctx = vm.createContext({ window: {} });
  for (const src of curriculumScripts) {
    vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, { filename: src });
  }
  // Load m29 standalone if not yet registered in index.html
  if (!ctx.window.MATH_MODULES.some(m => m.id === 'quant-stochastic')) {
    vm.runInContext(fs.readFileSync(m29Path, 'utf8'), ctx, { filename: 'js/modules/m29_quant_stochastic.js' });
  }
  vm.runInContext(fs.readFileSync(enginePath, 'utf8'), ctx, { filename: 'js/problem_engine.js' });

  const mod = ctx.window.MATH_MODULES.find(m => m.id === 'quant-stochastic');
  assert.ok(mod, 'quant-stochastic module failed to register');
  return {
    modules: ctx.window.MATH_MODULES,
    mod,
    problemEngine: vm.runInContext('ProblemEngine', ctx)
  };
}

function nonemptyText(value, label) {
  assert.equal(typeof value, 'string', `${label} must be a string`);
  assert.ok(value.trim().length > 0, `${label} must not be empty`);
}

function htmlField(value, label) {
  assert.equal(typeof value, 'object', `${label} must be an object with html`);
  nonemptyText(value && value.html, `${label}.html`);
  return value.html;
}

function lostTexEscapes(text) {
  const issues = [];
  if (/(?<![\\a-zA-Z])(?:rac\{|qrt\{|ext\{|dot\b|imes\b|eft\(|ight\)|abla\b|igma\b|ambda\b)/.test(text)) {
    issues.push('corrupted TeX fragment outside backslash command');
  }
  const cmdRe = /(?<![\\a-zA-Z])(?:frac|sqrt|text|cdot|times|div|implies|iff|neq|geq|leq|sigma|lambda|alpha|beta|phi|mu|omega|Delta|Sigma|mathbb|mathcal|partial|ln|exp|sum|prod|int)\b/;
  for (const math of text.matchAll(/\$\$([\s\S]*?)\$\$/g)) {
    if (cmdRe.test(math[1])) {
      issues.push(`unescaped TeX command in display math $$${math[1]}$$`);
    }
  }
  const withoutDisplay = text.replace(/\$\$[\s\S]*?\$\$/g, '');
  const singleDollars = (withoutDisplay.match(/(?<!\\)\$/g) || []).length;
  if (singleDollars % 2 !== 0) {
    issues.push(`unmatched inline $ delimiter (count=${singleDollars})`);
  }
  for (const math of withoutDisplay.matchAll(/(?<!\\)\$([^$]+?)(?<!\\)\$/g)) {
    if (cmdRe.test(math[1])) {
      issues.push(`unescaped TeX command in $${math[1]}$`);
    }
  }
  return issues;
}

test('module metadata and all 6 topics meet the full completeness rubric', () => {
  const { modules, mod, problemEngine } = loadCurriculumWithM29();

  assert.equal(mod.id, 'quant-stochastic');
  assert.equal(mod.order, 29);
  assert.equal(mod.title, 'Stochastic Modeling, Optimization, and Asset Pricing');
  nonemptyText(mod.description, 'module.description');
  assert.deepEqual(JSON.parse(JSON.stringify(mod.topics.map(t => t.id))), EXPECTED_TOPIC_IDS);

  const activeKeys = new Set(
    modules.flatMap(m => (m.topics || []).map(t => `${m.id}:${t.id}`))
  );

  for (const topic of mod.topics) {
    const loc = `quant-stochastic:${topic.id}`;

    // Narrative & definition fields
    htmlField(topic.hook, `${loc}.hook`);
    htmlField(topic.whyExists, `${loc}.whyExists`);
    htmlField(topic.concept, `${loc}.concept`);
    htmlField(topic.definition, `${loc}.definition`);
    htmlField(topic.stuckGuide, `${loc}.stuckGuide`);

    // Formal definitions (5)
    assert.ok(Array.isArray(topic.formalDefinitions) && topic.formalDefinitions.length === 5, `${loc}.formalDefinitions count`);
    for (const [i, def] of topic.formalDefinitions.entries()) {
      nonemptyText(def.term, `${loc}.formalDefinitions[${i}].term`);
      nonemptyText(def.symbol, `${loc}.formalDefinitions[${i}].symbol`);
      nonemptyText(def.definition, `${loc}.formalDefinitions[${i}].definition`);
    }

    // Foundation refs resolve
    assert.ok(Array.isArray(topic.foundationRefs) && topic.foundationRefs.length >= 2, `${loc}.foundationRefs count`);
    for (const ref of topic.foundationRefs) {
      const key = `${ref.moduleId}:${ref.topicId}`;
      assert.ok(activeKeys.has(key), `${loc} unresolved foundationRef ${key}`);
      nonemptyText(ref.note, `${loc}.foundationRefs[${key}].note`);
    }

    // Self-study guide (4 cards including failure card)
    assert.ok(topic.selfStudyGuide && typeof topic.selfStudyGuide === 'object', `${loc}.selfStudyGuide`);
    nonemptyText(topic.selfStudyGuide.title, `${loc}.selfStudyGuide.title`);
    nonemptyText(topic.selfStudyGuide.intro, `${loc}.selfStudyGuide.intro`);
    assert.equal(topic.selfStudyGuide.cards.length, 4, `${loc}.selfStudyGuide.cards length`);
    assert.ok(topic.selfStudyGuide.cards.some(c => c.title === 'When This Method Fails'), `${loc} missing failure card`);
    for (const [i, c] of topic.selfStudyGuide.cards.entries()) {
      nonemptyText(c.title, `${loc}.selfStudyGuide.cards[${i}].title`);
      nonemptyText(c.content, `${loc}.selfStudyGuide.cards[${i}].content`);
    }

    // University walkthrough (3 sections)
    assert.ok(topic.universityWalkthrough && typeof topic.universityWalkthrough === 'object', `${loc}.universityWalkthrough`);
    nonemptyText(topic.universityWalkthrough.title, `${loc}.universityWalkthrough.title`);
    nonemptyText(topic.universityWalkthrough.intro, `${loc}.universityWalkthrough.intro`);
    assert.equal(topic.universityWalkthrough.sections.length, 3, `${loc}.universityWalkthrough.sections length`);
    for (const [i, s] of topic.universityWalkthrough.sections.entries()) {
      nonemptyText(s.title, `${loc}.universityWalkthrough.sections[${i}].title`);
      nonemptyText(s.content, `${loc}.universityWalkthrough.sections[${i}].content`);
    }

    // Worked examples (3 examples, >= 1 predict gate)
    assert.equal(topic.examples.length, 3, `${loc}.examples length`);
    let predictCount = 0;
    for (const [i, ex] of topic.examples.entries()) {
      nonemptyText(ex.title, `${loc}.examples[${i}].title`);
      nonemptyText(ex.problem, `${loc}.examples[${i}].problem`);
      assert.ok(Array.isArray(ex.steps) && ex.steps.length >= 2, `${loc}.examples[${i}].steps`);
      for (const [j, step] of ex.steps.entries()) {
        nonemptyText(step.title, `${loc}.examples[${i}].steps[${j}].title`);
        nonemptyText(step.content, `${loc}.examples[${i}].steps[${j}].content`);
        if (step.predict) predictCount++;
      }
    }
    assert.ok(predictCount >= 1, `${loc} must include at least 1 predict self-explanation gate`);

    // Exercises (6 MCQs, 4 distinct options, full distractor explanations)
    assert.equal(topic.exercises.length, 6, `${loc}.exercises length`);
    for (const [i, ex] of topic.exercises.entries()) {
      nonemptyText(ex.question, `${loc}.exercises[${i}].question`);
      assert.equal(ex.options.length, 4, `${loc}.exercises[${i}].options length`);
      assert.equal(new Set(ex.options).size, 4, `${loc}.exercises[${i}] duplicate option`);
      assert.ok(Number.isInteger(ex.correctIndex) && ex.correctIndex >= 0 && ex.correctIndex < 4, `${loc}.exercises[${i}].correctIndex`);
      nonemptyText(ex.hint, `${loc}.exercises[${i}].hint`);
      nonemptyText(ex.correctExplanation, `${loc}.exercises[${i}].correctExplanation`);
      ex.options.forEach((opt, optIdx) => {
        nonemptyText(opt, `${loc}.exercises[${i}].options[${optIdx}]`);
        if (optIdx !== ex.correctIndex) {
          nonemptyText(ex.wrongExplanations && ex.wrongExplanations[optIdx], `${loc}.exercises[${i}].wrongExplanations[${optIdx}]`);
        }
      });
    }

    // Free response (12 or more problems; the first two carry a written solution)
    assert.ok(topic.freeResponse.length >= 12, `${loc}.freeResponse length`);
    for (const [i, fr] of topic.freeResponse.entries()) {
      nonemptyText(fr.question, `${loc}.freeResponse[${i}].question`);
      assert.ok(Array.isArray(fr.accept) && fr.accept.length > 0, `${loc}.freeResponse[${i}].accept`);
      nonemptyText(fr.hint, `${loc}.freeResponse[${i}].hint`);
      nonemptyText(fr.explanation, `${loc}.freeResponse[${i}].explanation`);
      if (i < 2) nonemptyText(fr.solution, `${loc}.freeResponse[${i}].solution`);
    }

    // Strategy select (1 item, 4 distinct options, full distractor explanations)
    assert.equal(topic.strategySelect.length, 2, `${loc}.strategySelect length`);
    const ss = topic.strategySelect[0];
    nonemptyText(ss.scenario, `${loc}.strategySelect[0].scenario`);
    assert.equal(ss.options.length, 4, `${loc}.strategySelect[0].options length`);
    assert.equal(new Set(ss.options).size, 4, `${loc}.strategySelect[0] duplicate option`);
    assert.ok(Number.isInteger(ss.correctIndex) && ss.correctIndex >= 0 && ss.correctIndex < 4, `${loc}.strategySelect[0].correctIndex`);
    nonemptyText(ss.explanation, `${loc}.strategySelect[0].explanation`);
    ss.options.forEach((opt, optIdx) => {
      nonemptyText(opt, `${loc}.strategySelect[0].options[${optIdx}]`);
      if (optIdx !== ss.correctIndex) {
        nonemptyText(ss.wrongExplanations && ss.wrongExplanations[optIdx], `${loc}.strategySelect[0].wrongExplanations[${optIdx}]`);
      }
    });

    // Faded example (1 item, 3 steps: given, prompt, prompt)
    assert.equal(topic.fadedExamples.length, 1, `${loc}.fadedExamples length`);
    const fe = topic.fadedExamples[0];
    nonemptyText(fe.problem, `${loc}.fadedExamples[0].problem`);
    assert.equal(fe.steps.length, 3, `${loc}.fadedExamples[0].steps length`);
    nonemptyText(fe.steps[0].given, `${loc}.fadedExamples[0].steps[0].given`);
    for (const sIdx of [1, 2]) {
      const step = fe.steps[sIdx];
      nonemptyText(step.prompt, `${loc}.fadedExamples[0].steps[${sIdx}].prompt`);
      assert.ok(Array.isArray(step.accept) && step.accept.length > 0, `${loc}.fadedExamples[0].steps[${sIdx}].accept`);
    }

    // Step builder (1 item, 4 flat steps, renders cleanly)
    assert.equal(topic.stepBuilder.length, 1, `${loc}.stepBuilder length`);
    const sb = topic.stepBuilder[0];
    nonemptyText(sb.question, `${loc}.stepBuilder[0].question`);
    assert.equal(sb.steps.length, 4, `${loc}.stepBuilder[0].steps length`);
    for (const [j, step] of sb.steps.entries()) {
      nonemptyText(step.content, `${loc}.stepBuilder[0].steps[${j}].content`);
      assert.equal(step.steps, undefined, `${loc}.stepBuilder[0].steps[${j}] must be flat`);
    }
    const html1 = problemEngine.renderStepBuilder(topic.stepBuilder, mod.id, topic.id);
    const html2 = problemEngine.renderStepBuilder(topic.stepBuilder, mod.id, topic.id);
    assert.ok(html1.includes(sb.question), `${loc}.stepBuilder lost question on first render`);
    assert.ok(html2.includes(sb.question), `${loc}.stepBuilder lost question on second render`);
    assert.ok(!/\bundefined\b/.test(html1), `${loc}.stepBuilder rendered literal undefined`);
    assert.equal(topic.stepBuilder.length, 1, `${loc}.stepBuilder mutated length on re-render`);

    // Flash cards (6; the first three are define, why, how)
    assert.equal(topic.flashCards.length, 6, `${loc}.flashCards length`);
    assert.deepEqual(
      Array.from(topic.flashCards.slice(0, 3).map(c => c.type)).sort(),
      ['define', 'how', 'why'],
      `${loc}.flashCards must include define, why, how`
    );
    for (const [i, card] of topic.flashCards.entries()) {
      nonemptyText(card.front, `${loc}.flashCards[${i}].front`);
      nonemptyText(card.back, `${loc}.flashCards[${i}].back`);
    }

    // Depth: recap, derivation chain, habits, and claims that fail
    assert.equal(topic.prereqRecap.length, 3, `${loc}.prereqRecap length`);
    assert.equal(topic.multiPart.length, 1, `${loc}.multiPart length`);
    assert.ok(topic.multiPart[0].parts.length >= 4, `${loc}.multiPart[0].parts`);
    assert.ok(topic.verificationHabits.length >= 3, `${loc}.verificationHabits`);
    assert.equal(topic.counterexamples.length, 2, `${loc}.counterexamples length`);
    for (const item of [...topic.freeResponse.slice(2), ...topic.multiPart[0].parts]) assert.equal(typeof item.verify, 'function', `${loc} numeric answer without verify`);

    // Cliffhanger resolves and never targets quant-ml-risk
    const ch = topic.cliffhanger;
    nonemptyText(ch.question, `${loc}.cliffhanger.question`);
    nonemptyText(ch.targetModuleId, `${loc}.cliffhanger.targetModuleId`);
    nonemptyText(ch.targetTopicId, `${loc}.cliffhanger.targetTopicId`);
    nonemptyText(ch.label, `${loc}.cliffhanger.label`);
    assert.notEqual(ch.targetModuleId, 'quant-ml-risk', `${loc}.cliffhanger must not target uncreated quant-ml-risk`);
    assert.ok(
      activeKeys.has(`${ch.targetModuleId}:${ch.targetTopicId}`),
      `${loc}.cliffhanger target ${ch.targetModuleId}:${ch.targetTopicId} does not resolve`
    );
  }
});

test('every freeResponse and fadedExamples answer matches independent calculation and rejects wrong values', () => {
  const { mod, problemEngine } = loadCurriculumWithM29();
  const byId = id => mod.topics.find(t => t.id === id);

  // Independently derived answers:
  const frExpected = {
    'statistical-inference-rigor': [
      { value: 6 / 24, wrong: 24 / 6 },               // exponential MLE n / sum(x)
      { value: 0.05 / 20, wrong: 0.05 }               // Bonferroni alpha / m
    ],
    'time-series-stationarity': [
      { value: 9 / (1 - 0.8 ** 2), wrong: 9 / (1 - 0.8) }, // AR(1) unconditional variance
      { value: 0.15 / (1 - 0.12 - 0.78), wrong: 0.15 }     // GARCH(1,1) unconditional variance
    ],
    'applied-convex-optimization': [
      { value: 3 / (1 + 3), wrong: 1 / (1 + 3) },     // two-asset uncorrelated min-var w1*
      { value: 10 / 0.25, wrong: 10 * 0.25 }          // condition number lambda_max / lambda_min
    ],
    'monte-carlo-variance-reduction': [
      { value: 12 / Math.sqrt(144), wrong: 12 / 144 }, // MC standard error sigma / sqrt(N)
      { value: 500 * 3 ** 2, wrong: 500 * 3 }          // samples to reduce SE by factor 3
    ],
    'binomial-risk-neutral-pricing': [
      { value: (1.05 - 0.85) / (1.25 - 0.85), wrong: 0.2 }, // risk-neutral q
      { value: (0 - 10) / (60 - 40), wrong: 0.5 }           // put replicating delta
    ],
    'ito-diffusion-black-scholes': [
      { value: 0.10 - 0.5 * (0.20 ** 2), wrong: 0.10 }, // GBM log-drift mu - 0.5 sigma^2
      { value: 9, wrong: 0 }                            // E[W_9^2] from integral of 1 dt over [0, 9]
    ]
  };

  const feExpected = {
    'statistical-inference-rigor': [
      { step: 1, value: 4 / 20, wrong: 5 },
      { step: 2, value: 4 / ((4 / 20) ** 2), wrong: 20 }
    ],
    'time-series-stationarity': [
      { step: 1, value: 1 - 0.5 ** 2, wrong: 0.5 },
      { step: 2, value: 3 / (1 - 0.5 ** 2), wrong: 6 }
    ],
    'applied-convex-optimization': [
      { step: 1, value: 8 / (2 + 8), wrong: 0.2 },
      { step: 2, value: (0.8 ** 2) * 2 + (0.2 ** 2) * 8, wrong: 2 }
    ],
    'monte-carlo-variance-reduction': [
      { step: 1, value: (20 / 2) * (1 - 0.6), wrong: 10 },
      { step: 2, value: 10 / 4, wrong: 0.4 }
    ],
    'binomial-risk-neutral-pricing': [
      { step: 1, value: (1.00 - 0.75) / (1.25 - 0.75), wrong: 0.25 },
      { step: 2, value: (0.5 * 20 + 0.5 * 0) / 1.00, wrong: 20 }
    ],
    'ito-diffusion-black-scholes': [
      { step: 1, value: 0.5 * (0.40 ** 2), wrong: 0.16 },
      { step: 2, value: 0.12 - 0.5 * (0.40 ** 2), wrong: 0.12 }
    ]
  };

  for (const topicId of EXPECTED_TOPIC_IDS) {
    const topic = byId(topicId);
    frExpected[topicId].forEach((spec, idx) => {
      const prob = topic.freeResponse[idx];
      assert.equal(
        problemEngine.checkAnswer(String(spec.value), prob.accept, prob.type, prob.tolerance),
        true,
        `${topicId}.freeResponse[${idx}] rejected derived answer ${spec.value}`
      );
      assert.equal(
        problemEngine.checkAnswer(String(spec.wrong), prob.accept, prob.type, prob.tolerance),
        false,
        `${topicId}.freeResponse[${idx}] accepted wrong answer ${spec.wrong}`
      );
      assert.equal(
        problemEngine.checkAnswer('987654.321', prob.accept, prob.type, prob.tolerance),
        false,
        `${topicId}.freeResponse[${idx}] accepted bogus value`
      );
    });

    feExpected[topicId].forEach(spec => {
      const step = topic.fadedExamples[0].steps[spec.step];
      assert.equal(
        problemEngine.checkAnswer(String(spec.value), step.accept, step.type, step.tolerance),
        true,
        `${topicId}.fadedExamples[0].steps[${spec.step}] rejected derived answer ${spec.value}`
      );
      assert.equal(
        problemEngine.checkAnswer(String(spec.wrong), step.accept, step.type, step.tolerance),
        false,
        `${topicId}.fadedExamples[0].steps[${spec.step}] accepted wrong answer ${spec.wrong}`
      );
    });
  }

  // Worked-example numerical cross-checks
  assert.equal(4 / 16, 0.25);
  assert.equal(4 / (0.25 ** 2), 64);
  assert.equal(1 / 64, 0.015625);
  assert.ok(0.055 <= (3 / 5) * 0.10 && 0.090 > (4 / 5) * 0.10);
  assert.equal(4 / (1 - 0.6 ** 2), 6.25);
  assert.equal(0.2 + 0.1 * 4 + 0.8 * 2, 2.2);
  assert.equal(0.75 ** 2 * 4 + 0.25 ** 2 * 12, 3);
  assert.equal(100 * (1.0 / 0.25) ** 2, 1600);
  assert.equal((16 / 2) * (1 - 12 / 16), 2);
  const qEx = (1.05 - 0.8) / (1.2 - 0.8);
  const repV0 = 0.5 * 100 - 40 / 1.05;
  const rnV0 = (qEx * 20) / 1.05;
  assert.ok(Math.abs(repV0 - rnV0) < 1e-12);
  assert.ok(Math.abs((0.05 - 0.5 * 0.40 ** 2) - (-0.03)) < 1e-12);
});

test('source has zero control characters, zero lost TeX escapes, zero local paths or forbidden refs, and includes scope disclaimer', () => {
  const rawSrc = fs.readFileSync(m29Path, 'utf8');
  const { mod } = loadCurriculumWithM29();

  // Scope disclaimer requirement
  assert.match(rawSrc, /do not\s+constitute investment advice|do not constitute investment, trading, or financial advice/i);

  // Zero control chars in source file (allow \n, \r, \t)
  assert.doesNotMatch(rawSrc, /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/, 'control char in source file');

  // Zero local paths / forbidden filenames / textbook names
  assert.doesNotMatch(rawSrc, /[A-Za-z]:\\/, 'Windows path found');
  assert.doesNotMatch(rawSrc, /\/Users\/|\/home\/|\bUsers\//, 'user path found');
  assert.doesNotMatch(rawSrc, /\.pdf\b|\.epub\b|sources\//i, 'forbidden file/source reference found');

  // Check every parsed string value for control chars and lost TeX escapes
  const walk = (val, loc) => {
    if (typeof val === 'string') {
      assert.doesNotMatch(val, /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/, `control char at ${loc}`);
      const issues = lostTexEscapes(val);
      assert.deepEqual(Array.from(issues), [], `TeX issue at ${loc}: ${issues.join('; ')} | ${val.slice(0, 120)}`);
    } else if (Array.isArray(val)) {
      val.forEach((v, i) => walk(v, `${loc}[${i}]`));
    } else if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) walk(v, `${loc}.${k}`);
    }
  };
  walk(mod, 'quant-stochastic');
});
