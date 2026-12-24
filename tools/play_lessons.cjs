// Plays authored card lessons the way a learner does, through the real controls.
//   node tools/play_lessons.cjs [module | module/topic ...] [--theme light|dark] [--w 1440] [--h 900] [--show-figures] [--base url]
// Each card gets one wrong answer where its kind allows a retry, then the right one. A figure task is
// solved by its authored solution and Check, or by "Show me" with --show-figures. Reports script errors, cards that cannot be finished, empty feedback, and goals
// that the walkthrough misses. Without a module it plays every authored lesson.
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args[i + 1]; };
const wanted = args.filter((arg, i) => !arg.startsWith('--') && (args[i - 1] === '--show-figures' || !(args[i - 1] || '').startsWith('--')));
const width = Number(option('w', 1440));
const height = Number(option('h', 900));
const showFigures = args.includes('--show-figures');
const base = option('base', process.env.MATH_TEST_URL || 'http://127.0.0.1:8777');
const PATIENCE = 12000; // A loaded machine can hold the first click for several seconds.
const STAGE = '.lr-stage:not(.is-leaving)';

/* Runs in the page: the open card as plain data, with options in the order on screen. */
function look() {
  const c = window.LessonRunner && LessonRunner.getContext();
  if (!c) return null;
  const a = c.card.answer;
  const plain = a && {
    kind: a.kind, right: (a.options || []).map(o => !!o.correct), accept: a.accept, tiles: a.tiles, solution: a.solution,
    told: Object.keys(a.feedback || {}), value: a.value, step: a.step, min: a.min, max: a.max
  };
  return { module: c.moduleId, topic: c.topicId, index: c.index, total: c.total, finished: c.finished, type: c.card.type, id: c.card.id || c.card.title || '', answer: plain };
}

