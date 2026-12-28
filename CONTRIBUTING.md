# Contributing to Math Projekt

Contributions that improve mathematical accuracy, feedback, accessibility, or reliability are welcome. This guide covers local setup, the pull request workflow, and practice item formats. Additional references:

- [Contributor blueprint](docs/contributor-blueprint.md): the project map and step-by-step recipes for a topic, a course, a figure, a 3D lab, a card lesson, or a tutor provider.
- [Starter templates](templates/README.md): a complete working example of each.
- [Agent playbook](docs/agent-playbook.md): a short guide for AI agents, with the common traps and a definition of done.

## Setup

```bash
git clone https://github.com/VAMPAYR/math-projekt.git
cd math-projekt
npm start
```

The site opens at `http://localhost:8777`. You need Node.js. The site and its automated checks need no `npm install`. Install the development packages only for browser checks or for rebuilding `vendor/`.

## Useful contributions

- Mathematical corrections, clearer explanations, and improved hints
- New practice items, topics, card lessons, 2D figures, and 3D labs
- Accessibility fixes for keyboard navigation, labels, contrast, focus order, and narrow screens
- Bug fixes with reproduction steps

Small fixes can go straight to a pull request. Open an issue before you start a new course, a new library, or a change to a shared contract such as the widget SDK.

## Pull requests

1. Fork the repository and create a branch, for example `content/add-set-theory-problems`.
2. Make one coherent change. Follow the matching recipe in the blueprint.
3. Run the checks:

   ```bash
   node tools/validate.cjs
   ```

4. Open the changed pages in a browser, at desktop and phone width, in light and dark.
5. Open a pull request into `main`. State what changed, why, and what you tested.

