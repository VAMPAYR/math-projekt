// Browser regressions for the figure and curriculum repair.
// Start the static site, then run with Playwright available through NODE_PATH.
// MATH_SMOKE_PART=2/4 visits the second quarter of the topics, so that several runs can share the work.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
let browser;

(async () => {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, serviceWorkers: 'block' });
  const errors = [];
  const missingAssets = [];
  const appUrl = new URL(process.env.MATH_TEST_URL || 'http://127.0.0.1:8765');
  const localAsset = url => {
    const parsed = new URL(url);
    return parsed.origin === appUrl.origin && /\.(?:js|css)$/i.test(parsed.pathname);
  };
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (localAsset(response.url()) && response.status() >= 400) missingAssets.push(`${response.status()} ${new URL(response.url()).pathname}`);
  });
  page.on('requestfailed', request => {
    if (localAsset(request.url())) missingAssets.push(`${request.failure()?.errorText || 'Request failed'} ${new URL(request.url()).pathname}`);
  });
  const outside = [];
  page.on('request', request => { const { protocol, origin, href } = new URL(request.url()); if (/^https?:$/.test(protocol) && origin !== appUrl.origin) outside.push(href); });
  await page.goto(appUrl.href, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => typeof MathEngine !== 'undefined' && document.querySelector('.module-card'));
  assert.ok(await page.evaluate(() => typeof window.katex?.render === 'function'), 'KaTeX failed to load');
  // A first visit offers three short steps, and one press skips them for good.
  await page.locator('.onb').waitFor();
  await page.locator('.onb-skip').click();
  await page.locator('.onb').waitFor({ state: 'detached' });
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.locator('.onb').count(), 0, 'Onboarding returned after it was skipped');
  // On a phone the course list opens as a sheet above its scrim, and its links work.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#courses-btn').click();
  await page.locator('.nav-module-link[href="#/course/geometry"]').click();
  await page.waitForFunction(() => location.hash === '#/course/geometry' && document.querySelectorAll('.stop').length > 0);
  assert.equal(await page.locator('.sidebar.open').count(), 0, 'The course sheet stayed open after a choice');
  await page.goBack();
  await page.waitForFunction(() => document.querySelector('.continue'));
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    const clippedActions = await page.evaluate(() => {
      const header = document.querySelector('.content-header').getBoundingClientRect();
      return [...document.querySelectorAll('.content-header button')].filter(button => button.offsetParent).filter(button => {
        const rect = button.getBoundingClientRect();
        return rect.left < 0 || rect.right > innerWidth + 1 || rect.bottom > header.bottom + 1 || rect.width < 44 || rect.height < 44;
      }).map(button => button.id);
    });
    assert.deepEqual(clippedActions, [], `Mobile header actions are clipped or too small at ${width}px`);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  const modules = await page.evaluate(() => window.MATH_MODULES.map(m => ({ id: m.id, topics: m.topics.map(t => t.id) })));
  const [part, parts] = (process.env.MATH_SMOKE_PART || '1/1').split('/').map(Number);
  const all = modules.flatMap(mod => mod.topics.map(topicId => ({ mod, topicId })));
  const mine = all.filter((_, i) => i % parts === part - 1);
  const defects = [];
  let checked = 0;
  let modesChecked = 0;
  const inspectFigures = async (moduleId, topicId, width) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(([m, t]) => MathEngine.openReference(m, t), [moduleId, topicId]);
    await page.waitForTimeout(150);
    const findings = await page.evaluate(() => {
      const findings = [];
      const content = document.getElementById('content-inner');
      // "undefined" is a legitimate mathematical answer, e.g. f(2) at a hole.
      // It is a rendering defect when it replaces a heading or authored step.
      if ([...content.querySelectorAll('h2,h3,h4,.step-title,.step-content,.sb-step-btn,.mp-part-question')]
        .some(el => el.textContent.trim() === 'undefined') || content.textContent.includes('[object Object]')) findings.push('Malformed rendered content');
      content.querySelectorAll('.katex-error').forEach(el => findings.push('KaTeX: ' + el.getAttribute('title')));
      content.querySelectorAll('.math-diagram svg, .intuition-lab-visual svg, .inline-model svg').forEach(svg => {
        const bounds = svg.viewBox.baseVal;
        if (!bounds.width || !bounds.height) return;
        svg.querySelectorAll('text').forEach(label => {
          const bbox = label.getBBox();
          const matrix = svg.getScreenCTM().inverse().multiply(label.getScreenCTM());
          const corners = [[bbox.x, bbox.y], [bbox.x + bbox.width, bbox.y + bbox.height]]
            .map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
          if (corners.some(p => p.x < bounds.x - 2 || p.y < bounds.y - 2 || p.x > bounds.x + bounds.width + 2 || p.y > bounds.y + bounds.height + 2)) findings.push('Clipped figure label: ' + label.textContent);
        });
      });
      content.querySelectorAll('.viz-container canvas').forEach(canvas => {
        const rect = canvas.getBoundingClientRect();
        if (Math.abs(rect.width / rect.height - canvas.width / canvas.height) > 0.01) findings.push('Canvas aspect ratio changed');
        const parent = canvas.parentElement;
        if (rect.right > parent.getBoundingClientRect().right + 2) {
          const style = getComputedStyle(parent);
          const accessibleScroll = ['auto', 'scroll'].includes(style.overflowX)
            && parent.scrollWidth > parent.clientWidth
            && parent.classList.contains('viz-scrollable')
            && parent.tabIndex === 0 && parent.getAttribute('role') === 'region';
          if (!accessibleScroll) findings.push('Canvas clipped without an accessible scroll region');
        }
      });
      return findings;
    });
    findings.forEach(finding => defects.push({ moduleId, topicId, width, finding }));
    checked++;
  };
  for (const { mod, topicId } of mine) {
    await inspectFigures(mod.id, topicId, 1440);
    const modes = await page.locator('.mode-selector .mode-btn').allTextContents();
    for (const label of modes.filter(label => label.trim() !== 'Learn')) {
      const mode = label.trim().toLowerCase().replace(/\s/g, '');
      await page.evaluate(([mode, m, t]) => MathEngine.switchMode(mode, m, t), [mode, mod.id, topicId]);
      const invalid = await page.locator('.katex-error').count();
      if (invalid) defects.push({ moduleId: mod.id, topicId, mode, finding: 'Invalid math in activity mode' });
      modesChecked++;
    }
  }
  for (const { mod, topicId } of mine) await inspectFigures(mod.id, topicId, 390);
  // Narrow-screen charts must remain readable and separately operable by keyboard.
  await inspectFigures('probability-statistics', 'descriptive-statistics', 390);
  await page.evaluate(() => {
    const wide = Object.assign(document.createElement('div'), { id: 'wide-chart', className: 'viz-container' });
    document.getElementById('content-inner').prepend(wide);
    Viz.barChart('wide-chart', [4, 9, 6, 2].map((value, i) => ({ label: `Group ${i + 1}`, value })), { width: 900, title: 'Wide chart' });
  });
  const scrollRegion = page.locator('.viz-container.viz-scrollable').first();
  await scrollRegion.waitFor();
  await scrollRegion.focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('.viz-container.viz-scrollable')?.scrollLeft > 0);
  await inspectFigures('calculus-1', 'derivatives', 390);
  await page.locator('.ref-figure').first().scrollIntoViewIfNeeded();
  const tangent = page.locator('.ref-figure [role="slider"]').first();
  await tangent.focus();
  const previousX = await tangent.getAttribute('aria-valuenow');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(before => document.querySelector('.ref-figure [role="slider"]').getAttribute('aria-valuenow') !== before, previousX, { timeout: 5000 });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForFunction(() => !document.querySelector('.viz-container.viz-scrollable'));
  // A theme change must preserve the learner's answer and figure control.
  await page.evaluate(() => MathEngine.openReference('calculus-1', 'derivatives'));
  await page.locator('.ref-figure').first().scrollIntoViewIfNeeded();
  const knob = page.locator('.ref-figure [role="slider"]').first();
  await knob.focus();
  const start = await knob.getAttribute('aria-valuenow');
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await page.waitForFunction(before => document.querySelector('.ref-figure [role="slider"]').getAttribute('aria-valuenow') !== before, start);
  await page.waitForTimeout(400);
  const moved = await knob.getAttribute('aria-valuenow');
  await page.locator('#theme-toggle-btn').click();
  assert.equal(await knob.getAttribute('aria-valuenow'), moved, 'Theme toggle reset a figure');
  await page.evaluate(() => MathEngine.openReference('beginning-algebra', 'linear-equations-one-var'));
  assert.equal(await page.locator('.ref .fr-input').count(), 0, 'The reference page holds practice again');
  await page.locator('#lesson-practice a[href="#/practice/beginning-algebra/linear-equations-one-var"]').click();
  await page.getByRole('button', { name: 'All problems' }).click();
  const input = page.locator('.free-response-card .fr-input:visible').first();
  await input.fill('12345');
  await page.locator('#theme-toggle-btn').click();
  assert.equal(await input.inputValue(), '12345', 'Theme toggle discarded numeric input');
  // Numeric entry must work through a real keyboard/DOM interaction.
  const exactAnswer = await page.evaluate(() => window.MATH_MODULES.find(m => m.id === 'beginning-algebra').topics
    .find(t => t.id === 'linear-equations-one-var').freeResponse[0].accept[0]);
  await input.fill(String(exactAnswer));
  await input.press('Enter');
  await page.waitForTimeout(100);
  assert.equal(await input.isDisabled(), true, 'Correct numeric entry did not complete');
  // The grapher keeps the learner's formulas through a theme change, and leaving the page removes it.
  await page.evaluate(() => MathEngine.openReference('trigonometry', 'unit-circle'));
  await page.locator('.graph-explorer-container').first().scrollIntoViewIfNeeded();
  await page.locator('.gr-canvas').first().waitFor();
  await page.locator('.gr-input').first().fill('y = 2x + 1');
  const paper = () => page.evaluate(() => [...document.querySelector('.gr-canvas').getContext('2d').getImageData(8, 8, 1, 1).data].join());
  const paperBefore = await paper();
  await page.evaluate(() => MathEngine.toggleTheme());
  await page.waitForFunction(before => [...document.querySelector('.gr-canvas').getContext('2d').getImageData(8, 8, 1, 1).data].join() !== before, paperBefore);
  assert.equal(await page.locator('.gr-input').first().inputValue(), 'y = 2x + 1', 'Theme switch discarded an edited formula');
  assert.ok(await page.evaluate(() => document.querySelector('.graph-explorer-hint').textContent.includes('radians')), 'Trig explorer omitted angle units');
  await page.evaluate(() => MathEngine.goHome());
  assert.equal(await page.locator('.gr').count(), 0, 'A removed grapher stayed on the page');
  if (await page.evaluate(() => document.documentElement.dataset.theme === 'dark')) await page.locator('#theme-toggle-btn').click();
  await inspectFigures('geometry', 'points-lines-angles', 390);
  fs.mkdirSync('tmp', { recursive: true });
  await page.locator('.math-diagram').first().screenshot({ path: 'tmp/geometry-mobile.png' });
  await inspectFigures('trigonometry', 'unit-circle', 1440);
  await page.locator('.math-diagram').first().screenshot({ path: 'tmp/trigonometry-desktop.png' });
  // Persist real practice credit, export it, and restore it through FileReader.
  await page.evaluate(() => MathEngine.markTopicComplete('beginning-algebra', 'linear-equations-one-var'));
  const mastery = await page.evaluate(() => GameState.getTopicMastery('linear-equations-one-var', 'beginning-algebra'));
  assert.ok(mastery.score > 0, 'Practice did not retain module-specific mastery');
  await page.reload({ waitUntil: 'networkidle' });
  assert.deepEqual(await page.evaluate(() => GameState.getTopicMastery('linear-equations-one-var', 'beginning-algebra')), mastery,
    'Practice mastery did not survive reload');
  const progressFile = `tmp/smoke-progress-${part}.json`;
  const downloadReady = page.waitForEvent('download');
  await page.evaluate(() => MathEngine.exportProgressFile());
  await (await downloadReady).saveAs(progressFile);
  const exported = fs.readFileSync(progressFile, 'utf8');
  const payload = JSON.parse(exported);
  assert.equal(payload.storage.math_hero_progress['beginning-algebra::linear-equations-one-var'].completed, true);
  assert.equal(payload.storage.math_hero_game_state.masterySchemaVersion, 2);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.evaluate(() => GameState.getTopicMastery('linear-equations-one-var', 'beginning-algebra').score), 0);
  await page.evaluate(data => MathEngine.importProgressFile(new File([data], 'progress.json', { type: 'application/json' })), exported);
  await page.waitForFunction(() => GameState.getTopicMastery('linear-equations-one-var', 'beginning-algebra').score > 0);
  await page.reload({ waitUntil: 'networkidle' });
  assert.deepEqual(await page.evaluate(() => GameState.getTopicMastery('linear-equations-one-var', 'beginning-algebra')), mastery,
    'Import did not preserve module-specific mastery');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('math_hero_progress'))['beginning-algebra::linear-equations-one-var'].completed), true);
  assert.deepEqual(outside, [], 'A page requested something from another server');
  console.log(JSON.stringify({ checked, modesChecked, progressRoundTrip: 'passed', errors, missingAssets, defects }, null, 2));
  await browser.close();
  assert.deepEqual(errors, [], 'Browser runtime errors');
  assert.deepEqual(missingAssets, [], 'Missing local JavaScript or CSS assets');
  assert.deepEqual(defects, [], 'Curriculum or figure defects');
})().catch(async error => { console.error(error); if (browser) await browser.close(); process.exitCode = 1; });
