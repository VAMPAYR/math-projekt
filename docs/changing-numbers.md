# Changing numbers

A learner who sees a problem twice may remember its answer. So a problem can have a rule that gives it new numbers each time a page draws it. The rule draws a few numbers at random and computes the rest from them, so the learner has to work it out again.

The generator is seeded: the same seed always gives the same problem. That lets a tool try every rule hundreds of times and report a fault that anyone can repeat.

## Where the rules live

One file per course: `js/modules/vary_<course>.js`, with a script tag in `index.html` after the `deepen_*.js` files. The problems themselves stay unchanged in their own files. A file fills `window.MathNumbers['course-id::topic-id']` with a list of rules, one for each problem.

## One rule

```js
{
  question: 'Solve: $@ax + @b = @c$. $x =$?',
  first: { a: 2, b: 1, x: 7 },
  draw: r => ({ a: r.int(2, 9), b: r.int(1, 12), x: r.int(2, 12) }),
  work: v => ({ d: v.a * v.x, c: v.a * v.x + v.b }),
  explanation: '$@ax = @d$, so $x = @x$.',
  slips: [
    [v => (v.c + v.b) / v.a, 'Undo “plus $@b$” by subtracting $@b$ from both sides.'],
    [v => v.d, 'You have $@ax = @d$. Divide both sides by $@a$ to finish.']
  ]
}
```

Draw the answer first and compute the question from it. Here `x` is drawn and `c` follows, so the answer is always a whole number.

| Field | Rule |
| --- | --- |
| `question` | The text of the problem, with `@` and one letter in place of each number. `@ax` is the number `a` followed by an x. |
| `first` | The drawn numbers that give the written problem exactly, with the same answer. |
| `draw` | Returns the numbers that are drawn: `r.int(2, 9)` is a whole number from 2 to 9, `r.pick([10, 15, 20])` takes one from a list, and `r.sign()` is 1 or -1. |
| `work` | Returns the numbers that follow from the drawn ones. |
| `when` | Optional. Returns false for numbers that do not suit the problem, and the rule draws again. |
| `x` | The answer, drawn or computed. |
| `accept` | Only for answers that are not one plain number: `v => ['x^' + (v.a + v.b)]`, or `(v, w) => [w.slash(v.p, v.q)]` for a fraction. List the forms that a learner may type, the usual one first. |
| `hint`, `setup`, `explanation`, `solution` | The same texts with marks. Each of these texts that contains a number needs its own version here. |
| `slips` | Typical wrong answers. Each one has a function for the wrong answer and what a teacher would say to it. |
| `check` | Only when no equation of the explanation leads to the answer. `v => ...` tests the answer in another way and returns true. For an expression, compare both forms at two values: `v => [2, 5].every(x => v.a * (x + v.b) === v.a * x + v.c)`. |
| `answers: 3` | Only when the answer can take fewer than four values, such as the rank of a small matrix. It gives the number of values that must occur. |
| `falseLine: true` | Only when a text shows a false equation on purpose, such as “$6 = 5$, so there is no solution”. |

`work`, `accept`, and the functions of `slips` get a second argument with helpers that write a number properly:

| Helper | Gives |
| --- | --- |
| `w.plus(-3)` | `- 3`, and `w.plus(3)` gives `+ 3`. The mark then stands alone: `$x @s$`. |
| `w.lead(1)` | An empty text, so that `1x` becomes `x`. `w.lead(-1)` gives `-`. |
| `w.frac(6, 4)` | `\frac{3}{2}`, reduced, with the sign in front. `w.slash(6, 4)` gives `3/2` for an answer. |
| `w.round(2.675, 2)` | `2.68`. Use it after every calculation with decimals. |
| `w.gcd(12, 18)` | `6` |

## What makes a good rule

- The problem keeps its difficulty. An easy problem has small numbers in every draw, and a price stays a price that someone would pay.
- Every sentence is true for every draw. If a slip says “the last score has to lift the average”, `when` must make sure of it.
- The answer can be typed: a whole number, a short decimal, or a fraction. A rounded value stands after `\approx`, never after `=`.
- The numbers vary enough. Six different versions are the minimum, and fifty or more are better.
- No draw gives a coefficient of 1 or 0, two signs in a row, or “1 hours”.
- A number that can be negative stands between dollar signs, as in `$@a$`. In plain text its minus sign would be a hyphen.
- A vector outside a formula is written `&lt;@a,@b&gt;`. A browser takes `<a,b>` for a tag and shows nothing.
- Write “a $@m$ kg stone” and leave the article to the site. It shows “a 7 kg stone” and “an 8 kg stone”.
- The question does not show the answer. “$49 = 7^2$. What base is squared?” gives it away.

Leave a problem as it is when its point depends on its numbers, such as “How many solutions does this equation have?”.

## What a teacher says

- Name the slip, then point to the next step. Leave the answer out.
- Use one or two short sentences that also work for the ear. The learner can have them read aloud.
- Pick slips that learners make: a sign, a skipped step, an answer to another question.
- The slip nearest to the typed number speaks. When two slips with different words end at the same wrong number, the site draws again, because it could not tell which mistake was made. Rules where this happens in more than 40 percent of the draws are reported: give both slips the same words or choose another one.

## Checks

```
node tools/check_numbers.cjs geometry                every topic of a course
node tools/check_numbers.cjs geometry circles        one topic, with the problems that keep their numbers
node tools/check_numbers.cjs geometry circles show   the same, with two samples of each rule
```

The tool draws each rule 200 times with fixed seeds, so a fault comes back in the next run. It recalculates every equation in the texts (`tools/tex_value.cjs`), types the answer into the checker of the site, and looks for signs, words, and numbers that no author would write. When the question itself holds a derivative, an integral, a limit, a sum, or a vector, `tools/calculus_value.cjs` works out the answer again from the question alone, without the explanation, and the tool reports an answer that differs. It reads the formula best at the start of the question or right after “find” or “evaluate”. The last part of each line tells how many rules it could read. The tool cannot judge whether a sentence is true or helpful, so read the samples yourself. `tests/changing_numbers.test.cjs` runs the same checks.

Only typed answers (`freeResponse`) change their numbers so far. A recorded voice cannot cover numbers that are drawn at random, so the voice of the device reads the help for these problems.
