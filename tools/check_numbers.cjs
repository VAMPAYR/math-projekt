/* Tries the rules that give problems new numbers: js/modules/vary_*.js, explained in docs/changing-numbers.md.
     node tools/check_numbers.cjs geometry                 every topic of a course
     node tools/check_numbers.cjs geometry circles         one topic, with the problems that keep their numbers
     node tools/check_numbers.cjs geometry circles show    the same, with two samples of each rule
   Each rule is drawn 200 times. The tool recalculates the equations in the texts, types the answer into the checker of the
   site, and looks for signs, words, and numbers that no author would write. It works out a derivative, an integral, a limit,
   a sum, or a vector again from the question alone (calculus_value.cjs). */
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const { loadCurriculum, katexRenderer, checkText, checkNotation } = require('./check_content.cjs');
const { audit, value } = require('./tex_value.cjs');
const { secondWay } = require('./calculus_value.cjs');

const FIELDS = ['question', 'setup', 'hint', 'explanation', 'solution'];
const prose = text => text.replace(/\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$])+?\$/g, ' # ');
const plain = html => String(html).replace(/<[a-zA-Z/][^<>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const inMath = text => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1]).join(' ; ');
const decimals = n => (/e/.test(String(n)) ? 99 : (String(n).split('.')[1] || '').length);

