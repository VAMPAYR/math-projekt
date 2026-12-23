# Dependencies

Math Projekt is a static site. It has no backend, no account system, no analytics, and no build step. The libraries and fonts it uses are pinned and stored in `vendor/`, together with their licenses.

## Libraries in the site

| Library | Version | License | Files | Use |
|---|---|---|---|---|
| KaTeX | 0.19.1 | MIT, `vendor/katex/LICENSE` | `vendor/katex/katex.min.js`, `vendor/katex/katex.min.css`, and the math fonts | Formulas |
| Motion | 15.0.3 | MIT, `vendor/LICENSE-motion.txt` | `vendor/motion.min.js` | Springs for page elements, figures, and numbers |
| Three.js | 0.188.0 | MIT, `vendor/LICENSE-three.txt` | `vendor/three.min.js` | 3D labs. This file loads with the first lab on a page, so other pages do not pay for it |

`vendor/three.min.js` and `vendor/motion.min.js` contain only the exports listed in `tools/three-entry.js` and `tools/motion-entry.js`.

## Fonts

| Font | Version | License | Use |
|---|---|---|---|
| Gabarito | 5.3.1 | SIL Open Font License 1.1, `vendor/fonts/OFL-gabarito.txt` | Headings and buttons |
| Atkinson Hyperlegible Next | 5.3.1 | SIL Open Font License 1.1, `vendor/fonts/OFL-atkinson-hyperlegible-next.txt` | Text |
| Atkinson Hyperlegible Mono | 5.3.1 | SIL Open Font License 1.1, `vendor/fonts/OFL-atkinson-hyperlegible-mono.txt` | Readouts and data |

The versions are those of the Fontsource packages that supply the files.

## Requests to other servers

The home page, the card lessons, practice, and the figures request nothing from another server. Two features do:

- **Graphing calculator.** Six reference pages contain a Desmos graph. Its script loads from `www.desmos.com` when the graph comes near the screen. It runs in a sandboxed frame that cannot read the page or its storage. If it cannot load, the page lists the expressions instead. The key in `js/engine.js` is a public trial key; Desmos says it suits prototypes and not commercial use. Review the Desmos API terms and use your own key before you host the site for visitors.
- **Tutor.** The tutor is optional and answers with scripted hints until the learner connects a service. It then contacts the language or voice service that the learner chose. Some browsers send speech to a service of their own. [The tutor guide](docs/tutor.md) lists what each choice sends.

## Browser features

The site uses standard browser features: SVG and Canvas for figures, WebGL 2 for 3D labs, Web Audio for the answer sounds, and `localStorage` for progress. Labs show a 2D figure when WebGL is missing. The sounds are synthesized, so there are no audio files. Voice features use speech recognition, speech synthesis, the microphone, and WebRTC only after the learner turns them on.

## Saved data

Progress, review schedules, settings, and lesson positions stay in the browser under keys that start with `math_hero_` or `math_projekt_`. The learner can export and import them as a JSON file. Keys for tutor services stay in `sessionStorage` unless the learner chooses to remember them, and exports never contain them.

## Development tools

The site and `node tools/validate.cjs` need no installed package. The validator uses Node.js built-in modules and the KaTeX copy in `vendor/`. `npm install` adds these packages for contributors:

| Package | Version | License | Needed for |
|---|---|---|---|
| `playwright` | 1.62.0 | Apache-2.0 | `tools/shot.cjs`, `tools/visual_qa.cjs`, `tools/lesson_sheet.cjs`, `tools/play_lessons.cjs`, and `tests/browser-smoke.cjs` |
| `esbuild` | 0.28.2 | MIT | `tools/vendor.cjs` |
| `three`, `motion`, `katex`, and the Fontsource packages | As listed above | As listed above | Source files for `vendor/` |

GitHub Actions uses `actions/checkout` and `actions/setup-node`, both pinned to a commit.

## Update or add a library

1. Open an issue first. A new library needs a reason that the present ones cannot meet, and a license that permits redistribution.
2. Change the exact version in `package.json` and run `npm install`.
3. For Three.js or Motion, list the exports you need in `tools/three-entry.js` or `tools/motion-entry.js`.
4. Run `npm run vendor`. It writes `vendor/` again and copies the licenses. Never edit files in `vendor/` by hand.
5. Update the tables on this page.
6. Run `node tools/validate.cjs` and `node tools/visual_qa.cjs --widgets`.

## Without a network

A copy of the repository works offline, except for the Desmos graphs and online tutor services. Opening `index.html` from a file also works. A local server gives the most reliable result, and local tutor servers require one.

## Reference material

The folders `sources/`, `books/`, and `references/` and the usual ebook formats are excluded from Git. Use such material only to check facts. The site must not contain its text, problems, or figures.