GitHub Actions runs the same command on every push and pull request. [The blueprint explains each check](docs/contributor-blueprint.md#checks-and-what-a-failure-means) and what a failure means.

## Practice item formats

All examples alias `String.raw` to `S` so TeX backslashes are preserved verbatim:

```js
const S = String.raw;
```

Rules for every item:

- `difficulty` is `easy`, `medium`, or `hard`.
- The question states one precise task with one defensible answer.
- Write the explanation as ordered steps ending with the final result. After a second incorrect attempt, the interface shows the initial steps; after a third incorrect attempt, it shows the full solution.
- Add new items at the **end** of a list. Review schedules store positions, so never insert, reorder, or remove. Repair a wrong item in place.

### Multiple choice: `exercises`

```js
{
  difficulty: 'easy',
  question: S`If $A = \{1, 2, 2, 3\}$, what is $|A|$?`,
  options: ['$2$', '$3$', '$4$', '$8$'],
  correctIndex: 1,
  hint: '<p>A set counts each member once.</p>',
  correctExplanation: S`The members are $1$, $2$, and $3$, so $|A| = 3$.`,
  wrongExplanations: {
    0: S`This leaves out one of the members $1$, $2$, and $3$.`,
    2: S`This counts the repeated $2$ twice.`,
    3: S`This adds the entries. Cardinality counts members.`
  }
}
```

`correctIndex` is zero-based. Provide at least three options. Base each wrong option on a common mistake and explain that mistake in `wrongExplanations`. Hints should guide the method without stating the answer.

### Typed answers: `freeResponse`

```js
{
  difficulty: 'medium',
  question: S`If $|A| = 10$, $|B| = 7$, and $|A \cap B| = 3$, what is $|A \cup B|$?`,
  accept: [14],
  verify: () => (10 - 3) + (7 - 3) + 3,
  placeholder: 'Number',
  hint: S`<p>How often does $|A| + |B|$ count the shared members?</p>`,
  explanation: S`$10 + 7 - 3 = 14$. The shared members were counted twice.`
}
```

- `verify` computes the answer from the given values using a calculation path independent of the explanation. Every numeric answer in a new topic requires `verify`.
- Equivalent numbers match by value: `accept: [0.25]` also accepts `1/4`, `25/100`, and `2.5e-1`.
- For words or symbols, list the accepted variants: `accept: ['diagonalization', 'diagonal argument']`.
- Answers are checked for exact equivalence up to floating-point rounding. Add `tolerance`, an absolute error in the units of the answer, only when the question asks for an approximation, and state the allowed error in the question.
- `solution` is optional and shows a longer method.

The same rules hold for `accept`, `verify`, and `tolerance` on the parts of `multiPart`, the blanks of `fillBlanks`, and the steps of `fadedExamples`.

### Several parts: `multiPart`

```js
{
  difficulty: 'medium',
  question: S`A gardener has $32$ m of edging for a rectangular bed.`,
  parts: [
    { question: 'What do the width and the height add up to, in meters?', accept: [16], verify: () => 32 / 2, placeholder: 'Number', explanation: 'Half of the edging covers one width and one height.' },
    { question: 'What is the largest possible area?', accept: [64], verify: () => (32 / 4) ** 2, placeholder: 'Number', explanation: S`Equal sides of $8$ give $64$.` }
  ],
  completionMessage: 'The square uses its perimeter best.'
}
```

### Choosing a method: `strategySelect`

The task is in `scenario`. The learner picks a method before computing.

```js
{
  difficulty: 'easy',
  scenario: S`A data set has $8$ values with mean $20$. You need the sum.`,
  options: ['Multiply the mean by the number of values', 'Subtract the number of values from the mean', 'Order the values and find the median'],
  correctIndex: 0,
  explanation: S`The mean is the sum divided by the count, so the sum is $20 \cdot 8 = 160$.`,
  wrongExplanations: {
    1: 'Subtraction does not undo a division by the count.',
    2: 'The median describes the middle position and does not determine the sum.'
  }
}
```

If several methods work, state the criterion that makes one best. This item type shows no `hint`.

### Fading solutions: `fadedExamples`

The first steps are given, and the learner completes the rest. Each step has either `given`, or `prompt` and `accept`.

```js
{
  difficulty: 'easy',
  problem: S`Solve $3x + 5 = 20$.`,
  steps: [
    { given: S`Subtract $5$ from both sides: $3x = 15$.` },
    { prompt: S`Divide both sides by $3$. What is $x$?`, accept: [5], explanation: S`$x = \frac{15}{3} = 5$.`, wrongHint: S`Divide $15$ by the coefficient $3$.` }
  ],
  completionMessage: S`Check: $3 \cdot 5 + 5 = 20$.`
}
```

### Ordering steps: `stepBuilder`

Write the steps in the correct order. The page shuffles them. Each step is one mathematical action.

```js
{
  difficulty: 'medium',
  question: S`Solve $2x + 3 = 11$.`,
  steps: [
    { content: S`Subtract $3$ from both sides: $2x = 8$.` },
    { content: S`Divide both sides by $2$: $x = 4$.` },
    { content: S`Check: $2 \cdot 4 + 3 = 11$.` }
  ],
  explanation: 'Each operation keeps the equation true and isolates the variable.'
}
```

### Comparing quantities: `quantComparison`

```js
{
  difficulty: 'medium',
  setup: S`$r$ is a nonzero real number.`,
  quantityA: '$r^2$',
  quantityB: '$1$',
  correctIndex: 3,
  hint: '<p>Try a number between 0 and 1, then one above 1.</p>',
  explanation: S`At $r = 0.5$, A is smaller. At $r = 2$, A is greater. The relationship is not fixed.`,
  wrongExplanations: {
    0: S`A is smaller when $r = 0.5$.`,
    1: S`A is greater when $r = 2$.`,
    2: S`The quantities are equal only when $r = 1$ or $r = -1$.`
  }
}
```

The page supplies the four choices: `0` means A is greater, `1` means B is greater, `2` means equal, and `3` means that the information does not decide. Do not add `options`. To justify `3`, show two allowed cases with different relationships.

### Several correct options: `multiSelect`

```js
{
  difficulty: 'easy',
  question: S`Which integers are factors of $30$? Select all that apply.`,
  options: ['$3$', '$4$', '$5$', '$8$'],
  correctIndices: [0, 2],
  hint: '<p>A factor divides 30 without a remainder.</p>',
  explanation: S`$30 = 3 \cdot 10 = 5 \cdot 6$. Division by $4$ or $8$ leaves a remainder.`
}
```

Credit requires exactly the listed options.

### Notation

- Write TeX in `String.raw` strings, inside `$...$` or `$$...$$`.
- Enclose every formula in dollar signs, including short expressions: `$\sqrt{3}/2$` rather than `sqrt(3)/2`.
- Both `a/b` and `\frac{a}{b}` render as stacked fractions. Use `\frac` whenever a slash is ambiguous, as in `\ln 4/3`; the content checker flags ambiguous slashes. Exponents, indices, and units keep the inline slash, and `{/}` forces an inline slash anywhere.
- Put spaces around `<` and `>` in formulas, because `a<b` can open an HTML tag.
- Write money as `\$5` or `5 USD`.
- Close every HTML tag.
- Include all required data in each question, because practice mode displays items independently of the lesson.

## Originality and privacy

Write every explanation, problem, and figure from scratch without copying or closely paraphrasing textbooks, courses, or tests. Do not commit reference books, local paths, personal data, keys, recorded voice clips, sound files, or rendered films. See [the originality and privacy rules](docs/contributor-blueprint.md#originality-and-privacy).

## License of contributions

Math Projekt is free for noncommercial use, and its maintainer may offer commercial licenses. When you open a pull request, you confirm that:

- you wrote the change, or you have the right to submit it,
- it may be published under the licenses in [LICENSE](LICENSE),
- the maintainer, Albaraa Mesawi (VAMPAYR), may also publish it under other licenses, including commercial ones.

You keep the copyright in your work.

## Bug reports

A useful report names the course, topic, and study mode, and gives:

- the steps that reproduce the problem,
- what you expected and what happened,
- browser, operating system, and screen size,
- console errors, and a screenshot when the problem is visible.

## Checklist

- [ ] `node tools/validate.cjs` passes, or the pull request names each failure that was there before.
- [ ] Every new numeric answer was verified by an independent calculation.
- [ ] The changed pages work with the keyboard and on a phone, in light and dark.
- [ ] Module ids, topic ids, storage keys, and the order of existing practice items are unchanged.
- [ ] Text, problems, and figures are original, and you agree to the license of contributions.
- [ ] The pull request holds one coherent change and states what was tested.
