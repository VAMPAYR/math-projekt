// Regression checks for the conditions of the theorems of Green and Stokes, in the lessons and in their practice.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCurriculum } = require('../tools/check_content.cjs');

const context = loadCurriculum();
const course = context.MATH_MODULES.find(m => m.id === 'calculus3');
const topic = id => course.topics.find(t => t.id === id);
const problem = words => {
  const found = topic('stokes-divergence-theorems').freeResponse.filter(p => p.question.includes(words));
  assert.equal(found.length, 1, words);
  return found[0];
};
const near = (a, b, within = 1e-3) => assert.ok(Math.abs(a - b) < within, `${a} is not ${b}`);

/* The integral of a field along a path r(t) for t from 0 to 1, by the midpoint rule. */
function along(field, path, steps = 3000) {
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const start = path(i / steps), end = path((i + 1) / steps);
    const force = field(...path((i + 0.5) / steps));
    sum += force.reduce((total, part, k) => total + part * (end[k] - start[k]), 0);
  }
  return sum;
}
const circle = (radius, x = 0, direction = 1) => t => [x + radius * Math.cos(2 * Math.PI * t), direction * radius * Math.sin(2 * Math.PI * t)];
const vortex = (x, y) => [-y / (x * x + y * y), x / (x * x + y * y)];

test('Stokes names the orientation of the boundary, and the triangle has the circulation of its path', () => {
  assert.match(JSON.stringify(topic('stokes-divergence-theorems').formalDefinitions), /right-hand orientation/);
  const { question } = problem('boundary of the triangle');
  assert.match(question, /counterclockwise seen from the side of/);
  const rule = context.MathNumbers['calculus3::stokes-divergence-theorems'].find(r => r.question.includes('boundary of the triangle'));
  for (let i = 0; i < 12; i++) {
    const { k, a, x } = i ? context.ProblemEngine.rollNumbers(rule, `scope ${i}`) : context.ProblemEngine.completeRule(rule, rule.first);
    const corners = [[a, 0, 0], [0, a, 0], [0, 0, a], [a, 0, 0]]; // seen from (a,a,a) this order runs counterclockwise
    const side = n => t => corners[n].map((c, j) => c + t * (corners[n + 1][j] - c));
    near([0, 1, 2].reduce((sum, n) => sum + along((p, q, r) => [k * r, k * p, k * q], side(n), 200), 0), x);
  }
});

test('Green keeps the region on the left, and the opposite direction changes the sign of the area', () => {
  assert.match(topic('stokes-divergence-theorems').concept.html, /oriented so \$D\$ stays on your left/);
  const enclosed = problem('Find the area it encloses');
  assert.match(enclosed.question, /counterclockwise/);
  const [, circulation] = enclosed.question.match(/around it is \$(\d+)\$/);
  assert.equal(Number(enclosed.accept[0]), circulation / 2);
  near(along((x, y) => [-y, x], circle(3)), 2 * 9 * Math.PI);
  near(along((x, y) => [-y, x], circle(3, 0, -1)), -2 * 9 * Math.PI);
  const ellipse = problem('to find the area enclosed by $x=2\\cos t$, $y=5\\sin t$');
  near(along((x, y) => [-y / 2, x / 2], t => [2 * Math.cos(2 * Math.PI * t), 5 * Math.sin(2 * Math.PI * t)]), Number(ellipse.accept[0]), 0.006);
});

test('a field without curl has a potential only where the domain has no hole', () => {
  const definitions = JSON.stringify(topic('stokes-divergence-theorems').formalDefinitions);
  assert.match(definitions, /continuous partials on a simply connected open domain/);
  assert.match(definitions, /Without simple connectedness this can fail/);
  assert.match(JSON.stringify(topic('vector-fields-line-integrals').flashCards), /origin hole violates simple connectedness/);
  near(along(vortex, circle(5)), Number(problem('counterclockwise around the circle of radius $5$ centered at the origin').accept[0]), 0.006);
  near(along(vortex, circle(1, 3)), Number(problem('around the circle of radius $1$ centered at $(3,0)$').accept[0]));
});
