/* Uses the grapher as a learner would: with a keyboard, a mouse, and two fingers.
   Start a local server, then run: MATH_TEST_URL=http://127.0.0.1:8777 node tests/browser-grapher.cjs */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.MATH_TEST_URL || 'http://127.0.0.1:8777';

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const outside = [];
  const passed = [];

  async function open(viewport, rows, options = {}, context = {}) {
    const page = await (await browser.newContext({ viewport, reducedMotion: 'reduce', ...context })).newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', request => { const url = new URL(request.url()); if (/^https?:$/.test(url.protocol) && url.origin !== new URL(base).origin) outside.push(url.href); });
    await page.addInitScript(() => localStorage.setItem('math_projekt_profile', '{"seen":true}'));
    await page.goto(base);
    await page.waitForFunction(() => window.Grapher && window.katex && document.querySelector('.module-card'));
    await page.evaluate(([list, settings]) => {
      document.body.innerHTML = '<div class="graph-explorer-container" id="place"></div>';
      window.grapher = Grapher.mount(document.getElementById('place'), { expressions: list, ...settings });
    }, [rows, options]);
    await page.waitForFunction(() => grapher.getView().right > grapher.getView().left);
    const see = {
      page,
      results: () => page.evaluate(() => grapher.getResults().map(({ type, value, message, params, name }) => ({ type, value, message, params, name }))),
      texts: () => page.evaluate(() => grapher.getRows().map(row => row.text)),
      view: () => page.evaluate(() => grapher.getView()),
      field: n => page.locator('.gr-input').nth(n),
      tag: async () => { await page.waitForTimeout(60); return page.locator('.gr-tag').evaluate(el => (el.hidden ? '' : el.textContent)); },
      /* The place of a graph point on the screen. */
      at: async (x, y) => page.evaluate(([px, py]) => { const box = document.querySelector('.gr-canvas').getBoundingClientRect(); const v = grapher.getView(); return [box.left + (px - v.left) / (v.right - v.left) * box.width, box.top + (v.top - py) / (v.top - v.bottom) * box.height]; }, [x, y]),
      /* The share of pixels near a point that differ from the paper and the grid. */
      ink: async (x, y, least = 30) => page.evaluate(([px, py, tint]) => {
        const r = 3;
        const canvas = document.querySelector('.gr-canvas'); const v = grapher.getView(); const k = canvas.width / canvas.clientWidth;
        const cx = (px - v.left) / (v.right - v.left) * canvas.width; const cy = (v.top - py) / (v.top - v.bottom) * canvas.height;
        const { data } = canvas.getContext('2d').getImageData(Math.round(cx - r * k), Math.round(cy - r * k), Math.round(2 * r * k), Math.round(2 * r * k));
        let colored = 0;
        for (let i = 0; i < data.length; i += 4) if (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) > tint) colored++;
        return colored / (data.length / 4);
      }, [x, y, least])
    };
    return see;
  }
  const check = async (name, run) => { try { await run(); passed.push(name); } catch (error) { errors.push(`${name}: ${error.message.split('\n').slice(0, 6).join(' ')}`); } };
  const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

  async function typing() {
    const g = await open({ width: 1280, height: 900 }, ['y = x^2']);
    await check('typing, a missing letter, and its slider', async () => {
      await g.field(0).focus();
      await g.page.keyboard.press('Enter');
      await g.page.keyboard.type('y = a x + b');
      assert.equal((await g.results())[1].type, 'error');
      await g.page.getByRole('button', { name: 'All', exact: true }).click();
      assert.deepEqual((await g.texts()).slice(1), ['y = a x + b', 'a = 1', 'b = 1']);
      await g.page.getByLabel('Slider for a').focus();
      await g.page.keyboard.press('ArrowRight');
      assert.equal((await g.texts())[2], 'a = 1.1');
      await g.page.waitForTimeout(60);
      assert.ok(await g.ink(5, 6.5) > 0.1, 'the line did not follow its slider');
    });
    await check('undo and redo', async () => {
      await g.page.waitForTimeout(600);
      await g.page.getByRole('button', { name: 'Undo' }).click();
      assert.equal((await g.texts())[2], 'a = 1');
      await g.page.getByRole('button', { name: 'Redo' }).click();
      assert.equal((await g.texts())[2], 'a = 1.1');
    });
    await check('a slider plays and stops', async () => {
      await g.page.getByRole('button', { name: 'Play' }).first().click();
      await g.page.waitForTimeout(500);
      await g.page.getByRole('button', { name: 'Pause' }).first().click();
      const text = (await g.texts())[2];
      assert.notEqual(text, 'a = 1.1');
      await g.page.waitForTimeout(200);
      assert.equal((await g.texts())[2], text);
    });
    await check('a range for the slider', async () => {
      await g.page.getByRole('button', { name: /^Change the range/ }).first().click();
      await g.page.getByLabel('To', { exact: true }).fill('2');
      await g.page.keyboard.press('Tab');
      assert.equal(await g.page.getByLabel('Slider for a').getAttribute('max'), '2');
      assert.ok((await g.results())[2].value <= 2);
    });
    await check('Backspace in an empty row removes it', async () => {
      await g.field(1).fill('');
      await g.page.keyboard.press('Backspace');
      assert.equal((await g.texts()).length, 3);
      assert.equal(await g.page.evaluate(() => document.activeElement.value), 'y = x^2');
    });
    await check('a key inserts its symbol where the cursor is', async () => {
      await g.field(0).fill('y = ');
      await g.page.getByRole('button', { name: 'square root' }).click();
      await g.page.keyboard.type('x)');
      assert.equal((await g.texts())[0], 'y = sqrt(x)');
      assert.equal((await g.results())[0].type, 'curve');
    });
    await check('color, dashes, and hiding', async () => {
      await g.page.getByRole('button', { name: 'Color and style of row 1' }).click();
      await g.page.getByRole('button', { name: 'Purple' }).click();
      assert.equal(await g.page.locator('.gr-row').first().getAttribute('data-hue'), 'iris');
      assert.ok(await g.ink(4, 2) > 0.2);
      await g.page.getByRole('button', { name: 'Hide' }).click();
      await g.page.waitForTimeout(60);
      assert.equal(await g.ink(4, 2), 0);
    });
    await check('a table with a fitted line', async () => {
      await g.page.getByRole('button', { name: 'Table' }).click();
      const cells = [[1, 2], [2, 4], [3, 6], [4, 8]];
      for (const [r, row] of cells.entries()) for (const [c, value] of row.entries()) await g.page.getByLabel(`Row ${r + 1}, column ${c + 1}`).fill(String(value));
      await g.page.getByRole('button', { name: 'Fit a line' }).click();
      const { params } = (await g.results()).at(-1);
      assert.equal((await g.texts()).at(-1), 'y1 ~ m x1 + b1', 'b already has a value');
      near(params[0][1], 2);
      near(params[1][1], 0);
    });
    await check('cells pasted from a spreadsheet', async () => {
      await g.page.getByLabel('Row 1, column 1').evaluate(el => { const data = new DataTransfer(); data.setData('text', '1\t3\r\n2\t5\r\n3\t7\r\n4\t9\r\n5\t11\r\n'); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); });
      const { params } = (await g.results()).at(-1);
      near(params[1][1], 1);
    });
    await g.page.close();
  }

  async function graph() {
    const g = await open({ width: 1280, height: 900 }, ['y = x^2 - 4', 'x^2 + y^2 = 9', 'y < -x - 6', 'P = (3, 5)', 'r = 1 + cos(theta)', '(5 cos(t), 2 sin(t))', '(x^2 - 1)/(x - 1) {x > 0}']);
    const canvas = g.page.locator('.gr-canvas');
    await check('each kind of formula draws', async () => {
      assert.deepEqual((await g.results()).map(r => r.type), ['curve', 'relation', 'region', 'value', 'curve', 'curve', 'curve']);
      await g.page.waitForTimeout(80);
      for (const [x, y] of [[1, -3], [0, 3], [3, 5], [2, 0], [0, 2], [4, 5]]) assert.ok(await g.ink(x, y) > 0.1, `nothing at (${x}, ${y})`);
      assert.ok(await g.ink(-6.3, -5.2, 14) > 0.9, 'the region is not filled');
      assert.equal(await g.ink(-4.3, 3.3, 14), 0);
    });
    await check('a special point shows its coordinates', async () => {
      await g.field(0).focus();
      const [x, y] = await g.at(0, -4);
      await g.page.mouse.click(x + 3, y);
      assert.match(await g.tag(), /^(Minimum|y-intercept) \(0, −4\)$/);
      const zero = await g.at(2, 0);
      await g.page.mouse.click(...zero);
      assert.match(await g.tag(), /^(Zero|Crossing) \(2, 0\)$/);
    });
    await check('a drag follows the curve', async () => {
      await g.page.mouse.move(...await g.at(1.3, 1.3 ** 2 - 4));
      await g.page.mouse.down();
      await g.page.mouse.move(...await g.at(1.62, 3), { steps: 4 });
      const [, x, y] = (await g.tag()).match(/\(([^,]+), ([^)]+)\)/);
      await g.page.mouse.up();
      near(Number(x), 1.62, 0.04);
      near(Number(y.replace('−', '-')), Number(x) ** 2 - 4, 0.06);
    });
    await check('a point moves under the mouse and rewrites its formula', async () => {
      await g.page.mouse.move(...await g.at(3, 5));
      await g.page.mouse.down();
      await g.page.mouse.move(...await g.at(-6, 4.02), { steps: 5 });
      await g.page.mouse.up();
      assert.equal((await g.texts())[3], 'P = (-6, 4)');
    });
    await check('drag moves the view, home returns', async () => {
      const before = await g.view();
      const [x, y] = await g.at(7, -1);
      await g.page.mouse.move(x, y);
      await g.page.mouse.down();
      await g.page.mouse.move(x - 60, y + 30, { steps: 4 });
      await g.page.mouse.up();
      const after = await g.view();
      assert.ok(after.left > before.left + 0.5 && after.top > before.top + 0.2);
      await g.page.getByRole('button', { name: 'Back to the first view' }).click();
      near((await g.view()).left, -10);
    });
    await check('the wheel zooms about the mouse', async () => {
      const [x, y] = await g.at(2, 1);
      await g.page.mouse.move(x, y);
      await g.page.mouse.wheel(0, -240);
      await g.page.waitForTimeout(80);
      const now = await g.at(2, 1);
      near(now[0], x, 0.5);
      near(now[1], y, 0.5);
      assert.ok((await g.view()).right < 10);
      await g.page.getByRole('button', { name: 'Back to the first view' }).click();
    });
    await check('the keyboard follows a curve and finds points', async () => {
      await g.field(0).focus();
      await canvas.focus();
      await g.page.keyboard.press('n');
      assert.match(await g.tag(), /\(/);
      await g.page.keyboard.press('Escape');
      await g.page.keyboard.press('t');
      const first = await g.tag();
      await g.page.keyboard.press('ArrowRight');
      assert.notEqual(await g.tag(), first);
      assert.equal(await g.page.locator('.gr [aria-live]').textContent(), await g.tag());
      await g.page.keyboard.press('Escape');
      await g.page.keyboard.press('ArrowRight');
      assert.ok((await g.view()).left > -10);
      await g.page.keyboard.press('0');
      near((await g.view()).left, -10);
    });
    await check('settings: degrees and bounds', async () => {
      await g.field(0).fill('sin(90)');
      await g.page.getByRole('button', { name: 'Graph settings' }).click();
      await g.page.getByRole('button', { name: 'Degrees' }).click();
      near((await g.results())[0].value, 1);
      await g.page.getByLabel('x to', { exact: true }).fill('2pi');
      await g.page.keyboard.press('Tab');
      near((await g.view()).right, 2 * Math.PI, 1e-6);
      await g.page.getByRole('button', { name: 'Graph settings' }).click();
    });
    await check('nothing runs after the graph is gone', async () => {
      await g.page.evaluate(() => { grapher.destroy(); document.body.click(); });
      assert.equal(await g.page.locator('.gr').count(), 0);
    });
    await g.page.close();
  }

  async function phone(width) {
    const g = await open({ width, height: 780 }, ['y = a x^2 - 2', 'a = 1', 'y = \\frac{\\sin(x)}{x} + \\sqrt{x^2 + 1} + 12345678 x^{12} - 87654321'].map(latex => ({ latex })), {}, { hasTouch: true, isMobile: true });
    const touch = await g.page.context().newCDPSession(g.page);
    const send = (type, points) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    await check(`${width}px: two fingers zoom`, async () => {
      const [x, y] = await g.at(-4, 2);
      await send('touchStart', [[x - 20, y], [x + 20, y]]);
      await send('touchMove', [[x - 40, y], [x + 40, y]]);
      await send('touchEnd', []);
      const { left, right } = await g.view();
      near(right - left, 10, 0.5);
    });
    await check(`${width}px: nothing is cut off, and controls suit a finger`, async () => {
      assert.equal(await g.page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
      await g.page.getByRole('button', { name: 'Graph settings' }).tap();
      await g.page.getByRole('button', { name: 'Color and style of row 1' }).tap();
      await g.page.getByRole('button', { name: /^Change the range/ }).tap();
      await g.field(0).focus();
      await g.page.mouse.move(5, 5);
      const small = await g.page.evaluate(() => [...document.querySelectorAll('.gr button, .gr input')].filter(el => el.offsetWidth && getComputedStyle(el).opacity !== '0').filter(el => { /* A pressed button shrinks for a moment, so this reads the layout size. */ return el.offsetWidth < 44 || el.offsetHeight < 44; }).map(el => `${el.className} ${el.title}`));
      assert.deepEqual(small, []);
      assert.equal(await g.page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
      const unnamed = await g.page.evaluate(() => [...document.querySelectorAll('.gr button, .gr input')].filter(el => !el.getAttribute('aria-label') && !el.textContent.trim() && !el.labels?.length).map(el => el.className));
      assert.deepEqual(unnamed, []);
    });
    await g.page.screenshot({ path: `tmp/grapher-${width}.png`, fullPage: true });
    await g.page.close();
  }

  require('node:fs').mkdirSync('tmp', { recursive: true });
  await Promise.all([typing(), graph(), phone(390), phone(320)]);
  await browser.close();
  console.log(JSON.stringify({ passed: passed.length, errors, outside }, null, 2));
  if (errors.length || outside.length) process.exitCode = 1;
})();
