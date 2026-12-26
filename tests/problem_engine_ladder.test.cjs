/* Graduated help ladder, lesson links, and inline miss/voice behavior in ProblemEngine and PracticeStage. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

function makeNode(tagName = 'div', id = '') {
  const classes = new Set();
  const attrs = {};
  const listeners = new Map();
  let html = '';
  const node = {
    tagName: tagName.toUpperCase(),
    id,
    dataset: {},
    style: {
      props: {},
      setProperty(k, v) { this.props[k] = v; },
      getPropertyValue(k) { return this.props[k] || ''; },
      removeProperty(k) { delete this.props[k]; }
    },
    value: '',
    disabled: false,
    hidden: false,
    textContent: '',
    isConnected: true,
    children: [],
    parentNode: null,
    classList: {
      add: (...names) => names.forEach(n => classes.add(n)),
      remove: (...names) => names.forEach(n => classes.delete(n)),
      contains: n => classes.has(n),
      toggle(n, force) {
        const next = force === undefined ? !classes.has(n) : Boolean(force);
        if (next) classes.add(n); else classes.delete(n);
        return next;
      }
    },
    get className() { return [...classes].join(' '); },
    set className(val) {
      classes.clear();
      String(val || '').split(/\s+/).filter(Boolean).forEach(n => classes.add(n));
    },
    get innerHTML() { return html; },
    set innerHTML(val) { html = String(val); },
    get outerHTML() { return `<${this.tagName.toLowerCase()} class="${this.className}">${html}</${this.tagName.toLowerCase()}>`; },
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null; },
    setAttribute(name, value) {
      attrs[name] = String(value);
      if (name.startsWith('data-')) {
        const key = name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        node.dataset[key] = String(value);
      }
    },
    removeAttribute(name) {
      delete attrs[name];
      if (name.startsWith('data-')) {
        const key = name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        delete node.dataset[key];
      }
    },
    addEventListener(type, fn) {
      const list = listeners.get(type) || [];
      list.push(fn);
      listeners.set(type, list);
    },
    appendChild(child) { child.parentNode = node; node.children.push(child); return child; },
    insertBefore(child, ref) {
      child.parentNode = node;
      const idx = ref ? node.children.indexOf(ref) : -1;
      if (idx >= 0) node.children.splice(idx, 0, child);
      else node.children.push(child);
      return child;
    },
    insertAdjacentHTML(_pos, markup) { html += String(markup); },
    focus() {},
    remove() {
      if (node.parentNode) {
        const i = node.parentNode.children.indexOf(node);
        if (i >= 0) node.parentNode.children.splice(i, 1);
      }
    },
    cloneNode() {
      const copy = makeNode(tagName, id);
      copy.className = node.className;
      copy.innerHTML = html;
      copy.textContent = node.textContent;
      Object.assign(copy.dataset, node.dataset);
      Object.assign(copy.attributes || {}, attrs);
      return copy;
    },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    querySelectorAll() { return []; },
    contains() { return false; },
    click() {
      const list = listeners.get('click') || [];
      list.forEach(fn => fn({ target: node, preventDefault() {}, stopPropagation() {} }));
    }
  };
  return node;
}

function makeHarness(modules = [], { withHelp = true } = {}) {
  const nodes = new Map();
  const telemetry = [];
  const bonuses = [];
  const offered = [];
  const spoke = [];
  let wrongCount = 0;
  let correctCalls = [];
  const linksLog = [];
  const timers = [];
  const docListeners = new Map();

  const document = {
    documentElement: makeNode('html'),
    body: makeNode('body'),
    addEventListener(type, fn) {
      const list = docListeners.get(type) || [];
      list.push(fn);
      docListeners.set(type, list);
    },
    dispatchClick(target) {
      const event = { target, preventDefault() {}, stopPropagation() {} };
      (docListeners.get('click') || []).forEach(fn => fn(event));
    },
    getElementById: id => nodes.get(id) || null,
    createElement: tag => makeNode(tag),
    querySelector: () => null,
    querySelectorAll: () => []
  };

  const sandbox = {
    document,
    console,
    MATH_MODULES: modules,
    scrollTo() {},
    requestAnimationFrame: () => 0,
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    GameState: {
      init() {},
      showXPGain() {},
      recordCorrectAnswer(...args) { correctCalls.push(args); return { xpGained: 20 }; },
      recordWrongAnswer() { wrongCount++; },
      recordConceptualFeat() {},
      getTopicMastery: () => ({ score: 0 }),
      getState: () => ({})
    },
    TelemetryAdaptive: {
      recordAttempt(payload) { telemetry.push(payload); }
    },
    EngagementEngine: {
      evaluateBonus(payload) { bonuses.push(payload); return null; },
      getConfidence: () => null,
      clearConfidence() {}
    },
    ReviewEngine: {
      recordAttempt() {},
      isRecoveryAttempt: () => false,
      getSchedule: () => null,
      describeDue: () => 'in 1 day'
    },
    LessonNarration: {
      helps: () => false,
      endHelp() {},
      offerHelp(host, parts, opts) { offered.push({ host, parts, opts }); },
      speak(text) { spoke.push(text); }
    },
    MathEngine: { renderAllMath() {} }
  };

  if (withHelp) {
    sandbox.ProblemHelp = {
      strategyFor(moduleId, topicId, prob) {
        if (prob && prob.strategy) return prob.strategy;
        return `Strategy for ${topicId}`;
      },
      wayIn(prob) {
        if (!prob || !prob.explanation) return '';
        const parts = String(prob.explanation).split('. ');
        return parts.length > 1 ? `${parts[0]}. …` : '';
      },
      lessonLinks(moduleId, topicId, opts) {
        linksLog.push({ moduleId, topicId, opts });
        if (!moduleId || !topicId) return '';
        const card = opts && opts.card ? `?card=${opts.card}` : '';
        return `<p class="help-links"><a href="#/learn/${moduleId}/${topicId}${card}">Open the lesson</a> <a href="#/learn/${moduleId}/${topicId}#lesson-method">Read the method</a></p>`;
      }
    };
  }

  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/problem_engine.js'), 'utf8'), context, { filename: 'js/problem_engine.js' });
  const problemEngine = vm.runInContext('ProblemEngine', context);
  const practiceStage = vm.runInContext('PracticeStage', context);

  function mount(...ids) {
    ids.forEach(id => {
      const n = makeNode('div', id);
      nodes.set(id, n);
    });
    return nodes.get(ids[0]);
  }

  return {
    problemEngine, practiceStage, context, nodes, telemetry, bonuses, offered, spoke, linksLog, timers,
    get wrongCount() { return wrongCount; },
    get correctCalls() { return correctCalls; },
    mount
  };
}

function sampleModule(topicOverrides = {}) {
  return [{
    id: 'beginning-algebra',
    order: 1,
    title: 'Beginning Algebra',
    topics: [{
      id: 'linear-equations-one-var',
      title: 'Linear Equations',
      ...topicOverrides
    }]
  }];
}

test('all 9 ProblemEngine card renderers include Strategy, optional Hint/Steps, and Solution in order', () => {
  const h = makeHarness(sampleModule());
  const p = h.problemEngine;
  const mod = 'beginning-algebra';
  const top = 'linear-equations-one-var';

  const cases = [
    ['renderFreeResponse', { question: 'Solve $x+2=5$.', accept: [3], hint: 'Subtract 2.', explanation: 'Subtract 2 from both sides. Therefore $x = 3$.' }, true, true],
    ['renderFillBlanks', { context: 'Fill.', expression: '$x + {{0}} = 5$', blanks: [{ accept: 3 }], hint: 'Use 5 - 2.', explanation: 'Isolate the blank. So the value is 3.' }, true, true],
    ['renderMultiPart', { question: 'Solve.', hint: 'Do part a first.', explanation: 'First find x. Then substitute.', parts: [{ question: 'Find x.', accept: 2, explanation: 'Divide by 2. So x = 2.' }, { question: 'Find x+1.', accept: 3 }] }, true, true],
    ['renderFadedExamples', { problem: 'Finish.', hint: 'Check step 1.', steps: [{ given: '$2x = 4$' }, { prompt: 'Solve for x.', accept: 2, explanation: 'Divide both sides by 2. So x = 2.' }] }, true, true],
    ['renderStepBuilder', { question: 'Order steps.', hint: 'Start with given.', steps: [{ content: 'Step 1' }, { content: 'Step 2' }] }, true, false],
    ['renderMatching', { pairs: [{ left: 'a', right: '1' }], hint: 'Check definitions.' }, true, false],
    ['renderQuantComparison', { quantityA: '$1$', quantityB: '$2$', correctIndex: 1, hint: 'Compare sizes.' }, true, false],
    ['renderMultiSelect', { question: 'Pick all.', options: ['1', '2'], correctIndices: [0], hint: 'Test each.' }, true, false],
    ['renderStrategySelect', { scenario: 'Pick method.', options: ['A', 'B'], correctIndex: 0, hint: 'Look at the form.' }, true, false]
  ];

  for (const [fn, prob, expectHint, expectWay] of cases) {
    const html = p[fn]([prob], mod, top);
    const stratAt = html.indexOf('pr-strategy-btn');
    const hintAt = html.indexOf('pr-hint');
    const wayAt = html.indexOf('pr-way-btn');
    const solveAt = html.indexOf('pr-solve');
    assert.ok(stratAt >= 0, `${fn} must render .pr-strategy-btn`);
    assert.ok(solveAt >= 0, `${fn} must render .pr-solve`);
    assert.ok(stratAt < solveAt, `${fn} must place Strategy before Solution`);
    if (expectHint) {
      assert.ok(hintAt > stratAt && hintAt < solveAt, `${fn} must place Hint between Strategy and Solution`);
    }
    if (expectWay) {
      assert.ok(wayAt > hintAt && wayAt < solveAt, `${fn} must place First steps between Hint and Solution`);
    } else {
      assert.equal(wayAt, -1, `${fn} should not render First steps`);
    }
  }
});

test('PracticeStage.helpOf advances Strategy -> Hint -> First steps -> Solution and skips seen or missing steps', () => {
  const h = makeHarness(sampleModule());
  const strat = makeNode('button'); strat.className = 'pr-strategy-btn';
  const hint = makeNode('button'); hint.className = 'pr-hint';
  const way = makeNode('button'); way.className = 'pr-way-btn';
  const solve = makeNode('button'); solve.className = 'pr-solve';
  const icon = makeNode('svg'); icon.className = 'icon';

  const cardEl = makeNode('div', 'fr-test-0');
  cardEl.dataset = { field: 'freeResponse', index: '0', moduleId: 'beginning-algebra', topicId: 'linear-equations-one-var' };
  const buttons = [strat, hint, way, solve];
  cardEl.querySelectorAll = sel => (sel === '.exercise-card' ? [cardEl] : []);
  cardEl.querySelector = sel => {
    if (sel === '.pr-strategy-btn:not([data-seen])') return strat.dataset.seen ? null : strat;
    if (sel === '.pr-hint:not([data-seen])') return hint.dataset.seen ? null : hint;
    if (sel === '.pr-way-btn:not([data-seen])') return way.dataset.seen ? null : way;
    if (sel === '.pr-solve') return solve;
    if (sel === '.pr-strategy-btn') return strat;
    if (sel === '.pr-way-btn') return way;
    if (sel === '.icon') return icon;
    return null;
  };
  buttons.forEach(b => {
    b.querySelector = s => (s === '.icon' ? icon : null);
  });

  const area = makeNode('div');
  const stageEl = makeNode('div');
  stageEl.querySelectorAll = sel => (sel === '.exercise-card' ? [cardEl] : []);
  stageEl.querySelector = sel => (sel === '.pr-cards' ? area : null);

  const helpBtn = makeNode('button');
  const origCreate = h.context.document.createElement;
  h.context.document.createElement = tag => {
    const el = origCreate(tag);
    el.querySelector = sel => {
      if (sel === '[data-pr="help"]') return helpBtn;
      if (sel === '.lr-track') return makeNode('div');
      if (sel === '.lr-glint') return makeNode('span');
      if (sel === '.pr-count') return makeNode('span');
      if (sel === '.lr-sheet') return makeNode('div');
      if (sel === '.lr-go') return makeNode('button');
      if (sel === '[data-pr="back"]') return makeNode('button');
      if (sel === '[data-pr="skip"]') return makeNode('button');
      return null;
    };
    el.querySelectorAll = () => [];
    return el;
  };

  strat.dataset.short = 'Strategy';
  hint.textContent = 'Hint';
  way.dataset.short = 'Steps';
  solve.dataset.short = 'Solution';

  h.practiceStage.mount(stageEl, { key: 'test-ladder', sets: false, list: false });

  const seen = [];
  strat.addEventListener('click', () => { seen.push('strategy'); strat.setAttribute('data-seen', 'true'); });
  hint.addEventListener('click', () => { seen.push('hint'); hint.setAttribute('data-seen', 'true'); });
  way.addEventListener('click', () => { seen.push('way'); way.setAttribute('data-seen', 'true'); });
  solve.addEventListener('click', () => { seen.push('solve'); });

  // deck() checks helpBtn.textContent vs label; keep textContent updated to mirror DOM behavior.
  const triggerHelp = () => h.practiceStage.report('fr-test-0', { hint: true });

  triggerHelp();
  assert.match(helpBtn.innerHTML, /Strategy/);
  strat.click();

  triggerHelp();
  assert.match(helpBtn.innerHTML, /Hint/);
  hint.click();

  triggerHelp();
  assert.match(helpBtn.innerHTML, /Steps/);
  way.click();

  triggerHelp();
  assert.match(helpBtn.innerHTML, /Solution/);
  solve.click();

  // Verify missing steps are skipped: remove hint and way, ensure Strategy jumps directly to Solution.
  strat.removeAttribute('data-seen');
  hint.setAttribute('data-seen', 'true');
  way.setAttribute('data-seen', 'true');
  triggerHelp();
  assert.match(helpBtn.innerHTML, /Strategy/);
  strat.click();
  triggerHelp();
  assert.match(helpBtn.innerHTML, /Solution/);

  assert.deepEqual(seen, ['strategy', 'hint', 'way', 'solve', 'strategy']);
});

test('attachLadder adds Strategy (and First steps for freeResponse) to engine-rendered cards', () => {
  const h = makeHarness(sampleModule({
    exercises: [{ question: 'Pick 2.', options: ['1', '2'], correctIndex: 1, strategy: 'Check each option.' }],
    freeResponse: [{ question: 'Solve.', accept: [4], explanation: 'Double 2. So x = 4.' }]
  }));
  const cards = [];
  const makeEngineCard = (id, field, hasWayPanel) => {
    const bar = makeNode('div');
    const solveBtn = makeNode('button'); solveBtn.className = 'pr-solve';
    bar.appendChild(solveBtn);
    bar.querySelector = sel => (sel === '.pr-solve' ? solveBtn : sel === '.pr-hint' ? null : null);
    const fb = makeNode('div'); fb.className = 'exercise-feedback';
    const card = makeNode('div', id);
    card.dataset = { field, index: '0', moduleId: 'beginning-algebra', topicId: 'linear-equations-one-var' };
    card.appendChild(bar);
    card.appendChild(fb);
    card.querySelector = sel => {
      if (sel === '.card-actions') return bar;
      if (sel === '.exercise-feedback') return fb;
      if (sel === `#${id}-way`) return hasWayPanel ? makeNode('div', `${id}-way`) : null;
      return null;
    };
    card.querySelectorAll = () => [];
    return { card, bar };
  };

  const ex = makeEngineCard('ex-linear-equations-one-var-0', 'exercises', false);
  const fr = makeEngineCard('fr-linear-equations-one-var-0', 'freeResponse', true);
  cards.push(ex.card, fr.card);

  const stageEl = makeNode('div');
  stageEl.querySelectorAll = sel => (sel === '.exercise-card' ? cards : []);
  stageEl.querySelector = sel => (sel === '.pr-cards' ? makeNode('div') : null);
  const origCreate = h.context.document.createElement;
  h.context.document.createElement = tag => {
    const el = origCreate(tag);
    let inner = '';
    Object.defineProperty(el, 'innerHTML', {
      get: () => inner,
      set: v => {
        inner = String(v);
        el.firstElementChild = makeNode('button');
        el.firstElementChild.innerHTML = inner;
      }
    });
    el.querySelector = sel => {
      if (sel === '.lr-track' || sel === '.lr-glint' || sel === '.pr-count' || sel === '.lr-sheet' || sel === '.lr-go' || sel === '[data-pr="back"]' || sel === '[data-pr="skip"]' || sel === '[data-pr="help"]') return makeNode('div');
      return null;
    };
    el.querySelectorAll = () => [];
    return el;
  };

  h.practiceStage.mount(stageEl, { key: 'attach-test', sets: false, list: false });
  assert.match(ex.bar.children[0].innerHTML, /pr-strategy-btn/);
  assert.match(fr.bar.children[0].innerHTML, /pr-strategy-btn/);
  assert.match(fr.bar.children[1].innerHTML, /pr-way-btn/);
});

test('openSolution appends lessonLinks once and strips help-links and buttons from voice explanation', () => {
  const h = makeHarness(sampleModule({
    freeResponse: [{ question: 'Solve.', accept: [3], solution: '<p>Subtract 2.</p><button>Try</button>' }]
  }));
  const id = 'fr-linear-equations-one-var-0';
  const card = h.mount(id, `${id}-input`, `${id}-incorrect`, `${id}-solution`, `${id}-solution-text`);
  card.dataset = { moduleId: 'beginning-algebra', topicId: 'linear-equations-one-var' };
  const say = makeNode('div'); say.className = 'pr-say';
  h.nodes.get(`${id}-solution`).querySelector = sel => (sel === '.pr-say' ? say : null);

  h.problemEngine.revealFRAnswer(id, 0, 'linear-equations-one-var', 'beginning-algebra');
  const solHtml = h.nodes.get(`${id}-solution-text`).innerHTML;
  assert.match(solHtml, /class="help-links"/);
  assert.match(solHtml, /#\/learn\/beginning-algebra\/linear-equations-one-var\?card=derive/);
  assert.equal(h.offered.length, 1);
  assert.equal(h.spoke.length, 0, 'must never call speak() synchronously');
  assert.doesNotMatch(h.offered[0].parts[0].html, /help-links|<button/);
});

test('final misses on QC, multiSelect, and strategySelect append lessonLinks', () => {
  const mod = 'beginning-algebra';
  const top = 'linear-equations-one-var';
  const h = makeHarness(sampleModule({
    quantComparison: [{ quantityA: '1', quantityB: '2', correctIndex: 1, explanation: '2 > 1.' }],
    multiSelect: [{ question: 'Pick.', options: ['A', 'B'], correctIndices: [1], explanation: 'Only B.' }],
    strategySelect: [{ scenario: 'Pick.', options: ['A', 'B'], correctIndex: 1, explanation: 'Use B.' }]
  }));

  h.mount(`qc-${top}-0`, `qc-${top}-0-correct`, `qc-${top}-0-incorrect`, `qc-${top}-0-incorrect-text`, `qc-${top}-0-opt-0`, `qc-${top}-0-opt-1`);
  h.problemEngine.selectQC(`qc-${top}-0`, 0, 0, top, mod);
  assert.match(h.nodes.get(`qc-${top}-0-incorrect-text`).innerHTML, /class="help-links"/);

  h.mount(`ms-${top}-0`, `ms-${top}-0-correct`, `ms-${top}-0-incorrect`, `ms-${top}-0-incorrect-text`, `ms-${top}-0-opt-0`, `ms-${top}-0-opt-1`);
  h.problemEngine.toggleMSOption(`ms-${top}-0`, 0);
  h.problemEngine.checkMultiSelect(`ms-${top}-0`, 0, top, mod);
  assert.match(h.nodes.get(`ms-${top}-0-incorrect-text`).innerHTML, /class="help-links"/);

  h.mount(`ss-${top}-0`, `ss-${top}-0-correct`, `ss-${top}-0-incorrect`, `ss-${top}-0-incorrect-text`, `ss-${top}-0-opt-0`, `ss-${top}-0-opt-1`);
  h.problemEngine.selectStrategy(`ss-${top}-0`, 0, 0, top, mod);
  assert.match(h.nodes.get(`ss-${top}-0-incorrect-text`).innerHTML, /class="help-links"/);
});

test('given completions on stepBuilder, matching, multiPart, and fadedExamples append lessonLinks', () => {
  const mod = 'beginning-algebra';
  const top = 'linear-equations-one-var';
  const h = makeHarness(sampleModule({
    stepBuilder: [{ question: 'Build.', steps: [{ content: 'Step 1' }] }],
    matching: [{ pairs: [{ left: 'a', right: '1' }] }],
    multiPart: [{ question: 'Solve.', parts: [{ question: 'x?', accept: 2 }] }],
    fadedExamples: [{ problem: 'Finish.', steps: [{ prompt: 'x?', accept: 2 }] }]
  }));

  // stepBuilder
  const sbId = `sb-${top}-0`;
  h.mount(sbId, `${sbId}-selected`, `${sbId}-available`, `${sbId}-correct`, `${sbId}-incorrect`);
  const stepBtn = makeNode('button'); stepBtn.className = 'sb-step-btn'; stepBtn.dataset = { stepIdx: '0' };
  h.nodes.get(`${sbId}-available`).querySelectorAll = () => [stepBtn];
  h.nodes.get(`${sbId}-selected`).querySelector = () => null;
  h.problemEngine.renderStepBuilder(h.context.MATH_MODULES[0].topics[0].stepBuilder, mod, top);
  h.problemEngine.giveStep(sbId, 1, top, 0, mod);
  assert.match(h.nodes.get(`${sbId}-correct`).innerHTML, /card=derive/);

  // matching
  const mId = `match-${top}-0`;
  h.mount(mId, `${mId}-score`, `${mId}-correct`, `${mId}-voice`);
  const left = makeNode('button'); left.className = 'match-left-item'; left.dataset = { side: 'left', pairIdx: '0' };
  const right = makeNode('button'); right.className = 'match-right-item'; right.dataset = { side: 'right', pairIdx: '0' };
  h.nodes.get(mId).querySelectorAll = sel => (sel.includes('left') ? [left] : sel.includes('right') ? [right] : []);
  h.problemEngine.renderMatching(h.context.MATH_MODULES[0].topics[0].matching, mod, top);
  h.problemEngine.givePair(mId, 1, top, mod);
  assert.match(h.nodes.get(`${mId}-correct`).innerHTML, /card=define/);

  // multiPart
  const mpId = `mp-${top}-0`;
  h.mount(mpId, `${mpId}-part-0`, `${mpId}-part-0-input`, `${mpId}-part-0-feedback`, `${mpId}-complete`);
  h.problemEngine.givePart(mpId, 0, top, mod);
  assert.match(h.nodes.get(`${mpId}-complete`).innerHTML, /card=derive/);

  // fadedExamples
  const feId = `fe-${top}-0`;
  h.mount(feId, `${feId}-blank-0`, `${feId}-blank-0-result`, `${feId}-correct`, `${feId}-incorrect`);
  h.problemEngine.giveBlank(feId, 0, top, mod);
  assert.match(h.nodes.get(`${feId}-correct`).innerHTML, /card=derive/);
});

test('matchSelect wrong pair records miss, telemetry, and offers voice help without synchronous speak', () => {
  const mod = 'beginning-algebra';
  const top = 'linear-equations-one-var';
  const h = makeHarness(sampleModule({
    matching: [{ pairs: [{ left: 'a', right: '1' }, { left: 'b', right: '2' }] }]
  }));
  const mId = `match-${top}-0`;
  h.mount(mId, `${mId}-score`, `${mId}-correct`, `${mId}-voice`);
  h.problemEngine.renderMatching(h.context.MATH_MODULES[0].topics[0].matching, mod, top);

  const left0 = makeNode('button'); left0.dataset = { side: 'left', pairIdx: '0' };
  const right1 = makeNode('button'); right1.dataset = { side: 'right', pairIdx: '1' };
  h.problemEngine.matchSelect(left0, mId, 2, top, mod);
  h.problemEngine.matchSelect(right1, mId, 2, top, mod);

  assert.equal(h.wrongCount, 1);
  assert.equal(h.telemetry.length, 1);
  assert.equal(h.telemetry[0].field, 'matching');
  assert.equal(h.telemetry[0].correct, false);
  assert.equal(h.telemetry[0].index, 0);
  assert.equal(h.offered.length, 1);
  assert.equal(h.offered[0].host.id, `${mId}-voice`);
  assert.equal(h.spoke.length, 0);
});

test('checkMultiPart and checkFaded non-final misses offer voice help without synchronous speak', () => {
  const mod = 'beginning-algebra';
  const top = 'linear-equations-one-var';
  const h = makeHarness(sampleModule({
    multiPart: [{ question: 'Solve.', parts: [{ question: 'x?', accept: 2, wrongHint: 'Check the sign.' }] }],
    fadedExamples: [{ problem: 'Finish.', steps: [{ prompt: 'x?', accept: 2, wrongHint: 'Divide by 2.' }] }]
  }));

  const mpId = `mp-${top}-0`;
  h.mount(mpId, `${mpId}-part-0-input`, `${mpId}-part-0-feedback`, `${mpId}-complete`);
  h.nodes.get(`${mpId}-part-0-input`).value = '99';
  h.problemEngine.checkMultiPart(mpId, 0, 0, top, mod);
  assert.equal(h.offered.length, 1);
  assert.equal(h.offered[0].host.id, `${mpId}-part-0-feedback`);
  assert.match(h.offered[0].parts[0].html, /Check the sign/);

  const feId = `fe-${top}-0`;
  h.mount(feId, `${feId}-blank-0`, `${feId}-blank-0-result`, `${feId}-correct`, `${feId}-incorrect`, `${feId}-incorrect-text`);
  h.nodes.get(`${feId}-blank-0`).value = '99';
  h.problemEngine.checkFaded(feId, 0, top, mod);
  assert.equal(h.offered.length, 2);
  assert.equal(h.offered[1].host.id, `${feId}-blank-0-result`);
  assert.match(h.offered[1].parts[0].html, /Divide by 2/);
  assert.equal(h.spoke.length, 0);
});

test('opening Strategy marks hintUsed in TelemetryAdaptive and EngagementEngine for stepBuilder', () => {
  const mod = 'beginning-algebra';
  const top = 'linear-equations-one-var';
  const h = makeHarness(sampleModule({
    stepBuilder: [{ question: 'Order.', strategy: 'Start with the given fact.', steps: [{ content: 'Step 1' }] }]
  }));
  const sbId = `sb-${top}-0`;
  const card = h.mount(sbId, `${sbId}-strategy`, `${sbId}-strategy-text`, `${sbId}-selected`, `${sbId}-available`, `${sbId}-correct`, `${sbId}-incorrect`);
  const stratBtn = makeNode('button'); stratBtn.className = 'pr-strategy-btn';
  card.querySelector = sel => (sel === '.pr-strategy-btn' ? stratBtn : null);
  h.nodes.get(`${sbId}-strategy`).dataset = { strategy: 'Start with the given fact.' };
  h.nodes.get(`${sbId}-selected`).querySelector = () => null;

  h.problemEngine.renderStepBuilder(h.context.MATH_MODULES[0].topics[0].stepBuilder, mod, top);
  h.problemEngine.ui.toggleStrategy(sbId, mod, top, 'stepBuilder', 0);
  assert.equal(stratBtn.getAttribute('data-seen'), 'true');
  assert.equal(stratBtn.getAttribute('aria-expanded'), 'true');

  const btn = makeNode('button');
  h.problemEngine.selectStep(sbId, btn, 0, 1, top, 0, mod);
  assert.equal(h.telemetry.at(-1).hintUsed, true);
  assert.equal(h.bonuses.at(-1).hintUsed, true);
});

test('closePart resets First steps button when opening the next part', () => {
  const mod = 'beginning-algebra';
  const top = 'linear-equations-one-var';
  const h = makeHarness(sampleModule({
    multiPart: [{ question: 'Solve.', parts: [{ question: 'Part a.', accept: 2 }, { question: 'Part b.', accept: 5 }] }]
  }));
  const mpId = `mp-${top}-0`;
  const card = h.mount(mpId, `${mpId}-part-0`, `${mpId}-part-0-input`, `${mpId}-part-0-feedback`, `${mpId}-part-1`, `${mpId}-part-1-input`, `${mpId}-part-1-feedback`, `${mpId}-way`, `${mpId}-complete`);
  const wayBtn = makeNode('button'); wayBtn.setAttribute('data-seen', 'true'); wayBtn.setAttribute('aria-expanded', 'true');
  card.querySelector = sel => (sel === '.pr-way-btn' ? wayBtn : null);
  h.nodes.get(`${mpId}-way`).classList.add('show');
  h.nodes.get(`${mpId}-part-0-input`).value = '2';

  h.problemEngine.checkMultiPart(mpId, 0, 0, top, mod);
  assert.equal(h.nodes.get(`${mpId}-way`).classList.contains('show'), false);
  assert.equal(wayBtn.getAttribute('data-seen'), null);
  assert.equal(wayBtn.getAttribute('aria-expanded'), 'false');
});

test('openSolution stays safe when ProblemHelp is absent', () => {
  const h = makeHarness(sampleModule({
    freeResponse: [{ question: 'Solve.', accept: [2], solution: 'Exact answer.' }]
  }), { withHelp: false });
  const id = 'fr-linear-equations-one-var-0';
  h.mount(id, `${id}-input`, `${id}-incorrect`, `${id}-solution`, `${id}-solution-text`);
  h.problemEngine.revealFRAnswer(id, 0, 'linear-equations-one-var', 'beginning-algebra');
  assert.equal(h.nodes.get(`${id}-solution-text`).innerHTML.trim(), 'Exact answer.');
});

test('strategyBlock keeps math text out of HTML attributes so KaTeX cannot split the panel', () => {
  const h = makeHarness(sampleModule());
  const block = h.problemEngine.ui.strategyBlock('fr-test-0', 'beginning-algebra', 'linear-equations-one-var', {
    strategy: 'Simplify $2x + 7 = 15$ by isolating $x$ first.'
  }, 'freeResponse', 0);
  assert.doesNotMatch(block.body, /data-strategy=/);
  const openTag = block.body.match(/^<div[^>]*>/)[0];
  assert.doesNotMatch(openTag, /\$/);
});

test('PracticeStage.finish appends lessonLinks to default rows and honors custom told.rows', () => {
  const h = makeHarness(sampleModule());
  const cardEl = makeNode('div', 'fr-1');
  cardEl.dataset = { field: 'freeResponse', index: '0', moduleId: 'beginning-algebra', topicId: 'linear-equations-one-var' };
  const qEl = makeNode('div'); qEl.innerHTML = 'Solve x+1=2';
  cardEl.querySelector = sel => (sel === '.exercise-question' ? qEl : null);
  cardEl.querySelectorAll = () => [];

  let doneEl = null;
  const skipBtn = makeNode('button');
  skipBtn.dataset.pr = 'skip';
  skipBtn.closest = sel => (sel === '[data-pr]' ? skipBtn : null);
  const origCreate = h.context.document.createElement;
  h.context.document.createElement = tag => {
    const el = origCreate(tag);
    if (tag === 'section') doneEl = el;
    el.querySelector = sel => {
      if (sel === '[data-pr="skip"]') return skipBtn;
      if (sel === '.lr-track' || sel === '.lr-glint' || sel === '.pr-count' || sel === '.lr-sheet' || sel === '.lr-go' || sel === '[data-pr="back"]' || sel === '[data-pr="help"]') return makeNode('div');
      return null;
    };
    el.querySelectorAll = () => [];
    return el;
  };

  // Default rows include lessonLinks for skipped card.
  const stage1 = makeNode('div');
  stage1.querySelectorAll = sel => (sel === '.exercise-card' ? [cardEl] : []);
  stage1.querySelector = sel => (sel === '.pr-cards' ? makeNode('div') : null);
  stage1.contains = node => node === skipBtn;
  h.practiceStage.mount(stage1, { key: 'finish-default', sets: false, list: false });
  h.context.document.dispatchClick(skipBtn);
  assert.match(doneEl.innerHTML, /class="help-links"/);
  assert.match(doneEl.innerHTML, /#\/learn\/beginning-algebra\/linear-equations-one-var/);
  assert.match(doneEl.innerHTML, /<\/button><p class="help-links">/);

  // Custom told.rows replaces default rows.
  const stage2 = makeNode('div');
  stage2.querySelectorAll = sel => (sel === '.exercise-card' ? [cardEl] : []);
  stage2.querySelector = sel => (sel === '.pr-cards' ? makeNode('div') : null);
  stage2.contains = node => node === skipBtn;
  h.practiceStage.mount(stage2, {
    key: 'finish-custom',
    sets: false,
    list: false,
    describe: () => ({ rows: ['<li class="custom-row">Custom revisit row</li>'] })
  });
  h.context.document.dispatchClick(skipBtn);
  assert.match(doneEl.innerHTML, /class="custom-row"/);
  assert.doesNotMatch(doneEl.innerHTML, /class="help-links"/);
});
