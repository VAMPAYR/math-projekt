// The Listen button in a real browser: node tests/browser-narration.cjs
// Clips and the voice of the device are stand-ins, so the test needs no sound card and no recordings.
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium, devices } = require('playwright');
const { lines, load } = require('../tools/narration.cjs');

const port = 8890 + Math.floor(Math.random() * 100);
const base = `http://127.0.0.1:${port}/`;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const lesson = 'calculus-1::derivatives';
const { specs } = load();
const shots = process.env.MATH_SHOTS;

/* A tenth of a second of silence. */
function silence() {
  const samples = 800;
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + samples * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(samples * 2, 40);
  return wav;
}

/* Speaks at once and remembers what it was asked to say. */
function standIn() {
  const said = [];
  window.said = said;
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  const synth = {
    getVoices: () => [{ voiceURI: 'one', name: 'Voice One', lang: 'en-US', localService: true }, { voiceURI: 'two', name: 'Voice Two', lang: 'en-GB', localService: false }],
    addEventListener() {}, cancel() { clearTimeout(synth.timer); if (synth.now) { const u = synth.now; synth.now = null; u.onerror({ error: 'canceled' }); } },
    speak(u) { said.push({ text: u.text, rate: u.rate, voice: u.voice && u.voice.voiceURI }); synth.now = u; synth.timer = setTimeout(() => { synth.now = null; u.onend(); }, window.slow ? 5000 : 15); }
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth });
}

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'tools', 'serve.cjs'), String(port), '--plain'], { stdio: 'ignore' });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  const open = async (options, recorded) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block', ...options });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(standIn);
    const asked = [];
    if (!recorded) await page.route('**/js/narration_voices.js', route => route.fulfill({ contentType: 'text/javascript', body: 'window.NarrationVoices = [];' }));
    if (recorded) {
      await page.route('**/js/narration_voices.js', route => route.fulfill({ contentType: 'text/javascript', body: `window.NarrationVoices = [{ id: 'test', label: 'Test voice', path: 'audio/test', type: 'wav', lessons: ['${lesson}'] }];` }));
      await page.route('**/audio/test/**', route => {
        const file = route.request().url().split('/audio/test/')[1];
        asked.push(file);
        if (recorded(file, asked.length)) route.fulfill({ contentType: 'audio/wav', body: silence() }); else route.fulfill({ status: 404, body: '' });
      });
    }
    await page.goto(`${base}#/learn/calculus-1/derivatives`);
    await page.waitForSelector('.lr-stage', { timeout: 8000 });
    const listen = page.locator('.lr-listen');
    const settled = () => page.waitForFunction(() => !document.querySelector('.is-read'), null, { timeout: 15000 });
    return { page, asked, listen, settled };
  };

  try {
    for (let i = 0; i < 40 && !await fetch(base).then(r => r.ok, () => false); i++) await pause(100);
    const known = new Map(lines([lesson]).map(line => [line.clip, line.text]));

    /* The voice of the device. */
    const own = async () => {
      const { page, listen, settled } = await open({ viewport: { width: 1280, height: 800 } });
      assert.equal(await page.evaluate(() => said.length), 0, 'Nothing is read before the button is pressed');
      await listen.click();
      assert.equal(await listen.getAttribute('aria-pressed'), 'true');
      await pause(60);
      await settled();
      /* The first card is a task. The learner has it in view, so the voice waits and says so in writing. */
      assert.equal(await page.evaluate(() => said.length), 0, 'A task is not read aloud');
      assert.match(await page.locator('.lr-voice-note').innerText(), /Your turn/);
      if (shots) await page.screenshot({ path: `${shots}/listen-task.png` });
      await page.evaluate(() => LessonRunner.goTo(2));
      await page.waitForFunction(() => said.length > 0);
      await settled();
      assert.equal(await page.locator('.lr-voice-note').isVisible(), false);
      const first = await page.evaluate(() => said.map(item => item.text).join(' '));
      const title = await page.locator('.lr-title').innerText();
      assert.ok(first.startsWith(title.replace(/[.?]$/, '').slice(0, 5)), `The derivation starts with its title: ${first}`);
      assert.doesNotMatch(first, /[\\${}<>]/, 'No formula code is read');
      assert.equal(await page.locator('[data-voice] option').first().innerText(), 'Standard voice');
      if (shots) await page.screenshot({ path: `${shots}/listen-desktop.png` });

      await page.locator('[data-rate]').selectOption('1.25');
      await page.locator('[data-voice]').selectOption('device:two');
      await pause(100);
      await settled();
      const last = await page.evaluate(() => said[said.length - 1]);
      assert.deepEqual([last.rate, last.voice], [1.25, 'two']);
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('math_projekt_narration'))), { voice: 'device:two', rate: 1.25, help: false });

      /* The next card is read without another click, and pressing the button in the middle stops the voice. */
      await page.evaluate(() => { said.length = 0; window.slow = true; LessonRunner.goTo(3); });
      await page.waitForFunction(() => said.length === 1);
      assert.equal(await page.locator('.is-read').count(), 1, 'The part that is read is marked');
      await listen.click();
      await pause(80);
      assert.equal(await page.evaluate(() => said.length), 1, 'Nothing follows after the stop');
      assert.equal(await page.locator('.is-read').count(), 0);
      assert.equal(await page.locator('.lr-voice').isVisible(), false);
      await page.evaluate(() => LessonRunner.goTo(11));
      await pause(80);
      assert.equal(await page.evaluate(() => said.length), 1, 'The narration stays off');
      await listen.click();
      await page.waitForFunction(() => said.length === 2);
      await page.evaluate(() => { location.hash = '#/'; });
      await page.waitForSelector('.lr', { state: 'detached' });
      await pause(80);
      assert.equal(await page.evaluate(() => said.length), 2, 'Leaving the lesson stops the voice');
    };

    /* Recorded clips come first. A missing clip is read by the device. */
    const clips = async () => {
      const { page, asked, listen, settled } = await open({ ...devices['Pixel 7'], viewport: { width: 320, height: 640 } }, (file, count) => count !== 2);
      await listen.click();
      await pause(400);
      await settled();
      /* A card can be a single clip, so the second one may come from the next card. */
      for (let i = 1; asked.length < 2 && i < 6; i++) { await page.evaluate(n => LessonRunner.goTo(n), i); await pause(400); await settled(); }
      assert.ok(asked.length >= 2, 'Clips were requested');
      await page.evaluate(() => LessonRunner.goTo(0));
      for (const file of asked) assert.ok(known.has(file.split('/').pop().replace('.wav', '')), `${file} is on the list of recordable lines`);
      const spoken = await page.evaluate(() => said.map(item => item.text));
      assert.ok(spoken.length >= 1 && known.get(asked[1].split('/').pop().replace('.wav', '')).startsWith(spoken[0].slice(0, 30)), 'The device reads the missing line');
      assert.equal(await page.locator('[data-voice]').inputValue(), 'recorded:test');
      const layout = await page.evaluate(() => ({
        wide: document.documentElement.scrollWidth - innerWidth,
        out: [...document.querySelectorAll('.lr-top button, .lr-top a, .lr-top select')].filter(el => { const b = el.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth || b.width < 44 || b.height < 44; }).map(el => el.outerHTML.slice(0, 80)),
        track: document.querySelector('.lr-track').getBoundingClientRect().width
      }));
      assert.deepEqual([layout.wide, layout.out], [0, []], 'The bar fits a narrow phone');
      assert.ok(layout.track >= 24, `The progress bar keeps ${layout.track}px`);
      if (shots) await page.screenshot({ path: `${shots}/listen-phone.png` });

      /* Every card of the lesson asks only for lines on the list. */
      const total = await page.evaluate(() => LessonRunner.cardCount());
      for (let i = 1; i < total; i++) { await page.evaluate(n => LessonRunner.goTo(n), i); await pause(120); await settled(); }
      const strange = asked.filter(file => !known.has(file.split('/').pop().replace('.wav', '')));
      assert.deepEqual(strange, [], 'Lines that the tool does not list');
    };
    /* Help after a wrong answer: it waits for a tap, or it starts by itself when the learner asks for that. */
    const help = async () => {
      const { page } = await open({ ...devices['Pixel 7'], viewport: { width: 320, height: 640 } });
      const cards = specs.get(lesson).cards;
      const at = cards.findIndex(card => card.answer && card.answer.kind === 'choice' && card.answer.options.some(option => !option.correct && option.feedback));
      const wrong = cards[at].answer.options.findIndex(option => !option.correct && option.feedback);
      const miss = async () => {
        await page.evaluate(n => { LessonRunner.goTo(0); LessonRunner.goTo(n); }, at);
        await page.locator(`.lr-opt[data-i="${wrong}"]`).click();
        await page.locator('.lr-go').click();
        await page.locator('.lr-hear').waitFor();
      };
      await miss();
      await pause(600);
      assert.equal(await page.evaluate(() => said.length), 0, 'The help is silent until the learner asks for it');
      const hear = page.locator('.lr-hear');
      await page.evaluate(() => { window.slow = true; });
      await hear.click();
      await page.waitForFunction(() => said.length === 1);
      assert.match(await hear.innerText(), /Stop/);
      await hear.click();
      await pause(80);
      assert.match(await hear.innerText(), /Hear (?:a hint|the first steps|the explanation)/);
      assert.equal(await page.evaluate(() => said.length), 1, 'A second tap stops the voice');
      const box = page.locator('.lr-hear-all input');
      const fits = await page.evaluate(() => [...document.querySelectorAll('.lr-hear, .lr-hear-all')].every(el => { const b = el.getBoundingClientRect(); return b.height >= 44 && b.left >= 0 && b.right <= innerWidth; }) && document.documentElement.scrollWidth <= innerWidth);
      assert.ok(fits, 'The help fits a narrow phone');
      if (shots) await page.screenshot({ path: `${shots}/help-phone.png` });
      await box.check();
      await page.waitForFunction(() => said.length === 2);
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('math_projekt_narration')).help), true);
      await page.evaluate(() => LessonRunner.goTo(0));
      await pause(80);
      assert.equal(await page.evaluate(() => said.length), 2, 'The voice stops with the card');
    };
    await Promise.all([own(), clips(), help()]);
    assert.deepEqual(errors, []);
    console.log('Narration: ok');
  } finally { await browser.close(); server.kill(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
