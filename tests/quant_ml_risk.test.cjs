/* Verification suite for js/modules/m30_quant_ml_risk.js
   Run with: node --test tests/quant_ml_risk.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const modulesDir = path.join(root, 'js/modules');
const m30Path = path.join(modulesDir, 'm30_quant_ml_risk.js');
const m29Path = path.join(modulesDir, 'm29_quant_stochastic.js');
const enginePath = path.join(root, 'js/problem_engine.js');

const M30_TOPIC_IDS = [
  'kelly-sharpe-drawdowns',
  'factor-models-risk-decomposition',
  'microstructure-execution-impact',
  'financial-ml-leakage-overfitting',
  'model-uncertainty-regime-shifts'
];

const EXPECTED_M29_TOPIC_IDS = new Set([
  'applied-convex-optimization',
  'statistical-inference-rigor',
  'time-series-stationarity',
  'monte-carlo-variance-reduction'
]);

function loadEnv() {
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

  // Load existing modules referenced by foundationRefs plus topic_extensions.js.
  const baseFiles = [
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
    'm_mathematical_meaning.js',
    'm_landau_math.js',
    'topic_extensions.js'
  ];
  for (const file of baseFiles) {
    const full = path.join(modulesDir, file);
    if (fs.existsSync(full)) {
      vm.runInContext(fs.readFileSync(full, 'utf8'), ctx, { filename: file });
    }
  }

  const m29Present = fs.existsSync(m29Path);
  if (m29Present) {
    vm.runInContext(fs.readFileSync(m29Path, 'utf8'), ctx, { filename: 'm29_quant_stochastic.js' });
  }

  vm.runInContext(fs.readFileSync(m30Path, 'utf8'), ctx, { filename: 'm30_quant_ml_risk.js' });
  vm.runInContext(fs.readFileSync(enginePath, 'utf8'), ctx, { filename: 'problem_engine.js' });

  const mod30 = ctx.window.MATH_MODULES.find(m => m && m.id === 'quant-ml-risk');
  assert.ok(mod30, 'quant-ml-risk module must register in window.MATH_MODULES');

  return {
    modules: ctx.window.MATH_MODULES,
    mod30,
    m29Present,
    problemEngine: vm.runInContext('ProblemEngine', ctx),
    rawSrc: fs.readFileSync(m30Path, 'utf8')
  };
}

function nonempty(val, label) {
  assert.equal(typeof val, 'string', `${label} must be a string`);
  assert.ok(val.trim().length > 0, `${label} must be non-empty`);
}

function htmlField(obj, label) {
  assert.ok(obj && typeof obj === 'object', `${label} must be an object with html`);
  nonempty(obj.html, `${label}.html`);
  return obj.html;
}

function lostTexEscapes(str) {
  const hits = [];
  if (/(?<![\\a-zA-Z])(?:rac\{|qrt\{|ext\{|dot\b|imes\b|\bight\b|\beft\b)/.test(str)) {
    hits.push('corrupted-tex-token');
  }
  // Mask escaped literal dollars (\$), extract display math ($$...$$), then inline math ($...$).
  const masked = str.replace(/\\\$/g, 'USD_LITERAL');
  const mathSpans = [];
  const withoutDisplay = masked.replace(/\$\$([\s\S]*?)\$\$/g, (_, body) => {
    mathSpans.push(body);
    return ' ';
  });
  const withoutInline = withoutDisplay.replace(/\$([^$]+)\$/g, (_, body) => {
    mathSpans.push(body);
    return ' ';
  });
  if (withoutInline.includes('$')) {
    hits.push('unbalanced-dollar-delimiter');
  }
  for (const body of mathSpans) {
    if (/(?<![\\a-zA-Z])(?:frac|sqrt|text|cdot|times|div|implies|iff|neq|geq|leq|ln|sum|int|inf|max|arg|mathrm|mathbb|mathbf|boldsymbol)\b/.test(body)) {
      hits.push(`unescaped-command-in:$${body}$`);
    }
  }
  return hits;
}

test('module metadata, topic IDs, and scope disclaimer match specification', () => {
  const { mod30 } = loadEnv();
  assert.equal(mod30.id, 'quant-ml-risk');
  assert.equal(mod30.order, 30);
  assert.equal(mod30.title, 'Risk Sizing, Factors, Microstructure, and Financial ML Rigor');
  nonempty(mod30.description, 'mod30.description');
  assert.equal(mod30.topics.length, 5);
  assert.deepEqual(Array.from(mod30.topics, t => t.id), M30_TOPIC_IDS);

  for (const topic of mod30.topics) {
    assert.match(
      topic.whyExists.html,
      /not investment advice|do not constitute investment advice/i,
      `${topic.id} must include explicit non-investment-advice scope disclaimer`
    );
  }
});

test('all 5 topics meet the full transferable completeness rubric', () => {
  const { mod30, modules, m29Present } = loadEnv();
  const knownKeys = new Set();
  for (const m of modules) {
    for (const t of (m.topics || [])) knownKeys.add(`${m.id}:${t.id}`);
  }

  for (const topic of mod30.topics) {
    const loc = `quant-ml-risk:${topic.id}`;
    nonempty(topic.title, `${loc}.title`);
    nonempty(topic.description, `${loc}.description`);

    htmlField(topic.hook, `${loc}.hook`);
    htmlField(topic.whyExists, `${loc}.whyExists`);
    htmlField(topic.concept, `${loc}.concept`);
    htmlField(topic.definition, `${loc}.definition`);
    htmlField(topic.stuckGuide, `${loc}.stuckGuide`);

    // formalDefinitions: 2 cards
    assert.equal(topic.formalDefinitions.length, 2, `${loc}.formalDefinitions count`);
    for (const [i, card] of topic.formalDefinitions.entries()) {
      nonempty(card.term, `${loc}.formalDefinitions[${i}].term`);
      nonempty(card.symbol, `${loc}.formalDefinitions[${i}].symbol`);
      nonempty(card.definition, `${loc}.formalDefinitions[${i}].definition`);
    }

    // selfStudyGuide: 4 cards
    assert.ok(topic.selfStudyGuide && topic.selfStudyGuide.cards.length === 4, `${loc}.selfStudyGuide.cards`);
    nonempty(topic.selfStudyGuide.title, `${loc}.selfStudyGuide.title`);
    nonempty(topic.selfStudyGuide.intro, `${loc}.selfStudyGuide.intro`);
    assert.deepEqual(
      Array.from(topic.selfStudyGuide.cards, c => c.title),
      ['Core Task', 'Method', 'Contrasting/Limiting Case', 'When This Method Fails'],
      `${loc}.selfStudyGuide card titles`
    );
    topic.selfStudyGuide.cards.forEach((c, i) => nonempty(c.content, `${loc}.selfStudyGuide.cards[${i}].content`));

    // universityWalkthrough: 3 sections
    assert.ok(topic.universityWalkthrough && topic.universityWalkthrough.sections.length === 3, `${loc}.universityWalkthrough.sections`);
    nonempty(topic.universityWalkthrough.title, `${loc}.universityWalkthrough.title`);
    nonempty(topic.universityWalkthrough.intro, `${loc}.universityWalkthrough.intro`);
    assert.deepEqual(
      Array.from(topic.universityWalkthrough.sections, s => s.title),
      ['Core Argument', 'Worked Transfer Chain', 'Check for Understanding'],
      `${loc}.universityWalkthrough section titles`
    );
    topic.universityWalkthrough.sections.forEach((s, i) => nonempty(s.content, `${loc}.universityWalkthrough.sections[${i}].content`));

    // examples: 2 worked examples, >= 1 predict step each
    assert.equal(topic.examples.length, 2, `${loc}.examples count`);
    for (const [i, ex] of topic.examples.entries()) {
      nonempty(ex.title, `${loc}.examples[${i}].title`);
      nonempty(ex.problem, `${loc}.examples[${i}].problem`);
      assert.ok(Array.isArray(ex.steps) && ex.steps.length >= 2, `${loc}.examples[${i}].steps`);
      assert.ok(
        ex.steps.some(st => typeof st.predict === 'string' && st.predict.trim().length > 10),
        `${loc}.examples[${i}] must include at least one predict self-explanation step`
      );
    }

    // exercises: 2 MCQs with 4 distinct options and full wrongExplanations
    assert.equal(topic.exercises.length, 2, `${loc}.exercises count`);
    for (const [i, ex] of topic.exercises.entries()) {
      assert.equal(ex.options.length, 4, `${loc}.exercises[${i}].options`);
      assert.equal(new Set(ex.options).size, 4, `${loc}.exercises[${i}] options must be distinct`);
      assert.ok(Number.isInteger(ex.correctIndex) && ex.correctIndex >= 0 && ex.correctIndex < 4);
      nonempty(ex.hint, `${loc}.exercises[${i}].hint`);
      nonempty(ex.correctExplanation, `${loc}.exercises[${i}].correctExplanation`);
      for (let k = 0; k < 4; k++) {
        if (k !== ex.correctIndex) {
          nonempty(ex.wrongExplanations && ex.wrongExplanations[k], `${loc}.exercises[${i}].wrongExplanations[${k}]`);
        }
      }
    }

    // freeResponse: 2 numeric items
    assert.equal(topic.freeResponse.length, 2, `${loc}.freeResponse count`);
    for (const [i, fr] of topic.freeResponse.entries()) {
      nonempty(fr.question, `${loc}.freeResponse[${i}].question`);
      assert.ok(Array.isArray(fr.accept) && fr.accept.length > 0, `${loc}.freeResponse[${i}].accept`);
      nonempty(fr.hint, `${loc}.freeResponse[${i}].hint`);
      nonempty(fr.explanation, `${loc}.freeResponse[${i}].explanation`);
      nonempty(fr.solution, `${loc}.freeResponse[${i}].solution`);
    }

    // strategySelect: 1 item
    assert.equal(topic.strategySelect.length, 1, `${loc}.strategySelect count`);
    const ss = topic.strategySelect[0];
    nonempty(ss.difficulty, `${loc}.strategySelect[0].difficulty`);
    nonempty(ss.scenario, `${loc}.strategySelect[0].scenario`);
    assert.equal(ss.options.length, 4, `${loc}.strategySelect[0].options`);
    assert.equal(new Set(ss.options).size, 4, `${loc}.strategySelect[0] options must be distinct`);
    assert.ok(Number.isInteger(ss.correctIndex) && ss.correctIndex >= 0 && ss.correctIndex < 4);
    nonempty(ss.explanation, `${loc}.strategySelect[0].explanation`);
    for (let k = 0; k < 4; k++) {
      if (k !== ss.correctIndex) {
        nonempty(ss.wrongExplanations && ss.wrongExplanations[k], `${loc}.strategySelect[0].wrongExplanations[${k}]`);
      }
    }

    // fadedExamples: 1 item with 3 steps (step 1 given, steps 2-3 prompts)
    assert.equal(topic.fadedExamples.length, 1, `${loc}.fadedExamples count`);
    const fe = topic.fadedExamples[0];
    nonempty(fe.problem, `${loc}.fadedExamples[0].problem`);
    assert.equal(fe.steps.length, 3, `${loc}.fadedExamples[0].steps`);
    nonempty(fe.steps[0].given, `${loc}.fadedExamples[0].steps[0].given`);
    for (const idx of [1, 2]) {
      assert.equal(fe.steps[idx].given, undefined);
      nonempty(fe.steps[idx].prompt, `${loc}.fadedExamples[0].steps[${idx}].prompt`);
      assert.ok(Array.isArray(fe.steps[idx].accept) && fe.steps[idx].accept.length > 0);
      nonempty(fe.steps[idx].explanation, `${loc}.fadedExamples[0].steps[${idx}].explanation`);
      nonempty(fe.steps[idx].wrongHint, `${loc}.fadedExamples[0].steps[${idx}].wrongHint`);
    }

    // stepBuilder: 1 item with 4 flat steps
    assert.equal(topic.stepBuilder.length, 1, `${loc}.stepBuilder count`);
    const sb = topic.stepBuilder[0];
    assert.equal(sb.steps.length, 4, `${loc}.stepBuilder[0].steps`);
    sb.steps.forEach((st, i) => {
      nonempty(st.content, `${loc}.stepBuilder[0].steps[${i}].content`);
      assert.equal(st.steps, undefined, `${loc}.stepBuilder step must be flat`);
    });

    // flashCards: 3 cards (define, why, how)
    assert.equal(topic.flashCards.length, 3, `${loc}.flashCards count`);
    assert.deepEqual(Array.from(topic.flashCards, c => c.type), ['define', 'why', 'how'], `${loc}.flashCards types`);
    topic.flashCards.forEach((c, i) => {
      nonempty(c.front, `${loc}.flashCards[${i}].front`);
      nonempty(c.back, `${loc}.flashCards[${i}].back`);
    });

    // cliffhanger: plain text without raw HTML or $ delimiters
    assert.ok(topic.cliffhanger, `${loc}.cliffhanger`);
    for (const key of ['question', 'targetModuleId', 'targetTopicId', 'label']) {
      nonempty(topic.cliffhanger[key], `${loc}.cliffhanger.${key}`);
      assert.doesNotMatch(topic.cliffhanger[key], /[<>]/, `${loc}.cliffhanger.${key} must not contain HTML`);
      assert.doesNotMatch(topic.cliffhanger[key], /\$/, `${loc}.cliffhanger.${key} must not contain $ delimiters`);
    }
    const chKey = `${topic.cliffhanger.targetModuleId}:${topic.cliffhanger.targetTopicId}`;
    assert.ok(knownKeys.has(chKey), `${loc}.cliffhanger points to missing ${chKey}`);

    // foundationRefs check (existing modules + exact spec IDs for quant-stochastic if absent)
    assert.ok(Array.isArray(topic.foundationRefs) && topic.foundationRefs.length === 3, `${loc}.foundationRefs`);
    for (const ref of topic.foundationRefs) {
      const refKey = `${ref.moduleId}:${ref.topicId}`;
      nonempty(ref.note, `${loc}.foundationRefs(${refKey}).note`);
      if (ref.moduleId === 'quant-stochastic' && !m29Present) {
        assert.ok(EXPECTED_M29_TOPIC_IDS.has(ref.topicId), `${loc} unexpected quant-stochastic topicId ${ref.topicId}`);
      } else {
        assert.ok(knownKeys.has(refKey), `${loc} foundationRef points to missing ${refKey}`);
      }
    }
  }
});

test('all numeric freeResponse and fadedExamples answers match independent derivations and reject wrong inputs', () => {
  const { mod30, problemEngine } = loadEnv();
  const byId = Object.fromEntries(mod30.topics.map(t => [t.id, t]));

  // Independent first-principles calculations
  const freeResponseChecks = {
    'kelly-sharpe-drawdowns': [
      0.5 - 0.5 / 2,                 // Binary Kelly p=0.5, q=0.5, b=2 => 0.25
      0.10 * Math.sqrt(256)          // Daily SR 0.10 * sqrt(256) => 1.6
    ],
    'factor-models-risk-decomposition': [
      0.8 ** 2 * 0.25 ** 2 + 0.15 ** 2,                          // 0.04 + 0.0225 = 0.0625
      0.20 ** 2 + 0.20 ** 2 + 2 * 0.5 * 0.20 * 0.20              // 0.12
    ],
    'microstructure-execution-impact': [
      ((10005 - 9995) / 10000) * 10000,                          // 10 bps (exact integer cents)
      0.5 * 0.04 * Math.sqrt(0.04) * 10000                       // 40 bps
    ],
    'financial-ml-leakage-overfitting': [
      Number((1 - 0.9 ** 10).toFixed(3)),                        // 0.651
      0.05 / 25                                                  // 0.002
    ],
    'model-uncertainty-regime-shifts': [
      (0.04 ** 2 * 200 + (0.05 - 0.04 ** 2) * 100) / 0.05,       // 103.2
      2 * 0.5 - 0.5 ** 2                                         // 0.75
    ]
  };

  for (const [topicId, expectedList] of Object.entries(freeResponseChecks)) {
    const topic = byId[topicId];
    assert.equal(topic.freeResponse.length, expectedList.length);
    expectedList.forEach((val, idx) => {
      const fr = topic.freeResponse[idx];
      const tol = fr.tolerance ?? 0;
      assert.equal(
        problemEngine.checkAnswer(String(val), fr.accept, fr.type, tol),
        true,
        `${topicId}.freeResponse[${idx}] rejected derived value ${val}`
      );
      for (const alt of fr.accept) {
        assert.equal(
          problemEngine.checkAnswer(String(alt), fr.accept, fr.type, tol),
          true,
          `${topicId}.freeResponse[${idx}] rejected alternate accept ${alt}`
        );
      }
      assert.equal(
        problemEngine.checkAnswer(String(val + 10), fr.accept, fr.type, tol),
        false,
        `${topicId}.freeResponse[${idx}] accepted wrong value ${val + 10}`
      );
      assert.equal(
        problemEngine.checkAnswer('999999', fr.accept, fr.type, tol),
        false,
        `${topicId}.freeResponse[${idx}] accepted bogus value 999999`
      );
    });
  }

  const fadedChecks = {
    'kelly-sharpe-drawdowns': [0.45 / 1.5, 0.55 - 0.45 / 1.5],            // 0.3, 0.25
    'factor-models-risk-decomposition': [1.2 ** 2 * 0.01, 1.44 * 0.01 + 0.0056], // 0.0144, 0.02
    'microstructure-execution-impact': [Math.sqrt(9), 15 * Math.sqrt(9)], // 3, 45
    'financial-ml-leakage-overfitting': [3 + 3, 60 - 10 - 6 - 2],         // 6, 42
    'model-uncertainty-regime-shifts': [0.001 / (0.001 + 0.004), 0.2 * 0.20 + 0.8 * 0.05] // 0.2, 0.08
  };

  for (const [topicId, expectedList] of Object.entries(fadedChecks)) {
    const fe = byId[topicId].fadedExamples[0];
    expectedList.forEach((val, i) => {
      const step = fe.steps[i + 1];
      const tol = step.tolerance ?? 0;
      assert.equal(
        problemEngine.checkAnswer(String(val), step.accept, step.type, tol),
        true,
        `${topicId}.fadedExamples[0].steps[${i + 1}] rejected derived value ${val}`
      );
      for (const alt of step.accept) {
        assert.equal(
          problemEngine.checkAnswer(String(alt), step.accept, step.type, tol),
          true,
          `${topicId}.fadedExamples[0].steps[${i + 1}] rejected alternate ${alt}`
        );
      }
      assert.equal(
        problemEngine.checkAnswer(String(val + 7), step.accept, step.type, tol),
        false,
        `${topicId}.fadedExamples[0].steps[${i + 1}] accepted wrong value ${val + 7}`
      );
    });
  }

  // Independent check of exact worked-example constants cited in prose
  const g02 = 0.6 * Math.log(1.2) + 0.4 * Math.log(0.8);
  const g04 = 0.6 * Math.log(1.4) + 0.4 * Math.log(0.6);
  const g05 = 0.6 * Math.log(1.5) + 0.4 * Math.log(0.5);
  assert.ok(g02 > 0.02 && g02 < 0.021);
  assert.ok(g04 < 0 && g04 > -0.003);
  assert.ok(g05 < -0.03 && g05 > -0.035);

  let varMult = 1;
  for (let k = 1; k < 12; k++) varMult += 2 * (1 - k / 12) * Math.pow(0.5, k);
  assert.ok(Math.abs(varMult - 2.667) < 0.001);
  assert.ok(Math.abs((0.5 * Math.sqrt(12)) / Math.sqrt(varMult) - 1.061) < 0.002);

  assert.ok(Math.abs((1 - Math.pow(0.95, 20)) - 0.6415) < 0.001);
  assert.ok(Math.abs((50 - 4 - 20 * Math.sqrt(10)) - (-17.25)) < 0.01);

  // Exact CDF for Student-t with df=4: F(x) = 1/2 + x/(2*sqrt(x^2+4)) * (1 + 2/(x^2+4))
  const x = 4 * Math.SQRT2;
  const pT4UnitTail = 0.5 - (x / (2 * Math.sqrt(x * x + 4))) * (1 + 2 / (x * x + 4));
  assert.ok(Math.abs(pT4UnitTail - 0.0024065) < 1e-5);
});

test('ProblemEngine renders stepBuilder, strategySelect, and fadedExamples cleanly', () => {
  const { mod30, problemEngine } = loadEnv();
  for (const topic of mod30.topics) {
    const sbHtml = problemEngine.renderStepBuilder(topic.stepBuilder, mod30.id, topic.id);
    assert.ok(!/\bundefined\b/.test(sbHtml), `${topic.id} stepBuilder rendered undefined`);
    assert.ok(sbHtml.includes(topic.stepBuilder[0].question), `${topic.id} stepBuilder dropped question`);

    const ssHtml = problemEngine.renderStrategySelect(topic.strategySelect, mod30.id, topic.id);
    assert.ok(!/\bundefined\b/.test(ssHtml), `${topic.id} strategySelect rendered undefined`);
    assert.ok(ssHtml.includes(topic.strategySelect[0].scenario), `${topic.id} strategySelect dropped scenario`);

    const feHtml = problemEngine.renderFadedExamples(topic.fadedExamples, mod30.id, topic.id);
    assert.ok(!/\bundefined\b/.test(feHtml), `${topic.id} fadedExamples rendered undefined`);
    assert.ok(feHtml.includes(topic.fadedExamples[0].problem), `${topic.id} fadedExamples dropped problem`);
  }
});

test('zero control chars, zero lost TeX escapes, zero local paths, and zero forbidden references', () => {
  const { mod30, rawSrc } = loadEnv();

  assert.doesNotMatch(rawSrc, /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/, 'control char in source file');
  assert.doesNotMatch(rawSrc, /[A-Za-z]:\\/, 'Windows path found in source');
  assert.doesNotMatch(rawSrc, /\/Users\/|\/home\//i, 'POSIX home path found in source');
  assert.doesNotMatch(rawSrc, /\.pdf\b|\.epub\b|sources\//i, 'source artifact reference found');
  assert.doesNotMatch(rawSrc, /—/, 'em dash found in source');
  assert.doesNotMatch(rawSrc, /\bnot\s+only\b|\bnot\s+[^.,;]{1,40},\s*but\b/i, 'anti-thesis construction found');
  assert.doesNotMatch(rawSrc, /\b(tapestry|delve|landscape|paradigm|nuance|symphony|intersection|facet|testament)\b/i, 'Kill List word found');
  assert.doesNotMatch(rawSrc, /\b(I believe|I think|It is important to note|Interestingly|Crucially|Ultimately though|It serves to highlight)\b/i, 'banned phrase found');

  const walk = (val, loc) => {
    if (typeof val === 'string') {
      assert.doesNotMatch(val, /[\u0000-\u0009\u000B\u000C\u000E-\u001F]/, `control char in ${loc}`);
      const bad = lostTexEscapes(val);
      assert.deepEqual(bad, [], `lost TeX escape in ${loc}: ${bad.join(', ')}`);
    } else if (Array.isArray(val)) {
      val.forEach((v, i) => walk(v, `${loc}[${i}]`));
    } else if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) walk(v, `${loc}.${k}`);
    }
  };
  walk(mod30, 'quant-ml-risk');
});

/* The tests above read the base file alone. This one reads the course as the site loads it. */
test('the deepened topics add practice, explanations, and checks to every topic', () => {
  const { loadCurriculum } = require('../tools/check_content.cjs');
  const course = loadCurriculum().MATH_MODULES.find(m => m.id === 'quant-ml-risk');
  const { mod30: base } = loadEnv();
  assert.deepEqual(Array.from(course.topics, t => t.id), M30_TOPIC_IDS);

  const counts = { exercises: 6, freeResponse: 12, strategySelect: 2, flashCards: 6, multiPart: 1, prereqRecap: 3, formalDefinitions: 5, examples: 3, verificationHabits: 4, counterexamples: 2 };
  course.topics.forEach((topic, i) => {
    const loc = `quant-ml-risk:${topic.id}`;
    for (const [field, count] of Object.entries(counts)) assert.equal(topic[field].length, count, `${loc}.${field} count`);

    // Saved review schedules store positions, so the first items must stay where they were.
    for (const field of ['exercises', 'freeResponse', 'flashCards']) {
      base.topics[i][field].forEach((item, k) => assert.equal(topic[field][k].question || topic[field][k].front, item.question || item.front, `${loc}.${field}[${k}] moved`));
    }
    assert.ok(topic.concept.html.length > base.topics[i].concept.html.length + 2000, `${loc} has new explanation sections`);
    assert.ok(topic.examples[2].steps.some(s => s.predict), `${loc}.examples[2] must ask for a prediction`);
    assert.ok(topic.multiPart[0].parts.length >= 4, `${loc}.multiPart[0].parts`);

    for (const item of [...topic.freeResponse.slice(2), ...topic.multiPart[0].parts]) {
      assert.equal(typeof item.verify, 'function', `${loc} numeric answer without verify`);
      const value = item.verify();
      assert.ok(Math.abs(value - item.accept[0]) <= item.tolerance + 1e-9, `${loc}: verify gives ${value}, the answer is ${item.accept[0]}`);
    }
  });
});
