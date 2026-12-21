/* Local telemetry & adaptive engine tests. Run: node --test tests/telemetry_adaptive.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const STORAGE_KEY = 'math_hero_telemetry';
const plain = value => JSON.parse(JSON.stringify(value));

function createHarness(options = {}) {
  let now = options.startMs != null ? options.startMs : Date.UTC(2026, 9, 10, 12, 0, 0);
  const storage = new Map();
  if (options.rawSaved !== undefined) {
    storage.set(STORAGE_KEY, options.rawSaved);
  } else if (options.saved !== undefined) {
    storage.set(STORAGE_KEY, JSON.stringify(options.saved));
  }

  class TestDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : [now]));
    }
    static now() {
      return now;
    }
  }

  const localStorageMock = options.blockedStorage
    ? {
        getItem() { throw new Error('SecurityError: storage blocked'); },
        setItem() { throw new Error('SecurityError: storage blocked'); },
        removeItem() { throw new Error('SecurityError: storage blocked'); }
      }
    : {
        getItem: key => (storage.has(key) ? storage.get(key) : null),
        setItem: (key, value) => { storage.set(key, String(value)); },
        ...(options.omitRemoveItem ? {} : { removeItem: key => { storage.delete(key); } })
      };

  const sandbox = {
    Date: TestDate,
    localStorage: localStorageMock
  };
  sandbox.window = sandbox;

  const source = fs.readFileSync(path.join(__dirname, '../js/telemetry_adaptive.js'), 'utf8');
  vm.runInNewContext(source, sandbox);
  sandbox.TelemetryAdaptive.init();

  return {
    telemetry: sandbox.TelemetryAdaptive,
    storage,
    now: () => now,
    setNow: ms => { now = ms; },
    advanceMs: ms => { now += ms; },
    advanceSec: sec => { now += sec * 1000; }
  };
}

function sampleModules() {
  return [
    {
      id: 'mod-a',
      title: 'Calculus A',
      topics: [
        { id: 'limits', title: 'Limits A' },
        { id: 'derivatives', title: 'Derivatives A' },
        { id: 'integrals', title: 'Integrals A' }
      ]
    },
    {
      id: 'mod-b',
      title: 'Calculus B',
      topics: [
        { id: 'limits', title: 'Limits B' },
        { id: 'series', title: 'Series B' }
      ]
    },
    {
      id: 'mod-c',
      title: 'Linear Algebra',
      topics: [
        { id: 'vectors', title: 'Vectors' },
        { id: 'eigen', title: 'Eigenvalues' }
      ]
    }
  ];
}

test('resilient under blocked localStorage and malformed JSON', () => {
  const blocked = createHarness({ blockedStorage: true });
  assert.doesNotThrow(() => blocked.telemetry.startSession('study'));
  assert.doesNotThrow(() => blocked.telemetry.recordAttempt({
    moduleId: 'mod-a', topicId: 'limits', field: 'exercises', index: 0,
    difficulty: 'medium', correct: true, latencyMs: 1200, hintUsed: false, conf: 2
  }));
  assert.equal(blocked.telemetry.getSuccessRate('mod-a', 'limits').rate, 1);
  assert.doesNotThrow(() => blocked.telemetry.endSession('completed'));
  assert.doesNotThrow(() => blocked.telemetry.clearData());

  const corrupt = createHarness({ rawSaved: '{not valid json[[[' });
  const data = corrupt.telemetry.getData();
  assert.equal(data.schemaVersion, 1);
  assert.deepEqual(plain(data.events), []);
  assert.deepEqual(plain(data.sessions), []);
  assert.deepEqual(plain(data.topicRolling), {});
  assert.equal(data.activeSession, null);
});

test('malformed saved fields normalize safely and drop invalid bare topic keys', () => {
  const h = createHarness({
    saved: {
      events: [null, 'bad', { t: 'nope' }, { t: 1000, moduleId: 'm', topicId: 't', correct: true, latencyMs: -50, conf: 9 }],
      sessions: [null, { startedAt: 1000, endedAt: 999999999 }],
      topicRolling: {
        'limits': [1, 1, 1],
        'mod-a::limits': [1, 'x', 2, 0, 1],
        'mod-b::bad': 'not-an-array'
      },
      activeSession: 'broken'
    }
  });
  const data = h.telemetry.getData();
  assert.equal(data.events.length, 1);
  assert.equal(data.events[0].latencyMs, 0);
  assert.equal(data.events[0].conf, 3);
  assert.equal(data.sessions.length, 1);
  assert.equal(data.sessions[0].durationSec, 7200);
  assert.deepEqual(plain(Object.keys(data.topicRolling)), ['mod-a::limits']);
  assert.deepEqual(plain(data.topicRolling['mod-a::limits']), [1, 0, 1]);
  assert.equal(data.activeSession, null);
});

test('duplicate topic IDs are isolated strictly by moduleId::topicId and missing module never collapses', () => {
  const h = createHarness();
  for (let i = 0; i < 4; i += 1) {
    h.telemetry.recordAttempt({
      moduleId: 'mod-a', topicId: 'limits', field: 'exercises', index: i,
      correct: true, latencyMs: 1000, hintUsed: false, conf: 3
    });
    h.telemetry.recordAttempt({
      moduleId: 'mod-b', topicId: 'limits', field: 'exercises', index: i,
      correct: false, latencyMs: 4000, hintUsed: true, conf: 1
    });
  }
  // Missing moduleId or topicId must not write into topicRolling or collide.
  h.telemetry.recordAttempt({ topicId: 'limits', correct: true, latencyMs: 500 });
  h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: '', correct: true, latencyMs: 500 });

  const data = h.telemetry.getData();
  assert.deepEqual(plain(Object.keys(data.topicRolling).sort()), ['mod-a::limits', 'mod-b::limits']);
  assert.deepEqual(plain(h.telemetry.getSuccessRate('mod-a', 'limits')), { rate: 1, samples: 4 });
  assert.deepEqual(plain(h.telemetry.getSuccessRate('mod-b', 'limits')), { rate: 0, samples: 4 });
  assert.deepEqual(plain(h.telemetry.getSuccessRate(null, 'limits')), { rate: null, samples: 0 });
  assert.deepEqual(plain(h.telemetry.getTopicHintRate('mod-a', 'limits')), { rate: 0, samples: 4 });
  assert.deepEqual(plain(h.telemetry.getTopicHintRate('mod-b', 'limits')), { rate: 1, samples: 4 });
  assert.equal(h.telemetry.getAverageLatencyMs('mod-a', 'limits'), 1000);
  assert.equal(h.telemetry.getAverageLatencyMs('mod-b', 'limits'), 4000);
  assert.equal(h.telemetry.getAverageLatencyMs(null, 'limits'), null);
});

test('latencyMs and conf are clamped accurately and invalid values become null', () => {
  const h = createHarness();
  h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 't1', correct: true, latencyMs: -25, conf: -3 });
  h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 't1', correct: true, latencyMs: 2500, conf: 10 });
  h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 't1', correct: true, latencyMs: NaN, conf: 'high' });

  const events = h.telemetry.getData().events;
  assert.equal(events[0].latencyMs, 0);
  assert.equal(events[0].conf, 0);
  assert.equal(events[1].latencyMs, 2500);
  assert.equal(events[1].conf, 3);
  assert.equal(events[2].latencyMs, null);
  assert.equal(events[2].conf, null);
  assert.equal(h.telemetry.getAverageLatencyMs('mod-a', 't1'), 1250);
});

test('caps enforced: events (300), topicRolling (20), sessions (60), idle session duration (7200s)', () => {
  const h = createHarness();
  for (let i = 0; i < 350; i += 1) {
    h.telemetry.recordAttempt({
      moduleId: 'mod-a', topicId: 'limits', correct: i >= 330, latencyMs: i
    });
  }
  const afterEvents = h.telemetry.getData();
  assert.equal(afterEvents.events.length, 300);
  assert.equal(afterEvents.events[0].latencyMs, 50);
  assert.equal(afterEvents.events[299].latencyMs, 349);
  assert.equal(afterEvents.topicRolling['mod-a::limits'].length, 20);
  assert.deepEqual(plain(h.telemetry.getSuccessRate('mod-a', 'limits')), { rate: 1, samples: 20 });

  for (let s = 0; s < 65; s += 1) {
    h.telemetry.startSession('study');
    h.advanceSec(s === 64 ? 20000 : 120);
    h.telemetry.endSession('completed');
  }
  const afterSessions = h.telemetry.getData();
  assert.equal(afterSessions.sessions.length, 60);
  assert.equal(afterSessions.sessions[59].durationSec, 7200);
  assert.equal(afterSessions.activeSession, null);
});

test('adaptive difficulty thresholds, minimum sample guard, and faded recommendation', () => {
  const h = createHarness();

  // < 4 samples -> always medium, never faded
  for (let i = 0; i < 3; i += 1) {
    h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'few-correct', correct: true });
    h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'few-wrong', correct: false });
  }
  assert.equal(h.telemetry.pickDifficulty('m', 'few-correct'), 'medium');
  assert.equal(h.telemetry.pickDifficulty('m', 'few-wrong'), 'medium');
  assert.equal(h.telemetry.shouldRecommendFaded('m', 'few-wrong'), false);

  // > 0.85 -> hard (6/7 = 0.857...)
  for (let i = 0; i < 6; i += 1) h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'high', correct: true });
  h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'high', correct: false });
  assert.equal(h.telemetry.pickDifficulty('m', 'high'), 'hard');
  assert.equal(h.telemetry.shouldRecommendFaded('m', 'high'), false);

  // 0.72..0.85 inclusive -> medium (4/5 = 0.80, and 18/25 -> capped 20 window check with 3/4 = 0.75)
  for (let i = 0; i < 3; i += 1) h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'hold', correct: true });
  h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'hold', correct: false });
  assert.equal(h.telemetry.pickDifficulty('m', 'hold'), 'medium');
  assert.equal(h.telemetry.shouldRecommendFaded('m', 'hold'), false);

  // Exact boundary 0.85 (17/20) -> medium (must be strictly > 0.85 for hard)
  for (let i = 0; i < 17; i += 1) h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'edge85', correct: true });
  for (let i = 0; i < 3; i += 1) h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'edge85', correct: false });
  assert.equal(h.telemetry.pickDifficulty('m', 'edge85'), 'medium');

  // < 0.72 -> easy + shouldRecommendFaded === true (2/4 = 0.50)
  for (let i = 0; i < 2; i += 1) h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'low', correct: true });
  for (let i = 0; i < 2; i += 1) h.telemetry.recordAttempt({ moduleId: 'm', topicId: 'low', correct: false });
  assert.equal(h.telemetry.pickDifficulty('m', 'low'), 'easy');
  assert.equal(h.telemetry.shouldRecommendFaded('m', 'low'), true);
});

test('global getSuccessRate uses last 20 non-abandoned events and abandonment does not count as completed', () => {
  const h = createHarness();
  h.telemetry.startSession('practice');
  for (let i = 0; i < 20; i += 1) {
    h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 'limits', correct: true });
  }
  h.telemetry.recordAbandonment('mod-a', 'limits', 'closed-tab');
  assert.deepEqual(plain(h.telemetry.getSuccessRate()), { rate: 1, samples: 20 });
  assert.deepEqual(plain(h.telemetry.getSuccessRate('mod-a', 'limits')), { rate: 1, samples: 20 });
  const stats = h.telemetry.getSessionStats();
  assert.equal(stats.atomsCompleted, 20);
  assert.equal(stats.attempted, 20);
  assert.equal(stats.correct, 20);
});

test('getTodayMinutes and getSessionStats stopping cues at 5 atoms and 900s', () => {
  const startToday = Date.UTC(2026, 9, 10, 10, 0, 0);
  const yesterday = startToday - 86400000;
  const h = createHarness({ startMs: yesterday });

  // Yesterday's session should not count toward today.
  h.telemetry.startSession('study');
  h.advanceSec(1800);
  h.telemetry.endSession('completed');

  h.setNow(startToday);
  h.telemetry.startSession('study');
  h.advanceSec(600); // 10 min completed today
  h.telemetry.endSession('completed');

  // Inactive stats
  assert.deepEqual(plain(h.telemetry.getSessionStats()), {
    active: false, mode: null, atomsCompleted: 0, elapsedSec: 0,
    correct: 0, attempted: 0, accuracy: null, stoppingCueDue: false
  });
  assert.equal(h.telemetry.getTodayMinutes(), 10);

  // Active session: stoppingCueDue false before 5 atoms / 900s
  h.telemetry.startSession('review');
  for (let i = 0; i < 4; i += 1) {
    h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 'limits', correct: i < 3 });
  }
  let stats = h.telemetry.getSessionStats();
  assert.equal(stats.active, true);
  assert.equal(stats.mode, 'review');
  assert.equal(stats.atomsCompleted, 4);
  assert.equal(stats.accuracy, 0.75);
  assert.equal(stats.stoppingCueDue, false);

  // 5th atom triggers stopping cue
  h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 'limits', correct: true });
  stats = h.telemetry.getSessionStats();
  assert.equal(stats.atomsCompleted, 5);
  assert.equal(stats.stoppingCueDue, true);

  // Time-only stopping cue at 900s and today minutes accumulation
  h.telemetry.endSession('paused');
  h.telemetry.startSession('study');
  h.advanceSec(899);
  assert.equal(h.telemetry.getSessionStats().stoppingCueDue, false);
  h.advanceSec(1);
  assert.equal(h.telemetry.getSessionStats().stoppingCueDue, true);
  assert.equal(h.telemetry.getTodayMinutes(), 25); // 10m + 15m

  // Idle-tab cap at 7200s for active session inside getTodayMinutes
  h.advanceSec(10000);
  assert.equal(h.telemetry.getTodayMinutes(), 130); // 10m + 120m cap
});

test('getNextSteps enforces review, progression, anti-filter-bubble cross-module stretch, and uniqueness', () => {
  const modules = sampleModules();
  const h = createHarness();

  // Touch mod-a and mod-b so mod-c is untouched and should be favored for stretch.
  h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 'limits', correct: false });
  h.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 'limits', correct: false });
  h.advanceSec(60);
  h.telemetry.recordAttempt({ moduleId: 'mod-b', topicId: 'limits', correct: true });

  const stepsWithWeak = h.telemetry.getNextSteps(modules, 3, {
    currentModuleId: 'mod-a',
    progress: { 'mod-a::limits': true }
  });
  assert.equal(stepsWithWeak.length, 3);
  assert.equal(stepsWithWeak[0].kind, 'review');
  assert.equal(stepsWithWeak[0].moduleId, 'mod-a');
  assert.equal(stepsWithWeak[0].topicId, 'limits');
  assert.equal(stepsWithWeak[1].kind, 'progression');
  assert.equal(stepsWithWeak[1].moduleId, 'mod-a');
  assert.equal(stepsWithWeak[1].topicId, 'derivatives');
  assert.equal(stepsWithWeak[2].kind, 'stretch');
  assert.equal(stepsWithWeak[2].moduleId, 'mod-c');

  // Verify no duplicates
  const keys = new Set(stepsWithWeak.map(s => `${s.moduleId}::${s.topicId}`));
  assert.equal(keys.size, 3);

  // DueQueue overrides weak topic for Slot 1, and duplicate topic IDs across modules stay distinct
  const stepsWithDue = h.telemetry.getNextSteps(modules, 3, {
    currentModuleId: 'mod-a',
    dueQueue: [{ moduleId: 'mod-b', topicId: 'limits' }],
    progress: { 'mod-a::limits': true }
  });
  assert.equal(stepsWithDue.length, 3);
  assert.equal(stepsWithDue[0].kind, 'review');
  assert.equal(stepsWithDue[0].moduleId, 'mod-b');
  assert.equal(stepsWithDue[0].topicId, 'limits');
  assert.equal(stepsWithDue[1].kind, 'progression');
  assert.equal(stepsWithDue[1].moduleId, 'mod-a');
  assert.equal(stepsWithDue[1].topicId, 'derivatives');
  assert.equal(stepsWithDue[2].kind, 'stretch');
  assert.equal(stepsWithDue[2].moduleId, 'mod-c');

  // Even without dueQueue or weak topics, stretch still pulls from another module
  const clean = createHarness();
  const cleanSteps = clean.telemetry.getNextSteps(modules, 3, { currentModuleId: 'mod-a' });
  assert.equal(cleanSteps.length, 3);
  assert.ok(cleanSteps.some(s => s.kind === 'stretch' && s.moduleId !== 'mod-a'));
  assert.equal(new Set(cleanSteps.map(s => `${s.moduleId}::${s.topicId}`)).size, 3);
});

test('export/import round-trip, malformed import rejection, immutable getData, and clearData', () => {
  const h = createHarness();
  h.telemetry.startSession('study');
  h.telemetry.recordAttempt({
    moduleId: 'mod-a', topicId: 'limits', field: 'exercises', index: 0,
    difficulty: 'medium', correct: true, latencyMs: 1500, hintUsed: true, conf: 2
  });
  h.advanceSec(300);
  h.telemetry.endSession('completed');

  const exported = h.telemetry.exportData();
  const snapshot = h.telemetry.getData();
  snapshot.events.push({ fake: true });
  assert.equal(h.telemetry.getData().events.length, 1, 'getData returns deep clone');

  // Reject non-object imports without wiping existing state
  assert.equal(h.telemetry.importData(null), false);
  assert.equal(h.telemetry.importData('corrupt'), false);
  assert.equal(h.telemetry.importData([]), false);
  assert.equal(h.telemetry.getData().events.length, 1);

  // Import into a fresh harness
  const dest = createHarness();
  assert.equal(dest.telemetry.importData(exported), true);
  assert.deepEqual(plain(dest.telemetry.getData()), plain(exported));

  // clearData wipes both memory and localStorage
  dest.telemetry.clearData();
  assert.deepEqual(plain(dest.telemetry.getData()), {
    schemaVersion: 1, events: [], sessions: [], topicRolling: {}, activeSession: null
  });
  assert.equal(dest.storage.has(STORAGE_KEY), false);

  // clearData works cleanly even if localStorage lacks removeItem
  const noRemove = createHarness({ omitRemoveItem: true });
  noRemove.telemetry.recordAttempt({ moduleId: 'mod-a', topicId: 'limits', correct: true });
  noRemove.telemetry.clearData();
  noRemove.telemetry.load();
  assert.equal(noRemove.telemetry.getData().events.length, 0);
});
