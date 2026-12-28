/* Progress isolation and one-time reward regressions. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const KEY = 'math_hero_game_state';
const modules = [
  { id: 'a', topics: [{ id: 'shared' }, { id: 'unique' }] },
  { id: 'b', topics: [{ id: 'shared' }] }
];
const plain = value => JSON.parse(JSON.stringify(value));

function harness(saved, blocked = false) {
  let now = Date.UTC(2026, 9, 7, 12);
  const storage = new Map();
  if (saved !== undefined) storage.set(KEY, JSON.stringify(saved));
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  const toasts = [];
  const element = () => ({
    classList: { add() {}, remove() {} },
    appendChild(child) { if (child && typeof child.innerHTML === 'string') toasts.push(child.innerHTML); },
    remove() {}
  });
  const context = vm.createContext({
    Date: TestDate, MATH_MODULES: modules,
    document: { getElementById: () => null, createElement: element, body: element() },
    requestAnimationFrame() {}, setTimeout() {},
    localStorage: {
      getItem(key) { if (blocked) throw new Error('Storage blocked'); return storage.get(key) ?? null; },
      setItem(key, value) { if (blocked) throw new Error('Storage blocked'); storage.set(key, String(value)); }
    }
  });
  context.window = context;
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/game_state.js'), 'utf8'), context);
  const game = vm.runInContext('GameState', context);
  game.init();
  return { game, storage, toasts, advance: milliseconds => { now += milliseconds; } };
}

test('daily challenge rewards once per date across repeated calls and reloads', () => {
  const { game, advance } = harness();
  assert.deepEqual(plain(game.recordDailyChallenge()), { completed: true, xpGained: 100, date: '2026-10-07' });
  assert.deepEqual(plain(game.recordDailyChallenge()), { completed: false, xpGained: 0, date: '2026-10-07' });
  game.load();
  assert.equal(game.recordDailyChallenge().completed, false);
  assert.equal(game.getXP(), 100);
  assert.equal(game.getState().modeStats.practice.xpEarned, 100);
  advance(86400000);
  assert.equal(game.recordDailyChallenge().completed, true);
  assert.equal(game.getXP(), 200);
  assert.deepEqual(Object.keys(game.getState().dailyChallengeCompleted), ['2026-10-07', '2026-10-08']);
});

test('existing daily completion data is preserved and cannot award a second bonus', () => {
  const history = { '2026-10-06': true, '2026-10-07': { completedAt: 99 } };
  const { game } = harness({ xp: 75, dailyChallengeCompleted: history });
  assert.equal(game.recordDailyChallenge().completed, false);
  assert.equal(game.getXP(), 75);
  assert.deepEqual(plain(game.getState().dailyChallengeCompleted), history);
});

test('a figure task pays a little XP and leaves streak, accuracy, and mastery alone', () => {
  const { game } = harness();
  game.recordCorrectAnswer('easy', 'mcq', 'shared', 'a');
  const before = plain(game.getState());
  assert.equal(game.recordFigureTask().xpGained, 3);
  const after = plain(game.getState());
  assert.equal(after.xp, before.xp + 3);
  for (const key of ['currentStreak', 'bestStreak', 'totalProblemsCorrect', 'totalProblemsAttempted', 'topicMastery']) assert.deepEqual(after[key], before[key], key);
});

test('duplicate topic IDs have independent module mastery and moduleless calls cannot choose one', () => {
  const { game } = harness();
  game.recordCorrectAnswer('hard', 'mcq', 'shared', 'a');
  game.recordCorrectAnswer('medium', 'mcq', 'shared', 'b');
  game.recordCorrectAnswer('easy', 'mcq', 'shared');
  assert.equal(game.getTopicMastery('shared', 'a').score, 10);
  assert.equal(game.getTopicMastery('shared', 'b').score, 6);
  assert.equal(game.getTopicMastery('shared').score, 0);
  assert.equal(game.getTopicMastery('shared', 'missing').score, 0);
  game.recordCorrectAnswer('easy', 'mcq', 'unique');
  assert.equal(game.getTopicMastery('unique').score, 3, 'unique topic keeps the old API working');
  game.load();
  assert.equal(game.getTopicMastery('shared', 'a').problemsSolved, 1);
  assert.equal(game.getTopicMastery('shared', 'b').problemsSolved, 1);
  assert.equal(game.getState().totalProblemsCorrect, 4);
});

test('legacy mastery migrates unique or explicit identity and archives ambiguity', () => {
  const old = {
    topicMastery: {
      unique: { score: 42, problemsSolved: 7, history: ['saved'] },
      shared: { score: 70, problemsSolved: 19, history: ['ambiguous'] },
      'b::shared': { score: 15, problemsSolved: 3 },
      removed: { score: 30, problemsSolved: 5 }
    }
  };
  const { game, storage } = harness(old);
  const migrated = game.getState();
  assert.equal(migrated.masterySchemaVersion, 2);
  assert.equal(game.getTopicMastery('unique', 'a').score, 42);
  assert.deepEqual(plain(game.getTopicMastery('unique').history), ['saved']);
  assert.equal(game.getTopicMastery('shared', 'b').score, 15);
  assert.equal(game.getTopicMastery('shared', 'a').score, 0);
  assert.deepEqual(plain(migrated.legacyTopicMastery.shared), old.topicMastery.shared);
  assert.deepEqual(plain(migrated.legacyTopicMastery.removed), old.topicMastery.removed);
  const before = storage.get(KEY);
  game.load();
  assert.equal(storage.get(KEY), before, 'migration does not duplicate archive records on reload');
});

test('scoped records win over conflicting legacy histories without merging them', () => {
  const { game } = harness({ topicMastery: {
    unique: { score: 90, problemsSolved: 100 },
    'a::unique': { score: 6, problemsSolved: 1 },
    shared: { moduleId: 'b', score: 9, problemsSolved: 3 }
  } });
  assert.equal(game.getTopicMastery('unique', 'a').score, 6);
  assert.equal(game.getState().legacyTopicMastery.unique.problemsSolved, 100);
  assert.equal(game.getTopicMastery('shared', 'b').score, 9, 'explicit legacy identity is preserved');
});

test('whole-state export/import preserves scoped and archived histories and snapshots cannot mutate live state', () => {
  const first = harness({ topicMastery: { shared: { score: 81, problemsSolved: 27 } } });
  first.game.recordCorrectAnswer('medium', 'mcq', 'shared', 'a');
  const exported = plain(first.game.getState());
  const second = harness(exported);
  assert.deepEqual(plain(second.game.getState()), exported);
  const snapshot = second.game.getState();
  snapshot.topicMastery['a::shared'].score = 100;
  snapshot.modeStats.practice.xpEarned = 999;
  snapshot.legacyTopicMastery.shared.score = 0;
  const masterySnapshot = second.game.getTopicMastery('shared', 'a');
  masterySnapshot.score = 0;
  assert.equal(second.game.getTopicMastery('shared', 'a').score, 6);
  assert.equal(second.game.getState().legacyTopicMastery.shared.score, 81);
  assert.notEqual(second.game.getState().modeStats.practice.xpEarned, 999);
});

test('partial or malformed imported state uses independent safe defaults', () => {
  const { game, storage } = harness({
    xp: '200', level: null, achievements: [], dailyChallengeCompleted: null,
    modeStats: { practice: null, challenge: { completed: 'bad', xpEarned: -7 } },
    topicMastery: { 'a::shared': { score: 'bad', problemsSolved: null }, unique: null }
  });
  assert.equal(game.getXP(), 0);
  assert.equal(game.getLevel(), 1);
  assert.doesNotThrow(() => game.recordChallengeComplete());
  assert.doesNotThrow(() => game.recordCorrectAnswer('medium', 'mcq', 'shared', 'a'));
  assert.equal(game.getTopicMastery('shared', 'a').score, 6);
  storage.set(KEY, 'null');
  game.load();
  assert.equal(game.getState().modeStats.challenge.completed, 0);
  assert.equal(Object.keys(game.getState().achievements).length, 0);
  assert.equal(Object.keys(game.getState().topicMastery).length, 0);
  game.recordChallengeComplete();
  storage.set(KEY, '{');
  game.load();
  assert.equal(game.getState().modeStats.challenge.completed, 0, 'corrupt saves do not reuse mutated default buckets');
});

test('blocked browser storage does not prevent state use or reuse mutated defaults', () => {
  const { game } = harness(undefined, true);
  assert.doesNotThrow(() => game.recordDailyChallenge());
  assert.equal(game.recordDailyChallenge().completed, false);
  assert.doesNotThrow(() => game.recordCorrectAnswer('easy', 'mcq', 'unique', 'a'));
  game.load();
  assert.equal(game.getXP(), 0);
  assert.equal(game.getTopicMastery('unique', 'a').score, 0);
  assert.equal(Object.keys(game.getState().dailyChallengeCompleted).length, 0);
});

test('streak parachute absorbs 1-day and 2-day misses quietly, resets on new month, and resets neutrally on 3+ missed days', () => {
  const DAY = 86400000;
  // Base date in harness is 2026-10-07.
  const h = harness({ streakDays: 5, lastActiveDate: '2026-10-05', streakParachute: { month: '2026-10', remaining: 2, usedDates: [] } });
  // 2026-10-05 -> 2026-10-07 = 1 missed day (2026-10-06)
  h.game.recordWrongAnswer();
  assert.equal(h.game.getStreakDays(), 6);
  let status = h.game.getStreakStatus();
  assert.equal(status.parachute.remaining, 1);
  assert.deepEqual(plain(status.parachute.usedDates), ['2026-10-06']);

  // Advance 2 days (1 missed day: 2026-10-08) -> uses last parachute
  h.advance(2 * DAY);
  h.game.init();
  h.game.recordWrongAnswer();
  assert.equal(h.game.getStreakDays(), 7);
  status = h.game.getStreakStatus();
  assert.equal(status.parachute.remaining, 0);
  assert.deepEqual(plain(status.parachute.usedDates), ['2026-10-06', '2026-10-08']);

  // Advance 2 days again with 0 parachutes left -> resets neutrally to 1
  h.advance(2 * DAY);
  h.game.init();
  assert.equal(h.game.getStreakDays(), 0);
  h.game.recordWrongAnswer();
  assert.equal(h.game.getStreakDays(), 1);
  assert.equal(h.game.getStreakStatus().parachute.remaining, 0);

  // 2-day miss absorbed when 2 parachutes remain
  const twoMiss = harness({ streakDays: 4, lastActiveDate: '2026-10-04', streakParachute: { month: '2026-10', remaining: 2, usedDates: [] } });
  twoMiss.game.recordWrongAnswer();
  assert.equal(twoMiss.game.getStreakDays(), 5);
  assert.equal(twoMiss.game.getStreakStatus().parachute.remaining, 0);
  assert.deepEqual(plain(twoMiss.game.getStreakStatus().parachute.usedDates), ['2026-10-05', '2026-10-06']);

  // 3+ missed days resets neutrally without burning parachutes
  const threeMiss = harness({ streakDays: 9, lastActiveDate: '2026-10-03', streakParachute: { month: '2026-10', remaining: 2, usedDates: [] } });
  threeMiss.game.recordWrongAnswer();
  assert.equal(threeMiss.game.getStreakDays(), 1);
  assert.equal(threeMiss.game.getStreakStatus().parachute.remaining, 2);
  assert.deepEqual(plain(threeMiss.game.getStreakStatus().parachute.usedDates), []);

  // New month resets parachute to 2 before evaluating a cross-month miss
  const rollover = harness({ streakDays: 10, lastActiveDate: '2026-09-30', streakParachute: { month: '2026-09', remaining: 0, usedDates: ['2026-09-04', '2026-09-10'] } });
  // On 2026-10-07, that's 6 missed days so streak resets to 1, while parachute rolls over cleanly to 2026-10 with 2 remaining
  rollover.game.recordWrongAnswer();
  assert.equal(rollover.game.getStreakDays(), 1);
  assert.deepEqual(plain(rollover.game.getStreakStatus().parachute), { month: '2026-10', remaining: 2, usedDates: [] });

  // Advance from 2026-10-07 to 2026-11-01 after exhausting October parachutes
  const crossMonth = harness({ streakDays: 8, lastActiveDate: '2026-10-07', streakParachute: { month: '2026-10', remaining: 0, usedDates: ['2026-10-01', '2026-10-02'] } });
  crossMonth.advance(23 * DAY); // 2026-10-30
  crossMonth.storage.set(KEY, JSON.stringify({ ...crossMonth.game.getState(), lastActiveDate: '2026-10-30', streakDays: 8 }));
  crossMonth.advance(2 * DAY); // 2026-11-01 (1 missed day: 2026-10-31)
  crossMonth.game.init();
  crossMonth.game.recordWrongAnswer();
  assert.equal(crossMonth.game.getStreakDays(), 9);
  assert.deepEqual(plain(crossMonth.game.getStreakStatus().parachute), { month: '2026-11', remaining: 1, usedDates: ['2026-10-31'] });
});

test('pauseStreak and resumeStreak preserve streak across multi-day pauses without burning parachutes', () => {
  const DAY = 86400000;
  const h = harness({ streakDays: 6, lastActiveDate: '2026-10-07', streakParachute: { month: '2026-10', remaining: 2, usedDates: [] } });
  const paused = h.game.pauseStreak();
  assert.equal(paused.paused, true);
  assert.equal(paused.days, 6);

  // Advance across 10 days and into a new month while paused
  h.advance(30 * DAY); // 2026-11-06
  h.game.init();
  let status = h.game.getStreakStatus();
  assert.equal(status.days, 6);
  assert.equal(status.paused, true);
  assert.equal(status.lastActiveDate, '2026-10-07');
  assert.equal(status.parachute.month, '2026-11');
  assert.equal(status.parachute.remaining, 2);

  // Resume anchors lastActiveDate to yesterday: the streak stays intact without burning parachutes, and today can still count
  const resumed = h.game.resumeStreak();
  assert.equal(resumed.paused, false);
  assert.equal(resumed.days, 6);
  assert.equal(resumed.lastActiveDate, '2026-11-05');
  assert.equal(resumed.parachute.remaining, 2);

  // Opening the site keeps the streak at 6; study today, and again tomorrow, adds a day each
  h.game.init();
  assert.equal(h.game.getStreakDays(), 6);
  h.game.recordWrongAnswer();
  assert.equal(h.game.getStreakDays(), 7);
  h.advance(DAY);
  h.game.init();
  h.game.addXP(0, 'learn', 50);
  assert.equal(h.game.getStreakDays(), 8);
});

test('a day counts through study, and opening the site only shows what a freeze would cover', () => {
  const DAY = 86400000;
  const fresh = harness();
  assert.equal(fresh.game.getStreakDays(), 0);
  assert.equal(fresh.game.getStreakStatus().lastActiveDate, null);
  fresh.game.recordCorrectAnswer('easy', 'mcq', 'unique', 'a');
  fresh.game.recordWrongAnswer();
  assert.equal(fresh.game.getStreakDays(), 1);

  fresh.advance(2 * DAY);
  fresh.game.init();
  const seen = fresh.game.getStreakStatus();
  assert.equal(seen.days, 1);
  assert.equal(seen.parachute.remaining, 1);
  assert.deepEqual(plain(seen.parachute.usedDates), ['2026-10-08']);
  /* Looking books nothing. */
  assert.equal(fresh.game.getState().streakParachute.remaining, 2);

  fresh.advance(2 * DAY);
  assert.equal(fresh.game.getStreakDays(), 0);
  assert.equal(fresh.game.getStreakStatus().parachute.remaining, 2);
});

