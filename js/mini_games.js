/* ============================================================
   MINI GAMES: three short activities with drawn figures
   Balance: solve an equation by doing the same thing to both sides.
   Patterns: find the rule behind a growing figure.
   Words to symbols: write a phrase as an expression.
   One game shows at a time. Nothing is timed.
   Every game offers Strategy -> Hint -> First steps -> Solution,
   Skip without repeating the same problem, and links to its lesson.
   ============================================================ */
const MiniGames = (() => {
  'use strict';
  const ui = () => ProblemEngine.ui;
  const byId = id => document.getElementById(id);
  const esc = text => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  let serial = 0;
  const newId = prefix => `${prefix}-${Date.now()}-${serial++}`;
  const lastIndex = { balance: -1, pattern: -1, expression: -1 };

  function pickIndex(list, key) {
    if (list.length <= 1) return 0;
    const prev = lastIndex[key];
    let idx = Math.floor(Math.random() * list.length);
    if (idx === prev) idx = (idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    lastIndex[key] = idx;
    return idx;
  }

  function helpLinks(moduleId, topicId, card) {
    const helper = typeof window !== 'undefined' && window.ProblemHelp;
    if (!helper || typeof helper.lessonLinks !== 'function' || !moduleId || !topicId) return '';
    return helper.lessonLinks(moduleId, topicId, card ? { card, section: 'lesson-method' } : { section: 'lesson-method' });
  }

  function parseNumeric(raw) {
    const cleaned = String(raw == null ? '' : raw).trim().replace(/\u2212/g, '-').replace(/\s+/g, '');
    if (!cleaned) return NaN;
    if (/^[+-]?\d+(?:\.\d+)?\/[+-]?\d+(?:\.\d+)?$/.test(cleaned)) {
      const [num, den] = cleaned.split('/').map(Number);
      return den !== 0 && Number.isFinite(num) && Number.isFinite(den) ? num / den : NaN;
    }
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
  }

  /* ---------- Shared grading ---------- */
  function finishCard(card, input) {
    card.dataset.solved = 'true';
    if (input) input.disabled = true;
    card.querySelectorAll('.game-submit, .gm-help-btn, .gm-solve-btn, .gm-key').forEach(button => { button.disabled = true; });
  }

  function numericAttempt(card, input, answer) {
    if (card.dataset.solved === 'true') return null;
    const value = String(input.value).trim();
    if (!value || card.dataset.lastAttempt === value) return null;
    // Enter followed by a click is one attempt; changing the value permits a retry.
    card.dataset.lastAttempt = value;
    return typeof ProblemEngine !== 'undefined' && ProblemEngine.checkAnswer(value, answer);
  }

  function record(correct) {
    if (typeof GameState === 'undefined') return;
    if (!correct) { GameState.recordWrongAnswer(); return; }
    const result = GameState.recordCorrectAnswer('medium', 'game', null);
    if (result && typeof GameState.showXPGain === 'function') GameState.showXPGain(result.xpGained);
  }

  function announce(text) {
    if (typeof window !== 'undefined' && window.PracticeStage && typeof window.PracticeStage.announce === 'function') {
      window.PracticeStage.announce(ui().speech(text));
    }
  }

  /* One message box per game: an icon, a heading, the reason, and lesson links. */
  function tell(gameId, state, html, links = '') {
    const feedback = byId(`${gameId}-feedback`);
    if (!feedback) return;
    const tone = state === true ? 'is-right' : state === 'asked' ? 'is-asked' : 'is-retry';
    const heading = state === true ? 'Correct' : state === 'asked' ? 'The answer' : 'Not yet';
    const mark = state === true ? ui().ICONS.check : state === 'asked' ? ui().ICONS.book : ui().ICONS.retry;
    feedback.className = `gm-feedback ${tone}`;
    ui().fill(feedback, `<span class="pr-mark" aria-hidden="true">${mark}</span><div class="pr-say"><strong>${heading}</strong><p>${html}</p>${links}</div>`);
    const input = byId(`${gameId}-input`);
    if (input && input.classList) {
      input.classList.toggle('correct', state === true);
      input.classList.toggle('incorrect', state === false);
      input.classList.toggle('given', state === 'asked');
    }
    if (state !== 'asked') ui().report(gameId, { correct: state === true, target: input, say: html });
    else announce(`${heading}. ${html}`);
    if (state !== true && state !== 'asked') return;
    const next = byId(`${gameId}-next`);
    if (next) { next.hidden = false; next.focus({ preventScroll: true }); }
  }

  const HELP_STAGES = [
    ['strategy', 'Strategy'],
    ['hint', 'Hint'],
    ['firstSteps', 'First steps'],
    ['solution', 'Show the solution']
  ];

  function helpPanels(gameId, { strategy = '', hintBody = '', firstSteps = '', links = '' }) {
    return `
        <div class="gm-help-panel gm-strategy" id="${gameId}-strategy" style="display:none"><p><strong>Strategy:</strong> ${strategy}</p>${links}</div>
        <div class="gm-hint" id="${gameId}-picture" style="display:none">${hintBody}</div>
        <div class="gm-help-panel gm-first-steps" id="${gameId}-first-steps" style="display:none"><p><strong>First steps:</strong> ${firstSteps}</p></div>`;
  }

  function advanceHelp(gameId) {
    const card = byId(gameId);
    if (!card || card.dataset.solved === 'true') return;
    const stage = Number(card.dataset.helpStage || '0');
    const name = card.dataset.game;
    const panels = [`${gameId}-strategy`, `${gameId}-picture`, `${gameId}-first-steps`];
    if (stage < panels.length) {
      const panel = byId(panels[stage]);
      if (panel) panel.style.display = 'block';
      const nextStage = stage + 1;
      card.dataset.helpStage = String(nextStage);
      const btn = byId(`${gameId}-help-btn`);
      if (btn) {
        if (nextStage >= panels.length) {
          const solveBtn = card.querySelector ? card.querySelector('.gm-solve-btn') : null;
          if (solveBtn && typeof solveBtn.focus === 'function') solveBtn.focus({ preventScroll: true });
          btn.hidden = true;
          if (btn.style) btn.style.display = 'none';
        } else {
          const label = HELP_STAGES[nextStage] ? HELP_STAGES[nextStage][1] : 'Show the solution';
          const span = btn.querySelector ? btn.querySelector('span') : null;
          if (span) span.textContent = label;
        }
        btn.setAttribute && btn.setAttribute('aria-expanded', 'true');
      }
      if (typeof MathEngine !== 'undefined' && typeof MathEngine.renderAllMath === 'function') MathEngine.renderAllMath();
      ui().tidy(card);
      if (panel && panel.textContent) announce(panel.textContent);
      return;
    }
    revealSolution(name, gameId);
  }

  function revealSolution(name, gameId) {
    if (name === 'balance') revealBalance(gameId);
    else if (name === 'pattern') revealPattern(gameId);
    else if (name === 'expression') revealExpression(gameId);
  }

  function shell({ gameId, name, ask, data = '', figure, label, prefix = '', inputMode, onCheck, extra = '', after = '', hint = '', help = null }) {
    const helpControls = help
      ? `<button type="button" class="btn btn-ghost gm-help-btn" id="${gameId}-help-btn" aria-expanded="false" aria-controls="${gameId}-strategy ${gameId}-picture ${gameId}-first-steps" onclick="MiniGames.advanceHelp('${gameId}')">${ui().ICONS.hint}<span>Strategy</span></button>
         <button type="button" class="btn btn-ghost gm-solve-btn" onclick="MiniGames.revealSolution('${name}','${gameId}')">${ui().ICONS.book}<span>Show the solution</span></button>`
      : '';
    return `
      <div class="gm-card" id="${gameId}" data-game="${name}" data-help-stage="0"${data}>
        <h3 class="gm-ask">${ask}</h3>
        ${figure}
        ${extra}
        <div class="gm-answer">
          <label for="${gameId}-input">${label}</label>
          <div class="gm-row">${prefix ? `<span class="gm-prefix" aria-hidden="true">${prefix}</span>` : ''}
            <input type="text" class="gm-input" id="${gameId}-input" ${inputMode ? `inputmode="${inputMode}" ` : ''}${ui().inputTraits} onkeydown="if(event.key==='Enter'){event.preventDefault();${onCheck}}" oninput="this.classList.remove('incorrect')" />
            <button type="button" class="btn btn-primary btn-lg game-submit" onclick="${onCheck}">Check</button>
            <button type="button" class="btn btn-primary btn-lg gm-next" id="${gameId}-next" onclick="MiniGames.open('${name}')" hidden>Another one</button>
          </div>
        </div>
        <div class="gm-feedback" id="${gameId}-feedback"></div>
        ${help ? helpPanels(gameId, help) : ''}
        ${after}
        <div class="gm-foot">${helpControls}${hint}<button type="button" class="btn btn-ghost gm-swap" onclick="MiniGames.open('${name}')">Skip</button></div>
      </div>`;
  }

  /* ============================================================
     BALANCE
     Each equation is ax + b = c. Long tiles are x, small tiles are 1,
     and an outlined tile is a missing 1 (that is, -1).
     ============================================================ */
  const BALANCE_TOPIC = { moduleId: 'beginning-algebra', topicId: 'linear-equations-one-var', card: 'same-both' };
  const BALANCE_STRATEGY = 'Apply the same operation to both sides to keep the equation true. Undo addition or subtraction before undoing multiplication or division, then substitute your answer back into the original equation.';
  const EQUATIONS = [[3, 2, 14], [2, -5, 9], [4, -3, 13], [7, 1, 22], [6, -8, 10], [5, 4, 19], [2, 7, 17], [3, -6, 12]];

  const sideText = (a, b) => `${a === 1 ? '' : a}x${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`;
  const equationText = ({ a, b, c }) => `${sideText(a, b)} = ${c}`;

  function balanceSteps(a, b, c) {
    const steps = [];
    if (b !== 0) {
      const move = b > 0 ? `Subtract ${b} from both sides` : `Add ${-b} to both sides`;
      steps.push(`${move}: $${a === 1 ? '' : a}x = ${c - b}$`);
    }
    if (a !== 1) steps.push(`Divide both sides by ${a}: $x = ${(c - b) / a}$`);
    return steps.length ? steps : [`$x = ${c}$`];
  }

  function balanceHintText(a, b) {
    if (b > 0) return `The left side adds ${b} to $${a === 1 ? '' : a}x$. Remove ${b} unit ${b === 1 ? 'tile' : 'tiles'} from both sides first.`;
    if (b < 0) return `The left side is missing ${-b} unit ${-b === 1 ? 'tile' : 'tiles'}. Add ${-b} to both sides first.`;
    if (a > 1) return `Only ${a} equal $x$ tiles remain on the left. Divide both sides by ${a}.`;
    return 'The single $x$ tile is already isolated on the left.';
  }

  function balanceFirstStep(a, b, c) {
    if (b !== 0) {
      const move = b > 0 ? `Subtract ${b} from both sides` : `Add ${-b} to both sides`;
      if (a === 1) return `${move} to leave $x$ alone on the left.`;
      return `${move}: $${a}x = ${c - b}$. Now isolate $x$.`;
    }
    if (a > 1) return `Divide both sides by ${a}: $x = \\frac{${c}}{${a}}$. Simplify the fraction.`;
    return 'Read the value directly from the right pan.';
  }

  function balanceFigure({ a, b, c, tilt = 0, value = null }) {
    const tile = (x, y, w, h, kind) => `<rect class="${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
    const floor = 150;
    const units = (n, left, across, kind) => Array.from({ length: n }, (_, i) => tile(left + (i % across) * 21, floor - 19 - Math.floor(i / across) * 21, 18, 18, kind)).join('');
    const loose = Math.abs(b);
    const looseAcross = Math.max(1, Math.ceil(loose / 4));
    const leftWidth = a * 27 + (loose ? 8 + looseAcross * 21 : 0);
    const start = 122 - leftWidth / 2;
    const xs = Array.from({ length: a }, (_, i) => `${tile(start + i * 27, floor - 60, 23, 59, 'gm-x')}<text x="${start + i * 27 + 11.5}" y="${floor - 25}"${value === null ? ' font-style="italic">x' : `>${value}`}</text>`).join('');
    const rightAcross = Math.min(6, Math.max(1, c));
    const right = units(c, 358 - rightAcross * 10.5, rightAcross, 'gm-one');
    const says = `${loose ? `${a} x tiles ${b > 0 ? `and ${loose} unit tiles` : `with ${loose} units missing`}` : `${a} x ${a === 1 ? 'tile' : 'tiles'}`} on the left, ${c} unit ${c === 1 ? 'tile' : 'tiles'} on the right. ${tilt ? `The ${tilt < 0 ? 'left' : 'right'} side is heavier.` : 'The beam is level.'}`;
    return `<svg class="gm-balance" viewBox="0 24 480 182" role="img" aria-label="${says}">
      <path class="gm-stand" d="M240 158l26 40h-52z"/>
      <g class="gm-beam" style="--tilt:${tilt * 4}deg">
        ${xs}${units(loose, start + a * 27 + 8, looseAcross, b > 0 ? 'gm-one' : 'gm-gap')}${right}
        <path class="gm-plank" d="M4 154h472"/><circle class="gm-pin" cx="240" cy="154" r="6"/>
      </g></svg>`;
  }

  function equationBalance() {
    const idx = pickIndex(EQUATIONS, 'balance');
    const [a, b, c] = EQUATIONS[idx];
    const gameId = newId('eqbal');
    const answer = (c - b) / a;
    const links = helpLinks(BALANCE_TOPIC.moduleId, BALANCE_TOPIC.topicId, BALANCE_TOPIC.card);
    return shell({
      gameId, name: 'balance',
      data: ` data-a="${a}" data-b="${b}" data-c="${c}" data-answer="${answer}" data-module="${BALANCE_TOPIC.moduleId}" data-topic="${BALANCE_TOPIC.topicId}"`,
      ask: 'What is one <i>x</i> worth?',
      figure: `<div class="gm-figure" id="${gameId}-figure">${balanceFigure({ a, b, c })}</div>
        <p class="gm-equation" id="${gameId}-equation">$${equationText({ a, b, c })}$</p>`,
      extra: `<div class="gm-moves" role="group" aria-label="Do the same to both sides">
          <button type="button" class="btn" onclick="MiniGames.balanceMove('${gameId}',-1)">Take 1 from both sides</button>
          <button type="button" class="btn" onclick="MiniGames.balanceMove('${gameId}',1)">Add 1 to both sides</button>
          <button type="button" class="btn" id="${gameId}-share" onclick="MiniGames.balanceMove('${gameId}',0)" disabled>Share equally between the <i>x</i> tiles</button>
        </div>`,
      label: 'Value of x', prefix: '<i>x</i> =', inputMode: 'text',
      onCheck: `MiniGames.checkBalance('${gameId}',${answer})`,
      help: {
        strategy: BALANCE_STRATEGY,
        hintBody: `<p id="${gameId}-hint-text">${balanceHintText(a, b)}</p>`,
        firstSteps: `<span id="${gameId}-first-steps-text">${balanceFirstStep(a, b, c)}</span>`,
        links
      },
      after: `<div class="gm-steps" id="${gameId}-steps" style="display:none"><p>One way to get there:</p><ol id="${gameId}-steps-list">${balanceSteps(a, b, c).map(step => `<li>${step}</li>`).join('')}</ol></div>`
    });
  }

  function drawBalance(gameId, state) {
    const figure = byId(`${gameId}-figure`);
    if (figure) figure.innerHTML = balanceFigure(state);
    ui().fill(`${gameId}-equation`, `$${equationText(state)}$`);
  }

  /* step is -1 or 1 for one unit on both sides, and 0 for sharing between the x tiles. */
  function balanceMove(gameId, step) {
    const card = byId(gameId);
    if (!card || card.dataset.solved === 'true') return;
    const state = { a: Number(card.dataset.a), b: Number(card.dataset.b), c: Number(card.dataset.c) };
    if (step) {
      if (state.c + step < 0 || Math.abs(state.b + step) > 12) return;
      state.b += step;
      state.c += step;
    } else {
      if (state.b !== 0 || state.c % state.a) return;
      state.c /= state.a;
      state.a = 1;
    }
    Object.assign(card.dataset, { a: state.a, b: state.b, c: state.c });
    drawBalance(gameId, state);
    const hintText = byId(`${gameId}-hint-text`);
    if (hintText) ui().fill(hintText, balanceHintText(state.a, state.b));
    const firstText = byId(`${gameId}-first-steps-text`);
    if (firstText) ui().fill(firstText, balanceFirstStep(state.a, state.b, state.c));
    const stepsList = byId(`${gameId}-steps-list`);
    if (stepsList) ui().fill(stepsList, balanceSteps(state.a, state.b, state.c).map(s => `<li>${s}</li>`).join(''));
    // A message about the old equation would be wrong now.
    const feedback = byId(`${gameId}-feedback`);
    if (feedback) { feedback.className = 'gm-feedback'; feedback.innerHTML = ''; }
    const share = byId(`${gameId}-share`);
    if (share) share.disabled = state.b !== 0 || state.a === 1;
    announce(equationText(state));
    if (window.MotionKit && byId(`${gameId}-figure`)) MotionKit.animate(byId(`${gameId}-figure`), { y: [step ? -5 : 5, 0] }, { spring: 'pop' });
  }

  function revealBalance(gameId) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    const steps = byId(`${gameId}-steps`);
    if (!card || card.dataset.solved === 'true') return;
    const [a, b, c] = [card.dataset.a, card.dataset.b, card.dataset.c].map(Number);
    const answer = Number.isFinite(Number(card.dataset.answer)) ? Number(card.dataset.answer) : (c - b) / a;
    finishCard(card, input);
    if (Number.isFinite(a) && byId(`${gameId}-figure`)) drawBalance(gameId, { a, b, c, value: answer });
    if (steps) steps.style.display = 'block';
    const links = helpLinks(BALANCE_TOPIC.moduleId, BALANCE_TOPIC.topicId, BALANCE_TOPIC.card);
    tell(gameId, 'asked', `$x = ${answer}$. With this value, both sides equal $${c}$.`, links);
    if (typeof MathEngine !== 'undefined' && typeof MathEngine.renderAllMath === 'function') MathEngine.renderAllMath();
  }

  function checkBalance(gameId, answer) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    const steps = byId(`${gameId}-steps`);
    if (!card || !input || !byId(`${gameId}-feedback`) || !steps) return;
    const correct = numericAttempt(card, input, answer);
    if (correct === null) return;
    const [a, b, c] = [card.dataset.a, card.dataset.b, card.dataset.c].map(Number);
    const drawn = Number.isFinite(a) && !!byId(`${gameId}-figure`);
    const links = helpLinks(BALANCE_TOPIC.moduleId, BALANCE_TOPIC.topicId, BALANCE_TOPIC.card);

    if (correct) {
      finishCard(card, input);
      if (drawn) drawBalance(gameId, { a, b, c, value: answer });
      steps.style.display = 'block';
      tell(gameId, true, drawn ? `With $x = ${answer}$, both sides are worth ${c}. The beam stays level.` : 'Both sides are equal.', links);
    } else {
      const value = parseNumeric(input.value);
      const left = a * value + b;
      let message = 'Undo what is done to $x$: first the loose tiles, then the number of $x$ tiles.';
      if (drawn && Number.isFinite(value) && left !== c) {
        drawBalance(gameId, { a, b, c, tilt: left > c ? -1 : 1 });
        message = `With $x = ${esc(String(input.value).trim())}$, the left side is worth ${Number(left.toFixed(4))} and the right side is worth ${c}. Try a ${left > c ? 'smaller' : 'larger'} value, or clear the loose tiles first.`;
      }
      tell(gameId, false, message, links);
    }
    record(correct);
  }

  /* ============================================================
     PATTERNS
     draw(n) gives the figure for the nth term: rows and columns of
     squares, a staircase, or a cube. Terms start at n = 1.
     ============================================================ */
  const PATTERN_STRATEGY = 'Compute the first differences between consecutive terms. If they are constant, add that difference. If they change steadily, check the differences of those differences. If the ratios between consecutive terms are constant, multiply by that ratio. Otherwise compare each term with the two before it or with powers of its position $n$.';

  const PATTERNS = [
    {
      seq: [2, 4, 6, 8], next: 10,
      rule: 'Add 2 each time. The terms are the even numbers, $2n$.',
      hint: 'Subtract each term from the next and compare the differences.',
      firstSteps: 'The differences are $+2, +2, +2$. The sequence is arithmetic, so compute $8 + 2$.',
      topic: { moduleId: 'calculus2', topicId: 'sequences', card: 'two-families' },
      draw: n => ({ rows: 2, cols: n })
    },
    {
      seq: [1, 3, 9, 27], next: 81,
      rule: 'Multiply by 3 each time. The terms are the powers $3^0, 3^1, 3^2, 3^3, 3^4$.',
      hint: 'Divide each term by the term directly before it.',
      firstSteps: 'The ratios are $3/1 = 3$, $9/3 = 3$, $27/9 = 3$. The sequence is geometric, so compute $27 \\times 3$.',
      topic: { moduleId: 'precalculus', topicId: 'sequences-series-sums', card: 'two-kinds' },
      draw: n => ({ rows: 3 ** Math.floor((n - 1) / 2), cols: 3 ** Math.ceil((n - 1) / 2) })
    },
    {
      seq: [1, 1, 2, 3, 5], next: 8,
      rule: 'Each number is the sum of the two before it: $3 + 5 = 8$. This is the Fibonacci sequence.',
      hint: 'Compare each term with the sum of the two terms directly before it.',
      firstSteps: 'Check earlier terms: $1 + 1 = 2$, $1 + 2 = 3$, $2 + 3 = 5$. Next, compute $3 + 5$.',
      topic: { moduleId: 'foundations', topicId: 'induction-recursion', card: 'two-back' },
      draw: n => ({ rows: [1, 1, 2, 3, 5, 8][n - 1], cols: 1 })
    },
    {
      seq: [1, 4, 9, 16], next: 25,
      rule: 'The terms are square numbers: $1^2, 2^2, 3^2, 4^2, 5^2$.',
      hint: 'Count the rows and columns in each figure.',
      firstSteps: 'The differences are $+3, +5, +7$ (increasing by $2$ each time). Each figure is an $n \\times n$ square; for $n = 5$, compute $5^2$ or $16 + 9$.',
      topic: { moduleId: 'precalculus', topicId: 'sequences-series-sums', card: 'odd-bars' },
      draw: n => ({ rows: n, cols: n })
    },
    {
      seq: [2, 6, 12, 20], next: 30,
      rule: 'Each figure is $n$ rows of $n + 1$ squares, so the terms are $n(n + 1)$: $5 \\times 6 = 30$.',
      hint: 'Compare the number of rows and columns in the $n$th rectangle.',
      firstSteps: 'The differences are $+4, +6, +8$ (increasing by $2$ each time). Figure $n$ has $n$ rows and $n + 1$ columns; for $n = 5$, compute $5 \\times 6$ or $20 + 10$.',
      topic: { moduleId: 'precalculus', topicId: 'sequences-series-sums', card: 'pairing' },
      draw: n => ({ rows: n, cols: n + 1 })
    },
    {
      seq: [3, 6, 12, 24], next: 48,
      rule: 'Multiply by 2 each time, starting at 3.',
      hint: 'Test both differences and ratios between consecutive terms.',
      firstSteps: 'Differences grow ($+3, +6, +12$), while ratios are constant: $6/3 = 2$, $12/6 = 2$, $24/12 = 2$. Compute $24 \\times 2$.',
      topic: { moduleId: 'calculus2', topicId: 'sequences', card: 'two-families' },
      draw: n => ({ rows: 2 ** Math.floor(n / 2), cols: 3 * 2 ** Math.floor((n - 1) / 2) })
    },
    {
      seq: [1, 8, 27, 64], next: 125,
      rule: 'The terms are cubes: $1^3, 2^3, 3^3, 4^3, 5^3$.',
      hint: 'Measure the edge length of each cube and relate it to the total count of unit cubes.',
      firstSteps: 'The $n$th figure is an $n \\times n \\times n$ cube, so term $n$ equals $n^3$. For $n = 5$, compute $5^3$.',
      topic: { moduleId: 'precalculus', topicId: 'sequences-series-sums', card: 'two-kinds' },
      draw: n => ({ cube: n })
    },
    {
      seq: [1, 3, 6, 10], next: 15,
      rule: 'Add 2, then 3, then 4, then 5. These are the triangular numbers, $\\frac{n(n+1)}{2}$.',
      hint: 'List the differences between consecutive terms and notice how each difference changes.',
      firstSteps: 'The differences are $+2, +3, +4$. The next difference is $+5$, so compute $10 + 5$.',
      topic: { moduleId: 'precalculus', topicId: 'sequences-series-sums', card: 'pairing' },
      draw: n => ({ stairs: n })
    }
  ];

  const BOX = 88;
  function termFigure(shape, scale) {
    let body = '';
    let w;
    let h;
    if (shape.cube) {
      const n = shape.cube;
      [w, h] = [n * 2 * 0.87, n * 2];
      const at = (x, y, z) => `${((x - y) * 0.87 + n * 0.87).toFixed(3)} ${((x + y) / 2 + n - z).toFixed(3)}`;
      const face = (kind, corners, lines) => `<path class="${kind}" d="M${corners.join('L')}Z"/><path class="gm-seam" d="${lines.join('')}"/>`;
      const inner = Array.from({ length: n - 1 }, (_, i) => i + 1);
      body = face('gm-top', [at(0, 0, n), at(n, 0, n), at(n, n, n), at(0, n, n)], inner.flatMap(i => [`M${at(i, 0, n)}L${at(i, n, n)}`, `M${at(0, i, n)}L${at(n, i, n)}`]))
        + face('gm-left', [at(0, n, n), at(n, n, n), at(n, n, 0), at(0, n, 0)], inner.flatMap(i => [`M${at(i, n, n)}L${at(i, n, 0)}`, `M${at(0, n, i)}L${at(n, n, i)}`]))
        + face('gm-right', [at(n, 0, n), at(n, n, n), at(n, n, 0), at(n, 0, 0)], inner.flatMap(i => [`M${at(n, i, n)}L${at(n, i, 0)}`, `M${at(n, 0, i)}L${at(n, n, i)}`]));
    } else {
      const rows = shape.stairs || shape.rows;
      const cols = shape.stairs || shape.cols;
      [w, h] = [cols, rows];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!shape.stairs || c <= r) body += `<rect x="${c + 0.06}" y="${r + 0.06}" width="0.88" height="0.88" rx="0.16"/>`;
    }
    return `<svg viewBox="0 0 ${w} ${h}" width="${(w * scale).toFixed(1)}" height="${(h * scale).toFixed(1)}" aria-hidden="true">${body}</svg>`;
  }

  /* Every figure in a row uses one scale, so the growth is real. */
  function patternScale(pattern) {
    const sizes = Array.from({ length: pattern.seq.length + 1 }, (_, i) => pattern.draw(i + 1)).map(s => (s.cube ? s.cube * 2 : Math.max(s.stairs || s.rows, s.stairs || s.cols)));
    return Math.min(15, BOX / Math.max(...sizes));
  }

  function showPatternMystery(gameId, pattern) {
    const mystery = byId(`${gameId}-mystery`);
    if (pattern && mystery) {
      mystery.innerHTML = termFigure(pattern.draw(pattern.seq.length + 1), patternScale(pattern));
      const count = byId(`${gameId}-count`);
      if (count) count.textContent = String(pattern.next);
      if (window.MotionKit) MotionKit.animate(mystery, { scale: [0.6, 1], opacity: [0, 1] }, { spring: 'pop' });
    }
  }

  function patternGame() {
    const at = pickIndex(PATTERNS, 'pattern');
    const pattern = PATTERNS[at];
    const gameId = newId('pat');
    const scale = patternScale(pattern);
    const links = helpLinks(pattern.topic.moduleId, pattern.topic.topicId, pattern.topic.card);
    // The rule holds LaTeX backslashes, so it travels in a data attribute instead of an inline call.
    return shell({
      gameId, name: 'pattern', data: ` data-pattern="${at}" data-seq="${pattern.seq.join(',')}" data-rule="${esc(pattern.rule)}"`,
      ask: 'How many pieces come next?',
      figure: `<ol class="gm-terms" id="${gameId}-terms">${pattern.seq.map((value, i) => `<li><span class="gm-term">${termFigure(pattern.draw(i + 1), scale)}</span><b>${value}</b></li>`).join('')}
          <li class="gm-mystery"><span class="gm-term" id="${gameId}-mystery"></span><b id="${gameId}-count"><span aria-hidden="true">?</span><span class="visually-hidden">next term, unknown</span></b></li></ol>`,
      label: 'Next number', inputMode: 'numeric', onCheck: `MiniGames.checkPattern('${gameId}',${pattern.next})`,
      help: {
        strategy: PATTERN_STRATEGY,
        hintBody: `<p>${pattern.hint}</p>`,
        firstSteps: pattern.firstSteps,
        links
      }
    });
  }

  function patternSlip(seq, value) {
    const steps = seq.slice(1).map((n, i) => n - seq[i]);
    const ratios = seq.slice(1).map((n, i) => n / seq[i]);
    const list = steps.map(step => `+${step}`).join(', ');
    const last = seq[seq.length - 1];
    if (steps.every(step => step === steps[0])) return `Each step is the same: ${list}. Take one more step from ${last}.`;
    if (ratios.every(ratio => ratio === ratios[0])) return `The steps grow: ${list}. Divide each term by the one before it and compare.`;
    if (value === last + steps[steps.length - 1]) return `That repeats the last step, +${steps[steps.length - 1]}. The steps change: ${list}. What comes after them?`;
    return `Look at the steps from one term to the next: ${list}. How does that list go on?`;
  }

  function revealPattern(gameId) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    if (!card || card.dataset.solved === 'true') return;
    const pattern = PATTERNS[card.dataset.pattern];
    finishCard(card, input);
    showPatternMystery(gameId, pattern);
    const links = pattern ? helpLinks(pattern.topic.moduleId, pattern.topic.topicId, pattern.topic.card) : '';
    const rule = card.dataset.rule || (pattern && pattern.rule) || '';
    tell(gameId, 'asked', `${pattern ? `The next term is $${pattern.next}$. ` : ''}${rule}`, links);
    if (typeof MathEngine !== 'undefined' && typeof MathEngine.renderAllMath === 'function') MathEngine.renderAllMath();
  }

  function checkPattern(gameId, answer) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    if (!card || !input || !byId(`${gameId}-feedback`)) return;
    const correct = numericAttempt(card, input, answer);
    if (correct === null) return;
    const pattern = PATTERNS[card.dataset.pattern];
    const links = pattern ? helpLinks(pattern.topic.moduleId, pattern.topic.topicId, pattern.topic.card) : '';
    if (correct) {
      finishCard(card, input);
      showPatternMystery(gameId, pattern);
      tell(gameId, true, card.dataset.rule || '', links);
    } else {
      const seq = String(card.dataset.seq || '').split(',').filter(Boolean).map(Number);
      tell(gameId, false, seq.length ? patternSlip(seq, Number(input.value)) : 'Compare each term with the one before it.', links);
    }
    record(correct);
  }

  /* ============================================================
     WORDS TO SYMBOLS
     Tiles type into the field. The picture is the hint.
     ============================================================ */
  const EXPRESSION_STRATEGY = 'Name the unknown with its letter. Translate each phrase into an operation: more than adds, minus subtracts, triple multiplies by 3, half divides by 2, and squared raises to the power 2. Substitute a simple test number into both the phrase and your expression to verify they match.';

  const bar = (x, w, kind, text = '') => `<rect class="${kind}" x="${x}" y="30" width="${w}" height="40" rx="6"/>${text ? `<text x="${x + w / 2}" y="56">${text}</text>` : ''}`;
  const picture = (says, body, h = 100) => `<svg class="gm-picture" viewBox="0 0 300 ${h}" role="img" aria-label="${says}">${body}</svg>`;
  const PHRASES = [
    {
      prompt: '5 more than a number $x$', answer: 'x+5', display: '$x + 5$', keys: 'x5+-*/',
      hint: '“More than” joins two amounts.',
      firstSteps: 'Start with the unknown $x$. Add the extra $5$ units to it.',
      topic: { moduleId: 'beginning-algebra', topicId: 'variables-expressions', card: 'order-rule' },
      picture: picture('A bar of length x with 5 unit tiles after it.', bar(60, 80, 'gm-x', 'x') + [0, 1, 2, 3, 4].map(i => bar(146 + i * 20, 17, 'gm-one')).join(''))
    },
    {
      prompt: 'triple a number $n$', answer: '3n', display: '$3n$', keys: 'n3+-*/',
      hint: '“Triple” means three equal copies.',
      firstSteps: 'Start with $n$. Three equal copies means multiplying $n$ by $3$.',
      topic: { moduleId: 'beginning-algebra', topicId: 'variables-expressions', card: 'order-rule' },
      picture: picture('Three bars of length n in a row.', [0, 1, 2].map(i => bar(36 + i * 78, 74, 'gm-x', 'n')).join(''))
    },
    {
      prompt: 'a number $x$ squared, minus 4', answer: 'x^2-4', display: '$x^2 - 4$', keys: 'x24^+-',
      hint: '“Squared” is the area of a square with side $x$.',
      firstSteps: 'Write “a number $x$ squared” first using exponent $2$, then subtract $4$.',
      topic: { moduleId: 'beginning-algebra', topicId: 'variables-expressions', card: 'order-rule' },
      picture: picture('A square with side x and four unit tiles missing from one corner.', '<path class="gm-x" d="M100 12h100v72h-28v28H100z"/><rect class="gm-gap" x="172" y="84" width="13" height="13" rx="3"/><rect class="gm-gap" x="187" y="84" width="13" height="13" rx="3"/><rect class="gm-gap" x="172" y="99" width="13" height="13" rx="3"/><rect class="gm-gap" x="187" y="99" width="13" height="13" rx="3"/><text x="150" y="134">x</text><text x="86" y="68">x</text>', 142)
    },
    {
      prompt: 'half of a number $y$', answer: 'y/2', display: '$\\frac{y}{2}$', keys: 'y2+-*/',
      hint: '“Half” splits the amount into two equal parts.',
      firstSteps: 'Start with $y$. Splitting into two equal parts means dividing by $2$.',
      topic: { moduleId: 'beginning-algebra', topicId: 'variables-expressions', card: 'order-rule' },
      picture: picture('A bar of length y split into two equal parts, with one part shaded.', `${bar(70, 78, 'gm-x')}${bar(152, 78, 'gm-gap')}<path class="gm-brace" d="M70 80v8h160v-8"/><text x="150" y="110">y</text>`, 118)
    },
    {
      prompt: 'the sum of two consecutive whole numbers, starting at $n$', answer: 'n+(n+1)', display: '$n + (n + 1) = 2n + 1$', keys: 'n12+()',
      hint: 'The number after $n$ is one larger than $n$.',
      firstSteps: 'Write the first number as $n$ and the next whole number as $n + 1$. Then add those two expressions.',
      topic: { moduleId: 'beginning-algebra', topicId: 'variables-expressions', card: 'like-terms' },
      picture: picture('A bar of length n beside a second bar of length n with one unit tile.', bar(34, 90, 'gm-x', 'n') + bar(150, 90, 'gm-x', 'n') + bar(244, 17, 'gm-one'))
    },
    {
      prompt: 'the area of a rectangle with length $l$ and width $w$', answer: 'l*w', display: '$l \\times w$', keys: 'lw2+*^',
      hint: 'Area counts rows times columns.',
      firstSteps: 'Rectangle area multiplies length by width. Combine the two letters $l$ and $w$ with multiplication.',
      topic: { moduleId: 'geometry', topicId: 'area-volume', card: '' },
      picture: picture('A rectangle with sides l and w.', '<rect class="gm-x" x="70" y="12" width="160" height="80" rx="6"/><text x="150" y="114">l</text><text x="56" y="58">w</text>', 122)
    }
  ];
  const KEY_NAMES = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '^': 'to the power', '(': 'open bracket', ')': 'close bracket' };
  const KEY_FACES = { '-': '−', '*': '×', '/': '÷' };

  function expressionBuilder() {
    const idx = pickIndex(PHRASES, 'expression');
    const phrase = PHRASES[idx];
    const gameId = newId('expr');
    const links = helpLinks(phrase.topic.moduleId, phrase.topic.topicId, phrase.topic.card);
    return shell({
      gameId, name: 'expression', data: ` data-answer="${esc(phrase.answer)}" data-phrase="${idx}"`,
      ask: `Write this in symbols: ${phrase.prompt}`, figure: '',
      extra: `<div class="gm-keys" role="group" aria-label="Symbols">${[...phrase.keys].map(key => `<button type="button" class="btn gm-key" aria-label="${KEY_NAMES[key] || key}" onclick="MiniGames.typeKey('${gameId}','${key}')">${/[a-z]/.test(key) ? `<i>${key}</i>` : KEY_FACES[key] || key}</button>`).join('')}
          <button type="button" class="btn gm-key" aria-label="Erase the last symbol" onclick="MiniGames.typeKey('${gameId}','')"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-5-6zM12.5 9.5l4 5M16.5 9.5l-4 5"/></svg></button></div>`,
      label: 'Your expression', onCheck: `MiniGames.checkExpression('${gameId}')`,
      help: {
        strategy: EXPRESSION_STRATEGY,
        hintBody: `${phrase.picture}<p>${phrase.hint}</p>`,
        firstSteps: phrase.firstSteps,
        links
      },
      after: `<div class="gm-reveal" id="${gameId}-hint" style="display:none"><p>One correct form: ${phrase.display}. Any equal expression counts.</p></div>`
    });
  }

  function typeKey(gameId, key) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    if (!card || !input || card.dataset.solved === 'true') return;
    input.value = key ? input.value + key : input.value.slice(0, -1);
    input.classList.remove('incorrect');
  }

  function showPicture(gameId) {
    const hint = byId(`${gameId}-picture`);
    if (!hint) return;
    const open = hint.style.display === 'none';
    hint.style.display = open ? 'block' : 'none';
    if (open && window.MotionKit) MotionKit.animate(hint, { opacity: [0, 1] }, { duration: 160 });
  }

  /* Normalize an expression string to something safely evaluable:
     whitelist characters, expand ^ and implicit multiplication. */
  function normalizeExpression(raw) {
    let s = String(raw).replace(/\s+/g, '').toLowerCase();
    if (!s || !/^[a-z0-9+\-*/^().]+$/.test(s)) return null;
    s = s.replace(/\^/g, '**');
    s = s.replace(/(\d)([a-z(])/g, '$1*$2');     /* 3n -> 3*n, 2( -> 2*( */
    s = s.replace(/([a-z)])(\()/g, '$1*(');      /* n( -> n*(, )( -> )*( */
    s = s.replace(/(\))([a-z0-9])/g, ')*$2');    /* )n -> )*n */
    /* lw -> l*w; run twice so lwh also splits fully */
    s = s.replace(/([a-z])([a-z])/g, '$1*$2');
    s = s.replace(/([a-z])([a-z])/g, '$1*$2');
    return s;
  }

  function extractVariables(normalized) {
    return [...new Set((normalized.match(/[a-z]/g) || []))].sort();
  }

  function evaluateExpression(normalized, varNames, values) {
    try {
      /* Input is whitelisted to single-letter identifiers and arithmetic,
         so no free identifiers beyond the declared parameters exist. */
      const fn = new Function(...varNames, `"use strict"; return (${normalized});`);
      const result = fn(...values);
      return (typeof result === 'number' && isFinite(result)) ? result : null;
    } catch (e) {
      return null;
    }
  }

  /* Two expressions are treated as equivalent when they agree on
     several sample points: the standard trick for checking algebraic
     identities without a symbolic engine. */
  function expressionsMatch(userNorm, answerNorm) {
    const answerVars = extractVariables(answerNorm);
    let userVars = extractVariables(userNorm);

    /* Allow a different letter when the answer uses a single variable */
    let mappedUser = userNorm;
    if (answerVars.length === 1 && userVars.length === 1 && userVars[0] !== answerVars[0]) {
      mappedUser = userNorm.split(userVars[0]).join(answerVars[0]);
      userVars = answerVars;
    }
    if (userVars.join(',') !== answerVars.join(',')) return false;

    const samples = [[2.3, 3.7, 5.1], [7.9, 1.3, 2.9], [0.6, 8.2, 4.4]];
    for (const sample of samples) {
      const values = answerVars.map((_, i) => sample[i % sample.length]);
      const a = evaluateExpression(answerNorm, answerVars, values);
      const u = evaluateExpression(mappedUser, answerVars, values);
      if (a === null || u === null) return false;
      if (Math.abs(a - u) > 1e-9 * Math.max(1, Math.abs(a))) return false;
    }
    return true;
  }

  /* Both expressions at one easy value, so the learner sees where they part. */
  function expressionSlip(userNorm, answerNorm) {
    const vars = extractVariables(answerNorm);
    const own = extractVariables(userNorm);
    if (own.join() !== vars.join() && !(vars.length === 1 && own.length === 1)) return vars.length > 1 ? `Use both letters, ${vars.join(' and ')}.` : `Use the letter for the unknown number, ${vars[0]}, once or more.`;
    const values = vars.map((_, i) => 10 - 4 * i);
    const target = evaluateExpression(answerNorm, vars, values);
    const typed = evaluateExpression(userNorm, own, values);
    if (typed === null || target === null || typed === target) return 'Check the brackets and signs, then read the words once more.';
    return `Test it with ${vars.map((v, i) => `$${v} = ${values[i]}$`).join(' and ')}. The words give ${Number(target.toFixed(4))}, and your expression gives ${Number(typed.toFixed(4))}.`;
  }

  function revealExpression(gameId) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    const reveal = byId(`${gameId}-hint`);
    if (!card || card.dataset.solved === 'true') return;
    const phrase = PHRASES[card.dataset.phrase];
    finishCard(card, input);
    const links = phrase ? helpLinks(phrase.topic.moduleId, phrase.topic.topicId, phrase.topic.card) : '';
    const answerDisplay = phrase ? phrase.display : esc(card.dataset.answer || '');
    tell(gameId, 'asked', `One correct form is ${answerDisplay}. Any equivalent expression counts.`, links);
    if (typeof MathEngine !== 'undefined' && typeof MathEngine.renderAllMath === 'function') MathEngine.renderAllMath();
  }

  function checkExpression(gameId) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    const reveal = byId(`${gameId}-hint`);
    if (!card || !input || !byId(`${gameId}-feedback`)) return;
    if (card.dataset.solved === 'true' || !String(input.value).trim()) return;

    const phrase = PHRASES[card.dataset.phrase];
    const links = phrase ? helpLinks(phrase.topic.moduleId, phrase.topic.topicId, phrase.topic.card) : '';
    const userNorm = normalizeExpression(input.value);
    const answerNorm = normalizeExpression(card.dataset.answer);
    if (!userNorm) { tell(gameId, false, 'Use numbers, letters, and the symbols + - * / ^ ( ) only.', links); return; }
    // The same rejected expression is not a new attempt.
    if (card.dataset.lastAttempt === userNorm) return;
    card.dataset.lastAttempt = userNorm;

    const correct = !!answerNorm && expressionsMatch(userNorm, answerNorm);
    if (correct) {
      finishCard(card, input);
      if (reveal) reveal.style.display = 'block';
      tell(gameId, true, 'Your expression has the same value as the phrase for every number.', links);
    } else {
      const attempts = (parseInt(card.dataset.attempts || '0', 10) + 1);
      card.dataset.attempts = String(attempts);
      tell(gameId, false, answerNorm ? expressionSlip(userNorm, answerNorm) : 'Read the words once more.', links);
      if (attempts >= 3) {
        finishCard(card, input);
        if (reveal) reveal.style.display = 'block';
        const next = byId(`${gameId}-next`);
        if (next) next.hidden = false;
      }
    }
    record(correct);
  }

  /* ============================================================
     THE PAGE
     ============================================================ */
  const GAMES = { balance: ['Balance', equationBalance], pattern: ['Patterns', patternGame], expression: ['Words to symbols', expressionBuilder] };
  let current = 'balance';

  function renderGameSection() {
    return `
      <div class="pr pr-games">
        <header class="pr-head"><h2 class="pr-title">Mini games</h2>
          <p class="pr-intro">Short problems with something to move or draw. Nothing is timed, and every answer explains itself.</p></header>
        <div class="gm-tabs" role="group" aria-label="Choose a game">
          ${Object.entries(GAMES).map(([key, [name]]) => `<button type="button" data-game="${key}" aria-pressed="${key === current}" onclick="MiniGames.open('${key}')">${name}</button>`).join('')}
        </div>
        <div class="gm-host" id="game-host">${GAMES[current][1]()}</div>
      </div>`;
  }

  /* Shows a fresh problem of one game. */
  function open(name) {
    const host = byId('game-host');
    if (!host || !GAMES[name]) return;
    current = name;
    host.innerHTML = GAMES[name][1]();
    delete host.dataset.mathRendered;
    document.querySelectorAll('.gm-tabs button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.game === name)));
    if (typeof MathEngine !== 'undefined') MathEngine.renderAllMath();
    ui().tidy(host);
    const card = host.firstElementChild;
    if (window.MotionKit && card) MotionKit.animate(card, { y: [14, 0], opacity: [0, 1] }, { spring: 'glide' });
    const input = card && card.querySelector('.gm-input');
    if (input && window.matchMedia && window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
  }

  return {
    equationBalance,
    balanceMove,
    checkBalance,
    revealBalance,
    patternGame,
    checkPattern,
    revealPattern,
    expressionBuilder,
    typeKey,
    showPicture,
    checkExpression,
    revealExpression,
    advanceHelp,
    revealSolution,
    renderGameSection,
    open,
    EQUATIONS,
    PATTERNS,
    PHRASES,
    BALANCE_TOPIC,
    termFigure
  };
})();
if (typeof window !== 'undefined') window.MiniGames = MiniGames;
