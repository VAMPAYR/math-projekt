// Browser check for Mini Games and Speed Drill: node tests/browser-games.cjs
// Verifies graduated help, Show answer (no penalty/XP), Skip, lesson links, keyboard,
// 44x44 touch targets, reduced motion, and zero overflow on 320, 390, and 1440 viewports.
// MATH_SHOTS=<folder> saves screenshots in light and dark themes.
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

const port = Number(process.env.GAMES_PORT || 8784);
const base = `http://127.0.0.1:${port}/`;
const shots = process.env.MATH_SHOTS || '';

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'tools', 'serve.cjs'), String(port), '--plain'], { stdio: 'ignore' });
  for (let i = 0; ; i++) {
    try { if ((await fetch(base)).ok) break; } catch (error) { if (i > 60) throw error; }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const open = async (width, height, theme, hash, reducedMotion = false) => {
      const page = await browser.newPage({
        viewport: { width, height },
        serviceWorkers: 'block',
        reducedMotion: reducedMotion ? 'reduce' : 'no-preference'
      });
      page.setDefaultTimeout(15000);
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(t => {
        localStorage.setItem('math_projekt_profile', '{"seen":true,"onboarded":true}');
        localStorage.setItem('math_projekt_theme', t);
      }, theme);
      await page.goto(base + hash);
      await page.waitForFunction(() => typeof MathEngine !== 'undefined' && typeof MiniGames !== 'undefined' && typeof SpeedDrill !== 'undefined');
      return page;
    };

    const checkLayout = async (page, selector, where) => {
      const faults = await page.evaluate(sel => {
        const out = [];
        if (document.documentElement.scrollWidth > innerWidth + 0.5) {
          out.push(`page overflow: ${document.documentElement.scrollWidth} > ${innerWidth}`);
        }
        const root = document.querySelector(sel);
        if (!root) return [`missing ${sel}`];
        root.querySelectorAll('button, .help-links a').forEach(el => {
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) return;
          if (r.right > innerWidth + 1 || r.left < -1) out.push(`clip "${el.textContent.trim()}": ${Math.round(r.left)}..${Math.round(r.right)}`);
          if (r.height < 43.5 || r.width < 43.5) out.push(`small "${el.textContent.trim()}": ${Math.round(r.width)}x${Math.round(r.height)}`);
        });
        return out;
      }, selector);
      assert.deepEqual(faults, [], where);
    };

    const waitSettled = async page => {
      await page.evaluate(async () => {
        const start = performance.now();
        while (performance.now() - start < 1500) {
          const running = document.getAnimations({ subtree: true }).filter(a => a.playState === 'running');
          if (!running.length) break;
          await new Promise(resolve => requestAnimationFrame(resolve));
        }
      });
      await page.waitForTimeout(150);
    };

    const snap = async (page, name) => {
      if (!shots) return;
      await waitSettled(page);
      await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: false });
    };

    // 1. Mini games: Balance, Patterns, Words to symbols (390 dark & 1440 light + reduced motion)
    for (const [w, h, theme] of [[390, 844, 'dark'], [1440, 900, 'light'], [390, 844, 'light'], [1440, 900, 'dark']]) {
      const page = await open(w, h, theme, '#/games', w === 390 && theme === 'dark');
      await page.waitForSelector('.gm-card');
      if (w === 390 && theme === 'dark') {
        const dur = await page.evaluate(() => getComputedStyle(document.querySelector('.gm-beam')).transitionDuration);
        assert.ok(dur === '0s' || parseFloat(dur) <= 0.001, `reduced motion disables balance beam transition (got ${dur})`);
      }

      // Seed a streak and snapshot state before asking for solutions.
      const before = await page.evaluate(() => {
        GameState.recordCorrectAnswer('easy', 'mcq', 'basic-arithmetic', 'foundations');
        return { xp: GameState.getXP(), streak: GameState.getStreak(), attempted: GameState.getState().totalProblemsAttempted };
      });

      // Step through Balance Strategy -> Hint -> First steps via keyboard Enter and confirm focus moves to .gm-solve-btn.
      await page.focus('.gm-help-btn');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.waitForSelector('.gm-first-steps[style*="block"]');
      const focusAfterStep3 = await page.evaluate(() => document.activeElement && document.activeElement.className);
      assert.match(String(focusAfterStep3), /gm-solve-btn/, `focus moves to .gm-solve-btn after step 3 (got ${focusAfterStep3})`);
      await checkLayout(page, '.pr-games', `balance help ${w} ${theme}`);
      if (w === 390 && theme === 'dark') await snap(page, 'games-balance-help-390-dark');
      if (w === 1440 && theme === 'light') await snap(page, 'games-balance-help-1440-light');

      // Show solution (asked): no XP, no streak reset, no attempt recorded, single visible .help-links block.
      await page.click('.gm-solve-btn');
      await page.waitForSelector('.gm-feedback.is-asked .help-links a');
      const balVisibleLinks = await page.evaluate(() => [...document.querySelectorAll('.gm-card .help-links')].filter(el => getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0).length);
      assert.equal(balVisibleLinks, 1, 'Balance reveal shows strictly one .help-links block');
      const afterBal = await page.evaluate(() => ({ xp: GameState.getXP(), streak: GameState.getStreak(), attempted: GameState.getState().totalProblemsAttempted }));
      assert.deepEqual(afterBal, before, 'Balance reveal causes zero penalty and zero XP');

      // Patterns tab
      await page.click('.gm-tabs button[data-game="pattern"]');
      await page.waitForSelector('.gm-card[data-game="pattern"]');
      await page.click('.gm-help-btn');
      await page.click('.gm-help-btn');
      await page.click('.gm-help-btn');
      await page.waitForSelector('.gm-first-steps[style*="block"]');
      await checkLayout(page, '.pr-games', `pattern help ${w} ${theme}`);
      if (w === 390 && theme === 'light') await snap(page, 'games-pattern-help-390-light');

      // Words to symbols tab
      await page.click('.gm-tabs button[data-game="expression"]');
      await page.waitForSelector('.gm-card[data-game="expression"]');
      await page.click('.gm-help-btn');
      await page.click('.gm-help-btn');
      await page.click('.gm-help-btn');
      await page.waitForSelector('.gm-first-steps[style*="block"]');
      await checkLayout(page, '.pr-games', `expression help ${w} ${theme}`);
      if (w === 1440 && theme === 'dark') await snap(page, 'games-expression-help-1440-dark');
      await page.click('.gm-solve-btn');
      await page.waitForSelector('.gm-feedback.is-asked .help-links a');
      const exprRevealCheck = await page.evaluate(() => {
        const visibleLinks = [...document.querySelectorAll('.gm-card .help-links')].filter(el => getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0).length;
        const oneFormCount = (document.querySelector('.gm-card').innerText.match(/One correct form/gi) || []).length;
        return { visibleLinks, oneFormCount };
      });
      assert.equal(exprRevealCheck.visibleLinks, 1, 'Expression reveal shows strictly one .help-links block');
      assert.equal(exprRevealCheck.oneFormCount, 1, 'Expression reveal prints One correct form once');
      if (w === 1440 && theme === 'light') await snap(page, 'games-expression-reveal-1440-light');
      const afterExpr = await page.evaluate(() => ({ xp: GameState.getXP(), streak: GameState.getStreak(), attempted: GameState.getState().totalProblemsAttempted }));
      assert.deepEqual(afterExpr, before, 'Expression reveal causes zero penalty and zero XP');

      await page.close();
    }

    // 2. Speed Drill: setup, Hint, Skip, Show answer, and layout at 320, 390, and 1440
    for (const [w, h, theme] of [[390, 844, 'dark'], [1440, 900, 'light'], [390, 844, 'light'], [1440, 900, 'dark'], [320, 640, 'dark']]) {
      const page = await open(w, h, theme, '#/drill');
      await page.waitForSelector('.dr-setup');
      await checkLayout(page, '.pr-drill', `drill setup ${w} ${theme}`);
      if (w === 390 && theme === 'light') await snap(page, 'drill-setup-390-light');
      if (w === 1440 && theme === 'dark') await snap(page, 'drill-setup-1440-dark');

      await page.click('.dr-start .btn-primary');
      await page.waitForSelector('#drill-card');
      const before = await page.evaluate(() => {
        GameState.recordCorrectAnswer('easy', 'mcq', 'basic-arithmetic', 'foundations');
        return { xp: GameState.getXP(), streak: GameState.getStreak(), attempted: GameState.getState().totalProblemsAttempted };
      });

      await page.click('#drill-hint-btn');
      await page.waitForSelector('#drill-hint:not([hidden]) .help-links a');
      await checkLayout(page, '#drill-run', `drill run hint ${w} ${theme}`);
      if (w === 390 && theme === 'dark') await snap(page, 'drill-run-help-390-dark');

      // Skip does not record attempt or break streak.
      await page.click('#drill-skip');
      await page.waitForSelector('#drill-hint[hidden]', { state: 'attached' });
      assert.deepEqual(await page.evaluate(() => ({ xp: GameState.getXP(), streak: GameState.getStreak(), attempted: GameState.getState().totalProblemsAttempted })), before, 'drill Skip causes zero penalty');

      // Show answer reveals neutrally with lesson links and zero penalty/XP.
      await page.click('#drill-show-btn');
      await page.waitForSelector('#drill-feedback:not([hidden]) .help-links a');
      await waitSettled(page);
      const sheetFaults = await page.evaluate(() => {
        const out = [];
        const sheet = document.querySelector('#drill-feedback');
        const deck = document.querySelector('#drill-foot .lr-deck');
        if (!sheet || !deck) return ['missing sheet or deck'];
        const deckRect = deck.getBoundingClientRect();
        if (sheet.scrollHeight > sheet.clientHeight + 2) {
          out.push(`sheet overflows vertically: scrollHeight ${sheet.scrollHeight} > clientHeight ${sheet.clientHeight}`);
        }
        sheet.querySelectorAll('.help-links a').forEach(a => {
          const r = a.getBoundingClientRect();
          if (r.bottom > deckRect.top + 2) {
            out.push(`link "${a.textContent.trim()}" clipped under deck: bottom ${Math.round(r.bottom)} > deck top ${Math.round(deckRect.top)}`);
          }
        });
        return out;
      });
      assert.deepEqual(sheetFaults, [], `drill feedback sheet ${w} ${theme}`);
      await checkLayout(page, '#drill-run', `drill run answer ${w} ${theme}`);
      assert.deepEqual(await page.evaluate(() => ({ xp: GameState.getXP(), streak: GameState.getStreak(), attempted: GameState.getState().totalProblemsAttempted })), before, 'drill Show Answer causes zero penalty');
      if (w === 1440 && theme === 'light') await snap(page, 'drill-run-answer-1440-light');

      // Enter continues to next question.
      await page.keyboard.press('Enter');
      await page.waitForSelector('#drill-feedback[hidden]', { state: 'attached' });
      await page.close();
    }

    assert.deepEqual(errors, []);
    console.log('Browser games and drill: ok');
  } finally {
    await browser.close();
    server.kill();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
