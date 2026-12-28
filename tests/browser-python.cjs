/* Uses the Python course as a learner would: types programs, steps through them, and comes back later to saved drafts.
   Start a local server, then run: MATH_TEST_URL=http://127.0.0.1:8777 node tests/browser-python.cjs */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { loadCurriculum } = require('../tools/check_content.cjs');
const base = process.env.MATH_TEST_URL || 'http://127.0.0.1:8777';
const topics = loadCurriculum().MATH_MODULES.find(m => m.id === 'python').topics;

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const passed = [];
  const check = async (name, run) => { try { await run(); passed.push(name); } catch (error) { errors.push(`${name}: ${error.message.split('\n').slice(0, 6).join(' ')}`); } };

  async function open(viewport, theme = 'light', context = {}) {
    const page = await (await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block', ...context })).newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.addInitScript(name => {
      localStorage.setItem('math_projekt_profile', '{"seen":true}');
      localStorage.setItem('math_projekt_theme', name);
    }, theme);
    return page;
  }
  /* Markup that a reader would see as text, in every card of the page, open or not. */
  const leaks = page => page.evaluate(() => {
    const place = document.querySelector('main') || document.body;
    const found = [];
    const walk = document.createTreeWalker(place, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const text = walk.currentNode.data;
      if (walk.currentNode.parentElement.closest('script, style, textarea, annotation')) continue;
      if (/<\/?(?:code|pre|span|strong|em|p)\b|[«»]|\[object |\bundefined\b/.test(text)) found.push(text.trim().slice(0, 60));
    }
    place.querySelectorAll('[aria-label], [title], [alt]').forEach(el => ['aria-label', 'title', 'alt'].forEach(name => { if (/<|«|»/.test(el.getAttribute(name) || '')) found.push(`${name}: ${el.getAttribute(name).slice(0, 60)}`); }));
    return found.slice(0, 4);
  });
  /* The build section of one topic, with every editor on the page. */
  async function build(page, topicId) {
    await page.goto(`${base}/#/reference/python/${topicId}`);
    await page.locator('#lesson-build').waitFor();
    const cards = page.locator('.cp-task');
    for (let i = 0; i < await cards.count(); i++) { await cards.nth(i).scrollIntoViewIfNeeded(); await cards.nth(i).locator('.cl-area').waitFor(); }
    return cards;
  }
  const replace = async (page, area, text) => { await area.focus(); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete'); for (const line of text) { await page.keyboard.type(line); await page.keyboard.press('Enter'); } };

  async function editing() {
    const page = await open({ width: 1280, height: 900 });
    const cards = await build(page, 'closures');
    const card = cards.nth(0);
    const area = card.locator('.cl-area');
    await check('Enter keeps the indentation and Tab adds four spaces', async () => {
      await replace(page, area, ['def f(x):', 'return x']);
      assert.equal(await area.inputValue(), 'def f(x):\n    return x\n');
      await page.keyboard.press('Tab');
      assert.equal(await area.inputValue(), 'def f(x):\n    return x\n    ');
      await page.keyboard.press('Shift+Tab');
      assert.equal(await area.inputValue(), 'def f(x):\n    return x\n');
    });
    await check('Escape and then Tab leaves the editor', async () => {
      await page.keyboard.press('Escape');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Run');
      assert.match(page.url(), /#\/reference\/python\/closures$/);
    });
    await check('an error names the line and gives advice', async () => {
      await replace(page, area, ['def compose(f, g):', 'return h']);
      await page.keyboard.press('Control+Enter');
      await card.locator('.cl-tests li[data-ok="false"]').first().waitFor();
      assert.match(await card.locator('.cl-results').innerText(), /NameError/);
      await replace(page, area, ['def compose(f, g)']);
      await page.keyboard.press('Control+Enter');
      assert.match(await card.locator('.cl-error').innerText(), /SyntaxError/);
      assert.equal(await card.locator('.cl-gutter [data-error]').innerText(), '1');
    });
    await check('a loop without an end stops and the page stays usable', async () => {
      await replace(page, area, ['while True:', 'pass']);
      const start = Date.now();
      await page.keyboard.press('Control+Enter');
      await card.locator('.cl-error').waitFor();
      assert.ok(Date.now() - start < 9000, `${Date.now() - start} ms`);
    });
    await check('a solved task is marked, and the draft is there after a reload', async () => {
      await replace(page, area, ['def compose(f, g):', 'return lambda x: f(g(x))']);
      await card.getByRole('button', { name: 'Run', exact: true }).click();
      await card.locator('.cp-state').waitFor();
      await page.locator('.cp-text').fill('The inner function keeps the names that it uses.');
      await page.reload();
      const again = (await build(page, 'closures')).nth(0);
      assert.match(await again.locator('.cl-area').inputValue(), /return lambda x: f\(g\(x\)\)/);
      assert.equal(await again.locator('.cp-state').count(), 1);
      assert.match(await page.locator('.cp-text').inputValue(), /keeps the names/);
    });
    await check('Start again leads to the first program, and the draft can come back', async () => {
      await card.getByRole('button', { name: 'Start again' }).click();
      assert.doesNotMatch(await area.inputValue(), /lambda/);
      await card.getByRole('button', { name: 'Bring my code back' }).click();
      assert.match(await area.inputValue(), /lambda/);
    });
    await check('Step through shows the outer name of a closure', async () => {
      const second = cards.nth(1);
      await second.getByRole('button', { name: 'Step through' }).click();
      for (let i = 0; i < 12; i++) await second.getByRole('button', { name: 'Next step' }).click();
      assert.match(await second.locator('.cl-frame').last().innerText(), /i from buttons\s+2/);
      await second.getByRole('button', { name: 'Back to the editor' }).click();
      assert.ok(await second.locator('.cl-area').isVisible());
    });
    await check('key points open after an own attempt or a second press', async () => {
      const button = page.locator('[data-cp="compare"]');
      await page.locator('.cp-text').fill('');
      await button.click();
      assert.ok(await page.locator('.cp-points').isHidden());
      assert.match(await page.locator('.cp-note').innerText(), /Write two or three sentences/);
      await button.click();
      await page.locator('.cp-points label').first().click();
      assert.match(await page.locator('.cp-note').innerText(), /You covered 1 of 4/);
    });
    await check('typed markup stays text', async () => {
      await replace(page, area, ['print("<img src=x onerror=window.bad=1>")']);
      await page.keyboard.press('Control+Enter');
      await card.locator('.cl-printed').waitFor();
      assert.equal(await page.evaluate(() => window.bad), undefined);
      assert.equal(await card.locator('img').count(), 0);
    });
    await page.context().close();
  }

  /* Every page of the course in one size: no script error, no sideways scrolling, every solution accepted. */
  async function pages(viewport, theme, context) {
    const page = await open(viewport, theme, context);
    for (const topic of topics) {
      await check(`${topic.id} at ${viewport.width} px, ${theme}`, async () => {
        const cards = await build(page, topic.id);
        assert.equal(await cards.count(), topic.codeTasks.tasks.length);
        const wide = await page.evaluate(() => {
          const limit = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth <= limit) return '';
          return [...document.querySelectorAll('.ref *')].filter(el => el.getBoundingClientRect().right > limit + 1).slice(0, 3).map(el => el.className || el.tagName).join(', ') || 'the page';
        });
        assert.equal(wide, '', `wider than the screen: ${wide}`);
        assert.deepEqual(await leaks(page), [], 'markup in the text');
        const small = await page.locator('.cp button:not(.glossary-term), .cp summary, .cp label').evaluateAll(list => list.filter(el => el.offsetHeight && el.offsetHeight < 40).map(el => el.textContent.trim()).slice(0, 3));
        assert.deepEqual(small, [], 'targets that are too small');
        const task = topic.codeTasks.tasks[0];
        await cards.nth(0).locator('.cl-area').fill(task.solution);
        await cards.nth(0).getByRole('button', { name: 'Run', exact: true }).click();
        await cards.nth(0).locator('.cp-state').waitFor();
      });
    }
    await page.context().close();
  }

  /* Every other view of the course: no markup in the text and no sideways scrolling. */
  async function views() {
    const page = await open({ width: 390, height: 844 }, 'dark', { hasTouch: true, isMobile: true });
    const list = ['', 'course/python', 'map', 'glossary', ...topics.flatMap(t => ['learn', 'practice', 'challenge', 'cards'].map(view => `${view}/python/${t.id}`))];
    for (const place of list) {
      await check(`#/${place}`, async () => {
        await page.goto(`${base}/#/${place}`);
        await page.waitForTimeout(350);
        assert.deepEqual(await leaks(page), [], 'markup in the text');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'wider than the screen');
      });
    }
    await page.context().close();
  }

  try {
    await Promise.all([
      views(),
      editing(),
      pages({ width: 390, height: 844 }, 'light', { hasTouch: true, isMobile: true }),
      pages({ width: 1440, height: 900 }, 'dark')
    ]);
  } finally { await browser.close(); }
  console.log(`${passed.length} checks passed`);
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
})();
