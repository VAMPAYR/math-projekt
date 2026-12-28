// Checks authored curriculum: node tools/check_content.cjs [module-id ...]
// Loads the curriculum in a sandbox, then verifies schema, numeric answers, TeX, and wording.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const EM_DASH = /\u2014|\\u2014|&mdash;|&#8212;|&#x2014;/i;
const BANNED = /\b(delv(?:e|es|ed|ing)|tapestr(?:y|ies)|paradigms?|symphon(?:y|ies)|testaments?|nuanc(?:e|es|ed)|facets?|journeys?|furthermore|moreover|consequently|subsequently|nevertheless|nonetheless|thereby|whereby|wherein|underpin\w*|underscor\w*|bolster\w*|cornerstone|bedrock|holistic|synergy|multifaceted|intricate|meticulous|groundbreaking|innovative|transformative|cutting-edge|unprecedented|profound|compelling|captivating|undeniably|fundamentally|essentially|ultimately|interestingly|crucial(?:ly)?|effortless(?:ly)?|seamless(?:ly)?|empower\w*|pivotal|arguably|potentially|utiliz\w*|leverag(?:es|ing)|foster\w*|facilitat\w*|streamlin(?:ed|ing)|deep\s+dive|dive\s+in(?:to)?|master(?:ing)?\s+the\s+art\s+of|game.changer|let(?:'s| us)\s+(?:dive|explore|unpack)|not\s+merely|not\s+only\b[^.!?\n]{0,160}\bbut(?:\s+also)?)\b|(?<!\bloss[\s-]+)\blandscapes?\b|\u2014|\\u2014|&mdash;|&#8212;|&#x2014;|it(?:'s| is) important to note|it(?:'s| is) worth noting|(?:it\s+)?serves?\s+to\s+highlight/i;
/* Worn-out phrases of machine-made prose. Say the plain thing instead: so, gives, means that, use. */
const CLICHE = /\b(thus|hence|ensur(?:e|es|ing)|unlock(?:s|ing)?|toolkit|cleanly|silently|genuinely|buckle up|picture this|here(?:'s| is) the (?:thing|kicker|catch|twist)|at its core|in a nutshell|in today's|(?:key|main) takeaway|the bottom line is|let that sink in|it turns out|simply put|look no further|a (?:world|wealth|plethora|myriad) of|embark(?:s|ed|ing)?\s+on|ever-evolving|beacon\s+of|realm\s+of|pav(?:e|es|ed|ing)\s+the\s+way|bridg(?:e|es|ed|ing)\s+the\s+gap|unleash\w*|needless\s+to\s+say|at\s+the\s+end\s+of\s+the\s+day|not\s+just\b[^.!?\n]{0,120}\bbut\s+also|not\s+simply\b[^.!?\n]{0,120}\bbut|(?:is|are) not just \w[^.]{0,60}\. (?:It|They) (?:is|are))\b/i;
const LOST_ESCAPE = /[\x00-\x08\x0b\x0c\x0e-\x1f]|(?<![\\a-zA-Z])(?:rac\{|imes\b|heta\b|ext\{|abla\b|artial\b)/;

/* wanted can leave files out, so that a tool for one course does not depend on a file that someone else is writing. */
function loadCurriculum(wanted = () => true) {
  const context = { console, setTimeout: () => 0 };
  context.window = context;
  context.document = { addEventListener() {}, querySelectorAll: () => [], getElementById: () => null };
  vm.createContext(context);
  const scripts = [...read('index.html').matchAll(/src="((?:js\/modules\/[^?"]+|js\/self_study_guides\.js|js\/university_walkthroughs\.js))/g)].map(match => match[1]).filter(wanted);
  for (const script of scripts) vm.runInContext(read(script), context, { filename: script });
  const load = file => { try { vm.runInContext(read(file), context, { filename: file }); } catch (error) { /* needs a browser */ } };
  ['js/learning_paths.js', 'js/expression_check.js', 'js/lesson_library.js', 'js/problem_help.js', 'js/problem_engine.js'].forEach(load);
  context.ProblemEngine = vm.runInContext('typeof ProblemEngine === "undefined" ? null : ProblemEngine', context);
  if (!context.ProblemEngine) throw new Error('js/problem_engine.js did not load');
  return context;
}

function katexRenderer() {
  const module = { exports: {} };
  const scope = vm.createContext({ module, exports: module.exports, console });
  vm.runInContext(read('vendor/katex/katex.min.js'), scope);
  return module.exports;
}

const mathTex = (() => {
  const scope = vm.createContext({ window: {} });
  vm.runInContext(read('js/sdk/tex.js'), scope);
  return scope.window.MathTex;
})();

/* Keyboard notation that must stand between dollar signs, so that a learner sees a root, a power, or a stacked fraction. */
const UNIT = '(?:k|c|m|n|M|µ|μ)?(?:m|g|s|h|L|rad|J|N|W|V|F|C|S|T|K|A|mol|Pa|Hz|eV|min|ft|mi|lb|gal|day|week|year|hour)';
const UNITS = new RegExp(`(?<![A-Za-z])${UNIT}[²³]?(?:·${UNIT})?/\\(?${UNIT}(?:[²³]|\\^\\d)?(?![A-Za-z])`, 'g');
const TYPED = [
  ['a root', /\bsqrt\b|√/],
  ['a power', /[A-Za-z0-9)]\^[\d({A-Za-z-]/],
  ['a product', /[A-Za-z0-9)]\s?\*\s?[A-Za-z0-9(]/],
  ['a fraction', /\b(?:opp|adj|hyp|opposite|adjacent|rise|sin|cos|tan)\s?\/\s?[a-z]|^\s*\d+\/\d+\.?\s*$/i],
  ['a Greek letter', /\d\s*pi\b|\bpi\s?[*/]|\b(?:sin|cos|tan)\s?\(?theta\b/],
  ['a limit', /[a-z]\s?->\s?(?:\d|infinity)/],
  ['an index', /(?<![\w./-])[a-zA-Z]_\{?[a-z0-9]\}?(?![\w.])/]
];
function checkNotation(text, where, errors) {
  if (typeof text !== 'string') return;
  for (const match of text.matchAll(/\$\$([\s\S]*?)\$\$|\$((?:\\\$|[^$])+?)\$/g)) {
    for (const { src } of mathTex.openSlashes(normalizeTex(match[1] ?? match[2]))) errors.push(`${where}: unclear fraction "${src}"; write \\frac{}{}`);
  }
  /* In "Write it as <a,b,c>." a browser finds a tag of that name and shows nothing. */
  const lost = text.replace(/\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$])+?\$/g, ' ').match(/<\/?[a-zA-Z][a-zA-Z0-9]*[^a-zA-Z0-9\s/>][^<>]*>/);
  if (lost) errors.push(`${where}: a browser reads "${lost[0]}" as a tag and hides it; write &lt; and &gt;`);
  const prose = text.replace(/<svg[\s\S]*?<\/svg>|<code\b[^>]*>[\s\S]*?<\/code>|\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$])+?\$|<[^>]*>|&[a-z]+;|\{\{\d+\}\}/g, ' # ').replace(UNITS, ' ');
  for (const [what, rule] of TYPED) {
    const found = prose.match(rule);
    if (found) errors.push(`${where}: ${what} in plain text near "${prose.slice(Math.max(0, found.index - 20), found.index + 25).trim()}"; put it between dollar signs`);
  }
}

