# Math Projekt

Interactive mathematics, theoretical physics, and programming, from first principles to worked applications.

Each topic opens as a short card lesson: act on a figure, make a prediction, build the idea, and then see where it fails. The site runs in the browser. It needs no account and no install, and progress stays on your device.

![The start page with the next lesson, a plan for today, and the week](docs/screenshots/studio-home.png)

| A lesson card | A 3D lab in the dark theme |
|---|---|
| ![A card that asks the reader to drag a point on the unit circle](docs/screenshots/studio-lesson.png) | ![A card with a membrane that the reader stretches while the flux of the curl stays equal to the circulation](docs/screenshots/studio-lab.png) |

## What is here

- **32 courses with 235 topics**, from number systems to linear algebra, vector calculus, probability, statistics, quantitative finance, the mathematics and physics of the Landau theoretical minimum, and Python from first principles.
- **Card lessons** with nine card types and seven kinds of answer, among them dragging a figure to a goal, filling slots in a formula, ordering a proof, and estimating.
- **317 interactive figures**, 40 of them 3D labs. Each one also works with the keyboard, describes its state in words, and states what to look for. The 3D labs have a 2D version for browsers without WebGL.
- **About 5,000 practice items** with hints and worked explanations, and more than 1,000 flash cards. Wrong options in newer items explain the slip behind them. The options change places on every visit, and almost 2,000 typed problems of the high school, calculus, and linear algebra courses draw new numbers each time.
- **A way on for every learner who is stuck.** Skip a problem, open its hint, or see its solution. A wrong answer brings the hint, a second one the first steps, and a third one the worked solution.
- **Practice, Challenge, Flash Cards, spaced review, a speed drill, and three small games.**
- **A reference page for every topic** with the full explanation, formal definitions, worked examples, and links to what comes before and after.
- **Python programs that run on the page.** Edit a program, test it, and step through it line by line while a figure shows its names and objects. Each topic of the Python course ends with an explanation to write and programs to build, repair, and improve. Nothing is installed or sent.
- **Lessons that you can listen to.** The Listen button reads each card aloud, formulas included, with a voice and a speed that you choose. It needs no account and no AI service. It explains, and it leaves questions and tasks to you. After a mistake it offers the next hint.
- **An optional tutor.** It gives scripted hints without any setup. You can connect a model on your own computer, or an online service with your own key. Read [what it sends](docs/tutor.md) first.
- **Light and dark themes**, support for reduced motion, and layouts from 320 pixels up. You can install the site on a phone and use it without a connection.

There is no server, no analytics, and no leaderboard.

## State of the lessons

Every topic has a card lesson, practice, and a reference page. The card lessons come from two sources:

- **Authored** lessons are written card by card, with figures chosen for each step.
- **Compiled** lessons are assembled automatically from the text and practice of the topic. They pass the same format checks. They are plainer, and most have no interactive figure.

| Subject | Courses | Topics | Authored lessons | Compiled lessons |
|---|---|---|---|---|
| Core mathematics | 8 | 60 | 60 | 0 |
| Calculus, linear algebra, and statistics | 9 | 62 | 62 | 0 |
| Theoretical physics | 12 | 85 | 85 | 0 |
| Quantitative finance | 2 | 11 | 11 | 0 |
| Programming | 1 | 17 | 17 | 0 |
| **Total** | **32** | **235** | **235** | **0** |

The last line of `node tools/check_lessons.cjs` prints the present number of authored lessons.

The physics courses are preparation. They do not replace the oral examinations of the [Landau Institute](https://chair.itp.ac.ru/index.php?lang=en&sub=minimum) and do not certify readiness. The [coverage map](docs/landau-coverage.md) lists what each subject still needs.

## Run it

```bash
git clone https://github.com/VAMPAYR/math-projekt.git
cd math-projekt
npm start
```

Open `http://localhost:8777`. This needs Node.js and no `npm install`. Any other static server works too, and so does opening `index.html` directly. Some features, such as a tutor on your own computer, need a server.

### On a phone

The site works in the browser of an Android phone or an iPhone. Open **More tools**, then **Use as an app**, to put it on the home screen and to save all lessons for use without a connection. Both need an address that begins with `https`, except on the computer that serves the site.

To try your local copy on a phone in the same Wi-Fi network, run `npm run phone` and open the address that it prints. In this mode the server gives out the site and no other file of the folder.

### Your progress

A browser keeps progress for each address separately. `localhost:8777`, `127.0.0.1:8777`, and another port are three addresses, so always open the same one. To move to another address, browser, or phone, open **More tools**, choose **Save or restore progress**, and export a file there. Then import it at the new place.

The site requests nothing from other servers, with one exception: the tutor contacts a service that you connect. Libraries and fonts are part of the repository, and the graphing calculator was written for it. [DEPENDENCIES.md](DEPENDENCIES.md) lists versions and licenses.

## How to study with it

Before you calculate, say what the problem asks and list the conditions: units, domains, signs, and assumptions about shape. Choose a picture, a table, or an equation that shows the relationship. Say why a method applies before you use its formula.

Afterward, test the result in the original conditions. Check the units, try a limiting case, and change one assumption. If the method then fails, you have learned what it depends on.

## Contribute

Start with [CONTRIBUTING.md](CONTRIBUTING.md). The [contributor blueprint](docs/contributor-blueprint.md) has a recipe for each kind of contribution, and [`templates/`](templates/README.md) holds a working example of each. AI agents should also read the [agent playbook](docs/agent-playbook.md).

```bash
node tools/validate.cjs --quick   # syntax, assets, privacy, contrast, content, lessons, catalog
node tools/validate.cjs           # the same, and all regression tests
```

GitHub Actions runs the full command on every push and pull request. It needs no installed packages. Browser checks are separate: run `npm install`, start the site, and use `node tools/visual_qa.cjs`, or run `tests/browser-smoke.cjs` and `tests/browser-grapher.cjs` with `MATH_TEST_URL=http://127.0.0.1:8777`.

| Document | Content |
|---|---|
| [Architecture](docs/architecture.md) | Load order, globals, routes, and storage |
| [Widget SDK](docs/widget-sdk.md) | Contracts for figures, 3D labs, and card lessons |
| [Widget catalog](docs/widget-catalog.md) | Every figure with its parameters and goals |
| [Design system](docs/design-system.md) | Color, type, motion, and illustration |
| [Tutor](docs/tutor.md) | Providers, voice, privacy, and interfaces |
| [Lesson films](docs/films.md) | When a card gets a film, and how to make one |

Reference books stay out of the repository. All lessons, problems, and figures are original.

## License

Math Projekt is free for learners, teachers, schools, and other noncommercial use. Commercial use needs permission from the copyright holder, Albaraa Mesawi, who sets the price or the share for each case.

- The code uses the [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0).
- The lessons, problems, figures, and documentation use [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- Versions that were published with the MIT License keep it.

[LICENSE](LICENSE) has the details. The bundled libraries and fonts keep their own licenses, which [DEPENDENCIES.md](DEPENDENCIES.md) lists.
