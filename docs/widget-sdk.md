# Widget SDK

This document is the interface contract for 2D widgets, 3D labs, and lesson cards.

## 1. MotionKit

All times are in milliseconds.

```js
MotionKit.springs            // { snap, pop, glide, settle }; a call also accepts { stiffness, damping }
MotionKit.reduced()          // true when the learner asked for reduced motion
MotionKit.animate(el, keyframes, { spring: 'pop', delay })   // DOM or SVG; returns { stop, finished }
MotionKit.tween(from, to, { spring, velocity, duration, ease, delay, onUpdate, onComplete })  // number or flat object of numbers
MotionKit.stagger(els, keyframes, { spring, gap })
MotionKit.burst(el, { hue, count })  // small polyhedra; correct answers and completion only
MotionKit.frame(fn); MotionKit.after(ms, fn)   // shared frame loop and timer; both return a cancel function
```

With reduced motion, every call applies its final state at once and resolves.

`animate` uses `vendor/motion.min.js` when it is loaded and a built-in spring otherwise. `tween` always uses the built-in spring, so a retargeted value keeps its velocity.

**Tests**: `const clock = MotionKit.useTestClock(); clock.advance(300); clock.restore();` steps tweens, frames, and timers synchronously. Without a DOM the test clock is on from the start, as `MotionKit.testClock`. `MotionKit.setReduced(true | false | null)` overrides the system preference.

## 2. MathFig

```js
const fig = MathFig.create(container, {
  view: { x: [-6, 6], y: [-4, 4] },   // world coordinates, or width => view for a different phone layout
  equal: true,                        // one unit has the same length on both axes
  height: 340,                        // optional upper limit; otherwise derived from the view
  minHeight: 220, maxHeight: 440, pad: 14,
  hue: 'teal',                        // optional; the figure otherwise takes the hue of the page
  state: { a: 1 },
  limits: { a: [0, 5] }, discrete: ['n'],
  derive: s => ({ double: 2 * s.a }), // merged into state everywhere
  describe: s => `A line with slope ${s.a}`
});
```

The figure redraws at the real pixel width, so text keeps its size on a phone. Any argument may be a value or a function of state: `fig.point(s => [s.a, f(s.a)])`. A coordinate may be a function too: `[s => s.a, 0]`. A point, vector, or knob can stand in for a point: `fig.segment(A, B)`. A redraw updates attributes in place, once per animation frame.

With `equal`, a frame that is wider or taller than the view shows more of the plane; it never crops the view.

**State**

| Member | Meaning |
|---|---|
| `fig.state` | Values on screen now, including `derive` |
| `fig.target` | Values the figure is heading to. Goals and `getState()` read these |
| `fig.set(patch, { animate, silent })` | `animate` is a spring name, a spring object, or omitted for an immediate change. `patch` may be a function of state |
| `fig.follow(s => value, spring)` | Returns a function that trails `value` with a spring. Use it to animate a discrete change: `const grow = fig.follow(s => s.n)` |
| `fig.on(type, fn)` | `change`, `settle` (250 ms of rest or release), `release`, `render`, `resize`. Returns an unsubscribe function |
| `fig.width`, `fig.height`, `fig.unit`, `fig.narrow`, `fig.bounds` | Pixel size, pixels per x unit, width below 480, visible world range |
| `fig.px(p)`, `fig.world(q)`, `fig.len(pixels)` | Conversions |
| `fig.lock(bool)`, `fig.audit()`, `fig.onDestroy(fn)`, `fig.destroy()` | Lifecycle |

Numbers, and arrays of numbers with a fixed length, interpolate. Booleans, strings, and `discrete` keys change at once. Labels and readouts show the destination of a `snap`, never its intermediate frames.

**Primitives** (each returns an element handle with `.show(bool | fn)`, `.pulse()`, `.drawOn()`, `.remove()`; shapes also have `.onPress(fn, { label, pressed, role })`, which makes them keyboard-operable buttons):

