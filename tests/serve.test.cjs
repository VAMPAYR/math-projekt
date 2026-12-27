/* tools/serve.cjs: only files of the project, only for this computer, and no request that stops it. */
'use strict';
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { after, before, test } = require('node:test');

const root = path.resolve(__dirname, '..');
let server;
let port;

const freePort = () => new Promise(resolve => {
  const probe = net.createServer().listen(0, '127.0.0.1', () => {
    const { port: found } = probe.address();
    probe.close(() => resolve(found));
  });
});

/* A raw request, because an HTTP client would tidy the path first. */
const send = (target, { to = port, host = `127.0.0.1:${to}`, range, method = 'GET' } = {}) => new Promise((resolve, reject) => {
  const socket = net.connect(to, '127.0.0.1', () => socket.write(`${method} ${target} HTTP/1.1\r\nHost: ${host}\r\n${range ? `Range: ${range}\r\n` : ''}Connection: close\r\n\r\n`));
  const parts = [];
  socket.on('data', part => parts.push(part));
  socket.on('error', reject);
  socket.on('close', () => {
    const answer = Buffer.concat(parts);
    const gap = answer.indexOf('\r\n\r\n');
    const [first, ...lines] = answer.toString('latin1', 0, gap).split('\r\n');
    const head = Object.fromEntries(lines.map(line => [line.split(':')[0].toLowerCase(), line.slice(line.indexOf(':') + 1).trim()]));
    resolve({ status: Number(first.split(' ')[1]), head, body: answer.subarray(gap + 4) });
  });
});
const ask = async (target, host) => (await send(target, { host })).status;
/* 127.0.0.2 is this computer too, but only a server that is open to the network answers there. */
const isOpen = where => new Promise(resolve => {
  const socket = net.connect({ port: where, host: '127.0.0.2', timeout: 3000 }, () => { socket.destroy(); resolve(true); });
  for (const name of ['error', 'timeout']) socket.on(name, () => { socket.destroy(); resolve(false); });
});

const stop = child => new Promise(resolve => {
  if (!child || child.exitCode !== null || child.signalCode !== null) { resolve(); return; }
  child.once('close', () => resolve());
  child.kill();
});