const normalizeTex = tex => tex.replace(/&lt;/g, '\\lt ').replace(/&gt;/g, '\\gt ').replace(/&amp;/g, '&').trim();

const stripProse = text => text.replace(/<svg[\s\S]*?<\/svg>|<code\b[^>]*>[\s\S]*?<\/code>|\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$])+?\$|<[^>]+>/g, ' ');

function checkHygiene(text, where, errors) {
  if (typeof text !== 'string') return;
  if (LOST_ESCAPE.test(text)) errors.push(`${where}: a TeX command lost its backslash; use String.raw`);
  const dash = text.match(EM_DASH);
  if (dash) errors.push(`${where}: em dash "${dash[0]}" is not allowed; use a colon, semicolon, or separate sentence`);
  const banned = stripProse(text).replace(new RegExp(EM_DASH.source, 'gi'), ' ').match(BANNED);
  if (banned) errors.push(`${where}: wording "${banned[0]}" is on the avoid list`);
}

function checkText(text, where, katex, errors) {
  if (typeof text !== 'string') { errors.push(`${where}: expected text`); return; }
  checkHygiene(text, where, errors);
  const prose = text.replace(/\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$])+?\$/g, ' ');
  const cliche = stripProse(text).match(CLICHE);
  if (cliche) errors.push(`${where}: wording "${cliche[0]}" is on the avoid list`);
  if (prose.replace(/\\\$/g, '').includes('$')) errors.push(`${where}: unbalanced $ delimiter`);
  if (/\\(?:frac|sqrt|int|sum|vec|mathbf|mathrm|omega|theta|pi|partial|nabla|text)\b/.test(prose)) errors.push(`${where}: TeX outside $...$`);
  for (const match of text.matchAll(/\$\$([\s\S]*?)\$\$|\$((?:\\\$|[^$])+?)\$/g)) {
    const tex = match[1] ?? match[2];
    if (/[a-zA-Z0-9)}]<[a-zA-Z]/.test(tex)) errors.push(`${where}: put spaces around < in "${tex}"`);
    // Three plain words in a row inside math mean that a currency dollar opened it by mistake.
    const words = tex.replace(/\\(?:text|mathrm|operatorname|textbf|textit)\*?\{[^}]*\}|\\[a-zA-Z]+/g, '#');
    if (/(?:^|[^a-zA-Z#])[a-z]{2,} +[a-z]{2,} +[a-z]{2,}/i.test(words)) errors.push(`${where}: words inside math in "${tex.slice(0, 60)}"; write "3 dollars" or escape the dollar sign`);
    try { katex.renderToString(mathTex.stack(normalizeTex(tex)), { throwOnError: true, strict: 'ignore' }); }
    catch (error) { errors.push(`${where}: KaTeX rejects "${tex}": ${error.message}`); }
  }
}

function walkText(value, where, katex, errors) {
  if (typeof value === 'string') checkText(value, where, katex, errors);
  else if (Array.isArray(value)) value.forEach((item, i) => walkText(item, `${where}[${i}]`, katex, errors));
  else if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (['accept', 'difficulty', 'type', 'placeholder', 'symbol', 'targetModuleId', 'targetTopicId'].includes(key)) continue;
      walkText(value[key], `${where}.${key}`, katex, errors);
    }
  }
}

