// Records what CPython prints for the programs in tests/fixtures/python_programs.txt: node tools/python_fixtures.cjs [python]
// tests/mini_python.test.cjs then holds js/sdk/mini_python.js to that record, so the tests need no Python.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const folder = path.join(__dirname, '../tests/fixtures');

/* Programs stand one after another; a line "#### name" opens each of them. */
function programs() {
  const text = fs.readFileSync(path.join(folder, 'python_programs.txt'), 'utf8').replace(/\r\n/g, '\n');
  return text.split(/^#### /m).slice(1).map(part => { const end = part.indexOf('\n'); return [part.slice(0, end).trim(), part.slice(end + 1)]; });
}

/* The last line of a traceback names the error; the last "File" line gives the place. */
function readError(stderr) {
  const lines = stderr.trimEnd().split(/\r?\n/);
  const found = lines[lines.length - 1].match(/^([\w.]+)(?:: (.*))?$/);
  if (!found) throw new Error(`cannot read this error:\n${stderr}`);
  const places = [...stderr.matchAll(/^\s*File ".*", line (\d+)/gm)];
  const message = (found[2] || '').replace(/\. Did you (?:mean: |forget ).*$/, '');
  return { type: found[1], message, line: Number(places[places.length - 1][1]) };
}

/* Runs one program as an ordinary script, isolated from user settings and packages. */
function runOne(command, file) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, ['-I', '-W', 'ignore', '-X', 'utf8', file]);
    const text = { stdout: '', stderr: '' };
    ['stdout', 'stderr'].forEach(name => { child[name].setEncoding('utf8'); child[name].on('data', part => { text[name] += part; }); });
    child.on('error', reject);
    child.on('close', code => resolve({ output: text.stdout.replace(/\r\n/g, '\n'), error: code ? readError(text.stderr) : null }));
  });
}

/* Runs [name, code] pairs in CPython, a few at a time. */
async function record(list, command = 'python') {
  const version = spawnSync(command, ['--version'], { encoding: 'utf8' });
  if (version.status !== 0) throw new Error(`${command} is not available`);
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'python-fixtures-'));
  try {
    const results = [];
    let next = 0;
    const worker = async () => {
      while (next < list.length) {
        const at = next++;
        const file = path.join(work, `program_${at}.py`);
        fs.writeFileSync(file, list[at][1]);
        results[at] = Object.assign({ name: list[at][0] }, await runOne(command, file));
      }
    };
    await Promise.all(Array.from({ length: 8 }, worker));
    return { python: version.stdout.trim().split(' ')[1], programs: results };
  } finally { fs.rmSync(work, { recursive: true, force: true }); }
}

module.exports = { programs, record };

if (require.main === module) {
  record(programs(), process.argv[2]).then(result => {
    fs.writeFileSync(path.join(folder, 'python_results.json'), `${JSON.stringify(result, null, 1)}\n`);
    console.log(`recorded ${result.programs.length} programs with Python ${result.python}`);
  });
}
