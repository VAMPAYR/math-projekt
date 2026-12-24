// The film player in a real browser: node tests/browser-films.cjs
// The film is a test picture made with ffmpeg, and the voice is a stand-in, so the test needs no finished film and no sound card.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const { chromium, devices } = require('playwright');

const root = path.join(__dirname, '..');
const port = 8990 + Math.floor(Math.random() * 100);
const base = `http://127.0.0.1:${port}/`;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const shots = process.env.MATH_SHOTS;

const lesson = ['calculus1', 'integration-ftc'];
const id = 'area-rate';
const title = 'Why the rate is the height';
const film = {
  title: 'Calculus: a test picture in four sentences.',
  seconds: 4,
  beats: [
    { at: 0, say: 'This is the first sentence.' },
    { at: 0.8, say: 'Now $h$ moves on to the second one.' },
    { at: 1.6, say: 'The third sentence is short.' },
    { at: 2.4, say: 'Here the film ends.' }
  ]
};
const text = film.beats.map(beat => beat.say.replace(/\$/g, ''));
const WATCH = 'Watch the film, 0:04';
const listed = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'js/film_list.js'), 'utf8'), listed);

/* The local server delivers the pictures, so its partial answers are tested too. It reads only files of the project; git ignores tmp/. */
const folder = path.join(root, 'tmp', `films-${process.pid}`);
function makePictures() {
  fs.mkdirSync(folder, { recursive: true });
  const source = name => ['-f', 'lavfi', '-i', `${name}=size=320x240:rate=25:duration=${film.seconds}`];
  const files = (input, theme) => ['-map', input, '-c:v', 'libx264', '-preset', 'ultrafast', '-threads', '1', '-pix_fmt', 'yuv420p', '-force_key_frames', film.beats.map(beat => beat.at).join(), '-movflags', '+faststart', `${theme}.mp4`, '-map', input, '-frames:v', '1', '-update', '1', `${theme}.jpg`];
  return promisify(execFile)('ffmpeg', ['-loglevel', 'error', ...source('testsrc'), ...source('testsrc2'), ...files('0', 'dark'), ...files('1', 'light')], { cwd: folder });
}

/* A tenth of a second of silence. */
function silence() {
  const samples = 800;
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + samples * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(samples * 2, 40);
  return wav;
}

/* In the page: a voice that ends its line on endLine(), or at once when it is quick, the stops and jumps that a viewer would notice,
   and the state of the film. No check depends on the clock, so a busy computer does not fail the test. */
function standIn() {
  Object.assign(window, { said: [], events: [], quick: false, overlap: 0 });
  window.SpeechSynthesisUtterance = function (words) { this.text = words; };
  const synth = {
    getVoices: () => [{ voiceURI: 'one', name: 'Voice One', lang: 'en-US', localService: true }, { voiceURI: 'two', name: 'Voice Two', lang: 'en-GB', localService: false }],
    addEventListener() {},
    cancel() { if (synth.now) { const line = synth.now; synth.now = null; line.entry.over = 'cut'; line.onerror({ error: 'canceled' }); } },
    speak(line) {
      if (synth.now) window.overlap += 1;
      line.entry = { text: line.text, rate: line.rate, voice: line.voice && line.voice.voiceURI, over: '' };
      window.said.push(line.entry);
      synth.now = line;
      if (window.quick) setTimeout(window.endLine);
    }
  };
  window.endLine = () => { if (synth.now) { const line = synth.now; synth.now = null; line.entry.over = 'read'; line.onend(); } };
  Object.defineProperty(window, 'speechSynthesis', { value: synth });
  const line = el => [...el.querySelectorAll('.film-line')].findIndex(item => item.classList.contains('is-now'));
  document.addEventListener('pause', event => window.events.push(`stop in ${line(event.target.closest('.film'))}`), true);
  document.addEventListener('seeking', event => window.events.push(`jump to ${event.target.currentTime.toFixed(1)}`), true);
  window.look = () => {
    const el = document.querySelector('.lr-stage:not(.is-leaving) .film');
    const video = el.querySelector('video');
    return { state: el.dataset.state, line: line(el), time: video.currentTime, paused: video.paused, ready: video.readyState, rate: video.playbackRate, file: (video.getAttribute('src') || '').split('-').pop() };
  };
  window.places = () => ['.film-screen', '.film-track', '.film-lines', '.film-bar', '.lr-title', '.lr-content'].map(name => { const box = document.querySelector(`.lr-stage:not(.is-leaving) ${name}`).getBoundingClientRect(); return ['left', 'top', 'right', 'bottom'].map(side => Math.round(box[side])); });
}

