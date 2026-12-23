// Minimal static server for local development: node tools/serve.cjs [port]
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const port = Number(process.argv[2] || process.env.PORT || 8777);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8'
};
/* The real path has no links, no short names, and the case on disk, so the checks below see what is read. */
const realRoot = fs.realpathSync.native(root);
const isLocal = host => /^(?:127\.0\.0\.1|localhost)(?::\d+)?$/i.test(host || '');
const isPublic = file => file.startsWith(realRoot + path.sep)
  && !path.relative(realRoot, file).split(path.sep).some(part => part.startsWith('.') || part.toLowerCase() === 'sources');

function locate(url) {
  const pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  if (/[\0:]/.test(pathname)) return null;
  const file = fs.realpathSync.native(path.join(root, pathname === '/' ? 'index.html' : pathname));
  return isPublic(file) ? file : null;
}

http.createServer((req, res) => {
  /* Another site can point its own name at this address. Its pages must not read the project. */
  if (!isLocal(req.headers.host)) { res.writeHead(403).end('Open this site at 127.0.0.1 or localhost.'); return; }
  let file = null;
  try { file = locate(req.url); } catch (error) { /* A bad address, or no such file. */ }
  if (!file) { res.writeHead(404).end('Not found'); return; }
  fs.readFile(file, (error, body) => {
    if (error) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  });
}).listen(port, '127.0.0.1', () => console.log(`Math Projekt at http://127.0.0.1:${port}`));
