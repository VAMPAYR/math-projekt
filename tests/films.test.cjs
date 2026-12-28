const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { root, read } = require('../tools/registry.cjs');
const { ids, scene } = require('../tools/films.cjs');
const { load } = require('../tools/narration.cjs');
const { katexRenderer, checkText, checkNotation } = require('../tools/check_content.cjs');

const context = { window: {} };
vm.runInNewContext(read('js/film_list.js'), context);
const films = context.window.LessonFilms;
const { specs, narration } = load();
const used = [...specs].flatMap(([lesson, spec]) => spec.cards.filter(card => card.film).map(card => ({ lesson, card })));

/* Films are timed to the recorded voice. Until the first one is rendered, no card may name a film. */
const none = !Object.keys(films).length && !used.length && 'no film is rendered yet';

test('every scene is rendered in both themes, listed, and used by one card', { skip: none }, () => {
  assert.deepEqual(Object.keys(films), ids());
  assert.deepEqual(used.map(item => item.card.film).sort(), ids());
  for (const id of ids()) for (const theme of ['dark', 'light']) for (const kind of ['mp4', 'jpg']) {
    const file = path.join(root, 'films', `${id}-${theme}.${kind}`);
    assert.ok(fs.existsSync(file), `${id}-${theme}.${kind}`);
    assert.ok(fs.statSync(file).size < 3e6, `${id}-${theme}.${kind} is too large for a phone connection`);
  }
});

test('the list matches the scenes, and each line has time to be read', () => {
  for (const [id, film] of Object.entries(films)) {
    assert.equal(film.title, scene(id).title);
    const source = fs.readFileSync(path.join(root, 'films/scenes', scene(id).file), 'utf8');
    assert.equal((source.match(/self\.beat\(/g) || []).length, film.beats.length, `${id}: run "node tools/films.cjs render ${id}"`);
    assert.equal(film.beats[0].at, 0, `${id} starts with a line`);
    film.beats.forEach((beat, i) => {
      assert.ok(source.includes(beat.say), `${id}: "${beat.say}" is not in the scene`);
      const seconds = (i + 1 < film.beats.length ? film.beats[i + 1].at : film.seconds) - beat.at;
      const words = narration.words(beat.say).split(/\s+/).length;
      assert.ok(words / seconds * 60 < 215, `${id}, line ${i + 1}: ${words} words in ${seconds.toFixed(1)} s`);
    });
    assert.ok(film.seconds < 90, `${id} runs ${film.seconds} s`);
  }
});

test('the lines follow the rules for lesson text', () => {
  const katex = katexRenderer();
  const errors = [];
  for (const [id, film] of Object.entries(films)) film.beats.forEach((beat, i) => {
    checkText(beat.say, `${id} line ${i + 1}`, katex, errors);
    checkNotation(beat.say, `${id} line ${i + 1}`, errors);
    if (/\b(?:black|white|orange)\b/i.test(beat.say)) errors.push(`${id} line ${i + 1}: names a color that changes with the theme`);
  });
  assert.deepEqual(errors, []);
});

test('the spoken text of a card makes sense without its film', () => {
  /* A card shows its film only when the film is rendered and listed, and a listener may not see the screen. */
  const lines = [...specs].flatMap(([lesson, spec]) => spec.cards.flatMap((card, i) => [card.say, ...(card.steps || []).map(step => step.say)].filter(Boolean).map(say => ({ at: `${lesson} card ${i}`, say }))));
  assert.ok(lines.length > 100);
  assert.deepEqual(lines.filter(line => /\bthe film\b/i.test(line.say)).map(line => `${line.at}: ${line.say}`), []);
});

test('the voice can record the lines of a film with its lesson', () => {
  for (const { lesson, card } of used) {
    const lines = narration.lessonLines(...lesson.split('::'), specs.get(lesson)).map(line => line.text);
    films[card.film].beats.forEach(beat => assert.ok(lines.includes(narration.words(beat.say)), `${card.film}: ${beat.say}`));
  }
});
