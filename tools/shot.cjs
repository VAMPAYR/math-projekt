// Screenshot helper for local review:
//   node tools/shot.cjs "#/learn/geometry/triangles" tmp/out.png --w 390 --h 844 --theme dark --full --wait 600 --click ".btn-primary"
// Repeat --click to follow a flow. Prints console errors, KaTeX errors, and horizontal overflow, or "clean".
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? fallback : args[i + 1];
};
const clicks = args.flatMap((arg, i) => (arg === '--click' ? [args[i + 1]] : []));
const [given = '', out = 'tmp/shot.png'] = args;
// Git Bash on Windows rewrites "#/learn" to "#C:/Program Files/Git/learn"; undo that.
const target = given.replace(/^#[A-Za-z]:\/.*?\/Git\//, '#/');

(async () => {
  const width = Number(option('w', 1440));
  const height = Number(option('h', 900));
  const wait = Number(option('wait', 700));
  const base = option('base', 'http://127.0.0.1:8777');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: width < 768,
    reducedMotion: args.includes('--reduced') ? 'reduce' : 'no-preference'
  });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', error => problems.push(`pageerror: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') problems.push(`console: ${message.text()}`); });
  await page.addInitScript(theme => localStorage.setItem('math_projekt_theme', theme), option('theme', 'light'));
  const url = target.startsWith('http') ? target : `${base}/${target.startsWith('#') ? `index.html${target}` : target}`;
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(wait);
  for (const selector of clicks) {
    await page.locator(selector).first().click({ timeout: 4000 });
    await page.waitForTimeout(wait);
  }
  problems.push(...await page.evaluate(() => {
    const found = [...document.querySelectorAll('.katex-error')].map(el => `katex: ${el.title}`);
    if (document.documentElement.scrollWidth > innerWidth) found.push(`overflow: ${document.documentElement.scrollWidth} > ${innerWidth}`);
    return found;
  }));
  await page.screenshot({ path: out, fullPage: args.includes('--full') });
  await browser.close();
  console.log(problems.length ? problems.join('\n') : 'clean');
})().catch(error => {
  console.error(error);
  process.exit(1);
});
