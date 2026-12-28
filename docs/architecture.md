# Architecture

Math Projekt is a static site. The browser loads plain scripts from `index.html`; there is no backend, account, or required build step. The site runs from GitHub Pages, a local static server, or a double-clicked `index.html`.

## Decisions

| Decision | Choice | Reason |
|---|---|---|
| Delivery | Classic deferred scripts, no bundler for app code | Contributors edit a file and reload. `file://` keeps working, which ES modules do not allow. |
| Third-party code | Pinned packages copied to `vendor/` by `npm run vendor` | The site makes no third-party request for math, fonts, animation, or 3D. |
| 3D | Three.js, bundled as one global script and loaded on first use | Topics without a 3D lab never pay for it. Scenes stay equation-driven and editable. |
| Animation | Motion (MIT) for springs, plus CSS and WAAPI | One spring vocabulary covers DOM, SVG, and numeric state. |
| 2D figures | `MathFig`, a small reactive SVG layer written for this project | Theme tokens apply through CSS, labels avoid collisions, and figures run in Node tests. D3 and JSXGraph would add weight without those three properties. |
| Graphing | `js/grapher_core.js` reads formulas and computes; `js/grapher.js` draws on a canvas and handles input | Written for this project, so reference pages work offline, load no outside code, and carry no terms from another service. The core has no DOM and runs in Node tests. Formulas pass through a parser and are never executed as code. |
| Lessons | Authored cards in `js/lessons/`, with a compiler that converts any topic without them | All topics share one runner. |

## Load order

1. `vendor/katex`, `vendor/motion`
2. `js/sdk/` : `motion_kit.js`, `tex.js`, `figure.js`, `widgets.js`, `lab3d.js`, `mini_python.js`, `code_lab.js`
3. `js/ui/` : `brand.js`, `iso_art.js`
4. `js/widgets/*.js` (2D) and `js/labs/*.js` (3D scene definitions; Three.js itself stays unloaded)
5. Practice, review, and engagement systems
6. `js/modules/*.js`, then learning paths, guides, walkthroughs, glossary. `m_python.js` comes before `new_python_*.js`, which write their text with its `PyText`. `vary_*.js` holds the rules that draw new numbers for a problem on each visit ([changing-numbers.md](changing-numbers.md))
7. `js/lesson_library.js`, `js/lesson_runner.js`
8. `js/tutor/*.js`
9. Lesson narration and films: `js/narration_voices.js`, `js/narration.js`, `js/film_list.js`, `js/film_player.js`
10. `js/code_practice.js`, `js/engine.js`

`js/lessons/<module-id>.js` files load on demand through `LessonLibrary.load(moduleId)`.

## Globals and ownership

| Global | File | Responsibility |
|---|---|---|
| `MotionKit` | `js/sdk/motion_kit.js` | Named springs, tweening numeric state, reduced-motion policy |
| `MathTex` | `js/sdk/tex.js` | Turns a slash inside a formula into a stacked fraction, wherever its reading is certain. Every place that calls KaTeX uses it |
| `Offline` | `js/offline.js`, `sw.js` | The saved copy for use without a connection, and the "Use as an app" sheet. The network answers first; the copy answers when it fails or takes longer than four seconds |
| `MathFig` | `js/sdk/figure.js` | 2D figure runtime and label layout |
| `MathWidgets` | `js/sdk/widgets.js` | One registry for 2D widgets and 3D labs; mounting, controls, goals |
| `Lab3D` | `js/sdk/lab3d.js` | Three.js lifecycle, theme sync, fallbacks |
| `MiniPython` | `js/sdk/mini_python.js` | Reads and runs small Python programs: a trace of every step, tests, limits on time and output. No DOM |
| `CodeLab` | `js/sdk/code_lab.js` | Program viewer with the picture of names and objects, editor, and test results. The host of widgets with `kind: 'code'` |
| `PyText` | `js/modules/m_python.js` | Turns the code marks of the course text into HTML |
| `CodePractice` | `js/code_practice.js` | The section "Explain and build" of a reference page, and its saved drafts |
| `Brand`, `IsoArt` | `js/ui/` | Logo, companion, module illustrations |
| `GrapherCore`, `Grapher` | `js/grapher_core.js`, `js/grapher.js` | Graphing calculator of the reference pages: formula reader, calculations, screen |
| `LessonLibrary` | `js/lesson_library.js` | Authored card specs, on-demand loading, automatic compiler |
| `LessonRunner` | `js/lesson_runner.js` | Card flow, answer checking, feedback, completion |
| `LessonFilm` | `js/film_player.js` | The film on a lesson card (`docs/films.md`). It borrows the voice of `LessonNarration` (`js/narration.js`), so a card and a film never speak at the same time. The film file is requested when the learner presses play |
| `Tutor` | `js/tutor/` | Optional AI and voice, provider adapters, grounding |
| `MathMap` | `js/ui/map.js` | The Map route: courses by stage, their ties, and the course inspector. The engine supplies progress and due counts |
| `MathEngine` | `js/engine.js` | Navigation, home, reference view, progress import and export |