| Call | Purpose and own options |
|---|---|
| `grid({ step, dots, frame })` | Grid lines, or a dot lattice. Lines also draw the frame border unless `frame: false` |
| `axes({ xLabel, yLabel, step, pi, numbers, tick, x, y })` | `step` is a number or `[x, y]`; `pi` is `true`, `'y'`, or `'both'`; `tick: (v, axis) => text`; `x: false` hides an axis |
| `curve((x, s) => y, { domain, label, labelAt })` | Breaks at non-finite values, jumps, and poles. `labelAt` is an x value |
| `parametric((t, s) => [x, y], [t0, t1], { samples, closed, labelAt })` | Parametric curve |
| `area(f, g, [a, b], { hue, hueBelow })` | Between `f` and `g` (a function or number). `hueBelow` colors the part where `f < g` |
| `bars(list, { from, step, barWidth, base, stack, gap, round })` | `list` holds heights or `{ x, y, width, base, hue, fill }` |
| `dots(list, { r })` | Many dots: `[x, y, r, hue]` or objects. `r` is in pixels |
| `tiles(list, opts)` | Rectangles by center: `{ x, y, w, h, turn, hue, fill, opacity }`. For area models and dissections |
| `segment(p, q)`, `line(p, q)`, `ray(p, q)`, `polyline(points)`, `polygon(points)` | `line` and `ray` run to the frame edge. `labelAt` is a fraction, `labelSide: 'right'` flips the label |
| `rect(p, w, h, { center, round })`, `circle(c, r)`, `ellipse(c, rx, ry, { rotate, labelAt })` | `p` is the lower left corner unless `center` is set |
| `arc(c, r, from, to, { close, px })` | Radians, counterclockwise. `close: 'sector'` or `'chord'`; `px` reads `r` in pixels |
| `angle(a, vertex, b, { label, r, reflex, square })` | Angle arc, with a square marker at 90 degrees. `r` is in pixels |
| `vector(from, to, { head, labelAt })` | Arrow. The label sits at the tip unless `labelAt` is set |
| `field((x, y, s) => [u, v], { spacing, max, normalize })` | Length and opacity follow magnitude up to `max` |
| `point(p, { r, open })` | Point |
| `handle(opts)` | The draggable knob; see below |
| `label(p, tex, { prefer, priority, r, size, chip, text, pin, halo, optional, room })` | KaTeX label placed by the solver. `room` is a width in pixels at which a caption wraps, for the title of a pane |
| `measure(p, q, tex, { offset })`, `brace(p, q, tex, { offset })` | Drawn on the left when walking from `p` to `q`; swap the points or negate `offset` to flip |
| `region((x, y, s) => bool, opts)` | Shaded set with a traced outline |
| `contour((x, y, s) => z, levels, opts)` | Level curves |
| `heat((x, y, s) => z, { hue, hueBelow, range, cell })` | Canvas behind the SVG. Pass `range` when state changes the values. `hueBelow` gives a two-sided scale |
| `custom(draw, { static })` | Escape hatch: `draw(ctx)` returns SVG nodes |

`region`, `contour`, `field`, and `heat` redraw with state only when the function takes the third argument `s`; `region`, `contour`, and `heat` also accept `live: true`.

`custom` receives `ctx = { state, px, len, unit, width, height, narrow, color, group, memo, fig, el }`. `ctx.el(tag, attrs, children)` accepts the shared paint options beside normal SVG attributes, and `text` for text content.

**Shared options**

| Option | Values |
|---|---|
| `hue` | `cobalt`, `persimmon`, `iris`, `teal`, `rose`, `jade`, `marigold`, `ink`, `muted`; labels also accept `paper`, for text on a solid fill |
| `fill` | `true` (transparent wash), `'soft'`, `'solid'`, `'hatch'`, `'paper'`, a hue name, or an opacity from 0 to 1 |
| `stroke` | `'ink'`, `'hue'`, `'edge'`, `'muted'`, `'grid'`, `'paper'`, a hue name, or `false`. Filled shapes default to an ink outline |
| `width`, `dash`, `opacity` | Pixels; `true` or a dash pattern; 0 to 1 |
| `label` | TeX, or `{ tex, prefer, priority, hue, size, show }` |
| `layer` | `back`, `grid`, `fill`, `main`, `front`, `top` |
| `show` | Boolean or function of state |
| `key` | `true` marks the element that `celebrate()` pulses |

Widgets never contain a color literal.

**Knobs**

```js
fig.handle({ x: 'a', y: 'b', snap: 0.5 });                          // free point bound to two keys
fig.handle({ x: 'a', y: s => f(s.a), axis: 'x' });                  // rides on a curve
fig.handle({                                                        // any other geometry
  at: s => [Math.cos(s.t), Math.sin(s.t)],
  to: ([x, y], s) => ({ t: Math.atan2(y, x) }),
  key: 't', snap: Math.PI / 12, name: 'Angle'
});
```

| Option | Meaning |
|---|---|
| `snap` | Number, `[x, y]`, or a function of the point. With `key`, it applies to that key |
| `step` | Arrow-key step; defaults to `snap`. Shift multiplies it by 10. With `key`, it is a change of that parameter. Without `key`, it moves the knob by `step` in world units, as a number or `[x, y]`, and `to` reads the new place. In a figure whose world units are pixels, give pixels or scale the step by the plot. Make the step larger than half of any rounding in `to`, or a press changes nothing |
| `constrain(p, s)` | Returns an allowed point |
| `release(s)` | Returns a patch applied with a spring when the drag ends |
| `name`, `valueText(s)` | Text for screen readers |
| `label`, `hue`, `show`, `onDrag(s)` | As elsewhere |