const HYGIENE_SKIP = new Set([
  'accept', 'difficulty', 'type', 'placeholder', 'symbol', 'targetModuleId', 'targetTopicId',
  'id', 'moduleId', 'topicId', 'graphExplorer', 'starter', 'tests', 'code', 'expectedOutput',
  'verify', 'intuitionLab', 'widget', 'film'
]);
function walkHygiene(value, where, errors, skipKeys = HYGIENE_SKIP) {
  if (typeof value === 'string') checkHygiene(value, where, errors);
  else if (Array.isArray(value)) value.forEach((item, i) => walkHygiene(item, `${where}[${i}]`, errors, skipKeys));
  else if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (skipKeys.has(key)) continue;
      if (key === 'solution' && where.includes('.codeTasks')) continue;
      walkHygiene(value[key], `${where}.${key}`, errors, skipKeys);
    }
  }
}

/* Fields that hold answers, code, or TeX without dollar signs. */
const NOT_PROSE = new Set(['accept', 'placeholder', 'type', 'id', 'symbol', 'difficulty', 'targetModuleId', 'targetTopicId', 'moduleId', 'topicId', 'graphExplorer', 'tiles', 'tex', 'template', 'solution', 'also', 'feedback', 'starter', 'tests']);
function walkNotation(value, where, errors) {
  if (typeof value === 'string') checkNotation(value, where, errors);
  else if (Array.isArray(value)) value.forEach((item, i) => walkNotation(item, `${where}[${i}]`, errors));
  else if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) if (!NOT_PROSE.has(key) || (key === 'solution' && value.solution && value.solution.steps)) walkNotation(value[key], `${where}.${key}`, errors);
  }
}

