/* Template: a 3D lab with its 2D fallback. Contract: docs/widget-sdk.md, section 4.
   CHANGE marks what a new lab replaces. To use it, copy the definition into the file in js/labs/ that fits the
   subject and add it to the list of definitions there. World coordinates are mathematical: z points up. */
(function (root) {
  'use strict';

  /* CHANGE: the pure mathematics. Keep it apart from the drawing and export it on _math, so tests can check it. */
  const TOTAL = 9;
  const height = (w, d) => TOTAL - w - d;
  const volume = (w, d) => w * d * height(w, d);
  const corners = (w, d, h) => [0, w].flatMap(x => [0, d].flatMap(y => [0, h].map(z => [x, y, z])));
  const text = v => String(Number(v.toFixed(2)));

  /* A corner view for the 2D fallback: x runs to the right, y runs back and up, z runs up. */
  const flat = ([x, y, z]) => [x + 0.5 * y, z + 0.35 * y];

  const definition = {
    id: 'lab.template-fixed-edges',
    kind: '3d',
    title: 'Nine units of rod, one box',
    height: 330,   /* pixels; leaves room for the controls on a phone */
    tags: ['template', 'geometry', 'volume'],
    /* These ranges keep the height at 1 or more. When ranges alone cannot do that, add constrain(next, patch, previous). */
    params: {
      w: { default: 1.5, min: 0.5, max: 4, step: 0.25, label: 'Width' },
      d: { default: 2, min: 0.5, max: 4, step: 0.25, label: 'Depth' }
    },
    derive: s => ({ h: height(s.w, s.d), volume: volume(s.w, s.d) }),
    controls: [
      { type: 'slider', key: 'w', min: 0.5, max: 4, step: 0.25, label: 'Width' },
      { type: 'slider', key: 'd', min: 0.5, max: 4, step: 0.25, label: 'Depth' }
    ],
    readout: [
      { label: 'Height', value: s => `$9 - ${text(s.w)} - ${text(s.d)} = ${text(s.h)}$` },
      { label: 'Volume', value: s => text(s.volume) }
    ],
    describe: s => `A box ${text(s.w)} wide, ${text(s.d)} deep, and ${text(s.h)} high. The three edges add up to 9 and the volume is ${text(s.volume)}.`,
    /* solution holds the parameter values that "Show me" in a lesson moves to. */
    goals: {
      cube: { prompt: 'Find the box with the largest volume.', check: s => s.volume > 26.99, solution: { w: 3, d: 3 } },
      sixteen: { prompt: 'Build a box with volume 16.', check: s => Math.abs(s.volume - 16) < 0.01, solution: { w: 4, d: 4 } }
    },

    /* position is the direction of the first view. The camera keeps every point of frame in the picture.
       The two extra points leave room for the label below the box and the knob above it. */
    camera: { position: [6.5, -9, 5.2], fov: 26, target: s => [s.w / 2, s.d / 2, s.h / 2], frame: s => [...corners(s.w, s.d, s.h), [s.w, 0, -1], [s.w, s.d, s.h + 0.6]] },
    floor: { step: 1, reach: 8, center: [2, 1] },

    /* Runs once, after Three.js has loaded. Options are values or functions of state and update by themselves. */
    build({ kit }) {
      kit.solid({ box: s => [s.w, s.d, s.h], at: s => [s.w / 2, s.d / 2, s.h / 2] }, { hue: 'cobalt', opacity: 0.55, key: true });
      /* The nine units of rod run down one edge, along the front, and back: height, width, depth. */
      kit.polyline(s => [[0, 0, s.h], [0, 0, 0]], { hue: 'iris', width: 5 });
      kit.polyline(s => [[0, 0, 0], [s.w, 0, 0]], { hue: 'persimmon', width: 5 });
      kit.polyline(s => [[s.w, 0, 0], [s.w, s.d, 0]], { hue: 'teal', width: 5 });
      kit.label(s => [0, 0, s.h / 2], s => `h=${text(s.h)}`, { hue: 'iris', prefer: 'w', priority: 3, occlude: false });
      kit.label(s => [s.w / 2, 0, 0], s => `w=${text(s.w)}`, { hue: 'persimmon', prefer: 's', priority: 3, occlude: false });
      kit.label(s => [s.w, s.d / 2, 0], s => `d=${text(s.d)}`, { hue: 'teal', prefer: 'e', priority: 3, occlude: false });
      /* A knob needs a constraint, a place, and the patch that a dragged point means. */
      kit.handle({
        line: s => ({ from: [0, s.d, s.h], along: [1, 0, 0], range: [0.5, 4] }), at: s => [s.w, s.d, s.h],
        to: p => ({ w: Math.round(p[0] * 4) / 4 }), step: 0.25, hue: 'persimmon', label: 'Width', value: s => text(s.w)
      });
      return {};
    },

    /* Drawn when WebGL is missing. The same controls and goals must work here, so it needs a knob too. */
    view: { x: [-2.6, 6.6], y: [-1, 9.6] },
    fallback(fig) {
      const at = (x, y, z) => s => flat([x * s.w, y * s.d, z * s.h]);
      fig.polygon([at(1, 0, 0), at(1, 1, 0), at(1, 1, 1), at(1, 0, 1)], { hue: 'teal', fill: true });
      fig.polygon([at(0, 0, 1), at(1, 0, 1), at(1, 1, 1), at(0, 1, 1)], { hue: 'persimmon', fill: true });
      fig.polygon([at(0, 0, 0), at(1, 0, 0), at(1, 0, 1), at(0, 0, 1)], { hue: 'cobalt', fill: true, key: true });
      fig.label(at(0.5, 0, 0), s => `w=${text(s.w)}`, { prefer: 's' });
      fig.label(at(1, 0.5, 0), s => `d=${text(s.d)}`, { prefer: 'se' });
      fig.label(at(0, 0, 0.5), s => `h=${text(s.h)}`, { prefer: 'w' });
      fig.handle({
        at: at(1, 0, 0), to: p => ({ w: p[0] }), key: 'w', snap: 0.25, step: 0.25,
        name: 'Width', valueText: s => `width ${text(s.w)}`
      });
    }
  };

  if (root.MathWidgets) root.MathWidgets.register(definition);
  root.TemplateLab = { definitions: [definition], _math: { height, volume, flat } };
})(typeof window !== 'undefined' ? window : globalThis);