/* Signs and words that a rule can produce and no author would write. */
const VERBS = /^(?:is|has|was|says|stands|does|plus|minus|times|as|this|its|less|gives|makes|leaves|holds|works|needs|equals|means|goes|becomes|adds|divides|shows|stays|lies|starts|ends|falls|returns|reaches|turns|keeps|counts|crosses|passes|satisfies|follows|matches|cancels|remains|brings|takes|moves|yields|multiplies|fits|sits|comes|appears|always|thus)$/;
function oddities(text, template = '') {
  const out = [];
  const tex = inMath(text).replace(/\\text\{[^{}]*\}/g, ' ');
  const say = (rule, what) => { const m = tex.match(rule); if (m) out.push(`${what} in "${tex.slice(Math.max(0, m.index - 15), m.index + 20)}"`); };
  /* The author may write that a fraction is undefined, or name a null space. */
  const said = ['undefined', 'null'].reduce((words, word) => (template.includes(word) ? words.replaceAll(word, '') : words), text);
  if (/@|NaN|undefined|\bnull\b|Infinity|\[object/.test(said)) out.push('a mark or value is missing');
  say(/[-+]\s*[-+]|(?:\\cdot|\\times|\\div)\s*-/, 'two signs in a row');
  say(/(?:^|[^\d.\w}^_])1(?:[a-zA-Z]|\\(?:sqrt|pi|theta|sin|cos|tan|ln|log)(?![a-z]))/, 'a coefficient 1');
  say(/(?:^|[^\d.\w}^_])0(?:[a-zA-Z(]|\\(?:sqrt|pi|theta|sin|cos|tan|ln|log)(?![a-z]))/, 'a coefficient 0');
  say(/(?<!_(?:\{[^{}]*\}|\\?[^\s{}\\^]))\^(?:1(?![\d.])|\{1\})/, 'a power of 1'); /* the 1 of \int_0^1 is a limit */
  say(/[-+]\s*0(?![\d.])/, 'a zero that is added');
  say(/\d\.(?!0+\d(?!\d))\d{6,}/, 'a long decimal'); /* 0.0000002 is a lesson about zeros */
  say(/\\frac\{(-?[\d.]+)\}\{(?:1|-[\d.]+)\}/, 'a fraction over 1 or over a negative number');
  if (/(?:^|[\s(,])-\d/.test(prose(text))) out.push('a negative number in plain text, so its minus sign is only a hyphen');
  const one = plain(text).replace(/\$/g, '').match(/(?:^|[^\d.,/_-])1 ([a-z]+s)\b/);
  if (one && !VERBS.test(one[1])) out.push(`"${one[0].trim()}" needs the singular`);
  /* an 8, an 11, an 18, an 80, an 11,000, and a 7, a 118, a 1800 */
  const article = plain(text).replace(/\$/g, '').match(/\b(?:[Aa] (?:8[\d,.]*|1[18](?:[,.]\d+|\d{3})?)(?!\d)|[Aa]n (?!8|1[18](?:[,.]|\d{3}\b|\b))\d[\d,.]*)/);
  if (article) out.push(`"${article[0]}" needs the other article`);
  return out;
}

/* typeset: how many draws of a rule go through KaTeX and the word lists, which take most of the time. */
function checkRule({ rule, topic, engine, katex, draws, typeset, where }) {
  const errors = [];
  const add = text => { if (errors.length < 6 && !errors.includes(text)) errors.push(text); };
  const samples = [];
  let source = null;
  try {
    const first = engine.completeRule(rule, rule.first);
    const written = engine.withNumbers(rule.question, first);
    source = topic.freeResponse.find(p => p.question === written);
    if (!source) return { errors: [`no problem of the topic reads: ${written}`], samples, source };
    const accept = rule.accept ? rule.accept(first, engine.write) : [first.x];
    if (!accept.some(a => engine.checkAnswer(String(a), source.accept, source.type, source.tolerance))) add(`the first numbers give the answer ${accept[0]}, and the author wrote ${JSON.stringify(source.accept)}`);
    FIELDS.slice(1).forEach(field => { if (typeof source[field] === 'string' && /\d/.test(source[field]) && !rule[field]) add(`the ${field} of the problem has numbers, so the rule needs its own ${field}: ${source[field].slice(0, 200)}`); });
  } catch (error) { return { errors: [`the first numbers fail: ${error.message}`], samples, source }; }

  const seen = { questions: new Set(), answers: new Set() };
  let shown = 0;
  let again = 0;
  let meet = 0;
  const same = (rule.slips || []).map(() => 0);
  for (let i = 0; i < draws; i++) {
    let v;
    try {
      v = engine.rollNumbers(rule, `${where}:${i}`);
      const text = Object.fromEntries(FIELDS.filter(field => rule[field]).map(field => [field, engine.withNumbers(rule[field], v)]));
      const accept = rule.accept ? rule.accept(v, engine.write) : [v.x];
      const at = `(${plain(text.question).slice(0, 110)})`;
      seen.questions.add(text.question);
      seen.answers.add(String(accept[0]));
      if (samples.length < 3) samples.push({ ...text, answer: accept, slips: (rule.slips || []).map(([wrong, words]) => [wrong(v, engine.write), engine.withNumbers(words, v)]) });
      for (const [field, value] of Object.entries(text)) oddities(value, rule[field]).forEach(odd => add(`${field}: ${odd} ${at}`));
      if (!accept.length || !accept.every(a => (typeof a === 'number' ? Number.isFinite(a) : typeof a === 'string' && a && !/NaN|undefined|@/.test(a)))) add(`the answer ${JSON.stringify(accept)} is no answer ${at}`);
      else if (!engine.checkAnswer(typeof accept[0] === 'number' ? engine.withNumbers('@a', { a: accept[0] }) : accept[0], accept, source.type, source.tolerance)) add(`the site rejects its own answer ${accept[0]} ${at}`);
      if (typeof accept[0] === 'number' && decimals(Number(accept[0].toPrecision(12))) > 4 && !(source.tolerance > 0)) add(`the answer ${accept[0]} cannot be typed, and the problem has no tolerance ${at}`);
      for (const [number] of text.question.matchAll(/\d+\.\d+/g)) if (decimals(number) > 4 && !/^0\.0+\d$/.test(number)) add(`the question shows ${number} ${at}`);
      if (rule.check && rule.check(v) !== true) add(`check fails ${at} ${JSON.stringify(v)}`);
      const second = i < 16 && secondWay(text.question, accept, source.tolerance);
      if (second) {
        again += 1;
        if (!second.holds) add(`the answer is ${accept[0]}, and the question itself gives ${second.got} (${second.way}) ${at}`);
      }

      /* The equations of the question and the explanation must hold, and one of them must lead to the answer. */
      const asked = text.question.match(/\$([a-zA-Z])\s*=\s*\$\s*\?|\$([a-zA-Z])\s*=\s*\?\$/);
      const vars = asked && typeof accept[0] === 'number' ? { [asked[1] || asked[2]]: accept[0] } : {};
      const story = [text.question, text.setup, text.explanation || source.explanation, text.solution].filter(Boolean).join(' ');
      const found = audit(story, vars);
      const hint = text.hint ? audit(text.hint, {}) : { wrong: [] };
      if (!rule.falseLine) [...found.wrong, ...hint.wrong].forEach(line => add(`this does not hold: ${line} ${at}`));
      const target = typeof accept[0] === 'number' ? accept[0] : v.x ?? value(String(accept[0]).replace(/π|pi/g, '\\pi '));
      const close = value => Math.abs(value - target) <= (source.tolerance || 0) + 0.006 * Math.max(1e-6, Math.abs(target));
      if (typeof target === 'number' && found.values.some(value => close(value) || (/\\%/.test(story) && close(100 * value)))) shown += 1;

      (rule.slips || []).forEach(([wrong, words], n) => {
        const value = wrong(v, engine.write);
        if (typeof value === 'number' ? !Number.isFinite(value) : !(typeof value === 'string' && value)) { add(`slip ${n + 1} gives ${value} ${at}`); return; }
        if (engine.checkAnswer(typeof value === 'number' ? engine.withNumbers('@a', { a: value }) : value, accept, source.type, source.tolerance)) same[n] += 1;
        oddities(engine.withNumbers(words, v), words).forEach(odd => add(`slip ${n + 1}: ${odd} ${at}`));
      });
      if (engine.slipsMeet(rule, v)) meet += 1;
      if (i < typeset) {
        const notes = [];
        [...Object.values(text), ...(rule.slips || []).map(slip => engine.withNumbers(slip[1], v))].forEach(value => { checkText(value, at, katex, notes); checkNotation(value, at, notes); });
        notes.forEach(add);
      }
    } catch (error) { add(`draw ${i} fails: ${error.message} ${v ? JSON.stringify(v).slice(0, 160) : ''}`); }
  }
  if (!rule.check && shown < draws * 0.9) add('no equation of the explanation leads to the answer in a form the tool can read, so add check: v => ... that tests the answer in another way');
  same.forEach((count, n) => { if (count > draws * 0.4) add(`slip ${n + 1} is the right answer in ${count} of ${draws} draws`); });
  /* The site draws again when two mistakes meet, so it needs enough draws in which they do not. */
  if (meet > draws * 0.4) add(`two slips give the same wrong answer in ${meet} of ${draws} draws, so give them the same words there or change one`);
  const need = Math.min(6, draws / 8);
  if (seen.questions.size < need) add(`only ${seen.questions.size} different questions in ${draws} draws`);
  if (seen.answers.size < Math.min(rule.answers || 4, draws / 8)) add(`only ${seen.answers.size} different answers in ${draws} draws`);
  return { errors, samples, source, again, questions: seen.questions.size, answers: seen.answers.size };
}

function checkTopic(context, key, { draws = 200, typeset = 4, katex = katexRenderer() } = {}) {
  const [moduleId, topicId] = key.split('::');
  const module = context.MATH_MODULES.find(m => m.id === moduleId);
  const topic = module && module.topics.find(t => t.id === topicId);
  if (!topic) return { rules: [], errors: [`unknown topic ${key}`], fixed: [] };
  const engine = context.ProblemEngine;
  const rules = ((context.MathNumbers || {})[key] || []).map((rule, i) => ({ i, rule, ...checkRule({ rule, topic, engine, katex, draws, typeset, where: `${key}:${i}` }) }));
  const errors = rules.flatMap(r => r.errors.map(text => `${key} rule ${r.i + 1}: ${text}`));
  const used = rules.map(r => r.source).filter(Boolean);
  used.filter((p, i) => used.indexOf(p) !== i).forEach(p => errors.push(`${key}: two rules for "${plain(p.question).slice(0, 80)}"`));
  const fixed = (topic.freeResponse || []).map((prob, index) => ({ prob, index })).filter(({ prob }) => /\d/.test(prob.question.replace(/\\frac/g, '')) && !used.includes(prob));
  return { rules, errors, fixed };
}

/* The faults of many topics. Four threads share the work, and each one loads the site for itself. */
function checkTopics(keys, options = {}, threads = 4) {
  const parts = Array.from({ length: Math.min(threads, keys.length) }, (_, i) => keys.filter((_, k) => k % threads === i));
  return Promise.all(parts.map(part => new Promise((resolve, reject) => {
    const worker = new Worker(__filename, { workerData: { topics: part, options } });
    worker.once('message', resolve);
    worker.once('error', reject);
  }))).then(lists => lists.flat());
}
if (!isMainThread && workerData && workerData.topics) {
  const context = loadCurriculum();
  const katex = katexRenderer();
  parentPort.postMessage(workerData.topics.flatMap(key => checkTopic(context, key, { ...workerData.options, katex }).errors));
}

/* Every module file, and of the rules only those of one course. */
const forCourse = id => file => !/\/vary_/.test(file) || file.endsWith(`/vary_${String(id).replace(/-/g, '_')}.js`);

module.exports = { checkTopic, checkTopics, oddities, forCourse };

if (isMainThread && require.main === module) {
  const [moduleId, topicId, mode] = process.argv.slice(2);
  const context = loadCurriculum(forCourse(moduleId));
  const course = context.MATH_MODULES.find(m => m.id === moduleId);
  if (!course) { console.log('Usage: node tools/check_numbers.cjs <course> [topic] [show]'); process.exit(1); }
  const katex = katexRenderer();
  let faults = 0;
  for (const topic of course.topics.filter(t => !topicId || t.id === topicId)) {
    const { rules, errors, fixed } = checkTopic(context, `${moduleId}::${topic.id}`, { katex });
    faults += errors.length;
    const middle = list => list.sort((a, b) => a - b)[Math.floor(list.length / 2)] || 0;
    console.log(`${topic.id}: ${rules.length} rules, ${fixed.length} problems with numbers keep them, ${errors.length} faults, about ${middle(rules.map(r => r.questions || 0))} different questions in 200 draws, ${rules.filter(r => r.again).length} answers worked out a second time`);
    errors.slice(0, 60).forEach(text => console.log(`  - ${text}`));
    if (topicId) fixed.forEach(({ prob, index }) => console.log(`  keeps its numbers, problem ${index}: ${plain(prob.question).slice(0, 170)} => ${JSON.stringify(prob.accept).slice(0, 60)}`));
    if (mode === 'show') rules.forEach(r => r.samples.slice(1).forEach(s => console.log(`\n  ${r.i + 1}. ${s.question}\n     = ${JSON.stringify(s.answer)}\n     ${s.hint ? `hint: ${s.hint}\n     ` : ''}${s.explanation || ''}${s.slips.map(([value, words]) => `\n     ${value}: ${words}`).join('')}`)));
  }
  process.exit(faults ? 1 : 0);
}
