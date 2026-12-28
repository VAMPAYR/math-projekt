/* Verification for strategy summaries and expanded Method cards.
   Run with: node --test tests/strategies.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...indexHtml.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)]
  .map(match => match[1].split('?')[0]);

const LOAD_RE = /^(?:js\/modules\/.+\.js|js\/(?:self_study_guides|problem_help)\.js)$/;
const loadScripts = scripts.filter(src => LOAD_RE.test(src));

function loadAll() {
  const ctx = vm.createContext({
    console,
    Math,
    Date,
    RegExp,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Error,
    JSON,
    Map,
    Set,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.MATH_MODULES = [];
  for (const src of loadScripts) {
    vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, { filename: src });
  }
  return ctx;
}

const stripHtml = html => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|&#\d+;/gi, ' ').replace(/\s+/g, ' ').trim();
const wordCount = html => {
  const text = stripHtml(html);
  return text ? text.split(/\s+/).length : 0;
};

const METHOD_TITLE = /method|strategy|plan|approach/i;
const BANNED_STYLE = /\b(delve|unlock|unlocked|journey|master|crucially|ultimately|essentially|landscape|seamless|seamlessly|empower|tapestry|nuance|facet|testament|streamlin(?:ing|ed)|effortless|leverage|fundamentally|interestingly|note that)\b|\u2014|not only|not merely|not just/i;

test('enrich_strategies.js is loaded after self_study_guides.js and before engine.js', () => {
  const guidesIdx = scripts.indexOf('js/self_study_guides.js');
  const enrichIdx = scripts.indexOf('js/modules/enrich_strategies.js');
  const engineIdx = scripts.indexOf('js/engine.js');
  assert.ok(guidesIdx >= 0, 'self_study_guides.js missing from index.html');
  assert.ok(enrichIdx > guidesIdx, 'enrich_strategies.js must load after self_study_guides.js');
  assert.ok(engineIdx > enrichIdx, 'enrich_strategies.js must load before engine.js');
});

test('every topic has a non-empty strategy field and ProblemHelp.strategyFor returns it first', () => {
  const ctx = loadAll();
  const modules = ctx.MATH_MODULES;
  const ProblemHelp = ctx.ProblemHelp;
  assert.ok(modules.length === 32, `expected 32 modules, got ${modules.length}`);

  let total = 0;
  const missing = [];
  const mismatch = [];
  const badStyle = [];
  for (const mod of modules) {
    for (const topic of mod.topics || []) {
      total++;
      const strat = typeof topic.strategy === 'string' ? topic.strategy.trim() : '';
      if (!strat) {
        missing.push(`${mod.id}:${topic.id}`);
        continue;
      }
      const returned = ProblemHelp.strategyFor(mod.id, topic.id, null);
      if (!returned || returned !== strat) {
        mismatch.push(`${mod.id}:${topic.id}`);
      }
      const hit = strat.match(BANNED_STYLE);
      if (hit) badStyle.push(`${mod.id}:${topic.id}: "${hit[0]}"`);
      assert.equal(
        ProblemHelp.strategyFor(mod.id, topic.id, { strategy: 'override line' }),
        'override line',
        `prob.strategy must outrank topic.strategy on ${mod.id}:${topic.id}`
      );
    }
  }
  assert.equal(total, 235);
  assert.deepEqual(missing, []);
  assert.deepEqual(mismatch, []);
  assert.deepEqual(badStyle, []);
});

test('every mathematics, statistics, finance, and Python topic has a Method card of at least 25 words', () => {
  const ctx = loadAll();
  const guides = ctx.MATH_SELF_STUDY_GUIDES || {};
  const thin = [];
  const badStyle = [];
  let checked = 0;
  for (const mod of ctx.MATH_MODULES) {
    if (mod.id.startsWith('landau-') && mod.id !== 'landau-math' && mod.id !== 'landau-math-methods') continue;
    for (const topic of mod.topics || []) {
      checked++;
      const guide = topic.selfStudyGuide || guides[`${mod.id}:${topic.id}`] || guides[topic.id];
      const card = guide && Array.isArray(guide.cards)
        ? guide.cards.find(entry => entry && METHOD_TITLE.test(String(entry.title || '')))
        : null;
      const wc = card ? wordCount(card.content) : 0;
      if (wc < 25) thin.push(`${mod.id}:${topic.id} (${wc}w)`);
      if (card) {
        const hit = stripHtml(card.content).match(BANNED_STYLE);
        if (hit) badStyle.push(`${mod.id}:${topic.id}: "${hit[0]}"`);
      }
    }
  }
  assert.equal(checked, 165);
  assert.deepEqual(thin, []);
  assert.deepEqual(badStyle, []);
});

test('self_study_guides.js keeps the cleaned lines free of anti-thesis wording', () => {
  const src = fs.readFileSync(path.join(root, 'js/self_study_guides.js'), 'utf8');
  assert.doesNotMatch(src, /A solution is not usually one number\./);
  assert.doesNotMatch(src, /first note that \$y\\equiv0\$/);
  assert.doesNotMatch(src, /Expected value is not a guaranteed outcome\./);
  assert.doesNotMatch(src, /merely adding terms does not/);
  assert.doesNotMatch(src, /not only in the simplified line/);
});
