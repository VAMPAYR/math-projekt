# Contributor blueprint

This guide takes you from a fresh clone to a checked contribution. It covers a practice item, a topic, a course, a figure, a 3D lab, a card lesson, and a tutor provider. Each recipe starts from a working file in [`templates/`](../templates/README.md).

- [Start here](#start-here)
- [Project map](#project-map)
- [How a topic reaches the learner](#how-a-topic-reaches-the-learner)
- [Recipes](#recipes)
- [Content quality bar](#content-quality-bar)
- [Accessibility](#accessibility)
- [Originality and privacy](#originality-and-privacy)
- [Checks and what a failure means](#checks-and-what-a-failure-means)

The detailed contracts are in [architecture](architecture.md), [widget SDK](widget-sdk.md), [design system](design-system.md), and [tutor](tutor.md). When a document and the code disagree, the code is right. Please report the difference.

## Start here

You need Git and Node.js. Continuous integration uses Node 24. The site itself needs no install and no build.

```bash
node tools/serve.cjs                 # the site at http://localhost:8777
node tools/validate.cjs --quick      # every check except the regression tests
node tools/validate.cjs              # every check
```

Run `npm install` only for the browser tools in `tools/` and for rebuilding `vendor/`. The first browser run also needs `npx playwright install chromium`.

Run the quick check before you change anything. You then know which failures were there before you.

## Project map

```text
index.html            Page shell, icon symbols, and the ordered list of scripts
css/                  tokens.css holds every color; the other files read those tokens
js/
  sdk/                Motion, 2D figures, the widget registry, and the 3D runtime
  widgets/            2D figures, one file per subject
  labs/               3D labs, one file per subject
  modules/            Curriculum data: courses, topics, and practice
  lessons/            Authored card lessons, one file per course, loaded on demand
  lesson_library.js   Lesson format, validator, and the compiler for topics without a card lesson
  lesson_runner.js    Shows cards, checks answers, saves the position
  problem_engine.js   Practice items and answer checking
  code_practice.js    "Explain and build" on the reference pages of a programming course
  grapher_core.js     Graphing calculator: formulas and calculations, no DOM
  grapher.js          Graphing calculator: canvas, rows, sliders, tables
  review_engine.js    Spaced review
  glossary.js         Terms per course; glossary_extra.js adds notation
  learning_paths.js   Suggested routes and links between topics
  tutor/              Optional tutor, providers, and voice
  ui/                 Logo, companion, and course illustrations
  engine.js           Routes, views, progress, import, and export
templates/            Starter files for contributors
tests/                Regression tests that run without a browser
tools/                Checks, local server, screenshots, and the vendor build
dev/                  Galleries for figures and labs
vendor/               Pinned libraries and fonts with their licenses
```

All site scripts are classic scripts. Each one is wrapped in a function and exports one global. There are no ES modules, so the site also opens from a file.

## How a topic reaches the learner

1. **Data.** A file in `js/modules/` adds a topic object to `MATH_MODULES`. New files use `DeepenContent` from `js/modules/deepen_base.js`.
2. **Card lesson.** `#/learn/<module>/<topic>` asks `LessonLibrary` for a lesson. If `js/lessons/<module-id>.js` holds a spec for the topic, the learner gets it. Otherwise `LessonLibrary.compile` builds 9 to 16 cards from the topic data. It uses a figure whose tags name the topic when one exists.
3. **Practice.** `#/practice`, `#/challenge`, and `#/cards` show the practice lists of the topic. A card with `source: { field, index }` counts as the practice item it names.
4. **Review.** Each attempt updates the review schedule under `moduleId::topicId::field::index`. A miss brings the item back soon, and a correct answer brings it back later.
5. **Reference.** `#/reference/<module>/<topic>` shows the explanation, definitions, examples, and guides on one long page. The fields `counterexamples` and `verificationHabits` appear only in compiled lessons. An authored lesson must bring its own `counterexample` and `limits` cards.

Two rules protect saved progress:

- **Never rename a module id or topic id.** Progress is stored under `moduleId::topicId`.
- **Add practice items at the end of a list. Never insert, reorder, or remove.** The review schedule stores positions. To repair a wrong item, edit it in place.

## Recipes

Each recipe ends with the commands that check it. Paths in angle brackets are yours to choose.

### Add or correct practice

1. To correct an item, find its text in `js/modules/` and edit it in place.
2. To add items to a topic, open the `deepen_*.js` file of its course and append to the lists there. Only the first `DeepenContent.add` call for a topic takes effect, so do not write a second one. For a topic from a `new_*.js` or `m_*.js` file, append to the lists in that file.
3. Follow the item formats in [CONTRIBUTING.md](../CONTRIBUTING.md#practice-item-formats).
4. To give a typed problem new numbers on every visit, follow [changing-numbers.md](changing-numbers.md).
5. The grey example in an answer field (`placeholder: 'e.g. 5x+9'`) shows the form of an answer. It must differ from the answer.
6. Write `\approx` before a rounded value. `tests/equations.test.cjs` recalculates the equations of every text.

```bash
node tools/check_content.cjs <module-id>
```

### Add a topic

1. Copy `templates/topic.js` to `js/modules/new_<subject>.js`. Set the course, the topic id, and the position.
2. Replace the content. Keep every field. The topic needs at least 8 `freeResponse`, 5 `exercises`, 1 `multiPart`, 2 `strategySelect`, 1 `fadedExamples`, 3 `verificationHabits`, 1 `counterexamples`, 3 `flashCards`, and 2 `formalDefinitions`.
3. Add a script tag to `index.html`, after `js/modules/deepen_base.js` and next to the other `new_*.js` files.
4. Raise the topic count in `tests/curriculum_completeness.test.cjs` by one.
5. If `js/lessons/<module-id>.js` exists, add a card lesson for the topic. The lesson checker requires one for every topic of such a course. If the file does not exist, the compiler builds the lesson.
6. Optional: connect the topic to others in `js/learning_paths.js`.

```bash
node tools/check_content.cjs <module-id>
node tools/check_lessons.cjs <module-id>       # only when the course has a lesson file
node --test tests/curriculum_completeness.test.cjs tests/curriculum.test.cjs tests/lesson_library.test.cjs
```

The content checker reads the practice items. It does not read the hook, the concept, or the definitions of a new topic, so open the lesson and the reference page and read them.

### Add a course

1. Copy `templates/module.js` to `js/modules/m_<subject>.js`. Set the id, title, description, and `order`.
2. Add the script tag to `index.html`, after `js/modules/deepen_base.js`.
3. Add the id to a category in `MODULE_CATEGORIES` in `js/engine.js`. The category gives the course its hue. Without this step, the course appears under "Additional Topics".
4. Add an illustration under the same id in `MODULES` in `js/ui/iso_art.js`, with `alt` text and one marigold accent element.
5. Raise the module count and the topic count in `tests/curriculum_completeness.test.cjs`.
6. Optional: add glossary terms. A new course needs its own list in `DATA` in `js/glossary.js`, with at least 6 terms. Add the course to the list in `tests/glossary.test.cjs`, and raise the count there. `MathGlossary.extend` ignores a course that has no list.

```bash
node tools/check_content.cjs <module-id>
node --test tests/curriculum_completeness.test.cjs tests/curriculum.test.cjs tests/lesson_library.test.cjs tests/shell.test.cjs
node tools/shot.cjs "#/course/<module-id>" tmp/course.png
```

### Add a 2D figure

1. Search [the widget catalog](widget-catalog.md) first. A figure with other parameters may already show your idea.
2. Copy the constants and the `W.register({ ... })` call from `templates/widget.js` into the file in `js/widgets/` that fits the subject. If a name is taken there, put your part in a block of its own: `{ ... }`. Use the id `<group>.<name>`.
3. Set the parameters, `derive`, `controls`, `readout`, `describe`, and 2 to 5 goals. Each goal has `check` and `solution`, the parameter values that "Show me" moves to.
4. Draw in `build(fig)`. Use hue names such as `cobalt`, never color values.
5. Find the test that loads the file: `grep -l "widgets/<file>.js" tests/*.cjs`. Add the id to its list and one solution per goal to its table. If no test loads the file, add one that follows `tests/widgets_geometry.test.cjs`.
6. Test the mathematics as well. Compute one value by an independent route and compare.

```bash
node tools/catalog.cjs                                   # writes the catalog again
node --test tests/widgets_<file>.test.cjs tests/goal_solutions.test.cjs
node tools/visual_qa.cjs --widgets <group>.<name>        # both themes, two widths
```

Look at the figure at `http://localhost:8777/dev/gallery.html`. Drag the knob to both ends. A new **file** in `js/widgets/` also needs a script tag in `index.html` and in `dev/gallery.html`.

### Add a 3D lab

Use 3D only when the idea needs depth. A flat figure loads faster and is easier to read.

1. Copy the helpers and the definition from `templates/lab3d.js` into the file in `js/labs/` that fits the subject, and add the definition to the `definitions` array of that file. If a helper name is taken there, wrap your part in a function that returns the definition. Use the id `lab.<name>`.
2. Keep the mathematics in pure functions and export them on `_math`, so that tests can check them.
3. Build the scene from the parts of `kit`. The list is in [section 4 of the SDK](widget-sdk.md).
4. Write `fallback(fig)`. It must offer the same goals and at least one knob, because some learners have no WebGL.
5. Add the id, and one case per goal, to the test that loads the file. Find it with `grep -l "<file>_labs.js" tests/*.cjs`.

```bash
node tools/catalog.cjs
node --test tests/<the test file> tests/goal_solutions.test.cjs
node tools/visual_qa.cjs --widgets lab.<name>
```

Look at `http://localhost:8777/dev/labs.html?id=lab.<name>`, then add `&fallback=1`. A new file needs script tags in `index.html`, `dev/gallery.html`, and `dev/labs.html`.

### Add a card lesson

1. Read [section 5 of the SDK](widget-sdk.md) for the card types and answer kinds.
2. If `js/lessons/<module-id>.js` exists, add your `register` call to it. If you create the file, write a lesson for **every** topic of the course and add the module id to the `authored` list in `js/lesson_library.js`, in alphabetical order. Lesson files need no script tag.
3. Start from `templates/lesson.js`. Open with `discover` or `predict`, and end with `recap`.
4. Meet the checker's requirements:
   - 8 to 16 cards, and at least half of them ask the learner to act.
   - At least 4 answer kinds, with `slots`, `order`, or `estimate` among them.
   - At least 2 `check` cards, one `define` card, and one `limits` or `counterexample` card.
   - Feedback on every wrong option, and `verify` on every number.
   - Figure tasks that are open at the start and that "Show me" can finish.
   - No question copied from the practice of the topic.

```bash
node tools/check_lessons.cjs <module-id>
node tools/play_lessons.cjs <module-id>/<topic-id>                     # plays it like a learner
node tools/lesson_sheet.cjs <module-id>/<topic-id> tmp/lesson.png      # all cards on one sheet
```

`lesson_sheet.cjs` also names cards that scroll on a phone. Shorten the text or hide a control on those cards.

### Add a tutor provider

1. If the server offers an OpenAI-style `/chat/completions` route, no code is needed: the learner can choose **Custom server**. For a named entry, `openAICompatible(preset)` in `js/tutor/providers.js` does the work.
2. Otherwise copy `templates/provider-adapter.js` to `js/tutor/<name>.js`. Add a script tag to `index.html` after `js/tutor/providers.js` and before `js/tutor/tutor.js`.
3. Set `kind` truthfully. The settings use it, together with `endpoint`, to tell the learner where messages go.
4. Send requests only through `TutorProviders.request`, and check addresses with `TutorProviders.checkUrl`.
5. Add tests with a false `fetch`, as in `tests/tutor_providers.test.cjs`. Cover a complete reply, a reply that stops early, an error, and a stop by the learner.

```bash
node --test tests/tutor_providers.test.cjs tests/tutor_ui.test.cjs
```

Never put a key in code, a URL, a test, or a log. Keys belong in a field of type `password`.

## Content quality bar

- **Start from first principles.** Begin with a case that the learner can work out. Build the general statement from it, and give the reason for each step.
- **State every hypothesis.** Say what the result needs before anyone uses it.
- **Show where it fails.** Drop one hypothesis and give the case that breaks. Test units, limiting values, and symmetry.
- **Make numbers checkable.** Every numeric answer in a new topic or lesson has `verify`, a function that computes the answer from the givens. Use a calculation path independent of the explanation. A function that returns the same constant checks nothing.
- **Use wrong options that name a real slip.** Each wrong option comes from a mistake that a learner makes, and its message names that mistake. Do not write "Incorrect" alone.
- **Keep one idea per card.** Prompt the learner to work a case or make a prediction before stating the general rule.
- **Ask about what the figure marks.** The object in the question is the object that the figure colors and labels. Name it by that color, letter, or label. If "that line" or "the other angle" fits two objects, the card is broken.
- **Show a word before you use it.** Point to a new word in a labeled figure, then use it in a question. Do not define words that an earlier course teaches. One short naming card in a lesson is enough.
- **Follow a figure task with a question.** A learner can hit a target by chance. The next question asks for the reason, or asks for the same idea with other numbers.
- **Try to misread it.** Answer the question in every sensible way. If a careful reader can reach a wrong option, change the wording or the figure. If a slip is likely, give it its own feedback.
- **Avoid dark patterns.** Lessons use no countdown timers, no guilt messages for missed days, no leaderboards, and no celebratory effects after wrong answers. Feedback states "Not yet" and explains the mistake.
- **Write plainly.** Use short sentences and active verbs. The content checker rejects a list of inflated words; `BANNED` in `tools/check_content.cjs` holds it.

TeX belongs in `String.raw` strings, and every formula stands between dollar signs. A slash between two clear parts appears as a stacked fraction (`js/sdk/tex.js`); write `\frac{}{}` where the slash has two readings. Put spaces around `<` and `>` inside `$...$`, because `a<b` can open an HTML tag. Write money as `\$5` or `5 USD`.

## Accessibility

- Every control works with the keyboard and shows a visible focus ring.
- Every control and figure has a name. `describe` states what a figure shows, with its current numbers.
- Targets measure at least 44 by 44 pixels. Links inside running text are exempt.
- Color never carries meaning alone. Add a label, a pattern, or an icon.
- Text reaches a contrast of 4.5 to 1 in both themes. Use the tokens in `css/tokens.css` and no other colors.
- With reduced motion, a figure shows its final state at once. `MotionKit` and the SDK handle this. Do not start your own animation loops.
- Pages work at a width of 320 pixels without horizontal scrolling.

## Originality and privacy

- Write every explanation, problem, and figure yourself. You may check facts in a book. You may not copy its text, its problems, or its figures, and you may not paraphrase closely.
- Do not name books or their authors as sources in the site. Keep reference files in the ignored folders `sources/`, `books/`, or `references/`. Never commit them.
- Do not commit local machine paths, personal data, keys, or tokens. The privacy check looks for common patterns. It cannot recognize everything, so read your own diff.
- To protect terms of your own, such as a private project name, list them in `tmp/private-terms.txt`, one per line. The privacy check reads the file, and Git ignores it.
- Do not add requests to other servers. The site loads its libraries and fonts from `vendor/`. The services that a learner connects to the tutor are the only exception.
- Do not add analytics. Learning data stays in the browser.

## Checks and what a failure means

`node tools/validate.cjs` runs the checks in this table side by side and prints `pass` or `FAIL` for each. The exit code is 1 when any check fails.

| Check | Run it alone | A failure means |
|---|---|---|
| syntax | `node --check <file>` | A script does not parse. In content files, look for an unclosed string or a missing comma. |
| assets | Part of `validate.cjs` | A script is missing from `index.html`, is listed twice, or points at a missing file. |
| privacy | Part of `validate.cjs` | A file holds a local path, something shaped like a key, or the name of an ebook file. |
| media | Part of `validate.cjs` | A recorded audio clip, sound file, model weight, or rendered video is tracked in the repository. |
| contrast | Part of `validate.cjs` | A text color in `css/tokens.css` falls below 4.5 to 1 on one of the surfaces. |
| content | `node tools/check_content.cjs <module-id>` | An item breaks a rule: `verify` disagrees with `accept`, a wrong option has no explanation, TeX does not parse, a question repeats, or a new topic has too few items. |
| lessons | `node tools/check_lessons.cjs <module-id>` | A card lesson breaks the format, a figure task starts solved or cannot be solved by "Show me", or a topic of a course with a lesson file has no lesson. |
| catalog | `node tools/catalog.cjs --check` | A figure changed. Run `node tools/catalog.cjs` and include the new catalog. |
| tests | `node --test tests/<name>.test.cjs` | Behavior changed. Read the message before you change the test. Update a count or a list only when your contribution explains it. |

These checks need a browser, the running site, and `npm install`. They are not part of `validate.cjs`.

| Command | What it finds |
|---|---|
| `node tools/visual_qa.cjs` | Script errors, formulas that do not render, horizontal overflow, colliding labels, and targets that are too small, on the main screens |
| `node tools/visual_qa.cjs --lessons <module-id>` | The same, on every card of a course |
| `node tools/visual_qa.cjs --widgets <prefix>` | The same, for figures |
| `node tools/screenshots.cjs` | No check; regenerates the README screenshots after visual design changes |
| `node tests/browser-offline.cjs` | Files that are missing from the offline copy, and faults in the "Use as an app" sheet on Android and iPhone screens |
| `node tests/browser-python.cjs` | Errors in the program editor and on every page of the Python course |
| `node tools/play_lessons.cjs <module-id>` | Cards that a learner cannot finish, and "Show me" steps that miss their goal |
| `node tools/shot.cjs "#/learn/<module>/<topic>" tmp/card.png` | One screenshot, with the errors of that page |

A clean run does not prove that the mathematics is right. Work each new problem by hand once, and look at each new figure in both themes.
