/* Card lessons for the module "landau-continuum-kinetics". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-continuum-kinetics', topicId, spec);

  /* Small original drawings on a 320-unit wide sheet. Every color is a theme token: a soft fill with a strong edge. */
  const sketch = (label, inner, high = 110, caption) => Object.assign({ html: `<svg viewBox="0 0 320 ${high}" role="img" aria-label="${label}" style="display:block;width:100%;max-width:460px;height:auto;margin:0 auto" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600">${inner}</svg>` }, caption ? { caption } : {});
  const edge = hue => `stroke:var(--${hue})`;
  const soft = hue => `fill:var(--${hue}-soft);stroke:var(--${hue})`;
  const solid = hue => `fill:var(--${hue});stroke:none`;
  const path = (d, style = '', extra = '') => `<path d="${d}" style="${style}" ${extra}/>`;
  const dashed = (d, style = '') => path(d, style, 'stroke-dasharray="5 6"');
  const word = (x, y, text, hue = 'fig-ink', size = 15) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" style="${solid(hue)}">${text}</text>`;
  const spot = (x, y, r = 5, style = solid('cobalt')) => `<circle cx="${x}" cy="${y}" r="${r}" style="${style}"/>`;
  /* An arrow with a solid head. A line with two heads marks a length. */
  const head = (x, y, a, hue, size = 10) => { const at = t => `${(x - size * Math.cos(a + t)).toFixed(1)} ${(y - size * Math.sin(a + t)).toFixed(1)}`; return path(`M${x} ${y}L${at(0.5)}L${at(-0.5)}Z`, solid(hue)); };
  const arrow = (x1, y1, x2, y2, hue = 'cobalt') => { const a = Math.atan2(y2 - y1, x2 - x1); return path(`M${x1} ${y1}L${(x2 - 7 * Math.cos(a)).toFixed(1)} ${(y2 - 7 * Math.sin(a)).toFixed(1)}`, edge(hue), 'stroke-width="3"') + head(x2, y2, a, hue); };
  const span = (x1, y1, x2, y2, hue = 'fig-axis') => { const a = Math.atan2(y2 - y1, x2 - x1); return path(`M${x1} ${y1}L${x2} ${y2}`, edge(hue), 'stroke-width="2"') + head(x2, y2, a, hue, 8) + head(x1, y1, a + Math.PI, hue, 8); };
  const hatch = (x, y, w, h) => { let d = ''; for (let t = 6; t < w + h; t += 8) { const a = Math.min(t, w); const b = Math.min(t, h); d += `M${x + a} ${y + t - a}L${x + t - b} ${y + b}`; } return path(d, edge('fig-axis'), 'stroke-width="1.5"'); };
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  register('continuum-conservation', {
    objective: S`Balance what crosses a boundary against what changes inside, and turn that balance into the continuity equation.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'empty-box',
        title: 'Cross the box, add nothing',
        body: S`Three taps feed or drain a thin sheet of water. Drag the box and its sides. Watch the total flux, counted positive when water leaves.`,
        figure: { widget: 'multi.flux-box', params: { cx: -1.3, cy: 0, w: 1.1, h: 1.1 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'empty' }, prompt: 'Find a box that water crosses, with total flux zero and no tap inside.' },
        reveal: S`Water enters through some sides and leaves through others. With no tap inside, as much leaves as enters.`
      },
      {
        type: 'predict', id: 'all-three',
        title: 'Hold all three taps',
        body: S`The tap strengths are now $+2$, $-3$, and $+2$. A negative tap drains water. The box will grow to hold all three.`,
        question: 'What total flux will leave the box?',
        figure: { widget: 'multi.flux-box', params: { cx: -1.3, cy: 0, w: 1.1, h: 1.1, q1: 2, q2: -3, q3: 2 }, controls: [], readout: false },
        then: { set: { cx: 0, cy: 0, w: 2.2, h: 1.8 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$1$`, correct: true, feedback: S`The strengths add with their signs: $2 - 3 + 2 = 1$.` },
            { text: S`$7$`, feedback: S`That adds the sizes. The drain removes water, so it counts as $-3$.` },
            { text: S`$4$`, feedback: S`That counts the two sources only. The drain takes $3$ of it back.` },
            { text: 'It depends on the size of the box', feedback: S`A longer side is also farther from the taps, where the water moves more slowly. The two effects balance.` }
          ]
        },
        reveal: S`The box counts only the net amount made inside. Its size and shape do not matter while the same taps stay inside.`
      },
      {
        type: 'check', id: 'tank',
        figure: sketch('A tank whose water level has fallen from 200 to 160 kilograms. A pipe brings in 3 kilograms per second and another pipe carries out an unknown amount.',
          path('M111 54H219V101H111Z', 'fill:var(--teal-soft);stroke:none') + path('M111 54H219', edge('teal')) + dashed('M112 32H218', edge('teal')) +
          path('M110 16V102H220V94M220 80V16') + arrow(26, 14, 132, 14) + word(60, 36, '3 kg/s') + arrow(212, 87, 294, 87) + word(256, 74, '?', 'persimmon', 20) +
          word(165, 49, 'was 200 kg', 'fig-ink', 13) + word(165, 83, 'now 160 kg')),
        title: 'Find the leak',
        body: S`A tank gains $3$ kg/s through a pipe. In $20$ s its content still falls from $200$ kg to $160$ kg.`,
        question: 'How much leaves each second?',
        answer: {
          kind: 'number', accept: [5], tolerance: 0, unit: 'kg/s', verify: () => 3 - (160 - 200) / 20,
          feedback: {
            2: S`$2$ kg/s is the net loss. The outflow also has to remove the $3$ kg/s that comes in.`,
            1: S`Check the signs. The content changes at $-2$ kg/s, and that equals $3$ minus the outflow.`,
            40: S`$40$ kg is the whole change over $20$ s. Find a rate first.`
          }
        },
        reveal: S`The content changes at $-40/20 = -2$ kg/s. That rate is inflow minus outflow, so $-2 = 3 - 5$.`
      },
      {
        type: 'idea', id: 'flux',
        title: 'Flux is flow through a surface',
        body: S`Mass flux $\rho\mathbf v$ gives kilograms per square meter per second. Multiply its outward part by area and add over the whole boundary.`,
        figure: { widget: 'multi.flux-box', params: { cx: 1.1, cy: 0, w: 0.8, h: 1.7 }, controls: [], readout: true, caption: S`A source and a drain of equal strength inside: the sides add to zero.` }
      },
      {
        type: 'check', id: 'pipe-mass',
        figure: sketch('A pipe with a shaded column of water, 2 meters long, that passes the marked cross section in one second',
          path('M88 18H208A11 30 0 0 1 208 78H88A11 30 0 0 1 88 18Z', soft('teal')) + `<ellipse cx="208" cy="48" rx="11" ry="30" style="fill:var(--fig-bg);${edge('teal')}"/>` +
          path('M12 18H308M12 78H308') + arrow(232, 48, 300, 48) + word(264, 38, '2 m/s') + word(142, 53, '1 s of water') + span(90, 94, 206, 94) + word(56, 99, '2 m') + word(262, 99, '0.003 m²')),
        title: 'Count kilograms per second',
        body: S`Water, $1000\ \mathrm{kg/m^3}$, moves at $2$ m/s along a pipe of cross section $0.003\ \mathrm{m^2}$.`,
        question: 'What mass leaves the pipe per second?',
        answer: {
          kind: 'number', accept: [6], tolerance: 0, unit: 'kg/s', verify: () => 1000 * 2 * 0.003,
          feedback: {
            2000: S`$\rho v$ is the flux, per square meter. Multiply by the area.`,
            3: S`That leaves out the speed. In one second a column $2$ m long crosses.`,
            0.006: S`$vA$ is the volume per second. Multiply by the density to get mass.`
          }
        },
        reveal: S`$\rho v A = 1000 \times 2 \times 0.003 = 6$ kg/s. The units give $\mathrm{(kg/m^3)(m/s)(m^2) = kg/s}$.`
      },
      {
        type: 'derive', id: 'local',
        title: 'From a box to every point',
        body: S`Take a fixed region $V$, outward normal $\mathbf n$, smooth fields, and no sources.`,
        steps: [
          { tex: S`\frac{d}{dt}\int_V \rho\, dV = -\oint_{\partial V} \rho\mathbf v\cdot\mathbf n\, dA`, why: S`Conservation of mass. Outward flow lowers the mass inside, so the sign is minus.` },
          { tex: S`\int_V \partial_t\rho\, dV = -\oint_{\partial V} \rho\mathbf v\cdot\mathbf n\, dA`, why: S`The region is fixed, so the time derivative moves inside the integral.` },
          { ask: 'Which theorem turns the surface term into a volume term?', tex: S`\int_V \left[\partial_t\rho + \nabla\cdot(\rho\mathbf v)\right] dV = 0`, why: S`The divergence theorem.` },
          { tex: S`\partial_t\rho + \nabla\cdot(\rho\mathbf v) = 0`, why: S`This holds for every region, however small. A continuous integrand with that property is zero everywhere.` }
        ]
      },
      {
        type: 'define', id: 'continuity',
        title: 'The continuity equation',
        term: 'Continuity equation',
        symbol: S`$\partial_t\rho + \nabla\cdot(\rho\mathbf v) = s$`,
        statement: S`At a fixed point, the density falls where the mass flux spreads out and rises with the source rate $s$, in $\mathrm{kg\,m^{-3}\,s^{-1}}$. Where mass is neither created nor removed, $s = 0$.`,
        hypotheses: [S`Matter is treated as a continuum: each small volume holds many particles.`, S`$\rho$ and $\mathbf v$ have continuous derivatives.`]
      },
      {
        type: 'discover', id: 'dye',
        title: 'Stretch a drop, keep its volume',
        body: S`The ball is a drop of dye. Choose a flow, then move the time slider and compare the drop's shape and volume.`,
        figure: { widget: 'lab.vector-field', params: { flow: 'source', probe: 'ball', carry: 0 }, controls: ['flow', 'carry'], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'carry', between: [0.5, 1] }, { any: [{ state: 'flow', is: 'river' }, { state: 'flow', is: 'stretch' }, { state: 'flow', is: 'vortex' }] }] }, solution: { flow: 'stretch', carry: 0.7 }, prompt: 'Pull the drop out of shape without changing its volume.' },
        reveal: S`River, stretch, and vortex all deform the drop at constant volume, because their divergence is zero. The source makes it grow. A constant-density fluid moves with $\nabla\cdot\mathbf v = 0$.`
      },
      {
        type: 'counterexample', id: 'layers',
        title: 'Zero divergence, changing density',
        claim: S`If $\nabla\cdot\mathbf v = 0$, the density at a fixed point stays constant.`,
        figure: sketch('A strip of fluid, light on the left and dense on the right, moves to the right past a fixed point',
          many(9, i => `<rect x="${12 + 33 * i}" y="28" width="32" height="38" style="${solid('iris')}" opacity="${(0.12 + 0.1 * i).toFixed(2)}"/>`) +
          arrow(24, 13, 104, 13) + word(136, 18, '2 m/s') + `<circle cx="160" cy="47" r="7" style="fill:var(--fig-bg);stroke:var(--fig-ink)"/>` + word(160, 85, 'fixed point') + word(36, 85, 'light') + word(284, 85, 'dense'), 92),
        body: S`Layers drift at a uniform $2$ m/s along $x$. Density rises along $x$ by $5\ \mathrm{kg/m^3}$ per meter. No sources.`,
        question: S`What is $\partial_t\rho$ at a fixed point?`,
        answer: {
          kind: 'number', accept: [-10], tolerance: 0, unit: 'kg/m³ per s', verify: () => -2 * 5,
          feedback: {
            0: S`The velocity has zero divergence, but lighter fluid from upstream is replacing the denser fluid.`,
            10: S`Check the direction. Fluid arriving from smaller $x$ is lighter, so the density falls.`
          }
        },
        reveal: S`$\partial_t\rho = -v_x\,\partial_x\rho = -2 \times 5 = -10\ \mathrm{kg\,m^{-3}\,s^{-1}}$.`,
        drops: S`The claim needs uniform density. In general $\nabla\cdot(\rho\mathbf v) = \rho\,\nabla\cdot\mathbf v + \mathbf v\cdot\nabla\rho$.`
      },
      {
        type: 'limits', id: 'units',
        title: 'Match the units',
        body: 'Every term added in one equation carries the same units.',
        question: S`Which quantities are in $\mathrm{kg\,m^{-3}\,s^{-1}}$?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\partial_t\rho$`, correct: true, feedback: S`A density per second.` },
            { text: S`$\nabla\cdot(\rho\mathbf v)$`, correct: true, feedback: S`A flux per meter.` },
            { text: S`The source rate $s$`, correct: true, feedback: S`Mass made per volume per second.` },
            { text: S`$\rho\mathbf v$`, feedback: S`This is a flux, $\mathrm{kg\,m^{-2}\,s^{-1}}$. One space derivative is still missing.` }
          ]
        },
        reveal: S`A source changes the right side of the balance, so it must be a density per time.`,
        tests: [
          { name: 'At rest', result: S`$\mathbf v = 0$ and $s = 0$ give $\partial_t\rho = 0$.` },
          { name: 'Too fine a scale', result: S`In a box holding only a few molecules, density jumps as they cross. The continuum model fails.` }
        ]
      },
      {
        type: 'check', id: 'traffic',
        title: 'Count cars instead',
        body: S`On a highway, $n$ is cars per meter and $q$ is cars per second. On-ramps add $r$ cars per meter per second.`,
        question: 'Build the local balance.',
        answer: {
          kind: 'slots',
          template: S`$\partial_t n +$ {0} $=$ {1}`,
          tiles: [S`$\partial_x q$`, S`$r$`, S`$q$`, S`$-r$`],
          solution: [S`$\partial_x q$`, S`$r$`],
          feedback: {
            '0:$q$': S`$q$ is in cars per second. The other terms are per meter per second.`,
            '1:$-r$': S`An on-ramp adds cars, so it raises the density.`
          }
        },
        reveal: S`$\partial_t n + \partial_x q = r$. The same balance serves mass, charge, and particle number.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Write a balance for a fixed region, with outward flow counted positive.',
          S`Derive $\partial_t\rho + \nabla\cdot(\rho\mathbf v) = 0$ and say what it assumes.`,
          'Tell zero divergence apart from constant density and from zero motion.'
        ]
      }
    ]
  });

  register('fluid-flow-energy', {
    objective: S`Relate speed and pressure in a steady flow, and decide when Bernoulli's equation applies.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'throat',
        title: 'Squeeze the channel',
        body: S`Water flows steadily, without friction, along a level channel. The open tubes are gauges: water stands higher where the pressure below is higher.`,
        question: 'How high will water stand in the middle tube?',
        figure: sketch('A channel that narrows in the middle, with three upright open tubes. Water stands equally high in the outer tubes. The level in the middle tube is unknown.',
          path('M10 68H110Q130 68 142 81H178Q190 68 210 68H310V116H210Q190 116 178 103H142Q130 116 110 116H10Z', 'fill:var(--teal-soft);stroke:none') +
          [60, 260].map(x => path(`M${x - 8} 26H${x + 8}V69H${x - 8}Z`, 'fill:var(--teal-soft);stroke:none') + path(`M${x - 8} 26H${x + 8}`, edge('teal')) + path(`M${x - 8} 68V6M${x + 8} 6V68`)).join('') +
          path('M152 81V6M168 6V81') + path('M10 68H52M68 68H110Q130 68 142 81H152M168 81H178Q190 68 210 68H252M268 68H310M10 116H110Q130 116 142 103H178Q190 116 210 116H310') +
          arrow(18, 92, 62, 92) + arrow(258, 92, 302, 92) + word(186, 48, '?', 'persimmon', 22), 122),
        answer: {
          kind: 'choice',
          options: [
            { text: 'Lower than in the outer tubes', correct: true, feedback: S`The water speeds up in the throat. A higher pressure behind it pushes it faster.` },
            { text: 'Higher, because the water is squeezed', feedback: S`Water barely compresses. It speeds up instead, and that needs higher pressure behind than ahead.` },
            { text: 'At the same height', feedback: S`Then no net force would act on the water entering the throat, and it could not speed up.` }
          ]
        },
        reveal: S`Water gains speed only when the push from behind exceeds the push from ahead. The throat sits at lower pressure, so the middle tube stands lower.`
      },
      {
        type: 'discover', id: 'triple',
        title: 'Triple the speed',
        body: S`Drag the wall at the throat. The same volume passes every cross section each second. The second panel plots the pressure.`,
        figure: { widget: 'field.flow', params: { ratio: 1.5, v1: 2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'triple' }, prompt: 'Make the water run three times as fast at the throat.' },
        reveal: S`In this flat channel the area is proportional to the width. A third of the width carries the same volume at three times the speed: $A_1 v_1 = A_2 v_2$.`
      },
      {
        type: 'check', id: 'nozzle',
        figure: sketch('A hose that ends in a narrower nozzle, and the two openings seen end on, 20 and 10 millimeters across',
          path('M12 18H108L138 32H182V60H138L108 74H12Z', 'fill:var(--teal-soft);stroke:none') + path('M12 18H108L138 32H182M12 74H108L138 60H182') + arrow(20, 55, 74, 55) + word(56, 42, '1.5 m/s') + arrow(146, 46, 200, 46) + word(206, 30, '?', 'persimmon', 20) +
          spot(252, 46, 28, soft('teal')) + spot(302, 46, 14, soft('teal')) + word(250, 95, '20 mm', 'fig-ink', 14) + word(299, 78, '10 mm', 'fig-ink', 14), 102),
        title: 'Pinch a hose',
        body: S`Water moves at $1.5$ m/s in a round hose $20$ mm across. It leaves through a round nozzle $10$ mm across.`,
        question: 'What is the speed in the nozzle?',
        answer: {
          kind: 'number', accept: [6], tolerance: 0, unit: 'm/s', verify: () => 1.5 * (20 / 10) ** 2,
          feedback: {
            3: S`That uses the ratio of diameters. Area grows as the diameter squared, so the ratio is $4$.`,
            0.375: S`The speed must rise in the smaller opening. Multiply by the area ratio.`
          }
        },
        reveal: S`Halving the diameter quarters the area, so the speed is $4 \times 1.5 = 6$ m/s.`
      },
      {
        type: 'discover', id: 'six',
        title: 'Trade pressure for speed',
        body: S`Water enters at $2$ m/s. Work out the throat speed on paper first: $\Delta p = \tfrac12\rho(v_1^2 - v_2^2)$. Then set the wall and check.`,
        figure: { widget: 'field.flow', params: { ratio: 1.5, v1: 2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'drop', near: -10.5, tolerance: 0.1 }, solution: { ratio: 2.5 }, prompt: 'Make the pressure fall by 10.5 kPa.' },
        reveal: S`At $5$ m/s, $500(4 - 25) = -10\,500$ Pa. The pressure curve dips, and the line for $p + \tfrac12\rho v^2$ stays level.`
      },
      {
        type: 'derive', id: 'work',
        title: 'Why that sum stays level',
        body: S`Follow a small volume $\Delta V$ along its path. Flow is steady, incompressible, and frictionless.`,
        steps: [
          { text: S`Pressure does net work $(p_1 - p_2)\,\Delta V$ on the water between point 1 and point 2.`, why: S`Water behind pushes it forward, and water ahead pushes back.` },
          { ask: 'Where can that work go?', tex: S`(p_1 - p_2)\Delta V = \tfrac12\rho\Delta V(v_2^2 - v_1^2) + \rho\Delta V g(h_2 - h_1)`, why: S`The flow is steady, so the energy between the points does not build up. Without friction nothing turns into heat.` },
          { tex: S`p_1 + \tfrac12\rho v_1^2 + \rho g h_1 = p_2 + \tfrac12\rho v_2^2 + \rho g h_2`, why: S`Divide by $\Delta V$ and collect each point on its own side.` }
        ]
      },
      {
        type: 'define', id: 'bernoulli',
        title: 'Bernoulli along a flow line',
        term: 'Bernoulli equation',
        symbol: S`$p + \tfrac12\rho v^2 + \rho g h = C$`,
        statement: S`The sum has the same value $C$ at every point of one flow line, the path a fluid element follows in steady flow. Each term is in pascals, and $h$ is measured upward.`,
        hypotheses: [S`The flow is steady.`, S`The density is constant.`, S`Viscosity is negligible.`, S`No pump or turbine acts between the points.`, S`Both points lie on one flow line.`]
      },
      {
        type: 'check', id: 'tank',
        figure: sketch('A wide open tank. Water leaves through a small hole 1.25 meters below the surface.',
          path('M31 24H179V99H31Z', 'fill:var(--teal-soft);stroke:none') + path('M31 24H179', edge('teal')) + path('M30 8V100H180V80M180 68V8') + path('M176 74Q236 75 266 106', edge('teal'), 'stroke-width="7"') +
          path('M186 24H214', edge('fig-axis'), 'stroke-width="2"') + span(202, 26, 202, 70) + word(238, 52, '1.25 m') + word(282, 88, '?', 'persimmon', 20)),
        title: 'Open a tap under a tank',
        body: S`A wide open tank has a small smooth hole $1.25$ m below the surface. Neglect friction. Take $g = 9.8\ \mathrm{m/s^2}$.`,
        question: 'How fast does the water leave, in m/s?',
        answer: { kind: 'estimate', min: 0, max: 15, step: 0.1, value: 4.9, tolerance: 0.4, unit: 'm/s', verify: () => Math.sqrt(2 * 9.8 * 1.25) },
        hint: 'Surface and jet are both at air pressure, and the surface barely moves.',
        reveal: S`$\rho g h = \tfrac12\rho v^2$ gives $v = \sqrt{2gh} = \sqrt{24.5} \approx 4.9$ m/s. The density cancels, and the speed equals that of a free fall through $1.25$ m.`
      },
      {
        type: 'counterexample', id: 'whirl',
        title: 'Step off the flow line',
        claim: S`In steady, level, frictionless flow, $p + \tfrac12\rho v^2$ is the same everywhere.`,
        body: S`This level whirl has a core of radius $1$ m turning at $1$ rad/s. Across circles, $dp/dr = \rho v^2/r$, with $v = r$ in SI units.`,
        question: S`For water, how much larger is the sum at $r = 1$ m than at the center?`,
        figure: { widget: 'field.flow', params: { look: 'whirl', r: 1, size: 0.3 }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [1000], tolerance: 0, unit: 'Pa', verify: () => 1000 * 1 ** 2 / 2 + 1000 * 1 ** 2 / 2,
          feedback: {
            500: S`That counts one of the two terms. The pressure rises by $500$ Pa and $\tfrac12\rho v^2$ rises by $500$ Pa.`,
            0: S`The points lie on different circles, which are different flow lines. Add the pressure rise to the kinetic term.`
          }
        },
        reveal: S`Integrating $dp/dr = \rho r$ gives a pressure rise of $500$ Pa. The kinetic term adds another $500$ Pa.`,
        drops: S`The two points are on different flow lines of a rotating flow. One constant for the whole flow also needs zero vorticity.`
      },
      {
        type: 'limits', id: 'where',
        title: 'Choose your cases',
        body: 'Bernoulli is an energy balance with nothing added and nothing lost.',
        question: 'In which cases is it a good approximation between the two points?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Water through a short smooth nozzle', correct: true, feedback: S`The path is short, so friction removes little energy.` },
            { text: 'Slow steady air passing a model, outside its surface layer', correct: true, feedback: S`Far below the speed of sound, air density barely changes, and viscosity matters near surfaces.` },
            { text: 'Oil through a long thin tube', feedback: S`Viscous friction removes energy all along the tube.` },
            { text: 'Across a running pump', feedback: S`The pump adds energy, so the sum rises across it.` }
          ]
        },
        reveal: S`Check what happens between the two points before you equate the sums.`,
        tests: [
          { name: 'Fast air', result: S`Above about $100$ m/s air changes its density by more than a few percent, and this form fails.` },
          { name: 'Units', result: S`$\rho v^2$ has units $\mathrm{kg\,m^{-1}s^{-2}}$, the pascal.` }
        ]
      },
      {
        type: 'check', id: 'lake',
        title: 'Test it on a still lake',
        body: S`A good formula must also hold when nothing moves. Compare the surface of a still lake with a point $10$ m down. Take $g = 9.8\ \mathrm{m/s^2}$.`,
        question: 'How much higher is the pressure at the deep point?',
        answer: {
          kind: 'number', accept: [98], tolerance: 0.5, unit: 'kPa', verify: () => 1000 * 9.8 * 10 / 1000,
          feedback: {
            0: S`Only the term $\tfrac12\rho v^2$ vanishes at rest. The height $h$ still differs between the points.`,
            '-98': S`$h$ is measured upward, so $h$ falls going down and $p$ must rise.`,
            98000: S`That is the value in pascals. Convert it to kilopascals.`
          }
        },
        reveal: S`With $v = 0$ the equation leaves $\Delta p = \rho g\,\Delta h = 1000 \times 9.8 \times 10 = 98{,}000$ Pa. That is $98$ kPa, about one atmosphere. That is the hydrostatic law.`
      },
      {
        type: 'check', id: 'pitot',
        title: 'Read the speed of a plane',
        figure: sketch('Air streams from the left past a rounded probe. One hole faces the wind at the nose and one opens on the side.',
          path('M310 30H142A26 26 0 0 0 142 82H310', soft('iris')) + path('M118 50H172V62H118Z', 'fill:var(--fig-bg);stroke:none') + path('M119 50H172V62H119', edge('iris')) + path('M250 29H262V48H250Z', 'fill:var(--fig-bg);stroke:none') + path('M250 30V48H262V30', edge('iris')) +
          arrow(14, 56, 104, 56) + arrow(14, 14, 196, 14) + arrow(14, 98, 196, 98) + word(204, 62, 'mouth', 'fig-ink', 14) + word(262, 68, 'side hole', 'fig-ink', 14)),
        body: S`Air stops at the mouth of this probe and streams past its side hole. The mouth reads $1000$ Pa more. Air has $\rho = 1.25\ \mathrm{kg/m^3}$.`,
        question: 'How fast is the plane moving through the air?',
        answer: {
          kind: 'number', accept: [40], tolerance: 0.1, unit: 'm/s', verify: () => Math.sqrt(2 * 1000 / 1.25),
          feedback: {
            28.3: S`That drops the factor $\tfrac12$ in $\tfrac12\rho v^2$.`,
            1600: S`That is $v^2$. Take the square root.`,
            800: S`Solve $\tfrac12\rho v^2 = 1000$ for $v$: multiply by $2$, divide by $\rho$, and take the root.`
          }
        },
        reveal: S`At the mouth $v = 0$, so $p_{\text{mouth}} - p_{\text{side}} = \tfrac12\rho v^2$. Then $v = \sqrt{2000/1.25} = 40$ m/s.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find a new speed from two cross-section areas.',
          S`Find a pressure change with $p + \tfrac12\rho v^2 + \rho gh$.`,
          'Refuse Bernoulli across pumps, strong friction, or different flow lines of a whirl.'
        ]
      }
    ]
  });

  register('elasticity-and-tensors', {
    objective: S`Read the force on any cut through a material, and connect stress to strain where a linear law holds.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'principal',
        title: 'Find a cut that does not slide',
        body: S`A loaded square is cut in two. Turn the cut. The point on the circle plots the stress straight across the cut, $\sigma$, against the stress along it, the shear $\tau$.`,
        figure: { widget: 'field.stress-2d', params: { sx: 8, sy: 2, txy: 4, th: 0 }, controls: ['th'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'principal' }, prompt: 'Turn the cut until it carries no shear.' },
        reveal: S`On this cut the material only pulls straight across. That is a principal direction, and a second one lies at a right angle. The point runs around the circle twice as fast as the cut turns.`
      },
      {
        type: 'idea', id: 'traction',
        title: 'Stress depends on the cut',
        body: S`Stress is force per area on a cut. The part straight across is normal stress $\sigma$, and a pull counts positive. The part along the cut is shear $\tau$.`,
        figure: { widget: 'lab.stress-cube', params: { load: 'mixed' }, controls: [], readout: true, caption: S`Drag the normal $\mathbf n$. One load gives different forces on different cuts.` }
      },
      {
        type: 'discover', id: 'free-cut',
        title: 'Find a cut with no force',
        body: S`The block is pulled along one axis. Drag $\mathbf n$, which points straight out of the yellow cut.`,
        figure: { widget: 'lab.stress-cube', params: { load: 'pull' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'free' }, prompt: 'Find a cut that feels no force at all.' },
        reveal: S`A cut that runs along the pull carries nothing. No material needs to pull across it.`
      },
      {
        type: 'predict', id: 'diagonal',
        title: 'Cut a pulled bar aslant',
        body: S`A bar is pulled with $3$ MPa. The cut now lies straight across it. The cut's normal $\mathbf n$ will turn to $45^\circ$ from the pull.`,
        question: 'How large will the shear stress on the cut be?',
        figure: { widget: 'lab.stress-cube', params: { load: 'pull', nx: 1, ny: 0, nz: 0 }, controls: [], readout: true },
        then: { set: { nx: 0.7071, ny: -0.7071, nz: 0 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$1.5$ MPa`, correct: true, feedback: S`The force along the cut is $\cos 45^\circ$ of the pull, spread over an area $\sqrt2$ times larger.` },
            { text: S`$0$, a pull has no shear`, feedback: S`That is true only on the cut straight across the bar. A slanted surface is pulled partly along itself.` },
            { text: S`$2.1$ MPa`, feedback: S`That is $3 \cos 45^\circ$. The slanted cut also has a larger area, which divides by another $\sqrt2$.` }
          ]
        },
        reveal: S`On this cut, normal and shear stress are each half of the pull. No other cut of a pulled bar carries more shear.`
      },
      {
        type: 'check', id: 'stretch',
        figure: sketch('A rod held by a wall on the left and pulled to the right. Dashed lines show it longer and thinner than before.',
          hatch(12, 8, 18, 88) + path('M30 8V96') + path('M30 32H206V72H30Z', soft('teal')) + dashed('M30 37H232V67H30', edge('persimmon')) + arrow(236, 52, 306, 52) + word(270, 38, '7 kN') + word(112, 57, '1.5 m') + span(207, 90, 232, 90, 'persimmon') + word(272, 95, 'grows by ?', 'persimmon', 14), 102),
        title: 'Stretch a rod',
        body: S`A $1.5$ m aluminum rod has $E = 70$ GPa and cross section $2 \times 10^{-4}\ \mathrm{m^2}$. It is pulled with $7$ kN, its sides are free, and it stays linear elastic.`,
        question: 'How much longer does it get, in mm?',
        answer: {
          kind: 'number', accept: [0.75], tolerance: 0.005, unit: 'mm', verify: () => (7000 / 2e-4) / 70e9 * 1.5 * 1000,
          feedback: {
            0.5: S`$0.5 \times 10^{-3}$ is the strain. Multiply it by the length.`,
            35: S`$35$ MPa is the stress. Divide by $E$ to get strain, then multiply by length.`
          }
        },
        reveal: S`$\sigma = F/A = 35$ MPa. $\epsilon = \sigma/E = 5 \times 10^{-4}$. Then $\Delta L = \epsilon L = 0.75$ mm.`
      },
      {
        type: 'define', id: 'strain',
        title: 'Small strain',
        term: 'Infinitesimal strain tensor',
        symbol: S`$\epsilon_{ij} = \tfrac12(\partial_i u_j + \partial_j u_i)$`,
        statement: S`Strain records how the displacement $\mathbf u$ changes from point to point. The symmetric sum removes rigid turning. Strain alone says nothing about stress: a material law connects them.`,
        hypotheses: [S`$\mathbf u$ is differentiable.`, S`Every derivative $\partial_i u_j$ is much smaller than $1$.`]
      },
      {
        type: 'check', id: 'shear-strain',
        title: 'Read a sheared block',
        figure: sketch('A square block whose layers have moved to the right, more the higher they are. The bottom has not moved.',
          path('M118 88H198L222 14H142Z', soft('iris')) + dashed('M118 88V14H198V88', edge('fig-axis')) + arrow(118, 14, 142, 14) + arrow(118, 39, 134, 39) + arrow(118, 64, 126, 64) + path('M96 88V18', edge('fig-axis'), 'stroke-width="2"') + head(96, 10, -Math.PI / 2, 'fig-axis') + word(82, 24, 'y') + word(272, 50, 'drawn much') + word(272, 68, 'too large'), 98),
        body: S`Points move by $u_x = 0.002\,y$ and $u_y = 0$.`,
        question: S`What is $\epsilon_{xy}$?`,
        answer: {
          kind: 'number', accept: [0.001], tolerance: 0.00001, verify: () => (0.002 + 0) / 2,
          feedback: {
            0.002: S`That leaves out the factor $\tfrac12$. The other half of this motion is a rigid turn.`,
            0: S`$\partial_y u_x = 0.002$ is not zero. Layers slide over each other.`
          }
        },
        reveal: S`$\epsilon_{xy} = \tfrac12(\partial_x u_y + \partial_y u_x) = 0.001$.`
      },
      {
        type: 'check', id: 'invariants',
        title: 'Turn the axes, not the body',
        body: S`A symmetric tensor in the plane, such as stress, has three components: $T_{11}$, $T_{22}$, and $T_{12}$. The slider turns the axes $\mathbf e_1$ and $\mathbf e_2$.`,
        question: 'Which stay the same at every angle?',
        figure: { widget: 'field.tensor-rotate', params: { a: 6, b: 2, c: 3 }, controls: ['angle'], readout: false },
        answer: {
          kind: 'multi',
          options: [
            { text: S`$T_{11} + T_{22}$`, correct: true, feedback: S`The trace is the same in every turned frame.` },
            { text: S`$T_{11}T_{22} - T_{12}^2$`, correct: true, feedback: S`This is the determinant, also unchanged by a turn.` },
            { text: S`$T_{11}$`, feedback: S`Move the slider: this single component changes with the axes.` }
          ]
        },
        reveal: S`Invariants describe the physical state. Components describe it in one choice of axes.`
      },
      {
        type: 'counterexample', id: 'confined',
        title: 'Stop the sides moving',
        claim: S`$\sigma = E\epsilon$ holds for any compression along one axis.`,
        body: S`A soft plastic plug fills a smooth rigid tube, so it cannot widen. Its stiffness $\sigma/\epsilon$ is then $E(1-\nu)/((1+\nu)(1-2\nu))$. Take $E = 6$ MPa and $\nu = 0.4$.`,
        question: 'What stiffness does the plug show, in MPa?',
        answer: {
          kind: 'number', accept: [12.9], tolerance: 0.1, unit: 'MPa', verify: () => 6 * (1 - 0.4) / ((1 + 0.4) * (1 - 2 * 0.4)),
          feedback: {
            6: S`$6$ MPa is $E$, the stiffness when the sides are free. Here they are held.`,
            3.6: S`That is $E(1-\nu)$. Divide by $(1+\nu)(1-2\nu) = 0.28$.`
          }
        },
        reveal: S`$6 \times 0.6 / (1.4 \times 0.2) \approx 12.9$ MPa, more than twice $E$.`,
        drops: S`$\sigma = E\epsilon$ needs free sides, so that the only stress is along the axis. As $\nu$ nears $0.5$ the confined plug hardly compresses at all.`
      },
      {
        type: 'limits', id: 'wire',
        title: 'Break under its own weight',
        body: S`A steel wire hangs straight down from a very high support and carries nothing else. It breaks at a stress of $500$ MPa. Take $\rho = 7800\ \mathrm{kg/m^3}$ and $g = 9.8\ \mathrm{m/s^2}$.`,
        question: 'About how long can the wire be, in km?',
        answer: { kind: 'estimate', min: 0, max: 20, step: 0.1, value: 6.5, tolerance: 0.8, unit: 'km', verify: () => 500e6 / (7800 * 9.8) / 1000 },
        hint: S`The top cross section carries the whole weight $\rho A L g$. Write that as a stress.`,
        reveal: S`The stress at the top is $\rho A L g/A = \rho g L$, so $L = 500 \times 10^6/(7800 \times 9.8) \approx 6500$ m. The area cancels: a thicker wire breaks at the same length.`,
        tests: [
          { name: 'Units', result: S`$\mathrm{Pa/(kg\,m^{-3}\cdot m\,s^{-2}) = m}$.` },
          { name: 'Hung in water', result: S`Water carries about $1000/7800$, or $13\%$, of the weight. The wire can be longer.` }
        ]
      },
      {
        type: 'check', id: 'chalk',
        title: 'Break a stick of chalk',
        body: S`Twisting a stick of chalk puts its surface in pure shear, like this patch. The stick runs left to right. Chalk breaks across the largest pull. Turn the cut to find it.`,
        question: 'Which crack do you expect?',
        figure: { widget: 'field.stress-2d', params: { sx: 0, sy: 0, txy: 5, th: 0 }, controls: ['th'], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`A spiral at about $45^\circ$ to the stick`, correct: true, feedback: S`In pure shear the largest tension acts across surfaces turned $45^\circ$ from the sheared ones.` },
            { text: 'A flat break straight across', feedback: S`That face carries the largest shear and no tension. A metal that yields in shear may break so.` },
            { text: 'A split along the stick', feedback: S`That face also carries pure shear and no tension.` }
          ]
        },
        reveal: S`Principal directions say where the largest pull acts, even when the load is described as shear.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find normal and shear stress on a cut, and name the principal directions.',
          S`Compute an extension from $\sigma = E\epsilon$ when the sides are free.`,
          'Separate quantities that depend on the axes from invariants of the tensor.'
        ]
      }
    ]
  });

  register('diffusion-from-kinetics', {
    objective: S`Predict how uneven concentration or temperature evens out, using Fick's law and the diffusion equation.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'ripples',
        title: 'Which unevenness fades first?',
        body: S`A rod carries a broad warm hump with fine ripples on it. Its ends are held cold. Heat spreads by diffusion.`,
        question: 'What disappears first?',
        figure: { widget: 'field.heat-modes', params: { profile: 'waves', clock: 0 }, controls: [], readout: false },
        then: { set: { clock: 0.4 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The fine ripples', correct: true, feedback: S`Neighboring hot and cold spots are close together, so heat moves between them quickly.` },
            { text: 'The broad hump', feedback: S`The hump holds more heat and has farther to send it. It lasts longest.` },
            { text: 'Both at the same rate', feedback: S`That would keep the shape unchanged. The bars show the fine shape losing strength far faster.` }
          ]
        },
        reveal: S`Diffusion erases fine detail first. A concentration of dye behaves the same way, because it obeys the same equation.`
      },
      {
        type: 'discover', id: 'half-two',
        title: 'Time a half-life',
        body: S`A hot block on a cold rod splits into sine waves, called modes. The bars show the strength of each mode.`,
        figure: { widget: 'field.heat-modes', params: { clock: 0.1 }, controls: ['time'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'half-two' }, prompt: 'Stop when mode 2 has lost half of its strength.' },
        reveal: S`Each mode keeps its shape and shrinks by its own exponential factor. Mode $n$ shrinks like $e^{-n^2 t}$ in these units.`
      },
      {
        type: 'discover', id: 'hops',
        title: 'Flow without a push',
        body: S`At each step one ball, picked at random, hops to the other half. No ball knows where the others are.`,
        figure: { widget: 'stat.microstates', params: { count: 40, steps: 0 }, controls: ['steps', 'hop'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'even' }, prompt: 'Let the balls hop until both halves hold 20.' },
        reveal: S`More balls sit on the full side, so more hops start there. That difference is a net flow from full to empty. With equal numbers, hops still happen, but they balance on average.`
      },
      {
        type: 'idea', id: 'fick',
        title: 'Flux runs downhill',
        body: S`Fick's law says $\mathbf J = -D\nabla n$. Particles move on balance from high number density $n$ to low. $D$ has units $\mathrm{m^2/s}$.`,
        figure: { widget: 'field.heat-modes', params: { clock: 0.25 }, controls: ['clock'], readout: false, caption: 'Heat follows the same rule. It leaves the block fastest where the profile is steep.' }
      },
      {
        type: 'check', id: 'flux-number',
        figure: sketch('A tube with many gas particles at the left end and fewer at the right end',
          path('M16 8H304V60H16Z', soft('teal')) + many(80, i => { const chance = k => Math.abs(Math.sin(k) * 9973) % 1; const u = (i + chance(i + 1)) / 80; const v = (i % 4 + chance(2 * i + 5)) / 4; const x = (5 - Math.sqrt(25 - 16 * u)) / 2; return spot((21 + 278 * x).toFixed(1), (13 + 42 * v).toFixed(1), 2.8); }) +
          span(18, 76, 302, 76) + word(160, 96, '0.02 m') + word(46, 98, '5×10²⁴') + word(274, 98, '3×10²⁴'), 104),
        title: 'Measure a flux',
        body: S`Gas density falls steadily from $5 \times 10^{24}$ to $3 \times 10^{24}\ \mathrm{m^{-3}}$ over $0.02$ m along $x$. Take $D = 2 \times 10^{-5}\ \mathrm{m^2/s}$.`,
        question: S`What is $J_x$, in units of $10^{21}\ \mathrm{m^{-2}s^{-1}}$?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0.01, verify: () => -2e-5 * (3e24 - 5e24) / 0.02 / 1e21,
          feedback: {
            '-2': S`Density falls along $x$, so the gradient is negative and the flux is positive.`,
            '0.04': S`That is $D \times \Delta n$. Divide by the distance $0.02$ m.`
          }
        },
        hint: 'Find the gradient first.',
        reveal: S`$\partial_x n = -10^{26}\ \mathrm{m^{-4}}$, so $J_x = +2 \times 10^{21}\ \mathrm{m^{-2}s^{-1}}$.`
      },
      {
        type: 'check', id: 'size-of-d',
        title: 'Guess D from collisions',
        body: S`In a gas, $D$ is about $\tfrac13\ell\bar v$: mean free path times mean speed, over $3$. In air, $\ell \approx 70$ nm and $\bar v \approx 470$ m/s.`,
        question: S`What is $D$, in units of $10^{-5}\ \mathrm{m^2/s}$? One decimal.`,
        answer: {
          kind: 'number', accept: [1.1], tolerance: 0.04, verify: () => 70e-9 * 470 / 3 / 1e-5,
          feedback: {
            3.3: S`That is $\ell\bar v$. Divide by $3$: only part of the motion is along any one axis.`,
            0.11: S`Check the powers of ten: $70$ nm is $7 \times 10^{-8}$ m.`
          }
        },
        reveal: S`$7 \times 10^{-8} \times 470 / 3 \approx 1.1 \times 10^{-5}\ \mathrm{m^2/s}$. Measured values are near $2 \times 10^{-5}$, so this simple picture gives the right size.`
      },
      {
        type: 'derive', id: 'equation',
        title: 'Two laws make one equation',
        body: S`One dimension, constant $D$, no sources, no bulk flow.`,
        steps: [
          { tex: S`\partial_t n + \partial_x J = 0`, why: S`Particles are conserved.` },
          { tex: S`J = -D\,\partial_x n`, why: S`Fick's law, an approximation for slow variation.` },
          { ask: 'Substitute. What equation does $n$ obey?', tex: S`\partial_t n = D\,\partial_x^2 n`, why: S`$D$ is constant, so it passes through the derivative.` },
          { tex: S`n = n_0 + A\cos(kx)\,e^{-Dk^2 t}`, why: S`Each cosine reproduces itself after two space derivatives, with factor $-k^2$. Take $n_0 \ge |A|$ so that $n$ stays positive.` }
        ]
      },
      {
        type: 'define', id: 'diffusion',
        title: 'The diffusion equation',
        term: 'Diffusion equation',
        symbol: S`$\partial_t n = D\,\nabla^2 n$`,
        statement: S`The density rises where it lies below its surroundings and falls where it lies above them, at a rate set by $D$. Boundary and starting conditions then pick one solution.`,
        hypotheses: [S`$D$ is constant in space and time.`, S`There are no sources or bulk flow.`, S`$n$ changes little over one mean free path and one collision time.`]
      },
      {
        type: 'check', id: 'wavelength',
        figure: sketch('Two ripples on rods of equal length. Mode 1 is one broad hump. Mode 3 has a hump, a dip, and a hump.',
          path('M16 46Q82 -28 148 46Z', soft('persimmon')) + path('M172 46Q194 -14 216 46T260 46T304 46Z', soft('cobalt')) + path('M12 46H152M168 46H308', edge('fig-axis'), 'stroke-width="2"') + word(82, 92, 'mode 1: 90 s') + word(238, 92, 'mode 3: ?'), 97),
        title: 'Time a finer ripple',
        body: S`On a rod, mode $n$ decays at rate $Dk^2$, with $k$ proportional to $n$. Mode 1 needs $90$ s to halve.`,
        question: 'How long does mode 3 need to halve?',
        answer: {
          kind: 'number', accept: [10], tolerance: 0, unit: 's', verify: () => 90 / 3 ** 2,
          feedback: {
            30: S`$k$ is three times larger, and the rate contains $k$ squared.`,
            810: S`A finer ripple decays faster, so its time is shorter. Divide by $9$.`
          }
        },
        reveal: S`The rate is $3^2 = 9$ times larger, so the time is $90/9 = 10$ s.`
      },
      {
        type: 'discover', id: 'insulated',
        title: 'Keep the heat',
        body: S`With cold ends this rod loses heat until nothing is left. Choose what happens at the ends, then run time forward.`,
        figure: { widget: 'field.heat-modes', params: { ends: 'zero', clock: 0.1 }, controls: ['ends', 'time'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'even' }, prompt: 'Bring the rod to one temperature with all its heat still inside.' },
        reveal: S`Every ripple dies, and the average stays. Zero flux at the ends means the total heat cannot change.`
      },
      {
        type: 'counterexample', id: 'varying-d',
        title: 'Let D vary',
        claim: S`Fick's law and conservation always give $\partial_t n = D\,\partial_x^2 n$.`,
        body: S`In SI units, take $n = 10 - 4x$ on $0 \le x \le 2$, with a position-dependent $D = 2 + 3x$. No sources.`,
        question: S`What is $\partial_t n$?`,
        answer: {
          kind: 'number', accept: [-12], tolerance: 0, unit: 'm⁻³ s⁻¹', verify: () => -(4 * (2 + 3 * 1) - 4 * (2 + 3 * 0)),
          feedback: {
            0: S`$D\,\partial_x^2 n$ is zero, but the flux $J = 4D$ grows with $x$, so particles drain away.`,
            12: S`The flux increases along $x$. More leaves each slice than enters.`
          }
        },
        hint: S`Compute $J = -D\,\partial_x n$, then $-\partial_x J$.`,
        reveal: S`$J = 4(2 + 3x)$, so $\partial_t n = -\partial_x J = -12$.`,
        drops: S`The formula needs constant $D$. In general $\partial_t n = \partial_x(D\,\partial_x n)$.`
      },
      {
        type: 'limits', id: 'slow',
        title: 'Wait for sugar without stirring',
        body: S`Diffusion over a distance $L$ takes roughly $L^2/D$. For sugar in water, $D = 5 \times 10^{-10}\ \mathrm{m^2/s}$.`,
        question: S`About how many days for $L = 5$ cm?`,
        answer: { kind: 'estimate', min: 0, max: 200, step: 1, value: 58, tolerance: 12, unit: 'days', verify: () => 0.05 ** 2 / 5e-10 / 86400 },
        reveal: S`$L^2/D = 5 \times 10^6$ s, about $58$ days. Stirring is faster because the liquid itself carries the sugar.`,
        tests: [
          { name: 'Units', result: S`$\mathrm{m^2 / (m^2 s^{-1}) = s}$.` },
          { name: 'Twice as far', result: 'The time grows four times.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Find a flux from a gradient, with its sign, using $\mathbf J = -D\nabla n$.`,
          S`Say why a ripple with wave number $k$ decays at rate $Dk^2$.`,
          S`Estimate a diffusion time as $L^2/D$, and state when the equation holds.`
        ]
      }
    ]
  });

  register('viscosity-and-reynolds', {
    objective: S`Compute viscous shear stress, and use the Reynolds number to decide which effects matter at a given scale.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'sliding',
        title: 'Let layers slide',
        body: S`A small patch and a paddle wheel sit in a flow. Try the flows and watch what each does to the patch.`,
        figure: { widget: 'multi.field-flow', params: { field: 'rotation', px: 0, py: 0 }, controls: ['field', 'clock'], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'field', is: 'shear' }, solution: { field: 'shear' }, prompt: 'Find the flow in which straight layers slide past each other.' },
        reveal: S`Every particle moves straight, yet the patch leans and the wheel turns, because each layer outruns the one under it. In a real fluid such sliding meets friction. That friction is viscosity.`
      },
      {
        type: 'idea', id: 'newton',
        title: 'Friction between layers',
        body: S`For a Newtonian fluid in simple shear, $\mathord{\tau = \eta\,\frac{du}{dy}}$: stress equals viscosity times how fast the speed changes across the layers.`,
        figure: sketch('Arrows show layers of fluid. The layer at the floor is at rest and each higher layer moves faster. A step marks the gain in speed du over the height dy.',
          path('M40 104L216 16H40Z', 'fill:var(--cobalt-soft);stroke:none') + path('M40 104L216 16', edge('cobalt')) + hatch(20, 104, 280, 12) + path('M20 104H300') + [82, 60, 38, 16].map(y => arrow(40, y, 40 + 2 * (104 - y), y)).join('') +
          path('M128 60H172V38', edge('persimmon'), 'stroke-width="3"') + word(154, 78, 'du', 'persimmon') + word(188, 54, 'dy', 'persimmon') + word(262, 34, 'fast layer', 'fig-ink', 14) + word(256, 94, 'floor: at rest', 'fig-ink', 14), 120, S`Speed $u$ grows steadily with height $y$, so $du/dy$ is the same everywhere.`)
      },
      {
        type: 'check', id: 'oil-film',
        figure: sketch('A plate slides to the right on a film of oil 1 millimeter thick above a fixed floor',
          path('M16 40H304V88H16Z', 'fill:var(--marigold-soft);stroke:none') + path('M52 20H224V40H52Z', soft('iris')) + hatch(16, 88, 288, 12) + path('M16 88H304') + arrow(230, 30, 300, 30) + word(264, 18, '0.5 m/s') + arrow(72, 50, 126, 50) + arrow(72, 64, 108, 64) + arrow(72, 78, 92, 78) + span(176, 42, 176, 86) + word(222, 69, '1 mm oil'), 104),
        title: 'Drag a plate over oil',
        body: S`A flat plate slides at $0.5$ m/s on a $1$ mm film of oil with $\eta = 0.2$ Pa·s. The speed changes steadily across the film.`,
        question: 'What shear stress does the oil exert?',
        answer: {
          kind: 'number', accept: [100], tolerance: 0, unit: 'Pa', verify: () => 0.2 * 0.5 / 0.001,
          feedback: {
            0.1: S`That is $\eta U$. Divide by the gap, written as $0.001$ m.`,
            0.0001: S`That multiplies by the gap. A thinner film gives a steeper gradient and more stress.`,
            500: S`$500\ \mathrm{s^{-1}}$ is the gradient. Multiply by $\eta$.`
          }
        },
        reveal: S`$du/dy = 0.5/0.001 = 500\ \mathrm{s^{-1}}$, and $\tau = 0.2 \times 500 = 100$ Pa.`
      },
      {
        type: 'derive', id: 'ratio',
        title: 'Weigh inertia against viscosity',
        body: S`A flow has a typical speed $U$ and a length $L$ over which velocity changes.`,
        steps: [
          { tex: S`\rho (\mathbf v\cdot\nabla)\mathbf v \sim \rho U^2 / L`, why: S`Inertia per volume: density times acceleration. This is an order-of-size estimate.` },
          { tex: S`\eta \nabla^2 \mathbf v \sim \eta U / L^2`, why: S`Viscous force per volume has two space derivatives.` },
          { ask: 'Divide the first by the second.', tex: S`\frac{\rho U^2/L}{\eta U/L^2} = \frac{\rho U L}{\eta}`, why: S`One power of $U$ and one of $L$ cancel.` }
        ]
      },
      {
        type: 'define', id: 'reynolds',
        title: 'The Reynolds number',
        term: 'Reynolds number',
        symbol: S`$\mathrm{Re} = \rho U L/\eta$`,
        statement: S`A dimensionless estimate of inertial effects compared with viscous effects. Small values mean viscosity dominates. The value at which turbulence starts depends on the geometry.`,
        hypotheses: [S`$U$ and $L$ are chosen to represent the flow, and the choice is stated.`, S`The fluid is Newtonian with constant $\rho$ and $\eta$.`]
      },
      {
        type: 'check', id: 'bacterium',
        figure: sketch('A ruler of Reynolds numbers in powers of ten, from ten to the minus six up to ten to the ten. A small fish sits near ten to the four, a swimmer near ten to the six, and a ship near ten to the nine.',
          path('M20 30H125V54H20Z', 'fill:var(--teal);opacity:.3;stroke:none') + path('M125 30H300V54H125Z', 'fill:var(--cobalt);opacity:.3;stroke:none') + path('M20 30H300V54H20Z') + path('M125 24V60') + word(72, 18, 'viscosity leads', 'fig-ink', 14) + word(216, 18, 'inertia leads', 'fig-ink', 14) +
          word(28, 74, '10⁻⁶', 'fig-ink', 14) + word(125, 76, '1', 'fig-ink', 14) + [[195, 188, 'fish'], [238.6, 237, 'swimmer'], [287.8, 292, 'ship']].map(([x, t, name]) => path(`M${x} 42L${t} 84`, edge('persimmon'), 'stroke-width="2"') + spot(x, 42, 5.5, solid('persimmon')) + word(t, 99, name, 'fig-ink', 14)).join(''), 106),
        title: 'Swim as a bacterium',
        body: S`A bacterium $2\ \mathrm{\mu m}$ long swims at $30\ \mathrm{\mu m/s}$ in water. Take $\rho = 1000\ \mathrm{kg/m^3}$ and $\eta = 10^{-3}$ Pa·s.`,
        question: S`What is its Reynolds number, its place on the ruler?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$6 \times 10^{-5}$`, correct: true, feedback: S`Both lengths convert with $10^{-6}$, and viscosity wins by a wide margin.` },
            { text: S`$6 \times 10^{7}$`, feedback: S`That leaves both micrometers unconverted.` },
            { text: S`$60$`, feedback: S`That converts one micrometer factor and not the other.` },
            { text: S`$6 \times 10^{-11}$`, feedback: S`That is $UL$ alone, in $\mathrm{m^2/s}$. Multiply by $\rho/\eta = 10^6\ \mathrm{s/m^2}$.` }
          ]
        },
        reveal: S`$\mathrm{Re} = 1000 \times 30 \times 10^{-6} \times 2 \times 10^{-6} / 10^{-3} = 6 \times 10^{-5}$. If the bacterium stops pushing, it stops almost at once.`
      },
      {
        type: 'discover', id: 'model',
        title: 'Shrink the experiment',
        body: S`In one fluid, fixed Re means fixed $UL$. Here width is the length $L$ in m, height is the speed $U$ in m/s, and area is $UL$. The full size has $L = 6$ m.`,
        figure: { widget: 'lines.inverse-variation', params: { area: 12, x: 6 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'x', near: 1.5, tolerance: 0.1 }, solution: { x: 1.5 }, prompt: 'Make the model a quarter as long, keeping Re fixed.' },
        reveal: S`The speed rises from $2$ to $8$ m/s. A quarter-size model needs four times the speed in the same fluid.`
      },
      {
        type: 'counterexample', id: 'paste',
        figure: sketch('Stress against shear rate. The dashed line of a Newtonian fluid starts at zero. The line of the paste is parallel and starts at 50 pascals.',
          path('M44 98V12M44 98H298', edge('fig-axis')) + head(44, 5, -Math.PI / 2, 'fig-axis') + head(306, 98, 0, 'fig-axis') + dashed('M44 98L286 27.6', edge('cobalt')) + path('M44 82L286 11.6', edge('persimmon'), 'stroke-width="3.5"') + spot(154, 50, 5.5, solid('persimmon')) + spot(264, 18, 5.5, solid('persimmon')) +
          path('M154 94V102M264 94V102') + word(26, 87, '50') + word(74, 17, 'τ, Pa', 'fig-ink', 14) + word(112, 48, 'paste', 'persimmon', 14) + word(236, 66, 'Newtonian', 'cobalt', 14) + word(154, 116, '500', 'fig-ink', 14) + word(264, 116, '1000', 'fig-ink', 14) + word(84, 116, 'rate, 1/s', 'fig-ink', 14), 122),
        title: 'Squeeze a paste',
        claim: S`Doubling the shear rate doubles the shear stress.`,
        body: S`A paste flows with $\tau = \tau_0 + \eta\, du/dy$, where $\tau_0 = 50$ Pa and $\eta = 0.2$ Pa·s. The rate rises from $500$ to $1000\ \mathrm{s^{-1}}$.`,
        question: 'By what factor does the stress grow? Two decimals.',
        answer: {
          kind: 'number', accept: [1.67], tolerance: 0.006, verify: () => (50 + 0.2 * 1000) / (50 + 0.2 * 500),
          feedback: {
            2: S`Only the second term doubles. The yield stress $\tau_0$ stays the same.`,
            250: S`That is the new stress in pascals. Divide it by the old stress.`
          }
        },
        reveal: S`The stress goes from $150$ to $250$ Pa, a factor of $1.67$.`,
        drops: S`The claim needs a Newtonian fluid. Pastes, many paints, and blood in narrow vessels follow other laws.`
      },
      {
        type: 'limits', id: 'numbers',
        title: 'Spot the pure numbers',
        body: S`Write $\nu = \eta/\rho$, the kinematic viscosity, in $\mathrm{m^2/s}$.`,
        question: 'Which expressions have no units?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$UL/\nu$`, correct: true, feedback: S`This is Re again.` },
            { text: S`$\tau/(\rho U^2)$`, correct: true, feedback: S`Both are in pascals.` },
            { text: S`$\eta U/L$`, feedback: S`This is a stress, in pascals.` },
            { text: S`$L^2/\nu$`, feedback: S`This is a time, the time for momentum to diffuse across $L$.` }
          ]
        },
        reveal: S`Only pure numbers can be compared across experiments of different size.`,
        tests: [
          { name: 'Matching Re', result: S`Equal Re gives the same flow only if the shapes and boundary conditions also match.` },
          { name: 'Other numbers', result: 'Near the speed of sound, or with a free water surface, more ratios must match.' }
        ]
      },
      {
        type: 'check', id: 'plan',
        title: 'Plan a model test',
        question: 'Put the steps of a water-tank test in order.',
        answer: {
          kind: 'order',
          items: [
            'Name the length and speed that describe the real object.',
            'Compute the real Reynolds number.',
            'Choose a model of the same shape and a test fluid.',
            'Solve for the speed that gives the same Reynolds number.',
            'Check that other effects, such as compression, stay small.'
          ],
          feedback: {
            0: 'Every Reynolds number needs its length and speed stated first.',
            1: 'The real value is the target to match.',
            2: 'The model size and fluid must be fixed before the speed follows.',
            3: 'With size and fluid known, the speed is the unknown.'
          }
        },
        reveal: S`Matching shape and Re lets a small experiment stand for a large flow, within its conditions.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Compute a shear stress as $\eta\, du/dy$ for a Newtonian fluid.`,
          S`Form $\rho UL/\eta$ and say what its size suggests.`,
          'Scale a model test, and name what else must match.'
        ]
      }
    ]
  });

  register('elastic-waves', {
    objective: S`Find the two wave speeds of an isotropic elastic solid, and see how boundaries pick out the allowed frequencies.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'silent',
        title: 'Silence one tone',
        body: S`A stretched string is plucked. Its motion is a sum of modes. Drag the plucking point and watch its first six modes.`,
        figure: { widget: 'field.string-modes', params: { p: 0.25 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'silence-two' }, prompt: 'Pluck where mode 2 stays silent.' },
        reveal: S`Mode 2 has a still point at the middle. A pluck there cannot excite it. An elastic solid also moves as a sum of modes.`
      },
      {
        type: 'idea', id: 'two-kinds',
        title: 'Two ways to shake a solid',
        body: S`A longitudinal wave moves material along the travel direction. A transverse wave moves it across. A solid resists both squeezing and shearing.`,
        figure: sketch('Two strips of material. In the upper strip columns of points crowd together and spread apart along the travel direction. In the lower strip columns are shifted up and down.',
          many(29, i => { const x = 14 + 8 * i; const s = Math.sin(2 * Math.PI * x / 88); return [0, 1, 2].map(k => spot((x + 7 * s).toFixed(1), 14 + 11 * k, 2.8) + spot(x, (90 + 11 * k - 9 * s).toFixed(1), 2.8, solid('persimmon'))).join(''); }) +
          arrow(14, 58, 200, 58, 'fig-axis') + word(276, 63, 'travel') + span(252, 40, 300, 40, 'cobalt') + word(276, 24, 'along', 'cobalt') + word(272, 106, 'across', 'persimmon') + span(306, 84, 306, 118, 'persimmon'), 124)
      },
      {
        type: 'derive', id: 'speeds',
        title: 'Two speeds from one equation',
        body: S`Start from $\rho\,\partial_t^2\mathbf u = (\lambda+\mu)\nabla(\nabla\cdot\mathbf u) + \mu\nabla^2\mathbf u$, with constants $\lambda$ and $\mu$.`,
        steps: [
          { tex: S`\mathbf u = \mathbf a \cos(\mathbf k\cdot\mathbf x - \omega t)`, why: S`Try a plane wave. The equation is linear, so waves can be added.` },
          { tex: S`\rho\omega^2 \mathbf a = (\lambda+\mu)\,\mathbf k(\mathbf k\cdot\mathbf a) + \mu k^2 \mathbf a`, why: S`Each derivative of the cosine brings down $\mathbf k$ or $\omega$. Cancel $-\cos$.` },
          { ask: S`What if $\mathbf a$ is along $\mathbf k$?`, tex: S`\omega^2 = \frac{\lambda + 2\mu}{\rho}\,k^2`, why: S`Then $\mathbf k(\mathbf k\cdot\mathbf a) = k^2\mathbf a$.` },
          { ask: S`What if $\mathbf a$ is at a right angle to $\mathbf k$?`, tex: S`\omega^2 = \frac{\mu}{\rho}\,k^2`, why: S`Then $\mathbf k\cdot\mathbf a = 0$, and only shear resists.` }
        ]
      },
      {
        type: 'define', id: 'speed-law',
        title: 'Bulk wave speeds',
        term: 'Longitudinal and transverse speeds',
        symbol: S`$c_L = \sqrt{\dfrac{\lambda+2\mu}{\rho}}\quad$ $c_T = \sqrt{\dfrac{\mu}{\rho}}$`,
        statement: S`Plane waves in a solid travel at $c_L$ when the motion is along $\mathbf k$ and at $c_T$ when it is across.`,
        hypotheses: [S`The solid is uniform and isotropic (the same in every direction).`, S`Strains are small and elastic, with no damping.`, S`There are no body forces.`, S`The medium is so large that surfaces can be ignored.`]
      },
      {
        type: 'check', id: 'steel',
        title: 'Time a pulse in steel',
        body: S`For a steel take $\lambda = 115$ GPa, $\mu = 77$ GPa, and $\rho = 7850\ \mathrm{kg/m^3}$.`,
        question: S`What is $c_L$, to the nearest 100 m/s?`,
        answer: {
          kind: 'number', accept: [5900], tolerance: 100, unit: 'm/s', verify: () => Math.sqrt((115e9 + 2 * 77e9) / 7850),
          feedback: {
            3100: S`That is $c_T = \sqrt{\mu/\rho}$. Longitudinal motion also compresses the material.`,
            4900: S`That uses $\lambda + \mu$. The longitudinal modulus is $\lambda + 2\mu$.`
          }
        },
        reveal: S`$c_L = \sqrt{269 \times 10^9 / 7850} \approx 5850$ m/s, so about $5900$ m/s.`
      },
      {
        type: 'check', id: 'ratio',
        title: 'Which wave wins the race?',
        body: S`In many rocks $\lambda$ and $\mu$ are nearly equal. Set $\lambda = \mu$.`,
        question: S`How many times faster is $c_L$ than $c_T$? Two decimals.`,
        answer: {
          kind: 'number', accept: [1.73], tolerance: 0.006, verify: () => Math.sqrt((1 + 2) / 1),
          feedback: {
            3: S`$3$ is the ratio of the moduli. Speed goes as the square root.`,
            1.41: S`That uses $\lambda + \mu$. The longitudinal modulus is $\lambda + 2\mu$.`
          }
        },
        reveal: S`$c_L/c_T = \sqrt{(\lambda + 2\mu)/\mu} = \sqrt3 \approx 1.73$. The density cancels, so this holds for light and heavy rock alike.`
      },
      {
        type: 'check', id: 'quake',
        figure: sketch('Distance against travel time. Two straight lines start at the quake. The faster wave reaches 600 kilometers first. The time gap to the slower wave is marked with a question mark.',
          path('M44 100V12M44 100H292', edge('fig-axis')) + head(44, 5, -Math.PI / 2, 'fig-axis') + head(300, 100, 0, 'fig-axis') + path('M44 100L250 51', edge('cobalt'), 'stroke-width="3.5"') + path('M44 100L250 16', edge('persimmon'), 'stroke-width="3.5"') + dashed('M250 100V54', edge('fig-axis')) + span(250, 48, 250, 19, 'fig-ink') + word(268, 40, '?', 'fig-ink', 20) +
          word(70, 18, 'time', 'fig-ink', 14) + word(112, 48, 'transverse', 'persimmon', 14) + word(196, 88, 'longitudinal', 'cobalt', 14) + word(250, 117, '600 km', 'fig-ink', 14) + word(60, 117, 'quake', 'fig-ink', 14), 122),
        title: 'Locate an earthquake',
        body: S`A station is $600$ km from a quake. Take uniform rock with $c_L = 6$ km/s and $c_T = 3.5$ km/s, and straight paths.`,
        question: 'How many seconds after the first wave does the second arrive?',
        answer: { kind: 'estimate', min: 0, max: 200, step: 1, value: 71, tolerance: 6, unit: 's', verify: () => 600 / 3.5 - 600 / 6 },
        reveal: S`The longitudinal wave takes $100$ s and the transverse wave about $171$ s. The gap, $71$ s, grows with distance, so it measures distance.`
      },
      {
        type: 'discover', id: 'standing',
        title: 'Turn one wave around',
        body: S`Reflection at a wall sends a wave back. Set the second wave's direction and let time run.`,
        figure: { widget: 'field.superposition', params: { way: 1 }, controls: ['way', 't'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'standing' }, prompt: 'Make a sum that stays in place.' },
        reveal: S`Opposite waves of one wavelength give a fixed pattern with still points. Boundaries allow only the patterns that fit them.`
      },
      {
        type: 'check', id: 'slab',
        figure: sketch('A steel layer 2 meters thick between two clamped faces. Arrows inside show up and down shear motion.',
          path('M50 10H270V80H50Z', 'fill:var(--teal-soft);stroke:none') + hatch(30, 6, 20, 78) + hatch(270, 6, 20, 78) + path('M50 6V84M270 6V84', '', 'stroke-width="4"') + [105, 160, 215].map(x => span(x, 22, x, 68, 'persimmon')).join('') + span(54, 97, 128, 97) + span(192, 97, 266, 97) + word(160, 102, '2 m'), 108),
        title: 'Fit waves in a slab',
        body: S`A steel layer $2$ m thick is clamped on both faces, so they cannot move. Shear waves with $c_T = 3100$ m/s cross it straight from face to face.`,
        question: 'What is the lowest frequency of a standing shear wave in the layer, in Hz?',
        answer: {
          kind: 'number', accept: [775], tolerance: 1, unit: 'Hz', verify: () => 3100 / (2 * 2),
          feedback: {
            1550: S`That fits a whole wavelength into the layer. The lowest pattern fits half a wavelength.`,
            3100: S`Divide the speed by the wavelength, $4$ m.`
          }
        },
        reveal: S`Half a wavelength spans $2$ m, so the wavelength is $4$ m and $f = 3100/4 = 775$ Hz.`
      },
      {
        type: 'counterexample', id: 'wood',
        figure: sketch('Two rods cut from one board. In one the grain lines run along the rod. In the other they run across it.',
          path('M14 16H150V56H14Z', soft('marigold')) + path('M20 26H144M20 36H144M20 46H144', edge('marigold-edge'), 'stroke-width="2"') + path('M170 16H306V56H170Z', soft('marigold')) + path(many(12, i => `M${182 + 10 * i} 21V51`), edge('marigold-edge'), 'stroke-width="2"') + word(82, 80, 'along the grain') + word(238, 80, 'across the grain'), 90),
        title: 'Cut wood two ways',
        claim: S`One material has one longitudinal wave speed.`,
        body: S`A thin rod carries stretching waves at $\sqrt{E/\rho}$. Take wood with $E = 12$ GPa along the grain and $0.75$ GPa across it, $\rho = 600\ \mathrm{kg/m^3}$.`,
        question: 'How many times faster is the rod cut along the grain?',
        answer: {
          kind: 'number', accept: [4], tolerance: 0, verify: () => Math.sqrt(12e9 / 600) / Math.sqrt(0.75e9 / 600),
          feedback: {
            16: S`$16$ is the ratio of the moduli. Speed goes as the square root.`
          }
        },
        reveal: S`The speeds are about $4500$ and $1100$ m/s, a factor of $4$.`,
        drops: S`Wood is not isotropic. A single pair $\lambda, \mu$ cannot describe it, and speeds depend on direction.`
      },
      {
        type: 'limits', id: 'fluid',
        title: 'Let the solid lose its shear',
        body: S`Let $\mu \to 0$, with $\lambda$ and $\rho$ fixed.`,
        question: 'Which statement follows?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Transverse waves stop; longitudinal waves remain', correct: true, feedback: S`$c_T \to 0$ while $c_L^2 \to \lambda/\rho$, the form of a sound speed in a fluid.` },
            { text: 'All waves stop', feedback: S`$\lambda$ still resists compression.` },
            { text: 'Both speeds stay the same', feedback: S`Both formulas contain $\mu$.` }
          ]
        },
        reveal: S`An ideal fluid carries sound but no shear wave. Transverse quake waves do not cross Earth's outer core, and that shows it is liquid.`,
        tests: [
          { name: 'Units', result: S`$\mathrm{Pa/(kg\,m^{-3}) = m^2/s^2}$.` },
          { name: 'Order', result: S`For positive $\lambda$ and $\mu$, $c_L > \sqrt2\, c_T$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Compute $c_L$ and $c_T$, and say which motion each describes.`,
          'Use two arrival times to find a distance.',
          'Fit half wavelengths between clamped faces to find allowed frequencies.'
        ]
      }
    ]
  });

  register('kinetic-relaxation', {
    objective: S`Describe a gas by a distribution, and use the relaxation-time model while keeping track of what collisions conserve.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'forget',
        title: 'Let the discs forget',
        body: S`All discs start at one speed. Let them collide. The curve named "Excess of H" measures how far the speeds are from equilibrium.`,
        figure: { widget: 'stat.gas-relax', params: { start: 'one' }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'relax' }, prompt: 'Run until the excess of H is below 0.15.' },
        reveal: S`Collisions share out the speeds, yet the mean square speed, and so the energy, never changes. Relaxation loses memory while conserving some totals.`
      },
      {
        type: 'predict', id: 'patch',
        title: 'Before any collision',
        body: S`Each dot is a frictionless pendulum: angle across, momentum up. The patch of dots will swing for 3 seconds.`,
        question: 'What happens to the area of the patch?',
        figure: { widget: 'mech.phase-flow', params: { drag: 0 }, controls: [], readout: false },
        then: { set: { t: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays the same', correct: true, feedback: S`The patch bends and stretches in one direction, and thins in the other.` },
            { text: 'It grows as the patch stretches', feedback: S`It gets longer and also thinner. The two effects balance.` },
            { text: 'It shrinks toward the lowest point', feedback: S`That needs friction. These pendulums have none.` }
          ]
        },
        reveal: S`Without collisions or friction, the density of particles stays constant along each path in position and velocity.`
      },
      {
        type: 'idea', id: 'kinetic',
        title: 'The kinetic equation',
        body: S`$f(\mathbf x,\mathbf v,t)$ counts particles per volume of position and velocity. For a force that does not depend on velocity, $\partial_t f + \mathbf v\cdot\nabla_x f + (\mathbf F/m)\cdot\nabla_v f = C[f]$. Along a path, only collisions $C[f]$ change $f$.`,
        figure: { widget: 'mech.phase-flow', params: { drag: 0, t: 3 }, controls: [], readout: false, caption: 'The same patch after 3 s.' }
      },
      {
        type: 'define', id: 'relax-model',
        title: 'The relaxation-time model',
        term: 'Relaxation-time approximation',
        symbol: S`$\partial_t f = -(f - f_{\mathrm{eq}})/\tau$`,
        statement: S`Collisions push $f$ toward a target $f_{\mathrm{eq}}$ at a rate proportional to the distance left, with time constant $\tau$.`,
        hypotheses: [S`The gas is uniform and no force acts.`, S`$\tau > 0$ is a constant.`, S`$f_{\mathrm{eq}}$ does not change in time.`, S`If collisions conserve number, momentum, and energy, the target must hold the same totals as the gas.`]
      },
      {
        type: 'discover', id: 'rest',
        title: 'Start at the target',
        body: S`Here time is in units of $\tau$, the target is $1$, and the curve obeys $y' = 1 - y$. Drag the starting point.`,
        figure: { widget: 'calculus.slope-field', params: { fn: 'cooling', showEuler: false, restLines: 'hidden', y0: 0.3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'rest' }, prompt: 'Find a start from which the value never changes.' },
        reveal: S`At $y = 1$ the gain and loss balance. Every other start moves toward this value, quickly at first and then more slowly.`
      },
      {
        type: 'check', id: 'three-tau',
        title: 'Wait three time constants',
        body: S`The distance from the target falls as $e^{-t/\tau}$.`,
        question: 'What percent of the starting distance remains after three time constants?',
        answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 5, tolerance: 1.5, unit: '%', verify: () => 100 * Math.exp(-3) },
        reveal: S`$e^{-3} \approx 0.050$. Each interval of $\tau$ keeps the same fraction, about $37\%$.`
      },
      {
        type: 'derive', id: 'solve',
        title: 'Solve the model',
        body: S`Write $g = f - f_{\mathrm{eq}}$ for the distance from the target.`,
        steps: [
          { tex: S`\partial_t g = \partial_t f`, why: S`The target is constant in time.` },
          { tex: S`\partial_t g = -g/\tau`, why: S`This is the model.` },
          { ask: 'Which function changes at a rate proportional to itself?', tex: S`g(t) = g(0)\,e^{-t/\tau}`, why: S`Differentiating gives back $-g/\tau$, and it starts at $g(0)$.` },
          { tex: S`f(t) = f_{\mathrm{eq}} + [f(0) - f_{\mathrm{eq}}]\,e^{-t/\tau}`, why: S`Add the target back.` }
        ]
      },
      {
        type: 'counterexample', id: 'wrong-target',
        figure: sketch('A box with 10 particles, the gas, and a box of the same size with 15 particles, the chosen target',
          path('M14 10H134V80H14Z', soft('cobalt')) + path('M186 10H306V80H186Z', soft('persimmon')) + arrow(142, 45, 178, 45, 'fig-axis') +
          many(10, i => spot(27 + 23.5 * (i % 5) + 5 * Math.sin(7 * i), 28 + 34 * Math.floor(i / 5) + 5 * Math.cos(5 * i), 5)) + many(15, i => spot(199 + 23.5 * (i % 5) + 5 * Math.sin(4 * i), 22 + 23 * Math.floor(i / 5) + 4 * Math.cos(3 * i), 5, solid('persimmon'))) +
          word(74, 100, 'gas: n = 2') + word(246, 100, 'target: n = 3'), 106),
        title: 'Aim at the wrong target',
        claim: S`Relaxation toward a Maxwellian (the equilibrium velocity spread) conserves particle number.`,
        body: S`The density starts at $n = 2$ and the chosen target holds $n = 3$, in units of $10^{24}\ \mathrm{m^{-3}}$.`,
        question: S`What is $n$ after one $\tau$? Two decimals.`,
        answer: {
          kind: 'number', accept: [2.63], tolerance: 0.006, verify: () => 3 + (2 - 3) * Math.exp(-1),
          feedback: {
            2: S`Integrating the model gives $dn/dt = -(n - 3)/\tau$, so $n$ moves.`,
            3: S`After one time constant about $37\%$ of the gap remains.`,
            0.37: S`That is the remaining gap. Subtract it from $3$.`
          }
        },
        reveal: S`$n = 3 - e^{-1} \approx 2.63$. Particles appear from nowhere.`,
        drops: S`The target must carry the same number as the gas. Momentum and energy need their own matching conditions.`
      },
      {
        type: 'limits', id: 'conserved',
        title: 'What may collisions change?',
        body: 'Consider elastic collisions between pairs of identical particles, away from any wall.',
        question: 'Which totals do they leave unchanged?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Number of particles', correct: true, feedback: S`Two go in and two come out.` },
            { text: 'Total momentum', correct: true, feedback: S`Each collision conserves it. A wall would not: it pushes back.` },
            { text: 'Total kinetic energy', correct: true, feedback: S`That is what elastic means.` },
            { text: 'Each particle speed', feedback: S`Speeds are exchanged and reshaped. Only totals are fixed.` }
          ]
        },
        reveal: S`So $\int C[f]\,\phi\, d^3v = 0$ for $\phi = 1$, $\mathbf v$, and $v^2$.`,
        tests: [
          { name: 'Very frequent collisions', result: S`$\tau \to 0$ holds $f$ at the local equilibrium.` },
          { name: 'No collisions', result: S`$\tau \to \infty$ returns the streaming equation.` }
        ]
      },
      {
        type: 'check', id: 'thermometer',
        figure: sketch('The water stays at 80 degrees. The reading starts 60 degrees below it. The gap after 10 seconds is marked with a question mark.',
          path('M50 98V10M50 98H298', edge('fig-axis')) + head(306, 98, 0, 'fig-axis') + dashed('M50 22H300', edge('persimmon')) + word(236, 15, 'water: 80 °C', 'persimmon', 14) + spot(50, 84, 6) + word(92, 89, '20 °C', 'cobalt', 14) + span(70, 25, 70, 74, 'fig-ink') + word(100, 54, 'gap 60', 'fig-ink', 14) + dashed('M200 98V60', edge('fig-axis')) + word(200, 48, 'gap ?', 'fig-ink', 16) + word(200, 115, '10 s', 'fig-ink', 14) + word(50, 115, '0', 'fig-ink', 14), 120),
        title: 'Read a thermometer',
        body: S`A thermometer at 20 °C goes into a large bath at 80 °C. Its reading relaxes toward the bath with $\tau = 10$ s.`,
        question: 'What does it read after 10 s? One decimal.',
        answer: {
          kind: 'number', accept: [57.9], tolerance: 0.1, unit: '°C', verify: () => 80 - 60 * Math.exp(-1),
          feedback: {
            22.1: S`That is $60/e$, the gap that remains. Subtract it from $80$.`,
            50: S`After one $\tau$ the gap is down to $37\%$, not half.`
          }
        },
        reveal: S`$T = 80 - 60e^{-1} \approx 57.9\,^\circ$C. The same model fits any quantity that approaches a fixed target at a rate proportional to the gap.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Say what the distribution function counts and what changes it along a path.',
          S`Solve relaxation toward a fixed target with $e^{-t/\tau}$.`,
          'Check that a target keeps every total that collisions conserve.'
        ]
      }
    ]
  });

  register('viscous-pipe-flow', {
    objective: S`Derive the parabolic flow driven through a pipe, and use the fourth-power law within its limits.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'slices',
        title: 'Build a flow from pushes',
        body: S`Liquid flows between two flat plates, seen here as the two ends of the graph. Height is speed. Each red arrow is pressure pushing one slice of liquid. The figure calls it a point load.`,
        figure: { widget: 'field.green-response', params: { load: 'uniform', n: 3 }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'smooth' }, prompt: 'Use enough point loads to bring the gap to the smooth load below 1%.' },
        reveal: S`A pressure spread evenly gives a parabola, zero at both walls. A round pipe has the same kind of profile, with one difference in the factor.`
      },
      {
        type: 'predict', id: 'open-top',
        title: 'Remove one wall',
        body: S`Now the plate on the right is taken away. Air touches the liquid there and exerts almost no shear.`,
        question: 'Where will the flow be fastest?',
        figure: { widget: 'field.green-response', params: { load: 'uniform', n: 24 }, controls: [], readout: false },
        then: { set: { ends: 'free' }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'At the free surface', correct: true, feedback: S`With no shear there, the speed gradient is zero, so the parabola peaks at the surface.` },
            { text: 'Still in the middle', feedback: S`The middle is fastest only when both sides hold the fluid back equally.` },
            { text: 'Next to the remaining wall', feedback: S`The fluid sticks to the wall, so its speed there is zero.` }
          ]
        },
        reveal: S`Boundary conditions choose the solution. At a solid wall the fluid does not slip. At a free surface the shear vanishes.`
      },
      {
        type: 'derive', id: 'profile',
        figure: sketch('A pipe of radius R with a shaded central cylinder of radius r. Pressure pushes harder on its left end. Drag from the slower liquid around it points back.',
          path('M14 10H306M14 98H306', '', 'stroke-width="3"') + path('M98 32H222A8 22 0 0 1 222 76H98A8 22 0 0 1 98 32Z', soft('teal')) + `<ellipse cx="222" cy="54" rx="8" ry="22" style="fill:var(--fig-bg);${edge('teal')}"/>` +
          arrow(24, 54, 84, 54) + arrow(278, 54, 236, 54) + arrow(190, 25, 130, 25, 'persimmon') + arrow(190, 84, 130, 84, 'persimmon') + word(100, 28, 'drag', 'persimmon', 14) + span(150, 54, 150, 34, 'fig-ink') + word(164, 50, 'r') + span(292, 54, 292, 12, 'fig-ink') + word(278, 32, 'R')),
        title: 'Balance a cylinder of fluid',
        body: S`Steady laminar flow in a level round pipe of radius $R$ and length $L$. Pressure drop $\Delta p$. Take a central cylinder of radius $r$.`,
        steps: [
          { tex: S`\Delta p\,\pi r^2 = -\eta\,\frac{dv}{dr}\,2\pi r L`, why: S`No acceleration: the pressure push equals the viscous drag on the side surface. Speed falls outward, so $dv/dr \le 0$.` },
          { tex: S`\frac{dv}{dr} = -\frac{\Delta p}{2\eta L}\,r`, why: S`Cancel $\pi r$.` },
          { ask: 'Which condition at the wall fixes the constant?', tex: S`v(r) = \frac{\Delta p}{4\eta L}\,(R^2 - r^2)`, why: S`Integrate, then use no slip: $v(R) = 0$.` },
          { tex: S`Q = \int_0^R v\,2\pi r\,dr = \frac{\pi \Delta p R^4}{8\eta L}`, why: S`Add the flow through thin rings.` }
        ]
      },
      {
        type: 'check', id: 'center',
        figure: sketch('A pipe of radius 1 millimeter. Arrows show the speed: zero at the walls and greatest on the axis.',
          path('M84 14Q384 54 84 94Z', 'fill:var(--teal-soft);stroke:none') + path('M84 14Q384 54 84 94', edge('teal')) + path('M14 14H306M14 94H306', '', 'stroke-width="3"') + dashed('M14 54H306', edge('fig-axis')) + arrow(84, 54, 232, 54) + arrow(84, 38, 208, 38) + arrow(84, 70, 208, 70) + arrow(84, 24, 146, 24) + arrow(84, 84, 146, 84) + span(64, 52, 64, 17, 'fig-ink') + word(34, 40, '1 mm', 'fig-ink', 14) + word(262, 47, '?', 'persimmon', 20), 104),
        title: 'Speed on the axis',
        body: S`Water with $\eta = 0.001$ Pa·s runs through a tube with $R = 1$ mm and $L = 0.5$ m. The pressure drop is $\Delta p = 400$ Pa.`,
        question: 'What is the speed on the axis?',
        answer: {
          kind: 'number', accept: [0.2], tolerance: 0.001, unit: 'm/s', verify: () => 400 * 0.001 ** 2 / (4 * 0.001 * 0.5),
          feedback: {
            0.1: S`That is the average over the cross section. The axis is twice as fast.`,
            0.8: S`That uses the diameter. The formula contains the radius, $1$ mm.`,
            200: S`The radius is squared: $R^2 = 10^{-6}\ \mathrm{m^2}$.`
          }
        },
        reveal: S`$v(0) = \Delta p R^2/(4\eta L) = 0.2$ m/s. The average is $0.1$ m/s, so $\mathrm{Re} = 200$: the flow is laminar, as the formula needs.`
      },
      {
        type: 'check', id: 'narrowed',
        figure: sketch('Two round cross sections. The second has four fifths of the radius of the first, whose outline is dashed around it.',
          spot(88, 53, 44, soft('teal')) + span(90, 53, 130, 53, 'fig-ink') + word(108, 44, 'R') + arrow(146, 53, 178, 53, 'fig-axis') + `<circle cx="236" cy="53" r="44" stroke-dasharray="5 6" style="stroke:var(--fig-axis)"/>` + spot(236, 53, 35.2, soft('persimmon')) + span(238, 53, 270, 53, 'fig-ink') + word(236, 43, '0.8 R', 'fig-ink', 14), 106),
        title: 'Narrow a vessel',
        body: S`A tube's radius shrinks by $20\%$. Pressure drop, length, and viscosity stay fixed, and the flow stays laminar.`,
        question: 'What percent of the old flow remains?',
        answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 41, tolerance: 3, unit: '%', verify: () => 100 * 0.8 ** 4 },
        reveal: S`$0.8^4 \\approx 0.41$. A fifth off the radius removes more than half of the flow.`
      },
      {
        type: 'define', id: 'poiseuille',
        title: 'The pipe-flow law',
        term: 'Hagen-Poiseuille law',
        symbol: S`$Q = \pi\,\Delta p\,R^4/(8\eta L)$`,
        statement: S`The volume per second through a round pipe grows with the fourth power of its radius.`,
        hypotheses: [S`The fluid is Newtonian with constant density and viscosity.`, S`The flow is steady and laminar (in smooth layers).`, S`The pipe is straight, round, rigid, and level.`, S`The flow is fully developed: far from the entrance.`, S`The fluid does not slip at the wall.`]
      },
      {
        type: 'check', id: 'split',
        figure: sketch('One round cross section beside two smaller ones of the same total area',
          spot(72, 52, 42, soft('teal')) + arrow(126, 52, 160, 52, 'fig-axis') + spot(204, 52, 29.7, soft('teal')) + spot(270, 52, 29.7, soft('teal')) + word(72, 58, 'A') + word(204, 58, 'A/2') + word(270, 58, 'A/2'), 104),
        title: 'Split one tube into two',
        body: S`One tube is replaced by two tubes side by side with the same total cross section, the same length, and the same $\Delta p$. The flow is laminar.`,
        question: 'How does the total flow change?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It halves', correct: true, feedback: S`Each radius is $R/\sqrt2$, so each tube carries $Q/4$. Two carry $Q/2$.` },
            { text: 'It stays the same, since area is the same', feedback: S`More of the fluid now lies near a wall, where it moves slowly.` },
            { text: S`It falls to $Q/4$`, feedback: S`That is one of the two tubes. Add the second.` },
            { text: 'It doubles', feedback: S`Each new tube is narrower than the old one, and carries less.` }
          ]
        },
        reveal: S`Flow resistance depends on shape as well as total area.`
      },
      {
        type: 'counterexample', id: 'turbulent',
        title: 'Push until the flow churns',
        claim: S`Flow through a pipe always grows as $R^4$.`,
        body: S`In turbulent flow through smooth pipes, a fit to experiments gives $Q \propto R^{19/7}$ at fixed $\Delta p$ and $L$, over a limited range.`,
        question: 'By what factor does Q grow when R doubles? One decimal.',
        answer: {
          kind: 'number', accept: [6.6], tolerance: 0.11, verify: () => 2 ** (19 / 7),
          feedback: {
            16: S`That is the laminar law. Use the exponent $19/7$.`,
            5.4: S`$19/7$ is an exponent: compute $2^{19/7}$.`
          }
        },
        reveal: S`$2^{19/7} \approx 6.6$, far below $16$.`,
        drops: S`The fourth power needs laminar flow. In round pipes, turbulence usually appears above a Reynolds number of roughly $2000$ to $4000$.`
      },
      {
        type: 'limits', id: 'build',
        title: 'Rebuild the formula from its parts',
        body: S`$Q$ is a volume per second. Use units to choose the powers.`,
        question: 'Fill in what drives and what resists.',
        answer: {
          kind: 'slots',
          template: S`$Q = \dfrac{\pi\,\Delta p}{8}\;\times$ {0} $\div$ {1}`,
          tiles: [S`$R^4$`, S`$\eta L$`, S`$R^2$`, S`$\eta/L$`],
          solution: [S`$R^4$`, S`$\eta L$`],
          feedback: {
            '0:$R^2$': S`That gives units of $\mathrm{m/s}$, a speed. Volume per second needs $R^4$.`,
            '1:$\\eta/L$': S`A longer pipe resists more, so $L$ multiplies $\eta$.`
          }
        },
        reveal: S`Units: $\mathrm{Pa \cdot m^4 / (Pa\,s \cdot m) = m^3/s}$.`,
        tests: [
          { name: 'No pressure drop', result: S`$\Delta p = 0$ gives $Q = 0$.` },
          { name: 'Near the entrance', result: 'The profile is still forming, and the law does not hold.' }
        ]
      },
      {
        type: 'check', id: 'procedure',
        title: 'Use the law safely',
        question: 'Put the work in order.',
        answer: {
          kind: 'order',
          items: [
            'Check for a straight round pipe far from the entrance.',
            S`Compute $Q$ from the pipe-flow law.`,
            S`Divide $Q$ by $\pi R^2$ to get the average speed.`,
            'Form the Reynolds number from that speed.',
            'Accept the answer only if the flow is laminar.'
          ],
          feedback: {
            0: 'Start with the geometry the law assumes.',
            1: 'Without a flow rate there is no speed yet.',
            2: 'The Reynolds number needs a speed.',
            3: 'Compute Re next, from the average speed.'
          }
        },
        reveal: S`The laminar assumption can only be checked after the answer gives a speed.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Get the parabolic profile from a force balance and no slip.',
          S`Scale a flow with $R^4$, $\Delta p$, $\eta$, and $L$.`,
          'Check laminar flow before trusting the result.'
        ]
      }
    ]
  });

  register('drude-transport', {
    objective: S`Get Ohm's law from charges that are pushed by a field and lose momentum in collisions, and say where this model fails.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'memory',
        title: 'How long does a push last?',
        body: S`Particles get one shared push, then random kicks. Their mean velocity fades. Set the relaxation time or drag the time mark.`,
        figure: { widget: 'stat.relaxation', params: { tau: 3, t: 1.5 }, controls: ['tau'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'efold' }, prompt: 'Put the mark at exactly one relaxation time.' },
        reveal: S`About $37\%$ of the push is left, whatever the value of $\tau$. Collisions erase a shared velocity on the timescale $\tau$.`
      },
      {
        type: 'predict', id: 'field-on',
        title: 'Keep pushing',
        body: S`Now a steady electric field acts on charges that were not drifting. Collisions continue to erase drift over a time $\tau$.`,
        question: 'What does the average drift velocity do?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Rises, then levels off', correct: true, feedback: S`The loss grows with the drift until it balances the push.` },
            { text: 'Rises without limit', feedback: S`That is motion without collisions. Here momentum is lost faster as the drift grows.` },
            { text: 'Jumps at once to a constant', feedback: S`Each charge needs time to gain speed. The approach takes about $\tau$.` },
            { text: 'Rises, then falls back to zero', feedback: S`The field stays on, so it keeps supplying momentum.` }
          ]
        },
        reveal: S`A steady current flows while the field stays on. The field does work, and collisions turn it into heat.`
      },
      {
        type: 'idea', id: 'equation',
        title: 'Push against loss',
        body: S`Drude model: $m\,dv/dt = qE - mv/\tau$. The field pushes, and collisions remove average momentum at a rate $mv/\tau$.`,
        figure: { widget: 'calculus.slope-field', params: { fn: 'cooling', x0: 0, y0: 0, showEuler: false, restLines: 'plain' }, controls: [], readout: false, caption: S`Across: $t/\tau$. Up: drift divided by its final value.` }
      },
      {
        type: 'derive', id: 'solve',
        title: 'Solve for the drift',
        body: S`Uniform constant field, no magnetic field, and $v(0) = 0$.`,
        steps: [
          { tex: S`0 = qE - m v_\infty/\tau`, why: S`In the steady state the drift stops changing.` },
          { tex: S`v_\infty = q\tau E/m`, why: S`Solve for the final drift.` },
          { ask: S`What equation does $g = v - v_\infty$ obey?`, tex: S`\frac{dg}{dt} = -\frac{g}{\tau}`, why: S`The constant push cancels.` },
          { tex: S`v(t) = \frac{q\tau E}{m}\left(1 - e^{-t/\tau}\right)`, why: S`Exponential decay of $g$ from $g(0) = -v_\infty$.` }
        ]
      },
      {
        type: 'check', id: 'drift',
        figure: sketch('A copper wire. The electric field points to the right and the electrons drift to the left.',
          path('M12 32H308V84H12Z', 'fill:var(--marigold-soft);stroke:none') + path('M12 32H308M12 84H308', edge('marigold-edge')) + arrow(96, 16, 206, 16) + word(222, 22, 'E', 'cobalt') + [92, 186, 280].map(x => arrow(x - 12, 58, x - 52, 58, 'persimmon') + spot(x, 58, 10, solid('persimmon')) + path(`M${x - 5} 58H${x + 5}`, edge('fig-bg'))).join('') + word(160, 103, 'electrons drift against the field'), 110),
        title: 'How fast do electrons drift?',
        body: S`Copper: $E = 0.1$ V/m, $\tau = 2.5 \times 10^{-14}$ s, $|q| = 1.6 \times 10^{-19}$ C, $m = 9.11 \times 10^{-31}$ kg.`,
        question: 'Drift speed in mm/s, two decimals?',
        answer: {
          kind: 'number', accept: [0.44], tolerance: 0.006, unit: 'mm/s', verify: () => 1.6e-19 * 2.5e-14 * 0.1 / 9.11e-31 * 1000,
          feedback: {
            4.39: S`That is for $E = 1$ V/m. The field here is $0.1$ V/m.`,
            0.00044: S`That is the speed in m/s. Convert to mm/s.`
          }
        },
        reveal: S`$v = |q|\tau E/m \approx 0.44$ mm/s. Random electron speeds in copper are about $10^6$ m/s. The drift is a tiny average on top of them.`
      },
      {
        type: 'define', id: 'conductivity',
        title: 'Conductivity',
        term: 'Drude DC conductivity',
        symbol: S`$\sigma = nq^2\tau/m$`,
        statement: S`The steady current density is $\mathbf j = nq\mathbf v = \sigma\mathbf E$, so $\mathbf j$ is proportional to $\mathbf E$: Ohm's law. The model takes $\tau$ as given. Quantum theory is needed to explain its size.`,
        hypotheses: [S`One kind of carrier with number density $n$, charge $q$, and mass $m$.`, S`A single constant relaxation time $\tau$, independent of $E$.`, S`A uniform, constant field and no magnetic field.`]
      },
      {
        type: 'check', id: 'sign',
        title: 'Mix two kinds of carrier',
        body: S`This sample holds $n$ positive and $n$ negative carriers per volume. Both kinds have the same $|q|$, $m$, and $\tau$, and drift in opposite directions.`,
        question: 'How does the current compare with the positive carriers alone?',
        figure: sketch('A sample in a field that points to the right. Two positive carriers drift to the right and two negative carriers drift to the left.',
          path('M12 32H308V96H12Z', soft('iris')) + arrow(96, 16, 206, 16) + word(222, 22, 'E', 'cobalt') +
          [70, 200].map(x => arrow(x + 12, 49, x + 56, 49, 'cobalt') + spot(x, 49, 10) + path(`M${x - 5} 49H${x + 5}M${x} 44V54`, edge('fig-bg'))).join('') + [126, 256].map(x => arrow(x - 12, 79, x - 56, 79, 'persimmon') + spot(x, 79, 10, solid('persimmon')) + path(`M${x - 5} 79H${x + 5}`, edge('fig-bg'))).join(''), 104),
        answer: {
          kind: 'choice',
          options: [
            { text: 'It is twice as large', correct: true, feedback: S`Negative charge moving backward carries current forward, so the two contributions add.` },
            { text: 'It is zero, the drifts cancel', feedback: S`The velocities are opposite, and so are the charges. The product $q\mathbf v$ has the same direction for both.` },
            { text: 'It is the same', feedback: S`That leaves out the negative carriers. They move too, and moving charge is current.` }
          ]
        },
        reveal: S`Each kind gives $nq\mathbf v = (nq^2\tau/m)\mathbf E$, with $q$ squared. A plain conductivity measurement cannot tell the sign of the carriers.`
      },
      {
        type: 'discover', id: 'eighth',
        title: 'Wait for an eighth',
        body: S`After the field is switched off, the drift decays like a single push. Set $\tau = 4$ and find the time.`,
        figure: { widget: 'stat.relaxation', params: { tau: 3, t: 1.5 }, controls: ['tau'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'eighth' }, prompt: 'With relaxation time 4, leave one eighth of the push.' },
        reveal: S`$e^{-t/\tau} = 1/8$ gives $t = \tau \ln 8 \approx 8.3$.`
      },
      {
        type: 'counterexample', id: 'alternating',
        title: 'Shake the field quickly',
        claim: S`The DC conductivity applies to a field of any frequency.`,
        body: S`With $E = E_0\cos\omega t$, this model gives a current amplitude of $\sigma E_0/\sqrt{1 + (\omega\tau)^2}$.`,
        question: S`At $\omega\tau = 3$, what fraction of the DC amplitude remains? Two decimals.`,
        answer: {
          kind: 'number', accept: [0.32], tolerance: 0.006, verify: () => 1 / Math.sqrt(1 + 3 ** 2),
          feedback: {
            1: S`That is the DC value. The carriers cannot follow a fast field fully.`,
            0.1: S`That is $1/(1 + 9)$. Take the square root.`,
            0.25: S`Square $\omega\tau$ before adding $1$, then take the root.`
          }
        },
        reveal: S`$1/\sqrt{10} \approx 0.32$. The current also lags behind the field.`,
        drops: S`The constant $\sigma$ needs a field that changes little during $\tau$, so $\omega\tau \ll 1$.`
      },
      {
        type: 'limits', id: 'copper',
        title: 'Test the size for copper',
        body: S`Copper has $n = 8.5 \times 10^{28}\ \mathrm{m^{-3}}$ carriers. Use $\tau = 2.5 \times 10^{-14}$ s and the electron values $|q|$ and $m$ from before.`,
        question: S`What is $\sigma$, in units of $10^7$ S/m?`,
        answer: { kind: 'estimate', min: 0, max: 20, step: 0.1, value: 6, tolerance: 0.5, verify: () => 8.5e28 * 1.6e-19 ** 2 * 2.5e-14 / 9.11e-31 / 1e7 },
        reveal: S`$\sigma \approx 6.0 \times 10^7$ S/m, close to the measured value for copper. The $\tau$ used here was inferred from such measurements, so this checks consistency only.`,
        tests: [
          { name: 'No collisions', result: S`$\tau \to \infty$ gives no steady current: the drift keeps growing.` },
          { name: 'No carriers', result: S`$n = 0$ gives $\sigma = 0$.` }
        ]
      },
      {
        type: 'check', id: 'sphere',
        figure: sketch('A small droplet of mist in still air. Its weight points down and the drag of the air points up.',
          spot(160, 54, 20, soft('cobalt')) + arrow(160, 76, 160, 106, 'persimmon') + arrow(160, 32, 160, 4) + word(204, 98, 'weight', 'persimmon') + word(196, 20, 'drag', 'cobalt') + word(76, 60, 'still air'), 110),
        title: 'Same equation, falling mist',
        body: S`A mist droplet sinks in still air. Its drag is $-mv/\tau$ with $\tau = 5 \times 10^{-3}$ s. Take $g = 9.8\ \mathrm{m/s^2}$.`,
        question: 'What steady speed does it reach, in cm/s?',
        answer: {
          kind: 'number', accept: [4.9], tolerance: 0.01, unit: 'cm/s', verify: () => 9.8 * 5e-3 * 100,
          feedback: {
            0.049: S`That is the speed in m/s. Convert to cm/s.`,
            1960: S`Multiply $g$ by $\tau$. Dividing gives the wrong units.`,
            49: S`That is the speed in mm/s. Convert to cm/s.`
          }
        },
        reveal: S`$mg = mv/\tau$ gives $v = g\tau = 0.049$ m/s, or $4.9$ cm/s. Gravity plays the part of $qE/m$. That is why mist seems to hang in the air.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Solve $m\,dv/dt = qE - mv/\tau$: a rise lasting a few $\tau$, then a steady drift.`,
          S`Compute a drift speed and $\sigma = nq^2\tau/m$.`,
          S`Add the conductivities of several carriers, and say when a constant $\sigma$ fails: fast or magnetic fields.`
        ]
      }
    ]
  });
})();
