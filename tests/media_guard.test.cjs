// Recorded voices, sounds, films, and voice models stay on this computer: node --test tests/media_guard.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { media, privacy, publishable } = require('../tools/validate.cjs');

const root = path.resolve(__dirname, '..');
const MEDIA_FILES = [
  'audio/author/calculus1/integration-ftc/abc123.mp3', 'audio/author/shared/x.wav', 'voice/take.m4a', 'voice/take.OGG', 'voice/take.opus', 'voice/take.flac', 'voice/take.aac',
  'films/area-rate-dark.mp4', 'films/area-rate-light.webm', 'films/raw.mov', 'films/raw.mkv', 'films/raw.avi',
  'models/voice.pt', 'models/voice.pth', 'models/voice.onnx', 'models/voice.safetensors', 'models/voice.ckpt'
];
const CODE_FILES = ['js/sfx.js', 'js/narration.js', 'js/narration_voices.js', 'js/film_player.js', 'js/film_list.js', 'js/tutor/voice.js', 'films/scenes/film.py', 'films/fonts.py', 'docs/films.md', 'tools/films.cjs', 'tools/narration.cjs'];

test('the media check names every audio, video, and voice model file, and leaves the player code alone', () => {
  const problems = media([...MEDIA_FILES, ...CODE_FILES]);
  assert.deepEqual(problems.map(line => line.split(':')[0]), MEDIA_FILES);
  problems.forEach(line => assert.match(line, /stay out of the repository$/));
});

test('the privacy check does not read a recording as text', () => {
  /* The file does not exist. Reading it would throw, so an empty result shows that the check skipped it. */
  assert.deepEqual(privacy(['audio/author/never-written/clip.mp3', 'films/never-written-dark.mp4', 'models/never-written.pt']), []);
});

test('git ignores recordings, films, and their work files, and keeps the sources of films and voices', () => {
  const ignored = ['audio/author/statistics-2/topic/clip.mp3', 'audio/notes.txt', 'tmp-voice/a.wav', 'a.m4a', 'a.ogg', 'a.opus', 'a.flac', 'a.aac', 'm/v.pt', 'm/v.pth', 'm/v.onnx',
    'films/area-rate-dark.mp4', 'films/area-rate-dark.jpg', 'x.webm', 'x.mov', 'x.mkv', 'x.avi', 'films/media/videos/a.mp4', 'films/scenes/media/images/a.png', 'films/scenes/__pycache__/film.cpython-312.pyc'];
  const kept = [...CODE_FILES, 'films/scenes/area_rate.py', 'docs/screenshots/studio-home.png'];
  const check = paths => spawnSync('git', ['check-ignore', '--no-index', '--stdin'], { cwd: root, input: paths.join('\n') + '\n', encoding: 'utf8' });
  const found = check(ignored);
  assert.ok(found.status === 0 || found.status === 1, found.stderr);
  assert.deepEqual(found.stdout.split(/\r?\n/).filter(Boolean), ignored);
  const none = check(kept);
  assert.equal(none.status, 1, `ignored by mistake: ${none.stdout}`);
});

test('nothing that a commit could publish is a recording, a film, or a voice model', async () => {
  const files = await publishable();
  assert.ok(files.length > 100);
  assert.deepEqual(media(files), []);
});
