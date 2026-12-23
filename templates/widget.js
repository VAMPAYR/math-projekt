/* Template: a 2D figure that a learner can drag. Contract: docs/widget-sdk.md, sections 2 and 3.
   CHANGE marks what a new widget replaces. To use it, copy the register() call into the file in js/widgets/
   that fits the subject. Colors are hue names, never literals. Coordinates are mathematical: y points up. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;

  /* CHANGE: constants of the model. Half of a fixed perimeter of 20 units is one width plus one height. */
  const HALF = 10;
  const text = v => String(Number(v.toFixed(2)));

  W.register({
    /* CHANGE: "group.name" in lowercase. Lessons refer to this id, so do not rename it after release. */
    id: 'template.fixed-perimeter',
    title: 'One fence, many rectangles',
    /* A tag "<module-id>::<topic-id>" also gives the figure to the automatically compiled lesson of that topic. */
    tags: ['template', 'geometry', 'quadratics'],

    /* State that a learner or a lesson can set. Give every number a range; label and step feed the controls. */
    params: {
      w: { default: 2.5, min: 0, max: HALF, step: 0.5, label: 'Width' },
      square: { default: false, label: 'Show the square' }
    },
    /* State computed from the parameters. Goals, readouts, and drawing functions can read it. */
    derive: s => ({ h: HALF - s.w, area: s.w * (HALF - s.w), missing: (s.w - HALF / 2) ** 2 }),

    view: { x: [-3.6, 10.8], y: [-1.8, 10.8] }, equal: true, maxHeight: 420,

    controls: [
      { type: 'slider', key: 'w', label: 'Width' },
      { type: 'toggle', key: 'square', label: 'Show the square' }
    ],
    readout: [
      { label: 'Area', value: s => `$${text(s.w)} \\times ${text(s.h)} = ${text(s.area)}$` },
      { label: 'Missing from 25', value: s => text(s.missing) }
    ],
    /* Screen readers get this sentence. State what the picture shows, with its numbers. */
    describe: s => `A rectangle ${text(s.w)} wide and ${text(s.h)} high. Its perimeter is 20 and its area is ${text(s.area)}, which is ${text(s.missing)} less than the square of side 5.`,

    /* CHANGE: two to five goals. None may be met at the start, and each must be reachable with the controls.
       solution holds the parameter values that "Show me" in a lesson moves to. */
    goals: {
      largest: { prompt: 'Find the rectangle with the largest area.', check: s => s.missing < 0.01, solution: { w: 5 } },
      sixteen: { prompt: 'Make the area exactly 16.', check: s => Math.abs(s.area - 16) < 0.01, solution: { w: 2 } }
    },

    /* Draw once. Every argument may be a value or a function of state; the runtime redraws when state changes. */
    build(fig) {
      fig.grid({ step: 1 });
      /* Every rectangle with this perimeter has its free corner on the line w + h = 10. */
      fig.segment([0, HALF], [HALF, 0], { hue: 'muted', dash: true });
      fig.rect([0, 0], HALF / 2, HALF / 2, { hue: 'marigold', fill: 'hatch', show: s => s.square });
      /* key: true marks the shape that pulses after a correct answer. */
      fig.rect([0, 0], s => s.w, s => s.h, { hue: 'cobalt', fill: true, key: true });
      fig.measure(s => [s.w, 0], [0, 0], s => `w = ${text(s.w)}`, { offset: 16, show: s => s.w >= 1 });
      fig.measure([0, 0], s => [0, s.h], s => `h = ${text(s.h)}`, { offset: 16, show: s => s.h >= 1 });
      /* One knob per idea. It rides on the line, so the perimeter cannot change. */
      fig.handle({
        x: 'w', y: s => s.h, axis: 'x', snap: 0.5, name: 'Free corner of the rectangle',
        valueText: s => `width ${text(s.w)}, height ${text(s.h)}`
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
