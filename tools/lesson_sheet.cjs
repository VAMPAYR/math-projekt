// Contact sheet of one card lesson, for visual review.
//   node tools/lesson_sheet.cjs <module/topic> <out.png> [--w 390] [--h 844] [--theme light|dark] [--cards 1,4,7] [--base url]
// Prints script errors and every card that scrolls.
const { chromium } = require('playwright');

const [topic, out, ...rest] = process.argv.slice(2);
const option = (name, fallback) => { const i = rest.indexOf(`--${name}`); return i < 0 ? fallback : rest[i + 1]; };
if (!topic || !out) { console.error('Usage: node tools/lesson_sheet.cjs <module/topic> <out.png>'); process.exit(2); }
const width = Number(option('w', 390));
const height = Number(option('h', 844));
const theme = option('theme', 'light');
const base = option('base', process.env.MATH_TEST_URL || 'http://127.0.0.1:8777');

(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024, reducedMotion: 'reduce' });
  await context.addInitScript(name => localStorage.setItem('math_projekt_theme', name), theme);
  const page = await context.newPage();
  page.on('pageerror', error => console.log(`script error: ${error.message}`));
  await page.goto(`${base}/index.html#/learn/${topic}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.LessonRunner && LessonRunner.cardCount() > 0, null, { timeout: 15000 });
  const count = await page.evaluate(() => LessonRunner.cardCount());
  const picked = option('cards', '');
  const cards = picked ? picked.split(',').map(n => Number(n) - 1) : [...Array(count).keys()];
  const shots = [];
  for (const i of cards) {
    await page.evaluate(n => LessonRunner.goTo(n), i);
    await page.waitForTimeout(350);
    const extra = await page.evaluate(() => { const box = document.querySelector('.lr-scroll'); return box.scrollHeight - box.clientHeight; });
    if (extra > 4) console.log(`card ${i + 1} scrolls by ${extra} px`);
    shots.push((await page.screenshot()).toString('base64'));
  }
  const columns = width < 800 ? 7 : 3;
  const zoom = width < 800 ? 0.62 : 0.42;
  const sheet = await browser.newPage({ viewport: {
    width: Math.ceil(columns * (width * zoom + 8)),
    height: Math.ceil(Math.ceil(shots.length / columns) * (height * zoom + 8))
  } });
  await sheet.setContent(`<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;gap:8px">${shots.map(data => `<img style="width:${width * zoom}px" src="data:image/png;base64,${data}">`).join('')}</body>`);
  await sheet.waitForTimeout(300);
  await sheet.screenshot({ path: out });
  await browser.close();
  console.log(`${cards.length} cards written`);
})().catch(error => { console.error(error); process.exit(1); });
