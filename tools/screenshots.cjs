// Takes the pictures of the README: node tools/screenshots.cjs [--base http://127.0.0.1:8777]
// Start the site first (npm start). Writes docs/screenshots/studio-*.png.
const path = require('node:path');
const { chromium } = require('playwright');

const at = process.argv.indexOf('--base');
const base = at < 0 ? 'http://127.0.0.1:8777' : process.argv[at + 1];
const folder = path.join(__dirname, '..', 'docs', 'screenshots');
const WIDE = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
// name, size, theme, route, card number of a lesson
const SHOTS = [
  ['studio-home', WIDE, 'light', '#/'],
  ['studio-lesson', WIDE, 'light', '#/learn/trigonometry/unit-circle', 1],
  ['studio-lab', WIDE, 'dark', '#/learn/calculus3/stokes-divergence-theorems', 4],
  ['studio-phone', PHONE, 'light', '#/learn/geometry/triangles', 2],
  ['studio-phone-dark', PHONE, 'dark', '#/learn/landau-gravity/gravity-curvature', 1]
];

(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  for (const [name, viewport, theme, route, card] of SHOTS) {
    const context = await browser.newContext({ viewport, colorScheme: theme, reducedMotion: 'reduce', hasTouch: viewport === PHONE, isMobile: viewport === PHONE });
    const page = await context.newPage();
    await page.addInitScript(name => {
      if (location.protocol === 'about:') return;
      localStorage.setItem('math_projekt_profile', '{"seen":true}');
      localStorage.setItem('math_projekt_theme', name);
    }, theme);
    await page.goto(`${base}/${route}`);
    if (card) {
      await page.waitForFunction(() => window.LessonRunner && window.LessonRunner.getContext());
      await page.evaluate(i => window.LessonRunner.goTo(i), card - 1);
    }
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(folder, `${name}.png`) });
    await context.close();
    console.log(name);
  }
  await browser.close();
})();