/* "e.g. 8x" in an answer field shows the form of an answer, so it must not be the answer. */
const bare = text => String(text).replace(/\s+/g, '').toLowerCase();
const showsAnswer = item => !!item.placeholder && Array.isArray(item.accept) && item.accept.some(a => bare(a) === bare(String(item.placeholder).replace(/^e\.?g\.?,?\s*/i, '')));

function checkNumeric(item, where, engine, errors, requireVerify) {
  if (!Array.isArray(item.accept) || !item.accept.length) { errors.push(`${where}: accept needs at least one answer`); return; }
  const numeric = item.accept.find(a => typeof a === 'number');
  if (numeric !== undefined && typeof item.verify !== 'function' && requireVerify) errors.push(`${where}: numeric answers need verify: () => computation`);
  if (typeof item.verify === 'function') {
    const value = item.verify();
    const allowed = (item.tolerance || 0) + 1e-9 * Math.max(1, Math.abs(value));
    if (typeof value !== 'number' || !Number.isFinite(value)) errors.push(`${where}: verify returned ${value}`);
    else if (!item.accept.some(a => typeof a === 'number' && Math.abs(a - value) <= allowed)) errors.push(`${where}: accept ${JSON.stringify(item.accept)} but verify gives ${value} (tolerance ${item.tolerance || 0})`);
  }
  if (engine && !engine.checkAnswer(String(item.accept[0]), item.accept, 'freeResponse', item.tolerance)) errors.push(`${where}: the answer checker rejects ${item.accept[0]}`);
  if (showsAnswer(item)) errors.push(`${where}: the example in the answer field, ${item.placeholder}, is the answer`);
}

function checkChoice(item, where, errors) {
  if (!Array.isArray(item.options) || item.options.length < 3) { errors.push(`${where}: needs at least 3 options`); return; }
  if (new Set(item.options).size !== item.options.length) errors.push(`${where}: repeated option`);
  if (!(Number.isInteger(item.correctIndex) && item.correctIndex >= 0 && item.correctIndex < item.options.length)) errors.push(`${where}: correctIndex out of range`);
  item.options.forEach((_, i) => {
    if (i !== item.correctIndex && !(item.wrongExplanations && item.wrongExplanations[i])) errors.push(`${where}: option ${i} needs a wrongExplanations entry`);
  });
}

const PRACTICE_FIELDS = ['exercises', 'freeResponse', 'multiPart', 'strategySelect', 'fadedExamples', 'multiSelect', 'quantComparison', 'flashCards', 'verificationHabits', 'counterexamples'];
const PRACTICE_SET = new Set(PRACTICE_FIELDS);

