// Minimal static server for local development: node tools/serve.cjs [port]
// With --phone, a phone in the same Wi-Fi network can open the site too. It can read the site and nothing else.
// With --plain, the site appears as published, without the courses in local/.
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const phone = process.argv.includes('--phone');
const plain = phone || process.argv.includes('--plain');
const port = Number(process.argv.slice(2).find(arg => /^\d+$/.test(arg)) || process.env.PORT || 8777);
/* The addresses of this computer in a home or office network, without the networks of virtual machines. */
const near = phone ? Object.entries(os.networkInterfaces()).filter(([name]) => !/vEthernet|VirtualBox|VMware|Docker|WSL/i.test(name)).flatMap(([, list]) => list).filter(a => a.family === 'IPv4' && !a.internal && /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a => a.address) : [];
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8'
};
/* The real path has no links, no short names, and the case on disk, so the checks below see what is read. */
const realRoot = fs.realpathSync.native(root);
const isLocal = host => /^(?:127\.0\.0\.1|localhost)(?::\d+)?$/i.test(host || '') || near.includes(String(host).replace(/:\d+$/, ''));
const SITE = /^(?:index\.html|sw\.js|manifest\.webmanifest|(?:assets|css|js|vendor)[\\/].+)$/i;
const isPublic = file => file.startsWith(realRoot + path.sep)
  && !path.relative(realRoot, file).split(path.sep).some(part => part.startsWith('.') || part.toLowerCase() === 'sources')
  && (!phone || SITE.test(path.relative(realRoot, file)));

/* Files in local/ stay out of git. Each script there joins the site on this computer, after the courses and before the engine. */
function withLocal(html) {
  const folder = path.join(root, 'local');
  const files = plain || !fs.existsSync(folder) ? [] : fs.readdirSync(folder).filter(name => /^[\w-]+\.js$/.test(name)).sort();
  const tags = files.map(name => `  <script defer src="local/${name}"></script>\n`).join('');
  return tags ? String(html).replace(/^[ \t]*<script defer src="js\/self_study_guides\.js">/m, tag => tags + tag) : html;
}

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
    res.end(file === path.join(realRoot, 'index.html') ? withLocal(body) : body);
  });
}).listen(port, phone ? '0.0.0.0' : '127.0.0.1', () => {
  /* A browser keeps separate progress for each address, so the site always names the same one. */
  if (!phone) { console.log(`Math Projekt at http://localhost:${port}`); return; }
  if (!near.length) console.log('This computer is not in a Wi-Fi or home network.');
  near.forEach(address => console.log(`On your phone, in the same Wi-Fi: http://${address}:${port}`));
  console.log('The phone keeps its own progress. To take yours along: More tools, Save or restore progress, Export here, Import on the phone.');
});
