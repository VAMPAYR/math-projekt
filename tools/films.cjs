// Renders the lesson films from films/scenes/. Setup and rules: docs/films.md
//   node tools/films.cjs lines  [film ...]   Reads the spoken lines of the films into js/film_list.js, without rendering.
//   node tools/films.cjs render [film ...]   Renders both themes into films/, timed to the recorded voice when there is one.
//   node tools/films.cjs pack   [film ...]   Compresses films that are already rendered in the work folder.
// Environment: MANIM_PYTHON (a Python with Manim Community), FILM_FONTS (folder with the fonts from films/fonts.py), FILM_WORK (folder for work files).
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { root, read } = require('./registry.cjs');
const { load } = require('./narration.cjs');

const SCENES = path.join(root, 'films/scenes');
const LIST = 'js/film_list.js';
const work = process.env.FILM_WORK || path.join(root, 'tmp/films');
const python = process.env.MANIM_PYTHON || 'python';

const ids = () => fs.readdirSync(SCENES).filter(name => name.endsWith('.py') && name !== 'film.py').map(name => name.slice(0, -3).replace(/_/g, '-')).sort();
const current = () => { const context = { window: {} }; vm.runInNewContext(read(LIST), context); return context.window.LessonFilms; };

function run(command, args, env = {}) {
  const result = spawnSync(command, args, { cwd: SCENES, env: { ...process.env, PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1', ...env }, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (result.error) throw new Error(`${command}: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`${path.basename(command)} failed:\n${(result.stderr || result.stdout).slice(-3000)}`);
  return result.stdout;
}

/** The class of a scene file and its description, which is also the title of the film. */
function scene(id) {
  const file = `${id.replace(/-/g, '_')}.py`;
  const [, name, title] = fs.readFileSync(path.join(SCENES, file), 'utf8').match(/^class (\w+)\(Film(?:3D)?\):\s+"""([^"]+)"""/m) || [];
  if (!name) throw new Error(`${file}: needs a class based on Film or Film3D, with a description as its first line`);
  return { file, name, title };
}

/** Seconds of each recorded line, keyed by the line as authored. */
function lengths(beats) {
  const { specs, narration } = load();
  const folders = [...specs.keys()].flatMap(lesson => {
    const base = path.join(root, 'audio');
    return fs.existsSync(base) ? fs.readdirSync(base).map(voice => path.join(base, voice, ...lesson.split('::'))) : [];
  }).filter(folder => fs.existsSync(folder));
  const found = {};
  beats.forEach(({ say }) => {
    const clip = `${narration.clipName(narration.words(say))}.mp3`;
    const file = folders.map(folder => path.join(folder, clip)).find(name => fs.existsSync(name));
    if (file) found[say] = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]));
  });
  return found;
}

function manim(id, theme, flags, env = {}) {
  const { file, name } = scene(id);
  const beats = path.join(work, `${id}.json`);
  fs.mkdirSync(work, { recursive: true });
  run(python, ['-m', 'manim', 'render', ...flags, '--media_dir', path.join(work, `${id}-${theme}`), '--progress_bar', 'none', '-v', 'WARNING', '-o', `${id}-${theme}`, file, name],
    { FILM_THEME: theme, FILM_BEATS: beats, FILM_FONTS: process.env.FILM_FONTS || path.join(work, 'fonts'), ...env });
  return JSON.parse(fs.readFileSync(beats, 'utf8'));
}

function find(folder, name) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) { const inside = entry.name === 'partial_movie_files' ? null : find(file, name); if (inside) return inside; } else if (entry.name === name) return file;
  }
  return null;
}

function encode(id, theme, { beats, seconds }) {
  const from = find(path.join(work, `${id}-${theme}`), `${id}-${theme}.mp4`);
  const to = path.join(root, 'films', `${id}-${theme}`);
  const starts = beats.map(beat => beat.at.toFixed(3)).join(',');
  run('ffmpeg', ['-y', '-v', 'error', '-i', from, '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', '25', '-pix_fmt', 'yuv420p', '-force_key_frames', starts, '-map_metadata', '-1', '-movflags', '+faststart', `${to}.mp4`]);
  /* The poster is the last moment of the second line: enough to recognize the idea, without its result. */
  const poster = Math.max(0, (beats[2] ? beats[2].at : seconds) - 0.1);
  run('ffmpeg', ['-y', '-v', 'error', '-ss', String(poster), '-i', from, '-frames:v', '1', '-q:v', '4', '-map_metadata', '-1', `${to}.jpg`]);
}

function save(films) {
  const order = Object.fromEntries(Object.keys(films).sort().map(id => [id, films[id]]));
  const head = read(LIST).split('window.LessonFilms')[0];
  fs.writeFileSync(path.join(root, LIST), `${head}window.LessonFilms = ${JSON.stringify(order, null, 1)};\n`);
}

function main([mode, ...only]) {
  const chosen = only.length ? only : ids();
  const unknown = chosen.filter(id => !ids().includes(id));
  if (!['lines', 'render', 'pack'].includes(mode) || unknown.length) {
    console.log(unknown.length ? `No such film: ${unknown.join(', ')}` : 'Usage: node tools/films.cjs lines|render|pack [film ...]');
    process.exitCode = 1;
    return;
  }
  for (const id of chosen) {
    let told = null;
    if (mode === 'lines') told = manim(id, 'dark', ['-s']);
    else if (mode === 'pack') {
      told = JSON.parse(fs.readFileSync(path.join(work, `${id}.json`), 'utf8'));
      ['dark', 'light'].forEach(theme => encode(id, theme, told));
    } else {
      const beats = (current()[id] || manim(id, 'dark', ['-s'])).beats;
      const file = path.join(work, `${id}-lengths.json`);
      fs.mkdirSync(work, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(lengths(beats)));
      for (const theme of ['dark', 'light']) { told = manim(id, theme, [], { FILM_LENGTHS: file }); encode(id, theme, told); }
    }
    save({ ...current(), [id]: { title: scene(id).title, seconds: told.seconds, beats: told.beats } });
    console.log(`${id}: ${told.beats.length} lines, ${told.seconds.toFixed(0)} s`);
  }
}

if (require.main === module) main(process.argv.slice(2));

module.exports = { ids, scene };