test('malformed streakParachute, conceptualFeats, and invalid lastActiveDate normalize safely', () => {
  const manyDates = Array.from({ length: 40 }, (_, i) => `2026-10-${String((i % 28) + 1).padStart(2, '0')}`);
  const h = harness({
    streakDays: 5,
    streakPaused: 'yes',
    lastActiveDate: '2099-01-01', // future date (diffDays < 0)
    streakParachute: { month: 'bad-month', remaining: 99, usedDates: ['bad', '2026-02-31', ...manyDates] },
    conceptualFeats: {
      hardSolved: -5,
      errorRecoveries: '3',
      strategyStreak: NaN,
      bestStrategyStreak: Infinity,
      crossModuleDays: 2,
      calibratedSamples: null,
      calibratedPass: 'true',
      transferBridges: -1
    }
  });
  // A future date counts as no streak, and study starts a new one today
  assert.equal(h.game.getStreakDays(), 0);
  h.game.recordWrongAnswer();
  assert.equal(h.game.getStreakDays(), 1);
  assert.equal(h.game.getStreakStatus().lastActiveDate, '2026-10-07');
  assert.equal(h.game.getStreakStatus().paused, false);
  assert.equal(h.game.getStreakStatus().parachute.month, '2026-10');
  assert.equal(h.game.getStreakStatus().parachute.remaining, 2);
  assert.equal(h.game.getStreakStatus().parachute.usedDates.length, 31);

  const feats = h.game.getConceptualFeats();
  assert.equal(feats.hardSolved, 0);
  assert.equal(feats.errorRecoveries, 0);
  assert.equal(feats.strategyStreak, 0);
  assert.equal(feats.bestStrategyStreak, 0);
  assert.equal(feats.crossModuleDays, 2);
  assert.equal(feats.calibratedSamples, 0);
  assert.equal(feats.calibratedPass, false);
  assert.equal(feats.transferBridges, 0);

  // Snapshots cannot mutate live state
  feats.hardSolved = 999;
  const st = h.game.getStreakStatus();
  st.parachute.remaining = 0;
  st.parachute.usedDates.push('2026-10-07');
  assert.equal(h.game.getConceptualFeats().hardSolved, 0);
  assert.equal(h.game.getStreakStatus().parachute.remaining, 2);
});

