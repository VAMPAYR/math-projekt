# Changing numbers

A learner who sees a problem twice may remember its answer. A problem with several rows of numbers shows another row on each visit, so the learner has to work it out again.

The rows are written by hand and checked by a test. Free random numbers would give ugly fractions, wrong explanations, and lines that no recorded voice could read.

## Where the rows live

One file per course: `js/modules/vary_<course>.js`, with a script tag in `index.html` after the `deepen_*.js` files. The problems themselves stay unchanged in their own files. A file fills `window.MathNumbers['course-id::topic-id']` with a list of entries.

## One entry

```js
{
  question: 'Solve: $@ax + @b = @c$. $x =$?',
  rows: [{ a: 2, b: 1, c: 15, d: 14, x: 7 }, { a: 3, b: 2, c: 17, d: 15, x: 5 }, { a: 4, b: 3, c: 27, d: 24, x: 6 }],
  check: v => v.a * v.x + v.b === v.c && v.d === v.a * v.x,
  explanation: '$@ax = @d$, so $x = @x$.',
  slips: [[v => (v.c + v.b) / v.a, 'Undo “plus $@b$” by subtracting $@b$ from both sides.']]
}
```

| Field | Rule |
| --- | --- |
| `question` | The text of the problem, with `@` and one letter in place of each number. The first row must give the written problem exactly. |
| `rows` | At least three rows. `x` is the answer, and each row has a different one. Write a number as a string when its zeros matter: `'0.10'`. |
| `check` | Returns true when the numbers of a row fit together. Test the equation itself, so a typing mistake cannot pass. |
| `explanation`, `hint` | Optional texts with the same marks. A text without an entry here stays as it is, so it must hold for every row. |
| `slips` | Typical wrong answers. Each one has a function for the wrong value and what a teacher would say to it. |

## What a teacher says

- Name the slip, then point to the next step. Leave the answer out.
- Use one or two short sentences that also work for the ear. The learner can have them read aloud.
- Pick slips that learners make: a sign, a skipped step, an answer to another question.

## Limits

Only typed answers (`freeResponse`) change their numbers so far. Leave a problem out when its point depends on the numbers, such as “How many solutions does this equation have?”.

`node --test tests/changing_numbers.test.cjs` checks every row, every text, and every slip.
