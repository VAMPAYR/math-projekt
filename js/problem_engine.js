/* ============================================================
   PROBLEM ENGINE: interactive problem types and their grading.
   ProblemEngine draws one card per problem as text and grades it.
   PracticeStage (below) shows those cards one at a time, holds the
   action bar and the feedback tray, and listens to the keyboard.
   Every card also works on its own in a plain list.
   ============================================================ */
const ProblemEngine = (() => {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const hintUsedSet = new Set();
  const viewStartMap = new Map();
  const game = () => (typeof GameState !== 'undefined' ? GameState : null);
  const byId = id => document.getElementById(id);

  /* Wrong answers since the card was drawn, under the id of the card, or `id:part` for one of its parts. */
  const misses = new Map();
  const missesOf = cardId => [...misses.keys()].filter(key => key === cardId || key.startsWith(`${cardId}:`));
  const helped = new Set(); /* Cards that showed a part of their solution. */

  function markCardShown(cardId) {
    if (!cardId) return;
    missesOf(cardId).forEach(key => misses.delete(key));
    helped.delete(cardId);
    if (!viewStartMap.has(cardId)) viewStartMap.set(cardId, Date.now());
  }

  function getLatencyMs(cardId) {
    const start = viewStartMap.get(cardId);
    return typeof start === 'number' ? Math.max(0, Date.now() - start) : null;
  }

  function consumeConfidence(cardId) {
    if (!root.EngagementEngine) return null;
    const raw = typeof EngagementEngine.getConfidence === 'function'
      ? EngagementEngine.getConfidence(cardId)
      : null;
    if (typeof EngagementEngine.clearConfidence === 'function') {
      EngagementEngine.clearConfidence(cardId);
    }
    return (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= 3) ? raw : null;
  }

  function recordTelemetry(payload) {
    if (root.TelemetryAdaptive && typeof TelemetryAdaptive.recordAttempt === 'function') {
      TelemetryAdaptive.recordAttempt(payload);
    }
  }

  function recordReviewAttempt(moduleId, topicId, field, index, correct, conf) {
    if (!root.ReviewEngine || typeof ReviewEngine.recordAttempt !== 'function') return false;
    const isRecovery = typeof ReviewEngine.isRecoveryAttempt === 'function'
      ? ReviewEngine.isRecoveryAttempt(moduleId, topicId, field, index)
      : false;
    const entry = { topicId, moduleId, field, index, correct };
    if (conf !== null) entry.conf = conf;
    ReviewEngine.recordAttempt(entry);
    return isRecovery;
  }

  function evaluateCorrectBonus({ moduleId, topicId, field, difficulty, hintUsed, isRecovery }) {
    if (!root.EngagementEngine || typeof EngagementEngine.evaluateBonus !== 'function') return;
    const res = EngagementEngine.evaluateBonus({
      moduleId,
      topicId,
      field,
      difficulty: difficulty || 'medium',
      correct: true,
      hintUsed: !!hintUsed,
      isRecovery: !!isRecovery
    });
    if (res && res.bonus && res.message && game() && typeof GameState.showGameToast === 'function') {
      GameState.showGameToast(res.message, 'bonus');
    }
  }

  function normalizeNestedProblems(problems, childKey) {
    if (!Array.isArray(problems)) return [];

    const normalized = [];
    problems.forEach((problem) => {
      if (!problem || !Array.isArray(problem[childKey])) {
        normalized.push(problem);
        return;
      }

      const current = { ...problem, [childKey]: [] };
      const nested = [];

      problem[childKey].forEach((entry) => {
        const isNestedProblem = entry
          && entry.question
          && Array.isArray(entry[childKey]);

        if (isNestedProblem) {
          nested.push(...normalizeNestedProblems([entry], childKey));
        } else if (entry) {
          current[childKey].push(entry);
        }
      });

      normalized.push(current, ...nested);
    });

    problems.splice(0, problems.length, ...normalized);
    return problems;
  }

  /* ============================================================
     SHARED PIECES
     Practice, review, the daily set, and the cycle all draw their
     cards from these, so one card looks and behaves the same everywhere.
     ============================================================ */
  const icon = paths => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths}</svg>`;
  const ICONS = {
    check: icon('<path class="pr-draw" pathLength="1" d="M5 12.5l4.6 4.6L19 7.4"/>'),
    retry: icon('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.6h4.6"/>'),
    miss: icon('<path d="M7 12h10"/>'),
    back: icon('<path d="M15 5l-7 7 7 7"/>'),
    next: icon('<path d="M9 5l7 7-7 7"/>'),
    hint: icon('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
    book: icon('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 21H20"/>'),
    list: icon('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
    card: icon('<path d="M6 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8 10h8M8 14h5"/>'),
    clock: icon('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    swap: icon('<path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5"/>'),
    strategy: icon('<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2l-1.6 4-4 1.6 1.6-4z"/>')
  };

  /* Text that arrives after the page is drawn renders its own math. */
  function math(html) {
    const text = html === undefined || html === null ? '' : String(html);
    const core = root.LessonRunner && root.LessonRunner.core;
    return core && typeof core.tex === 'function' ? core.tex(text) : text;
  }

  /* Keeps the punctuation after a formula on the same line as the formula. */
  function tidy(el) {
    if (!el || typeof el.querySelectorAll !== 'function') return;
    el.querySelectorAll('.katex').forEach(formula => {
      const next = formula.nextSibling;
      const mark = next && next.nodeType === 3 && next.nodeValue.match(/^[.,;:?!)\u2019]+/);
      const bases = mark && !formula.closest('.katex-display') ? formula.querySelectorAll('.katex-html > .katex-base, .katex-html > .base') : [];
      if (!bases.length) return;
      const tail = document.createElement('span');
      tail.className = 'pr-tail';
      tail.textContent = mark[0];
      bases[bases.length - 1].appendChild(tail);
      next.nodeValue = next.nodeValue.slice(mark[0].length);
    });
  }

  function fill(target, html) {
    const el = typeof target === 'string' ? byId(target) : target;
    if (!el) return;
    el.innerHTML = math(html);
    tidy(el);
    // Finished math must not be read as source again; unfinished math must be.
    const done = !!(root.LessonRunner && root.LessonRunner.core);
    const flag = node => { if (node && node.dataset) { if (done) node.dataset.mathRendered = 'true'; else delete node.dataset.mathRendered; } };
    flag(el);
    if (el.querySelectorAll) el.querySelectorAll('p, li, td, h3, h4').forEach(flag);
    if (el.closest) flag(el.closest('.exercise-feedback, .mp-part-feedback'));
  }

  /* Plain words for the live region. */
  function speech(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<\/(?:p|li|div|h\d|tr)>/gi, ' ').replace(/<[a-zA-Z/][^<>]*>/g, '')
      .replace(/\$/g, '').replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1 over $2').replace(/\\([a-zA-Z]+)/g, ' $1 ').replace(/[{}\\]/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&lt;/g, 'less than').replace(/&gt;/g, 'greater than').replace(/&amp;/g, 'and').replace(/\s+/g, ' ').trim();
  }

  const letter = i => String.fromCharCode(65 + i);
  const escAttr = value => String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---- Option order ----
     Learners must not be able to answer by position, and a problem that comes
     back must be read again. So the options change places each time a page draws
     the problem. The order on the page is kept, because the feedback names its
     letters. Grading, wrongExplanations, telemetry, and stored review items use
     the authored index. */
  const drawn = new Map();
  function namesLetters(prob) {
    const text = JSON.stringify([prob.explanation, prob.correctExplanation, prob.incorrectExplanation, prob.wrongExplanations, prob.hint, prob.solution]) || '';
    return /\b(?:[Oo]ptions?|[Cc]hoices?|[Aa]nswers?)\s+\(?[A-F]\b|(?:^|[\s"])\([A-F]\)/.test(text.replace(/\$[^$]*\$/g, ' '));
  }

  const problemKey = (prob, moduleId, topicId) => `${moduleId}::${topicId}:${(prob && (prob.question || prob.scenario)) || ''}`;

  /* ============================================================
     CHANGING NUMBERS
     js/modules/vary_*.js holds a rule for each problem: what to draw at random, and what follows from it. Each time a
     page draws the problem, the rule gives new numbers, so a remembered answer does not help. The rule draws the answer
     or computes it from clean numbers, so no ugly fractions appear. docs/changing-numbers.md explains the form, and
     tools/check_numbers.cjs tries every rule hundreds of times.
     ============================================================ */
  const shown = value => (typeof value === 'number' ? String(Number(value.toPrecision(12))) : String(value));
  /* The article follows the number: a 7 m rope, an 8 m rope, an 11 m rope, a 118 m rope. */
  const withArticles = text => text.replace(/\b([Aa])n?( \$?)(?=(\d[\d,.]*))/g, (all, a, gap, number) => a + (/^(?:8|1[18](?:[,.]|\d{3}(?!\d)|$))/.test(number) ? 'n' : '') + gap);
  const withNumbers = (text, v) => withArticles(String(text).replace(/@([a-zA-Z])/g, (mark, name) => (name in v ? shown(v[name]) : mark)));
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

  /* What a rule may draw. */
  const dice = next => ({
    int: (low, high) => low + Math.floor(next() * (high - low + 1)),
    pick: list => list[Math.floor(next() * list.length)],
    sign: () => (next() < 0.5 ? -1 : 1)
  });

  /* How a rule writes a number that may be negative, 1, or a fraction. */
  const write = {
    gcd,
    plus: n => (n < 0 ? `- ${shown(-n)}` : `+ ${shown(n)}`),
    lead: n => (n === 1 ? '' : n === -1 ? '-' : shown(n)),
    frac(p, q) {
      const by = gcd(p, q) * Math.sign(q);
      return q / by === 1 ? shown(p / by) : `${p / by < 0 ? '-' : ''}\\frac{${Math.abs(p / by)}}{${q / by}}`;
    },
    slash(p, q) { const by = gcd(p, q) * Math.sign(q); return q / by === 1 ? shown(p / by) : `${p / by}/${q / by}`; },
    round: (n, places = 0) => Number(shown(Math.round(Number(shown(n * 10 ** places))) / 10 ** places))
  };

  const complete = (rule, v) => (rule.work ? { ...v, ...rule.work(v, write) } : v);
  function rollNumbers(rule, seed) {
    const roll = dice(root.LessonLibrary.random(seed));
    for (let i = 0; i < 1000; i++) {
      const v = complete(rule, rule.draw(roll));
      if (!rule.when || rule.when(v)) return v;
    }
    return complete(rule, rule.first);
  }

  /* The typical mistakes for these numbers, and whether two of them with different words end at the same wrong answer. */
  const slipsFor = (rule, v) => (rule.slips || []).map(([wrong, text]) => [wrong(v, write), withNumbers(text, v)]);
  const slipsMeet = (rule, v) => slipsFor(rule, v).some(([a, text], i, all) => all.some(([b, words], j) => j < i && words !== text && checkAnswer(shown(a), [b])));

  function drawNumbers(prob, moduleId, topicId, seed) {
    if (!prob) return prob;
    if (prob.rule === undefined) prob.rule = ((root.MathNumbers || {})[`${moduleId}::${topicId}`] || []).find(rule => withNumbers(rule.question, complete(rule, rule.first)) === prob.question) || null;
    const { rule } = prob;
    if (!rule || !root.LessonLibrary) return prob;
    const answers = v => (rule.accept ? rule.accept(v, write) : [...new Set([v.x, Number(shown(v.x))])]);
    /* "e.g. 8x" in the answer field shows a form, so the answer must differ from it. */
    const bare = text => String(text).replace(/\s+/g, '').toLowerCase();
    const example = bare(String(prob.placeholder || '').replace(/^e\.?g\.?,?\s*/i, ''));
    /* The numbers of the last visit do not come back at once, and a wrong answer must tell which mistake it was. */
    const stale = v => withNumbers(rule.question, v) === prob.question || (example && answers(v).some(a => bare(a) === example)) || slipsMeet(rule, v);
    let v = null;
    for (let i = 0; i < 20 && (!v || stale(v)); i++) v = rollNumbers(rule, `${seed || root.LessonLibrary.newVisit()}:${i}`);
    ['question', 'setup', 'hint', 'explanation', 'solution'].forEach(field => { if (rule[field]) prob[field] = withNumbers(rule[field], v); });
    prob.accept = answers(v);
    prob.slips = slipsFor(rule, v);
    return prob;
  }

  /* What a teacher says to a typical wrong answer: slips = [[wrong answer, words], ...]. Rounded numbers count too, so
     the nearest mistake speaks, and none does when the number lies nearer to the right answer. */
  function typical(prob, typed) {
    if (!prob || !prob.slips) return '';
    const value = parseNumericAnswer(typed);
    const gap = to => { const n = typeof to === 'number' ? to : parseNumericAnswer(to); return value === null || n === null ? Infinity : Math.abs(value - n); };
    let [best, words] = [Math.min(Infinity, ...[].concat(prob.accept ?? []).map(gap)), ''];
    prob.slips.forEach(([wrong, text]) => {
      const off = typeof wrong !== 'number' && checkAnswer(typed, [wrong]) ? 0 : gap(wrong);
      const fits = typeof wrong === 'number' ? off <= 0.006 * Math.max(1, Math.abs(wrong)) : off === 0;
      if (fits && off < best) [best, words] = [off, text];
    });
    return words;
  }

  /* The order for a page that is about to be drawn. */
  function drawOptions(prob, moduleId, topicId) {
    const options = (prob && prob.options) || [];
    const library = root.LessonLibrary;
    const key = problemKey(prob, moduleId, topicId);
    const order = !library || typeof library.displayOrder !== 'function' || namesLetters(prob) ? options.map((_, i) => i)
      : library.displayOrder(options.length, `${key}::${library.newVisit()}`, options);
    drawn.set(key, order);
    return order;
  }

  /* The order on the page. */
  const optionOrder = (prob, moduleId, topicId) => drawn.get(problemKey(prob, moduleId, topicId)) || drawOptions(prob, moduleId, topicId);

  /* The letter a learner sees beside an authored option. */
  const optionLetter = (prob, index, moduleId, topicId) => letter(optionOrder(prob, moduleId, topicId).indexOf(index));

  /* texts and attrs use authored indices; order holds the authored index at each place on screen. */
  function optionButtons({ texts, order, attrs, disabled = false }) {
    return (order || texts.map((_, i) => i)).map((authored, place) => `
              <button type="button" class="option-btn" data-index="${authored}" aria-pressed="false" ${attrs(authored)}${disabled ? ' disabled' : ''}>
                <span class="option-letter">${letter(place)}</span>
                <span class="option-text">${texts[authored]}</span>
              </button>`).join('');
  }

  const MARKS = {
    right: ['correct', 'check', 'Correct'],
    answer: ['correct', 'check', 'Correct answer'],
    miss: ['incorrect', 'miss', 'Your choice'],
    missed: ['ms-missed', 'check', 'Also correct']
  };

  /* Shows a result on an option with a word and an icon as well as a color. */
  function markOption(btn, state) {
    if (!btn) return;
    const [name, glyph, label] = MARKS[state];
    btn.classList.add(name);
    if (typeof btn.insertAdjacentHTML === 'function') btn.insertAdjacentHTML('beforeend', `<span class="option-mark"><span>${label}</span>${ICONS[glyph]}</span>`);
  }

  /* find(i) returns the button of authored option i. */
  function settleOptions(find, count, correctIdx, selectedIdx) {
    for (let i = 0; i < count; i++) {
      const btn = find(i);
      if (!btn) continue;
      btn.classList.add('disabled');
      if (typeof btn.setAttribute === 'function') btn.setAttribute('aria-disabled', 'true');
      if (i === correctIdx) markOption(btn, i === selectedIdx ? 'right' : 'answer');
      else if (i === selectedIdx) markOption(btn, 'miss');
    }
  }

  const KINDS = {
    strategySelect: 'Choose a method',
    quantComparison: 'Compare two quantities',
    exercises: 'Multiple choice',
    multiSelect: 'Select all that apply',
    fadedExamples: 'Finish the example',
    freeResponse: 'Short answer',
    stepBuilder: 'Put the steps in order',
    multiPart: 'Several parts',
    matching: 'Match the pairs',
    fillBlanks: 'Fill the blanks'
  };

  function cardOpen(id, className, { field, index, moduleId, topicId, difficulty, label, kind, attrs = '' }) {
    const level = difficulty || 'medium';
    return `
        <div class="exercise-card ${className}" id="${id}" data-field="${field}" data-index="${index}" data-module-id="${moduleId}" data-topic-id="${topicId}"${attrs}>
          <div class="exercise-header">
            <span class="exercise-kind">${kind || KINDS[field] || ''}</span>
            <span class="exercise-number">${label}</span>
            <span class="exercise-badge ${level}">${level}</span>
          </div>`;
  }

  /* The rating comes after the answer is in place and before the result. */
  function confidence(cardId) {
    if (!root.EngagementEngine || typeof EngagementEngine.renderConfidenceBar !== 'function') return '';
    const bar = String(EngagementEngine.renderConfidenceBar(cardId))
      .replace(/>\s*([0-3]): (\w+)\s*</g, (_, n, word) => `><span class="pr-pips" aria-hidden="true">${'<i></i>'.repeat(Number(n) + 1)}</span>${word}<`);
    return `<div class="pr-sure"><p class="pr-sure-ask">How sure are you?</p>${bar}</div>`;
  }

  function feedback(id, tone, title, body) {
    return `
          <div class="exercise-feedback ${tone === 'right' ? 'correct' : 'incorrect'}-feedback" id="${id}">
            <span class="pr-mark" aria-hidden="true">${tone === 'right' ? ICONS.check : ICONS.retry}</span>
            <div class="pr-say"><h4>${title}</h4>${body}</div>
          </div>`;
  }

  function hintBlock(cardId, hint, call) {
    if (!hint) return { button: '', body: '' };
    return {
      button: `<button type="button" class="btn btn-ghost pr-hint" aria-expanded="false" aria-controls="${cardId}-hint" onclick="${call}">${ICONS.hint}<span>Hint</span></button>`,
      body: `<div class="hint-content" id="${cardId}-hint"><span class="hint-icon" aria-hidden="true">${ICONS.hint}</span><div>${hint}</div></div>`
    };
  }

  function toggleHint(cardId) {
    const hint = byId(`${cardId}-hint`);
    if (!hint) return;
    hintUsedSet.add(cardId);
    hint.classList.toggle('show');
    hintSeen(cardId, hint.classList.contains('show'));
    report(cardId, { hint: hint.classList.contains('show') });
    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function hintSeen(cardId, open) {
    const card = byId(cardId);
    const button = card && card.querySelector('.pr-hint');
    if (!button || !button.setAttribute) return;
    button.setAttribute('aria-expanded', String(!!open));
    button.setAttribute('data-seen', 'true');
  }

  function lessonLinks(moduleId, topicId, opts) {
    if (!root.ProblemHelp || typeof root.ProblemHelp.lessonLinks !== 'function') return '';
    return root.ProblemHelp.lessonLinks(moduleId, topicId, opts) || '';
  }

  function appendLinksOnce(el, moduleId, topicId, opts) {
    if (!el || typeof el.querySelector !== 'function') return;
    if (el.querySelector('.help-links')) return;
    const html = lessonLinks(moduleId, topicId, opts);
    if (html && typeof el.insertAdjacentHTML === 'function') el.insertAdjacentHTML('beforeend', html);
  }

  function offerVoice(host, parts, opts = {}) {
    if (!host || !root.LessonNarration || typeof root.LessonNarration.offerHelp !== 'function') return;
    if (typeof host.querySelector === 'function') {
      const old = host.querySelector('.lr-help');
      if (old && typeof old.remove === 'function') old.remove();
    }
    root.LessonNarration.offerHelp(host, parts, opts);
  }

  const strategyCache = new Map();

  function strategyText(moduleId, topicId, prob) {
    if (!root.ProblemHelp || typeof root.ProblemHelp.strategyFor !== 'function') return '';
    return root.ProblemHelp.strategyFor(moduleId, topicId, prob) || '';
  }

  function strategyBlock(cardId, moduleId, topicId, prob, field = '', probIdx = -1) {
    const text = strategyText(moduleId, topicId, prob);
    if (!text) return { button: '', body: '' };
    strategyCache.set(cardId, text);
    const safeModule = escAttr(moduleId || '');
    const safeTopic = escAttr(topicId || '');
    const safeField = escAttr(field || '');
    const safeIdx = Number.isInteger(probIdx) ? probIdx : -1;
    const call = `ProblemEngine.ui.toggleStrategy('${cardId}','${safeModule}','${safeTopic}','${safeField}',${safeIdx})`;
    return {
      button: `<button type="button" class="btn btn-ghost pr-strategy-btn" data-short="Strategy" aria-expanded="false" aria-controls="${cardId}-strategy" onclick="${call}">${ICONS.strategy}<span>Strategy</span></button>`,
      body: `<div class="hint-content pr-way pr-strategy" id="${cardId}-strategy"><span class="hint-icon" aria-hidden="true">${ICONS.strategy}</span><div id="${cardId}-strategy-text"><strong>Strategy:</strong> ${escAttr(text)}</div></div>`
    };
  }

  function toggleStrategy(cardId, moduleId, topicId, field, probIdx) {
    const panel = byId(`${cardId}-strategy`);
    if (!panel) return;
    const card = byId(cardId);
    const textEl = byId(`${cardId}-strategy-text`);
    let text = strategyCache.get(cardId) || (panel.dataset ? (panel.dataset.strategy || '') : '');
    if (!text && moduleId && topicId) {
      const prob = field && Number.isInteger(probIdx) && probIdx >= 0 ? findTopicProblem(topicId, field, probIdx, moduleId) : null;
      text = strategyText(moduleId, topicId, prob);
      if (text) strategyCache.set(cardId, text);
    }
    if (textEl && text) fill(textEl, `<strong>Strategy:</strong> ${escAttr(text)}`);
    hintUsedSet.add(cardId);
    const open = panel.classList.toggle('show');
    const button = card && card.querySelector ? card.querySelector('.pr-strategy-btn') : null;
    if (button && button.setAttribute) {
      button.setAttribute('aria-expanded', String(!!open));
      button.setAttribute('data-seen', 'true');
    }
    report(cardId, { hint: open });
    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function wayForCard(cardId, prob, field = 'freeResponse') {
    if (!prob || !root.ProblemHelp || typeof root.ProblemHelp.wayIn !== 'function') return '';
    if (field === 'fillBlanks' && Array.isArray(prob.blanks)) {
      return root.ProblemHelp.wayIn({
        explanation: prob.explanation,
        accept: prob.blanks.flatMap(blank => blank.accept),
        tolerance: Math.max(0, ...prob.blanks.map(blank => blank.tolerance || 0))
      });
    }
    if (field === 'multiPart' && Array.isArray(prob.parts)) {
      const idx = prob.parts.findIndex((_, i) => { const input = byId(`${cardId}-part-${i}-input`); return input && !input.disabled; });
      const part = prob.parts[idx >= 0 ? idx : 0];
      return part ? root.ProblemHelp.wayIn(part) : '';
    }
    if (field === 'fadedExamples' && Array.isArray(prob.steps)) {
      const blanks = prob.steps.filter(step => step && step.given === undefined);
      const idx = blanks.findIndex((_, b) => { const input = byId(`${cardId}-blank-${b}`); return input && !input.disabled; });
      const step = blanks[idx >= 0 ? idx : 0];
      return step ? root.ProblemHelp.wayIn(step) : '';
    }
    return root.ProblemHelp.wayIn(prob);
  }

  function wayBlock(cardId, prob, call, field = 'freeResponse') {
    const html = wayForCard(cardId, prob, field);
    if (!html) return { button: '', body: firstSteps(cardId) };
    return {
      button: `<button type="button" class="btn btn-ghost pr-way-btn" data-short="Steps" aria-expanded="false" aria-controls="${cardId}-way" onclick="${call}">${ICONS.list}<span>First steps</span></button>`,
      body: firstSteps(cardId)
    };
  }

  function showWayFor(cardId, prob, field = 'freeResponse') {
    const way = byId(`${cardId}-way`);
    const html = wayForCard(cardId, prob, field);
    if (!way || !html) return false;
    fill(`${cardId}-way-text`, `<p>It starts like this: ${html}</p>`);
    way.classList.add('show');
    const card = byId(cardId);
    const button = card && card.querySelector ? card.querySelector('.pr-way-btn') : null;
    if (button && button.setAttribute) {
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('data-seen', 'true');
    }
    hintUsedSet.add(cardId);
    report(cardId, { hint: true });
    setTimeout(() => MathEngine.renderAllMath(), 50);
    return true;
  }

  function showWay(cardId, probIdx, topicId, moduleId, field = 'freeResponse') {
    const prob = findTopicProblem(topicId, field, probIdx, moduleId);
    return showWayFor(cardId, prob, field);
  }

  const checkButton = (call, { label = 'Check', extra = '' } = {}) => `<button type="button" class="btn btn-hue pr-check" onclick="${call}"${extra}>${label}</button>`;
  /* A choice card is checked by PracticeStage, which knows the picked option. */
  const choiceCheck = '<button type="button" class="btn btn-hue pr-check" data-choice="true" disabled>Check</button>';
  const actions = (...buttons) => `<div class="card-actions">${buttons.filter(Boolean).join('')}</div>`;

  /* ============================================================
     NEVER STUCK
     Each miss brings more help: first the words for a typical mistake, then the hint, then the work up to the last step.
     The third different wrong answer opens the solution, and a learner can open it at any time. An opened solution earns
     nothing and counts as a miss for the review schedule, so the problem comes back.
     ============================================================ */
  const TRIES = 3;
  const miss = key => { misses.set(key, (misses.get(key) || 0) + 1); return misses.get(key); };

  /* `short` is the label in the bar of the stage. */
  const solveButton = (call, label = 'Show the solution', short = 'Solution') => `<button type="button" class="btn btn-ghost pr-solve" data-short="${short}" onclick="${call}">${ICONS.book}<span>${label}</span></button>`;
  const answerButton = call => solveButton(call, 'Show the answer', 'Answer');
  const firstSteps = cardId => `<div class="hint-content pr-way" id="${cardId}-way"><span class="hint-icon" aria-hidden="true">${ICONS.list}</span><div id="${cardId}-way-text"></div></div>`;
  const solutionPanel = cardId => `<div class="exercise-feedback solution-feedback" id="${cardId}-solution">
            <span class="pr-mark" aria-hidden="true">${ICONS.book}</span>
            <div class="pr-say"><h4>Worked solution</h4><div id="${cardId}-solution-text"></div></div>
          </div>`;

  /* The help that the card has not shown yet. open() shows it in the card, where it stays for the next try. */
  function nextHelp(cardId, prob) {
    const [hint, way, strategy] = [byId(`${cardId}-hint`), byId(`${cardId}-way`), byId(`${cardId}-strategy`)];
    const card = byId(cardId);
    const button = card && card.querySelector ? card.querySelector('.pr-hint') : null;
    if (prob.hint && hint && !(button && button.dataset.seen)) return { kind: 'hint', say: prob.hint, open: () => { if (!hint.classList.contains('show')) toggleHint(cardId); } };
    const html = way && !way.classList.contains('show') && root.ProblemHelp ? root.ProblemHelp.wayIn(prob) : '';
    if (html) {
      return {
        kind: 'way', say: `It starts like this: ${html.replace(/ …$/, '.')}`,
        open() {
          fill(`${cardId}-way-text`, `<p>It starts like this: ${html}</p>`);
          way.classList.add('show');
          const wayBtn = card && card.querySelector ? card.querySelector('.pr-way-btn') : null;
          if (wayBtn && wayBtn.setAttribute) {
            wayBtn.setAttribute('aria-expanded', 'true');
            wayBtn.setAttribute('data-seen', 'true');
          }
          hintUsedSet.add(cardId);
          report(cardId, { hint: true });
        }
      };
    }
    const stratBtn = card && card.querySelector ? card.querySelector('.pr-strategy-btn:not([data-seen])') : null;
    const stratText = strategyCache.get(cardId) || (strategy && strategy.dataset ? strategy.dataset.strategy : '');
    if (stratBtn && stratText && !strategy.classList.contains('show')) {
      return {
        kind: 'strategy', say: stratText,
        open() { toggleStrategy(cardId, card.dataset?.moduleId || '', card.dataset?.topicId || '', card.dataset?.field || '', Number(card.dataset?.index)); }
      };
    }
    return null;
  }

  /* What a miss brings: the report for the stage. A teacher's voice says the next help, and never reads the card again.
     With "After every mistake" the help appears as the voice says it. Otherwise it appears at once, and the voice offers what comes after it. */
  function afterMiss(cardId, prob, words, count) {
    const voice = root.LessonNarration;
    const aloud = !!voice && voice.helps();
    const next = nextHelp(cardId, prob);
    const due = next && (count > 1 || next.kind === 'hint' || next.kind === 'strategy') ? next : null;
    const now = !!due && !aloud && !(words && count === 1);
    if (now) due.open();
    const spoken = aloud ? due : nextHelp(cardId, prob);
    const parts = [...(aloud && words ? [{ html: words }] : []), ...(spoken ? [{ html: spoken.say, show: spoken.open }] : [])];
    const visible = now || aloud ? due : null;
    return {
      correct: false, retry: true, hint: now,
      say: words || (visible ? (visible.kind === 'hint' ? 'Use the hint above.' : visible.kind === 'strategy' ? 'Use the strategy above.' : 'The first steps are above. Finish them.') : 'One step is off. Check each step, or open the solution.'),
      voice: parts.length ? { label: spoken && spoken.kind === 'way' ? 'Hear the first steps' : spoken && spoken.kind === 'strategy' ? 'Hear the strategy' : 'Hear a hint', parts } : null
    };
  }

  /* A solution that was opened before any try is a miss for the schedule and the statistics. No sound marks it as wrong. */
  function needHelp(cardId, { moduleId, topicId, field, index, difficulty }, scheduled = false) {
    if (helped.has(cardId)) return;
    helped.add(cardId);
    if (missesOf(cardId).length) return;
    const conf = consumeConfidence(cardId);
    if (scheduled) recordReviewAttempt(moduleId, topicId, field, index, false, conf);
    recordTelemetry({ moduleId, topicId, field, index, difficulty: difficulty || 'medium', correct: false, latencyMs: getLatencyMs(cardId), hintUsed: true, conf, abandoned: false });
  }

  function openSolution(cardId, html, opts = {}) {
    const panel = byId(`${cardId}-solution`);
    if (!panel) return;
    const card = byId(cardId);
    const moduleId = opts.moduleId || (card && card.dataset && card.dataset.moduleId) || '';
    const topicId = opts.topicId || (card && card.dataset && card.dataset.topicId) || '';
    const links = String(html).includes('help-links') ? '' : lessonLinks(moduleId, topicId, opts.linksOpts || { card: 'derive' });
    byId(`${cardId}-incorrect`)?.classList.remove('show');
    fill(`${cardId}-solution-text`, `${html}${links}`);
    panel.classList.add('show');
    explainAloud(panel, html, moduleId && topicId ? `${moduleId}::${topicId}` : '');
    report(cardId, { shown: true, panel });
    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  /* The voice explains a solution that has just opened. */
  function explainAloud(panel, html, lesson = '') {
    const say = panel && panel.querySelector ? panel.querySelector('.pr-say') : null;
    if (!say) return;
    const clean = String(html).replace(/<button[\s\S]*?<\/button>/g, '').replace(/<p\s+class="help-links"[\s\S]*?<\/p>/g, '');
    offerVoice(say, [{ html: clean }], { lesson, label: 'Hear the explanation' });
  }

  /* A learner who asked for the answer made no mistake: no sound, and the feedback says what it is. */
  function settleMiss(cardId, asked) {
    if (!asked) { GameState.recordWrongAnswer(); return; }
    const panel = byId(`${cardId}-incorrect`);
    if (!panel) return;
    panel.classList.add('is-asked');
    const title = panel.querySelector('h4');
    if (title) title.textContent = 'The answer';
    const icon = panel.querySelector('.pr-mark');
    if (icon) icon.innerHTML = ICONS.book;
  }

  /* Writes the answer into a field that the learner left open. */
  function give(input, part) {
    if (!input) return;
    if (!input.classList.contains('correct')) {
      const list = [].concat(part.accept ?? []).filter(a => typeof a === 'number' || typeof a === 'string');
      input.value = String(list.find(a => !/\\/.test(a)) ?? list[0] ?? '');
      input.classList.remove('incorrect');
      input.classList.add('given');
    }
    input.disabled = true;
  }

  /* ---- Typed answers ---- */
  const WORDS = /[a-z]{4,}/i;
  const NAMED = /\\?(?:sqrt|frac|dfrac|infinity|infty|arcsin|arccos|arctan|sinh|cosh|tanh|theta|lambda|alpha|beta|gamma|delta|sigma|omega|epsilon|cdot|times|left|right|pi|sin|cos|tan|sec|csc|cot|exp|log|ln)/gi;

  /* What to type, without a clue about the answer. */
  function inputHelp(prob) {
    if (prob.inputHelp) return prob.inputHelp;
    const accepted = (Array.isArray(prob.accept) ? prob.accept : [prob.accept]).filter(a => typeof a === 'string');
    const written = accepted.filter(a => parseNumericAnswer(a) === null);
    if (!written.length) return '';
    const isExpression = text => !WORDS.test(text.replace(NAMED, ' ')) && /[\d^*/+()=<>√-]|\\|\bpi\b/.test(text);
    if (written.some(isExpression)) return 'Type math like x^2, sqrt(3), or pi.';
    return written.some(text => WORDS.test(text)) ? 'A word or a short phrase.' : '';
  }

  function placeholderFor(prob, fallback = 'Your answer') {
    const text = prob.placeholder;
    return escAttr(typeof text === 'string' && text.trim() && !/^(?:what\?|undefined)$/i.test(text.trim()) ? text : fallback);
  }

  const inputTraits = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"';

  function answerField({ id, prob, onEnter, label = 'Your answer', disabled = false, fallback }) {
    const help = inputHelp(prob);
    return `
          <div class="free-response-input-area">
            <label class="fr-label" for="${id}-input">${label}</label>
            <input type="text" class="fr-input" id="${id}-input" placeholder="${placeholderFor(prob, fallback)}" ${inputTraits}${help ? ` aria-describedby="${id}-help"` : ''}${disabled ? ' disabled' : ''}
                   onkeydown="if(event.key==='Enter')${onEnter}" />
            ${help ? `<div class="fr-input-help" id="${id}-help">${help}</div>` : ''}
          </div>`;
  }

  /* Names the slip when the typed answer shows one. */
  function slip(value, accept, type, tolerance) {
    const list = (Array.isArray(accept) ? accept : [accept]).filter(a => typeof a === 'number' || typeof a === 'string');
    if (!list.length) return '';
    const numbers = list.map(a => (typeof a === 'number' ? a : parseNumericAnswer(a))).filter(n => n !== null && Number.isFinite(n));
    const typed = parseNumericAnswer(value);
    if (numbers.length) {
      if (typed === null) return numbers.length === list.length ? 'This answer is one number, such as 12, -3, or 3/4.' : '';
      const core = root.LessonRunner && root.LessonRunner.core;
      return core && typeof core.diagnoseNumber === 'function' ? core.diagnoseNumber(typed, numbers, tolerance) : '';
    }
    if (checkAnswer(`${value}+C`, list, type, tolerance)) return 'The antiderivative matches. Add the constant C.';
    if (checkAnswer(`-(${value})`, list, type, tolerance)) return 'The size matches. Look again at the sign.';
    return '';
  }

  /* Tells the stage, when there is one, what just happened to a card. */
  function report(cardId, result) {
    if (root.PracticeStage) root.PracticeStage.report(cardId, result);
  }

  /* ============================================================
     FREE-RESPONSE PROBLEMS
     User types their answer, checked against accepted values
     ============================================================ */
  function renderFreeResponse(problems, moduleId, topicId) {
    let html = `
      <div class="phase-section">
        <div class="phase-label practice">Short answer</div>
        <h3>Solve it yourself</h3>
        <p class="phase-subtitle">Work it out, then type the result.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => { html += typedCard(prob, idx, moduleId, topicId); });

    html += '</div></div>';
    return html;
  }

  function typedCard(prob, idx, moduleId, topicId) {
    const frId = `fr-${topicId}-${idx}`;
    drawNumbers(prob, moduleId, topicId);
    markCardShown(frId);
    const place = `'${frId}',${idx},'${topicId}','${moduleId}'`;
    const call = `ProblemEngine.checkFreeResponse(${place})`;
    const strategy = strategyBlock(frId, moduleId, topicId, prob, 'freeResponse', idx);
    const hint = hintBlock(frId, prob.hint, `ProblemEngine.showFRHint('${frId}')`);
    const way = wayBlock(frId, prob, `ProblemEngine.ui.showWay(${place},'freeResponse')`, 'freeResponse');
    return `${cardOpen(frId, 'free-response-card', { field: 'freeResponse', index: idx, moduleId, topicId, difficulty: prob.difficulty, label: `Problem ${idx + 1}` })}
          <div class="exercise-question">${prob.question}</div>
          ${prob.setup ? `<div class="problem-setup">${prob.setup}</div>` : ''}
          ${answerField({ id: frId, prob, onEnter: call })}
          ${confidence(frId)}
          ${actions(checkButton(call), strategy.button, hint.button, way.button, solveButton(`ProblemEngine.revealFRAnswer(${place})`))}
          ${strategy.body}
          ${hint.body}
          ${way.body}
          ${feedback(`${frId}-correct`, 'right', 'Correct', `<div>${prob.explanation || 'Your answer matches.'}</div>`)}
          ${feedback(`${frId}-incorrect`, 'retry', 'Not yet', `<div id="${frId}-incorrect-text"></div>`)}
          ${solutionPanel(frId)}
        </div>
      `;
  }

  function checkFreeResponse(frId, probIdx, topicId, moduleId) {
    const input = byId(`${frId}-input`);
    if (!input || input.disabled) return;
    const userAnswer = input.value.trim();
    if (!userAnswer) return;

    const prob = findFreeResponseProblem(topicId, probIdx, moduleId);
    if (!prob) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    // Pressing Check again on the same rejected answer is not a new attempt.
    if (input.dataset.lastAttempt === userAnswer) { report(frId, { correct: false, repeat: true, retry: true, target: input }); return; }
    input.dataset.lastAttempt = userAnswer;

    const isCorrect = checkAnswer(userAnswer, prob.accept, prob.type, prob.tolerance);
    const conf = consumeConfidence(frId);
    const hintUsed = hintUsedSet.has(frId);
    const isRecovery = recordReviewAttempt(moduleId, topicId, 'freeResponse', probIdx, isCorrect, conf);
    recordTelemetry({
      moduleId, topicId, field: 'freeResponse', index: probIdx,
      difficulty: prob.difficulty || 'medium', correct: isCorrect,
      latencyMs: getLatencyMs(frId), hintUsed, conf, abandoned: false
    });

    if (isCorrect) {
      input.classList.add('correct');
      input.classList.remove('incorrect');
      input.disabled = true;
      byId(`${frId}-correct`).classList.add('show');
      byId(`${frId}-incorrect`).classList.remove('show');
      const result = GameState.recordCorrectAnswer(prob.difficulty, 'freeResponse', topicId, moduleId);
      GameState.showXPGain(result.xpGained);
      evaluateCorrectBonus({
        moduleId, topicId, field: 'freeResponse',
        difficulty: prob.difficulty, hintUsed, isRecovery
      });
      report(frId, { correct: true, final: true, xp: result.xpGained, target: input, say: prob.explanation });
    } else {
      // The typed answer stays in the field, so one sign can be fixed without retyping.
      const count = miss(frId);
      const words = typical(prob, userAnswer) || slip(userAnswer, prob.accept, prob.type, prob.tolerance) || (count === 1 && prob.wrongHint) || '';
      input.classList.add('incorrect');
      GameState.recordWrongAnswer();
      if (count >= TRIES) { revealFRAnswer(frId, probIdx, topicId, moduleId, words); return; }
      const next = afterMiss(frId, prob, words, count);
      byId(`${frId}-incorrect`).classList.add('show');
      fill(`${frId}-incorrect-text`, next.say);
      report(frId, { ...next, target: input });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function checkAnswer(userAnswer, accept, type, tolerance = 0) {
    if (accept === undefined || accept === null || userAnswer === undefined || userAnswer === null) return false;
    const cleaned = String(userAnswer).replace(/\s+/g, '').toLowerCase();
    if (!cleaned) return false;

    // Accept can be: string, number, array of acceptable answers, or regex
    if (Array.isArray(accept)) {
      return accept.some(a => matchSingle(cleaned, a, type, tolerance, userAnswer));
    }
    return matchSingle(cleaned, accept, type, tolerance, userAnswer);
  }

  function parseNumericAnswer(value) {
    // Space around a slash is harmless; space within a numeral is not.
    if (/[\d.]\s+[\d.]/.test(String(value))) return null;
    let text = String(value).trim().replace(/\s+/g, '').toLowerCase().replace(/\u2212/g, '-');
    // Accept the notation used in the lessons without evaluating expressions.
    if (text.startsWith('$') && text.endsWith('$')) text = text.slice(1, -1);
    if (text.startsWith('\\(') && text.endsWith('\\)')) text = text.slice(2, -2);
    const latexFraction = text.match(/^([+-]?)\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}$/);
    if (latexFraction) text = `${latexFraction[1]}${latexFraction[2]}/${latexFraction[3]}`;
    if (text.startsWith('(') && text.endsWith(')') && !text.slice(1, -1).includes('(')) text = text.slice(1, -1);

    const numericToken = /^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/;
    const parts = text.split('/');
    if (parts.length > 2 || !parts.every(part => numericToken.test(part))) return null;
    const values = parts.map(part => Number(part.replace(/,/g, '')));
    if (!values.every(Number.isFinite) || values[1] === 0) return null;
    const result = parts.length === 2 ? values[0] / values[1] : values[0];
    return Number.isFinite(result) ? result : null;
  }

  /* "sinx" and "2, 3" may leave out their brackets. "1/x+1" may not stand for "1/(x+1)". */
  function sameWithoutBrackets(cleaned, acceptStr, rawAnswer, accepted) {
    if (cleaned.replace(/[()]/g, '') !== acceptStr.replace(/[()]/g, '')) return false;
    if (typeof ExpressionCheck === 'undefined') return true;
    const [typed, wanted] = [ExpressionCheck.normal(String(rawAnswer)), ExpressionCheck.normal(String(accepted))];
    return typed === null || wanted === null || typed === wanted;
  }

  function matchSingle(cleaned, accepted, type, tolerance, rawAnswer) {
    if (accepted instanceof RegExp) {
      // A global expression should not alternate outcomes across retries.
      accepted.lastIndex = 0;
      return accepted.test(cleaned);
    }
    const acceptedNumber = typeof accepted === 'number' ? accepted : parseNumericAnswer(accepted);
    if (acceptedNumber !== null && Number.isFinite(acceptedNumber)) {
      const number = parseNumericAnswer(rawAnswer);
      if (number === null) return false;
      const allowedError = Number.isFinite(tolerance) && tolerance >= 0 ? tolerance : 0;
      const roundoff = Number.EPSILON * 4 * Math.max(Math.abs(number), Math.abs(acceptedNumber));
      return Math.abs(number - acceptedNumber) <= allowedError + roundoff;
    }
    if (typeof accepted === 'number') return false;
    /* Capitals rarely matter, but F is the antiderivative of f. */
    if (/(?:^|[^A-Za-z])[FG]\(/.test(accepted) && !/(?:^|[^A-Za-z])[FG]\(/.test(String(rawAnswer))) return false;
    const acceptStr = String(accepted).replace(/\s+/g, '').toLowerCase();
    return cleaned === acceptStr
      || sameWithoutBrackets(cleaned, acceptStr, rawAnswer, accepted)
      || cleaned.replace(/\*/g, '') === acceptStr.replace(/\*/g, '')
      || (type !== 'exact' && typeof ExpressionCheck !== 'undefined' && ExpressionCheck.same(String(rawAnswer), String(accepted)));
  }

  function findFreeResponseProblem(topicId, probIdx, moduleId) {
    return findTopicProblem(topicId, 'freeResponse', probIdx, moduleId);
  }

  /* The first accepted form, set as math when it is written as TeX. */
  function acceptedText(accept) {
    const first = (Array.isArray(accept) ? accept : [accept]).find(a => typeof a === 'number' || typeof a === 'string');
    if (first === undefined) return '';
    return /\\/.test(String(first)) ? `$${first}$` : escAttr(first);
  }

  /* Opens the solution of a typed problem. `words` name the mistake that led here. */
  function revealFRAnswer(frId, probIdx, topicId, moduleId, words = '') {
    const prob = findFreeResponseProblem(topicId, probIdx, moduleId);
    const card = byId(frId);
    const input = byId(`${frId}-input`);
    if (!prob || !card || card.dataset.answered === 'true' || (input && input.classList.contains('correct'))) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    card.dataset.answered = 'true';
    needHelp(frId, { moduleId, topicId, field: 'freeResponse', index: probIdx, difficulty: prob.difficulty }, true);
    if (input) { input.disabled = true; input.classList.remove('incorrect'); }
    openSolution(frId, `${words ? `<p>${words}</p>` : ''}${prob.solution || `<p>The answer is <strong>${acceptedText(prob.accept)}</strong>.</p>${prob.explanation ? `<p>${prob.explanation}</p>` : ''}`}
      ${prob.rule ? `<button type="button" class="btn pr-more" onclick="ProblemEngine.tryAnother('${frId}',${probIdx},'${topicId}','${moduleId}')">${ICONS.retry}<span>Try one like it</span></button>` : ''}`);
  }

  /* The same problem with new numbers, in the same place on the page. */
  function tryAnother(frId, probIdx, topicId, moduleId) {
    const prob = findFreeResponseProblem(topicId, probIdx, moduleId);
    const card = byId(frId);
    if (!prob || !prob.rule || !card) return;
    const fresh = document.createElement('div');
    fresh.innerHTML = typedCard(prob, probIdx, moduleId, topicId);
    if (root.LessonNarration) root.LessonNarration.endHelp();
    fill(card, fresh.firstElementChild.innerHTML);
    delete card.dataset.answered;
    hintUsedSet.delete(frId);
    viewStartMap.set(frId, Date.now());
    report(frId, { fresh: true });
    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function showFRHint(frId) { toggleHint(frId); }

  /* ============================================================
     STEP-BY-STEP BUILDER
     User constructs solution by selecting correct steps in order
     ============================================================ */
  const STEP_START = 'Choose the step that comes first.';

  function renderStepBuilder(problems, moduleId, topicId) {
    problems = normalizeNestedProblems(problems, 'steps');
    let html = `
      <div class="phase-section">
        <div class="phase-label challenge">Step builder</div>
        <h3>Build the solution</h3>
        <p class="phase-subtitle">Choose the steps in an order where each one follows from the last.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => {
      const sbId = `sb-${topicId}-${idx}`;
      markCardShown(sbId);
      // Reset state: the DOM is rebuilt on every render with the same id,
      // so stale expectedNext would otherwise reject the correct first step.
      stepBuilderState[sbId] = { selected: [], expectedNext: 0, topicId, moduleId };
      const steps = (prob.steps || []).filter(step => step && step.content);

      // Shuffle the steps for display
      const shuffled = steps.map((s, i) => ({ ...s, originalIndex: i }));
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      const strategy = strategyBlock(sbId, moduleId, topicId, prob, 'stepBuilder', idx);
      const hint = hintBlock(sbId, prob.hint, `ProblemEngine.togglePEHint('${sbId}')`);
      html += `${cardOpen(sbId, 'step-builder-card', { field: 'stepBuilder', index: idx, moduleId, topicId, difficulty: prob.difficulty, label: `Construction ${idx + 1}` })}
          <div class="exercise-question">${prob.question}</div>
          <div class="step-builder-workspace">
            <div class="sb-selected-steps" id="${sbId}-selected"><p class="sb-placeholder">${STEP_START}</p></div>
            ${feedback(`${sbId}-incorrect`, 'retry', 'Not yet', `<div id="${sbId}-incorrect-text">That step does not come next.</div>`)}
            <div class="sb-available-steps" id="${sbId}-available" role="group" aria-label="Steps to place">
              ${shuffled.map((step, place) => `
              <button type="button" class="sb-step-btn" data-step-idx="${step.originalIndex}"
                      onclick="ProblemEngine.selectStep('${sbId}', this, ${step.originalIndex}, ${steps.length}, '${topicId}', ${idx}, '${moduleId}')">
                <span class="pr-key" aria-hidden="true">${place + 1}</span><span class="sb-step-text">${step.content}</span>
              </button>`).join('')}
            </div>
          </div>
          ${actions(`<button type="button" class="btn btn-ghost sb-reset-btn" onclick="ProblemEngine.resetStepBuilder('${sbId}', '${topicId}', ${idx}, '${moduleId}')">${ICONS.retry}<span>Start over</span></button>`,
            strategy.button, hint.button,
            solveButton(`ProblemEngine.giveStep('${sbId}', ${steps.length}, '${topicId}', ${idx}, '${moduleId}')`, 'Show the next step', 'Next step'))}
          ${strategy.body}
          ${hint.body}
          ${feedback(`${sbId}-correct`, 'right', 'In order', `<div>${prob.explanation || 'Each step follows from the one before it.'}</div>`)}
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  }

  const stepBuilderState = {};

  function selectStep(sbId, btn, stepIdx, totalSteps, topicId, probIdx, moduleId) {
    const previous = stepBuilderState[sbId];
    const mod = findTopicModule(topicId, moduleId || previous?.moduleId);
    if (!mod || (previous?.moduleId && previous.moduleId !== mod.id) || (previous?.topicId && previous.topicId !== topicId)) return;
    moduleId = mod.id;
    if (!previous) stepBuilderState[sbId] = { selected: [], expectedNext: 0, topicId, moduleId };
    const sbs = stepBuilderState[sbId];

    if (stepIdx === sbs.expectedNext) {
      placeStep(sbId, btn, totalSteps, topicId, probIdx, moduleId);
    } else {
      const place = sbs.selected.length;
      const count = miss(`${sbId}:${place}`);
      btn.classList.add('wrong-step');
      setTimeout(() => btn.classList.remove('wrong-step'), 800);
      recordTelemetry({
        moduleId, topicId, field: 'stepBuilder', index: probIdx,
        difficulty: 'medium', correct: false,
        latencyMs: getLatencyMs(sbId), hintUsed: hintUsedSet.has(sbId), conf: null, abandoned: false
      });
      GameState.recordWrongAnswer();
      if (count >= TRIES) { giveStep(sbId, totalSteps, topicId, probIdx, moduleId); return; }
      const message = place
        ? `That step does not follow from step ${place} yet. Look for the one that uses its result directly.`
        : 'That step relies on work that is not on the page yet. Start from what the problem gives you.';
      byId(`${sbId}-incorrect`).classList.add('show');
      fill(`${sbId}-incorrect-text`, message);
      report(sbId, { correct: false, target: btn, say: message, voice: { label: 'Hear a hint', parts: [{ html: message }] } });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  /* Moves the step that comes next into the solution. A solution with a given step earns nothing. */
  function placeStep(sbId, btn, totalSteps, topicId, probIdx, moduleId, given = false) {
    const sbs = stepBuilderState[sbId];
    sbs.selected.push(sbs.expectedNext);
    sbs.expectedNext++;
    btn.classList.add('used');
    btn.disabled = true;

    const selectedArea = byId(`${sbId}-selected`);
    const placeholder = selectedArea.querySelector('.sb-placeholder');
    if (placeholder) placeholder.remove();

    const text = btn.querySelector && btn.querySelector('.sb-step-text');
    const stepEl = document.createElement('div');
    stepEl.className = `sb-placed-step${given ? ' given' : ''}`;
    stepEl.innerHTML = `<span class="sb-step-num">${sbs.selected.length}</span><span class="sb-step-text">${text ? text.innerHTML : btn.innerHTML}</span>`;
    if (text && stepEl.dataset) stepEl.dataset.mathRendered = 'true';
    selectedArea.appendChild(stepEl);
    byId(`${sbId}-incorrect`).classList.remove('show');

    if (sbs.selected.length < totalSteps) {
      report(sbId, { step: true, shown: given, peek: true, target: stepEl, say: `Step ${sbs.selected.length} ${given ? 'is in place now' : 'placed'}. ${totalSteps - sbs.selected.length} to go.` });
      return;
    }
    const correctEl = byId(`${sbId}-correct`);
    correctEl.classList.add('show');
    if (given) appendLinksOnce(correctEl.querySelector ? correctEl.querySelector('.pr-say') || correctEl : correctEl, moduleId, topicId, { card: 'derive' });
    const card = byId(sbId);
    if (card) card.dataset.solved = 'true';
    report(sbId, { correct: true, final: true, shown: given, peek: true, target: given ? null : stepEl, xp: finished(sbId, () => {
      recordTelemetry({
        moduleId, topicId, field: 'stepBuilder', index: probIdx,
        difficulty: 'medium', correct: true,
        latencyMs: getLatencyMs(sbId), hintUsed: hintUsedSet.has(sbId), conf: null, abandoned: false
      });
      const result = GameState.recordCorrectAnswer('medium', 'stepByStep', topicId, moduleId);
      evaluateCorrectBonus({ moduleId, topicId, field: 'stepBuilder', difficulty: 'medium', hintUsed: hintUsedSet.has(sbId), isRecovery: false });
      return result;
    }) });
  }

  /* Credit for a card whose parts the learner solved without the solution. Returns the experience points. */
  function finished(cardId, credit) {
    if (helped.has(cardId)) return 0;
    const { xpGained } = credit();
    GameState.showXPGain(xpGained);
    return xpGained;
  }

  function giveStep(sbId, totalSteps, topicId, probIdx, moduleId) {
    const sbs = stepBuilderState[sbId];
    const mod = findTopicModule(topicId, moduleId || sbs?.moduleId);
    const btn = sbs && mod && [...byId(`${sbId}-available`).querySelectorAll('.sb-step-btn')].find(el => Number(el.dataset.stepIdx) === sbs.expectedNext);
    if (!btn) return;
    needHelp(sbId, { moduleId: mod.id, topicId, field: 'stepBuilder', index: probIdx });
    placeStep(sbId, btn, totalSteps, topicId, probIdx, mod.id, true);
    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function resetStepBuilder(sbId, topicId, probIdx, moduleId) {
    const previous = stepBuilderState[sbId];
    const mod = findTopicModule(topicId, moduleId || previous?.moduleId);
    if (!mod || (previous?.moduleId && previous.moduleId !== mod.id) || (previous?.topicId && previous.topicId !== topicId)) return;
    stepBuilderState[sbId] = { selected: [], expectedNext: 0, topicId, moduleId: mod.id };
    const selectedArea = byId(`${sbId}-selected`);
    if (selectedArea) {
      selectedArea.innerHTML = `<p class="sb-placeholder">${STEP_START}</p>`;
    }
    const availArea = byId(`${sbId}-available`);
    if (availArea) {
      availArea.querySelectorAll('.sb-step-btn').forEach(btn => {
        btn.classList.remove('used', 'wrong-step');
        btn.disabled = false;
      });
    }
    byId(`${sbId}-correct`)?.classList.remove('show');
    byId(`${sbId}-incorrect`)?.classList.remove('show');
    report(sbId, { step: true });
  }

  /* ============================================================
     MATCHING PROBLEMS
     Choose an item on one side, then its partner on the other
     ============================================================ */
  function renderMatching(problems, moduleId, topicId) {
    let html = `
      <div class="phase-section">
        <div class="phase-label practice">Matching</div>
        <h3>Match the pairs</h3>
        <p class="phase-subtitle">Choose an item on the left, then its partner on the right.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => {
      const mId = `match-${topicId}-${idx}`;
      markCardShown(mId);
      // Reset state on every render so a re-opened topic can be matched again.
      matchState[mId] = { selected: null, matched: 0, topicId, moduleId, probIdx: idx };
      const shuffledRight = [...prob.pairs.map((p, i) => ({ ...p, idx: i }))];
      for (let i = shuffledRight.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledRight[i], shuffledRight[j]] = [shuffledRight[j], shuffledRight[i]];
      }
      const item = (side, pairIdx, text) => `
              <button type="button" class="match-item match-${side}-item" data-match-id="${mId}" data-pair-idx="${pairIdx}" data-side="${side}" aria-pressed="false"
                      onclick="ProblemEngine.matchSelect(this, '${mId}', ${prob.pairs.length}, '${topicId}', '${moduleId}')"><span class="match-text">${text}</span></button>`;
      const strategy = strategyBlock(mId, moduleId, topicId, prob, 'matching', idx);
      const hint = hintBlock(mId, prob.hint, `ProblemEngine.togglePEHint('${mId}')`);

      html += `${cardOpen(mId, 'matching-card', { field: 'matching', index: idx, moduleId, topicId, difficulty: prob.difficulty, label: `Match set ${idx + 1}` })}
          <div class="exercise-question">${prob.instruction || 'Match each item on the left with its partner on the right.'}</div>
          <div class="matching-grid">
            <div class="matching-column matching-left" role="group" aria-label="Left side">
              ${prob.pairs.map((pair, pIdx) => item('left', pIdx, pair.left ?? pair.term ?? pair.prompt ?? '')).join('')}
            </div>
            <div class="matching-column matching-right" role="group" aria-label="Right side">
              ${shuffledRight.map(pair => item('right', pair.idx, pair.right ?? pair.definition ?? pair.answer ?? '')).join('')}
            </div>
          </div>
          <div class="match-score" id="${mId}-score">0 / ${prob.pairs.length} matched</div>
          <div class="match-voice" id="${mId}-voice"></div>
          ${actions(strategy.button, hint.button, solveButton(`ProblemEngine.givePair('${mId}', ${prob.pairs.length}, '${topicId}', '${moduleId}')`, 'Show a pair', 'Show pair'))}
          ${strategy.body}
          ${hint.body}
          ${feedback(`${mId}-correct`, 'right', 'All matched', `<div>${prob.explanation || 'Every pair is in place.'}</div>`)}
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  }

  const matchState = {};

  function matchSelect(btn, mId, totalPairs, topicId, moduleId) {
    const previous = matchState[mId];
    const mod = findTopicModule(topicId, moduleId || previous?.moduleId);
    if (!mod || (previous?.moduleId && previous.moduleId !== mod.id) || (previous?.topicId && previous.topicId !== topicId)) return;
    moduleId = mod.id;
    if (!previous) matchState[mId] = { selected: null, matched: 0, topicId, moduleId };
    const ms = matchState[mId];

    if (btn.classList.contains('matched')) return;

    const side = btn.dataset.side;
    const pairIdx = parseInt(btn.dataset.pairIdx);

    if (!ms.selected) {
      // First selection
      ms.selected = { btn, side, pairIdx };
      holdItem(btn, true);
    } else if (ms.selected.side === side) {
      // Same side, switch selection
      holdItem(ms.selected.btn, false);
      ms.selected = { btn, side, pairIdx };
      holdItem(btn, true);
    } else if (ms.selected.pairIdx === pairIdx) {
      joinPair(mId, ms.selected.btn, btn, totalPairs, topicId, moduleId);
    } else {
      // Wrong match. Capture the first button before clearing selection,
      // otherwise the deferred cleanup cannot find it and its tint stays.
      const firstBtn = ms.selected.btn;
      holdItem(firstBtn, false);
      firstBtn.classList.add('match-wrong');
      btn.classList.add('match-wrong');
      ms.selected = null;
      setTimeout(() => {
        firstBtn.classList.remove('match-wrong');
        btn.classList.remove('match-wrong');
      }, 900);
      const rawIdx = Number.isInteger(ms.probIdx) ? ms.probIdx : Number(String(mId).split('-').pop());
      recordTelemetry({
        moduleId, topicId, field: 'matching', index: Number.isInteger(rawIdx) && rawIdx >= 0 ? rawIdx : null,
        difficulty: 'medium', correct: false,
        latencyMs: getLatencyMs(mId), hintUsed: hintUsedSet.has(mId), conf: null, abandoned: false
      });
      GameState.recordWrongAnswer();
      if (miss(`${mId}:${ms.matched}`) >= TRIES) { givePair(mId, totalPairs, topicId, moduleId, side === 'left' ? pairIdx : parseInt(firstBtn.dataset.pairIdx)); return; }
      const score = byId(`${mId}-score`);
      if (score) score.textContent = `Those two are not partners. ${ms.matched} / ${totalPairs} matched`;
      const voiceMsg = 'Those two are not partners. Try another pair.';
      offerVoice(byId(`${mId}-voice`), [{ html: voiceMsg }], { lesson: `${moduleId}::${topicId}`, label: 'Hear a hint' });
      report(mId, { correct: false, inline: true, target: btn, say: voiceMsg });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function holdItem(el, on) {
    el.classList[on ? 'add' : 'remove']('match-selected');
    if (el.setAttribute) el.setAttribute('aria-pressed', String(on));
  }

  function joinPair(mId, first, second, totalPairs, topicId, moduleId, given = false) {
    const ms = matchState[mId];
    ms.matched++;
    ms.selected = null;
    [first, second].forEach(el => {
      holdItem(el, false);
      el.classList.add('matched');
      if (typeof el.insertAdjacentHTML === 'function') el.insertAdjacentHTML('beforeend', `<span class="match-num"><span class="visually-hidden">Pair </span>${ms.matched}</span>`);
    });
    byId(`${mId}-score`).textContent = `${given ? `Pair ${ms.matched} is in place now. ` : ''}${ms.matched} / ${totalPairs} matched`;
    const voiceHost = byId(`${mId}-voice`);
    if (voiceHost) voiceHost.innerHTML = '';
    if (ms.matched < totalPairs) {
      report(mId, { step: true, shown: given, peek: true, target: second, say: `${given ? 'These two belong together.' : 'Matched.'} ${totalPairs - ms.matched} to go.` });
      return;
    }
    const correctEl = byId(`${mId}-correct`);
    correctEl.classList.add('show');
    if (given) appendLinksOnce(correctEl.querySelector ? correctEl.querySelector('.pr-say') || correctEl : correctEl, moduleId, topicId, { card: 'define' });
    const card = byId(mId);
    if (card) card.dataset.solved = 'true';
    report(mId, { correct: true, final: true, shown: given, peek: true, target: given ? null : second, xp: finished(mId, () => GameState.recordCorrectAnswer('medium', 'matching', topicId, moduleId)) });
  }

  /* Joins one pair for the learner: the one with the item in hand, or the first that is open. */
  function givePair(mId, totalPairs, topicId, moduleId, wanted) {
    const ms = matchState[mId];
    const card = byId(mId);
    if (!ms || !card) return;
    const open = side => [...card.querySelectorAll(`.match-${side}-item`)].filter(el => !el.classList.contains('matched'));
    const held = ms.selected ? ms.selected.pairIdx : wanted;
    const left = open('left').find(el => parseInt(el.dataset.pairIdx) === held) || open('left')[0];
    const right = left && open('right').find(el => el.dataset.pairIdx === left.dataset.pairIdx);
    if (!right) return;
    if (ms.selected) holdItem(ms.selected.btn, false);
    helped.add(mId);
    joinPair(mId, left, right, totalPairs, topicId, moduleId, true);
    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  /* ============================================================
     FILL-IN-THE-BLANK
     Math expressions with blanks to fill
     ============================================================ */
  function renderBlankLabel(index, inMath) {
    const label = `Blank ${index + 1}`;
    return inMath
      ? `\\boxed{\\text{${label}}}`
      : `<span class="fb-blank-token">${label}</span>`;
  }

  function renderFillBlankExpression(expression) {
    let html = '';
    let index = 0;

    while (index < expression.length) {
      const start = expression.indexOf('$', index);
      if (start < 0) {
        html += replaceBlankMarkers(expression.slice(index), false);
        break;
      }

      html += replaceBlankMarkers(expression.slice(index, start), false);
      const isDisplay = expression[start + 1] === '$';
      const delimiter = isDisplay ? '$$' : '$';
      const contentStart = start + delimiter.length;
      const end = expression.indexOf(delimiter, contentStart);

      if (end < 0) {
        html += replaceBlankMarkers(expression.slice(start), false);
        break;
      }

      const tex = replaceBlankMarkers(expression.slice(contentStart, end), true);
      html += `${delimiter}${tex}${delimiter}`;
      index = end + delimiter.length;
    }

    return html;
  }

  function replaceBlankMarkers(text, inMath) {
    return text.replace(/\{\{(\d+)\}\}/g, (_, rawIndex) => renderBlankLabel(Number(rawIndex), inMath));
  }

  function renderFillBlanks(problems, moduleId, topicId) {
    let html = `
      <div class="phase-section">
        <div class="phase-label practice">Fill the blanks</div>
        <h3>Complete the expression</h3>
        <p class="phase-subtitle">Supply the missing parts.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => {
      const fbId = `fb-${topicId}-${idx}`;
      markCardShown(fbId);
      const call = `ProblemEngine.checkFillBlanks('${fbId}',${idx},'${topicId}','${moduleId}')`;
      const strategy = strategyBlock(fbId, moduleId, topicId, prob, 'fillBlanks', idx);
      const hint = hintBlock(fbId, prob.hint, `ProblemEngine.showFRHint('${fbId}')`);
      const way = wayBlock(fbId, prob, `ProblemEngine.ui.showWay('${fbId}',${idx},'${topicId}','${moduleId}','fillBlanks')`, 'fillBlanks');
      const help = prob.blanks.map(inputHelp).find(Boolean) || '';
      const inputsHtml = prob.blanks.map((blank, bIdx) => `
        <label class="fb-input-group" for="${fbId}-blank-${bIdx}">
          <span>Blank ${bIdx + 1}</span>
          <input type="text" class="fb-input" id="${fbId}-blank-${bIdx}" size="${blank.size || 6}" ${inputTraits}
                 data-fb-id="${fbId}" data-blank-idx="${bIdx}" />
        </label>
      `).join('');

      html += `${cardOpen(fbId, 'fill-blank-card', { field: 'fillBlanks', index: idx, moduleId, topicId, difficulty: prob.difficulty, label: `Fill ${idx + 1}` })}
          <div class="exercise-question">${prob.context || 'Fill in what is missing.'}</div>
          <div class="fb-expression">${renderFillBlankExpression(prob.expression)}</div>
          <div class="fb-input-list">${inputsHtml}</div>
          ${help ? `<div class="fr-input-help">${help}</div>` : ''}
          ${actions(checkButton(call), strategy.button, hint.button, way.button, solveButton(`ProblemEngine.revealBlanks('${fbId}',${idx},'${topicId}','${moduleId}')`))}
          ${strategy.body}
          ${hint.body}
          ${way.body}
          ${feedback(`${fbId}-correct`, 'right', 'Correct', `<div>${prob.explanation || 'Every blank is right.'}</div>`)}
          ${feedback(`${fbId}-incorrect`, 'retry', 'Not yet', `<div id="${fbId}-incorrect-text"></div>`)}
          ${solutionPanel(fbId)}
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  }

  function checkFillBlanks(fbId, probIdx, topicId, moduleId) {
    const prob = findFillBlankProblem(topicId, probIdx, moduleId);
    if (!prob) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    const card = byId(fbId);
    if (!card || card.dataset.solved === 'true') return;

    const inputs = prob.blanks.map((_, bIdx) => byId(`${fbId}-blank-${bIdx}`));
    // An empty blank is unfinished work, so it is not scored as a mistake.
    const empty = inputs.find(input => input && !input.value.trim());
    if (empty) { empty.focus(); return; }
    const attempt = inputs.map(input => (input ? input.value.trim() : '')).join('\u0001');
    if (card.dataset.lastAttempt === attempt) { report(fbId, { correct: false, repeat: true, retry: true, target: inputs.find(input => input && input.classList.contains('incorrect')) }); return; }
    card.dataset.lastAttempt = attempt;

    let allCorrect = true;
    const wrong = [];
    prob.blanks.forEach((blank, bIdx) => {
      const input = inputs[bIdx];
      if (!input) { allCorrect = false; return; }
      const correct = checkAnswer(input.value.trim(), blank.accept, blank.type, blank.tolerance);
      if (correct) {
        input.classList.add('correct');
        input.classList.remove('incorrect');
      } else {
        input.classList.add('incorrect');
        input.classList.remove('correct');
        allCorrect = false;
        wrong.push(bIdx);
      }
    });

    const hintUsed = hintUsedSet.has(fbId);
    const conf = consumeConfidence(fbId);
    recordTelemetry({
      moduleId, topicId, field: 'fillBlanks', index: probIdx,
      difficulty: prob.difficulty || 'medium', correct: allCorrect,
      latencyMs: getLatencyMs(fbId), hintUsed, conf, abandoned: false
    });

    if (allCorrect) {
      card.dataset.solved = 'true';
      inputs.forEach(input => { input.disabled = true; });
      byId(`${fbId}-correct`).classList.add('show');
      byId(`${fbId}-incorrect`).classList.remove('show');
      const result = GameState.recordCorrectAnswer(prob.difficulty, 'freeResponse', topicId, moduleId);
      GameState.showXPGain(result.xpGained);
      evaluateCorrectBonus({
        moduleId, topicId, field: 'fillBlanks',
        difficulty: prob.difficulty, hintUsed, isRecovery: false
      });
      report(fbId, { correct: true, final: true, xp: result.xpGained, target: inputs[inputs.length - 1], say: prob.explanation });
    } else {
      const count = miss(fbId);
      GameState.recordWrongAnswer();
      if (count >= TRIES) { revealBlanks(fbId, probIdx, topicId, moduleId); return; }
      const names = wrong.map(i => `Blank ${i + 1}`);
      const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} need` : `${names[0] || 'One blank'} needs`;
      const first = wrong.length === 1 ? prob.blanks[wrong[0]] : null;
      const detail = first ? slip(inputs[wrong[0]].value.trim(), first.accept, first.type, first.tolerance) : '';
      const many = prob.blanks.length > 1;
      const words = [many ? `${list} another look.` : '', detail || (many && wrong.length < prob.blanks.length ? 'The others are right.' : '')].filter(Boolean).join(' ');
      /* The explanation covers every blank, so its first steps end before the first answer. */
      const whole = { hint: prob.hint, explanation: prob.explanation, accept: prob.blanks.flatMap(blank => blank.accept), tolerance: Math.max(0, ...prob.blanks.map(blank => blank.tolerance || 0)) };
      const next = afterMiss(fbId, whole, words, count);
      byId(`${fbId}-incorrect`).classList.add('show');
      byId(`${fbId}-correct`).classList.remove('show');
      fill(`${fbId}-incorrect-text`, next.say);
      report(fbId, { ...next, target: inputs[wrong[0]] });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function revealBlanks(fbId, probIdx, topicId, moduleId) {
    const prob = findFillBlankProblem(topicId, probIdx, moduleId);
    const card = byId(fbId);
    if (!prob || !card || card.dataset.solved === 'true') return;
    needHelp(fbId, { moduleId: findTopicModule(topicId, moduleId)?.id, topicId, field: 'fillBlanks', index: probIdx, difficulty: prob.difficulty });
    card.dataset.solved = 'true';
    prob.blanks.forEach((blank, i) => give(byId(`${fbId}-blank-${i}`), blank));
    const answers = prob.blanks.map(blank => `<strong>${acceptedText(blank.accept)}</strong>`);
    const line = answers.length === 1 ? `The answer is ${answers[0]}.` : `${answers.map((answer, i) => `Blank ${i + 1} is ${answer}.`).join(' ')}`;
    openSolution(fbId, `<p>${line}</p>${prob.explanation ? `<p>${prob.explanation}</p>` : ''}`);
  }

  function findFillBlankProblem(topicId, probIdx, moduleId) {
    return findTopicProblem(topicId, 'fillBlanks', probIdx, moduleId);
  }

  /* ============================================================
     MULTI-PART PROBLEMS
     Progressive problems where each part builds on the previous
     ============================================================ */
  function renderMultiPart(problems, moduleId, topicId) {
    problems = normalizeNestedProblems(problems, 'parts');
    let html = `
      <div class="phase-section">
        <div class="phase-label challenge">Multi-part</div>
        <h3>Problems in several parts</h3>
        <p class="phase-subtitle">Each part uses the one before it, so work through them in order.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => {
      const mpId = `mp-${topicId}-${idx}`;
      markCardShown(mpId);
      html += `${cardOpen(mpId, 'multi-part-card', { field: 'multiPart', index: idx, moduleId, topicId, difficulty: prob.difficulty || 'hard', label: `Problem ${idx + 1}` })}
          <div class="exercise-question">${prob.question}</div>
          <div class="mp-parts">
      `;

      prob.parts.forEach((part, pIdx) => {
        const partId = `${mpId}-part-${pIdx}`;
        const call = `ProblemEngine.checkMultiPart('${mpId}',${idx},${pIdx},'${topicId}','${moduleId}')`;
        const help = inputHelp(part);
        html += `
          <div class="mp-part ${pIdx === 0 ? 'active' : 'locked'}" id="${partId}" data-part-idx="${pIdx}">
            <div class="mp-part-header">
              <span class="mp-part-letter">${String.fromCharCode(97 + pIdx)}</span>
              <span class="mp-part-question">${part.question}</span>
            </div>
            <div class="mp-part-input">
              <input type="text" class="fr-input" id="${partId}-input" aria-label="Answer to part ${String.fromCharCode(97 + pIdx)}"
                     placeholder="${placeholderFor(part)}" ${inputTraits}
                     ${pIdx > 0 ? 'disabled' : ''}
                     onkeydown="if(event.key==='Enter')${call}" />
              <button type="button" class="btn btn-hue pr-check" onclick="${call}"
                      ${pIdx > 0 ? 'disabled' : ''}>Check</button>
            </div>
            ${help ? `<div class="fr-input-help">${help}</div>` : ''}
            <div class="mp-part-feedback" id="${partId}-feedback"></div>
          </div>
        `;
      });

      const strategy = strategyBlock(mpId, moduleId, topicId, prob, 'multiPart', idx);
      const hint = hintBlock(mpId, prob.hint, `ProblemEngine.togglePEHint('${mpId}')`);
      const way = wayBlock(mpId, prob, `ProblemEngine.ui.showWay('${mpId}',${idx},'${topicId}','${moduleId}','multiPart')`, 'multiPart');
      html += `
          </div>
          ${actions(strategy.button, hint.button, way.button, solveButton(`ProblemEngine.givePart('${mpId}',${idx},'${topicId}','${moduleId}')`, 'Show this part', 'Show part'))}
          ${strategy.body}
          ${hint.body}
          ${way.body}
          ${feedback(`${mpId}-complete`, 'right', 'All parts done', `<div>${prob.completionMessage || 'You carried the result through every part.'}</div>`)}
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  }

  function checkMultiPart(mpId, probIdx, partIdx, topicId, moduleId) {
    const prob = findMultiPartProblem(topicId, probIdx, moduleId);
    if (!prob || !prob.parts[partIdx]) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;

    const part = prob.parts[partIdx];
    const input = byId(`${mpId}-part-${partIdx}-input`);
    if (!input || input.disabled) return;

    const userAnswer = input.value.trim();
    if (!userAnswer) return;
    if (input.dataset.lastAttempt === userAnswer) { report(mpId, { correct: false, repeat: true, inline: true, target: input }); return; }
    input.dataset.lastAttempt = userAnswer;
    const isCorrect = checkAnswer(userAnswer, part.accept, part.type, part.tolerance);
    const feedbackEl = byId(`${mpId}-part-${partIdx}-feedback`);
    recordTelemetry({
      moduleId, topicId, field: 'multiPart', index: probIdx,
      difficulty: prob.difficulty || 'hard', correct: isCorrect,
      latencyMs: getLatencyMs(mpId), hintUsed: hintUsedSet.has(mpId), conf: null, abandoned: false
    });

    if (isCorrect) {
      input.classList.add('correct');
      input.classList.remove('incorrect');
      input.disabled = true;
      closePart(mpId, probIdx, partIdx, topicId, moduleId);
    } else {
      const count = miss(`${mpId}:${partIdx}`);
      input.classList.add('incorrect');
      GameState.recordWrongAnswer();
      if (count >= TRIES) { givePart(mpId, probIdx, topicId, moduleId); return; }
      const words = slip(userAnswer, part.accept, part.type, part.tolerance) || (count === 1 && part.wrongHint) || '';
      const way = count > 1 && root.ProblemHelp ? root.ProblemHelp.wayIn(part) : '';
      const message = [words, way && `It starts like this: ${way}`].filter(Boolean).join(' ') || 'One step is off. Check this part once more, or let the site show it.';
      if (feedbackEl) {
        fill(feedbackEl, `<span class="mp-incorrect"><strong>Not yet.</strong> ${message}</span>`);
        feedbackEl.classList.add('show');
        offerVoice(feedbackEl, [{ html: message }], { lesson: `${moduleId}::${topicId}`, label: way ? 'Hear the first steps' : 'Hear a hint' });
      }
      report(mpId, { correct: false, inline: true, target: input, say: message });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  /* Explains a finished part, then opens the next one or ends the problem. */
  function closePart(mpId, probIdx, partIdx, topicId, moduleId, given = false) {
    const prob = findMultiPartProblem(topicId, probIdx, moduleId);
    const part = prob.parts[partIdx];
    const input = byId(`${mpId}-part-${partIdx}-input`);
    const feedbackEl = byId(`${mpId}-part-${partIdx}-feedback`);
    if (feedbackEl) {
      fill(feedbackEl, given ? `<span class="mp-given"><strong>The answer is ${acceptedText(part.accept)}.</strong> ${part.explanation || ''}</span>` : `<span class="mp-correct"><strong>Correct.</strong> ${part.explanation || ''}</span>`);
      feedbackEl.classList.add('show');
    }
    const row = byId(`${mpId}-part-${partIdx}`);
    if (row) {
      row.classList.add('done');
      const own = row.querySelector('button');
      if (own) own.disabled = true;
    }

    const nextPart = byId(`${mpId}-part-${partIdx + 1}`);
    if (nextPart) {
      nextPart.classList.remove('locked');
      nextPart.classList.add('active');
      const nextInput = nextPart.querySelector('input');
      const nextBtn = nextPart.querySelector('button');
      if (nextInput) { nextInput.disabled = false; nextInput.focus({ preventScroll: true }); }
      if (nextBtn) nextBtn.disabled = false;
      const wayPanel = byId(`${mpId}-way`);
      if (wayPanel) wayPanel.classList.remove('show');
      const wayBtn = byId(mpId)?.querySelector?.('.pr-way-btn');
      if (wayBtn && wayBtn.removeAttribute) {
        wayBtn.removeAttribute('data-seen');
        wayBtn.setAttribute('aria-expanded', 'false');
      }
      report(mpId, { step: true, shown: given, peek: true, target: given ? null : input, next: nextPart, say: `${given ? 'This part is solved for you.' : 'Correct.'} ${part.explanation || ''}` });
      return;
    }
    const completeEl = byId(`${mpId}-complete`);
    completeEl.classList.add('show');
    if (given) appendLinksOnce(completeEl.querySelector ? completeEl.querySelector('.pr-say') || completeEl : completeEl, moduleId, topicId, { card: 'derive' });
    const card = byId(mpId);
    if (card) card.dataset.solved = 'true';
    report(mpId, { correct: true, final: true, shown: given, peek: true, target: given ? null : input, say: part.explanation, xp: finished(mpId, () => {
      const result = GameState.recordCorrectAnswer('hard', 'challenge', topicId, moduleId);
      evaluateCorrectBonus({ moduleId, topicId, field: 'multiPart', difficulty: prob.difficulty || 'hard', hintUsed: hintUsedSet.has(mpId), isRecovery: false });
      return result;
    }) });
  }

  /* Solves the open part for the learner. */
  function givePart(mpId, probIdx, topicId, moduleId) {
    const prob = findMultiPartProblem(topicId, probIdx, moduleId);
    const partIdx = prob ? prob.parts.findIndex((_, i) => { const input = byId(`${mpId}-part-${i}-input`); return input && !input.disabled; }) : -1;
    if (partIdx < 0) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    needHelp(mpId, { moduleId, topicId, field: 'multiPart', index: probIdx, difficulty: prob.difficulty || 'hard' });
    give(byId(`${mpId}-part-${partIdx}-input`), prob.parts[partIdx]);
    closePart(mpId, probIdx, partIdx, topicId, moduleId, true);
    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function findMultiPartProblem(topicId, probIdx, moduleId) {
    return findTopicProblem(topicId, 'multiPart', probIdx, moduleId);
  }

  /* ============================================================
     GENERIC PROBLEM LOOKUP
     ============================================================ */
  function findTopicModule(topicId, moduleId) {
    const matches = (window.MATH_MODULES || []).filter(mod =>
      (!moduleId || mod.id === moduleId) && (mod.topics || []).some(topic => topic.id === topicId));
    // Old callers may omit the module only when the topic is unambiguous.
    return matches.length === 1 ? matches[0] : null;
  }

  function findTopicProblem(topicId, key, probIdx, moduleId) {
    const mod = findTopicModule(topicId, moduleId);
    const topic = mod?.topics.find(t => t.id === topicId);
    return topic?.[key]?.[probIdx] || null;
  }

  /* ============================================================
     QUANTITATIVE COMPARISON
     Two quantities, four fixed answer choices
     ============================================================ */
  const QC_CHOICES = [
    'Quantity A is greater.',
    'Quantity B is greater.',
    'The two quantities are equal.',
    'The relationship cannot be determined from the information given.'
  ];

  const quantities = prob => `${prob.setup ? `<div class="qc-given">${prob.setup}</div>` : ''}
          <div class="qc-table">
            <div class="qc-quantity"><div class="qc-quantity-label">Quantity A</div><div class="qc-quantity-value">${prob.quantityA ?? ''}</div></div>
            <div class="qc-quantity"><div class="qc-quantity-label">Quantity B</div><div class="qc-quantity-value">${prob.quantityB ?? ''}</div></div>
          </div>`;

  function renderQuantComparison(problems, moduleId, topicId) {
    let html = `
      <div class="phase-section">
        <div class="phase-label practice">Quantitative comparison</div>
        <h3>Compare the quantities</h3>
        <p class="phase-subtitle">The same four choices appear every time, in the same order as on the test.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => {
      const qcId = `qc-${topicId}-${idx}`;
      markCardShown(qcId);
      const strategy = strategyBlock(qcId, moduleId, topicId, prob, 'quantComparison', idx);
      const hint = hintBlock(qcId, prob.hint, `ProblemEngine.togglePEHint('${qcId}')`);
      html += `${cardOpen(qcId, 'qc-card', { field: 'quantComparison', index: idx, moduleId, topicId, difficulty: prob.difficulty, label: `Comparison ${idx + 1}` })}
          ${quantities(prob)}
          <div class="exercise-options qc-options" role="group" aria-label="Answer choices">${optionButtons({
            texts: QC_CHOICES,
            attrs: i => `id="${qcId}-opt-${i}" onclick="ProblemEngine.selectQC('${qcId}',${i},${idx},'${topicId}','${moduleId}')"`
          })}
          </div>
          ${confidence(qcId)}
          ${actions(choiceCheck, strategy.button, hint.button, answerButton(`ProblemEngine.selectQC('${qcId}',-1,${idx},'${topicId}','${moduleId}')`))}
          ${strategy.body}
          ${hint.body}
          ${feedback(`${qcId}-correct`, 'right', 'Correct', `<div>${prob.explanation || 'That is the right relationship.'}</div>`)}
          ${feedback(`${qcId}-incorrect`, 'retry', 'Not yet', `<div id="${qcId}-incorrect-text"></div>`)}
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  }

  function selectQC(qcId, selectedIdx, probIdx, topicId, moduleId) {
    const prob = findTopicProblem(topicId, 'quantComparison', probIdx, moduleId);
    if (!prob) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    const card = byId(qcId);
    if (!card || card.dataset.answered === 'true') return;
    card.dataset.answered = 'true';

    const correctIdx = prob.correctIndex;
    const isCorrect = selectedIdx === correctIdx;
    const conf = consumeConfidence(qcId);
    const hintUsed = hintUsedSet.has(qcId);
    const isRecovery = recordReviewAttempt(moduleId, topicId, 'quantComparison', probIdx, isCorrect, conf);
    recordTelemetry({
      moduleId, topicId, field: 'quantComparison', index: probIdx,
      difficulty: prob.difficulty || 'medium', correct: isCorrect,
      latencyMs: getLatencyMs(qcId), hintUsed, conf, abandoned: false
    });
    settleOptions(i => byId(`${qcId}-opt-${i}`), QC_CHOICES.length, correctIdx, selectedIdx);

    if (isCorrect) {
      byId(`${qcId}-correct`).classList.add('show');
      const result = GameState.recordCorrectAnswer(prob.difficulty, 'quantComparison', topicId, moduleId);
      GameState.showXPGain(result.xpGained);
      evaluateCorrectBonus({
        moduleId, topicId, field: 'quantComparison',
        difficulty: prob.difficulty, hintUsed, isRecovery
      });
      report(qcId, { correct: true, final: true, xp: result.xpGained, target: byId(`${qcId}-opt-${selectedIdx}`), say: prob.explanation });
    } else {
      const perChoice = prob.wrongExplanations && prob.wrongExplanations[selectedIdx];
      fill(`${qcId}-incorrect-text`, `${perChoice ? `<p>${perChoice}</p>` : ''}
        <p><strong>Answer: ${letter(correctIdx)}.</strong> ${prob.explanation || ''}</p>${lessonLinks(moduleId, topicId)}`);
      byId(`${qcId}-incorrect`).classList.add('show');
      settleMiss(qcId, selectedIdx < 0);
      report(qcId, { correct: false, final: true, asked: selectedIdx < 0, target: byId(`${qcId}-opt-${selectedIdx}`), say: `${perChoice || ''} ${QC_CHOICES[correctIdx] || ''}` });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  /* ============================================================
     MULTI-SELECT (select all that apply)
     One or more options are correct; no partial credit
     ============================================================ */
  function renderMultiSelect(problems, moduleId, topicId) {
    let html = `
      <div class="phase-section">
        <div class="phase-label practice">Multi-select</div>
        <h3>Select all that apply</h3>
        <p class="phase-subtitle">One or more choices are correct. Credit needs every correct choice and nothing else.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => {
      const msId = `ms-${topicId}-${idx}`;
      markCardShown(msId);
      const strategy = strategyBlock(msId, moduleId, topicId, prob, 'multiSelect', idx);
      const hint = hintBlock(msId, prob.hint, `ProblemEngine.togglePEHint('${msId}')`);
      html += `${cardOpen(msId, 'ms-card', { field: 'multiSelect', index: idx, moduleId, topicId, difficulty: prob.difficulty, label: `Problem ${idx + 1}` })}
          <div class="exercise-question">${prob.question}</div>
          <div class="exercise-options ms-options" role="group" aria-label="Choose every correct answer">
            ${prob.options.map((opt, i) => `
              <button type="button" class="option-btn ms-option" id="${msId}-opt-${i}" data-index="${i}"
                      aria-pressed="false"
                      onclick="ProblemEngine.toggleMSOption('${msId}',${i})">
                <span class="option-letter">${letter(i)}</span>
                <span class="option-text">${opt}</span>
              </button>
            `).join('')}
          </div>
          ${actions(checkButton(`ProblemEngine.checkMultiSelect('${msId}',${idx},'${topicId}','${moduleId}')`), strategy.button, hint.button, answerButton(`ProblemEngine.checkMultiSelect('${msId}',${idx},'${topicId}','${moduleId}',true)`))}
          ${strategy.body}
          ${hint.body}
          ${feedback(`${msId}-correct`, 'right', 'Correct', `<div>${prob.explanation || 'You chose every correct answer and nothing else.'}</div>`)}
          ${feedback(`${msId}-incorrect`, 'retry', 'Not yet', `<div id="${msId}-incorrect-text"></div>`)}
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  }

  function toggleMSOption(msId, optIdx) {
    const card = byId(msId);
    if (!card || card.dataset.answered === 'true') return;
    const btn = byId(`${msId}-opt-${optIdx}`);
    if (!btn) return;
    const selected = btn.classList.toggle('ms-selected');
    btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    report(msId, { changed: true });
  }

  function checkMultiSelect(msId, probIdx, topicId, moduleId, asked = false) {
    const prob = findTopicProblem(topicId, 'multiSelect', probIdx, moduleId);
    if (!prob || !Array.isArray(prob.correctIndices)) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    const card = byId(msId);
    if (!card || card.dataset.answered === 'true') return;

    const selected = [];
    prob.options.forEach((_, i) => {
      const btn = byId(`${msId}-opt-${i}`);
      if (btn && btn.classList.contains('ms-selected')) selected.push(i);
    });
    if (selected.length === 0 && !asked) return; /* require at least one pick */

    card.dataset.answered = 'true';
    const correctSet = new Set(prob.correctIndices);
    const isCorrect = !asked && selected.length === correctSet.size && selected.every(i => correctSet.has(i));
    const hintUsed = hintUsedSet.has(msId);
    const conf = consumeConfidence(msId);
    recordTelemetry({
      moduleId, topicId, field: 'multiSelect', index: probIdx,
      difficulty: prob.difficulty || 'medium', correct: isCorrect,
      latencyMs: getLatencyMs(msId), hintUsed, conf, abandoned: false
    });

    prob.options.forEach((_, i) => {
      const btn = byId(`${msId}-opt-${i}`);
      if (!btn) return;
      btn.classList.add('disabled');
      const picked = btn.classList.contains('ms-selected');
      if (correctSet.has(i)) markOption(btn, picked ? 'right' : asked ? 'answer' : 'missed');
      else if (picked) markOption(btn, 'miss');
    });

    const target = byId(`${msId}-opt-${selected[selected.length - 1]}`);
    if (isCorrect) {
      byId(`${msId}-correct`).classList.add('show');
      const result = GameState.recordCorrectAnswer(prob.difficulty, 'multiSelect', topicId, moduleId);
      GameState.showXPGain(result.xpGained);
      evaluateCorrectBonus({
        moduleId, topicId, field: 'multiSelect',
        difficulty: prob.difficulty, hintUsed, isRecovery: false
      });
      report(msId, { correct: true, final: true, xp: result.xpGained, target, say: prob.explanation });
    } else {
      const extra = selected.filter(i => !correctSet.has(i)).length;
      const missing = prob.correctIndices.filter(i => !selected.includes(i)).length;
      const parts = [
        missing ? `${missing} correct ${missing === 1 ? 'choice was' : 'choices were'} left out` : '',
        extra ? `${extra} ${extra === 1 ? 'choice does' : 'choices do'} not belong` : ''
      ].filter(Boolean).join(', and ');
      const letters = prob.correctIndices.map(letter).join(', ');
      fill(`${msId}-incorrect-text`,
        `<p>${asked ? '' : `${parts}. `}<strong>Correct choices: ${letters}.</strong></p>
         <p>${prob.explanation || ''}</p>${lessonLinks(moduleId, topicId)}`);
      byId(`${msId}-incorrect`).classList.add('show');
      settleMiss(msId, asked);
      report(msId, { correct: false, final: true, asked, target, say: `${asked ? '' : `${parts}. `}Correct choices: ${letters}.` });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  /* Hint toggle for the choice cards */
  function togglePEHint(cardId) { toggleHint(cardId); }

  /* ============================================================
     FADED WORKED EXAMPLES (completion problems)
     Early steps are shown fully worked; later steps are blanks
     the learner must complete. This is the completion effect:
     scaffolding fades so working memory goes to schema building.
     ============================================================ */
  function renderFadedExamples(problems, moduleId, topicId) {
    let html = `
      <div class="phase-section">
        <div class="phase-label example">Complete the solution</div>
        <h3>Finish the worked example</h3>
        <p class="phase-subtitle">The first steps are done. Read them, then supply the rest.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => {
      const feId = `fe-${topicId}-${idx}`;
      markCardShown(feId);
      let blankCounter = 0;
      const stepsHtml = prob.steps.map((step, sIdx) => {
        if (step.given !== undefined) {
          return `
            <div class="fe-step fe-step-given">
              <span class="fe-step-num">${sIdx + 1}</span>
              <div class="fe-step-body">${step.given}</div>
            </div>
          `;
        }
        const b = blankCounter++;
        const help = inputHelp(step);
        return `
          <div class="fe-step fe-step-blank">
            <span class="fe-step-num">${sIdx + 1}</span>
            <div class="fe-step-body">
              <label class="fe-blank-prompt" for="${feId}-blank-${b}">${step.prompt}</label>
              <input type="text" class="fr-input fe-blank-input" id="${feId}-blank-${b}" data-blank="${b}"
                     placeholder="${placeholderFor(step, 'Your step')}" ${inputTraits}>
              ${help ? `<div class="fr-input-help">${help}</div>` : ''}
              <div class="fe-blank-result" id="${feId}-blank-${b}-result"></div>
            </div>
          </div>
        `;
      }).join('');

      const strategy = strategyBlock(feId, moduleId, topicId, prob, 'fadedExamples', idx);
      const hint = hintBlock(feId, prob.hint, `ProblemEngine.togglePEHint('${feId}')`);
      const way = wayBlock(feId, prob, `ProblemEngine.ui.showWay('${feId}',${idx},'${topicId}','${moduleId}','fadedExamples')`, 'fadedExamples');
      html += `${cardOpen(feId, 'faded-example-card', { field: 'fadedExamples', index: idx, moduleId, topicId, difficulty: prob.difficulty, label: `Example ${idx + 1}`, attrs: ` data-blanks="${blankCounter}"` })}
          <div class="exercise-question">${prob.problem}</div>
          <div class="fe-steps">${stepsHtml}</div>
          ${actions(checkButton(`ProblemEngine.checkFaded('${feId}',${idx},'${topicId}','${moduleId}')`, { label: 'Check my steps' }), strategy.button, hint.button, way.button, solveButton(`ProblemEngine.giveBlank('${feId}',${idx},'${topicId}','${moduleId}')`, 'Show this step', 'Show step'))}
          ${strategy.body}
          ${hint.body}
          ${way.body}
          ${feedback(`${feId}-correct`, 'right', 'Correct', `<div>${prob.completionMessage || 'Every step checks out. You rebuilt the method yourself.'}</div>`)}
          ${feedback(`${feId}-incorrect`, 'retry', 'Not yet', `<div id="${feId}-incorrect-text"></div>`)}
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  }

  function checkFaded(feId, probIdx, topicId, moduleId) {
    const prob = findTopicProblem(topicId, 'fadedExamples', probIdx, moduleId);
    if (!prob) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    const card = byId(feId);
    if (!card || card.dataset.solved === 'true') return;

    const blanks = prob.steps.filter(s => s.given === undefined);
    const attempt = blanks.map((_, b) => (byId(`${feId}-blank-${b}`)?.value || '').trim()).join('\u0001');
    if (card.dataset.lastAttempt === attempt) return;
    let allCorrect = true;
    let anyFilled = false;
    let anyWrong = false;
    let firstWrong = null;
    let firstWrongResult = null;
    let firstWrongVoice = '';
    let firstWrongHasWay = false;
    let firstEmpty = null;
    let stuck = -1;

    blanks.forEach((step, b) => {
      const input = byId(`${feId}-blank-${b}`);
      const result = byId(`${feId}-blank-${b}-result`);
      if (!input || !result) { allCorrect = false; anyWrong = true; return; }
      const val = input.value.trim();
      if (!val) { allCorrect = false; firstEmpty = firstEmpty || input; return; }
      anyFilled = true;
      const ok = checkAnswer(val, step.accept, step.type, step.tolerance);
      input.classList.toggle('correct', ok);
      input.classList.toggle('incorrect', !ok);
      if (!ok && input.dataset.lastAttempt !== val) { input.dataset.lastAttempt = val; if (miss(`${feId}:${b}`) >= TRIES && stuck < 0) stuck = b; }
      const way = !ok && misses.get(`${feId}:${b}`) > 1 && root.ProblemHelp ? root.ProblemHelp.wayIn(step) : '';
      const wrongMsg = `${slip(val, step.accept, step.type, step.tolerance) || step.wrongHint || 'Rework this step from the ones above it.'}${way ? ` It starts like this: ${way}` : ''}`;
      fill(result, ok
        ? `<span class="fe-ok">Correct.</span> ${step.explanation || ''}`
        : `<span class="fe-no">Not yet.</span> ${wrongMsg}`);
      result.classList.add('show');
      if (ok) input.disabled = true;
      else {
        allCorrect = false;
        anyWrong = true;
        if (!firstWrong) {
          firstWrong = input;
          firstWrongResult = result;
          firstWrongVoice = wrongMsg;
          firstWrongHasWay = !!way;
        }
      }
    });

    if (!anyFilled) return;
    card.dataset.lastAttempt = attempt;

    // Checking a step early is encouraged: right so far is progress, and the
    // example is scored once it is finished or a step goes wrong.
    if (!allCorrect && !anyWrong) {
      byId(`${feId}-incorrect`).classList.remove('show');
      if (firstEmpty) firstEmpty.focus({ preventScroll: true });
      report(feId, { step: true, target: firstEmpty, next: firstEmpty, say: 'Right so far. Fill in the next step.' });
      return;
    }

    const hintUsed = hintUsedSet.has(feId);
    const conf = consumeConfidence(feId);
    recordTelemetry({
      moduleId, topicId, field: 'fadedExamples', index: probIdx,
      difficulty: prob.difficulty || 'medium', correct: allCorrect,
      latencyMs: getLatencyMs(feId), hintUsed, conf, abandoned: false
    });

    if (allCorrect) finishFaded(feId, probIdx, topicId, moduleId);
    else {
      GameState.recordWrongAnswer();
      if (stuck >= 0) { giveBlank(feId, probIdx, topicId, moduleId, stuck); return; }
      const message = 'Change the marked step and check again. Each step uses the ones above it.';
      fill(`${feId}-incorrect-text`, message);
      byId(`${feId}-incorrect`).classList.add('show');
      if (firstWrongResult) offerVoice(firstWrongResult, [{ html: firstWrongVoice }], { lesson: `${moduleId}::${topicId}`, label: firstWrongHasWay ? 'Hear the first steps' : 'Hear a hint' });
      report(feId, { correct: false, inline: true, target: firstWrong, say: message });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  function finishFaded(feId, probIdx, topicId, moduleId, given = false) {
    const prob = findTopicProblem(topicId, 'fadedExamples', probIdx, moduleId);
    const last = prob.steps.filter(step => step.given === undefined).length - 1;
    byId(feId).dataset.solved = 'true';
    const correctEl = byId(`${feId}-correct`);
    correctEl.classList.add('show');
    if (given) appendLinksOnce(correctEl.querySelector ? correctEl.querySelector('.pr-say') || correctEl : correctEl, moduleId, topicId, { card: 'derive' });
    byId(`${feId}-incorrect`).classList.remove('show');
    report(feId, { correct: true, final: true, shown: given, peek: true, target: given ? null : byId(`${feId}-blank-${last}`), say: prob.completionMessage, xp: finished(feId, () => {
      const result = GameState.recordCorrectAnswer(prob.difficulty, 'completion', topicId, moduleId);
      evaluateCorrectBonus({ moduleId, topicId, field: 'fadedExamples', difficulty: prob.difficulty, hintUsed: hintUsedSet.has(feId), isRecovery: false });
      return result;
    }) });
  }

  /* Fills one step for the learner: the one that went wrong three times, or the first that is open. */
  function giveBlank(feId, probIdx, topicId, moduleId, wanted) {
    const prob = findTopicProblem(topicId, 'fadedExamples', probIdx, moduleId);
    const card = byId(feId);
    if (!prob || !card || card.dataset.solved === 'true') return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    const blanks = prob.steps.filter(step => step.given === undefined);
    const open = blanks.map((_, b) => b).filter(b => { const input = byId(`${feId}-blank-${b}`); return input && !input.disabled; });
    const b = open.includes(wanted) ? wanted : open[0];
    if (b === undefined) return;
    needHelp(feId, { moduleId, topicId, field: 'fadedExamples', index: probIdx, difficulty: prob.difficulty });
    give(byId(`${feId}-blank-${b}`), blanks[b]);
    const result = byId(`${feId}-blank-${b}-result`);
    fill(result, `<span class="fe-given">The answer is ${acceptedText(blanks[b].accept)}.</span> ${blanks[b].explanation || ''}`);
    result.classList.add('show');
    byId(`${feId}-incorrect`).classList.remove('show');
    if (open.length === 1) finishFaded(feId, probIdx, topicId, moduleId, true);
    else report(feId, { step: true, shown: true, peek: true, next: result, say: 'This step is filled in for you.' });
    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  /* ============================================================
     STRATEGY DISCRIMINATION
     Before solving, the learner names which method applies.
     Choosing the tool from competing options trains schema
     selection: the skill that separates transfer from drill.
     ============================================================ */
  const STRATEGY_ASK = 'Which method fits best?';

  function renderStrategySelect(problems, moduleId, topicId) {
    let html = `
      <div class="phase-section">
        <div class="phase-label model">Choose a method</div>
        <h3>Which method fits?</h3>
        <p class="phase-subtitle">Leave these unsolved. Decide which method you would use for each one.</p>
        <div class="phase-content">
    `;

    problems.forEach((prob, idx) => {
      const ssId = `ss-${topicId}-${idx}`;
      markCardShown(ssId);
      const strategy = strategyBlock(ssId, moduleId, topicId, prob, 'strategySelect', idx);
      const hint = hintBlock(ssId, prob.hint, `ProblemEngine.togglePEHint('${ssId}')`);
      html += `${cardOpen(ssId, 'strategy-card', { field: 'strategySelect', index: idx, moduleId, topicId, difficulty: prob.difficulty, label: `Scenario ${idx + 1}` })}
          <div class="exercise-question">${prob.scenario}</div>
          <div class="ss-question">${STRATEGY_ASK}</div>
          <div class="exercise-options ss-options" role="group" aria-label="Methods">${optionButtons({
            texts: prob.options, order: drawOptions(prob, moduleId, topicId),
            attrs: i => `id="${ssId}-opt-${i}" onclick="ProblemEngine.selectStrategy('${ssId}',${i},${idx},'${topicId}','${moduleId}')"`
          })}
          </div>
          ${confidence(ssId)}
          ${actions(choiceCheck, strategy.button, hint.button, answerButton(`ProblemEngine.selectStrategy('${ssId}',-1,${idx},'${topicId}','${moduleId}')`))}
          ${strategy.body}
          ${hint.body}
          ${feedback(`${ssId}-correct`, 'right', 'Correct', `<div>${prob.explanation || 'That method fits.'}</div>`)}
          ${feedback(`${ssId}-incorrect`, 'retry', 'Another method fits better', `<div id="${ssId}-incorrect-text"></div>`)}
        </div>
      `;
    });

    html += '</div></div>';
    return html;
  }

  function selectStrategy(ssId, selectedIdx, probIdx, topicId, moduleId) {
    const prob = findTopicProblem(topicId, 'strategySelect', probIdx, moduleId);
    if (!prob) return;
    moduleId = findTopicModule(topicId, moduleId)?.id;
    const card = byId(ssId);
    if (!card || card.dataset.answered === 'true') return;
    card.dataset.answered = 'true';

    const correctIdx = prob.correctIndex;
    const isCorrect = selectedIdx === correctIdx;
    const conf = consumeConfidence(ssId);
    const hintUsed = hintUsedSet.has(ssId);
    const isRecovery = recordReviewAttempt(moduleId, topicId, 'strategySelect', probIdx, isCorrect, conf);
    recordTelemetry({
      moduleId, topicId, field: 'strategySelect', index: probIdx,
      difficulty: prob.difficulty || 'medium', correct: isCorrect,
      latencyMs: getLatencyMs(ssId), hintUsed, conf, abandoned: false
    });
    settleOptions(i => byId(`${ssId}-opt-${i}`), prob.options.length, correctIdx, selectedIdx);

    if (isCorrect) {
      byId(`${ssId}-correct`).classList.add('show');
      const result = GameState.recordCorrectAnswer(prob.difficulty, 'strategy', topicId, moduleId);
      GameState.showXPGain(result.xpGained);
      evaluateCorrectBonus({
        moduleId, topicId, field: 'strategySelect',
        difficulty: prob.difficulty, hintUsed, isRecovery
      });
      report(ssId, { correct: true, final: true, xp: result.xpGained, target: byId(`${ssId}-opt-${selectedIdx}`), say: prob.explanation });
    } else {
      const perChoice = prob.wrongExplanations && prob.wrongExplanations[selectedIdx];
      fill(`${ssId}-incorrect-text`,
        `${perChoice ? `<p>${perChoice}</p>` : ''}<p><strong>${selectedIdx < 0 ? 'Answer' : 'Better fit'}: ${optionLetter(prob, correctIdx, moduleId, topicId)}.</strong> ${prob.explanation || ''}</p>${lessonLinks(moduleId, topicId)}`);
      byId(`${ssId}-incorrect`).classList.add('show');
      if (game() && typeof GameState.recordConceptualFeat === 'function') {
        GameState.recordConceptualFeat('strategyStreak', 0);
      }
      settleMiss(ssId, selectedIdx < 0);
      report(ssId, { correct: false, final: true, asked: selectedIdx < 0, target: byId(`${ssId}-opt-${selectedIdx}`), say: `${perChoice || ''} Better fit: ${prob.options[correctIdx]}` });
    }

    setTimeout(() => MathEngine.renderAllMath(), 50);
  }

  /* ============================================================
     PUBLIC API
     ============================================================ */
  return {
    renderFreeResponse,
    renderStepBuilder,
    renderMatching,
    renderFillBlanks,
    renderMultiPart,
    renderQuantComparison,
    renderMultiSelect,
    renderFadedExamples,
    renderStrategySelect,
    checkFreeResponse,
    checkFillBlanks,
    checkMultiPart,
    checkFaded,
    selectStrategy,
    selectQC,
    toggleMSOption,
    checkMultiSelect,
    togglePEHint,
    revealFRAnswer,
    showFRHint,
    tryAnother,
    revealBlanks,
    givePart,
    giveBlank,
    giveStep,
    givePair,
    selectStep,
    resetStepBuilder,
    matchSelect,
    checkAnswer,
    drawNumbers, rollNumbers, slipsMeet, withNumbers, completeRule: complete, write,
    typical,
    drawOptions,
    optionOrder,
    optionLetter,
    /* Card pieces for the views that engine.js and speed_drill.js draw. */
    ui: {
      ICONS, KINDS, QC_CHOICES, STRATEGY_ASK, letter, escAttr, math, fill, tidy, speech, optionButtons, markOption, settleOptions, cardOpen, confidence,
      feedback, hintBlock, hintSeen, checkButton, choiceCheck, actions, answerField, inputHelp, inputTraits, quantities, slip, acceptedText, report,
      TRIES, miss, afterMiss, solveButton, answerButton, firstSteps, solutionPanel, openSolution, explainAloud, needHelp, settleMiss, freshCard: markCardShown,
      strategyBlock, toggleStrategy, wayBlock, showWay, showWayFor, lessonLinks, offerVoice, lookupProblem: (moduleId, topicId, field, index) => findTopicProblem(topicId, field, index, moduleId)
    }
  };
})();
if (typeof window !== 'undefined') window.ProblemEngine = ProblemEngine;

/* ============================================================
   PRACTICE STAGE: one problem at a time
   Shows the cards of a practice view one by one in short sets, with a
   progress track, one action button, a feedback tray, and a summary of
   what to revisit. The list view shows the same cards together. Grading
   stays in ProblemEngine and MathEngine, which call report().
   ============================================================ */
const PracticeStage = (() => {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const doc = typeof document !== 'undefined' ? document : null;
  const ui = ProblemEngine.ui;
  const SET_SIZE = 8;
  /* Recognition first, longer work later. */
  const RANK = ['strategySelect', 'exercises', 'quantComparison', 'freeResponse', 'fillBlanks', 'matching', 'multiSelect', 'fadedExamples', 'stepBuilder', 'multiPart'];
  const NUDGE = [{ x: [0, -6, 6, -3, 0] }, { duration: 260 }];
  const places = new Map();
  let preferred = 'one';
  let view = null;
  let committing = false;

  /* ---- Motion and speech ---- */
  const motion = () => root.MotionKit;
  const animate = (el, frames, options) => { if (motion() && el && typeof el.animate === 'function') motion().animate(el, frames, options); };
  const stagger = (els, frames, options) => { if (motion() && els.length) motion().stagger(els, frames, options); };
  const calm = () => !motion() || motion().reduced();

  let region = null;
  function announce(text) {
    if (!text || !doc.body || !doc.body.isConnected) return;
    if (!region || !region.isConnected) {
      region = doc.createElement('div');
      region.className = 'visually-hidden';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      doc.body.appendChild(region);
    }
    region.textContent = '';
    setTimeout(() => { if (region) region.textContent = text; }, 60);
  }

  /* ---- Sets ----
     Every set mixes the item types, so a learner has to choose a method each
     time. Takes the type of each card in page order; returns lists of positions. */
  function plan(fields, size = SET_SIZE) {
    const total = {};
    const seen = {};
    fields.forEach(field => { total[field] = (total[field] || 0) + 1; });
    const order = fields.map((field, i) => {
      const k = seen[field] = (seen[field] || 0) + 1;
      const rank = RANK.includes(field) ? RANK.indexOf(field) : 4;
      return { i, at: (k - 0.9 + 0.8 * rank / (RANK.length - 1)) / total[field] };
    }).sort((a, b) => a.at - b.at || a.i - b.i).map(entry => entry.i);
    const count = Math.max(1, Math.round(order.length / size));
    return Array.from({ length: count }, (_, s) => order.slice(Math.round(s * order.length / count), Math.round((s + 1) * order.length / count)));
  }

  /* ---- Choosing an option: select first, then check ---- */
  function pick(button) {
    const card = button.closest('.exercise-card');
    if (button.classList.contains('disabled') || button.disabled) return;
    card.querySelectorAll('.option-btn').forEach(other => {
      const on = other === button;
      other.classList.toggle('is-picked', on);
      other.classList.remove('incorrect');
      other.setAttribute('aria-pressed', String(on));
    });
    card.querySelectorAll('.option-btn:not(.disabled) .option-mark').forEach(mark => mark.remove());
    const check = card.querySelector('.pr-check[data-choice]');
    if (check) check.disabled = false;
    report(card.id, { changed: true });
  }

  function commit(card) {
    const button = card.querySelector('.option-btn.is-picked');
    if (!button) return;
    committing = true;
    try { button.click(); } finally { committing = false; }
    button.classList.remove('is-picked');
    const check = card.querySelector('.pr-check[data-choice]');
    if (check) check.disabled = true;
  }

  function onClick(event) {
    const target = event.target;
    if (committing || !target || !target.closest) return;
    const option = target.closest('.exercise-card .option-btn');
    if (option && !option.classList.contains('ms-option') && option.closest('.exercise-card').querySelector('.pr-check[data-choice]')) {
      event.preventDefault();
      event.stopPropagation();
      pick(option);
      return;
    }
    const check = target.closest('.pr-check[data-choice]');
    if (check) { commit(check.closest('.exercise-card')); return; }
    if (!live()) return;
    const button = target.closest('[data-pr]');
    if (!button || !view.el.contains(button)) return;
    /* The second half of a double click on Check would close the feedback that the first half opened, and on Hint it would open the solution.
       The time of the tap counts: a slow phone may handle the second one much later. */
    if (button.dataset.pr === 'go' || button.dataset.pr === 'help') {
      if (event.detail > 1 && event.timeStamp - view.wentAt < 500) return;
      view.wentAt = event.timeStamp;
    }
    act(button.dataset.pr, button);
  }

  function onInput(event) {
    const input = event.target;
    const card = input && input.closest && input.closest('.exercise-card');
    if (!card) return;
    input.classList.remove('incorrect');
    report(card.id, { changed: true });
  }

  /* ---- What a card is waiting for ---- */
  const live = () => {
    if (view && !view.el.isConnected) view = null;
    return !!view;
  };
  const current = () => view.cards[view.sets[view.set][view.at]];
  const inSet = () => view.sets[view.set].map(i => view.cards[i]);
  const openInputs = card => [...card.el.querySelectorAll('input[type="text"]:not(:disabled)')];

  function ready(card) {
    if (card.el.querySelector('.option-btn')) return !!card.el.querySelector('.option-btn.is-picked, .option-btn.ms-selected');
    return openInputs(card).some(input => input.value.trim());
  }

  /* ============================================================
     RESULTS
     The grading code calls this once for every checked answer.
       correct, final   the result, and whether the card is finished
       retry            the answer can be changed and checked again
       inline           the card shows its own message
       step, next       progress inside a card, and where to look next
       shown, panel     a solution was opened; with `peek`, only a part of it, and the card goes on
       asked            the answer was shown because the learner asked for it
       voice            { label, parts } what the voice can say after a miss
       fresh            the card holds a new version of its problem
       repeat           the same rejected answer was checked again
     ============================================================ */
  function report(cardId, result = {}) {
    if (!doc) return;
    const target = result.target && typeof result.target.closest === 'function' ? result.target : null;
    if (result.correct === true && target && motion()) motion().burst(target, { hue: 'jade', count: 10 });
    if (result.correct === false && target) animate(target, ...NUDGE);
    if (result.step && target) animate(target, { scale: [0.97, 1] }, { spring: 'pop' });
    const card = live() ? view.cards.find(entry => entry.id === cardId) : null;
    const single = card && view.mode === 'one' && card === current();
    if (result.say && !(single && !result.inline && !result.step)) {
      announce(`${result.correct === true ? 'Correct. ' : result.correct === false && !result.asked ? 'Not yet. ' : ''}${ui.speech(result.say)}`);
    }
    if (!card) return;

    if (result.again) { requeue(card); return; }
    if (result.fresh) {
      card.final = card.shown = card.retry = false;
      if (single) { closeSheet(); deck(); focusInput(card); bringIntoView(card.el.querySelector('.exercise-question')); }
      return;
    }
    if (result.shown && !card.final) {
      card.shown = true;
      card.tries = Math.max(1, card.tries);
      if (!result.peek) { card.final = true; card.outcome = 'shown'; card.retry = false; closeSheet(); }
    }
    if (result.correct === true && result.final) {
      card.outcome = card.shown ? 'shown' : card.tries ? 'later' : 'first';
      card.final = true;
      card.retry = false;
      card.xp += result.xp || 0;
    } else if (result.correct === false && !result.repeat) {
      card.tries += 1;
      if (result.final) { card.final = true; card.outcome = result.asked ? 'shown' : 'missed'; }
    }
    if (result.correct === false && result.retry) card.retry = true;
    if (result.changed && card.retry) { card.retry = false; if (single) closeSheet(); }
    if (result.step && single) closeSheet();
    if (!single) { track(); return; }
    if (result.repeat) { deck(); return; }
    if (result.correct !== undefined && !result.inline) openSheet(card, result);
    deck();
    track();
    const reveal = result.panel || (result.hint ? [...card.el.querySelectorAll('.hint-content.show')].pop() : result.next);
    if (reveal) bringIntoView(reveal);
    if (card.final) view.go.focus({ preventScroll: true });
  }

  /* ============================================================
     THE STAGE
     ============================================================ */
  /* Short choices sit two to a row. Rendered math holds its text twice, so only the visible half counts. */
  function layChoices(node) {
    const texts = [...node.querySelectorAll('.option-text')];
    if (!texts.length) return;
    const width = el => { const copy = el.cloneNode(true); copy.querySelectorAll('.katex-mathml').forEach(part => part.remove()); return copy.textContent.trim().length; };
    const longest = Math.max(...texts.map(width));
    if (texts.length % 2 === 0 && longest <= 14) texts[0].closest('.exercise-options').dataset.short = longest <= 9 ? 'tight' : 'true';
  }

  function attachLadder(node) {
    if (!node || !node.dataset || typeof node.querySelector !== 'function') return;
    const { field, moduleId, topicId } = node.dataset;
    const index = Number(node.dataset.index);
    const id = node.id;
    if (!id || !moduleId || !topicId || !field || !Number.isInteger(index) || index < 0) return;
    const prob = ui.lookupProblem(moduleId, topicId, field, index);
    const bar = node.querySelector('.card-actions');
    const anchor = bar && (bar.querySelector('.pr-hint') || bar.querySelector('.pr-solve'));
    if (!node.querySelector('.pr-strategy-btn')) {
      const strategy = ui.strategyBlock(id, moduleId, topicId, prob, field, index);
      if (strategy.button && bar && typeof doc.createElement === 'function') {
        const tmp = doc.createElement('div');
        tmp.innerHTML = strategy.button;
        if (tmp.firstElementChild) bar.insertBefore(tmp.firstElementChild, anchor || null);
        const bodyTmp = doc.createElement('div');
        bodyTmp.innerHTML = strategy.body;
        if (bodyTmp.firstElementChild) node.insertBefore(bodyTmp.firstElementChild, node.querySelector('.exercise-feedback') || null);
      }
    }
    if (field === 'freeResponse' && !node.querySelector('.pr-way-btn') && node.querySelector(`#${id}-way`)) {
      const way = ui.wayBlock(id, prob, `ProblemEngine.ui.showWay('${id}',${index},'${topicId}','${moduleId}','${field}')`, field);
      if (way.button && bar && typeof doc.createElement === 'function') {
        const tmp = doc.createElement('div');
        tmp.innerHTML = way.button;
        if (tmp.firstElementChild) bar.insertBefore(tmp.firstElementChild, bar.querySelector('.pr-solve') || null);
      }
    }
  }

  function entryFor(node) {
    const before = node.dataset.done === 'true';
    layChoices(node);
    attachLadder(node);
    return {
      el: node, id: node.id, field: node.dataset.field, index: Number(node.dataset.index), moduleId: node.dataset.moduleId, topicId: node.dataset.topicId,
      tries: 0, xp: 0, outcome: before ? 'first' : null, final: before, retry: false, shown: false
    };
  }

  /* options:
       key       remembers the open set while the page is loaded
       sets      false keeps every card in one set, in page order
       list      false leaves out the list view
       noun      what the list holds, when it is not problems
       total     how many cards will come, when more() adds them one by one
       describe  ({ cards, facts }) => parts of the summary to replace
       exits     [{ label, href | call }] for the summary */
  function mount(el, options = {}) {
    if (!doc || !el || typeof el.querySelectorAll !== 'function') return null;
    const cards = [...el.querySelectorAll('.exercise-card')].map(entryFor);
    if (!cards.length) return null;
    // Later answers must not make a finished section render its math again.
    el.querySelectorAll('.phase-content').forEach(node => { node.dataset.mathRendered = 'true'; });
    ui.tidy(el);
    const sets = options.sets === false ? [cards.map((_, i) => i)] : plan(cards.map(card => card.field));
    const kept = places.get(options.key);
    view = { el, options, cards, sets, set: kept && kept < sets.length ? kept : 0, at: 0, wentAt: 0, mode: options.list === false ? 'one' : preferred };

    const lead = doc.createElement('div');
    lead.className = 'pr-lead';
    lead.innerHTML = `
      ${sets.length > 1 ? `<label class="pr-set"><span class="visually-hidden">Problem set</span><select data-pr-set>${sets.map((_, i) => `<option value="${i}">Set ${i + 1} of ${sets.length}</option>`).join('')}</select></label>` : ''}
      <div class="lr-track" role="progressbar" aria-label="Progress" aria-valuemin="0"><div class="lr-track-fill"><span class="lr-glint"></span></div></div>
      <span class="pr-count"></span>
      ${options.list === false ? '' : `<div class="pr-view" role="group" aria-label="View">
        <button type="button" data-pr="one">${ui.ICONS.card}<span>One at a time</span></button>
        <button type="button" data-pr="all">${ui.ICONS.list}<span>All ${options.noun || 'problems'}</span></button></div>`}`;
    const area = el.querySelector('.pr-cards');
    el.insertBefore(lead, area);
    const done = doc.createElement('section');
    done.className = 'pr-done lr-done';
    done.hidden = true;
    el.insertBefore(done, area.nextSibling);
    const foot = doc.createElement('div');
    foot.className = 'pr-foot lr-foot';
    foot.innerHTML = `
      <div class="lr-sheet" hidden></div>
      <div class="lr-deck"><div class="lr-bar">
        <button type="button" class="lr-icon" data-pr="back" aria-label="Previous problem">${ui.ICONS.back}</button>
        <div class="lr-side">
          <button type="button" class="btn" data-pr="skip">Skip</button>
          <button type="button" class="btn" data-pr="help"></button>
        </div>
        <button type="button" class="btn btn-primary btn-lg lr-go" data-pr="go">Check</button>
      </div></div>`;
    el.appendChild(foot);
    Object.assign(view, {
      lead, area, done, foot, sheet: foot.querySelector('.lr-sheet'), go: foot.querySelector('.lr-go'),
      back: foot.querySelector('[data-pr="back"]'), help: foot.querySelector('[data-pr="help"]'), skip: foot.querySelector('[data-pr="skip"]')
    });
    const select = lead.querySelector('[data-pr-set]');
    if (select) select.addEventListener('change', () => openSet(Number(select.value)));
    setMode(view.mode, { first: true });
    return { get view() { return view; } };
  }

  function setMode(mode, { first = false } = {}) {
    view.mode = mode;
    if (view.options.list !== false) preferred = mode;
    view.el.dataset.mode = mode;
    view.lead.querySelectorAll('.pr-view button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.pr === mode)));
    closeSheet();
    view.done.hidden = true;
    view.area.hidden = false;
    view.foot.hidden = mode !== 'one';
    if (mode === 'one') show(view.at, { first });
    else track();
  }

  function openSet(index) {
    view.set = index;
    places.set(view.options.key, index);
    const cards = inSet();
    const open = cards.findIndex(card => !card.final);
    show(open < 0 ? 0 : open, { way: 1 });
  }

  function show(at, { way = 0, first = false } = {}) {
    view.at = at;
    const card = current();
    view.done.hidden = true;
    view.area.hidden = false;
    view.foot.hidden = false;
    delete view.el.dataset.view;
    view.cards.forEach(entry => entry.el.classList.toggle('is-current', entry === card));
    closeSheet();
    if (card.final && card.outcome !== 'shown') openSheet(card, { quiet: true });
    deck();
    track();
    if (first) { focusInput(card); return; }
    if (typeof root.scrollTo === 'function') root.scrollTo(0, 0);
    if (way) animate(card.el, { x: [way * 36, 0], opacity: [0, 1] }, { spring: 'glide' });
    if (!focusInput(card)) { card.el.tabIndex = -1; card.el.focus({ preventScroll: true }); }
    const kind = card.el.querySelector('.exercise-kind');
    announce(`Problem ${at + 1} of ${inSet().length}. ${kind ? kind.textContent : ''}`);
  }

  /* A mouse and keyboard can start typing at once. On a phone the keyboard waits for a tap. */
  function focusInput(card) {
    const input = openInputs(card)[0];
    if (!input || card.final || !root.matchMedia || !root.matchMedia('(pointer: fine)').matches) return false;
    setTimeout(() => { if (live() && current() === card) input.focus({ preventScroll: true }); }, 0);
    return true;
  }

  function track() {
    const cards = inSet();
    const total = Math.max(view.options.total || 0, cards.length);
    const solved = cards.filter(card => card.final).length;
    const bar = view.lead.querySelector('.lr-track');
    bar.setAttribute('aria-valuemax', String(total));
    bar.setAttribute('aria-valuenow', String(solved));
    bar.setAttribute('aria-valuetext', `${solved} of ${total} finished`);
    const before = bar.style.getPropertyValue('--fill');
    const now = `${100 * solved / total}%`;
    if (before !== now) {
      bar.style.setProperty('--fill', now);
      const glint = bar.querySelector('.lr-glint');
      if (before && !calm()) { glint.classList.remove('is-on'); void glint.getBoundingClientRect(); glint.classList.add('is-on'); }
    }
    view.lead.querySelector('.pr-count').textContent = view.mode === 'one' ? `${view.at + 1} of ${total}` : `${view.cards.length} ${view.options.noun || 'problems'}`;
    const select = view.lead.querySelector('[data-pr-set]');
    if (select) select.value = String(view.set);
  }

  const WAITING = { stepBuilder: 'Place steps', matching: 'Match pairs' };
  const flash = card => card.field === 'flashCards';
  const flipped = card => card.el.classList.contains('flipped');

  function deck() {
    const card = current();
    if (flash(card)) {
      view.go.textContent = card.final ? 'Continue' : flipped(card) ? 'Got it' : 'Show answer';
      view.go.disabled = false;
      view.back.disabled = view.at === 0;
      view.skip.textContent = 'Again';
      view.skip.hidden = card.final || !flipped(card);
      view.help.hidden = true;
      return;
    }
    const last = view.at === inSet().length - 1 && !(view.options.total > inSet().length);
    const waits = !card.final && !card.retry && WAITING[card.field];
    view.go.textContent = card.final ? (last ? 'See results' : 'Continue') : card.retry ? 'Try again' : waits || 'Check';
    view.go.disabled = !card.final && !card.retry && (!!waits || !ready(card));
    view.back.disabled = view.at === 0;
    view.skip.hidden = card.final;
    const help = card.final ? null : helpOf(card);
    view.help.hidden = !help;
    const label = help ? help.dataset.short || help.textContent.trim() : '';
    if (help && view.help.textContent !== label) view.help.innerHTML = `${help.querySelector('.icon').outerHTML}<span>${label}</span>`;
  }

  /* One place for help: Strategy, then Hint, then First steps, then the solution or its next part. */
  const helpOf = card =>
    card.el.querySelector('.pr-strategy-btn:not([data-seen])')
    || card.el.querySelector('.pr-hint:not([data-seen])')
    || card.el.querySelector('.pr-way-btn:not([data-seen])')
    || card.el.querySelector('.pr-solve');

  /* ---- Feedback tray ---- */
  function openSheet(card, { quiet = false, voice = null, hint = false } = {}) {
    const source = card.el.querySelector('.exercise-feedback.show:not(.solution-feedback)');
    if (!source) return;
    const right = source.classList.contains('correct-feedback');
    const asked = source.classList.contains('is-asked');
    const say = source.querySelector('.pr-say').cloneNode(true);
    say.className = 'lr-say';
    say.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    if (card.final && !right && !say.querySelector('.help-links')) {
      const links = ui.lessonLinks(card.moduleId, card.topicId);
      if (links) say.insertAdjacentHTML('beforeend', links);
    }
    view.sheet.innerHTML = `<div class="lr-sheet-in"><span class="lr-mark" aria-hidden="true">${right ? ui.ICONS.check : asked ? ui.ICONS.book : ui.ICONS.retry}</span>${say.outerHTML}${right && card.xp ? `<span class="lr-xp">+${card.xp} XP</span>` : ''}</div>`;
    view.sheet.hidden = false;
    view.sheet.scrollTop = 0;
    view.foot.dataset.tone = right ? 'right' : asked ? 'plain' : 'retry';
    /* Before the solution is known, the voice says only what the report offers. Afterwards it explains the answer. */
    const told = voice || (card.final && { label: 'Hear the explanation', parts: [{ html: spoken(say) }] });
    if (!right && !quiet && told && root.LessonNarration) root.LessonNarration.offerHelp(view.sheet.querySelector('.lr-say'), told.parts, { label: told.label });
    const height = view.sheet.offsetHeight;
    view.el.style.setProperty('--pr-sheet', `${height}px`);
    if (quiet) return;
    animate(view.sheet, { y: [height + 24, 0] }, { spring: right ? 'pop' : 'settle' });
    announce(ui.speech(plain(say)));
    /* The steps still to place stay where they are, under the finger. */
    if (hint || (card.field === 'stepBuilder' && !right)) return;
    const focus = card.el.querySelector('.option-btn.incorrect, .option-btn.correct, .fr-input, .fb-input.incorrect, .fb-input') || card.el;
    bringIntoView(focus);
  }

  function closeSheet() {
    if (root.LessonNarration) root.LessonNarration.endHelp();
    if (!view || view.sheet.hidden) return;
    view.sheet.hidden = true;
    view.sheet.innerHTML = '';
    delete view.foot.dataset.tone;
    view.el.style.removeProperty('--pr-sheet');
  }

  /* Rendered math repeats itself in the page text, so speech reads its source. */
  function plain(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('.pr-tail').forEach(tail => { const formula = tail.closest('.katex'); formula.after(tail.textContent); tail.remove(); });
    copy.querySelectorAll('.katex').forEach(math => { const source = math.querySelector('annotation'); math.replaceWith(source ? `$${source.textContent}$` : math.textContent); });
    copy.querySelectorAll('button, .help-links').forEach(node => node.remove());
    return copy.innerHTML.replace(/<\/h4>/, '. </h4>');
  }

  /* Help for the ear: no heading, and the answer itself in place of its letter. */
  function spoken(say) {
    const copy = say.cloneNode(true);
    copy.querySelectorAll('h4').forEach(title => title.remove());
    copy.querySelectorAll('strong').forEach(strong => { if (/^(?:Answer|Better fit): [A-F]\.$/.test(strong.textContent.trim())) strong.replaceWith(copy.querySelector('.pr-option') ? 'The answer is: ' : ''); });
    return plain(copy);
  }

  /* Keeps the part of the card that matters above the tray. */
  function bringIntoView(node) {
    if (!node || typeof node.getBoundingClientRect !== 'function' || typeof root.scrollBy !== 'function') return;
    const box = node.getBoundingClientRect();
    const floor = view.foot.getBoundingClientRect().top - (view.sheet.hidden ? 0 : view.sheet.offsetHeight) - 16;
    const ceiling = 80;
    const by = box.bottom > floor ? Math.min(box.bottom - floor, box.top - ceiling) : box.top < ceiling ? box.top - ceiling : 0;
    if (Math.abs(by) > 1) root.scrollBy({ top: by, behavior: calm() ? 'auto' : 'smooth' });
  }

  /* ---- Actions ---- */
  /* A card to see again moves to the end of the stack. */
  function requeue(card) {
    card.tries += 1;
    const list = view.sets[view.set];
    if (view.mode !== 'one') return;
    const place = list.indexOf(view.cards.indexOf(card));
    if (list.slice(place + 1).every(i => view.cards[i].final)) { show(place, { way: 1 }); return; }
    list.push(list.splice(place, 1)[0]);
    show(place, { way: 1 });
  }

  function primary() {
    const card = current();
    if (card.final) { advance(); return; }
    if (flash(card)) {
      if (!flipped(card)) card.el.querySelector('.flash-face').click();
      else { root.MathEngine.rateCard(card.index, true); advance(); }
      return;
    }
    if (card.retry) { again(card); return; }
    if (!ready(card)) return;
    const check = card.el.querySelector('.pr-check:not(:disabled)');
    if (check) check.click();
  }

  function again(card) {
    card.retry = false;
    closeSheet();
    deck();
    const wrong = card.el.querySelector('input.incorrect') || openInputs(card)[0];
    card.el.querySelectorAll('input.incorrect').forEach(input => input.classList.remove('incorrect'));
    if (wrong) { wrong.focus({ preventScroll: true }); if (wrong.select) wrong.select(); }
  }

  function advance() {
    if (view.at < inSet().length - 1) show(view.at + 1, { way: 1 });
    else if (view.options.more && view.options.more()) { adopt(); show(view.at + 1, { way: 1 }); }
    else finish();
  }

  /* Takes in a card that the view has just added to the page. */
  function adopt() {
    view.el.querySelectorAll('.exercise-card').forEach(node => {
      if (view.cards.some(card => card.el === node)) return;
      view.sets[view.set].push(view.cards.push(entryFor(node)) - 1);
    });
  }

  function act(name, button) {
    if (name === 'one' || name === 'all') { if (view.mode !== name) setMode(name); return; }
    if (name === 'go') primary();
    else if (name === 'back' && view.at > 0) show(view.at - 1, { way: -1 });
    else if (name === 'skip') { if (flash(current())) root.MathEngine.rateCard(current().index, false); else advance(); }
    else if (name === 'help') { const help = helpOf(current()); if (help) help.click(); }
    else if (name === 'set') openSet(Number(button.dataset.to));
    else if (name === 'card') show(Number(button.dataset.to), { way: 1 });
  }

  /* ============================================================
     THE SUMMARY
     ============================================================ */
  /* One block per problem: tall with a marigold lid for a first try, lower for a later one. */
  function blocks(outcomes, hue = 'cobalt') {
    const [w, h, gap, base] = [26, 15, 50, 112];
    const height = { first: 74, later: 42 };
    const wide = (Math.max(1, outcomes.length) - 1) * gap + 2 * w + 8;
    const line = points => `M${points.map(point => point.join(' ')).join('L')}Z`;
    const prism = (x, y, tall) => `<path class="s4" d="${line([[x - w, y], [x, y + h], [x, y + h + tall], [x - w, y + tall]])}"/><path class="s0" d="${line([[x + w, y], [x, y + h], [x, y + h + tall], [x + w, y + tall]])}"/><path class="s8" d="${line([[x, y - h], [x + w, y], [x, y + h], [x - w, y]])}"/>`;
    const first = outcomes.filter(outcome => outcome === 'first').length;
    const rest = outcomes.length - first;
    return `<svg class="iso lr-blocks" viewBox="0 0 ${wide} 134" width="${wide}" height="134" role="img" aria-label="${first} tall ${first === 1 ? 'block' : 'blocks'} for first-try answers and ${rest} lower ${rest === 1 ? 'block' : 'blocks'} for the other problems.">${outcomes.map((outcome, i) => {
      const x = 4 + w + i * gap;
      const tall = height[outcome] || 20;
      return `<g class="lr-block" data-hue="${outcome === 'first' ? hue : 'stone'}">${prism(x, base - tall, tall)}${outcome === 'first' ? `<g data-hue="marigold" transform="translate(0 -11)">${prism(x, base - tall, 5)}</g>` : ''}</g>`;
    }).join('')}</svg>`;
  }

  const schedule = card => (root.ReviewEngine && typeof ReviewEngine.getSchedule === 'function' ? ReviewEngine.getSchedule(card.moduleId, card.topicId, card.field, card.index) : null);
  const due = item => ReviewEngine.describeDue(item.due);

  const REASONS = { later: 'Solved after another try', shown: 'Solution opened', missed: 'Missed' };

  function brief(card) {
    const question = card.el.querySelector('.exercise-question');
    const [a, b] = card.el.querySelectorAll('.qc-quantity-value');
    if (a && b) return `Compare ${a.innerHTML} with ${b.innerHTML}`;
    if (flash(card)) return card.el.querySelector('.flash-question').innerHTML;
    if (!question || card.field === 'matching') return ProblemEngine.ui.KINDS[card.field] || 'Problem';
    const copy = question.cloneNode(true);
    copy.querySelectorAll('.math-diagram, table, figure').forEach(node => node.remove());
    copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    return copy.innerHTML;
  }

  function facts(cards) {
    const answered = cards.filter(card => card.final);
    const first = cards.filter(card => card.outcome === 'first').length;
    const xp = cards.reduce((sum, card) => sum + card.xp, 0);
    const items = cards.map(schedule).filter(Boolean).sort((a, b) => a.due - b.due);
    return { answered: answered.length, first, xp, items, skipped: cards.length - answered.length };
  }

  /* When the finished problems return for review. */
  function returnLine(items) {
    if (!items.length) return '';
    return items.length === 1 ? `One of these returns for review ${due(items[0])}.` : `${items.length} of these return for review, the first ${due(items[0])}.`;
  }

  const exitButton = ({ label, href, call }, lead) => (href
    ? `<a class="btn btn-lg${lead ? ' btn-primary' : ''}" href="${href}">${label}</a>`
    : `<button type="button" class="btn btn-lg${lead ? ' btn-primary' : ''}" onclick="${call}">${label}</button>`);

  /* The summary parts, shared by practice, the daily set, review, and the drill. */
  function summary({ title, outcomes, stats, note = '', rows = [], rowsTitle = 'To revisit', exits = '', hue, art = '' }) {
    return `
      <div class="lr-done-art">${art || blocks(outcomes, hue)}</div>
      <h2 class="lr-title" tabindex="-1">${title}</h2>
      <dl class="lr-stats">${stats.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
      ${note ? `<p class="pr-note">${note}</p>` : ''}
      ${rows.length ? `<div class="pr-again"><h3>${rowsTitle}</h3><ul>${rows.join('')}</ul></div>` : ''}
      ${exits ? `<div class="pr-exits">${exits}</div>` : ''}`;
  }

  function present(el, { pose = 'celebrate', cheer = true } = {}) {
    if (!doc || !el || typeof el.querySelector !== 'function') return;
    const art = el.querySelector('.lr-done-art');
    if (art && root.Brand && typeof root.Brand.companion === 'function') {
      const seat = doc.createElement('div');
      seat.className = 'lr-friend';
      art.prepend(seat);
      try { root.Brand.companion(seat, { pose, size: 104 }); } catch (error) { seat.remove(); }
    }
    stagger([...el.querySelectorAll('.lr-block')], { y: [70, 0], opacity: [0, 1] }, { spring: 'pop', gap: 60, delay: 100 });
    stagger([...el.children].slice(1), { y: [18, 0], opacity: [0, 1] }, { spring: 'glide', gap: 50, delay: 160 });
    if (cheer && art && motion()) motion().burst(art, { hue: 'marigold' });
    const title = el.querySelector('.lr-title');
    if (title) title.focus({ preventScroll: true });
  }

  function finish() {
    const { options, sets, set } = view;
    const cards = inSet();
    const fact = facts(cards);
    closeSheet();
    const told = options.describe ? options.describe({ cards, facts: fact }) || {} : {};
    const weak = cards.map((card, at) => ({ card, at })).filter(({ card }) => card.outcome !== 'first');
    const rows = Array.isArray(told.rows) ? told.rows : weak.map(({ card, at }) => {
      const item = card.final ? schedule(card) : null;
      const why = card.final ? REASONS[card.outcome] : card.tries ? 'Not solved yet' : 'Skipped';
      const links = ui.lessonLinks(card.moduleId, card.topicId);
      return `<li><button type="button" data-pr="card" data-to="${at}"><span class="pr-again-text">${brief(card)}</span><span class="pr-again-why">${why}${item ? `. Returns ${due(item)}` : ''}</span>${ui.ICONS.next}</button>${links}</li>`;
    });
    const nextSet = sets.findIndex((list, i) => i > set && list.some(i2 => !view.cards[i2].final));
    const exits = [
      nextSet > 0 ? `<button type="button" class="btn btn-primary btn-lg" data-pr="set" data-to="${nextSet}">Start set ${nextSet + 1}</button>` : '',
      ...(told.exits || options.exits || []).map((exit, i) => exitButton(exit, nextSet < 0 && i === 0))
    ].join('');
    view.done.innerHTML = summary({
      title: told.title || (fact.answered === 0 ? 'Nothing checked yet' : sets.length > 1 ? `Set ${set + 1} finished` : 'Practice finished'),
      outcomes: cards.map(card => card.outcome), hue: view.el.dataset.hue,
      stats: told.stats || [['Right on the first try', `${fact.first} of ${cards.length}`], ...(fact.xp ? [['Experience earned', `${fact.xp} XP`]] : [])],
      note: told.note === undefined ? returnLine(fact.items) : told.note, rows, exits
    });
    view.el.dataset.view = 'done';
    view.done.hidden = false;
    view.area.hidden = true;
    view.foot.hidden = true;
    if (typeof root.scrollTo === 'function') root.scrollTo(0, 0);
    /* The lid opens for work that came out right. A set of misses or skips gets a calm welcome back. */
    present(view.done, { cheer: fact.first > 0, pose: cards.some(card => card.outcome === 'first' || card.outcome === 'later') ? 'celebrate' : 'idle' });
    announce(`${fact.first} of ${cards.length} right on the first try. ${rows.length ? `${rows.length} to revisit.` : ''}`);
  }

  /* ============================================================
     KEYBOARD
     1 to 9 or A to F choose, Enter checks and continues, H opens the hint.
     ============================================================ */
  function onKey(event) {
    if (!live() || view.mode !== 'one' || view.el.dataset.view === 'done' || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target !== doc.body && target !== doc.documentElement && !view.el.contains(target)) return;
    const card = current();
    const key = event.key;
    const take = fn => { event.preventDefault(); event.stopPropagation(); fn(); };
    const typing = target.matches && target.matches('input[type="text"], textarea');

    if (key === 'Enter') {
      /* A held key checks once. The learner lets go before moving on. */
      if (event.repeat) { event.preventDefault(); return; }
      if (typing) {
        take(() => {
          const inputs = openInputs(card);
          const blank = !card.final && !card.retry && inputs.length > 1 && target.value.trim() && inputs.slice(inputs.indexOf(target) + 1).find(input => !input.value.trim());
          if (blank && card.field === 'fillBlanks') blank.focus(); else primary();
        });
      } else if (target.matches && target.matches('.option-btn.is-picked, .option-btn.ms-selected')) take(primary);
      else if (!target.matches || !target.matches('button, a, select, summary')) take(primary);
      return;
    }
    if (typing || (target.matches && target.matches('select'))) return;
    if (/^h$/i.test(key)) { const hint = !card.final && card.el.querySelector('.pr-hint'); if (hint) take(() => hint.click()); return; }
    if (key === 'ArrowLeft') { if (view.at > 0) take(() => act('back')); return; }
    if (key === 'ArrowRight') { if (card.final) take(advance); return; }
    if (card.final) return;
    if (flash(card)) {
      if (key === ' ' && (!target.matches || !target.matches('button, a'))) take(primary);
      else if (flipped(card) && key === '1') take(() => act('skip'));
      else if (flipped(card) && key === '2') take(primary);
      return;
    }
    const options = [...card.el.querySelectorAll('.option-btn')];
    const spot = /^[1-9]$/.test(key) ? Number(key) - 1 : /^[a-i]$/i.test(key) ? key.toLowerCase().charCodeAt(0) - 97 : -1;
    const press = button => { if (button && !button.disabled) take(() => { button.focus({ preventScroll: true }); button.click(); }); };
    if (options.length) { press(options[spot]); return; }
    if (card.field === 'stepBuilder') { if (/^[1-9]$/.test(key)) press(card.el.querySelectorAll('.sb-step-btn')[spot]); return; }
    if (card.field === 'matching') { press(card.el.querySelectorAll(/^[1-9]$/.test(key) ? '.match-left-item' : '.match-right-item')[spot]); return; }
    // Typing starts the answer without a click.
    if (key.length === 1 && key !== ' ') { const input = openInputs(card)[0]; if (input) input.focus({ preventScroll: true }); }
  }

  if (doc && typeof doc.addEventListener === 'function') {
    doc.addEventListener('click', onClick, true);
    doc.addEventListener('input', onInput);
    doc.addEventListener('keydown', onKey, true);
  }

  return { mount, report, plan, summary, present, announce, blocks, exitButton, get active() { return live() ? view : null; } };
})();
if (typeof window !== 'undefined') window.PracticeStage = PracticeStage;
