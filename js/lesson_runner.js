/* LessonRunner: plays card lessons. Contract: docs/widget-sdk.md section 5.
   Part 1 (records, grading, session) has no DOM and runs in tests. Part 2 draws one card at a time. */
(function (root) {
  'use strict';

  const doc = typeof document !== 'undefined' ? document : null;
  const STORAGE_KEY = 'math_projekt_lessons';
  const COMPLETION_XP = 30;
  const WALK_AFTER = 0;            // misses before the explanation is offered
  const OPEN_AFTER = 3;            // misses before it opens by itself
  const SAY_DELAY = 450;           // wait for the answer sound to finish before Listen reads the sheet
  const DONE = ['right', 'missed', 'guess', 'shown', 'seen'];
  const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const keyOf = (moduleId, topicId) => `${moduleId}::${topicId}`;
  const library = () => root.LessonLibrary;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* Older systems declare a top-level const, which is global without being a window property. */
  const dep = {
    game: () => root.GameState || (typeof GameState !== 'undefined' ? GameState : null),
    review: () => root.ReviewEngine || (typeof ReviewEngine !== 'undefined' ? ReviewEngine : null),
    telemetry: () => root.TelemetryAdaptive || (typeof TelemetryAdaptive !== 'undefined' ? TelemetryAdaptive : null),
    engagement: () => root.EngagementEngine || (typeof EngagementEngine !== 'undefined' ? EngagementEngine : null),
    engine: () => root.MathEngine || (typeof MathEngine !== 'undefined' ? MathEngine : null),
    sfx: () => root.SFX || (typeof SFX !== 'undefined' ? SFX : null)
  };
  const call = (object, method, ...args) => (object && typeof object[method] === 'function' ? object[method](...args) : undefined);

  /* ============================================================
     PART 1. Records
     ============================================================ */
  let cache = null;

  const blankRecord = () => ({ at: null, index: 0, total: 0, run: {}, first: {}, paid: [], completed: false, completedAt: null, runs: 0, xp: 0, updatedAt: 0 });
  const count = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

  function normalizeRecord(raw) {
    if (!isObject(raw)) return null;
    const out = blankRecord();
    out.at = typeof raw.at === 'string' ? raw.at : null;
    out.total = Math.min(40, count(raw.total));
    out.index = Math.min(out.total, count(raw.index));
    Object.keys(isObject(raw.run) ? raw.run : {}).slice(0, 40).forEach(k => {
      const s = raw.run[k];
      if (!isObject(s)) return;
      const state = { s: DONE.includes(s.s) ? s.s : 'open', t: Math.min(99, count(s.t)) };
      if (s.h === true) state.h = true;
      if (s.k === true) state.k = true;
      if (count(s.n)) state.n = Math.min(12, count(s.n));
      if (s.a !== undefined && JSON.stringify(s.a).length < 600) state.a = s.a;
      if (isObject(s.f) && JSON.stringify(s.f).length < 2000) state.f = s.f;
      out.run[k] = state;
    });
    Object.keys(isObject(raw.first) ? raw.first : {}).slice(0, 80).forEach(k => { if (raw.first[k] === 0 || raw.first[k] === 1) out.first[k] = raw.first[k]; });
    out.paid = Array.isArray(raw.paid) ? [...new Set(raw.paid.filter(k => typeof k === 'string'))].slice(0, 80) : [];
    out.completed = raw.completed === true;
    out.completedAt = out.completed && Number.isFinite(raw.completedAt) ? raw.completedAt : null;
    out.runs = count(raw.runs);
    out.xp = count(raw.xp);
    out.updatedAt = Number.isFinite(raw.updatedAt) ? raw.updatedAt : 0;
    return out;
  }

  function normalizeStore(raw) {
    const out = { schemaVersion: 1, lessons: {} };
    const lessons = isObject(raw) && isObject(raw.lessons) ? raw.lessons : {};
    Object.keys(lessons).forEach(key => {
      if (!/^[^:]+::[^:]+$/.test(key)) return;
      const record = normalizeRecord(lessons[key]);
      if (record) out.lessons[key] = record;
    });
    return out;
  }

  function readStore() {
    if (cache) return cache;
    let raw = null;
    try { raw = JSON.parse(root.localStorage.getItem(STORAGE_KEY)); } catch (error) { /* start fresh when storage is blocked or corrupt */ }
    cache = normalizeStore(raw);
    return cache;
  }
  function writeStore() {
    try { root.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache)); return true; } catch (error) { return false; /* the lesson still works without storage */ }
  }

  /* Another tab saved a lesson. Its records replace ours, except for the lesson open here. */
  function adopt(text) {
    let raw = null;
    try { raw = JSON.parse(text); } catch (error) { return; }
    const open = view && view.session ? keyOf(view.session.moduleId, view.session.topicId) : null;
    const mine = open && cache && cache.lessons[open];
    cache = normalizeStore(raw);
    if (mine) cache.lessons[open] = mine;
  }
  if (typeof root.addEventListener === 'function') root.addEventListener('storage', event => { if (event.key === STORAGE_KEY) adopt(event.newValue); });

  const exportData = () => JSON.parse(JSON.stringify(readStore()));

  /* Completion, first tries, and paid cards are kept from both sides; the newer side supplies the position. */
  function importData(data) {
    if (!isObject(data) || !isObject(data.lessons)) return false;
    const store = readStore();
    const incoming = normalizeStore(data);
    Object.keys(incoming.lessons).forEach(key => {
      const a = store.lessons[key];
      const b = incoming.lessons[key];
      if (!a) { store.lessons[key] = b; return; }
      const [older, newer] = b.updatedAt > a.updatedAt ? [a, b] : [b, a];
      store.lessons[key] = Object.assign({}, newer, {
        first: Object.assign({}, newer.first, older.first),
        paid: [...new Set(older.paid.concat(newer.paid))],
        completed: a.completed || b.completed,
        completedAt: [a.completedAt, b.completedAt].filter(Number.isFinite).sort((x, y) => x - y)[0] || null,
        runs: Math.max(a.runs, b.runs),
        xp: Math.max(a.xp, b.xp)
      });
    });
    return writeStore();
  }

  function getStatus(moduleId, topicId) {
    const r = readStore().lessons[keyOf(moduleId, topicId)];
    if (!r) return { started: false, completed: false, card: 0, total: 0, percent: 0 };
    const inRun = r.index > 0 && r.index < r.total;
    return { started: inRun || r.completed, completed: r.completed, card: r.index, total: r.total, percent: r.completed ? 100 : r.total ? Math.round((100 * r.index) / r.total) : 0 };
  }

  /* ============================================================
     PART 1. Grading
     ============================================================ */
  const lower = text => (text ? text[0].toLowerCase() + text.slice(1) : '');

  /* A lesson keeps its place across edits because a card is known by its content, not its position. */
  function cardKey(card) {
    if (card.id) return card.id;
    const a = card.answer || {};
    const body = [card.type, card.title, card.question, a.kind, a.template, a.items, (a.options || []).map(o => o.text), a.accept, a.goal, card.answer ? '' : card.body];
    return `${card.type}-${library().hash(JSON.stringify(body)).toString(36)}`;
  }

  function goalMet(goal, state, definition) {
    if (!isObject(goal) || !isObject(state)) return false;
    if (goal.all) return goal.all.every(g => goalMet(g, state, definition));
    if (goal.any) return goal.any.some(g => goalMet(g, state, definition));
    if (goal.named) {
      const named = definition && definition.goals && definition.goals[goal.named];
      return !!(named && (typeof named.check === 'function' ? named.check(state) : goalMet(named.goal || named, state, definition)));
    }
    const v = state[goal.state];
    if (goal.near !== undefined) return typeof v === 'number' && Math.abs(v - goal.near) <= (goal.tolerance || 0) + 1e-9;
    if (goal.between) return typeof v === 'number' && v >= goal.between[0] && v <= goal.between[1];
    return Array.isArray(goal.is) ? JSON.stringify(goal.is) === JSON.stringify(v) : v === goal.is;
  }

  /* Recognizes common slips in a wrong number, so the message names the step to recheck. */
  function diagnoseNumber(value, accept, tolerance) {
    const { closeTo } = library();
    for (const a of accept) {
      const near = (x, y) => closeTo(x, y, Math.max(tolerance || 0, Math.abs(y) * 1e-6));
      if (a !== 0 && near(-value, a)) return 'The size matches. Look again at the sign.';
      if (a !== 0 && value !== 0) {
        const ratio = value / a;
        if (Math.abs(a) !== 1 && near(1 / value, a)) return 'That is the reciprocal. Check which quantity goes on top.';
        const power = Math.log10(Math.abs(ratio));
        if (ratio > 0 && Math.abs(power) > 0.5 && Math.abs(power - Math.round(power)) < 1e-6) return 'The digits match and the decimal point does not. Check the units and powers of ten.';
        if (a > 1 && near(value, a * a)) return 'That is the square of the answer. One square root is still to come.';
        if (near(value, 2 * a) || near(2 * value, a)) return 'You are off by a factor of two. Look for a missing or extra half.';
        if (Number.isInteger(a) && Number.isInteger(value) && Math.abs(value - a) === 1 && Math.abs(a) > 2) return 'You are off by one. Recheck the last arithmetic step.';
        if (Math.abs(value - a) <= Math.abs(a) * 0.03) return 'Very close. Carry more digits and round only at the end.';
      }
    }
    return '';
  }

  /* Tiles in another order may still spell the same formula, for example the factors of a product. */
  function sameFormula(a, fill) {
    const check = root.ExpressionCheck;
    const formula = a.template.trim().match(/^\$\$?([^$]+)\$\$?$/);
    if (!check || typeof check.same !== 'function' || !formula) return false;
    const write = tiles => formula[1].replace(/\{(\d+)\}/g, (all, i) => (tiles[i] === undefined ? all : `(${String(tiles[i]).replace(/\$/g, '')})`));
    try { return check.same(write(fill), write(a.solution)) === true; } catch (error) { return false; }
  }

  /* Grades one submission. Returns { correct, message, named, invalid, detail, told }. `named` marks a message about this very mistake;
     the others only say where to look again. `told` is the spoken version of the message, when the option has one. */
  function grade(card, value) {
    const a = card.answer;
    const L = library();
    const fallback = card.hint || '';
    if (a.kind === 'choice') {
      const option = a.options[value];
      if (!option) return { invalid: 'Pick one option first.' };
      return { correct: option.correct === true, message: option.feedback || '', named: !!option.feedback, told: option.say };
    }
    if (a.kind === 'multi') {
      const picked = Array.isArray(value) ? value : [];
      if (!picked.length) return { invalid: 'Pick at least one option first.' };
      const wrong = picked.filter(i => !a.options[i] || a.options[i].correct !== true);
      const missing = a.options.filter((o, i) => o.correct === true && !picked.includes(i));
      if (!wrong.length && !missing.length) return { correct: true, message: '' };
      const option = wrong.length ? a.options[wrong[0]] : missing[0];
      return { correct: false, message: option.feedback || (wrong.length ? '' : 'Everything you picked holds. At least one more option holds too.'), named: !!option.feedback, detail: { wrong }, told: option.say };
    }
    if (a.kind === 'number') {
      const number = L.parseNumber(value);
      if (number === null) return { invalid: 'Type a number such as 12, -3/4, or 2.5.' };
      const accept = a.accept.map(L.parseNumber).filter(v => v !== null);
      if (accept.some(v => L.closeTo(number, v, a.tolerance))) return { correct: true, message: '' };
      const told = Object.keys(a.feedback || {}).find(k => L.closeTo(number, L.parseNumber(k), Math.min(a.tolerance || 0, 1e-6)));
      const slip = told ? a.feedback[told] : diagnoseNumber(number, accept, a.tolerance);
      return { correct: false, named: !!slip, message: slip || fallback || 'Write the givens beside the question and rebuild the calculation one line at a time.' };
    }
    if (a.kind === 'order') {
      const at = (value || []).findIndex((item, i) => item !== i);
      if (at < 0 && (value || []).length === a.items.length) return { correct: true, message: '' };
      const said = (a.feedback || {})[at];
      return {
        correct: false, named: !!said, detail: { at },
        message: said || (at === 0 ? 'The first line is out of place. Which line could you write before any other?'
          : `The first ${at === 1 ? 'line is' : `${at} lines are`} in place. Position ${at + 1} needs a line that uses only what stands above it.`)
      };
    }
    if (a.kind === 'slots') {
      const fill = Array.isArray(value) ? value : [];
      if (a.solution.some((_, i) => fill[i] === undefined || fill[i] === null)) return { invalid: 'Fill every gap first.' };
      const fits = s => s.every((tile, i) => fill[i] === tile);
      if ([a.solution].concat(a.also || []).some(fits) || sameFormula(a, fill)) return { correct: true, message: '' };
      /* Compare with the closest accepted filling, so a valid tile is never called wrong. */
      const best = [a.solution].concat(a.also || []).map(s => s.map((tile, i) => i).filter(i => fill[i] !== s[i])).sort((x, y) => x.length - y.length)[0];
      const said = best.map(i => (a.feedback || {})[`${i}:${fill[i]}`]).find(Boolean);
      const right = a.solution.length - best.length;
      return { correct: false, named: !!said, detail: { wrong: best }, message: said || (right ? `${right} of ${a.solution.length} tiles fit. The marked ${best.length === 1 ? 'one does' : 'ones do'} not.` : '') || fallback || 'Read the line aloud with your tiles in place and test it on one number.' };
    }
    if (a.kind === 'estimate') {
      const number = Number(value);
      if (!Number.isFinite(number)) return { invalid: 'Move the slider to your estimate first.' };
      return { correct: Math.abs(number - a.value) <= a.tolerance + 1e-9, message: '' };
    }
    if (a.kind === 'manipulate') {
      return { correct: !!(value && value.reached), message: fallback || `The figure is not there yet. ${a.prompt}` };
    }
    return { invalid: 'This card has no answer.' };
  }

  const withUnit = (value, unit) => (unit ? (/^[%°]/.test(unit) ? `${value}${unit}` : `${value} ${unit}`) : String(value));

  /* The learner's answer in words, for the tutor and the attempt log. */
  function answerText(card, value) {
    const a = card.answer;
    if (!a || value === undefined || value === null) return '';
    if (a.kind === 'choice') return a.options[value] ? a.options[value].text : '';
    if (a.kind === 'multi') return value.map(i => a.options[i].text).join('; ');
    if (a.kind === 'order') return value.map(i => a.items[i]).join(' | ');
    if (a.kind === 'slots') return value.join(', ');
    if (a.kind === 'manipulate') return value.reached ? 'reached the goal' : 'the figure is not at the goal';
    return withUnit(value, a.unit);
  }

  /* How an answer maps to the existing reward table. */
  const REWARD_TYPE = { exercises: 'mcq', strategySelect: 'strategy', quantComparison: 'quantComparison', multiSelect: 'multiSelect', freeResponse: 'freeResponse', fillBlanks: 'freeResponse', fadedExamples: 'completion', stepBuilder: 'stepByStep' };
  const KIND_TYPE = { choice: 'mcq', multi: 'multiSelect', number: 'freeResponse', order: 'matching', slots: 'matching', estimate: 'mcq' };

  /* A saved answer must still fit its card: lessons change, and a progress file can hold anything. */
  const picks = (value, size) => Array.isArray(value) && new Set(value).size === value.length && value.every(i => Number.isInteger(i) && i >= 0 && i < size);
  const SAVED = {
    choice: (a, value) => picks([value], a.options.length),
    multi: (a, value) => picks(value, a.options.length),
    number: (a, value) => typeof value === 'string',
    order: (a, value) => picks(value, a.items.length) && value.length === a.items.length,
    slots: (a, value) => Array.isArray(value) && value.length === a.solution.length && value.every(tile => a.tiles.includes(tile)),
    estimate: (a, value) => Number.isFinite(value),
    manipulate: (a, value) => isObject(value)
  };
  const fitsCard = (card, value) => value === undefined || !!(card.answer && SAVED[card.answer.kind] && SAVED[card.answer.kind](card.answer, value));

  /* The same holds for a saved figure. Free text comes from the author only, because figures draw it as markup.
     The code of an editor is the exception: it stays text. */
  function fitsParam(param, base, value) {
    if (param && param.typed) return typeof value === 'string' && value.length <= 6000;
    if (Array.isArray(base)) return Array.isArray(value) && value.length <= 64 && value.every(Number.isFinite);
    if (typeof base === 'string') return typeof value === 'string' && (param && param.options ? param.options.includes(value) : /^[\w-]{0,40}$/.test(value));
    return typeof value === typeof base && (typeof value !== 'number' || Number.isFinite(value));
  }

  /* ============================================================
     PART 1. Session: one learner moving through one lesson
     ============================================================ */
  /* Two cards with the same content still need two names. */
  function keyed(cards) {
    const seen = {};
    return cards.map(card => {
      let key = cardKey(card);
      seen[key] = (seen[key] || 0) + 1;
      if (seen[key] > 1) key = `${key}-${seen[key]}`;
      return { card, key };
    });
  }
  function optionOrder(card, seed) {
    const options = card.answer.options;
    return card.answer.keepOrder ? options.map((_, i) => i) : library().displayOrder(options.length, seed, options);
  }

  function createSession(options) {
    const { moduleId, topicId, spec } = options;
    const now = options.now || Date.now;
    const store = readStore();
    const id = keyOf(moduleId, topicId);
    let preview = !!options.deferSave;
    let record = preview ? JSON.parse(JSON.stringify(store.lessons[id] || blankRecord())) : (store.lessons[id] || (store.lessons[id] = blankRecord()));
    const cards = keyed(spec.cards);
    const attempts = [];
    const hints = [];
    const listeners = options.emit || (() => {});
    let visit = options.visit || library().newVisit(); /* options and tiles change places on every run */
    let index = 0;
    let earned = 0;

    /* A finished lesson starts a new run; an unfinished one resumes at the same card. */
    const at = cards.findIndex(c => c.key === record.at);
    const resumed = at > 0 ? Object.keys(record.run).length > 0 : at === 0 && Object.values(record.run).some(s => s.k);
    if (resumed) index = at; else record.run = {};
    record.total = cards.length;
    cards.forEach(({ card, key }) => { if (record.run[key] && !fitsCard(card, record.run[key].a)) delete record.run[key]; });

    const stateOf = i => record.run[cards[i].key] || (record.run[cards[i].key] = { s: 'open', t: 0 });
    const scored = card => !!card.answer && card.type !== 'predict';
    const once = card => card.type === 'predict' || (card.answer && card.answer.kind === 'estimate');
    /* With one option left, another try finds out nothing. */
    const triesFor = card => (card.answer.kind === 'choice' ? Math.min(OPEN_AFTER, card.answer.options.length - 1) : OPEN_AFTER);
    /* A skipped question stays open. It comes back after the last card. */
    const passed = i => api.isDone(i) || api.stateAt(i).k === true;
    const returned = () => passed(cards.length - 1);
    const finished = () => (returned() ? cards.length : index) - cards.filter((c, i) => (returned() || i < index) && !api.isDone(i)).length;
    const info = i => ({ moduleId, topicId, index: i, total: cards.length, key: cards[i].key, type: cards[i].card.type, kind: cards[i].card.answer ? cards[i].card.answer.kind : null });

    function save() {
      if (preview) return;
      record.at = cards[index].key;
      record.index = clamp(finished(), 0, cards.length - 1);
      record.updatedAt = now();
      writeStore();
    }

    /* A figure task is a warm-up for the question that follows it. It pays little and leaves accuracy,
       the answer streak, and topic mastery alone, because a sweep can hit the target by chance. */
    function figureTask(key, correct) {
      const isNew = record.first[key] === undefined;
      let paid = 0;
      let sounded = false;
      if (correct && isNew && !record.paid.includes(key)) {
        record.paid.push(key);
        const result = call(dep.game(), 'recordFigureTask');
        paid = (result && result.xpGained) || 0;
        sounded = !!result;
      }
      if (isNew) record.first[key] = correct ? 1 : 0;
      record.xp += paid;
      earned += paid;
      return { paid, sounded };
    }

    function firstAnswer(card, key, correct, state, extra) {
      if (preview) return { paid: 0, sounded: false };
      if (card.answer.kind === 'manipulate') return figureTask(key, correct);
      const field = card.source ? card.source.field : 'lesson';
      const position = card.source ? card.source.index : index;
      const difficulty = card.difficulty || 'medium';
      const conf = Number.isInteger(extra.conf) ? extra.conf : null;
      call(dep.telemetry(), 'recordAttempt', { moduleId, topicId, field, index: position, difficulty, correct, latencyMs: extra.latencyMs, hintUsed: !!state.h, conf, abandoned: false });

      const isNew = record.first[key] === undefined;
      const review = dep.review();
      let recovery = false;
      if (card.source && review && review.RENDERABLE && review.RENDERABLE[field]) {
        const due = !isNew && (call(review, 'getDueItems') || []).some(it => it.moduleId === moduleId && it.topicId === topicId && it.field === field && it.index === position);
        if (isNew || due || !correct) {
          recovery = !!call(review, 'isRecoveryAttempt', moduleId, topicId, field, position);
          const entry = { moduleId, topicId, field, index: position, correct };
          if (conf !== null) entry.conf = conf;
          review.recordAttempt(entry);
        }
      }

      const game = dep.game();
      let paid = 0;
      let sounded = false;
      if (correct && isNew && !record.paid.includes(key)) {
        record.paid.push(key);
        if (game) {
          const result = call(game, 'recordCorrectAnswer', difficulty, REWARD_TYPE[field] || KIND_TYPE[card.answer.kind], topicId, moduleId);
          paid = (result && result.xpGained) || 0;
          sounded = true;
          if (card.source) {
            const bonus = call(dep.engagement(), 'evaluateBonus', { moduleId, topicId, field, difficulty, correct: true, hintUsed: !!state.h, isRecovery: recovery });
            if (bonus && bonus.xpBonus) paid += bonus.xpBonus;
          }
        }
      } else if (!correct && isNew && game && !extra.asked && card.answer.kind !== 'estimate') { call(game, 'recordWrongAnswer'); sounded = true; }
      if (isNew) record.first[key] = correct ? 1 : 0;
      record.xp += paid;
      earned += paid;
      return { paid, sounded };
    }

    const api = {
      moduleId, topicId, spec, resumed, attempts, hints,
      get index() { return index; },
      get total() { return cards.length; },
      get card() { return cards[index].card; },
      get key() { return cards[index].key; },
      get visit() { return visit; },
      get state() { return stateOf(index); },
      get earned() { return earned; },
      get preview() { return preview; },
      get wasComplete() { return record.completed; },
      cardAt: i => cards[i].card,
      stateAt: i => record.run[cards[i].key] || { s: 'open', t: 0 },
      isDone: (i = index) => DONE.includes(api.stateAt(i).s),
      scored,

      /* Whether every card has been passed once. What is left then are the skipped questions. */
      get returned() { return returned(); },
      get canSkip() { return scored(api.card) && !api.isDone() && !returned(); },
      progress: () => finished() / cards.length,
      secondsLeft: () => cards.reduce((sum, c, i) => sum + (i === index && api.isDone() ? 5 : !api.isDone(i) && (i >= index || api.stateAt(i).k) ? library().secondsFor(c.card) : 0), 0),

      /* The card that follows, or -1 after the last one. */
      next() {
        if (index < cards.length - 1 && !returned()) return index + 1;
        const open = cards.findIndex((c, i) => i !== index && !api.isDone(i));
        return open < 0 && scored(api.card) && !api.isDone() ? index : open;
      },

      submit(value, extra = {}) {
        const card = api.card;
        const state = api.state;
        if (!card.answer || DONE.includes(state.s)) return null;
        const result = grade(card, value);
        if (result.invalid) return result;
        state.t += 1;
        state.a = value;
        const first = state.t === 1;
        if (card.type === 'predict') state.s = 'guess';
        else if (result.correct) state.s = 'right';
        else if (once(card)) state.s = 'missed';
        const reward = first && scored(card) ? firstAnswer(card, api.key, result.correct, state, extra) : { paid: 0, sounded: false };
        attempts.push({ correct: result.correct, answerText: answerText(card, value), feedback: result.correct ? '' : result.message, cardTitle: card.title || card.question || '', kind: card.answer.kind, at: now() });
        if (attempts.length > 8) attempts.shift();
        const open = state.s === 'open';
        const out = Object.assign({ tries: state.t, done: !open, canShow: open && state.t >= WALK_AFTER, explain: open && state.t >= triesFor(card) }, result, reward);
        save();
        if (!preview) listeners('attempt', Object.assign(info(index), { correct: result.correct, tries: state.t, scored: scored(card), answerText: answerText(card, value) }));
        return out;
      },

      /* The learner asked for the walkthrough. This never counts as a correct answer. */
      reveal() {
        const state = api.state;
        if (scored(api.card) && !state.t) { state.t = 1; firstAnswer(api.card, api.key, false, state, { asked: true }); }
        state.s = 'shown';
        save();
      },

      hint() {
        const state = api.state;
        if (!api.card.hint) return '';
        if (!state.h) { state.h = true; hints.push(api.card.hint); save(); }
        return api.card.hint;
      },

      skip() {
        if (!api.canSkip) return false;
        api.state.k = true;
        save();
        return true;
      },

      /* Cards without an answer count as read when the learner moves on. */
      settle() { const state = api.state; if (!DONE.includes(state.s)) { state.s = 'seen'; save(); } },

      go(i) {
        const next = clamp(i, 0, cards.length - 1);
        if (next > index && !passed(index)) return false;
        index = next;
        hints.length = 0;
        if (api.stateAt(index).h && api.card.hint) hints.push(api.card.hint);
        save();
        listeners('card', info(index));
        return true;
      },

      /* Shows any card at once. Past an unanswered card the session becomes a preview that saves nothing. */
      jump(i) {
        const to = clamp(Math.trunc(Number(i)) || 0, 0, cards.length - 1);
        const open = cards.slice(0, to).some((_, k) => !api.isDone(k));
        if (open && !preview) { record = JSON.parse(JSON.stringify(record)); preview = true; }
        index = to;
        hints.length = 0;
        save();
        listeners('card', Object.assign(info(index), { preview }));
        return to;
      },

      restart() {
        if (preview) {
          const live = readStore();
          record = live.lessons[id] || (live.lessons[id] = blankRecord());
          record.total = cards.length;
          preview = false;
        }
        record.run = {};
        visit = library().newVisit();
        index = 0;
        attempts.length = 0;
        hints.length = 0;
        earned = 0;
        save();
        listeners('card', info(0));
      },

      summary() {
        const questions = cards.map((c, i) => ({ card: c.card, index: i, state: api.stateAt(i) })).filter(q => scored(q.card));
        const right = questions.filter(q => q.state.s === 'right' && q.state.t === 1);
        const missed = questions.filter(q => !right.includes(q));
        const rank = q => (q.state.s === 'shown' ? 100 : 0) + q.state.t;
        return {
          questions: questions.length, firstTry: right.length, withHint: right.filter(q => q.state.h).length,
          outcomes: questions.map(q => (right.includes(q) ? 'first' : q.state.s === 'right' ? 'later' : 'shown')),
          weak: missed.slice().sort((a, b) => rank(b) - rank(a))[0] || null, earned
        };
      },

      /* Marks the lesson complete. The topic mark and the completion reward happen once, ever. */
      finish() {
        const summary = api.summary();
        const isNew = !record.completed;
        if (preview) return Object.assign(summary, { earned: 0, isNew: false, preview: true });
        if (isNew) {
          record.completed = true;
          record.completedAt = now();
          const gained = call(dep.game(), 'addXP', 0, 'learn', COMPLETION_XP);
          if (Number.isFinite(gained)) { record.xp += gained; earned += gained; }
        }
        record.runs += 1;
        record.run = {};
        record.at = null;
        record.index = 0;
        record.updatedAt = now();
        writeStore();
        if (isNew && !topicMarked(moduleId, topicId)) call(dep.engine(), 'markTopicComplete', moduleId, topicId);
        summary.earned = isNew ? record.xp : earned;
        summary.isNew = isNew;
        listeners('complete', { moduleId, topicId, questions: summary.questions, firstTry: summary.firstTry, earned: summary.earned, isNew });
        return summary;
      }
    };
    if (!options.deferSave) save();
    return api;
  }

  function topicMarked(moduleId, topicId) {
    const said = call(dep.engine(), 'isTopicComplete', moduleId, topicId);
    if (typeof said === 'boolean') return said;
    try {
      const saved = JSON.parse(root.localStorage.getItem('math_hero_progress')) || {};
      return !!(saved[keyOf(moduleId, topicId)] && saved[keyOf(moduleId, topicId)].completed);
    } catch (error) { return false; }
  }

  /* ============================================================
     Events
     ============================================================ */
  const handlers = { card: new Set(), attempt: new Set(), complete: new Set() };
  function on(event, fn) {
    if (!handlers[event] || typeof fn !== 'function') return () => {};
    handlers[event].add(fn);
    return () => handlers[event].delete(fn);
  }
  function emit(event, detail) {
    handlers[event].forEach(fn => { try { fn(detail); } catch (error) { if (root.console) root.console.error(error); } });
  }

  /* ============================================================
     PART 2. View helpers
     ============================================================ */
  const MATH = /\$\$([\s\S]*?)\$\$|\$((?:\\\$|[^$])+?)\$([.,;:?!)]*)/g;

  /* Same delimiters as renderAllMath in js/engine.js, applied to the string before it reaches the page. */
  function tex(html, options) {
    const katex = root.katex;
    const clean = String(html === undefined || html === null ? '' : html).replace(/\$\s*\?\s*\$/g, '?');
    if (!katex) return clean;
    return clean.replace(MATH, (match, block, inline, after = '') => {
      const source = (block === undefined ? inline : block).replace(/&amp;lt;|&lt;/g, '\\lt ').replace(/&amp;gt;|&gt;/g, '\\gt ').replace(/&amp;/g, '&').trim();
      try {
        const math = katex.renderToString(root.MathTex ? root.MathTex.stack(source) : source, Object.assign({ displayMode: block !== undefined, throwOnError: false, strict: 'ignore' }, options));
        /* A browser may break the line before a comma that follows a formula. A formula in one piece keeps its punctuation.
           In a longer one, which may wrap, the punctuation goes into the last piece. */
        if (!after) return math;
        if (math.split('class="katex-base"').length === 2) return `<span class="lr-keep">${math}${after}</span>`;
        return math.endsWith('</span></span></span>') ? `${math.slice(0, -21)}<span class="lr-punct">${after}</span></span></span></span>` : math + after;
      } catch (error) { return match; }
    });
  }
  const speech = html => library().plainText(html).replace(/\$/g, '').replace(/\\(?:d?frac)\{([^{}]*)\}\{([^{}]*)\}/g, '$1 over $2').replace(/\\[a-zA-Z]+/g, m => ` ${m.slice(1)} `).replace(/[{}\\]/g, '').replace(/\s+/g, ' ').trim();
  const escape = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const icon = (paths, extra = '') => `<svg class="icon${extra}" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const ICONS = {
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
    back: icon('<path d="M15 5l-7 7 7 7"/>'),
    hint: icon('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
    check: icon('<path class="lr-draw" pathLength="1" d="M5 12.5l4.6 4.6L19 7.4"/>'),
    retry: icon('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.6h4.6"/>'),
    miss: icon('<path d="M7 12h10"/>'),
    book: icon('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 21H20"/>'),
    ask: icon('<path d="M4 5h16v11H11l-4.5 4V16H4z"/><path d="M9.8 9.2a2.2 2.2 0 1 1 3 2.1c-.6.2-.8.5-.8 1"/><path d="M12 14h.01"/>'),
    sound: icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>'),
    up: icon('<path d="M6 14l6-6 6 6"/>'),
    down: icon('<path d="M6 10l6 6 6-6"/>'),
    grip: icon('<path class="solid" d="M9 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-6 5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-6 5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>'),
    target: icon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
    erase: icon('<path d="M9 6h11v12H9l-5-6zM12.5 9.5l4 5M16.5 9.5l-4 5"/>'),
    bulb: null
  };
  ICONS.bulb = ICONS.hint;

  const motion = () => root.MotionKit;
  const reduced = () => (motion() ? motion().reduced() : !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches));
  function animate(el, frames, options) {
    if (!el) return { finished: Promise.resolve(), stop() {} };
    if (motion()) return motion().animate(el, frames, options);
    return { finished: Promise.resolve(), stop() {} };
  }
  const stagger = (els, frames, options) => { if (motion() && els.length) motion().stagger(els, frames, options); };
  const wait = ms => new Promise(resolve => setTimeout(resolve, reduced() ? 0 : ms));

  /* Moves an element in the document and lets it travel from its old place to the new one. */
  function flip(el, change, spring = 'snap') {
    const a = el.getBoundingClientRect();
    change();
    const b = el.getBoundingClientRect();
    const x = a.left + a.width / 2 - b.left - b.width / 2;
    const y = a.top + a.height / 2 - b.top - b.height / 2;
    el.style.transform = '';
    if (Math.abs(x) + Math.abs(y) > 1) animate(el, { x: [x, 0], y: [y, 0] }, { spring });
  }

  const LETTERS = 'ABCDEFGH';
  const touchFirst = () => !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches) || (root.navigator && root.navigator.maxTouchPoints > 0 && root.innerWidth < 900);
  let uid = 0;
  let view = null;          // the open lesson
  let ticket = 0;

  /* ============================================================
     PART 2. Answer controls. Each returns { value, ready, lock, retry, key }.
     ============================================================ */
  const CONTROLS = {
    choice: options, multi: options, number, order, slots, estimate, manipulate
  };

  function options(host, card, state, change) {
    const a = card.answer;
    const multi = a.kind === 'multi';
    const order = view.order;
    const name = `lr-opt-${++uid}`;
    const short = a.options.length % 2 === 0 && a.options.every(o => library().plainText(o.text).replace(/[$\\{}]/g, '').length <= (/<code/.test(o.text) ? 8 : 13) && !/frac|begin/.test(o.text));
    host.innerHTML = `<div class="lr-options" data-short="${short}" role="${multi ? 'group' : 'radiogroup'}" aria-labelledby="${view.labelId}">${order.map((i, k) => `
      <label class="lr-opt" data-i="${i}">
        <input class="lr-opt-input" type="${multi ? 'checkbox' : 'radio'}" name="${name}" value="${i}">
        <span class="lr-opt-face"><span class="lr-key" aria-hidden="true">${LETTERS[k]}</span><span class="lr-opt-text">${tex(a.options[i].text)}</span><span class="lr-opt-mark"></span></span>
      </label>`).join('')}</div>`;
    const labels = [...host.querySelectorAll('.lr-opt')];
    const input = label => label.querySelector('input');
    const labelFor = i => labels.find(l => Number(l.dataset.i) === i);
    const picked = () => labels.filter(l => input(l).checked).map(l => Number(l.dataset.i));
    const mark = (label, tone, words) => {
      label.dataset.state = tone;
      label.querySelector('.lr-opt-mark').innerHTML = `${tone === 'miss' ? ICONS.miss : ICONS.check}<span class="visually-hidden">${words}</span>`;
    };
    host.addEventListener('change', change);
    const right = () => a.options.map((o, i) => (o.correct ? i : -1)).filter(i => i >= 0);
    const control = {
      value: () => (multi ? picked().sort((x, y) => x - y) : picked()[0]),
      ready: () => picked().length > 0,
      focal: () => labelFor(picked()[0]) || labels[0],
      lock(status, value) {
        labels.forEach(l => { input(l).disabled = true; });
        const chosen = [].concat(value === undefined || value === null ? [] : value);
        chosen.forEach(i => { const l = labelFor(i); if (l) input(l).checked = true; });
        if (status === 'guess' || status === 'missed') chosen.filter(i => !right().includes(i)).forEach(i => mark(labelFor(i), 'miss', 'Your guess'));
        right().forEach(i => mark(labelFor(i), status === 'right' || chosen.includes(i) ? 'right' : 'answer', status === 'right' ? 'Correct' : 'The answer'));
        labels.filter(l => !l.dataset.state).forEach(l => { l.dataset.state = 'off'; });
      },
      miss(result) {
        const wrong = multi ? (result.detail ? result.detail.wrong : []) : picked();
        wrong.forEach(i => { mark(labelFor(i), 'miss', 'Not this one'); animate(labelFor(i).querySelector('.lr-opt-face'), { x: [0, -6, 6, -3, 0] }, { duration: 260 }); });
        labels.forEach(l => { input(l).disabled = true; });
      },
      retry() {
        labels.forEach(l => {
          const tried = l.dataset.state === 'miss';
          input(l).disabled = tried;
          if (tried) input(l).checked = false;
          else if (!multi) input(l).checked = false;
        });
        const next = labels.find(l => !input(l).disabled);
        if (next) input(next).focus({ preventScroll: true });
      },
      key(event) {
        const code = event.key.length === 1 ? event.key.toUpperCase() : '';
        const k = /^[1-9]$/.test(code) ? Number(code) - 1 : LETTERS.indexOf(code || '-');
        const label = labels[k];
        if (!label || input(label).disabled) return false;
        input(label).checked = multi ? !input(label).checked : true;
        change();
        return true;
      }
    };
    return control;
  }

  function number(host, card, state, change) {
    const a = card.answer;
    const touch = touchFirst();
    const hintText = `${card.question || ''} ${card.body || ''}`;
    const wantsPi = /\\pi|π/.test(hintText);
    const wantsRoot = /\\sqrt|√/.test(hintText);
    host.innerHTML = `<div class="lr-number">
        <span class="lr-field"><input class="lr-input" type="text" ${touch ? 'inputmode="none"' : 'inputmode="decimal"'} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Your answer${a.unit ? ` in ${escape(speech(a.unit))}` : ''}" aria-describedby="${view.labelId}">${a.unit ? `<span class="lr-unit">${tex(a.unit)}</span>` : ''}</span>
        <p class="lr-reads" aria-live="polite"></p></div>`;
    const input = host.querySelector('input');
    const reads = host.querySelector('.lr-reads');
    const update = () => {
      const v = library().parseNumber(input.value);
      reads.textContent = v !== null && /[/√π^×*]/.test(input.value) ? `reads as ${Number(v.toPrecision(6))}` : '';
      change();
    };
    input.addEventListener('input', update);
    if (touch) {
      const extra = [wantsPi && 'π', wantsRoot && '√'].filter(Boolean);
      const keys = ['7', '8', '9', 'erase', '4', '5', '6', '/', '1', '2', '3', '−', '0', '.'].concat(extra, extra.length < 2 ? ['clear'] : []);
      const face = { erase: ICONS.erase, '/': '<span class="lr-frac" aria-hidden="true"><i></i><i></i></span>', clear: 'Clear' };
      const names = { erase: 'Delete', '/': 'Fraction bar', '−': 'Minus', '.': 'Decimal point', π: 'Pi', '√': 'Square root' };
      view.pad.innerHTML = keys.map(k => `<button type="button" class="lr-padkey" data-k="${k}"${names[k] ? ` aria-label="${names[k]}"` : ''}${/^(?:erase|clear|\/|−|π|√)$/.test(k) ? ' data-soft' : ''}${k === '0' && !extra.length ? ' data-wide' : ''}>${face[k] || k}</button>`).join('');
      view.pad.hidden = false;
      /* The field keeps the focus, or the browser moves the caret to the start and digits arrive in reverse. */
      view.pad.onmousedown = event => event.preventDefault();
      view.pad.onclick = event => {
        const button = event.target.closest('button');
        if (!button || input.disabled) return;
        const k = button.dataset.k;
        const from = input.selectionStart === null ? input.value.length : input.selectionStart;
        const to = input.selectionEnd === null ? from : input.selectionEnd;
        if (k === 'clear') input.value = '';
        else if (k === 'erase') { const start = from === to ? Math.max(0, from - 1) : from; input.value = input.value.slice(0, start) + input.value.slice(to); input.setSelectionRange(start, start); }
        else { input.value = input.value.slice(0, from) + k + input.value.slice(to); input.setSelectionRange(from + 1, from + 1); }
        update();
        uncover(field); /* a long question can leave the field behind the keypad */
      };
    }
    const field = host.querySelector('.lr-field');
    const openPad = () => {
      if (!touch || input.disabled || !view.pad.hidden) return;
      view.pad.hidden = false;
      measure();
      uncover(field);
    };
    /* A keypad that was folded away to show the question comes back with a tap on the field. */
    field.addEventListener('click', () => { input.focus({ preventScroll: true }); openPad(); });
    input.addEventListener('focus', openPad);
    return {
      value: () => input.value.trim(),
      ready: () => input.value.trim().length > 0,
      focal: () => field,
      focus: () => { if (!touch) input.focus({ preventScroll: true }); },
      lock(status, value) {
        input.disabled = true;
        view.pad.hidden = true;
        if (value !== undefined) input.value = value;
        if (status === 'shown' || status === 'guess' && !grade(card, value).correct) reads.innerHTML = `The answer is <strong>${escape(withUnit(Number(library().parseNumber(a.accept[0]).toPrecision(8)), speech(a.unit || '')))}</strong>.`;
        field.dataset.state = status === 'right' || (status === 'guess' && grade(card, value).correct) ? 'right' : 'miss';
      },
      miss() { field.dataset.state = 'miss'; input.disabled = true; animate(field, { x: [0, -6, 6, -3, 0] }, { duration: 260 }); },
      retry() { field.dataset.state = ''; input.disabled = false; openPad(); input.focus({ preventScroll: true }); input.select(); },
      invalid(message) { reads.textContent = message; }
    };
  }

  function order(host, card, state, change) {
    const a = card.answer;
    const start = library().displayOrder(a.items.length, `${view.session.key}:order:${view.session.visit}`);
    let sequence = Array.isArray(state.a) && state.a.length === a.items.length ? state.a.slice() : start.every((v, i) => v === i) ? start.slice(1).concat(start[0]) : start.slice();
    host.innerHTML = `<ol class="lr-order" aria-labelledby="${view.labelId}">${sequence.map(i => `
      <li class="lr-row" data-i="${i}">
        <span class="lr-grip" aria-hidden="true">${ICONS.grip}</span>
        <span class="lr-row-text">${tex(a.items[i])}</span>
        <span class="lr-moves">
          <button type="button" class="lr-move" data-by="-1" aria-label="Move up: ${escape(speech(a.items[i]))}">${ICONS.up}</button>
          <button type="button" class="lr-move" data-by="1" aria-label="Move down: ${escape(speech(a.items[i]))}">${ICONS.down}</button>
        </span>
      </li>`).join('')}</ol>`;
    const list = host.querySelector('.lr-order');
    const rows = () => [...list.children];
    let locked = false;
    const refresh = () => {
      sequence = rows().map(r => Number(r.dataset.i));
      rows().forEach((r, i, all) => {
        r.querySelector('[data-by="-1"]').disabled = locked || i === 0;
        r.querySelector('[data-by="1"]').disabled = locked || i === all.length - 1;
      });
    };
    /* Reorders the list and lets every row travel to its new place. */
    const place = (row, to) => {
      const before = new Map(rows().map(r => [r, r.getBoundingClientRect().top]));
      const others = rows().filter(r => r !== row);
      list.insertBefore(row, others[to] || null);
      rows().forEach(r => {
        r.style.transform = '';
        const y = before.get(r) - r.getBoundingClientRect().top;
        if (Math.abs(y) > 1) animate(r, { y: [y, 0] }, { spring: 'snap' });
      });
      rows().forEach(r => delete r.dataset.state);
      refresh();
      change();
    };
    list.addEventListener('click', event => {
      const button = event.target.closest('.lr-move');
      if (!button || locked) return;
      const row = button.closest('.lr-row');
      const to = rows().indexOf(row) + Number(button.dataset.by);
      place(row, to);
      announce(`Moved to position ${to + 1} of ${a.items.length}.`);
      (button.disabled ? row.querySelector('.lr-move:not(:disabled)') : button).focus({ preventScroll: true });
    });
    list.addEventListener('pointerdown', event => {
      const row = event.target.closest('.lr-row');
      if (!row || locked || event.button || event.target.closest('.lr-move')) return;
      /* A finger drags by the grip, so the rest of the row can still scroll the card. */
      if (event.pointerType === 'touch' && !event.target.closest('.lr-grip')) return;
      event.preventDefault();
      const boxes = rows().map(r => r.getBoundingClientRect());
      const from = rows().indexOf(row);
      const gap = boxes.length > 1 ? boxes[1].top - boxes[0].bottom : 0;
      let to = from;
      row.setPointerCapture(event.pointerId);
      row.classList.add('is-dragging');
      const move = e => {
        const y = e.clientY - event.clientY;
        const middle = boxes[from].top + boxes[from].height / 2 + y;
        to = boxes.reduce((n, b, i) => n + (i !== from && middle > b.top + b.height / 2 ? 1 : 0), 0);
        row.style.transform = `translateY(${y}px) scale(1.02) rotate(${clamp((e.movementY || 0) * 0.12, -1.2, 1.2)}deg)`;
        rows().forEach((r, i) => {
          if (r === row) return;
          const shift = i > from && i <= to ? -1 : i < from && i >= to ? 1 : 0;
          r.style.transform = shift ? `translateY(${shift * (boxes[from].height + gap)}px)` : '';
        });
      };
      const end = () => {
        row.removeEventListener('pointermove', move);
        row.classList.remove('is-dragging');
        place(row, to);
      };
      row.addEventListener('pointermove', move);
      row.addEventListener('pointerup', end, { once: true });
      row.addEventListener('pointercancel', end, { once: true });
    });
    refresh();
    return {
      value: () => sequence.slice(),
      ready: () => true,
      focal: () => list,
      lock(status, value) {
        locked = true;
        if (status === 'shown') a.items.forEach((_, i) => list.appendChild(rows().find(r => Number(r.dataset.i) === i)));
        else if (Array.isArray(value)) value.forEach(i => list.appendChild(rows().find(r => Number(r.dataset.i) === i)));
        list.dataset.locked = 'true';
        refresh();
        rows().forEach(r => { r.dataset.state = status === 'right' ? 'right' : 'answer'; });
      },
      miss(result) {
        const at = result.detail ? result.detail.at : 0;
        rows().forEach((r, i) => { r.dataset.state = i < at ? 'right' : i === at ? 'miss' : ''; });
        locked = true;
        refresh();
        animate(rows()[at], { x: [0, -6, 6, -3, 0] }, { duration: 260 });
      },
      retry() { locked = false; refresh(); const b = list.querySelector('.lr-move:not(:disabled)'); if (b) b.focus({ preventScroll: true }); }
    };
  }

  /* Bare numbers and symbols on a tile are typeset like the formula they complete. */
  const isFormula = tile => !tile.includes('<code') && (library().parseNumber(tile) !== null || /[\\^_=]/.test(tile) || /^(?!.*[a-z]{2})[\da-z\s.,+\-−*/()<>|!']{1,16}$/i.test(tile));
  const tileTex = tile => tex(!tile.includes('$') && isFormula(tile) ? `$${tile.replace(/−/g, '-').replace(/\*/g, '\\cdot ')}$` : tile);

  /* Authors tend to list the right tiles first. The tray never shows them in the order of the gaps. */
  function trayOrder(tiles, solution, seed) {
    const leads = order => solution.every((want, i) => tiles[order[i]] === want);
    let order = tiles.map((_, i) => i);
    for (let n = 0; n < 24; n += 1) {
      order = library().displayOrder(tiles.length, `${seed}:${n}`);
      if (!leads(order)) return order;
    }
    return leads(order) ? order.reverse() : order;
  }

  function slots(host, card, state, change) {
    const a = card.answer;
    const longest = Math.max(...a.tiles.map(t => library().plainText(t).replace(/\\[a-zA-Z]+/g, 'x').replace(isFormula(t) ? /[${}\s]/g : /[${}]/g, '').length));
    const width = clamp(0.6 * longest + 1.3, 2.4, 11).toFixed(2);
    /* KaTeX keeps the space; the drop target is laid over it. A fraction needs a taller space, or the target covers its bar. */
    const strut = formula => (/\\[dt]?frac/.test(formula) ? '\\rule[-0.98em]{0em}{2.5em}' : '\\rule[-0.62em]{0em}{1.9em}');
    let template = a.template.replace(/\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$])+?\$/g, m => m.replace(/\{(\d+)\}/g, (all, i) => (a.solution[i] === undefined ? all : `{\\htmlData{slot=${i}}{${strut(m)}\\hspace{${width}em}}}`)));
    template = template.replace(/\{(\d+)\}/g, (all, i) => (a.solution[i] === undefined ? all : `<span class="lr-hole" data-slot="${i}" style="width:${width}em"></span>`));
    host.innerHTML = `<div class="lr-slots"><div class="lr-template">${tex(template, { trust: true, output: 'html' })}</div>
      <div class="lr-tray" role="group" aria-label="Tiles">${trayOrder(a.tiles, a.solution, `${view.session.key}:tiles:${view.session.visit}`).map(i => `<span class="lr-seat" data-seat="${i}"><button type="button" class="lr-tile" data-tile="${i}"><span>${tileTex(a.tiles[i])}</span></button></span>`).join('')}</div></div>`;
    host.querySelectorAll('.katex-html').forEach(el => el.removeAttribute('aria-hidden'));
    const tray = host.querySelector('.lr-tray');
    const holes = a.solution.map((_, i) => {
      const holder = host.querySelector(`[data-slot="${i}"]`);
      holder.classList.add('lr-holder');
      const hole = doc.createElement('span');
      hole.className = 'lr-slot';
      hole.setAttribute('role', 'group');
      hole.setAttribute('aria-label', `Gap ${i + 1}, empty`);
      holder.appendChild(hole);
      return hole;
    });
    const tiles = [...host.querySelectorAll('.lr-tile')];
    const seat = tile => tray.querySelector(`[data-seat="${tile.dataset.tile}"]`);
    let locked = false;
    const text = tile => a.tiles[Number(tile.dataset.tile)];
    const refresh = () => {
      holes.forEach((hole, i) => {
        const tile = hole.firstElementChild;
        hole.setAttribute('aria-label', `Gap ${i + 1}, ${tile ? speech(text(tile)) : 'empty'}`);
        hole.classList.toggle('is-full', !!tile);
      });
      tiles.forEach(tile => {
        const at = holes.indexOf(tile.parentElement);
        tile.setAttribute('aria-label', at < 0 ? `${speech(text(tile))}. Place in the next gap.` : `${speech(text(tile))}, in gap ${at + 1}. Take it out.`);
      });
      change();
    };
    const send = (tile, target) => {
      const resident = target.classList.contains('lr-slot') ? target.firstElementChild : null;
      if (resident && resident !== tile) {
        const home = holes.includes(tile.parentElement) ? tile.parentElement : seat(resident);
        flip(resident, () => home.appendChild(resident));
      }
      flip(tile, () => target.appendChild(tile));
      if (target.classList.contains('lr-slot')) delete target.dataset.state;
      refresh();
    };
    const tap = tile => {
      if (locked) return;
      if (holes.includes(tile.parentElement)) { delete tile.parentElement.dataset.state; send(tile, seat(tile)); return; }
      const open = holes.find(h => !h.firstElementChild);
      if (open) { send(tile, open); announce(`${speech(text(tile))} placed in gap ${holes.indexOf(open) + 1}.`); }
    };
    tiles.forEach(tile => {
      let dragged = false;
      tile.addEventListener('click', event => { if (dragged) { dragged = false; event.preventDefault(); return; } tap(tile); tile.focus({ preventScroll: true }); });
      tile.addEventListener('pointerdown', event => {
        if (locked || event.button) return;
        dragged = false;
        let tilt = 0;
        let over = null;
        tile.setPointerCapture(event.pointerId);
        const move = e => {
          const x = e.clientX - event.clientX;
          const y = e.clientY - event.clientY;
          if (!dragged && Math.hypot(x, y) < 6) return;
          dragged = true;
          tile.classList.add('is-dragging');
          tilt = tilt * 0.8 + clamp((e.movementX || 0) * 1.1, -14, 14) * 0.2;
          tile.style.transform = `translate(${x}px, ${y}px) rotate(${tilt.toFixed(2)}deg) scale(1.04)`;
          over = holes.find(h => {
            const b = h.getBoundingClientRect();
            return e.clientX > b.left - 16 && e.clientX < b.right + 16 && e.clientY > b.top - 20 && e.clientY < b.bottom + 20;
          }) || null;
          holes.forEach(h => h.classList.toggle('is-over', h === over));
        };
        const end = () => {
          tile.removeEventListener('pointermove', move);
          tile.removeEventListener('pointerup', end);
          tile.removeEventListener('pointercancel', end);
          tile.classList.remove('is-dragging');
          holes.forEach(h => h.classList.remove('is-over'));
          if (dragged) send(tile, over || seat(tile));
        };
        tile.addEventListener('pointermove', move);
        tile.addEventListener('pointerup', end);
        tile.addEventListener('pointercancel', end);
      });
    });
    const fill = values => {
      tiles.forEach(t => seat(t).appendChild(t));
      values.forEach((v, i) => { const t = tiles.find(x => text(x) === v && !holes.includes(x.parentElement)); if (t) holes[i].appendChild(t); });
    };
    refresh();
    return {
      value: () => holes.map(h => (h.firstElementChild ? text(h.firstElementChild) : null)),
      ready: () => holes.every(h => h.firstElementChild),
      focal: () => host.querySelector('.lr-template'),
      lock(status, value) {
        locked = true;
        fill(status === 'shown' || !Array.isArray(value) ? a.solution : value);
        refresh();
        tiles.forEach(t => { t.disabled = true; });
        holes.forEach(h => { h.dataset.state = status === 'shown' ? 'answer' : 'right'; });
        tray.dataset.locked = 'true';
      },
      miss(result) {
        locked = true;
        const wrong = result.detail ? result.detail.wrong : [];
        holes.forEach((h, i) => { h.dataset.state = wrong.includes(i) ? 'miss' : 'right'; });
        wrong.forEach(i => animate(holes[i], { x: [0, -6, 6, -3, 0] }, { duration: 260 }));
      },
      retry() {
        locked = false;
        holes.forEach(h => { const t = h.firstElementChild; const wrong = h.dataset.state === 'miss'; delete h.dataset.state; if (wrong && t) flip(t, () => seat(t).appendChild(t)); });
        refresh();
        const next = tray.querySelector('.lr-tile');
        if (next) next.focus({ preventScroll: true });
      },
      key(event) {
        const tile = tiles[Number(event.key) - 1];
        if (!tile || locked) return false;
        tap(tile);
        return true;
      }
    };
  }

  function estimate(host, card, state, change) {
    const a = card.answer;
    /* The slider rests at the low end on every card, so its position says nothing about the answer. */
    const step = a.step || Number(((a.max - a.min) / 100).toPrecision(1));
    const places = Math.max((String(step).split('.')[1] || '').length, 0);
    const show = v => escape(withUnit(Number(v).toFixed(places), speech(a.unit || '')));
    const at = v => clamp((v - a.min) / (a.max - a.min), 0, 1);
    host.innerHTML = `<div class="lr-est" style="--at:0">
        <output class="lr-est-value" data-empty="true">Slide to estimate</output>
        <div class="lr-est-rail"><span class="lr-est-band" style="--from:${at(a.value - a.tolerance)};--to:${at(a.value + a.tolerance)}"></span><span class="lr-est-fill"></span>
          <input type="range" min="${a.min}" max="${a.max}" step="${step}" value="${a.min}" aria-labelledby="${view.labelId}">
          <span class="lr-est-truth" aria-hidden="true"><i></i></span></div>
        <div class="lr-est-ends" aria-hidden="true"><span>${show(a.min)}</span><span>${show(a.max)}</span></div></div>`;
    const box = host.querySelector('.lr-est');
    const input = host.querySelector('input');
    const output = host.querySelector('output');
    let touched = false;
    const update = () => {
      touched = true;
      box.style.setProperty('--at', at(Number(input.value)));
      output.dataset.empty = 'false';
      output.innerHTML = show(input.value);
      input.setAttribute('aria-valuetext', withUnit(Number(input.value).toFixed(places), speech(a.unit || '')));
      change();
    };
    input.addEventListener('input', update);
    input.addEventListener('pointerup', () => { if (!touched) update(); });
    return {
      value: () => Number(input.value),
      ready: () => touched,
      focal: () => box,
      lock(status, value, live) {
        if (value !== undefined) { input.value = value; update(); }
        input.disabled = true;
        box.dataset.state = Math.abs(Number(input.value) - a.value) <= a.tolerance ? 'right' : 'miss';
        const flag = box.querySelector('.lr-est-truth');
        flag.style.setProperty('--truth', at(a.value));
        flag.querySelector('i').innerHTML = show(a.value);
        /* The marker leaves from the learner's estimate and stops at the true value. */
        if (live && motion()) motion().tween(at(Number(input.value)), at(a.value), { spring: 'settle', onUpdate: v => flag.style.setProperty('--truth', v) });
      }
    };
  }

  function manipulate(host, card) {
    host.innerHTML = `<p class="lr-goal"><span class="lr-goal-icon">${ICONS.target}</span><span>${tex(card.answer.prompt)}</span></p>`;
    const line = host.querySelector('.lr-goal');
    const reached = () => {
      const handle = view.figure;
      const known = root.MathWidgets && call(root.MathWidgets, 'get', card.figure.widget);
      if (!handle) return false;
      const s = Object.assign({}, call(handle, 'getState'));
      return goalMet(card.answer.goal, known && known.derive ? Object.assign({}, known.derive(s), s) : s, known);
    };
    return {
      value: () => ({ reached: reached() }),
      ready: () => true,
      focal: () => view.stage.querySelector('.lr-figure') || line,
      lock(status) { line.dataset.state = status === 'right' ? 'right' : 'answer'; if (status === 'right') line.querySelector('.lr-goal-icon').innerHTML = ICONS.check; },
      /* An editor answers a miss with the tests that failed. */
      miss() { call(view.figure, 'missed'); },
      retry() {}
    };
  }

  /* Values that satisfy a goal, so the walkthrough can move the figure there. */
  function goalState(goal, definition, state) {
    if (goal.all) return Object.assign({}, ...goal.all.map(g => goalState(g, definition, state)));
    if (goal.any) return goalState(goal.any[0], definition, state);
    if (goal.named) {
      const named = definition && definition.goals && definition.goals[goal.named];
      const solution = named && (typeof named.solution === 'function' ? named.solution(state || {}) : named.solution);
      return solution || (named && named.goal && goalState(named.goal, definition, state)) || {};
    }
    if (goal.near !== undefined) return { [goal.state]: goal.near };
    if (goal.between) return { [goal.state]: (goal.between[0] + goal.between[1]) / 2 };
    return { [goal.state]: goal.is };
  }

  /* ============================================================
     PART 2. The frame around the card
     ============================================================ */
  /* The narration reads what has just appeared, when the learner has turned it on. */
  const voice = () => root.LessonNarration;
  const narrate = parts => { if (view && view.stage) call(voice(), 'show', view.stage, parts); };
  const wholeCard = () => {
    const { card, state } = view.session;
    const parts = view.phase === 'finished' ? [] : voice().cardParts(card, { steps: Math.max(1, state.n || 0), open: (state.n || 0) > 0 || !!card.answer || DONE.includes(state.s) });
    const said = view.sheet.hidden ? [] : view.said || [];
    return parts.concat(said);
  };

  const announce = text => { if (view && view.live) { view.live.textContent = ''; view.live.textContent = text; } };

  function frame(moduleId, topicId, title, hue) {
    const el = doc.createElement('section');
    el.className = 'lr';
    el.dataset.hue = hue;
    el.setAttribute('aria-label', `Lesson: ${library().plainText(title)}`);
    el.innerHTML = `
      <header class="lr-top">
        <button type="button" class="lr-icon" data-act="close" aria-label="Close the lesson. Your place is saved." title="Close (Esc)">${ICONS.close}</button>
        <div class="lr-track" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="lr-track-fill"><i class="lr-glint"></i></span></div>
        <span class="lr-time"></span>
        <a class="lr-ref" href="#/reference/${encodeURIComponent(moduleId)}/${encodeURIComponent(topicId)}" title="Open the full reference page">${ICONS.book}<span>Reference view</span></a>
        ${call(voice(), 'available', keyOf(moduleId, topicId)) ? `<button type="button" class="lr-icon lr-listen" data-act="listen" aria-pressed="false" aria-label="Read the lesson aloud" title="Listen">${ICONS.sound}</button>` : ''}
        ${root.Tutor ? `<button type="button" class="lr-icon" data-act="tutor" aria-label="Ask the tutor about this card" title="Ask the tutor">${ICONS.ask}</button>` : ''}
        <div class="lr-voice" role="group" aria-label="Narration" hidden></div>
      </header>
      <div class="lr-scroll"><div class="lr-wrap"><p class="lr-wait">Opening the lesson</p></div><div class="lr-spacer"></div></div>
      <footer class="lr-foot">
        <div class="lr-sheet" hidden></div>
        <div class="lr-deck">
          <div class="lr-pad" hidden></div>
          <div class="lr-bar"></div>
        </div>
      </footer>
      <div class="visually-hidden" aria-live="polite" role="status"></div>`;
    return el;
  }

  function setProgress(fraction, instant) {
    const track = view.el.querySelector('.lr-track');
    const fill = view.el.querySelector('.lr-track-fill');
    const pct = clamp(fraction, 0, 1) * 100;
    track.setAttribute('aria-valuenow', String(Math.round(pct)));
    track.setAttribute('aria-valuetext', `Card ${Math.min(view.session.index + 1, view.session.total)} of ${view.session.total}`);
    const seconds = view.session.secondsLeft();
    /* An untouched lesson shows the length that Home and the course page promised. */
    const fresh = view.session.index === 0 && !view.session.isDone();
    view.el.querySelector('.lr-time').textContent = fresh ? `${view.session.spec.minutes} min left` : seconds < 60 ? 'Under 1 min left' : `${Math.min(view.session.spec.minutes, Math.round(seconds / 60))} min left`;
    const from = view.progress;
    view.progress = pct;
    const paint = v => fill.style.setProperty('--fill', `${v}%`);
    if (instant || !motion() || reduced()) { paint(pct); return; }
    motion().tween(from, pct, { spring: 'pop', onUpdate: paint });
    if (pct > from) {
      const glint = fill.querySelector('.lr-glint');
      glint.classList.remove('is-on');
      void glint.offsetWidth;
      glint.classList.add('is-on');
    }
  }

  /* One line above the card. */
  function showNote(html) {
    view.note.remove();
    view.note = doc.createElement('p');
    view.note.className = 'lr-resume';
    view.note.innerHTML = html;
    view.wrap.before(view.note);
  }

  function measure() {
    if (!view) return;
    const sheet = view.sheet.hidden ? 0 : view.sheet.offsetHeight;
    doc.documentElement.style.setProperty('--lr-clear', `${view.deck.offsetHeight + sheet}px`);
    view.el.style.setProperty('--lr-sheet', `${sheet}px`);
  }

  /* A turned phone or a new window width gives the figure a new height. */
  function resized() {
    measure();
    if (!view || view.width === root.innerWidth) return;
    const mine = view;
    view.width = root.innerWidth;
    clearTimeout(view.refit);
    view.refit = setTimeout(() => { if (view === mine) refitCard(); }, 200);
  }

  function refitCard() {
    measure();
    if (view && view.figure) { call(view.figure, 'limitHeight', 0); fitFigure(); }
  }

  /* Keeps the thing just answered visible above the feedback sheet. */
  function uncover(el) {
    if (!el) return;
    const scroll = view.scroll;
    const box = el.getBoundingClientRect();
    const top = scroll.getBoundingClientRect().top + 12;
    const bottom = view.foot.getBoundingClientRect().top - (view.sheet.hidden ? 0 : view.sheet.offsetHeight) - 12;
    let by = 0;
    if (box.bottom > bottom) by = box.bottom - bottom;
    if (box.top - by < top) by = box.top - top;
    if (Math.abs(by) > 2) scroll.scrollBy({ top: by, behavior: reduced() ? 'auto' : 'smooth' });
  }

  /* The tray, a hint, or a new step changes the room around the card. The card travels to its new place. */
  function recenter(change) {
    const el = view && view.wrap;
    if (!el || reduced() || typeof el.getBoundingClientRect !== 'function') { change(); return; }
    const before = el.getBoundingClientRect().top;
    change();
    if (!view || view.wrap !== el) return;
    el.style.transform = '';
    const by = before - el.getBoundingClientRect().top;
    if (Math.abs(by) > 1) animate(el, { y: [by, 0] }, { spring: 'glide' });
  }

  /* ============================================================
     PART 2. Card bodies
     ============================================================ */
  const paragraph = html => (/<(?:p|div|ul|ol|table|h\d)\b/i.test(html) ? html : `<p>${html}</p>`);
  const prose = (html, cls = 'lr-body') => (html ? `<div class="${cls}">${tex(paragraph(html))}</div>` : '');

  function bodyOf(card, state) {
    const step = state.n || 0;
    if (card.type === 'define') {
      return `<div class="lr-define">${card.symbol ? `<p class="lr-symbol">${tex(card.symbol)}</p>` : ''}${prose(card.statement, 'lr-statement')}
        ${card.hypotheses ? `<p class="lr-when">Holds when</p><ul class="lr-hyp">${card.hypotheses.map(h => `<li>${ICONS.check}<span>${tex(h)}</span></li>`).join('')}</ul>` : ''}</div>${prose(card.body)}`;
    }
    if (card.type === 'counterexample' && card.claim) {
      const open = step > 0 || card.answer || DONE.includes(state.s);
      return `<blockquote class="lr-claim"${open && !card.answer ? ' data-broken="true"' : ''}><p class="lr-claim-tag">${open && !card.answer ? 'This claim fails' : 'Claim'}</p>${tex(paragraph(card.claim))}</blockquote>
        ${open ? breakOf(card) : '<p class="lr-ask">Does it always hold? Try to break it before you look.</p>'}`;
    }
    if (card.type === 'counterexample') return `${prose(card.body)}${card.answer ? '' : dropsOf(card)}`;
    if (card.type === 'limits') {
      return `${prose(card.body)}<dl class="lr-tests">${card.tests.map(t => `<div class="lr-test"><dt>${tex(t.name)}</dt><dd>${tex(t.result)}</dd></div>`).join('')}</dl>`;
    }
    if (card.type === 'derive') return `${prose(card.body)}<ol class="lr-steps">${card.steps.slice(0, Math.max(1, step)).map(stepOf).join('')}</ol><div class="lr-ahead">${aheadOf(card, Math.max(1, step))}</div>`;
    if (card.type === 'recap') {
      const also = view.session.spec.also;
      return `${prose(card.body)}<ul class="lr-points">${card.points.map(p => `<li>${ICONS.check}<span>${tex(p)}</span></li>`).join('')}</ul>
        ${also && also.length ? `<p class="lr-also">The reference view also covers ${also.slice(0, 4).map(t => tex(t)).join(', ')}.</p>` : ''}`;
    }
    return prose(card.body);
  }
  const dropsOf = card => `<div class="lr-drops"><p class="lr-when">What was missing</p>${tex(paragraph(card.drops))}</div>`;
  const breakOf = card => `<div class="lr-break">${prose(card.body)}${card.answer ? '' : dropsOf(card)}</div>`;
  const stepOf = s => `<li class="lr-step"><div>${s.label ? `<p class="lr-step-label">${tex(s.label)}</p>` : ''}
      ${s.tex ? `<div class="lr-step-tex">${tex(`$$${s.tex}$$`)}</div>` : ''}${s.text ? `<div class="lr-step-text">${tex(paragraph(s.text))}</div>` : ''}
      ${s.why ? `<div class="lr-because">${tex(paragraph(s.why))}</div>` : ''}</div></li>`;
  const aheadOf = (card, shown) => {
    const next = card.steps[shown];
    return next && next.ask ? `<p class="lr-ask">${tex(next.ask)}</p>` : '';
  };

  function buildStage(card, state) {
    const el = doc.createElement('article');
    el.className = 'lr-stage';
    el.dataset.type = card.type;
    const titled = !!card.title;
    view.labelId = `lr-q-${++uid}`;
    const long = html => library().wordCount(html) > 16;
    const heading = titled
      ? `<h2 class="lr-title" tabindex="-1"${card.question ? '' : ` id="${view.labelId}"`}>${tex(card.title)}</h2>`
      : `<h2 class="lr-title" data-long="${long(card.question)}" tabindex="-1" id="${view.labelId}">${tex(card.question)}</h2>`;
    const question = card.question && titled ? `<p class="lr-question" id="${view.labelId}">${tex(card.question)}</p>` : '';
    const note = card.type === 'predict' ? '<p class="lr-note">A guess. It does not count toward your score.</p>' : '';
    const figure = card.figure ? `<figure class="lr-figure"><div class="lr-canvas"></div>${card.figure.caption ? `<figcaption>${tex(card.figure.caption)}</figcaption>` : ''}</figure>` : film(card) ? '<figure class="lr-figure lr-film"></figure>' : '';
    if (film(card)) el.dataset.film = card.film;
    el.innerHTML = `${figure}<div class="lr-copy">${heading}${note}<div class="lr-content">${bodyOf(card, state)}</div>
        ${card.more ? `<details class="lr-more"><summary>${tex(card.more.title)}</summary>${prose(card.more.body, 'lr-more-body')}</details>` : ''}
        ${card.answer ? `${question}<div class="lr-answer"></div><div class="lr-hint" hidden></div>` : ''}</div>`;
    if (figure) el.dataset.layout = 'split';
    if (card.answer) el.dataset.answer = card.answer.kind;
    return el;
  }

  const film = card => !!(card.film && root.LessonFilm && root.LessonFilm.get(card.film));

  function mountFigure(card, state) {
    if (film(card)) view.film = root.LessonFilm.mount(view.stage.querySelector('.lr-film'), card.film, { lesson: `${view.session.moduleId}::${view.session.topicId}`, tex });
    const host = view.stage.querySelector('.lr-canvas');
    if (!host) return;
    const f = card.figure;
    if (f.html) { host.classList.add('math-diagram', 'lr-static'); host.innerHTML = f.html; return; }
    const W = root.MathWidgets;
    const known = W && typeof W.mount === 'function' && (typeof W.get !== 'function' || W.get(f.widget));
    const drop = () => { host.closest('.lr-figure').remove(); delete view.stage.dataset.layout; };
    if (!known) { drop(); return; }
    const saved = {};
    const base = Object.assign({}, call(W, 'defaults', known), f.params);
    Object.keys(state.f || {}).forEach(k => { if (Object.prototype.hasOwnProperty.call(base, k) && fitsParam(known.params && known.params[k], base[k], state.f[k])) saved[k] = state.f[k]; });
    const options = { params: Object.assign({}, f.params, saved), locked: !!f.locked || (card.type === 'predict' && !DONE.includes(state.s)) };
    if (f.controls !== undefined) options.controls = f.controls;
    if (f.readout !== undefined) options.readout = f.readout;
    try { view.figure = W.mount(host, f.widget, options); } catch (error) { if (root.console) root.console.error(`Figure ${f.widget}: ${error.message}`); drop(); }
  }

  /* On a phone, a figure gives up some height so that the question stays in view. */
  function fitFigure() {
    const canvas = view.stage.querySelector('.lr-canvas');
    const box = canvas && canvas.querySelector('.mf-stage');
    if (!box || root.innerWidth >= 768 || !view.figure || !view.figure.limitHeight) return;
    const h = box.clientHeight;
    const over = view.scroll.scrollHeight - view.scroll.clientHeight;
    /* Below this height a figure gets hard to read, and a short scroll is the lesser fault. */
    const floor = box.classList.contains('lab3d-stage') ? 240 : Math.max(196, h * (view.stage.dataset.snug ? 0.58 : 0.66));
    const next = Math.floor(Math.max(floor, h - over));
    if (over <= 4 || next >= h) return;
    /* Labels that collide or buttons that get too small cost more than a short scroll, so the limit rises until neither happens. */
    const faults = () => (call(view.figure, 'audit') || []).length
      + [...box.querySelectorAll('[role="button"], [role="switch"], [role="checkbox"]')].filter(el => { const r = el.getBoundingClientRect(); return r.width && Math.min(r.width, r.height) < 43.5; }).length;
    const before = view.figure.kind === '3d' ? Infinity : faults();
    call(view.figure, 'limitHeight', next);
    for (let cap = next + 16; faults() > before; cap += 16) {
      call(view.figure, 'limitHeight', cap < h ? cap : 0);
      if (cap >= h) break;
    }
  }

  /* A figure never says when it is on target: the learner decides and presses Check. Otherwise a slow
     sweep would find the answer. After a miss, moving the figure starts the next try. The sheet closes
     at the end of the move, because the card shifts when it does. */
  function resumeFigure(event) {
    if (!view || view.phase !== 'retry' || view.session.card.answer.kind !== 'manipulate') return;
    if (/^(?:Tab|Shift|Escape)$/.test(event.key || '') || !event.target.closest('.lr-canvas')) return;
    recenter(forward);
  }

  function keepFigure() {
    if (view && view.film) { call(view.film, 'destroy'); view.film = null; }
    if (!view || !view.figure) return;
    try {
      const s = call(view.figure, 'getState');
      if (isObject(s)) view.session.stateAt(view.shown).f = JSON.parse(JSON.stringify(s));
    } catch (error) { /* a figure that cannot be saved starts fresh next time */ }
    try { call(view.figure, 'destroy'); } catch (error) { /* already gone with its route */ }
    view.figure = null;
  }

  /* ============================================================
     PART 2. Showing a card
     ============================================================ */
  function showCard(direction) {
    const { session } = view;
    const card = session.card;
    const state = session.state;
    const old = view.stage;
    const oldTop = old ? old.getBoundingClientRect().top : 0;
    keepFigure();
    closeSheet();
    if (old) {
      view.note.remove();
      view.wrap.style.transform = '';
      old.classList.add('is-leaving');
      old.inert = true;
      animate(old, { x: [0, -40 * direction], opacity: [1, 0] }, { duration: 170 }).finished.then(() => old.remove());
      if (reduced()) old.remove();
    }
    view.shown = session.index;
    view.said = null;
    view.tip = false;
    view.control = null;
    view.pad.hidden = true;
    view.shownAt = Date.now();
    if (!old) view.wrap.replaceChildren();
    view.stage = buildStage(card, state);
    view.wrap.appendChild(view.stage);
    view.scroll.scrollTop = 0;
    const again = !!state.k && session.returned && !session.isDone();
    if (again && old) showNote('Back to a question you skipped.');
    if (card.answer) {
      const seed = `${session.moduleId}::${session.topicId}::${session.key}::${session.visit}`;
      view.order = card.answer.options ? optionOrder(card, seed) : null;
      view.control = CONTROLS[card.answer.kind](view.stage.querySelector('.lr-answer'), card, state, () => renderBar());
      if (DONE.includes(state.s)) view.control.lock(state.s, state.a);
      else if (state.h) openHint(true);
    }
    mountFigure(card, state);
    if (root.MathGlossary) {
      view.stage.querySelectorAll('.lr-body, .lr-statement, .lr-more-body').forEach(el => call(root.MathGlossary, 'enhanceContainer', el, session.moduleId));
    }
    view.phase = restPhase(card, state);
    renderBar();
    setProgress(session.progress(), !old);
    measure();
    const over = () => view.scroll.scrollHeight - view.scroll.clientHeight > 4;
    const refit = () => { measure(); if (view.figure) call(view.figure, 'limitHeight', 0); fitFigure(); };
    fitFigure();
    /* The question comes first. When the keypad would push it off the screen, the keypad waits for a tap on the field. */
    if (!view.pad.hidden && over()) { view.pad.hidden = true; refit(); }
    /* A full card also gives up some of its spacing. */
    if (root.innerWidth < 768 && over()) { view.stage.dataset.snug = 'true'; refit(); }
    /* Readouts and 3D controls can settle a moment later and need a line more. */
    const canvas = view.stage.querySelector('.lr-canvas');
    if (canvas && root.innerWidth < 768 && typeof ResizeObserver === 'function') {
      const stage = view.stage;
      let tries = 0;
      const late = new ResizeObserver(() => {
        if (!view || view.stage !== stage || tries >= 2) { late.disconnect(); return; }
        if (over()) { tries += 1; refit(); }
      });
      late.observe(canvas);
      setTimeout(() => late.disconnect(), 2500);
    }

    /* The old card leaves from where it was, although the new one may sit higher or lower. */
    if (old && old.isConnected) old.style.top = `${oldTop - view.wrap.getBoundingClientRect().top}px`;

    const parts = [...view.stage.querySelectorAll('.lr-figure, .lr-title, .lr-note, .lr-content > *, .lr-more, .lr-question, .lr-opt, .lr-number, .lr-row, .lr-slots, .lr-est, .lr-goal')];
    if (direction > 0 || !old) stagger(parts.slice(0, 14), { y: [16, 0], opacity: [0, 1] }, { spring: 'glide', gap: 38, delay: old ? 60 : 0 });
    animate(view.stage, { x: [old ? 44 * direction : 0, 0], opacity: [0, 1] }, { spring: 'glide' });
    /* A figure or a film stands before the title. Focus starts at the card then, so that Tab reaches it first. */
    const title = view.stage.querySelector('.lr-title');
    const ahead = view.figure || view.film;
    if (ahead) { view.stage.tabIndex = -1; view.stage.setAttribute('aria-label', speech(card.title || card.question || '')); }
    (ahead ? view.stage : title).focus({ preventScroll: true });
    announce(`Card ${session.index + 1} of ${session.total}.${again ? ' You skipped this question.' : ''}`);
    if (voice()) narrate(wholeCard());
  }

  function restPhase(card, state) {
    if (DONE.includes(state.s)) return 'done';
    if (card.answer) return 'answer';
    if (card.type === 'derive' && Math.max(1, state.n || 0) < card.steps.length) return 'steps';
    if (card.type === 'counterexample' && card.claim && !state.n) return 'claim';
    return 'done';
  }

  /* ---------- Bottom bar ---------- */
  function renderBar() {
    if (!view || view.phase === 'finished') return;
    const { session, phase } = view;
    const card = session.card;
    const label = {
      answer: card.type !== 'predict' ? 'Check' : card.then ? 'See what happens' : 'Make my guess',
      retry: 'Try again', walk: 'Next step', steps: 'Next step', claim: 'Show the case', done: session.next() < 0 ? 'Finish lesson' : 'Continue'
    }[phase];
    const ready = phase !== 'answer' || (view.control && view.control.ready());
    const open = (phase === 'answer' || phase === 'retry') && !session.isDone();
    /* A figure task can be shown at once, so it needs no Skip. */
    const figure = open && card.answer.kind === 'manipulate';
    const canSkip = open && !figure && session.canSkip;
    const canShow = open && !figure && session.scored(card) && (session.state.t >= WALK_AFTER || session.returned);
    /* The hint comes first. Once it is open, its place goes to the explanation. */
    const hint = open && phase === 'answer' && !!card.hint && !(canShow && canSkip && session.state.h);
    const why = canShow && !(canSkip && hint);
    const side = [
      canSkip && '<button type="button" class="btn" data-act="skip">Skip</button>',
      hint && `<button type="button" class="btn btn-ghost" data-act="hint" aria-expanded="${!!session.state.h}">${ICONS.hint}<span>Hint</span></button>`,
      figure && phase === 'answer' && '<button type="button" class="btn btn-ghost" data-act="show">Show me</button>',
      (why || (figure && phase === 'retry' && session.state.t >= WALK_AFTER)) && '<button type="button" class="btn" data-act="show"><span>Show <span class="lr-wide">me </span>why</span></button>'
    ].filter(Boolean);
    const signature = JSON.stringify([session.index, phase, label, side.length, side.map(html => html.length)]);
    if (view.barSignature === signature) { const go = view.bar.querySelector('.lr-go'); if (go) go.disabled = !ready; return; }
    view.barSignature = signature;
    view.barAt = root.performance.now();
    if (phase === 'confidence') { renderConfidence(); return; }
    const focused = view.bar.contains(doc.activeElement) ? doc.activeElement.dataset.act || 'primary' : '';
    view.bar.innerHTML = `
      <button type="button" class="lr-icon lr-back" data-act="back" aria-label="Previous card" title="Previous card (left arrow)"${session.index === 0 ? ' disabled' : ''}>${ICONS.back}</button>
      <span class="lr-side"${hint && side.length > 1 ? ' data-tight' : ''}>${side.join('')}</span>
      <button type="button" class="btn btn-primary btn-lg lr-go" data-act="primary"${ready ? '' : ' disabled'}>${label}</button>`;
    if (focused) ([focused, 'primary', 'show'].map(act => view.bar.querySelector(`[data-act="${act}"]:not(:disabled)`)).find(Boolean) || view.bar.querySelector('.lr-back')).focus({ preventScroll: true });
    measure();
  }

  const LEVELS = ['Guess', 'Unsure', 'Likely', 'Certain'];
  function renderConfidence() {
    view.bar.innerHTML = `<div class="lr-sure" role="group" aria-label="How sure are you?"><p>How sure are you?</p>
      ${LEVELS.map((name, i) => `<button type="button" class="btn" data-sure="${i}"><span class="lr-pips" aria-hidden="true">${'<i></i>'.repeat(i + 1)}</span>${name}</button>`).join('')}</div>`;
    measure();
    stagger([...view.bar.querySelectorAll('.btn')], { y: [14, 0], opacity: [0, 1] }, { spring: 'pop', gap: 35 });
    view.bar.querySelector('.btn').focus({ preventScroll: true });
    announce('How sure are you? Choose before the result appears.');
  }

  /* One check per lesson asks for confidence: the marked one, or the middle choice or number check. */
  function asksConfidence() {
    const { session } = view;
    if (view.asked || session.state.t > 0 || session.card.type !== 'check') return false;
    const all = Array.from({ length: session.total }, (_, i) => i);
    const marked = all.filter(i => session.cardAt(i).confidence);
    const fit = all.filter(i => session.cardAt(i).type === 'check' && /^(?:choice|number)$/.test(session.cardAt(i).answer.kind));
    const target = marked.length ? marked[0] : fit[Math.floor(fit.length / 2)];
    return session.index === target;
  }

  /* ---------- Feedback sheet ---------- */
  /* `lead` stands before the message: the words about the last wrong answer. `told` is what the narration reads in place of the message:
     the card's own script for the explanation. `aid` is what it says after a miss, and `label` names the button for it. */
  function openSheet({ tone, title, lead, message, why, xp, told, aid, label = 'Hear the explanation' }) {
    const mark = { right: ICONS.check, retry: ICONS.retry, plain: ICONS.bulb }[tone];
    view.sheet.hidden = false;
    view.foot.dataset.tone = tone;
    view.sheet.innerHTML = `<div class="lr-sheet-in"><span class="lr-mark">${mark}</span>
      <div class="lr-say"><h3>${title}</h3>${[lead, message].filter(Boolean).map(html => `<div class="lr-message">${tex(paragraph(html))}</div>`).join('')}
      ${why ? `<details class="lr-why"><summary>Why</summary><div class="lr-why-body">${tex(paragraph(why))}</div></details>` : ''}</div>
      ${xp ? `<span class="lr-xp">+${xp} XP</span>` : ''}</div>`;
    const details = view.sheet.querySelector('.lr-why');
    if (details) details.addEventListener('toggle', () => { if (!view) return; recenter(measure); if (details.open) animate(details.querySelector('.lr-why-body'), { y: [-8, 0], opacity: [0, 1] }, { spring: 'glide' }); });
    measure();
    animate(view.sheet, { y: [view.sheet.offsetHeight + 24, 0] }, { spring: tone === 'right' ? 'pop' : 'settle' });
    announce(`${title}. ${speech(lead || '')} ${speech(message || '')}`);
    const lines = view.sheet.querySelectorAll('.lr-message');
    const written = [lead && { html: lead, el: lines[0] }, { html: told || message, el: lines[lines.length - 1] }].filter(Boolean);
    const spoken = aid ? aid.parts : written;
    view.said = [{ html: title, el: view.sheet.querySelector('h3') }, ...written];
    if (tone !== 'right') { call(voice(), 'offerHelp', view.sheet.querySelector('.lr-say'), spoken, { lesson: `${view.session.moduleId}::${view.session.topicId}`, label: aid ? aid.label : label }); measure(); }
    clearTimeout(view.sayTimer);
    if (voice() && call(voice(), 'isOn')) {
      const owner = view;
      const said = view.said;
      view.sayTimer = setTimeout(() => { if (view === owner && !view.sheet.hidden && view.said === said) narrate(said); }, SAY_DELAY);
    } else narrate(view.said);
  }

  /* The work of a number question up to its result. */
  function firstSteps(card) {
    const way = card.answer && card.answer.kind === 'number' && root.ProblemHelp
      ? root.ProblemHelp.wayIn({ explanation: asList(card.reveal)[0], accept: card.answer.accept, tolerance: card.answer.tolerance }) : '';
    return way && `It starts like this: ${way}`;
  }
  const aloud = steps => steps.replace(/ …$/, '.');

  /* After a miss the voice adds something: what the mistake was, then the hint, or the first steps once the hint is on the page.
     It never reads the instruction again. */
  function aidFor(card, result) {
    const parts = result.named ? [{ html: result.told || result.message }] : [];
    if (card.hint && !view.tip && !view.session.state.h) return { label: 'Hear a hint', parts: parts.concat({ html: card.hint, show: () => { openHint(true); renderBar(); } }) };
    const way = firstSteps(card);
    if (!way) return { label: 'Hear a hint', parts };
    const show = () => {
      if (view.sheet.querySelector('.lr-way')) return;
      const line = doc.createElement('div');
      line.className = 'lr-message lr-way';
      line.innerHTML = tex(way);
      view.sheet.querySelector('.lr-say').insertBefore(line, view.sheet.querySelector('.lr-help'));
      measure();
    };
    return { label: 'Hear the first steps', parts: parts.concat({ html: aloud(way), show }) };
  }
  function closeSheet() {
    if (view && view.sayTimer) { clearTimeout(view.sayTimer); view.sayTimer = 0; }
    if (view.sheet.hidden) return;
    call(voice(), 'endHelp');
    view.sheet.hidden = true;
    view.sheet.innerHTML = '';
    delete view.foot.dataset.tone;
    measure();
  }

  const asList = reveal => (Array.isArray(reveal) ? reveal : reveal ? [reveal] : []);

  /* The first sentence is shown at once; the rest waits behind "Why". */
  function splitReveal(card, lead) {
    const all = asList(card.reveal);
    if (lead) return { message: lead, why: all.map(paragraph).join('') };
    const first = all[0] || '';
    if (/<(?:p|div|ul|ol|table)\b/i.test(first)) return { message: '', why: all.map(paragraph).join('') };
    const math = [];
    const hidden = first.replace(MATH, (m, block, inline, after = '') => `\uE000${math.push(m.slice(0, m.length - after.length)) - 1}\uE001${after}`);
    const cut = hidden.search(/[.?!]\s+(?=[A-Z\uE000])/);
    const show = text => text.replace(/\uE000(\d+)\uE001/g, (_, i) => math[Number(i)]);
    const open = cut > 0 && (hidden.slice(0, cut).match(/<[a-z]/gi) || []).length === (hidden.slice(0, cut).match(/<\//g) || []).length;
    if (!open) return { message: first, why: all.slice(1).map(paragraph).join('') };
    return { message: show(hidden.slice(0, cut + 1)), why: [show(hidden.slice(cut + 1)).trim()].concat(all.slice(1)).filter(Boolean).map(paragraph).join('') };
  }

  /* ---------- Actions ---------- */
  function primary() {
    if (!view) return;
    if (view.phase === 'done') advance();
    else recenter(forward);
  }
  function forward() {
    const { session, phase } = view;
    if (phase === 'answer') {
      if (!view.control.ready()) return;
      if (asksConfidence()) {
        const trial = grade(session.card, view.control.value());
        if (trial.invalid) { call(view.control, 'invalid', trial.invalid); return; }
        view.phase = 'confidence';
        renderBar();
        return;
      }
      check();
    } else if (phase === 'retry') {
      closeSheet();
      view.phase = 'answer';
      if (view.tip) openHint(true); /* The sheet has shown this help. It moves into the card. */
      renderBar();
      call(view.control, 'retry');
      renderBar();
    } else if (phase === 'walk') walkOn();
    else if (phase === 'steps') nextStep();
    else if (phase === 'claim') breakClaim();
  }

  function check(conf) {
    const { session, control } = view;
    const card = session.card;
    const value = control.value();
    const result = session.submit(value, { conf, latencyMs: Date.now() - view.shownAt });
    if (!result) return;
    if (result.invalid) { call(control, 'invalid', result.invalid); announce(result.invalid); view.phase = 'answer'; renderBar(); return; }
    const sfx = dep.sfx();
    view.pad.hidden = true;

    if (!result.done) {
      if (!result.sounded) call(sfx, 'incorrect');
      call(control, 'miss', result);
      if (result.explain) { showWhy(result); return; }
      view.phase = 'retry';
      /* Once the hint is on the card, the next miss brings the first steps. */
      const way = result.tries > 1 && (!card.hint || session.state.h) ? firstSteps(card) : '';
      view.tip = !!way || (!!card.hint && result.message === card.hint);
      if (way) openSheet({ tone: 'retry', title: 'Not yet', lead: result.named ? result.message : '', message: way, told: aloud(way), label: 'Hear the first steps' });
      else openSheet({ tone: 'retry', title: 'Not yet', message: result.message, told: result.told, aid: aidFor(card, result) });
    } else {
      control.lock(session.state.s, value, true);
      view.phase = 'done';
      if (card.type === 'predict' && view.figure && !card.figure.locked) call(view.figure, 'lock', false);
      if (card.then && view.figure) call(view.figure, 'setState', card.then.set, { animate: card.then.animate || 'glide' });
      if (result.correct) {
        if (!result.sounded) call(sfx, 'correct');
        const option = card.answer.kind === 'choice' ? card.answer.options[value] : null;
        const guess = card.type === 'predict';
        openSheet(Object.assign({ tone: 'right', title: guess ? 'Your guess holds' : 'Correct', xp: result.paid, told: card.sayWhy || result.told }, splitReveal(card, option && option.feedback)));
        if (view.figure) call(view.figure, 'celebrate');
        const mark = view.sheet.querySelector('.lr-mark');
        if (motion()) wait(200).then(() => { if (mark.isConnected) motion().burst(mark, { hue: 'jade', count: 10 }); });
      } else {
        const a = card.answer;
        const seen = a.kind === 'estimate' ? `The value is ${withUnit(a.value, a.unit)}. You said ${withUnit(value, a.unit)}.` : result.message;
        openSheet(Object.assign({ tone: 'plain', title: a.kind === 'estimate' ? 'Compare the two' : 'Different from your guess', told: card.sayWhy || result.told }, seen ? { message: seen, why: asList(card.reveal).map(paragraph).join('') } : splitReveal(card)));
      }
      if (card.type === 'counterexample') openCase(card);
    }
    renderBar();
    /* When the figure plays the result of a guess, the figure is what must stay in view. */
    uncover((result.done && card.then && card.type === 'predict' && view.stage.querySelector('.lr-figure')) || call(control, 'focal'));
    view.bar.querySelector('.lr-go').focus({ preventScroll: true });
  }

  /* The walkthrough: answer first, then the reasons one at a time, without a success effect. `miss` is the wrong answer that opened it. */
  function showWhy(miss) {
    const { session, control } = view;
    const card = session.card;
    session.reveal();
    control.lock('shown', session.state.a);
    view.pad.hidden = true;
    if (card.answer.kind === 'manipulate' && view.figure) {
      const known = call(root.MathWidgets, 'get', card.figure.widget);
      const from = call(view.figure, 'getState') || {};
      const now = known && known.derive ? Object.assign({}, call(known, 'derive', from), from) : from;
      call(view.figure, 'setState', card.answer.solution || goalState(card.answer.goal, known, now), { animate: 'glide' });
    }
    if (card.then && view.figure) call(view.figure, 'setState', card.then.set, { animate: card.then.animate || 'glide' });
    view.walk = asList(card.reveal);
    view.walked = 1;
    openSheet({ tone: 'plain', title: 'Here is why', lead: miss && miss.named ? miss.message : '', message: view.walk[0], told: card.sayWhy });
    view.phase = view.walk.length > 1 ? 'walk' : 'done';
    if (card.type === 'counterexample') openCase(card);
    renderBar();
    uncover(call(control, 'focal'));
    view.bar.querySelector('.lr-go').focus({ preventScroll: true });
  }
  function walkOn() {
    const part = view.walk[view.walked++];
    const line = doc.createElement('div');
    line.className = 'lr-message';
    line.innerHTML = tex(paragraph(part));
    view.sheet.querySelector('.lr-say').insertBefore(line, view.sheet.querySelector('.lr-help'));
    animate(line, { y: [10, 0], opacity: [0, 1] }, { spring: 'glide' });
    announce(speech(part));
    view.said = [...view.said, { html: part, el: line }];
    if (!view.session.card.sayWhy) narrate(view.said.slice(-1)); /* The script has already told the whole explanation. */
    if (view.walked >= view.walk.length) view.phase = 'done';
    renderBar();
    measure();
    view.sheet.scrollTo({ top: view.sheet.scrollHeight, behavior: reduced() ? 'auto' : 'smooth' });
  }

  function breakTag(content) {
    const claim = content.querySelector('.lr-claim');
    if (!claim) return;
    claim.dataset.broken = 'true';
    claim.querySelector('.lr-claim-tag').textContent = 'This claim fails';
  }

  function openCase(card) {
    const content = view.stage.querySelector('.lr-content');
    const box = doc.createElement('div');
    box.innerHTML = dropsOf(card);
    content.appendChild(box.firstElementChild);
    breakTag(content);
  }

  function breakClaim() {
    const { session } = view;
    const card = session.card;
    session.state.n = 1;
    session.settle();
    const content = view.stage.querySelector('.lr-content');
    content.querySelector('.lr-ask').remove();
    breakTag(content);
    content.insertAdjacentHTML('beforeend', breakOf(card));
    stagger([...content.querySelectorAll('.lr-break > *')], { y: [18, 0], opacity: [0, 1] }, { spring: 'glide', gap: 120 });
    announce(`${speech(card.body)} ${speech(card.drops)}`);
    if (voice()) narrate(voice().breakParts(card));
    view.phase = 'done';
    renderBar();
    uncover(content.lastElementChild);
  }

  function nextStep() {
    const { session } = view;
    const card = session.card;
    const shown = Math.max(1, session.state.n || 0) + 1;
    session.state.n = shown;
    const list = view.stage.querySelector('.lr-steps');
    list.insertAdjacentHTML('beforeend', stepOf(card.steps[shown - 1]));
    const added = list.lastElementChild;
    animate(added, { y: [18, 0], opacity: [0, 1] }, { spring: 'glide' });
    view.stage.querySelector('.lr-ahead').innerHTML = aheadOf(card, shown);
    announce(speech(`${card.steps[shown - 1].label || ''} ${card.steps[shown - 1].tex || ''} ${card.steps[shown - 1].text || ''}`));
    if (voice()) narrate(voice().stepParts(card.steps[shown - 1], shown - 1));
    view.phase = shown < card.steps.length ? 'steps' : 'done';
    if (view.phase === 'done') session.settle();
    renderBar();
    uncover(added);
  }

  /* The hint, and after a second miss the first steps below it. */
  function openHint(quiet) {
    const box = view.stage.querySelector('.lr-hint');
    if (!box) return;
    const { session } = view;
    const lines = [session.hint(), session.state.t > 1 && firstSteps(session.card)].filter(Boolean);
    if (!lines.length) return;
    box.hidden = false;
    box.innerHTML = `${ICONS.hint}<div>${lines.map(line => tex(paragraph(line))).join('')}</div>`;
    if (quiet) return;
    const button = view.bar.querySelector('[data-act="hint"]');
    if (button) button.setAttribute('aria-expanded', 'true');
    animate(box, { y: [10, 0], opacity: [0, 1] }, { spring: 'glide' });
    announce(speech(lines.join(' ')));
    narrate([{ html: aloud(lines.join(' ')), el: box }]);
    renderBar();
    uncover(box);
  }

  function advance() {
    view.session.settle();
    moveOn();
  }
  function skip() { if (view.session.skip()) moveOn(); }
  function moveOn() {
    const { session } = view;
    const to = session.next();
    if (to < 0) { complete(); return; }
    session.go(to);
    showCard(1);
  }
  function goBack() {
    const { session } = view;
    if (view.phase === 'finished' || session.index === 0) return;
    session.go(session.index - 1);
    showCard(-1);
  }

  /* ============================================================
     PART 2. Completion
     ============================================================ */
  function nextLesson() {
    const { session, topic, mod } = view;
    const modules = root.MATH_MODULES || [];
    const find = (m, t) => { const owner = modules.find(x => x.id === m); const found = owner && owner.topics.find(x => x.id === t); return found ? { moduleId: m, topicId: t, title: found.title } : null; };
    const hang = topic && topic.cliffhanger;
    const lead = hang && hang.targetModuleId ? find(hang.targetModuleId, hang.targetTopicId) : null;
    const siblings = mod ? mod.topics : [];
    const at = siblings.findIndex(t => t.id === session.topicId);
    const after = siblings[at + 1] ? { moduleId: mod.id, topicId: siblings[at + 1].id, title: siblings[at + 1].title } : null;
    const fresh = x => x && !getStatus(x.moduleId, x.topicId).completed;
    /* The course order decides, as it does on Home. The question may point further ahead, and then it says where. */
    const pick = [after, lead].find(fresh) || after || lead;
    if (!pick) return null;
    const same = lead && pick.moduleId === lead.moduleId && pick.topicId === lead.topicId;
    return Object.assign({ question: same || fresh(lead) ? hang.question : '', later: same || !lead ? '' : lead.title }, pick);
  }

  /* One block per question: tall with a marigold lid for a first try, lower for a later one. */
  function blocks(outcomes) {
    const w = 26;
    const h = 15;
    const gap = 50;
    const height = { first: 74, later: 42, shown: 20 };
    const n = Math.max(1, outcomes.length);
    const wide = (n - 1) * gap + 2 * w + 8;
    const base = 112;
    const block = (o, i) => {
      const x = 4 + w + i * gap;
      const top = base - height[o];
      const lid = o === 'first' ? 7 : 0;
      const p = pts => `M${pts.map(q => q.join(' ')).join('L')}Z`;
      const face = (y, tall) => `<path class="s4" d="${p([[x - w, y], [x, y + h], [x, y + h + tall], [x - w, y + tall]])}"/><path class="s0" d="${p([[x + w, y], [x, y + h], [x, y + h + tall], [x + w, y + tall]])}"/><path class="s8" d="${p([[x, y - h], [x + w, y], [x, y + h], [x - w, y]])}"/>`;
      return `<g class="lr-block" data-hue="${o === 'first' ? view.hue : 'stone'}">${face(top, height[o])}${lid ? `<g data-hue="marigold" transform="translate(0 -11)">${face(top, 5)}</g>` : ''}</g>`;
    };
    const taller = outcomes.filter(o => o === 'first').length;
    return `<svg class="iso lr-blocks" viewBox="0 0 ${wide} 134" width="${wide}" height="134" role="img" aria-label="${taller} tall ${taller === 1 ? 'block' : 'blocks'} for first-try answers and ${n - taller} lower ${n - taller === 1 ? 'block' : 'blocks'} for questions that took longer.">${outcomes.map(block).join('')}</svg>`;
  }

  function complete() {
    const { session } = view;
    keepFigure();
    closeSheet();
    view.note.remove();
    call(voice(), 'stop');
    const summary = session.finish();
    const old = view.stage;
    view.phase = 'finished';
    view.barSignature = '';
    const objective = session.spec.objective.replace(/\.$/, '');
    const next = nextLesson();
    const weak = summary.weak;
    const hints = summary.withHint ? ` ${summary.withHint} of those used a hint.` : '';
    const el = doc.createElement('article');
    el.className = 'lr-stage lr-done';
    const name = html => library().plainText(html).length > 90 ? `${library().plainText(html).slice(0, 86).replace(/\s\S*$/, '')} …` : html;
    const weakName = weak ? (weak.card.title && !/^(?:finish the solution|put the steps|complete the statement)/i.test(weak.card.title) ? weak.card.title : weak.card.question || weak.card.title) : '';
    el.innerHTML = `
      <div class="lr-done-art">${blocks(summary.outcomes)}</div>
      <h2 class="lr-title" tabindex="-1">Lesson complete</h2>
      <p class="lr-can">You can now ${tex(lower(objective))}.</p>
      <dl class="lr-stats">
        <div><dt>Right on the first try</dt><dd><span data-count="${summary.firstTry}">${summary.firstTry}</span> of ${summary.questions}</dd></div>
        <div><dt>${summary.earned ? 'Experience earned' : 'Experience'}</dt><dd>${summary.earned ? `<span data-count="${summary.earned}">${summary.earned}</span> XP` : 'Paid on your first visit'}</dd></div>
      </dl>
      <p class="lr-fine">Guesses are not counted.${hints}</p>
      ${weak ? `<section class="lr-weak"><div><h3>One to revisit</h3><p>${/\$/.test(weakName) && weakName.length > 90 ? tex(weakName) : tex(name(weakName))}</p></div><button type="button" class="btn" data-act="revisit" data-to="${weak.index}">See it again</button></section>` : ''}
      ${next && next.question ? `<p class="lr-carry">${tex(next.question)}${next.later ? ` <span class="lr-later">That question comes up in ${tex(next.later)}.</span>` : ''}</p>` : ''}`;
    old.remove();
    view.stage = el;
    view.wrap.appendChild(el);
    view.scroll.scrollTop = 0;
    view.el.dataset.view = 'done';
    view.nextLesson = next;
    view.bar.innerHTML = `<div class="lr-exits">
      ${next ? `<button type="button" class="btn btn-primary btn-lg" data-act="next"><span class="lr-exit-label">Next lesson</span><span class="lr-exit-name">${tex(next.title.length > 30 ? next.title.split(/:\s/)[0] : next.title)}</span></button>` : ''}
      <button type="button" class="btn btn-lg" data-act="practice">Practice this topic</button>
      <button type="button" class="btn btn-lg" data-act="stop">Stop for today</button></div>`;
    measure();
    setProgress(1);
    view.el.querySelector('.lr-time').textContent = 'Done';
    const friend = root.Brand && typeof root.Brand.companion === 'function' ? root.Brand.companion : null;
    if (friend) {
      const art = el.querySelector('.lr-done-art');
      const seat = doc.createElement('div');
      seat.className = 'lr-friend';
      art.prepend(seat);
      try { view.friend = friend(seat, { pose: 'celebrate', size: 112 }); } catch (error) { seat.remove(); }
    }
    stagger([...el.querySelectorAll('.lr-block')], { y: [70, 0], opacity: [0, 1] }, { spring: 'pop', gap: 70, delay: 120 });
    stagger([...el.children].slice(1), { y: [18, 0], opacity: [0, 1] }, { spring: 'glide', gap: 60, delay: 200 });
    el.querySelectorAll('[data-count]').forEach(n => {
      const to = Number(n.dataset.count);
      if (motion() && !reduced() && to > 0) motion().tween(0, to, { spring: 'settle', delay: 350, onUpdate: v => { n.textContent = String(clamp(Math.round(v), 0, to)); } });
    });
    if (motion()) motion().burst(el.querySelector('.lr-done-art'), { hue: view.hue });
    el.querySelector('.lr-title').focus({ preventScroll: true });
    announce(`Lesson complete. ${summary.firstTry} of ${summary.questions} right on the first try.`);
  }

  /* ============================================================
     PART 2. Input
     ============================================================ */
  const go = hash => { root.location.hash = hash; };

  function leave() {
    const options = view.options;
    if (typeof options.onExit === 'function') { close(); options.onExit(); return; }
    const engine = dep.engine();
    if (engine && typeof engine.goHome === 'function') { engine.goHome(); if (view) close(); } else close();
  }

  function act(name, target) {
    const { session } = view;
    if (name === 'close') leave();
    else if (name === 'listen') { call(voice(), 'toggle'); refitCard(); }
    else if (name === 'tutor') call(root.Tutor, typeof root.Tutor.toggle === 'function' ? 'toggle' : 'open');
    else if (name === 'back') goBack();
    else if (name === 'primary') primary();
    else if (name === 'hint') recenter(() => openHint());
    else if (name === 'show') recenter(() => showWhy());
    else if (name === 'skip') skip();
    else if (name === 'restart') { session.restart(); view.note.remove(); showCard(-1); }
    else if (name === 'revisit') { const to = Number(target.dataset.to); delete view.el.dataset.view; restoreRun(to); }
    else if (name === 'next') { const n = view.nextLesson; const engine = dep.engine(); if (engine && engine.navigateTo) engine.navigateTo(n.moduleId, n.topicId); else open({ ...n, container: view.options.container }); }
    else if (name === 'practice') { const { moduleId, topicId } = session; close(); go(`#/practice/${moduleId}/${topicId}`); }
    else if (name === 'stop') { if (dep.engine() && typeof dep.engine().goHome === 'function') dep.engine().goHome(); else close(); }
  }

  /* "See it again" opens a fresh run at the missed card. Earlier cards count as read. */
  function restoreRun(to) {
    const { session } = view;
    call(view.friend, 'destroy');
    view.friend = null;
    session.restart();
    for (let i = 0; i < to; i++) { session.settle(); session.go(i + 1); }
    view.barSignature = '';
    showCard(1);
  }

  function onClick(event) {
    /* The second half of a double click lands on the button that has just taken the place of the first.
       The time of the tap counts: a slow phone may handle the second one much later. */
    if (event.detail > 1 && event.timeStamp - view.tapAt < 500 && view.barAt >= view.tapAt && view.bar.contains(event.target) && !event.target.closest('[data-act="back"]')) return;
    view.tapAt = event.timeStamp;
    const sure = event.target.closest('[data-sure]');
    if (sure) {
      const level = Number(sure.dataset.sure);
      const id = `lesson-${view.session.moduleId}-${view.session.topicId}-${view.session.key}`;
      const engagement = dep.engagement();
      call(engagement, 'setConfidence', id, level);
      const conf = call(engagement, 'getConfidence', id);
      call(engagement, 'clearConfidence', id);
      view.asked = true;
      recenter(() => check(Number.isInteger(conf) ? conf : level));
      return;
    }
    const button = event.target.closest('[data-act]');
    if (button && !button.disabled) act(button.dataset.act, button);
  }

  function onKey(event) {
    if (!view || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const t = event.target;
    if (t !== doc.body && t !== doc.documentElement && !view.el.contains(t)) return;
    const tag = (t.tagName || '').toLowerCase();
    const typing = tag === 'textarea' || (tag === 'input' && t.type === 'text');
    const native = tag === 'button' || tag === 'a' || tag === 'summary' || (t.getAttribute && /^(?:button|slider|link)$/.test(t.getAttribute('role') || ''));
    const slides = (tag === 'input' && t.type === 'range') || (t.getAttribute && t.getAttribute('role') === 'slider') || tag === 'svg' || !!(t.closest && t.closest('.lr-canvas'));
    const key = event.key;
    const take = fn => { event.preventDefault(); fn(); };
    if (key === 'Escape') { take(leave); return; }
    if (!view.session || view.phase === 'finished') return;
    /* A held Enter would run through the cards. */
    if (key === 'Enter' && event.repeat) { event.preventDefault(); return; }
    if (key === 'Enter' && !native && (!slides || (t.closest && t.closest('.lr-est')))) { take(primary); return; }
    if (view.phase === 'confidence' && /^[1-4]$/.test(key)) { take(() => view.bar.querySelector(`[data-sure="${Number(key) - 1}"]`).click()); return; }
    if (typing || slides) return;
    if (view.phase === 'answer' && view.control && view.control.focus && /^[\d.\-]$/.test(key)) { view.control.focus(); return; }
    if (tag === 'input' && t.type === 'radio' && key.startsWith('Arrow')) return;
    if (key === 'ArrowLeft') { take(goBack); return; }
    if (key === 'ArrowRight' && view.phase === 'done' && view.session.next() >= 0) { take(advance); return; }
    if (view.phase === 'answer' && view.control && view.control.key && /^[1-9a-h]$/i.test(key) && view.control.key(event)) event.preventDefault();
  }

  /* Finds a deep-link target card by exact id first, then by first matching card type. */
  function findCardIndex(spec, target) {
    if (!spec || !Array.isArray(spec.cards) || typeof target !== 'string') return -1;
    const wanted = target.trim();
    if (!wanted) return -1;
    const byId = spec.cards.findIndex(card => card && card.id === wanted);
    if (byId >= 0) return byId;
    return spec.cards.findIndex(card => card && card.type === wanted);
  }

  /* ============================================================
     PART 2. Open and close
     ============================================================ */
  async function open(options = {}) {
    if (!doc || !library()) return false;
    const { moduleId, topicId } = options;
    if (view) close({ keepChrome: true });
    cache = null;
    const mine = ++ticket;
    const mod = options.mod || (root.MATH_MODULES || []).find(m => m.id === moduleId);
    const topic = options.topic || (mod && mod.topics.find(t => t.id === topicId));
    if (!mod || !topic) return false;
    const container = options.container || doc.getElementById('content-inner') || doc.body;
    const hue = options.hue || (root.IsoArt && typeof root.IsoArt.hue === 'function' && root.IsoArt.hue(moduleId)) || 'cobalt';
    call(dep.engine(), 'setChrome', 'focus');
    const el = frame(moduleId, topicId, topic.title, hue);
    container.replaceChildren(el);
    /* A transformed ancestor would trap a fixed layer inside the page column. */
    const box = el.getBoundingClientRect();
    if (Math.abs(box.width - doc.documentElement.clientWidth) > 2 || Math.abs(box.top) > 2) doc.body.appendChild(el);
    doc.documentElement.classList.add('lr-open');
    view = {
      el, options, mod, topic, hue, progress: 0, width: root.innerWidth, barAt: 0, tapAt: 0, session: null, stage: null, figure: null, film: null, control: null, phase: 'loading', barSignature: '',
      scroll: el.querySelector('.lr-scroll'), wrap: el.querySelector('.lr-wrap'), foot: el.querySelector('.lr-foot'), sheet: el.querySelector('.lr-sheet'),
      deck: el.querySelector('.lr-deck'), pad: el.querySelector('.lr-pad'), bar: el.querySelector('.lr-bar'), live: el.querySelector('[role="status"]'),
      note: { remove() {} }
    };
    el.addEventListener('click', event => { if (view && view.session) onClick(event); else if (event.target.closest('[data-act="close"]')) leave(); });
    el.addEventListener('pointerup', resumeFigure);
    el.addEventListener('keyup', resumeFigure);
    doc.addEventListener('keydown', onKey);
    root.addEventListener('resize', resized);

    await Promise.race([library().load(moduleId), new Promise(resolve => setTimeout(resolve, 4000))]);
    if (mine !== ticket || !view || view.el !== el) return false;
    const spec = library().resolve(topic, mod, { widgets: root.MathWidgets });
    const target = findCardIndex(spec, options.card);
    view.session = createSession({ moduleId, topicId, spec, emit, deferSave: target >= 0 });
    if (target >= 0) view.session.jump(target);
    if (!dep.telemetry() || !call(dep.telemetry(), 'getSessionStats') || !dep.telemetry().getSessionStats().active) { call(dep.telemetry(), 'startSession', 'lesson'); view.timed = true; }
    if (target >= 0) showNote('Opened this card from a link. <button type="button" class="link" data-act="restart">Start from card 1</button>');
    else if (target < 0 && view.session.resumed) showNote(`Back at card ${view.session.index + 1}. <button type="button" class="link" data-act="restart">Start over</button>`);
    const listen = el.querySelector('.lr-listen');
    if (listen) voice().attach({ lesson: keyOf(moduleId, topicId), button: listen, bar: el.querySelector('.lr-voice'), whole: wholeCard });
    showCard(1);
    emit('card', { moduleId, topicId, index: view.session.index, total: view.session.total, key: view.session.key, type: view.session.card.type, kind: view.session.card.answer ? view.session.card.answer.kind : null });
    return true;
  }

  function close(options = {}) {
    ticket++;
    if (!view) return;
    if (view.sayTimer) { clearTimeout(view.sayTimer); view.sayTimer = 0; }
    call(voice(), 'detach');
    keepFigure();
    call(view.friend, 'destroy');
    if (view.session && !view.session.preview && view.phase !== 'finished') writeStore();
    if (view.timed) call(dep.telemetry(), 'endSession', view.phase === 'finished' ? 'completed' : 'left');
    doc.removeEventListener('keydown', onKey);
    root.removeEventListener('resize', resized);
    view.el.remove();
    view = null;
    doc.documentElement.classList.remove('lr-open');
    doc.documentElement.style.removeProperty('--lr-clear');
    if (!options.keepChrome) call(dep.engine(), 'setChrome', 'full');
  }

  const cardCount = () => (view && view.session ? view.session.total : 0);
  function goTo(n) {
    if (!cardCount()) return false;
    const from = view.session.index;
    if (view.phase === 'finished') { delete view.el.dataset.view; view.barSignature = ''; }
    const to = view.session.jump(n);
    showCard(to < from ? -1 : 1);
    return true;
  }

  /* What the tutor may read. Options keep the letters the learner sees. */
  function getContext() {
    if (!view || !view.session) return null;
    const { session } = view;
    const source = session.card;
    const card = Object.assign({}, source);
    if (source.claim) card.body = `Claim: ${source.claim} ${source.body || ''}`;
    if (source.steps) card.steps = source.steps.slice(0, Math.max(1, session.state.n || 0)).map(s => ({ tex: s.tex ? `$${s.tex}$` : s.text, why: s.why }));
    if (source.reveal) card.reveal = asList(source.reveal).join(' ');
    if (source.answer) {
      card.answer = Object.assign({}, source.answer, { question: source.question || source.answer.prompt || '' });
      if (source.answer.options) card.answer.options = view.order.map(i => source.answer.options[i]);
    }
    const f = source.figure;
    let state = null;
    try { state = view.figure ? call(view.figure, 'getState') || null : null; } catch (error) { state = null; }
    const known = f && f.widget && root.MathWidgets ? call(root.MathWidgets, 'get', f.widget) : null;
    return {
      moduleId: session.moduleId, topicId: session.topicId, title: view.topic.title, index: session.index, total: session.total, finished: view.phase === 'finished',
      card, solved: session.isDone(),
      figure: f && f.widget ? { widget: f.widget, caption: f.caption || '', title: (known && known.title) || '', state } : {},
      attempts: session.attempts.slice(-5).map(a => Object.assign({}, a)), hintsShown: session.hints.slice()
    };
  }

  root.LessonRunner = {
    open, close, getContext, getStatus, on, exportData, importData, cardCount, goTo,
    isOpen: () => !!view,
    reload: () => { cache = null; },
    core: { grade, diagnoseNumber, goalMet, goalState, cardKey, findCardIndex, createSession, normalizeStore, fitsParam, answerText, tex, splitReveal, trayOrder, keyed, optionOrder }
  };
})(typeof window !== 'undefined' ? window : globalThis);
