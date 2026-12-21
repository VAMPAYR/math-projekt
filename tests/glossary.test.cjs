const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const glossaryPath = path.join(root, 'js/glossary.js');

const EXPECTED_MODULES = [
  'foundations', 'mathematical-meaning', 'beginning-algebra', 'geometry',
  'intermediate-algebra', 'algebra-advanced', 'precalculus', 'trigonometry',
  'calculus-1', 'calculus1', 'calculus-2', 'calculus2', 'calculus-3', 'calculus3',
  'probability-statistics', 'gre-quant',
  'landau-math', 'landau-math-methods', 'landau-mechanics', 'landau-fields-relativity',
  'landau-quantum-statistical', 'landau-continuum-kinetics', 'landau-advanced-fields',
  'landau-advanced-quantum', 'landau-gravity', 'landau-analytical-mechanics',
  'landau-quantum-methods', 'landau-advanced-kinetics',
  'quant-stochastic', 'quant-ml-risk'
];

function loadGlossary(extraGlobals = {}) {
  const win = {};
  const context = vm.createContext({ window: win, ...extraGlobals });
  const source = fs.readFileSync(glossaryPath, 'utf8');
  vm.runInContext(source, context, { filename: 'js/glossary.js' });
  return { glossary: win.MathGlossary, source };
}

