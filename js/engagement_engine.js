/* ============================================================
   ENGAGEMENT ENGINE: Intrinsic synthesis, honest rewards,
   calibration, Socratic cliffhangers, stopping cues,
   60-second quick sessions, and zero-backend snapshots.
   Strictly local ('math_hero_engagement'), zero network calls,
   and strict ZERO LDW (no rewards or praise for wrong answers).
   ============================================================ */
const EngagementEngine = (() => {
  const STORAGE_KEY = 'math_hero_engagement';
  const DAY_MS = 86400000;
  const WEEK_MS = 7 * DAY_MS;
  const SEASON_WEEKS = 6;
  const SEASON_MS = SEASON_WEEKS * WEEK_MS;
  const SEASON_TARGET = 6;
  const QUICK_HISTORY_CAP = 30;
  const QUICK_CUE_ATOMS = 5;
  const QUICK_CUE_SECONDS = 900;
  const MAX_SNAPSHOT_LENGTH = 4096;

  const SEASON_THEMES = [
    'Foundations & Proof',
    'Scaling & Dimensional Checks',
    'Functions & Representations',
    'Rates, Integrals & Change',
    'Uncertainty & Estimation',
    'Models & Failure Boundaries'
  ];

  const FIELD_TO_KIND = {
    strategySelect: 'strategy',
    exercises: 'mcq',
    freeResponse: 'free',
    quantComparison: 'qc'
  };

  const CANDIDATE_FIELDS = ['strategySelect', 'exercises', 'freeResponse', 'quantComparison'];

  const QC_CHOICES = [
    'Quantity A is greater.',
    'Quantity B is greater.',
    'The two quantities are equal.',
    'The relationship cannot be determined from the information given.'
  ];

  const CONFIDENCE_LABELS = ['Guess', 'Unsure', 'Likely', 'Certain'];

  const SNAPSHOT_KEYS = [
    'completedTopics',
    'totalTopics',
    'masteredCount',
    'accuracy',
    'calibrationGap',
    'seasonId',
    'seasonSolved',
    'streakDays'
  ];

  const DEFAULT_DATA = {
    schemaVersion: 1,
    seasonCompleted: {},
    discoveryBadges: {},
    dailyTimeBudgetMin: 15,
    lastStoppingCueAt: 0,
    quickSessionHistory: []
  };

  let data = copyJson(DEFAULT_DATA);
  const confidenceSelections = new Map();
  let quickSession = null;

  function getRoot() {
    if (typeof window !== 'undefined') return window;
    return globalThis;
  }

  /* In the browser GameState is a top-level const, so it is not a property of window. */
  function getGameState() {
    return getRoot().GameState || (typeof GameState !== 'undefined' ? GameState : null);
  }

  function isPlainObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function copyJson(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function escHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escJsArg(value) {
    return String(value == null ? '' : value)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/</g, '\\x3c')
      .replace(/>/g, '\\x3e')
      .replace(/"/g, '&quot;');
  }

  function normalizeSeasonRecord(record) {
    if (!isPlainObject(record)) return { solvedIds: [], completedAt: null };
    const solvedIds = Array.isArray(record.solvedIds)
      ? Array.from(new Set(record.solvedIds.filter(id => typeof id === 'string' && id.length > 0)))
      : [];
    const completedAt = Number.isFinite(record.completedAt) && record.completedAt > 0
      ? record.completedAt
      : null;
    return { solvedIds, completedAt };
  }

  function normalizeData(raw) {
    const src = isPlainObject(raw) ? raw : {};
    const seasonCompleted = {};
    if (isPlainObject(src.seasonCompleted)) {
      for (const [seasonId, rec] of Object.entries(src.seasonCompleted)) {
        if (seasonId) seasonCompleted[seasonId] = normalizeSeasonRecord(rec);
      }
    }
    const discoveryBadges = {};
    if (isPlainObject(src.discoveryBadges)) {
      for (const [badgeId, val] of Object.entries(src.discoveryBadges)) {
        if (badgeId && val) {
          discoveryBadges[badgeId] = isPlainObject(val) ? copyJson(val) : { unlockedAt: Number(val) || 0 };
        }
      }
    }
    const budget = Number.isFinite(src.dailyTimeBudgetMin) && src.dailyTimeBudgetMin > 0
      ? Math.max(5, Math.min(240, Math.round(src.dailyTimeBudgetMin)))
      : DEFAULT_DATA.dailyTimeBudgetMin;
    const lastCue = Number.isFinite(src.lastStoppingCueAt) && src.lastStoppingCueAt >= 0
      ? src.lastStoppingCueAt
      : 0;
    const history = Array.isArray(src.quickSessionHistory)
      ? src.quickSessionHistory.filter(isPlainObject).slice(-QUICK_HISTORY_CAP).map(copyJson)
      : [];
    return {
      schemaVersion: 1,
      seasonCompleted,
      discoveryBadges,
      dailyTimeBudgetMin: budget,
      lastStoppingCueAt: lastCue,
      quickSessionHistory: history
    };
  }

  /* ============================================================
     1. STORAGE LIFECYCLE
     ============================================================ */
  function load() {
    let parsed = {};
    try {
      const storage = getRoot().localStorage;
      if (storage && typeof storage.getItem === 'function') {
        const raw = storage.getItem(STORAGE_KEY);
        if (raw) parsed = JSON.parse(raw);
      }
    } catch (e) {
      parsed = {};
    }
    data = normalizeData(parsed);
    return getData();
  }

  function save() {
    try {
      const storage = getRoot().localStorage;
      if (storage && typeof storage.setItem === 'function') {
        storage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      }
    } catch (e) {
      return false;
    }
    return false;
  }

  function init() {
    return load();
  }

  function getData() {
    return copyJson(data);
  }

  function exportData() {
    return copyJson(data);
  }

  function importData(incoming) {
    if (!isPlainObject(incoming)) return false;
    data = normalizeData(incoming);
    save();
    return true;
  }

  /* ============================================================
     2. DETERMINISTIC 6-WEEK SEASONAL SYNTHESIS ROTATION
     ============================================================ */
  function createLcg(seedValue) {
    let state = (Math.floor(Number(seedValue)) || 0) >>> 0;
    if (state === 0) state = 0x6d2b79f5;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function getCurrentSeason(nowMs = Date.now()) {
    const ts = Number.isFinite(nowMs) ? nowMs : Date.now();
    const epochWeek = Math.floor(ts / WEEK_MS);
    const index = Math.floor(epochWeek / SEASON_WEEKS);
    const themeIdx = ((index % SEASON_THEMES.length) + SEASON_THEMES.length) % SEASON_THEMES.length;
    const theme = SEASON_THEMES[themeIdx];
    const startsAt = index * SEASON_MS;
    const endsAt = (index + 1) * SEASON_MS;
    const daysRemaining = Math.max(0, Math.ceil((endsAt - ts) / DAY_MS));
    const year = new Date(startsAt).getUTCFullYear();
    const cycleSlot = (((index % 9) + 9) % 9) + 1;
    const id = `${year}-C${cycleSlot}-${index}`;
    return { id, index, epochWeek, theme, startsAt, endsAt, daysRemaining };
  }

  function collectCandidateItems(modules) {
    const items = [];
    if (!Array.isArray(modules)) return items;
    modules.forEach(mod => {
      if (!mod || !mod.id || !Array.isArray(mod.topics)) return;
      mod.topics.forEach(topic => {
        if (!topic || !topic.id) return;
        CANDIDATE_FIELDS.forEach(field => {
          const list = topic[field];
          if (!Array.isArray(list)) return;
          list.forEach((problem, index) => {
            if (!problem || typeof problem !== 'object') return;
            items.push({
              itemId: `${mod.id}::${topic.id}::${field}::${index}`,
              moduleId: mod.id,
              topicId: topic.id,
              topicTitle: topic.title || topic.id,
              field,
              index,
              kind: FIELD_TO_KIND[field],
              problem
            });
          });
        });
      });
    });
    return items;
  }

  function buildSeasonalChallenge(modules, nowMs = Date.now()) {
    const season = getCurrentSeason(nowMs);
    const pool = collectCandidateItems(modules);
    if (!pool.length) return [];

    // Canonical sort ensures identical output regardless of input ordering.
    pool.sort((a, b) => a.itemId.localeCompare(b.itemId));
    const rng = createLcg((season.index + 1) * 2654435761);
    const shuffled = pool.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    const picked = [];
    const usedItems = new Set();
    const usedModules = new Set();
    const usedTopics = new Set();
    const limit = Math.min(SEASON_TARGET, shuffled.length);

    // Pass 1: maximize cross-module diversity.
    for (const item of shuffled) {
      if (picked.length >= limit) break;
      if (!usedModules.has(item.moduleId)) {
        picked.push(item);
        usedItems.add(item.itemId);
        usedModules.add(item.moduleId);
        usedTopics.add(`${item.moduleId}::${item.topicId}`);
      }
    }
    // Pass 2: maximize cross-topic diversity.
    for (const item of shuffled) {
      if (picked.length >= limit) break;
      const topicKey = `${item.moduleId}::${item.topicId}`;
      if (!usedItems.has(item.itemId) && !usedTopics.has(topicKey)) {
        picked.push(item);
        usedItems.add(item.itemId);
        usedTopics.add(topicKey);
      }
    }
    // Pass 3: fill remaining slots from distinct items when modules are small.
    for (const item of shuffled) {
      if (picked.length >= limit) break;
      if (!usedItems.has(item.itemId)) {
        picked.push(item);
        usedItems.add(item.itemId);
      }
    }
    return picked;
  }

  function recordSeasonItem(seasonId, itemId, correct) {
    if (typeof seasonId !== 'string' || !seasonId) return null;
    if (typeof itemId !== 'string' || !itemId) return getSeasonProgress(seasonId);
    if (!correct) return getSeasonProgress(seasonId);

    const existing = normalizeSeasonRecord(data.seasonCompleted[seasonId]);
    if (!existing.solvedIds.includes(itemId)) {
      existing.solvedIds.push(itemId);
    }
    if (existing.solvedIds.length >= SEASON_TARGET && !existing.completedAt) {
      existing.completedAt = Date.now();
    }
    data.seasonCompleted[seasonId] = existing;
    save();
    return getSeasonProgress(seasonId);
  }

  function isSeasonComplete(seasonId) {
    const rec = data.seasonCompleted[seasonId];
    return !!(rec && rec.completedAt);
  }

  function getSeasonProgress(seasonId) {
    const rec = normalizeSeasonRecord(data.seasonCompleted[seasonId]);
    return {
      seasonId,
      solvedIds: rec.solvedIds.slice(),
      solvedCount: rec.solvedIds.length,
      target: SEASON_TARGET,
      completed: !!rec.completedAt,
      completedAt: rec.completedAt
    };
  }

  /* ============================================================
     3. HONEST VARIABLE REWARDS (STRICT ZERO LDW)
     ============================================================ */
  function incrementGameStateFeat(gs, key, amount = 1) {
    if (!gs) return;
    if (typeof gs.recordConceptualFeat === 'function') {
      gs.recordConceptualFeat(key, amount);
    } else if (typeof gs.recordFeat === 'function') {
      gs.recordFeat(key, amount);
    } else if (typeof gs.incrementFeat === 'function') {
      gs.incrementFeat(key, amount);
    } else if (typeof gs.updateFeat === 'function') {
      gs.updateFeat(key, amount);
    } else if (isPlainObject(gs.feats)) {
      const prev = Number.isFinite(gs.feats[key]) ? gs.feats[key] : 0;
      gs.feats[key] = prev + amount;
    }
  }

  function setGameStateFeatFlag(gs, key, value) {
    if (!gs) return;
    if (typeof gs.recordConceptualFeat === 'function') {
      gs.recordConceptualFeat(key, value);
    } else if (typeof gs.setFeat === 'function') {
      gs.setFeat(key, value);
    } else if (typeof gs.updateFeat === 'function') {
      gs.updateFeat(key, value);
    } else if (isPlainObject(gs.feats)) {
      gs.feats[key] = value;
    }
  }

  function tryUnlockDiscoveryBadge(gs, badgeId, title, desc) {
    if (!badgeId) return null;
    const alreadyLocal = !!data.discoveryBadges[badgeId];
    if (!alreadyLocal) {
      data.discoveryBadges[badgeId] = { unlockedAt: Date.now(), title, desc };
      save();
    }
    if (gs && typeof gs.unlockBadge === 'function') {
      gs.unlockBadge(badgeId, title, desc);
    }
    return alreadyLocal ? null : badgeId;
  }

  function evaluateBonus(input = {}) {
    // STRICT ZERO LDW: wrong answers never trigger bonuses, feats, badges, or praise.
    if (!input || input.correct !== true) {
      return { bonus: false, xpBonus: 0, reason: null, message: null, badge: null };
    }

    const root = getRoot();
    const gs = getGameState();
    const review = root.ReviewEngine || null;

    const isHardNoHint = input.difficulty === 'hard' && !input.hintUsed;
    const isRecovery = !!input.isRecovery;
    const isCrossBranch = !!input.isCrossBranch;

    if (isHardNoHint) incrementGameStateFeat(gs, 'hardSolved', 1);
    if (isRecovery) incrementGameStateFeat(gs, 'errorRecoveries', 1);
    if (input.field === 'strategySelect') incrementGameStateFeat(gs, 'strategyStreak', 1);

    let calibratedPass = false;
    if (review && typeof review.getCalibrationGap === 'function') {
      const cal = review.getCalibrationGap();
      if (cal && Number.isFinite(cal.samples)) {
        setGameStateFeatFlag(gs, 'calibratedSamples', cal.samples);
        const pass = cal.samples >= 15 && typeof cal.gap === 'number' && Math.abs(cal.gap) <= 0.10;
        setGameStateFeatFlag(gs, 'calibratedPass', pass);
        calibratedPass = pass;
      }
    }

    let xpBonus = 0;
    let reason = null;
    let message = null;
    let badge = null;

    if (isHardNoHint) {
      xpBonus = 25;
      reason = 'hard_no_hint';
      message = 'Hard problem, no hint: +25 XP';
      badge = tryUnlockDiscoveryBadge(
        gs,
        'quiet_breakthrough',
        'Quiet Breakthrough',
        'Solved a hard problem correctly without hints.'
      );
    } else if (isRecovery) {
      xpBonus = 20;
      reason = 'recovery';
      message = 'Solved after an earlier miss: +20 XP';
      badge = tryUnlockDiscoveryBadge(
        gs,
        'comeback_proof',
        'Error Recovery',
        'Solved a problem after an earlier incorrect attempt.'
      );
    } else if (isCrossBranch) {
      xpBonus = 15;
      reason = 'cross_branch';
      message = 'Linked two courses: +15 XP';
      badge = tryUnlockDiscoveryBadge(
        gs,
        'bridge_builder',
        'Cross-Branch Link',
        'Solved a problem connecting two separate modules.'
      );
    }

    if (calibratedPass && !badge) {
      badge = tryUnlockDiscoveryBadge(
        gs,
        'calibrated_thinker',
        'Calibrated Judgment',
        'Maintained confidence within 10% of accuracy over 15+ rated attempts.'
      );
    }

    if (xpBonus > 0 && gs && typeof gs.addXP === 'function') {
      // Pass bonus as flatBonus so streak multipliers do not inflate it.
      gs.addXP(0, 'practice', xpBonus);
    }

    return {
      bonus: xpBonus > 0,
      xpBonus,
      reason,
      message,
      badge
    };
  }

  /* ============================================================
     4. CONFIDENCE CALIBRATION UI HELPER
     ============================================================ */
  function renderConfidenceBar(cardId) {
    const safeId = escJsArg(cardId);
    const htmlId = escHtml(cardId);
    const selected = getConfidence(cardId);
    const buttons = CONFIDENCE_LABELS.map((label, level) => {
      const active = selected === level;
      return `<button type="button" class="confidence-btn${active ? ' active' : ''}" data-level="${level}" aria-pressed="${active ? 'true' : 'false'}" onclick="EngagementEngine.setConfidence('${safeId}', ${level}, this)">${level}: ${escHtml(label)}</button>`;
    }).join('');
    return `<div class="confidence-bar" id="${htmlId}-confidence" role="group" aria-label="Confidence before checking">${buttons}</div>`;
  }

  function setConfidence(cardId, level, btn) {
    if (typeof cardId !== 'string' || !cardId) return null;
    if (!Number.isInteger(level) || level < 0 || level > 3) return null;
    confidenceSelections.set(cardId, level);

    if (btn && btn.parentElement && typeof btn.parentElement.querySelectorAll === 'function') {
      const siblings = btn.parentElement.querySelectorAll('.confidence-btn');
      siblings.forEach(el => {
        const isTarget = el === btn;
        if (el.classList && typeof el.classList.toggle === 'function') {
          el.classList.toggle('active', isTarget);
        }
        if (typeof el.setAttribute === 'function') {
          el.setAttribute('aria-pressed', isTarget ? 'true' : 'false');
        }
      });
    }
    return level;
  }

  function getConfidence(cardId) {
    if (!confidenceSelections.has(cardId)) return null;
    return confidenceSelections.get(cardId);
  }

  function clearConfidence(cardId) {
    confidenceSelections.delete(cardId);
  }

  function formatCalibrationSummary(cal) {
    if (!cal || !Number.isFinite(cal.samples) || cal.samples <= 0 || !Number.isFinite(cal.gap)) {
      return {
        label: 'No rated attempts yet',
        detail: 'Rate your confidence before checking an answer to track calibration.',
        status: 'empty'
      };
    }
    const pct = Math.round(cal.gap * 100);
    const absPct = Math.abs(pct);
    const sampleNote = `across ${cal.samples} rated attempt${cal.samples === 1 ? '' : 's'}`;
    if (absPct <= 10) {
      return {
        label: `Well calibrated (${absPct}%)`,
        detail: `Confidence matches accuracy within ${absPct}% ${sampleNote}.`,
        status: 'calibrated'
      };
    }
    if (cal.gap > 0) {
      return {
        label: `Overconfident (+${pct}%)`,
        detail: `Confidence exceeds accuracy by ${pct}% ${sampleNote}.`,
        status: 'overconfident'
      };
    }
    return {
      label: `Underconfident (${pct}%)`,
      detail: `Accuracy exceeds confidence by ${absPct}% ${sampleNote}.`,
      status: 'underconfident'
    };
  }

  /* ============================================================
     5. SOCRATIC CLIFFHANGERS
     ============================================================ */
  function findTopicRecord(modules, moduleId, topicId) {
    if (!Array.isArray(modules)) return null;
    const mod = modules.find(m => m && m.id === moduleId);
    if (!mod || !Array.isArray(mod.topics)) return null;
    const topic = mod.topics.find(t => t && t.id === topicId);
    return topic ? { mod, topic } : null;
  }

  function getCliffhanger(modules, paths, moduleId, topicId) {
    const found = findTopicRecord(modules, moduleId, topicId);
    if (found && found.topic.cliffhanger) {
      const raw = found.topic.cliffhanger;
      if (typeof raw === 'string' && raw.trim()) {
        return {
          question: raw.trim(),
          targetModuleId: null,
          targetTopicId: null,
          label: 'Next question',
          note: ''
        };
      }
      if (isPlainObject(raw) && typeof raw.question === 'string' && raw.question.trim()) {
        return {
          question: raw.question.trim(),
          targetModuleId: typeof raw.targetModuleId === 'string' ? raw.targetModuleId : null,
          targetTopicId: typeof raw.targetTopicId === 'string' ? raw.targetTopicId : null,
          label: typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : 'Explore next',
          note: typeof raw.note === 'string' ? raw.note.trim() : ''
        };
      }
    }

    if (paths && typeof paths.connections === 'function' && Array.isArray(modules)) {
      const links = paths.connections(modules, moduleId, topicId) || [];
      const outgoing = links.find(link => link && link.direction === 'Apply this idea');
      if (outgoing) {
        const topicTitle = (found && found.topic.title) ? found.topic.title : topicId;
        const noteSuffix = outgoing.note ? ` ${outgoing.note}` : '';
        return {
          question: `You just studied ${topicTitle}. Next, how does that idea transfer to ${outgoing.topicTitle}?${noteSuffix}`,
          targetModuleId: outgoing.moduleId,
          targetTopicId: outgoing.topicId,
          label: `Open ${outgoing.topicTitle}`,
          note: outgoing.note || ''
        };
      }
    }
    return null;
  }

  function renderCliffhangerCard(cliffhanger) {
    if (!cliffhanger || typeof cliffhanger.question !== 'string' || !cliffhanger.question.trim()) {
      return '';
    }
    const hasTarget = !!(cliffhanger.targetModuleId && cliffhanger.targetTopicId);
    const btnHtml = hasTarget
      ? `<button type="button" class="nav-btn cliffhanger-btn" onclick="MathEngine.navigateTo('${escJsArg(cliffhanger.targetModuleId)}','${escJsArg(cliffhanger.targetTopicId)}')">${escHtml(cliffhanger.label || 'Explore next')}</button>`
      : '';
    return `<aside class="cliffhanger-card" aria-label="Question to carry forward">
      <div class="phase-label concept">Carry Forward</div>
      <p class="cliffhanger-question">${escHtml(cliffhanger.question)}</p>
      ${btnHtml}
    </aside>`;
  }

  /* ============================================================
     6. HONEST STOPPING CUE BANNER
     ============================================================ */
  function renderStoppingCue(stats = {}) {
    const solved = Number.isFinite(stats.atomsSolved) ? stats.atomsSolved : (Number.isFinite(stats.atomsCompleted) ? stats.atomsCompleted : 0);
    const accuracy = Number.isFinite(stats.accuracy) ? Math.round(stats.accuracy) : 0;
    const minutes = Number.isFinite(stats.minutesToday) ? Math.max(0, Math.round(stats.minutesToday)) : 0;
    return `<section class="stopping-cue-banner" role="status" aria-label="Session stopping cue">
      <div class="stopping-cue-copy">
        <strong>Natural Stopping Point</strong>
        <p>${solved} item${solved === 1 ? '' : 's'} solved &middot; ${accuracy}% accuracy &middot; ${minutes} min today. Pausing now supports consolidation.</p>
      </div>
      <div class="stopping-cue-actions">
        <button type="button" class="nav-btn primary" onclick="MathEngine.goHome()">Pause &amp; Finish</button>
        <button type="button" class="nav-btn" onclick="EngagementEngine.nextQuickAtom()">One More Problem</button>
      </div>
    </section>`;
  }

  /* ============================================================
     7. 60-SECOND QUICK SESSION RUNNER
     ============================================================ */
  function buildQuickAtomPool(modules) {
    return collectCandidateItems(modules).map(item => ({
      ...item,
      topicKey: `${item.moduleId}::${item.topicId}`,
      difficulty: item.problem.difficulty || 'medium'
    }));
  }

  function resolveAdaptiveDifficulty(session, moduleId, topicId) {
    const adaptive = getRoot().TelemetryAdaptive;
    if (adaptive && typeof adaptive.pickDifficulty === 'function') {
      const hasPair = typeof moduleId === 'string' && moduleId && typeof topicId === 'string' && topicId;
      const picked = hasPair
        ? adaptive.pickDifficulty(moduleId, topicId)
        : adaptive.pickDifficulty();
      if (typeof picked === 'string' && picked) return picked;
    }
    return null;
  }

  function pickQuickAtom(session) {
    const pool = session.pool || [];
    if (!pool.length) return null;

    const nextIndex = session.atomsCompleted + 1;
    const isStretchSlot = (nextIndex % 4) === 0;
    const targetDifficulty = resolveAdaptiveDifficulty(session);

    let candidates = pool.filter(item => !session.seenIds.has(item.itemId));
    if (!candidates.length) {
      session.seenIds.clear();
      candidates = pool.slice();
    }

    if (isStretchSlot) {
      const crossStretch = candidates.filter(item =>
        item.moduleId !== session.lastModuleId && item.difficulty === 'hard'
      );
      if (crossStretch.length) return crossStretch[0];
      const crossMod = candidates.filter(item => item.moduleId !== session.lastModuleId);
      if (crossMod.length) return crossMod[0];
      const hardOnly = candidates.filter(item => item.difficulty === 'hard');
      if (hardOnly.length) return hardOnly[0];
    }

    if (targetDifficulty) {
      const diffMatches = candidates.filter(item => item.difficulty === targetDifficulty);
      if (diffMatches.length) {
        const differentMod = diffMatches.find(item => item.moduleId !== session.lastModuleId);
        return differentMod || diffMatches[0];
      }
    }

    const altModule = candidates.find(item => item.moduleId !== session.lastModuleId);
    return altModule || candidates[0];
  }

  function checkFreeValue(rawValue, problem) {
    const pe = getRoot().ProblemEngine;
    if (pe && typeof pe.checkAnswer === 'function') {
      return pe.checkAnswer(rawValue, problem.accept, problem.type, problem.tolerance);
    }
    const cleaned = String(rawValue == null ? '' : rawValue).trim().replace(/\s+/g, '').toLowerCase();
    if (!cleaned || problem.accept === undefined || problem.accept === null) return false;
    const accepts = Array.isArray(problem.accept) ? problem.accept : [problem.accept];
    return accepts.some(acc => {
      if (acc instanceof RegExp) {
        acc.lastIndex = 0;
        return acc.test(cleaned);
      }
      const numAcc = typeof acc === 'number' ? acc : Number(acc);
      const numVal = Number(cleaned);
      if (Number.isFinite(numAcc) && Number.isFinite(numVal) && cleaned !== '') {
        const tol = Number.isFinite(problem.tolerance) && problem.tolerance >= 0 ? problem.tolerance : 0;
        return Math.abs(numVal - numAcc) <= tol + Number.EPSILON * 4 * Math.max(Math.abs(numVal), Math.abs(numAcc));
      }
      return cleaned === String(acc).trim().replace(/\s+/g, '').toLowerCase();
    });
  }

  function getQuickContainer() {
    if (quickSession && quickSession.containerEl) return quickSession.containerEl;
    if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
      return document.getElementById('content-inner');
    }
    return null;
  }

  function writeQuickHtml(html) {
    const el = getQuickContainer();
    if (el) {
      el.innerHTML = html;
      const me = getRoot().MathEngine;
      if (me && typeof me.renderAllMath === 'function' && el.isConnected !== false) {
        if (typeof el.querySelectorAll === 'function') {
          el.querySelectorAll('[data-math-rendered]').forEach(node => {
            if (node.dataset) delete node.dataset.mathRendered;
            if (typeof node.removeAttribute === 'function') node.removeAttribute('data-math-rendered');
          });
        }
        me.renderAllMath();
      }
    }
    return html;
  }

  function renderQuickAtom() {
    if (!quickSession || !quickSession.active || !quickSession.current) {
      return '<div class="quick-session-empty"><p>No quick practice items available.</p><button type="button" class="nav-btn primary" onclick="MathEngine.goHome()">Back to Home</button></div>';
    }
    const item = quickSession.current;
    const prob = item.problem;
    const cardId = `quick-atom-${quickSession.shownCount}`;
    const diff = escHtml(item.difficulty || 'medium');
    const elapsedSec = Math.max(0, Math.floor((Date.now() - quickSession.startedAt) / 1000));
    const showCue = quickSession.atomsCompleted >= QUICK_CUE_ATOMS || elapsedSec >= QUICK_CUE_SECONDS;
    const accuracy = quickSession.atomsCompleted > 0
      ? Math.round((quickSession.correctCount / quickSession.atomsCompleted) * 100)
      : 0;

    if (showCue && !data.lastStoppingCueAt) {
      data.lastStoppingCueAt = Date.now();
      save();
    }

    let bodyHtml = '';
    if (item.kind === 'mcq') {
      bodyHtml = `<div class="exercise-question">${prob.question || ''}</div>
        <div class="exercise-options">
          ${(prob.options || []).map((opt, idx) => `
            <button type="button" class="option-btn" onclick="EngagementEngine.submitQuickMCQ(${idx})"${quickSession.answered ? ' disabled' : ''}>
              <span class="option-letter">${String.fromCharCode(65 + idx)}</span>
              <span>${opt}</span>
            </button>`).join('')}
        </div>`;
    } else if (item.kind === 'qc') {
      bodyHtml = `${prob.setup ? `<div class="qc-given">${prob.setup}</div>` : ''}
        <div class="qc-table">
          <div class="qc-quantity"><div class="qc-quantity-label">Quantity A</div><div class="qc-quantity-value">${prob.quantityA || ''}</div></div>
          <div class="qc-quantity"><div class="qc-quantity-label">Quantity B</div><div class="qc-quantity-value">${prob.quantityB || ''}</div></div>
        </div>
        <div class="exercise-options qc-options">
          ${QC_CHOICES.map((choice, idx) => `
            <button type="button" class="option-btn" onclick="EngagementEngine.submitQuickQC(${idx})"${quickSession.answered ? ' disabled' : ''}>
              <span class="option-letter">${String.fromCharCode(65 + idx)}</span>
              <span>${escHtml(choice)}</span>
            </button>`).join('')}
        </div>`;
    } else if (item.kind === 'strategy') {
      bodyHtml = `<div class="exercise-question">${prob.scenario || prob.question || ''}</div>
        <div class="ss-question">Which method fits best?</div>
        <div class="exercise-options ss-options">
          ${(prob.options || []).map((opt, idx) => `
            <button type="button" class="option-btn" onclick="EngagementEngine.submitQuickStrategy(${idx})"${quickSession.answered ? ' disabled' : ''}>
              <span class="option-letter">${String.fromCharCode(65 + idx)}</span>
              <span>${opt}</span>
            </button>`).join('')}
        </div>`;
    } else {
      bodyHtml = `<div class="exercise-question">${prob.question || ''}</div>
        <div class="free-response-input-area">
          <div class="fr-input-group">
            <input type="text" class="fr-input" id="${escHtml(cardId)}-input" placeholder="${escHtml(prob.placeholder || 'Type your answer...')}" autocomplete="off"${quickSession.answered ? ' disabled' : ''} onkeydown="if(event.key==='Enter')EngagementEngine.submitQuickFree(this.value)" />
            <button type="button" class="fr-submit-btn"${quickSession.answered ? ' disabled' : ''} onclick="EngagementEngine.submitQuickFree((document.getElementById('${escJsArg(cardId)}-input')||{}).value)">Check</button>
          </div>
        </div>`;
    }

    const hintHtml = prob.hint
      ? `<button type="button" class="hint-btn" onclick="EngagementEngine.showQuickHint()">Need a hint?</button>${quickSession.hintUsed ? `<div class="hint-content show">${prob.hint}</div>` : ''}`
      : '';

    const feedbackHtml = quickSession.lastFeedback
      ? `<div class="exercise-feedback ${quickSession.lastFeedback.correct ? 'correct-feedback' : 'incorrect-feedback'} show">
          <h4>${quickSession.lastFeedback.correct ? 'Correct' : 'Incorrect'}</h4>
          <p>${quickSession.lastFeedback.text}</p>
          ${quickSession.lastBonus && quickSession.lastBonus.bonus ? `<div class="quick-bonus-pill">${escHtml(quickSession.lastBonus.message)}</div>` : ''}
        </div>`
      : '';

    const cueHtml = showCue
      ? renderStoppingCue({
        atomsSolved: quickSession.atomsCompleted,
        accuracy,
        minutesToday: Math.round(elapsedSec / 60)
      })
      : '';

    return `<div class="quick-session">
      ${cueHtml}
      <div class="exercise-card quick-atom-card" id="${escHtml(cardId)}" data-topic-key="${escHtml(item.topicKey)}">
        <div class="exercise-header">
          <span class="exercise-badge ${diff}">${diff}</span>
          <span class="exercise-number">${escHtml(item.topicTitle)} &middot; Item ${quickSession.atomsCompleted + (quickSession.answered ? 0 : 1)}</span>
        </div>
        ${renderConfidenceBar(cardId)}
        ${bodyHtml}
        ${hintHtml}
        ${feedbackHtml}
        <div class="quick-session-footer">
          <button type="button" class="nav-btn primary" onclick="EngagementEngine.nextQuickAtom()">One More</button>
          <button type="button" class="nav-btn" onclick="EngagementEngine.stopQuickSession()">Stop Here</button>
        </div>
      </div>
    </div>`;
  }

  function startQuickSession(modules, paths, opts = {}) {
    const adaptive = getRoot().TelemetryAdaptive;
    if (adaptive && typeof adaptive.startSession === 'function') {
      adaptive.startSession('quick');
    }
    const pool = buildQuickAtomPool(modules);
    quickSession = {
      active: pool.length > 0,
      modules: Array.isArray(modules) ? modules : [],
      paths: paths || null,
      pool,
      startedAt: Date.now(),
      itemStartedAt: Date.now(),
      shownCount: 0,
      atomsCompleted: 0,
      correctCount: 0,
      hintUsed: false,
      answered: false,
      lastFeedback: null,
      lastBonus: null,
      lastModuleId: null,
      seenIds: new Set(),
      missedItemIds: new Set(),
      current: null,
      containerEl: isPlainObject(opts) && opts.containerEl ? opts.containerEl : null
    };
    if (pool.length > 0) {
      quickSession.current = pickQuickAtom(quickSession);
      if (quickSession.current) quickSession.seenIds.add(quickSession.current.itemId);
    }
    return writeQuickHtml(renderQuickAtom());
  }

  function showQuickHint() {
    if (!quickSession || !quickSession.active) return '';
    quickSession.hintUsed = true;
    return writeQuickHtml(renderQuickAtom());
  }

  /* `asked` means that the learner opened the answer: the item comes back, and no sound marks it as wrong. */
  function finalizeQuickAnswer(correct, feedbackText, asked = false) {
    if (!quickSession || !quickSession.active || !quickSession.current || quickSession.answered) {
      return null;
    }
    const item = quickSession.current;
    const cardId = `quick-atom-${quickSession.shownCount}`;
    const conf = getConfidence(cardId);
    clearConfidence(cardId);

    const isRecovery = quickSession.missedItemIds.has(item.itemId);
    const isCrossBranch = !!(quickSession.lastModuleId && quickSession.lastModuleId !== item.moduleId);

    quickSession.answered = true;
    quickSession.atomsCompleted++;
    if (correct) {
      quickSession.correctCount++;
      quickSession.missedItemIds.delete(item.itemId);
    } else {
      quickSession.missedItemIds.add(item.itemId);
    }

    const root = getRoot();
    if (root.ReviewEngine && typeof root.ReviewEngine.recordAttempt === 'function') {
      const payload = {
        moduleId: item.moduleId,
        topicId: item.topicId,
        field: item.field,
        index: item.index,
        correct: !!correct
      };
      if (typeof conf === 'number') payload.conf = conf;
      root.ReviewEngine.recordAttempt(payload);
    }

    if (root.TelemetryAdaptive && typeof root.TelemetryAdaptive.recordAttempt === 'function') {
      root.TelemetryAdaptive.recordAttempt({
        moduleId: item.moduleId,
        topicId: item.topicId,
        field: item.field,
        index: item.index,
        difficulty: item.difficulty,
        correct: !!correct,
        latencyMs: Number.isFinite(quickSession.itemStartedAt) ? Math.max(0, Date.now() - quickSession.itemStartedAt) : null,
        hintUsed: !!quickSession.hintUsed,
        conf,
        abandoned: false
      });
    }

    let xp = 0;
    const gs = getGameState();
    if (gs) {
      if (correct && typeof gs.recordCorrectAnswer === 'function') {
        const typeByKind = item.kind === 'qc' ? 'quantComparison'
          : item.kind === 'free' ? 'freeResponse'
          : item.kind === 'strategy' ? 'strategy'
          : 'mcq';
        const res = gs.recordCorrectAnswer(item.difficulty, typeByKind, item.topicId, item.moduleId);
        xp = res && Number.isFinite(res.xpGained) ? res.xpGained : 0;
      } else if (!correct && !asked && typeof gs.recordWrongAnswer === 'function') {
        gs.recordWrongAnswer();
      }
    }

    const bonus = evaluateBonus({
      moduleId: item.moduleId,
      topicId: item.topicId,
      field: item.field,
      difficulty: item.difficulty,
      correct: !!correct,
      hintUsed: quickSession.hintUsed,
      isRecovery,
      isCrossBranch
    });
    if (bonus && Number.isFinite(bonus.xpBonus)) xp += bonus.xpBonus;

    quickSession.lastFeedback = { correct: !!correct, text: feedbackText || (correct ? 'Correct.' : 'Review the explanation and retry later.') };
    quickSession.lastBonus = bonus;
    writeQuickHtml(renderQuickAtom());
    return {
      correct: !!correct,
      xp,
      bonus,
      atomsCompleted: quickSession.atomsCompleted,
      correctCount: quickSession.correctCount
    };
  }

  function quickSolutionText(prob) {
    if (!prob) return '';
    if (Array.isArray(prob.solution)) return prob.solution.join(' ');
    if (prob.solution && Array.isArray(prob.solution.steps)) return prob.solution.steps.join(' ');
    return typeof prob.solution === 'string' ? prob.solution : '';
  }

  function submitQuickMCQ(selectedIdx, asked) {
    if (!quickSession || !quickSession.current || quickSession.current.kind !== 'mcq') return null;
    const prob = quickSession.current.problem;
    const correct = selectedIdx === prob.correctIndex;
    const explain = prob.correctExplanation || prob.explanation || quickSolutionText(prob);
    const text = correct
      ? (explain || 'Correct.')
      : ((prob.wrongExplanations && prob.wrongExplanations[selectedIdx]) || explain || 'Review this solution.');
    return finalizeQuickAnswer(correct, text, asked);
  }

  function submitQuickQC(selectedIdx, asked) {
    if (!quickSession || !quickSession.current || quickSession.current.kind !== 'qc') return null;
    const prob = quickSession.current.problem;
    const correct = selectedIdx === prob.correctIndex;
    const text = correct
      ? (prob.explanation || 'Correct.')
      : ((prob.wrongExplanations && prob.wrongExplanations[selectedIdx]) || prob.explanation || 'Review this comparison.');
    return finalizeQuickAnswer(correct, text, asked);
  }

  function submitQuickStrategy(selectedIdx, asked) {
    if (!quickSession || !quickSession.current || quickSession.current.kind !== 'strategy') return null;
    const prob = quickSession.current.problem;
    const correct = selectedIdx === prob.correctIndex;
    const text = correct
      ? (prob.explanation || 'Correct method selected.')
      : ((prob.wrongExplanations && prob.wrongExplanations[selectedIdx]) || prob.explanation || 'Another method fits better.');
    return finalizeQuickAnswer(correct, text, asked);
  }

  function submitQuickFree(rawValue, asked) {
    if (!quickSession || !quickSession.current || quickSession.current.kind !== 'free') return null;
    const value = String(rawValue == null ? '' : rawValue).trim();
    if (!value && !asked) return null;
    const prob = quickSession.current.problem;
    const correct = !asked && checkFreeValue(value, prob);
    const ans = Array.isArray(prob.accept) ? prob.accept[0] : prob.accept;
    const text = correct
      ? (prob.explanation || 'Correct.')
      : (prob.wrongHint || `Answer: ${ans}. ${prob.explanation || ''}`);
    return finalizeQuickAnswer(correct, text, asked);
  }

  function nextQuickAtom() {
    if (!quickSession || !quickSession.active) return '';
    if (quickSession.current) {
      quickSession.lastModuleId = quickSession.current.moduleId;
    }
    quickSession.shownCount++;
    quickSession.itemStartedAt = Date.now();
    quickSession.hintUsed = false;
    quickSession.answered = false;
    quickSession.lastFeedback = null;
    quickSession.lastBonus = null;
    quickSession.current = pickQuickAtom(quickSession);
    if (quickSession.current) quickSession.seenIds.add(quickSession.current.itemId);
    return writeQuickHtml(renderQuickAtom());
  }

  function stopQuickSession() {
    if (!quickSession) return null;
    const elapsedSec = Math.max(0, Math.floor((Date.now() - quickSession.startedAt) / 1000));
    const accuracy = quickSession.atomsCompleted > 0
      ? Math.round((quickSession.correctCount / quickSession.atomsCompleted) * 100)
      : 0;
    const summary = {
      endedAt: Date.now(),
      atomsCompleted: quickSession.atomsCompleted,
      correctCount: quickSession.correctCount,
      accuracy,
      elapsedSec
    };
    if (summary.atomsCompleted > 0) {
      data.quickSessionHistory.push(summary);
      if (data.quickSessionHistory.length > QUICK_HISTORY_CAP) {
        data.quickSessionHistory = data.quickSessionHistory.slice(-QUICK_HISTORY_CAP);
      }
    }
    if (summary.atomsCompleted >= QUICK_CUE_ATOMS || elapsedSec >= QUICK_CUE_SECONDS) {
      data.lastStoppingCueAt = Date.now();
    }
    quickSession.active = false;
    save();

    const adaptive = getRoot().TelemetryAdaptive;
    if (adaptive && typeof adaptive.endSession === 'function') {
      adaptive.endSession();
    }
    return summary;
  }

  function getQuickSessionState() {
    if (!quickSession) return null;
    return {
      active: quickSession.active,
      shownCount: quickSession.shownCount,
      atomsCompleted: quickSession.atomsCompleted,
      correctCount: quickSession.correctCount,
      hintUsed: quickSession.hintUsed,
      answered: quickSession.answered,
      startedAt: quickSession.startedAt,
      current: quickSession.current ? copyJson({
        itemId: quickSession.current.itemId,
        moduleId: quickSession.current.moduleId,
        topicId: quickSession.current.topicId,
        topicTitle: quickSession.current.topicTitle,
        field: quickSession.current.field,
        index: quickSession.current.index,
        kind: quickSession.current.kind,
        difficulty: quickSession.current.difficulty
      }) : null
    };
  }

  /* ============================================================
     8. ZERO-BACKEND STUDY-PARTNER SNAPSHOT
     ============================================================ */
  function fnv1aHex(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, '0');
  }

  function encodeBase64(text) {
    const root = getRoot();
    if (typeof root.btoa === 'function') {
      const bytes = unescape(encodeURIComponent(text));
      return root.btoa(bytes);
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(text, 'utf8').toString('base64');
    }
    throw new Error('Base64 encoding unavailable.');
  }

  function decodeBase64(b64) {
    const root = getRoot();
    if (typeof root.atob === 'function') {
      return decodeURIComponent(escape(root.atob(b64)));
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(b64, 'base64').toString('utf8');
    }
    throw new Error('Base64 decoding unavailable.');
  }

  function canonicalSnapshotBody(body) {
    const ordered = {
      v: body.v,
      date: body.date,
      completedTopics: body.completedTopics,
      totalTopics: body.totalTopics,
      masteredCount: body.masteredCount,
      accuracy: body.accuracy,
      calibrationGap: body.calibrationGap,
      seasonId: body.seasonId,
      seasonSolved: body.seasonSolved,
      streakDays: body.streakDays
    };
    return JSON.stringify(ordered);
  }

  function exportStudySnapshot(summaryInput = {}) {
    const src = isPlainObject(summaryInput) ? summaryInput : {};
    const numOrZero = val => (Number.isFinite(val) && val >= 0 ? Math.round(val * 100) / 100 : 0);
    const body = {
      v: 1,
      date: new Date().toISOString().slice(0, 10),
      completedTopics: Math.floor(numOrZero(src.completedTopics)),
      totalTopics: Math.floor(numOrZero(src.totalTopics)),
      masteredCount: Math.floor(numOrZero(src.masteredCount)),
      accuracy: Math.min(100, numOrZero(src.accuracy)),
      calibrationGap: Number.isFinite(src.calibrationGap) ? Math.round(src.calibrationGap * 1000) / 1000 : null,
      seasonId: typeof src.seasonId === 'string' && src.seasonId.length <= 64 ? src.seasonId : '',
      seasonSolved: Math.floor(numOrZero(src.seasonSolved)),
      streakDays: Math.floor(numOrZero(src.streakDays))
    };
    const sig = fnv1aHex(canonicalSnapshotBody(body));
    return encodeBase64(JSON.stringify({ ...body, sig }));
  }

  function verifyStudySnapshot(code) {
    if (typeof code !== 'string' || !code.trim()) {
      return { valid: false, snapshot: null, error: 'Snapshot code is empty.' };
    }
    const trimmed = code.trim();
    if (trimmed.length > MAX_SNAPSHOT_LENGTH) {
      return { valid: false, snapshot: null, error: 'Snapshot code exceeds maximum length.' };
    }
    let parsed;
    try {
      const decoded = decodeBase64(trimmed);
      parsed = JSON.parse(decoded);
    } catch (e) {
      return { valid: false, snapshot: null, error: 'Snapshot code could not be decoded.' };
    }
    if (!isPlainObject(parsed)) {
      return { valid: false, snapshot: null, error: 'Snapshot payload must be an object.' };
    }
    if (parsed.v !== 1) {
      return { valid: false, snapshot: null, error: 'Unsupported snapshot version.' };
    }
    if (typeof parsed.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(parsed.date)) {
      return { valid: false, snapshot: null, error: 'Snapshot date is invalid.' };
    }
    const allowedKeys = new Set(['v', 'date', 'sig', ...SNAPSHOT_KEYS]);
    for (const key of Object.keys(parsed)) {
      if (!allowedKeys.has(key)) {
        return { valid: false, snapshot: null, error: `Unexpected snapshot field: ${key}.` };
      }
    }
    if (typeof parsed.sig !== 'string' || !/^[0-9a-f]{8}$/.test(parsed.sig)) {
      return { valid: false, snapshot: null, error: 'Snapshot checksum is malformed.' };
    }
    const numericNonNeg = ['completedTopics', 'totalTopics', 'masteredCount', 'accuracy', 'seasonSolved', 'streakDays'];
    for (const field of numericNonNeg) {
      if (!Number.isFinite(parsed[field]) || parsed[field] < 0) {
        return { valid: false, snapshot: null, error: `Invalid numeric field: ${field}.` };
      }
    }
    if (parsed.calibrationGap !== null && !Number.isFinite(parsed.calibrationGap)) {
      return { valid: false, snapshot: null, error: 'Invalid calibrationGap value.' };
    }
    if (typeof parsed.seasonId !== 'string') {
      return { valid: false, snapshot: null, error: 'Invalid seasonId value.' };
    }
    const expectedSig = fnv1aHex(canonicalSnapshotBody(parsed));
    if (parsed.sig !== expectedSig) {
      return { valid: false, snapshot: null, error: 'Snapshot checksum mismatch.' };
    }
    return { valid: true, snapshot: copyJson(parsed), error: null };
  }

  return {
    STORAGE_KEY,
    SEASON_THEMES,
    init,
    load,
    save,
    exportData,
    importData,
    getData,
    getCurrentSeason,
    buildSeasonalChallenge,
    recordSeasonItem,
    isSeasonComplete,
    getSeasonProgress,
    evaluateBonus,
    renderConfidenceBar,
    setConfidence,
    getConfidence,
    clearConfidence,
    formatCalibrationSummary,
    getCliffhanger,
    renderCliffhangerCard,
    renderStoppingCue,
    buildQuickAtomPool,
    startQuickSession,
    renderQuickAtom,
    showQuickHint,
    submitQuickMCQ,
    submitQuickQC,
    submitQuickStrategy,
    submitQuickFree,
    nextQuickAtom,
    stopQuickSession,
    getQuickSessionState,
    exportStudySnapshot,
    verifyStudySnapshot
  };
})();

if (typeof window !== 'undefined') {
  window.EngagementEngine = EngagementEngine;
}
