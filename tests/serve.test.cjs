/* tools/serve.cjs: only files of the project, only for this computer, and no request that stops it. */
'use strict';
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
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
const ask = (target, host = `127.0.0.1:${port}`) => new Promise((resolve, reject) => {
  const socket = net.connect(port, '127.0.0.1', () => socket.write(`GET ${target} HTTP/1.1\r\nHost: ${host}\r\nConnection: close\r\n\r\n`));
  let answer = '';
  socket.on('data', part => { answer += part; });
  socket.on('error', reject);
  socket.on('close', () => resolve(Number(answer.split(' ')[1])));
});

before(async () => {
  port = await freePort();
  server = spawn(process.execPath, [path.join(root, 'tools', 'serve.cjs'), String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('exit', () => reject(new Error('The server stopped at start.')));
  });
});
after(() => server.kill());

test('project files are served', async () => {
  assert.equal(await ask('/'), 200);
  assert.equal(await ask('/js/engine.js'), 200);
  assert.equal(await ask('/index.html', `localhost:${port}`), 200);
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

test('with --phone, the network sees the site and no other file', async () => {
  const other = await freePort();
  const phone = spawn(process.execPath, [path.join(root, 'tools', 'serve.cjs'), '--phone', String(other)], { stdio: ['ignore', 'pipe', 'inherit'] });
  const status = (target, host) => new Promise((resolve, reject) => {
    require('node:http').get({ host: '127.0.0.1', port: other, path: target, headers: { host } }, res => { res.resume(); resolve(res.statusCode); }).on('error', reject);
  });
  try {
    const said = await new Promise(resolve => { let text = ''; phone.stdout.on('data', part => { text += part; if (text.includes('own progress')) resolve(text); }); });
    assert.doesNotMatch(said, /localhost|127\.0\.0\.1/, 'A second address on this computer would show empty progress');
    const own = `127.0.0.1:${other}`;
    for (const target of ['/', '/js/engine.js', '/sw.js', '/manifest.webmanifest', '/vendor/katex/katex.min.css']) assert.equal(await status(target, own), 200, target);
    for (const target of ['/package.json', '/tools/serve.cjs', '/tests/serve.test.cjs', '/node_modules/', '/.git/config', '/js/../README.md']) assert.equal(await status(target, own), 404, target);
    assert.equal(await status('/', 'evil.example'), 403);
  } finally { phone.kill(); }
});