test('conceptual achievements unlock from feats and unlockBadge is idempotent', () => {
  const h = harness();
  h.game.recordConceptualFeat('calibratedSamples', 14);
  h.game.recordConceptualFeat('calibratedPass', true);
  assert.equal(!!h.game.getUnlockedAchievements().calibrated_mind, false);
  h.game.recordConceptualFeat('calibratedSamples', 15);
  assert.equal(!!h.game.getUnlockedAchievements().calibrated_mind, true);

  for (let i = 0; i < 4; i++) h.game.recordConceptualFeat('strategyStreak', 1);
  h.game.recordConceptualFeat('strategyStreak', 0);
  assert.equal(h.game.getConceptualFeats().strategyStreak, 0);
  assert.equal(h.game.getConceptualFeats().bestStrategyStreak, 4);
  assert.equal(!!h.game.getUnlockedAchievements().method_selector, false);
  h.game.recordConceptualFeat('strategyStreak', 5);
  assert.equal(!!h.game.getUnlockedAchievements().method_selector, true);

  h.game.recordConceptualFeat('errorRecoveries', 3);
  assert.equal(!!h.game.getUnlockedAchievements().error_alchemist, true);

  h.game.recordConceptualFeat('hardSolved', 5);
  assert.equal(!!h.game.getUnlockedAchievements().no_hint_hard, true);

  h.game.recordConceptualFeat('transferBridges', 1);
  assert.equal(!!h.game.getUnlockedAchievements().transfer_bridge, true);

  const toastCountBefore = h.toasts.length;
  assert.equal(h.game.unlockBadge('custom_proof', 'First Proof', 'Completed a structured proof'), true);
  assert.equal(h.toasts.length, toastCountBefore + 1);
  const firstRecord = plain(h.game.getUnlockedAchievements().custom_proof);
  assert.equal(firstRecord.customTitle, 'First Proof');
  assert.equal(firstRecord.customDesc, 'Completed a structured proof');
  assert.equal(typeof firstRecord.unlockedAt, 'number');

  h.advance(5000);
  assert.equal(h.game.unlockBadge('custom_proof', 'Changed', 'Changed'), false);
  assert.equal(h.toasts.length, toastCountBefore + 1);
  assert.deepEqual(plain(h.game.getUnlockedAchievements().custom_proof), firstRecord);
});