async function play(page, moduleId, topicId, report) {
  const card = () => page.evaluate(look);
  const go = page.locator('.lr-go');
  const label = async () => ((await go.count()) ? (await go.textContent()).trim() : '');
  const press = () => go.click({ timeout: PATIENCE });
  let where = 'opening';
  const fault = text => report(`${where}: ${text}`);

  /* The verdict on screen: its heading and whether it says anything. */
  const verdict = async () => {
    const sure = page.locator('.lr-sure [data-sure="2"]');
    await page.locator('.lr-sheet h3, .lr-sure').first().waitFor({ timeout: PATIENCE });
    if (await sure.count()) { await sure.click({ timeout: PATIENCE }); await page.locator('.lr-sheet h3').waitFor({ timeout: PATIENCE }); }
    return page.evaluate(() => ({
      title: document.querySelector('.lr-sheet h3').textContent.trim(),
      says: [...document.querySelectorAll('.lr-sheet .lr-message, .lr-sheet .lr-why-body')].map(el => el.textContent.trim()).join(' ').trim()
    }));
  };

  const typeNumber = async text => {
    const pad = page.locator('.lr-pad');
    if (await page.locator('.lr-input[inputmode="none"]').count()) {
      /* The keypad stays folded while it would hide the question. A tap on the field opens it. */
      if (!await pad.isVisible()) await page.locator('.lr-field').click({ timeout: PATIENCE });
      if (await pad.isVisible()) {
        for (const c of String(text)) await pad.locator(`[data-k="${c === '-' ? '−' : c}"]`).click({ timeout: PATIENCE });
        return;
      }
      fault('the keypad is gone, so a phone cannot enter a number');
    }
    await page.locator('.lr-input').fill(String(text));
  };
  const setOptions = async picks => {
    const inputs = page.locator(`${STAGE} .lr-opt input`);
    for (let k = 0; k < await inputs.count(); k++) {
      if (await inputs.nth(k).isChecked() !== picks.includes(k)) await page.locator(`${STAGE} .lr-opt`).nth(k).click({ timeout: PATIENCE });
    }
  };
  const setTiles = async (all, fill) => {
    while (await page.locator('.lr-slot .lr-tile').count()) await page.locator('.lr-slot .lr-tile').first().click({ timeout: PATIENCE });
    const used = [];
    for (const text of fill) {
      const at = all.findIndex((tile, i) => tile === text && !used.includes(i));
      used.push(at);
      await page.locator(`.lr-tray .lr-tile[data-tile="${at}"]`).click({ timeout: PATIENCE });
    }
  };
  const setOrder = async count => {
    for (let target = 0; target < count; target++) {
      for (let guard = 0; guard < count; guard++) {
        const at = await page.locator('.lr-row').evaluateAll((rows, t) => rows.findIndex(r => Number(r.dataset.i) === t), target);
        if (at === target) break;
        await page.locator(`.lr-row[data-i="${target}"] [data-by="-1"]`).click({ timeout: PATIENCE });
      }
    }
  };
  /* A press on the rail, then arrow keys for the last few steps. */
  const setSlider = async a => {
    const input = page.locator('.lr-est input');
    const box = await input.boundingBox();
    const part = (a.value - a.min) / (a.max - a.min);
    await page.mouse.click(box.x + 12 + (box.width - 24) * part, box.y + box.height / 2);
    const step = Number(await input.getAttribute('step'));
    const off = Math.round((a.value - Number(await input.inputValue())) / step);
    for (let i = 0; i < Math.abs(off); i++) await input.press(off > 0 ? 'ArrowRight' : 'ArrowLeft');
  };
  /* An authored slip when there is one, so that its message is the one on screen. */
  const slipTiles = a => {
    const named = a.told.map(key => [Number(key.slice(0, key.indexOf(':'))), key.slice(key.indexOf(':') + 1)]).find(([i, tile]) => a.tiles.includes(tile) && a.solution[i] !== tile);
    const [at, tile] = named || [0, a.tiles.find(t => t !== a.solution[0])];
    const rest = a.tiles.slice();
    const take = text => { const i = rest.indexOf(text); return rest.splice(i < 0 ? 0 : i, 1)[0]; };
    take(tile);
    return a.solution.map((text, i) => (i === at ? tile : take(text)));
  };

  const wrong = async a => {
    const slip = a.right.indexOf(false);
    if (a.kind === 'choice' || a.kind === 'multi') await setOptions([slip]);
    else if (a.kind === 'number') await typeNumber(a.told[0] !== undefined ? a.told[0] : Number(a.accept[0]) + 1);
    else if (a.kind === 'slots') await setTiles(a.tiles, slipTiles(a));
    /* An ordering task never starts solved, and a figure task starts away from its goal. */
  };
  const right = async a => {
    if (a.kind === 'choice' || a.kind === 'multi') await setOptions(a.right.flatMap((ok, i) => (ok ? [i] : [])));
    else if (a.kind === 'number') await typeNumber(a.accept[0]);
    else if (a.kind === 'slots') await setTiles(a.tiles, a.solution);
    else if (a.kind === 'order') await setOrder(await page.locator('.lr-row').count());
    else if (a.kind === 'estimate') await setSlider(a);
  };
  const figureMeetsGoal = () => page.waitForFunction(() => {
    const canvas = document.querySelector('.lr-stage:not(.is-leaving) .lr-canvas');
    const figure = MathWidgets.handles().find(h => canvas && canvas.contains(h.el));
    return !!figure && figure.goalMet(LessonRunner.getContext().card.answer.goal);
  }, null, { timeout: 1500 }).then(() => true, () => false);

  async function answer(now) {
    const a = now.answer;
    if (now.type === 'predict') {
      if (a.kind === 'choice') await wrong(a); else await right(a);
      await press();
      if (!(await verdict()).says) fault('a guess gets no feedback');
      return;
    }
    if (a.kind !== 'estimate') {
      await wrong(a);
      await press();
      const said = await verdict();
      if (said.title !== 'Not yet') { fault(`a wrong ${a.kind} answer reads "${said.title}"`); return; }
      if (!said.says) fault(`a wrong ${a.kind} answer gets no feedback`);
      await press();
    }
    if (a.kind === 'manipulate' && !showFigures) {
      /* The figure goes to its goal and must wait there for Check. */
      await page.evaluate(() => {
        const canvas = document.querySelector('.lr-stage:not(.is-leaving) .lr-canvas');
        const figure = MathWidgets.handles().find(h => canvas && canvas.contains(h.el));
        const { card } = LessonRunner.getContext();
        const known = MathWidgets.get(card.figure.widget);
        const from = figure.getState();
        figure.setState(card.answer.solution || LessonRunner.core.goalState(card.answer.goal, known, known.derive ? Object.assign({}, known.derive(from), from) : from));
      });
      if (!(await figureMeetsGoal())) fault('the authored solution does not meet the goal');
      await page.waitForTimeout(400);
      if ((await label()) !== 'Check') { fault('the figure task finished without Check'); return; }
      await press();
      const done = await verdict();
      if (done.title !== 'Correct') fault(`a solved figure task reads "${done.title}"`);
      else if (!done.says) fault('a solved figure task gets no explanation');
      return;
    }
    if (a.kind === 'manipulate') {
      await page.locator('.lr-bar [data-act="show"]').click({ timeout: PATIENCE });
      if (!(await verdict()).says) fault('"Show me" explains nothing');
      if (!(await figureMeetsGoal())) fault('"Show me" does not bring the figure to the goal');
      return;
    }
    await right(a);
    await press();
    const said = await verdict();
    if (said.title !== 'Correct') fault(`the right ${a.kind} answer reads "${said.title}"`);
    else if (!said.says) fault('the right answer gets no explanation');
  }

  await page.evaluate(hash => { location.hash = hash; }, `#/learn/${moduleId}/${topicId}`);
  await page.waitForFunction(([m, t]) => { const c = window.LessonRunner && LessonRunner.getContext(); return c && c.moduleId === m && c.topicId === t && !c.finished; }, [moduleId, topicId], { timeout: 15000 });
  const total = (await card()).total;
  for (let i = 0; i < total; i++) {
    const now = await card();
    where = `card ${now.index + 1} (${now.type}${now.id ? `, ${now.id}` : ''})`;
    if (now.index !== i) { fault(`expected card ${i + 1}`); return false; }
    try {
      const broken = await page.evaluate(() => [...document.querySelectorAll('.lr .katex-error')].map(el => el.title)[0] || (MathWidgets.handles().some(h => h.missing) ? 'the figure is missing' : ''));
      if (broken) fault(broken);
      if (now.answer) await answer(now);
      for (let guard = 0; guard < 12 && /^(?:Next step|Show the case)$/.test(await label()); guard++) await press();
      if (!/^(?:Continue|Finish lesson)$/.test(await label())) { fault(`stuck at "${await label()}"`); return false; }
      await press();
    } catch (error) { fault(`cannot be finished: ${error.message.split('\n')[0]}`); return false; }
  }
  where = 'completion';
  const done = await page.locator('.lr-done .lr-title').textContent({ timeout: PATIENCE }).catch(() => '');
  if (done.trim() !== 'Lesson complete') { fault('the completion screen does not appear'); return false; }
  return true;
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript(name => localStorage.setItem('math_projekt_theme', name), option('theme', 'light'));
  const page = await context.newPage();
  let current = 'start';
  const faults = [];
  const report = text => { const line = `${current} ${text}`; if (!faults.includes(line)) { faults.push(line); console.log(line); } };
  page.on('pageerror', error => report(`script error: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') report(`console error: ${message.text().slice(0, 200)}`); });
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  const known = await page.evaluate(() => MATH_MODULES.filter(m => LessonLibrary.authored.includes(m.id)).flatMap(m => m.topics.map(t => `${m.id}/${t.id}`)));
  const chosen = wanted.length ? known.filter(key => wanted.some(w => key === w || key.startsWith(`${w}/`))) : known;
  wanted.filter(w => !known.some(key => key === w || key.startsWith(`${w}/`))).forEach(w => report(`unknown module or topic ${w}`));
  let finished = 0;
  for (const key of chosen) {
    current = key;
    if (await play(page, ...key.split('/'), report).catch(error => { report(error.message.split('\n')[0]); return false; })) finished++;
  }
  await browser.close();
  console.log(`${finished} of ${chosen.length} lessons finished, ${faults.length} ${faults.length === 1 ? 'fault' : 'faults'}`);
  process.exitCode = faults.length || finished < chosen.length ? 1 : 0;
})().catch(error => { console.error(error); process.exit(1); });