function makeMiniDom() {
  class MiniNode {
    constructor(nodeType, tagName = '') {
      this.nodeType = nodeType;
      this.tagName = tagName;
      this.childNodes = [];
      this.parentNode = null;
      this.attrs = new Map();
      this.className = '';
      this.textContent = '';
      this.nodeValue = null;
    }
    appendChild(child) {
      if (child.nodeType === 11) {
        for (const grand of child.childNodes.slice()) {
          this.appendChild(grand);
        }
        child.childNodes = [];
        return child;
      }
      if (child.parentNode && typeof child.parentNode.removeChild === 'function') {
        child.parentNode.removeChild(child);
      }
      child.parentNode = this;
      this.childNodes.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.childNodes.indexOf(child);
      if (idx >= 0) {
        this.childNodes.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    replaceChild(newChild, oldChild) {
      const idx = this.childNodes.indexOf(oldChild);
      if (idx < 0) return oldChild;
      if (newChild.nodeType === 11) {
        const items = newChild.childNodes.slice();
        newChild.childNodes = [];
        for (const item of items) item.parentNode = this;
        this.childNodes.splice(idx, 1, ...items);
      } else {
        newChild.parentNode = this;
        this.childNodes.splice(idx, 1, newChild);
      }
      oldChild.parentNode = null;
      return oldChild;
    }
    setAttribute(name, value) {
      const v = String(value);
      this.attrs.set(name, v);
      if (name === 'class') this.className = v;
    }
    getAttribute(name) {
      return this.attrs.get(name);
    }
    get classList() {
      return {
        contains: cls => this.className.split(/\s+/).includes(cls)
      };
    }
    serialize() {
      if (this.nodeType === 3) return this.nodeValue || '';
      if (this.nodeType === 11) return this.childNodes.map(c => c.serialize()).join('');
      const tag = this.tagName.toLowerCase();
      const cls = this.className ? ` class="${this.className}"` : '';
      const key = this.attrs.has('data-glossary-key')
        ? ` data-glossary-key="${this.attrs.get('data-glossary-key')}"`
        : '';
      const inner = this.childNodes.length
        ? this.childNodes.map(c => c.serialize()).join('')
        : this.textContent;
      return `<${tag}${cls}${key}>${inner}</${tag}>`;
    }
  }

  const document = {
    createElement(tag) {
      return new MiniNode(1, String(tag).toUpperCase());
    },
    createTextNode(text) {
      const node = new MiniNode(3);
      node.nodeValue = String(text);
      return node;
    },
    createDocumentFragment() {
      return new MiniNode(11);
    }
  };

  function el(tag, className, children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const ch of children) {
      node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
    }
    return node;
  }

  return { document, el };
}

test('covers all 30 expected modules with >= 6 valid entries each', () => {
  const { glossary } = loadGlossary();
  assert.ok(glossary && glossary.DATA, 'MathGlossary.DATA must exist');
  const keys = Object.keys(glossary.DATA);
  assert.equal(keys.length, 30, `Expected 30 modules, found ${keys.length}`);
  for (const modId of EXPECTED_MODULES) {
    const list = glossary.DATA[modId];
    assert.ok(Array.isArray(list), `Missing module ${modId}`);
    assert.ok(list.length >= 6, `Module ${modId} has fewer than 6 entries (${list.length})`);
    for (const entry of list) {
      assert.ok(typeof entry.term === 'string' && entry.term.trim().length > 0, `Blank term in ${modId}`);
      assert.ok(typeof entry.plain === 'string' && entry.plain.trim().length > 0, `Blank plain in ${modId}:${entry.term}`);
    }
  }
});

test('key core and cross-module terms resolve cleanly via findEntry', () => {
  const { glossary } = loadGlossary();
  const mustResolve = [
    'injective', 'surjective', 'bijective', 'orthogonal', 'stationarity',
    'covariant', 'holomorphic', 'arbitrage', 'subadditivity',
    'monotonic', 'domain', 'codomain', 'equivalence relation', 'contrapositive',
    'commutative', 'adiabatic', 'isotropic', 'degenerate', 'embargo', 'heteroskedasticity'
  ];
  for (const term of mustResolve) {
    const found = glossary.findEntry(term);
    assert.ok(found, `findEntry failed to resolve "${term}"`);
    assert.ok(found.key.includes('::'), `Expected composite key for "${term}"`);
    const byKey = glossary.findEntry(found.key);
    assert.equal(byKey.term, found.term);
  }
  const preferred = glossary.findEntry('injective', 'precalculus');
  assert.equal(preferred.moduleId, 'precalculus');
  const meaning = glossary.findEntry('injective', 'mathematical-meaning');
  assert.equal(meaning.moduleId, 'mathematical-meaning');
  assert.match(meaning.plain, /one-to-one/i);
  assert.match(meaning.example, /x \+ 3/);
  assert.match(meaning.example, /x\^2/);
  assert.match(meaning.contrast, /surjective/i);
});

test('search handles alias matching, module scoping, and getAllEntries fallback titles', () => {
  const { glossary } = loadGlossary();
  const oneToOne = glossary.search('one-to-one');
  assert.ok(oneToOne.some(e => e.term === 'Injective'), 'search("one-to-one") must find Injective');

  const scoped = glossary.search('arbitrage', 'quant-stochastic');
  assert.ok(scoped.length >= 1, 'Expected arbitrage result in quant-stochastic');
  assert.ok(scoped.every(e => e.moduleId === 'quant-stochastic'), 'Results must stay scoped to quant-stochastic');

  const allNoModules = glossary.getAllEntries();
  assert.ok(allNoModules.length >= 220, `Expected >= 220 entries, got ${allNoModules.length}`);
  assert.equal(allNoModules[0].moduleTitle, allNoModules[0].moduleId);

  const cloned = glossary.getForModule('foundations');
  const originalTerm = glossary.DATA.foundations[0].term;
  cloned[0].term = 'MUTATED';
  assert.equal(glossary.DATA.foundations[0].term, originalTerm, 'getForModule must return clones');
});

test('renderModuleGlossary and renderGlossaryPage output clean HTML without undefined', () => {
  const { glossary } = loadGlossary();
  const html = glossary.renderModuleGlossary('mathematical-meaning', 'Meaning');
  assert.match(html, /^<details\b/);
  assert.match(html, /id="lesson-glossary"/);
  assert.match(html, /Injective/);
  assert.equal(/undefined/.test(html), false, 'Rendered module glossary contains raw undefined');
  assert.equal(glossary.renderModuleGlossary('nonexistent-module', 'Nope'), '');

  const page = glossary.renderGlossaryPage([{ id: 'mathematical-meaning', title: 'Meaning and Transfer' }]);
  assert.match(page, /id="glossary-search-input"/);
  assert.match(page, /id="glossary-module-filter"/);
  assert.match(page, /id="glossary-results"/);
  assert.match(page, /glossary-grid/);
  assert.equal(/(?:>undefined<|="undefined"|undefined::|::undefined|\bundefined\s+terms?\b)/i.test(page), false, 'Rendered glossary page contains leaked JS undefined');
  // Every module option value is defined and non-empty
  for (const m of page.matchAll(/<option value="([^"]*)"/g)) {
    assert.ok(m[1].length > 0 && m[1] !== 'undefined', `Bad option value: ${m[1]}`);
  }
  // Headless popover / filter methods never throw
  assert.equal(glossary.openPopover(null, 'mathematical-meaning::injective'), null);
  assert.doesNotThrow(() => glossary.closePopover());
  assert.equal(glossary.filterGlossaryPage().length, 0);
});

