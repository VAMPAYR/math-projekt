// Checks authored card lessons: node tools/check_lessons.cjs [module-id ...]
// Runs LessonLibrary.validate, then checks figure goals, TeX, wording, variety, and topic coverage.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { root, read, loadWidgets, fullState, goalMet, goalReached } = require('./registry.cjs');
const { loadCurriculum, katexRenderer, checkText, checkNotation } = require('./check_content.cjs');

const SKIP = new Set(['kind', 'type', 'id', 'widget', 'params', 'controls', 'readout', 'set', 'state', 'named', 'accept', 'unit', 'placeholder', 'difficulty', 'source', 'html', 'verify']);
const plain = text => String(text || '').replace(/<[^<>]+>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

function loadLessons(moduleIds) {
  const context = { console, setTimeout: () => 0 };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(read('js/lesson_library.js'), context, { filename: 'js/lesson_library.js' });
  const library = context.LessonLibrary;
  const specs = new Map();
  context.LessonLibrary = Object.assign(Object.create(library), {
    register(moduleId, topicId, spec) { specs.set(`${moduleId}::${topicId}`, spec); }
  });
  const errors = [];
  for (const id of moduleIds) {
    const file = `js/lessons/${id}.js`;
    if (!fs.existsSync(path.join(root, file))) continue;
    try { vm.runInContext(read(file), context, { filename: file }); } catch (error) { errors.push(`${file}: ${error.message}`); }
  }
  return { library, specs, errors };
}

function walk(value, where, visit) {
  if (typeof value === 'string') visit(value, where);
  else if (Array.isArray(value)) value.forEach((item, i) => walk(item, `${where}[${i}]`, visit));
  else if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (SKIP.has(key)) continue;
      if (key === 'tex') { if (typeof value.tex === 'string') visit(`$${value.tex}$`, `${where}.tex`); continue; }
      // Slot templates carry {0} markers that KaTeX would read as groups. Other digits in braces belong to the formula.
      if (key === 'template') { visit(String(value.template).replace(/\{(\d+)\}/g, (all, i) => ((value.solution || [])[i] === undefined ? all : 'x')), `${where}.template`); continue; }
      walk(value[key], `${where}.${key}`, visit);
    }
  }
}

function checkLesson(spec, context) {
  const { topic, library, widgets, katex } = context;
  const errors = [...library.validate(spec, widgets)];
  walk(spec.cards, 'cards', (text, where) => { checkText(text, where, katex, errors); if (!/\.(?:tiles|solution|also)\[|\.solution\.code$/.test(where)) checkNotation(text, where, errors); });
  walk(spec.objective, 'objective', (text, where) => checkText(text, where, katex, errors));
  const cards = (spec.cards || []).filter(Boolean);
  const kinds = new Set(cards.map(card => card.answer && card.answer.kind).filter(Boolean));
  if (kinds.size < 4) errors.push(`uses ${kinds.size} answer kinds; use at least 4`);
  if (![...kinds].some(kind => ['slots', 'order', 'estimate'].includes(kind))) errors.push('needs a slots, order, or estimate answer');
  const active = cards.filter(card => card.answer || card.type === 'derive').length;
  if (active * 2 < cards.length) errors.push(`only ${active} of ${cards.length} cards ask the learner to act`);
  if (!cards.some(card => card.type === 'define')) errors.push('needs a define card');
  if (!cards.some(card => card.type === 'limits' || card.type === 'counterexample')) errors.push('needs a limits or counterexample card');

  const practice = new Set([...(topic.freeResponse || []), ...(topic.multipleChoice || [])].map(item => plain(item.question)).filter(Boolean));
  cards.forEach((card, i) => {
    const at = `card ${i + 1} (${card.type})`;
    if (card.question && practice.has(plain(card.question))) errors.push(`${at}: repeats a practice question`);
    if (!card.answer || card.answer.kind !== 'manipulate') {
      if (card.answer && card.answer.kind === 'number' && typeof card.answer.verify !== 'function') errors.push(`${at}: a number answer needs verify: () => computation`);
      return;
    }
    // Moving a figure can succeed by chance, so a question about the idea has to come soon after.
    const scored = cards.slice(i + 1).filter(next => next.answer && next.type !== 'predict').slice(0, 2);
    if (!scored.some(next => next.answer.kind !== 'manipulate')) errors.push(`${at}: no question follows this figure task; ask why it works within the next two scored cards`);
    const definition = card.figure && widgets.get(card.figure.widget);
    if (!definition) { errors.push(`${at}: a manipulate answer needs a registered widget`); return; }
    try {
      if (goalMet(card.answer.goal, fullState(definition, card.figure.params), definition)) errors.push(`${at}: the starting figure already meets the goal`);
      else if (!goalReached(card.answer.goal, card.figure.params, definition, card.answer.solution)) errors.push(`${at}: "Show me" does not reach the goal ${JSON.stringify(card.answer.goal)} of ${card.figure.widget}; the goal needs a solution`);
    } catch (error) { errors.push(`${at}: goal check threw: ${error.message}`); }
  });
  return errors;
}

function run(wanted) {
  const curriculum = loadCurriculum();
  const modules = curriculum.MATH_MODULES;
  const all = modules;
  const chosen = wanted.length ? all.filter(mod => wanted.includes(mod.id)) : all;
  const { widgets, problems } = loadWidgets();
  const { library, specs, errors } = loadLessons(chosen.map(mod => mod.id));
  const katex = katexRenderer();
  const report = [...problems, ...errors];
  const folder = fs.readdirSync(path.join(root, 'js/lessons')).filter(name => name.endsWith('.js')).map(name => name.slice(0, -3)).sort();
  if (folder.join() !== [...library.authored].sort().join()) report.push('LessonLibrary.authored and js/lessons/ list different modules');
  let lessons = 0;
  for (const mod of chosen) {
    const authored = fs.existsSync(path.join(root, `js/lessons/${mod.id}.js`));
    if (!authored) { if (wanted.length) report.push(`${mod.id}: no lesson file`); continue; }
    for (const topic of mod.topics) {
      const spec = specs.get(`${mod.id}::${topic.id}`);
      if (!spec) { report.push(`${mod.id}::${topic.id}: no authored lesson`); continue; }
      lessons++;
      checkLesson(spec, { topic, library, widgets, katex }).forEach(error => report.push(`${mod.id}::${topic.id} ${error}`));
    }
  }
  for (const key of specs.keys()) {
    const [moduleId, topicId] = key.split('::');
    const mod = all.find(m => m.id === moduleId);
    if (!mod || !mod.topics.some(t => t.id === topicId)) report.push(`${key}: no such topic`);
  }
  return { report, lessons, missing: wanted.filter(id => !all.some(mod => mod.id === id)) };
}

if (require.main === module) {
  const { report, lessons, missing } = run(process.argv.slice(2));
  missing.forEach(id => report.push(`unknown module ${id}`));
  report.forEach(line => console.log(line));
  console.log(report.length ? `${report.length} problems in ${lessons} lessons` : `ok: ${lessons} lessons`);
  process.exitCode = report.length ? 1 : 0;
}

module.exports = { run, checkLesson, loadLessons };