test('REGRESSION: speed drill awards per-question drillProblem XP once, not again in recordDrillComplete', () => {
  const { game } = harness();
  const perQuestion = game.XP_REWARDS.drillProblem;
  // Simulate 4 correct answers and 1 wrong answer (avoids streak bonuses beyond 3-streak = 20 and perfect round = 50).
  const r1 = game.recordCorrectAnswer('easy', 'drill', null);
  const r2 = game.recordCorrectAnswer('easy', 'drill', null);
  game.recordWrongAnswer();
  const r3 = game.recordCorrectAnswer('easy', 'drill', null);
  const r4 = game.recordCorrectAnswer('easy', 'drill', null);
  const xpBeforeEnd = game.getXP();
  assert.equal(xpBeforeEnd, r1.xpGained + r2.xpGained + r3.xpGained + r4.xpGained);
  assert.equal(xpBeforeEnd, 4 * perQuestion);

  const summary = game.recordDrillComplete(4, 5, 30);
  assert.equal(summary.xp, 0, 'recordDrillComplete does not re-award drillProblem XP');
  assert.equal(game.getXP(), xpBeforeEnd, 'total XP stays equal to per-question XP when no bonus applies');
  assert.equal(game.getState().modeStats.speedDrill.totalDrills, 1);

  // A perfect round of >= 5 questions still awards the one-time drillPerfectRound bonus.
  const beforePerfect = game.getXP();
  const perfectSummary = game.recordDrillComplete(5, 5, 120);
  assert.equal(perfectSummary.xp, game.XP_REWARDS.drillPerfectRound);
  assert.equal(game.getXP(), beforePerfect + game.XP_REWARDS.drillPerfectRound);
  assert.equal(game.getState().hadPerfectDrill, true);

  // A fast round (>= 10 correct in < 60s) still awards drillBonusSpeed (plus perfect if applicable).
  const beforeFast = game.getXP();
  const fastSummary = game.recordDrillComplete(10, 11, 45);
  assert.equal(fastSummary.xp, game.XP_REWARDS.drillBonusSpeed);
  assert.equal(game.getXP(), beforeFast + game.XP_REWARDS.drillBonusSpeed);
});
