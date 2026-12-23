/* Tutor drawer: safe rendering, key handling, and the promise that nothing leaves before the learner agrees.
   A small stand-in for the DOM keeps these tests fast. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const KEY = 'test-key-0000-not-real';
const katex = require('../vendor/katex/katex.min.js');
const plain = value => JSON.parse(JSON.stringify(value));

/* ---------- Stand-in DOM ---------- */

class Node {
  constructor(tag, doc) { this.tagName = tag.toUpperCase(); this.doc = doc; this.childNodes = []; this.attributes = {}; this.listeners = {}; this.parent = null; this.dataset = {}; this.hidden = false; this.value = ''; this.scrollTop = 0; this.scrollHeight = 0; this.clientHeight = 0; this.offsetTop = 0; this.offsetWidth = 0; this.html = ''; this.style = { setProperty() {}, removeProperty() {} }; }
  get classList() { const el = this; const list = () => el.className.split(/\s+/).filter(Boolean); return { contains: n => list().includes(n), add: n => { if (!list().includes(n)) el.className = [...list(), n].join(' '); }, remove: n => { el.className = list().filter(x => x !== n).join(' '); }, toggle(n, on) { if (on === undefined ? !list().includes(n) : on) this.add(n); else this.remove(n); } }; }
  get className() { return this.attributes.class || ''; }
  set className(v) { this.attributes.class = v; }
  setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'hidden') this.hidden = true; if (k.startsWith('data-')) this.dataset[k.slice(5)] = String(v); }
  getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; }
  removeAttribute(k) { delete this.attributes[k]; }
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  get children() { return this.childNodes.filter(n => n instanceof Node); }
  get firstChild() { return this.childNodes[0] || null; }
  get lastChild() { return this.childNodes[this.childNodes.length - 1] || null; }
  append(...kids) { for (const kid of kids) { if (kid instanceof Node) { kid.remove(); kid.parent = this; } this.childNodes.push(kid instanceof Node ? kid : String(kid)); } }
  appendChild(kid) { this.append(kid); return kid; }
  replaceChildren(...kids) { this.childNodes.forEach(n => { if (n instanceof Node) n.parent = null; }); this.childNodes = []; this.html = ''; this.append(...kids); }
  remove() { if (this.parent) this.parent.childNodes = this.parent.childNodes.filter(n => n !== this); this.parent = null; }
  before(kid) { kid.remove(); kid.parent = this.parent; this.parent.childNodes.splice(this.parent.childNodes.indexOf(this), 0, kid); }
  contains(other) { for (let n = other; n; n = n.parent) if (n === this) return true; return false; }
  get isConnected() { return this.doc.documentElement.contains(this); }
  getClientRects() { return [1]; }
  focus() { this.doc.activeElement = this; }
  set innerHTML(v) { this.replaceChildren(); this.html = v; if (/^<svg/.test(v)) { const svg = new Node('svg', this.doc); svg.html = v; this.append(svg); } }
  get innerHTML() { return this.html + this.childNodes.map(n => (n instanceof Node ? n.html || n.textContent : n)).join(''); }
  set textContent(v) { this.replaceChildren(String(v)); }
  get textContent() { return this.html.replace(/<[^>]*>/g, '') + this.childNodes.map(n => (n instanceof Node ? n.textContent : n)).join(''); }
  matches(selector) {
    return selector.split(',').some(part => {
      const last = part.trim().split(/\s+/).pop();
      return [...last.matchAll(/^[a-z0-9]+|\.[\w-]+|#[\w-]+|\[([\w-]+)(?:="([^"]*)")?\]/gi)].every(([token, name, value]) => (token[0] === '.' ? this.classList.contains(token.slice(1)) : token[0] === '#' ? this.attributes.id === token.slice(1) : token[0] === '[' ? name in this.attributes && (value === undefined || this.attributes[name] === value) : this.tagName === token.toUpperCase()));
    });
  }
  querySelectorAll(selector) { return this.children.flatMap(n => [...(n.matches(selector) ? [n] : []), ...n.querySelectorAll(selector)]); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  fire(type, detail = {}) {
    let stopped = false;
    const event = { type, target: this, detail: 0, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { stopped = true; }, ...detail };
    for (let n = this; n && !stopped; n = n.parent) for (const fn of n.listeners[type] || []) fn.call(n, event);
    return event;
  }
}

function storage(entries = {}, blocked = false) {
  const map = new Map(Object.entries(entries));
  const guard = () => { if (blocked) throw new Error('Blocked'); };
  return { map, getItem(k) { guard(); return map.has(k) ? map.get(k) : null; }, setItem(k, v) { guard(); map.set(k, String(v)); }, removeItem(k) { guard(); map.delete(k); } };
}

const MODULES = [{ id: 'calculus-1', title: 'Calculus 1A', topics: [{ id: 'derivatives', title: 'Derivatives', definition: { html: 'A limit of quotients.' }, formalDefinitions: [{ term: 'Derivative', definition: 'The limit of the difference quotient.' }], stuckGuide: { html: '<li>Name the function.</li><li>Write the quotient.</li>' } }] }];

function app({ dom = true, local = {}, session = {}, blocked = false, fetch, extra = {} } = {}) {
  const context = vm.createContext({ console, setTimeout, clearTimeout, AbortController, TextDecoder, katex, fetch: fetch || (() => { throw new Error('unexpected request'); }), localStorage: storage(local, blocked), sessionStorage: storage(session, blocked), MATH_MODULES: MODULES, location: { hash: '#/reference/calculus-1/derivatives' }, matchMedia: query => ({ matches: /reduced-motion/.test(query) }), requestAnimationFrame: fn => setTimeout(fn, 0), addEventListener() {}, ...extra });
  context.window = context;
  if (dom) {
    const doc = { activeElement: null, listeners: {}, addEventListener() {}, dispatchEvent() {}, createElement: tag => new Node(tag, doc), getElementById: id => doc.documentElement.querySelector(`#${id}`), querySelectorAll: () => [] };
    doc.documentElement = new Node('html', doc);
    doc.body = doc.documentElement.appendChild(new Node('body', doc));
    context.document = doc;
  }
  for (const file of ['context', 'providers', 'voice', 'tutor']) vm.runInContext(fs.readFileSync(path.join(__dirname, `../js/tutor/${file}.js`), 'utf8'), context);
  const find = selector => context.document.getElementById('tutor').querySelector(selector);
  const all = selector => context.document.getElementById('tutor').querySelectorAll(selector);
  const button = text => { const hit = all('button').find(el => el.textContent.trim() === text || el.getAttribute('aria-label') === text); assert.ok(hit, `button "${text}"`); return hit; };
  return { ...context, context, find, all, button, type(text) { find('.tutor-input').value = text; find('.tutor-input').fire('keydown', { key: 'Enter' }); } };
}
const settle = async (check, what = 'condition') => { for (let i = 0; i < 200; i++) { if (check()) return; await new Promise(resolve => setTimeout(resolve, 5)); } assert.fail(`timed out: ${what}`); };

/** An OpenAI-style endpoint that records every request. */
function openai({ status = 200, reply = 'What is **given**?' } = {}) {
  const calls = [];
  const fetch = async (url, options) => {
    calls.push({ url, options, body: options.body && JSON.parse(options.body) });
    const text = status === 200 ? `data: ${JSON.stringify({ choices: [{ delta: { content: reply }, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n` : JSON.stringify({ error: { message: `Incorrect API key provided: ${KEY}`, code: 'invalid_api_key' } });
    return { ok: status < 400, status, headers: { get: () => null }, text: async () => text, body: null };
  };
  return { calls, fetch };
}

/* ---------- Rendering ---------- */

test('model output can produce only the tags the renderer writes', () => {
  const { Tutor } = app({ dom: false });
  const attacks = [
    '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '"><svg onload=alert(1)>', '<a href="javascript:alert(1)">x</a>',
    '[x](javascript:alert(1))', '[x](https://evil.example/?q=1)', '![x](https://evil.example/p.png)', '[<img src=x>](x "onmouseover=alert(1)")',
    '`<b onclick=1>`', '```html\n<iframe src=x></iframe>\n```', '# <h1 onclick=1>', '- <li style=x>', '> <style>*{}</style>', '1. **<u>**',
    '$\\href{javascript:alert(1)}{x}$', '$\\htmlData{a=b}{x}$ $\\htmlClass{evil}{x}$ $\\htmlStyle{color:red}{x}$', '$\\includegraphics{https://evil.example/p.png}$', '$\\url{https://evil.example}$',
    '$\\text{<img src=x onerror=alert(1)>}$', '$$<script>1</script>$$', '$\\unknown{<b>}$', '\\(<i>\\)', '&lt;script&gt;', '*a"onclick="x*', '\u0000<b>'
  ];
  const allowed = /^(p|br|hr|strong|em|code|pre|ul|ol|li|blockquote|span|div|math|semantics|mrow|mi|mo|mn|ms|mtext|msup|msub|msubsup|mfrac|msqrt|mroot|mover|munder|munderover|mspace|mstyle|mtable|mtr|mtd|mpadded|annotation|svg|path)$/;
  for (const attack of attacks) for (const streaming of [false, true]) {
    const html = Tutor.renderMarkdown(attack, { streaming });
    for (const [tag, name, attributes] of html.matchAll(/<\/?([a-z0-9]+)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
      assert.match(name.toLowerCase(), allowed, `${attack} => ${tag}`);
      assert.ok(!/\son\w+\s*=|javascript:|\ssrc=|\shref=|evil/i.test(attributes), `${attack} => ${tag}`);
    }
    assert.ok(!/<(script|img|iframe|a|style|h1|b|u|i)\b/i.test(html), `${attack} => ${html}`);
  }
});

test('the Markdown subset', () => {
  const { Tutor } = app({ dom: false });
  const cases = [
    ['a **b** *c* `d`', '<p>a <strong>b</strong> <em>c</em> <code>d</code></p>'],
    ['3 * 4 * 5 and a_b_c', '<p>3 * 4 * 5 and a_b_c</p>'],
    ['one\ntwo\n\nthree', '<p>one<br>two</p><p>three</p>'],
    ['- a\n- b\n  1. c\n  2. d', '<ul><li>a</li><li><p>b</p><ol><li>c</li><li>d</li></ol></li></ul>'],
    ['3. c\n4. d', '<ol start="3"><li>c</li><li>d</li></ol>'],
    ['## Plan\n---\n> q', '<p class="tutor-heading"><strong>Plan</strong></p><hr><blockquote><p>q</p></blockquote>'],
    ['[notes](https://a.example/x_y_z)', '<p>notes (https://a.example/x_y_z)</p>'],
    ['It costs $5, or $6 with tax.', '<p>It costs $5, or $6 with tax.</p>'],
    ['open **bold', '<p>open **bold</p>']
  ];
  for (const [source, html] of cases) assert.equal(Tutor.renderMarkdown(source), html);
  assert.equal(Tutor.renderMarkdown('open **bold', { streaming: true }), '<p>open <strong>bold</strong></p>');
  assert.match(Tutor.renderMarkdown('wait $\\frac{1}{2', { streaming: true }), /tutor-pending/);
  assert.match(Tutor.renderMarkdown('**Take $x^2$ now**'), /^<p><strong>Take <span class="katex">[\s\S]*<\/span> now<\/strong><\/p>$/);
  const display = Tutor.renderMarkdown('So\n$$\n- b\n\n+ c\n$$\nholds');
  assert.match(display, /^<p>So<span class="tutor-display">[\s\S]*katex-display[\s\S]*holds<\/p>$/);
  assert.ok(!display.includes('<ul>'));
  const started = Date.now();
  Tutor.renderMarkdown(`${'- a\n  '.repeat(3000)}${'**x'.repeat(3000)}${'$'.repeat(3000)}${'['.repeat(3000)}`);
  assert.ok(Date.now() - started < 3000, 'long hostile input stays fast');
});

/* ---------- Loading, preferences, keys ---------- */

test('the module loads without a document and works with nothing configured', () => {
  const { Tutor } = app({ dom: false });
  for (const name of ['open', 'close', 'toggle', 'ask', 'isConfigured', 'configure', 'assertNoSecrets', 'wipeKeys']) assert.equal(typeof Tutor[name], 'function', name);
  assert.equal(Tutor.open(), false);
  assert.equal(Tutor.isConfigured(), false);
});

test('blocked storage does not stop the tutor', () => {
  const { Tutor } = app({ blocked: true });
  Tutor.configure({ provider: 'openai', key: KEY });
  assert.equal(Tutor.isConfigured(), true);
  assert.equal(Tutor.open(), true);
  Tutor.wipeKeys();
  assert.equal(Tutor.isConfigured(), false);
});

test('keys stay in session storage unless the learner chooses otherwise, and one press wipes both', () => {
  const page = app();
  page.Tutor.open();
  page.Tutor.configure({ provider: 'openai', key: KEY });
  const everywhere = () => [...page.localStorage.map.values()].join() + [...page.sessionStorage.map.values()].join();
  assert.ok(page.sessionStorage.map.get('math_projekt_tutor_keys').includes(KEY));
  assert.ok(![...page.localStorage.map.values()].join().includes(KEY));

  page.button('Tutor settings').fire('click');
  const remember = page.all('label').find(el => el.textContent.startsWith('Remember on this device')).querySelector('input');
  remember.checked = true;
  remember.fire('change');
  assert.ok(page.localStorage.map.get('math_projekt_tutor_keys').includes(KEY));
  assert.ok(!page.sessionStorage.map.has('math_projekt_tutor_keys'));
  assert.ok(!page.localStorage.map.get('math_projekt_tutor').includes(KEY), 'preferences never hold a key');
  assert.equal(app({ local: Object.fromEntries(page.localStorage.map) }).Tutor.isConfigured(), true, 'a remembered key survives a restart');

  page.button('Wipe keys').fire('click');
  assert.ok(!everywhere().includes(KEY));
  assert.equal(page.Tutor.isConfigured(), false);
});

test('REGRESSION: wiping keys, or turning "Remember" off, reaches the other open tabs', () => {
  const shared = storage();
  const heard = new Map();
  /* A browser reports a change of localStorage to every tab except the one that made it. */
  const tab = name => {
    const tell = (key, newValue) => { for (const [other, fn] of heard) if (other !== name) fn({ key, newValue }); };
    const localStorage = {
      getItem: k => shared.getItem(k),
      setItem(k, v) { shared.setItem(k, v); tell(k, String(v)); },
      removeItem(k) { const had = shared.map.has(k); shared.removeItem(k); if (had) tell(k, null); }
    };
    return app({ extra: { localStorage, addEventListener(type, fn) { if (type === 'storage') heard.set(name, fn); } } });
  };
  const [first, second] = [tab('first'), tab('second')];
  for (const page of [first, second]) { page.Tutor.configure({ provider: 'openai', key: KEY }); assert.equal(page.Tutor.isConfigured(), true); }
  first.Tutor.wipeKeys();
  assert.equal(second.Tutor.isConfigured(), false, 'the other tab forgets a key that lived only there');
  assert.ok(!second.sessionStorage.map.has('math_projekt_tutor_keys'));
  assert.ok(!shared.map.has('math_projekt_tutor_keys'));

  first.Tutor.configure({ key: KEY });
  first.Tutor.open();
  first.button('Tutor settings').fire('click');
  const remember = on => { const box = first.all('label').find(el => el.textContent.startsWith('Remember on this device')).querySelector('input'); box.checked = on; box.fire('change'); };
  remember(true);
  assert.equal(second.Tutor.isConfigured(), true, 'a remembered key serves every tab');
  remember(false);
  second.Tutor.configure({ provider: 'openai', key: `${KEY}-2` });
  assert.ok(![...shared.map.values()].join().includes(KEY), 'the other tab does not write a key back to the device');
});

test('REGRESSION: a key stays usable when the browser cannot store it on the device', () => {
  const page = app();
  const write = page.localStorage.setItem;
  page.localStorage.setItem = (k, v) => { if (k === 'math_projekt_tutor_keys') throw new Error('QuotaExceededError'); write(k, v); };
  page.Tutor.configure({ provider: 'openai', key: KEY });
  page.Tutor.open();
  page.button('Tutor settings').fire('click');
  const box = page.all('label').find(el => el.textContent.startsWith('Remember on this device')).querySelector('input');
  box.checked = true;
  box.fire('change');
  assert.ok((page.sessionStorage.map.get('math_projekt_tutor_keys') || '').includes(KEY), 'the copy for this tab remains');
  assert.ok(page.all('.tutor-saved').some(el => /until you close this tab/.test(el.textContent)), 'the page says where the key is');
});

test('a key typed into the settings never appears in the page', () => {
  const page = app();
  page.Tutor.configure({ provider: 'anthropic' });
  page.Tutor.open();
  page.button('Tutor settings').fire('click');
  const field = () => page.all('input').find(el => el.getAttribute('type') === 'password');
  field().value = KEY;
  field().fire('change');
  assert.equal(page.Tutor.isConfigured(), true);
  assert.equal(field().getAttribute('autocomplete'), 'off');
  const model = page.all('input').find(el => el.value === 'claude-opus-5-6');
  model.value = KEY;
  model.fire('change');
  const scan = el => [el.value, el.html, ...Object.values(el.attributes), ...el.childNodes.flatMap(n => (n instanceof Node ? scan(n) : [n]))];
  assert.ok(!scan(page.context.document.documentElement).join('\n').includes(KEY));
  assert.ok(![...page.localStorage.map.values()].join().includes(KEY), 'a key pasted into the wrong field is not saved');
});

test('planted preferences lose secrets and unknown shapes', () => {
  const shaped = 'sk-' + 'abc123def456ghi789jkl0';
  const planted = { provider: 'openai', configs: { openai: { key: KEY, model: shaped, apiToken: 'x', note: 'ok' }, 'Bad Id': { a: 'b' }, groq: 'x' }, consent: [1, 'chat:a@b'], voice: { rate: 99, readAloud: 'yes' }, extra: { key: KEY } };
  const page = app({ local: { math_projekt_tutor: JSON.stringify(planted) } });
  page.Tutor.configure({});
  const saved = page.localStorage.map.get('math_projekt_tutor');
  assert.ok(!saved.includes(KEY) && !saved.includes(shaped));
  const prefs = JSON.parse(saved);
  assert.deepEqual(prefs.configs, { openai: { note: 'ok' } });
  assert.deepEqual([prefs.voice.rate, prefs.voice.readAloud, prefs.consent], [1, false, ['chat:a@b']]);
  assert.equal(app({ local: { math_projekt_tutor: '{broken' } }).Tutor.isConfigured(), false);
});

test('assertNoSecrets finds saved keys and key shapes without repeating them', () => {
  const page = app();
  page.Tutor.configure({ provider: 'openai', key: KEY });
  const shaped = 'sk-' + 'ant-abc123def456ghi789';
  const loop = { name: 'export', lessons: [{ id: 'a', note: 'risk-neutral pricing' }] };
  loop.self = loop;
  assert.equal(page.Tutor.assertNoSecrets(loop), true);
  assert.equal(page.Tutor.assertNoSecrets(null), true);
  for (const value of [KEY, { a: [{ b: `x${KEY}` }] }, { [KEY]: 1 }, { a: JSON.stringify({ k: KEY }) }, new Map([['a', KEY]]), new Set([KEY]), { a: shaped }]) {
    assert.throws(() => page.Tutor.assertNoSecrets(value), error => /key was found at value/.test(error.message) && !error.message.includes(KEY) && !error.message.includes(shaped));
  }
});

/* ---------- Conversation ---------- */

test('guided hints answer on the device, count hints, and then offer the solution', async () => {
  const page = app();
  assert.equal(page.Tutor.open(), true);
  const solution = page.find('[data-chip="solution"]');
  for (let i = 1; i <= 4; i++) {
    assert.equal(solution.hidden, true);
    await page.Tutor.ask('Give me a hint');
    assert.ok(page.all('.tutor-block').some(el => el.textContent.includes(`Hint ${i} of 4`)), `hint ${i}`);
  }
  assert.equal(solution.hidden, false);
  page.button('Clear').fire('click');
  assert.equal(page.all('.tutor-message').length, 0);
});

test('focus stays in the drawer when the pressed control disappears', async () => {
  const page = app();
  page.Tutor.open();
  const root = page.context.document.getElementById('tutor');
  const press = el => { el.focus(); el.fire('click'); };
  press(page.find('.tutor-starter'));
  await settle(() => page.all('.tutor-block').length > 0 && root.dataset.mode === 'idle', 'reply');
  assert.ok(root.contains(page.context.document.activeElement), 'after a starter');
  press(page.button('Try again'));
  await settle(() => page.all('.tutor-block').length > 0 && root.dataset.mode === 'idle', 'second reply');
  assert.ok(root.contains(page.context.document.activeElement), 'after a retry');
  page.context.document.activeElement.fire('keydown', { key: 'Escape' });
  assert.equal(page.Tutor.isOpen(), false);
});

test('nothing leaves before the learner agrees, and the recipient is named first', async () => {
  const wire = openai();
  const page = app({ fetch: wire.fetch });
  page.Tutor.configure({ provider: 'openai', config: { model: 'gpt-test' }, key: KEY });
  page.Tutor.open();
  await page.Tutor.ask('Why a limit?');
  assert.equal(page.find('.tutor-input').value, 'Why a limit?', 'ask() only fills the field for a remote service');
  page.type('Why a limit?');
  await settle(() => page.find('.tutor-card'), 'consent card');
  assert.match(page.find('.tutor-card').textContent, /OpenAI[\s\S]*api\.openai\.com[\s\S]*definitions/);
  assert.equal(wire.calls.length, 0);

  page.button('Cancel').fire('click');
  await settle(() => page.find('.tutor-input').value === 'Why a limit?', 'text returned');
  assert.equal(wire.calls.length, 0);

  page.type('Why a limit?');
  await settle(() => page.find('.tutor-card'), 'second card');
  page.button('Send to OpenAI').fire('click');
  await settle(() => page.all('.tutor-block').length === 1 && page.context.document.getElementById('tutor').dataset.mode === 'idle', 'reply');
  assert.equal(wire.calls.length, 1);
  assert.equal(wire.calls[0].body.messages[1].content, 'Why a limit?');
  assert.match(page.find('.tutor-block').innerHTML, /<strong>given<\/strong>/);

  page.type('And then?');
  await settle(() => wire.calls.length === 2, 'no second card');
  assert.deepEqual(wire.calls[1].body.messages.slice(1).map(message => message.role), ['user', 'assistant', 'user']);
});

test('REGRESSION: a new provider or wiped keys withdraw the open consent card, and the tutor answers again', async () => {
  const wire = openai();
  const changes = [page => page.Tutor.configure({ provider: 'guided' }), page => { page.Tutor.wipeKeys(); assert.equal(page.find('.tutor-card'), null, 'the card held the key'); page.Tutor.configure({ provider: 'guided' }); }];
  for (const change of changes) {
    const page = app({ fetch: wire.fetch });
    page.Tutor.configure({ provider: 'openai', config: { model: 'gpt-test' }, key: KEY });
    page.Tutor.open();
    page.type('Why a limit?');
    await settle(() => page.find('.tutor-card'), 'consent card');
    change(page);
    assert.equal(page.find('.tutor-card'), null);
    await settle(() => page.find('.tutor-input').value === 'Why a limit?', 'text returned');
    page.type('Give me a hint');
    await settle(() => page.all('.tutor-block').some(el => /Hint 1 of 4/.test(el.textContent)), 'guided reply');
  }
  assert.equal(wire.calls.length, 0);
});

test('the context panel shows the request word for word, and the lesson can be kept back', async () => {
  const wire = openai();
  const page = app({ fetch: wire.fetch, local: { math_projekt_tutor: JSON.stringify({ provider: 'openai', consent: ['chat:openai@api.openai.com'] }) } });
  page.Tutor.configure({ key: KEY });
  page.Tutor.open();
  page.find('.tutor-context').fire('click');
  const shown = page.find('.tutor-raw').textContent;
  assert.match(shown, /limit of the difference quotient/);
  page.type('Hello');
  await settle(() => wire.calls.length === 1, 'first request');
  assert.equal(wire.calls[0].body.messages[0].content, shown);

  await settle(() => page.context.document.getElementById('tutor').dataset.mode === 'idle');
  page.find('.tutor-context').fire('click');
  const share = page.all('label').find(el => el.textContent.startsWith('Share the open lesson')).querySelector('input');
  share.checked = false;
  share.fire('change');
  page.type('Hello again');
  await settle(() => wire.calls.length === 2, 'second request');
  assert.ok(!wire.calls[1].body.messages[0].content.includes('difference quotient'));
});

test('a rejected key explains itself, and guided hints can take over', async () => {
  const wire = openai({ status: 401 });
  const page = app({ fetch: wire.fetch, local: { math_projekt_tutor: JSON.stringify({ provider: 'openai', consent: ['chat:openai@api.openai.com'] }) } });
  page.Tutor.configure({ key: KEY });
  page.Tutor.open();
  page.type('Give me a hint');
  await settle(() => page.find('.tutor-error'), 'error');
  const root = page.context.document.getElementById('tutor');
  assert.match(page.find('.tutor-error').textContent, /did not accept the key/);
  assert.ok(!root.textContent.includes(KEY));
  page.button('Use guided hints').fire('click');
  await settle(() => page.all('.tutor-block').some(el => /Hint 1 of 4/.test(el.textContent)), 'guided reply');
  assert.equal(wire.calls.length, 1);
  assert.equal(page.all('.tutor-message').length, 2, 'the failed reply is replaced');
});

test('a missing key leads to a choice instead of a request', async () => {
  const page = app();
  page.Tutor.configure({ provider: 'openai' });
  page.Tutor.open();
  page.type('Hello');
  await settle(() => page.find('.tutor-card'), 'notice');
  assert.match(page.find('.tutor-card').textContent, /needs an API key/);
  assert.equal(page.find('.tutor-input').value, 'Hello');
});

test('opening the drawer never queries on-device speech, which crashes some browsers', () => {
  let queries = 0;
  class SpeechRecognition { static async available() { queries++; return 'unavailable'; } }
  const page = app({ extra: { SpeechRecognition } });
  page.Tutor.open();
  page.button('Tutor settings').fire('click');
  assert.equal(queries, 0);
});

/* ---------- Voice ---------- */

test('speech adapters build the documented requests and say where audio goes', async () => {
  const calls = [];
  const fetch = async (url, options) => { calls.push({ url, options }); return { ok: true, status: 200, headers: { get: () => null }, blob: async () => ({ size: 1 }), text: async () => '{"text":"x squared"}' }; };
  class Audio { constructor() { setTimeout(() => this.onended && this.onended(), 5); } play() { return Promise.resolve(); } pause() {} }
  const url = { createObjectURL: () => 'blob:x', revokeObjectURL() {} };
  const { TutorVoice, TutorProviders } = app({ dom: false, fetch, extra: { Audio, URL: url } });
  const speak = (adapter, config) => TutorVoice.speak('Take $x^2$.', { adapter, config, voice: config.voice, rate: 1 });
  await speak('openai-tts', { key: KEY });
  await speak('elevenlabs-tts', { key: KEY, voice: 'voice 1' });
  await speak('custom-tts', { baseUrl: 'http://localhost:8880/v1', voice: 'calm' });
  assert.deepEqual(calls.map(call => call.url), ['https://api.openai.com/v1/audio/speech', 'https://api.elevenlabs.io/v1/text-to-speech/voice%201?output_format=mp3_44100_128', 'http://localhost:8880/v1/audio/speech']);
  assert.equal(calls[0].options.headers.Authorization, `Bearer ${KEY}`);
  assert.equal(JSON.parse(calls[0].options.body).input, 'Take x squared.');
  assert.equal(calls[1].options.headers['xi-api-key'], KEY);
  assert.equal(JSON.parse(calls[1].options.body).text, 'Take x squared.');
  assert.ok(!('Authorization' in calls[2].options.headers));
  await assert.rejects(speak('custom-tts', { baseUrl: 'http://speech.example/v1' }), error => error.code === 'address');
  for (const id of ['openai-stt', 'elevenlabs-stt', 'custom-stt']) assert.match(TutorVoice.stt.get(id).privacy({}), /Each recording goes to/);
  assert.match(TutorVoice.stt.get('browser').privacy({}), /may send the recording/);
  assert.equal(TutorVoice.stt.get('browser').destination({ onDevice: 'yes' }), 'this device');
  assert.ok(TutorProviders);
});

test('live voice events reach the callbacks', () => {
  const { TutorVoice } = app({ dom: false });
  const log = [];
  const on = { onTranscript: event => log.push([event.role, event.text, event.final]), onAudio: event => log.push(['audio', event.speaking]), onState: (name, detail) => log.push(detail ? [name, detail] : [name]) };
  const shaped = 'sk-' + 'abc123def456ghi789jkl0';
  for (const event of [
    { type: 'conversation.item.input_audio_transcription.completed', transcript: 'why' }, { type: 'response.output_audio_transcript.delta', delta: 'Be' },
    { type: 'response.output_audio_transcript.done', transcript: 'Because' }, { type: 'output_audio_buffer.started' }, { type: 'output_audio_buffer.stopped' }, { type: 'error', error: { message: `bad ${shaped}` } }, { type: 'unknown' }, null
  ]) TutorVoice.handleRealtimeEvent(event, on);
  assert.deepEqual(plain(log), [['user', 'why', true], ['assistant', 'Be', false], ['assistant', 'Because', true], ['audio', true], ['speaking'], ['audio', false], ['listening'], ['error', 'bad [key removed]']]);
  TutorVoice.handleRealtimeEvent({ type: 'error', error: { message: `bad ${KEY}` } }, { ...on, secrets: [KEY] });
  assert.deepEqual(plain(log.pop()), ['error', 'bad [key removed]'], 'a key of any shape is removed when it is known');
  assert.equal(TutorVoice.realtime.get('openai-webrtc').experimental, true);
});
