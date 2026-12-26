// One command for every automated check: node tools/validate.cjs [--quick]
// --quick skips the regression tests. Checks run in parallel; the exit code is 1 when any check fails.
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const quick = process.argv.includes('--quick');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function run(command, args) {
  return new Promise(resolve => {
    execFile(command, args, { cwd: root, maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({ ok: !error, output: `${stdout}${stderr}`.trim() });
    });
  });
}
const node = (...args) => run(process.execPath, args);

// Tracked files plus new files that Git would accept: exactly what a commit could publish.
async function publishable() {
  const { ok, output } = await run('git', ['ls-files', '--cached', '--others', '--exclude-standard']);
  if (!ok) throw new Error(output);
  return output.split(/\r?\n/).filter(file => file && fs.existsSync(path.join(root, file)));
}

async function syntax(files) {
  const vm = require('node:vm');
  const problems = [];
  for (const file of files.filter(f => /^(?:js|tests|tools|templates)\/.*\.c?js$/.test(f) && !/-entry\.js$/.test(f))) {
    try { new vm.Script(`(function (exports, require, module, __filename, __dirname) {${read(file).replace(/^#!.*/, '')}\n})`, { filename: file }); }
    catch (error) { problems.push(`${file}: ${error.message}`); }
  }
  return problems;
}

