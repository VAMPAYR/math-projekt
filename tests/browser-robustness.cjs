// Browser regressions for impatient input, interrupted lessons, full storage, and hostile text.
// Start the static site, then run with Playwright available: MATH_TEST_URL=http://127.0.0.1:8765 node tests/browser-robustness.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const LESSON = ['foundations', 'number-systems'];
const HOSTILE = '"><img src=x onerror="window.__ran=1"><script>window.__ran=1</script>';
let browser;

(async () => {
  browser = await chromium.launch({ headless: true });
  const appUrl = new URL(process.env.MATH_TEST_URL || 'http://127.0.0.1:8765');
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
  const errors = [];
  const outside = [];
  context.on('request', request => { const url = new URL(request.url()); if (/^http/.test(url.protocol) && url.origin !== appUrl.origin) outside.push(url.href); });
  const open = async () => {
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => { if (!localStorage.getItem('math_projekt_profile')) localStorage.setItem('math_projekt_profile', '{"onboarded":true}'); });
    await page.goto(appUrl.href);
    await page.waitForFunction(() => window.MathEngine && window.LessonRunner && window.PracticeStage && window.Tutor);
    return page;
  };
  const page = await open();
  const place = () => page.evaluate(() => { const at = LessonRunner.getContext(); return at && { index: at.index, attempts: at.attempts.length }; });
  const go = hash => page.evaluate(to => { location.hash = to; }, hash);

  /* ---------- Lesson: one press checks, and the answer to it stays ---------- */
  const [moduleId, topicId] = LESSON;
  /* Saves a run that has reached the first multiple-choice question, then opens the lesson there. */
  const openCard = async pick => {
    await go('#/');
    await page.waitForFunction(() => !document.querySelector('.lr'));
    const at = await page.evaluate(async ([m, t]) => {
      await LessonLibrary.load(m);
      const mod = MATH_MODULES.find(item => item.id === m);
      const { cards } = LessonLibrary.resolve(mod.topics.find(item => item.id === t), mod, { widgets: MathWidgets });
      const index = cards.findIndex(card => card.type === 'check' && card.answer.kind === 'choice');
      const keys = cards.map(LessonRunner.core.cardKey);
      const run = Object.fromEntries(keys.slice(0, index).map(key => [key, { s: 'seen', t: 0 }]));
      localStorage.setItem('math_projekt_lessons', JSON.stringify({ lessons: { [`${m}::${t}`]: { at: keys[index], index, total: cards.length, run, updatedAt: 1 } } }));
      LessonRunner.reload();
      const right = cards[index].answer.options.findIndex(option => option.correct);
      return { index, right, wrong: right ? 0 : 1 };
    }, LESSON);
    assert.ok(at.index > 0, 'This lesson has no multiple-choice check. Pick another lesson.');
    await go(`#/learn/${moduleId}/${topicId}`);
    await page.waitForFunction(([id, index]) => { const now = LessonRunner.getContext(); return now && now.topicId === id && now.index === index; }, [topicId, at.index]);
    await page.locator(`.lr-stage:not(.is-leaving) .lr-opt[data-i="${at[pick]}"]`).click();
    return at;
  };
  /* Some checks ask for confidence before they show the result. */
  const sure = page.locator('.lr-bar button', { hasText: 'Likely' });
  const choice = await openCard('wrong');
  await page.locator('.lr-go').dblclick();
  await page.waitForTimeout(700);
  if (await sure.isVisible()) await sure.dblclick();
  await page.waitForTimeout(300);
  assert.equal((await place()).index, choice.index, 'A double click on Check left the card');
  assert.ok(await page.locator('.lr-sheet').isVisible(), 'A double click on Check closed the feedback');
  await openCard('wrong');
  await page.evaluate(() => document.activeElement.blur());
  for (let i = 0; i < 6; i++) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.equal((await place()).index, choice.index, 'A held Enter key ran past the feedback');

  /* ---------- Lesson: leave in the middle, use the back button, reload ---------- */
  await go('#/glossary');
  await page.waitForSelector('#glossary-search');
  assert.equal(await page.locator('.lr').count(), 0, 'The lesson stayed on the page after leaving');
  await page.goBack();
  await page.waitForFunction(() => LessonRunner.getContext());
  assert.equal((await place()).index, choice.index, 'The back button lost the place in the lesson');
  await page.reload();
  await page.waitForFunction(() => window.LessonRunner && LessonRunner.getContext());
  assert.equal((await place()).index, choice.index, 'A reload lost the place in the lesson');

  /* ---------- Practice and drill ---------- */
  await go('#/practice/foundations/set-theory');
  await page.waitForSelector('.exercise-card.is-current');
  const label = () => page.locator('.pr-foot .lr-go').textContent();
  const card = page.locator('.exercise-card.is-current');
  if (await card.locator('.option-btn').count()) await card.locator('.option-btn').first().click(); else await card.locator('input[type="text"]').first().fill('1');
  const slow = await page.context().newCDPSession(page);
  await slow.send('Emulation.setCPUThrottlingRate', { rate: 12 });
  await page.locator('.pr-foot .lr-go').dblclick();
  await page.waitForTimeout(300);
  await slow.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  assert.notEqual(await label(), 'Check', 'A double click on Check closed the practice feedback');
  assert.ok(await page.locator('.pr-foot .lr-sheet').isVisible(), 'Practice feedback is hidden after a double click');
  await go('#/drill');
  await page.locator('.dr-start .btn-primary').click();
  await page.locator('#drill-input').fill('-99999');
  await page.locator('#drill-go').dblclick();
  await page.waitForTimeout(300);
  assert.ok(await page.locator('#drill-feedback').isVisible(), 'A double click on Check skipped the reason in a drill');

  /* ---------- Two tabs keep each other's progress ---------- */
  const other = await open();
  await other.evaluate(([m, t]) => MathEngine.markTopicComplete(m, t), LESSON);
  await page.waitForTimeout(300);
  await page.evaluate(() => MathEngine.markTopicComplete('foundations', 'set-theory'));
  const done = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('math_hero_progress'))));
  assert.deepEqual(done.sort(), ['foundations::number-systems', 'foundations::set-theory'], 'One tab overwrote the progress of the other');
  await other.close();

  /* ---------- Hostile text in the glossary search and in an imported file ---------- */
  await go('#/glossary');
  await page.locator('#glossary-search').fill(HOSTILE);
  await page.waitForTimeout(200);
  assert.match(await page.locator('#glossary-count').textContent(), /No entry matches/);
  await go(`#/glossary/${encodeURIComponent(HOSTILE)}`);
  await page.waitForTimeout(200);
  await page.evaluate(async text => {
    const key = `foundations::${text}`;
    const storage = {
      math_hero_progress: { [key]: { completed: true, note: text } }, math_hero_streak: text, math_hero_srs: { items: { [`${key}::exercises::0`]: { due: text, strength: text } } },
      math_projekt_lessons: { lessons: { 'foundations::set-theory': { at: text, run: { [text]: { s: 'right', a: text } } } } }, math_projekt_profile: { goal: text, onboarded: true }
    };
    MathEngine.importProgressFile(new File([JSON.stringify({ storage })], 'progress.json'));
  }, HOSTILE);
  await page.waitForTimeout(500);
  for (const hash of ['#/', '#/review', '#/path', `#/learn/${moduleId}/${topicId}`, '#/achievements']) { await go(hash); await page.waitForTimeout(250); }
  assert.equal(await page.evaluate(() => window.__ran), undefined, 'Hostile text ran as script');
  assert.equal(await page.locator('img[src="x"]').count(), 0, 'Hostile text became an element');

  /* ---------- A lesson works while the browser refuses to store anything ---------- */
  const last = await openCard('right');
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await page.locator('.lr-go').click();
  await page.waitForTimeout(700);
  if (await sure.isVisible()) await sure.click();
  await page.waitForTimeout(700);
  await page.locator('.lr-go').click();
  await page.waitForFunction(index => LessonRunner.getContext().index === index + 1, last.index);

  assert.deepEqual(errors, [], 'Page errors');
  assert.deepEqual(outside, [], 'Requests to other hosts');
  console.log('Browser robustness checks passed.');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => browser && browser.close());