Values stay inside the `min` and `max` of their parameter. Knobs capture the pointer; the rest of the figure still scrolls the page. The halo stops after the first use. Prefer one knob per idea.

**Label layout**: labels live in an HTML layer above the SVG. After each change the solver tries eight directions at two distances around the anchor, scores overlap with labels, knobs, strokes, tick numbers, and the frame, and keeps the previous position when the score is close, so labels do not flicker. `prefer` is a compass direction, an angle in radians, or `'c'` for centered. `prefer`, `r`, and `priority` can also be functions of the state. When nothing fits, the label with the lower `priority` (default 1) hides. `pin: true` keeps the preferred position. `fig.audit()` returns `[{ type, message }]` for overlapping, clipped, and hidden labels and for knobs that are covered or off the frame; visual QA requires an empty list. `optional: true` or `priority: 0` allows a label to hide without a report.

**Node**: without a DOM, `MathFig.create(null, options)` draws into light stand-in nodes, so tests can build any widget. Pure helpers: `MathFig.fit`, `sampleCurve`, `isoline`, `solveLabels`, `format`, `niceStep`, `rich`, `plain`.

## 3. Widgets

```js
MathWidgets.register({
  id: 'geometry.triangle-angles',
  title: 'Angles of a triangle',
  tags: ['geometry'],
  params: { ax: { default: 1, min: -4, max: 4, step: 0.1 }, n: { default: 3, min: 3, max: 24, discrete: true } },
  view: { x: [-5, 5], y: [-3, 4] }, equal: true,      // also height, minHeight, maxHeight, pad, hue
                                                      // view and height may be functions (width, params at mount)
  derive: s => ({ sum: 180 }),
  controls: [{ type: 'slider', key: 'n', min: 3, max: 24, step: 1, label: 'Sides' }],
  readout: [{ label: 'Angle sum', value: s => '180°' }],
  describe: s => '...',
  goals: { right: { prompt: 'Make a right angle.', check: s => ..., solution: { ax: 0 } } },
  build(fig, params) { ... }
});

const handle = MathWidgets.mount(container, 'geometry.triangle-angles', {
  params: { ax: 2 },          // initial state
  controls: ['n'],            // subset by key or id; [] hides all; omit for the widget default
  readout: true,
  locked: false,              // true disables interaction
  goal: { state: 'n', near: 6, tolerance: 0.01 },
  onChange(state) {}, onGoal(state, { source }) {}
});
handle.getState(); handle.setState(patch, { animate: 'glide' }); handle.celebrate(); handle.destroy();
handle.limitHeight(px);              // the page is short of room; 0 removes the limit
handle.reset(); handle.lock(bool); handle.goalMet(goal); handle.intro(); handle.audit(); handle.el; handle.fig;
```

`setState` glides unless `animate: false`. `register` never throws: it logs the problems, adds them to `MathWidgets.errors`, and returns `false`. `id`, `title`, `describe`, and `build` are required. An unknown id or a failing `build` shows a quiet placeholder, and its handle has `missing: true`.

**Goals**. Every named goal has `check(state)`, which reads parameters and derived values, and `solution`, the parameter values that "Show me" glides to. `solution` is a patch, or a function of the full current state that returns one when the answer depends on other parameters (`solution: s => ({ x: s.target })`). Change only what the learner can change, and keep the patch as small as possible. A card can override it with `answer.solution`. `tests/goal_solutions.test.cjs` checks every goal from the default state, and `tools/check_lessons.cjs` checks every card from its own parameters.

**Controls**. Every control takes `label` (text with TeX in `$...$`), `hue`, and `show: s => bool`. A lesson names a control by its `id` or its `key` to show it alone (`controls: ['fold-button']`), so every button needs an `id`, and so do two controls that share one `key`. `docs/widget-catalog.md` lists the id of a control first.

| `type` | Own options |
|---|---|
| `slider`, `stepper` | `key`, `min`, `max`, `step` (default from the parameter), `unit`, `digits`, `format(v)`, `animate` |
| `toggle` | `key`, `values: [off, on]` |
| `segmented` | `key`, `options: [{ value, label }]`, `hideLabel`, `animate` |
| `play` | `key`, `from`, `to`, `duration` in ms, `loop`. Pauses off screen, in a hidden tab, and when anything else changes the key |
| `button` | `set` (patch or function of state), `action(handle, state)`, `animate`, `primary`, `disabled(s)` |

**Readouts**: `{ label, value, digits, unit, hue, show }`. A number is formatted with a true minus sign; a string may contain TeX.

**Goals** are data, so lessons can state them: `{ state: 'k', near: v, tolerance }`, `{ state: 'k', between: [a, b] }`, `{ state: 'k', is: v }`, `{ all: [...] }`, `{ any: [...] }`, `{ named: 'right' }`. `state` may name any parameter or any key returned by the widget's optional `derive(state)`. A named goal has a `prompt` and either `check(state)` or `goal` (data). `onGoal` fires once for each entry into the satisfied region, when the learner lets go or after 250 ms inside it. A figure that starts inside the region has to leave it first. `setState(patch, { silent: true })` enters without firing.

