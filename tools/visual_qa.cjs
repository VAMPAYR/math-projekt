// Automated visual checks in a real browser:
//   node tools/visual_qa.cjs                        main screens, 4 sizes, 2 themes
//   node tools/visual_qa.cjs --lessons [module ...] every card of every lesson, 390 and 1440 wide
//   node tools/visual_qa.cjs --widgets [prefix ...] every widget at 340 and 700 px
// Options: --shots (save tmp/qa/*.png), --theme light|dark, --base http://127.0.0.1:8777, --jobs 3
// Reports script errors, KaTeX errors, horizontal overflow, colliding figure labels, and targets under 44 px.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const value = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args[i + 1]; };
const listAfter = name => {
  const i = args.indexOf(`--${name}`);
  const rest = args.slice(i + 1);
  const end = rest.findIndex(arg => arg.startsWith('--'));
  return end < 0 ? rest : rest.slice(0, end);
};
const base = value('base', 'http://127.0.0.1:8777');
const themes = args.includes('--theme') ? [value('theme')] : ['light', 'dark'];
const jobs = Number(value('jobs', 3));
const shots = args.includes('--shots');
const folder = path.join(__dirname, '..', 'tmp', 'qa');
const SIZES = [[1440, 900], [768, 1024], [390, 844], [320, 640]];

// Runs in the page. Inline links in running text are exempt from the target-size rule, as in WCAG 2.5.8.
function inspect() {
  const found = [];
  document.querySelectorAll('.katex-error').forEach(el => found.push(`katex: ${el.title || el.textContent}`));
  const wide = document.documentElement.scrollWidth;
  if (wide > innerWidth) {
    const culprit = [...document.body.querySelectorAll('*')].find(el => {
      const box = el.getBoundingClientRect();
      return box.width && box.right > innerWidth + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('svg, .katex');
    });
    found.push(`overflow: ${wide} > ${innerWidth}${culprit ? ` near ${culprit.tagName.toLowerCase()}.${String(culprit.className).split(' ')[0]}` : ''}`);
  }
  if (window.MathWidgets && typeof MathWidgets.handles === 'function') {
    MathWidgets.handles().forEach(handle => handle.audit && handle.audit().forEach(issue => found.push(`figure ${handle.id}: ${issue.message || issue}`)));
  }
  const names = new Map();
  document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, [role="button"], [role="tab"]').forEach(el => {
    if (el.closest('[hidden], [aria-hidden="true"], p, li p, .katex') || el.disabled) return;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return;
    let box = el.getBoundingClientRect();
    const label = el.closest('label');
    if (label) box = label.getBoundingClientRect();
    if (!box.width || !box.height || box.right < 0 || (box.width <= 1 && box.height <= 1)) return;
    if (style.display === 'inline' && el.tagName === 'A') return;
    // A positioned ::before or ::after can carry a touch area larger than the visible box.
    let { width, height } = box;
    for (const pseudo of ['::before', '::after']) {
      const extra = getComputedStyle(el, pseudo);
      if (extra.content === 'none' || extra.position !== 'absolute' || extra.pointerEvents === 'none') continue;
      const grow = side => Math.max(0, -parseFloat(extra[side]) || 0);
      width = Math.max(width, box.width + grow('left') + grow('right'));
      height = Math.max(height, box.height + grow('top') + grow('bottom'));
    }
    if (width < 43.5 || height < 43.5) {
      const key = `${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).trim().split(/\s+/)[0]}`;
      if (!names.has(key)) names.set(key, `target: ${key} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30)}" is ${Math.round(width)}x${Math.round(height)}`);
    }
  });
  return found.concat([...names.values()]);
}