(async () => {
  const server = spawn(process.execPath, [path.join(root, 'tools', 'serve.cjs'), String(port), '--plain'], { stdio: 'ignore' });
  const launch = chromium.launch();
  const pictures = makePictures();
  const errors = [];

  const open = async (options, voice) => {
    const context = await (await launch).newContext({ serviceWorkers: 'block', ...options });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(standIn);
    await page.addInitScript(choice => { localStorage.setItem('math_projekt_theme', 'dark'); if (choice) localStorage.setItem('math_projekt_film_voice', choice); }, voice);
    const files = { asked: [], clips: [], film: 'whole' }; /* The film can also be 'missing', 'junk', or 'silent'. */
    await page.route('**/js/film_list.js', route => route.fulfill({ contentType: 'text/javascript', body: `window.LessonFilms = ${JSON.stringify({ [id]: film })};` }));
    /* The lesson can have a recorded voice by now. This test brings its own. */
    await page.route('**/js/narration_voices.js', route => route.fulfill({ contentType: 'text/javascript', body: 'window.NarrationVoices = [];' }));
    await page.route('**/films/**', async route => {
      const file = route.request().url().split(`/films/${id}-`)[1];
      files.asked.push(file);
      if (file.endsWith('mp4') && files.film === 'missing') return route.fulfill({ status: 404, body: 'Not found' });
      if (file.endsWith('mp4') && files.film === 'silent') return undefined; /* The request never gets an answer. */
      if (file.endsWith('mp4') && files.film === 'junk') return route.fulfill({ contentType: 'video/mp4', body: 'This is no film.' });
      await pictures.catch(() => {});
      return route.continue({ url: `${base}tmp/${path.basename(folder)}/${file}` });
    });
    /* The second clip is missing. */
    await page.route('**/audio/test/**', route => {
      files.clips.push(route.request().url().split('/audio/test/')[1]);
      return files.clips.length === 2 ? route.fulfill({ status: 404, body: '' }) : route.fulfill({ contentType: 'audio/wav', body: silence() });
    });
    await page.goto(`${base}#/learn/${lesson.join('/')}`, { waitUntil: 'commit' });
    await page.waitForSelector('.lr-stage');

    const run = (code, value) => page.evaluate(code, value);
    /* Waits for a condition and returns its value from that very moment. */
    const until = async (condition, value) => (await page.waitForFunction(condition, value)).jsonValue();
    const button = name => page.getByRole('button', { name, exact: true });
    const spoken = () => run(() => said.map(line => [line.text, line.over]));
    /* A card names its film only when the film is rendered. This test brings its own film, so it names it on the card itself. */
    const index = await run(([module, topic, name, title]) => {
      const cards = LessonLibrary.get(module, topic).cards;
      const at = cards.findIndex(card => card.title === title);
      if (at > 0) cards[at].film = name;
      return at;
    }, [...lesson, id, title]);
    assert.ok(index > 0, `${lesson.join('::')} has the card "${title}"`);
    /* Opens the film card afresh. The scripts skip their animations, so the card is in its place at once. */
    await run(() => { MotionKit.setReduced(true); });
    const show = async () => {
      files.asked.length = 0;
      await run(i => { LessonRunner.goTo(i - 1); LessonRunner.goTo(i); said.length = events.length = 0; quick = false; return document.fonts.ready.then(() => null); }, index);
    };
    const watch = async () => {
      await show();
      await button(WATCH).click();
      await until(() => look().state === 'playing' && look().time > 0.2);
    };
    /* Lets the waiting time of the player pass quickly. */
    const hurry = () => run(() => { const real = Performance.prototype.now.bind(performance); const from = real(); performance.now = () => from + (real() - from) * 100; });
    const calm = () => run(() => { delete performance.now; });
    return { context, page, files, index, run, until, button, spoken, show, watch, hurry, calm };
  };

  /* The film stands before the text, everything fits, and nothing moves when it starts. */
  const layout = async ({ page, run, until, button, show }, width, height) => {
    await page.setViewportSize({ width, height });
    for (const theme of ['dark', 'light']) {
      const name = `${width}x${height}-${theme}`;
      await run(look => { document.documentElement.dataset.theme = look; }, theme);
      await show();
      const before = await run(() => places());
      const found = await run(() => {
        const [screen, , , bar, title, content] = places().map(([left, top, right, bottom]) => ({ left, top, right, bottom }));
        const scroll = document.querySelector('.lr-scroll');
        return {
          wide: [document.documentElement.scrollWidth - innerWidth, scroll.scrollWidth - scroll.clientWidth],
          order: innerWidth >= 1024 ? screen.right < Math.min(title.left, content.left) : title.bottom <= screen.top && bar.bottom <= content.top,
          small: [...document.querySelectorAll('.film button')].filter(el => el.checkVisibility({ checkVisibilityCSS: true })).filter(el => { const box = el.getBoundingClientRect(); return box.width < 44 || box.height < 44 || box.left < 0 || box.right > innerWidth; }).map(el => el.textContent || el.title)
        };
      });
      assert.deepEqual(found, { wide: [0, 0], order: true, small: [] }, name);
      if (shots) await page.screenshot({ path: `${shots}/film-${name}.png` });
      await button(WATCH).click();
      await until(() => look().time > 0.1);
      assert.deepEqual(await run(() => places()), before, `${name}: nothing moves when the film starts`);
      if (shots) await page.screenshot({ path: `${shots}/film-${name}-playing.png` });
    }
    await run(() => { document.documentElement.dataset.theme = 'dark'; });
  };

  const desktop = async () => {
    const all = await open({ viewport: { width: 1440, height: 900 } });
    const { context, page, files, index, run, until, button, spoken, show, watch, hurry, calm } = all;
    const listen = page.locator('.lr-listen');
    const focus = () => run(() => document.activeElement.title || document.activeElement.textContent);

    /* By keyboard, from the first look to the end. */
    await show();
    assert.deepEqual(files.asked, ['dark.jpg'], 'The film is not requested before the press');
    for (const name of [WATCH, 'Previous sentence', 'Play the film', 'Next sentence', 'Voice', 'Read instead']) assert.equal(await button(name).count(), 1, name);
    await page.keyboard.press('Tab');
    assert.equal(await focus(), WATCH, 'Tab reaches the film first');
    await page.keyboard.press('Enter');
    /* The picture waits at the end of the sentence while the voice still speaks. Later the voice is quick, and the picture runs on. */
    await until(() => events.length);
    await pause(300);
    const held = await run(() => look());
    assert.deepEqual([held.state, held.line, held.paused], ['playing', 1, true]);
    assert.ok(held.time > 0.7 && held.time < 1.3, `The picture waits at ${held.time}`);
    assert.equal(await focus(), 'Pause the film');
    await run(() => { quick = true; endLine(); });
    await until(() => look().state === 'ended');
    assert.deepEqual(await spoken(), text.map(line => [line, 'read']));
    await until(() => events.length > 1);
    assert.deepEqual(await run(() => events), ['stop in 1', 'stop in 4']);
    assert.equal(await run(() => document.querySelector('.film-bar').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))), true, 'After the end, the arrow key belongs to the lesson');

    /* Again. A pause cuts the sentence off, so it is read once more, with its picture. */
    await run(() => { said.length = events.length = 0; quick = false; });
    assert.equal(await focus(), 'Play the film again');
    await page.keyboard.press('Enter');
    await until(() => look().state === 'playing' && look().line === 1 && look().time > 0.3);
    await page.keyboard.press('Space');
    assert.deepEqual(await run(() => [look().state, look().paused]), ['paused', true]);
    await page.keyboard.press('Space');
    await until(() => look().state === 'playing' && events.length > 2);
    assert.deepEqual(await run(() => events.slice(0, 3)), ['jump to 0.0', 'stop in 1', 'jump to 0.0']);
    assert.deepEqual(await spoken(), [[text[0], 'cut'], [text[0], '']]);

    /* From sentence to sentence, without leaving the card. */
    const at = async line => {
      await until(jump => events.includes(jump), `jump to ${film.beats[line - 1].at.toFixed(1)}`);
      assert.deepEqual(await run(() => { events.length = 0; return [look().line, look().state]; }), [line, 'playing']);
      assert.deepEqual((await spoken()).pop(), [text[line - 1], '']);
    };
    await page.keyboard.press('ArrowRight'); await at(2);
    await button('Next sentence').click(); await at(3);
    await page.keyboard.press('ArrowLeft'); await at(2);
    await button('Previous sentence').click(); await at(1);
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await at(4);
    assert.equal(await button('Next sentence').getAttribute('aria-disabled'), 'true');
    assert.equal(await run(() => LessonRunner.getContext().card.film), id, 'The arrow keys stay in the film');

    /* Without the voice, the film runs at its own times. The choice is kept. */
    await watch();
    await run(() => { events.length = 0; document.querySelector('.film-bar [data-film="voice"]').click(); });
    assert.equal(await button('Voice').getAttribute('aria-pressed'), 'false');
    assert.equal(await run(() => localStorage.getItem('math_projekt_film_voice')), 'off');
    await until(() => look().state === 'ended' && events.length);
    assert.deepEqual(await run(() => events), ['stop in 4']);
    assert.deepEqual(await spoken(), [[text[0], 'cut']]);
    await button('Previous sentence').click();
    assert.deepEqual(await run(() => [look().line, look().state, look().time.toFixed(1)]), [4, 'paused', '2.4'], 'Back returns to the start of a long sentence');
    /* With the voice back in the middle of a sentence, both start it together. */
    await watch();
    await run(() => { events.length = 0; document.querySelector('.film-bar [data-film="voice"]').click(); });
    await at((await run(() => look())).line);

    /* A voice that never ends its sentence does not hold the film for good. The next press tries it again. */
    await watch();
    await until(() => look().paused);
    await hurry();
    await until(() => look().line === 2 && !look().paused);
    await calm();
    assert.equal(await page.locator('.film-note').textContent(), 'The voice does not answer. The film goes on without it.');
    assert.deepEqual(await spoken(), [[text[0], 'cut']]);
    await until(() => look().state === 'ended');
    await button('Play the film again').click();
    assert.deepEqual([(await spoken()).pop(), await page.locator('.film-note').textContent()], [[text[0], ''], '']);

    /* The Listen bar sets the voice and the speed, and only one of the two speaks. */
    await show();
    await listen.click();
    await until(() => said.length === 1);
    const [[card]] = await spoken();
    await page.locator('.film-screen').click({ position: { x: 30, y: 30 } });
    await until(() => look().state === 'playing' && look().time > 0.2);
    assert.deepEqual(await spoken(), [[card, 'cut'], [text[0], '']], 'The film silences the card');
    assert.equal(await page.locator('.is-read').count(), 0);
    await page.locator('[data-rate]').selectOption('1.5');
    await page.locator('[data-voice]').selectOption('device:two');
    await until(() => said.length === 4 && look().time > 0.1);
    assert.deepEqual(await run(() => said.slice(1).map(line => [line.rate, line.voice, line.over])), [[1, 'one', 'cut'], [1.5, 'one', 'cut'], [1.5, 'two', '']]);
    assert.deepEqual(await run(() => [look().state, look().rate]), ['playing', 1.5]);
    await listen.click();
    assert.deepEqual(await run(() => [look().state, look().paused, said.length, said[3].over]), ['paused', true, 4, 'cut'], 'Listen stops the film');
    /* The voice has finished its sentence, and the picture still moves. Listen stops it all the same. */
    await run(() => {
      said.length = 0;
      document.querySelector('.film-bar [data-film="play"]').click();
      endLine();
      return new Promise(done => setTimeout(() => { document.querySelector('.lr-listen').click(); done(); }, 50));
    });
    await pause(500);
    assert.deepEqual(await run(() => [look().state, look().paused]), ['paused', true]);
    assert.deepEqual(await spoken(), [[text[0], 'read'], [card, '']], 'The film does not cut off the card');
    await listen.click();
    await button('Play the film').click();
    await run(() => { TutorVoice.speak('An answer from the tutor.'); });
    await until(() => look().state === 'paused');
    assert.deepEqual((await spoken()).pop(), ['An answer from the tutor.', '']);
    await run(() => { TutorVoice.stopSpeaking(); });

    await layout(all, 1440, 900);
    await layout(all, 768, 1024);

    /* The film stops when the page is out of view, with its card, and with the lesson. */
    await watch();
    await run(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; });
    assert.deepEqual([await run(() => look().state), await spoken()], ['paused', [[text[0], 'cut']]]);
    for (const leave of [i => LessonRunner.goTo(i + 1), () => { location.hash = '#/'; }]) {
      await watch();
      const video = await page.$('.film video');
      await run(leave, index);
      await until(el => el.paused && !el.isConnected && !el.hasAttribute('src'), video);
      assert.deepEqual(await spoken(), [[text[0], 'cut']]);
    }
    await page.waitForSelector('.lr', { state: 'detached' });
    assert.equal(await run(() => overlap), 0, 'One voice at a time');
    await context.close();
  };

  const phone = async () => {
    const all = await open({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }, 'off');
    const { context, page, files, index, run, until, button, spoken, show, watch, hurry, calm } = all;

    /* By touch. The stored choice keeps the voice off, until a tap turns it on. */
    await show();
    await button(WATCH).tap();
    await until(() => look().state === 'playing' && look().time > 0.1);
    /* A second tap on the same spot would be the second half of a double tap, which the film ignores. */
    await page.locator('.film-screen').tap({ position: { x: 30, y: 30 } });
    const { line, state } = await run(() => look());
    assert.deepEqual([state, await spoken()], ['paused', []]);
    await button('Voice').tap();
    await button('Play the film').tap();
    await button('Next sentence').tap();
    assert.deepEqual(await spoken(), [[text[line - 1], 'cut'], [text[line], '']]);
    await button('Read instead').tap();
    assert.deepEqual([await run(() => look().state), await page.locator('.film-text').isVisible()], ['paused', true], 'Reading stops the film');
    await show();
    assert.equal(await run(() => { document.querySelector('.film-start button').click(); return said.length; }), 1, 'The voice starts within the press, because a phone allows no later sound');

    await layout(all, 390, 844);
    await layout(all, 320, 568);

    /* Another theme has another file. It goes on at the same moment, and the voice does not notice. */
    await watch();
    const then = await run(() => { const { time } = look(); document.documentElement.dataset.theme = 'light'; return time; });
    const moment = await until(() => look().file === 'light.mp4' && look().ready > 2 && look().time);
    assert.ok(moment >= then && moment < 1.3, `From ${then} to ${moment}`);
    await button('Pause the film').click();
    assert.deepEqual(await spoken(), [[text[0], 'cut']], 'A new theme does not start the sentence again');
    const rest = await run(() => { const { time } = look(); document.documentElement.dataset.theme = 'dark'; return time; });
    const still = await until(() => look().file === 'dark.mp4' && look().ready > 1 && look());
    assert.deepEqual([still.state, still.paused], ['paused', true]);
    assert.ok(Math.abs(still.time - rest) < 0.05, `From ${rest} to ${still.time}`);

    /* A film that does not load says so. Its text stays, and the next press tries again. */
    for (const fault of ['missing', 'junk', 'silent']) {
      files.film = fault;
      await show();
      await button(WATCH).click();
      if (fault === 'silent') await hurry();
      await until(() => document.querySelector('.film-note').textContent === 'The film did not load. Open "Read instead" for its text.');
      assert.deepEqual([await run(() => look().state), await spoken()], ['new', [[text[0], 'cut']]]);
    }
    /* The next press waits as long as the first one. */
    const wait = await run(() => new Promise(done => {
      const from = performance.now();
      const check = () => (document.querySelector('.film-note').textContent ? done(performance.now() - from) : requestAnimationFrame(check));
      document.querySelector('.film-start [data-film="play"]').click();
      check();
    }));
    assert.ok(wait > 19000, `The film gave up after ${wait} ms`);
    await calm();
    await button('Read instead').click();
    assert.equal(await button('Read instead').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('.film-text li:visible').count(), text.length);
    files.film = 'whole';
    await button(WATCH).click();
    await until(() => look().state === 'playing' && look().time > 0.2);
    assert.equal(await page.locator('.film-note').textContent(), '');

    /* With less motion nothing starts by itself, and reading is a choice of the same size. */
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await show();
    const [first, second] = await page.locator('.film-start button').evaluateAll(list => list.map(el => [el.textContent, el.offsetHeight, el.offsetWidth]));
    assert.deepEqual([first[0], second[0], first[1]], [WATCH, 'Read instead', second[1]]);
    assert.ok(second[1] >= 44 && second[2] > first[2] * 0.8, 'The two buttons weigh the same');
    assert.equal(await page.locator('.film-screen video').getAttribute('tabindex'), '-1', 'The picture is no stop for the Tab key, in Firefox either');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.film-text').isVisible(), true);
    assert.deepEqual([await run(() => look().state), files.asked.filter(file => file.endsWith('mp4'))], ['new', []]);

    /* No sentence of a finished film covers a button with the empty part of a formula. */
    for (const [name, { beats }] of Object.entries(listed.window.LessonFilms)) {
      await run(([key, say]) => { LessonFilms[key] = { title: 'Test', seconds: 4, beats: say.map((line, i) => ({ at: i * 0.4, say: line })) }; }, [id, beats.map(beat => beat.say)]);
      await show();
      const covered = await run(() => {
        const film = document.querySelector('.lr-stage:not(.is-leaving) .film');
        const lines = [...film.querySelectorAll('.film-line')];
        film.querySelector('.film-bar').scrollIntoView({ block: 'center', behavior: 'instant' });
        return lines.flatMap((line, i) => {
          lines.forEach(other => other.classList.toggle('is-now', other === line));
          return [...film.querySelectorAll('.film-bar button')].filter(el => el.checkVisibility({ checkVisibilityCSS: true })).flatMap(el => {
            const box = el.getBoundingClientRect();
            const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            return el.contains(top) ? [] : [`${el.title || el.textContent} in sentence ${i} lies under ${top && [top, top.closest('.film-lines, .film-text, .lr-content, .lr-title, .lr-foot'), top.closest('.lr-stage')].map(item => item && item.className).join(' in ')}`];
          });
        });
      });
      assert.deepEqual(covered, [], name);
    }
    await run(([key, own]) => { LessonFilms[key] = own; }, [id, film]);

    /* Recorded sentences come first, and the device reads a missing one. */
    await run(name => { window.NarrationVoices = [{ id: 'test', label: 'Test voice', path: 'audio/test', type: 'wav', lessons: [name] }]; }, lesson.join('::'));
    await show();
    await run(() => { quick = true; });
    await button(WATCH).tap();
    await until(() => look().state === 'ended');
    const names = await run(list => list.map(item => LessonNarration.clipName(item)), text);
    assert.deepEqual(files.clips, names.map(name => `${lesson.join('/')}/${name}.wav`));
    assert.deepEqual(await spoken(), [[text[1], 'read']]);

    /* Without an entry in the list, the card is a normal text card. */
    files.asked.length = 0;
    await run(i => { window.LessonFilms = {}; LessonRunner.goTo(i - 1); LessonRunner.goTo(i); }, index);
    assert.equal(await page.locator('.film, .lr-film, [data-film]').count(), 0);
    assert.ok(await page.locator('.lr-content').isVisible());
    assert.deepEqual(files.asked, []);
    assert.equal(await run(() => overlap), 0, 'One voice at a time');
    await context.close();
  };

  try {
    for (let i = 0; i < 40 && !await fetch(base).then(r => r.ok, () => false); i++) await pause(100);
    await Promise.all([pictures, desktop(), phone()]);
    assert.deepEqual(errors, []);
    console.log('Films: ok');
  } finally {
    server.kill();
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
    await launch.then(browser => browser.close(), () => {});
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