/* Items added by deepen_*.js are held to the full standard; all modules and topics get universal hygiene checks. */
function checkModule(context, moduleId, katex) {
  const errors = [];
  const engine = context.ProblemEngine;
  const mod = context.MATH_MODULES.find(m => m.id === moduleId);
  if (!mod) return { errors: [`Unknown module ${moduleId}`], counts: {} };
  if (typeof mod.title === 'string') checkHygiene(mod.title, `${moduleId}.title`, errors);
  if (typeof mod.description === 'string') checkHygiene(mod.description, `${moduleId}.description`, errors);
  const deepened = new Set((context.DeepenContent ? context.DeepenContent.applied() : []).filter(key => key.startsWith(`${moduleId}::`)));
  const taught = new Set(context.DeepenContent && context.DeepenContent.taught ? context.DeepenContent.taught() : []);
  const extGuides = context.MATH_SELF_STUDY_GUIDES || {};
  const extWalks = context.MATH_UNIVERSITY_WALKTHROUGHS || {};
  const counts = {};
  for (const topic of mod.topics) {
    const base = `${moduleId}::${topic.id}`;
    const strict = deepened.has(base);
    const size = field => (topic[field] || []).length;
    counts[topic.id] = { mcq: size('exercises'), free: size('freeResponse'), multi: size('multiPart'), strategy: size('strategySelect'), habits: size('verificationHabits'), counter: size('counterexamples') };
    if (strict) {
      if (size('freeResponse') < 8) errors.push(`${base}: ${size('freeResponse')} free-response items, needs 8`);
      if (size('exercises') < 5) errors.push(`${base}: ${size('exercises')} multiple-choice items, needs 5`);
      if (size('multiPart') < 1) errors.push(`${base}: needs a multi-part derivation`);
      if (size('strategySelect') < 2) errors.push(`${base}: ${size('strategySelect')} strategy items, needs 2`);
      if (size('verificationHabits') < 3) errors.push(`${base}: needs 3 verificationHabits`);
      if (size('counterexamples') < 1) errors.push(`${base}: needs a counterexample`);
    }
    const concept = topic.concept && typeof topic.concept === 'object' ? topic.concept.html : topic.concept;
    walkNotation(topic, base, errors);
    for (const key of Object.keys(topic)) {
      if (HYGIENE_SKIP.has(key)) continue;
      if (key === 'concept' && taught.has(base)) continue;
      if (strict && PRACTICE_SET.has(key)) continue;
      walkHygiene(topic[key], `${base}.${key}`, errors);
    }
    if (!topic.selfStudyGuide) {
      const guide = extGuides[`${moduleId}:${topic.id}`] || extGuides[topic.id];
      if (guide) walkHygiene(guide, `${base}.selfStudyGuide`, errors);
    }
    if (!topic.universityWalkthrough) {
      const walkthrough = extWalks[`${moduleId}:${topic.id}`] || extWalks[topic.id];
      if (walkthrough) walkHygiene(walkthrough, `${base}.universityWalkthrough`, errors);
    }
    if (taught.has(base)) {
      checkText(concept, `${base} concept`, katex, errors);
      const words = concept.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
      if (words < 330) errors.push(`${base}: concept has ${words} words, needs 330`);
    }
    for (const field of PRACTICE_FIELDS) {
      (topic[field] || []).forEach((item, i) => {
        const where = `${base} ${field}[${i}]`;
        if (strict) walkText(item, where, katex, errors);
        if (typeof item.verify === 'function') checkNumeric(item, where, engine, errors, false);
        if (item.wrongExplanations && strict && field !== 'quantComparison') checkChoice(item, where, errors);
        (item.parts || item.steps || []).forEach((part, p) => {
          if (typeof part.verify === 'function') checkNumeric(part, `${where} part ${p}`, engine, errors, false);
        });
      });
    }
  }
  const questions = mod.topics.flatMap(t => ['exercises', 'freeResponse', 'multiPart'].flatMap(f => (t[f] || []).map(item => item.question)));
  const seen = new Set();
  questions.forEach(q => { if (seen.has(q)) errors.push(`${moduleId}: repeated question "${String(q).slice(0, 80)}"`); seen.add(q); });
  return { errors, counts };
}

module.exports = { loadCurriculum, katexRenderer, checkModule, checkText, walkText, checkHygiene, walkHygiene, checkNotation, walkNotation, mathTex, BANNED, CLICHE, EM_DASH, LOST_ESCAPE, showsAnswer };

if (require.main === module) {
  const context = loadCurriculum();
  const katex = katexRenderer();
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : context.MATH_MODULES.map(m => m.id);
  let total = 0;
  for (const id of ids) {
    const { errors, counts } = checkModule(context, id, katex);
    total += errors.length;
    console.log(`${id}: ${errors.length ? `${errors.length} problems` : 'ok'}`);
    if (ids.length < 4) for (const topic in counts) console.log(`  ${topic} ${JSON.stringify(counts[topic])}`);
    errors.slice(0, 60).forEach(error => console.log(`  - ${error}`));
  }
  process.exitCode = total ? 1 : 0;
}
