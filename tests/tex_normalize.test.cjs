/* The engine reads TeX back from rendered HTML, where the browser has escaped <, > and &.
   normalizeTexForKatex must undo that, or matrix columns print "amp;" on the page. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'js/engine.js'), 'utf8');
const match = source.match(/function normalizeTexForKatex\(tex\) \{[\s\S]*?\n  \}/);
assert.ok(match, 'js/engine.js defines normalizeTexForKatex');
const normalize = vm.runInNewContext(`(${match[0]})`);
const katex = require(path.join(root, 'vendor/katex/katex.min.js'));

test('matrix column separators survive the trip through HTML', () => {
  const tex = normalize(String.raw`\begin{pmatrix} 1 &amp; 2 \\ 3 &amp; 4 \end{pmatrix}`);
  assert.equal(tex, String.raw`\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}`);
  const html = katex.renderToString(tex, { throwOnError: true });
  assert.ok(!/amp;amp;|>amp</.test(html));
});

test('escaped inequalities become relation commands, once or twice escaped', () => {
  for (const [input, relation] of [['x &lt; 3', '\\lt'], ['x &amp;lt; 3', '\\lt'], ['x &gt; 3', '\\gt'], ['x &amp;gt; 3', '\\gt']]) {
    const tex = normalize(input);
    assert.ok(tex.includes(relation), `${input} became ${tex}`);
    assert.ok(!tex.includes('&'), `${input} became ${tex}`);
    assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true }));
  }
});

test('plain TeX passes through unchanged', () => {
  const tex = String.raw`\frac{a}{b} + \sqrt{2} \leq 5`;
  assert.equal(normalize(tex), tex);
});
