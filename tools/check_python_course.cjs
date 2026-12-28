// Runs every program of the Python course in full Python and compares it with the page: node tools/check_python_course.cjs [python]
// tests/python_course.test.cjs covers the same programs without Python. Run this after a change to the course or to js/sdk/mini_python.js.
const Mini = require('../js/sdk/mini_python.js');
const { loadCurriculum } = require('./check_content.cjs');
const { loadLessons } = require('./check_lessons.cjs');
const { record } = require('./python_fixtures.cjs');

const decode = html => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const HELPERS = 'def raises(kind, function, *arguments):\n    try:\n        function(*arguments)\n    except kind:\n        return True\n    return False\n';

/* The tests of a task as a script that names each test that fails. */
function testScript(code, tests, output) {
  const lines = tests.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
    const setup = line.endsWith(';') || /^(?:from|import)\s/.test(line) || /^[\w., ]+=[^=]/.test(line);
    return setup ? line : `if not (${line}): print("FAILED", ${JSON.stringify(line)})`;
  });
  return `${code}\n${HELPERS}\noutput = ${JSON.stringify(output)}\nprint("---")\n${lines.join('\n')}\n`;
}

function collect() {
  const list = [];
  const seen = new Set();
  const add = (name, code, tests) => { const key = `${code}\u0000${tests || ''}`; if (!seen.has(key)) { seen.add(key); list.push({ name, code, tests }); } };
  const walk = (value, where) => {
    if (typeof value === 'string') [...value.matchAll(/<pre class="py"><code>([\s\S]*?)<\/code><\/pre>/g)].forEach(m => add(where, decode(m[1])));
    else if (value && typeof value === 'object') {
      if (value.solution && value.tests) add(`${where} ${value.title || 'editor'}`, value.solution.code || value.solution, value.tests);
      if (typeof value.code === 'string') add(where, value.code, '');
      if (value.figure && value.figure.widget === 'python.write' && value.answer && value.answer.solution) add(`${where} solution`, value.answer.solution.code, value.figure.params.tests);
      Object.keys(value).forEach(key => { if (typeof value[key] !== 'function') walk(value[key], `${where}.${key}`); });
    }
  };
  loadCurriculum().MATH_MODULES.find(m => m.id === 'python').topics.forEach(topic => walk(topic, topic.id));
  loadLessons(['python']).specs.forEach((spec, key) => walk(spec.cards, key));
  return list;
}

const list = collect();
const mine = list.map(({ code, tests }) => (tests ? Mini.check(code, tests, { ticks: 3e6 }) : Mini.run(code, { ticks: 3e6 })));
record(list.map(({ name, code, tests }, i) => [name, tests ? testScript(code, tests, mine[i].output) : code]), process.argv[2]).then(({ python, programs }) => {
  let bad = 0;
  programs.forEach((full, i) => {
    const page = mine[i];
    const { name, code, tests } = list[i];
    const report = text => { bad += 1; console.log(`- ${name}: ${text}\n${code}\n`); };
    if (tests) {
      const [output, failures] = full.output.split('---\n');
      if (full.error) report(`full Python stops with ${full.error.type}: ${full.error.message}`);
      else if (failures) report(failures.trim());
      else if (output !== page.output) report(`prints ${JSON.stringify(output)}, the page ${JSON.stringify(page.output)}`);
      else if (!page.passed) report('passes in full Python and fails in the page');
      return;
    }
    if (full.output !== page.output) report(`prints ${JSON.stringify(full.output)}, the page ${JSON.stringify(page.output)}`);
    const names = [full.error, page.error].map(e => (e ? `${e.type} on line ${e.line}` : 'no error'));
    if (names[0] !== names[1]) report(`full Python: ${names[0]}, the page: ${names[1]}`);
  });
  console.log(`${programs.length} programs of the course compared with Python ${python}: ${bad ? `${bad} differ` : 'all agree'}`);
  process.exitCode = bad ? 1 : 0;
});