**Registry**: `MathWidgets.list({ tag, kind })`, `get(id)`, `has(id)`, `validate(def)`, `handles()` (every live handle), `destroyAll()`. `mountFallback(container, def, options)` draws the 2D fallback of a 3D lab. For `kind: '3d'`, `mount` delegates to `Lab3D.mount(container, def, options)`. `chrome(parent, def, options, host)` builds the controls, readouts, live region, and goal tracking for a custom host.

**Checking a widget**: open `dev/gallery.html?id=<id>`; `?tag=`, `?w=340`, `?theme=dark`, and `?goal=<name>` also work. `js/widgets/reasoning.js` holds six reference widgets.

### Programs: `kind: 'code'`

Two widgets show Python. `MathWidgets.mount` hands them to `CodeLab.mount`, and the handle has the usual methods.

| Widget | Use | Parameters |
|---|---|---|
| `python.trace` | Runs a program one step at a time and draws its names and objects | `code`, `step`, `boxes: true` (numbers get an arrow too), `defs: true` (functions and classes appear as objects) |
| `python.write` | An editor with tests | `code`, `tests` |

- **Goals.** For `python.trace` use `line`, `depth` (open calls), `event`, `done`, or `printed`, for example `{ state: 'depth', is: 3 }`. For `python.write` use `{ state: 'passed', is: true }` with `solution: { code: '...' }`.
- **Tests.** One test stands on each line. `f(2) == 4` compares two sides and shows both. `raises(ValueError, f, -1)` expects an error. `output == "hi\n"` compares the printed text. Any other expression is a test too and must be true. A statement such as `v = Vector(1, 2)` prepares the lines below it, and so does an expression that ends with a semicolon.
- **Size.** A listing on a card has at most 17 lines of 40 characters. The viewer makes long lines smaller on a phone, down to 12 px. The editor keeps 16 px, because an iPhone zooms into smaller fields, so a line above 30 characters scrolls there.
- **`typed: true`** on a parameter says that the learner writes its value. The runner then saves the text with the lesson.
- **Options of `CodeLab.mount`** for a host outside the lessons: `onInput(code)` after each change, and `onRun(run)` after the Run button, with `run.passed` and `run.results`.
- **`handle.missed()`** runs after a wrong Check. The editor then shows which tests fail.

`MiniPython` reads a subset of Python 3: numbers of any size, strings, lists, tuples, dictionaries, sets, functions, closures, generators, classes with operators, exceptions, comprehensions, f-strings, and parts of `math`, `functools`, `itertools`, and `collections`. It stops a program that runs too long and says so. Syntax and modules outside the subset give the error `NotInThisPython`. Compare it with full Python after each change:

```bash
node tools/check_python_course.cjs    # every program of the course, in CPython and here
node tools/python_fixtures.cjs        # records CPython's answers for tests/fixtures/python_programs.txt
```

**Code in text.** Course text for Python goes through the tag `PyText.write`: `«x + 1»` becomes code in a sentence, and `«««`, a program, and `»»»` become a listing. Tiles of a `slots` answer must be code too, or the runner reads `n != 0` as a factorial.

**Tasks of a topic.** `codeTasks` gives a reference page its section "Explain and build":

```js
codeTasks: {
  explain: { prompt: 'Explain ...', points: ['The key points that a good explanation has.'] },
  tasks: [{ title, prompt, starter, tests, hint, solution, explanation }]
}
```

The starter must fail its tests, and the solution must pass them. `tests/python_course.test.cjs` checks both. Drafts are saved under the title of the task, so keep a title once it is published.

## 4. 3D labs

```js
MathWidgets.register({
  id: 'lab.eigenvectors', kind: '3d', title, tags, params, derive, controls, readout, describe, goals,
  camera: { position: [4.6, -6.4, 3.4], target: [0, 0, 0], fov: 26, fit: 2.3 },
  floor: { z: -1.65, reach: 5 },
  build({ THREE, scene, kit, state }) {
    kit.arrow({ to: s => s.v, hue: 'cobalt', label: String.raw`\mathbf{v}` });
    kit.handle({ sphere: { center: [0, 0, 0], radius: 1 }, at: s => s.v, to: p => ({ px: p[0], py: p[1], pz: p[2] }), label: 'Probe vector' });
    return {};
  },
  fallback(fig, params) { ... }   // MathFig drawing used without WebGL
});
```

World coordinates are mathematical: z points up, and points are arrays `[x, y, z]`. `params`, `derive`, `controls`, `readout`, `describe`, and `goals` work as in section 3. A lab must provide `describe` and `fallback`. Three.js loads on first use.

