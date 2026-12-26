// A learner who gets stuck always finds a way on: node tests/browser-stuck.cjs
// Gives wrong answers on purpose in every kind of problem, in a lesson, and in review, the daily set, the quick session, and the six-week set.
// MATH_SHOTS=<folder> keeps pictures.
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

const port = 8990 + Math.floor(Math.random() * 100);
const base = `http://127.0.0.1:${port}/`;
const shots = process.env.MATH_SHOTS;
const TOPIC = ['beginning-algebra', 'linear-equations-one-var'];
const due = Object.fromEntries([['exercises', 0], ['freeResponse', 1]].map(([field, index]) => [`${TOPIC.join('::')}::${field}::${index}`,
  { topicId: TOPIC[1], moduleId: TOPIC[0], field, index, strength: 1, due: 1, last: 1, reps: 1, lapses: 1, firstSeen: 1, lastCorrect: false, history: [] }]));

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'tools', 'serve.cjs'), String(port), '--plain'], { stdio: 'ignore' });
  for (let i = 0; ; i++) { try { if ((await fetch(base)).ok) break; } catch (error) { if (i > 60) throw error; } await new Promise(resolve => setTimeout(resolve, 100)); }
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const open = async (width, hash) => {
      const page = await browser.newPage({ viewport: { width, height: width < 360 ? 640 : width < 700 ? 844 : 800 }, serviceWorkers: 'block' });
      page.setDefaultTimeout(15000);
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(items => { localStorage.setItem('math_projekt_profile', '{"onboarded":true}'); if (!localStorage.getItem('math_hero_srs')) localStorage.setItem('math_hero_srs', JSON.stringify({ items })); }, due);
      await page.goto(base + hash);
      await page.waitForFunction(() => typeof MathEngine !== 'undefined' && window.PracticeStage && window.LessonRunner);
      return page;
    };
    /* Every button of the bar stands inside the window and is large enough for a finger. */
    const fits = async (page, where) => {
      const faults = await page.evaluate(() => {
        const list = [...document.querySelectorAll('.lr-bar button')].filter(b => b.offsetWidth);
        const out = list.map(b => [b.textContent.trim() || b.getAttribute('aria-label'), b.getBoundingClientRect()]).filter(([, r]) => r.left < 0 || r.right > innerWidth + 0.5 || r.height < 43.5 || r.width < 43.5).map(([name, r]) => `${name}: ${Math.round(r.left)} to ${Math.round(r.right)}, ${Math.round(r.width)} by ${Math.round(r.height)}`);
        if (document.documentElement.scrollWidth > innerWidth) out.push(`the page is ${document.documentElement.scrollWidth - innerWidth} px too wide`);
        return out;
      });
      assert.deepEqual(faults, [], where);
    };
    const shot = (page, name) => (shots ? page.waitForTimeout(500).then(() => page.screenshot({ path: `${shots}/${name}.png` })) : null);
    const goText = page => page.locator('.lr-go').innerText();

    /* ---------- Practice: three misses, or a look at the answer ---------- */
    const practice = async width => {
      const page = await open(width, `#/practice/${TOPIC.join('/')}`);
      await page.waitForSelector('.exercise-card.is-current');
      const bring = field => page.evaluate(async name => {
        const card = document.querySelector(`.exercise-card[data-field="${name}"]`);
        const select = document.querySelector('[data-pr-set]');
        for (let set = 0; set < (select ? select.options.length : 1); set++) {
          if (select) { select.value = String(set); select.dispatchEvent(new Event('change')); }
          for (let i = 0; i < 14; i++) {
            if (card.classList.contains('is-current')) return card.id;
            const [skip, next] = ['skip', 'go'].map(act => document.querySelector(`[data-pr="${act}"]`));
            if (!document.querySelector('.exercise-card.is-current')) break;
            (skip.hidden ? next : skip).click();
            await new Promise(resolve => setTimeout(resolve, 20));
          }
        }
        return null;
      }, field);
      for (const field of ['freeResponse', 'fillBlanks', 'multiPart', 'fadedExamples', 'stepBuilder', 'matching', 'exercises', 'strategySelect']) {
        const id = await bring(field);
        const where = `${field} at ${width}`;
        assert.ok(id, `${where} can be reached with Skip`);
        const card = page.locator(`#${id}`);
        assert.equal(await page.locator('[data-pr="skip"]').innerText(), 'Skip', where);
        await fits(page, where);
        if (['freeResponse', 'fillBlanks', 'multiPart', 'fadedExamples'].includes(field)) {
          for (let miss = 1; miss <= 3; miss++) {
            if (/Try again/.test(await goText(page))) await page.click('[data-pr="go"]');
            for (const input of await card.locator('input[type="text"]:not(:disabled)').all()) if (await input.isVisible()) await input.fill(String(9000 + miss));
            await page.click('[data-pr="go"]');
            await fits(page, `${where}, miss ${miss}`);
            await shot(page, `${width}-${field}-${miss}`);
          }
        } else if (field === 'stepBuilder' || field === 'matching') {
          for (let miss = 1; miss <= 3; miss++) {
            await page.evaluate(([name, kind]) => {
              const el = document.getElementById(name);
              if (kind === 'stepBuilder') { [...el.querySelectorAll('.sb-step-btn:not(:disabled)')].sort((a, b) => b.dataset.stepIdx - a.dataset.stepIdx)[0].click(); return; }
              const left = el.querySelector('.match-left-item:not(.matched)');
              left.click();
              [...el.querySelectorAll('.match-right-item:not(.matched)')].find(right => right.dataset.pairIdx !== left.dataset.pairIdx).click();
            }, [id, field]);
            await page.waitForTimeout(750);
          }
        } else {
          /* Strategy, hint, first steps, then the answer. */
          for (let i = 0; i < 4 && !/Continue|results/.test(await goText(page)); i++) await page.click('[data-pr="help"]');
        }
        const seen = {
          freeResponse: '.solution-feedback.show', fillBlanks: '.solution-feedback.show', multiPart: '.mp-given', fadedExamples: '.fe-given', stepBuilder: '.sb-placed-step.given', matching: '.match-left-item.matched',
          exercises: '.solution-content.show', strategySelect: '.option-btn.correct'
        }[field];
        assert.ok(await card.locator(seen).first().isVisible(), `${where}: the way on is on the page`);
        if (field === 'freeResponse') {
          const [question, xp] = await page.evaluate(name => [document.querySelector(`#${name} .exercise-question`).textContent, GameState.getXP()], id);
          assert.match(await card.locator('.pr-way:not(.pr-strategy)').innerText(), /It starts like this/);
          await card.locator('.pr-more').click();
          assert.notEqual(await card.locator('.exercise-question').textContent(), question, 'The next version has other numbers');
          assert.equal(await card.locator('.fr-input').isEnabled(), true);
          assert.equal(await page.evaluate(() => GameState.getXP()), xp, 'An opened solution earns nothing');
          await page.click('[data-pr="help"]');
        }
      }
      await page.close();
    };

    /* ---------- A lesson: skipped questions come back after the last card ---------- */
    const lesson = async width => {
      const page = await open(width, `#/learn/${TOPIC.join('/')}`);
      await page.waitForSelector('.lr-go');
      const info = () => page.evaluate(() => { const at = LessonRunner.getContext(); return { index: at.index, total: at.total, type: at.card.type, kind: at.card.answer && at.card.answer.kind, solved: at.solved, finished: at.finished }; });
      const stage = '.lr-stage:not(.is-leaving)';
      let skipped = null;
      let missed = false;
      for (let step = 0; step < 70; step++) {
        const now = await info();
        if (now.finished) break;
        await fits(page, `card ${now.index + 1} at ${width}`);
        const skip = page.locator('[data-act="skip"]');
        if (now.kind && !now.solved && now.type !== 'predict') {
          if (await skip.count() && (skipped === null || now.kind !== 'number' || missed)) {
            if (skipped === null) skipped = now.index;
            await skip.click();
          } else if (now.kind === 'number' && !missed) {
            for (let miss = 1; miss <= 3; miss++) {
              await page.locator(`${stage} input[type="text"]`).fill(String(9000 + miss));
              await page.click('.lr-go');
              const sure = page.locator('[data-sure="1"]');
              if (await sure.count()) await sure.click();
              await fits(page, `lesson, miss ${miss} at ${width}`);
              await shot(page, `${width}-lesson-${miss}`);
              if (miss === 2) assert.match(await page.locator('.lr-sheet').innerText(), /It starts like this/, 'The second miss brings the first steps');
              if (miss < 3) { assert.match(await page.locator('.lr-bar').innerText(), /Show (?:me )?why[\s\S]*Try again/); await page.click('.lr-go'); }
              if (miss === 2) { assert.match(await page.locator(`${stage} .lr-hint`).innerText(), /It starts like this/, 'The help stays on the card for the next try'); await shot(page, `${width}-lesson-help`); }
            }
            assert.match(await page.locator('.lr-sheet').innerText(), /Here is why/, 'The third miss opens the explanation');
            missed = true;
          } else {
            if (now.kind !== 'manipulate') assert.match(await page.locator('.lr-resume').innerText(), /skipped/);
            if (now.kind !== 'manipulate' && skipped !== -1) { assert.equal(now.index, skipped, 'The first skipped question comes back first'); skipped = -1; await shot(page, `${width}-lesson-back`); }
            await page.click('[data-act="show"]');
          }
        } else if (now.kind && !now.solved) {
          await page.evaluate(place => { const pick = document.querySelector(`${place} .lr-opt input`); if (pick) { pick.click(); return; } const range = document.querySelector(`${place} input[type="range"]`); range.dispatchEvent(new Event('input', { bubbles: true })); range.dispatchEvent(new Event('change', { bubbles: true })); }, stage);
          await page.click('.lr-go');
        } else await page.click('.lr-go');
        await page.waitForTimeout(60);
      }
      assert.equal((await info()).finished, true, `The lesson at ${width} can be finished without one right answer`);
      assert.equal(missed, true);
      assert.equal(skipped, -1);
      assert.match(await page.locator('.lr-done').innerText(), /0\s*of/);
      assert.equal(await page.locator('.lr-resume').count(), 0);
      await page.close();
    };

    /* ---------- The sets that mix topics ---------- */
    const sets = async () => {
      const page = await open(390, '');
      for (const [name, call] of [['review', 'showReviewSession'], ['daily', 'showDailyChallenge'], ['quick', 'showQuickSession'], ['season', 'showSeasonalChallenge']]) {
        await page.evaluate(run => MathEngine[run](), call);
        await page.waitForSelector('.exercise-card.is-current');
        const wrong = await page.evaluate(() => (GameState.getState().totalWrong || 0));
        for (let i = 0; i < 4 && !/Continue|results/.test(await goText(page)); i++) await page.click('[data-pr="help"]');
        assert.match(await goText(page), /Continue|results/, `${name}: the answer settles the problem`);
        await fits(page, name);
        const shown = await page.evaluate(() => { const card = document.querySelector('.exercise-card.is-current'); return !!card.querySelector('.option-btn.correct') || !!card.querySelector('.solution-feedback.show, .is-asked.show'); });
        assert.ok(shown, `${name}: the answer is on the page`);
        if (name === 'review') {
          await page.waitForTimeout(450);
          assert.ok(await page.locator('.lr-sheet .help-links, .exercise-card.is-current .solution-feedback.show .help-links').first().isVisible(), 'review: lesson links are visible');
        }
        assert.equal(await page.evaluate(() => (GameState.getState().totalWrong || 0)), wrong, `${name}: asking is not a mistake`);
        await shot(page, `set-${name}`);
      }
      /* Quick session Skip gives the next card a distinct id so it stays interactive. */
      await page.evaluate(() => MathEngine.showQuickSession());
      await page.waitForSelector('.exercise-card.is-current');
      const firstId = await page.locator('.exercise-card.is-current').getAttribute('id');
      const wrongBeforeSkip = await page.evaluate(() => (GameState.getState().totalWrong || 0));
      await page.click('[data-pr="skip"]');
      await page.waitForFunction(prev => { const el = document.querySelector('.exercise-card.is-current'); return el && el.id !== prev; }, firstId);
      const secondId = await page.locator('.exercise-card.is-current').getAttribute('id');
      assert.notEqual(secondId, firstId, 'quick Skip assigns a new card id');
      for (let i = 0; i < 4 && !/Continue|results/.test(await goText(page)); i++) await page.click('[data-pr="help"]');
      assert.match(await goText(page), /Continue|results/, 'quick card after Skip can settle through help');
      const quickShown = await page.evaluate(() => { const card = document.querySelector('.exercise-card.is-current'); return !!card.querySelector('.option-btn.correct') || !!card.querySelector('.solution-feedback.show, .is-asked.show'); });
      assert.ok(quickShown, 'quick card after Skip shows its answer or solution');
      assert.equal(await page.evaluate(() => (GameState.getState().totalWrong || 0)), wrongBeforeSkip, 'quick Skip and asking are not mistakes');
      await shot(page, 'quick-after-skip');
      /* The daily set takes typed problems where a topic has no choice problems. */
      await page.evaluate(() => { MATH_MODULES.forEach(mod => mod.topics.forEach(topic => { topic.exercises = []; })); MathEngine.showDailyChallenge(); });
      await page.waitForSelector('.exercise-card.is-current');
      const card = page.locator('.exercise-card.is-current');
      for (let miss = 1; miss <= 3; miss++) {
        if (/Try again/.test(await goText(page))) await page.click('[data-pr="go"]');
        await card.locator('.fr-input').fill(String(9000 + miss));
        await page.click('[data-pr="go"]');
        await fits(page, `typed daily problem, miss ${miss}`);
        await shot(page, `daily-typed-${miss}`);
        if (miss < 3) assert.match(await goText(page), /Try again/, `The daily set allows another try after miss ${miss}`);
      }
      assert.match(await goText(page), /Continue|results/);
      assert.match(await page.locator('.lr-sheet, .exercise-card.is-current .solution-feedback.show').first().innerText(), /[Aa]nswer/, 'The third miss shows the answer');
      await page.close();
    };

    /* ---------- Deep links into a lesson card and a reference section ---------- */
    const deepLinks = async () => {
      const cardPage = await open(390, `#/learn/${TOPIC.join('/')}/same-both`);
      await cardPage.waitForSelector('.lr-go');
      const at = await cardPage.evaluate(() => LessonRunner.getContext());
      assert.ok(at.index > 0, 'card deep link opens past card 1');
      assert.equal(at.card.id, 'same-both', 'card deep link opens the requested card');
      assert.match(await cardPage.locator('.lr-resume').innerText(), /Start from card 1/, 'card deep link notes how to restart');
      await cardPage.close();

      const refPage = await open(390, `#/reference/${TOPIC.join('/')}/lesson-method`);
      await refPage.waitForSelector('#lesson-method');
      await refPage.waitForFunction(() => {
        const el = document.getElementById('lesson-method');
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top < innerHeight && rect.bottom > 0;
      }, null, { timeout: 5000 });
      await refPage.close();
    };

    /* Every part has its own page and storage, so the parts can run side by side. */
    await Promise.all([practice(320), practice(1280), lesson(320).then(() => lesson(390)), sets(), deepLinks()]);
    assert.deepEqual(errors, []);
    console.log('Stuck learners: ok');
  } finally { await browser.close(); server.kill(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