const withServer = async (args, ready, fn) => {
  const other = await freePort();
  const child = spawn(process.execPath, [path.join(root, 'tools', 'serve.cjs'), ...args, String(other)], { stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    const said = await new Promise((resolve, reject) => {
      let text = '';
      child.stdout.on('data', part => {
        text += part;
        if (ready.test(text)) resolve(text);
      });
      child.once('exit', () => reject(new Error(`The server stopped at start (${args.join(' ')}).`)));
    });
    return await fn(other, said);
  } finally {
    await stop(child);
  }
};

before(async () => {
  port = await freePort();
  server = spawn(process.execPath, [path.join(root, 'tools', 'serve.cjs'), String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('exit', () => reject(new Error('The server stopped at start.')));
  });
});
after(() => stop(server));

test('project files are served', async () => {
  assert.equal(await ask('/'), 200);
  assert.equal(await ask('/js/engine.js'), 200);
  assert.equal(await ask('/index.html', `localhost:${port}`), 200);
});

test('without --phone, the server is closed to the network', async () => {
  assert.equal(await isOpen(port), false);
});

test('a malformed address gets an answer and leaves the server running', async () => {
  for (const target of ['/%', '//', '/%00', '/%E0%A4%A']) assert.equal(await ask(target), 404, target);
  assert.equal(server.exitCode, null);
  assert.equal(await ask('/'), 200);
});

test('nothing outside the project and nothing private is served, whatever the spelling', async () => {
  const targets = ['/..%2f', '/..%2f..%2f..%2f..%2f..%2f..%2fWindows%2fwin.ini', '/..%5c..%5c..%5c..%5c..%5c..%5cWindows%5cwin.ini', '/.gitignore', '/.GITIGNORE', '/GITIGN~1', '/.git/HEAD', '/.GIT/HEAD', '/GIT~1/HEAD',
    '/js%5c..%5c.git%5cHEAD', '/sources', '/SOURCES', '/index.html::$DATA'];
  for (const target of targets) assert.equal(await ask(target), 404, target);
});

test('a page of another site cannot read the project under its own name', async () => {
  assert.equal(await ask('/index.html', 'attacker.example'), 403);
  assert.equal(await ask('/index.html', `localhost.attacker.example:${port}`), 403);
});

/* A film arrives in pieces, because a browser asks for the part that it needs. */
const sample = '/vendor/katex/katex.min.css';
const whole = fs.readFileSync(path.join(root, sample));
const size = whole.length;

test('a piece of a file is exactly the piece that was asked for', async () => {
  const pieces = { 'bytes=0-': [0, size - 1], 'bytes=0-0': [0, 0], 'bytes=10-19': [10, 19], 'BYTES=10-19': [10, 19], [`bytes=${size - 5}-`]: [size - 5, size - 1], 'bytes=-7': [size - 7, size - 1] };
  for (const [range, [from, to]] of Object.entries(pieces)) {
    const { status, head, body } = await send(sample, { range });
    assert.equal(status, 206, range);
    assert.equal(head['content-range'], `bytes ${from}-${to}/${size}`, range);
    assert.equal(Number(head['content-length']), to - from + 1, range);
    assert.ok(body.equals(whole.subarray(from, to + 1)), `${range}: other bytes`);
  }
});

test('a wrong range never reads past the file', async () => {
  const far = '9'.repeat(400);
  for (const [range, first] of [[`bytes=0-${size + 1000}`, 0], [`bytes=${size - 3}-${far}`, size - 3], [`bytes=-${far}`, 0]]) {
    const { status, head, body } = await send(sample, { range });
    assert.equal(status, 206, range.slice(0, 40));
    assert.equal(head['content-range'], `bytes ${first}-${size - 1}/${size}`);
    assert.ok(body.equals(whole.subarray(first)));
  }
  for (const range of [`bytes=${size}-`, `bytes=${size + 5}-${size + 9}`, `bytes=${far}-`, 'bytes=-0']) {
    const { status, head, body } = await send(sample, { range });
    assert.equal(status, 416, range.slice(0, 40));
    assert.equal(head['content-range'], `bytes */${size}`);
    assert.equal(body.length, 0);
  }
  for (const range of ['bytes=19-10', 'bytes=-', 'bytes=a-b', 'bytes=-5-9', 'bytes=0-1,4-5', 'bytes=0x0-0x9', 'bytes=1e1-', 'lines=0-1', '0-1']) {
    const { status, head, body } = await send(sample, { range });
    assert.equal(status, 200, range);
    assert.equal(head['content-range'], undefined, range);
    assert.ok(body.equals(whole), range);
  }
  assert.equal(server.exitCode, null);
});

test('only GET is answered with a piece, and every answer names its length', async () => {
  const head = await send(sample, { method: 'HEAD', range: 'bytes=0-9' });
  assert.deepEqual([head.status, Number(head.head['content-length']), head.body.length], [200, size, 0]);
  const page = await send('/');
  assert.equal(Number(page.head['content-length']), page.body.length);
  const start = await send('/', { range: 'bytes=0-99' });
  assert.equal(start.head['content-range'], `bytes 0-99/${page.body.length}`, 'The page has the same length in pieces');
  assert.ok(start.body.equals(page.body.subarray(0, 100)));
});

test('a range opens no door that is closed without one', async () => {
  const range = 'bytes=0-9';
  for (const target of ['/.git/HEAD', '/GIT~1/HEAD', '/js%5c..%5c.git%5cHEAD', '/sources', '/..%2f..%2f..%2f..%2f..%2f..%2fWindows%2fwin.ini', '/index.html::$DATA', '/js']) assert.equal((await send(target, { range })).status, 404, target);
  assert.equal((await send(sample, { range, host: 'attacker.example' })).status, 403);
});

const indexHtml = fs.readFileSync(path.join(root, 'index.html'));
const localDir = path.join(root, 'local');
const localFiles = fs.existsSync(localDir) ? fs.readdirSync(localDir).filter(name => fs.statSync(path.join(localDir, name)).isFile()).sort() : [];
const localScripts = localFiles.filter(name => /^[\w-]+\.js$/.test(name));

test('with --phone, the network sees the site and no other file', async () => {
  const other = await freePort();
  const phone = spawn(process.execPath, [path.join(root, 'tools', 'serve.cjs'), '--phone', String(other)], { stdio: ['ignore', 'pipe', 'inherit'] });
  const status = (target, host) => new Promise((resolve, reject) => {
    require('node:http').get({ host: '127.0.0.1', port: other, path: target, headers: { host } }, res => { res.resume(); resolve(res.statusCode); }).on('error', reject);
  });
  try {
    const said = await new Promise(resolve => { let text = ''; phone.stdout.on('data', part => { text += part; if (text.includes('own progress')) resolve(text); }); });
    assert.doesNotMatch(said, /localhost|127\.0\.0\.1/, 'A second address on this computer would show empty progress');
    assert.equal(await isOpen(other), true);
    const own = `127.0.0.1:${other}`;
    for (const target of ['/', '/js/engine.js', '/sw.js', '/manifest.webmanifest', '/vendor/katex/katex.min.css']) assert.equal(await status(target, own), 200, target);
    const blocked = ['/package.json', '/tools/serve.cjs', '/tests/serve.test.cjs', '/node_modules/', '/.git/config', '/js/../README.md', '/films/fonts.py', '/films/scenes/film.py', '/local/', '/local/gre.js', ...localFiles.map(name => `/local/${name}`)];
    for (const target of new Set(blocked)) assert.equal(await status(target, own), 404, target);
    assert.equal(await status('/', 'evil.example'), 403);
  } finally { await stop(phone); }
});

test('default server does not inject local/ scripts, and --plain stays compatible', async () => {
  const page = await send('/');
  assert.equal(page.status, 200);
  const html = page.body.toString('utf8');
  assert.doesNotMatch(html, /<script\b[^>]*src="local\//i, 'Default server must not inject local/ scripts');
  assert.doesNotMatch(html, /local\/gre\.js/i, 'Default server must not inject local/gre.js');
  assert.ok(page.body.equals(indexHtml), 'Default server serves published index.html unchanged');

  await withServer(['--plain'], /Math Projekt at/, async other => {
    const plainPage = await send('/', { to: other });
    assert.equal(plainPage.status, 200);
    assert.ok(plainPage.body.equals(indexHtml), '--plain serves published index.html unchanged');
  });

  await withServer(['--local', '--plain'], /Math Projekt at/, async other => {
    const comboPage = await send('/', { to: other });
    assert.equal(comboPage.status, 200);
    assert.doesNotMatch(comboPage.body.toString('utf8'), /<script\b[^>]*src="local\//i, '--plain overrides --local');
    assert.ok(comboPage.body.equals(indexHtml), '--local --plain serves published index.html unchanged');
  });
});

test('with --local, scripts in local/ are injected into index.html when present', async () => {
  await withServer(['--local'], /Math Projekt at/, async other => {
    const page = await send('/', { to: other });
    assert.equal(page.status, 200);
    assert.equal(Number(page.head['content-length']), page.body.length);
    const html = page.body.toString('utf8');
    if (localScripts.length) {
      for (const name of localScripts) {
        const tag = `<script defer src="local/${name}"></script>`;
        assert.ok(html.includes(tag), `--local injects ${name}`);
        assert.ok(html.indexOf(tag) < html.indexOf('<script defer src="js/self_study_guides.js">'), `${name} loads before self_study_guides.js`);
      }
      const start = await send('/', { to: other, range: 'bytes=0-99' });
      assert.equal(start.status, 206);
      assert.equal(start.head['content-range'], `bytes 0-99/${page.body.length}`);
      assert.ok(start.body.equals(page.body.subarray(0, 100)));
    } else {
      assert.ok(page.body.equals(indexHtml));
    }
  });
});

test('with --phone, local/ is never injected or served even when --local is passed', async () => {
  await withServer(['--phone', '--local'], /own progress/, async other => {
    const page = await send('/', { to: other });
    assert.equal(page.status, 200);
    assert.doesNotMatch(page.body.toString('utf8'), /<script\b[^>]*src="local\//i);
    assert.ok(page.body.equals(indexHtml));
    const blocked = ['/local/', '/local/gre.js', '/LOCAL/gre.js', ...localFiles.map(name => `/local/${name}`)];
    for (const target of new Set(blocked)) assert.equal((await send(target, { to: other })).status, 404, target);
  });
});
