/* ============================================================
   TELEMETRY & ADAPTIVE ENGINE (Local-Only)

   Privacy-preserving, zero-dependency localStorage telemetry layer
   that tracks learner attempts, rolling topic accuracy, session
   duration, hint usage, latency, adaptive difficulty targets,
   stopping cues, and anti-filter-bubble next-step suggestions.

   All data stays strictly local under `math_hero_telemetry`.
   No network requests are ever made.
   ============================================================ */
const TelemetryAdaptive = (() => {
  const STORAGE_KEY = 'math_hero_telemetry';
  const SCHEMA_VERSION = 1;
  const MAX_EVENTS = 300;
  const MAX_SESSIONS = 60;
  const MAX_ROLLING = 20;
  const MAX_SESSION_SEC = 7200;
  const MIN_DIFFICULTY_SAMPLES = 4;
  const DIFFICULTY_HIGH = 0.85;
  const DIFFICULTY_LOW = 0.72;
  const WEAK_TOPIC_RATE = 0.78;
  const MIN_WEAK_SAMPLES = 2;
  const STOPPING_ATOMS = 5;
  const STOPPING_SEC = 900;

  let sessionSeq = 0;
  let store = createEmptyStore();

  function createEmptyStore() {
    return {
      schemaVersion: SCHEMA_VERSION,
      events: [],
      sessions: [],
      topicRolling: {},
      activeSession: null
    };
  }

  function isPlainObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function nonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0 ? value : null;
  }

  function compositeKey(moduleId, topicId) {
    const m = nonEmptyString(moduleId);
    const t = nonEmptyString(topicId);
    return m && t ? `${m}::${t}` : null;
  }

  function isValidCompositeKey(key) {
    if (typeof key !== 'string') return false;
    const parts = key.split('::');
    return parts.length === 2 && parts[0].trim().length > 0 && parts[1].trim().length > 0;
  }

  function clampLatency(value) {
    return Number.isFinite(value) ? Math.max(0, value) : null;
  }

  function clampConf(value) {
    return Number.isFinite(value) ? Math.max(0, Math.min(3, Math.round(value))) : null;
  }

  function clampNonNegInt(value) {
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  }

  function clampSessionSec(value) {
    return Number.isFinite(value) ? Math.max(0, Math.min(MAX_SESSION_SEC, Math.floor(value))) : 0;
  }

  function utcDateKey(ms) {
    return new Date(ms).toISOString().slice(0, 10);
  }

  function copyJson(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function normalizeEvent(raw) {
    if (!isPlainObject(raw) || !Number.isFinite(raw.t)) return null;
    const moduleId = nonEmptyString(raw.moduleId);
    const topicId = nonEmptyString(raw.topicId);
    const key = compositeKey(moduleId, topicId);
    const abandoned = raw.abandoned === true;
    const event = {
      t: raw.t,
      moduleId,
      topicId,
      key,
      field: nonEmptyString(raw.field),
      index: Number.isInteger(raw.index) && raw.index >= 0 ? raw.index : null,
      difficulty: nonEmptyString(raw.difficulty),
      correct: abandoned ? false : raw.correct === true,
      latencyMs: clampLatency(raw.latencyMs),
      hintUsed: raw.hintUsed === true,
      conf: clampConf(raw.conf),
      abandoned
    };
    const reason = nonEmptyString(raw.reason);
    if (reason) event.reason = reason;
    return event;
  }

  function normalizeSession(raw) {
    if (!isPlainObject(raw) || !Number.isFinite(raw.startedAt)) return null;
    const endedAt = Number.isFinite(raw.endedAt) ? raw.endedAt : raw.startedAt;
    const rawDuration = Number.isFinite(raw.durationSec)
      ? raw.durationSec
      : Math.floor((endedAt - raw.startedAt) / 1000);
    return {
      id: nonEmptyString(raw.id) || `s_${raw.startedAt}`,
      mode: nonEmptyString(raw.mode) || 'study',
      startedAt: raw.startedAt,
      endedAt,
      durationSec: clampSessionSec(rawDuration),
      atomsCompleted: clampNonNegInt(raw.atomsCompleted),
      correct: clampNonNegInt(raw.correct),
      attempted: clampNonNegInt(raw.attempted),
      reason: nonEmptyString(raw.reason) || 'completed'
    };
  }

  function normalizeActiveSession(raw) {
    if (!isPlainObject(raw) || !Number.isFinite(raw.startedAt)) return null;
    const lastActivityAt = Number.isFinite(raw.lastActivityAt) ? raw.lastActivityAt : raw.startedAt;
    return {
      id: nonEmptyString(raw.id) || `s_${raw.startedAt}`,
      mode: nonEmptyString(raw.mode) || 'study',
      startedAt: raw.startedAt,
      lastActivityAt,
      atomsCompleted: clampNonNegInt(raw.atomsCompleted),
      correct: clampNonNegInt(raw.correct),
      attempted: clampNonNegInt(raw.attempted)
    };
  }

  function normalizeStore(raw) {
    const next = createEmptyStore();
    if (!isPlainObject(raw)) return next;

    if (Array.isArray(raw.events)) {
      next.events = raw.events.map(normalizeEvent).filter(Boolean).slice(-MAX_EVENTS);
    }

    if (Array.isArray(raw.sessions)) {
      next.sessions = raw.sessions.map(normalizeSession).filter(Boolean).slice(-MAX_SESSIONS);
    }

    if (isPlainObject(raw.topicRolling)) {
      for (const [key, list] of Object.entries(raw.topicRolling)) {
        if (!isValidCompositeKey(key) || !Array.isArray(list)) continue;
        const cleaned = list.filter(v => v === 0 || v === 1).slice(-MAX_ROLLING);
        if (cleaned.length > 0) {
          next.topicRolling[key] = cleaned;
        }
      }
    }

    next.activeSession = normalizeActiveSession(raw.activeSession);
    return next;
  }

  function safeStorage() {
    try {
      return typeof localStorage !== 'undefined' && localStorage ? localStorage : null;
    } catch (e) {
      return null;
    }
  }

  function load() {
    let parsed = null;
    try {
      const storage = safeStorage();
      if (storage && typeof storage.getItem === 'function') {
        const raw = storage.getItem(STORAGE_KEY);
        if (raw) parsed = JSON.parse(raw);
      }
    } catch (e) {
      parsed = null;
    }
    store = normalizeStore(parsed);
    return getData();
  }

  function save() {
    try {
      const storage = safeStorage();
      if (storage && typeof storage.setItem === 'function') {
        storage.setItem(STORAGE_KEY, JSON.stringify(store));
      }
    } catch (e) { /* safe under blocked or quota-exceeded storage */ }
  }

  function init() {
    return load();
  }

  function getData() {
    return copyJson(store);
  }

  function exportData() {
    return getData();
  }

  function importData(data) {
    if (!isPlainObject(data)) return false;
    store = normalizeStore(data);
    save();
    return true;
  }

  function clearData() {
    store = createEmptyStore();
    try {
      const storage = safeStorage();
      if (storage && typeof storage.removeItem === 'function') {
        storage.removeItem(STORAGE_KEY);
      } else if (storage && typeof storage.setItem === 'function') {
        storage.setItem(STORAGE_KEY, JSON.stringify(store));
      }
    } catch (e) { /* silent */ }
    return getData();
  }

  function recordAttempt(entry) {
    if (!isPlainObject(entry)) return null;
    const now = Date.now();
    const moduleId = nonEmptyString(entry.moduleId);
    const topicId = nonEmptyString(entry.topicId);
    const key = compositeKey(moduleId, topicId);
    const abandoned = entry.abandoned === true;
    const correct = abandoned ? false : entry.correct === true;

    const event = {
      t: now,
      moduleId,
      topicId,
      key,
      field: nonEmptyString(entry.field),
      index: Number.isInteger(entry.index) && entry.index >= 0 ? entry.index : null,
      difficulty: nonEmptyString(entry.difficulty),
      correct,
      latencyMs: clampLatency(entry.latencyMs),
      hintUsed: entry.hintUsed === true,
      conf: clampConf(entry.conf),
      abandoned
    };
    const reason = nonEmptyString(entry.reason);
    if (reason) event.reason = reason;

    store.events.push(event);
    if (store.events.length > MAX_EVENTS) {
      store.events = store.events.slice(-MAX_EVENTS);
    }

    if (key && !abandoned) {
      if (!Array.isArray(store.topicRolling[key])) {
        store.topicRolling[key] = [];
      }
      store.topicRolling[key].push(correct ? 1 : 0);
      if (store.topicRolling[key].length > MAX_ROLLING) {
        store.topicRolling[key] = store.topicRolling[key].slice(-MAX_ROLLING);
      }
    }

    if (store.activeSession && !abandoned) {
      store.activeSession.atomsCompleted += 1;
      store.activeSession.attempted += 1;
      if (correct) store.activeSession.correct += 1;
      store.activeSession.lastActivityAt = now;
    }

    save();
    return copyJson(event);
  }

  function startSession(mode = 'study') {
    if (store.activeSession) {
      endSession('replaced');
    }
    const now = Date.now();
    sessionSeq += 1;
    store.activeSession = {
      id: `s_${now}_${sessionSeq}`,
      mode: nonEmptyString(mode) || 'study',
      startedAt: now,
      lastActivityAt: now,
      atomsCompleted: 0,
      correct: 0,
      attempted: 0
    };
    save();
    return copyJson(store.activeSession);
  }

  function markActivity() {
    if (!store.activeSession) return null;
    const now = Date.now();
    store.activeSession.lastActivityAt = now;
    save();
    return now;
  }

  function endSession(reason = 'completed') {
    if (!store.activeSession) return null;
    const s = store.activeSession;
    const endedAt = Date.now();
    const durationSec = clampSessionSec(Math.floor((endedAt - s.startedAt) / 1000));
    const summary = {
      id: s.id,
      mode: s.mode,
      startedAt: s.startedAt,
      endedAt,
      durationSec,
      atomsCompleted: s.atomsCompleted,
      correct: s.correct,
      attempted: s.attempted,
      reason: nonEmptyString(reason) || 'completed'
    };
    store.sessions.push(summary);
    if (store.sessions.length > MAX_SESSIONS) {
      store.sessions = store.sessions.slice(-MAX_SESSIONS);
    }
    store.activeSession = null;
    save();
    return copyJson(summary);
  }

  function recordAbandonment(moduleId, topicId, reason = 'left') {
    return recordAttempt({
      moduleId,
      topicId,
      correct: false,
      abandoned: true,
      reason: nonEmptyString(reason) || 'left'
    });
  }

  function filterTopicEvents(moduleId, topicId) {
    const hasMod = moduleId != null;
    const hasTop = topicId != null;
    if (hasMod !== hasTop) return null;
    if (hasMod && hasTop) {
      const key = compositeKey(moduleId, topicId);
      if (!key) return null;
      return store.events.filter(e => !e.abandoned && e.key === key);
    }
    return store.events.filter(e => !e.abandoned);
  }

  function getSuccessRate(moduleId, topicId) {
    const hasMod = moduleId != null;
    const hasTop = topicId != null;
    if (hasMod !== hasTop) {
      return { rate: null, samples: 0 };
    }
    if (hasMod && hasTop) {
      const key = compositeKey(moduleId, topicId);
      const list = key && store.topicRolling[key];
      if (!Array.isArray(list) || list.length === 0) {
        return { rate: null, samples: 0 };
      }
      let sum = 0;
      for (let i = 0; i < list.length; i += 1) sum += list[i];
      return { rate: sum / list.length, samples: list.length };
    }
    const recent = store.events.filter(e => !e.abandoned).slice(-MAX_ROLLING);
    if (recent.length === 0) {
      return { rate: null, samples: 0 };
    }
    let correct = 0;
    for (let i = 0; i < recent.length; i += 1) {
      if (recent[i].correct) correct += 1;
    }
    return { rate: correct / recent.length, samples: recent.length };
  }

  function pickDifficulty(moduleId, topicId) {
    const { rate, samples } = getSuccessRate(moduleId, topicId);
    if (samples < MIN_DIFFICULTY_SAMPLES || rate === null) return 'medium';
    if (rate > DIFFICULTY_HIGH) return 'hard';
    if (rate < DIFFICULTY_LOW) return 'easy';
    return 'medium';
  }

  function shouldRecommendFaded(moduleId, topicId) {
    const { rate, samples } = getSuccessRate(moduleId, topicId);
    return samples >= MIN_DIFFICULTY_SAMPLES && rate !== null && rate < DIFFICULTY_LOW;
  }

  function getTodayMinutes(nowMs) {
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const todayKey = utcDateKey(now);
    let totalSec = 0;

    for (let i = 0; i < store.sessions.length; i += 1) {
      const s = store.sessions[i];
      if (Number.isFinite(s.startedAt) && utcDateKey(s.startedAt) === todayKey) {
        totalSec += clampSessionSec(s.durationSec);
      }
    }

    if (store.activeSession && Number.isFinite(store.activeSession.startedAt)
      && utcDateKey(store.activeSession.startedAt) === todayKey) {
      totalSec += clampSessionSec(Math.floor((now - store.activeSession.startedAt) / 1000));
    }

    return Math.round(totalSec / 60);
  }

  function getSessionStats(nowMs) {
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const s = store.activeSession;
    if (!s) {
      return {
        active: false,
        mode: null,
        atomsCompleted: 0,
        elapsedSec: 0,
        correct: 0,
        attempted: 0,
        accuracy: null,
        stoppingCueDue: false
      };
    }
    const elapsedSec = clampSessionSec(Math.floor((now - s.startedAt) / 1000));
    const accuracy = s.attempted > 0 ? s.correct / s.attempted : null;
    const stoppingCueDue = s.atomsCompleted >= STOPPING_ATOMS || elapsedSec >= STOPPING_SEC;
    return {
      active: true,
      mode: s.mode,
      atomsCompleted: s.atomsCompleted,
      elapsedSec,
      correct: s.correct,
      attempted: s.attempted,
      accuracy,
      stoppingCueDue
    };
  }

  function getTopicHintRate(moduleId, topicId) {
    const events = filterTopicEvents(moduleId, topicId);
    if (!events || events.length === 0) {
      return { rate: null, samples: 0 };
    }
    let hints = 0;
    for (let i = 0; i < events.length; i += 1) {
      if (events[i].hintUsed) hints += 1;
    }
    return { rate: hints / events.length, samples: events.length };
  }

  function getAverageLatencyMs(moduleId, topicId) {
    const events = filterTopicEvents(moduleId, topicId);
    if (!events || events.length === 0) return null;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < events.length; i += 1) {
      const lat = events[i].latencyMs;
      if (Number.isFinite(lat) && lat >= 0) {
        sum += lat;
        count += 1;
      }
    }
    return count > 0 ? sum / count : null;
  }

  function isTopicCompleted(moduleId, topicId, progress, masteredMap) {
    const key = compositeKey(moduleId, topicId);
    if (!key) return false;
    if (isPlainObject(masteredMap)) {
      const m = masteredMap[key];
      if (m === true) return true;
      if (isPlainObject(m) && Number.isFinite(m.score) && m.score >= 100) return true;
    }
    if (isPlainObject(progress)) {
      const direct = progress[key];
      if (direct === true) return true;
      if (isPlainObject(direct) && direct.completed === true) return true;
      if (Number.isFinite(direct) && direct >= 100) return true;
      const modBucket = progress[moduleId];
      if (isPlainObject(modBucket)) {
        const nested = modBucket[topicId];
        if (nested === true) return true;
        if (isPlainObject(nested) && nested.completed === true) return true;
      }
      if (isPlainObject(progress.completed) && progress.completed[key] === true) return true;
    }
    return false;
  }

  function getNextSteps(modules, limit = 3, opts = {}) {
    if (!Array.isArray(modules) || modules.length === 0) return [];
    const maxItems = Number.isFinite(limit) ? Math.floor(limit) : 3;
    if (maxItems <= 0) return [];

    const options = isPlainObject(opts) ? opts : {};
    const currentModuleId = nonEmptyString(options.currentModuleId);
    const dueQueue = Array.isArray(options.dueQueue) ? options.dueQueue : [];
    const progress = options.progress;
    const masteredMap = options.masteredMap;

    const moduleList = [];
    const moduleMap = new Map();
    const topicMap = new Map();

    for (let i = 0; i < modules.length; i += 1) {
      const mod = modules[i];
      if (!isPlainObject(mod)) continue;
      const modId = nonEmptyString(mod.id);
      if (!modId || !Array.isArray(mod.topics)) continue;
      const entries = [];
      for (let j = 0; j < mod.topics.length; j += 1) {
        const topic = mod.topics[j];
        if (!isPlainObject(topic)) continue;
        const topicId = nonEmptyString(topic.id);
        if (!topicId) continue;
        const key = `${modId}::${topicId}`;
        if (topicMap.has(key)) continue;
        const entry = {
          moduleId: modId,
          topicId,
          moduleTitle: nonEmptyString(mod.title) || modId,
          topicTitle: nonEmptyString(topic.title) || topicId
        };
        entries.push(entry);
        topicMap.set(key, entry);
      }
      if (entries.length > 0 && !moduleMap.has(modId)) {
        const modEntry = { moduleId: modId, entries };
        moduleMap.set(modId, modEntry);
        moduleList.push(modEntry);
      }
    }

    if (moduleList.length === 0) return [];

    const lastByModule = new Map();
    for (let i = 0; i < store.events.length; i += 1) {
      const e = store.events[i];
      if (e.moduleId && Number.isFinite(e.t)) {
        const prev = lastByModule.get(e.moduleId);
        if (prev === undefined || e.t > prev) lastByModule.set(e.moduleId, e.t);
      }
    }

    const used = new Set();
    const results = [];

    function pushStep(entry, reason, kind) {
      if (!entry || results.length >= maxItems) return false;
      const key = `${entry.moduleId}::${entry.topicId}`;
      if (used.has(key)) return false;
      used.add(key);
      results.push({
        moduleId: entry.moduleId,
        topicId: entry.topicId,
        moduleTitle: entry.moduleTitle,
        topicTitle: entry.topicTitle,
        reason,
        kind,
        targetDifficulty: pickDifficulty(entry.moduleId, entry.topicId)
      });
      return true;
    }

    // Slot 1: Review (dueQueue item first, else weakest rolling topic < 0.78 with >= 2 samples)
    let pickedReview = false;
    for (let i = 0; i < dueQueue.length; i += 1) {
      const due = dueQueue[i];
      if (!isPlainObject(due)) continue;
      const key = compositeKey(due.moduleId, due.topicId);
      if (!key || !topicMap.has(key)) continue;
      if (pushStep(topicMap.get(key), 'Due for spaced review', 'review')) {
        pickedReview = true;
        break;
      }
    }

    if (!pickedReview) {
      const weakCandidates = [];
      for (const [key, list] of Object.entries(store.topicRolling)) {
        if (!topicMap.has(key) || !Array.isArray(list) || list.length < MIN_WEAK_SAMPLES) continue;
        let sum = 0;
        for (let i = 0; i < list.length; i += 1) sum += list[i];
        const rate = sum / list.length;
        if (rate < WEAK_TOPIC_RATE) {
          weakCandidates.push({ key, rate, samples: list.length });
        }
      }
      weakCandidates.sort((a, b) => a.rate - b.rate || b.samples - a.samples);
      if (weakCandidates.length > 0) {
        pushStep(topicMap.get(weakCandidates[0].key), 'Low recent accuracy; review recommended', 'review');
      }
    }

    // Slot 2: Progression (next uncompleted topic in currentModuleId, else first module with uncompleted)
    function findUncompletedInModule(modEntry) {
      for (let i = 0; i < modEntry.entries.length; i += 1) {
        const entry = modEntry.entries[i];
        const key = `${entry.moduleId}::${entry.topicId}`;
        if (!used.has(key) && !isTopicCompleted(entry.moduleId, entry.topicId, progress, masteredMap)) {
          return entry;
        }
      }
      return null;
    }

    let progressionEntry = null;
    if (currentModuleId && moduleMap.has(currentModuleId)) {
      progressionEntry = findUncompletedInModule(moduleMap.get(currentModuleId));
    }
    if (!progressionEntry) {
      for (let i = 0; i < moduleList.length; i += 1) {
        const candidate = findUncompletedInModule(moduleList[i]);
        if (candidate) {
          progressionEntry = candidate;
          break;
        }
      }
    }
    if (progressionEntry) {
      pushStep(progressionEntry, 'Next uncompleted topic', 'progression');
    }

    // Slot 3: Stretch (anti-filter-bubble: DIFFERENT module from currentModuleId and prior slots)
    if (results.length < maxItems && moduleList.length > 1) {
      const excludedModules = new Set();
      if (currentModuleId) excludedModules.add(currentModuleId);
      const usedModules = new Set(results.map(r => r.moduleId));

      const sortStretchModules = list => list.slice().sort((a, b) => {
        const aTouched = lastByModule.has(a.moduleId) ? 1 : 0;
        const bTouched = lastByModule.has(b.moduleId) ? 1 : 0;
        if (aTouched !== bTouched) return aTouched - bTouched;
        const aLast = lastByModule.get(a.moduleId) || 0;
        const bLast = lastByModule.get(b.moduleId) || 0;
        return aLast - bLast;
      });

      const primaryCandidates = sortStretchModules(
        moduleList.filter(m => !excludedModules.has(m.moduleId) && !usedModules.has(m.moduleId))
      );
      const secondaryCandidates = sortStretchModules(
        moduleList.filter(m => !excludedModules.has(m.moduleId) && usedModules.has(m.moduleId))
      );
      const fallbackCandidates = sortStretchModules(
        moduleList.filter(m => !usedModules.has(m.moduleId))
      );

      const pickStretch = modCandidates => {
        for (let i = 0; i < modCandidates.length; i += 1) {
          const uncompleted = findUncompletedInModule(modCandidates[i]);
          if (uncompleted) return uncompleted;
        }
        for (let i = 0; i < modCandidates.length; i += 1) {
          const modEntry = modCandidates[i];
          for (let j = 0; j < modEntry.entries.length; j += 1) {
            const entry = modEntry.entries[j];
            if (!used.has(`${entry.moduleId}::${entry.topicId}`)) return entry;
          }
        }
        return null;
      };

      const stretchEntry = pickStretch(primaryCandidates)
        || pickStretch(secondaryCandidates)
        || pickStretch(fallbackCandidates);
      if (stretchEntry) {
        pushStep(stretchEntry, 'Cross-module stretch topic', 'stretch');
      }
    }

    // Fill any remaining capacity up to limit with distinct uncompleted topics, then any unused topic
    if (results.length < maxItems) {
      for (let i = 0; i < moduleList.length && results.length < maxItems; i += 1) {
        for (let j = 0; j < moduleList[i].entries.length && results.length < maxItems; j += 1) {
          const entry = moduleList[i].entries[j];
          if (!isTopicCompleted(entry.moduleId, entry.topicId, progress, masteredMap)) {
            pushStep(entry, 'Next uncompleted topic', 'progression');
          }
        }
      }
    }
    if (results.length < maxItems) {
      for (let i = 0; i < moduleList.length && results.length < maxItems; i += 1) {
        for (let j = 0; j < moduleList[i].entries.length && results.length < maxItems; j += 1) {
          pushStep(moduleList[i].entries[j], 'Additional practice topic', 'progression');
        }
      }
    }

    return results;
  }

  return {
    init,
    load,
    save,
    exportData,
    importData,
    clearData,
    recordAttempt,
    startSession,
    markActivity,
    endSession,
    recordAbandonment,
    getSuccessRate,
    pickDifficulty,
    shouldRecommendFaded,
    getTodayMinutes,
    getSessionStats,
    getNextSteps,
    getTopicHintRate,
    getAverageLatencyMs,
    getData
  };
})();
window.TelemetryAdaptive = TelemetryAdaptive;
