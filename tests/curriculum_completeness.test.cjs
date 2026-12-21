/* Whole-curriculum completeness and hygiene verification.
   Run with: node --test tests/curriculum_completeness.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const modulesDir = path.join(root, 'js/modules');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...indexHtml.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)]
  .map(match => match[1].split('?')[0]);

const CURRICULUM_LOAD_RE = /^(?:js\/modules\/.+\.js|js\/(?:self_study_guides|university_walkthroughs|problem_engine|learning_paths)\.js)$/;
const curriculumScripts = scripts.filter(src => CURRICULUM_LOAD_RE.test(src));

const CONTROL_CHAR_RE = /[\x00-\x09\x0b-\x1f\x7f]/;
const FORBIDDEN_PATH_OR_EBOOK_RE = /(?:C:\\|Users\/|sources\/|\.(?:pdf|epub|mobi|djvu)\b)/i;
const ORAL_EXAM_RE = /\boral[\s-]?(?:exam(?:ination|s)?|defense|quiz|interview|barrier|test(?:ing)?)\b|\bviva\s+voce\b/i;

const NEW_MODULE_FILES = [
  'js/modules/m29_quant_stochastic.js',
  'js/modules/m30_quant_ml_risk.js'
];
const ENRICH_FILES = fs.readdirSync(modulesDir)
  .filter(file => file.startsWith('enrich_') && file.endsWith('.js'))
  .sort()
  .map(file => `js/modules/${file}`);

function createVmContext() {
  return vm.createContext({
    window: {},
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
}

function loadFullCurriculum() {
  const ctx = createVmContext();
  for (const src of curriculumScripts) {
    vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, { filename: src });
  }
  return {
    modules: ctx.window.MATH_MODULES || [],
    studyGuides: ctx.window.MATH_SELF_STUDY_GUIDES || {},
    walkthroughs: ctx.window.MATH_UNIVERSITY_WALKTHROUGHS || {},
    learningPaths: ctx.window.MathLearningPaths,
    problemEngine: vm.runInContext('ProblemEngine', ctx)
  };
}

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function hasHtmlOrText(val) {
  if (isNonEmptyString(val)) return true;
  if (val && typeof val === 'object' && isNonEmptyString(val.html)) return true;
  return false;
}

function hasValidMcqExplanation(ex) {
  if (!ex || typeof ex !== 'object') return false;
  if (isNonEmptyString(ex.correctExplanation) || isNonEmptyString(ex.explanation)) return true;
  if (Array.isArray(ex.solution)) {
    return ex.solution.length > 0 && ex.solution.every(isNonEmptyString);
  }
  if (ex.solution && Array.isArray(ex.solution.steps)) {
    return ex.solution.steps.length > 0 && ex.solution.steps.every(isNonEmptyString);
  }
  return false;
}

function hasValidAccept(accept) {
  if (Array.isArray(accept)) {
    return accept.length > 0 && accept.every(item => isNonEmptyString(String(item ?? '')));
  }
  if (typeof accept === 'string') return accept.trim().length > 0;
  if (typeof accept === 'number') return Number.isFinite(accept);
  return false;
}

function collectStrings(value, out = [], where = 'root') {
  if (typeof value === 'string') {
    out.push({ text: value, where });
  } else if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      collectStrings(value[i], out, `${where}[${i}]`);
    }
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectStrings(v, out, `${where}.${k}`);
    }
  }
  return out;
}

function loadDeltaStringsForTargetScripts() {
  const ctx = createVmContext();
  const targetSet = new Set([...ENRICH_FILES, ...NEW_MODULE_FILES]);
  const snapshotMap = () => {
    const map = new Map();
    const modules = ctx.window.MATH_MODULES || [];
    for (const mod of modules) {
      const modId = mod?.id || 'unknown-module';
      for (const topic of mod?.topics || []) {
        const key = `${modId}:${topic?.id || 'unknown-topic'}`;
        const entries = collectStrings(topic, [], key);
        const byPath = new Map();
        for (const entry of entries) {
          byPath.set(entry.where, entry.text);
        }
        map.set(key, byPath);
      }
    }
    return map;
  };

  const results = [];
  for (const src of curriculumScripts) {
    if (!targetSet.has(src)) {
      vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, { filename: src });
      continue;
    }
    const before = snapshotMap();
    vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, { filename: src });
    const after = snapshotMap();

    const added = [];
    for (const [key, fields] of after.entries()) {
      const prevFields = before.get(key);
      for (const [where, text] of fields.entries()) {
        if (!prevFields || prevFields.get(where) !== text) {
          added.push({ key, where, text });
        }
      }
    }
    results.push({ src, added });
  }
  return results;
}

test('every js/modules/*.js file is registered in index.html exactly once before js/engine.js', () => {
  const engineIdx = scripts.indexOf('js/engine.js');
  assert.ok(engineIdx >= 0, 'index.html must include js/engine.js');

  const diskModules = fs.readdirSync(modulesDir)
    .filter(file => file.endsWith('.js'))
    .map(file => `js/modules/${file}`)
    .sort();

  const htmlModules = scripts.filter(src => src.startsWith('js/modules/'));
  const seen = new Map();
  for (const src of htmlModules) {
    seen.set(src, (seen.get(src) || 0) + 1);
  }
  const duplicates = [...seen.entries()].filter(([, count]) => count > 1);
  assert.deepEqual(duplicates, [], `duplicate module scripts in index.html: ${JSON.stringify(duplicates)}`);
  assert.deepEqual([...htmlModules].sort(), diskModules, 'js/modules/ files and index.html script list diverge');

  for (const src of curriculumScripts) {
    const pos = scripts.indexOf(src);
    assert.ok(pos >= 0 && pos < engineIdx, `${src} must appear before js/engine.js`);
  }
  for (const required of ['js/self_study_guides.js', 'js/university_walkthroughs.js', 'js/problem_engine.js', 'js/learning_paths.js']) {
    assert.ok(scripts.includes(required), `index.html missing ${required}`);
    assert.ok(scripts.indexOf(required) < engineIdx, `${required} must load before js/engine.js`);
  }
});

test('curriculum has exactly 30 modules and 179 active topics with complete pedagogy', () => {
  const { modules, studyGuides, walkthroughs } = loadFullCurriculum();
  assert.equal(modules.length, 30, `expected 30 modules, got ${modules.length}`);

  const allTopics = modules.flatMap(mod => (mod.topics || []).map(topic => ({ mod, topic, key: `${mod.id}:${topic.id}` })));
  assert.equal(allTopics.length, 179, `expected 179 topics, got ${allTopics.length}`);

  const activeKeys = new Set(allTopics.map(entry => entry.key));
  const failures = [];

  const totals = {
    modules: modules.length,
    topics: allTopics.length,
    hooks: 0,
    formalDefinitions: 0,
    exercises: 0,
    freeResponse: 0,
    strategySelect: 0,
    fadedExamples: 0,
    fadedBlanks: 0,
    stepBuilder: 0,
    multiPart: 0,
    flashCards: 0,
    stuckGuides: 0,
    selfStudyGuidesInline: 0,
    selfStudyGuidesExternal: 0,
    universityWalkthroughsInline: 0,
    universityWalkthroughsExternal: 0,
    cliffhangers: 0
  };

  for (const { mod, topic, key } of allTopics) {
    // hook
    if (!hasHtmlOrText(topic.hook)) {
      failures.push(`${key}: missing/empty hook`);
    } else {
      totals.hooks++;
    }

    // formalDefinitions >= 2
    if (!Array.isArray(topic.formalDefinitions) || topic.formalDefinitions.length < 2) {
      failures.push(`${key}: formalDefinitions length is ${topic.formalDefinitions?.length ?? 0} (need >= 2)`);
    } else {
      for (let i = 0; i < topic.formalDefinitions.length; i++) {
        const def = topic.formalDefinitions[i];
        if (!def || !isNonEmptyString(def.term) || !isNonEmptyString(def.definition)) {
          failures.push(`${key}: formalDefinitions[${i}] missing term or definition`);
        }
      }
      totals.formalDefinitions += topic.formalDefinitions.length;
    }

    // exercises (MCQ) >= 2
    if (!Array.isArray(topic.exercises) || topic.exercises.length < 2) {
      failures.push(`${key}: exercises length is ${topic.exercises?.length ?? 0} (need >= 2)`);
    } else {
      for (let i = 0; i < topic.exercises.length; i++) {
        const ex = topic.exercises[i];
        if (!ex || !Array.isArray(ex.options) || ex.options.length < 2) {
          failures.push(`${key}: exercises[${i}] needs options.length >= 2`);
        } else if (!Number.isInteger(ex.correctIndex) || ex.correctIndex < 0 || ex.correctIndex >= ex.options.length) {
          failures.push(`${key}: exercises[${i}] invalid correctIndex=${ex.correctIndex} for ${ex.options.length} options`);
        }
        if (!hasValidMcqExplanation(ex)) {
          failures.push(`${key}: exercises[${i}] missing correctExplanation, explanation, or non-empty solution`);
        }
      }
      totals.exercises += topic.exercises.length;
    }

    // freeResponse >= 2
    if (!Array.isArray(topic.freeResponse) || topic.freeResponse.length < 2) {
      failures.push(`${key}: freeResponse length is ${topic.freeResponse?.length ?? 0} (need >= 2)`);
    } else {
      for (let i = 0; i < topic.freeResponse.length; i++) {
        const fr = topic.freeResponse[i];
        if (!fr || !hasValidAccept(fr.accept)) {
          failures.push(`${key}: freeResponse[${i}] invalid accept`);
        }
        if (!fr || !isNonEmptyString(fr.explanation)) {
          failures.push(`${key}: freeResponse[${i}] missing explanation`);
        }
      }
      totals.freeResponse += topic.freeResponse.length;
    }

    // strategySelect >= 1
    if (!Array.isArray(topic.strategySelect) || topic.strategySelect.length < 1) {
      failures.push(`${key}: strategySelect length is ${topic.strategySelect?.length ?? 0} (need >= 1)`);
    } else {
      for (let i = 0; i < topic.strategySelect.length; i++) {
        const ss = topic.strategySelect[i];
        if (!ss || !Array.isArray(ss.options) || ss.options.length < 2) {
          failures.push(`${key}: strategySelect[${i}] needs options.length >= 2`);
        } else if (!Number.isInteger(ss.correctIndex) || ss.correctIndex < 0 || ss.correctIndex >= ss.options.length) {
          failures.push(`${key}: strategySelect[${i}] invalid correctIndex=${ss.correctIndex}`);
        }
        if (!ss || !isNonEmptyString(ss.scenario)) {
          failures.push(`${key}: strategySelect[${i}] missing scenario`);
        }
        if (!ss || !isNonEmptyString(ss.explanation)) {
          failures.push(`${key}: strategySelect[${i}] missing explanation`);
        }
      }
      totals.strategySelect += topic.strategySelect.length;
    }

    // fadedExamples >= 1 with at least 1 given and 1 blank (prompt + accept)
    if (!Array.isArray(topic.fadedExamples) || topic.fadedExamples.length < 1) {
      failures.push(`${key}: fadedExamples length is ${topic.fadedExamples?.length ?? 0} (need >= 1)`);
    } else {
      for (let i = 0; i < topic.fadedExamples.length; i++) {
        const fe = topic.fadedExamples[i];
        if (!fe || !Array.isArray(fe.steps) || fe.steps.length < 2) {
          failures.push(`${key}: fadedExamples[${i}] needs steps array with >= 2 steps`);
          continue;
        }
        const givenSteps = fe.steps.filter(step => step && isNonEmptyString(step.given));
        const blankSteps = fe.steps.filter(step => step && isNonEmptyString(step.prompt) && hasValidAccept(step.accept));
        if (givenSteps.length < 1) {
          failures.push(`${key}: fadedExamples[${i}] needs >= 1 given step`);
        }
        if (blankSteps.length < 1) {
          failures.push(`${key}: fadedExamples[${i}] needs >= 1 blank step (prompt + accept)`);
        }
        totals.fadedBlanks += blankSteps.length;
      }
      totals.fadedExamples += topic.fadedExamples.length;
    }

    // stepBuilder >= 1 OR multiPart >= 1
    const sbLen = Array.isArray(topic.stepBuilder) ? topic.stepBuilder.length : 0;
    const mpLen = Array.isArray(topic.multiPart) ? topic.multiPart.length : 0;
    if (sbLen < 1 && mpLen < 1) {
      failures.push(`${key}: missing both stepBuilder and multiPart (need >= 1 of either)`);
    }
    totals.stepBuilder += sbLen;
    totals.multiPart += mpLen;

    // flashCards >= 3
    if (!Array.isArray(topic.flashCards) || topic.flashCards.length < 3) {
      failures.push(`${key}: flashCards length is ${topic.flashCards?.length ?? 0} (need >= 3)`);
    } else {
      totals.flashCards += topic.flashCards.length;
    }

    // stuckGuide
    if (!hasHtmlOrText(topic.stuckGuide)) {
      failures.push(`${key}: missing/empty stuckGuide`);
    } else {
      totals.stuckGuides++;
    }

    // selfStudyGuide (inline OR external)
    const hasInlineSSG = Boolean(topic.selfStudyGuide);
    const hasExternalSSG = Boolean(studyGuides[key]);
    if (!hasInlineSSG && !hasExternalSSG) {
      failures.push(`${key}: missing selfStudyGuide (inline and MATH_SELF_STUDY_GUIDES)`);
    } else {
      if (hasInlineSSG) totals.selfStudyGuidesInline++;
      if (hasExternalSSG) totals.selfStudyGuidesExternal++;
    }

    // universityWalkthrough (inline OR external)
    const hasInlineUW = Boolean(topic.universityWalkthrough);
    const hasExternalUW = Boolean(walkthroughs[key]);
    if (!hasInlineUW && !hasExternalUW) {
      failures.push(`${key}: missing universityWalkthrough (inline and MATH_UNIVERSITY_WALKTHROUGHS)`);
    } else {
      if (hasInlineUW) totals.universityWalkthroughsInline++;
      if (hasExternalUW) totals.universityWalkthroughsExternal++;
    }

    // cliffhanger (if present, must resolve to active targetModuleId:targetTopicId)
    if (topic.cliffhanger) {
      totals.cliffhangers++;
      const targetKey = `${topic.cliffhanger.targetModuleId}:${topic.cliffhanger.targetTopicId}`;
      if (!activeKeys.has(targetKey)) {
        failures.push(`${key}: cliffhanger target ${targetKey} does not resolve to an active topic`);
      }
    }
  }

  // Print coverage summary table
  const lines = [
    '',
    '=== Curriculum Completeness Summary ===',
    `Modules:                     ${totals.modules}`,
    `Topics:                      ${totals.topics}`,
    `Hooks:                       ${totals.hooks} / ${totals.topics}`,
    `Formal Definitions:          ${totals.formalDefinitions}`,
    `MCQ Exercises:               ${totals.exercises}`,
    `Free Response:               ${totals.freeResponse}`,
    `Strategy Select:             ${totals.strategySelect}`,
    `Faded Examples:              ${totals.fadedExamples} (${totals.fadedBlanks} blanks)`,
    `Step Builder:                ${totals.stepBuilder}`,
    `Multi-Part:                  ${totals.multiPart}`,
    `Flash Cards:                 ${totals.flashCards}`,
    `Stuck Guides:                ${totals.stuckGuides} / ${totals.topics}`,
    `Self-Study Guides (inline):  ${totals.selfStudyGuidesInline}`,
    `Self-Study Guides (ext):     ${totals.selfStudyGuidesExternal}`,
    `Uni Walkthroughs (inline):   ${totals.universityWalkthroughsInline}`,
    `Uni Walkthroughs (ext):      ${totals.universityWalkthroughsExternal}`,
    `Cliffhangers:                ${totals.cliffhangers}`,
    `Defects found:               ${failures.length}`,
    '=======================================',
    ''
  ];
  console.log(lines.join('\n'));

  assert.equal(failures.length, 0, `Curriculum completeness defects (${failures.length}):\n${failures.join('\n')}`);
});

test('every enrich_*.js and m29/m30 file passes control-char, path/ebook, and oral-exam hygiene', () => {
  const deltas = loadDeltaStringsForTargetScripts();
  const checkedFiles = deltas.map(d => d.src);
  for (const expected of [...ENRICH_FILES, ...NEW_MODULE_FILES]) {
    assert.ok(checkedFiles.includes(expected), `did not inspect ${expected}`);
  }

  const violations = [];
  for (const { src, added } of deltas) {
    for (const { where, text } of added) {
      const ctrl = text.match(CONTROL_CHAR_RE);
      if (ctrl) {
        const code = ctrl[0].charCodeAt(0).toString(16).padStart(2, '0');
        violations.push(`${src} -> ${where}: control character \\x${code}`);
      }
      const pathMatch = text.match(FORBIDDEN_PATH_OR_EBOOK_RE);
      if (pathMatch) {
        violations.push(`${src} -> ${where}: forbidden path/ebook token "${pathMatch[0]}"`);
      }
      const oralMatch = text.match(ORAL_EXAM_RE);
      if (oralMatch) {
        violations.push(`${src} -> ${where}: oral-exam wording "${oralMatch[0]}"`);
      }
    }
  }

  assert.equal(violations.length, 0, `Hygiene violations (${violations.length}):\n${violations.join('\n')}`);
});