## Routing

`js/engine.js` maps the location hash to a view. A link opens the same place, and Back and Forward restore the view and its scroll position.

| Route | View |
| --- | --- |
| `#/` | Home |
| `#/course/<module>` | Path map of one course |
| `#/learn/<module>/<topic>` | Card lesson. The long page appears instead when `LessonRunner.open` is missing or resolves to `false` |
| `#/reference/<module>/<topic>` | Long reading page: contents, sections, up to three figures. Practice stays on its own route |
| `#/practice/<module>/<topic>`, `#/challenge/<module>/<topic>`, `#/cards/<module>/<topic>` | Practice, challenge, and flash card modes of a topic |
| `#/practice` | Practice hub |
| `#/map`, `#/path` | Map of all courses (also as a list), learning path |
| `#/glossary`, `#/glossary/<module>`, `#/glossary/<module>/<entry>` | Glossary, for one course, or with one entry open |
| `#/review`, `#/quick`, `#/drill`, `#/daily`, `#/games`, `#/season` | Review and practice sessions |
| `#/achievements`, `#/snapshot`, `#/science` | Achievements, study snapshot, study methods |

An unknown topic opens its course. Any other unknown route opens Home. Both replace the history entry.

Every view starts in `enterView({ path, title, crumbs, moduleId, topicId })`. It closes the lesson runner, calls `MathWidgets.destroyAll()`, sets the chrome, updates the breadcrumbs, the document title, and the address, then moves focus to the view heading. `MathEngine.setChrome('focus' | 'full')` sets `data-chrome` on `<html>`; `focus` hides the rail, the header, and the tab bar. The engine passes `onExit` to `LessonRunner.open`, so closing a lesson returns to its course.

While `LessonRunner.isOpen()` is true, `markTopicComplete` announces completion through `#live-status` and shows no toast. Level and achievement notices wait until the chrome returns to `full`. `LessonRunner.getStatus(module, topic)` reports saved progress, so it cannot tell whether a lesson is open.

## Reference page

`renderTopic` builds `<article class="ref">` from `referenceSections(mod, topic)`. Each section has a stable id that starts with `lesson-`; the contents list, saved links, and the tutor use these ids. `referenceFigures` picks the figures of the authored lesson first, then widgets tagged `<module>::<topic>`, at most three and at most one 3D lab. A figure mounts when it comes near the viewport. A topic without a registered figure shows its older canvas model or slider model.

## State and storage

Existing keys keep their schema: `math_hero_progress`, `math_hero_game_state`, `math_hero_streak`, `math_hero_srs`, `math_hero_telemetry`, `math_hero_engagement`. Records use the composite key `moduleId::topicId`.

New keys: `math_projekt_code` (`{ topics: { 'module::topic': { at, explain, said, tasks: { title: { code, solved } } } } }`: explanations and programs that the learner wrote), `math_projekt_narration` (`{ voice, rate, help }` of the lesson narration; `help` reads the feedback aloud after every mistake), `math_projekt_film_voice` (`on` or `off`: whether films speak), `math_projekt_offline` (`{ all, at }`: whether every lesson is saved, and when), `math_projekt_lessons` (resume position and completion per lesson), `math_projekt_profile` (`{ seen, goal, minutes, start, last }` from onboarding and the last lesson opened), `math_projekt_theme`, `math_projekt_sidebar_collapsed`, `math_projekt_open_categories`, `math_hero_sound_muted`, `math_projekt_tutor` (provider choice and preferences, never keys), and `math_projekt_tutor_keys` (tutor keys only). The key record lives in `sessionStorage`; a learner can opt in to `localStorage`. Exports and study snapshots never contain it.

## Figure lifecycle

`MathWidgets.mount(container, id, options)` returns a handle with `destroy()`. The view that mounts a figure destroys it before replacing its DOM; `MathWidgets.destroyAll()` runs on every route change. A 3D lab stops its frame loop, disposes geometries, materials, textures, controls, and the renderer, and releases its WebGL context. Labs render on demand and pause off screen.