test('enhanceContainer wraps only first prose occurrence and skips protected tags/classes', () => {
  // First verify safe headless behavior with no document global.
  const headless = loadGlossary().glossary;
  assert.equal(headless.enhanceContainer({}, 'mathematical-meaning'), 0);

  // Now test with minimal DOM stub.
  const { document, el } = makeMiniDom();
  const { glossary } = loadGlossary({ document });
  const rootEl = el('div', 'lesson-body', [
    el('h3', '', ['Injective functions']),
    el('code', '', ['injective']),
    el('a', '', ['injective']),
    el('button', '', ['injective']),
    el('span', 'katex', ['injective']),
    el('p', '', ['First an injective map, then another injective map, and a non-injective map.'])
  ]);

  const count = glossary.enhanceContainer(rootEl, 'mathematical-meaning');
  assert.equal(count, 2, `Expected exactly 2 wrapped terms (injective, non-injective), got ${count}`);
  const out = rootEl.serialize();
  assert.match(out, /<h3>Injective functions<\/h3>/);
  assert.match(out, /<code>injective<\/code>/);
  assert.match(out, /<a>injective<\/a>/);
  assert.match(out, /<button>injective<\/button>/);
  assert.match(out, /<span class="katex">injective<\/span>/);

  const buttonMatches = out.match(/class="glossary-term"/g) || [];
  assert.equal(buttonMatches.length, 2);
  assert.match(out, /<button class="glossary-term" data-glossary-key="mathematical-meaning::injective">injective<\/button>/);
  assert.match(out, /<button class="glossary-term" data-glossary-key="mathematical-meaning::non-injective">non-injective<\/button>/);
});

test('source and entries pass math delimiter, hygiene, path, and style audits', () => {
  const { glossary, source } = loadGlossary();

  // Zero control chars except \t \n \r
  assert.equal(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(source), false, 'Found control character in glossary.js');
  // Zero em dashes
  assert.equal(source.includes('\u2014'), false, 'Found em dash in glossary.js');
  // Zero local paths / book extensions
  assert.equal(/[A-Za-z]:\\|\/Users\/|file:\/\/|\.pdf\b|\.epub\b/i.test(source), false, 'Found local path or book reference');

  const killList = /\b(tapestry|delve|landscape|paradigm|nuance|nuanced|symphony|intersection|facet|facets|testament)\b/i;

  for (const [modId, entries] of Object.entries(glossary.DATA)) {
    for (const entry of entries) {
      const fields = [entry.term, ...(entry.aliases || []), entry.plain, entry.formal || '', entry.example || '', entry.contrast || ''];
      for (const text of fields) {
        assert.equal(killList.test(text), false, `Kill-list word in ${modId}::${entry.term}: ${text}`);
        // No raw escaped currency outside math spans (engine inline $...$ parser splits on \$digit)
        const outsideMath = text.replace(/(?<!\\)\$([^$]+)(?<!\\)\$/g, '');
        assert.equal(
          /\\\$\d/.test(outsideMath),
          false,
          `Raw escaped currency outside math in ${modId}::${entry.term}: ${text}`
        );
        // Balanced unescaped $ delimiters
        const dollars = text.match(/(?<!\\)\$/g) || [];
        assert.equal(dollars.length % 2, 0, `Unbalanced $ in ${modId}::${entry.term}: ${text}`);
        // No unspaced <letter inside $...$
        for (const span of text.matchAll(/(?<!\\)\$([^$]+)(?<!\\)\$/g)) {
          assert.equal(
            /(?:[A-Za-z0-9])<[A-Za-z]/.test(span[1]),
            false,
            `Unspaced <letter inside math in ${modId}::${entry.term}: $${span[1]}$`
          );
          assert.equal(
            /(?:^|\s)<[A-Za-z]/.test(span[1]) && !/<[a-z]+>/i.test(span[1]),
            false,
            `Potential HTML-like <letter inside math in ${modId}::${entry.term}: $${span[1]}$`
          );
        }
      }
    }
  }
});