**`build`** receives `{ THREE, scene, kit, state, params, lab }` and may return `{ update(state, time), animate, destroy }`. Parts whose options are functions of state need no `update`. `animate` is `true` or a function of state, and `time` is in seconds. Set it only while time changes the picture. An animated lab gets a pause button, and it starts paused under reduced motion. Lights, floor, contact shadow, orbit, view buttons, and the reset button come with every lab.

**Definition fields of a lab**

| Field | Meaning |
|---|---|
| `camera.position`, `target`, `fov` | Starting view. `target` may be a function of state; the camera then follows with a spring |
| `camera.fit` | Radius around `target` that stays in frame at every screen shape. A value or a function of state |
| `camera.wide` | Half-width of a scene much wider than tall. `fit` then only has to clear the top and bottom |
| `camera.frame` | Points `[x, y, z]` that must stay in the picture: a list or a function of state. It replaces `fit` and `wide`. The camera stands as close as these points allow from every direction, centers them, and keeps clear of the view buttons and the hint. It holds still while a knob is held, and follows afterwards |
| `camera.narrow` | A second starting position for a stage that is not much wider than tall, such as a phone |
| `camera.presets` | `{ key: { label, name, from, zoom } }`. `from` is a direction or a function of state. `top` and `side` exist by default; `side: null` removes one |
| `floor` | `{ z, step, reach, center, range, lines, shadow }`. `range` is the height at which the contact shadow fades out. All but `shadow` may be functions of state |
| `constrain(next, patch, previous)` | Returns the allowed state. It lets one parameter drive others, for example a preset that fills a matrix. The 2D fallback does not call it |
| `height` | Stage height in pixels |
| `view` | View of the 2D fallback |

**Parts**. Points, sizes, colors, and widths are values or functions `(state, time) => value`. Options that shape the mesh are fixed at the start: `segments`, `wrapU`, `wrapV`, `flip`, `lines`, `outline`, `rim`, `edges`, `closed`, `shadow`, `occlude`, and whether `hue2` or `glow` is present. Each part has `set(...)`, `show(bool | fn)`, and `pulse()`, and updates in place. `set` takes the leading arguments of the constructor or an object of options. `grid` only has `set`.

| Call | Purpose and own options |
|---|---|
| `surface((x, y, s, t) => z, { x, y, segments, hue2, range, isolines, lines, rim })` | Graph over a rectangle. `hue2` tints by height from `hue` to `hue2` across `range`. `isolines` is `true` (default), a count, a list of levels, or `false`. `lines` adds grid curves. A non-finite value leaves a hole |
| `parametric((u, v, s, t) => [x, y, z], { u, v, segments, wrapU, wrapV, flip, lines, lineTone, outline })` | Patch. `wrapU` and `wrapV` join a seam smoothly, `flip` turns the normals, `lines: [a, b]` draws parameter curves |
| `solid(shape, { backHue, backTone, edges })` | `shape` is `{ vertices, faces }`, `{ polygons }`, `{ box: [w, d, h], at }`, or `{ extrude: [[x, y], ...], z: [z0, z1] }`. Faces run counterclockwise seen from outside. A translucent convex solid draws hidden edges dashed |
| `sphere({ center, radius, matrix, lines, outline, outlineTone })` | `matrix` holds the rows of a 3x3 matrix applied to the ball, which gives an ellipsoid. `lines: [meridians, parallels]` |
| `polygon(points, { outline })` | Flat filled face with a rim: cross-sections and regions |
| `plane({ point, normal, axes, size, grid, edgeTone })` | Translucent rectangle. `axes` fixes its two directions, `grid` is the number of cells |
| `arrow({ from, to, width, label, prefer, priority, glow, glowHue })` | `set(from, to)` also works. `glow` runs from 0 to 1 |
| `tube(points, { radius, closed })` | Round tube. `radius` may be `(state, t) => r` with `t` from 0 to 1 |
| `polyline(points, { width, dash, closed, avoid })`, `segments([[a, b], ...], { width, dash })` | Lines with a width in pixels. `dash` is `true` or `[on, off]` in world units. `avoid: true` keeps labels off the stroke |
| `points(list, { size })` | Instanced beads. `size` may be `(state, index) => size` |
| `axes({ x, y, z, labels, ticks, numbers, width })` | `x: null` hides an axis, `ticks` is the spacing |
| `grid(false)`, `grid({ ... })` | Changes the `floor` fields above |
| `label(point, tex, { prefer, priority, gap, small, text, occlude })` | KaTeX label placed by the solver of section 2. It hides behind solid parts unless `occlude: false`. `text: true` reads the string as prose with `$...$` |
| `handle(opts)` | Draggable knob; see below |
| `custom(object, { resources, update, recolor })` | Any THREE object. The lab disposes the geometries, materials, textures, and instanced meshes in `resources` |

