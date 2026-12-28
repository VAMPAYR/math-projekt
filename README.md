# Math Projekt

Math Projekt is a browser-based study site for mathematics, theoretical physics, quantitative finance, and Python programming.

Each topic provides an interactive card lesson, practice problems, and a reference page. The site runs in the browser with no account and no installation, and study progress stays in local browser storage.

## Play online (desktop and mobile)

Open [Math Projekt](https://vampayr.github.io/math-projekt/) in any desktop or mobile browser, or jump directly to one of these pages:

- [Roadmap](https://vampayr.github.io/math-projekt/#/map)
- [Special Relativity 3D light cone](https://vampayr.github.io/math-projekt/#/learn/landau-fields-relativity/special-relativity/now)
- [Vector Calculus 3D Stokes membrane](https://vampayr.github.io/math-projekt/#/learn/calculus3/stokes-divergence-theorems/membrane)
- [Python live frame stepper](https://vampayr.github.io/math-projekt/#/learn/python/objects-names/write-backup)

![The start page with the next lesson, a plan for today, and the week](docs/screenshots/studio-home.png)

| A lesson card | A 3D lab in the dark theme |
|---|---|
| ![A card that asks the reader to drag a point on the unit circle](docs/screenshots/studio-lesson.png) | ![A card with a membrane that the reader stretches while the flux of the curl stays equal to the circulation](docs/screenshots/studio-lab.png) |

## Contents

- **Curriculum:** 32 courses covering 235 topics across core mathematics, calculus, linear algebra, probability and statistics, theoretical physics (Landau's Theoretical Minimum), quantitative finance, and Python programming.
- **Card lessons:** 235 authored card lessons built from 9 card types and 7 answer kinds, including figure manipulation, formula slots, proof ordering, numeric entry, and estimation.
- **Interactive widgets:** 317 widgets in total, comprising 275 2D figures, 40 3D labs, and 2 Python code widgets. Each widget supports keyboard input and text descriptions, and 3D labs provide 2D fallbacks for browsers without WebGL.
- **Practice and review:** 5,499 practice items with hints and worked explanations, plus 1,136 flash cards. Answer options shuffle on each visit, and 1,971 typed problems across 15 core mathematics, calculus, and linear algebra courses generate new numbers on each visit.
- **Stepwise help:** Learners can skip any problem or open its strategy, hint, first steps, or worked solution on demand. Wrong answers also open the hint, first steps, and worked solution in sequence.
- **Study modes:** Topic practice, challenge sets, flash cards, spaced review, a speed drill, and three short games.
- **Reference pages:** Every topic includes a reference page with full explanations, formal definitions, worked examples, and links to prerequisite and follow-up topics.
- **In-browser Python:** Python lessons run a local interpreter in the browser so learners can edit code, run tests, and step through execution line by line without installing software or sending code to a server.
- **Audio narration:** Lessons can be read aloud in the browser using local recordings or the device speech engine, with selectable speed and no external account or AI service.
- **Optional tutor:** The built-in tutor provides scripted hints without setup and can optionally connect to a local model or a user-supplied API key. See [what it sends](docs/tutor.md) before connecting a remote service.
- **Accessibility and offline use:** The interface supports light and dark themes, reduced motion, and viewport widths from 320 pixels upward. It can be installed on a phone for offline use.

The site runs with no backend server, no analytics, and no leaderboards.

## Lesson coverage

Every topic includes a card lesson, practice items, and a reference page. Card lessons come from two sources:

- **Authored** lessons are written card by card with figures chosen for each step.
- **Compiled** lessons are generated from the topic text and practice items and pass the same format checks.

| Subject | Courses | Topics | Authored lessons | Compiled lessons |
|---|---|---|---|---|
| Core mathematics | 8 | 60 | 60 | 0 |
| Calculus, linear algebra, and statistics | 9 | 62 | 62 | 0 |
| Theoretical physics | 12 | 85 | 85 | 0 |
| Quantitative finance | 2 | 11 | 11 | 0 |
| Programming | 1 | 17 | 17 | 0 |
| **Total** | **32** | **235** | **235** | **0** |

The last line of `node tools/check_lessons.cjs` prints the current count of authored lessons.

The physics courses provide preparation material. They do not replace the oral examinations of the [Landau Institute](https://chair.itp.ac.ru/index.php?lang=en&sub=minimum) and do not certify readiness. The [coverage map](docs/landau-coverage.md) lists remaining gaps by subject.

## Running locally

```bash
git clone https://github.com/VAMPAYR/math-projekt.git
cd math-projekt
npm start
```

Open `http://localhost:8777`. Running the site requires Node.js and no `npm install`. Any static HTTP server works, and opening `index.html` directly also works for standard study; connecting a local tutor server requires HTTP.

### On a phone

Open `https://vampayr.github.io/math-projekt/` on Android or iPhone. Choose **More tools -> Use as an app** (or Safari **Add to Home Screen** on iPhone) to install the site, then press **Save all lessons** to cache the curriculum for offline study. Installing and offline caching require an `https` address, except on localhost.

To test a local copy on a phone over the same Wi-Fi network, run `npm run phone` and open the printed address. In that mode, the server exposes only the site files.

### Saved progress

Browsers isolate local storage by origin. `localhost:8777`, `127.0.0.1:8777`, and a different port are separate origins, so use the same address consistently. To move progress between addresses, browsers, or devices, open **More tools**, choose **Save or restore progress**, export the JSON file, and import it at the destination.

The site makes no requests to third-party servers unless you configure a remote tutor provider. Bundled libraries and fonts live in the repository, and the graphing calculator is part of the codebase. [DEPENDENCIES.md](DEPENDENCIES.md) lists versions and licenses.

## Study workflow

Before calculating, state what the problem asks and list the units, domains, signs, and assumptions. Select a diagram, table, or equation that models the relationship, and verify that the hypotheses of a method hold before applying its formula.

After calculating, verify the result against the original conditions by checking units, testing a limiting case, and perturbing one assumption to see where the method fails.

## Contributing

Start with [CONTRIBUTING.md](CONTRIBUTING.md). The [contributor blueprint](docs/contributor-blueprint.md) gives step-by-step recipes for each contribution type, and [`templates/`](templates/README.md) contains working starter files. AI agents should also read the [agent playbook](docs/agent-playbook.md).

```bash
node tools/validate.cjs --quick   # syntax, assets, privacy, media, contrast, content, lessons, catalog
node tools/validate.cjs           # the same checks plus all regression tests
```

GitHub Actions runs `node tools/validate.cjs` on every push and pull request without installing packages. Browser checks are separate: run `npm install`, start the local server, and run `node tools/visual_qa.cjs`, or run `tests/browser-smoke.cjs` and `tests/browser-grapher.cjs` with `MATH_TEST_URL=http://127.0.0.1:8777`.

| Document | Content |
|---|---|
| [Architecture](docs/architecture.md) | Load order, globals, routes, and storage |
| [Widget SDK](docs/widget-sdk.md) | Contracts for figures, 3D labs, and card lessons |
| [Widget catalog](docs/widget-catalog.md) | Every figure with its parameters and goals |
| [Design system](docs/design-system.md) | Color, type, motion, and illustration |
| [Tutor](docs/tutor.md) | Providers, voice, privacy, and interfaces |
| [Lesson films](docs/films.md) | When a card gets a film, and how to make one |

Recorded voice clips, sound files, and rendered films are kept off the repository. Reference books stay out of the repository, and all lessons, problems, and figures are original.

## License

Math Projekt is free for learners, teachers, schools, and other noncommercial use. Commercial use needs permission from the copyright holder, Albaraa Mesawi, who sets the price or the share for each case.

- The code uses the [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0).
- The lessons, problems, figures, and documentation use [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- Versions that were published with the MIT License keep it.

[LICENSE](LICENSE) has the details. The bundled libraries and fonts keep their own licenses, which [DEPENDENCIES.md](DEPENDENCIES.md) lists.
