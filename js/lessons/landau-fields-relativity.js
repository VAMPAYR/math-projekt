/* Card lessons for the module "landau-fields-relativity". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-fields-relativity', topicId, spec);

  register('field-language', {
    objective: S`Read divergence and curl from what a probe does, and connect them to flux and circulation.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'circles-no-spin',
        title: 'Circles without spin',
        body: S`A paddle wheel sits in flowing water. Its turning shows the local rotation of the flow. Switch between fields.`,
        figure: { widget: 'lab.vector-field', params: { flow: 'swirl', probe: 'wheel' }, controls: ['flow'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'circling' }, prompt: 'Find water that circles while the upright wheel stays still.' },
        reveal: S`In the vortex the water goes round, faster near the middle. Yet the wheel does not turn. Circling paths and local rotation are different things. The wheel measures the second, away from the singular axis.`
      },
      {
        type: 'predict', id: 'river',
        title: 'A straight river',
        body: S`Water moves in straight lines: rightward above the middle, leftward below. A small wheel waits above the middle.`,
        question: 'Once the water flows, how will the wheel turn?',
        figure: { widget: 'multi.field-flow', params: { field: 'shear', clock: 0 }, controls: [], readout: false },
        then: { set: { clock: 5 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Turn clockwise', correct: true, feedback: S`Faster water passes its top than its bottom. The top is pushed right the hardest.` },
            { text: 'Turn counterclockwise', feedback: S`Both sides are pushed right, the top harder than the bottom. That is a clockwise turn.` },
            { text: 'Stay still, the lines are straight', feedback: S`The two sides of the wheel feel different speeds. Straight paths can still twist a small wheel.` }
          ]
        },
        reveal: S`The wheel turns clockwise. A difference in speed across the flow is enough to make local rotation.`
      },
      {
        type: 'check', id: 'river-curl',
        title: 'Put a number on the twist',
        body: S`The water of the straight river has $v_x = ay$, $v_y = v_z = 0$, with $a = 0.8\ \mathrm{s^{-1}}$ and $y$ in meters above the middle.`,
        question: S`What is $(\nabla\times\mathbf v)_z = \partial_x v_y - \partial_y v_x$, in $\mathrm{s^{-1}}$?`,
        answer: {
          kind: 'number', accept: [-0.8], tolerance: 0.001, unit: '1/s', verify: () => 0 - 0.8,
          feedback: {
            '0.8': S`The formula subtracts $\partial_y v_x$. The negative sign records clockwise turning.`,
            '0': S`$v_x$ changes with $y$, so $\partial_y v_x$ is not zero.`,
            '-0.4': S`That is the wheel's turning rate, half the curl. The question asks for the curl.`
          }
        },
        reveal: S`$0 - 0.8 = -0.8\ \mathrm{s^{-1}}$. A small wheel turns at half the curl, here $0.4$ rad/s clockwise.`
      },
      {
        type: 'discover', id: 'shrink',
        title: 'Shrink a patch of water',
        body: S`Now follow a small patch of water instead of a wheel. Try the fields and watch its area.`,
        figure: { widget: 'multi.field-flow', params: { field: 'rotation' }, controls: ['field'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'squeeze' }, prompt: 'Find a field in which the patch shrinks.' },
        reveal: S`In the sink every arrow converges, so the patch loses area. The rate of area growth per area is the divergence. Here it is negative.`
      },
      {
        type: 'define', id: 'div-curl',
        title: 'Two local measurements',
        term: 'Divergence and curl',
        symbol: S`$\nabla\cdot\mathbf F,\quad \nabla\times\mathbf F$`,
        statement: S`Divergence is the net outward flux per volume of a tiny box. A component of curl is the circulation per area of a tiny loop, taken around that axis by the right-hand rule.`,
        hypotheses: [S`$\mathbf F$ has continuous first derivatives near the point.`, 'The box or loop shrinks to the point.', 'Coordinates are Cartesian and right-handed for the component formulas.'],
        figure: { widget: 'multi.field-flow', params: { field: 'source' }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'both',
        title: 'Compute both',
        body: S`Take $\mathbf F = (2x - y,\ x + 3y,\ 0)$.`,
        question: 'Fill in the two values.',
        answer: {
          kind: 'slots',
          template: S`$\nabla\cdot\mathbf F =$ {0} and $(\nabla\times\mathbf F)_z =$ {1}.`,
          tiles: ['$0$', '$5$', '$6$', '$2$'],
          solution: ['$5$', '$2$'],
          feedback: {
            '0:$6$': S`Divergence adds $\partial_x F_x$ and $\partial_y F_y$. It does not multiply them.`,
            '1:$0$': S`$\partial_x F_y = 1$ and $\partial_y F_x = -1$. The curl subtracts the second from the first.`,
            '0:$2$': S`That is the curl. Divergence uses each component's own coordinate.`,
            '1:$5$': S`That is the divergence. Curl uses the crossed derivatives.`
          }
        },
        reveal: S`$\nabla\cdot\mathbf F = 2 + 3 = 5$ and $(\nabla\times\mathbf F)_z = 1 - (-1) = 2$. This field both spreads and turns.`
      },
      {
        type: 'derive', id: 'cancel-inside',
        title: 'Why small pieces add up',
        body: S`Cut a region into small cells. Each has arrows running around its edge.`,
        figure: { widget: 'multi.green-cells', params: { apart: 0.6 }, controls: ['apart'], readout: true },
        steps: [
          { text: S`Around one small cell, the circulation is the curl times the cell's area, up to smaller terms.`, why: 'This is the definition of curl.' },
          { text: S`Two neighbors run along their shared edge in opposite directions.`, why: 'Each cell goes counterclockwise.' },
          { ask: 'What survives when you add all the cells?', text: S`Only the outer edge survives. Every inner edge cancels.`, why: 'The same field is walked twice, once each way.' },
          { tex: S`\oint_{\partial S}\mathbf F\cdot d\boldsymbol\ell = \iint_S (\nabla\times\mathbf F)\cdot d\mathbf A`, why: S`Shrink the cells. This is Stokes' theorem.` },
          { tex: S`\oint_{\partial V}\mathbf F\cdot d\mathbf A = \iiint_V \nabla\cdot\mathbf F\, dV`, why: S`The same cancellation on the shared faces of small boxes gives Gauss's theorem. Area points outward.` }
        ]
      },
      {
        type: 'discover', id: 'cancel-box',
        title: 'Total zero, sources inside',
        body: S`A box sits in a flow with two sources and a drain. Its readout gives the net outflow. Drag and resize the box.`,
        figure: { widget: 'multi.flux-box', params: {}, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cancel' }, prompt: 'Enclose a source and a drain that cancel exactly.' },
        reveal: S`The net flux counts only the total source strength inside. Flow can cross every side while the total is zero. A zero total does not mean the field vanishes.`
      },
      {
        type: 'counterexample', id: 'vortex-hole',
        title: 'A loop around the vortex',
        claim: 'If the curl is zero all along a loop, the circulation around it is zero.',
        body: S`The vortex is $\mathbf v = \dfrac{k}{r^2}(-y, x)$ with $k = 0.8\ \mathrm{m^2/s}$. Its curl is zero for $r > 0$. The speed is $k/r$.`,
        question: S`What is the circulation around a circle of radius $1$ m centered on the axis, in $\mathrm{m^2/s}$?`,
        figure: { widget: 'lab.vector-field', params: { flow: 'vortex', probe: 'wheel' }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'number', accept: [5.03], tolerance: 0.03, unit: 'm²/s', verify: () => 2 * Math.PI * 0.8,
          feedback: {
            '0': S`Stokes' theorem does not apply here. Walk the loop: the velocity points along it everywhere.`,
            '0.8': S`$0.8$ m/s is the speed on the circle. Multiply by the length of the circle.`
          }
        },
        reveal: S`The speed $0.8$ m/s times the length $2\pi$ m gives $1.6\pi \approx 5.03\ \mathrm{m^2/s}$.`,
        drops: S`Stokes needs a smooth field on a whole surface spanning the loop. Every such surface here crosses the axis.`
      },
      {
        type: 'limits', id: 'units',
        title: 'Check the units',
        body: S`Here $\mathbf v$ is a velocity in m/s.`,
        question: S`What are the units of its flux $\oint\mathbf v\cdot d\mathbf A$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\mathrm{m^3/s}$, a volume per time`, correct: true, feedback: 'Speed times area is the volume crossing each second.' },
            { text: S`$\mathrm{m^2/s}$, like circulation`, feedback: S`Circulation multiplies speed by a length. Flux multiplies it by an area.` },
            { text: S`$\mathrm{s^{-1}}$, like divergence`, feedback: S`Divergence is flux per volume. The flux itself keeps the volume.` }
          ]
        },
        reveal: S`Flux over volume gives $\mathrm{s^{-1}}$, the unit of divergence. Circulation over area gives the unit of curl.`,
        tests: [
          { name: 'Uniform field', result: 'A constant field has zero divergence and zero curl.' },
          { name: 'Closed loop of a gradient', result: S`For smooth $f$, $\nabla f$ has zero circulation and zero curl.` }
        ]
      },
      {
        type: 'check', id: 'heater',
        title: 'Heat from a small heater',
        body: S`A $5$ W heater sits inside a copper block. Temperatures have stopped changing. There are no other sources.`,
        question: 'Which statements about heat flow are true?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Any closed surface around the heater passes 5 W.', correct: true, feedback: 'In a steady state nothing is stored between heater and surface.' },
            { text: 'A closed surface in plain copper passes 0 W net.', correct: true, feedback: 'As much heat enters as leaves.' },
            { text: 'A larger surface around the heater passes more watts.', feedback: 'The extra shell contains no source, so it adds no net flow.' },
            { text: 'In plain copper the heat flux is zero.', feedback: 'Heat streams through it. Only its divergence is zero.' }
          ]
        },
        reveal: S`In the copper the heat flux has zero divergence, so only the source sets the total through a surface.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read local rotation with a paddle wheel, and spreading with a small patch.',
          'Turn local divergence and curl into total flux and circulation.',
          'Check that the field is smooth on the whole region before you use either theorem.'
        ]
      }
    ]
  });

  register('electrostatic-fields', {
    objective: S`Find fields and potentials of resting charges, and use Gauss's law when symmetry allows.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'midpoint',
        title: 'Halfway between opposite charges',
        body: S`Make a guess first. Charges $+2$ nC and $-2$ nC rest $2$ m apart. The probe will move to the midpoint, where the potential is zero.`,
        question: 'What is the electric field there?',
        figure: { widget: 'field.charges', params: { q1: 2, q2: -2, x1: -1, y1: 0, x2: 1, y2: 0, px: -2, py: 0.7, showLevels: false, showLines: false }, controls: [], readout: false, caption: 'The field arrow shows the force on a positive test charge.' },
        then: { set: { px: 0, py: 0, showLines: true }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Toward the negative charge', correct: true, feedback: 'The positive charge pushes right and the negative one pulls right. The two add.' },
            { text: 'Zero, because the potential is zero', feedback: 'The field is the slope of the potential, not its height. The potential crosses zero there while falling.' },
            { text: 'Toward the positive charge', feedback: 'A positive test charge is pushed away from positive charge and pulled toward negative charge.' }
          ]
        },
        reveal: S`Each charge gives $8.99 \times 2 / 1^2 \approx 18$ V/m, both to the right. The field is $36$ V/m while the potential is exactly zero.`
      },
      {
        type: 'idea', id: 'superpose',
        title: 'Arrows add, numbers add',
        body: S`Each charge acts as if alone, and the results add.<br>Fields add as arrows: $\mathbf E = \sum k q_i \hat{\mathbf r}_i / r_i^2$<br>Potentials add as numbers: $V = \sum k q_i / r_i$<br>Here $k = 1/(4\pi\varepsilon_0) = 8.99$ V·m/nC, and $V = 0$ far away.`,
        figure: { widget: 'field.charges', params: { q1: 2, q2: -2, x1: -1, y1: 0, x2: 1, y2: 0, px: 0, py: 0.8 }, controls: [], readout: true }
      },
      {
        type: 'discover', id: 'null',
        title: 'Hunt for a quiet spot',
        body: S`Change the charges and drag the probe.`,
        figure: { widget: 'field.charges', params: { q1: 2, q2: -1, x1: -1, y1: 0, x2: 1, y2: 0, px: 0, py: 1, showLevels: false }, controls: ['q1', 'q2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'null' }, prompt: 'Find a place where the two pushes cancel.' },
        reveal: S`Canceling needs two arrows of equal length and opposite direction. Equal like charges do this halfway between them. There the potential is not zero.`
      },
      {
        type: 'check', id: 'potential-sum',
        title: 'Add two potentials',
        body: S`A point is $2$ m from a $+3$ nC charge and $1$ m from a $-1$ nC charge. Use $k = 8.99$ V·m/nC.`,
        question: 'What is the potential there, in volts?',
        answer: {
          kind: 'number', accept: [4.5], tolerance: 0.05, unit: 'V', verify: () => 8.99 * (3 / 2 - 1 / 1),
          feedback: {
            '22.5': 'You added the sizes. The negative charge gives a negative potential.',
            '-2.25': S`You divided by $r^2$. Potential falls as $1/r$; the field falls as $1/r^2$.`
          }
        },
        hint: S`Each term is $kq/r$ with its sign.`,
        reveal: S`$V = 8.99\,(3/2 - 1/1) \approx 4.5$ V. No angles are needed, because potential is a number at each place.`
      },
      {
        type: 'predict', id: 'dent',
        title: 'Dent the surface',
        body: S`Three charged lines cross the page. The loop is a slice of a closed surface. Read its net flux.`,
        question: 'The loop now gets dents, but it never crosses a charge. What happens to the net flux?',
        figure: { widget: 'field.gauss-2d', params: { dent: 0, x1: 0.1, y1: -0.4 }, controls: [], readout: true },
        then: { set: { dent: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays the same', correct: true, feedback: 'The local field and area change, and the changes cancel in the total.' },
            { text: 'It grows with the longer boundary', feedback: 'A longer boundary also tilts against the field. Lines still cross it the same net number of times.' },
            { text: 'It changes with the distance', feedback: 'A nearer patch sees a stronger field but covers a smaller share of the view from the charge.' }
          ]
        },
        reveal: S`The net flux counts only the charge inside. Shape and size do not enter.`
      },
      {
        type: 'define', id: 'gauss',
        title: "Gauss's law",
        term: "Gauss's law in vacuum (SI)",
        symbol: S`$\oint_S \mathbf E\cdot d\mathbf A = Q_{\rm enc}/\varepsilon_0$`,
        statement: S`The outward electric flux through a closed surface equals the enclosed charge divided by $\varepsilon_0$. It is a law of nature, one of Maxwell's equations.`,
        hypotheses: ['The surface is closed.', S`$d\mathbf A$ points outward.`, S`$Q_{\rm enc}$ counts all charge inside, including charge on matter.`, 'No point charge sits exactly on the surface.']
      },
      {
        type: 'counterexample', id: 'empty',
        title: 'No charge inside',
        claim: 'If a closed surface holds no charge, the field on it is zero.',
        body: S`The charged lines are now outside the loop.`,
        question: S`What does Gauss's law tell you here?`,
        figure: { widget: 'field.gauss-2d', params: { x1: -2, y1: 1.5, x2: 2, y2: 1.5, x3: 2, y3: -1.3 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Only zero net flux', correct: true, feedback: 'Flux enters in some places and leaves in others, in equal amounts.' },
            { text: 'Zero field inside', feedback: 'The field of outside charges passes through. The arrows on the loop are not zero.' },
            { text: 'Nothing at all', feedback: S`It holds for any closed surface. With $Q_{\rm enc} = 0$ it says the total is zero.` }
          ]
        },
        reveal: S`One equation about a total cannot fix a field at each point.`,
        drops: 'The claim needs symmetry, as inside an evenly charged sphere. Charges placed unevenly outside break it.'
      },
      {
        type: 'derive', id: 'sphere',
        title: 'Symmetry finishes the job',
        body: S`Find the field outside a ball of charge $Q$, spread the same in every direction.`,
        figure: { widget: 'lab.gauss', params: { set: 'one', qx: 0, qy: 0, qz: 0, bend: 0, size: 1.4 }, controls: [], readout: false, locked: true, caption: 'A sphere centered on the charge.' },
        steps: [
          { text: S`The field points along the radius and has one size on a concentric sphere.`, why: 'Turning the charge distribution changes nothing, so it cannot turn the field.' },
          { ask: 'What is the flux through that sphere?', tex: S`\oint \mathbf E\cdot d\mathbf A = E\,(4\pi r^2)`, why: 'The field is parallel to the outward normal and constant on the sphere.' },
          { tex: S`E\,4\pi r^2 = Q/\varepsilon_0`, why: "Gauss's law, with the whole ball inside." },
          { tex: S`E = \frac{Q}{4\pi\varepsilon_0 r^2}`, why: 'Outside, the ball acts like a point charge at its center.' }
        ]
      },
      {
        type: 'check', id: 'microcoulomb',
        title: 'Size up a field',
        body: S`A small ball holds $1\ \mu$C. Use $1/(4\pi\varepsilon_0) = 8.99\times10^9$ N·m²/C².`,
        question: S`About how strong is the field $1$ m from its center, in V/m?`,
        answer: { kind: 'estimate', min: 0, max: 20000, step: 10, value: 8990, tolerance: 1000, unit: 'V/m', verify: () => 8.99e9 * 1e-6 / 1 ** 2 },
        hint: S`Multiply $10^{10}$ by $10^{-6}$, roughly.`,
        reveal: S`About $9000$ V/m. A microcoulomb is a large static charge; a rubbed balloon carries about that much or less.`
      },
      {
        type: 'check', id: 'recipe',
        title: 'Use symmetry in order',
        question: 'Order the method for a symmetric charge distribution.',
        answer: {
          kind: 'order',
          items: [
            'Find the symmetry of all the charge.',
            'Deduce the direction of the field.',
            'Choose a closed surface matched to it.',
            'Set the flux equal to the enclosed charge over epsilon zero.'
          ],
          feedback: {
            0: 'Start with the charges. Nothing else tells you where the field points.',
            1: 'The surface is chosen to suit a direction you already know.',
            2: 'The flux can be written simply only on a matched surface.'
          }
        },
        reveal: S`Skip the symmetry step and $E$ cannot leave the integral.`
      },
      {
        type: 'check', id: 'shell',
        title: 'Inside a charged shell',
        body: S`A thin spherical shell of radius $R$ carries charge $Q$, spread evenly. Take $V = 0$ far away.`,
        question: S`What are $E$ and $V$ inside the shell?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$E = 0$ and $V = kQ/R$`, correct: true, feedback: 'No charge is enclosed, and symmetry forces the field to vanish. The potential stays at its surface value.' },
            { text: S`$E = 0$ and $V = 0$`, feedback: S`Bringing a charge from far away takes work before it reaches the shell. $V$ is not zero inside.` },
            { text: S`$E = kQ/r^2$ and $V = kQ/r$`, feedback: S`That is the outside result. A sphere of radius $r < R$ encloses no charge.` }
          ]
        },
        reveal: S`Zero field means flat potential, not zero potential. It has no jump at the shell, so it keeps the value $kQ/R$.`
      },
      {
        type: 'limits', id: 'far-away',
        title: 'Step far back',
        question: 'From far away, which single charge does this pair resemble?',
        figure: { widget: 'field.charges', params: { q1: 3, q2: -1, x1: -0.3, y1: 0, x2: 0.3, y2: 0, px: 2, py: 1, showLevels: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`A $+2$ nC charge`, correct: true, feedback: 'From far away the separation is tiny, and only the total charge shows first.' },
            { text: S`A $+4$ nC charge`, feedback: 'Charges add with their signs.' },
            { text: 'None, the field vanishes', feedback: S`Only a zero total would cancel the $1/r^2$ part.` }
          ]
        },
        reveal: S`The leading field is that of the total charge. If the total were zero, a weaker field falling as $1/r^3$ would remain.`,
        tests: [
          { name: 'Units', result: S`$Q/(\varepsilon_0 r^2)$ is V/m.` },
          { name: 'Moving charges', result: "Coulomb's formula needs charges at rest. Gauss's law holds for moving charges too." }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Add fields as arrows and potentials as numbers.',
          'Read the net flux of a closed surface as the charge inside.',
          "Solve a symmetric problem with Gauss's law, and say why symmetry was needed."
        ]
      }
    ]
  });

  register('magnetic-induction', {
    objective: S`Predict magnetic forces and induced voltages, with their directions.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'reverse',
        title: 'Make the current turn around',
        body: S`A wire loop slides into a region of magnetic field pointing toward you. Run it, or drag it.`,
        figure: { widget: 'field.induction', params: { t: 0, v: 1 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'return' }, prompt: 'Stop the loop where its current runs counterclockwise.' },
        reveal: S`Current runs only while the flux through the loop changes: clockwise on the way in, counterclockwise on the way out. While the loop lies wholly inside, it moves and nothing flows.`
      },
      {
        type: 'predict', id: 'faster',
        title: 'Cross twice as fast',
        body: S`The lower graph shows the voltage around the loop at $1$ m/s.`,
        question: 'At 2 m/s, how will each voltage pulse compare?',
        figure: { widget: 'field.induction', params: { t: 1.2, v: 1 }, controls: [], readout: false },
        then: { set: { v: 2, t: 0.6 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Twice as tall, half as long', correct: true, feedback: 'The same flux change happens in half the time.' },
            { text: 'Twice as tall, just as long', feedback: 'The loop needs only half the time to cross each edge of the region.' },
            { text: 'Just as tall, half as long', feedback: 'The same flux change in half the time means twice the rate.' }
          ]
        },
        reveal: S`The area under a pulse equals the flux change, which the speed cannot alter.`
      },
      {
        type: 'idea', id: 'faraday',
        title: 'The rule you just saw',
        body: S`The flux $\Phi_B = \int \mathbf B\cdot d\mathbf A$ counts field through the loop. The induced voltage is $\mathcal E = -d\Phi_B/dt$. Take counterclockwise as positive, with the area pointing toward you. The induced current opposes the change in flux (Lenz's law).`,
        figure: { widget: 'field.induction', params: { t: 3.4 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'switch-off',
        title: 'Switch a magnet off',
        body: S`A flat loop of area $0.03\ \mathrm{m^2}$ faces a field of $0.8$ T. The field falls steadily to zero in $0.02$ s. The area vector points along the field.`,
        question: 'What is the induced voltage, with sign, in volts?',
        answer: {
          kind: 'number', accept: [1.2], tolerance: 0.01, unit: 'V', verify: () => -(0 - 0.8) * 0.03 / 0.02,
          feedback: {
            '-1.2': S`The flux falls, so $d\Phi_B/dt$ is negative. The minus sign makes the voltage positive.`,
            '40': 'That is the rate of the field. Multiply by the area.',
            '0.024': 'That is the starting flux in webers. Divide the change by the time.'
          }
        },
        reveal: S`$\mathcal E = -(0 - 0.8)(0.03)/0.02 = +1.2$ V. It drives current that tries to keep the old flux.`
      },
      {
        type: 'discover', id: 'still-loop',
        title: 'Hold the loop still',
        body: S`Now the loop rests and the field itself changes.`,
        figure: { widget: 'field.induction', params: { mode: 'change', rate: 0.5, t: 1 }, controls: ['rate'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'minus-two' }, prompt: S`Induce exactly $-2$ volts.` },
        reveal: S`A $1\ \mathrm{m^2}$ loop needs the field to grow at $2$ T/s. Nothing moves, so the push on the charges comes from an electric field that circles the changing flux.`
      },
      {
        type: 'define', id: 'law',
        title: "Faraday's law",
        term: 'Faraday induction for a fixed loop',
        symbol: S`$\oint_C \mathbf E\cdot d\boldsymbol\ell = -\dfrac{d}{dt}\int_S \mathbf B\cdot d\mathbf A$`,
        statement: S`The circulation of $\mathbf E$ around a fixed loop equals minus the rate of change of the magnetic flux through any surface bounded by the loop.`,
        hypotheses: [S`The loop $C$ and surface $S$ are at rest.`, S`The direction around $C$ and the normal of $S$ follow the right-hand rule.`, S`$\mathbf B$ and its time derivative are smooth enough to integrate.`]
      },
      {
        type: 'discover', id: 'ampere',
        title: 'Two wires, zero total',
        body: S`Currents make circulating fields. A loop adds up the field along itself. Move and resize the loop, and set the second current.`,
        figure: { widget: 'field.current-field', params: { arrange: 'two', I1: 3, I2: -2, cx: -0.7, cy: -0.6, r: 1.3 }, controls: ['I2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cancel' }, prompt: 'Enclose both wires with zero total.' },
        reveal: S`With steady currents, $\oint\mathbf B\cdot d\boldsymbol\ell = \mu_0 I_{\rm enc}$. Opposite currents of equal size give zero total, although the field on the loop is not zero.`
      },
      {
        type: 'counterexample', id: 'betatron',
        title: 'A charge near a magnet',
        claim: 'Magnetic forces do no work, so a magnet can never set a resting charge moving.',
        body: S`A magnet is switched on slowly. At a ring of radius $0.1$ m around its axis, the field inside rises at $2$ T/s, uniformly and with axial symmetry.`,
        question: 'How strong is the electric field along the ring, in V/m?',
        answer: {
          kind: 'number', accept: [0.1], tolerance: 0.001, unit: 'V/m', verify: () => (Math.PI * 0.1 ** 2 * 2) / (2 * Math.PI * 0.1),
          feedback: {
            '0': 'The flux inside the ring is changing, so an electric field circles it.',
            '0.0628': 'That is the voltage around the whole ring. Divide by the length of the ring.'
          }
        },
        hint: S`$E\cdot 2\pi r = \pi r^2\, dB/dt$.`,
        reveal: S`$E = \tfrac r2\, dB/dt = 0.1$ V/m, and it can set the charge moving.`,
        drops: S`The claim needs a field that does not change. A changing $\mathbf B$ always comes with an electric field.`
      },
      {
        type: 'derive', id: 'motional',
        title: 'Why a moving loop agrees',
        body: S`The loop leaves the field. Only its trailing side is still inside.`,
        figure: { widget: 'field.induction', params: { t: 3.4 }, controls: [], readout: false, locked: true },
        steps: [
          { text: S`Charges in the wire move right with the loop, at speed $v$.`, why: 'They are carried along.' },
          { tex: S`|\mathbf F|/|q| = vB`, why: S`The magnetic force on each charge, along the side of height $h$.` },
          { ask: 'What voltage does that one side supply?', tex: S`|\mathcal E| = vBh`, why: 'Work per charge is force per charge times the length.' },
          { tex: S`\left|\dfrac{d\Phi_B}{dt}\right| = B h v`, why: S`The area inside the field shrinks by $hv$ each second. The two counts agree.` }
        ]
      },
      {
        type: 'check', id: 'lorentz',
        title: 'Write the whole force',
        body: S`A charge $q$ moves with velocity $\mathbf v$ through an electric field $\mathbf E$ and a magnetic field $\mathbf B$.`,
        question: 'Build the total force on the charge.',
        answer: {
          kind: 'slots',
          template: S`$\mathbf F = q\,($ {0} $+$ {1} $)$`,
          tiles: [S`$\mathbf B\times\mathbf v$`, S`$\mathbf E$`, S`$\mathbf v\cdot\mathbf B$`, S`$\mathbf v\times\mathbf B$`],
          solution: [S`$\mathbf E$`, S`$\mathbf v\times\mathbf B$`],
          also: [[S`$\mathbf v\times\mathbf B$`, S`$\mathbf E$`]],
          feedback: {
            '1:$\\mathbf B\\times\\mathbf v$': S`Swapping the order of a cross product reverses the force.`,
            '1:$\\mathbf v\\cdot\\mathbf B$': S`A dot product is a number. The magnetic force has a direction.`
          }
        },
        reveal: S`This is the Lorentz force. The magnetic part turns the motion and leaves the speed alone. An electron moving toward $+x$ with $\mathbf B$ along $+z$ is pushed toward $+y$: its negative charge flips $\hat{\mathbf x}\times\hat{\mathbf z}$.`
      },
      {
        type: 'limits', id: 'no-voltage',
        title: 'When nothing is induced',
        question: 'Which of these give zero voltage around a flat loop?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'It slides within a uniform, constant field.', correct: true, feedback: 'The flux stays the same.' },
            { text: 'A field lying in its plane grows.', correct: true, feedback: 'No field passes through the loop, so the flux stays zero.' },
            { text: 'It spins about a diameter across a uniform field.', feedback: 'The angle changes the flux. This is a generator.' },
            { text: 'Its area shrinks in a field through it.', feedback: 'Less area means less flux.' }
          ]
        },
        reveal: S`Ask one question: does the flux change?`,
        tests: [
          { name: 'Units', result: S`$\mathrm{Wb/s} = \mathrm{T\,m^2/s} = \mathrm{V}$.` },
          { name: 'Scope', result: 'For moving or deforming circuits, include the magnetic force on the moving wire.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find an induced voltage from the rate of change of flux, with its direction.',
          'Aim a magnetic force with the cross product and the sign of the charge.',
          'Say which part of the Lorentz force can change speed.'
        ]
      }
    ]
  });

  register('maxwell-waves', {
    objective: S`Show why changing fields carry waves through empty space, and check a proposed wave against Maxwell's equations.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'standing',
        title: 'Freeze a pattern in place',
        body: S`Two waves share a line. Set the second one's direction and wave number, then run.`,
        figure: { widget: 'field.superposition', params: { k1: 3, k2: 4, lag: 0 }, controls: ['way', 'k2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'standing' }, prompt: 'Make a sum whose still points never move.' },
        reveal: S`Equal waves running head-on make a standing wave. A microwave oven does this: waves reflect from metal walls and leave hot and cold spots.`
      },
      {
        type: 'idea', id: 'four',
        title: 'What waves in light',
        body: S`In vacuum, with charge density $\rho$ and current density $\mathbf J$:<br>$\nabla\cdot\mathbf E = \rho/\varepsilon_0$, $\nabla\cdot\mathbf B = 0$<br>$\nabla\times\mathbf E = -\partial_t\mathbf B$<br>$\nabla\times\mathbf B = \mu_0\mathbf J + \mu_0\varepsilon_0\,\partial_t\mathbf E$<br>A changing $\mathbf B$ comes with a circling $\mathbf E$. A changing $\mathbf E$ comes with a circling $\mathbf B$.`,
        figure: { widget: 'field.superposition', params: { A2: 0 }, controls: ['t'], readout: false, caption: 'Height stands for one field component along x.' }
      },
      {
        type: 'discover', id: 'membrane',
        title: 'One rim, many surfaces',
        body: S`A membrane spans a fixed rim. Stretch it and compare the flux of the curl with the circulation.`,
        figure: { widget: 'lab.stokes', params: {}, controls: ['h'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: 'Make the membrane more than twice the flat area.' },
        reveal: S`Every surface with this rim gives the same total. So Ampère's old law, $\oint\mathbf B\cdot d\boldsymbol\ell = \mu_0 I$, must give one current for every surface.`
      },
      {
        type: 'derive', id: 'displacement',
        title: 'The missing term',
        body: S`A current $I$ charges two parallel plates. Choose a loop around the wire.`,
        figure: { html: '<svg viewBox="0 0 320 156" role="img" aria-label="A wire carries the current I to the left one of two parallel plates. A loop surrounds the wire. One flat surface fills the loop and is crossed by the wire. A second surface on the same loop bulges out and passes between the plates." style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600"><path d="M12 78H150M196 78H308M24 72L33 78L24 84"/><path d="M150 50V106M196 50V106" stroke-width="5"/><ellipse cx="74" cy="78" rx="10" ry="36" fill="currentColor" fill-opacity="0.22" stroke-width="3.5"/><path d="M74 42C122 8 173 13 173 78S122 148 74 114" stroke-dasharray="5 6" stroke-width="2"/><g fill="currentColor" stroke="none" text-anchor="middle"><text x="28" y="64">I</text><text x="52" y="146">flat surface</text><text x="238" y="28">bulged surface</text><text x="222" y="126">plates</text></g></svg>' },
        steps: [
          { text: S`A flat surface on the loop is crossed by the wire. It carries current $I$.`, why: S`Ampère's law gives $\mu_0 I$.` },
          { text: S`A bulged surface passes between the plates. No charge crosses it.`, why: 'The same law now gives zero. The two answers clash.' },
          { ask: 'What does cross the bulged surface, and changes?', tex: S`\Phi_E = Q/\varepsilon_0`, why: "Gauss's law: the flux between ideal plates counts the charge on one plate." },
          { tex: S`\varepsilon_0\,\dfrac{d\Phi_E}{dt} = \dfrac{dQ}{dt} = I`, why: S`Charge arrives at the rate $I$. Adding $\mu_0\varepsilon_0\,d\Phi_E/dt$ makes both surfaces agree.` }
        ]
      },
      {
        type: 'check', id: 'gap',
        title: 'Inside the gap',
        body: S`A wire brings $5$ A to a plate. A loop in the gap collects all the electric flux between the plates.`,
        question: S`What is $\oint\mathbf B\cdot d\boldsymbol\ell$ for that loop, in $\mu$T·m?`,
        figure: { html: '<svg viewBox="0 0 320 142" role="img" aria-label="A wire brings 5 amperes to the left one of two parallel plates. In the gap, arrows show the electric field from plate to plate. A loop in the gap surrounds all of these arrows." style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600"><path d="M12 66H112M208 66H308M60 60L69 66L60 72"/><path d="M112 30V102M208 30V102" stroke-width="5"/><path d="M120 42H198M120 66H198M120 90H198M191 37L198 42L191 47M191 61L198 66L191 71M191 85L198 90L191 95" stroke-width="1.75"/><ellipse cx="156" cy="66" rx="13" ry="50" stroke-width="4"/><g fill="currentColor" stroke="none" text-anchor="middle"><text x="60" y="50">5 A</text><text x="182" y="34">E</text><text x="156" y="136">loop in the gap</text></g></svg>', caption: S`Take $\mu_0 = 4\pi\times10^{-7}$ T·m/A.` },
        answer: {
          kind: 'number', accept: [6.28], tolerance: 0.03, unit: 'µT·m', verify: () => 4 * Math.PI * 1e-7 * 5 * 1e6,
          feedback: {
            '0': S`No charge crosses the gap, but the electric flux there is growing.`,
            '5': S`That is the current. Multiply by $\mu_0$.`
          }
        },
        reveal: S`$\mu_0 I = 4\pi\times10^{-7}\times5 \approx 6.28\ \mu$T·m, the same as around the wire.`
      },
      {
        type: 'check', id: 'continuity',
        title: 'What the old law forbids',
        body: S`Ampère's old law reads $\nabla\times\mathbf B = \mu_0\mathbf J$. Take the divergence of both sides.`,
        question: 'What must then hold for every current?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\nabla\cdot\mathbf J = 0$: charge never piles up`, correct: true, feedback: S`The divergence of a curl is zero, so the right side must vanish too.` },
            { text: S`$\mathbf J = 0$: no current at all`, feedback: S`Only its divergence must vanish. A steady current around a ring passes this test.` },
            { text: 'Nothing new', feedback: S`The left side becomes zero for every smooth $\mathbf B$. That leaves a condition on $\mathbf J$.` }
          ]
        },
        reveal: S`Charging a plate breaks that rule. Add $\mu_0\varepsilon_0\,\partial_t\mathbf E$ and use Gauss's law. The same step now gives $\partial_t\rho + \nabla\cdot\mathbf J = 0$: charge is conserved.`
      },
      {
        type: 'derive', id: 'wave-equation',
        title: 'The fields become a wave',
        body: S`Now take empty space: $\rho = 0$ and $\mathbf J = 0$.`,
        figure: { widget: 'field.superposition', params: { A2: 0 }, controls: ['t'], readout: false },
        steps: [
          { tex: S`\nabla\times(\nabla\times\mathbf E) = -\partial_t(\nabla\times\mathbf B)`, why: "Take the curl of Faraday's law and swap the derivatives." },
          { tex: S`\nabla\times(\nabla\times\mathbf E) = -\nabla^2\mathbf E`, why: S`A vector identity, with $\nabla\cdot\mathbf E = 0$ in empty space.` },
          { ask: 'What replaces the curl of B?', tex: S`\nabla^2\mathbf E = \mu_0\varepsilon_0\,\partial_t^2\mathbf E`, why: 'The Ampère-Maxwell equation without current.' },
          { tex: S`c = 1/\sqrt{\mu_0\varepsilon_0} \approx 3.00\times10^8\ \mathrm{m/s}`, why: 'Compare with the wave equation. One electric and one magnetic constant give the speed of light.' }
        ]
      },
      {
        type: 'define', id: 'plane-wave',
        title: 'A plane wave',
        term: 'Electromagnetic plane wave in vacuum',
        symbol: S`$\mathbf B = \dfrac{1}{c}\,\hat{\mathbf n}\times\mathbf E$`,
        statement: S`For a wave that depends only on $\hat{\mathbf n}\cdot\mathbf r - ct$, the fields are at right angles to $\hat{\mathbf n}$ and to each other, with $|\mathbf E| = c|\mathbf B|$.`,
        hypotheses: ['Empty space: no charge and no current.', S`It travels in the single direction $\hat{\mathbf n}$.`, 'No constant background field is added.']
      },
      {
        type: 'check', id: 'direction',
        title: 'Find the magnetic field',
        body: S`A plane wave travels toward $+x$. At one point $\mathbf E = E\,\hat{\mathbf y}$ with $E > 0$.`,
        question: 'Complete the magnetic field there.',
        answer: {
          kind: 'slots',
          template: S`$\mathbf B =$ {0} times {1}.`,
          tiles: [S`$cE$`, S`$-\hat{\mathbf z}$`, S`$E/c$`, S`$\hat{\mathbf x}$`, S`$\hat{\mathbf z}$`],
          solution: [S`$E/c$`, S`$\hat{\mathbf z}$`],
          feedback: {
            '0:$cE$': S`In SI, $E = cB$. Divide by $c$.`,
            '1:$-\\hat{\\mathbf z}$': S`$\hat{\mathbf x}\times\hat{\mathbf y} = +\hat{\mathbf z}$. With this direction the wave would run toward $-x$.`,
            '1:$\\hat{\\mathbf x}$': S`The magnetic field has no part along the direction of travel.`
          }
        },
        reveal: S`$\mathbf E\times\mathbf B$ points the way the wave goes: $\hat{\mathbf y}\times\hat{\mathbf z} = \hat{\mathbf x}$.`
      },
      {
        type: 'counterexample', id: 'standing-b',
        title: 'Back to the frozen pattern',
        claim: 'In vacuum, E and B always peak at the same places.',
        body: S`Here $E_y \propto \sin kx\cos\omega t$ and $B_z \propto -\cos kx\sin\omega t$.`,
        question: 'Where E is always zero, what does B do?',
        figure: { widget: 'field.superposition', params: { way: -1, lag: 0 }, controls: [], readout: false, caption: S`Their sum stands for $E_y$.` },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Swings most', correct: true, feedback: S`Where $\sin kx = 0$, $\cos kx = \pm1$.` },
            { text: 'Stays zero too', feedback: S`Compare $\sin kx$ with $\cos kx$. They are not zero together.` },
            { text: 'Holds a nonzero value', feedback: S`It carries the factor $\sin\omega t$, so it changes in time.` }
          ]
        },
        reveal: 'The magnetic pattern sits a quarter wavelength away, and a quarter period out of step.',
        drops: 'Peaking together needs a wave that travels one way. Two directions break it.'
      },
      {
        type: 'limits', id: 'candidates',
        title: 'Test a proposed field',
        body: S`Here $\mathbf B$ can be chosen to suit each $\mathbf E$.`,
        question: 'Which electric fields can exist in empty space?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$E_0\cos k(x-ct)\,\hat{\mathbf y}$`, correct: true, feedback: 'Transverse, and it moves at c.' },
            { text: S`A constant field $E_0\hat{\mathbf x}$`, correct: true, feedback: 'All derivatives vanish, so every equation holds.' },
            { text: S`$E_0\cos k(x-2ct)\,\hat{\mathbf y}$`, feedback: S`It moves at $2c$ and fails the wave equation.` },
            { text: S`$E_0\cos k(x-ct)\,\hat{\mathbf x}$`, feedback: S`Its divergence is not zero, so it needs charge. The wave equation alone misses this.` }
          ]
        },
        reveal: 'The wave equation is necessary. The divergence conditions must hold too.',
        tests: [
          { name: 'Units', result: S`$\mu_0\varepsilon_0$ has units $\mathrm{s^2/m^2}$, one over a speed squared.` },
          { name: 'Matter', result: 'Inside materials the speed and the field relations change.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Explain why a changing electric field must appear in the magnetic equation.',
          'Derive the wave speed from the curl equations.',
          'Give the direction and size of B in a plane wave, and say when that rule fails.'
        ]
      }
    ]
  });

  register('fields-in-matter', {
    objective: S`Describe how matter answers a field, and apply the boundary conditions with their material model.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'slab',
        title: 'Slide in an insulator',
        body: S`Picture two isolated charged plates with two empty layers between them. An insulator that polarizes will fill the right layer.`,
        question: 'What happens to the electric field in the right layer?',
        figure: { widget: 'field.dielectric', params: { e1: 1, e2: 1, D: 3 }, controls: [], readout: false },
        then: { set: { e2: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It gets weaker', correct: true, feedback: 'Molecules stretch, and their ends put charge on the surface that opposes the plates.' },
            { text: 'It gets stronger', feedback: 'The surface charge faces each plate with the opposite sign, so it cancels part of their field.' },
            { text: 'It stays the same', feedback: 'The plate charge is unchanged, but the material adds bound charge of its own.' }
          ]
        },
        reveal: S`The field drops to a third. The free charge on the plates has not moved.`
      },
      {
        type: 'discover', id: 'half',
        title: 'Set the ratio',
        body: S`The numbers $\varepsilon_1, \varepsilon_2$ say how strongly each layer polarizes.`,
        figure: { widget: 'field.dielectric', params: { e1: 1, e2: 3 }, controls: ['e1', 'e2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Make the right field half the left one.' },
        reveal: S`With no free charge on the boundary, $\varepsilon_1 E_1 = \varepsilon_2 E_2$. Doubling the permittivity halves the field.`
      },
      {
        type: 'idea', id: 'bookkeeping',
        title: 'Two kinds of charge',
        body: S`Polarization $\mathbf P$ is dipole moment per volume. Its ends make bound charge. The field $\mathbf D = \varepsilon_0\mathbf E + \mathbf P$ is built so that $\nabla\cdot\mathbf D = \rho_{\rm free}$: its divergence counts only the charge you placed. For magnets, $\mathbf H = \mathbf B/\mu_0 - \mathbf M$ plays the matching role with currents.`,
        figure: { widget: 'field.dielectric', params: { e1: 1.5, e2: 4 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'capacitor',
        title: 'Read the voltmeter',
        body: S`Isolated plates show $12$ V with vacuum between them. A material of relative permittivity $\varepsilon_r = 5$, meaning $\varepsilon = 5\,\varepsilon_0$, now fills the whole gap.`,
        figure: { widget: 'field.dielectric', params: { e1: 1, e2: 1 }, controls: [], readout: false },
        question: 'What voltage do they show now, in volts?',
        answer: {
          kind: 'number', accept: [2.4], tolerance: 0.01, unit: 'V', verify: () => 12 / 5,
          feedback: {
            '60': S`The bound charge opposes the plate charge, so the field falls. Divide by $\varepsilon_r$.`,
            '12': 'That would need a battery holding the voltage. Here the charge is fixed instead.'
          }
        },
        reveal: S`The field and voltage fall by $\varepsilon_r$: $12/5 = 2.4$ V.`
      },
      {
        type: 'define', id: 'linear',
        title: 'The simplest material model',
        term: 'Linear, isotropic dielectric',
        symbol: S`$\mathbf D = \varepsilon\mathbf E,\quad \mathbf P = (\varepsilon - \varepsilon_0)\mathbf E$`,
        statement: S`The polarization is proportional to the field and points along it. This is an approximate model of a material, not one of Maxwell's equations.`,
        hypotheses: ['The field is weak enough for a linear response.', 'All directions in the material behave alike.', 'The field changes slowly compared with the response time.', 'There is no frozen-in polarization.']
      },
      {
        type: 'discover', id: 'crystal',
        title: 'A crystal with a preference',
        body: S`This crystal responds more along the horizontal axis than the vertical. Turn the field.`,
        figure: { widget: 'field.dielectric', params: { look: 'crystal', turn: 25 }, controls: ['turn'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'along' }, prompt: S`Make $\mathbf D$ point the same way as $\mathbf E$.` },
        reveal: S`Only along the two crystal axes do they line up. In other directions each component is multiplied by its own permittivity.`
      },
      {
        type: 'counterexample', id: 'tilted',
        title: 'Halfway between the axes',
        claim: S`In a linear material, $\mathbf D$ is always parallel to $\mathbf E$.`,
        body: S`Now $D_x = 3\varepsilon_0 E_x$ and $D_y = 1.5\,\varepsilon_0 E_y$, with $\mathbf E$ at $45^\circ$.`,
        question: 'What is the angle between D and E, in degrees?',
        figure: { widget: 'field.dielectric', params: { look: 'crystal', turn: 45 }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [18.4], tolerance: 0.2, unit: '°', verify: () => 45 - Math.atan(1.5 / 3) * 180 / Math.PI,
          feedback: {
            '26.6': S`That is the direction of $\mathbf D$. Subtract it from $45^\circ$.`,
            '0': S`The components are stretched unequally, which tilts the arrow.`
          }
        },
        reveal: S`$\mathbf D$ points at $\arctan(1/2) \approx 26.6^\circ$, which is $18.4^\circ$ from $\mathbf E$.`,
        drops: 'The claim needs isotropy. Linearity alone gives a tensor relation.'
      },
      {
        type: 'derive', id: 'boundary',
        title: 'Cross a boundary',
        body: S`Free charge $\sigma$ per area sits on the surface between materials 1 and 2. The normal $\hat{\mathbf n}$ points from 1 to 2. The subscript $n$ marks the part of a field along $\hat{\mathbf n}$, and $t$ the part along the surface.`,
        figure: { widget: 'field.dielectric', params: { e1: 1.5, e2: 3, sheet: 2 }, controls: [], readout: false, locked: true },
        steps: [
          { text: S`Surround a patch with a very flat box, one face on each side.`, why: 'The thin sides then carry no flux.' },
          { ask: 'What does the box give for D?', tex: S`D_{2n} - D_{1n} = \sigma`, why: S`Gauss's law for $\mathbf D$ counts only the free charge.` },
          { text: S`Now take a very thin loop with one long side on each side of the surface.`, why: 'It encloses almost no area, so almost no changing flux.' },
          { tex: S`E_{2t} = E_{1t}`, why: "Faraday's law, with finite fields." }
        ]
      },
      {
        type: 'check', id: 'sheet',
        title: 'A charged boundary',
        body: S`$D_{1n} = 3$ nC/m², the boundary holds $+2$ nC/m² of free charge, and material 2 has $\varepsilon = 2.5\,\varepsilon_0$. All fields point along the normal. $\varepsilon_0 = 8.854\times10^{-12}$ F/m.`,
        question: S`What is $E_2$, in V/m?`,
        answer: {
          kind: 'number', accept: [226], tolerance: 2, unit: 'V/m', verify: () => (3e-9 + 2e-9) / (2.5 * 8.854e-12),
          feedback: {
            '136': S`That keeps $D$ continuous. The free charge makes it jump.`,
            '45': S`That is $3 - 2$. Crossing along $\hat{\mathbf n}$ adds the positive sheet charge.`,
            '565': S`That is $D_2/\varepsilon_0$. Divide by $2.5$ too.`
          }
        },
        reveal: S`$D_{2n} = 5$ nC/m², so $E_2 = 5\times10^{-9}/(2.5\,\varepsilon_0) \approx 226$ V/m.`
      },
      {
        type: 'check', id: 'jumps',
        title: 'State the two conditions',
        question: 'Fill in each jump.',
        answer: {
          kind: 'slots',
          template: S`$\begin{aligned} D_{2n} - D_{1n} &= {0} \\[1em] E_{2t} - E_{1t} &= {1} \end{aligned}$`,
          tiles: [S`$\sigma_{\rm bound}$`, S`$0$`, S`$\sigma_{\rm free}/\varepsilon_0$`, S`$\sigma_{\rm free}$`],
          solution: [S`$\sigma_{\rm free}$`, S`$0$`],
          feedback: {
            '0:$\\sigma_{\\rm bound}$': S`Bound charge is already inside $\mathbf P$, so $\mathbf D$ does not count it.`,
            '0:$\\sigma_{\\rm free}/\\varepsilon_0$': S`$\mathbf D$ already has units of charge per area.`,
            '1:$\\sigma_{\\rm free}$': S`A thin loop finds no jump in the tangential field.`
          }
        },
        reveal: S`The normal part of $\mathbf D$ knows the free charge. The tangential part of $\mathbf E$ passes through unchanged.`
      },
      {
        type: 'limits', id: 'extreme',
        title: 'Push the permittivity',
        body: S`Two plates keep a fixed free charge. A material of relative permittivity $\varepsilon_r$ fills the gap between them.`,
        question: S`As $\varepsilon_r \to \infty$, what happens to the field $E$ in the material?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'It goes to zero', correct: true, feedback: 'Bound charge almost cancels the plate charge, much as a conductor would.' },
            { text: 'It grows without limit', feedback: S`$E = D/\varepsilon$, and $D$ stays fixed.` },
            { text: 'It keeps its vacuum value', feedback: S`That is the other limit, $\varepsilon_r = 1$.` }
          ]
        },
        reveal: S`$\varepsilon_r = 1$ gives $\mathbf P = 0$, ordinary vacuum.`,
        tests: [
          { name: 'Units', result: S`$\mathbf D$ and $\mathbf P$ are in C/m², the units of surface charge.` },
          { name: 'Fast fields', result: 'Permittivity depends on frequency, and energy can be absorbed.' }
        ]
      },
      {
        type: 'check', id: 'when',
        title: 'Trust the model?',
        question: S`Where would one constant number $\varepsilon$ fail?`,
        answer: {
          kind: 'multi',
          options: [
            { text: 'A very intense laser in a crystal', correct: true, feedback: 'The response stops being proportional to the field.' },
            { text: 'A ferroelectric holding polarization at zero field', correct: true, feedback: S`$\mathbf P$ is not zero when $\mathbf E$ is.` },
            { text: 'Visible light compared with a static field', correct: true, feedback: 'Molecules cannot follow fast fields equally well.' },
            { text: 'A weak static field in oil', feedback: 'This is a good case for the linear, isotropic model.' }
          ]
        },
        reveal: "Inside matter, Maxwell's equations need a stated material response beside them."
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Explain a weaker field inside matter by bound charge.',
          S`Apply the jump conditions for $D_n$ and $E_t$.`,
          S`Say what $\mathbf D = \varepsilon\mathbf E$ assumes, and when a tensor is needed.`
        ]
      }
    ]
  });

  register('special-relativity', {
    objective: S`Say who measures each time and length, and use the invariant interval and energy-momentum relation.`,
    minutes: 12,
    cards: [
      {
        type: 'discover', id: 'slow-clock',
        title: 'Lose a second in flight',
        body: S`Each clock counts light bouncing between two mirrors. You rest in the lab; one clock flies past. Set its speed.`,
        figure: { widget: 'relativity.clocks', params: { beta: 0.3 }, controls: ['beta'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'four' }, prompt: 'Make the flying clock show 4 s while yours show 5 s.' },
        reveal: S`At $0.6c$ the flying clock records $4$ s. In your frame its light takes a longer, slanted path at the same speed $c$, so each tick takes longer.`
      },
      {
        type: 'idea', id: 'gamma',
        title: 'The factor gamma',
        body: S`Two postulates drive this: the laws agree in all inertial frames, and light in vacuum moves at $c$ in each. A clock moving past you at speed $v$ records its own time $\Delta\tau$ while yours is $\Delta t$:<br>$\Delta\tau = \Delta t/\gamma,\quad \gamma = 1/\sqrt{1 - v^2/c^2}$`,
        figure: { widget: 'relativity.clocks', params: { beta: 0.8 }, controls: ['t'], readout: true }
      },
      {
        type: 'check', id: 'muon',
        title: 'How far a muon flies',
        body: S`At rest a muon lives $2.2\ \mu$s on average. One flies past the lab at $0.9c$. Use $c = 3.00\times10^8$ m/s.`,
        figure: { widget: 'relativity.clocks', params: { beta: 0.9 }, controls: [], readout: false },
        question: 'How far does it travel on average in the lab, in meters?',
        answer: {
          kind: 'number', accept: [1363], tolerance: 20, unit: 'm', verify: () => 0.9 * 3.0e8 * 2.2e-6 / Math.sqrt(1 - 0.9 ** 2),
          feedback: {
            '594': S`That uses the muon's own lifetime with lab distance. The lab measures the lifetime stretched by $\gamma \approx 2.3$.`,
            '259': S`You divided by $\gamma$. The lab time is the longer one.`
          }
        },
        reveal: S`$\gamma = 2.29$, so the lab lifetime is $5.05\ \mu$s and the distance about $1.36$ km. Without dilation it would be $0.59$ km. Muons made high in the air reach the ground thanks to still larger factors.`
      },
      {
        type: 'check', id: 'muon-view',
        title: 'The same trip, for the muon',
        body: S`In the lab the muon crosses a stretch of ground $1363$ m long and then decays. In the muon's own frame this ground rushes past at $0.9c$ for $2.2\ \mu$s.`,
        question: 'How long is this stretch of ground for the muon?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$594$ m`, correct: true, feedback: S`$0.9c\times2.2\ \mu$s $= 594$ m, which is $1363/\gamma$.` },
            { text: S`$1363$ m`, feedback: 'That is its length for someone at rest beside it. For the muon the ground moves.' },
            { text: S`$3127$ m`, feedback: S`You multiplied by $\gamma$. A moving length is shorter along its motion.` }
          ]
        },
        reveal: S`This is length contraction: $L = L_0/\gamma$, where $L_0$ is the length measured at rest beside the object. The lab says the muon's clock runs slow. The muon says the ground is short. Both agree where it decays.`
      },
      {
        type: 'predict', id: 'order',
        title: 'Which came first?',
        body: S`For you, event O happens here at $t = 0$, and a second event at $t = 2$ s, $4$ light-seconds away. An observer passes you at O and moves at $0.6c$ toward the place of the second event.`,
        question: 'For that observer, when does the second event happen?',
        figure: { widget: 'relativity.spacetime', params: { x: 4, t: 2, beta: 0 }, controls: [], readout: false },
        then: { set: { beta: 0.6 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Before O', correct: true, feedback: S`$t' = \gamma(t - \beta x) = 1.25\,(2 - 2.4) = -0.5$ s.` },
            { text: 'After O, but later than 2 s', feedback: S`Time dilation applies to one clock present at both events. No clock can reach both of these.` },
            { text: 'After O, as for you', feedback: S`The formula $t' = \gamma(t - \beta x)$ includes the place. Far events can change order.` }
          ]
        },
        reveal: 'Simultaneity depends on the observer. No signal could link these two events, so no cause and effect is reversed.'
      },
      {
        type: 'discover', id: 'now',
        title: "Find the rider's now",
        body: S`O is here and now; P is another event. The tilted plane holds what a moving rider calls simultaneous with O.`,
        figure: { widget: 'lab.light-cone', params: {}, controls: ['speed'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'together' }, prompt: 'Find a speed that makes P simultaneous with O.' },
        reveal: 'The rider whose plane passes through P says both happened at once. Other riders put P before or after.'
      },
      {
        type: 'define', id: 'interval',
        title: 'What everyone agrees on',
        term: 'Spacetime interval',
        symbol: S`$\Delta s^2 = c^2\Delta t^2 - \Delta x^2 - \Delta y^2 - \Delta z^2$`,
        statement: S`All inertial observers get the same $\Delta s^2$ for two events. Positive is timelike, zero lightlike, negative spacelike. This lesson uses the signature $+---$.`,
        hypotheses: ['Both observers are inertial.', 'Gravity is negligible, so spacetime is flat.', 'Each observer uses their own synchronized clocks and rulers.']
      },
      {
        type: 'check', id: 'proper',
        title: 'Time on the traveler',
        body: S`In the lab two flashes are $5\ \mu$s and $900$ m apart. A probe coasts at steady speed from one to the other. Take $c = 300$ m/$\mu$s.`,
        question: "How much time passes on the probe's own clock, in μs?",
        answer: {
          kind: 'number', accept: [4], tolerance: 0.01, unit: 'µs', verify: () => Math.sqrt((300 * 5) ** 2 - 900 ** 2) / 300,
          feedback: {
            '5.83': 'You added the squares. The space part enters with a minus sign.',
            '2': S`Subtract the squares, $1500^2 - 900^2$, before taking the root.`,
            '5': 'That is the lab time. The probe is at both events, so its clock reads less.'
          }
        },
        reveal: S`$c\Delta\tau = \sqrt{1500^2 - 900^2} = 1200$ m, so $\Delta\tau = 4\ \mu$s.`
      },
      {
        type: 'derive', id: 'dilation',
        title: 'Time dilation in three lines',
        body: S`A clock passes you at steady speed $v$ and ticks twice.`,
        figure: { widget: 'relativity.spacetime', params: { x: 3, t: 5, beta: 0.6 }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`\Delta s^2 = c^2\Delta\tau^2`, why: 'In the clock frame both ticks happen at one place.' },
          { tex: S`\Delta s^2 = c^2\Delta t^2 - v^2\Delta t^2`, why: S`In your frame the clock moves $v\Delta t$ between ticks.` },
          { ask: 'The interval is the same for both. What follows?', tex: S`\Delta\tau = \Delta t\sqrt{1 - v^2/c^2}`, why: 'Set the two expressions equal and take the positive root.' }
        ]
      },
      {
        type: 'counterexample', id: 'spacelike',
        title: 'Test a tidy rule',
        claim: 'If one event is earlier for you, it is earlier for everyone.',
        body: S`In your frame event B is $1200$ m from A and happens $2\ \mu$s after it. Light covers only $600$ m in that time.`,
        question: S`An observer moves from A toward B at speed $v$ and finds A and B simultaneous. What is $v/c$?`,
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0.001, verify: () => 600 / 1200,
          feedback: {
            '2': S`That is $\Delta x/(c\Delta t)$. A speed above $c$ is not available.`
          }
        },
        hint: S`Set $\Delta t - v\Delta x/c^2 = 0$.`,
        reveal: S`$v/c = c\Delta t/\Delta x = 0.5$. For faster observers B happens first.`,
        drops: 'Agreement on order needs a timelike or lightlike separation. This one is spacelike.'
      },
      {
        type: 'check', id: 'energy-momentum',
        title: 'Energy with momentum',
        body: S`A particle of rest mass $m$ has total energy $E$ and momentum $p$. Energy and momentum also form an invariant.`,
        question: 'Complete the relation.',
        answer: {
          kind: 'slots',
          template: S`$E^2 =$ {0} $+$ {1}`,
          tiles: [S`$m^2c^2$`, S`$p^2c^2$`, S`$p^2c^4$`, S`$m^2c^4$`],
          solution: [S`$p^2c^2$`, S`$m^2c^4$`],
          also: [[S`$m^2c^4$`, S`$p^2c^2$`]],
          feedback: {
            '0:$p^2c^4$': S`$pc$ is an energy. Two more factors of $c$ spoil the units.`,
            '1:$m^2c^2$': S`The rest energy is $mc^2$, so its square has $c^4$.`
          }
        },
        reveal: S`At $p = 0$ this is $E = mc^2$. For light, $m = 0$ and $E = pc$.`
      },
      {
        type: 'check', id: 'double-energy',
        title: 'As much again',
        body: S`A particle with $m > 0$ has total energy $\gamma mc^2$. Its kinetic energy is what exceeds the rest energy.`,
        question: S`At what $v/c$ does kinetic energy equal rest energy?`,
        answer: { kind: 'estimate', min: 0, max: 1, step: 0.001, value: 0.866, tolerance: 0.02, verify: () => Math.sqrt(1 - 1 / 4) },
        hint: S`You need $\gamma = 2$.`,
        reveal: S`$\gamma = 2$ gives $v/c = \sqrt{3}/2 \approx 0.866$. Each further step toward $c$ costs far more energy.`
      },
      {
        type: 'limits', id: 'slow',
        title: 'Slow the clock down',
        body: S`Let $v$ be much smaller than $c$.`,
        question: S`What does $(\gamma - 1)mc^2$ become?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\tfrac12 mv^2$`, correct: true, feedback: S`$\gamma \approx 1 + v^2/(2c^2)$.` },
            { text: S`$mv^2$`, feedback: S`The expansion of $1/\sqrt{1-x}$ starts $1 + x/2$. Keep the half.` },
            { text: S`$mc^2$`, feedback: S`That is the rest energy. It was subtracted.` }
          ]
        },
        reveal: 'Newtonian mechanics returns as the slow limit, where the two clocks almost agree.',
        tests: [
          { name: 'Approaching c', result: S`$\gamma$ grows without bound, so a massive body cannot reach $c$.` },
          { name: 'Gravity', result: 'Near strong gravity this flat description needs general relativity.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          "Tell a clock's own time from the time another observer assigns.",
          'Use the interval to test whether two events can change order.',
          S`Use $E^2 = p^2c^2 + m^2c^4$ and recover the slow-speed energy.`
        ]
      }
    ]
  });

  register('classical-field-action', {
    objective: S`Derive a field equation from a local action, and test it with trial waves.`,
    minutes: 11,
    cards: [
      {
        type: 'predict', id: 'string',
        title: 'Let a string go',
        body: S`Pull an ideal string aside a quarter of the way along, then let it go. Both ends stay fixed.`,
        question: 'What does it look like half a period later?',
        figure: { widget: 'field.string-modes', params: { p: 0.25, t: 0 }, controls: [], readout: false },
        then: { set: { t: 0.5 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Upside down, corner near the other end', correct: true, feedback: 'The pattern comes back inverted and reversed from left to right.' },
            { text: 'Upside down, corner in the same place', feedback: 'Every mode would have to come back inverted. The even ones come back upright, and that moves the corner.' },
            { text: 'Flat and at rest', feedback: 'Without friction the energy stays. A string that is flat and at rest has none.' }
          ]
        },
        reveal: 'Each point of the string is its own moving coordinate, tied to its neighbors.'
      },
      {
        type: 'idea', id: 'field',
        title: 'A coordinate at every point',
        body: S`A field has one coordinate at each place: here the height $y(x,t)$. Take mass per length $\mu$, tension $T$, and small slopes. The action adds up kinetic minus stored energy:<br>$S = \iint \left[\tfrac12\mu(\partial_t y)^2 - \tfrac12 T(\partial_x y)^2\right] dx\,dt$`,
        figure: { widget: 'field.string-modes', params: { p: 0.4 }, controls: ['t'], readout: false }
      },
      {
        type: 'discover', id: 'least',
        title: 'Shape a throw',
        body: S`One coordinate first. A ball goes up and comes back, with both ends fixed. Drag the corners, or settle them a sweep at a time.`,
        figure: { widget: 'field.path-action', params: { mode: 'throw' }, controls: ['relax'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'throw' }, prompt: 'Bring the action within 0.1 of the least.' },
        reveal: 'The best path is close to a parabola, the real flight. Small changes to it change the action very little. That flatness is what "stationary" means.'
      },
      {
        type: 'derive', id: 'euler-lagrange',
        title: 'From a number to an equation',
        body: S`Let $\mathcal L(\phi, \partial_t\phi, \partial_x\phi)$ be the Lagrangian density. Nudge $\phi$ by a small $\delta\phi$ that vanishes at the edges.`,
        figure: { widget: 'field.string-modes', params: { start: 'mix', mix: [0.7, 0, 0.4, 0, 0, 0] }, controls: ['t'], readout: false },
        steps: [
          { tex: S`\delta\mathcal L = \frac{\partial\mathcal L}{\partial\phi}\delta\phi + \sum_\mu \frac{\partial\mathcal L}{\partial(\partial_\mu\phi)}\,\partial_\mu\delta\phi`, why: S`Chain rule, with $\mu$ running over $t$ and $x$. The action changes by $\delta S = \int\delta\mathcal L\,dx\,dt$.` },
          { ask: 'How can the derivative be moved off the nudge?', tex: S`\delta S = \int \left(\frac{\partial\mathcal L}{\partial\phi} - \sum_\mu \partial_\mu\frac{\partial\mathcal L}{\partial(\partial_\mu\phi)}\right)\delta\phi\, dx\,dt`, why: 'Integrate by parts. The boundary term vanishes with the nudge.' },
          { text: S`Stationary means $\delta S = 0$ for every allowed nudge.`, why: "This is Hamilton's principle." },
          { tex: S`\frac{\partial\mathcal L}{\partial\phi} - \sum_\mu\partial_\mu\frac{\partial\mathcal L}{\partial(\partial_\mu\phi)} = 0`, why: 'A nudge can be placed anywhere, so the bracket vanishes everywhere.' }
        ]
      },
      {
        type: 'define', id: 'field-equation',
        title: 'The field equation',
        term: 'Euler-Lagrange equation for a field',
        symbol: S`$\partial_\mu \dfrac{\partial\mathcal L}{\partial(\partial_\mu\phi)} = \dfrac{\partial\mathcal L}{\partial\phi}$`,
        statement: S`A field that makes $S = \int\mathcal L\,dx\,dt$ stationary satisfies this equation at each point. Repeated $\mu$ is summed over time and space.`,
        hypotheses: [S`$\mathcal L$ depends on the field and its first derivatives at one point.`, S`$\mathcal L$ and $\phi$ are smooth enough to differentiate twice.`, 'Variations vanish on the boundary.']
      },
      {
        type: 'check', id: 'klein-gordon',
        title: 'Find the equation of this field',
        body: S`Take $c = 1$ and $\mathcal L = \tfrac12\left[(\partial_t\phi)^2 - (\partial_x\phi)^2 - m^2\phi^2\right]$.`,
        question: 'Build the field equation.',
        answer: {
          kind: 'slots',
          template: S`$\begin{aligned} &{0} - {1} \\[1em] &{} + {2} = 0 \end{aligned}$`,
          tiles: [S`$m\phi$`, S`$\partial_x^2\phi$`, S`$m^2\phi$`, S`$\partial_t\phi$`, S`$\partial_t^2\phi$`],
          solution: [S`$\partial_t^2\phi$`, S`$\partial_x^2\phi$`, S`$m^2\phi$`],
          feedback: {
            '2:$m\\phi$': S`Differentiating $\tfrac12 m^2\phi^2$ keeps $m^2$.`,
            '0:$\\partial_t\\phi$': S`$\partial\mathcal L/\partial(\partial_t\phi) = \partial_t\phi$, and the equation takes one more time derivative.`,
            '0:$\\partial_x^2\\phi$': S`The time derivative enters $\mathcal L$ with a plus sign, the space one with a minus.`
          }
        },
        reveal: S`This is the free scalar field equation. Each term comes from one term of $\mathcal L$.`
      },
      {
        type: 'check', id: 'trial-wave',
        title: 'Try a wave',
        body: S`Take $\mathord{k = 8}$ and $\mathord{m = 6}$, in units with $\mathord{c = \hbar = 1}$. Put $\phi = \cos(kx - \omega t)$ into<br>$\partial_t^2\phi - \partial_x^2\phi + m^2\phi = 0$`,
        question: S`What is the positive $\omega$?`,
        figure: { widget: 'field.superposition', params: { A2: 0 }, controls: ['t'], readout: false, caption: 'A traveling trial wave.' },
        answer: {
          kind: 'number', accept: [10], tolerance: 0, verify: () => Math.sqrt(8 ** 2 + 6 ** 2),
          feedback: {
            '14': S`The squares add: $\omega^2 = k^2 + m^2$.`,
            '100': S`That is $\omega^2$.`,
            '5.29': S`Subtracting gives the wrong sign. Each space derivative adds $+k^2$ here.`
          }
        },
        reveal: S`$-\omega^2 + k^2 + m^2 = 0$, so $\omega = \sqrt{64+36} = 10$.`
      },
      {
        type: 'check', id: 'string-speed',
        title: 'Back to the string',
        body: S`The string's equation is $\mu\,\partial_t^2 y = T\,\partial_x^2 y$. Take $T = 80$ N and $\mu = 0.005$ kg/m.`,
        question: 'About how fast do waves run on it, in m/s?',
        answer: { kind: 'estimate', min: 0, max: 400, step: 1, value: 126, tolerance: 8, unit: 'm/s', verify: () => Math.sqrt(80 / 0.005) },
        hint: S`Compare with $\partial_t^2 y = v^2\partial_x^2 y$.`,
        reveal: S`$v = \sqrt{T/\mu} = \sqrt{16000} \approx 126$ m/s. More tension means faster waves and a higher note.`
      },
      {
        type: 'counterexample', id: 'not-least',
        title: 'Stationary is not always least',
        claim: 'The real motion always has the smallest action.',
        body: S`A mass on a spring moves between two fixed ends. Make the trip long, then bend the path.`,
        figure: { widget: 'mech.action-paths', params: { mode: 'spring' }, controls: ['dur'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'below' }, prompt: 'Find a path with less action than the real motion.' },
        reveal: S`Past half a period, about $1.57$ s here, a broad bend lowers the action. The real path is still stationary: it is a saddle.`,
        drops: 'A minimum needs a short enough time interval. The field equation needs only stationarity.'
      },
      {
        type: 'check', id: 'noether',
        title: 'What stays constant',
        body: S`A long string has tension that varies with $x$ but not with $t$. Ignore the ends.`,
        question: 'Which total must stay constant?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Energy only', correct: true, feedback: 'The action is unchanged by a shift in time, not by a shift in space.' },
            { text: 'Momentum only', feedback: 'A change in tension reflects waves and pushes back, so momentum can change.' },
            { text: 'Energy and momentum', feedback: 'Space is not uniform here. Shifting the wave changes its action.' }
          ]
        },
        reveal: "Noether's theorem ties each continuous symmetry of the action to a conservation law: time shifts to energy, space shifts to momentum."
      },
      {
        type: 'limits', id: 'zero-k',
        title: 'Flatten the wave',
        body: S`In $\omega^2 = k^2 + m^2$, let $k = 0$.`,
        question: 'What does the field do?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`Every point oscillates together at $\omega = m$`, correct: true, feedback: S`No slope, so neighbors exert no force. Each point is one oscillator.` },
            { text: 'It stays still', feedback: S`The term $m^2\phi$ still pulls each point back toward zero.` },
            { text: 'It travels at speed 1', feedback: 'A uniform field has no crests that could travel.' }
          ]
        },
        reveal: S`With $m = 0$ instead, $\omega = |k|$, and every wave moves at speed $1$.`,
        tests: [
          { name: 'Units', result: S`With $c = \hbar = 1$, $\omega$, $k$, and $m$ share one unit.` },
          { name: 'Scope', result: 'This is a free, classical, linear field. Interactions add terms that mix the waves.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Treat a field as one coordinate at every point.',
          'Derive its equation by varying the action, and say why boundary terms vanish.',
          'Test the equation with waves, and link symmetries to conserved totals.'
        ]
      }
    ]
  });

  register('qed-introduction', {
    objective: S`Add quantum amplitudes correctly, count photon energies, and say what a Feynman diagram is and is not.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'dark',
        title: 'Two ways in, nothing arrives',
        body: S`One detection can happen two ways. Each way has an arrow, its amplitude. The chance is the squared length of the sum.`,
        figure: { widget: 'quantum.amplitudes', params: { r1: 0.5, r2: 0.4, phase: 110 }, controls: ['phase', 'r2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'dark' }, prompt: 'Make the chance of arrival zero.' },
        reveal: S`Equal lengths pointing in opposite directions cancel. Opening a second way can lower the chance of arrival.`
      },
      {
        type: 'predict', id: 'record',
        title: 'Keep a record of the path',
        body: S`Particles crossed two slits one at a time and built up stripes. Now a detector records which slit each one used.`,
        question: 'What happens to the stripes?',
        figure: { widget: 'quantum.double-slit', params: { n: 2000, mark: 0 }, controls: [], readout: false },
        then: { set: { mark: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'They wash out', correct: true, feedback: 'The two ways now end in different final states, so their chances add without a cross term.' },
            { text: 'They stay as before', feedback: 'With a record, the two outcomes can be told apart. Then nothing interferes.' },
            { text: 'Two sharp copies of the slits appear', feedback: 'Each slit still spreads its own wave. The two broad patches overlap.' }
          ]
        },
        reveal: 'What can be distinguished in the final state decides what adds.'
      },
      {
        type: 'idea', id: 'rule',
        title: 'The counting rule',
        body: S`If alternatives lead to the same final state, add their complex amplitudes, then square: $P \propto |A_1 + A_2|^2$. If they lead to distinguishable final states, square each, then add: $P \propto |A_1|^2 + |A_2|^2$. Quantum theory predicts these chances. A single detection does not show an amplitude.`,
        figure: { widget: 'quantum.amplitudes', params: { r1: 0.5, r2: 0.5, phase: 120 }, controls: ['phase'], readout: true }
      },
      {
        type: 'check', id: 'square',
        title: 'Add, then square',
        body: S`Two indistinguishable ways have amplitudes $0.3$ and $0.4i$.`,
        question: 'What is the chance?',
        answer: {
          kind: 'number', accept: [0.25], tolerance: 0.001, verify: () => 0.3 ** 2 + 0.4 ** 2,
          feedback: {
            '0.49': S`That adds lengths. The arrows are at right angles, so add them as vectors.`,
            '0.5': S`That is the length of $A_1 + A_2$. Square it.`,
            '0.7': S`That adds the lengths and does not square.`
          }
        },
        reveal: S`$|0.3 + 0.4i|^2 = 0.09 + 0.16 = 0.25$.`
      },
      {
        type: 'define', id: 'photon',
        title: 'Light comes in quanta',
        term: 'Photon',
        symbol: S`$E = h\nu = \hbar\omega,\quad p = E/c$`,
        statement: S`A photon is one quantum of excitation of the electromagnetic field. These are its energy and the size of its momentum.`,
        hypotheses: ['It travels in vacuum.', S`It has one definite frequency $\nu$.`, S`$h = 6.626\times10^{-34}$ J·s and $\hbar = h/2\pi$.`]
      },
      {
        type: 'check', id: 'laser',
        title: 'Count a laser pointer',
        body: S`A green laser emits $1$ mW at wavelength $532$ nm. Use $h = 6.63\times10^{-34}$ J·s and $c = 3.00\times10^8$ m/s.`,
        question: S`About how many photons leave each second, in units of $10^{15}$?`,
        answer: { kind: 'estimate', min: 0, max: 10, step: 0.1, value: 2.7, tolerance: 0.3, verify: () => 1e-3 / (6.63e-34 * 3.0e8 / 532e-9) / 1e15 },
        hint: S`One photon carries $hc/\lambda$.`,
        reveal: S`Each carries $3.7\times10^{-19}$ J, so about $2.7\times10^{15}$ leave each second. A brighter beam of the same color means more photons, each with the same energy.`
      },
      {
        type: 'idea', id: 'diagram',
        title: 'Diagrams are terms in a series',
        body: S`In QED an amplitude is expanded in powers of the charge $e$. Each term has a drawing. A meeting point, or vertex, gives one factor of $e$. Outer lines are the particles prepared and detected. Inner lines are factors inside the sum, not tracks anyone sees.`,
        figure: { html: '<svg viewBox="0 0 320 130" role="img" aria-label="An electron line and a muon line joined by one dashed photon line at two vertices" style="width:100%;max-width:340px;height:auto"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M20 30H300M20 100H300"/><path d="M160 30V100" stroke-dasharray="6 5"/></g><g fill="currentColor" font-size="14"><circle cx="160" cy="30" r="4"/><circle cx="160" cy="100" r="4"/><text x="22" y="20">electron in</text><text x="228" y="20">electron out</text><text x="22" y="122">muon in</text><text x="248" y="122">muon out</text><text x="170" y="70">photon</text></g></svg>', caption: 'The simplest electron-muon scattering term.' }
      },
      {
        type: 'check', id: 'vertices',
        title: 'Two more vertices',
        body: S`One term of an amplitude has two vertices. A correction to it has four. Take $e^2 = 4\pi\alpha$ with $\alpha \approx 1/137$, in units with $\mathord{\hbar = c = \varepsilon_0 = 1}$.`,
        question: 'What charge factor do the two extra vertices bring?',
        answer: {
          kind: 'number', accept: [0.092], tolerance: 0.003, verify: () => 4 * Math.PI / 137,
          feedback: {
            '0.0073': S`That is $\alpha$. Two extra vertices give $e^2 = 4\pi\alpha$.`,
            '0.303': S`That is one power of $e$. There are two extra vertices.`
          }
        },
        reveal: S`The extra factor is $e^2 \approx 0.092$. Further factors from the sum over inner momenta often make corrections smaller still, near $\alpha/\pi$. Small terms let the series be useful.`
      },
      {
        type: 'derive', id: 'virtual',
        title: 'Why inner lines are odd',
        body: S`Can a free electron at rest emit a real photon of momentum $p > 0$?`,
        steps: [
          { tex: S`E_{\rm before} = mc^2`, why: 'The electron is at rest.' },
          { text: S`The electron must recoil with momentum of size $p$, opposite to the photon.`, why: 'Momentum is conserved.' },
          { ask: 'What is the total energy afterwards?', tex: S`E_{\rm after} = \sqrt{p^2c^2 + m^2c^4} + pc`, why: 'Recoiling electron plus photon.' },
          { tex: S`E_{\rm after} > mc^2`, why: S`The root alone exceeds $mc^2$, and $pc$ adds more. Energy cannot be conserved, so this cannot happen.` },
          { text: S`A vertex therefore appears only inside a larger process, where some line need not obey $E^2 = p^2c^2 + m^2c^4$.`, why: 'Any free electron is at rest in some inertial frame, so none escapes the argument. Such inner lines are called virtual.' }
        ]
      },
      {
        type: 'counterexample', id: 'marked',
        title: 'Test the adding rule',
        claim: 'Amplitudes of two alternatives always add before squaring.',
        body: S`Through each slit, the amplitude to reach a small detector is $0.2$, in phase. A perfect record shows which slit was used.`,
        question: 'What is the chance that the detector clicks?',
        figure: { widget: 'quantum.double-slit', params: { n: 2000, mark: 1 }, controls: [], readout: false, caption: 'The path is recorded: no stripes.' },
        answer: {
          kind: 'number', accept: [0.08], tolerance: 0.001, verify: () => 0.2 ** 2 + 0.2 ** 2,
          feedback: {
            '0.16': S`That is $|0.2 + 0.2|^2$. The record makes the two final states different.`,
            '0.04': S`That counts one slit. Both can lead to a click.`,
            '0.4': S`That adds the amplitudes and does not square.`
          }
        },
        reveal: S`$0.04 + 0.04 = 0.08$, half the unrecorded value of $0.16$.`,
        drops: 'Adding amplitudes needs the same final state, including every detector and surrounding record.'
      },
      {
        type: 'discover', id: 'running',
        title: 'Look closer at a charge',
        body: S`The coupling $g$ is the strength of a charge as a probe finds it. In this model it depends on the energy $\mu$ of the probe, and it equals $g_0$ at a reference energy $\mu_0$. Higher energy probes shorter distances.`,
        figure: { widget: 'field.running-coupling', params: { L: 1, b: 1 }, controls: ['L'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: S`Raise the scale until $g$ is twice $g_0$.` },
        reveal: S`In QED the coupling also grows at short distance, though very slowly: $\alpha$ is about $1/137$ at low energy and $1/128$ near $91$ GeV. Virtual pairs screen the charge.`
      },
      {
        type: 'check', id: 'claims',
        title: 'Sort the claims',
        question: 'Which statements are right?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Frequency sets the energy of each photon.', correct: true, feedback: S`$E = h\nu$.` },
            { text: 'Diagrams for the same final state add before squaring.', correct: true, feedback: 'They are amplitudes, so they interfere.' },
            { text: 'One diagram by itself is a measured probability.', feedback: 'It is one term of an amplitude. The sum must be squared and normalized.' },
            { text: 'A brighter beam has more energetic photons.', feedback: 'At one frequency, brightness changes the number, not the energy of each.' }
          ]
        },
        reveal: 'A rate also needs sums over spins, the available final momenta, and sometimes further corrections.'
      },
      {
        type: 'limits', id: 'edges',
        title: 'Turn the frequency down',
        body: S`Let the photon frequency go to zero.`,
        question: 'What happens to the energy of one photon?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It goes to zero', correct: true, feedback: S`$h\nu \to 0$, so very many photons make up a slow field, which then behaves classically.` },
            { text: 'It stays at a fixed minimum', feedback: S`A photon has no rest mass, so no rest energy sets a floor.` },
            { text: 'It grows without limit', feedback: S`That is short wavelength, the opposite limit.` }
          ]
        },
        reveal: 'Huge photon numbers in a suitable state recover the classical waves of Maxwell.',
        tests: [
          { name: 'Units', result: S`$h\nu$: J·s times $\mathrm{s^{-1}}$ gives J.` },
          { name: 'Model', result: 'This lesson gives no loop calculation. Real predictions need regularization and renormalization.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Decide whether to add amplitudes or probabilities.',
          'Count photons from power and frequency.',
          'Read a diagram as one term of an amplitude, with a factor of the charge per vertex.'
        ]
      }
    ]
  });
})();