`kit.color(hue, tone)` returns a themed color and `kit.clay(opts)` a themed material as `{ material, refresh, recolor }`. `kit.unit` is a third of the framed radius, for sizes that suit the scene. `kit.vec` holds `add`, `sub`, `scale`, `dot`, `cross`, `norm`, `unit`, and `frame`.

**Shared options**

| Option | Values |
|---|---|
| `hue` | Hues of section 2 except `paper`, and `subject` for the hue of the page |
| `tone` | `clay` (body of a solid), `pure` (the token), `bright` (a cut face), `soft` (paper tint), `edge` (outline), `mute` (faint line) |
| `opacity` | 0 to 1. A body below 1 reads as thin glass and hides nothing behind it |
| `clip` | `{ normal, offset }` keeps the points with `normal · p >= offset`; `normal` is normalized first |
| `show` | Boolean or function of state |
| `deps` | List of state keys. The part recomputes only when one of them changes. Use it on a heavy surface |
| `shadow`, `occlude` | On a surface, patch, solid, or sphere, `false` stops it from casting the contact shadow or from hiding labels. A `polygon` or `plane` casts a shadow only with `shadow: true` |
| `key` | `true` marks a part that `celebrate()` pulses |

**Knobs**. Give a constraint, `at(state)`, and `to(point, state, via)`, which returns a patch. Without `at` and `to`, the options `x`, `y`, and `z` name state keys.

```js
kit.handle({ line: { from: [0, 0, 0], along: [0, 0, 1], range: [0, 3] }, at: s => [0, 0, s.h], to: p => ({ h: p[2] }), label: 'Height' });
kit.handle({ plane: { point: [0, 0, 0], normal: [0, 0, 1] }, x: 'a', y: 'b', label: 'Base point' });
kit.handle({ sphere: { center: [0, 0, 0], radius: 1 }, at, to, label: 'Direction' });
```

`plane: 'auto'`, the default, drags in the axis plane that faces the reader. `label` and `value(state)` are the text for screen readers, and `step` is the arrow-key step. A plane may give `axes` for the arrow keys. In a free plane, Page Up and Page Down move along z.

`via` is `'pointer'` or `'keys'`. A knob that snaps should snap a key press only when it brings the knob closer than before. Otherwise a step smaller than the snap distance can never leave the snapped place.

**View and input**. A drag turns the view and a pinch zooms. A vertical swipe scrolls the page. The wheel scrolls the page until the figure has focus or Ctrl is held. On the focused view, arrow keys turn, plus and minus zoom, and zero resets.

**Handle**. `mount` returns the handle of section 3 with `kind: '3d'` and `fig: null`, plus `look(preset)` and `ready`. `look()` returns to the starting view. `locked` stops knobs and controls; the view still turns. `intro()` does nothing in 3D. The mount option `fallback: true` forces the 2D figure.

**Lifecycle**. A lab renders on demand and stops off screen and in hidden tabs. At most two labs hold a WebGL context. The others show a still image and resume when they are visible or touched. A theme change recolors parts without a rebuild. `Lab3D.stats()` returns live counts of labs, frames, contexts, GPU objects, listeners, and observers; every count is zero after `Lab3D.destroyAll()`. `Lab3D.supported` tells whether WebGL 2 is available.

**Fallback**. `fallback(fig, params)` draws with MathFig under the same controls and readouts. Every control should change the picture there too, and every goal must stay reachable, so add a `fig.handle` wherever the 3D lab needs dragging.

**Checking a lab**: open `dev/labs.html?id=<part of the id>`; `?theme=dark`, `?fallback=1`, `?params={...}`, and `?kit=1` (a sampler of parts) also work. Pure math belongs on a `_math` export with tests, as in `tests/sdk_lab3d.test.cjs`.

## 5. Lesson cards

A lesson file `js/lessons/<module-id>.js` registers one spec per topic. `LessonLibrary.load(moduleId)` injects it on demand.

**Add the module id to the `authored` list in `js/lesson_library.js` when you add a file.** `LessonLibrary.authored` is the manifest: only listed files are requested, and `tools/check_lessons.cjs` fails when the list and the folder disagree.

```js
LessonLibrary.register('geometry', 'triangles', {
  objective: 'Explain why the angles of a flat triangle add to 180 degrees.',  // starts with a verb
  minutes: 7,
  cards: [ ... ]        // 8 to 16; opens with discover or predict, ends with recap
});
```

### Card types

Every card has `type` and may have `id`, `title`, `body`, `figure`, and `more: { title, body }` (an optional expansion). A card that asks something may also have `question`, `answer`, `hint`, `reveal`, `difficulty` (`easy`, `medium`, `hard`), and `source`.

Two additional fields control narration and animations:

- **`say`** is what the narration says when the card opens, and **`sayWhy`** is what it says with the explanation. Both hold plain words, at most 75 and 50. A step of a `derive` card and an answer option may have `say` too. The rules are in [the tutor guide](tutor.md#writing-a-script). Without them, the narration reads the text of the card and leaves out questions, options, and figure tasks.
- **`film: 'name'`** puts a short animation on a card that has no figure and no question. The name must be in `js/film_list.js`, which `tools/films.cjs` writes. [Lesson films](films.md) says when a card deserves one.

| `type` | Purpose | Own fields |
|---|---|---|
| `discover` | Manipulate first, before any theorem | |
| `predict` | Commit to a guess; the figure then shows the result. Never scored | `then: { set, animate }` |
| `idea` | One idea in at most 80 words | |
| `check` | Retrieval with immediate feedback. Scored on the first try | `confidence: true` asks how sure the learner is before the result. `then: { set, animate }` changes the figure once the card is answered or explained, for example to replace a question mark with the value |
| `define` | Formal statement | `term`, `symbol`, `statement`, `hypotheses: [text]` |
| `counterexample` | What breaks when a hypothesis is dropped | `claim`, `drops`. With `claim` and no `answer`, the learner reads the claim first and then opens the case in `body` |
| `limits` | Dimensions, limiting cases, symmetry, failure conditions | `tests: [{ name, result }]` |
| `derive` | Steps revealed one at a time | `steps: [{ tex or text, why, label, ask }]`. `tex` is display TeX without `$`; `text` is a sentence that may contain `$...$`; `ask` is a prompt shown before the step opens |
| `recap` | Closing list | `points` |

`check` and `predict` need an `answer`. `discover`, `counterexample`, and `limits` may have one. The heading is `title`; without it, `question` becomes the heading. `question` is the sentence right above the controls, so a card with a scene and a question uses `body` for the scene. A `manipulate` card has no `question`: its `prompt` says what to do.

**Figure tasks count on Check.** The figure gives no sign when it reaches the goal, because a slow sweep would then find the answer. The learner stops, decides, and presses Check. A task solved on the first try pays 3 XP, before any streak multiplier, and leaves the answer streak, accuracy, and topic mastery alone. Ask why it works in a `choice`, `number`, or other regular question within the next two scored cards; `tools/check_lessons.cjs` reports a task without one. If the goal is a moment in time, the learner must be able to set that moment: offer a slider beside the `play` control.

`source: { field, index }` links a card to a practice item of the same topic, for example `{ field: 'freeResponse', index: 3 }`. A linked card feeds the spaced-review schedule. Use it only when the card asks what that item asks.

`figure`: `{ widget: 'id', params, controls, readout, caption, locked }`. An entry of `controls` may also be an extra control for a parameter: `{ type: 'slider', key: 't', label: 'Time' }`. The compiler also uses `{ html, caption }` for a static drawing.

### Answers

```js
{ kind: 'choice', options: [{ text, correct: true, feedback }], keepOrder }
{ kind: 'multi', options: [{ text, correct, feedback }], keepOrder }
{ kind: 'number', accept: [12], tolerance: 0, unit: 'cm', feedback: { '6': 'That is half the product.' },
  verify: () => 3 * 4 }
{ kind: 'manipulate', goal: { state: 'theta', near: 60, tolerance: 1 }, prompt: 'Set the angle to 60 degrees.' }   // solution: { ... } only when the widget's own does not fit this card
{ kind: 'order', items: ['first', 'second', 'third'], feedback: { 1: 'Name n before you use it.' } }
{ kind: 'slots', template: '$x^2 + {0}x + {1}$', tiles: ['6', '8', '2', '4'], solution: ['6', '8'],
  also: [['8', '6']], feedback: { '0:8': 'Eight is the product. The middle number is the sum.' } }
{ kind: 'estimate', min: 0, max: 100, step: 1, value: 64, tolerance: 5, unit: '%', verify: () => 100 * 16 / 25 }
```

- **Option order**: options, tiles, and the lines of an `order` card change places on every visit and stay put while the learner tries again, so the correct one may be authored first. A sorted list of numbers runs up or down. A short option about the others, such as "Both" or "None of the above", stays at the end. `keepOrder: true` keeps the authored order. Never write "option B" in a text, because letters move too.
- **`verify`** computes the answer from the givens, independently of `accept`. An authored `number` answer must have it. Every accepted number must lie within `tolerance` of the result. An `estimate` shows `value` as the truth, so `value` must match `verify` to the precision it is written in. Curriculum items may carry `verify` too, and the compiler passes it on.
- **Typed numbers** may be `12`, `-3/4`, `1.5e-3`, `3×10^8`, `5√2`, or `2π/3`. Set `tolerance` when a rounded value is acceptable. Without a message for a specific wrong number, the runner recognizes a flipped sign, a reciprocal, a factor of ten, and a near miss.
- **`feedback`** names the reasoning error. In `order` the key is the index of the item that belongs at the first wrong position. In `slots` the key is `slot:tile`.
- **Slot markers** `{0}`, `{1}` appear once each. Write a literal exponent as `x^2`, because `x^{1}` reads as slot 1.
- **`also`** lists other complete fillings that count. A template that is one formula also accepts tiles in another order when `ExpressionCheck.same` reads the same algebra, for example the two factors of a product.
- The figure of a `predict` card stays locked until the learner commits, and then `then` plays the result.
- An `estimate` and a `predict` resolve after one commitment. Every other answer allows retries.

`reveal` is the explanation shown after a correct answer or in the walkthrough: one string, or a list of strings that open one at a time. The first sentence appears at once and the rest sits behind "Why".

### A learner who is stuck

Each incorrect attempt reveals the next level of help, and skip and solution controls remain available from the start:

| When | In a lesson | In practice |
|---|---|---|
| At any time | **Skip**. The question comes back after the last card. **Show me why** follows the first miss, and **Show me** moves the figure of a task. | **Skip**, **Hint**, and then the solution, the answer, or the next part. |
| First miss | The words for this mistake (`feedback`), or the `hint` | The words for this mistake, or the hint |
| Second miss | The first steps of a number question, once its hint is on the card | The hint if it is still closed, otherwise the first steps |
| Third miss | The explanation opens | The solution opens. **Try one like it** draws new numbers. |

A choice question opens its explanation as soon as one option is left. An opened explanation earns nothing and counts as a miss for the review schedule, so the question returns. `js/problem_help.js` finds the first steps: it cuts the explanation where it states the result. **Write an explanation as steps that lead to the result**, for example `$7 + 3d = 31$, so $3d = 24$ and $d = 8$ km.` An explanation that opens with the result has no first steps to show.

### Writing rules the validator enforces

`LessonLibrary.validate(spec, registry)` returns a list of precise errors and needs no DOM. `registry` is `MathWidgets`, a `Map`, or a list of definitions; without it, widget ids and parameters are not checked. Limits count words, and one formula counts as one word: title 12, body 80, question 60, option 32, feedback and hint 45, reveal 110, statement 80, step 60, recap point 32. It also checks unknown fields, option and slot consistency, goal schema and range, TeX (`$v < c$` needs spaces, every command needs its backslash), and balanced markup. No more than two `idea` or `define` cards may follow each other. A lesson needs at least two checks and three answer kinds. `node tools/check_lessons.cjs <module-id>` adds KaTeX, wording, and variety checks.

`body` accepts HTML with TeX in `$...$`. Write lesson files with `String.raw`.

### Compiled lessons

`LessonLibrary.compile(topic, mod, { widgets })` turns any curriculum record into 9 to 16 cards: an opening from the hook, concept chunks of at most about 80 words cut at block or sentence boundaries, a question after every two teaching cards, one formal definition, a worked example as a `derive` card, a completion problem, an ordering task, a claim from `counterexamples: [{ claim, breaks, lesson }]`, tests from `verificationHabits: [{ check, detail }]` (or the failure notes of the study guide), and a recap. The opening pairs the hook with a practice question when they share terms. Otherwise the hook stands alone as a `discover` card that stops at its own question and folds the answer into `more`, and the first check follows one idea later. A widget tagged `<module-id>::<topic-id>` becomes the figure of the first idea without one. Sections that do not fit are listed in `spec.also` and stay in the reference view.

### Runner

```js
LessonRunner.open({ moduleId, topicId, container, mod, topic })   // resolves when the first card is on screen
LessonRunner.close()                                              // saves the position; safe to call twice
LessonRunner.getStatus(moduleId, topicId)   // { started, completed, card, total, percent } for lists and the home view
LessonRunner.on('card' | 'attempt' | 'complete', fn)              // returns a function that unsubscribes
LessonRunner.exportData(); LessonRunner.importData(data)          // merges; the newer position wins
LessonRunner.getContext()
LessonRunner.cardCount()        // cards in the open lesson, 0 when none is open
LessonRunner.goTo(3)            // shows card 3 directly, counting from 0
```

`cardCount` and `goTo` serve visual QA and deep links. `goTo` records no attempt and no completion. When it passes an unanswered card, the rest of the session is a preview: answers are graded on screen, and nothing is saved, paid, or sent to review until the lesson opens again.

`getContext()` returns `null` when no lesson is open. Otherwise it returns `moduleId`, `topicId`, `index`, `total`, `card` with options in the order on screen, `figure: { widget, caption, state, description }`, `attempts: [{ correct, answerText, feedback, cardTitle }]`, `hintsShown`, and `solved`.

Records live in `math_projekt_lessons` under `moduleId::topicId`. A card is identified by its `id`, or by a fingerprint of its type, heading, and answer, so an edited lesson resumes at the right card. Each card pays experience at most once, for a correct first try; retries and replays pay nothing. Review schedules record the first answer to a linked card, and later answers only when the item is due or missed. The topic is marked complete once.
