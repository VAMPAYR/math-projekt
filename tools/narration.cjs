// Prepares recorded narration for the card lessons.
//   node tools/narration.cjs lines <file.json> [course | course::topic ...]   Writes every line that can be recorded.
//   node tools/narration.cjs publish <voice-id> "<label>"                      Lists the clips in audio/<voice-id>/ for the site.
// A clip is one line: audio/<voice-id>/<course>/<topic>/<clip>.mp3, or audio/<voice-id>/shared/<clip>.mp3.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { root, read } = require('./registry.cjs');

const WORDS_PER_MINUTE = 150;
const KILOBITS = 32;

function load(extra = {}) {
  const context = { console, setTimeout: () => 0, addEventListener() {}, localStorage: { getItem: () => null, setItem() {} }, ...extra };
  context.window = context;
  vm.createContext(context);
  const run = file => vm.runInContext(read(file), context, { filename: file });
  ['js/lesson_library.js', 'js/lesson_runner.js', 'js/tutor/context.js', 'js/tutor/voice.js', 'js/film_list.js', 'js/narration.js'].forEach(run);
  const specs = new Map();
  const library = context.LessonLibrary;
  context.LessonLibrary = Object.assign(Object.create(library), { register: (moduleId, topicId, spec) => specs.set(`${moduleId}::${topicId}`, spec) });
  run('js/modules/m_python.js'); // PyText writes the code of the Python lessons and says it.
  library.authored.forEach(id => { if (fs.existsSync(path.join(root, `js/lessons/${id}.js`))) run(`js/lessons/${id}.js`); });
  return { specs, narration: context.LessonNarration };
}

/** [{ lesson, clip, text }] for the chosen lessons. The headings of the feedback sheet belong to the lesson 'shared'. */
function lines(only = []) {
  const { specs, narration } = load();
  const shared = narration.SHARED.map(text => ({ lesson: 'shared', clip: narration.clipName(text), text }));
  const own = [...specs].filter(([id]) => !only.length || only.includes(id) || only.includes(id.split('::')[0]))
    .flatMap(([id, spec]) => narration.lessonLines(...id.split('::'), spec).map(line => ({ lesson: id, clip: line.clip, text: line.text })));
  return [...shared, ...own];
}

function publish(id, label) {
  if (!/^[a-z0-9-]+$/.test(id || '') || !label) throw new Error('Give a voice id (small letters, digits, hyphens) and a label.');
  const folder = path.join(root, 'audio', id);
  const byLesson = new Map();
  lines().forEach(line => byLesson.set(line.lesson, [...(byLesson.get(line.lesson) || []), line.clip]));
  const missing = [];
  const complete = [...byLesson].filter(([lesson, names]) => {
    const absent = names.filter(name => !fs.existsSync(path.join(folder, ...lesson.split('::'), `${name}.mp3`)));
    if (absent.length && absent.length < names.length) missing.push(`${lesson}: ${absent.length} of ${names.length} clips missing`);
    return lesson !== 'shared' && !absent.length;
  }).map(([lesson]) => lesson);
  const file = path.join(root, 'js/narration_voices.js');
  const context = { window: {} };
  vm.runInNewContext(read('js/narration_voices.js'), context);
  const voices = context.window.NarrationVoices.filter(voice => voice.id !== id);
  if (complete.length) voices.unshift({ id, label, path: `audio/${id}`, type: 'mp3', lessons: complete });
  const head = read('js/narration_voices.js').split('window.NarrationVoices')[0];
  fs.writeFileSync(file, `${head}window.NarrationVoices = ${JSON.stringify(voices, null, 1)};\n`);
  return { complete, missing };
}

if (require.main === module) {
  const [mode, ...args] = process.argv.slice(2);
  if (mode === 'lines' && args[0]) {
    const all = lines(args.slice(1));
    fs.mkdirSync(path.dirname(path.resolve(args[0])), { recursive: true });
    fs.writeFileSync(args[0], JSON.stringify(all, null, 1));
    const words = all.reduce((sum, line) => sum + line.text.split(/\s+/).length, 0);
    const minutes = words / WORDS_PER_MINUTE;
    console.log(`${all.length} lines, ${words} words, about ${(minutes / 60).toFixed(1)} hours, about ${Math.round(minutes * 60 * KILOBITS / 8 / 1000)} MB at ${KILOBITS} kbit/s`);
  } else if (mode === 'publish') {
    const { complete, missing } = publish(args[0], args[1]);
    missing.forEach(line => console.log(line));
    console.log(`${complete.length} lessons have every clip`);
  } else {
    console.log('Usage: node tools/narration.cjs lines <file.json> [course | course::topic ...]\n       node tools/narration.cjs publish <voice-id> "<label>"');
    process.exitCode = 1;
  }
}

module.exports = { load, lines };
