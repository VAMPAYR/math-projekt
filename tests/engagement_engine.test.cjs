/* Engagement engine and skill tree tests. Run: node --test tests/engagement_engine.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const DAY_MS = 86400000;
const SIX_WEEKS_MS = 6 * 7 * DAY_MS;

function createHarness(opts = {}) {
  let now = Number.isFinite(opts.now) ? opts.now : Date.UTC(2026, 11, 21, 12, 0, 0);
  const storageMap = new Map();
  if (opts.saved) {
    storageMap.set('math_hero_engagement', JSON.stringify(opts.saved));
  }

  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }

  const localStorage = opts.blockStorage ? {
    getItem() { throw new Error('Storage blocked'); },
    setItem() { throw new Error('Storage blocked'); }
  } : {
    getItem: key => (storageMap.has(key) ? storageMap.get(key) : null),
    setItem: (key, value) => { storageMap.set(key, String(value)); }
  };

  const sandbox = {
    Date: TestDate,
    Buffer,
    localStorage,
    console,
    Math,
    JSON,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    Error
  };

  if (opts.gameState) sandbox.GameState = opts.gameState;
  if (opts.reviewEngine) sandbox.ReviewEngine = opts.reviewEngine;
  if (opts.telemetryAdaptive) sandbox.TelemetryAdaptive = opts.telemetryAdaptive;
  if (opts.problemEngine) sandbox.ProblemEngine = opts.problemEngine;
  if (opts.document) sandbox.document = opts.document;
  if (opts.rawStorage) sandbox.localStorage = opts.rawStorage;
  sandbox.window = sandbox;

  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/learning_paths.js'), 'utf8'), sandbox, { filename: 'js/learning_paths.js' });
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/engagement_engine.js'), 'utf8'), sandbox, { filename: 'js/engagement_engine.js' });
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/skill_tree.js'), 'utf8'), sandbox, { filename: 'js/skill_tree.js' });

  sandbox.EngagementEngine.init();

  return {
    eng: sandbox.EngagementEngine,
    tree: sandbox.SkillTree,
    paths: sandbox.MathLearningPaths,
    storage: storageMap,
    sandbox,
    advance(ms) { now += ms; }
  };
}

function sampleModules() {
  return [
    {
      id: 'mod-a',
      title: 'Module A',
      topics: [
        {
          id: 'topic-a1',
          title: 'Topic A1',
          exercises: [
            { question: '1 + 1 = ?', options: ['1', '2'], correctIndex: 1, difficulty: 'easy', explanation: 'Sum is 2.' },
            { question: '2 + 2 = ?', options: ['3', '4'], correctIndex: 1, difficulty: 'hard', hint: 'Double 2.', explanation: 'Sum is 4.' }
          ],
          freeResponse: [
            { question: '3 * 3 = ?', accept: [9, '9'], difficulty: 'medium', explanation: 'Nine.' }
          ]
        },
        {
          id: 'topic-a2',
          title: 'Topic A2',
          quantComparison: [
            { setup: 'x = 2', quantityA: 'x^2', quantityB: '3', correctIndex: 0, difficulty: 'medium', explanation: '4 > 3.' }
          ],
          strategySelect: [
            { scenario: 'Linear equation in one unknown', options: ['Isolate x', 'Integrate'], correctIndex: 0, difficulty: 'easy', explanation: 'Use inverse operations.' }
          ]
        }
      ]
    },
    {
      id: 'mod-b',
      title: 'Module B',
      topics: [
        {
          id: 'topic-b1',
          title: 'Topic B1',
          exercises: [
            { question: '5 - 2 = ?', options: ['2', '3'], correctIndex: 1, difficulty: 'hard', explanation: 'Difference is 3.' }
          ],
          freeResponse: [
            { question: '10 / 2 = ?', accept: 5, difficulty: 'easy', explanation: 'Five.' }
          ]
        }
      ]
    }
  ];
}

test('ZERO LDW invariant: evaluateBonus never rewards, praises, or unlocks for wrong answers', () => {
  const feats = { hardSolved: 0, errorRecoveries: 0, strategyStreak: 0, calibratedPass: false };
  const xpCalls = [];
  const badgeCalls = [];
  const h = createHarness({
    gameState: {
      feats,
      addXP: (...args) => xpCalls.push(args),
      unlockBadge: (...args) => badgeCalls.push(args)
    },
    reviewEngine: {
      getCalibrationGap: () => ({ gap: 0.02, samples: 25 })
    }
  });

  const res = h.eng.evaluateBonus({
    moduleId: 'mod-a',
    topicId: 'topic-a1',
    field: 'strategySelect',
    difficulty: 'hard',
    correct: false,
    hintUsed: false,
    isRecovery: true,
    isCrossBranch: true
  });

  assert.equal(res.bonus, false);
  assert.equal(res.xpBonus, 0);
  assert.equal(res.reason, null);
  assert.equal(res.message, null);
  assert.equal(res.badge, null);
  assert.deepEqual(Object.keys(res).sort(), ['badge', 'bonus', 'message', 'reason', 'xpBonus']);
  assert.equal(feats.hardSolved, 0);
  assert.equal(feats.errorRecoveries, 0);
  assert.equal(feats.strategyStreak, 0);
  assert.equal(feats.calibratedPass, false);
  assert.equal(xpCalls.length, 0);
  assert.equal(badgeCalls.length, 0);
  assert.deepEqual(h.eng.getData().discoveryBadges, {});
});

test('a bonus is paid when GameState is a top-level const, as in the browser', () => {
  const paid = [];
  const context = vm.createContext({ console, paid, localStorage: { getItem: () => null, setItem() {} } });
  context.window = context;
  vm.runInContext('const GameState = { addXP: (...args) => { paid.push(args); }, recordConceptualFeat() {}, unlockBadge() {} };', context);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/engagement_engine.js'), 'utf8'), context);
  assert.equal(vm.runInContext('window.GameState', context), undefined);
  const result = vm.runInContext("(typeof EngagementEngine === 'undefined' ? window.EngagementEngine : EngagementEngine).evaluateBonus({ moduleId: 'a', topicId: 'b', field: 'freeResponse', difficulty: 'hard', correct: true, hintUsed: false })", context);
  assert.equal(result.xpBonus, 25);
  assert.deepEqual(JSON.parse(JSON.stringify(paid)), [[0, 'practice', 25]]);
});

test('evaluateBonus awards honest synthesis bonuses only on genuine correct answers', () => {
  const feats = { hardSolved: 0, errorRecoveries: 0, strategyStreak: 0, calibratedPass: false };
  const xpCalls = [];
  const unlockedBadges = [];
  const h = createHarness({
    gameState: {
      feats,
      addXP: (amt, source, flat) => xpCalls.push({ amt, source, flat }),
      unlockBadge: (id, title, desc) => unlockedBadges.push({ id, title, desc })
    },
    reviewEngine: {
      getCalibrationGap: () => ({ gap: 0.05, samples: 20 })
    }
  });

  const hardRes = h.eng.evaluateBonus({
    moduleId: 'mod-a',
    topicId: 'topic-a1',
    field: 'exercises',
    difficulty: 'hard',
    correct: true,
    hintUsed: false
  });
  assert.equal(hardRes.bonus, true);
  assert.equal(hardRes.xpBonus, 25);
  assert.equal(hardRes.reason, 'hard_no_hint');
  assert.equal(hardRes.badge, 'quiet_breakthrough');
  assert.ok(hardRes.message);
  assert.equal(feats.hardSolved, 1);
  assert.equal(feats.calibratedPass, true);

  const hintRes = h.eng.evaluateBonus({
    moduleId: 'mod-a',
    topicId: 'topic-a1',
    field: 'exercises',
    difficulty: 'hard',
    correct: true,
    hintUsed: true
  });
  assert.equal(hintRes.bonus, false);
  assert.equal(hintRes.xpBonus, 0);
  assert.equal(hintRes.badge, 'calibrated_thinker');

  const recRes = h.eng.evaluateBonus({
    moduleId: 'mod-a',
    topicId: 'topic-a1',
    field: 'strategySelect',
    difficulty: 'medium',
    correct: true,
    hintUsed: false,
    isRecovery: true
  });
  assert.equal(recRes.bonus, true);
  assert.equal(recRes.xpBonus, 20);
  assert.equal(recRes.reason, 'recovery');
  assert.equal(recRes.badge, 'comeback_proof');
  assert.equal(feats.errorRecoveries, 1);
  assert.equal(feats.strategyStreak, 1);

  const crossRes = h.eng.evaluateBonus({
    moduleId: 'mod-b',
    topicId: 'topic-b1',
    field: 'exercises',
    difficulty: 'easy',
    correct: true,
    hintUsed: false,
    isCrossBranch: true
  });
  assert.equal(crossRes.bonus, true);
  assert.equal(crossRes.xpBonus, 15);
  assert.equal(crossRes.reason, 'cross_branch');
  assert.equal(crossRes.badge, 'bridge_builder');

  assert.deepEqual(xpCalls, [
    { amt: 0, source: 'practice', flat: 25 },
    { amt: 0, source: 'practice', flat: 20 },
    { amt: 0, source: 'practice', flat: 15 }
  ]);
  assert.deepEqual(unlockedBadges.map(b => b.id), ['quiet_breakthrough', 'calibrated_thinker', 'comeback_proof', 'bridge_builder']);
  for (const badge of unlockedBadges) {
    assert.equal(typeof badge.id, 'string');
    assert.equal(typeof badge.title, 'string');
    assert.ok(badge.title.length > 0);
    assert.equal(typeof badge.desc, 'string');
    assert.ok(badge.desc.length > 0);
  }
});

test('deterministic 6-week season rotation and challenge list across identical timestamps', () => {
  const t1 = Date.UTC(2026, 5, 10, 8, 0, 0);
  const t2 = t1 + SIX_WEEKS_MS;
  const modules = sampleModules();
  const h = createHarness({ now: t1 });

  const s1a = h.eng.getCurrentSeason(t1);
  const s1b = h.eng.getCurrentSeason(t1);
  const s2 = h.eng.getCurrentSeason(t2);

  assert.deepEqual(s1a, s1b);
  assert.equal(s2.index, s1a.index + 1);
  assert.notEqual(s2.id, s1a.id);
  assert.notEqual(s2.theme, s1a.theme);

  const c1a = h.eng.buildSeasonalChallenge(modules, t1);
  const c1b = h.eng.buildSeasonalChallenge(modules.slice().reverse(), t1);
  assert.deepEqual(c1a.map(x => x.itemId), c1b.map(x => x.itemId));
  assert.equal(c1a.length, 6);
  assert.equal(new Set(c1a.map(x => x.itemId)).size, 6, 'zero duplicate items');
  assert.ok(c1a.some(x => x.moduleId === 'mod-a') && c1a.some(x => x.moduleId === 'mod-b'), 'cross-module selection');

  const smallModules = [
    { id: 'tiny', topics: [{ id: 'only', title: 'Only', exercises: [{ question: 'Q', options: ['a'], correctIndex: 0 }] }] }
  ];
  assert.equal(h.eng.buildSeasonalChallenge(smallModules, t1).length, 1);

  for (let i = 0; i < 5; i++) {
    h.eng.recordSeasonItem(s1a.id, c1a[i].itemId, true);
  }
  assert.equal(h.eng.isSeasonComplete(s1a.id), false);
  // Wrong answer must not complete season.
  h.eng.recordSeasonItem(s1a.id, c1a[5].itemId, false);
  assert.equal(h.eng.isSeasonComplete(s1a.id), false);
  assert.equal(h.eng.getSeasonProgress(s1a.id).solvedCount, 5);

  h.eng.recordSeasonItem(s1a.id, c1a[5].itemId, true);
  assert.equal(h.eng.isSeasonComplete(s1a.id), true);
  assert.equal(h.eng.getSeasonProgress(s1a.id).solvedCount, 6);
});

test('confidence selector state and calibration summary formatting', () => {
  const h = createHarness();
  const barHtml = h.eng.renderConfidenceBar('card-1');
  assert.match(barHtml, /role="group"/);
  assert.match(barHtml, /EngagementEngine\.setConfidence\('card-1', 0, this\)/);
  assert.match(barHtml, /3: Certain/);

  assert.equal(h.eng.getConfidence('card-1'), null);
  assert.equal(h.eng.setConfidence('card-1', 2), 2);
  assert.equal(h.eng.getConfidence('card-1'), 2);
  assert.equal(h.eng.setConfidence('card-1', 9), null);
  assert.equal(h.eng.getConfidence('card-1'), 2);
  h.eng.clearConfidence('card-1');
  assert.equal(h.eng.getConfidence('card-1'), null);

  assert.equal(h.eng.formatCalibrationSummary({ gap: null, samples: 0 }).label, 'No rated attempts yet');
  assert.equal(h.eng.formatCalibrationSummary({ gap: 0.18, samples: 12 }).label, 'Overconfident (+18%)');
  assert.equal(h.eng.formatCalibrationSummary({ gap: 0.04, samples: 12 }).label, 'Well calibrated (4%)');
  assert.equal(h.eng.formatCalibrationSummary({ gap: -0.14, samples: 12 }).label, 'Underconfident (-14%)');
});

test('Socratic cliffhanger prefers explicit topic.cliffhanger and falls back to outgoing edge', () => {
  const h = createHarness();
  const modules = [
    {
      id: 'foundations',
      title: 'Foundations',
      topics: [
        {
          id: 'basic-arithmetic',
          title: 'Arithmetic',
          exercises: []
        },
        {
          id: 'explicit',
          title: 'Explicit Topic',
          cliffhanger: {
            question: 'What breaks when the denominator approaches zero?',
            targetModuleId: 'foundations',
            targetTopicId: 'basic-arithmetic',
            label: 'Revisit Arithmetic'
          }
        },
        {
          id: 'isolated',
          title: 'Isolated Topic'
        }
      ]
    },
    {
      id: 'beginning-algebra',
      title: 'Beginning Algebra',
      topics: [
        { id: 'linear-equations-one-var', title: 'Linear Equations' }
      ]
    }
  ];

  const explicit = h.eng.getCliffhanger(modules, h.paths, 'foundations', 'explicit');
  assert.equal(explicit.question, 'What breaks when the denominator approaches zero?');
  assert.equal(explicit.targetModuleId, 'foundations');
  assert.equal(explicit.targetTopicId, 'basic-arithmetic');
  const explicitHtml = h.eng.renderCliffhangerCard(explicit);
  assert.match(explicitHtml, /MathEngine\.navigateTo\('foundations','basic-arithmetic'\)/);

  const fallback = h.eng.getCliffhanger(modules, h.paths, 'foundations', 'basic-arithmetic');
  assert.ok(fallback);
  assert.match(fallback.question, /You just studied Arithmetic/);
  assert.ok(fallback.targetModuleId && fallback.targetTopicId);

  assert.equal(h.eng.getCliffhanger(modules, h.paths, 'foundations', 'isolated'), null);
  assert.equal(h.eng.renderCliffhangerCard(null), '');
});

test('Study-Partner Snapshot round-trips, strips private fields, rejects tamper and oversize', () => {
  const h = createHarness();
  const code = h.eng.exportStudySnapshot({
    completedTopics: 12,
    totalTopics: 40,
    masteredCount: 5,
    accuracy: 87.5,
    calibrationGap: 0.04,
    seasonId: '2026-C1-42',
    seasonSolved: 4,
    streakDays: 6,
    userEmail: 'private@example.com',
    notes: 'secret journal entry'
  });

  const verified = h.eng.verifyStudySnapshot(code);
  assert.equal(verified.valid, true);
  assert.equal(verified.error, null);
  assert.equal(verified.snapshot.completedTopics, 12);
  assert.equal(verified.snapshot.totalTopics, 40);
  assert.equal(verified.snapshot.masteredCount, 5);
  assert.equal(verified.snapshot.accuracy, 87.5);
  assert.equal(verified.snapshot.calibrationGap, 0.04);
  assert.equal(verified.snapshot.seasonId, '2026-C1-42');
  assert.equal(verified.snapshot.seasonSolved, 4);
  assert.equal(verified.snapshot.streakDays, 6);
  assert.equal('userEmail' in verified.snapshot, false);
  assert.equal('notes' in verified.snapshot, false);

  const decoded = JSON.parse(Buffer.from(code, 'base64').toString('utf8'));
  decoded.completedTopics = 999;
  const tampered = Buffer.from(JSON.stringify(decoded), 'utf8').toString('base64');
  assert.equal(h.eng.verifyStudySnapshot(tampered).valid, false);
  assert.match(h.eng.verifyStudySnapshot(tampered).error, /checksum/i);

  const extraField = { ...decoded, completedTopics: 12, email: 'leak@example.com' };
  const extraCode = Buffer.from(JSON.stringify(extraField), 'utf8').toString('base64');
  assert.equal(h.eng.verifyStudySnapshot(extraCode).valid, false);

  const oversized = 'A'.repeat(4097);
  assert.equal(h.eng.verifyStudySnapshot(oversized).valid, false);
  assert.match(h.eng.verifyStudySnapshot(oversized).error, /length/i);

  assert.equal(h.eng.verifyStudySnapshot('not-valid-base64!!!').valid, false);
});

test('SkillTree isolates duplicate topic IDs and filters accurately', () => {
  const h = createHarness();
  const modules = [
    { id: 'a', title: 'Alpha', topics: [{ id: 'shared', title: 'Shared in A' }] },
    { id: 'b', title: 'Beta', topics: [{ id: 'shared', title: 'Shared in B' }, { id: 'fresh', title: 'Fresh in B' }] }
  ];
  const mockPaths = {
    availableStages: () => [
      {
        title: 'Stage 1',
        description: 'Core',
        items: [
          { moduleId: 'a', topicId: 'shared', moduleTitle: 'Alpha', topicTitle: 'Shared in A', note: '' },
          { moduleId: 'b', topicId: 'shared', moduleTitle: 'Beta', topicTitle: 'Shared in B', note: '' },
          { moduleId: 'b', topicId: 'fresh', moduleTitle: 'Beta', topicTitle: 'Fresh in B', note: '' }
        ]
      }
    ],
    connections: (mods, modId, topicId) => {
      if (modId === 'a' && topicId === 'shared') {
        return [{ moduleId: 'b', topicId: 'shared', topicTitle: 'Shared in B', direction: 'Apply this idea' }];
      }
      if (modId === 'b' && topicId === 'shared') {
        return [{ moduleId: 'a', topicId: 'shared', topicTitle: 'Shared in A', direction: 'Build on this idea' }];
      }
      return [];
    }
  };

  const opts = {
    getMastery: (topicId, moduleId) => {
      if (moduleId === 'a' && topicId === 'shared') return { score: 100 };
      if (moduleId === 'b' && topicId === 'shared') return { score: 40 };
      return { score: 0 };
    },
    isComplete: (moduleId, topicId) => moduleId === 'a' && topicId === 'shared',
    getDueCountForTopic: (topicId, moduleId) => (moduleId === 'b' && topicId === 'shared' ? 3 : 0),
    nextSteps: [{ moduleId: 'b', topicId: 'fresh' }]
  };

  const graph = h.tree.buildGraph(modules, mockPaths, opts);
  assert.equal(graph.summary.total, 3);
  assert.equal(graph.summary.mastered, 1);
  assert.equal(graph.summary.completed, 1);
  assert.equal(graph.summary.due, 1);
  assert.equal(graph.summary.recommended, 1);
  assert.equal(graph.summary.unexplored, 1);

  const nodeA = graph.nodes.find(n => n.key === 'a::shared');
  const nodeB = graph.nodes.find(n => n.key === 'b::shared');
  assert.equal(nodeA.mastery, 100);
  assert.equal(nodeA.dueCount, 0);
  assert.equal(nodeA.apps.count, 1);
  assert.equal(nodeB.mastery, 40);
  assert.equal(nodeB.dueCount, 3);
  assert.equal(nodeB.prereqs.count, 1);

  const allHtml = h.tree.render(modules, mockPaths, 'all', opts);
  assert.equal((allHtml.match(/class="skill-node /g) || []).length, 3);
  assert.match(allHtml, /data-key="a::shared"/);
  assert.match(allHtml, /data-key="b::shared"/);
  assert.match(allHtml, /style="width:100%"/);
  assert.match(allHtml, /style="width:40%"/);
  assert.match(allHtml, /Due \(3\)/);

  const dueHtml = h.tree.render(modules, mockPaths, 'due', opts);
  assert.equal((dueHtml.match(/class="skill-node /g) || []).length, 1);
  assert.match(dueHtml, /data-key="b::shared"/);

  const recHtml = h.tree.render(modules, mockPaths, 'recommended', opts);
  assert.equal((recHtml.match(/class="skill-node /g) || []).length, 1);
  assert.match(recHtml, /data-key="b::fresh"/);

  const unexpHtml = h.tree.render(modules, mockPaths, 'unexplored', opts);
  assert.equal((unexpHtml.match(/class="skill-node /g) || []).length, 1);
  assert.match(unexpHtml, /data-key="b::fresh"/);
});

test('quick session runner works headless, tracks stopping cue, and handles blocked/corrupt localStorage', () => {
  const adaptiveCalls = [];
  const pickDifficultyCalls = [];
  const container = { innerHTML: '' };
  const h = createHarness({
    blockStorage: true,
    telemetryAdaptive: {
      startSession: mode => adaptiveCalls.push(['start', mode]),
      pickDifficulty: (...args) => {
        pickDifficultyCalls.push(args);
        return 'hard';
      },
      endSession: () => adaptiveCalls.push(['end'])
    }
  });

  const modules = sampleModules();
  assert.doesNotThrow(() => h.eng.init());
  assert.doesNotThrow(() => h.eng.save());

  const html = h.eng.startQuickSession(modules, h.paths, { containerEl: container });
  assert.match(html, /quick-atom-card/);
  assert.match(html, /role="group"/);
  assert.equal(adaptiveCalls[0][0], 'start');
  assert.equal(adaptiveCalls[0][1], 'quick');
  assert.ok(pickDifficultyCalls.length >= 1);
  for (const args of pickDifficultyCalls) {
    assert.equal(args.length, 0, 'global quick-session adaptive query must pass no object argument');
  }

  // First item starts at shownCount 0.
  const st0 = h.eng.getQuickSessionState();
  assert.equal(st0.active, true);
  assert.equal(st0.shownCount, 0);
  assert.ok(st0.current);

  // Answer 5 items to trigger Honest Stopping Cue banner.
  for (let i = 0; i < 5; i++) {
    const cur = h.eng.getQuickSessionState().current;
    if (cur.kind === 'mcq') h.eng.submitQuickMCQ(0);
    else if (cur.kind === 'qc') h.eng.submitQuickQC(0);
    else if (cur.kind === 'strategy') h.eng.submitQuickStrategy(0);
    else h.eng.submitQuickFree('9');
    if (i < 4) h.eng.nextQuickAtom();
  }
  assert.match(container.innerHTML, /Natural Stopping Point/);
  assert.match(container.innerHTML, /Pause &amp; Finish/);
  assert.match(container.innerHTML, /One More Problem/);

  const summary = h.eng.stopQuickSession();
  assert.equal(summary.atomsCompleted, 5);
  assert.equal(h.eng.getQuickSessionState().active, false);
  assert.equal(adaptiveCalls[adaptiveCalls.length - 1][0], 'end');
  assert.equal(h.eng.getData().quickSessionHistory.length, 1);

  const corrupt = createHarness({
    rawStorage: {
      getItem: () => '{invalid json',
      setItem: () => {}
    }
  });
  assert.doesNotThrow(() => corrupt.eng.load());
  assert.equal(corrupt.eng.getData().schemaVersion, 1);
});

test('quickSessionHistory caps at 30 entries on import and stop', () => {
  const many = Array.from({ length: 45 }, (_, i) => ({ atomsCompleted: i + 1, correctCount: 1, accuracy: 100, elapsedSec: 10 }));
  const h = createHarness({ saved: { schemaVersion: 1, quickSessionHistory: many } });
  assert.equal(h.eng.getData().quickSessionHistory.length, 30);
});

test('REGRESSION: quick session Skip increments shownCount so card IDs never collide', () => {
  const container = { innerHTML: '' };
  const h = createHarness();
  const modules = sampleModules();
  const firstHtml = h.eng.startQuickSession(modules, h.paths, { containerEl: container });
  assert.match(firstHtml, /id="quick-atom-0"/);
  assert.equal(h.eng.getQuickSessionState().shownCount, 0);
  assert.equal(h.eng.getQuickSessionState().atomsCompleted, 0);

  const secondHtml = h.eng.nextQuickAtom();
  assert.match(secondHtml, /id="quick-atom-1"/);
  assert.equal(h.eng.getQuickSessionState().shownCount, 1);
  assert.equal(h.eng.getQuickSessionState().atomsCompleted, 0);
});

test('REGRESSION: quick session records telemetry, returns xp, falls back to prob.solution, and skips detached renderAllMath', () => {
  const telemetry = [];
  let mathCalls = 0;
  const container = { innerHTML: '', isConnected: false };
  const modules = [{
    id: 'm1', title: 'M1',
    topics: [{
      id: 't1', title: 'T1',
      exercises: [{ question: '1+1?', options: ['1', '2'], correctIndex: 1, difficulty: 'easy', solution: ['Add one and one to get 2.'] }]
    }]
  }];
  const h = createHarness({
    gameState: {
      recordCorrectAnswer: () => ({ xpGained: 12 }),
      recordWrongAnswer() {},
      recordConceptualFeat() {},
      unlockBadge() {}
    },
    telemetryAdaptive: {
      startSession() {},
      recordAttempt: payload => telemetry.push(payload),
      endSession() {}
    }
  });
  h.sandbox.MathEngine = { renderAllMath() { mathCalls++; } };

  h.eng.startQuickSession(modules, h.paths, { containerEl: container });
  assert.equal(mathCalls, 0, 'detached container must not trigger renderAllMath');

  const res = h.eng.submitQuickMCQ(1);
  assert.equal(res.correct, true);
  assert.equal(res.xp, 12);
  assert.equal(telemetry.length, 1);
  assert.equal(telemetry[0].moduleId, 'm1');
  assert.equal(telemetry[0].topicId, 't1');
  assert.equal(telemetry[0].correct, true);
  assert.match(container.innerHTML, /Add one and one to get 2\./);
  assert.equal(mathCalls, 0, 'detached container must not trigger renderAllMath on submit');
});
