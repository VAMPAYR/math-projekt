/* ============================================================
   MATH ZERO-TO-HERO: Core Engine (v2)
   Rendering, navigation, exercises, game modes, progress tracking
   ============================================================ */

const MathEngine = (() => {
  /* ---- State ---- */
  let currentModule = null;
  let currentTopic = null;
  let currentMode = 'learn'; // learn | practice | challenge | drill
  let modules = [];
  let progress = {};
  const backgroundTabState = {};
  const graphCalculators = new Map();
  let viewRevision = 0;
  let dailySession = null;

  function disposeVisualizations() {
    viewRevision++;
    graphCalculators.forEach(calc => calc.destroy());
    graphCalculators.clear();
    if (typeof Viz !== 'undefined' && Viz.destroyAll) Viz.destroyAll();
  }

  /* ---- Constants ---- */
  const STORAGE_KEY = 'math_hero_progress';
  const GAME_STATE_STORAGE_KEY = 'math_hero_game_state';
  const STREAK_STORAGE_KEY = 'math_hero_streak';
  const TELEMETRY_STORAGE_KEY = 'math_hero_telemetry';
  const ENGAGEMENT_STORAGE_KEY = 'math_hero_engagement';
  const THEME_STORAGE_KEY = 'math_projekt_theme';
  const SIDEBAR_COLLAPSED_KEY = 'math_projekt_sidebar_collapsed';
  const OPEN_CATEGORIES_KEY = 'math_projekt_open_categories';
  const PROFILE_KEY = 'math_projekt_profile';
  const LESSONS_STORAGE_KEY = 'math_projekt_lessons';
  const CODE_STORAGE_KEY = 'math_projekt_code';
  const MODULE_CATEGORIES = [
    {
      id: 'core-math',
      hue: 'cobalt',
      title: 'Core Mathematics',
      description: 'Foundations, meaning, algebra, geometry, precalculus, and trigonometry.',
      moduleIds: ['foundations', 'mathematical-meaning', 'beginning-algebra', 'geometry', 'intermediate-algebra', 'algebra-advanced', 'precalculus', 'trigonometry']
    },
    {
      id: 'calculus-prob',
      hue: 'persimmon',
      title: 'Calculus, Linear Algebra & Statistics',
      description: 'Limits, derivatives, integrals, series, vectors, matrices, probability, and statistical models.',
      moduleIds: ['calculus-1', 'calculus1', 'calculus-2', 'calculus2', 'calculus-3', 'calculus3', 'linear-algebra', 'probability-statistics', 'statistics-2']
    },
    {
      id: 'physics',
      hue: 'iris',
      title: "Landau's Theoretical Minimum",
      description: 'Theoretical physics: mathematical methods, mechanics, fields, relativity, quantum theory, continuum, and kinetics.',
      moduleIds: ['landau-math', 'landau-math-methods', 'landau-mechanics', 'landau-analytical-mechanics', 'landau-fields-relativity', 'landau-advanced-fields', 'landau-gravity', 'landau-quantum-statistical', 'landau-advanced-quantum', 'landau-quantum-methods', 'landau-continuum-kinetics', 'landau-advanced-kinetics']
    },
    {
      id: 'quant-finance',
      hue: 'teal',
      title: 'Quantitative Finance & Stochastic Modeling',
      description: 'Inference, time series, optimization, Monte Carlo, pricing, risk sizing, and ML rigor.',
      moduleIds: ['quant-stochastic', 'quant-ml-risk']
    },
    {
      id: 'programming',
      hue: 'rose',
      title: 'Programming',
      description: 'The ideas behind every program, built up in Python from names and objects to exact derivatives.',
      moduleIds: ['python']
    }
  ];
  let openCategories = null;
  const EXPORT_SCHEMA_VERSION = 1;
  const engineHintUsed = new Set();
  const engineViewStart = new Map();
  let seasonalSession = null;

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

  function markEngineCardShown(cardId) {
    if (cardId && !engineViewStart.has(cardId)) engineViewStart.set(cardId, Date.now());
  }

  function getEngineLatencyMs(cardId) {
    const start = engineViewStart.get(cardId);
    return typeof start === 'number' ? Math.max(0, Date.now() - start) : null;
  }



  function consumeConfidence(cardId) {
    if (!window.EngagementEngine) return null;
    const raw = typeof EngagementEngine.getConfidence === 'function'
      ? EngagementEngine.getConfidence(cardId)
      : null;
    if (typeof EngagementEngine.clearConfidence === 'function') {
      EngagementEngine.clearConfidence(cardId);
    }
    return (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= 3) ? raw : null;
  }

  function recordEngineTelemetry(payload) {
    if (window.TelemetryAdaptive && typeof TelemetryAdaptive.recordAttempt === 'function') {
      TelemetryAdaptive.recordAttempt(payload);
    }
  }

  function evaluateEngineBonus({ moduleId, topicId, field, difficulty, hintUsed, isRecovery }) {
    if (!window.EngagementEngine || typeof EngagementEngine.evaluateBonus !== 'function') return;
    const res = EngagementEngine.evaluateBonus({
      moduleId,
      topicId,
      field,
      difficulty: difficulty || 'medium',
      correct: true,
      hintUsed: !!hintUsed,
      isRecovery: !!isRecovery
    });
    if (res && res.bonus && res.message && typeof GameState.showGameToast === 'function') {
      GameState.showGameToast(res.message, 'bonus');
    }
  }

  /* ============================================================
     INITIALIZATION
     ============================================================ */
  function init() {
    initTheme();
    loadProgress();
    collectModules();
    GameState.init();
    if (window.ReviewEngine) ReviewEngine.init();
    if (window.TelemetryAdaptive && typeof TelemetryAdaptive.init === 'function') TelemetryAdaptive.init();
    if (window.EngagementEngine && typeof EngagementEngine.init === 'function') EngagementEngine.init();
    renderSidebar();
    setupGlobalListeners();
    updateProgressBar();
    startRouter();
  }

  function getStoredTheme() {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') return stored;
    } catch (e) { /* silent */ }
    /* Default to dark; light stays one click away and persists. */
    return 'dark';
  }

  function applyTheme(theme) {
    const selectedTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = selectedTheme;
    document.documentElement.style.colorScheme = selectedTheme;
    /* The status bar of a phone takes the color of the page. */
    document.querySelector?.('meta[name="theme-color"]')?.setAttribute('content', selectedTheme === 'dark' ? '#302f2b' : '#f6eed9');
    const toggle = document.getElementById('theme-toggle-btn');
    if (toggle) {
      const nextTheme = selectedTheme === 'dark' ? 'light' : 'dark';
      toggle.setAttribute('aria-label', `Switch to ${nextTheme} mode`);
      toggle.title = `Switch to ${nextTheme} mode`;
    }
  }

  function initTheme() {
    applyTheme(getStoredTheme());
  }

  function toggleTheme() {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (e) { /* silent */ }
    applyTheme(nextTheme);
    /* Refresh figures without replacing inputs, feedback, or graph edits. */
    if (typeof Viz !== 'undefined' && Viz.redrawAll) Viz.redrawAll();
    graphCalculators.forEach(calc => calc.refresh());
    initializeIntuitionLabs();
  }

  function collectModules() {
    modules = [];
    if (typeof window.MATH_MODULES !== 'undefined') {
      window.MATH_MODULES.forEach(m => modules.push(m));
    }
    modules.sort((a, b) => a.order - b.order);
  }

  /* Numbers follow the sorted position, so a new module never leaves a gap or a fraction. */
  const moduleNumber = mod => modules.indexOf(mod) + 1;

  /* ============================================================
     PROGRESS TRACKING
     ============================================================ */
  function loadProgress() {
    const saved = readStoredJson(STORAGE_KEY, {});
    progress = isPlainObject(saved) ? saved : {};
  }

  /* Another tab saved progress. Reading it now keeps this tab from writing its older copy over it. */
  function adoptStorage(key) {
    const owner = { [GAME_STATE_STORAGE_KEY]: GameState, math_hero_srs: window.ReviewEngine, [TELEMETRY_STORAGE_KEY]: window.TelemetryAdaptive, [ENGAGEMENT_STORAGE_KEY]: window.EngagementEngine }[key];
    if (key === STORAGE_KEY) { loadProgress(); renderSidebar(); } else if (owner && typeof owner.load === 'function') owner.load(); else return;
    updateProgressBar();
    updateShell();
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) { /* silent */ }
  }

  function markTopicComplete(moduleId, topicId) {
    const key = `${moduleId}::${topicId}`;
    progress[key] = { completed: true, timestamp: Date.now() };
    saveProgress();
    updateProgressBar();
    renderSidebar();
    updateShell();
    /* The lesson's last card already says it is complete, so a toast would only cover that card. */
    if (lessonOpen()) announce('Topic completed'); else showToast('Topic completed');
    document.querySelectorAll('.ref .mark-complete-btn').forEach(button => {
      button.classList.add('completed');
      button.disabled = true;
      button.querySelector('span').textContent = 'Completed';
    });
  }

  function isTopicComplete(moduleId, topicId) {
    return !!progress[`${moduleId}::${topicId}`]?.completed;
  }

  function getCompletionStats() {
    let total = 0;
    let done = 0;
    modules.forEach(m => {
      m.topics.forEach(t => {
        total++;
        if (isTopicComplete(m.id, t.id)) done++;
      });
    });
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function updateProgressBar() {
    const stats = getCompletionStats();
    const fill = document.getElementById('progress-fill');
    const text = document.getElementById('progress-text');
    const count = document.getElementById('progress-count');
    if (fill) fill.style.width = stats.pct + '%';
    if (text) text.textContent = stats.pct + '%';
    if (count) count.textContent = `${stats.done} / ${stats.total} topics`;
  }

  function readStoredJson(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function isPlainObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function validateTopicProgress(value) {
    if (!isPlainObject(value)) return false;
    return Object.entries(value).every(([key, entry]) => {
      return typeof key === 'string'
        && key.includes('::')
        && isPlainObject(entry)
        && (!Object.prototype.hasOwnProperty.call(entry, 'completed') || typeof entry.completed === 'boolean');
    });
  }

  function validateGameState(value) {
    if (!isPlainObject(value)) return false;
    const numberFields = [
      'xp',
      'level',
      'totalProblemsCorrect',
      'totalProblemsAttempted',
      'totalTimeSpent',
      'streakDays',
      'currentSessionCorrect',
      'currentSessionAttempted',
      'currentStreak',
      'bestStreak',
      'masterySchemaVersion'
    ];
    const objectFields = ['achievements', 'dailyChallengeCompleted', 'modeStats', 'topicMastery', 'legacyTopicMastery'];
    const expectedFields = [...numberFields, ...objectFields, 'lastActiveDate'];
    if (!expectedFields.some(field => Object.prototype.hasOwnProperty.call(value, field))) return false;
    if (value.lastActiveDate !== null
      && Object.prototype.hasOwnProperty.call(value, 'lastActiveDate')
      && typeof value.lastActiveDate !== 'string') return false;
    if (numberFields.some(field => Object.prototype.hasOwnProperty.call(value, field)
      && (!Number.isFinite(value[field]) || value[field] < 0))) return false;
    if (objectFields.some(field => Object.prototype.hasOwnProperty.call(value, field)
      && !isPlainObject(value[field]))) return false;
    return true;
  }

  function validateStoredStreak(value) {
    if (value === null || value === undefined) return true;
    if (Number.isFinite(value) && value >= 0) return true;
    if (!isPlainObject(value)) return false;
    return Object.entries(value).every(([key, entry]) => {
      return typeof key === 'string'
        && (entry === null
          || typeof entry === 'string'
          || typeof entry === 'boolean'
          || Number.isFinite(entry));
    });
  }

  function buildProgressExport() {
    const storage = {
      [STORAGE_KEY]: progress,
      [GAME_STATE_STORAGE_KEY]: GameState.getState(),
      [STREAK_STORAGE_KEY]: readStoredJson(STREAK_STORAGE_KEY, null),
      'math_hero_srs': window.ReviewEngine ? ReviewEngine.exportData() : null
    };
    if (window.LessonRunner && typeof LessonRunner.exportData === 'function') storage[LESSONS_STORAGE_KEY] = LessonRunner.exportData();
    if (Object.keys(loadProfile()).length) storage[PROFILE_KEY] = loadProfile();
    if (window.CodePractice) storage[CODE_STORAGE_KEY] = CodePractice.exportData();
    if (window.TelemetryAdaptive && typeof TelemetryAdaptive.exportData === 'function') {
      storage[TELEMETRY_STORAGE_KEY] = TelemetryAdaptive.exportData();
    } else {
      const savedTelemetry = readStoredJson(TELEMETRY_STORAGE_KEY, null);
      if (savedTelemetry !== null) storage[TELEMETRY_STORAGE_KEY] = savedTelemetry;
    }
    if (window.EngagementEngine && typeof EngagementEngine.exportData === 'function') {
      storage[ENGAGEMENT_STORAGE_KEY] = EngagementEngine.exportData();
    } else {
      const savedEngagement = readStoredJson(ENGAGEMENT_STORAGE_KEY, null);
      if (savedEngagement !== null) storage[ENGAGEMENT_STORAGE_KEY] = savedEngagement;
    }
    return {
      app: 'Math Projekt',
      schemaVersion: EXPORT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      storage
    };
  }

  function showProgressTools() {
    const stats = getCompletionStats();
    const state = GameState.getState();
    openSheet({
      id: 'progress-tools-overlay',
      label: 'progress-tools-title',
      html: `${sheetHead('progress-tools-title', 'Save or restore progress')}
        <p>Progress stays in this browser${location.host ? `, at the address <strong>${escHtml(location.host)}</strong>` : ''}. Another address, browser, or device starts empty.</p>
        <p>To take your progress along, export it here and import the file there.</p>
        <div class="progress-tools-stats">
          <div><strong>${stats.done}</strong><span>Completed topics</span></div>
          <div><strong>${state.totalProblemsCorrect || 0}</strong><span>Solved problems</span></div>
          <div><strong>${state.level || 1}</strong><span>Level</span></div>
        </div>
        <p class="progress-tools-note">Import replaces the topic completion and practice progress saved in this browser.</p>
        <div class="sheet-foot">
          <button class="btn btn-primary" type="button" onclick="MathEngine.exportProgressFile()">Export progress</button>
          <button class="btn" type="button" onclick="MathEngine.openImportProgressDialog()">Import progress</button>
          <button class="btn btn-ghost" type="button" onclick="MathEngine.clearLocalTelemetry()">Clear study-time log</button>
          <input id="progress-import-input" class="progress-import-input" type="file" accept="application/json,.json" aria-label="Progress file"
            onchange="MathEngine.importProgressFile(this.files[0]); this.value = ''">
        </div>`
    });
  }

  function showApp() {
    if (typeof Offline === 'undefined') return;
    const view = openSheet({ id: 'app-overlay', label: 'app-title', html: `${sheetHead('app-title', 'Use it as an app')}
      <p>Math Projekt runs in the browser of any phone or computer. Installed, it opens from the home screen in its own window.</p>
      <div class="app-sheet"></div>` });
    Offline.mount(view.querySelector('.app-sheet'));
  }

  function closeProgressTools() {
    closeSheet();
  }

  function exportProgressFile() {
    const payload = JSON.stringify(buildProgressExport(), null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `math-projekt-progress-${date}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Progress exported');
  }

  function openImportProgressDialog() {
    document.getElementById('progress-import-input')?.click();
  }

  function importProgressFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || ''));
        applyProgressImport(payload);
      } catch (e) {
        showToast('Import failed. Select a valid Math Projekt progress file.');
      }
    };
    reader.onerror = () => showToast('Import failed. The file could not be read.');
    reader.readAsText(file);
  }

  function applyProgressImport(payload) {
    if (!isPlainObject(payload)) {
      showToast('Import failed. The file is not a valid progress export.');
      return;
    }

    const storage = isPlainObject(payload.storage) ? payload.storage : payload;
    const importedProgress = storage[STORAGE_KEY] || payload.progress;
    const importedGameState = storage[GAME_STATE_STORAGE_KEY] || payload.gameState;
    const importedStreak = storage[STREAK_STORAGE_KEY];

    if (!importedProgress && !importedGameState) {
      showToast('Import failed. No progress data was found.');
      return;
    }
    if (importedProgress && !validateTopicProgress(importedProgress)) {
      showToast('Import failed. Topic progress has an invalid format.');
      return;
    }
    if (importedGameState && !validateGameState(importedGameState)) {
      showToast('Import failed. Game progress has an invalid format.');
      return;
    }
    if (!validateStoredStreak(importedStreak)) {
      showToast('Import failed. Streak progress has an invalid format.');
      return;
    }
    const importedSrs = storage['math_hero_srs'];
    if (importedSrs !== undefined && importedSrs !== null && (!isPlainObject(importedSrs) || !isPlainObject(importedSrs.items))) {
      showToast('Import failed. Review schedule has an invalid format.');
      return;
    }
    const importedTelemetry = storage[TELEMETRY_STORAGE_KEY];
    if (importedTelemetry !== undefined && importedTelemetry !== null && !isPlainObject(importedTelemetry)) {
      showToast('Import failed. Local telemetry data has an invalid format.');
      return;
    }
    const importedEngagement = storage[ENGAGEMENT_STORAGE_KEY];
    if (importedEngagement !== undefined && importedEngagement !== null && !isPlainObject(importedEngagement)) {
      showToast('Import failed. Engagement data has an invalid format.');
      return;
    }

    /* A full storage can stop the import halfway. The old values then come back as they were. */
    const keep = [STORAGE_KEY, GAME_STATE_STORAGE_KEY, STREAK_STORAGE_KEY, 'math_hero_srs', TELEMETRY_STORAGE_KEY, ENGAGEMENT_STORAGE_KEY, LESSONS_STORAGE_KEY, PROFILE_KEY, CODE_STORAGE_KEY];
    let before = [];
    try {
      before = keep.map(key => [key, localStorage.getItem(key)]);
      if (importedTelemetry) localStorage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(importedTelemetry));
      if (importedEngagement) localStorage.setItem(ENGAGEMENT_STORAGE_KEY, JSON.stringify(importedEngagement));
      if (importedProgress) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(importedProgress));
        progress = importedProgress;
      }
      if (importedGameState) {
        localStorage.setItem(GAME_STATE_STORAGE_KEY, JSON.stringify(importedGameState));
        GameState.load();
      }
      if (importedStreak !== undefined) {
        if (importedStreak === null) localStorage.removeItem(STREAK_STORAGE_KEY);
        else localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(importedStreak));
      }
      if (importedSrs && window.ReviewEngine) {
        localStorage.setItem('math_hero_srs', JSON.stringify(importedSrs));
        ReviewEngine.load();
      }
      if (importedTelemetry) {
        if (window.TelemetryAdaptive && typeof TelemetryAdaptive.importData === 'function') {
          TelemetryAdaptive.importData(importedTelemetry);
        }
      }
      if (importedEngagement) {
        if (window.EngagementEngine && typeof EngagementEngine.importData === 'function') {
          EngagementEngine.importData(importedEngagement);
        }
      }
      if (isPlainObject(storage[LESSONS_STORAGE_KEY]) && window.LessonRunner && typeof LessonRunner.importData === 'function') {
        if (!LessonRunner.importData(storage[LESSONS_STORAGE_KEY]) && isPlainObject(storage[LESSONS_STORAGE_KEY].lessons)) throw new Error('Storage is full.');
      }
      if (window.CodePractice && isPlainObject(storage[CODE_STORAGE_KEY]) && isPlainObject(storage[CODE_STORAGE_KEY].topics)) {
        if (!CodePractice.importData(storage[CODE_STORAGE_KEY])) throw new Error('Storage is full.');
      }
    } catch (e) {
      if (before.length) restoreStorage(before);
      showToast('Import failed. Browser storage is full or blocked. Your progress is unchanged.');
      return;
    }
    if (isPlainObject(storage[PROFILE_KEY])) saveProfile(storage[PROFILE_KEY]);
    closeProgressTools();
    updateProgressBar();
    renderSidebar();
    refreshView();
    showToast('Progress imported');
  }

  function restoreStorage(before) {
    /* Values that shrink go first, so each step fits into the space that is there. */
    const size = value => (value === null ? 0 : value.length);
    before.map(([key, value]) => ({ key, value, grows: size(value) - size(localStorage.getItem(key)) }))
      .filter(({ key, value }) => localStorage.getItem(key) !== value)
      .sort((a, b) => a.grows - b.grows)
      .forEach(({ key, value }) => {
        try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch (e) { /* the next value may still fit */ }
      });
    loadProgress();
    [GameState, window.ReviewEngine, window.TelemetryAdaptive, window.EngagementEngine].forEach(owner => { if (owner && typeof owner.load === 'function') owner.load(); });
    if (window.LessonRunner && typeof LessonRunner.reload === 'function') LessonRunner.reload();
  }

  /* ============================================================
     SHELL: icons, rail, course list, header, dialogs
     ============================================================ */
  const icon = (id, cls = '') => `<svg class="icon${cls ? ` ${cls}` : ''}" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;
  const art = (kind, id, options) => (typeof IsoArt !== 'undefined' && IsoArt[kind] ? IsoArt[kind](id, options) : '');
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  function ring(pct, cls = '') {
    return `<svg class="ring${cls ? ` ${cls}` : ''}" viewBox="0 0 36 36" data-p="${pct}" style="--p:${pct}" aria-hidden="true" focusable="false">
      <circle cx="18" cy="18" r="15.9155"/><circle class="ring-value" cx="18" cy="18" r="15.9155"/></svg>`;
  }
  const meter = (pct, label) => `<div class="meter" role="img" aria-label="${escHtml(label)}"><span style="width:${pct}%"${pct ? '' : ' data-empty="true"'}></span></div>`;

  function getOpenCategories() {
    if (openCategories) return openCategories;
    openCategories = new Set(['core-math', 'additional']);
    try {
      const saved = JSON.parse(localStorage.getItem(OPEN_CATEGORIES_KEY) || 'null');
      if (Array.isArray(saved)) openCategories = new Set(saved);
    } catch (e) { /* use default */ }
    return openCategories;
  }

  function saveOpenCategories() {
    try {
      localStorage.setItem(OPEN_CATEGORIES_KEY, JSON.stringify([...getOpenCategories()]));
    } catch (e) { /* silent */ }
  }

  function getCategoryForModule(moduleId) {
    const found = MODULE_CATEGORIES.find(cat => cat.moduleIds.includes(moduleId));
    return found ? found.id : 'additional';
  }

  const hueOf = moduleId => (MODULE_CATEGORIES.find(cat => cat.moduleIds.includes(moduleId)) || { hue: 'cobalt' }).hue;

  function groupModulesByCategory() {
    const groups = MODULE_CATEGORIES.map(cat => ({ ...cat, modules: [] }));
    const extra = { id: 'additional', title: 'Additional Topics', hue: 'cobalt', description: 'Supplementary modules.', modules: [] };
    modules.forEach((mod, idx) => {
      const entry = { mod, globalIndex: idx };
      const group = groups.find(g => g.moduleIds.includes(mod.id));
      if (group) group.modules.push(entry);
      else extra.modules.push(entry);
    });
    if (extra.modules.length) groups.push(extra);
    return groups.filter(g => g.modules.length > 0);
  }

  function toggleCategory(catId) {
    const open = getOpenCategories();
    if (open.has(catId)) open.delete(catId);
    else open.add(catId);
    saveOpenCategories();
    renderSidebar();
  }

  /* ---- Rail width: full, or compact on tablets, phones, and by choice ---- */
  const COMPACT_BELOW = 1100;

  function applyRail() {
    let collapsed = false;
    try {
      collapsed = localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch (e) { /* default expanded */ }
    const compact = collapsed || (window.innerWidth || COMPACT_BELOW) < COMPACT_BELOW;
    if (document.documentElement?.dataset) document.documentElement.dataset.rail = compact ? 'compact' : 'full';
    const btn = document.getElementById('hamburger-btn');
    if (btn && typeof btn.setAttribute === 'function') {
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      btn.setAttribute('aria-label', collapsed ? 'Expand the course rail' : 'Collapse the course rail');
    }
    return collapsed;
  }

  function toggleSidebarCollapse() {
    closeMobileSidebar();
    const next = !applyRail();
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
    } catch (e) { /* silent */ }
    applyRail();
  }

  const expandedModules = new Set();

  function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;
    const open = getOpenCategories();
    if (currentModule) open.add(getCategoryForModule(currentModule));

    nav.innerHTML = groupModulesByCategory().map(group => {
      const isOpen = open.has(group.id);
      const totals = group.modules.reduce((sum, { mod }) => {
        const stats = getModuleStats(mod.id);
        return { done: sum.done + stats.done, total: sum.total + stats.total };
      }, { done: 0, total: 0 });
      const rows = group.modules.map(({ mod }) => {
        const stats = getModuleStats(mod.id);
        const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
        const isCurrent = currentModule === mod.id;
        const showTopics = isCurrent || expandedModules.has(mod.id);
        const topics = mod.topics.map(topic => {
          const isActive = isCurrent && currentTopic === topic.id;
          const completed = isTopicComplete(mod.id, topic.id);
          const mastery = GameState.getTopicMastery(topic.id, mod.id);
          const score = mastery && mastery.score > 0 ? Math.round(mastery.score) : 0;
          return `<li><a class="nav-topic" href="#/learn/${mod.id}/${topic.id}"${isActive ? ' aria-current="page"' : ''}>
            <span>${topic.title}</span>
            <span class="topic-status">${completed ? `${icon('check')}<span class="visually-hidden">Completed</span>` : score ? `${score}%` : ''}</span></a></li>`;
        }).join('');
        return `<div class="nav-module${isCurrent ? ' is-current' : ''}" data-module-id="${mod.id}">
          <div class="nav-module-row">
            <a class="nav-module-link" href="#/course/${mod.id}">${ring(pct)}<span>${mod.title}<span class="visually-hidden">, ${stats.done} of ${stats.total} topics completed</span></span></a>
            <button type="button" class="nav-module-toggle" data-module-toggle="${mod.id}" aria-expanded="${showTopics}" aria-label="Topics in ${escHtml(mod.title)}">${icon('chevron', 'chevron')}</button>
          </div>
          <ul class="nav-topics"${showTopics ? '' : ' hidden'}>${topics}</ul>
        </div>`;
      }).join('');
      return `<div class="nav-category" data-hue="${group.hue}" data-category-id="${group.id}">
        <button type="button" class="nav-category-header" data-category-toggle="${group.id}" aria-expanded="${isOpen}">
          <span class="nav-category-title">${group.title}</span><span class="nav-category-count">${totals.done}/${totals.total}</span>${icon('chevron', 'chevron')}
        </button>
        <div class="nav-category-modules"${isOpen ? '' : ' hidden'}>${rows}</div>
      </div>`;
    }).join('');
  }

  /* Disclosure buttons change only their own section, so the list keeps its place and its focus. */
  function onSidebarClick(event) {
    const button = event.target.closest('[data-category-toggle], [data-module-toggle]');
    if (!button) {
      if (event.target.closest('a')) closeMobileSidebar();
      return;
    }
    const nowOpen = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(nowOpen));
    const { categoryToggle, moduleToggle } = button.dataset;
    const panel = categoryToggle ? button.nextElementSibling : button.parentElement.nextElementSibling;
    panel.hidden = !nowOpen;
    if (categoryToggle) {
      if (nowOpen) getOpenCategories().add(categoryToggle); else getOpenCategories().delete(categoryToggle);
      saveOpenCategories();
    } else if (nowOpen) expandedModules.add(moduleToggle); else expandedModules.delete(moduleToggle);
  }

  function showCurrentInSidebar() {
    const nav = document.getElementById('sidebar-nav');
    const target = nav?.querySelector?.('.nav-topic[aria-current], .nav-module.is-current');
    if (!target || typeof target.getBoundingClientRect !== 'function') return;
    const [box, row] = [nav.getBoundingClientRect(), target.getBoundingClientRect()];
    if (box.height && (row.top < box.top || row.bottom > box.bottom)) nav.scrollTop += row.top - box.top - box.height / 3;
  }

  /* ---- Header figures, the due badge, and the current destination ---- */
  const DESTINATIONS = {
    map: ['map', 'path'],
    practice: ['practice', 'drill', 'quick', 'daily', 'games', 'season', 'challenge', 'cards'],
    review: ['review'],
    glossary: ['glossary']
  };

  function updateShell() {
    const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    const due = window.ReviewEngine && typeof ReviewEngine.getDueCount === 'function' ? ReviewEngine.getDueCount() : 0;
    const badge = document.getElementById('due-count');
    if (badge) {
      badge.hidden = !due;
      badge.innerHTML = due ? `${due > 99 ? '99+' : due}<span class="visually-hidden"> due</span>` : '';
    }
    if (typeof GameState !== 'undefined' && typeof GameState.getXP === 'function') {
      const status = typeof GameState.getStreakStatus === 'function' ? GameState.getStreakStatus() : { days: GameState.getStreakDays(), paused: false };
      const chip = document.getElementById('streak-chip');
      setText('streak-count', status.days || 0);
      chip?.classList.toggle('is-paused', status.paused === true);
      chip?.setAttribute?.('aria-label', `${plural(status.days || 0, 'day')} in a row${status.paused ? ', paused' : ''}. Open your week.`);
      const xp = GameState.getXP();
      setText('xp-count', xp.toLocaleString());
      document.getElementById('xp-chip')?.setAttribute?.('aria-label', `${xp.toLocaleString()} XP, level ${GameState.getLevel()}. Open achievements.`);
    }
    const section = currentPath === null ? '' : currentPath.split('/')[1];
    document.querySelectorAll('[data-nav]').forEach(link => {
      const id = link.dataset.nav;
      const active = id === 'home' ? currentPath === '/' : (DESTINATIONS[id] || []).includes(section);
      if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    const tutorButton = document.getElementById('tutor-toggle-btn');
    if (tutorButton) tutorButton.hidden = !(window.Tutor && typeof Tutor.toggle === 'function');
  }

  /* ---- Course drawer and overflow menu ---- */
  function openCourseDrawer() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    sidebar.classList.add('open');
    document.getElementById('sidebar-overlay')?.classList.add('active');
    document.getElementById('courses-btn')?.setAttribute('aria-expanded', 'true');
    showCurrentInSidebar();
    document.getElementById('sidebar-close')?.focus();
  }

  function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const wasOpen = !!sidebar?.classList?.contains?.('open');
    sidebar?.classList?.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('active');
    const button = document.getElementById('courses-btn');
    button?.setAttribute?.('aria-expanded', 'false');
    if (wasOpen) button?.focus?.();
  }

  function setMenu(open) {
    const menu = document.getElementById('more-menu');
    const button = document.getElementById('more-btn');
    if (!menu || !button || typeof button.setAttribute !== 'function') return;
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector?.('.menu-item')?.focus({ preventScroll: true });
  }

  /* ---- Dialogs: one at a time, focus stays inside, Escape closes ---- */
  let sheet = null;

  function openSheet({ id, label, html, cls = '', onClose }) {
    closeSheet();
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.id = id;
    overlay.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true" aria-labelledby="${label}" tabindex="-1">${html}</div>`;
    const back = document.activeElement;
    const onKey = event => {
      if (event.key === 'Escape') { event.preventDefault(); closeSheet(); return; }
      if (event.key !== 'Tab') return;
      const items = [...overlay.querySelectorAll('a[href], button:not([disabled]), input, select, textarea')].filter(el => el.offsetParent !== null);
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (items.length && (document.activeElement === edge || document.activeElement === overlay.firstElementChild)) {
        event.preventDefault();
        items[event.shiftKey ? items.length - 1 : 0].focus();
      }
    };
    overlay.addEventListener('mousedown', event => { if (event.target === overlay) closeSheet(); });
    overlay.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    document.body.classList.add('is-locked');
    overlay.firstElementChild.focus({ preventScroll: true });
    sheet = { overlay, back, onClose };
    return overlay.firstElementChild;
  }

  function closeSheet({ silent = false } = {}) {
    if (!sheet) return;
    const { overlay, back, onClose } = sheet;
    sheet = null;
    overlay.remove();
    document.body.classList.remove('is-locked');
    if (back && back.isConnected) back.focus({ preventScroll: true });
    if (onClose && !silent) onClose();
  }

  const sheetHead = (id, title) => `<div class="sheet-head"><h2 id="${id}">${title}</h2>
    <button type="button" class="icon-btn" onclick="MathEngine.closeSheet()" aria-label="Close">${icon('close')}</button></div>`;

  /* ============================================================
     NAVIGATION
     ============================================================ */
  const reducedMotion = () => (typeof MotionKit !== 'undefined' && typeof MotionKit.reduced === 'function'
    ? MotionKit.reduced()
    : !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches));

  function findTopic(moduleId, topicId) {
    const mod = modules.find(m => m.id === moduleId) || null;
    return { mod, topic: (mod && mod.topics.find(t => t.id === topicId)) || null };
  }

  /* ---- Hash routes. Table: docs/architecture.md, "Routing". ---- */
  const SITE_TITLE = 'Math Projekt';
  const scrollMemory = new Map();
  let currentPath = null;      // path of the view on screen; null until a view opens
  let entryKey = 0;
  let restoring = null;        // scroll position to return to when the browser moves through history
  let chrome = 'full';

  function hashPath() {
    if (!window.location) return null;
    const raw = String(window.location.hash || '').replace(/^#/, '');
    try { return decodeURIComponent(raw); } catch (e) { return raw; }
  }

  function writeHash(path, replace) {
    if (!window.location || !window.history) return;
    const same = hashPath() === path || (path === '/' && hashPath() === '');
    try {
      if (same) {
        if (!window.history.state?.key) window.history.replaceState({ key: entryKey = Date.now() + Math.random() }, '');
        return;
      }
      if (!replace && currentPath !== null) scrollMemory.set(entryKey, window.scrollY || 0);
      entryKey = Date.now() + Math.random();
      window.history[replace ? 'replaceState' : 'pushState']({ key: entryKey }, '', `#${path}`);
    } catch (e) {
      window.location.hash = path;
    }
  }

  function setChrome(mode) {
    chrome = mode === 'focus' ? 'focus' : 'full';
    if (document.documentElement?.dataset) document.documentElement.dataset.chrome = chrome;
    /* Moving to the next lesson passes through 'full' for a moment, so look again once the view has settled. */
    if (chrome === 'full' && beforeLesson) setTimeout(showHeldNotices, 0);
  }

  /* ---- Level and achievement notices wait while a lesson is open: they would cover its card. ---- */
  const lessonOpen = () => !!(window.LessonRunner && typeof LessonRunner.isOpen === 'function' && LessonRunner.isOpen());
  let beforeLesson = null;

  function rewards() {
    if (typeof GameState === 'undefined' || typeof GameState.getLevel !== 'function') return null;
    return { level: GameState.getLevel(), badges: Object.keys(GameState.getUnlockedAchievements?.() || {}) };
  }

  function showHeldNotices() {
    if (!beforeLesson || chrome === 'focus' || lessonOpen()) return;
    const before = beforeLesson;
    const after = rewards();
    beforeLesson = null;
    if (!after || typeof GameState.showGameToast !== 'function') return;
    const hidden = document.getElementById('game-toast-container');
    if (hidden) hidden.innerHTML = '';
    if (after.level > before.level) GameState.showGameToast(`Level ${after.level}: ${GameState.getLevelTitle()}`, 'level-up');
    const unlocked = GameState.getUnlockedAchievements?.() || {};
    const known = GameState.getAchievements?.() || {};
    after.badges.filter(id => !before.badges.includes(id)).forEach(id => {
      GameState.showGameToast(`Achievement: ${unlocked[id].customTitle || known[id]?.title || id}`, 'achievement');
    });
  }

  /* Every view starts here: stop what the last view was running, then update the shell and the address. */
  function enterView({ path, title, crumbs = [], moduleId = null, topicId = null, replace = false, focusMode = false }) {
    const firstView = currentPath === null;
    closeMobileSidebar();
    setMenu(false);
    leaveCourse();
    leaveReference();
    leaveMap();
    leaveGlossary();
    drawnStudyProblems.clear();
    writeHash(path, replace || firstView);
    currentPath = path;
    currentModule = moduleId;
    currentTopic = topicId;
    if (window.LessonRunner && typeof LessonRunner.close === 'function') LessonRunner.close();
    if (window.MathWidgets && typeof MathWidgets.destroyAll === 'function') MathWidgets.destroyAll();
    setChrome(focusMode ? 'focus' : 'full');
    closeSheet();
    renderSidebar();
    updateShell();
    showCurrentInSidebar();
    const trail = path === '/' ? [] : [{ label: 'Home', path: '/' }, ...crumbs];
    const breadcrumbs = document.getElementById('breadcrumbs');
    if (breadcrumbs) {
      breadcrumbs.innerHTML = trail.map(c => `<a href="#${c.path}">${c.label}</a><span class="separator" aria-hidden="true">&rsaquo;</span>`).join('')
        + `<span class="current" aria-current="page">${title}</span>`;
    }
    document.title = path === '/' ? `${SITE_TITLE}: Mathematics and Theoretical Physics` : `${title} | ${SITE_TITLE}`;
    const content = document.getElementById('content-inner');
    const top = restoring;
    restoring = null;
    Promise.resolve().then(() => { if (currentPath === path) settleView(content, { firstView, top, focusMode }); });
    return content;
  }

  /* Runs after the view has written its markup and before the browser paints it. */
  function settleView(content, { firstView, top, focusMode }) {
    if (!content || typeof window.scrollTo !== 'function') return;
    if (!firstView || top) window.scrollTo(0, top || 0);
    const contentArea = document.querySelector?.('.content-area');
    if (contentArea) contentArea.scrollTop = 0;
    if (firstView || focusMode) return;
    const heading = content.querySelector('h1, h2, h3');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    if (!reducedMotion() && typeof content.animate === 'function') {
      content.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  }

  function openRoute(path, options = {}) {
    const [name = '', moduleId, topicId, target = ''] = path.replace(/^\//, '').split('/');
    const known = moduleId ? findTopic(moduleId, topicId) : null;
    const simple = {
      map: () => showSkillTree(), path: showLearningPath, glossary: () => showGlossary(moduleId, topicId), review: showReviewSession, drill: showDrillSelector,
      quick: showQuickSession, daily: showDailyChallenge, games: showMiniGames, achievements: showAchievements,
      season: showSeasonalChallenge, snapshot: showSnapshotTools, science: showLearningScience
    };
    const modes = { reference: 'learn', practice: 'practice', challenge: 'challenge', cards: 'flashcards' };
    if (Object.prototype.hasOwnProperty.call(simple, name)) return simple[name]();
    if (known && known.mod) {
      if (name === 'learn' && known.topic) return navigateTo(moduleId, topicId, target ? { card: target } : undefined);
      if (known.topic && Object.prototype.hasOwnProperty.call(modes, name)) {
        return switchMode(modes[name], moduleId, topicId, name === 'reference' && target ? { section: target } : undefined);
      }
      if (name === 'learn' || name === 'course' || modes[name]) return showCourse(moduleId, { replace: name !== 'course' });
    }
    if (name === 'practice') return showPractice();
    return goHome({ replace: name !== '', ...options });
  }

  /* pushState fires no event, so this only hears links, typed addresses, and Back or Forward. */
  function onHashChange() {
    const path = hashPath();
    if (path !== '' && !path.startsWith('/')) return;
    scrollMemory.set(entryKey, window.scrollY || 0);
    const key = window.history && window.history.state && window.history.state.key;
    if (key) { entryKey = key; restoring = scrollMemory.get(key) || 0; }
    openRoute(path || '/');
  }

  function startRouter() {
    if (!window.location || typeof window.addEventListener !== 'function') { renderWelcome(); return; }
    try { window.history.scrollRestoration = 'manual'; } catch (e) { /* the browser keeps its own rule */ }
    window.addEventListener('hashchange', onHashChange);
    const path = hashPath();
    openRoute(path && path.startsWith('/') ? path : '/');
    if (currentPath === '/' && isFirstVisit()) showOnboarding();
  }

  /* Draw the current view again after its data changed. */
  function refreshView() {
    if (currentPath !== null) openRoute(currentPath);
    else if (currentModule && currentTopic) renderTopic(currentModule, currentTopic);
    else renderWelcome();
  }

  const hasRunner = () => !!(window.LessonRunner && typeof LessonRunner.open === 'function');

  function navigateTo(moduleId, topicId, options = {}) {
    const { mod, topic } = findTopic(moduleId, topicId);
    if (!topic) {
      if (mod) showCourse(moduleId, { replace: true }); else goHome({ replace: true });
      return;
    }
    const card = options && typeof options.card === 'string' && options.card.trim() ? options.card.trim() : '';
    const useRunner = hasRunner();
    const path = card ? `/learn/${moduleId}/${topicId}/${encodeURIComponent(card)}` : `/learn/${moduleId}/${topicId}`;
    const crumbs = [{ label: mod.title, path: `/course/${moduleId}` }];
    currentMode = 'learn';
    if (!card) saveProfile({ last: { moduleId, topicId } });
    const content = enterView({ path, title: topic.title, crumbs, moduleId, topicId, focusMode: useRunner });
    if (!useRunner) { renderTopic(moduleId, topicId); return; }
    if (!beforeLesson) beforeLesson = rewards();
    disposeVisualizations();
    const longPage = () => {
      if (currentPath !== path || (typeof LessonRunner.isOpen === 'function' && LessonRunner.isOpen())) return;
      setChrome('full');
      renderTopic(moduleId, topicId);
    };
    let opened;
    try {
      const openOpts = { moduleId, topicId, container: content, mod, topic, onExit: () => showCourse(moduleId) };
      if (card) openOpts.card = card;
      opened = LessonRunner.open(openOpts);
    } catch (e) { opened = false; }
    Promise.resolve(opened).then(ok => { if (ok === false) longPage(); }, longPage);
  }

  function openReference(moduleId, topicId) {
    switchMode('learn', moduleId, topicId);
  }

  function getAdjacentTopics() {
    const flat = [];
    modules.forEach(m => {
      m.topics.forEach(t => {
        flat.push({ moduleId: m.id, topicId: t.id, moduleTitle: m.title, topicTitle: t.title });
      });
    });
    const idx = flat.findIndex(f => f.moduleId === currentModule && f.topicId === currentTopic);
    return {
      prev: idx > 0 ? flat[idx - 1] : null,
      next: idx < flat.length - 1 ? flat[idx + 1] : null
    };
  }

  function goHome({ replace = false } = {}) {
    enterView({ path: '/', title: 'Home', replace });
    renderWelcome();
  }

  /* ============================================================
     HOME
     ============================================================ */
  const DEFAULT_START = { moduleId: 'foundations', topicId: 'basic-arithmetic' };
  const DAY_MS = 86400000;

  function loadProfile() {
    const saved = readStoredJson(PROFILE_KEY, null);
    return isPlainObject(saved) ? saved : {};
  }

  function saveProfile(changes) {
    const next = { ...loadProfile(), ...changes };
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(next)); } catch (e) { /* silent */ }
    return next;
  }

  const lessonStatus = (moduleId, topicId) => (window.LessonRunner && typeof LessonRunner.getStatus === 'function'
    && LessonRunner.getStatus(moduleId, topicId)) || { started: false, completed: false, card: 0, total: 0, percent: 0 };
  const isFinished = (moduleId, topicId) => isTopicComplete(moduleId, topicId) || lessonStatus(moduleId, topicId).completed;

  function lessonMinutes(mod, topic) {
    try {
      if (window.LessonLibrary && typeof LessonLibrary.resolve === 'function') {
        const { minutes } = LessonLibrary.resolve(topic, mod, { widgets: window.MathWidgets });
        if (Number.isFinite(minutes)) return minutes;
      }
    } catch (e) { /* fall through to the typical length */ }
    return 8;
  }

  /* An authored lesson arrives in its own file, and only then is its length known. Loading it here also lets the lesson open at once. */
  const minutesOf = (mod, topic) => `<span data-minutes="${mod.id}::${topic.id}">${lessonMinutes(mod, topic)} min</span>`;
  function settleMinutes(host, mod, topic) {
    if (!host || !window.LessonLibrary || typeof LessonLibrary.load !== 'function') return;
    Promise.resolve(LessonLibrary.load(mod.id)).then(loaded => {
      const el = loaded && host.querySelector?.(`[data-minutes="${mod.id}::${topic.id}"]`);
      if (el) el.textContent = `${lessonMinutes(mod, topic)} min`;
    }, () => {});
  }

  /* The single answer to "what next": the lesson in progress, then the one after it, then the chosen start. */
  function getContinue() {
    const flat = modules.flatMap(mod => mod.topics.map(topic => ({ mod, topic })));
    if (!flat.length) return null;
    const profile = loadProfile();
    const place = ref => (ref ? flat.findIndex(x => x.mod.id === ref.moduleId && x.topic.id === ref.topicId) : -1);
    const last = place(profile.last);
    const begun = last >= 0 || flat.some(x => isFinished(x.mod.id, x.topic.id));
    let from = last;
    if (from < 0) from = place(profile.start);
    if (from < 0) from = place(DEFAULT_START);
    if (from < 0) from = 0;
    const open = x => !isFinished(x.mod.id, x.topic.id);
    const next = flat.slice(from).find(open) || flat.find(open) || flat[from];
    return { ...next, begun, status: lessonStatus(next.mod.id, next.topic.id) };
  }

  function renderContinueCard(next) {
    if (!next) return '';
    const { mod, topic, begun, status } = next;
    const stats = getModuleStats(mod.id);
    const inLesson = status.started && !status.completed && status.total > 0;
    const pct = inLesson ? status.percent : stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
    const note = inLesson ? `Card ${status.card + 1} of ${status.total}` : `${stats.done} of ${stats.total} topics completed in this course`;
    return `<section class="continue" data-hue="${hueOf(mod.id)}" aria-labelledby="continue-title">
      <div class="continue-body">
        <p class="kicker">${inLesson ? 'Continue' : begun ? 'Next lesson' : 'Start here'}</p>
        <h1 id="continue-title">${topic.title}</h1>
        <p class="continue-course"><a class="link" href="#/course/${mod.id}">${mod.title}</a></p>
        <div class="continue-progress">${meter(pct, note)}<p>${note}</p></div>
        <div class="continue-actions">
          <a class="btn btn-primary btn-lg" href="#/learn/${mod.id}/${topic.id}">${inLesson ? 'Continue' : 'Start lesson'}${icon('arrow')}</a>
          <a class="btn btn-ghost" href="#/reference/${mod.id}/${topic.id}">Read the full page</a>
        </div>
      </div>
      <div class="continue-art iso-host">${art('module', mod.id, { animate: true })}</div>
    </section>`;
  }

  function renderPlan(next) {
    const due = window.ReviewEngine && typeof ReviewEngine.getDueCount === 'function' ? ReviewEngine.getDueCount() : 0;
    const today = window.TelemetryAdaptive && typeof TelemetryAdaptive.getTodayMinutes === 'function' ? TelemetryAdaptive.getTodayMinutes() : 0;
    const goal = Number(loadProfile().minutes) || 15;
    const row = (id, title, detail, time, attrs) => `<li><button type="button" class="plan-row" ${attrs}>
      <span class="plan-icon">${icon(id)}</span><span class="plan-text"><strong>${title}</strong><span>${detail}</span></span><span class="plan-time">${time}</span></button></li>`;
    const rows = [];
    if (next) {
      rows.push(row('play', 'One lesson', next.topic.title, minutesOf(next.mod, next.topic),
        `onclick="MathEngine.navigateTo('${escJsArg(next.mod.id)}','${escJsArg(next.topic.id)}')"`));
    }
    rows.push(row('review', 'Review', due ? `${plural(due, 'problem')} due` : 'Nothing due. Problems return here after you practice.', due ? `${Math.max(1, Math.round(Math.min(due, 15) * 0.6))} min` : '', 'onclick="MathEngine.showReviewSession()"'));
    if (window.EngagementEngine) rows.push(row('clock', 'Quick 60s Session', 'A few mixed problems', '1 min', 'onclick="MathEngine.showQuickSession()"'));
    const pct = Math.min(100, Math.round((today / goal) * 100));
    return `<section class="plan" aria-labelledby="plan-title">
      <h2 id="plan-title">Today</h2>
      <ol class="plan-list">${rows.join('')}</ol>
      <div class="plan-goal">${meter(pct, `${today} of ${goal} minutes today`)}
        <p>${today >= goal ? `${plural(today, 'minute')} today. That is your goal, so stopping here is fine.` : `${today} of ${goal} minutes today`}</p></div>
    </section>`;
  }

  /* Seven days ending today. The stored streak uses UTC dates, so the strip does too. */
  function weekDays(status) {
    const key = ms => new Date(ms).toISOString().slice(0, 10);
    const todayMs = Date.parse(key(Date.now()));
    const frozen = new Set(status.parachute?.usedDates || []);
    const active = new Set();
    let left = status.days || 0;
    let ms = Date.parse(status.lastActiveDate || '');
    while (left > 0 && Number.isFinite(ms) && active.size + frozen.size < 400) {
      if (!frozen.has(key(ms))) { active.add(key(ms)); left--; }
      ms -= DAY_MS;
    }
    return Array.from({ length: 7 }, (_, i) => {
      const at = todayMs - (6 - i) * DAY_MS;
      const id = key(at);
      const isToday = i === 6;
      const state = active.has(id) ? 'active' : frozen.has(id) ? 'frozen' : status.paused && id > (status.lastActiveDate || '') ? 'paused' : isToday ? 'today' : 'empty';
      return { state, isToday, name: new Date(at).toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' }) };
    });
  }

  function renderWeek() {
    if (typeof GameState.getStreakStatus !== 'function') return '';
    const status = GameState.getStreakStatus();
    if (!status) return '';
    const days = Number.isFinite(status.days) ? status.days : 0;
    const paused = status.paused === true;
    const freezes = Number.isFinite(status.parachute?.remaining) ? status.parachute.remaining : 2;
    const words = { active: 'studied', frozen: 'covered by a freeze', paused: 'paused', today: 'not yet', empty: 'no study' };
    const note = paused
      ? 'Paused. Take the time you need. Your days are kept.'
      : `${plural(freezes, 'freeze')} left this month. A freeze covers a missed day on its own.`;
    return `<section class="week streak-parachute-bar${paused ? ' is-paused' : ''}" aria-label="Your week">
      <div class="week-count"><strong>${days}</strong><span>${days === 1 ? 'day' : 'days'} in a row</span></div>
      <ol class="week-days">${weekDays(status).map(day => `<li${day.isToday ? ' class="is-today"' : ''}>${art('day', day.state, 44)}<span aria-hidden="true">${day.name}</span><span class="visually-hidden">${day.name}: ${words[day.state]}</span></li>`).join('')}</ol>
      <div class="week-care"><p>${note}</p>
        <button type="button" class="btn" onclick="MathEngine.toggleStreakPause()">${icon(paused ? 'play' : 'pause')}${paused ? 'Resume' : 'Pause'}</button></div>
    </section>`;
  }

  const STEP_KINDS = { review: 'Worth another look', progression: 'Next in order', stretch: 'A different angle' };

  function renderNextStepsSection(shown) {
    if (!window.TelemetryAdaptive || typeof TelemetryAdaptive.getNextSteps !== 'function') return '';
    const dueQueue = window.ReviewEngine && typeof ReviewEngine.getDueItems === 'function'
      ? ReviewEngine.getDueItems(3)
      : [];
    const found = TelemetryAdaptive.getNextSteps(modules, 4, { dueQueue, progress, currentModuleId: currentModule });
    const steps = (Array.isArray(found) ? found : []).filter(step => !(shown && step.moduleId === shown.mod.id && step.topicId === shown.topic.id)).slice(0, 3);
    if (!steps.length) return '';
    return `<section class="next-steps" aria-labelledby="next-steps-title">
      <h2 id="next-steps-title">Other good next steps</h2>
      <div class="next-steps-row">${steps.map(step => {
    const kind = escHtml(step.kind || 'progression');
    return `<button type="button" class="next-step-card kind-${kind}" data-hue="${hueOf(step.moduleId)}" onclick="MathEngine.navigateTo('${escJsArg(step.moduleId)}','${escJsArg(step.topicId)}')">
        <span class="next-step-kind">${STEP_KINDS[step.kind] || 'Next in order'}</span>
        <span class="next-step-title">${escHtml(step.topicTitle || step.topicId)}</span>
        <span class="next-step-module">${escHtml(step.moduleTitle || step.moduleId)}</span>
      </button>`;
  }).join('')}</div>
    </section>`;
  }

  /* Descriptions list prerequisites after "Requires:". Cards show what the course is about. */
  const summary = mod => String(mod.description || '').replace(/\s*Requires:[\s\S]*$/, '');

  function renderCourseCard(mod) {
    const stats = getModuleStats(mod.id);
    const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
    return `<a class="module-card iso-host" href="#/course/${mod.id}">
      <span class="module-card-art">${art('module', mod.id)}</span>
      <span class="module-card-body">
        <span class="module-card-title">${mod.title}</span>
        <span class="module-card-text">${summary(mod)}</span>
        <span class="module-card-foot">${ring(pct)}<span>${stats.done ? `${stats.done} of ${plural(stats.total, 'topic')}` : plural(stats.total, 'topic')}</span></span>
      </span>
    </a>`;
  }

  function renderCourses() {
    return groupModulesByCategory().map(group => {
      const totals = group.modules.reduce((sum, { mod }) => {
        const stats = getModuleStats(mod.id);
        return { done: sum.done + stats.done, total: sum.total + stats.total };
      }, { done: 0, total: 0 });
      return `<section class="module-category-section" data-hue="${group.hue}" aria-labelledby="cat-${group.id}">
        <div class="module-category-header">
          <h2 id="cat-${group.id}">${escHtml(group.title)}</h2>
          <p>${escHtml(group.description || '')} <span class="module-category-meta">${plural(group.modules.length, 'course')}, ${totals.done} of ${totals.total} topics completed</span></p>
        </div>
        <div class="module-cards">${group.modules.map(({ mod }) => renderCourseCard(mod)).join('')}</div>
      </section>`;
    }).join('');
  }

  function seasonLine() {
    if (!window.EngagementEngine || typeof EngagementEngine.getCurrentSeason !== 'function') return null;
    const season = EngagementEngine.getCurrentSeason();
    const prog = typeof EngagementEngine.getSeasonProgress === 'function'
      ? EngagementEngine.getSeasonProgress(season.id)
      : { solvedCount: 0, target: 6, completed: false };
    return `${escHtml(season.theme)}, ${prog.solvedCount} of ${prog.target} solved`;
  }

  function toolList() {
    const gs = GameState.getState();
    const season = seasonLine();
    return [
      { id: 'drill', title: 'Speed Drill', text: 'Quick recall, one skill at a time', call: 'showDrillSelector()', practice: true },
      { id: 'calendar', title: 'Daily Challenge', text: GameState.isDailyChallengeComplete() ? 'Done for today' : 'Five problems from every course', call: 'showDailyChallenge()', practice: true },
      { id: 'games', title: 'Mini Games', text: 'Balance, patterns, and expressions', call: 'showMiniGames()', practice: true },
      season && { id: 'season', title: '6-Week Cycle Challenge', text: season, call: 'showSeasonalChallenge()', practice: true },
      window.MathMap && { id: 'map', title: 'Map', text: 'Every course and what it builds on', call: 'showSkillTree()' },
      { id: 'flag', title: 'Learning Path', text: 'One route from arithmetic to physics', call: 'showLearningPath()' },
      window.MathGlossary && { id: 'glossary', title: 'Glossary', text: 'Plain definitions with examples', call: 'showGlossary()' },
      { id: 'medal', title: 'Achievements', text: `${Object.keys(gs.achievements || {}).length} of ${Object.keys(GameState.getAchievements()).length} earned`, call: 'showAchievements()' },
      window.EngagementEngine && { id: 'snapshot', title: 'Study Snapshot', text: 'A code you can share with a partner', call: 'showSnapshotTools()' },
      { id: 'save', title: 'Save or Restore', text: 'Move your progress to another browser', call: 'showProgressTools()' },
      { id: 'idea', title: 'How Learning Works', text: 'The study methods behind this site', call: 'showLearningScience()' },
      { id: 'help', title: 'How This Site Works', text: 'Lessons, reference pages, and symbols', call: 'showHelp()' }
    ].filter(Boolean);
  }

  const toolButton = tool => `<button type="button" class="tool" onclick="MathEngine.${tool.call}">${icon(tool.id)}<span><strong>${tool.title}</strong><span>${tool.text}</span></span></button>`;

  function renderRecord() {
    const gs = GameState.getState();
    const figure = (value, label) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
    const figures = [
      figure(gs.totalProblemsCorrect || 0, 'Problems solved'),
      figure(`${GameState.getAccuracy()}%`, 'Accuracy'),
      figure(gs.bestStreak || 0, 'Best run'),
      figure(gs.modeStats?.challenge?.completed || 0, 'Challenges'),
      figure(gs.modeStats?.speedDrill?.bestWpm || 0, 'Best drill speed, per minute')
    ];
    let retention = '';
    if (window.ReviewEngine && typeof ReviewEngine.getRetentionStats === 'function') {
      const s = ReviewEngine.getRetentionStats();
      if (s.tracked) {
        figures.push(figure(s.retained, 'Problems retained'), figure(s.lapsing, 'Slipping'), figure(s.tracked, 'In review'));
        const fresh = typeof ReviewEngine.getFirstNightCount === 'function' ? ReviewEngine.getFirstNightCount() : 0;
        if (fresh) retention = `<p>${plural(fresh, 'problem')} from today will return tomorrow, after a night of sleep.</p>`;
      } else retention = '<p>Practice problems you answer are scheduled to return later. Their counts appear here.</p>';
    }
    return `<details class="record">
      <summary><span><strong>Your record</strong><span>Level ${GameState.getLevel()}, ${GameState.getLevelTitle()}. ${GameState.getXP().toLocaleString()} XP</span></span>${icon('chevron', 'chevron')}</summary>
      <div class="record-level">${meter(Math.round(GameState.getXPProgress()), 'Progress to the next level')}<p>${GameState.getXPForNextLevel().toLocaleString()} XP to the next level</p></div>
      <dl class="record-figures">${figures.join('')}</dl>
      ${retention}
      ${renderTelemetryStrip()}
    </details>`;
  }

  function renderWelcome() {
    const content = document.getElementById('content-inner');
    const next = getContinue();
    const html = `<div class="home page-wide">
      <div class="home-top">${renderContinueCard(next)}${renderPlan(next)}</div>
      ${renderWeek()}
      ${renderNextStepsSection(next)}
      <div class="home-courses">${renderCourses()}</div>
      <section class="tools" aria-labelledby="tools-title"><h2 id="tools-title">More ways to practice and look around</h2>
        <div class="tool-row">${toolList().map(toolButton).join('')}</div></section>
      ${renderRecord()}
    </div>`;
    disposeVisualizations();
    content.innerHTML = html;
    if (next) settleMinutes(content, next.mod, next.topic);
    resetMathFlags();
    renderAllMath();
  }

  function getModuleStats(moduleId) {
    const mod = modules.find(m => m.id === moduleId);
    if (!mod) return { total: 0, done: 0 };
    let total = 0, done = 0;
    mod.topics.forEach(t => {
      total++;
      if (isTopicComplete(moduleId, t.id)) done++;
    });
    return { total, done };
  }

  /* ============================================================
     COURSE PAGE: topics as platforms on a winding path
     ============================================================ */
  let courseView = null;

  /* Columns and direction of each step. The path turns at the edge, so neighbors always touch. */
  function courseLayout(count, width) {
    const columns = width >= 1000 ? 4 : width >= 720 ? 3 : 2;
    const stepX = Math.min(248, (width - 150) / Math.max(1, columns - 1));
    const stepY = Math.max(columns === 2 ? 132 : 112, stepX * 0.5);
    const left = (width - stepX * (columns - 1)) / 2;
    const spots = Array.from({ length: count }, (_, i) => {
      const lap = Math.floor(i / (columns - 1));
      const at = i % (columns - 1);
      const column = lap % 2 ? columns - 1 - at : at;
      return { x: left + column * stepX, y: 118 + i * stepY, column };
    });
    return { spots, columns, height: 118 + (count - 1) * stepY + 150 };
  }

  function layoutCourse() {
    if (!courseView || !courseView.map.isConnected) return;
    const { map, count } = courseView;
    const { spots, columns, height } = courseLayout(count, map.clientWidth);
    map.style.height = `${height}px`;
    map.querySelectorAll('.stop').forEach((stop, i) => {
      const { x, y, column } = spots[i];
      stop.style.left = `${x}px`;
      stop.style.top = `${y}px`;
      stop.dataset.side = column < columns / 2 ? 'right' : 'left';
    });
    const walk = map.querySelector('.walkway');
    walk.setAttribute('viewBox', `0 0 ${map.clientWidth} ${height}`);
    walk.innerHTML = spots.slice(1).map((b, i) => {
      const a = spots[i];
      return `<path class="${courseView.done[i] ? 'is-done' : ''}" d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`;
    }).join('');
  }

  function showCourse(moduleId, { replace = false } = {}) {
    const mod = modules.find(m => m.id === moduleId);
    if (!mod) { goHome({ replace: true }); return; }
    const content = enterView({ path: `/course/${moduleId}`, title: mod.title, moduleId, replace });
    const hue = hueOf(moduleId);
    const stats = getModuleStats(moduleId);
    const done = mod.topics.map(t => isFinished(moduleId, t.id));
    const last = loadProfile().last;
    const lastIndex = last && last.moduleId === moduleId ? mod.topics.findIndex(t => t.id === last.topicId) : -1;
    const after = (from) => done.findIndex((d, i) => !d && i >= from);
    let current = after(Math.max(0, lastIndex));
    if (current < 0) current = after(0);
    const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
    const target = mod.topics[Math.max(0, current)];
    const stops = mod.topics.map((topic, i) => {
      const state = i === current ? 'current' : done[i] ? 'done' : 'open';
      const word = state === 'current' ? 'You are here' : state === 'done' ? 'Completed' : '';
      return `<li class="stop is-${state}">
        <button type="button" class="stop-button" data-topic="${i}" aria-haspopup="dialog" aria-expanded="false">
          <span class="stop-art">${typeof IsoArt !== 'undefined' ? IsoArt.platform({ state, hue, label: String(i + 1), size: 132 }) : ''}</span>
          <span class="stop-label"><strong>${topic.title}</strong>${word ? `<span>${word}</span>` : ''}</span>
        </button>
      </li>`;
    }).join('');
    disposeVisualizations();
    content.innerHTML = `<div class="course page-wide" data-hue="${hue}">
      <header class="course-head">
        <div class="course-head-text">
          <p class="kicker">Course ${moduleNumber(mod)} of ${modules.length}</p>
          <h1>${mod.title}</h1>
          <p class="course-about">${summary(mod)}</p>
          <div class="course-progress">${meter(pct, `${stats.done} of ${stats.total} topics completed`)}<p>${stats.done} of ${plural(stats.total, 'topic')} completed</p></div>
          <a class="btn btn-primary btn-lg" href="#/learn/${moduleId}/${target.id}">${stats.done || lessonStatus(moduleId, target.id).started ? (current < 0 ? 'Start again' : 'Continue') : 'Start'}: ${target.title}</a>
        </div>
        <div class="course-art iso-host">${art('module', moduleId, { animate: true })}</div>
      </header>
      <section aria-labelledby="course-map-title">
        <h2 id="course-map-title">Topics</h2>
        <p class="course-open">Every topic is open. The order is a suggestion.</p>
        <ol class="course-map"><svg class="walkway" aria-hidden="true" focusable="false"></svg>${stops}</ol>
      </section>
    </div>`;
    resetMathFlags();
    renderAllMath();
    const map = content.querySelector?.('.course-map');
    if (!map) return;
    courseView = { map, mod, count: mod.topics.length, done };
    layoutCourse();
    map.addEventListener('click', event => {
      const button = event.target.closest('.stop-button');
      if (button) openTopicCard(button);
    });
    if (current >= 0 && window.Brand && typeof Brand.companion === 'function') {
      const seat = map.querySelector('.is-current .stop-art');
      if (seat) {
        courseView.lid = Brand.companion(seat, { pose: 'idle', size: 78 });
        courseView.lid.el.setAttribute('aria-hidden', 'true');
      }
    }
  }

  function leaveCourse() {
    if (!courseView) return;
    courseView.lid?.destroy();
    courseView = null;
    closeTopicCard();
  }

  /* ---- Topic card: a popover beside its platform, a bottom sheet on phones ---- */
  let topicCard = null;

  function closeTopicCard({ refocus = false } = {}) {
    if (!topicCard) return;
    const { el, button } = topicCard;
    topicCard = null;
    el.remove();
    button.setAttribute('aria-expanded', 'false');
    if (refocus) button.focus({ preventScroll: true });
  }

  function openTopicCard(button) {
    const same = topicCard && topicCard.button === button;
    closeTopicCard({ refocus: same });
    if (same) return;
    const { mod, done } = courseView;
    const index = Number(button.dataset.topic);
    const topic = mod.topics[index];
    const status = lessonStatus(mod.id, topic.id);
    const mastery = Math.round(GameState.getTopicMastery(topic.id, mod.id)?.score || 0);
    const el = document.createElement('div');
    el.className = 'topic-card';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-labelledby', 'topic-card-title');
    const label = done[index] ? 'Study again' : status.started ? 'Continue' : 'Start';
    el.innerHTML = `<div class="sheet-head"><h3 id="topic-card-title">${topic.title}</h3>
        <button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button></div>
      <p>${topic.description || ''}</p>
      <ul class="topic-facts"><li>${icon('clock')}${minutesOf(mod, topic)}</li><li>${icon('target')}Mastery ${mastery}%</li>${done[index] ? `<li>${icon('check')}Completed</li>` : ''}</ul>
      <a class="btn btn-primary" href="#/learn/${mod.id}/${topic.id}">${label}</a>
      <div class="topic-card-more"><a class="btn" href="#/reference/${mod.id}/${topic.id}">${icon('reference')}Reference</a><a class="btn" href="#/practice/${mod.id}/${topic.id}">${icon('practice')}Practice</a></div>`;
    el.addEventListener('click', event => { if (event.target.closest('[data-close]')) closeTopicCard({ refocus: true }); });
    el.addEventListener('keydown', event => { if (event.key === 'Escape') closeTopicCard({ refocus: true }); });
    const stop = button.closest('.stop');
    stop.appendChild(el);
    button.setAttribute('aria-expanded', 'true');
    topicCard = { el, button };
    settleMinutes(el, mod, topic);
    renderAllMath();
    /* Keep the card inside the map: it hangs below the platform and shifts sideways at the edges. */
    const host = courseView.map.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const shift = Math.min(0, host.right - box.right) || Math.max(0, host.left - box.left);
    el.style.setProperty('--shift', `${Math.round(shift)}px`);
    el.querySelector('.btn-primary').focus({ preventScroll: true });
    const { top, bottom } = el.getBoundingClientRect();
    if ((window.innerWidth || 0) < 768) {
      /* On a phone the card is a sheet at the bottom edge, so the chosen platform moves above it. */
      const hidden = button.getBoundingClientRect().bottom - top + 12;
      if (hidden > 0) window.scrollBy({ top: hidden, behavior: reducedMotion() ? 'auto' : 'smooth' });
    } else if (bottom > window.innerHeight - 16) window.scrollBy({ top: bottom - window.innerHeight + 24, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  /* ============================================================
     PRACTICE HUB
     ============================================================ */
  function showPractice() {
    const content = enterView({ path: '/practice', title: 'Practice' });
    const due = window.ReviewEngine && typeof ReviewEngine.getDueCount === 'function' ? ReviewEngine.getDueCount() : 0;
    const big = (primary, id, title, text, label, call) => `<section class="session${primary ? ' is-primary' : ''}">
        ${icon(id)}<h2>${title}</h2><p>${text}</p>
        <button type="button" class="btn${primary ? ' btn-primary' : ''}" onclick="MathEngine.${call}">${label}</button></section>`;
    const last = loadProfile().last;
    const recent = [];
    const push = (moduleId, topicId) => {
      const { mod, topic } = findTopic(moduleId, topicId);
      if (topic && recent.length < 6 && !recent.some(r => r.topic === topic)) recent.push({ mod, topic });
    };
    if (last) push(last.moduleId, last.topicId);
    Object.entries(progress).sort((a, b) => (b[1]?.timestamp || 0) - (a[1]?.timestamp || 0)).forEach(([key]) => push(...key.split('::')));
    if (!recent.length) push(DEFAULT_START.moduleId, DEFAULT_START.topicId);
    disposeVisualizations();
    content.innerHTML = `<div class="practice-hub page-wide">
      <header class="view-head"><h1>Practice</h1><p>Recall is what makes an idea last. Pick a session that fits the time you have.</p></header>
      <div class="sessions">
        ${window.EngagementEngine ? big(!due, 'clock', '60 seconds', 'A few mixed problems and a clear place to stop.', 'Start', 'showQuickSession()') : ''}
        ${big(!!due, 'review', 'Review', due ? `${plural(due, 'problem')} ready to recall.` : 'Nothing is due. Problems return here after you practice them.', due ? 'Review now' : 'Open review', 'showReviewSession()')}
      </div>
      <div class="tool-row">${toolList().filter(t => t.practice).map(toolButton).join('')}</div>
      <section aria-labelledby="practice-topics"><h2 id="practice-topics">Practice a topic</h2>
        <p class="course-open">Open a course and choose Practice on any topic, or go back to one of these.</p>
        <div class="next-steps-row">${recent.map(({ mod, topic }) => `<a class="next-step-card" data-hue="${hueOf(mod.id)}" href="#/practice/${mod.id}/${topic.id}">
          <span class="next-step-title">${topic.title}</span><span class="next-step-module">${mod.title}</span></a>`).join('')}</div></section>
    </div>`;
    resetMathFlags();
    renderAllMath();
  }

  /* ============================================================
     HELP
     ============================================================ */
  /* How to study with the site. The first visit shows it before the first lesson, and Help keeps it. */
  const STUDY_STEPS = [
    ['Guess first', 'Before you move a figure, say what you expect. Then move it and compare.'],
    ['Stop, then press Check', 'The figure does not tell you when it is right. Decide that yourself.'],
    ['Say why it worked', 'Put the reason in one sentence before you continue. A question about the same idea follows soon.'],
    ['Come back to it', 'Read the reference page for the full explanation, then solve practice problems. Review brings them back on later days.']
  ];
  const studySteps = () => `<ol class="study-steps">${STUDY_STEPS.map(([title, text]) => `<li><strong>${title}</strong><span>${text}</span></li>`).join('')}</ol>`;

  function showHelp() {
    openSheet({
      id: 'help-sheet',
      label: 'help-title',
      cls: 'help',
      html: `${sheetHead('help-title', 'How this site works')}
        <h3>Get the most from a lesson</h3>
        ${studySteps()}
        <h3>Lessons</h3>
        <p>A lesson is a short stack of cards. You move a figure, predict what happens, and then see why. A wrong answer costs nothing: you get a hint and another try. You can stop at any card and return to the same place.</p>
        <h3>Reference pages</h3>
        <p>Every topic also has a full page with its purpose, definitions, worked examples, and formal statements. Open it from the course page with Reference, or from Home with Read the full page.</p>
        <h3>Practice and review</h3>
        <p>Problems you answer come back later, spaced out so that recalling them takes some effort. The Review tab counts the ones that are ready.</p>
        <h3>Where to begin</h3>
        <p>Every topic is open. If a step feels unclear, follow the linked foundation and come back. The learning path shows one suggested route.</p>
        <h3>Symbols you will see</h3>
        <dl class="help-symbols">
          <div><dt>$=$</dt><dd>The two sides have the same value.</dd></div>
          <div><dt>$x,\\ y,\\ n$</dt><dd>Variables. Each stands for an unknown, an input, or another object the text names.</dd></div>
          <div><dt>$f(x)$</dt><dd>The output of a function named $f$ for the input $x$.</dd></div>
        </dl>
        <h3>Your data</h3>
        <p>Progress stays in this browser. Use Save or restore progress in the menu to move it to another one.</p>
        <div class="sheet-foot"><button type="button" class="btn btn-primary" onclick="MathEngine.closeSheet()">Got it</button>
          <button type="button" class="btn" onclick="MathEngine.showLearningPath()">Open the learning path</button></div>`
    });
    renderAllMath();
  }

  /* ============================================================
     ONBOARDING: goal, a short placement, daily minutes
     ============================================================ */
  /* Each question guards the next starting point: the first miss picks the start. */
  const GOALS = [
    { id: 'algebra', module: 'beginning-algebra', title: 'Arithmetic to algebra', text: 'Numbers, equations, functions',
      questions: [
        { ask: '$\\frac{3}{4} + \\frac{1}{8} =$', options: ['$\\frac{4}{12}$', '$\\frac{7}{8}$', '$\\frac{1}{2}$'], answer: 1, start: ['foundations', 'basic-arithmetic'] },
        { ask: 'Solve $2x + 3 = 11$.', options: ['$x = 4$', '$x = 7$', '$x = 5.5$'], answer: 0, start: ['beginning-algebra', 'variables-expressions'] },
        { ask: 'Expand $(x + 2)(x + 3)$.', options: ['$x^2 + 6$', '$2x + 5$', '$x^2 + 5x + 6$'], answer: 2, start: ['intermediate-algebra', 'polynomials-exponents'] }
      ], beyond: ['precalculus', 'functions-domain-range'] },
    { id: 'calculus', module: 'calculus1', title: 'Calculus', text: 'Limits, derivatives, integrals, linear algebra',
      questions: [
        { ask: 'If $f(x) = x^2 + 1$, then $f(3) =$', options: ['$7$', '$10$', '$16$'], answer: 1, start: ['precalculus', 'functions-domain-range'] },
        { ask: 'What is the slope of the line through $(1, 2)$ and $(3, 8)$?', options: ['$3$', '$\\frac{1}{3}$', '$6$'], answer: 0, start: ['precalculus', 'average-rate-difference-quotient'] },
        { ask: 'What is the derivative of $x^2$ at $x = 3$?', options: ['$9$', '$3$', '$6$'], answer: 2, start: ['calculus-1', 'limits-continuity'] }
      ], beyond: ['calculus-2', 'integration-fundamentals'] },
    { id: 'physics', module: 'landau-fields-relativity', title: 'Theoretical physics', text: 'Mechanics, fields, quantum theory',
      questions: [
        { ask: 'The derivative of $x^3$ is', options: ['$3x^2$', '$x^2$', '$\\frac{x^4}{4}$'], answer: 0, start: ['calculus-1', 'limits-continuity'] },
        { ask: '$(1, 2) \\cdot (3, -1) =$', options: ['$(3, -2)$', '$5$', '$1$'], answer: 2, start: ['calculus-3', 'vectors'] },
        { ask: 'A ball falls from rest without air resistance. What stays constant?', options: ['Its speed', 'Kinetic plus potential energy', 'Its momentum'], answer: 1, start: ['landau-mechanics', 'mechanics-models-newton'] }
      ], beyond: ['landau-math', 'complex-phase'] },
    { id: 'quant', module: 'quant-stochastic', title: 'Quantitative finance', text: 'Probability, pricing, risk',
      questions: [
        { ask: 'What is the expected value of one roll of a fair six-sided die?', options: ['$3$', '$3.5$', '$4$'], answer: 1, start: ['probability-statistics', 'counting-probability'] },
        { ask: 'The derivative of $e^{2x}$ is', options: ['$2e^{2x}$', '$e^{2x}$', '$2x\\,e^{2x - 1}$'], answer: 0, start: ['calculus-1', 'limits-continuity'] },
        { ask: 'If $\\mathrm{Var}(X) = 3$, then $\\mathrm{Var}(2X) =$', options: ['$6$', '$5$', '$12$'], answer: 2, start: ['probability-statistics', 'random-variables'] }
      ], beyond: ['quant-stochastic', 'statistical-inference-rigor'] }
  ];
  const MINUTES = [[5, 'One short lesson'], [10, 'A lesson and a review'], [15, 'Steady progress'], [25, 'A longer sitting']];

  let onboarding = null;

  function placeLearner(goal, answers) {
    const missed = goal.questions.find((q, i) => answers[i] !== q.answer);
    const [moduleId, topicId] = answers.length ? (missed ? missed.start : goal.beyond) : goal.questions[0].start;
    const found = findTopic(moduleId, topicId);
    if (found.topic) return { moduleId, topicId };
    const mod = found.mod || modules[0];
    return { moduleId: mod.id, topicId: mod.topics[0].id };
  }

  function showOnboarding() {
    onboarding = { step: 'goal', goal: null, answers: [], minutes: 15 };
    openSheet({ id: 'onboarding', label: 'onb-title', cls: 'onb', html: '<div class="onb-body"></div>', onClose: () => { saveProfile({ seen: true }); onboarding = null; } });
    drawOnboarding();
  }

  function onboardingStep(action, value) {
    if (!onboarding) return;
    const o = onboarding;
    if (action === 'goal') { o.goal = GOALS.find(g => g.id === value); o.step = 'place'; o.answers = []; }
    else if (action === 'answer') { o.answers.push(value); if (o.answers.length >= o.goal.questions.length) o.step = 'minutes'; }
    else if (action === 'skip-place') { o.answers = []; o.step = 'minutes'; }
    else if (action === 'minutes') {
      o.minutes = value;
      o.start = placeLearner(o.goal, o.answers);
      saveProfile({ seen: true, goal: o.goal.id, minutes: o.minutes, start: o.start, last: null });
      o.step = 'guide';
    } else if (action === 'ready') o.step = 'done';
    else if (action === 'back') {
      if (o.step === 'guide') o.step = 'minutes';
      else if (o.step === 'minutes') { o.step = 'place'; o.answers = []; }
      else if (o.step === 'place' && o.answers.length) o.answers.pop();
      else o.step = 'goal';
    } else if (action === 'home') { closeSheet(); goHome(); return; }
    else if (action === 'import') { showProgressTools(); return; }
    drawOnboarding();
  }

  function drawOnboarding() {
    const body = document.querySelector('.onb-body');
    if (!body || !onboarding) return;
    const { step, goal, answers } = onboarding;
    const at = { goal: 1, place: 2, minutes: 3, guide: 4, done: 4 }[step];
    const go = (action, value) => `onclick="MathEngine.onboardingStep('${action}'${value === undefined ? '' : `, ${typeof value === 'number' ? value : `'${value}'`}`})"`;
    let main = '';
    if (step === 'goal') {
      main = `<div class="onb-lead"><div class="onb-lid"></div><div><h2 id="onb-title">What would you like to learn?</h2><p>This picks a starting lesson. You can change it at any time.</p></div></div>
        <div class="onb-goals">${GOALS.map(g => `<button type="button" class="onb-goal iso-host" data-hue="${hueOf(g.module)}" ${go('goal', g.id)}>
          <span class="onb-goal-art">${art('module', g.module)}</span><span><strong>${g.title}</strong><span>${g.text}</span></span></button>`).join('')}</div>
        <p class="onb-moved">Have you started somewhere else? <button type="button" class="btn btn-ghost" ${go('import')}>Import your progress</button></p>`;
    } else if (step === 'place') {
      const q = goal.questions[answers.length];
      main = `<div class="onb-lead"><div class="onb-lid"></div><div><h2 id="onb-title">${answers.length ? 'And this one?' : 'Do you know this one?'}</h2><p>Question ${answers.length + 1} of ${goal.questions.length}. It finds your starting lesson and is not graded.</p></div></div>
        <p class="onb-ask">${q.ask}</p>
        <div class="onb-options">${q.options.map((option, i) => `<button type="button" class="btn" ${go('answer', i)}><span>${option}</span></button>`).join('')}
          <button type="button" class="btn btn-ghost" ${go('answer', -1)}>I am not sure</button></div>`;
    } else if (step === 'minutes') {
      main = `<div class="onb-lead"><div class="onb-lid"></div><div><h2 id="onb-title">How long on a typical day?</h2><p>Short and regular works well. Missing a day is fine.</p></div></div>
        <div class="onb-minutes">${MINUTES.map(([m, text]) => `<button type="button" class="btn onb-minute" ${go('minutes', m)}><strong>${m} min</strong><span>${text}</span></button>`).join('')}</div>`;
    } else if (step === 'guide') {
      main = `<div class="onb-lead"><div class="onb-lid"></div><div><h2 id="onb-title">Get the most from a lesson</h2><p>Four habits make the difference. Help in the menu shows them again.</p></div></div>
        ${studySteps()}
        <div class="sheet-foot"><button type="button" class="btn btn-primary btn-lg" ${go('ready')}>Show my first lesson${icon('arrow')}</button></div>`;
    } else {
      const { mod, topic } = findTopic(onboarding.start.moduleId, onboarding.start.topicId);
      main = `<div class="onb-start" data-hue="${hueOf(mod.id)}"><div class="onb-start-art">${art('module', mod.id, { animate: true })}</div>
        <p class="kicker">Your first lesson</p><h2 id="onb-title">${topic.title}</h2><p>${mod.title}</p>
        <div class="sheet-foot"><a class="btn btn-primary btn-lg" href="#/learn/${mod.id}/${topic.id}">Start lesson${icon('arrow')}</a>
        <button type="button" class="btn btn-ghost" ${go('home')}>Look around first</button></div></div>`;
    }
    body.innerHTML = `<div class="onb-top">${step === 'goal' || step === 'done' ? '<span></span>' : `<button type="button" class="icon-btn onb-back" ${go('back')} aria-label="Back">${icon('arrow')}</button>`}
        <p class="onb-steps" aria-label="Step ${at} of 4">${[1, 2, 3, 4].map(i => `<span${i <= at ? ' class="is-on"' : ''}></span>`).join('')}</p>
        ${step === 'done' ? '<span></span>' : '<button type="button" class="btn btn-ghost onb-skip" onclick="MathEngine.closeSheet()">Skip</button>'}</div>${main}`;
    const seat = body.querySelector('.onb-lid');
    if (seat && window.Brand && typeof Brand.lidSvg === 'function') seat.innerHTML = Brand.lidSvg(step === 'place' ? 'thinking' : 'idle', { size: 96 });
    resetMathFlags();
    renderAllMath();
    const heading = body.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    if (!reducedMotion() && typeof body.animate === 'function') body.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }

  function isFirstVisit() {
    if (!document.body || typeof GameState.getXP !== 'function') return false;
    return !loadProfile().seen && !Object.keys(progress).length && !GameState.getXP();
  }

  /* ============================================================
     SINGLE ITEMS
     The daily set, review, the quick session, and the six-week set all
     draw one item per card and share these two functions.
     ============================================================ */
  const ITEM_FIELD = { mcq: 'exercises', qc: 'quantComparison', strategy: 'strategySelect', free: 'freeResponse' };
  const drawnStudyProblems = new Map();

  function showStudyWay(cardId) {
    const prob = drawnStudyProblems.get(cardId);
    if (!prob || !ProblemEngine.ui || typeof ProblemEngine.ui.showWayFor !== 'function') return false;
    const shown = ProblemEngine.ui.showWayFor(cardId, prob, 'freeResponse');
    if (shown) engineHintUsed.add(cardId);
    return shown;
  }

  function summaryTopicLinks(cards) {
    if (!Array.isArray(cards) || !cards.length) return '';
    const seen = new Set();
    const links = [];
    cards.forEach(card => {
      if (!card || card.outcome === 'first' || !card.moduleId || !card.topicId) return;
      const key = `${card.moduleId}::${card.topicId}`;
      if (seen.has(key)) return;
      seen.add(key);
      const { topic } = findTopic(card.moduleId, card.topicId);
      const title = (topic && topic.title) || card.topicId;
      const href = window.ProblemHelp && typeof ProblemHelp.lessonHref === 'function'
        ? ProblemHelp.lessonHref(card.moduleId, card.topicId)
        : `#/learn/${encodeURIComponent(card.moduleId)}/${encodeURIComponent(card.topicId)}`;
      links.push(`<a class="link" href="${escHtml(href)}">${escHtml(title)}</a>`);
    });
    return links.length ? `Lessons to review: ${links.join(', ')}.` : '';
  }

  /* choose(i) gives the inline call for authored option i; submit is the call for a typed answer. */
  /* `solve` is the call that shows the answer. `ladder` marks a card that can be tried again, so it holds the first steps and the worked solution. */
  function studyCard({ id, className = '', kind, index, moduleId, topicId, prob, label, choose, submit, solve, ladder = false, sure = true, hint = null, solved = '' }) {
    const ui = ProblemEngine.ui;
    if (kind === 'free' && !solved) { ProblemEngine.drawNumbers(prob, moduleId, topicId); hint = hint && prob.hint; }
    const help = ui.hintBlock(id, solved ? null : hint, `MathEngine.showHint('${id}')`);
    const topicHref = window.ProblemHelp && typeof ProblemHelp.lessonHref === 'function'
      ? ProblemHelp.lessonHref(moduleId, topicId)
      : '';
    const headerLabel = topicHref && label ? `<a class="link" href="${escHtml(topicHref)}">${label}</a>` : label;
    const ask = kind === 'qc' ? ui.quantities(prob)
      : `<div class="exercise-question">${prob.scenario || prob.question || ''}</div>${prob.setup ? `<div class="problem-setup">${prob.setup}</div>` : ''}${kind === 'strategy' ? `<div class="ss-question">${ui.STRATEGY_ASK}</div>` : ''}`;
    const answer = kind === 'free' ? ui.answerField({ id, prob, onEnter: submit, disabled: !!solved })
      : `<div class="exercise-options" id="${id}-options" role="group" aria-label="Answer choices">${ui.optionButtons({
        texts: kind === 'qc' ? ui.QC_CHOICES : prob.options || [], order: kind === 'qc' ? null : ProblemEngine.drawOptions(prob, moduleId, topicId),
        attrs: i => `id="${id}-opt-${i}" onclick="${choose(i)}"`, disabled: !!solved
      })}</div>`;
    markEngineCardShown(id);
    ui.freshCard(id);
    const typed = ladder && kind === 'free';
    if (typed) drawnStudyProblems.set(id, prob);
    const way = typed && typeof ui.wayBlock === 'function'
      ? ui.wayBlock(id, prob, `MathEngine.showStudyWay('${id}')`, 'freeResponse')
      : { button: '', body: typed ? ui.firstSteps(id) : '' };
    const answerCall = solve ? (typed ? ui.solveButton(solve) : ui.answerButton(solve)) : '';
    return `${ui.cardOpen(id, className, { field: ITEM_FIELD[kind], index, moduleId, topicId, difficulty: prob.difficulty, label: headerLabel, kind: ui.KINDS[ITEM_FIELD[kind]], attrs: solved ? ' data-done="true"' : '' })}
        ${ask}
        ${answer}
        ${sure && !solved ? ui.confidence(id) : ''}
        ${solved ? '' : ui.actions(kind === 'free' ? ui.checkButton(submit) : ui.choiceCheck, help.button, way.button, answerCall)}
        ${help.body}
        ${way.body}
        ${ui.feedback(`${id}-correct`, 'right', solved ? 'Solved' : 'Correct', `<div id="${id}-correct-text">${solved}</div>`).replace('correct-feedback"', solved ? 'correct-feedback show"' : 'correct-feedback"')}
        ${ui.feedback(`${id}-incorrect`, 'retry', 'Not yet', `<div id="${id}-incorrect-text"></div>`)}
        ${typed ? ui.solutionPanel(id) : ''}
      </div>`;
  }

  function lessonLinksHtml(moduleId, topicId, opts) {
    return window.ProblemHelp && typeof ProblemHelp.lessonLinks === 'function'
      ? ProblemHelp.lessonLinks(moduleId, topicId, opts)
      : '';
  }

  /* Marks a finished item and explains it. Returns the words for the live region. `asked` means that the learner wanted to see the answer. */
  function settleCard({ id, kind, prob, selected, correct, moduleId, topicId, asked = false }) {
    const ui = ProblemEngine.ui;
    const answerIdx = prob.correctIndex;
    const why = kind === 'free' ? prob.explanation || prob.solution || (correct ? 'Your answer matches.' : '') : buildCorrectFeedbackHtml(prob);
    if (kind !== 'free') {
      const buttons = authoredButtons(document.querySelectorAll(`#${id}-options .option-btn`));
      ui.settleOptions(i => buttons[i], buttons.length, answerIdx, selected);
      buttons.forEach(button => { button.disabled = true; });
    }
    let say = why;
    if (!correct) {
      const slip = asked ? '' : kind === 'free' ? ProblemEngine.typical(prob, document.getElementById(`${id}-input`)?.value) : prob.wrongExplanations?.[selected] || '';
      const answer = kind === 'free' ? ui.acceptedText(prob.accept) : kind === 'qc' ? ui.letter(answerIdx) : ProblemEngine.optionLetter(prob, answerIdx, moduleId, topicId);
      const links = lessonLinksHtml(moduleId, topicId);
      say = `${slip ? `<p>${slip}</p>` : ''}<p><strong>${kind === 'strategy' && !asked ? 'Better fit' : 'Answer'}: ${answer}.</strong> ${why}</p>${links}`;
      if (asked) ui.settleMiss(id, true);
    }
    ui.fill(`${id}-${correct ? 'correct' : 'incorrect'}-text`, say);
    document.getElementById(`${id}-${correct ? 'correct' : 'incorrect'}`)?.classList.add('show');
    return say;
  }

  const itemTarget = (id, selected) => document.getElementById(selected === undefined ? `${id}-input` : `${id}-opt-${selected}`);

  /* The calm page a view shows when it has nothing to ask. */
  function restPage({ title, text, exits, pose = 'sleep' }) {
    disposeVisualizations();
    const content = document.getElementById('content-inner');
    content.innerHTML = `<div class="pr pr-rest"><section class="lr-done"><div class="lr-done-art"></div>
      <h2 class="lr-title">${title}</h2>${text.map(line => `<p class="pr-note">${line}</p>`).join('')}
      <div class="pr-exits">${exits.map((exit, i) => (exit.href ? `<a class="btn btn-lg${i ? '' : ' btn-primary'}" href="${exit.href}">${exit.label}</a>` : `<button type="button" class="btn btn-lg${i ? '' : ' btn-primary'}" onclick="${exit.call}">${exit.label}</button>`)).join('')}</div></section></div>`;
    window.PracticeStage?.present(content.querySelector('.lr-done'), { pose, cheer: false });
  }

  /* ============================================================
     DRILL SELECTOR SCREEN
     ============================================================ */
  function showDrillSelector() {
    const content = enterView({ path: '/drill', title: 'Drill' });
    disposeVisualizations();
    content.innerHTML = SpeedDrill.renderDrillSelector();
    renderAllMath();
  }

  /* ============================================================
     DAILY CHALLENGE
     ============================================================ */
  const DAILY_EXITS = [{ label: 'Review what is due', href: '#/review' }, { label: 'Back to home', href: '#/' }];

  function showDailyChallenge() {
    const content = enterView({ path: '/daily', title: 'Daily Challenge' });
    if (GameState.isDailyChallengeComplete()) {
      restPage({ title: 'Today’s set is finished', text: ['You have solved all of today’s problems. A new set is ready tomorrow.'], exits: DAILY_EXITS, pose: 'idle' });
      return;
    }

    // The date picks the problems, so the set is the same all day.
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    const allTopics = modules.flatMap(mod => mod.topics.map(topic => ({ mod, topic })));
    const problems = [];
    for (let i = 0; i < 5 && allTopics.length; i++) {
      const { mod, topic } = allTopics[(seed + i * 37) % allTopics.length];
      const kind = topic.exercises?.length ? 'mcq' : topic.freeResponse?.length ? 'free' : null;
      if (!kind) continue;
      const list = topic[ITEM_FIELD[kind]];
      const index = (seed + i * 13) % list.length;
      problems.push({ ...list[index], kind, index, topicTitle: topic.title, topicId: topic.id, moduleId: mod.id });
    }
    if (!problems.length) {
      restPage({ title: 'No daily set yet', text: ['The set draws on practice problems, and none are loaded.'], exits: DAILY_EXITS });
      return;
    }

    // A new mount gets unique card IDs, so a delayed action from an old view
    // cannot submit the replacement card at the same index.
    const challengeRevision = viewRevision + 1;
    const cards = problems.map((prob, idx) => {
      prob.cardId = `dc-${challengeRevision}-${idx}`;
      return studyCard({
        id: prob.cardId, kind: prob.kind, index: prob.index, moduleId: prob.moduleId, topicId: prob.topicId, prob, label: prob.topicTitle, sure: false, hint: prob.hint, ladder: true,
        solve: `MathEngine.solveDaily('${prob.cardId}',${idx})`,
        choose: i => `MathEngine.checkAnswer(this, ${i}, ${prob.correctIndex}, '${prob.cardId}')`,
        submit: `MathEngine.checkDailyProblem('${prob.cardId}',${idx})`
      });
    }).join('');

    disposeVisualizations();
    content.innerHTML = `<div class="pr" data-hue="${hueOf(problems[0].moduleId)}">
      <header class="pr-head"><h2 class="pr-title">Daily challenge</h2>
        <p class="pr-intro">${problems.length} problems from every part of the curriculum, so some will be new to you. Skip any you like. Solving all ${problems.length} earns a one-time bonus.</p></header>
      <div class="pr-cards" id="daily-problems">${cards}</div>
      <div class="exercise-feedback correct-feedback pr-closing" id="dc-complete"><span class="pr-mark" aria-hidden="true">${ProblemEngine.ui.ICONS.check}</span>
        <div class="pr-say"><h4>Daily challenge complete</h4><p id="dc-complete-text"></p></div></div>
    </div>`;
    dailySession = { revision: viewRevision, problems, solved: new Set(), completed: false };

    // Store problems for checking
    window._dailyProblems = problems;
    window._dailyCorrect = 0;
    window._dailyTotal = problems.length;

    renderAllMath();
    openStage({
      sets: false, exits: DAILY_EXITS,
      describe: ({ cards: all, facts }) => {
        const solved = all.filter(card => card.outcome === 'first' || card.outcome === 'later').length;
        const complete = solved === all.length;
        return {
          title: complete ? 'Daily challenge complete' : 'Daily challenge, so far',
          stats: [['Solved', `${solved} of ${all.length}`], ['Right on the first try', `${facts.first} of ${all.length}`]],
          note: [complete ? document.getElementById('dc-complete-text')?.textContent : 'You can return to the others at any time today.', summaryTopicLinks(all)].filter(Boolean).join(' ')
        };
      }
    });
  }

  function checkDailyProblem(exId, idx) {
    const daily = getDailyCard(exId, idx);
    if (!daily || daily.prob.kind !== 'free') return;
    const { prob, card, session } = daily;
    const input = document.getElementById(`${exId}-input`);
    if (!input || input.disabled) return;
    const userAnswer = input.value.trim();
    if (!userAnswer) return;
    // Checking the same rejected answer again is not a new attempt.
    if (input.dataset.lastAttempt === userAnswer) { window.PracticeStage?.report(exId, { correct: false, repeat: true, retry: true, target: input }); return; }
    input.dataset.lastAttempt = userAnswer;

    if (ProblemEngine.checkAnswer(userAnswer, prob.accept, prob.type, prob.tolerance)) {
      card.dataset.solved = 'true';
      session.solved.add(idx);
      input.disabled = true;
      card.querySelectorAll('button').forEach(button => { button.disabled = true; });
      input.classList.add('correct');
      document.getElementById(`${exId}-incorrect`)?.classList.remove('show');
      const result = GameState.recordCorrectAnswer(prob.difficulty || 'medium', 'freeResponse', prob.topicId, prob.moduleId);
      GameState.showXPGain(result.xpGained);
      const say = settleCard({ id: exId, kind: 'free', prob, correct: true });
      finishDailyChallenge(session);
      window.PracticeStage?.report(exId, { correct: true, final: true, xp: result.xpGained, target: input, say });
    } else {
      const ui = ProblemEngine.ui;
      const count = ui.miss(exId);
      const words = ProblemEngine.typical(prob, userAnswer) || ui.slip(userAnswer, prob.accept, prob.type, prob.tolerance) || (count === 1 && prob.wrongHint) || '';
      input.classList.add('incorrect');
      GameState.recordWrongAnswer();
      if (count >= ui.TRIES) { solveDaily(exId, idx, words); return; }
      const next = ui.afterMiss(exId, prob, words, count);
      ui.fill(`${exId}-incorrect-text`, next.say);
      document.getElementById(`${exId}-incorrect`)?.classList.add('show');
      window.PracticeStage?.report(exId, { ...next, target: input });
    }
    setTimeout(renderAllMath, 50);
  }

  /* Shows the answer to a daily problem. The problem then does not count as solved today. */
  function solveDaily(exId, idx, words = '') {
    const daily = getDailyCard(exId, idx);
    if (!daily) return;
    const { prob, card } = daily;
    card.dataset.solved = 'true';
    recordEngineTelemetry({
      moduleId: prob.moduleId,
      topicId: prob.topicId,
      field: 'dailyChallenge',
      index: idx,
      difficulty: prob.difficulty || 'medium',
      correct: false,
      latencyMs: getEngineLatencyMs(exId),
      hintUsed: engineHintUsed.has(exId),
      conf: null,
      abandoned: false
    });
    if (prob.kind === 'free') {
      const input = document.getElementById(`${exId}-input`);
      if (input) { input.disabled = true; input.classList.remove('incorrect'); }
      const links = lessonLinksHtml(prob.moduleId, prob.topicId);
      ProblemEngine.ui.openSolution(exId, `${words ? `<p>${words}</p>` : ''}${prob.solution || `<p>The answer is <strong>${ProblemEngine.ui.acceptedText(prob.accept)}</strong>.</p><p>${prob.explanation || ''}</p>`}${links}`);
      return;
    }
    const say = settleCard({ id: exId, kind: prob.kind, prob, correct: false, asked: true, moduleId: prob.moduleId, topicId: prob.topicId });
    window.PracticeStage?.report(exId, { correct: false, final: true, asked: true, say });
    setTimeout(renderAllMath, 50);
  }

  function getDailyCard(exId, idx) {
    const session = dailySession;
    if (!session || session.revision !== viewRevision || session.completed
      || !Number.isInteger(idx) || idx < 0 || session.solved.has(idx)) return null;
    const prob = session.problems[idx];
    const card = document.getElementById(exId);
    if (!prob || prob.cardId !== exId || !card || card.dataset.solved === 'true') return null;
    return { session, prob, card };
  }

  function finishDailyChallenge(session) {
    window._dailyCorrect = session.solved.size;
    if (session.completed || session.problems.length === 0 || session.solved.size !== session.problems.length) return;
    // Set this before calling GameState: neither a double click nor a
    // reentrant completion callback may request a second daily reward.
    session.completed = true;
    const result = GameState.recordDailyChallenge();
    document.getElementById('dc-complete')?.classList.add('show');
    const text = document.getElementById('dc-complete-text');
    if (text) text.textContent = result.completed
      ? `+${result.xpGained} XP earned for the full set. A new set is ready tomorrow.`
      : 'Today’s bonus has already been earned. A new set is ready tomorrow.';
  }

  /* ============================================================
     SPACED-REPETITION REVIEW (retrieval practice that offsets forgetting)
     ============================================================ */
  function renderTelemetryStrip() {
    if (!window.TelemetryAdaptive || typeof TelemetryAdaptive.getTodayMinutes !== 'function') return '';
    const minutesToday = TelemetryAdaptive.getTodayMinutes();
    const rolling = typeof TelemetryAdaptive.getSuccessRate === 'function'
      ? TelemetryAdaptive.getSuccessRate()
      : { rate: null, samples: 0 };
    const rateLabel = rolling && rolling.samples > 0 && Number.isFinite(rolling.rate)
      ? `${Math.round(rolling.rate * 100)}% (${rolling.samples} recent)`
      : 'No attempts yet';

    let calibrationHtml = '';
    if (window.ReviewEngine && typeof ReviewEngine.getCalibrationGap === 'function'
      && window.EngagementEngine && typeof EngagementEngine.formatCalibrationSummary === 'function') {
      const cal = ReviewEngine.getCalibrationGap();
      const summary = EngagementEngine.formatCalibrationSummary(cal);
      calibrationHtml = `<div class="calibration-meter status-${escHtml(summary.status)}" aria-label="Confidence calibration">
        <span class="calibration-label">Calibration: <strong>${escHtml(summary.label)}</strong></span>
        <span class="calibration-detail">${escHtml(summary.detail)}</span>
      </div>`;
    }

    return `<section class="telemetry-dashboard" aria-label="Local study telemetry">
      <div class="telemetry-stats">
        <div class="telemetry-stat"><span class="telemetry-value">${minutesToday} min</span><span class="telemetry-label">Studied today</span></div>
        <div class="telemetry-stat"><span class="telemetry-value">${escHtml(rateLabel)}</span><span class="telemetry-label">Target band: 80%</span></div>
      </div>
      ${calibrationHtml}
    </section>`;
  }

  const REVIEW_EXITS = [{ label: 'Practice', href: '#/practice' }, { label: 'Back to home', href: '#/' }];

  function showReviewSession() {
    const content = enterView({ path: '/review', title: 'Review' });
    const queue = window.ReviewEngine ? ReviewEngine.buildReviewQueue(15) : [];
    if (queue.length === 0) {
      const next = window.ReviewEngine && typeof ReviewEngine.getNextDue === 'function' ? ReviewEngine.getNextDue() : null;
      restPage({
        title: 'Nothing is due right now',
        text: [next ? `The next problem returns ${ReviewEngine.describeDue(next.due)}.` : 'Problems you practice return here for review. The first ones come back the next morning.',
          'Waiting is part of the method. Recalling something after a gap strengthens memory more than reading it again.'],
        exits: REVIEW_EXITS
      });
      return;
    }

    window._reviewQueue = queue;
    window._reviewDone = 0;
    window._reviewCorrect = 0;
    const cards = queue.map((q, i) => studyCard({
      id: `rv-${i}`, className: 'review-card', kind: q.kind, index: q.index, moduleId: q.moduleId, topicId: q.topicId, prob: q.problem, label: q.topicTitle, hint: q.problem.hint, ladder: true,
      choose: n => `MathEngine.${{ mcq: 'reviewAnswerMCQ', qc: 'reviewAnswerQC', strategy: 'reviewAnswerStrategy' }[q.kind]}(${i}, ${n})`,
      submit: `MathEngine.reviewAnswerFree(${i})`, solve: `MathEngine.reviewReveal(${i})`
    })).join('');
    disposeVisualizations();
    content.innerHTML = `<div class="pr" data-hue="${hueOf(queue[0].moduleId)}">
      <header class="pr-head"><h2 class="pr-title">Review</h2>
        <p class="pr-intro">Answer from memory. An item you miss comes back soon, and an item you recall waits longer.</p></header>
      <div class="pr-cards">${cards}</div>
    </div>`;
    resetMathFlags();
    renderAllMath();
    openStage({
      sets: false,
      describe: ({ cards: all, facts }) => {
        const more = ReviewEngine.getDueCount();
        return {
          title: facts.answered === all.length ? 'Review finished' : 'Review, so far',
          stats: [['Recalled', `${window._reviewCorrect} of ${window._reviewDone}`], ['Still due', String(more)]],
          note: [facts.items.length && !facts.skipped ? `The next of these returns ${ReviewEngine.describeDue(facts.items[0].due)}.` : '', summaryTopicLinks(all)].filter(Boolean).join(' '),
          exits: [...(more ? [{ label: `Review ${Math.min(more, 15)} more`, call: 'MathEngine.showReviewSession()' }] : []), ...REVIEW_EXITS]
        };
      }
    });
  }

  function finishReviewItem(i, correct) {
    const q = window._reviewQueue[i];
    if (q.done) return;
    q.done = true;
    window._reviewDone++;
    if (correct) window._reviewCorrect++;
    setTimeout(renderAllMath, 50);
  }

  function reviewRecordAndXp(q, correct, cardId, asked = false) {
    const conf = cardId ? consumeConfidence(cardId) : null;
    const isRecovery = window.ReviewEngine && typeof ReviewEngine.isRecoveryAttempt === 'function'
      ? ReviewEngine.isRecoveryAttempt(q.moduleId, q.topicId, q.field, q.index)
      : false;
    if (window.ReviewEngine) {
      const entry = { topicId: q.topicId, moduleId: q.moduleId, field: q.field, index: q.index, correct };
      if (conf !== null) entry.conf = conf;
      ReviewEngine.recordAttempt(entry);
    }
    const difficulty = q.problem.difficulty || 'medium';
    recordEngineTelemetry({
      moduleId: q.moduleId,
      topicId: q.topicId,
      field: q.field,
      index: q.index,
      difficulty,
      correct: !!correct,
      latencyMs: cardId ? getEngineLatencyMs(cardId) : null,
      hintUsed: cardId ? engineHintUsed.has(cardId) : false,
      conf,
      abandoned: false
    });
    const typeByKind = q.kind === 'qc' ? 'quantComparison'
      : q.kind === 'free' ? 'freeResponse'
      : q.kind === 'strategy' ? 'strategy'
      : 'mcq';
    let xp = 0;
    if (correct) {
      const r = GameState.recordCorrectAnswer(difficulty, typeByKind, q.topicId, q.moduleId);
      xp = r.xpGained;
      GameState.showXPGain(xp);
      evaluateEngineBonus({
        moduleId: q.moduleId,
        topicId: q.topicId,
        field: q.field,
        difficulty,
        hintUsed: cardId ? engineHintUsed.has(cardId) : false,
        isRecovery
      });
    } else {
      if (q.kind === 'strategy' && typeof GameState.recordConceptualFeat === 'function') {
        GameState.recordConceptualFeat('strategyStreak', 0);
      }
      if (!asked) GameState.recordWrongAnswer();
    }
    return xp;
  }

  function settleReview(i, correct, selected, asked = false) {
    const q = window._reviewQueue[i];
    const id = `rv-${i}`;
    const say = settleCard({ id, kind: q.kind, prob: q.problem, selected, correct, asked, moduleId: q.moduleId, topicId: q.topicId });
    const xp = reviewRecordAndXp(q, correct, id, asked);
    finishReviewItem(i, correct);
    window.PracticeStage?.report(id, { correct, final: true, asked, xp, target: asked ? null : itemTarget(id, selected), say });
  }

  function reviewChoice(i, selectedIdx) {
    const q = window._reviewQueue?.[i];
    if (q && !q.done) settleReview(i, selectedIdx === q.problem.correctIndex, selectedIdx);
  }
  /* "Show the answer" in review: the item comes back soon, as after a miss. */
  function reviewReveal(i, words = '') {
    const q = window._reviewQueue?.[i];
    if (!q || q.done) return;
    const id = `rv-${i}`;
    const input = document.getElementById(`${id}-input`);
    if (input) { input.disabled = true; input.classList.remove('incorrect'); }
    if (q.kind === 'free' && document.getElementById(`${id}-solution`)) {
      const prob = q.problem || {};
      const links = lessonLinksHtml(q.moduleId, q.topicId);
      const html = `${words ? `<p>${words}</p>` : ''}${prob.solution || `<p>The answer is <strong>${ProblemEngine.ui.acceptedText(prob.accept)}</strong>.</p>${prob.explanation ? `<p>${prob.explanation}</p>` : ''}`}${links}`;
      reviewRecordAndXp(q, false, id, true);
      finishReviewItem(i, false);
      ProblemEngine.ui.openSolution(id, html);
      return;
    }
    settleReview(i, false, undefined, true);
  }
  const reviewAnswerMCQ = reviewChoice;
  const reviewAnswerQC = reviewChoice;
  const reviewAnswerStrategy = reviewChoice;

  function reviewAnswerFree(i) {
    const q = window._reviewQueue?.[i];
    if (!q || q.done) return;
    const id = `rv-${i}`;
    const input = document.getElementById(`${id}-input`);
    const val = input ? input.value.trim() : '';
    if (!val) return;
    if (input.dataset.lastAttempt === val) { window.PracticeStage?.report(id, { correct: false, repeat: true, retry: true, target: input }); return; }
    input.dataset.lastAttempt = val;
    const correct = ProblemEngine.checkAnswer(val, q.problem.accept, q.problem.type, q.problem.tolerance);
    if (correct) {
      input.disabled = true;
      input.classList.add('correct');
      input.classList.remove('incorrect');
      settleReview(i, true);
      return;
    }
    const ui = ProblemEngine.ui;
    const hasLadder = !!document.getElementById(`${id}-solution`);
    if (!hasLadder) {
      input.disabled = true;
      input.classList.add('incorrect');
      settleReview(i, false);
      return;
    }
    const count = ui.miss(id);
    const words = ProblemEngine.typical(q.problem, val) || ui.slip(val, q.problem.accept, q.problem.type, q.problem.tolerance) || (count === 1 && q.problem.wrongHint) || '';
    input.classList.add('incorrect');
    if (count >= ui.TRIES) {
      GameState.recordWrongAnswer();
      reviewReveal(i, words);
      return;
    }
    GameState.recordWrongAnswer();
    const next = ui.afterMiss(id, q.problem, words, count);
    ui.fill(`${id}-incorrect-text`, next.say);
    document.getElementById(`${id}-incorrect`)?.classList.add('show');
    window.PracticeStage?.report(id, { ...next, target: input });
    setTimeout(renderAllMath, 50);
  }

  /* ============================================================
     SCIENCE OF LEARNING (why the app works the way it does)
     ============================================================ */
  function showLearningScience() {
    const content = enterView({ path: '/science', title: 'How Learning Works' });
    disposeVisualizations();
    const start = getContinue();
    const lesson = start ? `#/learn/${start.mod.id}/${start.topic.id}` : '#/';
    const out = (href, label) => `<a class="link" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    const habits = [
      ['Predict the next step', 'For a new method, follow one solved problem. Cover the next step, predict it, then compare. Solve a similar problem with less help.', `<a class="link" href="${lesson}">Try it in a lesson</a>`],
      ['Recall before you reread', 'Close the page and rebuild the definition or the solution. Check it against the original, and come back on another day.', '<a class="link" href="#/review">Open your review queue</a>'],
      ['Compare problems that look alike', 'Mix related types once you can start each of them. Ask which feature decides the method, then change an assumption and see what breaks.', '<a class="link" href="#/practice">Mix topics in practice</a>'],
      ['Test your own answer', 'Use units, the domain, a limiting case, or a second method. A correct number shows success on one question. Explaining the reason, and saying when the method fails, shows more.', '']
    ];
    content.innerHTML = `<div class="atlas-read">
      <header class="view-head"><h1>How learning works</h1><p>Four habits do most of the work here. What helps most depends on what you know, on the material, and on the task.</p></header>
      <ol class="habit-list">${habits.map(([title, text, link], i) => `<li><span class="atlas-marker">${stageMark(i + 1)}</span><div><h2>${title}</h2><p>${text}</p>${link ? `<p>${link}</p>` : ''}</div></li>`).join('')}</ol>
      <section class="atlas-note"><h2>What the evidence covers</h2>
        <p>In one study of undergraduate physics, mixed practice improved memory and problem solving under the conditions tested. ${out('https://www.nature.com/articles/s41539-021-00110-x', 'Read the physics study')}</p>
        <p>In another, recalling the steps of worked examples helped later recall and problem solving on the tasks tested. It did not show gains on every kind of transfer. ${out('https://doi.org/10.1016/j.learninstruc.2025.102196', 'Read the recall study')}</p>
        <p>The review queue picks its dates from your earlier answers. It cannot know when you will forget something.</p></section>
    </div>`;
    resetMathFlags();
    renderAllMath();
  }

  const stageMark = (label, done = false) => (typeof IsoArt !== 'undefined' ? IsoArt.platform({ state: done ? 'done' : 'open', hue: 'marigold', label: String(label), size: 84 }) : label);

  function pathCard(item, withDot = false) {
    const done = isTopicComplete(item.moduleId, item.topicId);
    return `<button type="button" class="ref-link${done ? ' completed' : ''}" data-hue="${hueOf(item.moduleId)}"
      onclick="MathEngine.navigateTo('${item.moduleId}','${item.topicId}')">
      ${withDot ? `<span class="atlas-dot${done ? ' is-done' : ''}">${done ? icon('check', 'icon-sm') : ''}</span>` : ''}<span class="ref-link-text"><strong>${tex(item.topicTitle)}</strong>
        <span class="foundation-ref-note">${tex(item.note)}</span>
        <span class="ref-link-course">${item.moduleTitle}${done ? (withDot ? '<span class="visually-hidden">, completed</span>' : ', completed') : ''}</span></span>${icon('chevron')}
    </button>`;
  }

  function renderLearningConnections(moduleId, topicId) {
    const paths = window.MathLearningPaths;
    if (!paths) return '';
    const connections = paths.connections(modules, moduleId, topicId);
    if (!connections.length) return '';
    const groups = [['Builds on', 'Build on this idea'], ['Leads to', 'Apply this idea']]
      .map(([title, direction]) => [title, connections.filter(item => item.direction === direction)]);
    return groups.filter(([, items]) => items.length)
      .map(([title, items]) => `<h3>${title}</h3><div class="ref-links">${items.map(item => pathCard(item)).join('')}</div>`).join('');
  }

  function showLearningPath() {
    const content = enterView({ path: '/path', title: 'Learning Path' });
    const paths = window.MathLearningPaths;
    const stages = paths ? paths.availableStages(modules) : [];
    disposeVisualizations();
    const isDone = item => isTopicComplete(item.moduleId, item.topicId);
    const all = stages.flatMap(stage => stage.items);
    const next = all.find(item => !isDone(item));
    const done = all.filter(isDone).length;
    content.innerHTML = `<div class="atlas-read">
      <header class="view-head"><h1>Learning path</h1><p>${plural(all.length, 'lesson')} in ${plural(stages.length, 'stage')}, from numbers to physics and finance. The order is a suggestion. Some topics branch, and you can open any lesson now.</p></header>
      ${next ? `<section class="way-next" data-hue="${hueOf(next.moduleId)}"><div><p class="kicker">${done ? 'Next on the path' : 'The path starts here'}</p><h2>${tex(next.topicTitle)}</h2><p>${tex(next.note)}</p></div>
        <a class="btn btn-primary" href="#/learn/${next.moduleId}/${next.topicId}">Open the lesson</a></section>` : ''}
      ${stages.length ? `<div class="ref-folds way-stages">${stages.map((stage, i) => {
        const finished = stage.items.filter(isDone).length;
        const [, number = i + 1, title = stage.title] = stage.title.match(/^(\d+)\.\s*(.*)$/) || [];
        return `<details class="ref-fold"${next && stage.items.includes(next) ? ' open' : ''}><summary><span class="atlas-marker">${stageMark(number, finished === stage.items.length)}</span>
          <span class="way-title"><strong><span class="visually-hidden">Stage ${number}: </span>${title}</strong><span>${finished} of ${plural(stage.items.length, 'lesson')} completed</span></span>${icon('chevron')}</summary>
          <div class="ref-fold-body"><p class="way-about">${stage.description}</p><div class="ref-links">${stage.items.map(item => pathCard(item, true)).join('')}</div></div></details>`;
      }).join('')}</div>` : '<p>No learning-path lessons are available.</p>'}
      <section class="atlas-note"><h2>What this path does not claim</h2>
        <p>The physics lessons are preparation. The historical Landau minimum asked for much more depth, and finishing these pages does not certify examination readiness. Compare the <a class="link" href="https://chair.itp.ac.ru/index.php?lang=en&amp;sub=minimum" target="_blank" rel="noopener noreferrer">Landau Institute's subject list</a> with <a class="link" href="docs/landau-coverage.html" target="_blank" rel="noopener noreferrer">what these lessons cover and leave out</a>.</p></section>
    </div>`;
    resetMathFlags();
    renderAllMath();
  }

  /* ============================================================
     ACHIEVEMENTS SCREEN
     ============================================================ */
  /* First matching prefix wins, so longer ids come first. */
  const BADGE_ART = [['streak_days', 'days'], ['streak', 'run'], ['problems', 'solved'], ['level', 'level'], ['speed', 'speed'], ['challenge', 'challenge'],
    ['daily', 'daily'], ['mastery', 'mastery'], ['accuracy', 'accuracy'], ['calibrated', 'calibration'], ['method', 'method'], ['error', 'recovery'], ['no_hint', 'challenge'], ['transfer', 'bridge']];

  function showAchievements() {
    const content = enterView({ path: '/achievements', title: 'Achievements' });

    const all = GameState.getAchievements();
    const unlocked = GameState.getUnlockedAchievements();

    const earned = Object.keys(unlocked).length;
    const badgeOf = id => (BADGE_ART.find(([prefix]) => id.startsWith(prefix)) || ['', 'first'])[1];
    const html = `<div class="achievements page-wide">
      <header class="view-head"><h1>Achievements</h1><p>${earned} of ${Object.keys(all).length} earned. Each one marks something you practiced.</p></header>
      <ul class="achievement-grid">${Object.entries(all).map(([id, ach]) => `<li class="achievement-card iso-host${unlocked[id] ? ' unlocked' : ''}">
        ${art('badge', badgeOf(id), { size: 96 })}<h2 class="ach-title">${ach.title}</h2><p class="ach-desc">${ach.desc}</p>
        <p class="ach-status">${unlocked[id] ? `${icon('check')}Earned` : 'Not yet'}</p></li>`).join('')}</ul>
    </div>`;
    disposeVisualizations();
    content.innerHTML = html;
    resetMathFlags();
    renderAllMath();
  }

  /* ============================================================
     TOPIC RENDERING (Learn Mode)
     ============================================================ */
  function renderTopic(moduleId, topicId) {
    const { mod, topic } = findTopic(moduleId, topicId);
    if (!topic) return;
    const content = document.getElementById('content-inner');
    const library = window.LessonLibrary;
    const hasSpec = () => !!(library && typeof library.get === 'function' && library.get(moduleId, topicId));
    const waiting = !hasSpec() && !!(library && typeof library.load === 'function' && (library.authored || []).includes(moduleId));
    const sections = referenceSections(mod, topic);
    const view = refView = { watchers: [], sections: sections.map(section => section.id) };
    const has = field => topic[field]?.length > 0;
    const tabs = [['learn', 'Learn', true], ['flashcards', 'Flash Cards', has('flashCards')], ['practice', 'Practice', PRACTICE_FIELDS.some(has)],
      ['challenge', 'Challenge', CHALLENGE_FIELDS.some(has)]].filter(tab => tab[2]);

    disposeVisualizations();
    content.innerHTML = `
      <article class="ref" data-hue="${hueOf(moduleId)}">
        <header class="ref-head">
          <h1 class="ref-title">${topic.title}</h1>
          ${topic.description ? `<p class="ref-lead">${tex(topic.description)}</p>` : ''}
          <div class="ref-ways">
            <nav class="mode-selector" aria-label="Ways to study this topic">
              ${tabs.map(([mode, label]) => `<button type="button" class="mode-btn${mode === 'learn' ? ' active' : ''}"${mode === 'learn' ? ' aria-current="page"' : ''} onclick="MathEngine.switchMode('${mode}', '${moduleId}', '${topicId}')">${label}</button>`).join('')}
            </nav>
            ${hasRunner() ? `<a class="btn ref-lesson" href="#/learn/${moduleId}/${topicId}">${icon('play', 'icon-sm')}Take the ${lessonMinutes(mod, topic)} min lesson</a>` : ''}
          </div>
        </header>
        <nav class="ref-toc" aria-label="On this page">
          <button type="button" class="ref-toc-toggle" aria-expanded="false" aria-controls="ref-toc-list" onclick="MathEngine.toggleContents(this)">
            <span class="ref-toc-label">On this page</span><span class="ref-toc-now" id="ref-toc-now">${sections[0].label}</span>${icon('chevron')}</button>
          <div class="ref-toc-list" id="ref-toc-list"><p>On this page</p>
            <ol>${sections.map(({ id, label }, i) => `<li><button type="button" data-target="${id}"${i ? '' : ' aria-current="true"'} onclick="MathEngine.scrollToLessonSection('${id}')">${label}</button></li>`).join('')}</ol></div>
        </nav>
        <div class="ref-body">
          ${sections.map(({ id, title, html, className = '' }) => `<section class="ref-section ${className}" id="${id}"><h2 tabindex="-1">${title}</h2>${html}</section>`).join('')}
          ${referenceFooter(mod, topic)}
        </div>
      </article>`;

    settleReference(content, mod, topic);
    const arrive = () => {
      if (refView !== view) return;
      const extra = content.querySelector?.('#lesson-formal-definitions');
      if (waiting && extra) extra.innerHTML = definitionRows(mod, topic);
      placeFigures(content, mod, topic, view);
    };
    if (waiting) library.load(moduleId).then(arrive, arrive); else arrive();
    if (window.MathGlossary && typeof MathGlossary.enhanceContainer === 'function') {
      MathGlossary.enhanceContainer(content.querySelector?.('.ref-body') || content, moduleId);
    }
    if (topic.codeTasks && window.CodePractice) CodePractice.mount(content, mod, topic, { tex, watchers: view.watchers, alive: () => refView === view });
    followContents(content, view);
  }

  /* ---- Reference: text helpers ---- */
  /* The delimiters of renderAllMath, applied to one authored string before it reaches the page.
     A bare "<" next to a letter inside $...$ would open a tag, so it is escaped first. */
  function tex(value) {
    const html = String((value && typeof value === 'object' ? value.html : value) ?? '')
      .replace(/\$[^$]*\$/g, math => (/<\/?[a-z][^<$]*>/i.test(math) ? math : math.replace(/<(?=[a-z])/gi, '&lt;')));
    if (typeof katex === 'undefined' || !html.includes('$')) return html;
    const draw = displayMode => (match, source) => {
      try { return katex.renderToString(normalizeTexForKatex(source).trim(), { displayMode, throwOnError: false }); } catch (e) { return match; }
    };
    return html.replace(/\$\s*\?\s*\$/g, '?').replace(/\$\$([\s\S]*?)\$\$/g, draw(true)).replace(/\$((?:\\\$|[^$])+?)\$/g, draw(false));
  }

  /* Drawings inside authored text name their colors by value. Each value stands for one token, so both themes work. */
  const INK = {
    '#111827': '--fig-bg', '#0f172a': '--fig-bg', '#1e293b': '--fig-grid', '#334155': '--fig-grid-strong', '#475569': '--fig-axis', '#64748b': '--fig-axis',
    '#94a3b8': '--ink-2', '#cbd5e1': '--ink', '#e2e8f0': '--ink', '#f1f5f9': '--ink', '#3b82f6': '--cobalt', '#93c5fd': '--cobalt', '#10b981': '--jade', '#6ee7b7': '--jade', '#86efac': '--jade',
    '#f59e0b': '--marigold', '#ef4444': '--persimmon', '#fca5a5': '--persimmon', '#8b5cf6': '--iris', '#c4b5fd': '--iris'
  };
  const inkOf = svg => svg
    .replace(/fill="(#f59e0b|var\(--accent-amber[^"]*\))"(?=[^>]*>[^<]*<\/text>)/gi, 'fill="var(--brand-text)"')
    .replace(/#[0-9a-f]{6}/gi, color => (INK[color.toLowerCase()] ? `var(${INK[color.toLowerCase()]})` : color))
    .replace(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/g, (match, r, g, b, alpha) => {
      const name = INK[`#${[r, g, b].map(v => Number(v).toString(16).padStart(2, '0')).join('')}`];
      return name ? `color-mix(in srgb, var(${name}) ${Math.round(alpha * 100)}%, transparent)` : match;
    });
  const authored = value => {
    const html = tex(value);
    return html ? `<div class="ref-text">${html.replace(/<svg[\s\S]*?<\/svg>/g, svg => (svg.includes('katex') ? svg : inkOf(svg)))}</div>` : '';
  };
  const fold = (title, body, open = false, className = '') => `<details class="ref-fold ${className}"${open ? ' open' : ''}><summary><span>${title}</span>${icon('chevron')}</summary><div class="ref-fold-body">${body}</div></details>`;

  /* ---- Reference: sections in reading order. Ids are anchors that other parts of the site use. ---- */
  function referenceSections(mod, topic) {
    const list = [];
    const add = (id, label, title, html, className) => { if (html && html.trim()) list.push({ id, label, title, html, className }); };
    const part = (id, html) => (html ? `<div id="${id}">${html}</div>` : '');
    const guide = getSelfStudyGuide(topic, mod) || {};
    const cards = Array.isArray(guide.cards) ? guide.cards : [];
    const isLimit = card => /fail|error|limiting|contrasting/i.test(card.title);
    const method = cards.filter(card => !isLimit(card));
    const walkthrough = getUniversityWalkthrough(topic, mod);

    const first = topic.hook ? 'lesson-hook' : 'lesson-why-exists';
    add(first, 'Why it matters', 'Why it matters', topic.hook ? `${authored(topic.hook)}${part('lesson-why-exists', authored(topic.whyExists))}` : authored(topic.whyExists));
    if (topic.concept || topic.abstraction) add('lesson-concept', 'Explanation', 'Explanation', `${renderPrereqRecap(topic.prereqRecap || [])}<div class="ref-slot" data-slot="0"></div>${authored(topic.concept)}
      ${topic.abstraction ? `<div id="lesson-abstraction"><h3>The general form</h3>${authored(topic.abstraction)}</div>` : ''}<div class="ref-slot" data-slot="1"></div>`);
    const rows = definitionRows(mod, topic);
    if (topic.definition || rows) add('lesson-definition', 'Definitions', 'Definitions', `${topic.definition ? `<div class="ref-statement">${tex(topic.definition)}</div>` : ''}
      ${rows ? `<dl class="ref-defs" id="lesson-formal-definitions">${rows}</dl>` : ''}<div class="ref-slot" data-slot="2"></div>`);
    if (walkthrough) add('lesson-reasoning', 'Why it works', 'Why it works', renderUniversityWalkthrough(walkthrough));
    if (topic.examples?.length) add('lesson-examples', 'Worked examples', 'Worked examples', renderExamples(topic.examples));
    add('lesson-method', 'Method', 'Method', `${method.length ? renderSelfStudyGuide({ ...guide, cards: method }) : ''}
      ${topic.stuckGuide ? `<div id="lesson-stuck">${authored(topic.stuckGuide)}</div>` : ''}`);
    add('lesson-checks', 'Checks and limits', 'Checks and limits', renderChecks(topic, cards.filter(isLimit)));
    if (topic.codeTasks && window.CodePractice) add('lesson-build', 'Explain and build', 'Explain and build', CodePractice.render(mod, topic, { tex, fold }));
    if (topic.mathGrammar?.length) {
      add('lesson-grammar', 'Reading the symbols', 'Reading the symbols', `<div class="ref-folds">${topic.mathGrammar.map(item => fold(tex(item.question), authored(item.answer))).join('')}</div>`);
    }
    if (topic.background) add('lesson-background', 'Background', topic.background.title || 'Background', renderBackground(topic));
    if (topic.graphExplorer?.length) {
      add('lesson-graph', 'Draw a graph', 'Draw your own graph', renderGraphExplorer(topic.graphExplorer, topic.title, {
        ...(mod.id === 'trigonometry' ? { piLabels: true, bounds: { left: -2 * Math.PI, right: 2 * Math.PI, bottom: -3, top: 3 } } : {}), ...topic.graphOptions
      }));
    }
    add('lesson-glossary', 'Glossary', 'Words used here', renderTopicTerms(mod, topic));
    add('lesson-foundations', 'Connections', 'Connections', renderConnections(mod, topic));
    add('lesson-practice', 'Practice', 'Put it to use', renderPracticeLink(mod, topic), 'ref-next');
    return list;
  }

  /* Authored definitions first. A lesson's definition card adds the conditions under which the statement holds. */
  function definitionRows(mod, topic) {
    const spec = window.LessonLibrary && typeof LessonLibrary.get === 'function' ? LessonLibrary.get(mod.id, topic.id) : null;
    const stated = (spec?.cards || []).filter(card => card.type === 'define' && card.hypotheses?.length);
    const words = text => String(text || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z ]/g, ' ').trim().replace(/\s+/g, ' ');
    const used = new Set();
    const rows = (topic.formalDefinitions || []).map(item => {
      const match = stated.find(card => !used.has(card) && [words(card.term), words(card.title)].includes(words(item.term)));
      if (match) used.add(match);
      return { term: item.term, symbol: item.symbol, body: item.definition, holds: match?.hypotheses };
    });
    stated.filter(card => !used.has(card)).forEach(card => rows.push({ term: card.term || card.title, symbol: card.symbol, body: card.statement, holds: card.hypotheses }));
    return rows.map(({ term, symbol, body, holds }) => `<div class="ref-def"><dt>${tex(term)}</dt>
      <dd>${symbol ? `<div class="ref-symbol">${tex(symbol)}</div>` : ''}<div class="ref-text">${tex(body)}</div>
      ${holds ? `<p class="ref-holds">Holds when</p><ul class="ref-ticks">${holds.map(line => `<li>${icon('check', 'icon-sm')}<span>${tex(line)}</span></li>`).join('')}</ul>` : ''}</dd></div>`).join('');
  }

  function renderChecks(topic, cards) {
    const habits = topic.verificationHabits || [];
    const claims = topic.counterexamples || [];
    return `${habits.length ? `<ul class="ref-ticks ref-habits">${habits.map(item => `<li>${icon('check', 'icon-sm')}<div><strong>${tex(item.check)}</strong><span>${tex(item.detail)}</span></div></li>`).join('')}</ul>` : ''}
      ${claims.length ? `<h3>Claims that fail</h3><div class="ref-claims">${claims.map(item => `<div class="ref-claim"><p class="ref-claim-text"><span class="ref-tag">Claim</span>${tex(item.claim)}</p>
        <p><span class="ref-tag">Where it breaks</span>${tex(item.breaks)}</p><p><span class="ref-tag">Keep in mind</span>${tex(item.lesson)}</p></div>`).join('')}</div>` : ''}
      ${cards.map(card => `<h3>${guideTitle(card.title)}</h3>${authored(card.content)}`).join('')}`;
  }
  const guideTitle = title => ({ 'When This Method Fails': 'When the method fails', 'Common Error Check': 'A common error', 'Contrasting / Limiting Case': 'A case to compare', 'Contrasting/Limiting Case': 'A case to compare',
    'Contrasting Case': 'A case to compare', 'Core Task': 'The task', Method: 'The steps', 'Worked Example': 'One example, start to finish', 'Application and Adaptation': 'Apply and adapt', 'Core Argument': 'The argument',
    'Check for Understanding': 'Check your understanding', 'Worked Transfer Chain': 'The idea in a new setting', 'Worked Chain': 'The argument, step by step', 'Purpose and Full Work': 'Purpose and full work',
    'Historical and Practical Context': 'Where it came from', 'Readiness Check': 'Are you ready to move on?', 'Study Focus': 'What to focus on' }[title] || tex(title));

  /* The words of this course that this topic uses, with a way to the rest. */
  function renderTopicTerms(mod, topic) {
    if (!window.MathGlossary || typeof MathGlossary.getForModule !== 'function') return '';
    const entries = MathGlossary.getForModule(mod.id);
    if (!entries.length) return '';
    const plain = value => String((value && typeof value === 'object' ? value.html || JSON.stringify(value) : value) || '').replace(/<[^>]*>/g, ' ').toLowerCase();
    const main = [topic.title, topic.description, ...(topic.formalDefinitions || []).map(item => item.term)].map(plain).join(' ');
    const rest = [topic.definition, topic.concept, topic.whyExists, topic.formalDefinitions].map(plain).join(' ');
    const score = entry => [entry.term, ...(entry.aliases || []), ...(entry.find || [])].reduce((best, word) => Math.max(best, main.includes(word.toLowerCase()) ? 2 : rest.includes(word.toLowerCase()) ? 1 : 0), 0);
    const chosen = entries.map(entry => [score(entry), entry]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, entry]) => entry);
    return `${chosen.length ? `<dl class="ref-terms">${chosen.map(entry => `<div><dt>${escHtml(entry.term)}</dt><dd>${tex(entry.plain)}</dd></div>`).join('')}</dl>` : ''}
      <p><a class="link" href="#/glossary/${mod.id}">Open the glossary for ${mod.title}</a></p>`;
  }

  function renderConnections(mod, topic) {
    const linked = renderLearningConnections(mod.id, topic.id);
    const seen = window.MathLearningPaths && linked ? MathLearningPaths.connections(modules, mod.id, topic.id).map(item => `${item.moduleId}/${item.topicId}`) : [];
    const refs = (topic.foundationRefs || []).filter(ref => !seen.includes(`${ref.moduleId}/${ref.topicId}`));
    const foundations = refs.length ? renderFoundationRefs(refs) : '';
    return `${foundations ? `<h3>Lessons this topic uses</h3>${foundations}` : ''}${linked}`;
  }

  function practiceCount(topic) {
    return PRACTICE_FIELDS.reduce((sum, field) => sum + (topic[field]?.length || 0), 0);
  }

  function renderPracticeLink(mod, topic) {
    const count = practiceCount(topic);
    return `<p class="ref-text">${count ? `${plural(count, 'problem')} ${count === 1 ? 'uses' : 'use'} this topic. They open one at a time, and you can stop after any of them.` : 'This topic has no practice set yet. Make up one small example and solve it.'}</p>
      ${count ? `<a class="btn btn-primary btn-lg" href="#/practice/${mod.id}/${topic.id}">Practice this topic</a>` : ''}
      ${renderTopicReview(topic, mod)}`;
  }

  function referenceFooter(mod, topic) {
    const completed = isTopicComplete(mod.id, topic.id);
    const adj = getAdjacentTopics();
    const call = hasRunner() ? 'openReference' : 'navigateTo';
    const engagement = window.EngagementEngine;
    const question = engagement && typeof engagement.getCliffhanger === 'function' ? engagement.getCliffhanger(modules, window.MathLearningPaths, mod.id, topic.id) : null;
    const step = (item, side, label) => (item ? `<button type="button" class="ref-step" data-side="${side}" onclick="MathEngine.${call}('${item.moduleId}','${item.topicId}')">${icon('chevron')}<span><span>${label}</span><strong>${item.topicTitle}</strong></span></button>` : '<span></span>');
    return `<div class="ref-end">
        <button type="button" class="btn mark-complete-btn${completed ? ' completed' : ''}"${completed ? ' disabled' : ''} onclick="MathEngine.markTopicComplete('${mod.id}','${topic.id}')">${icon('check')}<span>${completed ? 'Completed' : 'Mark as complete'}</span></button>
        ${question?.question ? `<p class="ref-question cliffhanger-question"><span class="ref-tag">A question to carry forward</span>${escHtml(question.question)}</p>` : ''}
        <nav class="ref-steps-nav" aria-label="Neighboring topics">${step(adj.prev, 'prev', 'Previous topic')}${step(adj.next, 'next', 'Next topic')}</nav>
      </div>`;
  }

  /* ---- Reference: figures ----
     The figures of the authored lesson come first, then widgets tagged with this topic. Three at most, and one 3D lab at most. */
  function referenceFigures(mod, topic) {
    const W = window.MathWidgets;
    if (!W || typeof W.get !== 'function' || typeof W.mount !== 'function') return [];
    const spec = window.LessonLibrary && typeof LessonLibrary.get === 'function' ? LessonLibrary.get(mod.id, topic.id) : null;
    const authoredFigures = (spec?.cards || []).map(card => card.figure).filter(figure => figure?.widget);
    const isLab = id => id.startsWith('lab.');
    const chosen = [];
    const add = id => {
      if (chosen.length === 3 || !W.get(id) || chosen.some(item => item.widget === id || (isLab(id) && isLab(item.widget)))) return;
      const own = authoredFigures.filter(figure => figure.widget === id);
      /* A program belongs to its lesson, so the default program of the widget would say nothing here. */
      const source = own.find(figure => !figure.locked && !(figure.controls && !figure.controls.length)) || (W.get(id).kind === 'code' && own[0]) || {};
      chosen.push({ widget: id, params: source.params, caption: source.caption });
    };
    authoredFigures.forEach(figure => add(figure.widget));
    if (typeof W.list === 'function') W.list({ tag: `${mod.id}::${topic.id}` }).forEach(widget => add(widget.id));
    return chosen;
  }

  /* Topics whose first static drawing shows what a figure above it now shows in motion. */
  const REDRAWN = new Set(['foundations/number-systems', 'beginning-algebra/linear-equations-one-var', 'beginning-algebra/systems-linear', 'geometry/triangles', 'geometry/area-volume', 'geometry/coordinate-geometry',
    'algebra-advanced/quadratic-equations', 'algebra-advanced/exponents-logarithms', 'precalculus/functions-domain-range', 'precalculus/graph-transformations', 'precalculus/poly-rational-graphs', 'trigonometry/unit-circle',
    'trigonometry/law-sines-cosines', 'calculus-1/derivatives', 'calculus-2/integration-fundamentals', 'calculus2/sequences', 'calculus2/series-convergence', 'calculus-3/vectors', 'calculus3/partial-derivatives', 'calculus3/multiple-integrals']);

  function placeFigures(content, mod, topic, view) {
    const slots = Array.from(content.querySelectorAll?.('.ref-slot') || []);
    if (!slots.length) return;
    const figures = referenceFigures(mod, topic);
    if (!figures.length) { placeOlderModels(slots, topic, mod); return; }
    figures.forEach((figure, i) => {
      const slot = slots[Math.min(i, slots.length - 1)];
      slot.insertAdjacentHTML('beforeend', `<figure class="ref-figure"${i ? '' : ' id="lesson-model"'}><div class="ref-stage"></div>
        <figcaption><strong>${tex(MathWidgets.get(figure.widget).title)}</strong>${figure.caption ? ` ${tex(figure.caption)}` : ''}</figcaption></figure>`);
      const host = slot.lastElementChild;
      const mount = () => {
        if (refView !== view || !host.isConnected) return;
        const options = figure.params ? { params: figure.params } : {};
        try { MathWidgets.mount(host.querySelector('.ref-stage'), figure.widget, options); host.dataset.ready = 'true'; } catch (error) { host.remove(); }
      };
      if (typeof IntersectionObserver !== 'function') { mount(); return; }
      const watcher = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        watcher.disconnect();
        mount();
      }, { rootMargin: '300px 0px' });
      watcher.observe(host);
      view.watchers.push(watcher);
    });
    if (REDRAWN.has(`${mod.id}/${topic.id}`)) {
      const old = content.querySelector('#lesson-concept .math-diagram');
      if (old?.nextElementSibling?.classList.contains('math-diagram-label')) old.nextElementSibling.remove();
      old?.remove();
    }
  }

  /* A topic without a figure of its own keeps its earlier drawing on canvas or its slider model. */
  function placeOlderModels(slots, topic, mod) {
    const drawings = topic.visualizations || [];
    slots[0].innerHTML = drawings.map((viz, i) => `<div class="viz-container" id="viz-${topic.id}-${i}"></div>${viz.controls ? `<div class="viz-controls" id="viz-controls-${topic.id}-${i}">${viz.controls}</div>` : ''}`).join('');
    slots[1].innerHTML = renderIntuitionLab(topic, mod);
    initializeIntuitionLabs();
    const revision = viewRevision;
    setTimeout(() => {
      if (revision === viewRevision) drawings.forEach((viz, i) => { if (viz.render) viz.render(`viz-${topic.id}-${i}`); });
    }, 100);
  }

  /* ---- Reference: behavior after the markup is on the page ---- */
  let refView = null;

  function leaveReference() {
    refView?.watchers.forEach(watcher => watcher.disconnect());
    refView = null;
  }

  /* Authored "why" boxes become native disclosures, and wide tables and drawings get a scroll region. */
  function settleReference(content, mod, topic) {
    if (typeof content.querySelectorAll !== 'function') return;
    content.querySelectorAll('.why-box').forEach(box => {
      const head = box.querySelector('.why-box-header');
      const body = box.querySelector('.why-box-body');
      if (!head || !body) return;
      box.outerHTML = fold(head.innerHTML, body.innerHTML, false, 'ref-why');
    });
    content.querySelectorAll('.ref-body table').forEach(table => {
      const frame = document.createElement('div');
      frame.className = 'ref-scroll';
      table.replaceWith(frame);
      frame.append(table);
    });
    renderAllMath();
    const body = content.querySelector('.ref-body');
    if (!body) return;
    frameWideMath(body);
    body.addEventListener('toggle', event => { if (event.target.open) frameWideMath(event.target); }, true);
  }

  /* A formula breaks at its operators. One unbreakable piece that is wider than the line scrolls on its own. */
  function frameWideMath(root) {
    const wide = Array.from(root.querySelectorAll('.katex .katex-base, .katex .base')).filter(base => {
      const line = base.closest('p, li, dd, td, h3, h4, .ref-text, .ref-statement, .ref-symbol');
      return line && base.offsetWidth && base.getBoundingClientRect().right > line.getBoundingClientRect().right + 1 && !base.closest('.katex-display');
    });
    wide.forEach(base => base.closest('.katex').classList.add('is-wide'));
  }

  /* Marks the section in view, in the rail and in the compact control. */
  function followContents(content, view) {
    if (typeof IntersectionObserver !== 'function' || typeof content.querySelectorAll !== 'function') return;
    const now = content.querySelector('#ref-toc-now');
    const visible = new Set();
    const watcher = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) visible.add(entry.target.id); else visible.delete(entry.target.id); });
      const current = view.sections.find(id => visible.has(id));
      if (!current) return;
      content.querySelectorAll('.ref-toc-list button').forEach(button => {
        if (button.dataset.target === current) { button.setAttribute('aria-current', 'true'); if (now) now.textContent = button.textContent; } else button.removeAttribute('aria-current');
      });
    }, { rootMargin: '-22% 0px -70% 0px' });
    content.querySelectorAll('.ref-section').forEach(section => watcher.observe(section));
    view.watchers.push(watcher);
  }

  /* The open list needs the height of the screen, so its bar first moves up under the header. */
  function toggleContents(button, open = button.getAttribute('aria-expanded') !== 'true') {
    button.setAttribute('aria-expanded', String(open));
    if (!open) return;
    const nav = button.parentElement;
    nav.scrollIntoView({ block: 'start' });
    const leave = event => {
      if (event.type === 'keydown' ? event.key !== 'Escape' : nav.contains(event.target)) return;
      if (event.type === 'keydown') button.focus();
      button.setAttribute('aria-expanded', 'false');
      document.removeEventListener('keydown', leave);
      document.removeEventListener('pointerdown', leave);
    };
    document.addEventListener('keydown', leave);
    document.addEventListener('pointerdown', leave);
  }

  /* ---- Mode Switcher ---- */
  function switchMode(mode, moduleId, topicId, options = {}) {
    const { mod, topic } = findTopic(moduleId, topicId);
    if (!topic) return;
    const section = mode === 'learn' && options && typeof options.section === 'string' && options.section.trim() ? options.section.trim() : '';
    const [segment, label] = { practice: ['practice', 'Practice'], challenge: ['challenge', 'Challenge'], flashcards: ['cards', 'Flash Cards'] }[mode] || ['reference', ''];
    currentMode = mode;
    const path = section ? `/${segment}/${moduleId}/${topicId}/${encodeURIComponent(section)}` : `/${segment}/${moduleId}/${topicId}`;
    enterView({
      path,
      title: label ? `${topic.title}: ${label}` : topic.title,
      crumbs: [{ label: mod.title, path: `/course/${moduleId}` }],
      moduleId,
      topicId
    });
    if (mode === 'learn') {
      renderTopic(moduleId, topicId);
      if (section) setTimeout(() => { if (currentPath === path) scrollToLessonSection(section); }, 60);
    } else if (mode === 'flashcards') {
      renderFlashCards(moduleId, topicId);
    } else if (mode === 'practice') {
      renderPracticeMode(moduleId, topicId);
    } else if (mode === 'challenge') {
      renderChallengeMode(moduleId, topicId);
    }

    // Update active button. Normalize spaces so 'flashcards' matches the
    // 'Flash Cards' label (otherwise that tab shows no active state).
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.mode-btn').forEach(btn => {
      if (btn.textContent.toLowerCase().replace(/\s+/g, '').includes(mode)) btn.classList.add('active');
    });
  }

  function scrollToLessonSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const toggle = document.querySelector?.('.ref-toc-toggle');
    if (toggle) toggleContents(toggle, false);
    section.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    section.querySelector?.('h2, h3')?.focus({ preventScroll: true });
  }

  function getIntuitionLabType(topic, mod) {
    /* Topic data can pin an exact lab type (or disable the lab with
       intuitionLab: false) instead of relying on keyword matching. */
    if (topic.intuitionLab === false) return null;
    if (topic.intuitionLab && topic.intuitionLab.type) return topic.intuitionLab.type;
    const id = `${mod.id} ${topic.id} ${topic.title}`.toLowerCase();
    if (id.includes('probability') || id.includes('random') || id.includes('counting')) return 'probability';
    if (id.includes('trig') || id.includes('circle') || id.includes('radian')) return 'unit-circle';
    if (id.includes('derivative') || id.includes('limit') || id.includes('tangent')) return 'derivative';
    if (id.includes('integral') || id.includes('area') || id.includes('volume') || id.includes('series')) return 'area';
    if (id.includes('function') || id.includes('graph') || id.includes('quadratic') || id.includes('polynomial') || id.includes('exponential') || id.includes('logarithm')) return 'function-transform';
    if (id.includes('equation') || id.includes('inequalit') || id.includes('system') || id.includes('algebra') || id.includes('expression')) return 'balance';
    if (id.includes('geometry') || id.includes('triangle') || id.includes('angle') || id.includes('line') || id.includes('vector')) return 'geometry';
    if (id.includes('set') || id.includes('logic') || id.includes('proof')) return 'logic-set';
    return null;
  }

  function getIntuitionLabCopy(type) {
    const copy = {
      'function-transform': {
        title: 'Move the Graph and Watch the Rule Change',
        prompt: 'Adjust the control. The blue curve is the base graph. The green curve shows how a parameter changes shape or position.',
        label: 'Transformation amount'
      },
      'unit-circle': {
        title: 'Read Sine and Cosine as Coordinates',
        prompt: 'Move the angle around the circle. Cosine is horizontal position. Sine is vertical position.',
        label: 'Angle'
      },
      derivative: {
        title: 'Shrink the Secant Toward the Tangent',
        prompt: 'Reduce the horizontal gap. The secant line approaches the tangent line, which is the derivative at the point.',
        label: 'Gap size'
      },
      area: {
        title: 'Approximate Accumulation with Thin Pieces',
        prompt: 'Increase the number of pieces. The rectangular estimate approaches the curved area.',
        label: 'Pieces'
      },
      probability: {
        title: 'Connect Probability to Long-Run Frequency',
        prompt: 'Change the chance of success. The expected count moves with the probability.',
        label: 'Success probability'
      },
      balance: {
        title: 'Keep Both Sides Balanced',
        prompt: 'Change the candidate value. The equation is solved when both sides give the same number.',
        label: 'Candidate value'
      },
      geometry: {
        title: 'Measure the Shape, Then State the Rule',
        prompt: 'Change one measurement. The diagram updates while the invariant remains visible.',
        label: 'Measurement'
      },
      'logic-set': {
        title: 'Track Membership and Overlap',
        prompt: 'Change the overlap. The shaded count shows why set and logic rules depend on precise categories.',
        label: 'Overlap'
      }
    };
    return copy[type] || null;
  }

  function renderIntuitionLab(topic, mod) {
    const type = getIntuitionLabType(topic, mod);
    let copy = getIntuitionLabCopy(type);
    if (!copy) return '';
    /* Per-topic title/prompt/label overrides from topic.intuitionLab */
    if (topic.intuitionLab && typeof topic.intuitionLab === 'object') {
      copy = { ...copy, ...topic.intuitionLab };
    }
    const labId = `lab-${topic.id}`.replace(/[^a-zA-Z0-9_-]/g, '-');
    const sliderConfig = getLabSliderConfig(type);
    const midValue = Number(((sliderConfig.min + sliderConfig.max) / 2).toFixed(2));

    return `
      <div class="intuition-lab-section" id="lesson-model" data-lab-id="${labId}" data-lab-type="${type}">
        <h3>${copy.title}</h3>
        <div class="ref-text"><p>${tex(copy.prompt)}</p></div>
        <div class="intuition-lab">
          <div class="intuition-lab-visual" id="${labId}-visual" aria-live="polite"></div>
          <div class="intuition-lab-controls">
            <label class="intuition-slider-label" for="${labId}-slider">
              <span class="intuition-control-head">
                <span>${copy.label}</span>
                <output class="intuition-lab-value" id="${labId}-value" for="${labId}-slider">${formatLabValue(type, sliderConfig.value)}</output>
              </span>
              <span class="intuition-number-bar">
                <input id="${labId}-slider" type="range" min="${sliderConfig.min}" max="${sliderConfig.max}" step="${sliderConfig.step}" value="${sliderConfig.value}"
                  oninput="MathEngine.updateIntuitionLab('${labId}', '${type}', Number(this.value))">
                <span class="intuition-number-scale" aria-hidden="true">
                  <span>${formatLabBound(type, sliderConfig.min)}</span>
                  <span>${formatLabBound(type, midValue)}</span>
                  <span>${formatLabBound(type, sliderConfig.max)}</span>
                </span>
              </span>
            </label>
            <div class="intuition-lab-readout" id="${labId}-readout"></div>
          </div>
        </div>
      </div>
    `;
  }

  function getLabSliderConfig(type) {
    const configs = {
      'function-transform': { min: -4, max: 4, step: 1, value: 1 },
      'unit-circle': { min: 0, max: 360, step: 5, value: 45 },
      derivative: { min: 0.2, max: 3, step: 0.1, value: 2 },
      area: { min: 4, max: 32, step: 1, value: 8 },
      probability: { min: 0.1, max: 0.9, step: 0.05, value: 0.5 },
      balance: { min: -2, max: 8, step: 0.5, value: 2 },
      geometry: { min: 25, max: 115, step: 5, value: 60 },
      'logic-set': { min: 0, max: 6, step: 1, value: 3 }
    };
    return configs[type] || { min: 0, max: 10, step: 1, value: 5 };
  }

  function formatLabValue(type, value) {
    if (type === 'unit-circle' || type === 'geometry') return `${Math.round(value)} deg`;
    if (type === 'probability') return value.toFixed(2);
    if (type === 'derivative') return `h = ${value.toFixed(1)}`;
    if (type === 'area') return `${Math.round(value)} pieces`;
    if (type === 'balance') return `x = ${value.toFixed(1)}`;
    if (type === 'logic-set') return `${Math.round(value)} shared`;
    return value > 0 ? `+${value}` : String(value);
  }

  function formatLabBound(type, value) {
    if (type === 'unit-circle' || type === 'geometry') return `${Math.round(value)} deg`;
    if (type === 'probability') return value.toFixed(1);
    if (type === 'derivative') return value.toFixed(1);
    if (type === 'area' || type === 'logic-set') return String(Math.round(value));
    return String(value);
  }

  function initializeIntuitionLabs() {
    document.querySelectorAll('.intuition-lab-section').forEach(section => {
      const labId = section.dataset.labId;
      const type = section.dataset.labType;
      const slider = document.getElementById(`${labId}-slider`);
      if (labId && type && slider) updateIntuitionLab(labId, type, Number(slider.value));
    });
  }

  function updateIntuitionLab(labId, type, value) {
    const visual = document.getElementById(`${labId}-visual`);
    const readout = document.getElementById(`${labId}-readout`);
    if (!visual || !readout) return;
    const slider = document.getElementById(`${labId}-slider`);
    const valueOutput = document.getElementById(`${labId}-value`);

    const renderers = {
      'function-transform': renderFunctionTransformLab,
      'unit-circle': renderUnitCircleLab,
      derivative: renderDerivativeLab,
      area: renderAreaLab,
      probability: renderProbabilityLab,
      balance: renderBalanceLab,
      geometry: renderGeometryLab,
      'logic-set': renderLogicSetLab
    };
    const sliderConfig = getLabSliderConfig(type);
    if (!Number.isFinite(value)) return;
    value = Math.max(sliderConfig.min, Math.min(sliderConfig.max, value));
    const result = renderers[type] ? renderers[type](value) : null;
    if (!result) return;
    const progress = ((value - sliderConfig.min) / (sliderConfig.max - sliderConfig.min)) * 100;
    if (slider) slider.style.setProperty('--range-progress', `${Math.max(0, Math.min(100, progress))}%`);
    if (valueOutput) valueOutput.textContent = formatLabValue(type, value);
    visual.innerHTML = inkOf(result.svg);
    readout.innerHTML = tex(result.readout);
  }

  function plotPath(fn, xMin, xMax, yMin, yMax, width, height, pad) {
    let d = '';
    let started = false;
    for (let i = 0; i <= 120; i++) {
      const x = xMin + (i / 120) * (xMax - xMin);
      const y = fn(x);
      if (!Number.isFinite(y) || y < yMin || y > yMax) {
        started = false;
        continue;
      }
      const sx = pad + ((x - xMin) / (xMax - xMin)) * (width - 2 * pad);
      const sy = pad + ((yMax - y) / (yMax - yMin)) * (height - 2 * pad);
      d += `${started ? 'L' : 'M'} ${sx.toFixed(1)} ${sy.toFixed(1)} `;
      started = true;
    }
    return d.trim();
  }

  function renderFunctionTransformLab(value) {
    const width = 620;
    const height = 320;
    const pad = 42;
    const base = plotPath(x => 0.35 * x * x - 1.2, -5, 5, -4, 7, width, height, pad);
    const moved = plotPath(x => 0.35 * (x - value) * (x - value) - 1.2 + value * 0.35, -5, 5, -4, 7, width, height, pad);
    const xAxis = pad + (7 / 11) * (height - 2 * pad);
    const yAxis = pad + ((0 + 5) / 10) * (width - 2 * pad);
    return {
      svg: `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Function transformation graph">
        <rect width="${width}" height="${height}" rx="8" fill="#111827"/>
        <line x1="${pad}" y1="${xAxis}" x2="${width - pad}" y2="${xAxis}" stroke="#64748b"/>
        <line x1="${yAxis}" y1="${pad}" x2="${yAxis}" y2="${height - pad}" stroke="#64748b"/>
        <path d="${base}" fill="none" stroke="#3b82f6" stroke-width="3"/>
        <path d="${moved}" fill="none" stroke="#10b981" stroke-width="3"/>
        <text x="48" y="30" fill="#cbd5e1" font-size="13">Base: f(x)</text>
        <text x="190" y="30" fill="#cbd5e1" font-size="13">Changed: f(x ${value < 0 ? '+' : '-'} ${Math.abs(value)}) ${value >= 0 ? '+' : '-'} ${Math.abs(value * 0.35).toFixed(2)}</text>
        <text x="48" y="286" fill="#94a3b8" font-size="12">Inside input changes move the graph horizontally.</text>
        <text x="48" y="304" fill="#94a3b8" font-size="12">Outside output changes move it vertically.</text>
      </svg>`,
      readout: `Parameter value: <strong>${value}</strong>. The green graph shifts because the input and output rules changed.`
    };
  }

  function renderUnitCircleLab(value) {
    const angle = value * Math.PI / 180;
    const cx = 160, cy = 160, r = 105;
    const px = cx + r * Math.cos(angle);
    const py = cy - r * Math.sin(angle);
    const sin = Math.sin(angle).toFixed(2);
    const cos = Math.cos(angle).toFixed(2);
    return {
      svg: `<svg viewBox="0 0 520 320" role="img" aria-label="Unit circle with moving angle">
        <rect width="520" height="320" rx="8" fill="#111827"/>
        <line x1="40" y1="${cy}" x2="280" y2="${cy}" stroke="#64748b"/>
        <line x1="${cx}" y1="40" x2="${cx}" y2="280" stroke="#64748b"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
        <line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#10b981" stroke-width="3"/>
        <line x1="${px}" y1="${py}" x2="${px}" y2="${cy}" stroke="#ef4444" stroke-dasharray="5 5"/>
        <line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" stroke="#f59e0b" stroke-dasharray="5 5"/>
        <circle cx="${px}" cy="${py}" r="6" fill="#10b981"/>
        <text x="320" y="88" fill="#e2e8f0" font-size="15">Angle: ${value} degrees</text>
        <text x="320" y="126" fill="#f59e0b" font-size="15">cos(theta) = ${cos}</text>
        <text x="320" y="164" fill="#ef4444" font-size="15">sin(theta) = ${sin}</text>
        <text x="305" y="216" fill="#94a3b8" font-size="12">Point: (cos theta, sin theta)</text>
      </svg>`,
      readout: `$\\theta = ${value}^\\circ$. The point is approximately $(${cos}, ${sin})$.`
    };
  }

  function renderDerivativeLab(value) {
    const width = 620;
    const height = 320;
    const pad = 42;
    const f = x => 0.5 * x * x;
    const path = plotPath(f, -3, 4, -1, 8, width, height, pad);
    const toX = x => pad + ((x + 3) / 7) * (width - 2 * pad);
    const toY = y => pad + ((8 - y) / 9) * (height - 2 * pad);
    const a = 1;
    const b = a + value;
    const slope = (f(b) - f(a)) / (b - a);
    const secant = plotPath(x => f(a) + slope * (x - a), -3, 4, -1, 8, width, height, pad);
    const tangent = plotPath(x => f(a) + a * (x - a), -3, 4, -1, 8, width, height, pad);
    return {
      svg: `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Secant line approaching tangent line">
        <rect width="${width}" height="${height}" rx="8" fill="#111827"/>
        <line x1="${pad}" y1="${toY(0)}" x2="${width - pad}" y2="${toY(0)}" stroke="#64748b"/>
        <line x1="${toX(0)}" y1="${pad}" x2="${toX(0)}" y2="${height - pad}" stroke="#64748b"/>
        <path d="${path}" fill="none" stroke="#3b82f6" stroke-width="3"/>
        <path d="${tangent}" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4"/>
        <path d="${secant}" fill="none" stroke="#10b981" stroke-width="2.5"/>
        <circle cx="${toX(a)}" cy="${toY(f(a))}" r="5" fill="#f59e0b"/>
        <circle cx="${toX(b)}" cy="${toY(f(b))}" r="5" fill="#10b981"/>
        <text x="48" y="30" fill="#cbd5e1" font-size="13">f(x) = x^2 / 2; dashed: tangent at x = 1</text>
        <text x="48" y="292" fill="#94a3b8" font-size="12">As the gap shrinks, the average rate of change becomes instantaneous rate of change.</text>
      </svg>`,
      readout: `Gap $h = ${value.toFixed(1)}$. Secant slope $= 1 + h/2 = ${slope.toFixed(2)}$. Tangent slope $= f'(1) = 1$.`
    };
  }

  function renderAreaLab(value) {
    const n = Math.round(value);
    const width = 620;
    const height = 320;
    const pad = 42;
    const f = x => 0.25 + 0.7 * x * x;
    const toX = x => pad + (x / 3) * (width - 2 * pad);
    const toY = y => pad + ((7 - y) / 7) * (height - 2 * pad);
    const path = plotPath(f, 0, 3, 0, 7, width, height, pad);
    let rects = '';
    let estimate = 0;
    const dx = 3 / n;
    for (let i = 0; i < n; i++) {
      const x = i * dx;
      const h = f(x + dx);
      estimate += h * dx;
      rects += `<rect x="${toX(x)}" y="${toY(h)}" width="${Math.max(1, toX(x + dx) - toX(x) - 1)}" height="${toY(0) - toY(h)}" fill="rgba(16,185,129,0.28)" stroke="#10b981" stroke-width="0.5"/>`;
    }
    return {
      svg: `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Area approximation using rectangles">
        <rect width="${width}" height="${height}" rx="8" fill="#111827"/>
        <line x1="${pad}" y1="${toY(0)}" x2="${width - pad}" y2="${toY(0)}" stroke="#64748b"/>
        <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${height - pad}" stroke="#64748b"/>
        ${rects}
        <path d="${path}" fill="none" stroke="#3b82f6" stroke-width="3"/>
        <text x="48" y="30" fill="#cbd5e1" font-size="13">Accumulation</text>
        <text x="48" y="296" fill="#94a3b8" font-size="12">More pieces improve the estimate.</text>
        <text x="48" y="313" fill="#94a3b8" font-size="12">Each rectangle covers less changing height.</text>
      </svg>`,
      readout: `${n} pieces. Estimated area $\\approx ${estimate.toFixed(2)}$.`
    };
  }

  function renderProbabilityLab(value) {
    const p = value;
    const expected = 10 * p;
    let bars = '';
    for (let i = 0; i < 10; i++) {
      const x = 55 + i * 42;
      bars += `<rect x="${x}" y="100" width="28" height="92" rx="4" fill="#334155"/>
        <rect x="${x}" y="${192 - 92 * p}" width="28" height="${92 * p}" fill="#10b981"/>`;
    }
    return {
      svg: `<svg viewBox="0 0 520 260" role="img" aria-label="Probability expected count model">
        <rect width="520" height="260" rx="8" fill="#111827"/>
        <line x1="40" y1="192" x2="480" y2="192" stroke="#64748b"/>
        ${bars}
        <text x="50" y="42" fill="#e2e8f0" font-size="14">Ten trials with the same success probability</text>
        <text x="50" y="66" fill="#94a3b8" font-size="12">Each green fraction is p, not an observed result.</text>
        <text x="50" y="230" fill="#10b981" font-size="13">E[X] = 10 * ${p.toFixed(2)} = ${expected.toFixed(1)}</text>
      </svg>`,
      readout: `Success probability $p = ${p.toFixed(2)}$. Expected successes in 10 trials: ${expected.toFixed(1)}. A realized count is an integer; the expected count can be fractional.`
    };
  }

  function renderBalanceLab(value) {
    const x = value;
    const left = 2 * x + 3;
    const right = 11;
    const diff = left - right;
    const tilt = Math.max(-12, Math.min(12, diff * 2));
    return {
      svg: `<svg viewBox="0 0 560 280" role="img" aria-label="Equation balance model">
        <rect width="560" height="280" rx="8" fill="#111827"/>
        <line x1="280" y1="70" x2="280" y2="220" stroke="#94a3b8" stroke-width="5"/>
        <line x1="120" y1="${145 + tilt}" x2="440" y2="${145 - tilt}" stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>
        <rect x="72" y="${158 + tilt}" width="120" height="44" rx="6" fill="#1e293b" stroke="#10b981"/>
        <rect x="368" y="${158 - tilt}" width="120" height="44" rx="6" fill="#1e293b" stroke="#f59e0b"/>
        <text x="132" y="${185 + tilt}" fill="#e2e8f0" font-size="16" text-anchor="middle">2x + 3 = ${left.toFixed(1)}</text>
        <text x="428" y="${185 - tilt}" fill="#e2e8f0" font-size="16" text-anchor="middle">11</text>
        <text x="42" y="36" fill="#94a3b8" font-size="13">Both sides balance</text>
        <text x="42" y="54" fill="#94a3b8" font-size="13">when the values match.</text>
      </svg>`,
      readout: `Candidate $x = ${x.toFixed(1)}$. Left side $= ${left.toFixed(1)}$, right side $= 11$. Difference $= ${diff.toFixed(1)}$.`
    };
  }

  function renderGeometryLab(value) {
    const a = value;
    const b = 50;
    const c = 180 - a - b;
    // Intersect rays with the stated base angles, then fit with one scale.
    const ar = a * Math.PI / 180;
    const br = b * Math.PI / 180;
    const side = Math.sin(br) / Math.sin(ar + br);
    const apexX = side * Math.cos(ar);
    const apexY = side * Math.sin(ar);
    const minX = Math.min(0, apexX);
    const maxX = Math.max(1, apexX);
    const scale = Math.min(440 / (maxX - minX), 190 / apexY);
    const offset = (560 - (maxX - minX) * scale) / 2;
    const ax = offset - minX * scale;
    const bx = ax + scale;
    const cx = ax + apexX * scale;
    const cy = 250 - apexY * scale;
    const arc = (x, y, p, q) => {
      const first = Math.atan2(p[1] - y, p[0] - x);
      const second = Math.atan2(q[1] - y, q[0] - x);
      const sweep = Math.sin(second - first) > 0 ? 1 : 0;
      return `M ${x + 23 * Math.cos(first)} ${y + 23 * Math.sin(first)} A 23 23 0 0 ${sweep} ${x + 23 * Math.cos(second)} ${y + 23 * Math.sin(second)}`;
    };
    return {
      svg: `<svg viewBox="0 0 560 310" role="img" aria-label="Triangle with interior angles ${a}, ${b}, and ${c} degrees, drawn to match the measurements">
        <rect width="560" height="310" rx="8" fill="#111827"/>
        <polygon points="${ax},250 ${bx},250 ${cx},${cy}" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" stroke-width="3"/>
        <path d="${arc(ax, 250, [bx, 250], [cx, cy])}" fill="none" stroke="#10b981" stroke-width="2"/>
        <path d="${arc(bx, 250, [cx, cy], [ax, 250])}" fill="none" stroke="#f59e0b" stroke-width="2"/>
        <path d="${arc(cx, cy, [ax, 250], [bx, 250])}" fill="none" stroke="#ef4444" stroke-width="2"/>
        <text x="${ax}" y="280" fill="#10b981" font-size="14" text-anchor="middle">${a} deg</text>
        <text x="${bx}" y="280" fill="#f59e0b" font-size="14" text-anchor="middle">${b} deg</text>
        <text x="${cx}" y="${cy - 18}" fill="#ef4444" font-size="14" text-anchor="middle">${c} deg</text>
      </svg>`,
      readout: `Angles: ${a} degrees, ${b} degrees, ${c} degrees. Sum $= 180^\\circ$.`
    };
  }

  function renderLogicSetLab(value) {
    const overlap = Math.round(value);
    const onlyA = 8 - overlap;
    const onlyB = 6 - overlap;
    const union = onlyA + onlyB + overlap;
    return {
      svg: `<svg viewBox="0 0 560 280" role="img" aria-label="Venn diagram overlap model">
        <rect width="560" height="280" rx="8" fill="#111827"/>
        <circle cx="235" cy="140" r="92" fill="rgba(59,130,246,0.22)" stroke="#3b82f6" stroke-width="3"/>
        <circle cx="325" cy="140" r="92" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="3"/>
        <text x="190" y="142" fill="#e2e8f0" font-size="16" text-anchor="middle">${onlyA}</text>
        <text x="280" y="142" fill="#e2e8f0" font-size="16" text-anchor="middle">${overlap}</text>
        <text x="370" y="142" fill="#e2e8f0" font-size="16" text-anchor="middle">${onlyB}</text>
        <text x="190" y="238" fill="#93c5fd" font-size="13" text-anchor="middle">A only</text>
        <text x="280" y="238" fill="#cbd5e1" font-size="13" text-anchor="middle">A and B</text>
        <text x="370" y="238" fill="#86efac" font-size="13" text-anchor="middle">B only</text>
      </svg>`,
      readout: `$|A| = 8$, $|B| = 6$. Union count $= ${onlyA} + ${overlap} + ${onlyB} = ${union}$. The overlap cannot exceed 6. The circles show membership regions; their areas do not represent counts.`
    };
  }

  function renderTopicReview(topic) {
    const count = practiceCount(topic);
    const checks = [
      'State the main definition without looking back.',
      'Explain why the central rule works.',
      topic.examples?.length ? 'Rework one example with the solution hidden.' : 'Create one small example and solve it.',
      count ? `Solve at least ${Math.min(3, count)} practice item${Math.min(3, count) === 1 ? '' : 's'}.` : 'Use the idea in a problem of your own.',
      'Name one common error and how to avoid it.'
    ];
    return `<div class="ref-review" id="lesson-review"><h3>Before you mark it complete</h3>
        <ul class="ref-list">${checks.map(check => `<li>${check}</li>`).join('')}</ul></div>`;
  }

  function renderBackground(topic) {
    const { background } = topic;
    const tabs = Array.isArray(background.tabs) ? background.tabs : [];
    if (!tabs.length) return authored(background.content);
    const current = backgroundTabState[topic.id] || 0;
    const name = (tab, i) => tab.title || tab.label || `Part ${i + 1}`;
    return `<div class="background-section" data-background-topic="${topic.id}">
      <div class="background-tab-list" role="group" aria-label="Parts of the background">
        ${tabs.map((tab, i) => `<button type="button" class="background-tab-btn${i === current ? ' active' : ''}" aria-pressed="${i === current}" onclick="MathEngine.switchBackgroundTab('${topic.id}', ${i})">${name(tab, i)}</button>`).join('')}
      </div>
      ${tabs.map((tab, i) => `<div class="background-tab-panel${i === current ? ' active' : ''}">${authored(tab.content)}</div>`).join('')}
    </div>`;
  }

  function getSelfStudyGuide(topic, mod) {
    const guides = window.MATH_SELF_STUDY_GUIDES || {};
    return topic.selfStudyGuide || guides[`${mod.id}:${topic.id}`] || guides[topic.id] || null;
  }

  function getUniversityWalkthrough(topic, mod) {
    const guides = window.MATH_UNIVERSITY_WALKTHROUGHS || {};
    return topic.universityWalkthrough || guides[`${mod.id}:${topic.id}`] || guides[topic.id] || null;
  }

  /* The argument is open. What extends it waits behind its title. */
  function renderUniversityWalkthrough(walkthrough) {
    const sections = Array.isArray(walkthrough.sections) ? walkthrough.sections : [];
    if (!sections.length) return '';
    const [main, ...rest] = sections;
    return `${walkthrough.title ? `<h3>${tex(walkthrough.title)}</h3>` : ''}
      ${walkthrough.intro ? `<div class="ref-text"><p>${tex(walkthrough.intro)}</p></div>` : ''}${authored(main.content)}
      ${rest.length ? `<div class="ref-folds">${rest.map(section => fold(guideTitle(section.title), authored(section.content))).join('')}</div>` : ''}`;
  }

  function renderSelfStudyGuide(guide) {
    return `${guide.intro ? `<div class="ref-text"><p>${tex(guide.intro)}</p></div>` : ''}
      ${guide.cards.map(card => `<h3>${guideTitle(card.title)}</h3>${authored(card.content)}`).join('')}`;
  }

  function switchBackgroundTab(topicId, index) {
    backgroundTabState[topicId] = index;
    const section = document.querySelector(`.background-section[data-background-topic="${topicId}"]`);
    if (!section) return;
    section.querySelectorAll('.background-tab-btn').forEach((button, i) => {
      button.classList.toggle('active', i === index);
      button.setAttribute('aria-pressed', String(i === index));
    });
    section.querySelectorAll('.background-tab-panel').forEach((panel, i) => panel.classList.toggle('active', i === index));
  }

  /* The other ways to study a topic, shown above practice, challenge, and cards. */
  function studyHead(mod, topic, active, name) {
    const has = field => topic[field]?.length > 0;
    const tabs = [
      ['learn', 'Learn', true], ['flashcards', 'Flash Cards', has('flashCards')], ['practice', 'Practice', PRACTICE_FIELDS.some(has)],
      ['challenge', 'Challenge', CHALLENGE_FIELDS.some(has)]
    ].filter(tab => tab[2] || tab[0] === active);
    return `<header class="pr-head">
        <h2 class="pr-title"><span class="visually-hidden">${name}: </span>${topic.title}</h2>
        <nav class="mode-selector" aria-label="Ways to study this topic">
          ${tabs.map(([mode, label]) => `<button type="button" class="mode-btn${mode === active ? ' active' : ''}"${mode === active ? ' aria-current="page"' : ''} onclick="MathEngine.switchMode('${mode}', '${mod.id}', '${topic.id}')">${label}</button>`).join('')}
        </nav>
      </header>`;
  }

  /* Hands a finished page of cards to the stage, which shows them one at a time. */
  function openStage(options) {
    const stage = document.getElementById('content-inner')?.querySelector('.pr');
    return stage && window.PracticeStage ? PracticeStage.mount(stage, options) : null;
  }

  const CHALLENGE_FIELDS = ['stepBuilder', 'multiPart'];
  const PRACTICE_FIELDS = ['strategySelect', 'quantComparison', 'exercises', 'multiSelect', 'fadedExamples', 'freeResponse', 'stepBuilder', 'multiPart', 'matching', 'fillBlanks'];

  function renderPracticeMode(moduleId, topicId) {
    renderProblemView(moduleId, topicId, 'practice', 'Practice', PRACTICE_FIELDS);
  }

  function renderProblemView(moduleId, topicId, mode, name, fields) {
    const { mod, topic } = findTopic(moduleId, topicId);
    if (!topic) return;
    const render = {
      strategySelect: ProblemEngine.renderStrategySelect, quantComparison: ProblemEngine.renderQuantComparison, exercises: renderExercises,
      multiSelect: ProblemEngine.renderMultiSelect, fadedExamples: ProblemEngine.renderFadedExamples, freeResponse: ProblemEngine.renderFreeResponse,
      stepBuilder: ProblemEngine.renderStepBuilder, multiPart: ProblemEngine.renderMultiPart, matching: ProblemEngine.renderMatching, fillBlanks: ProblemEngine.renderFillBlanks
    };
    const cards = fields.filter(field => topic[field]?.length).map(field => render[field](topic[field], moduleId, topicId)).join('');
    disposeVisualizations();
    document.getElementById('content-inner').innerHTML = `<div class="pr" data-hue="${hueOf(moduleId)}">
      ${studyHead(mod, topic, mode, name)}
      ${cards ? `<div class="pr-cards">${cards}</div>` : `<div class="pr-empty"><p>This topic has no ${mode} problems yet.</p><a class="btn btn-primary" href="#/course/${moduleId}">Back to the course</a></div>`}
    </div>`;
    renderAllMath();
    openStage({
      key: `${mode}/${moduleId}/${topicId}`,
      exits: [{ label: 'Back to the course', href: `#/course/${moduleId}` }, ...(topic.flashCards?.length && mode === 'practice' ? [{ label: 'Flash cards', href: `#/cards/${moduleId}/${topicId}` }] : [])]
    });
  }

  function renderChallengeMode(moduleId, topicId) {
    renderProblemView(moduleId, topicId, 'challenge', 'Challenge', CHALLENGE_FIELDS);
  }

  /* ---- Flash Cards ---- */
  const CARD_TYPES = { why: 'Why', how: 'How', define: 'Define' };

  /* Cards written without TeX still show their powers raised: x^2, x^(a+b). In f^(n)(a) the brackets belong to the notation.
     Inside TeX, r<a would open a link tag. */
  function raisePowers(html) {
    return String(html).split(/(\$[^$]*\$|<[^>]*>)/).map((part, i) => (i % 2 ? (part[0] === '$' ? part.replace(/</g, '&lt;') : part)
      : part.replace(/\^(?:\{([^{}]*)\}|\(([^()]*)\)(?!\()|(\([^()]*\))(?=\()|(-?\d+|[A-Za-z]))/g, (_, a, b, c, d) => `<sup>${a ?? b ?? c ?? d}</sup>`))).join('');
  }

  function renderFlashCards(moduleId, topicId) {
    const { mod, topic } = findTopic(moduleId, topicId);
    if (!topic) return;
    const cards = topic.flashCards || [];
    const body = cards.map((card, i) => `
      <article class="exercise-card flash-card" id="fc-${i}" data-field="flashCards" data-index="${i}" data-module-id="${moduleId}" data-topic-id="${topicId}">
        <button type="button" class="flash-face" aria-expanded="false" aria-controls="fc-${i}-back" onclick="MathEngine.flipCard(${i})">
          <span class="flash-type">${CARD_TYPES[card.type] || 'Idea'}</span>
          <span class="flash-question">${raisePowers(card.front)}</span>
          <span class="flash-cue">Say the answer in your own words, then turn the card.</span>
        </button>
        <div class="flash-back" id="fc-${i}-back"><span class="flash-type">Answer</span><div class="flash-answer">${raisePowers(card.back)}</div></div>
      </article>`).join('');
    disposeVisualizations();
    document.getElementById('content-inner').innerHTML = `<div class="pr pr-flash" data-hue="${hueOf(moduleId)}">
      ${studyHead(mod, topic, 'flashcards', 'Flash cards')}
      ${body ? `<div class="pr-cards">${body}</div>` : `<div class="pr-empty"><p>This topic has no flash cards yet.</p><a class="btn btn-primary" href="#/course/${moduleId}">Back to the course</a></div>`}
    </div>`;
    renderAllMath();
    openStage({
      sets: false, noun: 'cards',
      exits: [...(PRACTICE_FIELDS.some(field => topic[field]?.length) ? [{ label: 'Practice this topic', href: `#/practice/${moduleId}/${topicId}` }] : []), { label: 'Back to the course', href: `#/course/${moduleId}` }],
      describe: ({ cards: all, facts }) => ({ title: 'Every card recalled', stats: [['Recalled at once', `${facts.first} of ${all.length}`]], note: 'Turn the stack again on another day. Recall holds longer when the sessions are spread out.' })
    });
  }

  function flipCard(index) {
    const card = document.getElementById('fc-' + index);
    if (!card) return;
    const open = card.classList.toggle('flipped');
    card.querySelector('.flash-face')?.setAttribute('aria-expanded', String(!!open));
    window.MotionKit?.animate(card, { scaleX: [0.02, 1] }, { duration: 220 });
    window.PracticeStage?.report('fc-' + index, { changed: true, say: open ? card.querySelector('.flash-answer')?.textContent : '' });
  }
  /* The learner's own rating. A card to see again goes to the end of the stack. */
  function rateCard(index, gotIt) {
    const card = document.getElementById('fc-' + index);
    if (!card) return;
    card.classList.remove('flipped');
    card.querySelector('.flash-face')?.setAttribute('aria-expanded', 'false');
    window.PracticeStage?.report('fc-' + index, gotIt ? { correct: true, final: true } : { again: true });
  }

  /* ---- Links to the lessons that teach what this topic uses ---- */
  function renderFoundationRefs(refs) {
    const rows = refs.map(ref => {
      const { mod, topic } = findTopic(ref.moduleId, ref.topicId);
      if (!topic) return '';
      const score = GameState.getTopicMastery(ref.topicId, ref.moduleId).score || 0;
      const item = { moduleId: mod.id, topicId: topic.id, topicTitle: topic.title, moduleTitle: mod.title, note: ref.note || '' };
      return pathCard(score > 0 && !isTopicComplete(mod.id, topic.id) ? { ...item, moduleTitle: `${mod.title}, ${score}% mastered` } : item);
    }).join('');
    return rows ? `<div class="ref-links">${rows}</div>` : '';
  }

  /* ---- Words the explanation assumes, folded away above it ---- */
  function renderPrereqRecap(prereqs) {
    if (!prereqs.length) return '';
    return fold(`${plural(prereqs.length, 'idea')} you need first`, `<dl class="ref-terms">${prereqs.map(item => `<div><dt>${tex(item.term)}</dt><dd>${tex(item.definition)}</dd></div>`).join('')}</dl>`, false, 'ref-recap');
  }

  /* Kept for authored markup that still calls it. The reference page turns these boxes into native disclosures. */
  function toggleWhyBox(el) {
    el.parentElement.classList.toggle('open');
    setTimeout(renderAllMath, 50);
  }

  /* ---- Worked examples: the first is open, each step shows its reason ----
     A step with `predict` asks for a prediction before it shows the work. */
  function renderExamples(examples) {
    const reason = step => `${authored(step.content)}${step.why ? `<div class="ref-reason">${tex(step.why)}</div>` : ''}`;
    const body = step => (step.predict ? `
          <div class="self-explain">
            <div class="ref-text"><p>${tex(step.predict)}</p></div>
            <textarea class="se-input" rows="2" aria-label="Your prediction" placeholder="Write a guess first. A rough one is enough."></textarea>
            <button type="button" class="btn se-reveal-btn" onclick="MathEngine.revealStepReasoning(this)">Show this step</button>
          </div>
          <div class="se-answer" hidden>${reason(step)}<p class="ref-tag">Compare this with your guess. A difference shows you what to look at again.</p></div>` : reason(step));
    return `<div class="ref-folds">${examples.map((example, i) => fold(`<span class="ref-tag">Example ${i + 1}</span> ${tex(example.title)}`, `
        <div class="ref-text ref-problem"><p>${tex(example.problem)}</p></div>
        <ol class="ref-steps">${example.steps.map((step, n) => `<li class="step" data-step="${i}-${n}"><h4>${tex(step.title)}</h4>${body(step)}</li>`).join('')}</ol>`, i === 0)).join('')}</div>`;
  }

  /* ---- Exercises Renderer (MCQ) ---- */
  function renderExercises(exercises, moduleId, topicId) {
    const ui = ProblemEngine.ui;
    const cards = exercises.map((ex, idx) => {
      const exId = `ex-${topicId}-${idx}`;
      markEngineCardShown(exId);
      const hint = ui.hintBlock(exId, ex.hint, `MathEngine.showHint('${exId}')`);
      return `${ui.cardOpen(exId, '', { field: 'exercises', index: idx, moduleId, topicId, difficulty: ex.difficulty, label: `Problem ${idx + 1}` })}
          <div class="exercise-question">${ex.question}</div>
          <div class="exercise-options" id="${exId}-options" role="group" aria-label="Answer choices">${ui.optionButtons({
            texts: ex.options, order: ProblemEngine.drawOptions(ex, moduleId, topicId),
            attrs: i => `data-exercise="${exId}" onclick="MathEngine.checkAnswer(this, ${i}, ${ex.correctIndex}, '${exId}')"`
          })}
          </div>
          ${ui.confidence(exId)}
          ${ui.actions(ui.choiceCheck, hint.button, `<button type="button" class="btn btn-ghost pr-solve solution-btn" data-short="Solution" aria-expanded="false" aria-controls="${exId}-solution" onclick="MathEngine.showSolution('${exId}')">${ui.ICONS.book}<span>Worked solution</span></button>`)}
          ${hint.body}
          <div class="hint-content solution-content" id="${exId}-solution"><span class="hint-icon" aria-hidden="true">${ui.ICONS.book}</span><div class="pr-say">${buildSolutionHtml(ex)}</div></div>
          ${ui.feedback(`${exId}-correct`, 'right', 'Correct', `<div>${buildCorrectFeedbackHtml(ex)}</div>`)}
          ${ui.feedback(`${exId}-incorrect`, 'retry', 'Not yet', `<div id="${exId}-incorrect-text"></div>`)}
        </div>`;
    }).join('');
    return `
      <div class="phase-section">
        <div class="phase-label practice">Multiple choice</div>
        <h3>Practice problems</h3>
        <p class="phase-subtitle">Work each one out before you look at the choices.</p>
        <div class="phase-content">${cards}</div>
      </div>`;
  }

  /* ---- Build step-by-step solution HTML from exercise data ---- */
  function getExerciseSolutionSteps(ex) {
    if (Array.isArray(ex.solution)) return ex.solution;
    if (ex.solution && Array.isArray(ex.solution.steps)) return ex.solution.steps;
    return [];
  }

  function buildCorrectFeedbackHtml(ex) {
    if (ex.correctExplanation) return ex.correctExplanation;
    if (ex.explanation) return ex.explanation;

    const steps = getExerciseSolutionSteps(ex);
    if (steps.length) {
      return `<ol class="solution-steps">${steps.map(step => `<li>${step}</li>`).join('')}</ol>`;
    }

    return 'The selected answer satisfies the stated condition.';
  }

  function buildSolutionHtml(ex) {
    const steps = getExerciseSolutionSteps(ex);
    const body = steps.length
      ? `<ol class="solution-steps">${steps.map(step => `<li>${step}</li>`).join('')}</ol>`
      : ex.correctExplanation || ex.explanation ? `<div class="solution-step">${ex.correctExplanation || ex.explanation}</div>` : '';
    return body + (ex.options && ex.correctIndex !== undefined ? `<p class="solution-answer"><strong>Answer:</strong> ${ex.options[ex.correctIndex]}</p>` : '');
  }

  /* ---- Show Solution Toggle ---- */
  function showSolution(exId) {
    const el = document.getElementById(`${exId}-solution`);
    const card = document.getElementById(exId);
    if (!el || !card) return;
    const open = el.classList.toggle('show');
    card.querySelector('.solution-btn')?.setAttribute('aria-expanded', String(!!open));
    if (open) {
      if (card.dataset.solved !== 'true') giveChoice(exId, card);
      const { moduleId, topicId } = card.dataset;
      const links = lessonLinksHtml(moduleId, topicId);
      const body = el.querySelector && el.querySelector('div');
      if (links && body && !body.querySelector('.help-links')) {
        body.insertAdjacentHTML('beforeend', links);
      }
      if (ProblemEngine.ui && typeof ProblemEngine.ui.explainAloud === 'function') {
        const html = body ? body.innerHTML : el.innerHTML;
        if (card.querySelector && !card.querySelector('.lr-help')) {
          ProblemEngine.ui.explainAloud(el, html, moduleId && topicId ? `${moduleId}::${topicId}` : '');
        }
      }
      window.PracticeStage?.report(exId, { shown: true, panel: el });
    }
    setTimeout(renderAllMath, 50);
  }

  /* A solution that was opened before a choice ends the problem as a miss, without the sound of a wrong answer. */
  function giveChoice(exId, card) {
    const exercise = findExerciseData(exId);
    if (!exercise) return;
    card.dataset.solved = 'true';
    const buttons = authoredButtons(document.getElementById(`${exId}-options`).querySelectorAll('.option-btn'));
    ProblemEngine.ui.settleOptions(i => buttons[i], buttons.length, exercise.correctIndex, -1);
    buttons.forEach(button => { button.disabled = true; });
    const { moduleId, topicId, index } = card.dataset;
    ProblemEngine.ui.needHelp(exId, { moduleId, topicId, field: 'exercises', index: Number(index), difficulty: exercise.difficulty }, true);
  }

  /* ============================================================
     EXERCISE INTERACTIONS
     ============================================================ */
  /* Options appear in a shuffled order, and each button carries its authored index.
     Returns the buttons in authored order, which is what grading uses. */
  function authoredButtons(list) {
    const buttons = [];
    [...list].forEach((button, place) => { buttons[button.dataset?.index === undefined ? place : Number(button.dataset.index)] = button; });
    return buttons;
  }

  function checkAnswer(btn, selectedIdx, correctIdx, exId) {
    const optionsContainer = document.getElementById(`${exId}-options`);
    const card = document.getElementById(exId);
    if (!optionsContainer || !card || !btn || !Number.isInteger(selectedIdx)) return;
    const buttons = authoredButtons(optionsContainer.querySelectorAll('.option-btn'));
    if (buttons[selectedIdx] !== btn || btn.disabled || btn.classList.contains('disabled')
      || card.dataset.solved === 'true') return;

    const parts = exId.split('-');
    const isDaily = parts[0] === 'dc';
    const daily = isDaily ? getDailyCard(exId, Number(parts[parts.length - 1])) : null;
    if (isDaily && !daily) return;
    const exercise = isDaily ? daily.prob : findExerciseData(exId);
    const moduleId = isDaily ? daily.prob.moduleId : card.dataset.moduleId || currentModule;
    if (!exercise || !moduleId || (!isDaily && moduleId !== currentModule)
      || !Array.isArray(exercise.options) || selectedIdx < 0 || selectedIdx >= exercise.options.length
      || !Number.isInteger(exercise.correctIndex) || exercise.correctIndex < 0 || exercise.correctIndex >= exercise.options.length) return;
    correctIdx = exercise.correctIndex;

    // The first daily miss can be retried, and the second shows the answer. A finished card is locked
    // before scoring so repeat clicks cannot award credit twice.
    const open = isDaily && selectedIdx !== correctIdx && ProblemEngine.ui.miss(exId) < 2;
    if (!open) {
      card.dataset.solved = 'true';
      buttons.forEach(b => { b.classList.add('disabled'); b.disabled = true; });
    }

    const badge = card?.querySelector('.exercise-badge');
    const difficulty = exercise.difficulty || badge?.textContent?.trim() || 'medium';

    const topicId = isDaily ? daily.prob.topicId : parts.slice(1, -1).join('-');
    const isCorrect = selectedIdx === correctIdx;
    const isTopicEx = exId.indexOf('ex-') === 0 && !!topicId;
    const exIdx = isTopicEx ? parseInt(parts[parts.length - 1], 10) : NaN;
    const conf = consumeConfidence(exId);
    const hintUsed = engineHintUsed.has(exId);
    const isRecovery = (window.ReviewEngine && typeof ReviewEngine.isRecoveryAttempt === 'function' && isTopicEx && !isNaN(exIdx))
      ? ReviewEngine.isRecoveryAttempt(moduleId, topicId, 'exercises', exIdx)
      : false;

    const ui = ProblemEngine.ui;
    if (!open) ui.settleOptions(i => buttons[i], buttons.length, correctIdx, selectedIdx);
    if (isCorrect) {
      document.getElementById(`${exId}-incorrect`)?.classList.remove('show');
      if (isDaily) ui.fill(`${exId}-correct-text`, buildCorrectFeedbackHtml(exercise));
      document.getElementById(`${exId}-correct`)?.classList.add('show');
      if (isDaily) daily.session.solved.add(Number(parts[parts.length - 1]));
      const result = GameState.recordCorrectAnswer(difficulty, 'mcq', topicId, moduleId);
      GameState.showXPGain(result.xpGained);
      if (isDaily) finishDailyChallenge(daily.session);
      evaluateEngineBonus({
        moduleId, topicId, field: 'exercises',
        difficulty, hintUsed, isRecovery
      });
      window.PracticeStage?.report(exId, { correct: true, final: true, xp: result.xpGained, target: btn, say: buildCorrectFeedbackHtml(exercise) });
    } else {
      // While the card can be tried again, disable the missed option and leave the answer out.
      if (open) {
        btn.disabled = true;
        btn.classList.add('disabled');
        ui.markOption(btn, 'miss');
      }
      const slip = exercise.wrongExplanations?.[selectedIdx] || exercise.incorrectExplanation || (open ? 'That choice does not fit. Work the problem once more before you choose again.' : '');
      const links = open ? '' : lessonLinksHtml(moduleId, topicId);
      const answer = open ? '' : `<p><strong>Answer: ${ProblemEngine.optionLetter(exercise, correctIdx, moduleId, topicId)}.</strong> <span class="pr-option">${exercise.options[correctIdx]}</span></p><div>${buildCorrectFeedbackHtml(exercise)}</div>${links}`;
      ui.fill(`${exId}-incorrect-text`, `${slip ? `<p>${slip}</p>` : ''}${answer}`);
      document.getElementById(`${exId}-incorrect`).classList.add('show');
      GameState.recordWrongAnswer();
      window.PracticeStage?.report(exId, { correct: false, final: !open, retry: open, target: btn, say: `${slip} ${answer}` });
    }

    // Feed the spaced-repetition scheduler (topic MCQ items only, not the
    // cross-topic daily challenge whose exId begins with 'dc-').
    if (window.ReviewEngine && isTopicEx && !isNaN(exIdx)) {
      const entry = { topicId, moduleId, field: 'exercises', index: exIdx, correct: isCorrect };
      if (conf !== null) entry.conf = conf;
      ReviewEngine.recordAttempt(entry);
    }

    recordEngineTelemetry({
      moduleId,
      topicId,
      field: isDaily ? 'dailyChallenge' : 'exercises',
      index: !isNaN(exIdx) ? exIdx : (isDaily ? Number(parts[parts.length - 1]) : null),
      difficulty,
      correct: isCorrect,
      latencyMs: getEngineLatencyMs(exId),
      hintUsed,
      conf,
      abandoned: false
    });

    setTimeout(renderAllMath, 50);
  }

  function findExerciseData(exId) {
    const parts = exId.split('-');
    const idx = parseInt(parts[parts.length - 1]);
    const topicId = parts.slice(1, -1).join('-');
    for (const mod of modules) {
      if (currentModule && mod.id !== currentModule) continue;
      const topic = mod.topics.find(t => t.id === topicId);
      if (topic && topic.exercises && topic.exercises[idx]) {
        return topic.exercises[idx];
      }
    }
    return null;
  }

  function showHint(exId) {
    const hint = document.getElementById(`${exId}-hint`);
    if (hint) {
      engineHintUsed.add(exId);
      const open = hint.classList.toggle('show');
      ProblemEngine.ui.hintSeen(exId, open);
      window.PracticeStage?.report(exId, { hint: !!open });
      setTimeout(renderAllMath, 50);
    }
  }

  /* ============================================================
     STEP-BY-STEP INTERACTIONS
     ============================================================ */
  function toggleStep(headerEl) {
    const step = headerEl.parentElement;
    step.classList.toggle('revealed');
    setTimeout(renderAllMath, 50);
  }

  function revealAllSteps(btn) {
    const container = btn.previousElementSibling;
    if (container) {
      container.querySelectorAll('.step').forEach(s => s.classList.add('revealed'));
      container.querySelectorAll('.self-explain').forEach(se => se.setAttribute('hidden', ''));
      container.querySelectorAll('.se-answer').forEach(a => a.removeAttribute('hidden'));
      setTimeout(renderAllMath, 50);
    }
  }

  /* Self-explanation gate: reveal a worked step's reasoning after the learner
     has committed a prediction. */
  function revealStepReasoning(btn) {
    const gate = btn.closest('.self-explain');
    if (!gate) return;
    const answer = gate.parentElement.querySelector('.se-answer');
    gate.setAttribute('hidden', '');
    if (answer) answer.removeAttribute('hidden');
    setTimeout(renderAllMath, 50);
  }

  /* ============================================================
     INTERACTIVE GRAPH EXPLORER (js/grapher.js, built when it comes near the screen)
     ============================================================ */
  function renderGraphExplorer(expressions, title, options = {}) {
    const containerId = 'graph-' + Math.random().toString(36).slice(2, 10);
    setTimeout(() => {
      const el = document.getElementById(containerId);
      if (!el || typeof Grapher === 'undefined') return;
      const start = () => { if (el.isConnected) graphCalculators.set(containerId, Grapher.mount(el, { ...options, expressions, title })); };
      if (typeof IntersectionObserver !== 'function') { start(); return; }
      const watcher = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        watcher.disconnect();
        start();
      }, { rootMargin: '600px 0px' });
      watcher.observe(el);
    }, 100);
    return `
      <div class="graph-explorer">
        <div class="graph-explorer-header">
          <h4>${title || 'Interactive Graph Explorer'}</h4>
          <p class="graph-explorer-hint">Change a formula, or add your own. Try a letter such as <em>a</em> in a formula to get a slider.${options.piLabels ? ' Angles are in radians; one full turn is 2π.' : ''}</p>
        </div>
        <div class="graph-explorer-container" id="${containerId}"></div>
      </div>
    `;
  }

  /* ============================================================
     KATEX MATH RENDERING
     ============================================================ */
  function normalizeTexForKatex(tex) {
    const source = tex
      .replace(/&amp;lt;/g, '\\lt ')
      .replace(/&amp;gt;/g, '\\gt ')
      .replace(/&lt;/g, '\\lt ')
      .replace(/&gt;/g, '\\gt ')
      .replace(/&amp;/g, '&');
    return typeof MathTex === 'undefined' ? source : MathTex.stack(source);
  }

  function prepareFigures() {
    document.querySelectorAll('.math-diagram svg').forEach(svg => {
      const width = svg.viewBox?.baseVal.width || 0;
      if (width < 480) return;
      svg.classList.add('diagram-wide');
      svg.style.setProperty('--diagram-min-width', `${Math.min(width, 520)}px`);
      const container = svg.closest('.math-diagram');
      container.classList.add('diagram-scroll');
      container.tabIndex = 0;
      container.setAttribute('role', 'region');
      container.setAttribute('aria-label', `${svg.getAttribute('aria-label') || 'Mathematical figure'}. Scroll horizontally on a narrow screen to see the whole figure.`);
    });
  }

  function renderAllMath() {
    prepareFigures();
    /* Guard: if KaTeX not loaded yet, retry */
    if (typeof katex === 'undefined') {
      setTimeout(renderAllMath, 200);
      return;
    }
    /* Universal selector: catch every container that could hold $...$ math */
    document.querySelectorAll('.math-block, .phase-content, .step-content, .step-why, .exercise-question, .option-btn, .exercise-feedback, .hint-content, .callout, .prereq-term, .prereq-definition, .why-box-body, .topic-description, .free-response-card, .problem-setup, .fb-expression, .matching-grid, .mp-part-question, .mp-part-feedback, .drill-question, .sb-step-btn, .sb-placed-step, .drill-results, .match-item, .fc-back, .fc-front, .flash-card, .concept-text, .why-content, .definition-text, .example-text, #content-inner p, #content-inner li, #content-inner td, #content-inner h3, #content-inner h4, .solution-steps li, .solution-steps p, .formal-def-body, .formal-def-symbol, .formal-def-term, .self-study-content, .self-study-card h4, .university-card-body, .university-card h4, .mg-answer, .mg-question, .background-section p, .background-tab-panel, .balance-visual, .game-steps li, .game-prompt, .pattern-rule, .game-hint, .coming-soon-card p, .intuition-lab-readout, .topic-review-section, .qc-given, .qc-quantity-value, .foundation-ref-note, .phase-subtitle, .se-prompt, .se-answer, .fe-step-body, .fe-blank-prompt, .fe-blank-result, .ss-question, .cliffhanger-question, .quick-session-card, .season-challenge-card, .skill-node, .skill-node-title, .glossary-card-detail, .glossary-card-plain, .glossary-plain, .glossary-formal, .glossary-example, .glossary-contrast, .glossary-popover-row, .glossary-popover-plain, .sheet p, .sheet dt, .sheet dd, .onb-options .btn span, .topic-card p, .graph-explorer-container li').forEach(el => {
      if (el.dataset.mathRendered === 'true') return;
      let html = el.innerHTML;
      if (!html.includes('$')) return; /* skip elements without math */
      /* A formula that is already drawn may show a price, and its $ must not open a new formula. */
      const drawn = [...el.querySelectorAll('.katex')].filter(node => !node.parentElement.closest('.katex'));
      if (drawn.length) {
        const copy = el.cloneNode(true);
        [...copy.querySelectorAll('.katex')].filter(node => !node.parentElement.closest('.katex')).forEach((node, i) => {
          const mark = document.createElement('span');
          mark.dataset.drawn = i;
          node.replaceWith(mark);
        });
        html = copy.innerHTML;
        if (!html.includes('$')) return;
      }
      html = html.replace(/\$\s*\?\s*\$/g, '?');

      html = html.replace(/\$\$([\s\S]*?)\$\$/g, (match, tex) => {
        try {
          return katex.renderToString(normalizeTexForKatex(tex).trim(), { displayMode: true, throwOnError: false });
        } catch (e) {
          return match;
        }
      });

      /* Inline math. The content class allows an escaped dollar (\$) so a
         literal dollar sign inside math (e.g. $\$40$) does not split the
         delimiters and corrupt the rest of the text block. */
      html = html.replace(/\$((?:\\\$|[^\$])+?)\$/g, (match, tex) => {
        try {
          return katex.renderToString(normalizeTexForKatex(tex).trim(), { displayMode: false, throwOnError: false });
        } catch (e) {
          return match;
        }
      });

      el.innerHTML = drawn.length ? html.replace(/<span data-drawn="(\d+)"><\/span>/g, (_, i) => drawn[i].outerHTML) : html;
      el.dataset.mathRendered = 'true';
    });
  }

  function resetMathFlags() {
    document.querySelectorAll('[data-math-rendered]').forEach(el => {
      delete el.dataset.mathRendered;
    });
  }

  /* ============================================================
     TOAST NOTIFICATIONS
     ============================================================ */
  /* Screen readers hear changes to a region that was on the page before the change. */
  function announce(message) {
    const region = document.getElementById('live-status');
    if (region) region.textContent = String(message).replace(/<[^>]*>/g, '');
  }

  let toastCount = 0;
  function showToast(message) {
    announce(message);
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = message;
    toast.classList.add('show');
    /* A newer message keeps its full time. */
    const mine = ++toastCount;
    setTimeout(() => { if (mine === toastCount) toast.classList.remove('show'); }, 3000);
  }

  /* ============================================================
     GLOBAL LISTENERS
     ============================================================ */
  function setupGlobalListeners() {
    applyRail();
    const on = (id, type, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(type, fn);
    };
    on('hamburger-btn', 'click', toggleSidebarCollapse);
    on('sidebar-close', 'click', closeMobileSidebar);
    on('sidebar-overlay', 'click', closeMobileSidebar);
    on('sidebar-nav', 'click', onSidebarClick);
    on('courses-btn', 'click', () => {
      if (document.getElementById('sidebar')?.classList.contains('open')) closeMobileSidebar(); else openCourseDrawer();
    });
    on('theme-toggle-btn', 'click', toggleTheme);
    on('tutor-toggle-btn', 'click', () => { if (window.Tutor && typeof Tutor.toggle === 'function') Tutor.toggle(); });
    on('more-btn', 'click', () => setMenu(document.getElementById('more-menu').hidden));
    on('more-menu', 'click', event => {
      const item = event.target.closest('.menu-item');
      if (!item) return;
      setMenu(false);
      if (item.dataset.go) openRoute(item.dataset.go);
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const menu = document.getElementById('more-menu');
      if (menu && !menu.hidden) { setMenu(false); document.getElementById('more-btn')?.focus(); } else closeMobileSidebar();
    });
    document.addEventListener('click', event => {
      if (!event.target.closest?.('.menu-wrap')) setMenu(false);
      if (topicCard && !event.target.closest?.('.stop')) closeTopicCard();
      /* Practice can change XP, the streak, and the due count; read them once the handlers have run. */
      setTimeout(updateShell, 400);
    });
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      let vizResizeTimer = null;
      window.addEventListener('resize', () => {
        applyRail();
        layoutCourse();
        clearTimeout(vizResizeTimer);
        vizResizeTimer = setTimeout(() => {
          const viz = typeof Viz !== 'undefined' ? Viz : window.Viz;
          if (viz && typeof viz.redrawAll === 'function') viz.redrawAll();
        }, 150);
      });
      window.addEventListener('storage', event => adoptStorage(event.key));
    }
  }

  /* ============================================================
     GLOSSARY: search, letters, a course filter, and one open entry
     ============================================================ */
  const GLOSSARY_STEP = 50;
  let glossaryView = null;
  let glossaryMemory = null;           // the last search, for the Back button

  function leaveGlossary() {
    const view = glossaryView;
    if (!view) return;
    glossaryMemory = {
      chosen: view.chosen, query: document.getElementById('glossary-search')?.value || '', scope: document.getElementById('glossary-filter')?.value || 'all',
      shown: view.shown, open: view.content.querySelector?.('.glo-row[open]')?.dataset.key
    };
    view.watcher?.disconnect();
    glossaryView = null;
  }

  function showGlossary(moduleId = 'all', slug = '') {
    const chosen = modules.some(mod => mod.id === moduleId) ? moduleId : 'all';
    const back = restoring !== null && glossaryMemory?.chosen === chosen ? glossaryMemory : null;
    const content = enterView({ path: chosen === 'all' ? '/glossary' : `/glossary/${chosen}${slug ? `/${slug}` : ''}`, title: 'Glossary' });
    disposeVisualizations();
    if (!window.MathGlossary || typeof MathGlossary.getAllEntries !== 'function') {
      content.innerHTML = '<div class="view-head"><h1>Glossary</h1><p>The glossary could not load. Reload the page to try again.</p></div>';
      return;
    }
    const entries = MathGlossary.getAllEntries(modules).filter(entry => modules.some(mod => mod.id === entry.moduleId));
    const names = entries.map(entry => entry.term.toLowerCase());
    const groups = groupModulesByCategory().map(group => ({ id: group.id, title: group.title, items: group.modules.map(({ mod }) => mod) }));
    content.innerHTML = `<div class="glo">
      <header class="view-head glo-head"><h1>Glossary</h1><p>${plural(entries.length, 'word')} and symbols in plain language. Open one for its formal statement, an example, and a contrast.</p></header>
      <div class="glo-tools" role="search">
        <div class="glo-fields">
          <input type="search" id="glossary-search" class="glo-search" placeholder="Search words" aria-label="Search the glossary" autocomplete="off" spellcheck="false" oninput="MathEngine.filterGlossary()">
          <select id="glossary-filter" class="glo-filter" aria-label="Filter by course" onchange="MathEngine.filterGlossary()"><option value="all">All courses</option>
            ${groups.map(group => `<optgroup label="${escHtml(group.title)}">${group.items.length > 1 ? `<option value="group:${group.id}">All of ${escHtml(group.title)}</option>` : ''}${group.items.map(mod => `<option value="${mod.id}"${mod.id === chosen ? ' selected' : ''}>${escHtml(mod.title)}</option>`).join('')}</optgroup>`).join('')}
          </select>
        </div>
        <div class="glo-letters" role="group" aria-label="Jump to a letter"></div>
      </div>
      <p class="glo-count" id="glossary-count" role="status"></p>
      <div class="glo-list" id="glossary-results"></div>
      <div class="glo-more" aria-hidden="true"></div>
    </div>`;
    glossaryView = {
      content, chosen, groups, shown: 0, rows: [],
      index: entries.map((entry, i) => ({
        entry, name: names[i], twice: names.filter(name => name === names[i]).length > 1, other: (entry.aliases || []).join('|').toLowerCase(), find: (entry.find || []).join('|').toLowerCase(),
        text: [entry.plain, entry.formal, entry.example, entry.contrast, entry.symbol, entry.say].join(' ').toLowerCase()
      }))
    };
    const list = content.querySelector?.('.glo-list');
    if (!list) return;
    list.addEventListener('toggle', event => { if (event.target.open) openGlossaryEntry(event.target); }, true);
    list.addEventListener('click', event => { const reset = event.target.closest('[data-reset]'); if (reset) resetGlossary(reset.dataset.reset); });
    content.querySelector('.glo-letters').addEventListener('click', event => { if (event.target.dataset.letter) jumpToLetter(event.target.dataset.letter); });
    content.querySelector('.glo-search').addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const first = list.querySelector('details');
      if (first) { first.open = true; first.querySelector('summary').focus(); }
    });
    if (typeof IntersectionObserver === 'function') {
      glossaryView.watcher = new IntersectionObserver(found => { if (found.some(entry => entry.isIntersecting)) moreGlossaryRows(); }, { rootMargin: '900px 0px' });
      glossaryView.watcher.observe(content.querySelector('.glo-more'));
    }
    if (back) {
      document.getElementById('glossary-search').value = back.query;
      document.getElementById('glossary-filter').value = back.scope;
    }
    filterGlossary();
    while (back && glossaryView.shown < Math.min(back.shown, glossaryView.rows.length)) moreGlossaryRows();
    const key = back ? back.open : `${chosen}::${slug}`;
    const at = glossaryView.rows.findIndex(row => row.entry.key === key);
    if (at < 0) return;
    while (at >= glossaryView.shown) moreGlossaryRows();
    const row = list.querySelectorAll('details')[at];
    row.open = true;
    openGlossaryEntry(row);
    if (!back) setTimeout(() => row.scrollIntoView({ block: 'center' }), 0);
  }

  /* Whole-word and first-letter matches come before matches inside a definition. */
  function glossaryRows(view, query, scope) {
    const group = scope.startsWith('group:') ? view.groups.find(item => `group:${item.id}` === scope) : null;
    const allowed = scope === 'all' ? null : new Set(group ? group.items.map(mod => mod.id) : [scope]);
    const rank = row => (!query ? 1 : row.name === query ? 6 : row.name.startsWith(query) ? 5 : row.name.includes(` ${query}`) ? 4 : row.other.includes(query) ? 3 : row.find.includes(query) ? 2.5 : row.name.includes(query) ? 2 : row.text.includes(query) ? 1 : 0);
    view.rows = view.index.filter(row => !allowed || allowed.has(row.entry.moduleId)).map(row => ({ ...row, rank: rank(row) })).filter(row => row.rank);
    if (query) view.rows.sort((a, b) => b.rank - a.rank || a.name.localeCompare(b.name));
    view.lettered = !query;
    view.shown = 0;
  }

  const letterOf = row => (/[a-z]/i.test(row.name[0]) ? row.name[0].toUpperCase() : '#');

  function glossaryRow({ entry, twice }) {
    return `<details class="ref-fold glo-row" name="glossary" data-hue="${hueOf(entry.moduleId)}" data-key="${escHtml(entry.key)}">
      <summary><span class="glo-term">${escHtml(entry.term)}${twice ? `<span class="glo-course">${entry.moduleTitle}</span>` : ''}</span><span class="glo-plain">${tex(entry.plain)}</span>${icon('chevron')}</summary>
      <div class="ref-fold-body glo-entry"></div></details>`;
  }

  function moreGlossaryRows() {
    const view = glossaryView;
    if (!view || view.shown >= view.rows.length) return;
    const next = view.rows.slice(view.shown, view.shown + GLOSSARY_STEP);
    let letter = view.shown ? letterOf(view.rows[view.shown - 1]) : '';
    const html = next.map(row => {
      const head = view.lettered && letterOf(row) !== letter ? `<h2 class="glo-letter" data-letter="${letterOf(row)}" tabindex="-1">${letterOf(row)}</h2>` : '';
      letter = letterOf(row);
      return head + glossaryRow(row);
    }).join('');
    view.shown += next.length;
    view.content.querySelector('.glo-list').insertAdjacentHTML('beforeend', html);
  }

  function filterGlossary() {
    const view = glossaryView;
    if (!view) return;
    const query = document.getElementById('glossary-search').value.trim().toLowerCase();
    const scope = document.getElementById('glossary-filter').value;
    glossaryRows(view, query, scope);
    const list = view.content.querySelector('.glo-list');
    list.innerHTML = '';
    moreGlossaryRows();
    const letters = new Set(view.rows.map(letterOf));
    view.content.querySelector('.glo-letters').hidden = !!query;
    view.content.querySelector('.glo-letters').innerHTML = [...new Set(view.index.map(letterOf))].map(letter => `<button type="button" data-letter="${letter}"${letters.has(letter) ? '' : ' disabled'}>${letter}</button>`).join('');
    const count = document.getElementById('glossary-count');
    count.textContent = view.rows.length ? (query || scope !== 'all' ? `${view.rows.length} ${view.rows.length === 1 ? 'entry' : 'entries'}` : '') : 'No entry matches.';
    if (view.rows.length) return;
    list.innerHTML = `<div class="glo-none"><p>${query ? 'Try a shorter word or another spelling.' : 'This course has no entries yet.'}</p>
      ${scope !== 'all' ? '<button type="button" class="btn" data-reset="course">Search all courses</button>' : ''}${query ? '<button type="button" class="btn" data-reset="query">Clear the search</button>' : ''}</div>`;
  }

  function resetGlossary(what) {
    const search = document.getElementById('glossary-search');
    if (what === 'course') document.getElementById('glossary-filter').value = 'all';
    else search.value = '';
    filterGlossary();
    search.focus({ preventScroll: true });
  }

  function jumpToLetter(letter) {
    const view = glossaryView;
    const at = view.rows.findIndex(row => letterOf(row) === letter);
    while (at >= view.shown) moreGlossaryRows();
    const head = view.content.querySelector(`.glo-letter[data-letter="${letter}"]`);
    if (!head) return;
    head.scrollIntoView({ behavior: 'auto', block: 'start' });
    head.focus({ preventScroll: true });
  }

  /* The topic of the entry's course that says the most about the word. */
  function topicForEntry(entry) {
    const mod = modules.find(item => item.id === entry.moduleId);
    if (!mod) return null;
    const names = [entry.term, ...(entry.aliases || []), ...(entry.find || [])].map(word => word.toLowerCase());
    const has = (value, word) => String((value && typeof value === 'object' ? value.html : value) || '').toLowerCase().includes(word);
    const score = (topic, words) => words.reduce((sum, word, i) => sum + (i ? 1 : 2) * (
      (has(topic.title, word) ? 8 : 0) + ((topic.formalDefinitions || []).some(item => has(item.term, word)) ? 6 : 0)
      + (has(topic.definition, word) ? 2 : 0) + (has(topic.description, word) ? 2 : 0) + (has(topic.concept, word) ? 1 : 0)), 0);
    const best = words => mod.topics.map(topic => [score(topic, words), topic]).sort((a, b) => b[0] - a[0]).filter(([points]) => points)[0]?.[1] || null;
    return { mod, topic: best(names) || best(names.join(' ').split(/[^a-z]+/).filter(word => word.length > 5)) };
  }

  function openGlossaryEntry(row) {
    row.parentElement.querySelectorAll('details[open]').forEach(other => { if (other !== row) other.open = false; });
    const body = row.querySelector('.glo-entry');
    if (body.childElementCount) return;
    const entry = MathGlossary.findEntry(row.dataset.key);
    if (!entry) return;
    const { mod, topic } = topicForEntry(entry) || {};
    const part = (label, value) => (value ? `<div><dt>${label}</dt><dd>${tex(value)}</dd></div>` : '');
    body.innerHTML = `${entry.symbol ? `<p class="glo-symbol">${tex(`$${entry.symbol}$`)}${entry.say ? `<span>Say \u201c${escHtml(entry.say)}\u201d</span>` : ''}</p>` : ''}
      <dl class="ref-terms">${part('Formal statement', entry.formal)}${part('Example', entry.example)}${part('Contrast', entry.contrast)}${part('Also called', (entry.aliases || []).map(escHtml).join(', '))}</dl>
      <p class="glo-links">${topic ? `<a class="btn" href="#/learn/${mod.id}/${topic.id}">Lesson: ${topic.title}</a><a class="link" href="#/reference/${mod.id}/${topic.id}">Reference page</a>` : mod ? `<a class="btn" href="#/course/${mod.id}">Course: ${mod.title}</a>` : ''}</p>`;
  }

  /* ---- Mini Games Page ---- */
  function showMiniGames() {
    const content = enterView({ path: '/games', title: 'Mini Games' });
    disposeVisualizations();
    content.innerHTML = MiniGames.renderGameSection();
    renderAllMath();
  }

  /* ============================================================
     ENGAGEMENT, SKILL TREE, SEASONAL CYCLE & SNAPSHOT VIEWS
     ============================================================ */
  /* Five problems, one after another. EngagementEngine picks each one and keeps the
     score; this view draws the cards. It ends after five, and the learner may start again. */
  const QUICK_LENGTH = 5;

  function showQuickSession() {
    const content = enterView({ path: '/quick', title: 'Quick Session' });
    if (!window.EngagementEngine || typeof EngagementEngine.startQuickSession !== 'function') {
      restPage({ title: 'The quick session is not available', text: ['Reload the page and try again.'], exits: DAILY_EXITS });
      return;
    }
    disposeVisualizations();
    const html = EngagementEngine.startQuickSession(modules, window.MathLearningPaths, { containerEl: document.createElement('div') });
    const first = quickCard();
    if (!first) { content.innerHTML = html; resetMathFlags(); renderAllMath(); return; }
    content.innerHTML = `<div class="pr">
      <header class="pr-head"><h2 class="pr-title">Quick session</h2>
        <p class="pr-intro">${QUICK_LENGTH} short problems on mixed topics. Some may be new to you. Skip any, and stop whenever you like.</p></header>
      <div class="pr-cards">${first}</div>
    </div>`;
    renderAllMath();
    let summary = null;
    openStage({
      sets: false, list: false, total: QUICK_LENGTH,
      more: () => {
        const state = EngagementEngine.getQuickSessionState();
        if (!state || !state.active || document.querySelectorAll('.pr .quick-atom-card').length >= QUICK_LENGTH) return false;
        EngagementEngine.nextQuickAtom();
        const next = quickCard();
        if (!next) return false;
        document.querySelector('.pr-cards').insertAdjacentHTML('beforeend', next);
        renderAllMath();
        return true;
      },
      describe: ({ cards: all } = {}) => {
        summary = summary || EngagementEngine.stopQuickSession();
        return {
          title: summary.atomsCompleted ? 'Quick session finished' : 'Nothing checked yet',
          stats: summary.atomsCompleted ? [['Correct', `${summary.correctCount} of ${summary.atomsCompleted}`]] : [['Checked', `0 of ${QUICK_LENGTH}`]],
          note: summaryTopicLinks(all),
          exits: [{ label: 'Back to home', href: '#/' }, { label: 'Five more', call: 'MathEngine.showQuickSession()' }]
        };
      }
    });
  }

  function quickItem() {
    const state = typeof EngagementEngine.getQuickSessionState === 'function' ? EngagementEngine.getQuickSessionState() : null;
    if (!state || !state.active || !state.current) return null;
    const { moduleId, topicId, field, index } = state.current;
    const prob = findTopic(moduleId, topicId).topic?.[field]?.[index];
    const seq = Number.isInteger(state.shownCount) ? state.shownCount : state.atomsCompleted;
    return prob ? { ...state.current, prob, id: `quick-atom-${seq}` } : null;
  }

  function quickCard() {
    const item = quickItem();
    if (!item) return '';
    return studyCard({
      ...item, className: 'quick-atom-card', label: item.topicTitle, hint: item.prob.hint, ladder: true,
      choose: i => `MathEngine.answerQuickItem('${item.id}', ${i})`, submit: `MathEngine.answerQuickItem('${item.id}')`, solve: `MathEngine.answerQuickItem('${item.id}', -1, true)`
    });
  }

  /* selected is an authored option index; a typed answer is read from its field. */
  function answerQuickItem(id, selected, asked = false) {
    const item = quickItem();
    if (!item || item.id !== id) return;
    const input = document.getElementById(`${id}-input`);
    if (item.kind === 'free' && !asked && !(input && input.value.trim())) return;
    if (engineHintUsed.has(id)) EngagementEngine.showQuickHint();
    const ui = ProblemEngine.ui;
    const hasLadder = item.kind === 'free' && !!document.getElementById(`${id}-solution`);
    if (hasLadder && !asked) {
      const val = input.value.trim();
      if (input.dataset.lastAttempt === val) { window.PracticeStage?.report(id, { correct: false, repeat: true, retry: true, target: input }); return; }
      input.dataset.lastAttempt = val;
      if (!ProblemEngine.checkAnswer(val, item.prob.accept, item.prob.type, item.prob.tolerance)) {
        const count = ui.miss(id);
        const words = ProblemEngine.typical(item.prob, val) || ui.slip(val, item.prob.accept, item.prob.type, item.prob.tolerance) || (count === 1 && item.prob.wrongHint) || '';
        input.classList.add('incorrect');
        if (count < ui.TRIES) {
          GameState.recordWrongAnswer();
          const next = ui.afterMiss(id, item.prob, words, count);
          ui.fill(`${id}-incorrect-text`, next.say);
          document.getElementById(`${id}-incorrect`)?.classList.add('show');
          window.PracticeStage?.report(id, { ...next, target: input });
          setTimeout(renderAllMath, 50);
          return;
        }
        GameState.recordWrongAnswer();
        const done = EngagementEngine.submitQuickFree(val, true);
        if (!done) return;
        input.disabled = true;
        input.classList.remove('incorrect');
        const links = lessonLinksHtml(item.moduleId, item.topicId);
        ui.openSolution(id, `${words ? `<p>${words}</p>` : ''}${item.prob.solution || `<p>The answer is <strong>${ui.acceptedText(item.prob.accept)}</strong>.</p>${item.prob.explanation ? `<p>${item.prob.explanation}</p>` : ''}`}${links}`);
        setTimeout(renderAllMath, 50);
        return;
      }
    }
    const submit = { mcq: 'submitQuickMCQ', qc: 'submitQuickQC', strategy: 'submitQuickStrategy', free: 'submitQuickFree' }[item.kind];
    const result = EngagementEngine[submit](item.kind === 'free' && !asked ? input.value : selected, asked);
    if (!result) return;
    if (input) { input.disabled = true; input.classList.remove('incorrect'); if (!asked) input.classList.add(result.correct ? 'correct' : 'incorrect'); }
    if (hasLadder && asked) {
      const links = lessonLinksHtml(item.moduleId, item.topicId);
      ui.openSolution(id, `${item.prob.solution || `<p>The answer is <strong>${ui.acceptedText(item.prob.accept)}</strong>.</p>${item.prob.explanation ? `<p>${item.prob.explanation}</p>` : ''}`}${links}`);
      setTimeout(renderAllMath, 50);
      return;
    }
    const say = settleCard({ ...item, selected, correct: result.correct, asked });
    const xp = Number.isFinite(result.xp) ? result.xp : 0;
    if (result.correct && xp > 0) GameState.showXPGain(xp);
    if (result.bonus && result.bonus.bonus && result.bonus.message) GameState.showGameToast(result.bonus.message, 'bonus');
    window.PracticeStage?.report(id, { correct: result.correct, final: true, asked, xp, target: asked ? null : itemTarget(id, selected), say });
  }

  let mapView = null;
  let mapMode = 'map';

  function leaveMap() {
    mapView?.destroy();
    mapView = null;
  }

  /* The Map route. js/ui/map.js draws it from the learner's data, which it receives here. */
  function showSkillTree(filter = 'all') {
    const content = enterView({ path: '/map', title: 'Map' });
    disposeVisualizations();
    if (!window.MathMap || typeof MathMap.mount !== 'function') {
      content.innerHTML = '<div class="view-head"><h1>Map</h1><p>The map could not load. Every course is also listed on the <a class="link" href="#/">Home page</a>.</p></div>';
      return;
    }
    const here = getContinue();
    const known = new Map();
    const dueOf = (topicId, moduleId) => (window.ReviewEngine && typeof ReviewEngine.getDueCountForTopic === 'function' ? ReviewEngine.getDueCountForTopic(topicId, moduleId) : 0);
    const info = mod => {
      if (known.has(mod.id)) return known.get(mod.id);
      const topics = mod.topics.map(({ id, title }) => ({ id, title, done: isFinished(mod.id, id), started: lessonStatus(mod.id, id).started, due: dueOf(id, mod.id) }));
      const isHere = here?.mod.id === mod.id;
      const facts = {
        topics, total: topics.length, done: topics.filter(topic => topic.done).length, due: topics.reduce((sum, topic) => sum + topic.due, 0), here: isHere,
        begun: isHere && here.begun, next: (isHere && topics.find(topic => topic.id === here.topic.id)) || topics.find(topic => !topic.done) || topics[0]
      };
      known.set(mod.id, facts);
      return facts;
    };
    mapView = MathMap.mount(content, {
      modules, paths: window.MathLearningPaths, aside: modules.filter(mod => getCategoryForModule(mod.id) === 'additional').map(mod => mod.id), asideTitle: 'Additional courses', asideText: 'Join them whenever you like.',
      filter, info, here: here?.mod.id, view: mapMode, onView: view => { mapMode = view; },
      hue: hueOf, about: summary, art: id => art('module', id, { size: 118 }),
      marker: (label, done) => (typeof IsoArt !== 'undefined' ? IsoArt.platform({ state: done ? 'done' : 'open', hue: 'marigold', label, size: 84 }) : label),
      narrow: () => !!(window.matchMedia && window.matchMedia('(max-width: 1099px)').matches),
      openSheet: (html, label) => openSheet({ id: 'atlas-sheet', label, html, cls: 'atlas-sheet' }), closeSheet: () => closeSheet(),
      lid(seat) {
        if (!window.Brand || typeof Brand.companion !== 'function') return null;
        const lid = Brand.companion(seat, { pose: 'idle', size: 58 });
        lid.el.setAttribute('aria-hidden', 'true');
        return lid;
      }
    });
  }

  function seasonNote(progress, season) {
    if (progress.completed) return `All ${progress.target} solved. The cards stay open until the next set.`;
    const until = Number.isFinite(season.endsAt) ? new Date(season.endsAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) : '';
    return `${progress.solvedCount} of ${progress.target} solved.${until ? ` This set stays here until ${until}.` : ''}`;
  }

  function showSeasonalChallenge() {
    const content = enterView({ path: '/season', title: '6-Week Cycle' });
    if (!window.EngagementEngine || typeof EngagementEngine.getCurrentSeason !== 'function'
      || typeof EngagementEngine.buildSeasonalChallenge !== 'function') {
      restPage({ title: 'The six-week set is not available', text: ['Reload the page and try again.'], exits: DAILY_EXITS });
      return;
    }
    const season = EngagementEngine.getCurrentSeason();
    const items = EngagementEngine.buildSeasonalChallenge(modules);
    const prog = EngagementEngine.getSeasonProgress(season.id);
    const solvedSet = new Set(prog.solvedIds || []);
    seasonalSession = { season, items };
    if (!items.length) {
      restPage({ title: 'No problems in this set yet', text: ['The set draws on practice problems, and none are loaded.'], exits: DAILY_EXITS });
      return;
    }

    const cards = items.map((item, idx) => {
      const prob = item.problem || {};
      return studyCard({
        id: `sc-${idx}`, className: 'season-challenge-card', kind: item.kind, index: item.index, moduleId: item.moduleId, topicId: item.topicId, prob, label: escHtml(item.topicTitle || item.topicId), hint: prob.hint, ladder: true,
        solved: solvedSet.has(item.itemId) ? buildCorrectFeedbackHtml(prob) : '',
        choose: i => `MathEngine.answerSeasonalItem(${idx}, ${i})`,
        submit: `MathEngine.answerSeasonalItem(${idx}, (document.getElementById('sc-${idx}-input')||{}).value)`,
        solve: `MathEngine.answerSeasonalItem(${idx}, null, true)`
      });
    }).join('');
    disposeVisualizations();
    content.innerHTML = `<div class="pr" data-hue="${hueOf(items[0].moduleId)}">
      <header class="pr-head"><h2 class="pr-title">${escHtml(season.theme)}</h2>
        <p class="pr-intro" id="season-progress-text">${seasonNote(prog, season)}</p></header>
      <div class="pr-cards">${cards}</div>
    </div>`;
    resetMathFlags();
    renderAllMath();
    openStage({
      sets: false, exits: DAILY_EXITS,
      describe: ({ cards: all } = {}) => {
        const now = EngagementEngine.getSeasonProgress(season.id);
        return { title: now.completed ? 'Six-week set complete' : 'Six-week set, so far', stats: [['Solved', `${now.solvedCount} of ${now.target}`]], note: summaryTopicLinks(all) };
      }
    });
  }

  function answerSeasonalItem(itemIdx, answer, asked = false) {
    if (!seasonalSession || !Array.isArray(seasonalSession.items)) return;
    const item = seasonalSession.items[itemIdx];
    if (!item || !window.EngagementEngine) return;
    const cardId = `sc-${itemIdx}`;
    const card = document.getElementById(cardId);
    if (!card || card.dataset.answered === 'true' || card.dataset.done === 'true') return;

    const prob = item.problem || {};
    const ui = ProblemEngine.ui;
    const hintUsed = engineHintUsed.has(cardId);
    let isCorrect = false;
    let selected;
    let words = '';
    if (asked) {
      const input = document.getElementById(`${cardId}-input`);
      if (input) { input.disabled = true; input.classList.remove('incorrect'); }
    } else if (item.kind === 'free') {
      const val = String(answer == null ? '' : answer).trim();
      if (!val) return;
      const input = document.getElementById(`${cardId}-input`);
      if (input && input.dataset.lastAttempt === val) { window.PracticeStage?.report(cardId, { correct: false, repeat: true, retry: true, target: input }); return; }
      if (input) input.dataset.lastAttempt = val;
      isCorrect = ProblemEngine.checkAnswer(val, prob.accept, prob.type, prob.tolerance);
      if (!isCorrect && document.getElementById(`${cardId}-solution`)) {
        const count = ui.miss(cardId);
        words = ProblemEngine.typical(prob, val) || ui.slip(val, prob.accept, prob.type, prob.tolerance) || (count === 1 && prob.wrongHint) || '';
        if (input) input.classList.add('incorrect');
        if (count < ui.TRIES) {
          GameState.recordWrongAnswer();
          const next = ui.afterMiss(cardId, prob, words, count);
          ui.fill(`${cardId}-incorrect-text`, next.say);
          document.getElementById(`${cardId}-incorrect`)?.classList.add('show');
          window.PracticeStage?.report(cardId, { ...next, target: input });
          setTimeout(renderAllMath, 50);
          return;
        }
      }
      if (input) {
        input.disabled = true;
        input.classList.remove('incorrect');
        if (isCorrect) input.classList.add('correct');
        else if (!words) input.classList.add('incorrect');
      }
    } else {
      selected = Number(answer);
      if (!Number.isInteger(selected)) return;
      isCorrect = selected === prob.correctIndex;
    }

    const useSolutionPanel = !isCorrect && item.kind === 'free' && !!document.getElementById(`${cardId}-solution`);
    let say = '';
    if (useSolutionPanel) {
      const links = lessonLinksHtml(item.moduleId, item.topicId);
      say = `${words ? `<p>${words}</p>` : ''}${prob.solution || `<p>The answer is <strong>${ui.acceptedText(prob.accept)}</strong>.</p>${prob.explanation ? `<p>${prob.explanation}</p>` : ''}`}${links}`;
    } else {
      say = settleCard({ id: cardId, kind: item.kind, prob, selected, correct: isCorrect, asked, moduleId: item.moduleId, topicId: item.topicId });
    }

    card.dataset.answered = 'true';
    const conf = consumeConfidence(cardId);
    const isRecovery = window.ReviewEngine && typeof ReviewEngine.isRecoveryAttempt === 'function'
      ? ReviewEngine.isRecoveryAttempt(item.moduleId, item.topicId, item.field, item.index)
      : false;

    if (window.ReviewEngine && typeof ReviewEngine.recordAttempt === 'function') {
      const entry = { topicId: item.topicId, moduleId: item.moduleId, field: item.field, index: item.index, correct: isCorrect };
      if (conf !== null) entry.conf = conf;
      ReviewEngine.recordAttempt(entry);
    }

    recordEngineTelemetry({
      moduleId: item.moduleId,
      topicId: item.topicId,
      field: item.field,
      index: item.index,
      difficulty: prob.difficulty || 'medium',
      correct: isCorrect,
      latencyMs: getEngineLatencyMs(cardId),
      hintUsed,
      conf,
      abandoned: false
    });

    const updatedProg = EngagementEngine.recordSeasonItem(seasonalSession.season.id, item.itemId, isCorrect);
    let xp = 0;
    if (isCorrect) {
      const typeByKind = item.kind === 'qc' ? 'quantComparison'
        : item.kind === 'free' ? 'freeResponse'
        : item.kind === 'strategy' ? 'strategy'
        : 'mcq';
      xp = GameState.recordCorrectAnswer(prob.difficulty || 'medium', typeByKind, item.topicId, item.moduleId).xpGained;
      GameState.showXPGain(xp);
      evaluateEngineBonus({
        moduleId: item.moduleId,
        topicId: item.topicId,
        field: item.field,
        difficulty: prob.difficulty || 'medium',
        hintUsed,
        isRecovery
      });
    } else {
      if (item.kind === 'strategy' && typeof GameState.recordConceptualFeat === 'function') {
        GameState.recordConceptualFeat('strategyStreak', 0);
      }
      if (!asked) GameState.recordWrongAnswer();
    }

    const progText = document.getElementById('season-progress-text');
    if (progText && updatedProg) progText.textContent = seasonNote(updatedProg, seasonalSession.season);
    if (useSolutionPanel) {
      ui.openSolution(cardId, say);
    } else {
      window.PracticeStage?.report(cardId, { correct: isCorrect, final: true, asked, xp, target: asked ? null : itemTarget(cardId, selected), say });
    }
    setTimeout(renderAllMath, 50);
  }

  function toggleStreakPause() {
    if (typeof GameState.getStreakStatus !== 'function') return;
    const status = GameState.getStreakStatus();
    if (status && status.paused) {
      if (typeof GameState.resumeStreak === 'function') GameState.resumeStreak();
      showToast('Streak resumed');
    } else {
      if (typeof GameState.pauseStreak === 'function') GameState.pauseStreak();
      showToast('Streak paused');
    }
    updateShell();
    renderWelcome();
  }

  function buildSnapshotCode() {
    if (!window.EngagementEngine || typeof EngagementEngine.exportStudySnapshot !== 'function') return '';
    const stats = getCompletionStats();
    const gs = GameState.getState();
    const masteredCount = Object.values(gs.topicMastery || {}).filter(t => t && t.score >= 100).length;
    const cal = window.ReviewEngine && typeof ReviewEngine.getCalibrationGap === 'function'
      ? ReviewEngine.getCalibrationGap()
      : { gap: null };
    const season = typeof EngagementEngine.getCurrentSeason === 'function'
      ? EngagementEngine.getCurrentSeason()
      : { id: '' };
    const seasonProg = season.id && typeof EngagementEngine.getSeasonProgress === 'function'
      ? EngagementEngine.getSeasonProgress(season.id)
      : { solvedCount: 0 };
    return EngagementEngine.exportStudySnapshot({
      completedTopics: stats.done,
      totalTopics: stats.total,
      masteredCount,
      accuracy: GameState.getAccuracy(),
      calibrationGap: cal ? cal.gap : null,
      seasonId: season.id,
      seasonSolved: seasonProg.solvedCount || 0,
      streakDays: GameState.getStreakDays()
    });
  }

  function showSnapshotTools() {
    const content = enterView({ path: '/snapshot', title: 'Study Snapshot' });
    disposeVisualizations();
    if (!window.EngagementEngine || typeof EngagementEngine.exportStudySnapshot !== 'function') {
      content.innerHTML = '<div class="view-head"><h1>Study snapshot</h1><p>Snapshots could not load. Reload the page to try again.</p></div>';
      return;
    }
    const code = buildSnapshotCode();
    const mine = EngagementEngine.verifyStudySnapshot(code).snapshot;
    content.innerHTML = `<div class="atlas-read">
      <header class="view-head"><h1>Study snapshot</h1><p>A short code that shows a study partner where you are. It holds the totals below and today's date. It leaves out your name, your notes, and your answers.</p></header>
      <section class="snap-part"><h2>Your snapshot</h2>
        <label class="snap-label" for="snapshot-export-code">Your code</label>
        <textarea id="snapshot-export-code" class="snap-code" readonly rows="4" onfocus="this.select()">${escHtml(code)}</textarea>
        <button type="button" class="btn btn-primary" onclick="MathEngine.copyStudySnapshot()">Copy the code</button>
        ${mine ? `<h3>What the code holds</h3>${snapshotFacts(mine)}` : ''}</section>
      <section class="snap-part"><h2>Read a partner's snapshot</h2>
        <label class="snap-label" for="snapshot-import-code">Your partner's code</label>
        <textarea id="snapshot-import-code" class="snap-code" rows="4" spellcheck="false" autocomplete="off"></textarea>
        <button type="button" class="btn" onclick="MathEngine.verifyPastedSnapshot()">Read the code</button>
        <div id="snapshot-verify-result" class="snap-result" role="status"></div></section>
      <section class="atlas-note"><h2>What a snapshot cannot do</h2>
        <p>The check finds a code that was cut short or mistyped. It cannot prove who made the code. A snapshot is also not a backup: it cannot restore your progress.</p>
        <p><button type="button" class="link" onclick="MathEngine.showProgressTools()">Save or restore your progress</button></p></section>
    </div>`;
  }

  function snapshotFacts(s) {
    const points = s.calibrationGap === null ? null : Math.round(s.calibrationGap * 100);
    const rows = [['Topics completed', `${s.completedTopics} of ${s.totalTopics}`], ['Topics mastered', s.masteredCount], ['Accuracy', s.accuracy ? `${s.accuracy}%` : '0%, or no answers yet'],
      ['Confidence compared with results', points === null ? 'No rated answers yet' : !points ? 'Equal' : `${plural(Math.abs(points), 'point')} ${points > 0 ? 'higher' : 'lower'}`], ['Study days in a row', s.streakDays], ['Six-week set', `${s.seasonSolved} solved`]];
    return `<dl class="ref-terms snap-facts">${rows.map(([name, value]) => `<div><dt>${name}</dt><dd>${escHtml(String(value))}</dd></div>`).join('')}</dl>`;
  }

  function copyStudySnapshot() {
    const el = document.getElementById('snapshot-export-code');
    const code = el ? el.value : buildSnapshotCode();
    if (!code) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(code).then(
        () => showToast('Snapshot code copied'),
        () => showToast('Select the code text and copy manually')
      );
      return;
    }
    showToast('Select the code text and copy manually');
  }

  function verifyPastedSnapshot() {
    const input = document.getElementById('snapshot-import-code');
    const out = document.getElementById('snapshot-verify-result');
    if (!out || !window.EngagementEngine || typeof EngagementEngine.verifyStudySnapshot !== 'function') return;
    const result = EngagementEngine.verifyStudySnapshot(input ? input.value : '');
    out.innerHTML = result.valid && result.snapshot
      ? `<h3>Snapshot from ${escHtml(result.snapshot.date)}</h3>${snapshotFacts(result.snapshot)}`
      : `<p class="snap-error">${escHtml(result.error || 'This code could not be read.')} Copy the whole code and try again.</p>`;
  }

  function clearLocalTelemetry() {
    if (window.TelemetryAdaptive && typeof TelemetryAdaptive.clearData === 'function') {
      TelemetryAdaptive.clearData();
    } else {
      try { localStorage.removeItem(TELEMETRY_STORAGE_KEY); } catch (e) { /* silent */ }
    }
    closeProgressTools();
    refreshView();
    showToast('Local telemetry cleared');
  }

  /* ============================================================
     PUBLIC API
     ============================================================ */
  return {
    init,
    navigateTo,
    goHome,
    toggleStep,
    revealAllSteps,
    checkAnswer,
    showHint,
    showStudyWay,
    markTopicComplete,
    showToast,
    renderAllMath,
    toggleWhyBox,
    showDrillSelector,
    showDailyChallenge,
    showAchievements,
    switchMode,
    checkDailyProblem,
    solveDaily,
    showSolution,
    flipCard,
    rateCard,
    renderGraphExplorer,
    switchBackgroundTab,
    showMiniGames,
    showProgressTools,
    showApp,
    closeProgressTools,
    exportProgressFile,
    openImportProgressDialog,
    importProgressFile,
    scrollToLessonSection,
    toggleContents: button => toggleContents(button),
    updateIntuitionLab,
    revealStepReasoning,
    showReviewSession,
    reviewAnswerMCQ,
    reviewAnswerQC,
    reviewAnswerStrategy,
    reviewAnswerFree,
    reviewReveal,
    showLearningScience,
    showLearningPath,
    showQuickSession,
    showSkillTree,
    showSeasonalChallenge,
    answerSeasonalItem,
    answerQuickItem,
    toggleStreakPause,
    showSnapshotTools,
    copyStudySnapshot,
    verifyPastedSnapshot,
    clearLocalTelemetry,
    showGlossary,
    filterGlossary,
    toggleSidebarCollapse,
    toggleCategory,
    toggleTheme,
    openReference,
    showHelp,
    showOnboarding,
    onboardingStep,
    closeSheet: () => closeSheet(),
    showCourse,
    showPractice,
    setChrome
  };
})();
if (typeof window !== 'undefined') window.MathEngine = MathEngine;

/* Initialize on DOM ready */
document.addEventListener('DOMContentLoaded', () => {
  MathEngine.init();
});
