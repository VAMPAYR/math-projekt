// Checks authored card lessons: node tools/check_lessons.cjs [module-id ...]
// Runs LessonLibrary.validate, then checks figure goals, TeX, wording, variety, and topic coverage.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { root, read, loadWidgets, fullState, goalMet, goalReached } = require('./registry.cjs');
const { loadCurriculum, katexRenderer, checkText, checkNotation } = require('./check_content.cjs');

const films = (() => { const context = { window: {} }; vm.runInNewContext(read('js/film_list.js'), context); return context.window.LessonFilms; })();
const SKIP = new Set(['film', 'kind', 'type', 'id', 'widget', 'params', 'controls', 'readout', 'set', 'state', 'named', 'accept', 'unit', 'placeholder', 'difficulty', 'source', 'html', 'verify']);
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

// The spoken script of a lesson: `say` and `sayWhy` on cards, `say` on steps. The rules are explained in docs/tutor.md, "Writing a script".
const MATH_WORD = /^(?:[a-z]|\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|plus|minus|times|over|equals?|squared|cubed|sub|prime|negative|quantity|of|the|to|power|root|square|d|sine|cosine|pi|theta|e)$/;
function checkScript(cards) {
  const lines = cards.flatMap((card, i) => [
    { where: `cards[${i}].say`, card, text: card.say, opens: true },
    ...(card.steps || []).map((step, k) => ({ where: `cards[${i}].steps[${k}].say`, card, text: step.say, step: true })),
    ...(card.reveal || (card.type === 'counterexample' && card.claim && !card.answer) ? [{ where: `cards[${i}].sayWhy`, card, text: card.sayWhy }] : [])
  ]);
  const errors = [];
  if (!lines.some(line => line.text)) return errors;
  lines.filter(line => !line.text).forEach(line => errors.push(`${line.where}: the lesson has a script, but this part has none`));
  const said = lines.filter(line => line.text);
  const sentences = text => text.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g).map(part => part.trim()).filter(Boolean);
  const bare = text => plain(text).replace(/[^\p{L}\d' ]/gu, '').replace(/\s+/g, ' ').trim();
  const seen = new Map();
  const phrases = new Map();
  for (const { where, card, text, opens } of said) {
    const own = sentences(text);
    const counts = own.map(part => part.split(/\s+/).length);
    own.forEach((part, k) => {
      if (counts[k] > 28) errors.push(`${where}: a sentence of ${counts[k]} words; split it`);
      if (seen.has(bare(part))) errors.push(`${where}: repeats the sentence "${part}" of ${seen.get(bare(part))}`);
      seen.set(bare(part), where);
      let run = 0;
      bare(part).split(' ').forEach(word => { run = MATH_WORD.test(word) ? run + 1 : 0; if (run === 13) errors.push(`${where}: reads a long formula aloud in "${part}"; name it by its meaning`); });
    });
    if (counts.length > 2 && counts.reduce((sum, count) => sum + count, 0) / counts.length < 6) errors.push(`${where}: many clipped sentences; connect them`);
    if (opens && card.title && bare(own[0]) === bare(card.title)) errors.push(`${where}: starts with the title, which is a label for the eye`);
    if (opens && card.answer) {
      /* The learner has the question and the task in view. The voice adds something, or stays silent. */
      const heavy = value => bare(value).toLowerCase().split(' ').filter(word => word.length > 3);
      const asked = new Set(heavy(`${card.question || ''} ${card.answer.prompt || ''}`));
      if (/\?\s*$/.test(text)) errors.push(`${where}: ends with a question; the learner has it in view`);
      own.filter(part => heavy(part).length > 3 && heavy(part).filter(word => asked.has(word)).length > 0.6 * heavy(part).length).forEach(part => errors.push(`${where}: reads the question or the task aloud in "${part}"`));
    }
    const list = bare(text).split(' ');
    new Set(list.map((_, k) => list.slice(k, k + 5)).filter(five => five.length === 5 && five.some(word => word.length > 4)).map(five => five.join(' '))).forEach(five => phrases.set(five, [...(phrases.get(five) || []), where]));
  }
  [...phrases].filter(([, places]) => places.length > 2).slice(0, 3).forEach(([five, places]) => errors.push(`${places[2]}: "${five}" is said for the third time in this lesson`));
  const first = new Map();
  said.filter(line => line.opens).forEach(({ where, text }) => { const word = bare(text).split(' ')[0]; first.set(word, [...(first.get(word) || []), where]); });
  [...first].forEach(([word, places]) => { if (places.length > (/^(?:so|now|okay|let's|here|well|and)$/.test(word) ? 1 : 3)) errors.push(`${places[places.length - 1]}: ${places.length} cards of this lesson start with "${word}"`); });
  return errors;
}

/* docs/design-system.md:40 forbids dark-mode-breaking "black"/"white" and ambiguous "orange" figure references in lesson prose. */
const FIGURE_MOD = '(?:(?:thin|thick|solid|dashed|dotted|faint|heavy|bold|straight|curved|vertical|horizontal|upper|lower|outer|inner|small|large|open|filled|hollow|slanted|diagonal|bright|dark|light|pale)\\s+){0,2}';
const FIGURE_NOUN = '(?:lines?|curves?|dots?|points?|arrows?|vectors?|segments?|rays?|arcs?|circles?|rings?|disks?|discs?|bars?|strokes?|outlines?|borders?|axes|axis|grid(?:lines?)?|ticks?|paths?|traces?|contours?|graphs?|plots?|bands?|marks?|markers?|crosses|needles?|pointers?|knobs?|handles?|sliders?|triangles?|rectangles?|polygons?|regions?|shad(?:ed|ing)|fills?|backgrounds?|stages?)';
const THEME_FIGURE_COLOR = new RegExp(
  `\\b(?:black|white|orange)(?:\\s+|-(?:filled|outlined|bordered|shaded|colored|dashed|solid)\\s+)${FIGURE_MOD}${FIGURE_NOUN}\\b` +
  `|\\b(?:drawn|shown|colored|shaded|outlined|marked|traced|plotted)\\s+in\\s+(?:black|white|orange)\\b` +
  `|\\b(?:the|this|that|each|a)\\s+${FIGURE_MOD}${FIGURE_NOUN}\\s+(?:is|are|turns?|stays?|becomes?)\\s+(?:black|white|orange)\\b`,
  'i'
);

function checkFigureColors(text, where, errors) {
  if (typeof text !== 'string') return;
  const prose = text.replace(/<svg[\s\S]*?<\/svg>|<code\b[^>]*>[\s\S]*?<\/code>|\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$])+?\$|<[^>]+>/g, ' ');
  const hit = prose.match(THEME_FIGURE_COLOR);
  if (hit) errors.push(`${where}: "${hit[0]}" names a theme-dependent or ambiguous figure color (docs/design-system.md); use thick, dashed, solid, open, blue, red, or yellow`);
}

function checkLesson(spec, context) {
  const { topic, library, widgets, katex } = context;
  const errors = [...library.validate(spec, widgets)];
  walk(spec.cards, 'cards', (text, where) => {
    checkText(text, where, katex, errors);
    if (!/\.(?:say|sayWhy)$/.test(where)) checkFigureColors(text, where, errors);
    if (!/\.(?:tiles|solution|also)\[|\.solution\.code$/.test(where)) checkNotation(text, where, errors);
  });
  walk(spec.objective, 'objective', (text, where) => {
    checkText(text, where, katex, errors);
    checkFigureColors(text, where, errors);
  });
  if (spec.title) {
    walk(spec.title, 'title', (text, where) => {
      checkText(text, where, katex, errors);
      checkFigureColors(text, where, errors);
    });
  }
  const cards = (spec.cards || []).filter(Boolean);
  errors.push(...checkScript(cards));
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
    if (card.film && !Object.prototype.hasOwnProperty.call(films, card.film)) errors.push(`${at}: no film "${card.film}" in js/film_list.js`);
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

module.exports = { run, checkLesson, checkScript, loadLessons, checkFigureColors, THEME_FIGURE_COLOR };
