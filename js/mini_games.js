/* ============================================================
   MINI GAMES: three short activities with drawn figures
   Balance: solve an equation by doing the same thing to both sides.
   Patterns: find the rule behind a growing figure.
   Words to symbols: write a phrase as an expression.
   One game shows at a time. Nothing is timed.
   ============================================================ */
const MiniGames = (() => {
  'use strict';
  const ui = () => ProblemEngine.ui;
  const byId = id => document.getElementById(id);
  const pickFrom = list => list[Math.floor(Math.random() * list.length)];
  const esc = text => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  let serial = 0;
  const newId = prefix => `${prefix}-${Date.now()}-${serial++}`;

  /* ---------- Shared grading ---------- */
  function finishCard(card, input) {
    card.dataset.solved = 'true';
    input.disabled = true;
    card.querySelectorAll('.game-submit').forEach(button => { button.disabled = true; });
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

  /* One message box per game: an icon, a word, and the reason. */
  function tell(gameId, correct, html) {
    const feedback = byId(`${gameId}-feedback`);
    feedback.className = `gm-feedback ${correct ? 'is-right' : 'is-retry'}`;
    ui().fill(feedback, `<span class="pr-mark" aria-hidden="true">${correct ? ui().ICONS.check : ui().ICONS.retry}</span><div class="pr-say"><strong>${correct ? 'Correct' : 'Not yet'}</strong><p>${html}</p></div>`);
    const input = byId(`${gameId}-input`);
    if (input.classList) { input.classList.toggle('correct', correct); input.classList.toggle('incorrect', !correct); }
    ui().report(gameId, { correct, target: input, say: html });
    if (!correct) return;
    const next = byId(`${gameId}-next`);
    if (next) { next.hidden = false; next.focus({ preventScroll: true }); }
  }

  function shell({ gameId, name, ask, data = '', figure, label, prefix = '', inputMode, onCheck, extra = '', after = '', hint = '' }) {
    return `
      <div class="gm-card" id="${gameId}" data-game="${name}"${data}>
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
        ${after}
        <div class="gm-foot">${hint}<button type="button" class="btn btn-ghost gm-swap" onclick="MiniGames.open('${name}')">New problem</button></div>
      </div>`;
  }

  /* ============================================================
     BALANCE
     Each equation is ax + b = c. Long tiles are x, small tiles are 1,
     and an outlined tile is a missing 1 (that is, -1).
     ============================================================ */
  const EQUATIONS = [[3, 2, 14], [2, -5, 9], [4, -3, 13], [7, 1, 22], [6, -8, 10], [5, 4, 19], [2, 7, 17], [3, -6, 12]];

  const sideText = (a, b) => `${a === 1 ? '' : a}x${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`;
  const equationText = ({ a, b, c }) => `${sideText(a, b)} = ${c}`;

  function balanceSteps(a, b, c) {
    const move = b > 0 ? `Subtract ${b} from both sides` : `Add ${-b} to both sides`;
    return [`${move}: $${a}x = ${c - b}$`, `Divide both sides by ${a}: $x = ${(c - b) / a}$`];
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
    const [a, b, c] = pickFrom(EQUATIONS);
    const gameId = newId('eqbal');
    const answer = (c - b) / a;
    return shell({
      gameId, name: 'balance', data: ` data-a="${a}" data-b="${b}" data-c="${c}"`,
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
      after: `<div class="gm-steps" id="${gameId}-steps" style="display:none"><p>One way to get there:</p><ol>${balanceSteps(a, b, c).map(step => `<li>${step}</li>`).join('')}</ol></div>`
    });
  }

  function drawBalance(gameId, state) {
    byId(`${gameId}-figure`).innerHTML = balanceFigure(state);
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
    // A message about the old equation would be wrong now.
    const feedback = byId(`${gameId}-feedback`);
    feedback.className = 'gm-feedback';
    feedback.innerHTML = '';
    const share = byId(`${gameId}-share`);
    if (share) share.disabled = state.b !== 0 || state.a === 1;
    if (window.PracticeStage) PracticeStage.announce(equationText(state));
    if (window.MotionKit) MotionKit.animate(byId(`${gameId}-figure`), { y: [step ? -5 : 5, 0] }, { spring: 'pop' });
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

    if (correct) {
      finishCard(card, input);
      if (drawn) drawBalance(gameId, { a, b, c, value: answer });
      steps.style.display = 'block';
      tell(gameId, true, drawn ? `With $x = ${answer}$, both sides are worth ${c}. The beam stays level.` : 'Both sides are equal.');
    } else {
      const value = Number(input.value);
      const left = a * value + b;
      let message = 'Undo what is done to $x$: first the loose tiles, then the number of $x$ tiles.';
      if (drawn && Number.isFinite(value) && left !== c) {
        drawBalance(gameId, { a, b, c, tilt: left > c ? -1 : 1 });
        message = `With $x = ${value}$, the left side is worth ${Number(left.toFixed(4))} and the right side is worth ${c}. Try a ${left > c ? 'smaller' : 'larger'} value, or clear the loose tiles first.`;
      }
      tell(gameId, false, message);
    }
    record(correct);
  }

  /* ============================================================
     PATTERNS
     draw(n) gives the figure for the nth term: rows and columns of
     squares, a staircase, or a cube. Terms start at n = from.
     ============================================================ */
  const PATTERNS = [
    { seq: [2, 4, 6, 8], next: 10, rule: 'Add 2 each time. The terms are the even numbers, $2n$.', draw: n => ({ rows: 2, cols: n }) },
    { seq: [1, 3, 9, 27], next: 81, rule: 'Multiply by 3 each time. The terms are the powers $3^0, 3^1, 3^2, 3^3, 3^4$.', draw: n => ({ rows: 3 ** Math.floor((n - 1) / 2), cols: 3 ** Math.ceil((n - 1) / 2) }) },
    { seq: [1, 1, 2, 3, 5], next: 8, rule: 'Each number is the sum of the two before it: $3 + 5 = 8$. This is the Fibonacci sequence.', draw: n => ({ rows: [1, 1, 2, 3, 5, 8][n - 1], cols: 1 }) },
    { seq: [1, 4, 9, 16], next: 25, rule: 'The terms are square numbers: $1^2, 2^2, 3^2, 4^2, 5^2$.', draw: n => ({ rows: n, cols: n }) },
    { seq: [2, 6, 12, 20], next: 30, rule: 'Each figure is $n$ rows of $n + 1$ squares, so the terms are $n(n + 1)$: $5 \\times 6 = 30$.', draw: n => ({ rows: n, cols: n + 1 }) },
    { seq: [3, 6, 12, 24], next: 48, rule: 'Multiply by 2 each time, starting at 3.', draw: n => ({ rows: 2 ** Math.floor(n / 2), cols: 3 * 2 ** Math.floor((n - 1) / 2) }) },
    { seq: [1, 8, 27, 64], next: 125, rule: 'The terms are cubes: $1^3, 2^3, 3^3, 4^3, 5^3$.', draw: n => ({ cube: n }) },
    { seq: [1, 3, 6, 10], next: 15, rule: 'Add 2, then 3, then 4, then 5. These are the triangular numbers, $\\frac{n(n+1)}{2}$.', draw: n => ({ stairs: n }) }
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

  function patternGame() {
    const at = Math.floor(Math.random() * PATTERNS.length);
    const pattern = PATTERNS[at];
    const gameId = newId('pat');
    const scale = patternScale(pattern);
    // The rule holds LaTeX backslashes, so it travels in a data attribute instead of an inline call.
    return shell({
      gameId, name: 'pattern', data: ` data-pattern="${at}" data-seq="${pattern.seq.join(',')}" data-rule="${esc(pattern.rule)}"`,
      ask: 'How many pieces come next?',
      figure: `<ol class="gm-terms" id="${gameId}-terms">${pattern.seq.map((value, i) => `<li><span class="gm-term">${termFigure(pattern.draw(i + 1), scale)}</span><b>${value}</b></li>`).join('')}
          <li class="gm-mystery"><span class="gm-term" id="${gameId}-mystery"></span><b id="${gameId}-count"><span aria-hidden="true">?</span><span class="visually-hidden">next term, unknown</span></b></li></ol>`,
      label: 'Next number', inputMode: 'numeric', onCheck: `MiniGames.checkPattern('${gameId}',${pattern.next})`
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

  function checkPattern(gameId, answer) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    if (!card || !input || !byId(`${gameId}-feedback`)) return;
    const correct = numericAttempt(card, input, answer);
    if (correct === null) return;
    if (correct) {
      finishCard(card, input);
      const pattern = PATTERNS[card.dataset.pattern];
      const mystery = byId(`${gameId}-mystery`);
      if (pattern && mystery) {
        mystery.innerHTML = termFigure(pattern.draw(pattern.seq.length + 1), patternScale(pattern));
        byId(`${gameId}-count`).textContent = String(pattern.next);
        if (window.MotionKit) MotionKit.animate(mystery, { scale: [0.6, 1], opacity: [0, 1] }, { spring: 'pop' });
      }
      tell(gameId, true, card.dataset.rule || '');
    } else {
      const seq = String(card.dataset.seq || '').split(',').filter(Boolean).map(Number);
      tell(gameId, false, seq.length ? patternSlip(seq, Number(input.value)) : 'Compare each term with the one before it.');
    }
    record(correct);
  }

  /* ============================================================
     WORDS TO SYMBOLS
     Tiles type into the field. The picture is the hint.
     ============================================================ */
  const bar = (x, w, kind, text = '') => `<rect class="${kind}" x="${x}" y="30" width="${w}" height="40" rx="6"/>${text ? `<text x="${x + w / 2}" y="56">${text}</text>` : ''}`;
  const picture = (says, body, h = 100) => `<svg class="gm-picture" viewBox="0 0 300 ${h}" role="img" aria-label="${says}">${body}</svg>`;
  const PHRASES = [
    { prompt: '5 more than a number $x$', answer: 'x+5', display: '$x + 5$', keys: 'x5+-*/', hint: '“More than” joins two amounts.',
      picture: picture('A bar of length x with 5 unit tiles after it.', bar(60, 80, 'gm-x', 'x') + [0, 1, 2, 3, 4].map(i => bar(146 + i * 20, 17, 'gm-one')).join('')) },
    { prompt: 'triple a number $n$', answer: '3n', display: '$3n$', keys: 'n3+-*/', hint: '“Triple” means three equal copies.',
      picture: picture('Three bars of length n in a row.', [0, 1, 2].map(i => bar(36 + i * 78, 74, 'gm-x', 'n')).join('')) },
    { prompt: 'a number $x$ squared, minus 4', answer: 'x^2-4', display: '$x^2 - 4$', keys: 'x24^+-', hint: '“Squared” is the area of a square with side $x$.',
      picture: picture('A square with side x and four unit tiles missing from one corner.', '<path class="gm-x" d="M100 12h100v72h-28v28H100z"/><rect class="gm-gap" x="172" y="84" width="13" height="13" rx="3"/><rect class="gm-gap" x="187" y="84" width="13" height="13" rx="3"/><rect class="gm-gap" x="172" y="99" width="13" height="13" rx="3"/><rect class="gm-gap" x="187" y="99" width="13" height="13" rx="3"/><text x="150" y="134">x</text><text x="86" y="68">x</text>', 142) },
    { prompt: 'half of a number $y$', answer: 'y/2', display: '$\\frac{y}{2}$', keys: 'y2+-*/', hint: '“Half” splits the amount into two equal parts.',
      picture: picture('A bar of length y split into two equal parts, with one part shaded.', `${bar(70, 78, 'gm-x')}${bar(152, 78, 'gm-gap')}<path class="gm-brace" d="M70 80v8h160v-8"/><text x="150" y="110">y</text>`, 118) },
    { prompt: 'the sum of two consecutive whole numbers, starting at $n$', answer: 'n+(n+1)', display: '$n + (n + 1) = 2n + 1$', keys: 'n12+()', hint: 'The number after $n$ is one larger than $n$.',
      picture: picture('A bar of length n beside a second bar of length n with one unit tile.', bar(34, 90, 'gm-x', 'n') + bar(150, 90, 'gm-x', 'n') + bar(244, 17, 'gm-one')) },
    { prompt: 'the area of a rectangle with length $l$ and width $w$', answer: 'l*w', display: '$l \\times w$', keys: 'lw2+*^', hint: 'Area counts rows times columns.',
      picture: picture('A rectangle with sides l and w.', '<rect class="gm-x" x="70" y="12" width="160" height="80" rx="6"/><text x="150" y="114">l</text><text x="56" y="58">w</text>', 122) }
  ];
  const KEY_NAMES = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '^': 'to the power', '(': 'open bracket', ')': 'close bracket' };
  const KEY_FACES = { '-': '−', '*': '×', '/': '÷' };

  function expressionBuilder() {
    const phrase = pickFrom(PHRASES);
    const gameId = newId('expr');
    return shell({
      gameId, name: 'expression', data: ` data-answer="${esc(phrase.answer)}"`,
      ask: `Write this in symbols: ${phrase.prompt}`, figure: '',
      extra: `<div class="gm-keys" role="group" aria-label="Symbols">${[...phrase.keys].map(key => `<button type="button" class="btn gm-key" aria-label="${KEY_NAMES[key] || key}" onclick="MiniGames.typeKey('${gameId}','${key}')">${/[a-z]/.test(key) ? `<i>${key}</i>` : KEY_FACES[key] || key}</button>`).join('')}
          <button type="button" class="btn gm-key" aria-label="Erase the last symbol" onclick="MiniGames.typeKey('${gameId}','')"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-5-6zM12.5 9.5l4 5M16.5 9.5l-4 5"/></svg></button></div>`,
      label: 'Your expression', onCheck: `MiniGames.checkExpression('${gameId}')`,
      hint: `<button type="button" class="btn btn-ghost" onclick="MiniGames.showPicture('${gameId}')">${ui().ICONS.hint}<span>Draw it</span></button>`,
      after: `<div class="gm-hint" id="${gameId}-picture" style="display:none">${phrase.picture}<p>${phrase.hint}</p></div>
        <div class="gm-reveal" id="${gameId}-hint" style="display:none"><p>One correct form: ${phrase.display}. Any equal expression counts.</p></div>`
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
    if (hint) hint.style.display = hint.style.display === 'none' ? 'block' : 'none';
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

  function checkExpression(gameId) {
    const card = byId(gameId);
    const input = byId(`${gameId}-input`);
    const reveal = byId(`${gameId}-hint`);
    if (!card || !input || !byId(`${gameId}-feedback`)) return;
    if (card.dataset.solved === 'true' || !String(input.value).trim()) return;

    const userNorm = normalizeExpression(input.value);
    const answerNorm = normalizeExpression(card.dataset.answer);
    if (!userNorm) { tell(gameId, false, 'Use numbers, letters, and the symbols + - * / ^ ( ) only.'); return; }
    // The same rejected expression is not a new attempt.
    if (card.dataset.lastAttempt === userNorm) return;
    card.dataset.lastAttempt = userNorm;

    const correct = !!answerNorm && expressionsMatch(userNorm, answerNorm);
    if (correct) {
      finishCard(card, input);
      if (reveal) reveal.style.display = 'block';
      tell(gameId, true, 'Your expression has the same value as the phrase for every number.');
    } else {
      const attempts = (parseInt(card.dataset.attempts || '0', 10) + 1);
      card.dataset.attempts = String(attempts);
      tell(gameId, false, answerNorm ? expressionSlip(userNorm, answerNorm) : 'Read the words once more.');
      if (attempts >= 3 && reveal) reveal.style.display = 'block';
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
    patternGame,
    checkPattern,
    expressionBuilder,
    typeKey,
    showPicture,
    checkExpression,
    renderGameSection,
    open,
    EQUATIONS,
    PATTERNS,
    termFigure
  };
})();
if (typeof window !== 'undefined') window.MiniGames = MiniGames;