async function open(browser, { width, height, theme }) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024, reducedMotion: 'reduce', serviceWorkers: 'block' });
  /* A blank page between two views has no storage. */
  await context.addInitScript(name => { if (location.protocol !== 'about:') localStorage.setItem('math_projekt_theme', name); }, theme);
  const page = await context.newPage();
  page.problems = [];
  page.on('pageerror', error => page.problems.push(`script: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') page.problems.push(`console: ${message.text()}`); });
  return page;
}

async function collect(page, name) {
  const problems = page.problems.splice(0).concat(await page.evaluate(inspect));
  if (shots) await page.screenshot({ path: path.join(folder, `${name.replace(/[^\w.-]+/g, '_')}.png`) });
  return [...new Set(problems)].map(problem => `${name}  ${problem}`);
}

async function screens(browser, theme, [width, height]) {
  const page = await open(browser, { width, height, theme });
  const out = [];
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  const first = await page.evaluate(() => MATH_MODULES.filter(m => ['foundations', 'geometry', 'calculus-1'].includes(m.id)).map(m => `${m.id}/${m.topics[0].id}`));
  const routes = ['#/', '#/map', '#/glossary', '#/review', '#/drill', '#/quick', ...first.flatMap(t => [`#/learn/${t}`, `#/reference/${t}`, `#/practice/${t}`])];
  for (const route of routes) {
    await page.goto('about:blank');
    await page.goto(`${base}/index.html${route}`, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    out.push(...await collect(page, `${route} ${width} ${theme}`));
  }
  await page.context().close();
  return out;
}

async function lessons(browser, theme, [width, height], topics) {
  const page = await open(browser, { width, height, theme });
  const out = [];
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  for (const topic of topics) {
    await page.evaluate(t => { location.hash = `#/learn/${t}`; }, topic);
    // A cold open loads the lesson file first, so wait for the cards themselves.
    await page.waitForFunction(t => location.hash.endsWith(t) && window.LessonRunner && LessonRunner.cardCount() > 0, topic, { timeout: 6000 }).catch(() => {});
    const count = await page.evaluate(() => (window.LessonRunner && LessonRunner.cardCount ? LessonRunner.cardCount() : 0));
    if (!count) { out.push(`${topic} ${width} ${theme}  the lesson did not open`); continue; }
    for (let i = 0; i < count; i++) {
      await page.evaluate(n => LessonRunner.goTo(n), i);
      await page.waitForTimeout(140);
      out.push(...await collect(page, `${topic} card ${i + 1} ${width} ${theme}`));
    }
  }
  await page.context().close();
  return out;
}

async function widgets(browser, theme, width, ids) {
  const page = await open(browser, { width: width + 40, height: 900, theme });
  const out = [];
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await page.evaluate(w => { document.body.innerHTML = `<main id="qa" style="width:${w}px;margin:20px auto"></main>`; }, width);
  for (const id of ids) {
    const problems = await page.evaluate(async name => {
      const host = document.getElementById('qa');
      host.textContent = '';
      try {
        const handle = MathWidgets.mount(host, name, {});
        await new Promise(resolve => setTimeout(resolve, 160));
        const issues = handle.audit().map(issue => `figure: ${issue.message || issue}`);
        window.__qaHandle = handle;
        return issues;
      } catch (error) { return [`mount: ${error.message}`]; }
    }, id);
    out.push(...problems.map(p => `${id} ${width} ${theme}  ${p}`), ...await collect(page, `${id} ${width} ${theme}`));
    await page.evaluate(() => { if (window.__qaHandle) { window.__qaHandle.destroy(); window.__qaHandle = null; } });
  }
  await page.context().close();
  return out;
}

const chunk = (items, size) => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

(async () => {
  const started = Date.now();
  if (shots) fs.mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const probe = await open(browser, { width: 1440, height: 900, theme: 'light' });
  await probe.goto(`${base}/index.html`, { waitUntil: 'load' });
  const tasks = [];
  if (args.includes('--lessons')) {
    const wanted = listAfter('lessons');
    const topics = await probe.evaluate(ids => MATH_MODULES.filter(m => !ids.length || ids.includes(m.id)).flatMap(m => m.topics.map(t => `${m.id}/${t.id}`)), wanted);
    for (const theme of themes) for (const size of [SIZES[0], SIZES[2]]) for (const part of chunk(topics, 6)) tasks.push(() => lessons(browser, theme, size, part));
  } else if (args.includes('--widgets')) {
    const wanted = listAfter('widgets');
    const ids = await probe.evaluate(prefixes => MathWidgets.list().map(w => w.id || w).filter(id => !prefixes.length || prefixes.some(p => id.startsWith(p))), wanted);
    for (const theme of themes) for (const width of [340, 700]) for (const part of chunk(ids, 15)) tasks.push(() => widgets(browser, theme, width, part));
  } else {
    for (const theme of themes) for (const size of SIZES) tasks.push(() => screens(browser, theme, size));
  }
  await probe.context().close();
  const problems = [];
  const worker = async () => {
    while (tasks.length) {
      const task = tasks.shift();
      try { problems.push(...await task()); } catch (error) { problems.push(`task failed: ${error.message.split('\n')[0]}`); }
    }
  };
  await Promise.all(Array.from({ length: jobs }, worker));
  await browser.close();
  problems.forEach(problem => console.log(problem));
  console.log(`${problems.length ? `${problems.length} problems` : 'clean'} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  process.exitCode = problems.length ? 1 : 0;
})().catch(error => { console.error(error); process.exit(1); });
