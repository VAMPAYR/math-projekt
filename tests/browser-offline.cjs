// The phone app in a real browser: node tests/browser-offline.cjs
// Starts its own server, saves every lesson, stops the server, and opens lessons that were never visited.
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium, devices } = require('playwright');

const port = 8790 + Math.floor(Math.random() * 100);
const base = `http://127.0.0.1:${port}/`;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'tools', 'serve.cjs'), String(port)], { stdio: 'ignore' });
  const browser = await chromium.launch();
  const errors = [];
  try {
    for (let i = 0; i < 40 && !await fetch(base).then(r => r.ok, () => false); i++) await pause(100);

    /* An Android phone. */
    const context = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('math_projekt_offline') || '{}').at, null, { timeout: 30000 });
    assert.ok(await page.evaluate(() => navigator.serviceWorker.ready.then(() => true)), 'The worker is running');

    const missing = await page.evaluate(async () => { const cache = await caches.open(Offline.CACHE); const out = []; for (const url of Offline.core()) if (!await cache.match(url)) out.push(url); return out; });
    assert.deepEqual(missing, [], 'Files of the first page that were not saved');

    /* Skip the welcome, then save every lesson with the button. */
    await page.evaluate(() => { MathEngine.closeSheet(); MathEngine.showApp(); });
    await page.locator('[data-app="save"]').tap();
    await page.locator('text=Every lesson is saved on this device.').waitFor({ timeout: 60000 });
    const saved = await page.evaluate(async () => { const cache = await caches.open(Offline.CACHE); return (await Promise.all(Offline.extra().map(url => cache.match(url)))).filter(Boolean).length; });
    assert.equal(saved, await page.evaluate(() => Offline.extra().length), 'Every lesson file and the 3D library are saved');

    /* No connection at all. */
    server.kill();
    await pause(300);
    assert.equal(await fetch(base).then(() => 'up', () => 'down'), 'down');
    await page.goto(`${base}#/`);
    await page.reload();
    const topics = await page.evaluate(() => ['geometry', 'calculus3', 'landau-mechanics'].map(id => MATH_MODULES.find(m => m.id === id)).filter(Boolean).map(m => `${m.id}/${m.topics[0].id}`));
    assert.equal(topics.length, 3);
    for (const topic of topics) {
      await page.evaluate(t => { location.hash = `#/learn/${t}`; }, topic);
      await page.waitForFunction(t => location.hash.endsWith(t) && window.LessonRunner && LessonRunner.cardCount() > 0, topic, { timeout: 15000 });
      assert.ok(await page.locator('.lr').isVisible(), `${topic} opens without a connection`);
    }
    assert.ok(await page.evaluate(() => document.fonts.ready.then(() => [...document.fonts].some(font => font.status === 'loaded'))), 'The fonts load from the copy');
    await context.close();

    /* An iPhone reads how to install by hand, because Safari has no install button. */
    const phone = await browser.newContext({ ...devices['iPhone 14'], defaultBrowserType: undefined, serviceWorkers: 'block' });
    const other = spawn(process.execPath, [path.join(__dirname, '..', 'tools', 'serve.cjs'), String(port)], { stdio: 'ignore' });
    try {
      for (let i = 0; i < 40 && !await fetch(base).then(r => r.ok, () => false); i++) await pause(100);
      const iphone = await phone.newPage();
      iphone.on('pageerror', error => errors.push(error.message));
      await iphone.goto(base);
      /* A new address or device starts empty, so the first screen offers the import. */
      await iphone.locator('.onb-moved button').tap();
      assert.ok(await iphone.locator('#progress-import-input').count(), 'The first screen leads to the import');
      assert.match(await iphone.locator('.sheet').textContent(), new RegExp(`127.0.0.1:${port}`));
      await iphone.evaluate(() => { MathEngine.closeSheet(); MathEngine.showApp(); });
      assert.match(await iphone.locator('.app-sheet').textContent(), /Add to Home Screen/);
      assert.ok(await iphone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'The sheet fits the phone');
      await iphone.locator('[data-app="progress"]').tap();
      assert.match(await iphone.locator('#progress-tools-title').textContent(), /Save or restore progress/);
    } finally { other.kill(); }
    assert.deepEqual(errors, []);
    console.log('Offline and install checks passed.');
  } finally {
    server.kill();
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
