const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const SCOPE = 'https://example.org/app/';

/* sw.js with a network and a cache made of plain maps. */
function worker({ online = true, delay = 0 } = {}) {
  const store = new Map();
  const state = { online, delay, asked: [] };
  const handlers = {};
  const reply = (body, extra) => ({ ok: true, type: 'basic', body, clone() { return this; }, ...extra });
  const context = {
    Promise, setTimeout: (fn, ms) => setTimeout(fn, ms / 100),
    self: { registration: { scope: SCOPE }, addEventListener: (name, fn) => { handlers[name] = fn; }, skipWaiting() {}, clients: { claim() {} } },
    caches: {
      names: new Set(['math-projekt-v0', 'math-projekt-v1', 'another-site']),
      open: async () => ({ put: async (key, value) => { store.set(key, value); }, match: async key => store.get(key) }),
      keys: async () => [...context.caches.names], delete: async name => context.caches.names.delete(name)
    },
    fetch: async request => {
      state.asked.push(request.url);
      if (state.delay) await new Promise(resolve => setTimeout(resolve, state.delay));
      if (!state.online) throw new TypeError('offline');
      return state.reply || reply(`net ${request.url}`);
    }
  };
  vm.runInNewContext(read('sw.js'), context);
  const get = async (file, method = 'GET') => {
    let answer = null;
    const waits = [];
    handlers.fetch({ request: { url: file.startsWith('http') ? file : SCOPE + file, method }, respondWith: value => { answer = value; }, waitUntil: value => waits.push(value) });
    if (!answer) return 'passed through';
    const response = await answer;
    await Promise.all(waits);
    return response.body;
  };
  return { get, store, state, handlers, context, reply };
}

test('the network answers first and leaves a copy', async () => {
  const sw = worker();
  sw.store.set(`${SCOPE}js/engine.js`, sw.reply('old'));
  assert.equal(await sw.get('js/engine.js'), `net ${SCOPE}js/engine.js`);
  assert.equal(sw.store.get(`${SCOPE}js/engine.js`).body, `net ${SCOPE}js/engine.js`);
});

test('the copy answers without a connection, and the start page has one copy for two addresses', async () => {
  const sw = worker();
  await sw.get('index.html');
  sw.state.online = false;
  assert.equal(await sw.get(''), `net ${SCOPE}index.html`);
  assert.equal(await sw.get('index.html?from=home'), `net ${SCOPE}index.html`);
  await assert.rejects(sw.get('js/never-seen.js'), /offline/);
});

test('a connection that hangs gives way to the copy', async () => {
  const sw = worker({ delay: 400 });
  sw.store.set(`${SCOPE}css/base.css`, sw.reply('copy'));
  assert.equal(await sw.get('css/base.css'), 'copy');
  assert.equal(await sw.get('css/new.css'), `net ${SCOPE}css/new.css`, 'without a copy the page waits for the network');
});

test('other sites, other methods, and private paths pass through', async () => {
  const sw = worker();
  for (const [file, method] of [['https://api.example.com/v1/messages'], ['js/engine.js', 'POST'], ['tests/shell.test.cjs'], ['README.md']]) assert.equal(await sw.get(file, method), 'passed through', file);
  assert.deepEqual(sw.state.asked, []);
});

test('an error page never replaces a good copy', async () => {
  const sw = worker();
  sw.store.set(`${SCOPE}js/engine.js`, sw.reply('good'));
  sw.state.reply = sw.reply('404', { ok: false });
  await sw.get('js/engine.js');
  assert.equal(sw.store.get(`${SCOPE}js/engine.js`).body, 'good');
});

test('a new version clears only its own old copies', async () => {
  const sw = worker();
  let work = null;
  sw.handlers.activate({ waitUntil: value => { work = value; } });
  await work;
  assert.deepEqual([...sw.context.caches.names], ['math-projekt-v1', 'another-site']);
});

test('the page, the worker, and the manifest agree', () => {
  const name = /const CACHE = '([^']+)'/;
  assert.equal(read('js/offline.js').match(name)[1], read('sw.js').match(name)[1]);
  const page = read('index.html');
  assert.match(page, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.ok(page.includes('js/offline.js'));
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) {
    const png = fs.readFileSync(path.join(root, icon.src));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes, icon.src);
  }
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
  /* Every folder that the page loads from is one that the worker saves. */
  const saved = new RegExp(read('sw.js').match(/const SITE = \/(.+)\/;/)[1]);
  for (const [, file] of page.matchAll(/(?:src|href)="((?!#|https?:|data:)[^"]+)"/g)) assert.match(file, saved, file);
});

test('keys and progress never enter the offline copy', () => {
  const source = read('js/offline.js') + read('sw.js');
  assert.doesNotMatch(source, /math_hero|api[_-]?key|sessionStorage/i);
});
