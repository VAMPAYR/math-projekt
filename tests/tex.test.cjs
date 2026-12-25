const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { katexRenderer, checkNotation, mathTex } = require('../tools/check_content.cjs');

const { stack, openSlashes } = mathTex;
const katex = katexRenderer();
const T = String.raw;
const same = pairs => pairs.forEach(([from, to]) => {
  assert.equal(stack(from), to, from);
  katex.renderToString(stack(from), { throwOnError: true, strict: 'ignore' });
});

test('a slash between two clear parts becomes a stacked fraction', () => same([
  [T`1/2`, T`\frac{1}{2}`],
  [T`\text{opp}/\text{hyp}`, T`\frac{\text{opp}}{\text{hyp}}`],
  [T`\sqrt{3}/2`, T`\frac{\sqrt{3}}{2}`],
  [T`(x^2-4)/(x-2)`, T`\frac{x^2-4}{x-2}`],
  [T`a + b/c`, T`a + \frac{b}{c}`]
]));

test('derivatives and named functions keep their meaning', () => {
  for (const [from, over, under] of [
    [T`dy/dx`, 'dy', 'dx'], [T`\Delta y/\Delta x`, T`\Delta y`, T`\Delta x`], [T`\partial f/\partial x`, T`\partial f`, T`\partial x`],
    [T`\sin\theta/\cos\theta`, T`\sin\theta`, T`\cos\theta`], [T`P(A\cap B)/P(B)`, T`P(A\cap B)`, 'P(B)'], [T`2\pi/T`, T`2\pi`, 'T']
  ]) assert.equal(stack(from), T`\frac{${over}}{${under}}`, from);
});

test('exponents, units, and quotient sets keep their slash', () => {
  for (const tex of [T`x^{1/2}`, T`a_{i/j}`, T`5\,\text{m/s}`, T`\mathbb{Z}/n\mathbb{Z}`, T`a{/}b`]) assert.equal(stack(tex), tex);
});

test('a slash with two possible readings stays and is reported', () => {
  for (const tex of [T`1/2x`, T`a/b/c`, T`\ln 4/3`, T`\sin x/2`]) {
    assert.ok(stack(tex).includes('/'), tex);
    assert.equal(openSlashes(tex).length > 0, true, tex);
  }
  assert.equal(openSlashes(T`\frac{\ln 4}{3} = x/2`).length, 0);
});

test('text that cannot be read as a formula comes back unchanged', () => {
  for (const tex of ['', '/', T`\frac{1}{`, 'a/', '/b', T`{a/b`]) assert.equal(stack(tex), tex);
});

test('a second pass changes nothing', () => {
  for (const tex of [T`(1/2)(3/4)`, T`\left(a/b\right)^2`, T`x = -b/(2a)`]) assert.equal(stack(stack(tex)), stack(tex));
});

test('keyboard notation outside dollar signs is reported', () => {
  const report = text => { const errors = []; checkNotation(text, 'here', errors); return errors.length; };
  for (const text of ['sin = opp/hyp', 'c = sqrt(169)', 'Why does x^0 = 1?', 'C = 2*pi*r', '1/2', 'as h->0', 'the term a_n', T`The value is $\ln 4/3$.`, 'Write it as <a,b,c>.']) assert.ok(report(text) > 0, text);
  for (const text of ['A car moves at 60 km/h.', 'Type a fraction like a/b.', T`The slope is $\text{rise}/\text{run}$.`, 'Two of 10 m/s and 3 kg·m/s.', 'Enter <code>sqrt(2)</code>.', '45 / 50', 'Write it as &lt;a,b,c&gt;.', '<p class="key">Two lines.<br/>One card.</p>']) assert.equal(report(text), 0, text);
});

test('every place that draws a formula stacks its fractions', () => {
  const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  for (const file of ['js/engine.js', 'js/lesson_runner.js', 'js/sdk/figure.js', 'js/tutor/tutor.js']) assert.match(read(file), /MathTex\.stack\(/, file);
  const page = read('index.html');
  assert.ok(page.indexOf('js/sdk/tex.js') > 0 && page.indexOf('js/sdk/tex.js') < page.indexOf('js/sdk/figure.js'));
});
