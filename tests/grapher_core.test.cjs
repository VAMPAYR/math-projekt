const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const context = { console };
context.window = context;
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'js/grapher_core.js'), 'utf8'), context, { filename: 'js/grapher_core.js' });
const Core = context.GrapherCore;
const plain = value => JSON.parse(JSON.stringify(value));
const close = (a, b, tolerance = 1e-8) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not ${b}`);

/* The meaning of the last row, with the other rows as its sheet. */
const sheet = (texts, options) => Core.readSheet(texts.map((text, id) => (typeof text === 'string' ? { id, text } : { id, ...text })), options);
const last = (...texts) => sheet(texts)[texts.length - 1];
const value = (...texts) => { const r = last(...texts); assert.notEqual(r.type, 'error', `${texts}: ${r.message}`); return r.value; };
const curve = (...texts) => { const r = last(...texts); assert.equal(r.type, 'curve', `${texts}: ${r.message}`); return r.draw[0].f; };
const VIEW = { left: -10, right: 10, bottom: -10, top: 10 };

test('arithmetic follows the usual order and reads products without a sign', () => {
  [
    ['2+3*4', 14], ['-2^2', -4], ['(-2)^2', 4], ['2^3^2', 512], ['2^-1', 0.5], ['1/2(4)', 2], ['3(1+1)', 6], ['|2-5|', 3], ['|-2|3', 6], ['5!', 120], ['3!!', 720],
    ['sqrt(16)', 4], ['√9', 3], ['8^(1/3)', 2], ['(-8)^(1/3)', -2], ['cbrt(-27)', -3], ['nthroot(16,4)', 2], ['sin(pi/2)', 1], ['sin pi', 0], ['cos^2(0)', 1], ['sin^-1(1)', Math.PI / 2],
    ['log(1000)', 3], ['log_2(8)', 3], ['ln(e^2)', 2], ['exp(0)', 1], ['mod(-1,3)', 2], ['nCr(5,2)', 10], ['nPr(5,2)', 20], ['gcd(12,18)', 6], ['lcm(4,6)', 12], ['floor(-1.5)', -2],
    ['round(2.345,2)', 2.35], ['3×4', 12], ['6÷3', 2], ['5−7', -2], ['2²', 4], ['1.5 + .5', 2], ['2pi', 2 * Math.PI], ['arctan(1)', Math.PI / 4], ['arctan(-1,-1)', -3 * Math.PI / 4]
  ].forEach(([text, wanted]) => close(value(text), wanted));
});

test('sums, products, integrals, lists, and points have values', () => {
  close(value('sum(n^2, n, 1, 4)'), 30);
  close(value('sum_(n=1)^4 n^2'), 30);
  close(value('prod(n, n, 1, 5)'), 120);
  close(value('int(x^2, x, 0, 3)'), 9);
  close(value('int_0^3 x^2 dx'), 9);
  close(value('int_0^1 x + 1 dx'), 1.5);
  close(value('int(1/sqrt(x), x, 0, 1)'), 2, 1e-5);
  close(value('int(e^(-x^2), x, -infty, infty)'), Math.sqrt(Math.PI), 1e-7);
  close(value('int(sin(x), x, 0, pi)'), 2);
  assert.deepEqual(plain(value('[1,2,3]^2')), [1, 4, 9]);
  assert.deepEqual(plain(value('[1...4]')), [1, 2, 3, 4]);
  assert.deepEqual(plain(value('[0,2,...,8]')), [0, 2, 4, 6, 8]);
  close(value('mean([2,4,9])'), 5);
  close(value('stdev([2,4,4,4,5,5,7,9])'), 2.13809, 1e-5);
  close(value('median([5,1,3])'), 3);
  close(value('L = [4,8]', 'L[2]'), 8);
  close(value('max(3, 7)'), 7);
  assert.deepEqual(plain(value('(1,2) + 2(3,4)')), [7, 10]);
  close(value('P = (3,4)', 'sqrt(P.x^2 + P.y^2)'), 5);
});

test('integration weights are exact for polynomials', () => {
  for (let n = 0; n <= 22; n += 2) close(Core.integrate(x => x ** n, -1, 1), 2 / (n + 1), 1e-14);
});

test('TeX from the course pages gives the same functions', () => {
  close(curve(String.raw`y = \frac{x^2 - 1}{x - 1}`)(3), 4);
  close(curve(String.raw`y = \frac{\sin(x)}{x}`)(1), Math.sin(1));
  close(curve(String.raw`y = \sqrt{x}`)(9), 3);
  close(curve(String.raw`y=\frac{1}{\sqrt{x^{2}+1}}`)(0), 1);
  close(curve(String.raw`y=x^{2}\left\{x>0\right\}`)(2), 4);
  assert.ok(Number.isNaN(curve(String.raw`y=x^{2}\left\{x>0\right\}`)(-2)));
  close(value(String.raw`\sum_{n=1}^{3}n`), 6);
  close(curve(String.raw`y=\frac{d}{dx}x^{3}`)(2), 12);
});

test('rows share functions, values, and derivatives in any order', () => {
  close(curve("g(x) = f'(x)", 'f(x) = x^3 - 3x', "g(x)")(2), 9);
  close(curve('f(x) = x^3', "y = f''(x)")(2), 12);
  close(curve('f(x) = sin(x)', 'h(x) = f(2x) + 1', 'h(x)')(0.3), Math.sin(0.6) + 1);
  close(curve('a = 2', 'b = a + 1', 'y = a x + b')(4), 11);
  close(curve('y = d/dx (x sin(x))')(1), Math.sin(1) + Math.cos(1));
  close(curve('y = d/dx x^x')(2), 4 * (Math.log(2) + 1));
  close(curve('y = d/dx int(t^2, t, 0, x^2)')(2), 64);
  close(curve('y = int(cos(t), t, 0, x)')(1), Math.sin(1));
  close(curve('y = d/dx sum(x^n, n, 0, 3)')(2), 17);
  close(curve('y = d/dx |x|')(-3), -1);
  close(curve('f(x) = x^2 - mod(x, 2)', "y = f'(x)")(0.5), 0, 1e-6);
  assert.ok(Number.isNaN(curve('y = d/dx ln(x)')(-1)), 'a derivative stops where the function stops');
  close(sheet(['y = sin(x)'], { degrees: true })[0].draw[0].f(90), 1);
  close(sheet(['y = d/dx sin(x)'], { degrees: true })[0].draw[0].f(0), Math.PI / 180);
});

test('every kind of row draws what it says', () => {
  const kinds = {
    'y = 2x + 1': 'curve', 'x^2': 'curve', 'x = y^2': 'curve', 'x = 3': 'curve', 'f(t) = t^2': 'curve', 'r = 2cos(3θ)': 'curve', '(cos t, sin t)': 'curve', 'x^2 + y^2 = 9': 'relation', 'xy = 1': 'relation',
    'y < 2x': 'region', '1 < x^2 + y^2 <= 4': 'region', 'r < 2': 'region', '(1, 2)': 'points', '[(1,2),(3,4)]': 'points', 'a = 3': 'slider', 'a = -0.5': 'slider', 'a = sqrt(2)': 'value', '3 < 4': 'truth', '"a note': 'note', '': 'empty'
  };
  Object.entries(kinds).forEach(([text, type]) => { const r = last(text); assert.equal(r.type, type, `${text}: ${r.message || r.type}`); });
  assert.equal(last('a = [1,2,3]', 'y = a x').draw.length, 3, 'a list draws a family');
  assert.equal(last('x = 3').draw[0].axis, 'y');
  assert.equal(last('y < 2x').draw[1].dashed, true);
  assert.equal(last('y <= 2x').draw[1].dashed, false);
  const [low, high] = last('(t, t^2) {-1 <= t <= 2}').domain;
  assert.deepEqual([low, high], [-1, 2]);
  close(curve('y = {x < 0: -x, x < 2: x^2, 7}')(-3), 3);
  close(curve('y = {x < 0: -x, x < 2: x^2, 7}')(5), 7);
  assert.ok(Number.isNaN(curve('y = x^2 {y < 4}')(3)), 'a condition may name the output');
});

test('points measure and make shapes, and a value that does not exist says so', () => {
  const points = ['A = (0, 0)', 'B = (3, 4)'];
  assert.equal(last(...points, 'distance(A, B)').value, 5);
  assert.deepEqual(plain(last(...points, 'midpoint(A, B)').value), [1.5, 2]);
  assert.deepEqual(plain(last(...points, 'polygon(A, B, (3, 0))').draw[0]), { kind: 'shape', points: [[0, 0], [3, 4], [3, 0]], closed: true });
  assert.equal(last('(1, 2), (3, 4)').value.length, 2);
  assert.equal(last('polygon((0, 0), (1, 1))').type, 'error');
  close(value('sin(30°)'), 0.5);
  close(value('20% * 50'), 10);
  assert.equal(Core.show(last('1/0').value), 'undefined');
  assert.equal(Core.show(last('0/0').value), 'undefined');
});

test('a mistake gets a sentence that helps', () => {
  assert.match(last('Y = 2X + 1').message, /small letters/);
  const says = (text, pattern) => { const r = last(...[].concat(text)); assert.equal(r.type, 'error', JSON.stringify(text)); assert.match(r.message, pattern); return r; };
  assert.deepEqual(plain(says('y = m x + b', /m, b have no value/).missing), ['m', 'b']);
  says('y = (x + 1', /not closed/);
  says('y = x +', /missing at the end/);
  says('y = f(x)', /not defined yet/);
  says('y = sin', /needs an input/);
  says(['a = 1', 'a = 2'], /already defined/);
  says(['a = b', 'b = a'], /refers to itself|depends on/);
  says('e = 3', /fixed value/);
  says('x + y', /Compare/);
  says('y = x # 2', /no meaning/);
  says('f(x) = f(x - 1)', /refers to itself/);
  assert.equal(last('constructor = 1').type, 'error');
});

test('nothing in a row is executed, and long or deep rows stop early', () => {
  ['alert(1)', 'constructor.constructor("x")()', '__proto__', '`${1}`', 'x'.repeat(500), '('.repeat(390)].forEach(text => assert.doesNotThrow(() => sheet([text])));
});

test('curves break at jumps and poles, stay whole when steep, and reach the end of their domain', () => {
  const lines = (text, from = -10, to = 10) => Core.sampleCurve(curve(text), from, to, 800, 0.05);
  assert.equal(lines('y = 1/x').length, 2);
  assert.equal(lines('y = tan(x)', -4.5, 4.5).length, 3);
  assert.equal(lines('y = floor(x)', 0.5, 3.5).length, 4);
  assert.equal(lines('y = 200x').length, 1);
  assert.equal(lines('y = x^9').length, 1);
  assert.equal(lines('y = cbrt(x)').length, 1);
  close(lines('y = sqrt(x)')[0][0][0], 0, 1e-9);
  close(lines('y = sqrt(4 - x^2)')[0].at(-1)[0], 2, 1e-9);
});

test('equations and regions match their formulas', () => {
  const circle = last('x^2 + y^2 = 9').draw[0];
  const lines = Core.levelLines(circle.F, VIEW, 100, 100);
  assert.equal(lines.length, 1, 'a circle is one closed line');
  lines[0].forEach(([x, y]) => close(Math.hypot(x, y), 3, 1e-3));
  assert.equal(Core.levelLines(last('y = 1/x + 0y').draw[0].F, VIEW, 100, 100).length, 2, 'the pole is not part of the curve');
  const area = text => Core.regionShapes(last(text).draw[0].F, VIEW, 200, 200).reduce((sum, s) => sum + Math.abs(s.reduce((a, p, i) => a + p[0] * s[(i + 1) % s.length][1] - s[(i + 1) % s.length][0] * p[1], 0)) / 2, 0);
  close(area('x^2 + y^2 < 9'), 9 * Math.PI, 0.05);
  close(area('1 < x^2 + y^2 < 9'), 8 * Math.PI, 0.1);
  close(area('y < x {0 < x < 2} {y > 0}'), 2, 0.05);
});

test('special points are found and written cleanly', () => {
  const points = text => { const f = curve(text); return plain(Core.specialPoints(f, Core.sampleCurve(f, -10, 10, 1000, 0.02))); };
  const parabola = points('y = x^2 - 4');
  assert.deepEqual(parabola.filter(p => p.kind === 'zero').map(p => p.x), [-2, 2]);
  assert.deepEqual(parabola.filter(p => p.kind === 'minimum').map(p => [p.x, p.y]), [[0, -4]]);
  const cubic = points('y = x^3 - 3x');
  assert.deepEqual(cubic.filter(p => p.kind === 'maximum').map(p => [p.x, p.y]), [[-1, 2]]);
  assert.deepEqual(points('y = (x-1)^2').filter(p => p.kind === 'zero').map(p => p.x), [1], 'a touching zero counts once');
  assert.equal(points('y = 3').filter(p => p.kind !== 'start').length, 0, 'a level line has no turning points');
  const f = curve('y = 2x + 1');
  const g = curve('y = -x + 4');
  const meet = plain(Core.crossings(Core.sampleCurve(f, -10, 10, 1000, 0.02), (x, y) => y - g(x), u => [u, f(u)]));
  assert.deepEqual(meet.map(p => [p.x, p.y]), [[1, 3]]);
  const holes = text => { const d = last(text).draw[0]; return plain(Core.holesOf(d.f, d.holes, -10, 10)).map(p => [p.x, p.y]); };
  assert.deepEqual(holes('y = (x^2 - 1)/(x - 1)'), [[1, 2]]);
  assert.deepEqual(holes('y = sin(x)/x'), [[0, 1]]);
  assert.deepEqual(holes('y = 1/x'), []);
});

test('a table feeds a fit, and the fit names its letters', () => {
  const table = { columns: [{ name: 'x1', cells: ['0', '1', '2', '3'] }, { name: 'y1', cells: ['1', '3', '5', '7'] }] };
  const line = last(table, 'y1 ~ m x1 + b');
  assert.equal(line.type, 'fit', line.message);
  const found = Object.fromEntries(line.params);
  close(found.m, 2, 1e-6);
  close(found.b, 1, 1e-6);
  close(line.r2, 1, 1e-9);
  close(value(table, 'y1 ~ m x1 + b', 'm + b'), 3, 1e-6);
  const growth = { columns: [{ name: 'x1', cells: ['0', '1', '2', '3'] }, { name: 'y1', cells: ['3', '6', '12', '24'] }] };
  const rise = Object.fromEntries(last(growth, 'y1 ~ a b^x1').params);
  close(rise.a, 3, 1e-4);
  close(rise.b, 2, 1e-4);
  const computed = sheet([{ columns: [{ name: 'x1', cells: ['1', '2', '3'] }, { name: 'x1^2', cells: [] }] }])[0];
  assert.deepEqual(plain(computed.series), [[[1, 1], [2, 4], [3, 9]]]);
});

test('typeset rows keep their brackets', () => {
  const tex = text => Core.statementTex(Core.parse(text));
  assert.equal(tex('y=(x+1)/2'), String.raw`y = \frac{x + 1}{2}`);
  assert.equal(tex('2(x+1)'), String.raw`2 \left(x + 1\right)`);
  assert.equal(tex('a-(b-c)'), String.raw`a - \left(b - c\right)`);
  assert.equal(tex('x1'), 'x_{1}');
  assert.equal(tex('y<=x'), String.raw`y \le x`);
  assert.equal(tex('(1/2)^2'), String.raw`\left(\frac{1}{2}\right)^{2}`);
});
