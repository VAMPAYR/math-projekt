/* Card lessons for the module "landau-advanced-fields". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-advanced-fields', topicId, spec);

  /* Static line drawings. They take the text color, so both themes work. */
  const draw = (label, inner, caption) => ({ html: S`<svg viewBox="0 0 320 140" role="img" aria-label="${label}" style="display:block;width:100%;max-width:340px;height:auto;margin:0 auto" fill="none" stroke="currentColor" stroke-width="2" font-size="15">${inner}</svg>`, caption });
  const say = (x, y, text) => S`<text x="${x}" y="${y}" fill="currentColor" stroke="none" text-anchor="middle">${text}</text>`;
  const arrow = (x1, y, x2) => S`<path d="M${x1} ${y}H${x2}M${x2 - 8} ${y - 5}L${x2} ${y}L${x2 - 8} ${y + 5}"/>`;
  const dots = (xs, ys) => xs.map(x => ys.map(y => S`<circle cx="${x}" cy="${y}" r="3.5" fill="currentColor" stroke="none"/>`).join('')).join('');
  const beam = x2 => [35, 60, 85, 110].map(y => arrow(12, y, x2)).join('');

  /* The band of directions between two angles on the unit sphere, seen from the side. */
  const bandPicture = draw('A sphere of directions around the target. A thin band of directions circles the beam axis.', S`<circle cx="120" cy="72" r="62"/><path d="M12 72H58M120 72H270" stroke-dasharray="4 5"/><path d="M262 67L270 72L262 77"/><path d="M167.5 32.1L158.2 23.1A8 48.9 0 0 1 158.2 120.9L167.5 111.9A7 39.9 0 0 0 167.5 32.1Z" fill="currentColor" fill-opacity="0.2"/><path d="M120 72L167.5 32.1M140 72A20 20 0 0 0 135.3 59.1"/>` + say(150, 68, 'θ') + say(236, 94, 'beam axis') + say(212, 24, 'band dθ') + say(134, 46, '1'));

  /* A grazing path drawn to scale for b = 2.24 R: r = p/(1 + e cos), e = 1.5, periapsis on the surface. */
  const graze = Array.from({ length: 30 }, (_, i) => { const f = (116 - 4 * i) * Math.PI / 180, r = 75 / (1 + 1.5 * Math.cos(f)), a = f + Math.acos(2 / 3); return `${i ? 'L' : 'M'}${(220 + r * Math.cos(a)).toFixed(1)} ${(90 - r * Math.sin(a)).toFixed(1)}`; }).join('');

  register('advanced-scattering-cross-sections', {
    objective: S`Turn a cross section, a beam flux, and a detector direction into a count rate.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'aim',
        title: 'Aim past the center',
        body: S`A fixed center repels the particle. Drag the aiming height $b$, then press Shoot.`,
        figure: { widget: 'mech.scattering', params: { b: 1.8, E: 2 }, controls: ['clock', 'rewind'] },
        answer: { kind: 'manipulate', goal: { named: 'right' }, prompt: S`Choose $b$ so the particle leaves at a right angle to its first direction.` },
        reveal: S`At $2$ J the right angle needs $b = 0.5$ m. A closer aim meets a stronger push, so it turns further.`
      },
      {
        type: 'predict', id: 'faster',
        title: 'Fire a faster particle',
        body: S`The aim stays at $b = 0.5$ m. The energy rises from $2$ J to $4$ J.`,
        question: 'How does the final turn change?',
        figure: { widget: 'mech.scattering', params: { b: 0.5, E: 2, clock: 0.7 }, controls: [], readout: false },
        then: { set: { E: 4 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It turns less', correct: true, feedback: S`The faster particle gives the force less time to act. The turn drops from $90^\circ$ to about $53^\circ$.` },
            { text: 'It turns more', feedback: S`The force at each distance is unchanged, and the particle passes through it sooner.` },
            { text: S`It stays $90^\circ$`, feedback: S`The aim alone does not fix the angle. The energy matters too.` }
          ]
        },
        reveal: S`The angle depends on both aim and energy. For this force, $\tan(\theta/2) = 1/(Eb)$ with $E$ in joules and $b$ in meters.`
      },
      {
        type: 'check', id: 'disk',
        title: 'Size up the target',
        body: S`At $2$ J, every particle aimed within $0.5$ m of the axis turns by more than $90^\circ$.`,
        question: S`What area of the incoming beam is that, in m²?`,
        figure: { widget: 'mech.scattering', params: { b: 0.5, E: 2 }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [0.785], tolerance: 0.01, unit: 'm²', verify: () => Math.PI * 0.5 ** 2,
          feedback: {
            0.5: S`That is the radius. The particles fill a disk, so take $\pi b^2$.`,
            0.25: S`That is $b^2$. A disk has area $\pi b^2$.`,
            3.14: S`That is the circumference $2\pi b$. You need the area inside the circle.`
          }
        },
        reveal: S`The area is $\pi (0.5)^2 \approx 0.785$ m². Any particle arriving inside this disk bounces back.`
      },
      {
        type: 'idea', id: 'sigma',
        title: 'An area that counts events',
        body: S`That area is a <strong>cross section</strong> $\sigma$. Let the flux $J$ be the particles crossing each m² each second. One target then gives $R = J\sigma$ events per second.`,
        figure: draw('A uniform beam of arrows meets a target. Only the arrows inside a disk of area sigma count.', beam(150) + S`<ellipse cx="180" cy="72" rx="16" ry="34" fill="currentColor" fill-opacity="0.15"/><circle cx="180" cy="72" r="5" fill="currentColor"/>` + say(180, 130, 'area σ') + say(50, 20, 'flux J') + arrow(204, 60, 290) + say(262, 45, 'events'), S`$\sigma$ is an effective area for one chosen outcome. It need not be the size of the object.`)
      },
      {
        type: 'check', id: 'foil',
        title: 'Count a thin foil',
        body: S`A beam of $J = 10^{13}$ particles per m² per second lights $N = 5 \times 10^{18}$ nuclei. Each has $\sigma = 2 \times 10^{-28}$ m².`,
        question: 'How many events happen each second?',
        figure: draw('A beam crosses a thin foil holding many nuclei.', beam(130) + S`<rect x="140" y="18" width="16" height="110"/>` + dots([148], [30, 52, 74, 96, 116]) + say(230, 76, 'thin foil')),
        answer: {
          kind: 'choice',
          options: [
            { text: S`$10^4$`, correct: true, feedback: S`All three factors are there: targets, flux, and area.` },
            { text: S`$2 \times 10^{-15}$`, feedback: S`That is the rate for one nucleus. The beam lights $N$ of them.` },
            { text: S`$5 \times 10^{31}$`, feedback: S`That is $NJ$. Multiply by the cross section so the units become events per second.` }
          ]
        },
        reveal: S`$R = NJ\sigma = 10^4$ per second. Check the units: a count, times $\mathrm{m^{-2}s^{-1}}$, times $\mathrm{m^2}$, gives $\mathrm{s^{-1}}$. The foil is thin, so no nucleus hides another.`
      },
      {
        type: 'check', id: 'patch',
        title: 'Catch a patch of directions',
        body: S`A detector of area $A$ faces the source at distance $r$. It covers $\Delta\Omega \approx A/r^2$ steradians. All directions make $4\pi$.`,
        question: S`Events leave equally in all directions, $100$ per second. How many does a $0.01$ m² detector at $2$ m count each hour?`,
        figure: draw('A source at the left and a small detector of area A at distance r.', S`<circle cx="50" cy="70" r="6" fill="currentColor"/><path d="M50 70L260 40M50 70L260 100" stroke-dasharray="4 5"/><rect x="256" y="40" width="10" height="60" fill="currentColor" fill-opacity="0.2"/><path d="M50 118H260M50 112v12M260 112v12"/>` + say(155, 136, 'r = 2 m') + say(294, 75, 'A')),
        answer: {
          kind: 'number', accept: [72], tolerance: 1, unit: 'per hour', verify: () => 100 * 3600 * (0.01 / 2 ** 2) / (4 * Math.PI),
          feedback: {
            900: S`That treats $\Delta\Omega$ as the fraction caught. The fraction is $\Delta\Omega / 4\pi$.`,
            0.02: S`That is the count per second. One hour is $3600$ s.`,
            143: S`The solid angle uses $A/r^2$. Divide by the distance twice.`
          }
        },
        reveal: S`$\Delta\Omega = 0.01/4 = 0.0025$ sr. The rate is $100 \times \frac{0.0025}{4\pi} \approx 0.020$ per second, about $72$ per hour.`
      },
      {
        type: 'derive', id: 'ring-band',
        title: 'From aim to angle',
        body: S`This force has $U = k/r$ with $k = 2$ J m. Orbit theory gives $b = (k/2E)\cot(\theta/2)$.`,
        figure: { widget: 'mech.scattering', params: { b: 1.2, E: 2, clock: 1 }, controls: [], readout: false },
        steps: [
          { text: S`Particles aimed between $b$ and $b + db$ fill a ring of area $2\pi b\,|db|$.`, why: S`The incoming beam is uniform.` },
          { text: S`They leave between $\theta$ and $\theta + d\theta$, a band of solid angle $2\pi \sin\theta\,|d\theta|$.`, why: S`Nothing changes if you turn the setup about the beam axis.` },
          { ask: 'Ring and band hold the same particles. What area goes into each steradian?', tex: S`\frac{d\sigma}{d\Omega} = \frac{b}{\sin\theta}\left|\frac{db}{d\theta}\right|`, why: S`Counting. Here each angle comes from one aim only.` },
          { tex: S`\frac{d\sigma}{d\Omega} = \left(\frac{k}{4E}\right)^2 \frac{1}{\sin^4(\theta/2)}`, why: S`Insert $b(\theta)$ and use $\sin\theta = 2\sin(\theta/2)\cos(\theta/2)$. Since $k/E$ is a length, the result is an area.` }
        ]
      },
      {
        type: 'check', id: 'forward',
        title: 'Compare two directions',
        body: S`Use $d\sigma/d\Omega \propto 1/\sin^4(\theta/2)$ at one fixed energy.`,
        question: S`How many times as many particles per steradian go to $30^\circ$ as to $90^\circ$?`,
        answer: { kind: 'estimate', min: 1, max: 100, step: 1, value: 56, tolerance: 8, unit: 'times', verify: () => (Math.sin(Math.PI / 4) / Math.sin(Math.PI / 12)) ** 4 },
        hint: S`$\sin 45^\circ \approx 0.707$ and $\sin 15^\circ \approx 0.259$.`,
        reveal: S`The ratio is $(0.707/0.259)^4 \approx 56$. Gentle turns are far more common than sharp ones, because distant aims fill large rings.`
      },
      {
        type: 'check', id: 'assemble',
        title: 'Build a detector rate',
        body: S`A detector accepts the set of directions $D$. Here $\theta$ is measured from the beam.`,
        question: 'Fill in the two missing factors.',
        figure: bandPicture,
        answer: {
          kind: 'slots',
          template: S`$R_D = NJ\int_D$ {0} $d\Omega$, with $d\Omega =$ {1} $d\theta\,d\phi$.`,
          tiles: [S`$\frac{d\sigma}{d\Omega}$`, S`$\sigma_{\rm tot}$`, S`$\sin\theta$`, S`$\cos\theta$`],
          solution: [S`$\frac{d\sigma}{d\Omega}$`, S`$\sin\theta$`],
          feedback: {
            '0:$\\sigma_{\\rm tot}$': S`The total has already been summed over all directions. It cannot say what reaches $D$.`,
            '1:$\\cos\\theta$': S`A circle of directions at angle $\theta$ has radius $\sin\theta$ on the unit sphere.`
          }
        },
        reveal: S`Integrate the angular distribution over the directions you accept, then multiply by targets and flux.`
      },
      {
        type: 'define', id: 'differential',
        title: 'Differential cross section',
        term: 'Differential cross section',
        symbol: S`$\dfrac{d\sigma}{d\Omega} = \dfrac{dR}{N J\, d\Omega}$`,
        statement: S`The event rate into a small solid angle $d\Omega$, per target and per unit incident flux. Its unit is m² per steradian.`,
        hypotheses: ['The beam has one energy and a uniform flux.', 'The target is thin: every scatterer sees the same flux.', 'Targets act independently.', 'The detector counts every event and no background.']
      },
      {
        type: 'counterexample', id: 'thick',
        title: 'Double the foil',
        claim: 'Doubling the number of targets doubles the number of hits.',
        body: S`A share $1 - e^{-n\sigma x}$ of the beam interacts in thickness $x$, with $n$ targets per m³. Start at $n\sigma x = 1$.`,
        question: S`Double $x$. By what factor does the number of hits grow?`,
        figure: draw('A beam enters a thick slab and thins out as it goes.', [35, 60, 85, 110].map(y => arrow(12, y, 90)).join('') + S`<rect x="100" y="18" width="150" height="110"/>` + dots([115, 140], [30, 50, 70, 90, 115]) + dots([185], [40, 80, 105]) + dots([232], [60]) + arrow(258, 72, 306), 'Each hit, a dot, takes a particle out of the beam.'),
        answer: {
          kind: 'number', accept: [1.37], tolerance: 0.02, verify: () => (1 - Math.exp(-2)) / (1 - Math.exp(-1)),
          feedback: {
            2: S`That holds when $n\sigma x$ is small. Here the back layers receive a weakened beam.`,
            0.86: S`That is the new share of the beam. Divide it by the old share, $0.63$.`
          }
        },
        reveal: S`The share goes from $0.63$ to $0.86$, a factor of $1.37$.`,
        drops: 'Only the thin-target assumption fails. The cross section of each nucleus is unchanged.'
      },
      {
        type: 'limits', id: 'small-angle',
        title: 'Look straight ahead',
        body: S`For this force, $d\sigma/d\Omega \propto 1/\sin^4(\theta/2)$. As $\theta \to 0$, it grows like $1/\theta^4$.`,
        question: 'What does this say about the total cross section?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Infinite: even distant aims turn a little', correct: true, feedback: S`The force never ends, so every aim is deflected. The angle integral diverges.` },
            { text: 'Equal to the area of the center', feedback: S`The force acts at a distance. The center is a point here.` },
            { text: 'Zero, since forward particles barely turn', feedback: S`A tiny turn is still a turn. These particles are the most numerous.` }
          ]
        },
        reveal: S`In an atom, electrons screen the nuclear charge. Quantum scattering from the screened force then gives a finite total.`,
        tests: [
          { name: 'Head on', result: S`At $\theta = \pi$ the value is $(k/4E)^2$, finite and smallest.` },
          { name: 'Fast particles', result: S`Doubling $E$ divides $d\sigma/d\Omega$ by four at every angle.` }
        ]
      },
      {
        type: 'check', id: 'gravity',
        title: 'Catch a passing asteroid',
        body: S`Far away an asteroid moves at $v = 5.6$ km/s. The planet has radius $R$ and escape speed $v_{\rm esc} = 11.2$ km/s. Aimed a distance $b$ to the side, the asteroid just grazes the planet if $bv = R v_s$. Here $v_s$ is its speed at the surface, with $v_s^2 = v^2 + v_{\rm esc}^2$.`,
        question: S`The capture cross section $\pi b^2$ is how many times $\pi R^2$?`,
        figure: draw('A path aimed far above the planet bends inward and grazes the surface.', S`<circle cx="220" cy="90" r="30" fill="currentColor" fill-opacity="0.15"/><path d="${graze}" stroke-width="3"/><circle cx="240" cy="67.6" r="4" fill="currentColor"/><path d="M12 23H308M12 90H190M36 23V90" stroke-dasharray="4 5"/>` + say(50, 66, 'b') + say(220, 98, 'R') + say(262, 16, 'straight aim')),
        answer: {
          kind: 'number', accept: [5], tolerance: 0, unit: 'times', verify: () => 1 + (11.2 / 5.6) ** 2,
          feedback: {
            4: S`That is $(v_{\rm esc}/v)^2$. The planet's own disk adds $1$.`,
            3: S`Square the speeds before adding: $v_s^2 = v^2 + v_{\rm esc}^2$.`,
            2.236: S`That is $b/R$. The area grows as its square.`
          }
        },
        reveal: S`$b^2/R^2 = 1 + (11.2/5.6)^2 = 5$. Angular momentum and energy conservation turn gravity into a larger effective target. This assumes a point-like asteroid and no atmosphere.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read a cross section as an effective area, and get a rate from $R = NJ\sigma$.`,
          S`Integrate $d\sigma/d\Omega$ over a detector's solid angle.`,
          'Say when a count stops being proportional to thickness.'
        ]
      }
    ]
  });

  /* The decaying Green function of -d2/dx2 + m2, drawn for m = 1 on -4..4. */
  const tent = Array.from({ length: 81 }, (_, i) => { const x = i / 10 - 4; return `${i ? 'L' : 'M'}${(160 + 36 * x).toFixed(1)} ${(112 - 80 * Math.exp(-Math.abs(x))).toFixed(1)}`; }).join('');
  const tentPicture = draw('A sharp peak at the source that falls off exponentially on both sides.', S`<path d="M10 112H310"/><path d="${tent}" stroke-width="3"/><path d="M160 138V114M154 122L160 114L166 122"/>` + say(212, 134, 'unit force') + say(196, 36, 'G(x)'));

  /* Two strips of equal area under 1/q, and the same integral for two masses. */
  const strip = (a, b) => `M${a} 118` + Array.from({ length: 21 }, (_, i) => { const q = a + (b - a) * i / 20; return `L${q.toFixed(1)} ${(118 - 3800 / q).toFixed(1)}`; }).join('') + `L${b} 118Z`;
  const stripPicture = draw('A falling curve with a tall narrow strip on the left and a low wide strip on the right.', S`<path d="M20 118H312M20 8V118"/><path d="${strip(40, 80)}${strip(150, 300)}" fill="currentColor" fill-opacity="0.2"/><path d="${Array.from({ length: 28 }, (_, i) => { const q = 36 + 10 * i; return `${i ? 'L' : 'M'}${q} ${(118 - 3800 / q).toFixed(1)}`; }).join('')}" stroke-width="3"/>` + say(62, 136, '10 to 100') + say(225, 136, '1000 to 10000') + say(118, 60, '1/q'), 'A sketch, not to scale.');
  const grown = m => Array.from({ length: 36 }, (_, i) => { const t = i / 5 - 2; return `${i ? 'L' : 'M'}${(30 + 38 * (t + 2)).toFixed(1)} ${(118 - 20 * 0.5 * Math.log(1 + Math.exp(2 * t) / (m * m))).toFixed(1)}`; }).join('');
  const gapPicture = draw('Two curves grow with the cutoff. Far out they run side by side with a constant gap.', S`<path d="M20 118H312M20 8V118"/><path d="${grown(1)}" stroke-width="3"/><path d="${grown(5)}" stroke-width="3" stroke-dasharray="7 5"/><path d="M264 36V65"/>` + say(184, 42, 'I(Λ, m)') + say(284, 98, 'I(Λ, 5m)') + say(276, 52, '?') + say(292, 136, 'ln Λ'));

  register('advanced-propagators-and-cutoffs', {
    objective: S`Build a response from point responses, and remove a cutoff by comparing two quantities.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'push',
        title: 'Push a held string',
        body: S`A tight string is held at both ends. One unit push lifts it. Move the push along the string.`,
        figure: { widget: 'field.green-response', params: { xi: 0.2, x: 0.7 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: 'Place the push so that it lifts the string as high as possible.' },
        reveal: S`A push at the middle lifts the string most. Near a held end the support takes most of the force.`
      },
      {
        type: 'predict', id: 'swap',
        title: 'Trade places',
        body: S`The push is at $0.3$. You read the height at $0.6$. Now the two positions trade places.`,
        question: 'What happens to the height you read?',
        figure: { widget: 'field.green-response', params: { xi: 0.3, x: 0.6 }, controls: [], readout: false },
        then: { set: { xi: 0.6, x: 0.3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays the same', correct: true, feedback: S`Both readings equal $0.12$. The response from source to reader is symmetric.` },
            { text: 'It grows', feedback: S`The push moved toward the middle, but the reading point moved toward an end. The two effects cancel exactly.` },
            { text: 'It shrinks', feedback: S`The reading point moved toward an end, but the push moved toward the middle. The effects cancel exactly.` }
          ]
        },
        reveal: S`Call the height at $x$ from a unit push at $\xi$ by the name $G(x, \xi)$. Here $G(x,\xi) = G(\xi,x)$. The symmetry comes from a symmetric operator with symmetric end conditions.`
      },
      {
        type: 'discover', id: 'many',
        title: 'Build a load from pushes',
        body: S`A smooth load is replaced by a few point pushes. Their tents add. Use more pushes.`,
        figure: { widget: 'field.green-response', params: { load: 'uniform', n: 2 }, controls: ['n'] },
        answer: { kind: 'manipulate', goal: { named: 'smooth' }, prompt: S`Use enough pushes to come within $1\%$ of the smooth load.` },
        reveal: S`Each push adds its own tent, because the string equation is linear. With ever more, ever smaller pushes, the sum becomes an integral.`
      },
      {
        type: 'idea', id: 'green',
        title: 'The Green function',
        body: S`The string obeys $Lu = s$ with $L = -d^2/dx^2$, where $s$ is the load per meter over the tension. The <strong>Green function</strong> answers one point source, $LG = \delta$. The point answers add: $u(x) = \int G(x,y)\,s(y)\,dy$.`,
        figure: { widget: 'field.green-response', params: { load: 'uniform', n: 8 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'check', id: 'spring',
        title: 'Add springs under the string',
        body: S`Now the string is endless, and springs under it pull it back: $L = -d^2/dx^2 + m^2$. The decaying answer is $G = e^{-m|x|}/(2m)$.`,
        question: S`With $m = 5\ \mathrm{m^{-1}}$, what is $G$ at $x = 0.2$ m, in meters?`,
        figure: tentPicture,
        answer: {
          kind: 'number', accept: [0.0368], tolerance: 0.0008, unit: 'm', verify: () => Math.exp(-5 * 0.2) / (2 * 5),
          feedback: {
            0.1: S`That is $G(0) = 1/(2m)$. At $0.2$ m it has fallen by $e^{-1}$.`,
            0.368: S`That is the factor $e^{-1}$. Divide by $2m$.`,
            0.0736: S`You divided by $m$. The formula divides by $2m$.`
          }
        },
        reveal: S`$m|x| = 1$, so $G = e^{-1}/10 \approx 0.0368$ m. The length $1/m = 0.2$ m sets how far a push is felt.`
      },
      {
        type: 'derive', id: 'jump',
        title: 'Where the kink comes from',
        body: S`Solve $-G'' + m^2 G = \delta(x)$ with $G \to 0$ far away.`,
        figure: tentPicture,
        steps: [
          { tex: S`-G'' + m^2 G = 0 \quad (x \ne 0)`, why: S`The source sits only at $x = 0$.` },
          { tex: S`G = A\, e^{-m|x|}`, why: S`Decay on both sides, and continuity at $0$.` },
          { ask: 'What does the delta source demand of the slope?', tex: S`G'(0^+) - G'(0^-) = -1`, why: S`Integrate the equation across a tiny interval. The $m^2 G$ part vanishes with the width.` },
          { tex: S`-mA - mA = -1 \;\Rightarrow\; A = \frac{1}{2m}`, why: S`Insert the two slopes.` }
        ]
      },
      {
        type: 'check', id: 'fourier',
        title: 'Turn derivatives into numbers',
        body: S`Use $\tilde G(k) = \int e^{-ikx} G(x)\,dx$, so that $G$ is built from waves $e^{ikx}$. Apply $L$ to one wave.`,
        question: 'Fill in the two factors.',
        answer: {
          kind: 'slots',
          template: S`$L\,e^{ikx} =$ {0} $e^{ikx}$, so $\tilde G(k) =$ {1}.`,
          tiles: [S`$(k^2 + m^2)$`, S`$\dfrac{1}{k^2 + m^2}$`, S`$(m^2 - k^2)$`, S`$\dfrac{1}{m^2 - k^2}$`],
          solution: [S`$(k^2 + m^2)$`, S`$\dfrac{1}{k^2 + m^2}$`],
          feedback: {
            '0:$(m^2 - k^2)$': S`Two derivatives give $(ik)^2 = -k^2$. The operator carries another minus sign.`,
            '1:$\\dfrac{1}{m^2 - k^2}$': S`Invert the factor from the first blank, including its sign.`
          }
        },
        reveal: S`In Fourier space $L$ is multiplication by $k^2 + m^2$, and its inverse is $1/(k^2+m^2)$. In field theory such an inverse is called a propagator. This one is a static, one-dimensional model.`
      },
      {
        type: 'define', id: 'definition',
        title: 'What G must satisfy',
        term: 'Green function',
        symbol: S`$L_x\, G(x,y) = \delta(x - y)$`,
        statement: S`The response at $x$ to a unit point source at $y$. It gives $u(x) = \int G(x,y)\,s(y)\,dy$ as the solution of $Lu = s$.`,
        hypotheses: [S`$L$ is linear.`, S`Boundary conditions are stated, and they fix one solution.`, S`The source $s$ is localized enough for the integral to exist.`]
      },
      {
        type: 'counterexample', id: 'ends',
        title: 'Keep the distance',
        claim: 'The response depends only on the distance between source and reading point.',
        body: S`On the held string, a point $x \le \xi$ has $G(x,\xi) = x(1-\xi)$. A push at $0.3$ read at $0.1$ gives $0.07$.`,
        question: S`Now push at $0.6$ and read at $0.4$. What is the height?`,
        figure: { widget: 'field.green-response', params: { xi: 0.3, x: 0.1 }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [0.16], tolerance: 0.001, verify: () => 0.4 * (1 - 0.6),
          feedback: {
            0.07: S`That assumes only the distance matters. Put $x = 0.4$ and $\xi = 0.6$ into the formula.`,
            0.24: S`That is $\xi x$. The formula is $x(1 - \xi)$.`
          }
        },
        reveal: S`$0.4 \times 0.4 = 0.16$, more than twice $0.07$ at the same distance.`,
        drops: S`Shift symmetry needs an endless, uniform line. Held ends break it.`
      },
      {
        type: 'check', id: 'decades',
        title: 'An area that never ends',
        body: S`At large $q$, the integrand $q/(q^2+m^2)$ behaves like $1/q$. Think of its area one factor of ten at a time.`,
        question: S`Which strip under $1/q$ has more area?`,
        figure: stripPicture,
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: 'From 10 to 100', feedback: S`The curve is higher here, yet the strip is narrower. The area is $\ln(100/10) = \ln 10$.` },
            { text: 'From 1000 to 10000', feedback: S`This strip is wider, yet the curve is lower. The area is again $\ln 10$.` },
            { text: 'They are equal', correct: true, feedback: S`Both have area $\ln 10$. The area depends on the ratio of the ends.` }
          ]
        },
        reveal: S`Every factor of ten adds $\ln 10$. The decades never run out, so the total grows like a logarithm without limit.`
      },
      {
        type: 'check', id: 'cutoff',
        title: 'Stop at a cutoff',
        body: S`Stop at $\Lambda$: $I(\Lambda,m) = \int_0^\Lambda \dfrac{q\,dq}{q^2+m^2} = \tfrac12 \ln\dfrac{\Lambda^2+m^2}{m^2}$. Take $\Lambda$ and $m$ in the same units.`,
        question: S`About how large is $I$ when $\Lambda$ is $1000$ times $m$?`,
        answer: { kind: 'estimate', min: 0, max: 30, step: 0.1, value: 6.9, tolerance: 0.6, verify: () => 0.5 * Math.log(1000 ** 2 + 1) },
        hint: S`$\ln 10 \approx 2.3$.`,
        reveal: S`$\tfrac12 \ln 10^6 = 3 \ln 10 \approx 6.9$. A cutoff a million times larger still gives a modest number, about $20.7$. It never stops growing.`
      },
      {
        type: 'check', id: 'compare',
        title: 'Compare two masses',
        body: S`Each integral grows without bound. Subtract them at the same cutoff first, and only then let $\Lambda \to \infty$.`,
        question: S`What is $\lim\,[I(\Lambda,m) - I(\Lambda,5m)]$?`,
        figure: gapPicture,
        answer: {
          kind: 'number', accept: [1.609], tolerance: 0.01, verify: () => Math.log(5),
          feedback: {
            0: S`The growth with $\Lambda$ cancels, but the mass ratio stays behind.`,
            3.219: S`That is $\ln 25$. Keep the factor $\tfrac12$ in front of the logarithm.`,
            5: S`That is the mass ratio. The integral gives its logarithm.`
          }
        },
        reveal: S`The difference tends to $\ln 5 \approx 1.609$ as $\Lambda$ grows. Fixing one value at a reference mass, then predicting differences, is the idea behind renormalization. This toy integral is not a full field theory calculation.`
      },
      {
        type: 'limits', id: 'soft',
        title: 'Remove the springs',
        body: S`On the endless string, $G(0) = 1/(2m)$.`,
        question: S`What happens as $m \to 0$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'The lift grows without bound', correct: true, feedback: S`Nothing but tension resists the force, and no support is in reach.` },
            { text: 'The lift goes to zero', feedback: S`Weaker springs let the string move more, not less.` },
            { text: 'The held-string answer appears', feedback: S`This line has no ends. Held ends are a different boundary condition.` }
          ]
        },
        reveal: S`The decaying Green function needs $m > 0$. Changing the operator or the boundary changes $G$.`,
        tests: [
          { name: 'Units', result: S`$m$ is in $\mathrm{m^{-1}}$, so $G$ is in meters.` },
          { name: 'Logarithm', result: S`Its argument must be a pure number, such as $\Lambda/m$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Add point responses to get the response to any load.',
          S`Get $G$ from the jump condition or from $1/(k^2+m^2)$, and state the boundary conditions.`,
          'Subtract two cutoff integrals before removing the cutoff.'
        ]
      }
    ]
  });

  register('advanced-anisotropic-dielectrics', {
    objective: S`Use a permittivity tensor to find displacement, principal axes, and stored energy.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'along',
        title: 'Turn a field in a crystal',
        body: S`The crystal answers a field $\mathbf E$ with a displacement $\mathbf D$. Turn the field and watch both arrows.`,
        figure: { widget: 'field.dielectric', params: { look: 'crystal', turn: 25 }, controls: ['turn'] },
        answer: { kind: 'manipulate', goal: { named: 'along' }, prompt: S`Turn the field until $\mathbf D$ points the same way as $\mathbf E$.` },
        reveal: S`It happens only along two perpendicular lines, the <strong>principal axes</strong>. Anywhere else the crystal answers more strongly in one direction, so $\mathbf D$ leans toward it.`
      },
      {
        type: 'check', id: 'angle',
        title: 'Measure the lean',
        body: S`The relative permittivity is $3$ along the horizontal axis and $1.5$ along the vertical one. So $D_x = 3\epsilon_0 E_x$ and $D_y = 1.5\epsilon_0 E_y$. The field points at $45^\circ$.`,
        question: S`By how many degrees do $\mathbf D$ and $\mathbf E$ differ?`,
        figure: { widget: 'field.dielectric', params: { look: 'crystal', turn: 45 }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [18.4], tolerance: 0.2, unit: 'degrees', verify: () => 45 - Math.atan(1.5 / 3) * 180 / Math.PI,
          feedback: {
            26.6: S`That is the angle of $\mathbf D$ from the horizontal. Subtract it from $45^\circ$.`,
            22.5: S`The slope halves, and the angle does not. Compute $\arctan(1.5/3)$.`
          }
        },
        hint: S`Find the slope of $\mathbf D$.`,
        reveal: S`$\mathbf D$ has slope $1.5/3 = 0.5$, an angle of $26.6^\circ$. The difference is $18.4^\circ$.`
      },
      {
        type: 'predict', id: 'lean',
        title: 'Turn past halfway',
        body: S`The two arrows stand $18.4^\circ$ apart. The field now turns on from $45^\circ$ to $55^\circ$.`,
        question: S`What happens to the angle between $\mathbf D$ and $\mathbf E$?`,
        figure: { widget: 'field.dielectric', params: { look: 'crystal', turn: 45 }, controls: [], readout: true },
        then: { set: { turn: 55 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows a little', correct: true, feedback: S`$\mathbf D$ turns by only $9^\circ$ while $\mathbf E$ turns by $10^\circ$. The angle becomes $19.5^\circ$.` },
            { text: S`It shrinks, since $45^\circ$ is halfway`, feedback: S`The widest angle would lie at $45^\circ$ only for nearly equal permittivities.` },
            { text: S`It stays $18.4^\circ$`, feedback: S`The angle depends on direction. It is zero along both principal axes.` }
          ]
        },
        reveal: S`The angle is widest where $\tan\theta = \sqrt{3/1.5}$, near $54.7^\circ$. Beyond that it closes, and it reaches zero at the vertical axis.`
      },
      {
        type: 'idea', id: 'tensor',
        title: 'A tensor links them',
        body: S`In any axes, $D_i = \epsilon_0 \sum_j \epsilon_{ij} E_j$. The table $\epsilon_{ij}$ is the relative permittivity <strong>tensor</strong>, a table of pure numbers. Along principal axes it is diagonal.`,
        figure: { widget: 'field.dielectric', params: { look: 'crystal', turn: 45 }, controls: [], readout: true, locked: true }
      },
      {
        type: 'discover', id: 'diagonalize',
        title: 'Lab axes, crystal axes',
        body: S`Your lab axes sit askew to this crystal. Turn them.`,
        figure: { widget: 'field.tensor-rotate', params: { a: 2, b: 1, c: 2 }, controls: ['angle'] },
        answer: { kind: 'manipulate', goal: { named: 'principal' }, prompt: 'Turn the axes until the off-diagonal entries vanish.' },
        reveal: S`At $\pm 45^\circ$ the table is diagonal, with entries $3$ and $1$. The crystal did not change. Its components did.`
      },
      {
        type: 'check', id: 'components',
        title: 'Apply the table',
        body: S`Take $\boldsymbol\epsilon_r = \begin{pmatrix}2&1\\1&2\end{pmatrix}$ and a field $\mathbf E = (1, 0)$ V/m along a lab axis.`,
        question: S`Fill in $\mathbf D/\epsilon_0$ in V/m.`,
        answer: {
          kind: 'slots',
          template: S`$\mathbf D/\epsilon_0 = ($ {0} $,$ {1} $)$`,
          tiles: ['$2$', '$1$', '$3$', '$0$'],
          solution: ['$2$', '$1$'],
          feedback: {
            '1:$0$': S`The off-diagonal entry $\epsilon_{21} = 1$ gives $\mathbf D$ a second component.`,
            '0:$3$': S`$3$ is a principal value. It applies along $(1,1)$, not along the lab axis.`
          }
        },
        reveal: S`Read the first column: $(2, 1)$. A field along a lab axis gives a slanted $\mathbf D$.`
      },
      {
        type: 'discover', id: 'principal3d',
        title: 'Find the strongest direction',
        body: S`The same crystal in three dimensions. The figure writes $A$ for $\boldsymbol\epsilon_r$, so a field $\mathbf v$ gives $\mathbf D/\epsilon_0 = A\mathbf v$. Drag $\mathbf v$.`,
        figure: { widget: 'lab.eigenvectors', params: { preset: 'custom', a11: 2, a12: 1, a13: 0, a21: 1, a22: 2, a23: 0, a31: 0, a32: 0, a33: 1.5 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'largest' }, prompt: S`Point $\mathbf v$ where $\mathbf D$ is parallel to it and longest.` },
        reveal: S`The longest parallel response is along $(1,1,0)$, with value $3$. The other principal values are $1$ along $(1,-1,0)$ and $1.5$ along the third axis. These directions are eigenvectors.`
      },
      {
        type: 'define', id: 'law',
        title: 'The linear dielectric',
        term: 'Permittivity tensor',
        symbol: S`$\mathbf D = \epsilon_0 \boldsymbol\epsilon_r \mathbf E$`,
        statement: S`A constitutive law for matter. It is extra information, not one of Maxwell's equations.`,
        hypotheses: ['The response is linear in the field.', 'It is nondispersive and lossless.', S`$\boldsymbol\epsilon_r$ is real, symmetric, and positive definite.`, 'The medium is homogeneous.']
      },
      {
        type: 'derive', id: 'energy',
        title: 'Charge up the crystal',
        body: S`Raising the field from zero takes work $du = \mathbf E \cdot d\mathbf D$ per unit volume.`,
        figure: { widget: 'field.dielectric', params: { look: 'crystal', turn: 30 }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`du = \epsilon_0\, \mathbf E \cdot \boldsymbol\epsilon_r\, d\mathbf E`, why: S`Insert the linear law.` },
          { tex: S`du = \tfrac{\epsilon_0}{2}\, d\left(\mathbf E \cdot \boldsymbol\epsilon_r \mathbf E\right)`, why: S`The tensor is symmetric, so the two halves of the derivative are equal.` },
          { ask: 'Integrate from zero field.', tex: S`u = \tfrac12\, \mathbf E \cdot \mathbf D`, why: S`A total differential integrates the same way along every path. Units: J/m³.` },
          { tex: S`u = \tfrac{\epsilon_0}{2}\sum_i \epsilon_i E_i^2 > 0`, why: S`Use principal axes. Positive values make every nonzero field cost energy.` }
        ]
      },
      {
        type: 'counterexample', id: 'asymmetric',
        title: 'Break the symmetry',
        claim: S`Any linear law $\mathbf D = \epsilon_0 A\mathbf E$ stores an energy that depends only on the final field.`,
        body: S`Take $A = \begin{pmatrix}2&1\\0&2\end{pmatrix}$. Raise $E_x$ first, then $E_y$, to $1$ V/m each. The work is $3$ in units of $\epsilon_0\,(\mathrm{V/m})^2$.`,
        question: S`Now raise $E_y$ first, then $E_x$. What is the work, in the same units?`,
        figure: draw('Two routes in the field plane from zero to the point one one: across then up, and up then across.', S`<path d="M110 110H220V30"/><path d="M110 110V30H220" stroke-dasharray="6 5"/><circle cx="110" cy="110" r="4" fill="currentColor"/><circle cx="220" cy="30" r="4" fill="currentColor"/>` + say(70, 115, '(0, 0)') + say(260, 35, '(1, 1)') + say(165, 130, 'first route') + say(165, 20, 'second route')),
        answer: {
          kind: 'number', accept: [2], tolerance: 0, verify: () => 0.5 * 2 * 1 ** 2 + 0.5 * 2 * 1 ** 2,
          feedback: {
            3: S`That is the other order. Here $E_x$ is still zero while $E_y$ rises, so the entry $1$ does no work.`,
            2.5: S`That is $\tfrac12\mathbf E\cdot\mathbf D$ at the end. Its derivation needs a symmetric $A$. Add up $\mathbf E\cdot d\mathbf D$ along each leg.`
          }
        },
        hint: S`In each leg, only one component of $d\mathbf E$ is nonzero.`,
        reveal: S`Raising $E_y$ costs $1$, then $E_x$ costs $1$. The total $2$ differs from $3$, so the work depends on the route as well as on the final field.`,
        drops: 'Only symmetry was dropped. The symmetry of the tensor is what makes a stored energy possible.'
      },
      {
        type: 'limits', id: 'isotropic',
        title: 'Make the axes equal',
        body: S`Let both in-plane permittivities equal $\epsilon$.`,
        question: 'Which field directions are principal directions now?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Every direction in the plane', correct: true, feedback: S`The tensor is $\epsilon$ times the identity, so $\mathbf D$ always follows $\mathbf E$.` },
            { text: 'Only the two old axes', feedback: S`Those still work, and so does any other direction.` },
            { text: 'None', feedback: S`With equal values $\mathbf D = \epsilon_0\epsilon\mathbf E$, parallel for every field.` }
          ]
        },
        reveal: S`An isotropic medium is the special case with one number.`,
        tests: [
          { name: 'Double the field', result: S`$u$ grows four times while the law stays linear.` },
          { name: 'Real materials', result: S`Strong fields break linearity, and fast fields bring dispersion.` }
        ]
      },
      {
        type: 'check', id: 'graphite',
        title: 'Current in a layered solid',
        body: S`Current obeys the same kind of law, $\mathbf J = \boldsymbol\sigma\mathbf E$. Here conductivity along the layers is $100$ times that across them.`,
        question: S`The field is at $45^\circ$ to the layers. At what angle to the layers does $\mathbf J$ flow, in degrees?`,
        figure: draw('A stack of flat layers seen edge on, with an electric field arrow at 45 degrees to them.', S`<path d="M50 20H270M50 42H270M50 64H270M50 86H270M50 108H270M50 130H270" stroke-opacity="0.45"/><path d="M122 108L188 42M175 43L188 42L187 55" stroke-width="3"/>` + say(204, 38, 'E')),
        answer: {
          kind: 'number', accept: [0.57], tolerance: 0.03, unit: 'degrees', verify: () => Math.atan(1 / 100) * 180 / Math.PI,
          feedback: {
            45: S`That would need equal conductivities.`,
            0.01: S`That is the slope $J_\perp/J_\parallel$. Convert it to an angle.`,
            89.4: S`The better conducting direction is along the layers, so the current bends toward them.`
          }
        },
        reveal: S`The slope is $1/100$, so the angle is $\arctan 0.01 \approx 0.57^\circ$. The current runs almost along the layers.`
      },
      {
        type: 'check', id: 'recipe',
        title: 'From a table to the axes',
        question: 'Put the method in order.',
        answer: {
          kind: 'order',
          items: [
            S`Write $\boldsymbol\epsilon_r$ in the lab axes.`,
            S`Solve $\det(\boldsymbol\epsilon_r - \lambda I) = 0$ for the principal values.`,
            'Find the eigenvector for each value.',
            S`Split $\mathbf E$ into components along those axes.`,
            S`Multiply each component by its value to get $\mathbf D/\epsilon_0$.`
          ],
          feedback: {
            0: 'Start with the table you can measure.',
            1: 'Eigenvectors need their eigenvalues first.',
            2: 'You need the axes before you can split the field.',
            3: 'Multiply only after the field is split along the principal axes.'
          }
        },
        reveal: 'In principal axes the vector law becomes separate scalar laws.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Apply a permittivity tensor and explain why $\mathbf D$ leans away from $\mathbf E$.`,
          'Find principal axes as eigenvectors.',
          S`Compute $u = \tfrac12\mathbf E\cdot\mathbf D$ and say why symmetry is needed.`
        ]
      }
    ]
  });

  /* A transient that rings down under the envelope exp(-t/5), and a prism that spreads two colors. */
  const ring = Array.from({ length: 141 }, (_, i) => { const t = i / 5; return `${i ? 'L' : 'M'}${(20 + 10 * t).toFixed(1)} ${(70 - 55 * Math.exp(-0.2 * t) * Math.cos(2 * t)).toFixed(1)}`; }).join('');
  const ringPicture = draw('An oscillation that shrinks as time goes on.', S`<path d="M20 70H310M20 10V130"/><path d="${ring}" stroke-width="2.5"/>` + say(300, 90, 't') + say(120, 20, 'leftover swing'));
  const prism = draw('White light enters a glass prism and leaves as two beams, blue bent more than red.', S`<path d="M160 15L105 125H215Z"/><path d="M15 90L132 71L188 71"/><path d="M188 71L300 82"/><path d="M188 71L292 122" stroke-dasharray="6 4"/>` + say(40, 78, 'white') + say(290, 72, 'red') + say(255, 128, 'blue'));

  const wave = lag => Array.from({ length: 101 }, (_, i) => { const x = 20 + 2.8 * i; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(72 - 46 * (lag ? 0.62 : 1) * Math.cos((x - 20) / 24 - lag)).toFixed(1)}`; }).join('');
  const lagPicture = draw('Field and polarization against time. The polarization peaks a little after the field.', S`<path d="M20 72H310M20 12V132"/><path d="${wave(0)}" stroke-width="3"/><path d="${wave(0.9)}" stroke-width="3" stroke-dasharray="7 5"/>` + say(148, 20, 'E') + say(218, 38, 'P') + say(308, 90, 't'));
  const boundCharge = draw('A charge q on a spring fixed to a wall, with the field arrow pointing right.', S`<path d="M40 40V120M40 80H60L68 66L82 94L96 66L110 94L124 66L132 80H152"/><circle cx="170" cy="80" r="18" fill="currentColor" fill-opacity="0.15"/>` + arrow(200, 46, 280) + say(170, 85, 'q') + say(240, 34, 'E(t)') + say(104, 124, 'restoring force'));

  register('advanced-dispersion-lorentz', {
    objective: S`Explain how a damped resonance makes a material slow and absorb light at different frequencies.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'lag',
        title: 'Make a mass lag',
        body: S`A mass on a spring is pushed back and forth. Drag the point on the Height graph to change the push frequency.`,
        figure: { widget: 'field.oscillator-response', params: { w: 0.5, g: 0.15 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: 'Make the mass trail the push by a quarter cycle.' },
        reveal: S`It happens at the natural frequency. There the push always acts along the velocity, so it never takes energy back. Bound charges in matter behave this way under light.`
      },
      {
        type: 'predict', id: 'damp',
        title: 'Add more friction',
        body: S`Light shakes the bound charges of a medium at their natural frequency. The quantity $\mathrm{Im}\,\chi$, the red curve, measures absorption.`,
        question: S`The damping doubles. What happens to $\mathrm{Im}\,\chi$ at this frequency?`,
        figure: { widget: 'field.lorentz-line', params: { w: 2, g: 0.4 }, controls: [], readout: true },
        then: { set: { g: 0.8 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It halves', correct: true, feedback: S`At resonance the swing is limited by friction alone, so twice the friction gives half the swing.` },
            { text: 'It doubles', feedback: S`More friction wastes more per unit speed, yet the speed itself drops more.` },
            { text: 'It stays the same', feedback: S`Friction is the only thing limiting the swing at resonance.` }
          ]
        },
        reveal: S`At the natural frequency $\omega_0$ the peak height goes as $1/\gamma$, where $\gamma$ is the damping. The peak gets lower and also wider.`
      },
      {
        type: 'idea', id: 'chi',
        title: 'Susceptibility has two parts',
        body: S`The polarization is $P = \epsilon_0 \chi E$. The part of $P$ from $\mathrm{Re}\,\chi$ moves in step with the field. The part from $\mathrm{Im}\,\chi$ lags a quarter cycle and takes energy.`,
        figure: { widget: 'field.lorentz-line', params: { w: 1.6, g: 0.4 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'derive', id: 'oscillator',
        title: 'From Newton to the line shape',
        body: S`Model each bound charge $q$ as $\ddot x + \gamma\dot x + \omega_0^2 x = qE/m$. Write $E(t) = \mathrm{Re}(E_0 e^{-i\omega t})$.`,
        figure: boundCharge,
        steps: [
          { tex: S`x(t) = \mathrm{Re}\left(X e^{-i\omega t}\right)`, why: S`After the start-up motion dies, the charge follows the drive frequency.` },
          { tex: S`(\omega_0^2 - \omega^2 - i\gamma\omega)\,X = \frac{q E_0}{m}`, why: S`Each time derivative multiplies by $-i\omega$.` },
          { ask: 'There are N charges per unit volume. What is P?', tex: S`P = NqX = \epsilon_0 \chi E_0`, why: S`Definition of polarization as dipole moment per volume.` },
          { tex: S`\chi = \frac{\omega_p^2}{\omega_0^2 - \omega^2 - i\gamma\omega}, \quad \omega_p^2 = \frac{N q^2}{m\epsilon_0}`, why: S`Solve for $\chi$. Then $\epsilon_r = 1 + \chi$.` }
        ]
      },
      {
        type: 'discover', id: 'against',
        title: 'Make the charges disobey',
        body: S`Below resonance the charges follow the field. Now tune the light.`,
        figure: { widget: 'field.lorentz-line', params: { w: 1.2 }, controls: ['w'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'against' }, prompt: S`Make $\mathrm{Re}\,\chi$ negative.` },
        reveal: S`Above $\omega_0$ the drive is too fast to follow. Inertia wins and the charges swing against the field.`
      },
      {
        type: 'check', id: 'above',
        title: 'Drive it above the line',
        body: S`Take $\omega_0 = 2$, $\omega_p = 2$ and $\omega = 3$, all in rad/s. Damping is small enough to ignore here.`,
        question: S`What is $\mathrm{Re}\,\chi$?`,
        answer: {
          kind: 'number', accept: [-0.8], tolerance: 0.001, verify: () => 4 / (4 - 9),
          feedback: {
            0.8: S`The denominator is $\omega_0^2 - \omega^2$, which is negative here.`,
            4: S`That is the numerator $\omega_p^2$. Divide by $\omega_0^2 - \omega^2$.`,
            '-4': S`That divides by $\omega_0 - \omega$. Square both frequencies.`
          }
        },
        reveal: S`$\chi = 4/(4-9) = -0.8$, so $\epsilon_r = 0.2$.`
      },
      {
        type: 'check', id: 'signs',
        title: 'Which sign means loss?',
        body: S`Signs depend on the time convention. Physics does not.`,
        question: 'Fill in the blanks for a passive medium.',
        figure: lagPicture,
        answer: {
          kind: 'slots',
          template: S`With $e^{-i\omega t}$, $\mathrm{Im}\,\chi$ is {0}. With $e^{+i\omega t}$, it is {1}. The absorbed power is {2}.`,
          tiles: ['positive', 'negative', 'unchanged', 'reversed'],
          solution: ['positive', 'negative', 'unchanged'],
          feedback: {
            '0:negative': S`The damping term is $-i\gamma\omega$ in the denominator, which makes $\mathrm{Im}\,\chi$ positive.`,
            '1:positive': S`Swapping $i$ for $-i$ in the waves swaps the sign of $\mathrm{Im}\,\chi$ too.`,
            '2:reversed': S`A passive medium always takes energy, however you write the waves.`
          }
        },
        reveal: S`Always state the convention beside the formula. Here it is $e^{-i\omega t}$.`
      },
      {
        type: 'define', id: 'definition',
        title: 'The Lorentz model',
        term: 'Lorentz susceptibility',
        symbol: S`$\chi(\omega) = \dfrac{\omega_p^2}{\omega_0^2 - \omega^2 - i\gamma\omega}$`,
        statement: S`The steady response of one kind of damped bound charge, with fields written as $e^{-i\omega t}$.`,
        hypotheses: ['The restoring force and response are linear.', S`$\gamma > 0$, and the start-up motion has died away.`, 'Each charge feels the applied average field.', 'The field varies little over one oscillator, and the medium is uniform and isotropic.']
      },
      {
        type: 'check', id: 'water',
        title: 'Heat water with microwaves',
        body: S`Averaged over a cycle, $\bar p = \tfrac12 \omega \epsilon_0\, \mathrm{Im}\,\chi\, |E_0|^2$. Here $E_0$ is the peak field. This holds for any linear medium, including water.`,
        question: S`Take $\omega = 1.5\times 10^{10}$ rad/s, $\mathrm{Im}\,\chi = 10$, $E_0 = 1000$ V/m and $\epsilon_0 = 8.85\times10^{-12}$ F/m. What is $\bar p$ in kW/m³?`,
        answer: {
          kind: 'number', accept: [664], tolerance: 6, unit: 'kW/m³', verify: () => 0.5 * 1.5e10 * 8.85e-12 * 10 * 1000 ** 2 / 1000,
          feedback: {
            1328: S`Keep the $\tfrac12$. It comes from averaging a squared cosine over a cycle.`,
            0.664: S`The power grows with $E_0^2$, so square $1000$.`
          }
        },
        reveal: S`About $660$ kW/m³. The units are $\mathrm{s^{-1}\cdot F/m \cdot V^2/m^2 = W/m^3}$.`
      },
      {
        type: 'counterexample', id: 'switch-on',
        title: 'Switch the light on',
        claim: S`The formula $\chi(\omega)$ gives the response from the instant the light starts.`,
        body: S`At switch-on the charge also has a leftover free swing. Its height falls as $e^{-\gamma t/2}$. Take $\gamma = 0.4\ \mathrm{s^{-1}}$.`,
        question: S`After how many seconds is the leftover down to $1\%$?`,
        figure: ringPicture,
        answer: {
          kind: 'number', accept: [23], tolerance: 0.5, unit: 's', verify: () => 2 * Math.log(100) / 0.4,
          feedback: {
            11.5: S`That uses $e^{-\gamma t}$, which is how the energy falls. The height falls half as fast.`,
            4.6: S`That is $\ln 100$. Divide by $\gamma/2 = 0.2$.`
          }
        },
        reveal: S`$t = 2\ln 100/\gamma \approx 23$ s. Until then the response is not the steady one.`,
        drops: 'Only the steady-state assumption fails. The oscillator itself is unchanged.'
      },
      {
        type: 'discover', id: 'width',
        title: 'Find the edge of the line',
        body: S`Absorbed power peaks near $\omega_0$. Tune down or up until it is half the peak.`,
        figure: { widget: 'field.lorentz-line', params: { w: 1.2, g: 0.4 }, controls: ['w'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Set the light to half of the peak absorption.' },
        reveal: S`The half-power points lie about $\gamma/2$ on each side. So the line is about $\gamma$ wide. A long-lived oscillation makes a sharp line.`
      },
      {
        type: 'check', id: 'prism',
        title: 'Why blue bends more',
        body: S`Clear glass absorbs in the ultraviolet, so visible light lies below that resonance.`,
        question: 'Why does glass bend blue light more than red?',
        figure: prism,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Blue is nearer resonance, so $\mathrm{Re}\,\chi$ is larger`, correct: true, feedback: S`Below resonance $\mathrm{Re}\,\chi$ rises with frequency, and so does the index.` },
            { text: 'Glass absorbs much more blue light', feedback: S`Clear glass absorbs very little of either. Bending comes from the real part.` },
            { text: S`Charges swing against blue light`, feedback: S`That happens above resonance. Visible light is below it.` }
          ]
        },
        reveal: S`This rise of the index with frequency is called normal dispersion.`
      },
      {
        type: 'limits', id: 'fast',
        title: 'Very fast light',
        body: S`Let $\omega$ grow far beyond $\omega_0$ and $\gamma$.`,
        question: S`What does $\chi$ approach?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$, from the negative side`, correct: true, feedback: S`$\chi \approx -\omega_p^2/\omega^2$. Inertia keeps the charges almost still.` },
            { text: S`$\omega_p^2/\omega_0^2$`, feedback: S`That is the value at $\omega = 0$.` },
            { text: 'A large positive number', feedback: S`The $\omega^2$ in the denominator dominates and is negative.` }
          ]
        },
        reveal: S`Matter becomes nearly transparent to very fast fields in this model.`,
        tests: [
          { name: 'Slow light', result: S`$\chi(0) = \omega_p^2/\omega_0^2$, real and positive.` },
          { name: 'Units', result: S`Every term in the denominator is in $\mathrm{s^{-2}}$, so $\chi$ is a pure number.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Derive $\chi(\omega)$ from a damped, driven charge.`,
          S`Read $\mathrm{Re}\,\chi$ as refraction and $\mathrm{Im}\,\chi$ as absorption, with the sign convention stated.`,
          'Say when the steady formula does not apply yet.'
        ]
      }
    ]
  });

  register('advanced-running-couplings', {
    objective: S`Solve a model running coupling, keep it consistent across reference scales, and say where it fails.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'zoom',
        title: 'Zoom in on a charge',
        body: S`The ring is the region your probe takes in. Raise the scale $\mu$ and watch the strength $g$.`,
        figure: { widget: 'field.running-coupling', params: { g0: 0.2, b: 1, L: 0 }, controls: ['L'] },
        answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: 'Raise the scale until the coupling has doubled.' },
        reveal: S`A higher scale probes a shorter distance. In this model the cloud hides less of the central charge there, so the measured strength is larger.`
      },
      {
        type: 'predict', id: 'flip',
        title: 'Change one sign',
        body: S`The coefficient $b$ changes from $+1$ to $-1$. The zoom stays at $\ln(\mu/\mu_0) = 3$, with $g_0 = 0.2$ at $\mu_0$.`,
        question: S`What is $g$ at this zoom now?`,
        figure: { widget: 'field.running-coupling', params: { g0: 0.2, b: 1, L: 3 }, controls: [], readout: false },
        then: { set: { b: -1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Below 0.2', correct: true, feedback: S`With $b < 0$ the coupling fades at short distance. Here it is $0.125$.` },
            { text: 'Still 0.5', feedback: S`That belongs to $b = +1$. The sign changes the denominator from $0.4$ to $1.6$.` },
            { text: 'Negative', feedback: S`The denominator grows, so $g$ shrinks toward zero and stays positive.` }
          ]
        },
        reveal: S`The sign of $b$ decides the direction of running.`
      },
      {
        type: 'idea', id: 'reference',
        title: 'A number needs a scale',
        body: S`A <strong>renormalization condition</strong> fixes $g_0 = g(\mu_0)$ by one reference measurement at scale $\mu_0$. An equation then predicts $g$ at other scales.`,
        figure: { widget: 'field.running-coupling', params: { g0: 0.2, b: 1, L: 0 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'derive', id: 'solve',
        title: 'Solve the model flow',
        body: S`The model is $\mu\,dg/d\mu = b g^2$ with constant $b$ and $g(\mu_0) = g_0 \ne 0$.`,
        figure: { widget: 'field.running-coupling', params: { g0: 0.2, b: 1, L: 2, view: 'inverse' }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`\frac{dg}{dt} = b g^2, \quad t = \ln(\mu/\mu_0)`, why: S`$\mu\,d/d\mu = d/dt$, and the logarithm of a ratio is a pure number.` },
          { tex: S`\frac{dg}{g^2} = b\,dt`, why: S`Separate variables, allowed because $g \ne 0$.` },
          { ask: 'Integrate from the reference point.', tex: S`\frac{1}{g(\mu)} = \frac{1}{g_0} - b\ln\frac{\mu}{\mu_0}`, why: S`The integral of $g^{-2}$ is $-1/g$. So $1/g$ is a straight line.` },
          { tex: S`g(\mu) = \frac{g_0}{1 - b g_0 \ln(\mu/\mu_0)}`, why: S`Invert.` }
        ]
      },
      {
        type: 'check', id: 'evaluate',
        title: 'Ten times the scale',
        body: S`Take $g_0 = 0.1$, $b = 2$ and $\mu = 10\,\mu_0$.`,
        question: S`What is $g(\mu)$?`,
        answer: {
          kind: 'number', accept: [0.185], tolerance: 0.002, verify: () => 0.1 / (1 - 2 * 0.1 * Math.log(10)),
          feedback: {
            0.068: S`The sign in the denominator is minus. With $b > 0$ the coupling grows.`,
            0.146: S`That is one straight step, $g_0 + b g_0^2 \ln 10$. The rate itself grows with $g$.`,
            0.125: S`That uses $\log_{10}$. The solution has the natural logarithm.`
          }
        },
        hint: S`$\ln 10 \approx 2.303$.`,
        reveal: S`$0.1/(1 - 0.2 \times 2.303) \approx 0.185$.`
      },
      {
        type: 'check', id: 'consistent',
        title: 'Move the reference',
        body: S`A colleague takes $g_1 = g(\mu_1)$ from your solution and uses $\mu_1$ as the reference.`,
        question: S`What will they predict at a third scale $\mu$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'The same value as you', correct: true, feedback: S`$1/g_1 - b\ln(\mu/\mu_1) = 1/g_0 - b\ln(\mu/\mu_0)$. The logarithms add.` },
            { text: S`A value larger by $g_1/g_0$`, feedback: S`The new starting value already contains the running up to $\mu_1$.` },
            { text: 'Any value, since the scale is arbitrary', feedback: S`The reference is a free choice, but its value $g_1$ then is fixed.` }
          ]
        },
        reveal: S`The choice of reference scale does not change predictions, when the value there is adjusted to match. In a real theory this holds up to the order kept.`
      },
      {
        type: 'discover', id: 'flat',
        title: 'Stop the running',
        body: S`Now you control $b$ too. Find a world where the zoom does not matter.`,
        figure: { widget: 'field.running-coupling', params: { g0: 0.2, b: 1.5, L: 1, view: 'inverse' }, controls: ['b'] },
        answer: { kind: 'manipulate', goal: { named: 'flat' }, prompt: 'Make the coupling the same at every scale.' },
        reveal: S`With $b = 0$ the line of $1/g$ is level. The coefficient comes from the particle content and interactions of a theory. Here it is a free knob.`
      },
      {
        type: 'define', id: 'beta',
        title: 'The flow equation',
        term: 'Beta function',
        symbol: S`$\beta(g) = \mu\,\dfrac{dg}{d\mu}$`,
        statement: S`The rate at which the coupling changes per unit of $\ln\mu$. Our toy choice is $\beta(g) = b g^2$.`,
        hypotheses: [S`$\mu > 0$ and $\mu_0 > 0$, so $\ln(\mu/\mu_0)$ exists.`, S`$g$ is small enough that higher powers can be neglected.`, S`$b$ is constant over the range of scales.`, S`$g_0 = 0$ gives the separate solution $g \equiv 0$.`]
      },
      {
        type: 'check', id: 'pole',
        title: 'Where the formula blows up',
        body: S`Take $g_0 = 0.2$ and $b = 1$. The denominator vanishes at one scale.`,
        question: S`How many factors of ten above $\mu_0$ is that?`,
        answer: { kind: 'estimate', min: 0, max: 10, step: 0.1, value: 2.2, tolerance: 0.3, unit: 'decades', verify: () => 1 / 0.2 / Math.log(10) },
        hint: S`Solve $b g_0 \ln(\mu/\mu_0) = 1$, then divide by $\ln 10$.`,
        reveal: S`$\ln(\mu/\mu_0) = 5$, about $2.2$ decades. This is the formal pole of the truncated equation.`
      },
      {
        type: 'counterexample', id: 'higher',
        title: 'Trust it near the pole?',
        claim: S`The solution of $\mu\,dg/d\mu = b g^2$ predicts the coupling right up to its pole.`,
        body: S`Suppose the next term is also there: $\mu\,dg/d\mu = g^2 + g^3$.`,
        question: S`The blue point sits at $g = 1$. How large is the new term $g^3$ there, compared with $g^2$?`,
        figure: { widget: 'field.running-coupling', params: { g0: 0.2, b: 1, L: 4 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Just as large', correct: true, feedback: S`The ratio is $g^3/g^2 = g$, which is $1$ here.` },
            { text: 'A tenth as large', feedback: S`That is the ratio at $g = 0.1$.` },
            { text: 'Negligible', feedback: S`It would be negligible only for $g \ll 1$. Here it equals the term you kept.` }
          ]
        },
        reveal: S`Past the blue point, in the shaded part, the neglected term is the larger one. The pole lies there, so it says nothing certain about a real theory.`,
        drops: 'Only the small-coupling assumption fails.'
      },
      {
        type: 'check', id: 'chemistry',
        title: 'The same law in a beaker',
        body: S`Two molecules of one kind react, so $dc/dt = -k c^2$, with $k = 0.2$ L/(mol s). The start is $c_0 = 0.5$ mol/L.`,
        question: 'After how many seconds is the concentration halved?',
        figure: draw('Two identical molecules approach each other and react.', S`<circle cx="70" cy="70" r="18"/><circle cx="250" cy="70" r="18"/>` + arrow(95, 70, 135) + S`<path d="M225 70H185M193 65L185 70L193 75"/>` + say(70, 75, 'A') + say(250, 75, 'A') + say(160, 120, 'A + A → product')),
        answer: {
          kind: 'number', accept: [10], tolerance: 0.1, unit: 's', verify: () => 1 / (0.2 * 0.5),
          feedback: {
            3.47: S`That is $\ln 2/k$, the rule for $dc/dt = -kc$. Here the rate has $c^2$, so the start matters.`,
            6.93: S`No logarithm appears here. Solve $1/c = 1/c_0 + kt$ with $c = c_0/2$.`,
            5: S`That is $1/k$. Divide by $c_0$ as well.`
          }
        },
        reveal: S`$1/c$ grows by $kt$, so $t = 1/(kc_0) = 10$ s. It is our equation with a negative $b$.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Test the solution',
        question: S`Which statements hold for $g = g_0/[1 - b g_0 \ln(\mu/\mu_0)]$ with $g_0 > 0$?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`At $\mu = \mu_0$ it gives $g_0$`, correct: true, feedback: S`The logarithm is zero there.` },
            { text: S`For $b < 0$, $g \to 0$ as $\mu$ grows`, correct: true, feedback: S`The denominator grows without bound.` },
            { text: S`It accepts $\ln\mu$ with units`, feedback: S`Only the ratio $\mu/\mu_0$ can enter a logarithm.` },
            { text: S`It proves real couplings have poles`, feedback: S`The pole lies beyond the range where the model was justified.` }
          ]
        },
        reveal: S`Check the start, the limit, the units, and the range of trust.`,
        tests: [
          { name: 'Zero coefficient', result: S`$b = 0$ gives $g = g_0$ at every scale.` },
          { name: 'Zero start', result: S`$g_0 = 0$ stays zero.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Solve $\mu\,dg/d\mu = bg^2$ from a reference value.`,
          'Show that a change of reference leaves predictions unchanged.',
          'Say why a pole of a truncated flow is not a physical prediction.'
        ]
      }
    ]
  });

})();
