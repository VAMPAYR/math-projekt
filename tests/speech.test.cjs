// The rules that turn formulas and the sentences around them into spoken words.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({ console, setTimeout, clearTimeout, AbortController });
context.window = context;
['context', 'voice'].forEach(name => vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/tutor', `${name}.js`), 'utf8'), context, { filename: `${name}.js` }));
const say = context.TutorVoice.toSpeech;
const R = String.raw;

const RULES = {
  'bars are an absolute value, and a single bar means given': [
    [R`$e^{-m|x|}$ decays.`, 'e to the negative m times the absolute value of x decays.'],
    [R`Here $P(\text{ill} \mid +) = 0.5$.`, 'Here the probability of ill given positive equals 0.5.']
  ],
  'a comma or "all over" closes a part, without the word "end"': [
    [R`Take $\frac{b - a}{n}$.`, 'Take b minus a, all over n.'],
    [R`So $\sqrt{2 + a_n}$ grows.`, 'So the square root of 2 plus a sub n grows.']
  ],
  'chains of order name one variable or run on with "which"': [
    [R`$f = 0$ for $-\pi < x < 0$.`, 'f equals 0 for x between negative pi and 0.'],
    [R`Solve it on $[0, 2\pi)$.`, 'Solve it on the interval from 0 up to, but not including, 2 pi.']
  ],
  'the word in front decides the verb': [
    [R`Let $f(x) = x^2$.`, 'Let f of x equal x squared.'],
    [R`Take $f(x) = x^2$.`, 'Take f of x equal to x squared.'],
    [R`Photons have $\mu = 0$.`, 'Photons have mu equals 0.']
  ],
  'units are words': [
    [R`$g = 9.81\ \mathrm{m/s^2}$.`, 'g equals 9.81 meters per second squared.'],
    [R`It is zero at $t = \tfrac13$ s.`, 'It is zero at t equals one third of a second.'],
    [R`The rate is per m² and each s.`, 'The rate is per square meter and each s.'],
    ['Make every A a B.', 'Make every A a B.']
  ],
  'the number of a type is a number, also when it is written with Roman numerals': [
    ['A Type II error misses it.', 'A Type 2 error misses it.'],
    ['A Type I error is a false alarm.', 'A Type 1 error is a false alarm.']
  ],
  'a noun is not said twice, and numbers in brackets get the right noun': [
    [R`The points $(3, 4)$ and $(3, -4)$ lie on it.`, 'The points 3, 4 and 3, negative 4 lie on it.'],
    [R`Then $(1,0)$ lands on $(2,1)$.`, 'Then the pair 1, 0 lands on the point 2, 1.'],
    [R`The prior is Beta$(2,5)$.`, 'The prior is Beta 2, 5.']
  ],
  'factors keep "times" only where the listener needs it': [
    [R`$\cos\alpha\cos\beta$ is smaller.`, 'Cosine alpha cosine beta is smaller.'],
    [R`So $\beta = 1/k_BT$.`, 'So beta equals 1 over k sub B T.'],
    [R`It takes $h/\Delta E$.`, 'It takes h over delta E.'],
    [R`Use $1/(3 \times 7)$.`, 'Use 1 over the quantity 3 times 7.']
  ],
  'a product below a line keeps all its factors there': [
    [R`Let $F(s) = \frac{1}{(s+1)(s+3)}$.`, 'Let F of s equal 1 over the product of s plus 1 and s plus 3.'],
    [R`It is $\frac{5}{(x-2)(x+3)}$.`, 'It is 5 over the product of x minus 2 and x plus 3.'],
    [R`The rest is $\frac{x+1}{(x-2)(x+3)}$.`, 'The rest is x plus 1, all over the product of x minus 2 and x plus 3.'],
    [R`It equals $\frac{\theta^2}{n(n+2)}$.`, 'It equals theta squared over the product of n and n plus 2.'],
    [R`It equals $\frac{1}{x-2}(x+3)$.`, 'It equals 1 over the quantity x minus 2, times the quantity x plus 3.']
  ],
  'a raised index is not a power': [
    [R`Here $\Gamma^i_{00}$ and $\Gamma^\mu_{00}$ differ.`, 'Here capital gamma sub 0 0 upper i and capital gamma sub 0 0 upper mu differ.'],
    [R`Then $\Gamma^i_{00} c^2$ is small.`, 'Then capital gamma sub 0 0 upper i times c squared is small.'],
    [R`At rest, $\dot x^0$ is not zero.`, 'At rest, x dot upper zero is not zero.'],
    [R`The energy grows with $\dot x^2$.`, 'The energy grows with x dot squared.']
  ],
  'sizes use "by", and products do not': [
    [R`$A$ is a $2 \times 3$ matrix.`, 'A is a 2 by 3 matrix.'],
    [R`The rows give $7 \times 10^{-8}$.`, 'The rows give 7 times 10 to the negative 8.']
  ]
};

for (const [rule, cases] of Object.entries(RULES)) test(rule, () => cases.forEach(([source, words]) => assert.equal(say(source), words, source)));

test('a point inside a number does not end a sentence', () => {
  const pieces = (text, max) => [...context.TutorVoice.speechChunks(text, max)];
  assert.deepEqual(pieces('The value is 0.5, and 3.14 is close.'), ['The value is 0.5, and 3.14 is close.']);
  assert.deepEqual(pieces('Take 0.013 here! Is it small? Yes', 20), ['Take 0.013 here!', 'Is it small?', 'Yes']);
  assert.deepEqual(pieces(''), []);
});