function assets(files) {
  const problems = [];
  const html = read('index.html');
  const used = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(match => match[1].split('?')[0]);
  const seen = new Set();
  for (const url of used) {
    if (/^https?:/.test(url)) { if (!/^https:\/\/github\.com\//.test(url)) problems.push(`index.html loads or links ${url}`); continue; }
    if (/^(?:data|mailto):/.test(url)) continue;
    if (!fs.existsSync(path.join(root, url))) problems.push(`index.html points at a missing file: ${url}`);
    if (seen.has(url) && /\.js$/.test(url)) problems.push(`index.html loads ${url} twice`);
    seen.add(url);
  }
  // Lesson files load on demand; every other site script must be listed.
  for (const file of files) {
    if (/^js\/.*\.js$/.test(file) && !file.startsWith('js/lessons/') && !seen.has(file)) problems.push(`${file} is not loaded by index.html`);
  }
  return problems;
}

// Private material must not reach a commit. An optional ignored file, tmp/private-terms.txt, adds one term per line.
const PRIVATE = [
  [/\b[A-Z]:\\+(?:Users|Documents|home)/i, 'a local Windows path'],
  [/(?:^|[^\w.])\/(?:Users|home)\/[a-z][\w.-]+\//i, 'a local home path'],
  [/\bsk-[A-Za-z0-9_-]{20,}|\bAIza[0-9A-Za-z_-]{30,}|\bghp_[0-9A-Za-z]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'something that looks like a secret'],
  [/[\w)]\.(?:pdf|epub|mobi|azw3?|djvu)\b(?!\s*\()/, 'an ebook file name']
];
const RULE_FILES = /^(?:\.gitignore|tests\/enrich_meaning\.test\.cjs|\.github\/workflows\/|tools\/validate\.cjs|vendor\/|package-lock\.json)/;

// Recorded voices, sounds, films, and voice models stay on this computer. .gitignore keeps them out; this check catches a forced add.
const MEDIA = /\.(?:mp3|wav|m4a|ogg|oga|opus|flac|aac|aiff?|wma|mp4|m4v|webm|mov|mkv|avi|ogv|wmv|flv|pt|pth|onnx|safetensors|ckpt)$/i;
function media(files) {
  return files.filter(file => MEDIA.test(file)).map(file => `${file}: recorded voices, sounds, films, and voice models stay out of the repository`);
}

function privacy(files) {
  const problems = [];
  const listFile = path.join(root, 'tmp', 'private-terms.txt');
  const terms = fs.existsSync(listFile) ? fs.readFileSync(listFile, 'utf8').split(/\r?\n/).map(t => t.trim().toLowerCase()).filter(Boolean) : [];
  for (const file of files) {
    if (/\.(?:pdf|epub|mobi|azw3?|djvu)$/i.test(file) || /^(?:sources|books|references)\//.test(file)) problems.push(`${file}: reference books stay out of the repository`);
    if (RULE_FILES.test(file) || MEDIA.test(file) || /\.(?:png|jpe?g|webp|gif|ico|woff2?|glb)$/i.test(file)) continue;
    const text = read(file);
    text.split(/\r?\n/).forEach((line, i) => {
      // Links to public documents are citations, not local files.
      const local = line.replace(/https:\/\/[^\s"'<>)]+/g, '');
      for (const [pattern, name] of PRIVATE) if (pattern.test(local)) problems.push(`${file}:${i + 1}: ${name}`);
      const lower = terms.length ? line.toLowerCase() : '';
      terms.forEach(term => { if (lower.includes(term)) problems.push(`${file}:${i + 1}: a term from the private list`); });
    });
  }
  return problems;
}

// WCAG contrast of the text and control tokens in both themes.
function contrast() {
  const css = read('css/tokens.css');
  const problems = [];
  const themes = { light: {}, dark: {} };
  for (const block of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = block[1];
    if (/data-hue/.test(selector)) continue;
    const target = /dark/.test(selector) ? 'dark' : /:root/.test(selector) ? 'light' : null;
    if (!target) continue;
    for (const token of block[2].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)) themes[target][token[1]] = token[2];
  }
  const luminance = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const [theme, own] of Object.entries(themes)) {
    const tokens = Object.assign({}, themes.light, own);
    for (const text of ['ink', 'ink-2', 'ink-3', 'brand-text', 'cobalt', 'persimmon', 'iris', 'teal', 'rose', 'jade']) {
      for (const surface of ['bg', 'surface', 'surface-sunk', 'raised']) {
        if (!tokens[text] || !tokens[surface]) continue;
        const value = ratio(tokens[text], tokens[surface]);
        if (value < 4.5) problems.push(`${theme}: --${text} on --${surface} is ${value.toFixed(2)}:1, needs 4.5:1`);
      }
    }
  }
  return problems;
}

if (require.main === module) (async () => {
  const started = Date.now();
  const files = await publishable();
  const asResult = problems => ({ ok: !problems.length, output: problems.join('\n') });
  const checks = {
    syntax: syntax(files).then(asResult),
    assets: Promise.resolve(asResult(assets(files))),
    privacy: Promise.resolve(asResult(privacy(files))),
    media: Promise.resolve(asResult(media(files))),
    contrast: Promise.resolve(asResult(contrast())),
    content: node('tools/check_content.cjs'),
    lessons: node('tools/check_lessons.cjs'),
    catalog: node('tools/catalog.cjs', '--check')
  };
  if (!quick) {
    const tests = fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.test.cjs')).map(name => `tests/${name}`);
    checks.tests = node('--test', `--test-concurrency=${Math.max(2, Math.floor(os.cpus().length / 2))}`, ...tests);
  }
  let failed = 0;
  for (const [name, promise] of Object.entries(checks)) {
    const { ok, output } = await promise;
    console.log(`${ok ? 'pass' : 'FAIL'}  ${name}`);
    if (!ok) {
      failed++;
      const lines = output.split('\n').filter(line => name !== 'tests' || /^\s*(?:not ok|✖|# fail|ℹ fail|.*Error)/.test(line));
      console.log(lines.slice(0, 40).map(line => `      ${line}`).join('\n'));
      if (lines.length > 40) console.log(`      ... and ${lines.length - 40} more lines`);
    }
  }
  console.log(`${failed ? `${failed} checks failed` : 'All checks passed'} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  process.exitCode = failed ? 1 : 0;
})();

module.exports = { MEDIA, media, privacy, publishable };
