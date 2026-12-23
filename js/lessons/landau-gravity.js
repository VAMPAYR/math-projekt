/* Card lessons for the module "landau-gravity". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-gravity', topicId, spec);

  /* Static line drawings. currentColor keeps them readable in both themes. */
  const sketch = (label, inner) => `<svg viewBox="0 0 320 170" width="100%" style="max-width:340px;display:block;margin:auto" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">${inner}</svg>`;
  const word = (x, y, text) => `<text x="${x}" y="${y}" font-size="14" fill="currentColor" stroke="none" text-anchor="middle">${text}</text>`;
  const ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
  const arrow = (x1, y1, x2, y2) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const tip = d => `${(x2 - 9 * Math.cos(a + d)).toFixed(1)} ${(y2 - 9 * Math.sin(a + d)).toFixed(1)}`;
    return `<path d="M${x1} ${y1}L${x2} ${y2}M${tip(0.5)}L${x2} ${y2}L${tip(-0.5)}"/>`;
  };

  register('gravity-equivalence', {
    objective: S`Explain why free fall hides gravity in a small laboratory, and where that hiding stops.`,
    minutes: 8,
    cards: [
      {
        type: 'predict', id: 'two-balls',
        title: 'Drop two balls in deep space',
        body: S`A rocket far from any planet speeds up at $9.8\,\mathrm{m/s^2}$. Inside, you release a heavy ball and a light ball together.`,
        figure: { html: sketch('A closed cabin accelerating upward, with a heavy and a light ball held at the same height', '<rect x="90" y="30" width="140" height="120" rx="6"/>' + ball(135, 75, 13) + ball(190, 75, 6) + arrow(260, 130, 260, 45) + word(285, 90, 'a')) },
        question: 'Which ball reaches the cabin floor first?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Both together', correct: true, feedback: S`Neither ball is pushed. The floor rises to meet them, whatever their masses.` },
            { text: 'The heavy ball', feedback: S`Once released, no force acts on either ball. The floor cannot prefer one.` },
            { text: 'The light ball', feedback: S`Mass plays no part: the floor's motion decides the arrival time.` }
          ]
        },
        reveal: S`Seen from outside, both balls keep their velocity and the floor catches up. Inside a small cabin, this looks just like falling on Earth.`
      },
      {
        type: 'discover', id: 'turntable',
        title: 'Frames invent accelerations',
        body: S`A puck slides freely over a turning table. Find a launch for which the rider sees it move in a circle.`,
        figure: { widget: 'mech.rotating-frame', params: { w: 0.8, u: 1.6, v: 0 }, controls: ['clock'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'circle' }, prompt: 'Drag the launch arrow to find a circle for the rider.' },
        reveal: S`Launched at rest for the floor, the puck circles for the rider. The rider's extra accelerations are the same for every mass, a sign that they come from the frame.`
      },
      {
        type: 'idea', id: 'same-mass',
        title: 'Gravity treats every mass alike',
        body: S`Gravity pulls harder on more mass, by exactly the amount that inertia needs. So in the same field, without air, all small bodies fall alike. Experiments confirm this to about one part in $10^{15}$.`,
        figure: { html: sketch('A heavy and a light ball with a long and a short force arrow, both with the same acceleration', ball(90, 55, 18) + arrow(90, 80, 90, 150) + ball(230, 55, 8) + arrow(230, 70, 230, 100) + word(90, 22, 'large mass') + word(230, 22, 'small mass')) }
      },
      {
        type: 'define', id: 'principle',
        title: 'Einstein\'s equivalence principle',
        term: 'Equivalence principle',
        symbol: S`$\text{free fall} \approx \text{no gravity, locally}$`,
        statement: S`In a small, freely falling, non-rotating laboratory, nongravitational experiments give the results of special relativity, to the accuracy set by its size and duration.`,
        hypotheses: [
          'The region is small compared with the distance over which gravity changes.',
          'The experiment lasts a short time.',
          'The bodies are too light to matter as sources of gravity.'
        ]
      },
      {
        type: 'check', id: 'cabin',
        title: 'Compute inside the cabin',
        body: S`In deep space, your cabin speeds up at $4\,\mathrm{m/s^2}$. You release a ball at rest relative to you. Speeds stay far below $c$.`,
        figure: { html: sketch('A closed cabin accelerating upward with one ball released inside', '<rect x="90" y="20" width="140" height="130" rx="6"/>' + ball(160, 60, 10) + arrow(260, 130, 260, 45) + word(285, 90, 'a')) },
        question: S`How far does it move relative to the cabin in $0.5$ s, in meters?`,
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0.001, unit: 'm', verify: () => 0.5 * 4 * 0.5 ** 2,
          feedback: {
            1: S`Use $d = \tfrac12 a t^2$. You left out the half.`,
            2: S`That is the speed reached, $at = 2$ m/s.`
          }
        },
        reveal: S`$d = \tfrac12 (4)(0.25) = 0.5$ m, toward the floor, whatever the ball weighs.`
      },
      {
        type: 'discover', id: 'orbit',
        title: 'An orbit is free fall',
        body: S`A body near a black hole falls freely. Drag its start in the lower chart until the path is a circle.`,
        figure: { widget: 'relativity.orbits', params: { L: 4, r0: 24 }, controls: ['run'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'circle' }, prompt: 'Find a circular free fall.' },
        reveal: S`In a circle the body keeps falling and keeps missing. Nothing pushes on it, so inside a small capsule there is no weight.`
      },
      {
        type: 'check', id: 'iss',
        title: 'Weightless with gravity on',
        body: S`A space station circles the Earth at the altitude $h = 400$ km. The pull on each kilogram there is $g\,(R/(R+h))^2$, with $R = 6371$ km and $g = 9.81\,\mathrm{m/s^2}$.`,
        question: S`About how strong is gravity at the station, in $\mathrm{m/s^2}$?`,
        answer: { kind: 'estimate', min: 0, max: 10, step: 0.1, value: 8.7, tolerance: 0.3, unit: 'm/s²', verify: () => 9.81 * (6371 / 6771) ** 2 },
        reveal: S`Gravity there is about $89$ percent of its surface value. Astronauts float because station and crew fall together.`
      },
      {
        type: 'counterexample', id: 'tides',
        claim: 'Free fall removes every trace of gravity.',
        title: 'Two balls, ten meters apart',
        body: S`Near the ground, two balls $10$ m apart fall side by side for $10$ s, without air. Each falls toward Earth's center, so the gap $d$ obeys $\ddot d = -g\,d/R$ with $R = 6.37\times10^6$ m.`,
        figure: { html: sketch('Two balls falling toward the center of the Earth along converging lines', ball(100, 25, 8) + ball(220, 25, 8) + arrow(103, 38, 132, 110) + arrow(217, 38, 188, 110) + '<path d="M100 25L220 25" stroke-dasharray="4 6"/><path d="M60 168Q160 120 260 168"/>' + word(160, 16, '10 m') + word(160, 163, 'Earth')) },
        question: 'By how much does the gap shrink, in millimeters?',
        answer: {
          kind: 'number', accept: [0.77], tolerance: 0.02, unit: 'mm', verify: () => 0.5 * (9.81 * 10 / 6.37e6) * 10 ** 2 * 1000,
          feedback: {
            1.54: S`Use $\tfrac12 a t^2$ for the change in the gap. You left out the half.`,
            0.00077: S`That is in meters. The question asks for millimeters.`
          }
        },
        hint: S`The relative acceleration hardly changes during the fall. Use $\tfrac12 a t^2$.`,
        reveal: S`$a = 1.54\times10^{-5}\,\mathrm{m/s^2}$, so the gap shrinks by about $0.77$ mm. Good instruments inside the falling cabin can detect this.`,
        drops: 'The principle needs a small region and a short time. Over larger ones, tides show real gravity.'
      },
      {
        type: 'derive', id: 'tidal',
        title: 'Where the tide comes from',
        body: S`Let each ball sit a horizontal distance $x$ from the line to the center, with $x$ much smaller than $R$.`,
        steps: [
          { tex: S`\mathbf g \text{ points to the center, with size } g`, why: 'This is Newtonian gravity outside a spherical Earth.' },
          { ask: 'What is the sideways part of this pull?', tex: S`a_x \approx -g\,\frac{x}{R}`, why: S`The pull tilts by the small angle $x/R$.` },
          { tex: S`\ddot d = \ddot x_2 - \ddot x_1 = -g\,\frac{d}{R}`, why: 'Subtract the two sideways accelerations.' }
        ]
      },
      {
        type: 'limits', id: 'small-lab',
        title: 'Shrink the laboratory',
        body: S`The tide is the relative acceleration $\ddot d = -g\,d/R$ of two balls that fall a distance $d$ apart.`,
        question: S`What happens to the tide if you halve the separation $d$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'It halves', correct: true, feedback: S`The relative acceleration is proportional to $d$.` },
            { text: 'It stays the same', feedback: S`The formula contains $d$, the separation.` },
            { text: 'It vanishes at once', feedback: S`It shrinks in proportion, so it is zero only in the limit $d \to 0$.` }
          ]
        },
        reveal: S`A small enough cabin hides the tide below any instrument's precision. That is what "locally" means.`,
        tests: [
          { name: 'Units', result: S`$g d/R$ is $\mathrm{m/s^2}$.` },
          { name: 'Larger planet', result: S`As $R$ grows with fixed $g$, the pull becomes uniform and the tide vanishes.` }
        ]
      },
      {
        type: 'check', id: 'detect',
        title: 'Which experiment notices?',
        question: 'Which observations can tell gravity apart from a uniformly accelerating cabin?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Distant balls, side by side, drifting together', correct: true, feedback: S`Each falls toward the center of the planet. A uniformly accelerating cabin gives no such drift.` },
            { text: 'A high ball and a low ball drifting apart', correct: true, feedback: S`Gravity pulls the lower ball harder. A uniformly accelerating cabin treats both alike.` },
            { text: 'A dropped ball hitting the floor', feedback: S`Both situations give the same fall.` },
            { text: 'A light beam curving across a tiny cabin', feedback: S`An accelerating cabin bends the path in the same way, so this does not decide between them.` }
          ]
        },
        reveal: 'Only tides tell the two apart. They show in the relative motion of separated bodies, and no uniform acceleration imitates that.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Explain why bodies of any mass fall together in a small laboratory.',
          'State the equivalence principle with its conditions of size and time.',
          S`Estimate a tidal effect with $\ddot d = -g\,d/R$.`
        ]
      }
    ]
  });

  register('gravity-metric', {
    objective: S`Compute proper time from an interval, and sort pairs of events by the sign of that interval.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'four',
        title: 'Slow a moving clock',
        body: S`Both clocks bounce light between mirrors. You watch from the resting one. Make the moving clock show $4$ s when yours shows $5$ s.`,
        figure: { widget: 'relativity.clocks', params: { beta: 0.5 }, controls: ['beta'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'four' }, prompt: 'Set the speed so the moving clock shows 4 seconds.' },
        reveal: S`At $\beta = 0.6$ the light on the moving clock travels a slanted path, longer for you, at the same speed $c$. So it ticks more slowly as you measure it.`
      },
      {
        type: 'define', id: 'metric',
        title: 'The interval',
        term: 'Spacetime interval in flat space',
        symbol: S`$ds^2 = c^2dt^2 - |d\mathbf x|^2$`,
        statement: S`The signature is $(+---)$. The interval between two events has the same value in every inertial frame.`,
        hypotheses: ['Spacetime is flat, without gravity.', 'The coordinates belong to an inertial frame with Cartesian space axes.'],
        figure: { widget: 'relativity.spacetime', params: { x: 3, t: 4, beta: 0.2 }, controls: [], readout: false, caption: 'Time runs upward in seconds, space across in light-seconds.' }
      },
      {
        type: 'check', id: 'clock',
        title: 'Read a clock',
        body: S`A probe moves at $0.28c$. Your laboratory clocks record $25$ s between two of its ticks.`,
        question: 'How much time does the probe\'s clock record, in seconds?',
        answer: {
          kind: 'number', accept: [24], tolerance: 0.001, unit: 's', verify: () => 25 * Math.sqrt(1 - 0.28 ** 2),
          feedback: {
            26.04: S`That divides by the factor. A clock in motion records less time, not more.`,
            18: S`That subtracts $25 \times 0.28$. Use $\Delta t\sqrt{1 - v^2/c^2}$.`,
            23.04: S`That multiplies by $1 - v^2/c^2$. Take the square root.`
          }
        },
        reveal: S`$\sqrt{1 - 0.0784} = 0.96$, so $\tau = 24$ s. The probe measures this on one clock that is present at both ticks.`
      },
      {
        type: 'derive', id: 'proper',
        title: 'Proper time along a path',
        body: S`A clock carried along a path reads its proper time $\tau$.`,
        steps: [
          { tex: S`dx = dy = dz = 0`, why: 'At each instant an ideal clock is at rest in some inertial frame. These are its steps there.' },
          { ask: 'What is the interval in that frame?', tex: S`ds^2 = c^2 d\tau^2`, why: 'Only the time term survives.' },
          { tex: S`c^2 d\tau^2 = c^2dt^2 - v^2dt^2`, why: 'The interval has the same value in your frame, where the clock moves at speed $v$.' },
          { tex: S`\tau = \int\sqrt{1 - v(t)^2/c^2}\,dt`, why: 'Add the small pieces along the path.' }
        ]
      },
      {
        type: 'check', id: 'sort',
        title: 'Sort three pairs',
        body: S`Use $c = 1$. Each pair of events is written as $(\Delta t, \Delta x)$. Null is another word for lightlike.`,
        question: 'Name the separations.',
        answer: {
          kind: 'slots',
          template: S`$(5,3)$ is {0}. $(3,3)$ is {1}. $(2,4)$ is {2}.`,
          tiles: ['timelike', 'null', 'spacelike'],
          solution: ['timelike', 'null', 'spacelike'],
          feedback: {
            '0:spacelike': S`$25 - 9 = 16 > 0$: there is more time than distance.`,
            '0:null': S`Null needs equal time and distance. Here $25 - 9 = 16$.`,
            '1:timelike': S`$9 - 9 = 0$: light joins these events.`,
            '1:spacelike': S`$9 - 9 = 0$: light joins these events.`,
            '2:timelike': S`$4 - 16 < 0$: there is more distance than time.`,
            '2:null': S`Null needs equal time and distance. Here $4 - 16 = -12$.`
          }
        },
        reveal: S`The sign of $ds^2$ sorts the pair: positive timelike, zero null, negative spacelike.`
      },
      {
        type: 'predict', id: 'order',
        title: 'Which came first?',
        body: S`For you, at rest, event P comes after event O, with $c\Delta t = 0.6$ m and $\Delta x = 1.6$ m. A rider passes O at $0.7c$, heading toward the place of P.`,
        question: 'For the rider, when does P happen?',
        figure: { widget: 'lab.light-cone', params: { x: 1.6, y: 0, ct: 0.6, beta: 0 }, controls: [], readout: false },
        then: { set: { beta: 0.7 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Before O', correct: true, feedback: S`P lies outside the light cone, where the order depends on the observer.` },
            { text: 'After O, by less', feedback: S`The time difference passes through zero and changes sign at this speed.` },
            { text: 'After O, by more', feedback: S`A boost toward P tilts the rider's "now" past it.` }
          ]
        },
        reveal: S`$c\Delta t' = \gamma(c\Delta t - \beta\Delta x) = 1.40\,(0.6 - 1.12) \approx -0.73$ m. No signal can link O and P, so no cause is reversed.`
      },
      {
        type: 'discover', id: 'sixteen',
        title: 'Find another event with the same interval',
        body: S`Events on one curve share $s^2 = t^2 - x^2$. Drag the event off the time axis to $s^2 = 16$.`,
        figure: { widget: 'relativity.spacetime', params: { x: 2, t: 4, beta: 0.3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'sixteen' }, prompt: S`Place the event where $s^2 = 16$, away from $x = 0$.` },
        reveal: S`At $x = 3$, $t = 5$: $25 - 9 = 16$. A traveler moving straight from the start to it reads $4$ s.`
      },
      {
        type: 'counterexample', id: 'twins',
        claim: 'Proper time between two events is the same along every path joining them.',
        title: 'Go out and come back',
        body: S`A traveler leaves at $0.6c$ for $5$ s of your time, then returns at $0.6c$ for $5$ s. You stay put.`,
        question: S`How much time does the traveler's clock record, in seconds?`,
        figure: { html: sketch('A spacetime diagram with a straight path for you and a bent path for the traveler', '<path d="M110 155V15"/><path d="M110 155L200 85L110 15" stroke-dasharray="6 6"/>' + ball(110, 155, 6) + ball(110, 15, 6) + word(75, 90, 'you') + word(235, 90, 'traveler')) },
        answer: {
          kind: 'number', accept: [8], tolerance: 0.001, unit: 's', verify: () => 10 * Math.sqrt(1 - 0.36),
          feedback: {
            10: 'That is your time. The traveler reads less on each leg.',
            4: 'That is one leg. Add the return.',
            6.4: S`Multiply by $\sqrt{1-0.36} = 0.8$, not $1 - 0.36$.`
          }
        },
        reveal: S`Each leg gives $5 \times 0.8 = 4$ s. The straight path between the two meetings has the most proper time, $10$ s.`,
        drops: 'Proper time belongs to a worldline. Different paths give different values.'
      },
      {
        type: 'check', id: 'gps',
        title: 'A navigation satellite',
        body: S`A satellite moves at $3.9$ km/s. Ignore gravity here. For small speeds, its clock loses about $v^2/(2c^2)$ of each second, with $c = 3\times10^8$ m/s.`,
        figure: { html: sketch('A satellite circling the Earth', '<circle cx="160" cy="85" r="28"/><ellipse cx="160" cy="85" rx="110" ry="62" stroke-dasharray="4 6"/>' + ball(270, 85, 8) + arrow(270, 85, 262, 45) + word(160, 90, 'Earth')) },
        question: S`How many microseconds does it lose per day, about?`,
        answer: { kind: 'estimate', min: 0, max: 20, step: 0.1, value: 7.3, tolerance: 0.8, unit: 'µs', verify: () => (3900 ** 2 / (2 * 3e8 ** 2)) * 86400 * 1e6 },
        reveal: S`The fraction is $8.45\times10^{-11}$, times $86400$ s gives $7.3$ µs. Gravity acts too. The weak-field lesson compares the two.`
      },
      {
        type: 'limits', id: 'light',
        title: 'What about light?',
        body: S`Push $v$ toward $c$ in $d\tau = \sqrt{1 - v^2/c^2}\,dt$. A light ray has $ds^2 = 0$ along its path.`,
        question: 'What does this limit say about a clock that rides with light?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$d\tau \to 0$, and no such clock exists`, correct: true, feedback: S`Zero interval describes the path. No clock reads it, since nothing at rest in a frame moves at $c$.` },
            { text: 'It stands still in its rest frame', feedback: S`No inertial frame moves at $c$, so there is no such rest frame.` },
            { text: 'It runs slowly, at a fixed rate', feedback: S`The factor $\sqrt{1 - v^2/c^2}$ goes all the way to zero as $v \to c$.` }
          ]
        },
        reveal: S`Proper time is defined for timelike paths only.`,
        tests: [
          { name: 'Slow motion', result: S`$v \ll c$ gives $d\tau \approx dt$, as daily life shows.` },
          { name: 'Units', result: S`$ds$ is a length, so $ds/c$ is a time.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Sort event pairs by the sign of $ds^2$ in signature $(+---)$.`,
          S`Get proper time as $\int\sqrt{1-v^2/c^2}\,dt$ along a worldline.`,
          'State who measures each time, and when the order of events can differ.'
        ]
      }
    ]
  });

  register('gravity-geodesics', {
    objective: S`Separate a straight path from the terms that curved coordinates add to its equation.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'catch',
        title: 'Hit the moving catcher',
        body: S`The puck feels no force along the table. Aim so it arrives at the catcher, who rides the far side.`,
        figure: { widget: 'mech.rotating-frame', params: { w: 0.8, u: 1.6, v: 0 }, controls: ['clock'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'catch' }, prompt: 'Aim so that the catcher receives the puck.' },
        reveal: S`You aimed ahead of the catcher. In the floor view the path is straight. In the rider view it curves, only because the rider's coordinates turn.`
      },
      {
        type: 'check', id: 'polar',
        title: 'Slide past a post',
        body: S`A puck slides straight at $2$ m/s across flat ice. Its nearest distance to a post is $4$ m. Call the distance from the post to the puck $r$, and the direction angle of that line $\phi$. A straight path obeys $\ddot r = r\dot\phi^2$.`,
        figure: { html: sketch('A puck on a straight line above a post, four meters away at its nearest point', '<path d="M30 40H215"/><path d="M160 48V132" stroke-dasharray="4 6"/>' + ball(160, 40, 8) + arrow(215, 40, 270, 40) + ball(160, 140, 6) + word(182, 95, '4 m') + word(240, 25, '2 m/s') + word(160, 166, 'post')) },
        question: S`At the nearest point, what is $\ddot r$, in $\mathrm{m/s^2}$?`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0.001, unit: 'm/s²', verify: () => { const [h, r] = [1e-3, t => Math.hypot(4, 2 * t)]; return (r(h) - 2 * r(0) + r(-h)) / h ** 2; },
          feedback: {
            0: S`The puck does not accelerate, yet its distance $r$ does: it stops shrinking and starts to grow.`,
            2: S`That is $r\dot\phi$, the speed. The rule squares $\dot\phi$.`,
            0.25: S`That is $\dot\phi^2$. Multiply it by $r = 4$.`,
            16: S`First find the turning rate: speed over distance, $\dot\phi = 2/4$ rad/s.`
          }
        },
        hint: S`At the nearest point the puck moves straight across the line to the post, so $\dot\phi = v/r$.`,
        reveal: S`$\dot\phi = 2/4 = 0.5$ rad/s, so $\ddot r = 4 \times 0.25 = 1\,\mathrm{m/s^2}$. Nothing pushes the puck. The distance accelerates because the radial direction turns.`
      },
      {
        type: 'derive', id: 'straight',
        title: 'Recover the polar rule',
        body: S`A straight path has $\ddot x = \ddot y = 0$. Write $x = r\cos\phi$ and $y = r\sin\phi$.`,
        steps: [
          { tex: S`\begin{aligned}\hat{\mathbf r} &= (\cos\phi,\sin\phi)\\ \hat{\boldsymbol\phi} &= (-\sin\phi,\cos\phi)\end{aligned}`, why: 'These unit vectors turn as the point moves.' },
          { tex: S`\dot{\mathbf x} = \dot r\,\hat{\mathbf r} + r\dot\phi\,\hat{\boldsymbol\phi}`, why: S`Differentiate $\mathbf x = r\hat{\mathbf r}$.` },
          { ask: 'Differentiate again and keep the radial part.', tex: S`\ddot r - r\dot\phi^2 = 0`, why: S`$\dot{\hat{\boldsymbol\phi}} = -\dot\phi\,\hat{\mathbf r}$ supplies the second term.` },
          { tex: S`\ddot\phi + \frac{2}{r}\dot r\dot\phi = 0`, why: 'The other component of the same vector equation.' }
        ]
      },
      {
        type: 'limits', id: 'radial',
        title: 'Aim away from the post',
        body: S`Test $\ddot r = r\dot\phi^2$ on a puck that slides straight away from the post.`,
        question: S`What does the rule give for $r$ over time?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'Steady growth', correct: true, feedback: S`The direction never changes, so $\dot\phi = 0$ and $\ddot r = 0$. That is motion at constant speed.` },
            { text: 'Faster and faster growth', feedback: S`That needs $\dot\phi \ne 0$. On this path the angle stays fixed.` },
            { text: 'No change', feedback: S`$\ddot r = 0$ fixes the speed, and the puck started with one.` }
          ]
        },
        reveal: S`The rule passes: along a radial line, $r$ behaves like a straight coordinate.`,
        tests: [
          { name: 'Units', result: S`$r\dot\phi^2$ is $\mathrm{m/s^2}$, like $\ddot r$.` },
          { name: 'Straight axes', result: S`In $x$ and $y$ no such term appears: $\ddot x = \ddot y = 0$.` }
        ]
      },
      {
        type: 'define', id: 'geodesic',
        title: 'The geodesic equation',
        term: 'Geodesic',
        symbol: S`$\ddot x^\mu + \Gamma^\mu_{\alpha\beta}\,\dot x^\alpha \dot x^\beta = 0$`,
        statement: S`A path whose tangent is carried along itself without turning. Dots are derivatives in $\lambda$; repeated indices are summed. That free bodies follow such paths is a separate law of physics.`,
        hypotheses: [
          S`$\lambda$ is an affine parameter: it grows evenly along the path. A massive body may use its proper time.`,
          'For the law: no force other than gravity acts on the body.',
          'For the law: the body is too small to disturb the geometry.'
        ]
      },
      {
        type: 'check', id: 'gamma',
        title: 'Read a connection coefficient',
        body: S`Compare $\ddot r - r\dot\phi^2 = 0$ with the geodesic equation for $\mu = r$.`,
        figure: { html: sketch('A straight path passing an origin, with the radius and angle of one point', ball(70, 135, 5) + '<path d="M60 30L290 120M70 135L175 75"/><path d="M70 135H190" stroke-dasharray="4 6"/><path d="M112 135A42 42 0 0 0 106 114"/>' + ball(175, 75, 7) + word(112, 92, 'r') + word(128, 127, 'φ')) },
        question: S`What is $\Gamma^r_{\phi\phi}$ at $r = 3$?`,
        answer: {
          kind: 'number', accept: [-3], tolerance: 0.001, verify: () => { const [h, square] = [0.01, r => r * r]; return -0.5 * (square(3 + h) - square(3 - h)) / (2 * h); },
          feedback: {
            3: S`Check the sign: the equation reads $\ddot r + \Gamma^r_{\phi\phi}\,\dot\phi^2 = 0$.`,
            0: S`It is nonzero even though the plane is flat.`,
            9: S`$\Gamma^r_{\phi\phi} = -r$. It does not square $r$.`
          }
        },
        reveal: S`$\Gamma^r_{\phi\phi} = -r = -3$. It is the term you met as $r\dot\phi^2$, moved to the left side.`
      },
      {
        type: 'counterexample', id: 'flat',
        claim: S`Nonzero $\Gamma$ values mean the space is curved.`,
        title: 'Test a flat disc',
        body: S`The plane in polar coordinates has $\Gamma \ne 0$. Carry an arrow around the loop on each surface and see how it comes back.`,
        figure: { widget: 'lab.parallel-transport', params: { surface: 'sphere', loop: 'around', size: 60, t: 0 }, controls: ['surface', 'carry'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'flat' }, prompt: 'Find the surface where every loop leaves the arrow unchanged.' },
        reveal: S`The flat disc returns the arrow unchanged for every loop, whatever coordinates you use. $\Gamma$ depends on the coordinates; curvature does not.`,
        drops: S`Nonzero $\Gamma$ can come from the coordinates alone. Curvature combines derivatives and products of $\Gamma$, and on a flat disc these cancel.`
      },
      {
        type: 'check', id: 'sphere',
        title: 'Straight on a sphere',
        body: S`A geodesic bends neither left nor right within the surface.`,
        question: 'Which path on a globe is a geodesic?',
        figure: { widget: 'lab.parallel-transport', params: { surface: 'sphere', loop: 'around', size: 30, t: 0 }, controls: [], readout: false, caption: S`The loop starts on the $60^\circ$ north circle.` },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The equator', correct: true, feedback: 'It is a great circle, so it never turns within the surface.' },
            { text: S`The $60^\circ$ north circle`, feedback: 'A walker on it must keep steering toward the pole.' },
            { text: 'Every circle of latitude', feedback: 'Only the equator is a great circle among circles of latitude.' }
          ]
        },
        reveal: 'Great circles are the geodesics of a sphere. Long flights roughly follow them.'
      },
      {
        type: 'discover', id: 'fall',
        title: 'Gravity as free motion',
        body: S`Around a black hole, the free paths are geodesics of spacetime. Keep the start far out and lower the angular momentum until the body falls in.`,
        figure: { widget: 'relativity.orbits', params: { L: 4, r0: 24 }, controls: ['L'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'fall' }, prompt: 'Start beyond 15 and fall in.' },
        reveal: S`Nothing pushes the body. The geometry alone sets its path, and too little angular momentum leads it through the horizon.`
      },
      {
        type: 'check', id: 'terms',
        title: 'Assemble the equation',
        question: 'Fill in the two missing factors.',
        answer: {
          kind: 'slots',
          template: S`$\ddot x^\mu +$ {0} {1} $= 0$`,
          tiles: [S`$\Gamma^\mu_{\alpha\beta}$`, S`$\dot x^\alpha \dot x^\beta$`, S`$\Gamma_{\mu\nu}$`, S`$\ddot x^\alpha$`],
          solution: [S`$\Gamma^\mu_{\alpha\beta}$`, S`$\dot x^\alpha \dot x^\beta$`],
          also: [[S`$\dot x^\alpha \dot x^\beta$`, S`$\Gamma^\mu_{\alpha\beta}$`]],
          feedback: {
            '0:$\\Gamma_{\\mu\\nu}$': S`The coefficient needs one upper index and two lower ones.`,
            '1:$\\ddot x^\\alpha$': S`The term is quadratic in velocities.`
          }
        },
        reveal: S`A body at rest in the coordinates still has $\dot x^0 \ne 0$. So $\Gamma^\mu_{00}$ alone can make it start moving.`
      },
      {
        type: 'check', id: 'parameter',
        title: 'Which parameter for light?',
        body: S`A light ray is a geodesic with $ds^2 = 0$ all along it.`,
        question: 'Which parameter may label its points?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Any affine parameter', correct: true, feedback: S`It keeps the equation in its simple form, and it grows along the ray.` },
            { text: 'Its proper time', feedback: S`Proper time stays zero along a light ray, so it labels no points.` },
            { text: 'No parameter at all', feedback: S`The equation still holds with an affine parameter.` }
          ]
        },
        reveal: S`Proper time fails for $ds^2 = 0$. An affine parameter works for light and for massive bodies.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read $\Gamma$ terms as coordinate effects in flat polar coordinates.`,
          'Use the geodesic equation for freely falling bodies, with its conditions.',
          'Tell a curved space from curved coordinates by parallel transport.'
        ]
      }
    ]
  });

  register('gravity-curvature', {
    objective: S`Measure curvature from the turn of a carried arrow, and state what Einstein's equation relates.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'quarter',
        title: 'Turn an arrow by walking',
        body: S`Carry the arrow around the loop without ever twisting it. Reshape the loop until it comes home turned by $90^\circ$.`,
        figure: { widget: 'lab.parallel-transport', params: { surface: 'sphere', loop: 'back', size: 90, width: 60, t: 0 }, controls: ['carry'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: 'Drag the loop wider, then carry the arrow home.' },
        reveal: S`The arrow returns turned by $90^\circ$. No one turned it; the surface did, by its curvature.`
      },
      {
        type: 'check', id: 'wider',
        title: 'Double the width',
        body: S`The three-sided loop now opens $60^\circ$ at the top and reaches the equator. Its width doubles.`,
        question: 'How does the turn of the arrow change?',
        figure: { html: sketch('A globe with a three sided loop from the pole to the equator', '<circle cx="160" cy="85" r="75"/><path d="M160 10Q120 55 118 118Q160 132 202 118Q200 55 160 10Z" stroke-width="4"/><path d="M85 85Q160 130 235 85" stroke-dasharray="4 6"/>') },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It doubles', correct: true, feedback: S`The enclosed area doubles, and the turn follows the area.` },
            { text: 'It grows fourfold', feedback: S`Only the width changes, not the height, so the area only doubles.` },
            { text: 'It stays the same', feedback: S`A bigger loop encloses more curved area.` }
          ]
        },
        reveal: S`On a sphere the turn equals curvature times enclosed area.`
      },
      {
        type: 'idea', id: 'define-k',
        title: 'Curvature from a turn',
        body: S`For a small loop, the angle of turn divided by the area gives the Gaussian curvature $K$. On a sphere of radius $R$, $K = 1/R^2$. In two dimensions the scalar curvature is $\mathcal R = 2K$.`,
        figure: { html: sketch('A sphere with a small loop near its top and two directions of an arrow', '<circle cx="160" cy="85" r="75"/><path d="M160 14L125 62Q160 74 195 62Z" stroke-width="4"/>' + arrow(160, 14, 188, 30) + arrow(160, 14, 178, 46)) }
      },
      {
        type: 'check', id: 'stone',
        title: 'Measure a stone',
        body: S`An ant carries an arrow around a small patch of a smooth stone. The patch has area $0.02\,\mathrm{m^2}$, and the arrow comes home turned by $0.08$ rad.`,
        question: S`What is the Gaussian curvature $K$ there, in $\mathrm{m^{-2}}$?`,
        answer: {
          kind: 'number', accept: [4], tolerance: 0.001, unit: 'm⁻²', verify: () => 0.08 / 0.02,
          feedback: {
            0.25: S`That is area over turn. Divide the turn by the area.`,
            0.0016: S`The turn already equals $K$ times the area. Divide instead of multiplying.`,
            8: S`That is the scalar curvature $\mathcal R = 2K$.`
          }
        },
        reveal: S`$K = 0.08/0.02 = 4\ \mathrm{m^{-2}}$, as on a ball of radius $0.5$ m. The ant needs no view from outside. In two dimensions $\mathcal R = 2K = 8\ \mathrm{m^{-2}}$.`
      },
      {
        type: 'check', id: 'survey',
        title: 'Survey a large square',
        body: S`Surveyors carry an arrow around a square with sides of $100$ km. Treat the Earth as a sphere of radius $6371$ km.`,
        question: 'By how many degrees does the arrow turn?',
        answer: {
          kind: 'number', accept: [0.0141], tolerance: 0.0003, unit: 'degrees', verify: () => (100 / 6371) ** 2 * 180 / Math.PI,
          feedback: {
            0.000246: S`That is in radians. Multiply by $180/\pi$.`,
            0.9: S`That is side over radius. The turn is area over radius squared.`
          }
        },
        hint: S`The turn is $KA = A/R^2$ in radians.`,
        reveal: S`$10^4/6371^2 \approx 2.5\times10^{-4}$ rad, about $0.014^\circ$. So a town map can be flat, while a flat map of a continent has to stretch something.`
      },
      {
        type: 'counterexample', id: 'cone',
        claim: 'A surface that looks bent must be intrinsically curved.',
        title: 'Walk a cone',
        body: S`A cone looks bent in space. Carry the arrow around both kinds of loop and compare.`,
        figure: { widget: 'lab.parallel-transport', params: { surface: 'cone', loop: 'around', t: 0 }, controls: ['loop', 'carry'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'beside' }, prompt: 'Find a loop that does not turn the arrow.' },
        reveal: S`Beside the tip the arrow returns unchanged: paper rolled into a cone keeps every distance. All the curvature sits at the tip.`,
        drops: 'A shape can bend in the space around it and still be flat inside. A carried arrow measures the inner curvature.'
      },
      {
        type: 'define', id: 'einstein',
        title: 'Einstein\'s equation',
        term: 'Field equation, without cosmological constant',
        symbol: S`$G_{\mu\nu} = \dfrac{8\pi G}{c^4}\,T_{\mu\nu}$`,
        statement: S`$G_{\mu\nu} = R_{\mu\nu} - \tfrac12 g_{\mu\nu}\mathcal R$ is built from curvature. $T_{\mu\nu}$ is the energy and momentum of matter and fields.`,
        hypotheses: [
          S`Signature $(+---)$, with $R_{\sigma\nu} = R^\rho{}_{\sigma\rho\nu}$.`,
          S`The cosmological constant is zero.`,
          'Matter, boundary conditions, and the equation together fix a solution.'
        ],
        more: { title: 'With a cosmological constant', body: S`In these signs the full equation is $G_{\mu\nu} - \Lambda g_{\mu\nu} = (8\pi G/c^4)T_{\mu\nu}$. A positive $\Lambda$ makes an empty universe expand ever faster. Texts that use $(-+++)$ write $+\Lambda g_{\mu\nu}$ for the same physics.` }
      },
      {
        type: 'check', id: 'assemble',
        title: 'Put the sides together',
        question: 'Fill in the field equation.',
        answer: {
          kind: 'slots',
          template: S`$R_{\mu\nu} - \tfrac12 g_{\mu\nu}\mathcal R =$ {0} {1}`,
          tiles: [S`$8\pi G/c^4$`, S`$T_{\mu\nu}$`, S`$4\pi G\rho$`, S`$\Gamma^\mu_{\alpha\beta}$`],
          solution: [S`$8\pi G/c^4$`, S`$T_{\mu\nu}$`],
          also: [[S`$T_{\mu\nu}$`, S`$8\pi G/c^4$`]],
          feedback: {
            '0:$4\\pi G\\rho$': S`That is the right side of Newton's equation for the potential. Relativity uses the whole stress-energy tensor.`,
            '1:$\\Gamma^\\mu_{\\alpha\\beta}$': S`The connection is geometry and depends on coordinates. The right side describes matter.`
          }
        },
        reveal: S`Geometry on the left, stress-energy on the right.`
      },
      {
        type: 'derive', id: 'vacuum',
        title: 'What happens in vacuum',
        body: S`Set $T_{\mu\nu} = 0$ and take the trace.`,
        steps: [
          { tex: S`g^{\mu\nu}\left(R_{\mu\nu} - \tfrac12 g_{\mu\nu}\mathcal R\right) = 0`, why: 'Contract both sides with the inverse metric.' },
          { ask: S`In four dimensions, what is $g^{\mu\nu}g_{\mu\nu}$?`, tex: S`\mathcal R - 2\mathcal R = 0`, why: S`$g^{\mu\nu}g_{\mu\nu} = 4$.` },
          { tex: S`\mathcal R = 0 \;\Rightarrow\; R_{\mu\nu} = 0`, why: 'Put the scalar back into the equation.' }
        ]
      },
      {
        type: 'counterexample', id: 'outside',
        claim: 'Empty spacetime is always flat.',
        title: 'Outside a star',
        body: S`Outside a star there is no matter, so $R_{\mu\nu} = 0$. Yet passing light bends.`,
        figure: { html: sketch('A light ray bending as it passes a star', ball(160, 115, 26) + '<path d="M20 55Q160 95 300 55"/><path d="M20 55L150 75" stroke-dasharray="4 6"/>' + word(160, 160, 'star') + word(60, 40, 'light')) },
        question: 'Which statement fits this?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`The tensor $R^\rho{}_{\sigma\mu\nu}$ is nonzero`, correct: true, feedback: S`The full tensor keeps information that its contraction $R_{\mu\nu}$ loses.` },
            { text: 'Spacetime there is flat', feedback: 'In flat spacetime the light would travel straight.' },
            { text: 'The equation fails outside matter', feedback: S`$R_{\mu\nu} = 0$ allows curved solutions; the star fixes them through boundary conditions.` }
          ]
        },
        reveal: S`The star curves spacetime beyond its own surface. Vacuum does not mean flat.`,
        drops: S`$R_{\mu\nu} = 0$ does not force the whole Riemann tensor to vanish.`
      },
      {
        type: 'limits', id: 'units',
        title: 'Check the units',
        question: S`With coordinates in meters, $G_{\mu\nu}$ has units of $\mathrm{m^{-2}}$. What must $\frac{8\pi G}{c^4}T_{\mu\nu}$ carry?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\mathrm{m^{-2}}$`, correct: true, feedback: S`Both sides of an equation share units. $T$ is J/m³, and $G/c^4$ is m/J.` },
            { text: S`$\mathrm{J/m^3}$`, feedback: S`Those are the units of $T$ alone, before multiplying by $G/c^4$.` },
            { text: 'Pure numbers', feedback: S`Curvature is inverse length squared, so the right side must match.` }
          ]
        },
        reveal: S`$G/c^4 \approx 8\times10^{-45}$ m/J, so ordinary energy densities bend spacetime very little.`,
        tests: [
          { name: 'No curvature', result: S`Flat spacetime has $G_{\mu\nu} = 0$, consistent with $T_{\mu\nu}=0$.` },
          { name: 'Large sphere', result: S`As $R$ grows, $\mathcal R = 2/R^2 \to 0$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read curvature from the turn of an arrow around a loop.',
          'Separate intrinsic curvature from bending in surrounding space.',
          'State the field equation and explain why vacuum can still be curved.'
        ]
      }
    ]
  });

  register('gravity-weak-field', {
    objective: S`Recover Newtonian gravity from a weak metric, and say what it misses.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'clocks-height',
        title: 'Two clocks at two heights',
        body: S`Two identical clocks rest on Earth: one at sea level, one high on a mountain. After a year you bring them together.`,
        figure: { html: sketch('A clock at the foot of a mountain and a clock at its top', '<path d="M30 150L150 50L190 90L225 60L295 150Z"/>' + ball(62, 138, 7) + ball(150, 40, 7) + word(62, 165, 'low clock') + word(150, 22, 'high clock')) },
        question: 'Which clock has recorded more time?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The high one', correct: true, feedback: S`Higher up the gravitational potential is greater, so proper time passes faster.` },
            { text: 'The low one', feedback: S`Lower in the well, clocks run slower.` },
            { text: 'Both the same', feedback: S`Nearly the same, yet modern clocks resolve the difference over a meter of height.` }
          ]
        },
        reveal: S`The effect is tiny but real. It comes from the time part of the metric.`
      },
      {
        type: 'define', id: 'weak',
        title: 'The weak-field metric',
        term: 'Newtonian limit of the time component',
        symbol: S`$g_{00} \approx 1 + \dfrac{2\Phi}{c^2}$`,
        statement: S`$\Phi$ is the Newtonian potential, with signature $(+---)$. A clock at rest then records $d\tau \approx (1 + \Phi/c^2)\,dt$.`,
        hypotheses: [S`The field is weak: $|\Phi|/c^2 \ll 1$.`, 'The metric does not change in time.', S`Test bodies move slowly: $v \ll c$.`],
        figure: { html: sketch('A mass with circles of equal potential around it', '<circle cx="160" cy="98" r="26"/><circle cx="160" cy="98" r="46" stroke-dasharray="4 6"/><circle cx="160" cy="98" r="66" stroke-dasharray="4 6"/>' + ball(160, 98, 11) + word(160, 14, 'higher potential outward')) }
      },
      {
        type: 'check', id: 'gps-gravity',
        title: 'A satellite clock',
        body: S`A navigation satellite sits higher in Earth's potential. From gravity alone it gains $\Delta\Phi/c^2 = 5.29\times10^{-10}$ s each second compared with the ground.`,
        figure: { html: sketch('A satellite far above the Earth and a clock on the ground', '<circle cx="80" cy="90" r="45"/><path d="M125 90L265 45" stroke-dasharray="4 6"/>' + ball(125, 90, 7) + ball(265, 45, 7) + word(80, 95, 'Earth') + word(265, 28, 'satellite')) },
        question: 'How many microseconds does it gain per day, about?',
        answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 46, tolerance: 5, unit: 'µs', verify: () => 5.29e-10 * 86400 * 1e6 },
        reveal: S`About $45.7$ µs. Its speed costs about $7.3$ µs a day, so the net gain is near $38.4$ µs. Navigation must correct it.`
      },
      {
        type: 'derive', id: 'newton',
        title: 'Recover Newton\'s acceleration',
        body: S`Start from the geodesic equation for a slow body in a static weak field.`,
        steps: [
          { tex: S`\ddot x^i + \Gamma^i_{00}\,c^2 \approx 0`, why: S`A slow body has $\dot x^0 \approx c$ and tiny spatial velocities.` },
          { ask: 'Compute the connection for a static metric.', tex: S`\Gamma^i_{00} \approx \tfrac12\,\partial_i g_{00}`, why: S`Keep first order in the field. The sign follows from $g^{ii} \approx -1$.` },
          { tex: S`\ddot x^i \approx -\partial_i\Phi`, why: S`Put in $g_{00} = 1 + 2\Phi/c^2$.` }
        ]
      },
      {
        type: 'check', id: 'moon',
        title: 'Gravity on the Moon',
        body: S`Outside a spherical body $\Phi = -GM/r$. For the Moon $GM = 4.90\times10^{12}\,\mathrm{m^3/s^2}$ and $R = 1.74\times10^6$ m.`,
        question: S`What is the acceleration at its surface, in $\mathrm{m/s^2}$?`,
        figure: { html: sketch('A round body with arrows pointing inward from its surface', '<circle cx="160" cy="85" r="45"/>' + arrow(160, 8, 160, 38) + arrow(160, 162, 160, 132) + arrow(83, 85, 113, 85) + arrow(237, 85, 207, 85) + word(160, 90, 'GM')) },
        answer: {
          kind: 'number', accept: [1.62], tolerance: 0.02, unit: 'm/s²', verify: () => 4.9e12 / 1.74e6 ** 2,
          feedback: {
            2820000: S`That is $GM/r$, the size of the potential. The acceleration is $GM/r^2$.`,
            9.8: 'That is Earth. Use the Moon\'s values.'
          }
        },
        reveal: S`$g = GM/R^2 \approx 1.62\,\mathrm{m/s^2}$. The acceleration $-\nabla\Phi$ points toward the body.`
      },
      {
        type: 'check', id: 'poisson',
        title: 'The source equation',
        body: S`Matter has the mass density $\rho$, and $\Phi$ is its Newtonian potential.`,
        question: 'Fill in Poisson\'s equation for the potential.',
        answer: {
          kind: 'slots',
          template: S`$\nabla^2\Phi =$ {0} {1}`,
          tiles: [S`$4\pi G$`, S`$\rho$`, S`$8\pi G/c^4$`, S`$\Phi$`],
          solution: [S`$4\pi G$`, S`$\rho$`],
          also: [[S`$\rho$`, S`$4\pi G$`]],
          feedback: {
            '0:$8\\pi G/c^4$': S`That constant belongs to Einstein's equation. In the weak, slow limit it reduces to $4\pi G\rho$.`,
            '1:$\\Phi$': S`The source is the mass density, not the potential itself.`
          }
        },
        reveal: S`It follows from the field equation for slow matter. Boundary conditions, such as $\Phi \to 0$ far away, pick the solution.`
      },
      {
        type: 'predict', id: 'far-light',
        title: 'Aim light farther out',
        body: S`Aimed to miss a black hole by $b = 9\,GM/c^2$, light turns by $40^\circ$. The weak-field rule $4GM/(bc^2)$ says $25.5^\circ$. Now $b$ doubles.`,
        question: 'What happens to the gap between the true angle and the rule?',
        figure: { widget: 'relativity.orbits', params: { what: 'light', b: 9 }, controls: [], readout: false },
        then: { set: { b: 18 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It shrinks a lot', correct: true, feedback: S`The exact value is $15.4^\circ$ against $12.7^\circ$: the rule approaches as the field weakens.` },
            { text: 'It stays the same', feedback: S`The gap comes from later terms in $GM/(bc^2)$, which shrink faster than the first.` },
            { text: 'It grows', feedback: S`A weaker field makes the first-order rule better.` }
          ]
        },
        reveal: S`The rule is the first term of a series in $GM/(bc^2)$. It holds when that number is small.`
      },
      {
        type: 'counterexample', id: 'light-half',
        claim: 'The Newtonian limit gives the right bending of light.',
        title: 'Light against string',
        body: S`The yellow line is light. The blue line is a tight string, which feels only the curved space.`,
        figure: { widget: 'lab.curved-space', params: { rs: 0.3, closest: 1.6, string: true }, controls: ['closest'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'double' }, solution: { closest: 2.6 }, prompt: S`Bend the light by $10^\circ$ or more, and the string by half as much.` },
        reveal: S`Light moves at $c$, so both the time and space parts of the metric matter. In weak fields each gives half of $4GM/(bc^2)$.`,
        drops: 'The slow-body assumption is essential. Light is never slow.'
      },
      {
        type: 'check', id: 'smallness',
        title: 'How weak is the Sun?',
        body: S`At the Sun's surface $GM = 1.33\times10^{20}\,\mathrm{m^3/s^2}$, $R = 6.96\times10^8$ m, and $c = 3\times10^8$ m/s.`,
        question: S`About what is $GM/(Rc^2)$, the size of $|\Phi|/c^2$?`,
        answer: {
          kind: 'number', accept: [2.1e-6], tolerance: 1e-7, verify: () => 1.33e20 / (6.96e8 * (3e8) ** 2),
          feedback: {
            637: S`That divides $GM/R$ by $c$ once. Divide by $c^2$.`
          }
        },
        reveal: S`About $2.1\times10^{-6}$. Even the Sun is weak, so Newtonian gravity works well across the solar system.`
      },
      {
        type: 'limits', id: 'constant',
        title: 'Shift the potential',
        question: S`Add a constant to $\Phi$ everywhere. What happens to a falling body?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'Its acceleration stays the same', correct: true, feedback: S`Acceleration uses the gradient, and a constant has none.` },
            { text: 'It falls faster', feedback: S`A constant has zero gradient.` },
            { text: 'It stops falling', feedback: S`The gradient of $\Phi$ is unchanged.` }
          ]
        },
        reveal: S`Zero is a choice, normally at infinity. Clock-rate comparisons use differences in $\Phi$.`,
        tests: [
          { name: 'No mass', result: S`$\Phi = 0$ gives flat spacetime, $g_{00} = 1$.` },
          { name: 'Sign', result: S`A negative $\Phi$ means a lower energy per unit mass, not negative mass.` },
          { name: 'Fails', result: 'Strong fields, fast sources, and gravitational waves need the full equations.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Connect $g_{00}$ with the potential and compare clock rates.`,
          S`Derive $\ddot{\mathbf x} = -\nabla\Phi$ and use Poisson's equation.`,
          'Check when the weak, slow approximation holds, and where light needs more.'
        ]
      }
    ]
  });

  register('gravity-schwarzschild', {
    objective: S`Use the Schwarzschild exterior for clock rates and paths, only where its conditions hold.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'edge',
        title: 'Find the smallest stable circle',
        body: S`Around a black hole, the lower curve keeps a valley only for enough angular momentum $L$. Lower $L$, then drag the start in the lower chart.`,
        figure: { widget: 'relativity.orbits', params: { L: 4, r0: 24 }, controls: ['L'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'edge' }, prompt: 'Start in the valley of the smallest circle.' },
        reveal: S`Stable circles end at $r = 6GM/c^2$. Closer in, the smallest nudge ruins a circle. Newtonian gravity has no such limit.`
      },
      {
        type: 'idea', id: 'radius',
        title: 'The geometry around a star',
        body: S`A mass $M$ sets the Schwarzschild radius $r_s = 2GM/c^2$. Slide it up and down, and watch the slice of space around the star.`,
        figure: { widget: 'lab.curved-space', params: { rs: 0.3, closest: 1.6 }, controls: ['mass'], readout: false, caption: 'The dip shows stretched distances; nothing rolls into it.' }
      },
      {
        type: 'define', id: 'metric',
        title: 'The exterior solution',
        term: 'Schwarzschild exterior',
        symbol: S`$f = 1 - r_s/r$`,
        statement: S`$ds^2 = f c^2dt^2 - dr^2/f - r^2 d\Omega^2$, with $d\Omega^2 = d\theta^2 + \sin^2\theta\,d\phi^2$. A sphere of coordinate $r$ has area $4\pi r^2$.`,
        hypotheses: ['Vacuum outside the mass.', 'Spherical symmetry and no rotation.', S`An isolated mass, with no other sources or cosmological background.`]
      },
      {
        type: 'check', id: 'sun',
        title: 'The Sun\'s Schwarzschild radius',
        body: S`Take $GM = 1.327\times10^{20}\,\mathrm{m^3/s^2}$ for the Sun and $c = 3\times10^8$ m/s.`,
        question: S`About what is $r_s = 2GM/c^2$, in km?`,
        answer: { kind: 'estimate', min: 0, max: 10, step: 0.05, value: 2.95, tolerance: 0.15, unit: 'km', verify: () => 2 * 1.327e20 / 9e16 / 1000 },
        reveal: S`About $2.95$ km. The Sun's radius is $696\,000$ km, so its surface lies far outside $r_s$.`
      },
      {
        type: 'derive', id: 'held',
        title: 'A clock held still',
        body: S`A rocket holds a clock at fixed $r$, $\theta$, $\phi$ outside $r_s$.`,
        steps: [
          { tex: S`dr = d\theta = d\phi = 0`, why: 'The clock does not move in these coordinates.' },
          { ask: 'What is left of the interval?', tex: S`c^2 d\tau^2 = \left(1 - \frac{r_s}{r}\right)c^2 dt^2`, why: S`The interval equals $c^2d\tau^2$ along a clock's path.` },
          { tex: S`d\tau = \sqrt{1 - r_s/r}\;dt`, why: 'Take the positive root: time runs forward.' },
          { text: S`Far away $d\tau \to dt$, so $t$ is the time of a static clock at infinity.`, why: 'This fixes what the coordinate time means.' }
        ]
      },
      {
        type: 'check', id: 'clock',
        title: 'Compare held clocks',
        body: S`A clock is held at $r = 2r_s$. A distant observer records $100$ s of coordinate time.`,
        figure: { html: sketch('A held clock near a mass and a clock far away', ball(70, 85, 35) + ball(140, 85, 8) + ball(280, 85, 8) + word(140, 60, 'held') + word(280, 60, 'far')) },
        question: 'How much time does the held clock record, in seconds?',
        answer: {
          kind: 'number', accept: [70.7], tolerance: 0.1, unit: 's', verify: () => 100 * Math.sqrt(1 - 0.5),
          feedback: {
            50: S`That omits the square root.`,
            141.4: S`A clock in a deeper well records less time, not more.`
          }
        },
        reveal: S`$\sqrt{1 - 1/2} \approx 0.707$. The held clock is accelerated by its rocket; a falling clock needs its own path.`
      },
      {
        type: 'predict', id: 'near',
        title: 'Move the held clock closer',
        body: S`A rocket holds the clock ever nearer to $r = r_s$.`,
        question: 'What happens to its time, divided by that of the far clock?',
        figure: { html: sketch('Clocks held at three distances from a solid disk, the mass', ball(60, 85, 40) + ball(130, 85, 7) + ball(200, 85, 7) + ball(280, 85, 7) + word(60, 145, 'mass') + word(130, 115, 'near') + word(280, 115, 'far')) },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It falls toward zero', correct: true, feedback: S`$\sqrt{1 - r_s/r} \to 0$.` },
            { text: 'It rises toward one', feedback: 'That is the far limit, not the near one.' },
            { text: 'It stops at one half', feedback: S`One half is the value at $r = \tfrac43 r_s$, and it keeps falling closer in.` }
          ]
        },
        reveal: S`To hold still ever closer takes a rocket of ever greater thrust. No clock can be held at $r_s$ itself.`
      },
      {
        type: 'counterexample', id: 'horizon',
        claim: S`A metric coefficient that blows up at $r = r_s$ shows infinite curvature there.`,
        title: 'Check an invariant',
        body: S`The quantity $K = R_{abcd}R^{abcd} = 12\,r_s^2/r^6$ is the same in every coordinate system.`,
        question: S`What is $K(r_s)$ divided by $K(2r_s)$?`,
        answer: {
          kind: 'number', accept: [64], tolerance: 0, verify: () => 2 ** 6,
          feedback: {
            32: S`The power is $r^{-6}$, and $2^6 = 64$.`,
            4: S`$r_s^2$ does not change. The ratio comes from $r^6$.`
          }
        },
        reveal: S`At $r_s$ the value $12/r_s^4$ is finite, $64$ times that at $2r_s$. The blow-up belongs to the coordinates. $K$ does diverge at $r = 0$.`,
        drops: 'A divergent coordinate component is not by itself a physical singularity. Test an invariant.'
      },
      {
        type: 'discover', id: 'corner',
        title: 'Bend light through a corner',
        body: S`Light passes a black hole at aim $b$, in units of $GM/c^2$. Change the aim until it turns by $90^\circ$.`,
        figure: { widget: 'relativity.orbits', params: { what: 'light', b: 9 }, controls: ['b'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'corner' }, prompt: 'Turn the light by a right angle.' },
        reveal: S`Near $b = 6.2$ the ray turns a right angle, while the weak-field rule says only $37^\circ$. Aimed closer than $\sqrt{27}\,GM/c^2 \approx 5.2$, light is captured.`
      },
      {
        type: 'limits', id: 'no-mass',
        title: 'Remove the mass',
        body: S`Test the solution in a simple case. Set the mass to zero.`,
        figure: { widget: 'lab.curved-space', params: { rs: 0.3, closest: 1.6 }, controls: ['mass'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'straight' }, prompt: 'Make the light run straight.' },
        reveal: S`With $r_s = 0$ the factor $f = 1$, and the metric is flat spacetime in spherical coordinates.`,
        tests: [
          { name: 'Far away', result: S`$r \to \infty$ gives $f \to 1$: the effect of the mass fades.` }
        ]
      },
      {
        type: 'check', id: 'use',
        title: 'Where does it apply?',
        question: 'Which situations does the exterior solution describe well?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Outside the slowly spinning Sun', correct: true, feedback: 'The spin is small enough to neglect for most purposes.' },
            { text: 'Above a slowly turning neutron star', correct: true, feedback: 'Strong gravity is fine. The space above its surface is empty, and the spin is small.' },
            { text: 'Inside the Sun', feedback: 'Matter is present there, so this vacuum solution does not apply.' },
            { text: 'Outside a fast-spinning black hole', feedback: 'Rotation breaks the symmetry and needs another solution.' }
          ]
        },
        reveal: 'Conditions first, formulas second. Change them and you need a different solution.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Compare held clocks with $d\tau = \sqrt{1 - r_s/r}\,dt$.`,
          S`Separate the coordinate blow-up at $r_s$ from the real one at $r = 0$.`,
          'State the conditions before you use the solution.'
        ]
      }
    ]
  });

})();
