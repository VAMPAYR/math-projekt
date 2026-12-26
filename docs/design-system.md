# Design system

Tokens live in `css/tokens.css`. Components read tokens; they do not contain color literals.

## Concept: projection

A cube viewed along its diagonal projects to a regular hexagon. Five of its corners, joined in order (lower left, upper left, center, upper right, lower right), draw the letter M. The logo is that projection. The cube's top face is a marigold lid raised above the body: it stands for the idea lifting off the object. The same construction supplies the companion, the module illustrations, and the course map, which all share one isometric projection.

**Logo geometry** (unit edge, hexagon center at the origin, y down): top `(0,-1)`, upper right `(0.866,-0.5)`, lower right `(0.866,0.5)`, bottom `(0,1)`, lower left `(-0.866,0.5)`, upper left `(-0.866,-0.5)`, center `(0,0)`. The M follows lower left, upper left, center, upper right, lower right. The lid is the rhombus upper left, top, upper right, center, translated up by 0.22 edge.

**Files**: `assets/logo-mark.svg`, `logo-mark-on-dark.svg`, `logo-mark-mono.svg`, and the outlined `logo-wordmark.svg` pair. `favicon.svg` follows the browser theme. These files stand alone, so they hold their own color values; everything inside the app reads the tokens. In the app, use `Brand.mark`, `Brand.wordmark`, or the `#mark` symbol in `index.html`.

**Lid**, the companion, is the same cube with a face. `Brand.companion(container, { pose, size })` returns `{ setPose, lookAt, say, destroy }`. Poses: `idle`, `thinking`, `correct`, `retry`, `celebrate`, `sleep`. The lid opens only when an idea lands. `retry` is calm and attentive, never sad. Use one Lid per view. `Brand.lidSvg(pose)` gives a still picture.

**Illustrations**: `IsoArt` draws every picture from solids in the logo's projection. Each solid has three tones derived from the hue, and one marigold part carries the idea. `IsoArt.module(id)`, `category(id)`, and `badge(id)` return SVG strings. An unknown module id gets a neutral open box. A new course needs an entry in `MODULES` with a scene and a text description; `tests/shell.test.cjs` fails without one.

**Icons** are symbols in `index.html`, drawn on a 24-unit grid with one stroke width. `Brand.icon('home')` references `#i-home`.

## Principle of depth

An extruded element can be pressed. A flat element is for reading. Pressables have a solid lower edge of `--depth`; pressing moves the face down until the edge disappears. Cards, callouts, and figures have no extrusion. Shadows are reserved for elements that float above the page: sheets, popovers, dragged tiles.

## Color

Light mode uses pale cream stages on a warm yellow page, which sends out less blue light than white. Dark mode uses a medium, slightly warm charcoal. Text is a soft dark brown or a soft off-white, never pure black or white: body text stays between 8 and 14 to 1 against its stage. Marigold marks the single primary action on a view. Each subject has a hue applied with `data-hue`:

| Category | Hue |
|---|---|
| Core Mathematics | cobalt |
| Calculus, Linear Algebra, and Statistics | persimmon |
| Theoretical Physics | iris |
| Quantitative Finance | teal |
| Programming | rose |
| Exam Preparation | rose |

Jade is reserved for correct answers. Persimmon-tinted feedback says "Not yet". Every state also has an icon and text, so color never carries meaning alone. Text and hue pairs meet a 4.5:1 contrast ratio.

Lesson text calls cobalt "blue", persimmon "red", and marigold "yellow" in every course. It never says "orange", because the word fits both persimmon and marigold. It never says "black" or "white" either, because ink and paper trade places in dark mode. Say "thick", "dashed", "solid", or "open". All text uses American spelling: "meter", "center", "color", "labeled".

## Type

Gabarito sets headings, buttons, and numerals in game surfaces. Atkinson Hyperlegible Next sets body text because it separates 1, l, I, 0, and O, which matters in mathematics. Atkinson Hyperlegible Mono sets data readouts. KaTeX sets all mathematics. Lesson body text is `--text-lg` with a measure of at most `--measure`.

## Space and shape

Spacing follows a 4px grid (`--s1` to `--s9`). Radii grow with size: chips `--r-sm`, controls `--r-md`, cards `--r-lg`, stages and sheets `--r-xl`.

## Motion

| Moment | Behavior | Spring |
|---|---|---|
| Press | Face drops by its depth in 90ms and springs back | `snap` |
| Card advance | Old card leaves left and fades; new card arrives from the right; figure parts stagger in | `glide` |
| Drag | Tile lifts, scales to 1.04, tilts with velocity, then snaps to its slot | `snap` |
| Knob | A halo breathes until the first drag | loop, stops on use |
| Figure change | State interpolates; the figure never jumps | `glide` |
| Correct | Sheet rises, check draws itself, key shape pulses, small solids burst | `pop` |
| Not yet | Chosen option nudges 6px once; the sheet rises without a burst | `settle` |
| Lesson complete | The cube turns, its lid lifts, solids rise, numbers count up | `pop` |

Motion animates `transform`, `opacity`, and figure state. `prefers-reduced-motion: reduce` shows final states.

## Shell and views

- **Rail**: full from 1100px, compact (icon above label) below that or when the learner collapses it. The course list then opens as a drawer.
- **Phone**: the rail links become a bottom tab bar and the course list becomes a sheet.
- **Focus**: `MathEngine.setChrome('focus')` hides the rail, the header, and the tab bar while a lesson runs.
- **Home** shows the continue card, today's plan, the week summary, and the course list, with mathematics first.
- **Course map**: topics are platforms on a path. Raised with Lid means current, pressed with a check means completed, and a numbered platform is open. Nothing is locked.
- **Map** (`css/atlas.css`): each course is its isometric scene on a stone slab. The slab's rim fills with the subject color as topics are completed. A walkway links the courses in route order. The selected course fills the inspector, or a sheet below 1100px; ties to other courses carry the words "Comes before" and "Comes after". The list view holds the same content without drawings.
- **Reference** (`css/reference.css`): one text column with a contents rail from 1100px and a contents bar below that. Text sits on the page ground; only figures, formulas, and definitions get a surface. Detail that few readers need stays in `.ref-fold` rows. The page ends with one link to practice.
- **Glossary, learning path, snapshot, study methods** (`css/atlas.css`): one centered column, rows divided by lines, one primary action. A closing `.atlas-note` states what the page does not claim.
- **Notices**: `.toast` confirms an action. No toast covers a lesson card: the engine announces completion through `#live-status` and shows level and achievement notices after the lesson closes.

## Component anatomy

- **Button**: `.btn` with `.btn-primary` (marigold), `.btn-hue`, `.btn-neutral`, `.btn-ghost`. Minimum height `--tap`.
- **Stage**: white card, `--r-xl`, `--line-w` border, one figure and one question.
- **Option**: full-width pressable with a letter key; states idle, chosen, correct, not yet, disabled.
- **Sheet**: bottom feedback panel with icon, one sentence, optional explanation, one action.
- **Tile**: extruded chip that can be dragged or tapped into a slot.
- **Knob**: 22px disc, white ring, hue fill, 44px hit area, breathing halo.
