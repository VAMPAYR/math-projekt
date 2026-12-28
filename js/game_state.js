/* ============================================================
   GAME STATE: XP, Levels, Streaks, Achievements, Daily Challenges
   ============================================================ */
const GameState = (() => {
  const STORAGE_KEY = 'math_hero_game_state';
  const STREAK_KEY = 'math_hero_streak';

  /* ---- Defaults ---- */
  const DEFAULT_STATE = {
    xp: 0,
    level: 1,
    totalProblemsCorrect: 0,
    totalProblemsAttempted: 0,
    totalTimeSpent: 0,
    streakDays: 0,
    lastActiveDate: null,
    streakPaused: false,
    streakParachute: { month: '', remaining: 2, usedDates: [] },
    conceptualFeats: {
      hardSolved: 0,
      errorRecoveries: 0,
      strategyStreak: 0,
      bestStrategyStreak: 0,
      crossModuleDays: 0,
      calibratedSamples: 0,
      calibratedPass: false,
      transferBridges: 0
    },
    currentSessionCorrect: 0,
    currentSessionAttempted: 0,
    currentStreak: 0, // consecutive correct answers
    bestStreak: 0,
    achievements: {},
    hadPerfectDrill: false,
    dailyChallengeCompleted: {},
    modeStats: {
      learn: { completed: 0, xpEarned: 0 },
      practice: { correct: 0, attempted: 0, xpEarned: 0 },
      challenge: { completed: 0, xpEarned: 0 },
      speedDrill: { bestWpm: 0, totalDrills: 0, xpEarned: 0 },
    },
    masterySchemaVersion: 2,
    topicMastery: {}, // moduleId::topicId -> { score: 0-100, problemsSolved: N }
    legacyTopicMastery: {} // preserved histories whose module cannot be identified
  };

  let state = {};

  /* ---- Level Thresholds ---- */
  const LEVEL_THRESHOLDS = [
    0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5200,
    6600, 8200, 10000, 12000, 14500, 17500, 21000, 25000, 30000, 36000,
    43000, 51000, 60000, 70000, 82000, 95000, 110000, 130000, 155000, 185000
  ];

  const LEVEL_TITLES = [
    'Novice', 'Learner', 'Student', 'Scholar', 'Adept',
    'Practitioner', 'Specialist', 'Expert', 'Master', 'Grandmaster',
    'Sage', 'Mathematician', 'Theorist', 'Professor', 'Analyst',
    'Modeler', 'Proof Reader', 'Problem Solver', 'Researcher', 'Advanced Analyst',
    'Infinity', 'Omega', 'Aleph', 'Euler', 'Gauss',
    'Riemann', 'Ramanujan', 'Newton', 'Complete', 'Final Review'
  ];

  /* ---- XP Rewards ---- */
  const XP_REWARDS = {
    mcqCorrect: 10,
    mcqCorrectHard: 25,
    mcqCorrectMedium: 15,
    freeResponseCorrect: 20,
    freeResponseHard: 40,
    stepByStepComplete: 30,
    challengeComplete: 50,
    challengeChainComplete: 150,
    drillProblem: 5,
    drillBonusSpeed: 15,
    drillPerfectRound: 50,
    dailyChallengeComplete: 100,
    proofComplete: 60,
    matchingComplete: 15,
    quantComparison: 20,
    quantComparisonHard: 35,
    multiSelectCorrect: 25,
    miniGameCorrect: 15,
    completionCorrect: 30,
    strategyCorrect: 15,
    figureTask: 3,
    streakBonus3: 20,
    streakBonus5: 50,
    streakBonus10: 120,
    streakBonus25: 300,
    topicMastery: 200,
    firstCorrect: 5,
  };

  /* ---- Achievement Definitions ---- */
  const ACHIEVEMENTS = {
    first_blood: { title: 'First Problem', desc: 'Solve your first problem', icon: '', condition: s => s.totalProblemsCorrect >= 1 },
    streak_3: { title: 'Three-Step Streak', desc: '3 correct in a row', icon: '', condition: s => s.bestStreak >= 3 },
    streak_5: { title: 'Five-Step Streak', desc: '5 correct in a row', icon: '', condition: s => s.bestStreak >= 5 },
    streak_10: { title: 'Ten-Step Streak', desc: '10 correct in a row', icon: '', condition: s => s.bestStreak >= 10 },
    streak_25: { title: 'Twenty-Five-Step Streak', desc: '25 correct in a row', icon: '', condition: s => s.bestStreak >= 25 },
    problems_10: { title: 'Getting Started', desc: 'Solve 10 problems', icon: '', condition: s => s.totalProblemsCorrect >= 10 },
    problems_50: { title: 'Dedicated', desc: 'Solve 50 problems', icon: '', condition: s => s.totalProblemsCorrect >= 50 },
    problems_100: { title: 'Centurion', desc: 'Solve 100 problems', icon: '', condition: s => s.totalProblemsCorrect >= 100 },
    problems_500: { title: 'Sustained Practice', desc: 'Solve 500 problems', icon: '', condition: s => s.totalProblemsCorrect >= 500 },
    problems_1000: { title: 'Thousand Club', desc: 'Solve 1000 problems', icon: '', condition: s => s.totalProblemsCorrect >= 1000 },
    level_5: { title: 'Adept', desc: 'Reach Level 5', icon: '', condition: s => s.level >= 5 },
    level_10: { title: 'Master', desc: 'Reach Level 10', icon: '', condition: s => s.level >= 10 },
    level_20: { title: 'Advanced Level', desc: 'Reach Level 20', icon: '', condition: s => s.level >= 20 },
    speed_demon: { title: 'Accurate Drill', desc: 'Complete a speed drill with 100% accuracy', icon: '', condition: s => !!s.hadPerfectDrill },
    challenge_1: { title: 'Challenger', desc: 'Complete your first challenge', icon: '', condition: s => s.modeStats?.challenge?.completed >= 1 },
    challenge_10: { title: 'Challenge Practice', desc: 'Complete 10 challenges', icon: '', condition: s => s.modeStats?.challenge?.completed >= 10 },
    daily_3: { title: 'Consistent', desc: 'Complete 3 daily challenges', icon: '', condition: s => Object.keys(s.dailyChallengeCompleted || {}).length >= 3 },
    daily_7: { title: 'Weekly Practice', desc: 'Complete 7 daily challenges', icon: '', condition: s => Object.keys(s.dailyChallengeCompleted || {}).length >= 7 },
    mastery_1: { title: 'Topic Master', desc: 'Master your first topic (100%)', icon: '', condition: s => Object.values(s.topicMastery || {}).some(t => t.score >= 100) },
    accuracy_90: { title: 'Sharpshooter', desc: 'Maintain 90%+ accuracy over 50+ problems', icon: '', condition: s => s.totalProblemsAttempted >= 50 && (s.totalProblemsCorrect / s.totalProblemsAttempted) >= 0.9 },
    streak_days_3: { title: 'Three Day Streak', desc: 'Practice 3 days in a row', icon: '', condition: s => s.streakDays >= 3 },
    streak_days_7: { title: 'Weekly Habit', desc: 'Practice 7 days in a row', icon: '', condition: s => s.streakDays >= 7 },
    streak_days_30: { title: 'Monthly Practice', desc: 'Practice 30 days in a row', icon: '', condition: s => s.streakDays >= 30 },
    calibrated_mind: { title: 'Calibrated Mind', desc: 'Keep calibration gap within 10% over 15+ rated items', icon: '', condition: s => (s.conceptualFeats?.calibratedSamples || 0) >= 15 && s.conceptualFeats?.calibratedPass === true },
    method_selector: { title: 'Method Selector', desc: 'Answer 5 strategy-choice problems correctly in a row', icon: '', condition: s => (s.conceptualFeats?.bestStrategyStreak || 0) >= 5 },
    error_alchemist: { title: 'Error Alchemist', desc: 'Recover 3 previously missed spaced-review items', icon: '', condition: s => (s.conceptualFeats?.errorRecoveries || 0) >= 3 },
    no_hint_hard: { title: 'Independent Solver', desc: 'Solve 5 hard problems without hints', icon: '', condition: s => (s.conceptualFeats?.hardSolved || 0) >= 5 },
    transfer_bridge: { title: 'Transfer Bridge', desc: 'Earn mastery across connected prerequisite and application modules', icon: '', condition: s => (s.conceptualFeats?.transferBridges || 0) >= 1 },
  };

  /* ---- Init ---- */
  function init() {
    load();
    if (rolloverParachute(currentUtcToday())) save();
  }

  function load() {
    let stored = {};
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) stored = JSON.parse(data);
    } catch (e) { /* Use a fresh state when storage is blocked or corrupt. */ }
    state = normalizeState(stored);
    save();
  }

  function isMap(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function copyJson(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function scopedModuleId(topicId, moduleId) {
    if (typeof topicId !== 'string' || !topicId) return null;
    const modules = Array.isArray(window.MATH_MODULES) ? window.MATH_MODULES : [];
    const matches = modules.filter(mod => mod && Array.isArray(mod.topics)
      && mod.topics.some(topic => topic && topic.id === topicId));
    if (typeof moduleId === 'string' && moduleId) {
      return matches.some(mod => mod.id === moduleId) ? moduleId : null;
    }
    return matches.length === 1 ? matches[0].id : null;
  }

  function masteryKey(topicId, moduleId) {
    const resolvedModuleId = scopedModuleId(topicId, moduleId);
    return resolvedModuleId ? `${resolvedModuleId}::${topicId}` : null;
  }

  function normalizeMastery(saved) {
    const topicMastery = {};
    // Archived histories remain separate even if the curriculum later changes.
    const legacyTopicMastery = isMap(saved.legacyTopicMastery) ? copyJson(saved.legacyTopicMastery) : {};
    const entries = isMap(saved.topicMastery) ? Object.entries(saved.topicMastery) : [];
    // A current scoped record wins over an older record for the same topic.
    entries.sort(([a], [b]) => Number(b.includes('::')) - Number(a.includes('::')));
    for (const [key, record] of entries) {
      if (!isMap(record)) continue;
      const parts = key.split('::');
      const topicId = parts.length === 2 ? parts[1] : key;
      const moduleId = parts.length === 2 ? parts[0] : record.moduleId;
      const identityConflict = (record.topicId && record.topicId !== topicId)
        || (parts.length === 2 && record.moduleId && record.moduleId !== moduleId);
      const target = !identityConflict && masteryKey(topicId, moduleId);
      if (target && !Object.prototype.hasOwnProperty.call(topicMastery, target)) {
        topicMastery[target] = {
          ...copyJson(record), moduleId: target.split('::')[0], topicId,
          score: Number.isFinite(record.score) ? Math.max(0, Math.min(100, record.score)) : 0,
          problemsSolved: Number.isFinite(record.problemsSolved) ? Math.max(0, Math.floor(record.problemsSolved)) : 0
        };
      } else {
        // Do not combine histories or guess which duplicate topic earned them.
        let archiveKey = key, suffix = 1;
        while (Object.prototype.hasOwnProperty.call(legacyTopicMastery, archiveKey)) archiveKey = `${key}#${suffix++}`;
        legacyTopicMastery[archiveKey] = copyJson(record);
      }
    }
    return { topicMastery, legacyTopicMastery };
  }

  const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
  const DATE_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

  function parseUtcDate(str) {
    if (typeof str !== 'string' || !DATE_RE.test(str)) return null;
    const [y, m, d] = str.split('-').map(Number);
    const ms = Date.UTC(y, m - 1, d);
    const dt = new Date(ms);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return ms;
  }

  function formatUtcDate(ms) {
    return new Date(ms).toISOString().slice(0, 10);
  }

  function currentUtcToday() {
    return new Date().toISOString().slice(0, 10);
  }

  function normalizeParachute(raw, fallbackMonth) {
    const src = isMap(raw) ? raw : {};
    const month = typeof src.month === 'string' && MONTH_RE.test(src.month) ? src.month : fallbackMonth;
    const remaining = Number.isInteger(src.remaining) ? Math.max(0, Math.min(2, src.remaining)) : 2;
    const usedDates = Array.isArray(src.usedDates)
      ? src.usedDates.filter(d => parseUtcDate(d) !== null).slice(-31)
      : [];
    return { month, remaining, usedDates };
  }

  function normalizeConceptualFeats(raw) {
    const src = isMap(raw) ? raw : {};
    const out = copyJson(DEFAULT_STATE.conceptualFeats);
    for (const [key, fallback] of Object.entries(DEFAULT_STATE.conceptualFeats)) {
      if (typeof fallback === 'boolean') {
        out[key] = src[key] === true;
      } else {
        out[key] = Number.isFinite(src[key]) && src[key] >= 0 ? src[key] : fallback;
      }
    }
    for (const [key, val] of Object.entries(src)) {
      if (!Object.prototype.hasOwnProperty.call(out, key)) {
        if (typeof val === 'boolean') out[key] = val;
        else if (Number.isFinite(val) && val >= 0) out[key] = val;
      }
    }
    return out;
  }

  function rolloverParachute(today) {
    const todayStr = parseUtcDate(today) !== null ? today : currentUtcToday();
    const currentMonth = todayStr.slice(0, 7);
    if (!isMap(state.streakParachute)) {
      state.streakParachute = { month: currentMonth, remaining: 2, usedDates: [] };
      return true;
    }
    if (state.streakParachute.month !== currentMonth) {
      state.streakParachute.month = currentMonth;
      state.streakParachute.remaining = 2;
      state.streakParachute.usedDates = [];
      return true;
    }
    return false;
  }

  function normalizeState(value) {
    const saved = isMap(value) ? value : {};
    const result = { ...copyJson(DEFAULT_STATE), ...copyJson(saved) };
    const currentMonth = currentUtcToday().slice(0, 7);
    for (const [key, initial] of Object.entries(DEFAULT_STATE)) {
      if (typeof initial === 'number') {
        result[key] = Number.isFinite(saved[key]) && saved[key] >= 0 ? saved[key] : initial;
      }
    }
    result.level = Math.max(1, Math.min(LEVEL_THRESHOLDS.length, Math.floor(result.level)));
    result.lastActiveDate = typeof saved.lastActiveDate === 'string' ? saved.lastActiveDate : null;
    result.streakPaused = saved.streakPaused === true;
    result.streakParachute = normalizeParachute(saved.streakParachute, currentMonth);
    result.conceptualFeats = normalizeConceptualFeats(saved.conceptualFeats);
    result.hadPerfectDrill = saved.hadPerfectDrill === true;
    result.achievements = isMap(saved.achievements) ? copyJson(saved.achievements) : {};
    result.dailyChallengeCompleted = isMap(saved.dailyChallengeCompleted) ? copyJson(saved.dailyChallengeCompleted) : {};
    result.modeStats = {};
    const modes = isMap(saved.modeStats) ? saved.modeStats : {};
    for (const [key, initial] of Object.entries(DEFAULT_STATE.modeStats)) {
      const bucket = isMap(modes[key]) ? modes[key] : {};
      result.modeStats[key] = { ...initial, ...copyJson(bucket) };
      for (const [field, fallback] of Object.entries(initial)) {
        result.modeStats[key][field] = Number.isFinite(bucket[field]) && bucket[field] >= 0 ? bucket[field] : fallback;
      }
    }
    for (const [key, bucket] of Object.entries(modes)) {
      if (!Object.prototype.hasOwnProperty.call(result.modeStats, key) && isMap(bucket)) result.modeStats[key] = copyJson(bucket);
    }
    Object.assign(result, normalizeMastery(saved), { masterySchemaVersion: 2 });
    return result;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* silent */ }
  }

  /* ---- Day Streak ---- */
  /* What the days since the last study day mean today: how many were missed, and whether freezes cover them. */
  function streakGap(today) {
    const todayMs = parseUtcDate(today);
    const lastMs = parseUtcDate(state.lastActiveDate);
    /* No earlier day, or a date in the future from a wrong clock. */
    if (lastMs === null || todayMs === null || lastMs > todayMs) return { kept: false, days: [] };
    const missed = Math.max(0, Math.round((todayMs - lastMs) / 86400000) - 1);
    const kept = state.streakDays > 0 && missed <= state.streakParachute.remaining;
    return { kept, days: kept ? Array.from({ length: missed }, (_, i) => formatUtcDate(lastMs + (i + 1) * 86400000)) : [] };
  }

  /* A day counts when the learner answers something or finishes a lesson. Opening the site is not study. */
  function countStudyDay() {
    const today = currentUtcToday();
    rolloverParachute(today);
    if (state.streakPaused === true || state.lastActiveDate === today) return;
    const { kept, days } = streakGap(today);
    const chute = state.streakParachute;
    chute.remaining -= days.length;
    chute.usedDates = chute.usedDates.concat(days).slice(-31);
    state.streakDays = kept ? state.streakDays + 1 : 1;
    state.lastActiveDate = today;
  }

  function pauseStreak() {
    const today = currentUtcToday();
    rolloverParachute(today);
    state.streakPaused = true;
    save();
    return getStreakStatus();
  }

  function resumeStreak() {
    const today = currentUtcToday();
    rolloverParachute(today);
    if (state.streakPaused) {
      state.streakPaused = false;
      /* The pause ends yesterday, so study today still counts as a new day. */
      const yesterday = formatUtcDate(parseUtcDate(today) - 86400000);
      if (state.streakDays > 0 && !(state.lastActiveDate > yesterday)) state.lastActiveDate = yesterday;
      save();
    }
    return getStreakStatus();
  }

  function getStreakStatus() {
    const today = currentUtcToday();
    if (rolloverParachute(today)) save();
    const paused = state.streakPaused === true;
    const parachute = copyJson(state.streakParachute);
    const { kept, days } = paused ? { kept: true, days: [] } : streakGap(today);
    /* Freezes in use since the last study day already show, although they are booked only when study goes on. */
    parachute.remaining -= days.length;
    parachute.usedDates = parachute.usedDates.concat(days).slice(-31);
    return { days: kept ? state.streakDays : 0, paused, lastActiveDate: state.lastActiveDate, parachute };
  }

  /* ---- Conceptual Feats ---- */
  function recordConceptualFeat(name, deltaOrValue) {
    if (typeof name !== 'string' || !name) return getConceptualFeats();
    if (!isMap(state.conceptualFeats)) state.conceptualFeats = copyJson(DEFAULT_STATE.conceptualFeats);

    if (name === 'calibratedPass') {
      state.conceptualFeats.calibratedPass = deltaOrValue === true;
    } else if (name === 'calibratedSamples') {
      if (Number.isFinite(deltaOrValue) && deltaOrValue >= 0) {
        state.conceptualFeats.calibratedSamples = Math.floor(deltaOrValue);
      }
    } else if (name === 'bestStrategyStreak') {
      if (Number.isFinite(deltaOrValue) && deltaOrValue >= 0) {
        state.conceptualFeats.bestStrategyStreak = Math.max(
          state.conceptualFeats.bestStrategyStreak || 0,
          Math.floor(deltaOrValue)
        );
      }
    } else if (name === 'strategyStreak') {
      if (deltaOrValue === 0) {
        state.conceptualFeats.strategyStreak = 0;
      } else {
        const delta = deltaOrValue === undefined ? 1 : deltaOrValue;
        if (Number.isFinite(delta) && delta > 0) {
          state.conceptualFeats.strategyStreak = (state.conceptualFeats.strategyStreak || 0) + delta;
          if (state.conceptualFeats.strategyStreak > (state.conceptualFeats.bestStrategyStreak || 0)) {
            state.conceptualFeats.bestStrategyStreak = state.conceptualFeats.strategyStreak;
          }
        }
      }
    } else if (typeof deltaOrValue === 'boolean') {
      state.conceptualFeats[name] = deltaOrValue;
    } else {
      const delta = deltaOrValue === undefined ? 1 : deltaOrValue;
      if (Number.isFinite(delta) && delta >= 0) {
        state.conceptualFeats[name] = (Number.isFinite(state.conceptualFeats[name]) ? state.conceptualFeats[name] : 0) + delta;
      }
    }

    save();
    checkAchievements();
    return getConceptualFeats();
  }

  function getConceptualFeats() {
    return copyJson(state.conceptualFeats);
  }

  /* ---- XP & Leveling ---- */
  function addXP(amount, source, flatBonus = 0) {
    countStudyDay();
    // Apply streak multiplier
    let multiplier = 1;
    if (state.currentStreak >= 25) multiplier = 2.0;
    else if (state.currentStreak >= 10) multiplier = 1.5;
    else if (state.currentStreak >= 5) multiplier = 1.25;
    else if (state.currentStreak >= 3) multiplier = 1.1;

    // The multiplier scales the base reward; one-time flat bonuses (streak
    // milestones, mastery) are added afterward so they are not inflated.
    const xpGained = Math.round(amount * multiplier) + Math.round(flatBonus);
    state.xp += xpGained;

    // Check level up
    const oldLevel = state.level;
    while (state.level < LEVEL_THRESHOLDS.length && state.xp >= LEVEL_THRESHOLDS[state.level]) {
      state.level++;
    }

    if (state.level > oldLevel) {
      showLevelUp(state.level);
    }

    // Update mode stats
    if (source && state.modeStats[source]) {
      state.modeStats[source].xpEarned = (state.modeStats[source].xpEarned || 0) + xpGained;
    }

    save();
    checkAchievements();
    return xpGained;
  }

  function getXPForNextLevel() {
    if (state.level >= LEVEL_THRESHOLDS.length) return Infinity;
    return LEVEL_THRESHOLDS[state.level] - state.xp;
  }

  function getXPProgress() {
    if (state.level >= LEVEL_THRESHOLDS.length) return 100;
    const prevThreshold = state.level > 0 ? LEVEL_THRESHOLDS[state.level - 1] : 0;
    const nextThreshold = LEVEL_THRESHOLDS[state.level];
    const progress = ((state.xp - prevThreshold) / (nextThreshold - prevThreshold)) * 100;
    return Math.min(100, Math.max(0, progress));
  }

  /* ---- Problem Tracking ---- */
  function recordCorrectAnswer(difficulty, type, topicId, moduleId) {
    state.totalProblemsCorrect++;
    state.totalProblemsAttempted++;
    state.currentSessionCorrect++;
    state.currentSessionAttempted++;
    state.currentStreak++;
    if (state.currentStreak > state.bestStreak) {
      state.bestStreak = state.currentStreak;
    }

    // XP by type and difficulty
    let xp = XP_REWARDS.mcqCorrect;
    if (type === 'freeResponse') xp = difficulty === 'hard' ? XP_REWARDS.freeResponseHard : XP_REWARDS.freeResponseCorrect;
    else if (type === 'stepByStep') xp = XP_REWARDS.stepByStepComplete;
    else if (type === 'challenge') xp = XP_REWARDS.challengeComplete;
    else if (type === 'proof') xp = XP_REWARDS.proofComplete;
    else if (type === 'matching') xp = XP_REWARDS.matchingComplete;
    else if (type === 'drill') xp = XP_REWARDS.drillProblem;
    else if (type === 'quantComparison') xp = difficulty === 'hard' ? XP_REWARDS.quantComparisonHard : XP_REWARDS.quantComparison;
    else if (type === 'multiSelect') xp = XP_REWARDS.multiSelectCorrect;
    else if (type === 'completion') xp = XP_REWARDS.completionCorrect;
    else if (type === 'strategy') xp = XP_REWARDS.strategyCorrect;
    else if (type === 'game') xp = XP_REWARDS.miniGameCorrect;
    else if (difficulty === 'hard') xp = XP_REWARDS.mcqCorrectHard;
    else if (difficulty === 'medium') xp = XP_REWARDS.mcqCorrectMedium;

    // One-time flat bonuses (not scaled by the streak multiplier).
    let flatBonus = 0;
    const hitStreakMilestone = [3, 5, 10, 25].includes(state.currentStreak);
    if (state.currentStreak === 3) flatBonus += XP_REWARDS.streakBonus3;
    if (state.currentStreak === 5) flatBonus += XP_REWARDS.streakBonus5;
    if (state.currentStreak === 10) flatBonus += XP_REWARDS.streakBonus10;
    if (state.currentStreak === 25) flatBonus += XP_REWARDS.streakBonus25;

    if (window.SFX) {
      if (hitStreakMilestone) SFX.streak();
      else SFX.correct();
    }

    // Topic mastery
    const topicKey = masteryKey(topicId, moduleId);
    if (topicKey) {
      if (!state.topicMastery[topicKey]) state.topicMastery[topicKey] = {
        moduleId: topicKey.split('::')[0], topicId, score: 0, problemsSolved: 0
      };
      state.topicMastery[topicKey].problemsSolved++;
      const newScore = Math.min(100, state.topicMastery[topicKey].score + (difficulty === 'hard' ? 10 : difficulty === 'medium' ? 6 : 3));
      if (newScore >= 100 && state.topicMastery[topicKey].score < 100) {
        flatBonus += XP_REWARDS.topicMastery;
      }
      state.topicMastery[topicKey].score = newScore;
    }

    const xpGained = addXP(xp, type === 'drill' ? 'speedDrill' : 'practice', flatBonus);
    save();
    return { xpGained, streak: state.currentStreak, bestStreak: state.bestStreak };
  }

  /* A task solved by moving a figure. A slow sweep can find the target without the idea, so the
     task pays little and says nothing about mastery, accuracy, or an answer streak. */
  function recordFigureTask() {
    if (window.SFX) SFX.correct();
    const xpGained = addXP(XP_REWARDS.figureTask, 'practice');
    return { xpGained, streak: state.currentStreak, bestStreak: state.bestStreak };
  }

  function recordWrongAnswer() {
    countStudyDay();
    state.totalProblemsAttempted++;
    state.currentSessionAttempted++;
    state.currentStreak = 0;
    if (window.SFX) SFX.incorrect();
    save();
    return { streak: 0 };
  }

  function recordChallengeComplete() {
    state.modeStats.challenge.completed++;
    const xp = addXP(XP_REWARDS.challengeChainComplete, 'challenge');
    save();
    return xp;
  }

  function recordDrillComplete(correct, total, timeSeconds) {
    state.modeStats.speedDrill.totalDrills++;
    const wpm = total > 0 ? Math.round((correct / (timeSeconds/60))) : 0;
    if (wpm > (state.modeStats.speedDrill.bestWpm || 0)) {
      state.modeStats.speedDrill.bestWpm = wpm;
    }

    // Per-question drill XP is already awarded in recordCorrectAnswer(..., 'drill').
    // Award only round-completion bonuses here to avoid double counting.
    let xp = 0;
    if (correct === total && total >= 5) xp += XP_REWARDS.drillPerfectRound;
    if (timeSeconds < 60 && correct >= 10) xp += XP_REWARDS.drillBonusSpeed;
    if (correct === total && total > 0) state.hadPerfectDrill = true;
    if (window.SFX) SFX.drillEnd();
    if (xp > 0) addXP(xp, 'speedDrill');
    save();
    return { wpm, xp };
  }

  function recordDailyChallenge() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.dailyChallengeCompleted[today]) return { completed: false, xpGained: 0, date: today };
    state.dailyChallengeCompleted[today] = true;
    const xpGained = addXP(XP_REWARDS.dailyChallengeComplete, 'practice');
    save();
    return { completed: true, xpGained, date: today };
  }

  /* ---- Achievements ---- */
  function checkAchievements() {
    const newAchievements = [];
    for (const [id, ach] of Object.entries(ACHIEVEMENTS)) {
      if (!state.achievements[id] && ach.condition(state)) {
        state.achievements[id] = { unlockedAt: Date.now() };
        newAchievements.push(ach);
        showAchievement(ach);
      }
    }
    if (newAchievements.length > 0) save();
    return newAchievements;
  }

  function unlockBadge(id, title, desc) {
    if (typeof id !== 'string' || !id) return false;
    if (Object.prototype.hasOwnProperty.call(state.achievements, id)) return false;
    const badgeTitle = typeof title === 'string' && title ? title : id;
    const badgeDesc = typeof desc === 'string' ? desc : '';
    state.achievements[id] = {
      unlockedAt: Date.now(),
      customTitle: badgeTitle,
      customDesc: badgeDesc
    };
    showAchievement({ title: badgeTitle, desc: badgeDesc });
    save();
    return true;
  }

  /* ---- UI Notifications ---- */
  function showLevelUp(level) {
    const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
    if (window.SFX) SFX.levelUp();
    showGameToast(`Level ${level}: ${title}`, 'level-up');
  }

  function showAchievement(ach) {
    if (window.SFX) SFX.achievement();
    showGameToast(`Achievement: ${ach.title}`, 'achievement');
  }

  function showXPGain(amount) {
    const el = document.createElement('div');
    el.className = 'xp-float';
    el.textContent = `+${amount} XP`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 1500);
  }

  function showGameToast(message, type) {
    let container = document.getElementById('game-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'game-toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `game-toast ${type || ''}`;
    toast.innerHTML = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

  /* ---- Streak Display ---- */
  function getStreakEmoji() {
    return '';
  }

  /* ---- Public Getters ---- */
  function getState() { return copyJson(state); }
  function getLevel() { return state.level; }
  function getLevelTitle() { return LEVEL_TITLES[Math.min(state.level - 1, LEVEL_TITLES.length - 1)]; }
  function getXP() { return state.xp; }
  function getStreak() { return state.currentStreak; }
  function getBestStreak() { return state.bestStreak; }
  function getStreakDays() { return getStreakStatus().days; }
  function getAccuracy() {
    return state.totalProblemsAttempted > 0
      ? Math.round((state.totalProblemsCorrect / state.totalProblemsAttempted) * 100)
      : 0;
  }
  function getAchievements() { return { ...ACHIEVEMENTS }; }
  function getUnlockedAchievements() { return { ...state.achievements }; }
  function getTopicMastery(topicId, moduleId) {
    const key = masteryKey(topicId, moduleId);
    return key && state.topicMastery[key] ? copyJson(state.topicMastery[key]) : { score: 0, problemsSolved: 0 };
  }
  function isDailyChallengeComplete() {
    const today = new Date().toISOString().slice(0, 10);
    return !!state.dailyChallengeCompleted[today];
  }

  return {
    init, load, save, getState,
    addXP, getXPForNextLevel, getXPProgress,
    recordCorrectAnswer, recordFigureTask, recordWrongAnswer, recordChallengeComplete,
    recordDrillComplete, recordDailyChallenge,
    checkAchievements, unlockBadge, showXPGain, showGameToast,
    pauseStreak, resumeStreak, getStreakStatus,
    recordConceptualFeat, getConceptualFeats,
    getLevel, getLevelTitle, getXP, getStreak, getBestStreak,
    getStreakDays, getAccuracy, getStreakEmoji,
    getAchievements, getUnlockedAchievements, getTopicMastery,
    isDailyChallengeComplete, XP_REWARDS, LEVEL_TITLES
  };
})();
