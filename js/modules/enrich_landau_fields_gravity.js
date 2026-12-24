/* Idempotent enrichment for Landau Batch 2: fields, advanced fields, and gravity. */
(function () {
  if (!window.MATH_MODULES) return;

  const S = String.raw;

  const guide = (title, intro, coreTask, method, limitingCase, failureMode) => ({
    title,
    intro,
    cards: [
      { title: 'Core Task', content: coreTask },
      { title: 'Method', content: method },
      { title: 'Contrasting/Limiting Case', content: limitingCase },
      { title: 'When This Method Fails', content: failureMode }
    ]
  });

  const walkthrough = (title, intro, coreArg, transferChain, check) => ({
    title,
    intro,
    sections: [
      { title: 'Core Argument', content: coreArg },
      { title: 'Worked Transfer Chain', content: transferChain },
      { title: 'Check for Understanding', content: check }
    ]
  });

  const stepList = (difficulty, question, contents, explanation) => ({
    difficulty,
    question,
    steps: contents.map(content => ({ content })),
    explanation
  });

  const cards3 = (defFront, defBack, whyFront, whyBack, howFront, howBack) => ([
    { type: 'define', front: defFront, back: defBack },
    { type: 'why', front: whyFront, back: whyBack },
    { type: 'how', front: howFront, back: howBack }
  ]);

  const DATA = {
    'landau-fields-relativity': {
      'field-language': {
        hook: { html: S`<p>Two vector fields can both vanish at the origin and grow linearly with distance: $\mathbf F_1=(x,y,0)$ pushes radially outward, while $\mathbf F_2=(-y,x,0)$ swirls counterclockwise. Which one produces net outward flux from the unit disk, and which one produces net circulation around its boundary?</p>` },
        definition: { html: S`<p>For a continuously differentiable scalar field $f:\mathbb R^3\to\mathbb R$ and vector field $\mathbf F:\mathbb R^3\to\mathbb R^3$ in Cartesian coordinates with standard right-handed basis, $\nabla f=(\partial_x f,\partial_y f,\partial_z f)$, $\nabla\cdot\mathbf F=\partial_x F_x+\partial_y F_y+\partial_z F_z$, and $\nabla\times\mathbf F=(\partial_y F_z-\partial_z F_y,\partial_z F_x-\partial_x F_z,\partial_x F_y-\partial_y F_x)$. The directional derivative per unit distance along unit vector $\mathbf u$ ($\|\mathbf u\|=1$) is $D_{\mathbf u}f=\nabla f\cdot\mathbf u$.</p>` },
        formalDefinitions: [
          {
            term: 'Gauss Divergence Theorem',
            symbol: S`$\iiint_V (\nabla\cdot\mathbf F)\,dV = \iint_{\partial V} \mathbf F\cdot d\mathbf A$`,
            definition: S`For a $C^1$ vector field $\mathbf F$ on a bounded region $V\subset\mathbb R^3$ with piecewise smooth closed boundary $\partial V$, outward unit normal $\hat{\mathbf n}$, and $d\mathbf A=\hat{\mathbf n}\,dA$. Both sides carry units of $[\mathbf F]\times\mathrm{length}^2$.`
          },
          {
            term: 'Stokes Theorem',
            symbol: S`$\iint_S (\nabla\times\mathbf F)\cdot d\mathbf A = \oint_{\partial S} \mathbf F\cdot d\boldsymbol\ell$`,
            definition: S`For a $C^1$ vector field $\mathbf F$ on an oriented piecewise smooth surface $S\subset\mathbb R^3$ with boundary $\partial S$ oriented by the right-hand rule matching the surface normal $\hat{\mathbf n}$. Both sides carry units of $[\mathbf F]\times\mathrm{length}$.`
          }
        ],
        stuckGuide: { html: S`<p>Check three items before differentiating or integrating: (1) normalize the direction vector whenever the prompt asks for change per unit distance; (2) match boundary orientation to the outward or right-hand-rule surface normal; (3) verify whether $\mathbf F$ is $C^1$ throughout the entire interior before invoking Gauss or Stokes.</p>` },
        selfStudyGuide: guide(
          'Separating Local Derivatives from Integral Balances',
          'Choose the local derivative or global integral that matches the geometry and boundary information.',
          S`<p>Identify whether the question asks for a rate of change along a direction, a net flux through a closed surface, or circulation around an oriented loop.</p>`,
          S`<ol><li>For a scalar field rate, compute $\nabla f$, normalize $\mathbf u=\mathbf v/\|\mathbf v\|$, and form $\nabla f\cdot\mathbf u$.</li><li>For closed-surface flux, evaluate $\nabla\cdot\mathbf F$ and integrate over $V$ when the volume integral is simpler than the boundary integral.</li><li>For boundary circulation, compute $\nabla\times\mathbf F$ and integrate its normal component over a spanning surface $S$ sharing the same boundary $\partial S$.</li></ol>`,
          S`<p>For a rigid rotation field $\mathbf F=(-y,x,0)$, $\nabla\cdot\mathbf F=0$ everywhere while $(\nabla\times\mathbf F)_z=2$. By contrast, the radial field $\mathbf F=(x,y,0)$ has $\nabla\cdot\mathbf F=2$ and $\nabla\times\mathbf F=\mathbf 0$.</p>`,
          S`<p>The integral theorems fail when singularities sit inside $V$ or $S$. The inverse-square field $\mathbf r/r^3$ has zero divergence for $r>0$, yet its flux out of a sphere enclosing the origin is $4\pi$ rather than $0$.</p>`
        ),
        universityWalkthrough: walkthrough(
          'From Partial Derivatives to Global Conservation',
          'Local differential operators encode infinitesimal surface and loop integrals.',
          S`<p>Divergence is the limit of outward flux per unit volume around a shrinking box, and each component of curl is the limit of boundary circulation per unit area around a shrinking rectangle. Partitioning a macroscopic region into small cells makes interior boundary fluxes or circulations cancel pairwise, leaving only the outer boundary term.</p>`,
          S`<ol><li>Compute $\nabla f(x,y)$ and project onto the unit tangent $\hat{\mathbf t}=\mathbf v/\|\mathbf v\|$ to turn time rate $df/dt=\nabla f\cdot\mathbf v$ into spatial rate $df/ds=\nabla f\cdot\hat{\mathbf t}$.</li><li>Apply Gauss to the mass-flux vector $\rho\mathbf v$ to convert global mass balance into the local continuity equation $\partial_t\rho+\nabla\cdot(\rho\mathbf v)=0$.</li><li>Apply Stokes to the electrostatic field $\mathbf E=-\nabla V$ to deduce $\oint\mathbf E\cdot d\boldsymbol\ell=0$ on simply connected domains.</li></ol>`,
          S`<p>Before concluding that a loop integral vanishes because $\nabla\times\mathbf F=\mathbf 0$, confirm that the domain allows a smooth spanning surface where $\mathbf F$ stays finite.</p>`
        ),
        cliffhanger: {
          question: 'When a vector field satisfies curl E = 0 everywhere and div E = rho / epsilon_0, how does symmetry turn an integral balance into an algebraic formula for the field?',
          targetModuleId: 'landau-fields-relativity',
          targetTopicId: 'electrostatic-fields',
          label: 'Open Electrostatics and Potential'
        },
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are given a smooth vector field $\mathbf F(x,y,z)$ and asked for the outward flux through the closed boundary of a cube of side $L$. The formula for $\nabla\cdot\mathbf F$ is a single constant.`,
          options: [
            S`Apply Gauss's divergence theorem and multiply the constant divergence by $L^3$.`,
            S`Compute the curl of $\mathbf F$ and apply Stokes' theorem to one face of the cube.`,
            S`Normalize the position vector and evaluate a directional derivative at the origin.`,
            S`Set $\mathbf F=-\nabla V$ and take the difference of $V$ between opposite corners.`
          ],
          correctIndex: 0,
          explanation: S`Because the boundary is closed and $\mathbf F$ is smooth inside the cube, Gauss's theorem converts the six face integrals into $\iiint_V(\nabla\cdot\mathbf F)\,dV=(\nabla\cdot\mathbf F)L^3$.`,
          wrongExplanations: {
            1: S`Stokes' theorem relates a surface integral of curl to a line integral around an open boundary, rather than outward flux through a closed volume.`,
            2: S`A directional derivative gives the rate of change of a scalar field along one line, leaving out the global flux.`,
            3: S`The difference of a potential evaluates a line integral for a conservative field, whereas the task asks for closed-surface flux.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`For $f(x,y)=x^2y+3y$, find the directional derivative at $(1,2)$ in the direction of $\mathbf v=(3,-4)$.`,
          steps: [
            { given: S`Compute the gradient: $\nabla f(x,y)=(2xy,\;x^2+3)$.` },
            { prompt: S`Evaluate $\partial_x f(1,2)$:`, accept: [4], explanation: S`$2(1)(2)=4$.`, wrongHint: S`Substitute $x=1$ and $y=2$ into $2xy$.` },
            { prompt: S`Evaluate $\partial_y f(1,2)$:`, accept: [4], explanation: S`$1^2+3=4$.`, wrongHint: S`Substitute $x=1$ into $x^2+3$.` },
            { given: S`Normalize $\mathbf v=(3,-4)$: $\|\mathbf v\|=\sqrt{3^2+(-4)^2}=5$, so $\mathbf u=(3/5,-4/5)$.` },
            { prompt: S`Compute $D_{\mathbf u}f=\nabla f(1,2)\cdot\mathbf u$ as a decimal or fraction:`, accept: [-0.8, '-4/5'], tolerance: 0.001, explanation: S`$4(3/5)+4(-4/5)=(12-16)/5=-4/5=-0.8$.`, wrongHint: S`Take the dot product of $(4,4)$ with $(3/5,-4/5)$ and retain the minus sign.` }
          ],
          completionMessage: S`Gradient components evaluated at $(1,2)$ and projected onto the unit vector give $D_{\mathbf u}f=-0.8$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to evaluate $\oint_C \mathbf F\cdot d\boldsymbol\ell$ for a smooth planar field using Stokes' theorem.`,
          [
            S`Verify that $\mathbf F$ is $C^1$ on the planar region $S$ bounded by the simple closed curve $C$.`,
            S`Choose the unit normal $\hat{\mathbf n}$ matching the orientation of $C$ by the right-hand rule.`,
            S`Compute the normal component $(\nabla\times\mathbf F)\cdot\hat{\mathbf n}=\partial_x F_y-\partial_y F_x$.`,
            S`Integrate $(\nabla\times\mathbf F)\cdot\hat{\mathbf n}$ over the area $S$.`
          ],
          S`Stokes' theorem applies once regularity and orientation are fixed, followed by computing the curl component and integrating over $S$.`
        ),
        flashCards: cards3(
          S`What is the geometric meaning of $\nabla\cdot\mathbf F$ at a point?`,
          S`Net outward flux of $\mathbf F$ per unit volume in the limit of a vanishing region enclosing that point.`,
          S`Why must the direction vector $\mathbf u$ in $D_{\mathbf u}f=\nabla f\cdot\mathbf u$ have unit length?`,
          S`Scaling $\mathbf u$ by a constant multiplies the dot product by that constant, changing the result from change per unit distance to change per unit parameter.`,
          S`How do you compute the circulation of $\mathbf F$ around a closed curve $C$ when the line integral is awkward?`,
          S`Pick a smooth oriented surface $S$ with $\partial S=C$ matching the right-hand rule, verify $\mathbf F$ is $C^1$ on $S$, and compute $\iint_S(\nabla\times\mathbf F)\cdot d\mathbf A$.`
        )
      },

      'electrostatic-fields': {
        hook: { html: S`<p>A point charge sits just outside an empty spherical shell. Its field pierces the shell everywhere, yet the total outward electric flux through the shell is exactly zero. Why can Gauss's law return zero while the local field remains nonzero at every point?</p>` },
        definition: { html: S`<p>In SI vacuum electrostatics ($\epsilon_0\approx 8.854\times 10^{-12}\,\mathrm{F/m}$), the static electric field $\mathbf E$ (in $\mathrm{V/m}$) satisfies $\nabla\cdot\mathbf E=\rho/\epsilon_0$ and $\nabla\times\mathbf E=\mathbf 0$. On a simply connected region, there exists a scalar potential $V$ (in $\mathrm{V}=\mathrm{J/C}$) such that $\mathbf E=-\nabla V$, and the potential-energy change of a test charge $q$ (in $\mathrm{C}$) is $\Delta U=q\Delta V$ (in $\mathrm{J}$).</p>` },
        formalDefinitions: [
          {
            term: 'Gauss Law in SI Vacuum',
            symbol: S`$\oint_{\partial V}\mathbf E\cdot d\mathbf A = Q_{\mathrm{enc}}/\epsilon_0$`,
            definition: S`Relates total outward electric flux through any closed surface $\partial V$ to the net enclosed charge $Q_{\mathrm{enc}}$ (in $\mathrm{C}$). Holds universally in SI; pulling $E$ outside the integral requires symmetry that makes $\mathbf E\cdot\hat{\mathbf n}$ constant on the chosen surface.`
          },
          {
            term: 'Electrostatic Potential Difference',
            symbol: S`$V(\mathbf b)-V(\mathbf a) = -\int_{\mathbf a}^{\mathbf b}\mathbf E\cdot d\boldsymbol\ell$`,
            definition: S`Path-independent work per unit positive test charge required against $\mathbf E$ to move from $\mathbf a$ to $\mathbf b$, valid when $\nabla\times\mathbf E=\mathbf 0$ (electrostatic gauge with constant potential offset arbitrary).`
          }
        ],
        stuckGuide: { html: S`<p>Separate three frequent traps: (1) external charges yield zero net flux through a closed surface while still contributing to the local $\mathbf E$ vector; (2) pulling $E(r)$ out of Gauss's integral demands spherical, cylindrical, or planar symmetry of the full charge distribution; (3) multiply $\Delta V$ by the signed charge $q$ when computing $\Delta U$.</p>` },
        selfStudyGuide: guide(
          'Choosing Between Gauss Law and Direct Potential Integration',
          'Match the charge symmetry to either a closed Gaussian surface or a line integral of the field.',
          S`<p>Determine the electric field $\mathbf E$ from a stationary charge density $\rho$, or convert a known field into potential differences $\Delta V$ and energy changes $\Delta U$.</p>`,
          S`<ol><li>Test for spherical, cylindrical, or planar symmetry of the entire configuration.</li><li>When symmetry holds, pick a Gaussian surface where $\mathbf E\cdot\hat{\mathbf n}$ is piecewise constant or zero, compute $Q_{\mathrm{enc}}$, and solve for $E$.</li><li>Compute $V(b)-V(a)=-\int_a^b\mathbf E\cdot d\boldsymbol\ell$ along a path aligned with the field.</li><li>Convert to energy with $\Delta U=q\Delta V$, keeping the sign of $q$.</li></ol>`,
          S`<p>Inside a uniformly charged insulating sphere of radius $R$, $Q_{\mathrm{enc}}=Q(r/R)^3$ gives $E(r)\propto r$ linearly. Outside ($r\ge R$), $Q_{\mathrm{enc}}=Q$ gives $E(r)\propto 1/r^2$.</p>`,
          S`<p>Gauss's integral law still holds for a finite charged disk or electric dipole, yet the lack of a surface with constant normal field prevents isolating $E$ algebraically. Integrate Coulomb's law or solve Poisson's equation $\nabla^2 V=-\rho/\epsilon_0$ instead.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Conservative Fields, Potential Zero, and Energy Accounting',
          'Line integrals bridge local forces and global energy differences.',
          S`<p>Because $\nabla\times\mathbf E=\mathbf 0$ in electrostatics, adding an arbitrary constant $V_0$ to $V$ leaves $\mathbf E=-\nabla V$ unchanged. Only differences $\Delta V$ enter forces and energy balances. Gauss's law fixes the divergence, and curl-freeness fixes the rotation, so together with boundary conditions at infinity or on conductors they uniquely determine $\mathbf E$.</p>`,
          S`<ol><li>Identify the charge distribution symmetry and compute $Q_{\mathrm{enc}}(r)$ for each radial zone.</li><li>Apply $\oint\mathbf E\cdot d\mathbf A=Q_{\mathrm{enc}}/\epsilon_0$ to obtain piecewise expressions for $E(r)$ and check continuity across shells without surface charge density.</li><li>Integrate $-\mathbf E\cdot d\boldsymbol\ell$ between endpoints and multiply by $q$ to predict kinetic-energy changes by energy conservation.</li></ol>`,
          S`<p>Confirm the sign of $\Delta U$ directly: a negative charge moving toward higher potential loses potential energy and gains kinetic energy if released from rest.</p>`
        ),
        cliffhanger: {
          question: 'Once charges start moving, magnetic fields add a velocity-dependent force q(v x B) that does zero instantaneous work. How can changing a magnetic flux still drive current around a closed loop?',
          targetModuleId: 'landau-fields-relativity',
          targetTopicId: 'magnetic-induction',
          label: 'Open Magnetic Force and Induction'
        },
        strategySelect: {
          difficulty: 'medium',
          scenario: S`A finite flat square plate carries a uniform surface charge density $\sigma$. You want the electric field at a point at distance $z=L/4$ above one corner.`,
          options: [
            S`Integrate Coulomb's law over the square plate area because symmetry cannot make $E_n$ constant on a Gaussian surface.`,
            S`Enclose the plate in a pillbox and set $E=\sigma/(2\epsilon_0)$ using infinite-sheet symmetry.`,
            S`Place a sphere centered at the corner and pull $E$ out of $\oint\mathbf E\cdot d\mathbf A=Q_{\mathrm{enc}}/\epsilon_0$.`,
            S`Declare $\mathbf E=\mathbf 0$ because the point lies outside the plate.`
          ],
          correctIndex: 0,
          explanation: S`Near a corner of a finite plate, fringing breaks planar symmetry, so no Gaussian surface yields a constant normal field. Direct area integration of Coulomb's law (or numerical integration) is required.`,
          wrongExplanations: {
            1: S`The infinite-sheet formula ignores edge effects and overestimates symmetry at a corner.`,
            2: S`A sphere centered at the corner breaks symmetry of the charge distribution, so $E$ varies across the sphere.`,
            3: S`Electrostatic fields extend outside charged bodies; zero enclosed charge does not force local $\mathbf E$ to vanish.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`A uniformly charged solid sphere of radius $R=2\,\mathrm m$ has surface electric field $E(2\,\mathrm m)=12\,\mathrm{N/C}$. Find the field at $r=1\,\mathrm m$ and $r=4\,\mathrm m$.`,
          steps: [
            { given: S`For uniform charge density, $Q_{\mathrm{enc}}(r)=Q(r/R)^3$ for $r\le R$, and $Q_{\mathrm{enc}}(r)=Q$ for $r\ge R$.` },
            { prompt: S`Enter the enclosed-charge fraction $Q_{\mathrm{enc}}(1\,\mathrm m)/Q$ as a decimal or fraction:`, accept: [0.125, '1/8'], tolerance: 0.001, explanation: S`$(1/2)^3=1/8=0.125$.`, wrongHint: S`Cube the radius ratio $r/R=1/2$.` },
            { prompt: S`Using $E(r)=E(R)(r/R)$ inside, enter $E(1\,\mathrm m)$ in $\mathrm{N/C}$:`, accept: [6], explanation: S`$12(1/2)=6\,\mathrm{N/C}$.`, wrongHint: S`Gauss gives $E(1\,\mathrm m)/E(2\,\mathrm m)=(1/8)/(1/4)=1/2$.` },
            { prompt: S`Using $E(r)=E(R)(R/r)^2$ outside, enter $E(4\,\mathrm m)$ in $\mathrm{N/C}$:`, accept: [3], explanation: S`$12(2/4)^2=12(1/4)=3\,\mathrm{N/C}$.`, wrongHint: S`Square the inverse radius ratio $R/r=1/2$.` }
          ],
          completionMessage: S`The interior field grows linearly to $12\,\mathrm{N/C}$ at the surface and falls off as $1/r^2$ outside to $3\,\mathrm{N/C}$ at $r=4\,\mathrm m$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to find the potential energy change of a charge $q$ moved from $r_1$ to $r_2$ in a known spherically symmetric field $\mathbf E=E_r(r)\hat{\mathbf r}$.`,
          [
            S`Write the radial path element $d\boldsymbol\ell=dr\,\hat{\mathbf r}$ and form $\mathbf E\cdot d\boldsymbol\ell=E_r(r)\,dr$.`,
            S`Evaluate the potential difference $\Delta V=-\int_{r_1}^{r_2}E_r(r)\,dr$.`,
            S`Multiply $\Delta V$ by the signed charge $q$ to obtain $\Delta U=q\Delta V$.`,
            S`Check the sign of $\Delta U$ against whether the electric force aids or opposes the displacement.`
          ],
          S`Project the field onto the path, integrate with the minus sign for $\Delta V$, scale by signed $q$, and verify physically.`
        ),
        flashCards: cards3(
          S`Write the differential and integral forms of Gauss's law in SI vacuum.`,
          S`$\nabla\cdot\mathbf E=\rho/\epsilon_0$ and $\oint_{\partial V}\mathbf E\cdot d\mathbf A=Q_{\mathrm{enc}}/\epsilon_0$, with $\mathbf E$ in $\mathrm{V/m}$ and $Q_{\mathrm{enc}}$ in $\mathrm{C}$.`,
          S`Why can a constant be added to $V$ without changing electrostatic motion?`,
          S`Forces depend on $\mathbf E=-\nabla V$, and the gradient of any constant is zero; only potential differences $\Delta V$ are physical.`,
          S`How do you decide whether $E(r)$ can be factored out of $\oint\mathbf E\cdot d\mathbf A$?`,
          S`Check that the entire charge configuration shares spherical, cylindrical, or planar symmetry so $\mathbf E\cdot\hat{\mathbf n}$ is constant on each active part of the Gaussian surface.`
        )
      },

      'magnetic-induction': {
        hook: { html: S`<p>Hold a copper loop motionless inside a powerful steady magnet and no current flows. Switch the magnet off smoothly and a transient current surges around the loop. Why does Faraday's law ignore the magnitude of the magnetic field and track only its rate of change?</p>` },
        definition: { html: S`<p>In SI units, a charge $q$ moving at velocity $\mathbf v$ experiences Lorentz force $\mathbf F=q(\mathbf E+\mathbf v\times\mathbf B)$, with $\mathbf B$ in tesla ($\mathrm{T}=\mathrm{Wb/m^2}$). For a fixed oriented surface $S$ bounded by loop $C$ (right-hand rule pairing $\hat{\mathbf n}$ and $d\boldsymbol\ell$), the magnetic flux is $\Phi_B=\iint_S\mathbf B\cdot d\mathbf A$ (in $\mathrm{Wb}$) and Faraday's law states $\mathcal E=\oint_C\mathbf E\cdot d\boldsymbol\ell=-d\Phi_B/dt$ (in $\mathrm{V}$). In potentials $\mathbf B=\nabla\times\mathbf A$, $\mathbf E=-\nabla\varphi-\partial_t\mathbf A$, nonrelativistic canonical momentum is $\mathbf p=m\mathbf v+q\mathbf A$.</p>` },
        formalDefinitions: [
          {
            term: 'Faraday Law (Fixed Loop)',
            symbol: S`$\oint_C \mathbf E\cdot d\boldsymbol\ell = -\dfrac{d\Phi_B}{dt}, \quad \Phi_B=\iint_S\mathbf B\cdot d\mathbf A$`,
            definition: S`In SI units, links induced electric circulation (in $\mathrm{V}$) around a stationary loop $C$ to the negative time derivative of magnetic flux (in $\mathrm{Wb/s}=\mathrm{V}$). Loop orientation and surface normal must obey the right-hand rule.`
          },
          {
            term: 'Gauge-Dependent Canonical Momentum',
            symbol: S`$\mathbf p = m\mathbf v + q\mathbf A$`,
            definition: S`Obtained from the nonrelativistic Lagrangian $L=\tfrac12 m v^2+q\mathbf A\cdot\mathbf v-q\varphi$ in SI units. Under gauge transformation $\mathbf A\mapsto\mathbf A+\nabla\chi$, $\varphi\mapsto\varphi-\partial_t\chi$, fields $\mathbf E,\mathbf B$ and mechanical momentum $m\mathbf v$ stay invariant while $\mathbf p$ shifts by $q\nabla\chi$.`
          }
        ],
        stuckGuide: { html: S`<p>Check orientation and time dependence first: (1) assign $\hat{\mathbf n}$ and loop sense together before taking the sign of $-d\Phi_B/dt$; (2) remember $\Phi_B=BA\cos\theta$ uses the angle between $\mathbf B$ and the normal, so a field lying in the loop plane yields zero flux; (3) subtract $q\mathbf A$ from canonical momentum $\mathbf p$ whenever recovering physical velocity $\mathbf v$.</p>` },
        selfStudyGuide: guide(
          'Computing Magnetic Forces, Flux Derivatives, and Momenta',
          'Keep orientation, cross-product order, and gauge convention explicit.',
          S`<p>Compute the direction and magnitude of magnetic force on a moving charge, determine the signed induced emf of a fixed loop, or separate mechanical momentum $m\mathbf v$ from canonical momentum $\mathbf p$.</p>`,
          S`<ol><li>For Lorentz force, evaluate $\mathbf v\times\mathbf B$ using the right-hand rule and multiply by the signed charge $q$.</li><li>For induction, express $\Phi_B(t)=\iint_S\mathbf B\cdot\hat{\mathbf n}\,dA$, differentiate with respect to $t$, and negate the result.</li><li>For potentials, write $H=(\mathbf p-q\mathbf A)^2/(2m)+q\varphi$ and keep $\mathbf v=(\mathbf p-q\mathbf A)/m$ distinct from $\mathbf p/m$.</li></ol>`,
          S`<p>A uniform constant magnetic field through a fixed loop can carry huge flux $\Phi_B$, yet $\mathcal E=-d\Phi_B/dt=0$. By contrast, a field passing through zero while changing rapidly induces a nonzero emf.</p>`,
          S`<p>For a moving or deforming circuit, $-d\Phi_B/dt$ still yields total emf when interpreted via the total rate of flux through the moving loop, while the stationary-loop curl equation $\nabla\times\mathbf E=-\partial_t\mathbf B$ captures only the transformer term and omits the motional contribution $\mathbf v\times\mathbf B$.</p>`
        ),
        universityWalkthrough: walkthrough(
          'From Gauge-Invariant Fields to Non-Conservative Emf',
          'Faraday induction creates non-conservative electric fields whose work depends on the loop.',
          S`<p>Unlike electrostatics, $\nabla\times\mathbf E=-\partial_t\mathbf B\neq\mathbf 0$ prevents writing $\mathbf E$ as a pure gradient $-\nabla\varphi$. Introducing the vector potential $\mathbf A$ restores the compact representation $\mathbf B=\nabla\times\mathbf A$ and $\mathbf E=-\nabla\varphi-\partial_t\mathbf A$, which guarantees $\nabla\cdot\mathbf B=0$ and Faraday's law identically.</p>`,
          S`<ol><li>Fix the right-hand-rule pair $(\hat{\mathbf n}, C)$ and compute $\Phi_B(t)$ as a function of time.</li><li>Differentiate $\Phi_B(t)$ with respect to $t$ and apply the minus sign to obtain the oriented emf $\mathcal E$.</li><li>In Hamiltonian dynamics, replace $\mathbf p$ by $\mathbf p-q\mathbf A$ to verify that the equations of motion depend only on the gauge-invariant fields $\mathbf E$ and $\mathbf B$.</li></ol>`,
          S`<p>If $\mathbf B$ points in $+\hat{\mathbf z}$ and increases, Lenz's sign gives $\mathcal E<0$ for a counterclockwise loop, producing a magnetic field in $-\hat{\mathbf z}$ that opposes the increase.</p>`
        ),
        cliffhanger: {
          question: 'Changing magnetic flux creates electric curl. What happens in empty space when Ampere law gains Maxwell displacement current so changing electric flux also creates magnetic curl?',
          targetModuleId: 'landau-fields-relativity',
          targetTopicId: 'maxwell-waves',
          label: 'Open Maxwell Equations and Waves'
        },
        freeResponse: [
          {
            difficulty: 'medium',
            question: S`A fixed flat loop of area $0.5\,\mathrm{m^2}$ has its chosen normal aligned with a uniform field $B(t)=3t^2\,\mathrm T$ ($t$ in seconds). Enter the signed induced emf in volts at $t=2\,\mathrm s$.`,
            accept: [-6],
            placeholder: 'Enter volts',
            hint: S`<p>Form $\Phi_B(t)=B(t)A$, differentiate with respect to $t$, evaluate at $t=2$, and apply the minus sign in Faraday's law.</p>`,
            explanation: S`$\Phi_B(t)=1.5t^2\,\mathrm{Wb}$, so $d\Phi_B/dt=3t$ and $\mathcal E(2)=-3(2)=-6\,\mathrm V$.`,
            solution: S`$\Phi_B(t)=0.5(3t^2)=1.5t^2\,\mathrm{Wb}$. Differentiating gives $d\Phi_B/dt=3t\,\mathrm{V}$. At $t=2\,\mathrm s$, $\mathcal E=-d\Phi_B/dt=-6\,\mathrm V$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are given a nonrelativistic charged particle's canonical momentum $\mathbf p$ and the vector potential $\mathbf A$ in a chosen gauge, and asked for its kinetic energy.`,
          options: [
            S`Subtract $q\mathbf A$ first to form mechanical momentum $m\mathbf v=\mathbf p-q\mathbf A$, then compute $(\mathbf p-q\mathbf A)^2/(2m)$.`,
            S`Compute $\mathbf p^2/(2m)$ directly because canonical momentum always equals $m\mathbf v$.`,
            S`Set kinetic energy equal to $q\varphi$ because the magnetic field does no work.`,
            S`Differentiate $\mathbf A$ with respect to $\mathbf p$ and multiply by $q$.`
          ],
          correctIndex: 0,
          explanation: S`Kinetic energy depends on the physical velocity $\mathbf v=(\mathbf p-q\mathbf A)/m$, so kinetic energy is $(\mathbf p-q\mathbf A)^2/(2m)$ and remains gauge-invariant.`,
          wrongExplanations: {
            1: S`Using $\mathbf p^2/(2m)$ mixes in the gauge-dependent term $q\mathbf A$ and changes under a gauge shift.`,
            2: S`$q\varphi$ is the electrostatic potential energy, which is separate from kinetic energy.`,
            3: S`The vector potential $\mathbf A(\mathbf r,t)$ is independent of $\mathbf p$, so $\partial\mathbf A/\partial\mathbf p=\mathbf 0$.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`A nonrelativistic particle has mass $m=3\,\mathrm{kg}$, charge $q=2\,\mathrm C$, velocity $v_x=4\,\mathrm{m/s}$, and vector potential component $A_x=5\,\mathrm{T\,m}$ in the chosen gauge. Find its mechanical and canonical $x$-momenta.`,
          steps: [
            { given: S`Mechanical momentum depends on velocity alone: $p_{\mathrm{mech},x}=mv_x$.` },
            { prompt: S`Enter $p_{\mathrm{mech},x}$ in $\mathrm{kg\,m/s}$:`, accept: [12], explanation: S`$3\times 4=12\,\mathrm{kg\,m/s}$.`, wrongHint: S`Multiply mass $3$ by velocity $4$.` },
            { given: S`Canonical momentum adds the gauge-dependent term: $p_x=p_{\mathrm{mech},x}+qA_x$.` },
            { prompt: S`Enter canonical momentum $p_x$ in $\mathrm{kg\,m/s}$:`, accept: [22], explanation: S`$12+2(5)=22\,\mathrm{kg\,m/s}$.`, wrongHint: S`Add $qA_x=2\times 5=10$ to $12$.` }
          ],
          completionMessage: S`Mechanical momentum is $12\,\mathrm{kg\,m/s}$ and canonical momentum is $22\,\mathrm{kg\,m/s}$ in this gauge.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to show that a static uniform magnetic field does zero work on a moving charge.`,
          [
            S`Write the magnetic part of the Lorentz force as $\mathbf F_B=q(\mathbf v\times\mathbf B)$.`,
            S`Express instantaneous mechanical power delivered by $\mathbf F_B$ as $P_B=\mathbf F_B\cdot\mathbf v$.`,
            S`Use orthogonality of the cross product, $\mathbf v\cdot(\mathbf v\times\mathbf B)=0$, to get $P_B=0$.`,
            S`Integrate $P_B=0$ over time to conclude kinetic energy stays constant under $\mathbf F_B$ alone.`
          ],
          S`Starting from Lorentz force and power, orthogonality of $\mathbf v\times\mathbf B$ to $\mathbf v$ gives zero instantaneous work and constant kinetic energy.`
        ),
        flashCards: cards3(
          S`State the sign rule in Faraday's law $\oint_C\mathbf E\cdot d\boldsymbol\ell=-d\Phi_B/dt$.`,
          S`Pair the loop orientation with the surface normal using the right-hand rule; the minus sign indicates the induced emf opposes the change in magnetic flux through the surface.`,
          S`Why is canonical momentum $\mathbf p=m\mathbf v+q\mathbf A$ unsuitable by itself as a velocity measurement?`,
          S`Shifting $\mathbf A\mapsto\mathbf A+\nabla\chi$ changes $\mathbf p$ by $q\nabla\chi$ without altering $\mathbf E$, $\mathbf B$, or the physical velocity $\mathbf v$.`,
          S`How do you compute the signed emf through a fixed flat loop in a time-varying uniform field?`,
          S`Compute $\Phi_B(t)=B(t)A\cos\theta$ using the angle to the chosen normal, differentiate in time, and negate the derivative.`
        )
      },

      'maxwell-waves': {
        hook: { html: S`<p>In 1865, inserting one term into Ampere's law turned electricity and magnetism into a self-sustaining wave whose vacuum speed equals $1/\sqrt{\mu_0\epsilon_0}$. How do two laboratory constants from static charges and steady currents predict the speed of light?</p>` },
        definition: { html: S`<p>In SI vacuum, Maxwell's equations are $\nabla\cdot\mathbf E=\rho/\epsilon_0$, $\nabla\cdot\mathbf B=0$, $\nabla\times\mathbf E=-\partial_t\mathbf B$, and $\nabla\times\mathbf B=\mu_0\mathbf J+\mu_0\epsilon_0\partial_t\mathbf E$, with $c=1/\sqrt{\mu_0\epsilon_0}\approx 3\times 10^8\,\mathrm{m/s}$. For a monochromatic plane wave propagating along unit wavevector $\hat{\mathbf k}$ with $\omega=c|\mathbf k|=2\pi f=2\pi c/\lambda$, the fields are transverse ($\hat{\mathbf k}\cdot\mathbf E=\hat{\mathbf k}\cdot\mathbf B=0$) and satisfy $\mathbf B=(\hat{\mathbf k}\times\mathbf E)/c$, giving amplitude ratio $B_0=E_0/c$.</p>` },
        formalDefinitions: [
          {
            term: 'Charge Continuity Equation',
            symbol: S`$\partial_t\rho + \nabla\cdot\mathbf J = 0$`,
            definition: S`Derived by taking the divergence of the Ampere-Maxwell law and substituting $\nabla\cdot\mathbf E=\rho/\epsilon_0$, using $\nabla\cdot(\nabla\times\mathbf B)=0$. Both terms carry units of $\mathrm{C/(m^3\,s)}$.`
          },
          {
            term: 'Vacuum Wave Equation and Dispersion',
            symbol: S`$\nabla^2\mathbf E - \dfrac{1}{c^2}\partial_t^2\mathbf E = \mathbf 0, \quad c=\dfrac{1}{\sqrt{\mu_0\epsilon_0}}$`,
            definition: S`Valid in source-free vacuum ($\rho=0,\mathbf J=\mathbf 0$) via $\nabla\times(\nabla\times\mathbf E)=\nabla(\nabla\cdot\mathbf E)-\nabla^2\mathbf E$. Plane waves satisfy $\omega=c|\mathbf k|$ and $B_0=E_0/c$ in SI units.`
          }
        ],
        stuckGuide: { html: S`<p>Verify units and transversality: (1) convert frequency prefixes (kHz, MHz, GHz) to Hz ($\mathrm{s^{-1}}$) and distinguish $f$ from angular frequency $\omega=2\pi f$; (2) check $B=E/c$ in SI (Tesla equals V/m divided by m/s); (3) remember a wave-equation solution also needs $\nabla\cdot\mathbf E=\nabla\cdot\mathbf B=0$.</p>` },
        selfStudyGuide: guide(
          'Linking Local Conservation to Plane-Wave Relations',
          'Move cleanly between curl equations, continuity, wave speed, and amplitude ratios.',
          S`<p>Check local charge conservation via continuity, derive wave speed and wavelength relations in vacuum, and convert between $\mathbf E$ and $\mathbf B$ amplitudes and directions.</p>`,
          S`<ol><li>For continuity, match signs in $\nabla\cdot\mathbf J=-\partial_t\rho$.</li><li>For monochromatic waves, use $c=f\lambda=\omega/k$ after converting all units to meters and seconds.</li><li>For plane-wave polarization, enforce $\hat{\mathbf k}\cdot\mathbf E=0$ and compute $\mathbf B=(\hat{\mathbf k}\times\mathbf E)/c$.</li></ol>`,
          S`<p>In vacuum, $c$ is fixed across all frequencies, so doubling $f$ halves $\lambda$. Inside a linear nondispersive medium, $v=1/\sqrt{\mu\epsilon}$ replaces $c$, changing both wavelength and $B_0/E_0=1/v$.</p>`,
          S`<p>The vacuum plane-wave relations fail near localized sources (near-field terms decay faster than $1/r$ and carry longitudinal components), inside conductors where $\mathbf J\neq\mathbf 0$ causes attenuation and phase shift between $\mathbf E$ and $\mathbf B$, and inside dispersive media where group and phase speeds differ.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Why Displacement Current Forces Transversality and Light Speed',
          'Taking curls couples Faraday and Ampere-Maxwell into a second-order hyperbolic PDE.',
          S`<p>Without the displacement term $\mu_0\epsilon_0\partial_t\mathbf E$, taking the divergence of Ampere's law forces $\nabla\cdot\mathbf J=0$, violating conservation whenever charge accumulates. Adding $\mu_0\epsilon_0\partial_t\mathbf E$ restores continuity and closes the curl feedback loop: $\nabla\times\mathbf E=-\partial_t\mathbf B$ fed into $\nabla\times\mathbf B=\mu_0\epsilon_0\partial_t\mathbf E$ yields $\partial_t^2\mathbf E=c^2\nabla^2\mathbf E$.</p>`,
          S`<ol><li>Substitute a plane wave $\mathbf E=\mathbf E_0 e^{i(\mathbf k\cdot\mathbf x-\omega t)}$ into $\nabla\cdot\mathbf E=0$ to obtain $\mathbf k\cdot\mathbf E_0=0$ (transversality).</li><li>Substitute the same ansatz into Faraday's law to obtain $\mathbf k\times\mathbf E_0=\omega\mathbf B_0$, which sets direction and ratio $B_0=E_0/c$.</li><li>Substitute into Ampere-Maxwell to verify $\omega^2=c^2|\mathbf k|^2$.</li></ol>`,
          S`<p>Check the Poynting direction $\mathbf E\times\mathbf B$: since $\mathbf B=(\hat{\mathbf k}\times\mathbf E)/c$ and $\hat{\mathbf k}\cdot\mathbf E=0$, the cross product points strictly along $+\hat{\mathbf k}$.</p>`
        ),
        cliffhanger: {
          question: 'Vacuum waves propagate at a fixed speed c. What changes in Maxwell equations when microscopic charges inside matter polarize and magnetize in response to the applied fields?',
          targetModuleId: 'landau-fields-relativity',
          targetTopicId: 'fields-in-matter',
          label: 'Open Electrodynamics in Media'
        },
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`A monochromatic plane wave in vacuum has electric field amplitude $E_0=600\,\mathrm{V/m}$. Using $c=3\times 10^8\,\mathrm{m/s}$, enter the magnetic field amplitude $B_0$ in microtesla ($\mu\mathrm T$).`,
            accept: [2],
            placeholder: 'Enter microtesla',
            hint: S`<p>Compute $B_0=E_0/c$ in tesla, then multiply by $10^6$ to convert to microtesla.</p>`,
            explanation: S`$B_0=600/(3\times 10^8)=2\times 10^{-6}\,\mathrm T=2\,\mu\mathrm T$.`,
            solution: S`For a vacuum plane wave in SI, $B_0=E_0/c=600/(3\times 10^8\,\mathrm{m/s})=2\times 10^{-6}\,\mathrm T=2\,\mu\mathrm T$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`A localized charge density decreases at a known rate $\partial_t\rho<0$ at a point, and you need the divergence of current density $\nabla\cdot\mathbf J$ at that point without knowing $\mathbf E$ or $\mathbf B$.`,
          options: [
            S`Apply local charge continuity $\nabla\cdot\mathbf J=-\partial_t\rho$ directly.`,
            S`Compute the wavelength from $c=f\lambda$ and divide by $\epsilon_0$.`,
            S`Set $\nabla\cdot\mathbf J=0$ because divergence of a curl always vanishes.`,
            S`Use $B=E/c$ to estimate the current from the electric field.`
          ],
          correctIndex: 0,
          explanation: S`Continuity links $\nabla\cdot\mathbf J$ directly to $-\partial_t\rho$ regardless of field geometry; here $\partial_t\rho<0$ implies positive outward divergence of $\mathbf J$.`,
          wrongExplanations: {
            1: S`Plane-wave wavelength relations do not apply to local charge depletion.`,
            2: S`$\nabla\cdot\mathbf J=0$ holds only in steady state where $\partial_t\rho=0$; displacement current allows nonzero $\nabla\cdot\mathbf J$.`,
            3: S`$B=E/c$ holds only for source-free vacuum plane waves.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`A vacuum plane wave has frequency $f=60\,\mathrm{MHz}$ and electric field amplitude $E_0=150\,\mathrm{V/m}$. Use $c=3\times 10^8\,\mathrm{m/s}$ to find its wavelength $\lambda$ and magnetic amplitude $B_0$.`,
          steps: [
            { given: S`Convert frequency to SI: $f=60\,\mathrm{MHz}=6\times 10^7\,\mathrm{s^{-1}}$.` },
            { prompt: S`Enter the wavelength $\lambda=c/f$ in meters:`, accept: [5], explanation: S`$(3\times 10^8)/(6\times 10^7)=5\,\mathrm m$.`, wrongHint: S`Divide $3\times 10^8$ by $6\times 10^7$.` },
            { given: S`Use the SI vacuum plane-wave ratio $B_0=E_0/c$.` },
            { prompt: S`Enter $B_0$ in microtesla ($\mu\mathrm T$):`, accept: [0.5, '1/2'], tolerance: 0.001, explanation: S`$B_0=150/(3\times 10^8)=0.5\times 10^{-6}\,\mathrm T=0.5\,\mu\mathrm T$.`, wrongHint: S`Compute $150/(3\times 10^8)$ and multiply by $10^6$.` }
          ],
          completionMessage: S`The wave has wavelength $\lambda=5\,\mathrm m$ and magnetic amplitude $B_0=0.5\,\mu\mathrm T$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to derive the continuity equation from Maxwell's equations in SI vacuum.`,
          [
            S`Start from the Ampere-Maxwell law: $\nabla\times\mathbf B=\mu_0\mathbf J+\mu_0\epsilon_0\partial_t\mathbf E$.`,
            S`Take the divergence of both sides and use the vector identity $\nabla\cdot(\nabla\times\mathbf B)=0$.`,
            S`Commute $\nabla\cdot$ with $\partial_t$ and substitute Gauss's law $\nabla\cdot\mathbf E=\rho/\epsilon_0$.`,
            S`Divide by $\mu_0$ to obtain $\nabla\cdot\mathbf J+\partial_t\rho=0$.`
          ],
          S`Taking the divergence of Ampere-Maxwell, invoking $\nabla\cdot(\nabla\times\mathbf B)=0$, and substituting Gauss's law produces local charge conservation.`
        ),
        flashCards: cards3(
          S`Write the relation between $\mathbf E$, $\mathbf B$, and propagation direction $\hat{\mathbf k}$ for a vacuum plane wave in SI.`,
          S`$\hat{\mathbf k}\cdot\mathbf E=\hat{\mathbf k}\cdot\mathbf B=0$ and $\mathbf B=(\hat{\mathbf k}\times\mathbf E)/c$, so $B_0=E_0/c$.`,
          S`Why did Maxwell add the displacement current $\mu_0\epsilon_0\partial_t\mathbf E$ to Ampere's law?`,
          S`Without it, taking the divergence forces $\nabla\cdot\mathbf J=0$, contradicting $\partial_t\rho+\nabla\cdot\mathbf J=0$ whenever charge density changes in time.`,
          S`How do you verify whether a proposed sinusoidal field $\mathbf E(\mathbf x,t)$ is a valid source-free vacuum wave?`,
          S`Check that it satisfies both the wave equation ($\omega=c|\mathbf k|$) and the divergence constraint ($\nabla\cdot\mathbf E=0$, hence $\mathbf k\cdot\mathbf E_0=0$), then construct $\mathbf B$ from Faraday's law.`
        )
      },

      'fields-in-matter': {
        hook: { html: S`<p>Slide a slab of glass between two capacitor plates holding a fixed free charge. Inside the glass, the displacement field $\mathbf D$ stays completely unchanged while the electric field $\mathbf E$ drops sharply. Which charges enter $\mathbf D$, and which charges cancel inside $\mathbf E$?</p>` },
        definition: { html: S`<p>In SI macroscopic electrodynamics, define electric displacement $\mathbf D=\epsilon_0\mathbf E+\mathbf P$ (in $\mathrm{C/m^2}$) and magnetizing field $\mathbf H=\mathbf B/\mu_0-\mathbf M$ (in $\mathrm{A/m}$), where $\mathbf P$ and $\mathbf M$ denote dipole moment densities. Macroscopic Maxwell equations read $\nabla\cdot\mathbf D=\rho_{\mathrm{free}}$, $\nabla\cdot\mathbf B=0$, $\nabla\times\mathbf E=-\partial_t\mathbf B$, and $\nabla\times\mathbf H=\mathbf J_{\mathrm{free}}+\partial_t\mathbf D$. Linear homogeneous isotropic media obey $\mathbf D=\epsilon\mathbf E=\epsilon_0(1+\chi_e)\mathbf E$ and $\mathbf B=\mu\mathbf H$.</p>` },
        formalDefinitions: [
          {
            term: 'Displacement and Polarization',
            symbol: S`$\mathbf D = \epsilon_0\mathbf E + \mathbf P, \quad \nabla\cdot\mathbf D = \rho_{\mathrm{free}}$`,
            definition: S`In SI units, $\mathbf D$ and $\mathbf P$ carry $\mathrm{C/m^2}$ while $\mathbf E$ carries $\mathrm{V/m}$. Bound charge density $\rho_{\mathrm{bound}}=-\nabla\cdot\mathbf P$ is absorbed into $\mathbf D$ so only free charges source $\nabla\cdot\mathbf D$.`
          },
          {
            term: 'Interface Jump Conditions',
            symbol: S`$D_{2n}-D_{1n}=\sigma_{\mathrm{free}}, \quad \mathbf E_{2t}-\mathbf E_{1t}=\mathbf 0$`,
            definition: S`Across an interface with unit normal $\hat{\mathbf n}$ directed from medium 1 into medium 2 (assuming finite fields and no surface polarization sheet singularities), normal $\mathbf D$ jumps by free surface charge $\sigma_{\mathrm{free}}$ ($\mathrm{C/m^2}$) while tangential $\mathbf E$ stays continuous.`
          }
        ],
        stuckGuide: { html: S`<p>Apply the exact conservation pair: (1) check whether $\sigma_{\mathrm{free}}$ is zero before equating $D_{1n}$ and $D_{2n}$; (2) subtract the vacuum term $\epsilon_0\mathbf E$ once when extracting $\mathbf P=\mathbf D-\epsilon_0\mathbf E$; (3) never assume $\mathbf D=\epsilon\mathbf E$ with a scalar constant for nonlinear, anisotropic, or strongly dispersive materials.</p>` },
        selfStudyGuide: guide(
          'Applying Macroscopic Fields and Interface Boundary Laws',
          'Keep universal Maxwell equations strictly separated from material-specific constitutive laws.',
          S`<p>Relate macroscopic fields $\mathbf E,\mathbf D,\mathbf P$ inside a material and connect field components across an interface with specified free surface charge.</p>`,
          S`<ol><li>Fix the interface normal $\hat{\mathbf n}$ pointing from medium 1 into medium 2.</li><li>Apply $D_{2n}-D_{1n}=\sigma_{\mathrm{free}}$ and $\mathbf E_{2t}=\mathbf E_{1t}$ (plus $B_{2n}=B_{1n}$ and $\hat{\mathbf n}\times(\mathbf H_2-\mathbf H_1)=\mathbf K_{\mathrm{free}}$ for magnetic media).</li><li>Substitute the stated constitutive law ($\mathbf D=\epsilon\mathbf E$ only when linear and isotropic).</li><li>Solve for the unknown field or polarization $\mathbf P=\mathbf D-\epsilon_0\mathbf E$.</li></ol>`,
          S`<p>In vacuum, $\epsilon=\epsilon_0$ gives $\mathbf P=\mathbf 0$ and $\chi_e=0$. Across a charge-free interface ($\sigma_{\mathrm{free}}=0$), normal $\mathbf D$ is continuous while normal $\mathbf E$ drops by factor $\epsilon_1/\epsilon_2$.</p>`,
          S`<p>Scalar $\mathbf D=\epsilon\mathbf E$ fails in anisotropic crystals (requiring a permittivity tensor), in strong fields where response is nonlinear or ferroelectric, and in frequency-dispersive or lossy media where $\mathbf P$ depends on field history.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Why Macroscopic Equations Need Constitutive Closure',
          'Maxwell equations count sources; material laws encode microscopic charge response.',
          S`<p>Averaging microscopic Maxwell equations over atomic scales splits total charge into free charge $\rho_{\mathrm{free}}$ and bound charge $\rho_{\mathrm{bound}}=-\nabla\cdot\mathbf P$. Grouping $\epsilon_0\mathbf E+\mathbf P$ into $\mathbf D$ simplifies the divergence equation, yet introduces an extra unknown vector field. A constitutive law tying $\mathbf P$ to $\mathbf E$ restores a closed system.</p>`,
          S`<ol><li>Write the Gaussian pillbox across the interface to derive $D_{2n}-D_{1n}=\sigma_{\mathrm{free}}$ with normal from 1 to 2.</li><li>Apply the constitutive relation in each medium to relate $E_{2n}$ and $E_{1n}$.</li><li>Compute $\mathbf P=(\epsilon-\epsilon_0)\mathbf E$ in each medium and verify $\sigma_{\mathrm{bound}}=P_{1n}-P_{2n}$ accounts for the jump in $E_n$.</li></ol>`,
          S`<p>Check that $E_{2n}-E_{1n}=(\sigma_{\mathrm{free}}+\sigma_{\mathrm{bound}})/\epsilon_0$ recovers the vacuum jump law applied to total surface charge.</p>`
        ),
        cliffhanger: {
          question: 'Maxwell equations fix the speed of light c in every inertial frame. If two observers disagree on elapsed time and distance between the same two flashes, what quantity do they agree on?',
          targetModuleId: 'landau-fields-relativity',
          targetTopicId: 'special-relativity',
          label: 'Open Special Relativity and Four-Vectors'
        },
        freeResponse: [
          {
            difficulty: 'medium',
            question: S`Two linear isotropic dielectrics meet at a planar interface with normal pointing from medium 1 to medium 2 and free surface charge $\sigma_{\mathrm{free}}=4\epsilon_0 E_0$. If $\epsilon_1=2\epsilon_0$, $\epsilon_2=5\epsilon_0$, and $E_{1n}=3E_0$ (purely normal fields), enter the dimensionless ratio $E_{2n}/E_0$.`,
            accept: [2],
            placeholder: 'Enter a number',
            hint: S`<p>Compute $D_{1n}=\epsilon_1 E_{1n}$, add $\sigma_{\mathrm{free}}$ to obtain $D_{2n}$, then divide by $\epsilon_2$.</p>`,
            explanation: S`$D_{1n}=6\epsilon_0 E_0$, so $D_{2n}=6\epsilon_0 E_0+4\epsilon_0 E_0=10\epsilon_0 E_0$. Dividing by $5\epsilon_0$ gives $E_{2n}/E_0=2$.`,
            solution: S`$D_{2n}-D_{1n}=\sigma_{\mathrm{free}}$ yields $5\epsilon_0 E_{2n}-2\epsilon_0(3E_0)=4\epsilon_0 E_0$, so $5E_{2n}=10E_0$ and $E_{2n}/E_0=2$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`Two linear isotropic dielectrics with $\epsilon_1\neq\epsilon_2$ meet along a flat plane carrying a nonzero free surface charge density $\sigma_{\mathrm{free}}$. You need the normal component $E_{2n}$ from $E_{1n}$.`,
          options: [
            S`Use $D_{2n}-D_{1n}=\sigma_{\mathrm{free}}$ with $D_{in}=\epsilon_i E_{in}$, keeping track of the normal direction from 1 to 2.`,
            S`Set $E_{2n}=E_{1n}$ because electric fields are continuous across dielectric interfaces.`,
            S`Set $\epsilon_1 E_{1n}=\epsilon_2 E_{2n}$ because dielectrics never have free surface charge.`,
            S`Set $P_{2n}=P_{1n}$ and ignore $\epsilon_0 E_n$.`
          ],
          correctIndex: 0,
          explanation: S`The Gaussian pillbox law $D_{2n}-D_{1n}=\sigma_{\mathrm{free}}$ explicitly includes the free surface charge, then $\epsilon_1,\epsilon_2$ convert $D_{in}$ to $E_{in}$.`,
          wrongExplanations: {
            1: S`Normal electric field jumps whenever either free surface charge or bound polarization charge is nonzero.`,
            2: S`$\epsilon_1 E_{1n}=\epsilon_2 E_{2n}$ holds only when $\sigma_{\mathrm{free}}=0$.`,
            3: S`Normal polarization $\mathbf P$ generally jumps across a boundary between distinct dielectrics.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`A linear isotropic dielectric has relative permittivity $\epsilon_r=4$ ($\epsilon=4\epsilon_0$) and uniform field $E_x=5\,\mathrm{V/m}$. Find $\chi_e$, $D_x/\epsilon_0$, and $P_x/\epsilon_0$.`,
          steps: [
            { given: S`Use $\mathbf D=\epsilon_0\epsilon_r\mathbf E=\epsilon_0(1+\chi_e)\mathbf E$ and $\mathbf D=\epsilon_0\mathbf E+\mathbf P$.` },
            { prompt: S`Enter the dimensionless electric susceptibility $\chi_e$:`, accept: [3], explanation: S`$\chi_e=\epsilon_r-1=4-1=3$.`, wrongHint: S`Subtract the vacuum contribution $1$ from $\epsilon_r=4$.` },
            { prompt: S`Enter $D_x/\epsilon_0$ in $\mathrm{V/m}$:`, accept: [20], explanation: S`$D_x/\epsilon_0=\epsilon_r E_x=4(5)=20\,\mathrm{V/m}$.`, wrongHint: S`Multiply $\epsilon_r=4$ by $E_x=5$.` },
            { prompt: S`Enter $P_x/\epsilon_0$ in $\mathrm{V/m}$:`, accept: [15], explanation: S`$P_x/\epsilon_0=\chi_e E_x=20-5=15\,\mathrm{V/m}$.`, wrongHint: S`Subtract $E_x=5$ from $D_x/\epsilon_0=20$.` }
          ],
          completionMessage: S`With $\chi_e=3$, displacement is $20\epsilon_0$ and polarization is $15\epsilon_0$ (in $\mathrm{C/m^2}$ when $\epsilon_0$ carries SI units).`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to relate $E_{2n}$ to $E_{1n}$ across a planar dielectric interface with known $\sigma_{\mathrm{free}}$.`,
          [
            S`Fix a unit normal $\hat{\mathbf n}$ directed from medium 1 into medium 2.`,
            S`Write the Gauss pillbox jump law $D_{2n}-D_{1n}=\sigma_{\mathrm{free}}$.`,
            S`Substitute the linear isotropic constitutive relations $D_{1n}=\epsilon_1 E_{1n}$ and $D_{2n}=\epsilon_2 E_{2n}$.`,
            S`Solve algebraically for $E_{2n}=(\epsilon_1 E_{1n}+\sigma_{\mathrm{free}})/\epsilon_2$.`
          ],
          S`Orient the normal first, invoke the universal jump in $D_n$, insert material laws, and isolate $E_{2n}$.`
        ),
        flashCards: cards3(
          S`Define $\mathbf D$ and $\mathbf H$ in SI macroscopic electrodynamics.`,
          S`$\mathbf D=\epsilon_0\mathbf E+\mathbf P$ ($\mathrm{C/m^2}$) and $\mathbf H=\mathbf B/\mu_0-\mathbf M$ ($\mathrm{A/m}$), separating bound response from free sources.`,
          S`Why do we distinguish Maxwell equations from constitutive laws?`,
          S`Maxwell equations hold universally for macroscopic averages, while constitutive laws encode how a particular medium responds (linearity, isotropy, frequency dependence, dissipation).`,
          S`How do you compute the polarization $\mathbf P$ of a linear isotropic dielectric given $\epsilon$ and $\mathbf E$?`,
          S`Evaluate $\mathbf P=\mathbf D-\epsilon_0\mathbf E=(\epsilon-\epsilon_0)\mathbf E$.`
        )
      },

      'special-relativity': {
        hook: { html: S`<p>Observer A watches a muon live $10\,\mu\mathrm s$ while traveling at $0.6c$; observer B riding with the muon measures only $8\,\mu\mathrm s$. Both are inertial and both use accurate clocks. What single combination of $\Delta t$ and $\Delta x$ yields the exact same number for both observers?</p>` },
        definition: { html: S`<p>Adopt metric signature $(+---)$ and four-position $x^\mu=(ct,x,y,z)$ in length units. The invariant squared interval between two events is $\Delta s^2=\eta_{\mu\nu}\Delta x^\mu\Delta x^\nu=c^2\Delta t^2-\Delta x^2-\Delta y^2-\Delta z^2$: timelike if $\Delta s^2>0$, null if $\Delta s^2=0$, and spacelike if $\Delta s^2<0$. For a massive particle ($m>0$) moving at speed $v< c$, $\gamma=(1-v^2/c^2)^{-1/2}$, four-momentum is $p^\mu=(E/c,\mathbf p)=(\gamma mc,\gamma m\mathbf v)$, and $p_\mu p^\mu=E^2/c^2-|\mathbf p|^2=m^2c^2$.</p>` },
        formalDefinitions: [
          {
            term: 'Spacetime Interval (+---)',
            symbol: S`$\Delta s^2 = c^2\Delta t^2 - |\Delta\mathbf x|^2$`,
            definition: S`Lorentz-invariant squared separation (units $\mathrm{m^2}$) under signature $(+---)$. For timelike separations ($\Delta s^2>0$), proper time along the straight inertial worldline connecting the events is $\Delta\tau=\sqrt{\Delta s^2}/c$.`
          },
          {
            term: 'Energy-Momentum Invariant',
            symbol: S`$E^2 = |\mathbf p|^2 c^2 + m^2 c^4$`,
            definition: S`Equals $c^2 p_\mu p^\mu$ under signature $(+---)$. Applies to massive particles ($E=\gamma mc^2$, $v/c=pc/E$) and massless particles ($m=0\implies E=pc$). Total energy $E$ includes rest energy $mc^2$.`
          }
        ],
        stuckGuide: { html: S`<p>Three habits eliminate sign and factor errors: (1) write down the metric signature $(+---)$ before classifying $\Delta s^2$; (2) assign proper time $\Delta\tau$ strictly to the clock present at both events, so the lab time $\Delta t=\gamma\Delta\tau$ is larger; (3) subtract rest energy $mc^2$ when asked for kinetic energy $K=(\gamma-1)mc^2$.</p>` },
        selfStudyGuide: guide(
          'Working with Invariants Instead of Memorized Factors',
          'Compute invariant inner products first, then extract frame-dependent components.',
          S`<p>Classify spacetime separations, convert between proper time and coordinate time, and connect relativistic energy, momentum, speed, and rest mass.</p>`,
          S`<ol><li>Fix signature $(+---)$ and compute $\Delta s^2=c^2\Delta t^2-|\Delta\mathbf x|^2$ in compatible units (meters or seconds with $c=1$).</li><li>For a moving clock, use $\Delta\tau=\Delta t/\gamma=\Delta t\sqrt{1-v^2/c^2}$.</li><li>For kinematics, apply $E^2=(pc)^2+(mc^2)^2$ and $v/c=pc/E$, keeping kinetic energy $K=E-mc^2$ distinct from total energy $E$.</li></ol>`,
          S`<p>In the low-speed limit $v\ll c$, $\gamma=1+\tfrac12(v/c)^2+O(v^4/c^4)$, so $K=(\gamma-1)mc^2\simeq\tfrac12 mv^2$. For $m=0$, $\gamma$ is undefined and $E=pc$ with $v=c$.</p>`,
          S`<p>Special-relativistic global inertial formulas fail for accelerating observers without integrating proper time along the curved worldline, and fail in gravitational fields spanning regions where tidal curvature is nonnegligible.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Lorentz Invariance as Pseudo-Euclidean Geometry',
          'Time dilation and energy-momentum conservation both arise from preserving one bilinear form.',
          S`<p>Just as spatial rotations leave $x^2+y^2+z^2$ unchanged, Lorentz transformations leave $c^2t^2-x^2-y^2-z^2$ unchanged. Any four-vector $A^\mu$ transforms identically, so $A_\mu A^\mu$ stays identical in every inertial frame. Evaluating $\Delta s^2$ in the clock's rest frame ($\Delta x'=0$) and in the lab frame ($\Delta x=v\Delta t$) yields $c^2\Delta\tau^2=c^2\Delta t^2(1-v^2/c^2)$ immediately.</p>`,
          S`<ol><li>Write the invariant $E^2-(pc)^2=(mc^2)^2$ for a particle with known $mc^2$ and $pc$.</li><li>Take the positive energy branch $E=\sqrt{(pc)^2+(mc^2)^2}$.</li><li>Extract $\gamma=E/(mc^2)$ (for $m>0$) and speed $v/c=pc/E$, verifying $0\le v/c<1$.</li></ol>`,
          S`<p>A negative $\Delta s^2$ under $(+---)$ means no signal traveling at or below $c$ can connect the events, so no inertial frame puts them at the same spatial location.</p>`
        ),
        cliffhanger: {
          question: 'Four-vectors track point particles across inertial frames. How do you write an action principle when the degree of freedom is a field $\\phi(x^\\mu)$ living at every event in spacetime?',
          targetModuleId: 'landau-fields-relativity',
          targetTopicId: 'classical-field-action',
          label: 'Open Classical Fields and Action'
        },
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`Two events in an inertial frame have separations $c\Delta t=5\,\mathrm m$, $\Delta x=3\,\mathrm m$, and $\Delta y=\Delta z=0$. Using signature $(+---)$, enter the invariant squared interval $\Delta s^2$ in $\mathrm{m^2}$.`,
            accept: [16],
            placeholder: 'Enter m^2',
            hint: S`<p>Evaluate $\Delta s^2=(c\Delta t)^2-(\Delta x)^2$ under signature $(+---)$.</p>`,
            explanation: S`$\Delta s^2=5^2-3^2=25-9=16\,\mathrm{m^2}$ (timelike).`,
            solution: S`Under $(+---)$, $\Delta s^2=c^2\Delta t^2-\Delta x^2-\Delta y^2-\Delta z^2=25-9=16\,\mathrm{m^2}$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are given a particle's rest energy $mc^2$ and momentum magnitude $pc$, and asked for its speed fraction $v/c$ without being given $\gamma$.`,
          options: [
            S`Compute $E=\sqrt{(pc)^2+(mc^2)^2}$ from the invariant relation, then evaluate $v/c=pc/E$.`,
            S`Divide $pc$ by $mc^2$ and treat that ratio as $v/c$.`,
            S`Set $v/c=\sqrt{2(pc)/(mc^2)}$ using Newtonian kinetic energy.`,
            S`Assume $v/c=1$ whenever $pc>mc^2$.`
          ],
          correctIndex: 0,
          explanation: S`Because $p=\gamma mv$ and $E=\gamma mc^2$, the ratio $pc/E$ equals $v/c$ exactly at all relativistic speeds once $E$ is found from $E^2=(pc)^2+(mc^2)^2$.`,
          wrongExplanations: {
            1: S`$pc/(mc^2)$ equals $\gamma v/c$, which exceeds $1$ for fast particles and cannot represent a speed fraction.`,
            2: S`Newtonian scaling fails at relativistic momenta where $E\neq mc^2+p^2/(2m)$.`,
            3: S`Any particle with $m>0$ has finite $\gamma$ and strictly satisfies $v/c<1$ even for $pc\gg mc^2$.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`A particle has rest energy $mc^2=3\,\mathrm{MeV}$ and momentum $pc=4\,\mathrm{MeV}$. Find its total energy $E$, speed $v/c$, and Lorentz factor $\gamma$.`,
          steps: [
            { given: S`Use the invariant $E^2=(pc)^2+(mc^2)^2$ under signature $(+---)$.` },
            { prompt: S`Enter the positive total energy $E$ in $\mathrm{MeV}$:`, accept: [5], explanation: S`$E=\sqrt{4^2+3^2}=\sqrt{25}=5\,\mathrm{MeV}$.`, wrongHint: S`Square $4$ and $3$, add them, then take the positive square root.` },
            { prompt: S`Enter the speed fraction $v/c=pc/E$ as a decimal or fraction:`, accept: [0.8, '4/5'], tolerance: 0.001, explanation: S`$v/c=4/5=0.8$.`, wrongHint: S`Divide $pc=4$ by total energy $E=5$.` },
            { prompt: S`Enter the Lorentz factor $\gamma=E/(mc^2)$ as a fraction or decimal:`, accept: ['5/3', 1.6667], tolerance: 0.005, explanation: S`$\gamma=5/3\approx 1.6667$, matching $(1-0.8^2)^{-1/2}=1/0.6=5/3$.`, wrongHint: S`Divide total energy $E=5$ by rest energy $mc^2=3$.` }
          ],
          completionMessage: S`A $(3,4,5)$ energy-momentum triangle gives $E=5\,\mathrm{MeV}$, $v=0.8c$, and $\gamma=5/3$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to determine the proper time elapsed on a clock moving at constant speed $v< c$ between two events separated by $\Delta t$ in an inertial lab frame.`,
          [
            S`Confirm both events occur at the clock's position so its spatial displacement in the lab is $|\Delta\mathbf x|=v\Delta t$.`,
            S`Form the invariant squared interval $\Delta s^2=c^2\Delta t^2-|\Delta\mathbf x|^2=c^2\Delta t^2(1-v^2/c^2)$ in signature $(+---)$.`,
            S`Verify $\Delta s^2>0$ (timelike) because $v< c$.`,
            S`Take the positive root and divide by $c$ to obtain $\Delta\tau=\sqrt{\Delta s^2}/c=\Delta t\sqrt{1-v^2/c^2}$.`
          ],
          S`Proper time follows directly from equating the invariant $\Delta s^2$ between the lab frame and the clock's rest frame.`
        ),
        flashCards: cards3(
          S`Classify $\Delta s^2>0$, $\Delta s^2=0$, and $\Delta s^2<0$ under signature $(+---)$.`,
          S`Positive is timelike (massive-worldline separation), zero is null/lightlike, and negative is spacelike.`,
          S`Why does a moving clock always record less proper time than the coordinate time $\Delta t$ between two events it visits?`,
          S`In signature $(+---)$, $c^2\Delta\tau^2=c^2\Delta t^2-|\Delta\mathbf x|^2\le c^2\Delta t^2$, with equality only when the clock stays stationary in the lab frame.`,
          S`How do you check a calculated relativistic kinetic energy $K$ in the low-speed limit?`,
          S`Expand $\gamma=(1-v^2/c^2)^{-1/2}=1+\tfrac12(v/c)^2+\cdots$ and confirm $K=(\gamma-1)mc^2\to\tfrac12 mv^2$.`
        )
      },

      'classical-field-action': {
        hook: { html: S`<p>A stretched string has one vertical displacement variable at every point $x$ and time $t$. Replace $x$ by three spatial coordinates and swap tension for Lorentz invariance, and stationary action immediately produces the Klein-Gordon wave equation. How do derivatives in the Lagrangian density become the dispersion relation $\omega^2=|\mathbf k|^2+m^2$?</p>` },
        definition: { html: S`<p>In natural units $c=\hbar=1$ with metric signature $(+---)$ and $x^\mu=(t,\mathbf x)$, a real scalar field $\phi(x)$ has action $S=\int\mathcal L(\phi,\partial_\mu\phi)\,d^4x$. The free Klein-Gordon Lagrangian density is $\mathcal L=\tfrac12(\partial_\mu\phi\,\partial^\mu\phi-m^2\phi^2)=\tfrac12[(\partial_t\phi)^2-|\nabla\phi|^2-m^2\phi^2]$ (units $\mathrm{length}^{-4}$). Stationarity under variations vanishing on the boundary yields the Euler-Lagrange equation $\partial\mathcal L/\partial\phi-\partial_\mu[\partial\mathcal L/\partial(\partial_\mu\phi)]=0$.</p>` },
        formalDefinitions: [
          {
            term: 'Field Euler-Lagrange Equation',
            symbol: S`$\dfrac{\partial\mathcal L}{\partial\phi} - \partial_\mu\!\left(\dfrac{\partial\mathcal L}{\partial(\partial_\mu\phi)}\right) = 0$`,
            definition: S`Necessary condition for $\delta S=0$ when $\phi$ is sufficiently smooth and $\delta\phi=0$ on the spacetime integration boundary. Uses Einstein summation over $\mu=0,1,2,3$ in signature $(+---)$.`
          },
          {
            term: 'Free Scalar Dispersion Relation',
            symbol: S`$\omega^2 = |\mathbf k|^2 + m^2 \quad (c=\hbar=1)$`,
            definition: S`Follows from substituting $\phi\propto e^{i(\mathbf k\cdot\mathbf x-\omega t)}$ into $(\partial_t^2-\nabla^2+m^2)\phi=0$. Here $k^\mu=(\omega,\mathbf k)$ satisfies $k_\mu k^\mu=m^2$; phase speed is $\omega/|\mathbf k|$ and group speed is $d\omega/d|\mathbf k|=|\mathbf k|/\omega$.`
          }
        ],
        stuckGuide: { html: S`<p>Watch signs under $(+---)$: (1) $\partial_\mu\phi\,\partial^\mu\phi=(\partial_t\phi)^2-|\nabla\phi|^2$; (2) the mass term enters $\mathcal L$ as $-\tfrac12 m^2\phi^2$ so that it adds $+m^2\phi$ in the equation of motion; (3) take the positive square root when asked for the positive-frequency branch $\omega=+\sqrt{|\mathbf k|^2+m^2}$.</p>` },
        selfStudyGuide: guide(
          'Varying a Local Action and Extracting Wave Dispersion',
          'Move from Lagrangian density to PDE via Euler-Lagrange, then to algebra via plane waves.',
          S`<p>Derive the classical field equation from a local Lagrangian density $\mathcal L(\phi,\partial_\mu\phi)$ and compute plane-wave dispersion, phase speed, and group speed.</p>`,
          S`<ol><li>Compute $\partial\mathcal L/\partial\phi$ and the four-vector $\Pi^\mu=\partial\mathcal L/\partial(\partial_\mu\phi)$ (with signature $(+---)$).</li><li>Form $\partial\mathcal L/\partial\phi-\partial_\mu\Pi^\mu=0$.</li><li>Insert $\phi=e^{i(\mathbf k\cdot\mathbf x-\omega t)}$, mapping $\partial_t\to -i\omega$ and $\nabla\to i\mathbf k$.</li><li>Solve the resulting algebraic dispersion relation for $\omega(\mathbf k)$ and state the branch chosen.</li></ol>`,
          S`<p>Setting $m=0$ removes the mass gap: $\omega=|\mathbf k|$ gives phase and group velocities both equal to $1$ ($c$). For $m>0$, $\omega\ge m$, group velocity $|\mathbf k|/\omega<1$, and phase velocity $\omega/|\mathbf k|>1$.</p>`,
          S`<p>Plane-wave superposition fails when $\mathcal L$ contains nonlinear interactions (such as $-\lambda\phi^4/4!$). Boundary terms also cannot be dropped if $\delta\phi\neq 0$ at the boundary, and non-Lorentz-invariant media produce different coefficients for time and space derivatives.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Action Variation and Translation-Symmetry Conservation',
          'Spacetime derivatives in the action generate both PDE dynamics and Noether currents.',
          S`<p>Varying $S=\int\mathcal L\,d^4x$ gives $\delta S=\int[(\partial\mathcal L/\partial\phi)\delta\phi+(\partial\mathcal L/\partial(\partial_\mu\phi))\partial_\mu\delta\phi]\,d^4x$. Integrating the second term by parts shifts $\partial_\mu$ onto $\partial\mathcal L/\partial(\partial_\mu\phi)$ with a minus sign, producing a boundary divergence that vanishes for compactly supported variations.</p>`,
          S`<ol><li>Verify $\mathcal L=\tfrac12[(\partial_t\phi)^2-|\nabla\phi|^2-m^2\phi^2]$ gives $\Pi^0=\partial_t\phi$, $\boldsymbol\Pi=-\nabla\phi$, and $\partial\mathcal L/\partial\phi=-m^2\phi$.</li><li>Assemble $-m^2\phi-\partial_t^2\phi+\nabla^2\phi=0$, equivalent to $(\partial_t^2-\nabla^2+m^2)\phi=0$.</li><li>Confirm that the plane-wave substitution turns this PDE into $-\omega^2+|\mathbf k|^2+m^2=0$, matching the relativistic invariant $E^2=p^2+m^2$ with $\hbar=c=1$.</li></ol>`,
          S`<p>Check the sign of the potential energy: Hamiltonian density $\mathcal H=\Pi^0\partial_t\phi-\mathcal L=\tfrac12[(\partial_t\phi)^2+|\nabla\phi|^2+m^2\phi^2]$ is strictly nonnegative for real $\phi$.</p>`
        ),
        cliffhanger: {
          question: 'Classical fields evolve smoothly according to stationary action. What changes when each plane-wave mode of the field carries discrete energy quanta $\hbar\omega$ and alternative paths interfere as complex amplitudes?',
          targetModuleId: 'landau-fields-relativity',
          targetTopicId: 'qed-introduction',
          label: 'Open QED Entry Point'
        },
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`In natural units $c=\hbar=1$, a free scalar field obeys $\partial_t^2\phi-\nabla^2\phi+16\phi=0$. For a plane wave with $|\mathbf k|=3$, enter the positive angular frequency $\omega$.`,
            accept: [5],
            placeholder: 'Enter a number',
            hint: S`<p>Substitute $\phi\propto e^{i(\mathbf k\cdot\mathbf x-\omega t)}$ to get $-\omega^2+|\mathbf k|^2+16=0$, then take the positive root.</p>`,
            explanation: S`$\omega^2=3^2+16=25$, so the positive branch is $\omega=5$.`,
            solution: S`Using $\partial_t^2\to -\omega^2$ and $-\nabla^2\to +|\mathbf k|^2$, we get $\omega^2=9+16=25$, hence $\omega=5$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are given a new local scalar Lagrangian density $\mathcal L=\tfrac12[(\partial_t\phi)^2-|\nabla\phi|^2-m^2\phi^2]-\tfrac{\lambda}{4}\phi^4$ and asked for its exact partial differential equation of motion.`,
          options: [
            S`Apply the field Euler-Lagrange equation $\partial\mathcal L/\partial\phi-\partial_\mu[\partial\mathcal L/\partial(\partial_\mu\phi)]=0$, keeping the nonlinear $-\lambda\phi^3$ term.`,
            S`Substitute a single plane wave $e^{i(\mathbf k\cdot\mathbf x-\omega t)}$ directly and ignore the $\phi^4$ term.`,
            S`Take the gradient of $\mathcal L$ with respect to $x^\mu$ and set it to zero.`,
            S`Apply Gauss's divergence theorem to $\phi$ and integrate over a sphere.`
          ],
          correctIndex: 0,
          explanation: S`The Euler-Lagrange equation works for any local Lagrangian density including nonlinear potentials, yielding $(\partial_t^2-\nabla^2+m^2)\phi+\lambda\phi^3=0$.`,
          wrongExplanations: {
            1: S`Single plane waves do not solve nonlinear PDEs because $\phi^3$ mixes frequencies and wavevectors.`,
            2: S`Setting $\partial_\mu\mathcal L=0$ asks for a constant Lagrangian density rather than stationary action.`,
            3: S`Gauss's theorem computes flux of a vector field rather than the field equation from an action.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`A massive free scalar field ($c=\hbar=1$) has mass parameter $m=5$ and wavenumber $k=12$. Find the positive frequency $\omega$ and group velocity $v_g=d\omega/dk$.`,
          steps: [
            { given: S`The dispersion relation is $\omega^2=k^2+m^2$.` },
            { prompt: S`Enter the positive frequency $\omega$:`, accept: [13], explanation: S`$\omega=\sqrt{12^2+5^2}=\sqrt{169}=13$.`, wrongHint: S`Compute $\sqrt{144+25}$.` },
            { given: S`Differentiating $\omega^2=k^2+m^2$ with respect to $k$ gives $2\omega\,(d\omega/dk)=2k$, so $v_g=k/\omega$.` },
            { prompt: S`Enter the group velocity $v_g$ as a fraction or decimal:`, accept: ['12/13', 0.9231], tolerance: 0.005, explanation: S`$v_g=12/13\approx 0.9231<1$.`, wrongHint: S`Divide $k=12$ by $\omega=13$.` }
          ],
          completionMessage: S`A $(5,12,13)$ triangle gives $\omega=13$ and subluminal group velocity $v_g=12/13$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to derive the free Klein-Gordon equation from $\mathcal L=\tfrac12[(\partial_t\phi)^2-|\nabla\phi|^2-m^2\phi^2]$.`,
          [
            S`Compute the undifferentiated derivative $\partial\mathcal L/\partial\phi=-m^2\phi$.`,
            S`Compute the conjugate derivatives $\partial\mathcal L/\partial(\partial_t\phi)=\partial_t\phi$ and $\partial\mathcal L/\partial(\nabla\phi)=-\nabla\phi$.`,
            S`Form the spacetime divergence $\partial_\mu[\partial\mathcal L/\partial(\partial_\mu\phi)]=\partial_t^2\phi-\nabla^2\phi$.`,
            S`Insert both terms into $\partial\mathcal L/\partial\phi-\partial_\mu[\partial\mathcal L/\partial(\partial_\mu\phi)]=0$ and rearrange to $\partial_t^2\phi-\nabla^2\phi+m^2\phi=0$.`
          ],
          S`Evaluate the field derivative and the derivative-slot vector separately, take $\partial_\mu$, and assemble the Euler-Lagrange equation.`
        ),
        flashCards: cards3(
          S`Write the free scalar Lagrangian density in signature $(+---)$ with $c=\hbar=1$.`,
          S`$\mathcal L=\tfrac12[(\partial_t\phi)^2-|\nabla\phi|^2-m^2\phi^2]=\tfrac12(\partial_\mu\phi\,\partial^\mu\phi-m^2\phi^2)$.`,
          S`Why must the field variation $\delta\phi$ vanish on the spacetime boundary in the standard Euler-Lagrange derivation?`,
          S`Integration by parts shifts $\partial_\mu$ off $\delta\phi$, leaving a boundary term that vanishes only when $\delta\phi=0$ on the boundary (or boundary conditions kill the flux).`,
          S`How do you distinguish phase velocity from group velocity for $\omega=\sqrt{k^2+m^2}$?`,
          S`Phase velocity is $\omega/k=\sqrt{1+m^2/k^2}>1$ while group velocity is $d\omega/dk=k/\omega<1$; wave packets and energy propagate at the group velocity.`
        )
      },

      'qed-introduction': {
        hook: { html: S`<p>Dim a red laser until only one photon enters a detector per millisecond and electrons keep ejecting at the same maximum kinetic energy. Replace it with a brighter infrared beam and emission stops cold. Meanwhile, when two indistinguishable quantum paths reach the same detector, their complex amplitudes add before squaring. How do quanta and amplitudes fit together in introductory QED?</p>` },
        definition: { html: S`<p>A vacuum photon of frequency $\nu$ ($\omega=2\pi\nu$) carries energy $E=h\nu=\hbar\omega$ and momentum $p=E/c$. In quantum electrodynamics (natural units $c=\hbar=1$, Heaviside-Lorentz charge $e^2=4\pi\alpha$, signature $(+---)$), indistinguishable alternatives leading to the same final state combine as complex amplitudes before squaring ($P\propto|A_1+A_2|^2$). In Feynman gauge, tree-level $e^-\mu^-\to e^-\mu^-$ scattering with virtual photon transfer $q=p_1-p_3=p_4-p_2$ gives $i\mathcal M=[\bar u(p_3)(-ie\gamma^\mu)u(p_1)]\frac{-ig_{\mu\nu}}{q^2+i0}[\bar u(p_4)(-ie\gamma^\nu)u(p_2)]$.</p>` },
        formalDefinitions: [
          {
            term: 'Single-Photon Energy and Threshold',
            symbol: S`$E = h\nu = \hbar\omega, \quad K_{\max} = h\nu - \phi$`,
            definition: S`In the ideal single-photon photoelectric model (energies in $\mathrm{eV}$ or $\mathrm{J}$), emission occurs only when $h\nu>\phi$ (work function). Raising intensity at fixed $\nu$ increases photon flux without altering $E$ per photon.`
          },
          {
            term: 'Amplitude Superposition and Vertex Counting',
            symbol: S`$P \propto |A_1 + A_2|^2, \quad \mathcal M_{\mathrm{tree}} \propto e^2 = 4\pi\alpha$`,
            definition: S`For indistinguishable final states, add complex amplitudes before squaring to capture interference. Each QED interaction vertex supplies one factor of $e$, so a two-vertex tree amplitude scales as $\alpha$ and $|\mathcal M|^2$ scales as $\alpha^2\propto e^4$.`
          }
        ],
        stuckGuide: { html: S`<p>Check three distinctions: (1) frequency sets energy per photon while intensity sets arrival rate; (2) square after summing amplitudes only when alternatives are indistinguishable, and track relative phase; (3) treat internal Feynman lines as momentum-space propagators integrated or evaluated at $q=p_1-p_3$, with $q^2\neq 0$ (virtual).</p>` },
        selfStudyGuide: guide(
          'Counting Couplings, Photon Quanta, and Quantum Interference',
          'Keep amplitude arithmetic, photon accounting, and coupling-order scaling distinct.',
          S`<p>Compute threshold kinetic energies for single-photon processes, combine interfering complex amplitudes, and determine coupling-order scaling of perturbative QED diagrams.</p>`,
          S`<ol><li>Verify $h\nu>\phi$ before evaluating $K_{\max}=h\nu-\phi$.</li><li>Confirm whether alternatives lead to indistinguishable final states; if so, compute $A_{\mathrm{tot}}=\sum_k A_k$ and take $|A_{\mathrm{tot}}|^2$.</li><li>Count interaction vertices $n_v$ in a Feynman diagram: $\mathcal M\propto e^{n_v}$ and $|\mathcal M|^2\propto e^{2n_v}\propto\alpha^{n_v}$ at fixed kinematics.</li></ol>`,
          S`<p>Two equal-magnitude amplitudes $1$ and $1$ give $|1+1|^2=4$ (constructive), $1$ and $i$ give $|1+i|^2=2$ (zero cross term), and $1$ and $-1$ give $|1-1|^2=0$ (destructive). Distinguishable alternatives sum $|A_1|^2+|A_2|^2=2$ in all three cases.</p>`,
          S`<p>A single tree-level diagram fails near propagator poles ($q^2\to 0$ requires infrared care and phase-space cuts), omits spin sums/averages and flux factors needed for cross sections, and breaks down when higher-order loop corrections or strong external fields become significant.</p>`
        ),
        universityWalkthrough: walkthrough(
          'From Photon Energy to Perturbative Scattering Amplitudes',
          'Every factor in a tree-level amplitude has a distinct algebraic role.',
          S`<p>In QED perturbation theory, external spinors $\bar u, u$ label incoming and outgoing fermion states, each vertex inserts $-ie\gamma^\mu$, and each internal photon inserts $-ig_{\mu\nu}/(q^2+i0)$ in Feynman gauge. Squaring $\mathcal M$ determines a relative transition weight; turning it into a measured cross section requires spin averaging/summing, relativistic flux normalization, and final-state phase-space integration.</p>`,
          S`<ol><li>Enforce four-momentum conservation $p_1+p_2=p_3+p_4$ and read off virtual transfer $q=p_1-p_3$.</li><li>Count the two QED vertices to establish $\mathcal M\propto e^2$ at leading order.</li><li>Square the scaling factor to find $|\mathcal M|^2\propto e^4\propto\alpha^2$, verifying $e^2=4\pi\alpha$ in Heaviside-Lorentz units.</li></ol>`,
          S`<p>Verify that $q^2$ need not vanish for an exchanged photon: for elastic $e^-\mu^-\to e^-\mu^-$ scattering at nonzero angle, $q^2<0$ (spacelike) in signature $(+---)$.</p>`
        ),
        cliffhanger: {
          question: 'Once you have a squared scattering amplitude, how do you integrate it over detector solid angle and multiply by beam flux to predict actual event counts per second?',
          targetModuleId: 'landau-advanced-fields',
          targetTopicId: 'advanced-scattering-cross-sections',
          label: 'Open Scattering and Cross Sections'
        },
        strategySelect: {
          difficulty: 'medium',
          scenario: S`Two indistinguishable pathways lead from the same initial state to the same final state with complex amplitudes $A_1=2$ and $A_2=-2$ (in identical normalization). You need their combined relative probability weight.`,
          options: [
            S`Add the complex amplitudes first and square the magnitude: $|2+(-2)|^2=0$.`,
            S`Square each amplitude separately and add them: $|2|^2+|-2|^2=8$.`,
            S`Multiply the two squared magnitudes: $4\times 4=16$.`,
            S`Take the real part of the average amplitude: $(2-2)/2=0$ without squaring.`
          ],
          correctIndex: 0,
          explanation: S`Indistinguishable quantum alternatives interfere before detection, so $|A_1+A_2|^2=|0|^2=0$ (complete destructive interference).`,
          wrongExplanations: {
            1: S`Summing $|A_1|^2+|A_2|^2$ omits the interference cross term $2\operatorname{Re}(A_1^* A_2)$, valid only when paths are distinguishable.`,
            2: S`Multiplying probabilities applies to independent joint events, not competing paths to one outcome.`,
            3: S`Probability weights require taking the squared modulus of the summed amplitude.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`Two indistinguishable paths reach the same outcome with amplitudes $A_1=3$ and $A_2=4i$. Compare $|A_1+A_2|^2$ with the in-phase case $A_1=3, A_2=4$.`,
          steps: [
            { given: S`For indistinguishable alternatives, compute $A_{\mathrm{tot}}=A_1+A_2$ before taking $|A_{\mathrm{tot}}|^2$.` },
            { prompt: S`Compute $|3+4i|^2$:`, accept: [25], explanation: S`$|3+4i|^2=3^2+4^2=9+16=25$.`, wrongHint: S`Sum the squares of the real part $3$ and imaginary part $4$.` },
            { given: S`Notice the cross term $2\operatorname{Re}(3^* \cdot 4i)=0$ because the relative phase is $\pi/2$.` },
            { prompt: S`Now replace $4i$ with $4$ (in phase) and compute $|3+4|^2$:`, accept: [49], explanation: S`$|3+4|^2=7^2=49$, larger by the constructive cross term $2(3)(4)=24$.`, wrongHint: S`Add $3$ and $4$ first, then square.` }
          ],
          completionMessage: S`A $\pi/2$ phase shift gives zero interference ($25$), whereas zero relative phase gives constructive interference ($49$).`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to determine how a fixed-kinematics tree-level QED amplitude scales when the coupling constant changes from $e$ to $ke$.`,
          [
            S`Identify all external states and internal propagators while holding kinematics and spinors fixed.`,
            S`Count the number of QED interaction vertices $n_v$ in the diagram (each supplies one factor of $-ie\gamma^\mu$).`,
            S`Deduce the amplitude scaling $\mathcal M\propto e^{n_v}$, so replacing $e\to ke$ multiplies $\mathcal M$ by $k^{n_v}$.`,
            S`Square the magnitude to find the transition weight scaling $|\mathcal M|^2\propto k^{2n_v}$.`
          ],
          S`Hold kinematics fixed, count vertices for $\mathcal M\propto e^{n_v}$, and square the ratio for $|\mathcal M|^2$.`
        ),
        flashCards: cards3(
          S`How do photon energy and momentum relate to frequency $\nu$ in vacuum?`,
          S`$E=h\nu=\hbar\omega$ and $p=E/c$; intensity changes photon arrival rate rather than energy per photon.`,
          S`Why is a single internal photon line in a tree-level diagram called virtual?`,
          S`It enforces four-momentum conservation $q=p_1-p_3$ at vertices without requiring $q^2=0$, and represents a propagator term inside a mathematical amplitude.`,
          S`How do you compute the probability weight for two indistinguishable paths with complex amplitudes $A_1, A_2$?`,
          S`Add the complex numbers first ($A=A_1+A_2$) and compute $|A|^2=|A_1|^2+|A_2|^2+2\operatorname{Re}(A_1^* A_2)$.`
        )
      }
    },

    'landau-advanced-fields': {
      'advanced-scattering-cross-sections': {
        hook: { html: S`<p>A detector covering exactly one hemisphere of solid angle ($2\pi\,\mathrm{sr}$) can capture $75\%$ of all scattered particles when $d\sigma/d\Omega=A(1+\cos\theta)$. Why does geometric solid-angle fraction fail to equal event fraction as soon as scattering turns anisotropic?</p>` },
        definition: { html: S`<p>For incident flux $J$ ($\mathrm{m^{-2}\,s^{-1}}$ or $\mathrm{cm^{-2}\,s^{-1}}$) on $N$ independent dilute targets, the ideal event rate into detector solid angle $D\subseteq S^2$ is $R_D=NJ\int_D(d\sigma/d\Omega)\,d\Omega$ ($\mathrm{s^{-1}}$), where $d\Omega=\sin\theta\,d\theta\,d\phi$ ($\mathrm{sr}$) and $d\sigma/d\Omega$ carries area per steradian. In single-channel quantum scattering, $d\sigma/d\Omega=|f(\theta,\phi)|^2$ where the scattering amplitude $f$ has units of length.</p>` },
        formalDefinitions: [
          {
            term: 'Accepted Cross Section and Rate',
            symbol: S`$\sigma_D = \int_D \dfrac{d\sigma}{d\Omega}\,\sin\theta\,d\theta\,d\phi, \quad R_D = N J \sigma_D$`,
            definition: S`In consistent length units, $\sigma_D$ carries area ($\mathrm{cm^2}$ or $\mathrm{m^2}$), $J$ carries particles/(area$\cdot$time), and $R_D$ carries events/time. Assumes uniform flux across all $N$ independent targets, no attenuation, and unit efficiency.`
          },
          {
            term: 'Polar Cap Solid Angle',
            symbol: S`$\Omega(\alpha) = \int_0^{2\pi}\!\!\int_0^\alpha \sin\theta\,d\theta\,d\phi = 2\pi(1-\cos\alpha)$`,
            definition: S`Solid angle (in $\mathrm{sr}$) of a cone $0\le\theta\le\alpha$, $0\le\phi<2\pi$. Yields $\Omega(\pi/3)=\pi\,\mathrm{sr}$ ($1/4$ sphere), $\Omega(\pi/2)=2\pi\,\mathrm{sr}$ ($1/2$ sphere), and $\Omega(\pi)=4\pi\,\mathrm{sr}$ (full sphere).`
          }
        ],
        stuckGuide: { html: S`<p>Never forget the Jacobian $\sin\theta$: substitute $u=\cos\theta$ ($du=-\sin\theta\,d\theta$) and flip the limits carefully. Verify that integrating over $u\in[-1,1]$ and $\phi\in[0,2\pi]$ returns $\sigma_{\mathrm{tot}}$, and confirm area units cancel between $J$ and $\sigma_D$.</p>` },
        selfStudyGuide: guide(
          'Turning Angular Distributions into Detector Count Rates',
          'Integrate the weighted distribution rather than taking raw area ratios.',
          S`<p>Compute accepted cross sections $\sigma_D$, total cross sections $\sigma_{\mathrm{tot}}$, detector fractions $\sigma_D/\sigma_{\mathrm{tot}}$, and ideal event rates $R_D=NJ\sigma_D$.</p>`,
          S`<ol><li>Identify the angular limits in $(\theta,\phi)$ and write $d\Omega=\sin\theta\,d\theta\,d\phi$.</li><li>Integrate $d\sigma/d\Omega$ over $D$ (using $u=\cos\theta$ for axisymmetric distributions).</li><li>Integrate over the full sphere ($u\in[-1,1]$) to verify $\sigma_{\mathrm{tot}}$ and form $\sigma_D/\sigma_{\mathrm{tot}}$.</li><li>Multiply $\sigma_D$ by $NJ$ after aligning all area units.</li></ol>`,
          S`<p>For isotropic scattering ($d\sigma/d\Omega=A$), $\sigma_D/\sigma_{\mathrm{tot}}=\Omega_D/(4\pi)$. For $A(1+\cos\theta)$, $\sigma_{\mathrm{tot}}=4\pi A$ stays unchanged while the forward hemisphere takes $3/4$ and the backward hemisphere takes $1/4$.</p>`,
          S`<p>The linear relation $R_D=NJ\sigma_D$ breaks down for thick targets where beam attenuation ($I=I_0 e^{-n\sigma_{\mathrm{tot}}L}$) or multiple scattering occur, when detector efficiency is below $1$, or when coherent targets interfere (requiring summed amplitudes before squaring).</p>`
        ),
        universityWalkthrough: walkthrough(
          'Why Cross Section Acts as an Effective Target Area',
          'Flux converts probability per unit area into events per unit time.',
          S`<p>Each particle in a beam crosses unit transverse area at rate $J$. An effective area $\sigma_D$ means each target intercepts particles destined for detector $D$ at rate $J\sigma_D$. Because the distribution $d\sigma/d\Omega$ weights solid-angle elements unequally, the $\sin\theta$ Jacobian and the angular dependence must be integrated together.</p>`,
          S`<ol><li>Change variables to $u=\cos\theta$ so the axisymmetric integral becomes $2\pi\int_{u_1}^{u_2}(d\sigma/d\Omega)\,du$.</li><li>Compute the detector integral $\sigma_D$ and the full integral $\sigma_{\mathrm{tot}}$ using the same substitution.</li><li>Check nonnegativity of $d\sigma/d\Omega$ across the whole sphere and confirm $\sigma_D\le\sigma_{\mathrm{tot}}$.</li></ol>`,
          S`<p>For an even function of $u=\cos\theta$ such as $A(1+\cos^2\theta)$, forward ($u\in[0,1]$) and backward ($u\in[-1,0]$) hemispheres automatically receive equal fractions $1/2$ despite strong anisotropy near $\theta=0$ and $\pi$.</p>`
        ),
        cliffhanger: {
          question: 'When you compute scattering amplitudes beyond leading order, you invert differential operators into Green functions and encounter divergent momentum integrals. How can a cutoff integral diverge yet yield a finite physical comparison?',
          targetModuleId: 'landau-advanced-fields',
          targetTopicId: 'advanced-propagators-and-cutoffs',
          label: 'Open Green Functions and Cutoffs'
        },
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`An isotropic scattering process has differential cross section $d\sigma/d\Omega=3\,\mathrm{cm^2/sr}$. Enter $\sigma_{\mathrm{tot}}/\pi$ in $\mathrm{cm^2}$.`,
            accept: [12],
            placeholder: 'Enter a number',
            hint: S`<p>Integrate the constant over the full solid angle $4\pi\,\mathrm{sr}$, then divide by $\pi$.</p>`,
            explanation: S`$\sigma_{\mathrm{tot}}=4\pi(3)=12\pi\,\mathrm{cm^2}$, so $\sigma_{\mathrm{tot}}/\pi=12$.`,
            solution: S`For isotropic scattering, $\sigma_{\mathrm{tot}}=4\pi(d\sigma/d\Omega)=12\pi\,\mathrm{cm^2}$. Dividing by $\pi$ yields $12$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`An axisymmetric scattering experiment has $d\sigma/d\Omega=A(1+3\cos^2\theta)$ and you need the fraction of events landing in a polar cone $0\le\theta\le\pi/3$.`,
          options: [
            S`Compute $2\pi A\int_{1/2}^{1}(1+3u^2)\,du$ using $u=\cos\theta$, and divide by $2\pi A\int_{-1}^{1}(1+3u^2)\,du$.`,
            S`Divide the cone solid angle $\pi\,\mathrm{sr}$ by $4\pi\,\mathrm{sr}$ to get $1/4$ immediately.`,
            S`Evaluate $(1+3\cos^2(\pi/3))$ and divide by $(1+3\cos^2 0)$.`,
            S`Integrate $(1+3\cos^2\theta)\,d\theta$ without the $\sin\theta$ Jacobian.`
          ],
          correctIndex: 0,
          explanation: S`With $u=\cos\theta$, $d\Omega=\sin\theta\,d\theta\,d\phi=-du\,d\phi$, mapping $\theta\in[0,\pi/3]$ to $u\in[1/2,1]$. Dividing the cone integral by the full-sphere integral gives the exact event fraction.`,
          wrongExplanations: {
            1: S`Raw solid-angle ratio works only when $d\sigma/d\Omega$ is constant (isotropic).`,
            2: S`A ratio of endpoint densities ignores the integral over all interior angles.`,
            3: S`Omitting $\sin\theta$ breaks the spherical-coordinate area element.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`An axisymmetric process has $d\sigma/d\Omega=A(1+\cos^2\theta)$ with $A>0$. Find $\int_{-1}^{1}(1+u^2)\,du$ and the forward hemisphere fraction ($0\le\theta\le\pi/2$).`,
          steps: [
            { given: S`Substitute $u=\cos\theta$, so $\sigma_{\mathrm{tot}}=2\pi A\int_{-1}^{1}(1+u^2)\,du$.` },
            { prompt: S`Evaluate $\int_{-1}^{1}(1+u^2)\,du$ as a fraction or decimal:`, accept: ['8/3', 2.6667], tolerance: 0.005, explanation: S`$[u+u^3/3]_{-1}^{1}=(1+1/3)-(-1-1/3)=8/3$.`, wrongHint: S`Integrate $1+u^2$ to $u+u^3/3$ and evaluate from $-1$ to $1$.` },
            { given: S`The forward hemisphere spans $u\in[0,1]$, where $\int_0^1(1+u^2)\,du=1+1/3=4/3$.` },
            { prompt: S`Enter the forward hemisphere fraction $\sigma_F/\sigma_{\mathrm{tot}}$:`, accept: [0.5, '1/2'], tolerance: 0.001, explanation: S`$(4/3)/(8/3)=1/2=0.5$, matching even symmetry of $1+u^2$.`, wrongHint: S`Divide $4/3$ by $8/3$.` }
          ],
          completionMessage: S`Total cross section is $(16\pi/3)A$, and even symmetry splits it equally between forward and backward hemispheres.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to compute the ideal detector count rate $R_D$ for a dilute target with axisymmetric $d\sigma/d\Omega(\theta)$.`,
          [
            S`Check that incident flux $J$ and $d\sigma/d\Omega$ share compatible area units and that the target is dilute.`,
            S`Write the detector integral $\sigma_D=\int_{\phi_1}^{\phi_2}\int_{\theta_1}^{\theta_2}(d\sigma/d\Omega)\sin\theta\,d\theta\,d\phi$.`,
            S`Evaluate $\sigma_D$ using $u=\cos\theta$ when appropriate, and verify $0\le\sigma_D\le\sigma_{\mathrm{tot}}$.`,
            S`Multiply by target count $N$ and flux $J$ to obtain $R_D=NJ\sigma_D$ in events per second.`
          ],
          S`Confirm assumptions and units, integrate with $\sin\theta$, check bounds against $\sigma_{\mathrm{tot}}$, and scale by $NJ$.`
        ),
        flashCards: cards3(
          S`What are the SI units of $d\sigma/d\Omega$ and of $R_D=NJ\sigma_D$?`,
          S`$d\sigma/d\Omega$ has units $\mathrm{m^2/sr}$; multiplying its angular integral $\sigma_D$ ($\mathrm{m^2}$) by $J$ ($\mathrm{m^{-2}\,s^{-1}}$) and $N$ gives events per second ($\mathrm{s^{-1}}$).`,
          S`Why does the forward hemisphere hold $3/4$ of events for $d\sigma/d\Omega=A(1+\cos\theta)$ even though it covers half the sphere?`,
          S`The extra $\cos\theta$ term is positive in the forward hemisphere and negative in the backward hemisphere, shifting events forward without changing $\sigma_{\mathrm{tot}}=4\pi A$.`,
          S`How do you compute the solid angle of a polar cone $0\le\theta\le\alpha$?`,
          S`Integrate $d\Omega=\sin\theta\,d\theta\,d\phi$ over $\phi\in[0,2\pi]$ and $\theta\in[0,\alpha]$ to get $2\pi(1-\cos\alpha)$.`
        )
      },

      'advanced-propagators-and-cutoffs': {
        hook: { html: S`<p>The toy integral $I(\Lambda,m)=\int_0^\Lambda \frac{q\,dq}{q^2+m^2}$ explodes to infinity as the cutoff $\Lambda\to\infty$. Subtract the exact same integral evaluated at a reference mass $\mu$ and the infinity vanishes completely, leaving $\ln(\mu/m)$. Why does subtracting at a fixed reference condition turn a divergence into a finite prediction?</p>` },
        definition: { html: S`<p>On $\mathbb R$ with $m>0$ (units $\mathrm{length}^{-1}$), the decaying Green function of the 1D Euclidean operator $L=-d^2/dx^2+m^2$ satisfies $LG(x)=\delta(x)$ and equals $G(x)=e^{-m|x|}/(2m)$ (units $\mathrm{length}$), with Fourier transform $\widetilde G(k)=\int_{-\infty}^\infty e^{-ikx}G(x)\,dx=1/(k^2+m^2)$. Separately, the toy logarithmic cutoff integral is $I(\Lambda,m)=\int_0^\Lambda q\,dq/(q^2+m^2)=\tfrac12\ln[(\Lambda^2+m^2)/m^2]$ with $\Lambda,m>0$ in identical units.</p>` },
        formalDefinitions: [
          {
            term: 'Green Function Jump Condition',
            symbol: S`$(-d^2/dx^2+m^2)G(x)=\delta(x) \implies G'(0^+)-G'(0^-)=-1$`,
            definition: S`Integrating $LG=\delta$ over $[-\varepsilon,\varepsilon]$ and sending $\varepsilon\to 0^+$ drops the continuous $m^2G$ term, forcing the derivative jump $-1$ while $G$ stays continuous at $x=0$.`
          },
          {
            term: 'Subtracted Cutoff Integral (Toy Model)',
            symbol: S`$\lim_{\Lambda\to\infty}[I(\Lambda,m)-I(\Lambda,\mu)] = \ln(\mu/m)$`,
            definition: S`For positive $\mu,m$ in the same units, $I(\Lambda,m)-I(\Lambda,\mu)=\tfrac12\ln[(\Lambda^2+m^2)/(\Lambda^2+\mu^2)]+\ln(\mu/m)$. Both logarithms act on dimensionless ratios. Toy illustration only; distinct from a full QED loop calculation.`
          }
        ],
        stuckGuide: { html: S`<p>Watch three details: (1) check the sign of the operator $-d^2/dx^2+m^2$, which makes $G'(0^+)-G'(0^-)=-1$ rather than $+1$; (2) subtract two cutoff integrals before sending $\Lambda\to\infty$; (3) keep every logarithm argument strictly dimensionless by tracking mass ratios.</p>` },
        selfStudyGuide: guide(
          'Inverting Linear Operators and Canceling Cutoffs',
          'Combine Fourier multiplication with jump conditions and dimensionless subtractions.',
          S`<p>Verify a Green function in position and Fourier space, solve $Lu=s$ by convolution, and extract a finite difference from cutoff-regulated integrals.</p>`,
          S`<ol><li>Verify $LG(x)=0$ for $x\neq 0$, check continuity at $x=0$, and compute $G'(0^+)-G'(0^-)$ to confirm the delta-source sign and coefficient.</li><li>Verify decay conditions at infinity (or boundary conditions on a finite interval).</li><li>For cutoff subtraction, combine logarithms at finite $\Lambda$, factor out the leading $\Lambda^2$ in numerator and denominator, and take $\Lambda\to\infty$.</li></ol>`,
          S`<p>At large $m$ (short range), $G(x)$ drops quickly over length scale $1/m$ and peaks lower at $G(0)=1/(2m)$. At small $m$, range $1/m$ grows without bound and the decaying 1D inverse operator loses its finite zero-mass limit.</p>`,
          S`<p>The 1D Euclidean Green function is distinct from the Lorentzian Minkowski propagator (which requires an $i0$ prescription for time ordering). Likewise, the toy scalar integral omits tensor algebra, gauge invariance, counterterm structure, and renormalization-scheme rules required in full quantum field theory.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Why Subtraction Removes Cutoff Dependence in a Controlled Toy Model',
          'Divergence cancels when two quantities share the exact same ultraviolet asymptotics.',
          S`<p>For $q\gg m,\mu$, the integrand $q/(q^2+m^2)$ approaches $1/q$, independent of mass. Integrating up to $\Lambda$ builds a universal $\ln\Lambda$ divergence plus a mass-dependent finite part. Subtracting at reference scale $\mu$ eliminates the common ultraviolet piece before taking the limit, leaving a dimensionless ratio $\ln(\mu/m)$.</p>`,
          S`<ol><li>Write $G(x)=e^{-m|x|}/(2m)$ and verify $\int_{-\infty}^\infty e^{-ikx}G(x)\,dx=1/(k^2+m^2)$, matching the symbol of $-d^2/dx^2+m^2$.</li><li>Compute $G(0)=1/(2m)$ and verify $G'(0^+)=-1/2$, $G'(0^-)=+1/2$, giving jump $-1$.</li><li>Compute $I(\Lambda,m)-I(\Lambda,\mu)$ at finite $\Lambda$ and let $\Lambda\to\infty$ to recover $\ln(\mu/m)$.</li></ol>`,
          S`<p>Confirm dimensions: $u(x)=\int G(x-y)s(y)\,dy$ implies $[G][s]\cdot\mathrm{length}=[u]$, matching $[G]=\mathrm{length}$ when $L$ carries $\mathrm{length}^{-2}$.</p>`
        ),
        cliffhanger: {
          question: 'When a medium responds differently along different crystal axes, scalar permittivity fails. How do you preserve both field direction and stored energy when permittivity becomes a matrix?',
          targetModuleId: 'landau-advanced-fields',
          targetTopicId: 'advanced-anisotropic-dielectrics',
          label: 'Open Anisotropic Dielectrics'
        },
        freeResponse: [
          {
            difficulty: 'medium',
            question: S`For the toy cutoff integral $I(\Lambda,m)=\tfrac12\ln[(\Lambda^2+m^2)/m^2]$ with $\Lambda,m>0$, evaluate $I(\Lambda,m)$ when $\Lambda=\sqrt{e^2-1}\,m$.`,
            accept: [1],
            placeholder: 'Enter a number',
            hint: S`<p>Substitute $\Lambda^2=(e^2-1)m^2$ inside the fraction before evaluating the natural logarithm.</p>`,
            explanation: S`$(\Lambda^2+m^2)/m^2=(e^2-1+1)=e^2$, so $I=\tfrac12\ln(e^2)=\tfrac12(2)=1$.`,
            solution: S`$\Lambda^2+m^2=e^2 m^2$, so $I(\sqrt{e^2-1}\,m,m)=\tfrac12\ln(e^2)=1$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You need $\lim_{\Lambda\to\infty}[I(\Lambda,m)-I(\Lambda,\mu)]$ where each integral $I(\Lambda,\cdot)$ diverges logarithmically as $\Lambda\to\infty$.`,
          options: [
            S`Combine the two expressions at finite $\Lambda$ into a single logarithm ratio, then take $\Lambda\to\infty$.`,
            S`Replace each integral by $\infty$ separately and write $\infty-\infty=0$.`,
            S`Drop $m$ and $\mu$ inside the integrand before integrating.`,
            S`Set $\Lambda=0$ directly to avoid the divergence.`
          ],
          correctIndex: 0,
          explanation: S`Subtracting at finite cutoff cancels the common $\ln\Lambda$ term rigorously, leaving $\lim_{\Lambda\to\infty}\tfrac12\ln[(\Lambda^2+m^2)/(\Lambda^2+\mu^2)]+\ln(\mu/m)=\ln(\mu/m)$.`,
          wrongExplanations: {
            1: S`$\infty-\infty$ is indeterminate and discards the finite mass-ratio difference.`,
            2: S`Dropping $m$ and $\mu$ introduces an infrared divergence at $q=0$ and loses the difference between scales.`,
            3: S`Setting $\Lambda=0$ gives $0-0=0$ instead of the high-cutoff limit.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`For $L=-d^2/dx^2+m^2$ with $m=2\,\mathrm{m^{-1}}$, examine $G(x)=e^{-m|x|}/(2m)$ at the source $x=0$.`,
          steps: [
            { given: S`At $x=0$, $e^{-m|0|}=1$, so $G(0)=1/(2m)$.` },
            { prompt: S`Enter $G(0)$ in meters as a decimal or fraction:`, accept: [0.25, '1/4'], tolerance: 0.001, explanation: S`$G(0)=1/(2\cdot 2)=1/4=0.25\,\mathrm m$.`, wrongHint: S`Evaluate $1/(2m)$ for $m=2$.` },
            { given: S`For $x>0$, $G'(x)=-\tfrac12 e^{-2x}$; for $x<0$, $G'(x)=+\tfrac12 e^{2x}$.` },
            { prompt: S`Enter the derivative jump $G'(0^+)-G'(0^-)$:`, accept: [-1], explanation: S`$(-1/2)-(+1/2)=-1$, so $-G''(x)$ produces $+\delta(x)$.`, wrongHint: S`Subtract $G'(0^-)=+0.5$ from $G'(0^+)=-0.5$.` }
          ],
          completionMessage: S`With $G(0)=0.25\,\mathrm m$ and jump $-1$, $G$ satisfies $(-d^2/dx^2+4)G(x)=\delta(x)$ on $\mathbb R$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to verify that $G(x)=e^{-m|x|}/(2m)$ ($m>0$) solves $(-d^2/dx^2+m^2)G(x)=\delta(x)$ on $\mathbb R$.`,
          [
            S`Check that $G(x)\to 0$ as $|x|\to\infty$ and that $G$ is continuous at $x=0$ with value $1/(2m)$.`,
            S`Differentiate twice for $x\neq 0$ to confirm $-G''(x)+m^2G(x)=0$ away from the origin.`,
            S`Compute the one-sided first derivatives $G'(0^+)=-\tfrac12$ and $G'(0^-)=+\tfrac12$, giving jump $-1$.`,
            S`Integrate $(-G''+m^2G)$ over $[-\varepsilon,\varepsilon]$ as $\varepsilon\to 0^+$ to obtain $-(G'(0^+)-G'(0^-))=1$, matching $\delta(x)$.`
          ],
          S`Verify boundary decay and continuity, check the homogeneous ODE away from $0$, compute the jump, and integrate across $0$.`
        ),
        flashCards: cards3(
          S`What condition at $x=0$ distinguishes $(-d^2/dx^2+m^2)G=\delta(x)$ from a homogeneous solution?`,
          S`$G$ stays continuous at $x=0$ while its slope jumps by $G'(0^+)-G'(0^-)=-1$.`,
          S`Why must the argument of $\ln(\mu/m)$ remain dimensionless in the subtracted cutoff integral?`,
          S`Transcendental functions like $\ln$ are only defined on pure numbers; changing length units leaves the ratio $\mu/m$ invariant.`,
          S`How do you solve $Lu=s$ on $\mathbb R$ once the decaying Green function $G$ is known?`,
          S`Convolve the source with the Green function: $u(x)=\int_{-\infty}^\infty G(x-y)s(y)\,dy$.`
        )
      },

      'advanced-anisotropic-dielectrics': {
        hook: { html: S`<p>Point an electric field at $45^\circ$ between the optical axes of a birefringent crystal and the displacement vector $\mathbf D$ tilts away from $\mathbf E$. Why does a symmetric tensor rotate generic field directions while keeping its principal axes strictly aligned?</p>` },
        definition: { html: S`<p>In a homogeneous, linear, nondispersive anisotropic dielectric in SI units, $\mathbf D=\epsilon_0\boldsymbol\epsilon_r\mathbf E$, where $\mathbf E$ is in $\mathrm{V/m}$, $\mathbf D$ is in $\mathrm{C/m^2}$, and $\boldsymbol\epsilon_r$ is a dimensionless real symmetric positive-definite $3\times 3$ matrix. In an orthonormal eigenbasis (principal axes), $D_i=\epsilon_0\epsilon_i E_i$ with $\epsilon_i>0$, and the electric energy density is $u=\tfrac12\mathbf E\cdot\mathbf D=\tfrac12\epsilon_0\sum_i \epsilon_i E_i^2$ (in $\mathrm{J/m^3}$).</p>` },
        formalDefinitions: [
          {
            term: 'Principal-Axis Constitutive Tensor',
            symbol: S`$\mathbf D = \epsilon_0\boldsymbol\epsilon_r\mathbf E, \quad D_i = \epsilon_0\epsilon_i E_i$`,
            definition: S`In principal axes, $\boldsymbol\epsilon_r=\operatorname{diag}(\epsilon_1,\epsilon_2,\epsilon_3)$ with dimensionless eigenvalues $\epsilon_i>0$. A field stays parallel to $\mathbf D$ if and only if $\mathbf E$ is an eigenvector of $\boldsymbol\epsilon_r$.`
          },
          {
            term: 'Anisotropic Electrostatic Energy Density',
            symbol: S`$u = \dfrac12\mathbf E\cdot\mathbf D = \dfrac12\epsilon_0\,\mathbf E^T\boldsymbol\epsilon_r\mathbf E$`,
            definition: S`Stored electric energy per unit volume ($\mathrm{J/m^3}$) for a linear, real, symmetric, nondispersive medium. Positive definiteness of $\boldsymbol\epsilon_r$ guarantees $u>0$ for every $\mathbf E\neq\mathbf 0$.`
          }
        ],
        stuckGuide: { html: S`<p>Keep linear algebra explicit: (1) apply the matrix product component by component ($D_i=\epsilon_0\epsilon_i E_i$ in principal axes); (2) compare component ratios $D_y/D_x$ and $E_y/E_x$ to test collinearity; (3) scale energy quadratically: multiplying $\mathbf E$ by $k$ multiplies both $\mathbf E$ and $\mathbf D$ by $k$, so $u$ multiplies by $k^2$.</p>` },
        selfStudyGuide: guide(
          'Computing Displacement Vectors and Quadratic Energy',
          'Diagonalize into principal axes whenever possible and check positivity of energy.',
          S`<p>Transform $\mathbf E$ into $\mathbf D$ using a symmetric permittivity tensor, determine when $\mathbf D\parallel\mathbf E$, and evaluate stored energy density $u=\tfrac12\mathbf E\cdot\mathbf D$.</p>`,
          S`<ol><li>Verify you are working in principal axes (otherwise rotate $\mathbf E$ and $\boldsymbol\epsilon_r$ consistently with orthogonal matrix $Q$: $\boldsymbol\epsilon_r'=Q\boldsymbol\epsilon_r Q^T$).</li><li>Multiply each component $E_i$ by $\epsilon_i$ to get $D_i/\epsilon_0$.</li><li>Form $u=\tfrac12\epsilon_0\sum_i\epsilon_i E_i^2$ and check units $(\mathrm{F/m})(\mathrm{V/m})^2=\mathrm{J/m^3}$.</li><li>Compare directions by checking whether $\mathbf D\times\mathbf E=\mathbf 0$.</li></ol>`,
          S`<p>If all principal values coincide ($\epsilon_1=\epsilon_2=\epsilon_3=\epsilon_r$), the tensor reduces to $\epsilon_r\mathbf I$ and $\mathbf D$ is parallel to $\mathbf E$ for every direction. In an anisotropic medium, collinearity still holds along any eigenvector (principal axis).</p>`,
          S`<p>The simple formula $u=\tfrac12\mathbf E\cdot\mathbf D$ fails in lossy or frequency-dispersive media (where $\boldsymbol\epsilon_r(\omega)$ becomes complex and frequency-dependent), and fails when nonlinearity makes $\boldsymbol\epsilon_r$ depend on $|\mathbf E|$.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Symmetry, Real Eigenvalues, and Energy Conservation',
          'Symmetric positive-definite tensors explain both orthogonal principal axes and positive stored energy.',
          S`<p>By the spectral theorem, any real symmetric tensor $\boldsymbol\epsilon_r$ possesses an orthonormal basis of real eigenvectors with real eigenvalues. Requiring positive stored energy $u=\tfrac12\epsilon_0\mathbf E^T\boldsymbol\epsilon_r\mathbf E>0$ for all $\mathbf E\neq\mathbf 0$ forces every principal permittivity $\epsilon_i>0$. Along non-eigenvector directions, distinct eigenvalues stretch components unevenly and tilt $\mathbf D$ away from $\mathbf E$.</p>`,
          S`<ol><li>Given $\boldsymbol\epsilon_r=\operatorname{diag}(\epsilon_1,\epsilon_2)$ and $\mathbf E=(E_1,E_2)$, compute $\mathbf D/\epsilon_0=(\epsilon_1 E_1,\epsilon_2 E_2)$.</li><li>Check collinearity using the 2D determinant $E_1 D_2-E_2 D_1=\epsilon_0(\epsilon_2-\epsilon_1)E_1 E_2$, which vanishes only if $\epsilon_1=\epsilon_2$ or $\mathbf E$ lies on a principal axis.</li><li>Evaluate $u=\tfrac12\epsilon_0(\epsilon_1 E_1^2+\epsilon_2 E_2^2)$ and check $k$-scaling: $\mathbf E\to k\mathbf E$ sends $u\to k^2 u$.</li></ol>`,
          S`<p>Note that $\mathbf D\times\mathbf E\neq\mathbf 0$ produces an internal alignment tendency between the crystal axes and an applied field unless $\mathbf E$ aligns with a principal axis.</p>`
        ),
        cliffhanger: {
          question: 'Here permittivity stayed real and independent of frequency. What happens when bound charges have inertia and damping, turning susceptibility $\chi(\omega)$ into a complex function of driving frequency?',
          targetModuleId: 'landau-advanced-fields',
          targetTopicId: 'advanced-dispersion-lorentz',
          label: 'Open Dispersion and Damped Resonance'
        },
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`In principal axes, $\boldsymbol\epsilon_r=\operatorname{diag}(2,5,3)$ and $\mathbf E=(1,2,0)\,\mathrm{V/m}$ in a linear nondispersive dielectric. Enter $u/\epsilon_0$ in $(\mathrm{V/m})^2$.`,
            accept: [11],
            placeholder: 'Enter a number',
            hint: S`<p>Compute $\mathbf D/\epsilon_0=(2\cdot 1,5\cdot 2,3\cdot 0)$, then evaluate $\tfrac12\mathbf E\cdot(\mathbf D/\epsilon_0)$.</p>`,
            explanation: S`$\mathbf D/\epsilon_0=(2,10,0)$, so $u/\epsilon_0=\tfrac12(1\cdot 2+2\cdot 10+0)=11\,(\mathrm{V/m})^2$.`,
            solution: S`$u/\epsilon_0=\tfrac12(2\cdot 1^2+5\cdot 2^2+3\cdot 0^2)=\tfrac12(2+20)=11\,(\mathrm{V/m})^2$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`In a linear nondispersive crystal with principal values $\epsilon_1\neq\epsilon_2$, you want to find a nonzero field direction $\mathbf E$ for which $\mathbf D$ points parallel to $\mathbf E$.`,
          options: [
            S`Find the eigenvectors of $\boldsymbol\epsilon_r$ (the principal axes, or any combination within a degenerate eigenspace).`,
            S`Average the principal values $\bar\epsilon=(\epsilon_1+\epsilon_2)/2$ and choose any direction.`,
            S`Choose the vector perpendicular to the trace of $\boldsymbol\epsilon_r$.`,
            S`Set $\mathbf D=\mathbf 0$ and solve for $\mathbf E$.`
          ],
          correctIndex: 0,
          explanation: S`$\mathbf D=\lambda\epsilon_0\mathbf E$ is precisely the eigenvalue equation $\boldsymbol\epsilon_r\mathbf E=\lambda\mathbf E$, whose solutions are the eigenvectors (principal axes).`,
          wrongExplanations: {
            1: S`Replacing the tensor by its average eigenvalue erases the directional stretching of an anisotropic medium.`,
            2: S`The trace is a scalar, so being perpendicular to it is undefined.`,
            3: S`Positive definiteness makes $\boldsymbol\epsilon_r$ invertible, so $\mathbf D=\mathbf 0$ forces $\mathbf E=\mathbf 0$.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`In principal axes, $\boldsymbol\epsilon_r=\operatorname{diag}(1,4)$ and $\mathbf E=(2,1)\,\mathrm{V/m}$. Find $D_y/\epsilon_0$, energy density $u/\epsilon_0$, and the slope $D_y/D_x$.`,
          steps: [
            { given: S`Compute $D_x/\epsilon_0=1(2)=2\,\mathrm{V/m}$ while $E_y/E_x=1/2=0.5$.` },
            { prompt: S`Enter $D_y/\epsilon_0$ in $\mathrm{V/m}$:`, accept: [4], explanation: S`$D_y/\epsilon_0=4(1)=4\,\mathrm{V/m}$.`, wrongHint: S`Multiply $\epsilon_2=4$ by $E_y=1$.` },
            { prompt: S`Enter $u/\epsilon_0=\tfrac12\mathbf E\cdot(\mathbf D/\epsilon_0)$ in $(\mathrm{V/m})^2$:`, accept: [4], explanation: S`$\tfrac12(2\cdot 2+1\cdot 4)=\tfrac12(8)=4\,(\mathrm{V/m})^2$.`, wrongHint: S`Compute $\tfrac12(E_x\cdot 2+E_y\cdot 4)$.` },
            { prompt: S`Enter the displacement slope $D_y/D_x$:`, accept: [2], explanation: S`$D_y/D_x=4/2=2$, four times steeper than $E_y/E_x=0.5$.`, wrongHint: S`Divide $D_y/\epsilon_0=4$ by $D_x/\epsilon_0=2$.` }
          ],
          completionMessage: S`Anisotropy rotates the slope from $0.5$ to $2$ while yielding positive energy density $4\epsilon_0\,(\mathrm{V/m})^2$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to compute stored electric energy density $u$ for an anisotropic linear dielectric given $\boldsymbol\epsilon_r$ and $\mathbf E$ in a general Cartesian frame.`,
          [
            S`Confirm the medium is linear, real, symmetric, positive definite, and nondispersive so $u=\tfrac12\mathbf E\cdot\mathbf D$ applies.`,
            S`Verify that $\mathbf E$ and $\boldsymbol\epsilon_r$ are expressed in the same orthonormal coordinate basis.`,
            S`Compute the matrix-vector product $\mathbf D=\epsilon_0\boldsymbol\epsilon_r\mathbf E$.`,
            S`Form the dot product $u=\tfrac12\mathbf E\cdot\mathbf D$ and check that $u>0$ in units of $\mathrm{J/m^3}$.`
          ],
          S`Check model assumptions and common basis, apply the tensor to form $\mathbf D$, then evaluate the quadratic form.`
        ),
        flashCards: cards3(
          S`When is $\mathbf D$ strictly parallel to $\mathbf E$ in an anisotropic dielectric with $\mathbf D=\epsilon_0\boldsymbol\epsilon_r\mathbf E$?`,
          S`Exactly when $\mathbf E$ is an eigenvector of $\boldsymbol\epsilon_r$ (aligned with a principal axis or inside a degenerate eigenspace).`,
          S`Why must $\boldsymbol\epsilon_r$ be positive definite for a passive linear nondispersive dielectric?`,
          S`Positive definiteness guarantees $u=\tfrac12\epsilon_0\mathbf E^T\boldsymbol\epsilon_r\mathbf E>0$ for every nonzero field $\mathbf E$.`,
          S`How does stored energy density $u=\tfrac12\mathbf E\cdot\mathbf D$ change if $\mathbf E$ is multiplied by factor $k$ inside the linear regime?`,
          S`Both $\mathbf E$ and $\mathbf D$ scale by $k$, so $u$ scales by $k^2$.`
        )
      },

      'advanced-dispersion-lorentz': {
        hook: { html: S`<p>Drive a bound electron oscillator with $\mathbf E(t)=\operatorname{Re}(\mathbf E_0 e^{-i\omega t})$ right at its natural frequency $\omega=\omega_0$. The real part of the susceptibility drops to zero while the imaginary part peaks sharply. Why does that imaginary spike govern absorbed power, and why does its sign flip if someone swaps $e^{-i\omega t}$ for $e^{+i\omega t}$?</p>` },
        definition: { html: S`<p>Under the peak-phasor convention $\mathbf E(t)=\operatorname{Re}(\mathbf E_0 e^{-i\omega t})$ with angular frequencies $\omega,\omega_0,\omega_p$ in $\mathrm{rad/s}$ and damping rate $\gamma>0$ in $\mathrm{s^{-1}}$, the single-resonance damped Lorentz oscillator gives dimensionless susceptibility $\chi(\omega)=\omega_p^2/(\omega_0^2-\omega^2-i\gamma\omega)$ and $\epsilon_r(\omega)=1+\chi(\omega)$. Cycle-averaged absorbed electric power density is $\overline p=\tfrac12\omega\epsilon_0\operatorname{Im}\chi(\omega)\,|\mathbf E_0|^2$ (in $\mathrm{W/m^3}$).</p>` },
        formalDefinitions: [
          {
            term: 'Real and Imaginary Parts of Lorentz Susceptibility',
            symbol: S`$\chi(\omega) = \dfrac{\omega_p^2[(\omega_0^2-\omega^2)+i\gamma\omega]}{(\omega_0^2-\omega^2)^2+\gamma^2\omega^2}$`,
            definition: S`Valid for the $e^{-i\omega t}$ phasor convention in a linear, isotropic, causal single-resonance model. For $\omega>0$, $\operatorname{Im}\chi(\omega)>0$ represents passive absorption.`
          },
          {
            term: 'Cycle-Averaged Absorption Rate',
            symbol: S`$\overline p = \dfrac12\omega\epsilon_0\operatorname{Im}\chi(\omega)\,|\mathbf E_0|^2$`,
            definition: S`In SI units ($\mathrm{W/m^3}$), uses the peak-field phasor amplitude $|\mathbf E_0|$ (the factor $\tfrac12$ disappears if rms field is used). Nonnegative for passive media under $e^{-i\omega t}$.`
          }
        ],
        stuckGuide: { html: S`<p>Check three traps: (1) state the phasor convention ($e^{-i\omega t}$ vs $e^{+i\omega t}$) before judging the sign of $\operatorname{Im}\chi$; (2) rationalize complex denominators by multiplying top and bottom by $(a+ib)$ so $i$ leaves the denominator; (3) add $1$ to $\chi$ whenever asked for relative permittivity $\epsilon_r=1+\chi$.</p>` },
        selfStudyGuide: guide(
          'Separating Dispersion from Absorption in Complex Response',
          'Keep phasor convention, units, and limiting frequencies explicit.',
          S`<p>Compute complex susceptibility $\chi(\omega)$ and permittivity $\epsilon_r(\omega)$, separate in-phase and quadrature parts, and evaluate static, resonant, and high-frequency limits.</p>`,
          S`<ol><li>Confirm $\mathbf E(t)=\operatorname{Re}(\mathbf E_0 e^{-i\omega t})$ and check consistent units ($\mathrm{rad/s}$ and $\mathrm{s^{-1}}$).</li><li>Write the denominator as $a-ib$ with $a=\omega_0^2-\omega^2$ and $b=\gamma\omega$.</li><li>Multiply numerator and denominator by $a+ib$ to isolate $\operatorname{Re}\chi$ and $\operatorname{Im}\chi$.</li><li>Add $1$ for $\epsilon_r=1+\chi$ and confirm $\operatorname{Im}\chi>0$ for $\omega>0$ when passive.</li></ol>`,
          S`<p>Static limit ($\omega=0$): $\chi(0)=\omega_p^2/\omega_0^2$ is purely real and $\epsilon_r(0)=1+\omega_p^2/\omega_0^2$. Resonant limit ($\omega=\omega_0$): $a=0$ gives purely imaginary $\chi(\omega_0)=i\omega_p^2/(\gamma\omega_0)$ and $\operatorname{Re}\epsilon_r(\omega_0)=1$.</p>`,
          S`<p>Setting $\gamma=0$ at $\omega=\omega_0$ causes the steady-state denominator to vanish, so no finite steady-state response exists. Real materials also deviate when multiple resonances, nonlinearities, or spatial dispersion appear.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Why Phasor Convention Fixes the Sign of Absorption',
          'Physical power dissipation stays positive while its complex label changes with convention.',
          S`<p>Polarization obeys $\ddot{\mathbf P}+\gamma\dot{\mathbf P}+\omega_0^2\mathbf P=\epsilon_0\omega_p^2\mathbf E$. With $e^{-i\omega t}$, each time derivative multiplies by $-i\omega$, giving $(-\omega^2-i\gamma\omega+\omega_0^2)\mathbf P_0=\epsilon_0\omega_p^2\mathbf E_0$. The $-\omega^2$ tracks inertia, $\omega_0^2$ tracks restoring stiffness, and $-i\gamma\omega$ tracks velocity damping that extracts energy from the field.</p>`,
          S`<ol><li>Substitute $\mathbf E(t)=\operatorname{Re}(\mathbf E_0 e^{-i\omega t})$ and $\mathbf P(t)=\operatorname{Re}(\epsilon_0\chi\mathbf E_0 e^{-i\omega t})$ into the instantaneous power density $\mathbf E\cdot\partial_t\mathbf P$.</li><li>Time-average over one cycle $T=2\pi/\omega$: the $\operatorname{Re}\chi$ term averages to zero (purely reactive), leaving $\overline p=\tfrac12\omega\epsilon_0\operatorname{Im}\chi\,|\mathbf E_0|^2$.</li><li>Confirm that switching to $e^{+i\omega t}$ conjugates $\chi$ and reverses the sign of $-i\omega$ together, keeping $\overline p>0$.</li></ol>`,
          S`<p>At $\omega\gg\omega_0,\gamma$, $\chi(\omega)\simeq -\omega_p^2/\omega^2$ approaches the collisionless plasma limit where $\epsilon_r<1$.</p>`
        ),
        cliffhanger: {
          question: 'Material response depends on frequency scale. In quantum field theory, a coupling constant itself varies with reference scale mu via a differential equation. How do you solve that running and recognize where the truncated model breaks down?',
          targetModuleId: 'landau-advanced-fields',
          targetTopicId: 'advanced-running-couplings',
          label: 'Open Running Couplings'
        },
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`For the Lorentz model $\chi(\omega)=\omega_p^2/(\omega_0^2-\omega^2-i\gamma\omega)$ with $\omega_0=4\,\mathrm{rad/s}$, $\omega_p=6\,\mathrm{rad/s}$, and $\gamma=2\,\mathrm{s^{-1}}$, enter the static susceptibility $\chi(0)$ as a decimal or fraction.`,
            accept: [2.25, '9/4'],
            tolerance: 0.001,
            placeholder: 'Enter a number or fraction',
            hint: S`<p>Set $\omega=0$ in $\chi(\omega)$ to get $\omega_p^2/\omega_0^2$.</p>`,
            explanation: S`$\chi(0)=6^2/4^2=36/16=9/4=2.25$.`,
            solution: S`At $\omega=0$, the frequency and damping terms vanish, leaving $\chi(0)=\omega_p^2/\omega_0^2=36/16=2.25$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are given a passive damped Lorentz susceptibility computed under $e^{-i\omega t}$ and asked to compute the cycle-averaged absorbed power density from the peak field amplitude $|\mathbf E_0|$.`,
          options: [
            S`Isolate $\operatorname{Im}\chi(\omega)$ by rationalizing the denominator and compute $\overline p=\tfrac12\omega\epsilon_0\operatorname{Im}\chi\,|\mathbf E_0|^2$.`,
            S`Use $\operatorname{Re}\chi(\omega)$ because real parts always represent physical energy loss.`,
            S`Compute $u=\tfrac12\epsilon_0(1+\chi)|\mathbf E_0|^2$ directly as power density.`,
            S`Evaluate $\operatorname{Im}\chi(0)$ because static response determines high-frequency loss.`
          ],
          correctIndex: 0,
          explanation: S`The quadrature component $\operatorname{Im}\chi$ is in phase with $\partial_t\mathbf E$ and produces nonzero cycle-averaged power dissipation $\overline p=\tfrac12\omega\epsilon_0\operatorname{Im}\chi\,|\mathbf E_0|^2$.`,
          wrongExplanations: {
            1: S`The in-phase polarization $\operatorname{Re}\chi$ oscillates $90^\circ$ out of phase with $\partial_t\mathbf E$ and contributes zero net cycle-averaged power.`,
            2: S`$\tfrac12\epsilon_0\epsilon_r|\mathbf E_0|^2$ has units of energy density ($\mathrm{J/m^3}$) rather than power density ($\mathrm{W/m^3}$) and fails for complex dispersive media.`,
            3: S`At $\omega=0$, $\chi(0)$ is purely real and $\omega\operatorname{Im}\chi(0)=0$.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`For $\omega_0=5\,\mathrm{rad/s}$, $\omega_p=5\,\mathrm{rad/s}$, $\gamma=2\,\mathrm{s^{-1}}$, evaluate $\operatorname{Im}\chi(\omega)$ and $\operatorname{Re}\epsilon_r(\omega)$ at exact resonance $\omega=5\,\mathrm{rad/s}$ under $e^{-i\omega t}$.`,
          steps: [
            { given: S`At $\omega=\omega_0=5$, $\omega_0^2-\omega^2=0$, leaving denominator $-i\gamma\omega=-10i$.` },
            { given: S`Divide numerator by denominator: $\chi(5)=25/(-10i)=25i/10=2.5i$.` },
            { prompt: S`Enter $\operatorname{Im}\chi(5)$ as a decimal or fraction:`, accept: [2.5, '5/2'], tolerance: 0.001, explanation: S`Since $1/(-i)=i$, $\chi(5)=2.5i$ has imaginary part $+2.5$.`, wrongHint: S`Multiply top and bottom of $25/(-10i)$ by $i$.` },
            { prompt: S`Enter $\operatorname{Re}\epsilon_r(5)$:`, accept: [1], explanation: S`$\epsilon_r(5)=1+2.5i$, so its real part equals $1$.`, wrongHint: S`Add the vacuum value $1$ to $\operatorname{Re}\chi(5)=0$.` }
          ],
          completionMessage: S`At resonance $\chi(5)=2.5i$ is purely imaginary and $\operatorname{Re}\epsilon_r(5)=1$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to derive the Lorentz susceptibility $\chi(\omega)$ from the driven damped oscillator equation.`,
          [
            S`Fix the peak-phasor convention $\mathbf E(t)=\operatorname{Re}(\mathbf E_0 e^{-i\omega t})$ and $\mathbf P(t)=\operatorname{Re}(\mathbf P_0 e^{-i\omega t})$.`,
            S`Replace each time derivative $\partial_t$ by $-i\omega$ inside $\ddot{\mathbf P}+\gamma\dot{\mathbf P}+\omega_0^2\mathbf P=\epsilon_0\omega_p^2\mathbf E$.`,
            S`Factor out $\mathbf P_0$ to obtain $\mathbf P_0/(\epsilon_0\mathbf E_0)=\omega_p^2/(\omega_0^2-\omega^2-i\gamma\omega)$.`,
            S`Multiply numerator and denominator by $(\omega_0^2-\omega^2)+i\gamma\omega$ to separate real and imaginary parts.`
          ],
          S`Fix phasor convention first, turn derivatives into powers of $-i\omega$, solve for $\chi$, and rationalize.`
        ),
        flashCards: cards3(
          S`Give $\chi(\omega)$ and $\epsilon_r(\omega)$ for the damped Lorentz model under $e^{-i\omega t}$.`,
          S`$\chi(\omega)=\omega_p^2/(\omega_0^2-\omega^2-i\gamma\omega)$ and $\epsilon_r(\omega)=1+\chi(\omega)$, with $\gamma>0$ in $\mathrm{s^{-1}}$ and frequencies in $\mathrm{rad/s}$.`,
          S`Why does changing the phasor convention from $e^{-i\omega t}$ to $e^{+i\omega t}$ flip the sign of $\operatorname{Im}\chi(\omega)$ without changing absorption?`,
          S`The two conventions are complex conjugates of each other; flipping the sign of $i$ in $\partial_t\to\pm i\omega$ keeps the physical absorbed power $\overline p$ strictly positive.`,
          S`How do you compute the static relative permittivity $\epsilon_r(0)$ quickly?`,
          S`Set $\omega=0$ in $\chi(\omega)$ to get $\omega_p^2/\omega_0^2$, then add $1$ for the vacuum term.`
        )
      },

      'advanced-running-couplings': {
        hook: { html: S`<p>In the toy equation $\mu\,dg/d\mu=bg^2$ with $b>0$ and $g(\mu_0)=1/10$, pushing the scale $\mu$ up to $e^{10}\mu_0$ drives the algebraic denominator straight to zero. Does that formal pole reveal a physical infinity in real nature, or does it expose the exact scale where the truncated equation loses validity?</p>` },
        definition: { html: S`<p>Consider the deliberately simplified dimensionless running-coupling model $g(\mu)$ for scale $\mu>0$ and reference scale $\mu_0>0$ (same units), governed by $\mu\,dg/d\mu=dg/d(\ln\mu)=bg^2$ with constant $b>0$ and initial condition $g(\mu_0)=g_0\neq 0$. Separating variables yields $1/g(\mu)=1/g_0-b\ln(\mu/\mu_0)$, hence $g(\mu)=g_0/[1-bg_0\ln(\mu/\mu_0)]$. The trivial solution $g\equiv 0$ solves the ODE separately.</p>` },
        formalDefinitions: [
          {
            term: 'Toy Beta-Function Solution',
            symbol: S`$g(\mu) = \dfrac{g_0}{1 - b g_0 \ln(\mu/\mu_0)} \quad (g_0\neq 0)$`,
            definition: S`Solves $\mu\,dg/d\mu=bg^2$ with dimensionless argument $\mu/\mu_0>0$ and $g(\mu_0)=g_0$. Increasing $\mu$ raises $g(\mu)$ while $1-bg_0\ln(\mu/\mu_0)>0$ (assuming $b>0, g_0>0$).`
          },
          {
            term: 'Formal Pole Scale (Breakdown Indicator)',
            symbol: S`$\mu_{\mathrm{pole}} = \mu_0 \exp\!\left(\dfrac{1}{b g_0}\right)$`,
            definition: S`Scale where the denominator of the truncated toy solution vanishes. Because $g(\mu)$ stops being small well before $\mu_{\mathrm{pole}}$, the pole marks the breakdown of the weak-coupling truncation rather than a physical divergence.`
          }
        ],
        stuckGuide: { html: S`<p>Keep three checks active: (1) form the dimensionless ratio $\mu/\mu_0$ before taking $\ln$; (2) track the sign of $\ln(\mu/\mu_0)$ (positive when $\mu>\mu_0$, negative when $\mu<\mu_0$); (3) remember dividing by $g^2$ excluded $g\equiv 0$, and never extrapolate the truncated formula near its pole.</p>` },
        selfStudyGuide: guide(
          'Solving Scale Evolution and Bounding Approximation Range',
          S`Treat running as an ODE in $t=\ln(\mu/\mu_0)$ with explicit reference condition.`,
          S`<p>Evolve a dimensionless coupling $g(\mu)$ from a reference scale $\mu_0$ to a new scale $\mu$, locate the formal pole, and state the regime where the perturbative truncation remains credible.</p>`,
          S`<ol><li>Set $t=\ln(\mu/\mu_0)$ (dimensionless) so the ODE becomes $dg/dt=bg^2$.</li><li>Separate variables for $g\neq 0$: $\int_{g_0}^g dg'/g'^2=\int_0^t b\,dt'$, giving $1/g_0-1/g=bt$.</li><li>Solve for $g(\mu)=g_0/(1-bg_0 t)$ and check the sign of $g(\mu)-g_0$.</li><li>Inspect the denominator $1-bg_0 t$: require $bg_0 t\ll 1$ (or $|g|\ll 1$) for perturbative reliability.</li></ol>`,
          S`<p>Moving down in scale ($\mu=\mu_0/e$, $t=-1$) with $b>0, g_0>0$ enlarges the denominator and shrinks $g(\mu)$ smoothly toward $0$ as $\mu\to 0^+$. Moving up pushes $g$ upward toward the formal pole at $t=1/(bg_0)$.</p>`,
          S`<p>The truncated formula fails once $g(\mu)$ grows of order $1$ (higher-order terms become comparable to $bg^2$), fails across particle-mass thresholds where $b$ changes, and represents a toy ODE rather than an exact full-theory beta function.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Reference Conventions Versus Physical Observables',
          S`Changing $\mu_0$ shifts the parametrization $g_0$ while preserving the curve $g(\mu)$.`,
          S`<p>Notice the invariance of the combination $1/g(\mu)+b\ln\mu$: replacing the reference pair $(\mu_0, g_0)$ by $(\mu_1, g(\mu_1))$ produces the exact same function $g(\mu)$. A renormalization condition chooses one convenient point along this trajectory without changing physical predictions computed consistently to the same perturbative order.</p>`,
          S`<ol><li>Evaluate $1/g(\mu_1)=1/g_0-b\ln(\mu_1/\mu_0)$ for a new reference scale $\mu_1$.</li><li>Plug $(\mu_1, g(\mu_1))$ back into the solution formula and verify $\ln(\mu/\mu_1)+\ln(\mu_1/\mu_0)=\ln(\mu/\mu_0)$ recovers the original $g(\mu)$.</li><li>Locate the pole $1-bg_0\ln(\mu/\mu_0)=0$ and flag that the small-$g$ hypothesis fails well before that scale.</li></ol>`,
          S`<p>Check direction: with $b>0$ and $g_0>0$, $\frac{dg}{d\ln\mu}=bg^2>0$, so $g$ increases strictly with $\mu$ on the positive-denominator branch.</p>`
        ),
        cliffhanger: {
          question: 'Classical and quantum fields live on a fixed flat Minkowski stage. What happens when Einstein equivalence principle forces the spacetime metric itself to curve in response to energy and momentum?',
          targetModuleId: 'landau-gravity',
          targetTopicId: 'gravity-equivalence',
          label: 'Open Gravity and Equivalence Principle'
        },
        freeResponse: [
          {
            difficulty: 'medium',
            question: S`For $\mu\,dg/d\mu=bg^2$ with $b=2$ and $g(\mu_0)=1/8$, enter the toy-model value $g(e\mu_0)$ as a fraction or decimal.`,
            accept: ['1/6', 0.1667],
            tolerance: 0.005,
            placeholder: 'Enter a fraction or decimal',
            hint: S`<p>Compute $\ln(e\mu_0/\mu_0)=1$, then evaluate $g_0/[1-bg_0(1)]$.</p>`,
            explanation: S`$g(e\mu_0)=(1/8)/[1-2(1/8)]=(1/8)/(3/4)=1/6\approx 0.1667$.`,
            solution: S`$1/g(e\mu_0)=1/g_0-b\ln(e)=8-2=6$, so $g(e\mu_0)=1/6$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are given $\mu\,dg/d\mu=bg^2$ with $b>0$ and $g(\mu_0)=g_0>0$, and asked to evolve $g$ upward to $\mu=e^2\mu_0$ while checking whether the approximation remains credible.`,
          options: [
            S`Substitute $t=\ln(\mu/\mu_0)=2$ into $g=g_0/(1-bg_0 t)$ and check that $g$ stays small and far from the denominator zero.`,
            S`Use a linear step $g(\mu_0+e^2)\approx g_0+be^2 g_0^2$ because $\mu$ enters linearly.`,
            S`Declare $g(\mu)=g_0$ constant because $g$ is dimensionless.`,
            S`Claim the formal pole proves the underlying physical theory is inconsistent.`
          ],
          correctIndex: 0,
          explanation: S`Separating variables in the logarithmic variable $t=\ln(\mu/\mu_0)$ gives the exact toy solution and lets you check proximity to the pole $bg_0 t=1$.`,
          wrongExplanations: {
            1: S`$\mu\,dg/d\mu=\frac{dg}{d\ln\mu}$ evolves linearly in $\ln\mu$, so adding $e^2$ to $\mu$ mixes scales and units.`,
            2: S`A dimensionless quantity can still depend on the dimensionless scale ratio $\mu/\mu_0$.`,
            3: S`The pole occurs in a regime where $g$ is large and the truncated small-coupling equation has stopped applying.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`For $\mu\,dg/d\mu=bg^2$ with $b=1$ and $g_0=g(\mu_0)=1/5$, find $g(e^2\mu_0)$ and the exponent $n$ at which the formal pole sits ($\mu_{\mathrm{pole}}=e^n\mu_0$).`,
          steps: [
            { given: S`Use $1/g(\mu)=1/g_0-b\ln(\mu/\mu_0)$ with $1/g_0=5$ and $b=1$.` },
            { given: S`At $\mu=e^2\mu_0$, $\ln(\mu/\mu_0)=2$, giving $1/g(e^2\mu_0)=5-2=3$.` },
            { prompt: S`Enter $g(e^2\mu_0)$ as a fraction or decimal:`, accept: ['1/3', 0.3333], tolerance: 0.005, explanation: S`Taking the reciprocal of $3$ yields $1/3\approx 0.3333$.`, wrongHint: S`Invert $1/g=3$.` },
            { prompt: S`Solve $1-(1/5)n=0$ for the formal pole exponent $n$:`, accept: [5], explanation: S`$n=1/(bg_0)=5$, so the formal pole sits at $\mu=e^5\mu_0$.`, wrongHint: S`Find where $5-n=0$.` }
          ],
          completionMessage: S`At $\mu=e^2\mu_0$ the toy coupling rises to $1/3$, already approaching the formal pole exponent $n=5$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to solve $\mu\,dg/d\mu=bg^2$ with initial condition $g(\mu_0)=g_0\neq 0$.`,
          [
            S`Note that $g\equiv 0$ is a separate constant solution, then restrict to $g\neq 0$ before dividing by $g^2$.`,
            S`Rewrite $\mu\,dg/d\mu$ as $dg/d(\ln\mu)$ and separate variables: $g^{-2}\,dg=b\,d(\ln\mu)$.`,
            S`Integrate from $(\mu_0,g_0)$ to $(\mu,g)$ to obtain $1/g_0-1/g(\mu)=b\ln(\mu/\mu_0)$.`,
            S`Solve for $g(\mu)=g_0/[1-bg_0\ln(\mu/\mu_0)]$ and restrict to the domain where the denominator stays nonzero and $g$ remains small.`
          ],
          S`Separate the trivial solution, switch to $\ln\mu$, integrate with definite limits, and state the valid domain.`
        ),
        flashCards: cards3(
          S`Write the solution to $\mu\,dg/d\mu=bg^2$ with $g(\mu_0)=g_0\neq 0$.`,
          S`$g(\mu)=g_0/[1-bg_0\ln(\mu/\mu_0)]$, keeping the logarithm argument $\mu/\mu_0$ strictly positive and dimensionless.`,
          S`Why was the constant solution $g\equiv 0$ missing from the separated-variable derivation?`,
          S`Separating variables requires dividing both sides by $g^2$, which is invalid when $g=0$.`,
          S`How do you interpret a formal pole at $\mu=\mu_0 e^{1/(bg_0)}$ in a truncated perturbative model?`,
          S`As the coupling grows large, omitted higher-order terms dominate, so the pole marks breakdown of the truncation rather than a proven physical divergence.`
        )
      }
    },

    'landau-gravity': {
      'gravity-equivalence': {
        hook: { html: S`<p>Drop a coin and a hammer inside a windowless elevator falling freely toward Earth and both float beside your hand, obeying straight-line special-relativistic motion locally. Now widen the elevator to cover half a planet: the coin and hammer drift slowly toward each other. What physical effect refuses to vanish when the frame grows?</p>` },
        definition: { html: S`<p>The Einstein equivalence principle states that in a sufficiently small freely falling laboratory (where spacetime curvature across size $L$ and duration $T$ is negligible), nongravitational physical laws reduce locally to those of special relativity in flat spacetime. A uniformly accelerating laboratory with proper acceleration $\mathbf a_{\mathrm{lab}}$ in flat spacetime locally mimics a uniform gravitational field $\mathbf g=-\mathbf a_{\mathrm{lab}}$ for nonrelativistic speeds ($v\ll c$).</p>` },
        formalDefinitions: [
          {
            term: 'Local Free-Fall Acceleration',
            symbol: S`$\mathbf a_{\mathrm{rel}} = \mathbf a_{\mathrm{body}} - \mathbf a_{\mathrm{lab}} \simeq -\mathbf a_{\mathrm{lab}}$`,
            definition: S`In a small nonrelativistic frame accelerating upward at $\mathbf a_{\mathrm{lab}}$, an unobstructed free test body ($\mathbf a_{\mathrm{body}}\simeq\mathbf 0$) exhibits constant relative acceleration $-\mathbf a_{\mathrm{lab}}$ and displacement $\Delta y=-\tfrac12 a_{\mathrm{lab}}t^2$ (SI units $\mathrm{m}$).`
          },
          {
            term: 'Tidal Curvature Limitation',
            symbol: S`$\Delta a_r \simeq \dfrac{2GM}{r^3}\,\Delta r \quad (\Delta r \ll r)$`,
            definition: S`Leading radial relative acceleration between two nearby freely falling bodies separated vertically by $\Delta r$ near a spherical mass $M$ (SI units $\mathrm{m/s^2}$). Cannot be eliminated by any single coordinate transformation or uniform frame acceleration.`
          }
        ],
        stuckGuide: { html: S`<p>Keep three distinctions straight: (1) distance is nonnegative while signed displacement tracks the chosen positive axis; (2) uniform acceleration removes a uniform field locally, never the spatial gradient (tidal effect); (3) use $\tfrac12 a t^2$ only when $v\ll c$ and displacements stay small compared to the source radius $r$.</p>` },
        selfStudyGuide: guide(
          'Separating Local Equivalence from Genuine Tidal Gravity',
          'Check frame size and duration before replacing gravity by uniform acceleration.',
          S`<p>Analyze free-body kinematics inside a small accelerating laboratory and decide when a single local inertial frame stops approximating a real gravitational field.</p>`,
          S`<ol><li>Specify the external frame and the sign convention (e.g., upward positive).</li><li>Subtract the laboratory acceleration from the free body's acceleration: $\mathbf a_{\mathrm{rel}}=-\mathbf a_{\mathrm{lab}}$.</li><li>Apply $\Delta y=\tfrac12 a_{\mathrm{rel}}t^2$ for initially stationary free objects under $v\ll c$ and small displacement.</li><li>Estimate tidal drift $\Delta a\sim(GM/r^3)L$ to verify whether the local approximation holds over box size $L$.</li></ol>`,
          S`<p>Shrinking laboratory size $L\to 0$ drives tidal relative accelerations to zero linearly in $L$, restoring flat local physics. Expanding $L$ to planetary scale lets converging verticals betray nonzero curvature.</p>`,
          S`<p>Uniform-acceleration equivalence fails across extended regions with detectable tidal gradients, fails over long durations where velocity reaches relativistic speeds ($v\sim c$), and fails to predict how self-gravitating bodies interact.</p>`
        ),
        universityWalkthrough: walkthrough(
          'From Equal Free Fall to Geometric Gravity',
          'Universal ratio of gravitational to inertial mass allows canceling gravity locally at one event.',
          S`<p>In Newtonian mechanics, $m_I\mathbf a=m_G\mathbf g$ makes $\mathbf a=\mathbf g$ independent of composition whenever $m_G/m_I$ is universal. Changing to a frame accelerating at $\mathbf a_{\mathrm{lab}}=\mathbf g$ removes the gravitational term at the chosen point, leaving only spatial variations (tidal differences) proportional to derivatives of $\mathbf g$. General relativity encodes those irreducible differences as spacetime curvature.</p>`,
          S`<ol><li>Assign upward $+y$ to a rocket accelerating at $a_{\mathrm{lab}}=4\,\mathrm{m/s^2}$ in flat empty space.</li><li>Set a released test mass to inertial motion ($\mathbf a_{\mathrm{body}}=\mathbf 0$), yielding relative acceleration $-4\,\mathrm{m/s^2}$ in the rocket.</li><li>Compute $\Delta y=-2t^2$ and compare with the tidal scale $(2GM/r^3)\Delta r$ to state the validity range.</li></ol>`,
          S`<p>Two horizontally separated free drops near Earth also drift slightly inward because both fall toward Earth's center; neither uniform acceleration nor relabeling coordinates can make both parallel forever.</p>`
        ),
        cliffhanger: {
          question: 'Free fall wipes out uniform gravity only inside one tiny region. How does a spacetime metric g_mu_nu measure invariant intervals and proper time once coordinates can bend across curved regions?',
          targetModuleId: 'landau-gravity',
          targetTopicId: 'gravity-metric',
          label: 'Open Metrics and Proper Time'
        },
        exercises: [
          {
            difficulty: 'easy',
            question: S`Why does Einstein's equivalence principle hold only locally in a generic gravitational field?`,
            options: [
              S`Tidal variations produce relative acceleration between nearby freely falling bodies over finite regions.`,
              S`Inertial mass depends on electric charge in every laboratory.`,
              S`Special relativity applies only to objects with zero mass.`,
              S`A single constant acceleration reverses the direction of time.`
            ],
            correctIndex: 0,
            hint: S`<p>Consider two freely falling bodies separated vertically or horizontally near a spherical planet.</p>`,
            correctExplanation: S`Spatial variation of gravity creates tidal relative accelerations that no single uniformly accelerating frame can remove over an extended region.`,
            wrongExplanations: {
              1: S`Equivalence relies on the universality of free fall across compositions; electric charge plays no role in gravitational-to-inertial mass ratio.`,
              2: S`Special relativity governs massive and massless bodies alike in flat spacetime.`,
              3: S`Uniform acceleration alters coordinate description without reversing time orientation.`
            }
          },
          {
            difficulty: 'easy',
            question: S`Inside a small rocket accelerating upward at magnitude $g$ in flat empty spacetime, how does a free ball released from rest move relative to the rocket in the nonrelativistic local limit?`,
            options: [
              S`It accelerates upward at magnitude $g$.`,
              S`It remains stationary relative to the rocket.`,
              S`It accelerates downward at magnitude $g$.`,
              S`It moves sideways at constant speed $g$.`
            ],
            correctIndex: 2,
            hint: S`<p>Compute $\mathbf a_{\mathrm{rel}}=\mathbf a_{\mathrm{ball}}-\mathbf a_{\mathrm{rocket}}$ taking upward as positive.</p>`,
            correctExplanation: S`The released ball moves inertially ($\mathbf a_{\mathrm{ball}}=\mathbf 0$), so $\mathbf a_{\mathrm{rel}}=-\mathbf a_{\mathrm{rocket}}$ points downward with magnitude $g$.`,
            wrongExplanations: {
              0: S`The rocket floor accelerates upward; the ball appears to fall downward inside the rocket.`,
              1: S`Staying stationary relative to the rocket would require the ball to accelerate upward at $g$, which needs a force.`,
              3: S`There is no horizontal acceleration, and $g$ has acceleration units rather than speed units.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`A small laboratory accelerates upward at $4\,\mathrm{m/s^2}$ in flat empty spacetime. In the nonrelativistic local approximation, enter the downward distance in meters moved relative to the laboratory by an initially stationary free test mass after $5\,\mathrm s$.`,
            accept: [50],
            placeholder: 'Enter meters',
            hint: S`<p>Use $d=\tfrac12 a t^2$ with $a=4\,\mathrm{m/s^2}$ and $t=5\,\mathrm s$.</p>`,
            explanation: S`$d=\tfrac12(4)(5^2)=2(25)=50\,\mathrm m$.`,
            solution: S`Relative to the lab, the free mass has downward acceleration $4\,\mathrm{m/s^2}$. Starting from rest, $d=\tfrac12(4)(25)=50\,\mathrm m$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`Two astronauts release free test spheres $2000\,\mathrm{km}$ apart above a planet and observe them drifting closer together over ten minutes. You need to explain why no single accelerating frame eliminates this drift.`,
          options: [
            S`Compute the tidal acceleration gradient across the separation, since genuine curvature cannot be transformed away globally.`,
            S`Adjust the rocket's constant upward acceleration until both spheres stay fixed.`,
            S`Switch to SI units instead of natural units to cancel the drift.`,
            S`Invoke the nonrelativistic formula $d=\tfrac12 gt^2$ at one point and apply it everywhere.`
          ],
          correctIndex: 0,
          explanation: S`Across $2000\,\mathrm{km}$, gravity changes direction and magnitude, producing tidal relative acceleration that signals intrinsic spacetime curvature.`,
          wrongExplanations: {
            1: S`A single uniform frame acceleration removes gravity at one point while leaving differential tidal acceleration across extended separation.`,
            2: S`Unit conversions never change physical relative motion.`,
            3: S`Applying a constant local $g$ across planetary distances ignores the variation that creates the drift.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`Near a spherical planet where $GM/r^2=10\,\mathrm{m/s^2}$ and $r=1000\,\mathrm m$ (toy scale), two free masses sit $\Delta r=2\,\mathrm m$ apart vertically. Estimate their radial tidal acceleration $\Delta a_r\simeq(2GM/r^3)\Delta r$.`,
          steps: [
            { given: S`Factor the tidal formula as $\Delta a_r\simeq 2\,(GM/r^2)\,(\Delta r/r)$.` },
            { prompt: S`Enter the dimensionless ratio $\Delta r/r$ as a decimal or fraction:`, accept: [0.002, '1/500'], tolerance: 0.0001, explanation: S`$2/1000=0.002$.`, wrongHint: S`Divide $\Delta r=2\,\mathrm m$ by $r=1000\,\mathrm m$.` },
            { prompt: S`Enter the radial tidal acceleration $\Delta a_r$ in $\mathrm{m/s^2}$:`, accept: [0.04, '1/25'], tolerance: 0.001, explanation: S`$2(10)(0.002)=0.04\,\mathrm{m/s^2}$.`, wrongHint: S`Multiply $2\times 10\times 0.002$.` }
          ],
          completionMessage: S`Even at $\Delta r/r=0.002$, the $0.04\,\mathrm{m/s^2}$ relative acceleration quantifies the limit of a single local inertial frame.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to model a free test mass released inside a small rocket accelerating upward at constant $a_{\mathrm{lab}}$ in flat spacetime.`,
          [
            S`Check that displacements stay small and speeds stay well below $c$ so nonrelativistic kinematics holds.`,
            S`Note that the free mass experiences zero net force and therefore zero acceleration in the external inertial frame.`,
            S`Transform to the rocket frame by subtracting rocket acceleration: $\mathbf a_{\mathrm{rel}}=-\mathbf a_{\mathrm{lab}}$ (downward).`,
            S`Integrate from rest to obtain $\Delta y=-\tfrac12 a_{\mathrm{lab}}t^2$ and state the downward distance $\tfrac12 a_{\mathrm{lab}}t^2$.`
          ],
          S`Verify local nonrelativistic validity, identify zero external acceleration, subtract the frame acceleration, and integrate from rest.`
        ),
        flashCards: cards3(
          S`State Einstein's equivalence principle with its exact validity domain.`,
          S`In a sufficiently small freely falling laboratory (negligible tidal curvature across its size and duration), nongravitational laws reduce locally to special relativity.`,
          S`Why does a single freely falling frame fail to flatten gravity across an entire planet?`,
          S`Real gravitational fields vary in magnitude and direction with position, producing tidal relative accelerations that encode intrinsic curvature.`,
          S`How do you compute the nonrelativistic displacement of a free mass released in a rocket accelerating upward at $a$?`,
          S`Assign relative acceleration $-a$ downward and integrate from rest to obtain downward distance $d=\tfrac12 a t^2$.`
        )
      },

      'gravity-metric': {
        hook: { html: S`<p>In ordinary 3D space, a straight line is the shortest distance between two points. In spacetime with signature $(+---)$, a twin who cruises out and back along a bent worldline returns younger than the twin who sat still on a straight inertial path. How does the minus sign in $ds^2=c^2dt^2-dx^2$ invert shortest distance into longest proper time?</p>` },
        definition: { html: S`<p>In signature $(+---)$ with coordinates $x^0=ct$ and spatial components $x^i$ in length units, the metric tensor $g_{\mu\nu}(x)$ defines the invariant squared line element $ds^2=g_{\mu\nu}dx^\mu dx^\nu$ (units $\mathrm{m^2}$). Intervals classify as timelike ($ds^2>0$), null ($ds^2=0$), or spacelike ($ds^2<0$). Along a timelike worldline, elapsed proper time is $\Delta\tau=\frac{1}{c}\int\sqrt{g_{\mu\nu}dx^\mu dx^\nu}$.</p>` },
        formalDefinitions: [
          {
            term: 'General Spacetime Line Element (+---)',
            symbol: S`$ds^2 = g_{\mu\nu}(x)\,dx^\mu dx^\nu$`,
            definition: S`Symmetric bilinear form invariant under smooth coordinate transformations $x^\mu\mapsto x'^\mu(x)$. In flat Cartesian coordinates, $g_{\mu\nu}=\operatorname{diag}(+1,-1,-1,-1)$ gives $ds^2=c^2dt^2-dx^2-dy^2-dz^2$.`
          },
          {
            term: 'Proper Time Integral',
            symbol: S`$\Delta\tau = \dfrac{1}{c}\int_{\lambda_1}^{\lambda_2}\sqrt{g_{\mu\nu}(x)\dfrac{dx^\mu}{d\lambda}\dfrac{dx^\nu}{d\lambda}}\,d\lambda$`,
            definition: S`Elapsed time (in $\mathrm{s}$) read by an ideal clock traveling along a timelike path ($ds^2>0$). Reparametrization invariant; undefined as a rest-frame clock for null paths ($ds^2=0$).`
          }
        ],
        stuckGuide: { html: S`<p>Verify three rules: (1) check the signature $(+---)$ before naming timelike vs spacelike; (2) keep $c$ explicit so $ct$ and $x$ share length units (or explicitly state $c=1$); (3) never apply $d\tau=\sqrt{ds^2}/c$ to a photon worldline, which has $ds^2=0$ everywhere and no rest frame.</p>` },
        selfStudyGuide: guide(
          'Computing Invariant Intervals and Proper Time Along Worldlines',
          'Keep metric signature and units fixed while integrating $ds/c$ along the actual path.',
          S`<p>Classify spacetime separations from $g_{\mu\nu}dx^\mu dx^\nu$ and compute proper time $\Delta\tau$ along constant-speed or variable-speed timelike worldlines.</p>`,
          S`<ol><li>Write out $ds^2=g_{\mu\nu}dx^\mu dx^\nu$ under signature $(+---)$ with $x^0=ct$.</li><li>Check the sign of $ds^2$: positive (timelike), zero (null), or negative (spacelike).</li><li>For timelike motion, divide $\sqrt{ds^2}$ by $c$ (or integrate $\int\sqrt{1-v(t)^2/c^2}\,dt$ in flat spacetime).</li><li>Cross-check by transforming to a second valid coordinate chart and verifying $\Delta s^2$ is unchanged.</li></ol>`,
          S`<p>For a stationary clock in flat spacetime ($v=0$), $\Delta\tau=\Delta t$. As $v\to c^-$, $\Delta\tau\to 0$ continuously, reaching the null boundary $ds^2=0$ where no rest-frame clock exists.</p>`,
          S`<p>Using the flat formula $\Delta\tau=\Delta t\sqrt{1-v^2/c^2}$ fails whenever speed $v(t)$ varies (it must be integrated) or when spacetime curvature alters $g_{\mu\nu}$ away from $\operatorname{diag}(1,-1,-1,-1)$. Reading one coordinate component $g_{00}$ alone also fails without specifying the coordinate normalization.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Coordinates Change Components While Leaving Intervals Fixed',
          'A tensor transforms specifically to cancel changes in coordinate differentials.',
          S`<p>Under $x^\mu\mapsto x'^\mu$, differentials transform as $dx'^\mu=(\partial x'^\mu/\partial x^\alpha)dx^\alpha$, while the metric transforms as $g'_{\mu\nu}=(\partial x^\alpha/\partial x'^\mu)(\partial x^\beta/\partial x'^\nu)g_{\alpha\beta}$. Contracting the two cancels the Jacobian matrices identically, keeping $ds^2=g_{\mu\nu}dx^\mu dx^\nu$ invariant across every chart.</p>`,
          S`<ol><li>Write a flat-spacetime timelike segment $(\Delta t,\Delta x)$ in units $c=1$ with signature $(+---)$.</li><li>Compute $\Delta s^2=\Delta t^2-\Delta x^2>0$ and verify $\Delta\tau=\sqrt{\Delta s^2}$.</li><li>Compare with the moving-clock factor $\Delta t\sqrt{1-v^2}$ using $v=\Delta x/\Delta t$ and confirm exact agreement.</li></ol>`,
          S`<p>Because spatial displacements enter with a minus sign, detours shrink $\Delta\tau$; thus the unaccelerated straight timelike worldline maximizes proper time between two fixed events in flat spacetime.</p>`
        ),
        cliffhanger: {
          question: 'When the metric varies with position, freely falling bodies follow paths that extremize proper time. Why can the geodesic equation contain nonzero Christoffel symbols even on a completely flat plane?',
          targetModuleId: 'landau-gravity',
          targetTopicId: 'gravity-geodesics',
          label: 'Open Geodesics and Coordinate Effects'
        },
        exercises: [
          {
            difficulty: 'easy',
            question: S`Under metric signature $(+---)$ with $x^0=ct$, which condition defines a null (lightlike) interval?`,
            options: [
              S`$ds^2>0$`,
              S`$ds^2=0$`,
              S`$ds^2<0$`,
              S`$g_{00}=0$ in every coordinate system`
            ],
            correctIndex: 1,
            hint: S`<p>For light in flat Cartesian coordinates, $|d\mathbf x|=c\,|dt|$.</p>`,
            correctExplanation: S`Setting $|d\mathbf x|=c\,|dt|$ in $ds^2=c^2dt^2-|d\mathbf x|^2$ yields $ds^2=0$.`,
            wrongExplanations: {
              0: S`Positive $ds^2$ defines a timelike interval under signature $(+---)$.`,
              2: S`Negative $ds^2$ defines a spacelike interval under signature $(+---)$.`,
              3: S`$g_{00}=0$ describes a horizon or coordinate condition, not a null displacement vector.`
            }
          },
          {
            difficulty: 'easy',
            question: S`In flat spacetime with signature $(+---)$, an inertial observer measures $c\Delta t=5\,\mathrm m$ and $\Delta x=4\,\mathrm m$ ($\Delta y=\Delta z=0$) along a clock's straight path. What is $c\Delta\tau$?`,
            options: [
              S`$1\,\mathrm m$`,
              S`$9\,\mathrm m$`,
              S`$\sqrt{41}\,\mathrm m$`,
              S`$3\,\mathrm m$`
            ],
            correctIndex: 3,
            hint: S`<p>Evaluate $\sqrt{(c\Delta t)^2-(\Delta x)^2}$.</p>`,
            correctExplanation: S`$c\Delta\tau=\sqrt{5^2-4^2}=\sqrt{25-16}=\sqrt{9}=3\,\mathrm m$.`,
            wrongExplanations: {
              0: S`Intervals combine in quadrature, not by subtracting unsquared displacements $5-4$.`,
              1: S`Adding $5+4$ ignores both the metric signature and the square root.`,
              2: S`Adding squares gives $\sqrt{41}$, which uses Euclidean $(++++)$ rather than $(+---)$.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`In flat spacetime with signature $(+---)$ and units $c=1$, a timelike segment has $\Delta t=13$ and $\Delta x=5$ ($\Delta y=\Delta z=0$). Enter the proper time $\Delta\tau$.`,
            accept: [12],
            placeholder: 'Enter a number',
            hint: S`<p>Compute $\sqrt{\Delta t^2-\Delta x^2}$.</p>`,
            explanation: S`$\Delta\tau=\sqrt{13^2-5^2}=\sqrt{169-25}=\sqrt{144}=12$.`,
            solution: S`$\Delta s^2=13^2-5^2=144$, so $\Delta\tau=\sqrt{144}=12$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`A massive clock travels along a closed circular path at variable speed $v(t)< c$ in flat spacetime, returning to its starting point at coordinate time $T$. You need its total elapsed proper time.`,
          options: [
            S`Integrate $\Delta\tau=\int_0^T\sqrt{1-v(t)^2/c^2}\,dt$ along the clock's actual timelike worldline.`,
            S`Substitute the average displacement $\Delta\mathbf x=\mathbf 0$ into $\sqrt{T^2-|\Delta\mathbf x|^2/c^2}$ to get $\Delta\tau=T$.`,
            S`Evaluate $\Delta\tau=T\sqrt{1-v(0)^2/c^2}$ using only the initial speed.`,
            S`Declare $\Delta\tau$ undefined because the path bends.`
          ],
          correctIndex: 0,
          explanation: S`Proper time is a path integral along the worldline; when speed varies, $\sqrt{1-v(t)^2/c^2}$ must be integrated over the entire trip.`,
          wrongExplanations: {
            1: S`Zero net displacement describes the stationary twin's worldline, ignoring the moving clock's speed history.`,
            2: S`Using only $v(0)$ ignores all later changes in speed.`,
            3: S`Smooth timelike paths always possess a well-defined proper time even when accelerated.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`An inertial clock moves at constant speed $v=0.8c$ during $\Delta t=20\,\mathrm s$ of laboratory coordinate time. Compute its elapsed proper time $\Delta\tau$.`,
          steps: [
            { given: S`With signature $(+---)$, $ds^2=c^2dt^2(1-v^2/c^2)$, so $1-(0.8)^2=1-0.64=0.36$.` },
            { prompt: S`Enter the clock-rate factor $\sqrt{1-v^2/c^2}$ as a decimal or fraction:`, accept: [0.6, '3/5'], tolerance: 0.001, explanation: S`$\sqrt{0.36}=0.6=3/5$.`, wrongHint: S`Take the positive square root of $0.36$.` },
            { prompt: S`Enter the elapsed proper time $\Delta\tau$ in seconds:`, accept: [12], explanation: S`$\Delta\tau=20\times 0.6=12\,\mathrm s$.`, wrongHint: S`Multiply coordinate time $20\,\mathrm s$ by $0.6$.` }
          ],
          completionMessage: S`The moving clock registers $12\,\mathrm s$ of proper time during $20\,\mathrm s$ of laboratory time.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to compute proper time along a smooth curve $x^\mu(\lambda)$ given metric $g_{\mu\nu}(x)$ in signature $(+---)$.`,
          [
            S`Compute the tangent four-vector $u^\mu=dx^\mu/d\lambda$ along the parameterized curve.`,
            S`Contract $g_{\mu\nu}(x(\lambda))u^\mu u^\nu$ using consistent units with $x^0=ct$.`,
            S`Confirm the curve is timelike ($g_{\mu\nu}u^\mu u^\nu>0$ under $(+---)$) everywhere on $[\lambda_1,\lambda_2]$.`,
            S`Integrate $\Delta\tau=\frac{1}{c}\int_{\lambda_1}^{\lambda_2}\sqrt{g_{\mu\nu}u^\mu u^\nu}\,d\lambda$ to obtain proper time in seconds.`
          ],
          S`Build the tangent, contract with $g_{\mu\nu}$, verify timelike sign under $(+---)$, and integrate $ds/c$.`
        ),
        flashCards: cards3(
          S`How do you compute proper time from a metric $g_{\mu\nu}$ in signature $(+---)$ with $x^0=ct$?`,
          S`$\Delta\tau=\frac{1}{c}\int\sqrt{g_{\mu\nu}dx^\mu dx^\nu}$ along any timelike worldline ($ds^2>0$).`,
          S`Why can a photon not be assigned a proper-time clock?`,
          S`A light ray follows a null path with $ds^2=0$ everywhere, so no inertial frame brings it to rest and $d\tau=0$.`,
          S`How do you verify whether two coordinate descriptions represent the same physical interval?`,
          S`Substitute each chart's metric and coordinate differentials into $ds^2=g_{\mu\nu}dx^\mu dx^\nu$ and confirm the scalar values match.`
        )
      },

      'gravity-geodesics': {
        hook: { html: S`<p>Draw a straight ruler line across a flat sheet of paper and describe it in polar coordinates $(r,\phi)$. Its radial coordinate satisfies $r''=r(\phi')^2\neq 0$, even though nothing bends the paper or pulls the pencil. Why can nonzero Christoffel symbols signal a rotating coordinate basis rather than curved spacetime?</p>` },
        definition: { html: S`<p>With an affine parameter $\lambda$ (such as proper time $\tau$ for a massive freely falling test body), the geodesic equation reads $d^2x^\mu/d\lambda^2+\Gamma^\mu_{\alpha\beta}(dx^\alpha/d\lambda)(dx^\beta/d\lambda)=0$. The Levi-Civita connection coefficients (Christoffel symbols, units depend on coordinates) are $\Gamma^\mu_{\alpha\beta}=\tfrac12 g^{\mu\nu}(\partial_\alpha g_{\nu\beta}+\partial_\beta g_{\nu\alpha}-\partial_\nu g_{\alpha\beta})$. They are symmetric in lower indices ($\Gamma^\mu_{\alpha\beta}=\Gamma^\mu_{\beta\alpha}$) and do not transform as tensors.</p>` },
        formalDefinitions: [
          {
            term: 'Affine Geodesic Equation',
            symbol: S`$\dfrac{d^2 x^\mu}{d\lambda^2} + \Gamma^\mu_{\alpha\beta}\dfrac{dx^\alpha}{d\lambda}\dfrac{dx^\beta}{d\lambda} = 0$`,
            definition: S`Governs freely falling test bodies when nongravitational forces and self-force are negligible. For timelike geodesics, affine parameters are linear functions $\lambda=a\tau+b$ ($a\neq 0$).`
          },
          {
            term: 'Levi-Civita Connection',
            symbol: S`$\Gamma^\mu_{\alpha\beta} = \dfrac12 g^{\mu\nu}(\partial_\alpha g_{\nu\beta}+\partial_\beta g_{\nu\alpha}-\partial_\nu g_{\alpha\beta})$`,
            definition: S`Unique torsion-free, metric-compatible connection ($\nabla_\rho g_{\mu\nu}=0$). Coordinate-dependent: can be made to vanish at any single event in locally inertial coordinates, and can be nonzero in flat space.`
          }
        ],
        stuckGuide: { html: S`<p>Avoid three traps: (1) nonzero $\Gamma^\mu_{\alpha\beta}$ never proves curvature by itself; (2) check the inverse metric $g^{\mu\nu}$ (not $g_{\mu\nu}$) outside the parentheses; (3) track the minus sign on $-\partial_\nu g_{\alpha\beta}$ and the coordinate domain ($r>0$ in polar coordinates).</p>` },
        selfStudyGuide: guide(
          'Separating Connection Terms from Intrinsic Curvature',
          'Compute Christoffel symbols from metric derivatives and keep coordinate effects clear.',
          S`<p>Compute Levi-Civita connection coefficients from a diagonal or general metric, write the geodesic equations, and distinguish coordinate acceleration from physical forces or curvature.</p>`,
          S`<ol><li>List the metric components $g_{\mu\nu}$ and invert to obtain $g^{\mu\nu}$.</li><li>Compute all nonzero partial derivatives $\partial_\sigma g_{\alpha\beta}$.</li><li>Substitute into $\Gamma^\mu_{\alpha\beta}=\tfrac12 g^{\mu\nu}(\partial_\alpha g_{\nu\beta}+\partial_\beta g_{\nu\alpha}-\partial_\nu g_{\alpha\beta})$, exploiting symmetry in $(\alpha,\beta)$.</li><li>Insert $\Gamma^\mu_{\alpha\beta}$ into the geodesic equation and check that the norm $g_{\mu\nu}(dx^\mu/d\lambda)(dx^\nu/d\lambda)$ stays constant along solutions.</li></ol>`,
          S`<p>Cartesian coordinates on the flat plane give constant $g_{ij}=\delta_{ij}$ and $\Gamma^i_{jk}=0$. Polar coordinates on the exact same flat plane give $g_{\phi\phi}=r^2$, yielding $\Gamma^r_{\phi\phi}=-r$ and $\Gamma^\phi_{r\phi}=1/r$ for $r>0$.</p>`,
          S`<p>The free-fall geodesic equation fails when nongravitational forces (such as electromagnetic Lorentz force $qF^\mu{}_\nu u^\nu$) act on the body, when the body is massive enough for self-force or finite-size tidal torques to matter, or when a non-affine parameter adds a term proportional to $dx^\mu/d\lambda$ on the right-hand side.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Christoffel Symbols Track Changing Basis Vectors',
          'Taking a second derivative along a curve must differentiate both components and basis vectors.',
          S`<p>For a curve $\mathbf x(\lambda)$, velocity is $v^\mu\mathbf e_\mu$. Differentiating gives $(dv^\mu/d\lambda)\mathbf e_\mu+v^\alpha v^\beta(\partial_\alpha\mathbf e_\beta)$. Defining $\partial_\alpha\mathbf e_\beta=\Gamma^\mu_{\alpha\beta}\mathbf e_\mu$ recovers the exact geodesic equation $dv^\mu/d\lambda+\Gamma^\mu_{\alpha\beta}v^\alpha v^\beta=0$. In polar coordinates, $\partial_\phi\hat{\boldsymbol\phi}=-\hat{\mathbf r}$ produces the centrifugal-like term $-r(\phi')^2$.</p>`,
          S`<ol><li>Start from $ds^2=dr^2+r^2d\phi^2$ ($r>0$), giving $g_{rr}=1$, $g_{\phi\phi}=r^2$, and $g^{rr}=1$.</li><li>Compute $\Gamma^r_{\phi\phi}=\tfrac12 g^{rr}(-\partial_r g_{\phi\phi})=\tfrac12(1)(-2r)=-r$.</li><li>Substitute into $r''+\Gamma^r_{\phi\phi}(\phi')^2=0$ to obtain $r''-r(\phi')^2=0$.</li></ol>`,
          S`<p>Along a straight line missing the origin at closest distance $b$, $r=b\sec\phi$ with constant speed $v$ gives $r(\phi')^2=v^2\cos\phi/b=r''$ identically.</p>`
        ),
        cliffhanger: {
          question: 'Since Christoffel symbols vanish at any single point in local free fall and appear even on a flat plane, what combination of their derivatives measures curvature that no coordinate trick can erase?',
          targetModuleId: 'landau-gravity',
          targetTopicId: 'gravity-curvature',
          label: 'Open Curvature and Einstein Equation'
        },
        exercises: [
          {
            difficulty: 'easy',
            question: S`If a Christoffel symbol $\Gamma^\mu_{\alpha\beta}$ is nonzero at a point in some coordinate system, what follows immediately about spacetime curvature?`,
            options: [
              S`Spacetime must have nonzero intrinsic curvature at that point.`,
              S`No geodesic can pass through that point.`,
              S`Nothing follows by itself because flat space in curvilinear coordinates has nonzero Christoffel symbols.`,
              S`The metric tensor must be singular there.`
            ],
            correctIndex: 2,
            hint: S`<p>Check polar coordinates $(r,\phi)$ on the ordinary flat Euclidean plane.</p>`,
            correctExplanation: S`Connection coefficients depend on the coordinate chart; the flat plane in polar coordinates has $\Gamma^r_{\phi\phi}=-r\neq 0$ for all $r>0$.`,
            wrongExplanations: {
              0: S`Proving curvature requires a nonvanishing Riemann curvature tensor rather than a single connection component.`,
              1: S`Geodesics exist through every smooth point of a manifold regardless of nonzero $\Gamma^\mu_{\alpha\beta}$.`,
              3: S`The polar metric has $\det g=r^2>0$ for $r>0$, so it is nonsingular where $\Gamma^r_{\phi\phi}=-r\neq 0$.`
            }
          },
          {
            difficulty: 'medium',
            question: S`For the Euclidean polar metric $ds^2=dr^2+r^2d\phi^2$ ($r>0$), which equation is the radial geodesic equation with respect to an affine parameter?`,
            options: [
              S`$r'' - r(\phi')^2 = 0$`,
              S`$r'' + r(\phi')^2 = 0$`,
              S`$r'' = 0$`,
              S`$r'' - r^2\phi' = 0$`
            ],
            correctIndex: 0,
            hint: S`<p>Compute $\Gamma^r_{\phi\phi}=\tfrac12 g^{rr}(-\partial_r g_{\phi\phi})$ and insert it into $r''+\Gamma^r_{\phi\phi}(\phi')^2=0$.</p>`,
            correctExplanation: S`Since $g_{\phi\phi}=r^2$, $\Gamma^r_{\phi\phi}=-r$, producing $r''-r(\phi')^2=0$.`,
            wrongExplanations: {
              1: S`A plus sign drops the minus sign in $-\partial_r g_{\phi\phi}$ inside the Levi-Civita formula.`,
              2: S`$r''=0$ holds only for radial lines ($\phi'=0$); generic straight lines have $r''>0$ in polar coordinates.`,
              3: S`The geodesic equation is quadratic in first derivatives and carries a linear factor of $r$ here.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`On a planar geodesic in polar coordinates ($r''-r(\phi')^2=0$), if $r=5$ and $\phi'=2$ in consistent units, enter $r''$.`,
            accept: [20],
            placeholder: 'Enter a number',
            hint: S`<p>Rearrange to $r''=r(\phi')^2$ and substitute $r=5$, $\phi'=2$.</p>`,
            explanation: S`$r''=5(2^2)=5(4)=20$.`,
            solution: S`From $r''-r(\phi')^2=0$, $r''=5\times 2^2=20$ in consistent units.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are given a diagonal metric $ds^2=A(r)\,dt^2-B(r)\,dr^2-r^2(d\theta^2+\sin^2\theta\,d\phi^2)$ and want to check whether a coordinate singularity at some $r=r_0$ reflects true curvature or merely a bad chart.`,
          options: [
            S`Compute a coordinate-independent curvature scalar (such as the Kretschmann scalar $R_{\mu\nu\rho\sigma}R^{\mu\nu\rho\sigma}$) rather than inspecting $\Gamma^\mu_{\alpha\beta}$ alone.`,
            S`Check whether any Christoffel symbol $\Gamma^\mu_{\alpha\beta}$ is nonzero near $r_0$.`,
            S`Conclude spacetime is singular whenever one diagonal entry $g_{rr}$ diverges.`,
            S`Replace all derivatives of $g_{\mu\nu}$ by zero and declare spacetime flat.`
          ],
          correctIndex: 0,
          explanation: S`Curvature scalars are coordinate-invariant; individual metric or Christoffel components can blow up solely from the choice of coordinates (just as $\Gamma^\phi_{r\phi}=1/r$ blows up at the polar origin).`,
          wrongExplanations: {
            1: S`Nonzero Christoffel symbols occur even in flat space in curvilinear coordinates.`,
            2: S`A diverging metric component can be a removable coordinate singularity.`,
            3: S`Setting derivatives to zero destroys the actual geometry of the metric.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`For the flat polar metric $ds^2=dr^2+r^2d\phi^2$ ($r>0$), compute $\Gamma^r_{\phi\phi}$ using $\Gamma^r_{\phi\phi}=\tfrac12 g^{rr}(2\partial_\phi g_{r\phi}-\partial_r g_{\phi\phi})$ and evaluate it at $r=4$.`,
          steps: [
            { given: S`The metric components are $g_{rr}=1$, $g_{r\phi}=0$, $g_{\phi\phi}=r^2$, so $g^{rr}=1$.` },
            { prompt: S`In $\partial_r g_{\phi\phi}=k\,r$, enter the coefficient $k$:`, accept: [2], explanation: S`$\partial_r(r^2)=2r$, so $k=2$.`, wrongHint: S`Differentiate $r^2$ with respect to $r$.` },
            { given: S`Substitute: $\Gamma^r_{\phi\phi}=\tfrac12(1)(0-2r)=-r$.` },
            { prompt: S`Evaluate $\Gamma^r_{\phi\phi}$ at $r=4$:`, accept: [-4], explanation: S`$\Gamma^r_{\phi\phi}(4)=-4$.`, wrongHint: S`Substitute $r=4$ into $-r$, retaining the minus sign.` }
          ],
          completionMessage: S`Because $\Gamma^r_{\phi\phi}=-r$, the radial geodesic equation reads $r''-r(\phi')^2=0$, giving $-4$ at $r=4$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to obtain the radial geodesic equation from $ds^2=dr^2+r^2d\phi^2$ ($r>0$).`,
          [
            S`Read off $g_{rr}=1$, $g_{\phi\phi}=r^2$, $g_{r\phi}=0$ and invert to obtain $g^{rr}=1$, $g^{\phi\phi}=r^{-2}$.`,
            S`Identify the only nonzero derivative of the metric: $\partial_r g_{\phi\phi}=2r$.`,
            S`Evaluate $\Gamma^r_{\alpha\beta}$ via the Levi-Civita formula to find $\Gamma^r_{\phi\phi}=-r$ (with $\Gamma^r_{rr}=\Gamma^r_{r\phi}=0$).`,
            S`Insert $\Gamma^r_{\phi\phi}$ into $r''+\Gamma^r_{\alpha\beta}x'^\alpha x'^\beta=0$ to obtain $r''-r(\phi')^2=0$.`
          ],
          S`Invert the metric, list nonzero derivatives, compute the connection, and insert into the geodesic equation.`
        ),
        flashCards: cards3(
          S`Write the affine geodesic equation for a freely falling test body.`,
          S`$d^2x^\mu/d\lambda^2+\Gamma^\mu_{\alpha\beta}(dx^\alpha/d\lambda)(dx^\beta/d\lambda)=0$, with proper time $\tau$ usable as $\lambda$ for massive bodies.`,
          S`Why do nonzero Christoffel symbols fail to prove that spacetime is curved?`,
          S`$\Gamma^\mu_{\alpha\beta}$ tracks how coordinate basis vectors change from point to point; flat space written in polar coordinates already has $\Gamma^r_{\phi\phi}=-r\neq 0$.`,
          S`How do you check the sign of $\Gamma^r_{\phi\phi}$ quickly in polar coordinates?`,
          S`Insert it into $r''+\Gamma^r_{\phi\phi}(\phi')^2=0$ and confirm that a straight line moving past the origin bends outward in $r$ ($r''>0$), forcing $\Gamma^r_{\phi\phi}<0$.`
        )
      },

      'gravity-curvature': {
        hook: { html: S`<p>In vacuum with zero cosmological constant, Einstein's field equation collapses to $R_{\mu\nu}=0$ and $\mathcal R=0$. Outside a star or black hole, matter is absent, yet planets still orbit and tides still stretch falling bodies. How can Ricci curvature vanish identically while spacetime stays genuinely curved?</p>` },
        definition: { html: S`<p>Using signature $(+---)$ and convention $R^\rho{}_{\sigma\mu\nu}=\partial_\mu\Gamma^\rho_{\nu\sigma}-\partial_\nu\Gamma^\rho_{\mu\sigma}+\Gamma^\rho_{\mu\lambda}\Gamma^\lambda_{\nu\sigma}-\Gamma^\rho_{\nu\lambda}\Gamma^\lambda_{\mu\sigma}$, define Ricci tensor $R_{\sigma\nu}=R^\rho{}_{\sigma\rho\nu}$ and scalar curvature $\mathcal R=g^{\sigma\nu}R_{\sigma\nu}$ (units $\mathrm{length}^{-2}$). Einstein's equation is $G_{\mu\nu}-\Lambda g_{\mu\nu}=(8\pi G/c^4)T_{\mu\nu}$, where $G_{\mu\nu}=R_{\mu\nu}-\tfrac12 g_{\mu\nu}\mathcal R$ is the Einstein tensor.</p>` },
        formalDefinitions: [
          {
            term: 'Einstein Field Equation (+---)',
            symbol: S`$R_{\mu\nu} - \dfrac12 g_{\mu\nu}\mathcal R - \Lambda g_{\mu\nu} = \dfrac{8\pi G}{c^4} T_{\mu\nu}$`,
            definition: S`Couples intrinsic spacetime geometry (left, units $\mathrm{m^{-2}}$) to stress-energy tensor $T_{\mu\nu}$ (right, energy density in $\mathrm{J/m^3}$) and cosmological constant $\Lambda$ ($\mathrm{m^{-2}}$). Signs depend on the signature and the Riemann index order: with $(-+++)$ and the same Riemann and Ricci definitions, the $\Lambda$ term carries a plus sign.`
          },
          {
            term: 'Two-Sphere Intrinsic Curvature',
            symbol: S`$K = \dfrac{1}{R^2}, \quad \mathcal R = \dfrac{2}{R^2}$`,
            definition: S`Gaussian curvature $K$ and Ricci scalar $\mathcal R$ (units $\mathrm{m^{-2}}$) of a two-dimensional sphere of radius $R$ with Riemannian metric $ds^2=R^2(d\theta^2+\sin^2\theta\,d\phi^2)$. Both vanish in the flat limit $R\to\infty$.`
          }
        ],
        stuckGuide: { html: S`<p>Check three common mistakes: (1) record the exact sign conventions for $(+---)$, Riemann, and Ricci before comparing formulas across sources; (2) never equate $R_{\mu\nu}=0$ to $R^\rho{}_{\sigma\mu\nu}=0$ in four dimensions (the trace-free Weyl part stays nonzero in vacuum); (3) remember curvature scales as $\mathrm{length}^{-2}$.</p>` },
        selfStudyGuide: guide(
          'Tracing Field Equations and Reading Intrinsic Curvature',
          'Keep local curvature invariants distinct from matter-source equations and sign conventions.',
          S`<p>Compute intrinsic curvature on model surfaces (like $S^2$), trace Einstein's equation in $D=4$ dimensions, and separate Ricci curvature from the full Riemann tensor.</p>`,
          S`<ol><li>Verify the metric signature $(+---)$ and Riemann index convention before manipulating signs.</li><li>Take the trace by contracting with $g^{\mu\nu}$ and using $g^{\mu\nu}g_{\mu\nu}=4$ in four spacetime dimensions.</li><li>For a 2D sphere of radius $R$, use $\mathcal R=2/R^2=2K$ and check $\mathrm{m^{-2}}$ scaling.</li><li>In vacuum with $\Lambda=0$, confirm $\mathcal R=0$ and $R_{\mu\nu}=0$ while checking whether tidal Riemann components remain nonzero.</li></ol>`,
          S`<p>As the radius of a sphere doubles ($R\to 2R$), scalar curvature drops by $4$. In the limit $R\to\infty$, $K\to 0$ and $\mathcal R\to 0$, recovering the flat plane. In 2D or 3D, $R_{\mu\nu}=0$ forces full flatness; in 4D, vacuum still supports tidal fields and gravitational waves.</p>`,
          S`<p>A single coordinate singularity or a vanishing Ricci scalar does not prove flatness. Sign conventions for $R^\rho{}_{\sigma\mu\nu}$ and $T_{\mu\nu}$ also vary between references, so blindly mixing formulas from different conventions reverses signs in the Einstein equation.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Taking the Trace Links Scalar Curvature to Matter Trace',
          S`Contracting $G_{\mu\nu}$ in four dimensions turns a tensor equation into a scalar identity.`,
          S`<p>In four dimensions, $g^{\mu\nu}G_{\mu\nu}=g^{\mu\nu}R_{\mu\nu}-\tfrac12(g^{\mu\nu}g_{\mu\nu})\mathcal R=\mathcal R-2\mathcal R=-\mathcal R$. Contracting the full Einstein equation with $\kappa=8\pi G/c^4$ yields $-\mathcal R-4\Lambda=\kappa T$, or $\mathcal R=-4\Lambda-\kappa T$. Substituting back rewrites Einstein's equation in trace-reversed form: $R_{\mu\nu}+\Lambda g_{\mu\nu}=\kappa(T_{\mu\nu}-\tfrac12 g_{\mu\nu}T)$.</p>`,
          S`<ol><li>Set $T_{\mu\nu}=0$ and $\Lambda=0$ in the trace-reversed form to get $R_{\mu\nu}=0$ immediately.</li><li>Note that $R_{\mu\nu}=0$ constrains only 10 contracted components of the 20 independent Riemann components in 4D.</li><li>The remaining 10 components (the Weyl tensor) transmit tidal fields outside sources and carry gravitational radiation through empty space.</li></ol>`,
          S`<p>Verify the dimension check: in 2D ($g^{\mu\nu}g_{\mu\nu}=2$), $g^{\mu\nu}G_{\mu\nu}=\mathcal R-\mathcal R=0$ identically, which explains why 2D Einstein gravity has no local field dynamics from $G_{\mu\nu}$ alone.</p>`
        ),
        cliffhanger: {
          question: 'Einstein field equation is a coupled nonlinear PDE for ten metric components. What happens when fields are weak, sources move slowly, and only g_00 departs slightly from 1?',
          targetModuleId: 'landau-gravity',
          targetTopicId: 'gravity-weak-field',
          label: 'Open Recovering Newtonian Gravity'
        },
        exercises: [
          {
            difficulty: 'medium',
            question: S`In four-dimensional vacuum with $\Lambda=0$, Einstein's equation yields $R_{\mu\nu}=0$ and $\mathcal R=0$. What follows about the full Riemann curvature tensor $R^\rho{}_{\sigma\mu\nu}$?`,
            options: [
              S`It must vanish identically everywhere in the vacuum region.`,
              S`It can remain nonzero, allowing tidal curvature and gravitational waves.`,
              S`It is undefined outside matter.`,
              S`Its components all equal $1/R^2$.`
            ],
            correctIndex: 1,
            hint: S`<p>Think of the exterior of an isolated star where $T_{\mu\nu}=0$ yet planets orbit and tides act.</p>`,
            correctExplanation: S`In 4D, $R_{\mu\nu}$ is only a contraction of $R^\rho{}_{\sigma\mu\nu}$; the trace-free Weyl part stays nonzero in curved vacuum spacetimes such as Schwarzschild.`,
            wrongExplanations: {
              0: S`Vanishing Ricci tensor implies flat spacetime in 2D and 3D, not in 4D.`,
              2: S`Riemann curvature is completely well-defined throughout smooth vacuum regions.`,
              3: S`The sphere formula $1/R^2$ is specific to constant-curvature 2D surfaces rather than general 4D vacuum solutions.`
            }
          },
          {
            difficulty: 'easy',
            question: S`For a two-dimensional sphere of radius $R$ with scalar curvature $\mathcal R=2/R^2$, how does $\mathcal R$ change if $R$ is tripled?`,
            options: [
              S`It triples.`,
              S`It is divided by $3$.`,
              S`It becomes $9$ times larger.`,
              S`It is divided by $9$.`
            ],
            correctIndex: 3,
            hint: S`<p>Substitute $R\to 3R$ into $\mathcal R=2/R^2$.</p>`,
            correctExplanation: S`$\mathcal R(3R)=2/(3R)^2=(1/9)(2/R^2)$, so it is divided by $9$.`,
            wrongExplanations: {
              0: S`Larger spheres are flatter, not more curved.`,
              1: S`Dividing by $3$ forgets the square on $R$.`,
              2: S`Curvature scales inversely with $R^2$, so growing $R$ decreases $\mathcal R$.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`A two-dimensional sphere has radius $R=0.5\,\mathrm m$. Enter its scalar curvature $\mathcal R$ in $\mathrm{m^{-2}}$.`,
            accept: [8],
            placeholder: 'Enter m^-2',
            hint: S`<p>Use $\mathcal R=2/R^2$ with $R=0.5\,\mathrm m$.</p>`,
            explanation: S`$\mathcal R=2/(0.5)^2=2/0.25=8\,\mathrm{m^{-2}}$.`,
            solution: S`For a 2D sphere, $\mathcal R=2/R^2=2/(1/4)=8\,\mathrm{m^{-2}}$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are given Einstein's equation $R_{\mu\nu}-\tfrac12 g_{\mu\nu}\mathcal R-\Lambda g_{\mu\nu}=\kappa T_{\mu\nu}$ in 4D spacetime with a traceless source ($g^{\mu\nu}T_{\mu\nu}=0$) and nonzero $\Lambda$, and asked for the scalar curvature $\mathcal R$.`,
          options: [
            S`Contract both sides with $g^{\mu\nu}$ using $g^{\mu\nu}g_{\mu\nu}=4$ to get $-\mathcal R-4\Lambda=\kappa T$, giving $\mathcal R=-4\Lambda$.`,
            S`Set $\mathcal R=0$ immediately because $T=0$ always forces zero scalar curvature.`,
            S`Set $R_{\mu\nu}=0$ and conclude spacetime is completely flat.`,
            S`Replace $g^{\mu\nu}g_{\mu\nu}$ by $1$ and solve $\tfrac12\mathcal R-\Lambda=0$.`
          ],
          correctIndex: 0,
          explanation: S`Contracting in 4D gives $\mathcal R-2\mathcal R-4\Lambda=\kappa T$; with $T=0$, $\mathcal R=-4\Lambda$ regardless of the individual off-diagonal components of $T_{\mu\nu}$.`,
          wrongExplanations: {
            1: S`When $\Lambda\neq 0$, the cosmological term adds $-4\Lambda$ to the trace even for traceless radiation or vacuum.`,
            2: S`Traceless matter ($T=0$) can still have nonzero $T_{\mu\nu}$, and even without matter $\Lambda\neq 0$ leaves $R_{\mu\nu}=-\Lambda g_{\mu\nu}$, which is nonzero.`,
            3: S`The trace of the 4D metric tensor $\delta^\mu_\mu$ equals the dimension $4$, not $1$.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`Trace the 4D Einstein equation $R_{\mu\nu}-\tfrac12 g_{\mu\nu}\mathcal R-\Lambda g_{\mu\nu}=\kappa T_{\mu\nu}$ using $g^{\mu\nu}g_{\mu\nu}=4$, and find $\mathcal R$ when $T=0$ and $\Lambda=3\,\mathrm{m^{-2}}$.`,
          steps: [
            { given: S`Contract term by term with $g^{\mu\nu}$: $\mathcal R-\tfrac12(4)\mathcal R-4\Lambda=\kappa T$.` },
            { prompt: S`Enter the coefficient of $\mathcal R$ on the left-hand side after simplifying $\mathcal R-2\mathcal R$:`, accept: [-1], explanation: S`$1-2=-1$, giving $-\mathcal R-4\Lambda=\kappa T$.`, wrongHint: S`Combine $1-\tfrac12(4)$.` },
            { given: S`Rearranging gives $\mathcal R=-4\Lambda-\kappa T$.` },
            { prompt: S`Enter $\mathcal R$ in $\mathrm{m^{-2}}$ when $T=0$ and $\Lambda=3\,\mathrm{m^{-2}}$:`, accept: [-12], explanation: S`$\mathcal R=-4(3)-0=-12\,\mathrm{m^{-2}}$.`, wrongHint: S`Evaluate $-4\Lambda$ for $\Lambda=3$ and keep the minus sign.` }
          ],
          completionMessage: S`In 4D, the trace equation yields $\mathcal R=-4\Lambda-\kappa T$, equal to $-12\,\mathrm{m^{-2}}$ for $T=0,\Lambda=3\,\mathrm{m^{-2}}$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to show that 4D vacuum with $\Lambda=0$ forces $R_{\mu\nu}=0$ without forcing flatness.`,
          [
            S`Write Einstein's equation with $T_{\mu\nu}=0$ and $\Lambda=0$: $R_{\mu\nu}-\tfrac12 g_{\mu\nu}\mathcal R=0$.`,
            S`Contract with $g^{\mu\nu}$ using $g^{\mu\nu}g_{\mu\nu}=4$ to obtain $-\mathcal R=0$, hence $\mathcal R=0$.`,
            S`Substitute $\mathcal R=0$ back into the field equation to deduce $R_{\mu\nu}=0$.`,
            S`Note that $R_{\mu\nu}$ is a contraction of $R^\rho{}_{\sigma\mu\nu}$, leaving the trace-free Weyl components free to stay nonzero in 4D.`
          ],
          S`Set sources to zero, contract in 4D to kill $\mathcal R$, plug back to get $R_{\mu\nu}=0$, and distinguish Ricci from Riemann.`
        ),
        flashCards: cards3(
          S`Write Einstein's field equation in signature $(+---)$ with cosmological constant $\Lambda$.`,
          S`$G_{\mu\nu}-\Lambda g_{\mu\nu}=(8\pi G/c^4)T_{\mu\nu}$, where $G_{\mu\nu}=R_{\mu\nu}-\tfrac12 g_{\mu\nu}\mathcal R$.`,
          S`Why does $R_{\mu\nu}=0$ in 4D vacuum still allow planetary orbits and gravitational waves?`,
          S`The Ricci tensor averages out part of the Riemann tensor; the remaining trace-free Weyl tensor encodes tidal distortion and propagating curvature in empty space.`,
          S`How do you compute the scalar curvature of a 2D sphere of radius $R$?`,
          S`Use $\mathcal R=2K=2/R^2$, carrying units of inverse length squared.`
        )
      },

      'gravity-weak-field': {
        hook: { html: S`<p>Earth's surface gravitational potential satisfies $|\Phi|/c^2\approx 7\times 10^{-10}$, barely shifting $g_{00}=1+2\Phi/c^2$ away from $1$. Yet that tiny $10^{-9}$ dip multiplied by $c^2\approx 9\times 10^{16}\,\mathrm{m^2/s^2}$ steers every satellite and pulls apples straight to the ground. How does a weak metric perturbation recover $\mathbf a=-\nabla\Phi$?</p>` },
        definition: { html: S`<p>In a static weak gravitational field ($|\Phi|/c^2\ll 1$) with slow test-body motion ($v\ll c$) and nonrelativistic matter density $\rho$ ($\mathrm{kg/m^3}$), adopt signature $(+---)$ and nearly flat coordinates with $g_{00}\simeq 1+2\Phi/c^2$ (so $g_{00}<1$ where $\Phi<0$). To leading order, the geodesic equation reduces to $d^2\mathbf x/dt^2\simeq -\nabla\Phi$ and Einstein's equation reduces to Poisson's equation $\nabla^2\Phi=4\pi G\rho$.</p>` },
        formalDefinitions: [
          {
            term: 'Weak-Field Time-Time Metric Component',
            symbol: S`$g_{00} \simeq 1 + \dfrac{2\Phi}{c^2} \quad (|\Phi|/c^2 \ll 1)$`,
            definition: S`Dimensionless component under signature $(+---)$ with $x^0=ct$ and Newtonian potential $\Phi$ ($\mathrm{m^2/s^2}$). For an isolated spherical mass $M$ with $\Phi(\infty)=0$, $\Phi(r)=-GM/r<0$ outside the source.`
          },
          {
            term: 'Newtonian Limit Field and Motion',
            symbol: S`$\nabla^2\Phi = 4\pi G\rho, \quad \dfrac{d^2\mathbf x}{dt^2} \simeq -\nabla\Phi$`,
            definition: S`Emerges when $|\Phi|/c^2\ll 1$, $v\ll c$, pressure $P\ll\rho c^2$, and time derivatives of the metric vanish or are negligible. Outside a spherical mass $M$, $|\mathbf a|=GM/r^2$ directed radially inward.`
          }
        ],
        stuckGuide: { html: S`<p>Check signs and dimensions: (1) $\Phi=-GM/r$ is negative when normalized to $0$ at infinity, so $g_{00}\simeq 1+2\Phi/c^2$ is slightly below $1$; (2) differentiating $-1/r$ gives $+1/r^2$, and the minus in $-\nabla\Phi$ restores inward attraction; (3) confirm $|\Phi|/c^2\ll 1$ before applying the weak-field expansion.</p>` },
        selfStudyGuide: guide(
          'Recovering Newtonian Gravity from Metric Perturbations',
          S`Keep every smallness parameter ($|\Phi|/c^2$, $v/c$, time variation) explicit.`,
          S`<p>Relate a weak static metric component $g_{00}$ to the Newtonian potential $\Phi$, compute acceleration $-\nabla\Phi$, and check leading clock-rate shifts.</p>`,
          S`<ol><li>Verify $|\Phi|/c^2\ll 1$, $v\ll c$, and quasi-static source assumptions.</li><li>Read $\Phi$ from $g_{00}\simeq 1+2\Phi/c^2$ (signature $(+---)$).</li><li>Compute $\mathbf a=-\nabla\Phi$ (for exterior spherical source, $\mathbf a=-(GM/r^2)\hat{\mathbf r}$).</li><li>Estimate the static clock factor $\sqrt{g_{00}}\simeq 1+\Phi/c^2$ when comparing clocks at different heights.</li></ol>`,
          S`<p>Far from the source ($r\to\infty$), $\Phi\to 0$, $g_{00}\to 1$, and $\mathbf a\to\mathbf 0$, recovering flat Minkowski spacetime. Near a compact object where $2GM/(rc^2)\sim 1$, the linear expansion breaks down completely.</p>`,
          S`<p>The Newtonian limit fails for strong fields (black-hole horizons), relativistic test bodies such as light (which experiences spatial curvature $g_{ij}$ and bends twice as much as naive $g_{00}$-only intuition), rapidly moving sources, and gravitational waves.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Why the Factor $c^2$ Turns Tiny Metric Dips into Large Accelerations',
          S`Differentiating $g_{00}$ in the geodesic equation multiplies $\nabla\Phi/c^2$ by $(dx^0/d\tau)^2\simeq c^2$.`,
          S`<p>In the spatial geodesic equation $d^2 x^i/d\tau^2+\Gamma^i_{00}(dx^0/d\tau)^2+\cdots=0$, slow motion ($v\ll c$) makes $dx^0/d\tau\simeq c$ dominate spatial velocities. Meanwhile $\Gamma^i_{00}\simeq -\tfrac12 g^{ij}\partial_j g_{00}\simeq +\tfrac12\partial_i(2\Phi/c^2)=\partial_i\Phi/c^2$ under signature $(+---)$ ($g^{ij}\simeq-\delta^{ij}$). Multiplying by $c^2$ cancels $c^2$ and returns $d^2 x^i/dt^2\simeq -\partial_i\Phi$.</p>`,
          S`<ol><li>Start from $g_{00}\simeq 1+2\Phi/c^2$ and confirm $g^{ij}\simeq -\delta^{ij}$ in signature $(+---)$.</li><li>Evaluate $\Gamma^i_{00}=-\tfrac12 g^{ij}\partial_j g_{00}\simeq +\partial_i\Phi/c^2$.</li><li>Multiply by $(dx^0/d\tau)^2\simeq c^2$ in the geodesic equation to recover $d^2 x^i/dt^2\simeq -\partial_i\Phi$, and check $\Phi=-GM/r$ gives inward $GM/r^2$.</li></ol>`,
          S`<p>Check the static clock shift simultaneously: for a clock held at rest ($dx^i=0$), $d\tau/dt=\sqrt{g_{00}}\simeq\sqrt{1+2\Phi/c^2}\simeq 1+\Phi/c^2<1$ deep in the potential well.</p>`
        ),
        cliffhanger: {
          question: 'When $2GM/(rc^2)$ grows comparable to 1, the weak-field expansion collapses. What does the exact vacuum Schwarzschild metric predict for a clock held stationary outside $r_s = 2GM/c^2$?',
          targetModuleId: 'landau-gravity',
          targetTopicId: 'gravity-schwarzschild',
          label: 'Open Schwarzschild Exterior'
        },
        exercises: [
          {
            difficulty: 'medium',
            question: S`Which assumptions reduce Einstein's equation and the geodesic equation to Newtonian gravity $d^2\mathbf x/dt^2\simeq -\nabla\Phi$ and $\nabla^2\Phi=4\pi G\rho$?`,
            options: [
              S`Weak static field ($|\Phi|/c^2\ll 1$), slow test motion ($v\ll c$), and nonrelativistic quasi-static source.`,
              S`Ultrarelativistic motion ($v\to c$) in a strong gravitational field.`,
              S`Vanishing mass density $\rho=0$ everywhere with large cosmological constant $\Lambda$.`,
              S`Exact equality $g_{00}=0$ throughout space.`
            ],
            correctIndex: 0,
            hint: S`<p>Check which terms are dropped in both the geodesic equation and $T_{\mu\nu}$.</p>`,
            correctExplanation: S`Dropping relativistic velocities, strong-field nonlinearities, pressures comparable to $\rho c^2$, and rapid time dependence recovers $d^2\mathbf x/dt^2\simeq -\nabla\Phi$ and Poisson's equation.`,
            wrongExplanations: {
              1: S`Both $v\to c$ and strong fields violate the weak-field slow-motion expansion.`,
              2: S`Large $\Lambda$ modifies the background curvature, and $\rho=0$ removes the mass source in Poisson's equation.`,
              3: S`$g_{00}=0$ violates $|g_{00}-1|\ll 1$ and leaves no Newtonian limit.`
            }
          },
          {
            difficulty: 'easy',
            question: S`Under signature $(+---)$ with weak static potential $\Phi=-GM/r<0$ outside a spherical mass, how does $g_{00}\simeq 1+2\Phi/c^2$ compare to $1$?`,
            options: [
              S`$g_{00}>1$`,
              S`$g_{00}<1$`,
              S`$g_{00}<0$`,
              S`$g_{00}=1$ identically`
            ],
            correctIndex: 1,
            hint: S`<p>Insert a small negative value for $\Phi/c^2$ into $1+2\Phi/c^2$.</p>`,
            correctExplanation: S`Since $\Phi<0$ and $|\Phi|/c^2\ll 1$, $g_{00}$ lies slightly below $1$ (corresponding to slower clock rates deeper in the well).`,
            wrongExplanations: {
              0: S`Adding a negative number $2\Phi/c^2$ decreases $g_{00}$ below $1$.`,
              2: S`Because $|\Phi|/c^2\ll 1$, $g_{00}$ stays positive and close to $1$.`,
              3: S`Only at infinity ($\Phi=0$) does $g_{00}$ equal $1$.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'easy',
            question: S`Outside a spherical mass in the Newtonian limit, $GM=36\,\mathrm{m^3/s^2}$ and $r=3\,\mathrm m$. Enter the acceleration magnitude in $\mathrm{m/s^2}$.`,
            accept: [4],
            placeholder: 'Enter m/s^2',
            hint: S`<p>Use $|a|=GM/r^2$ outside the spherical source.</p>`,
            explanation: S`$|a|=36/3^2=36/9=4\,\mathrm{m/s^2}$.`,
            solution: S`From $\Phi=-GM/r$, $|\mathbf a|=|-\nabla\Phi|=GM/r^2=36/9=4\,\mathrm{m/s^2}$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`A photon grazes a massive star at $r\gg 2GM/c^2$. You want to predict its gravitational deflection angle accurately.`,
          options: [
            S`Use the full weak-field null geodesic including spatial metric perturbation $g_{ij}$ because $v=c$ violates the slow-motion Newtonian limit.`,
            S`Set $dx^0/d\tau\simeq c$ and apply $d^2\mathbf x/dt^2=-\nabla\Phi$ ignoring spatial metric components.`,
            S`Declare the deflection zero because photons have zero rest mass.`,
            S`Set $\Phi=+GM/r$ to keep $g_{00}>1$.`
          ],
          correctIndex: 0,
          explanation: S`Because a photon moves at $v=c$, spatial terms $\Gamma^i_{jk}v^j v^k$ contribute equally with $\Gamma^i_{00}c^2$, doubling the deflection over a naive $g_{00}$-only Newtonian calculation.`,
          wrongExplanations: {
            1: S`Dropping spatial metric curvature ignores half the deflection of light.`,
            2: S`Null geodesics follow spacetime curvature regardless of rest mass.`,
            3: S`Reversing the sign of $\Phi$ turns attraction into repulsion and violates signature $(+---)$.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`In a static weak field with signature $(+---)$, suppose $\Phi/c^2=-0.005$ at a clock's location. Compute $g_{00}\simeq 1+2\Phi/c^2$ and the leading fractional clock-rate shift $\sqrt{g_{00}}-1$.`,
          steps: [
            { given: S`Confirm $|\Phi|/c^2=0.005\ll 1$, so the weak-field linear expansion applies.` },
            { prompt: S`Enter $g_{00}=1+2\Phi/c^2$:`, accept: [0.99], tolerance: 0.0001, explanation: S`$1+2(-0.005)=1-0.01=0.99$.`, wrongHint: S`Multiply $-0.005$ by $2$ and add to $1$.` },
            { given: S`For small $\epsilon$, $\sqrt{1+\epsilon}\simeq 1+\epsilon/2$.` },
            { prompt: S`Enter the leading fractional clock-rate shift $\sqrt{g_{00}}-1\simeq\Phi/c^2$:`, accept: [-0.005], tolerance: 0.0001, explanation: S`$\epsilon/2=(-0.01)/2=-0.005$ (matching $\sqrt{0.99}-1\approx -0.00501$).`, wrongHint: S`Divide $-0.01$ by $2$ and keep the minus sign.` }
          ],
          completionMessage: S`A potential ratio $\Phi/c^2=-0.005$ gives $g_{00}=0.99$ and a leading clock slowdown of $-0.5\%$.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to recover $\mathbf a\simeq -\nabla\Phi$ from the geodesic equation in a static weak field ($|\Phi|/c^2\ll 1$, $v\ll c$, signature $(+---)$).`,
          [
            S`Write $g_{00}\simeq 1+2\Phi/c^2$ and $g_{ij}\simeq -\delta_{ij}$ with zero time derivatives.`,
            S`Apply $v\ll c$ so the time component $dx^0/d\tau\simeq c$ dominates spatial components in the geodesic equation.`,
            S`Compute $\Gamma^i_{00}=-\tfrac12 g^{ij}\partial_j g_{00}\simeq +\partial_i\Phi/c^2$ using $g^{ij}\simeq -\delta^{ij}$.`,
            S`Substitute into $d^2x^i/d\tau^2+\Gamma^i_{00}(dx^0/d\tau)^2\simeq 0$, cancel $c^2$, and obtain $d^2x^i/dt^2\simeq -\partial_i\Phi$.`
          ],
          S`Set up the weak static metric, keep the dominant $dx^0/d\tau\simeq c$ term, compute $\Gamma^i_{00}$, and cancel $c^2$.`
        ),
        flashCards: cards3(
          S`Give the Newtonian-limit form of $g_{00}$ in signature $(+---)$ and its units.`,
          S`$g_{00}\simeq 1+2\Phi/c^2$ (dimensionless), where $\Phi$ has units $\mathrm{m^2/s^2}$ and $\Phi=-GM/r$ outside a spherical mass with $\Phi(\infty)=0$.`,
          S`Why does the Newtonian limit fail for light rays even far from a star where $|\Phi|/c^2\ll 1$?`,
          S`Photons move at $v=c$, so spatial metric perturbations $g_{ij}$ contribute equally alongside $g_{00}$ in the null geodesic equation.`,
          S`How do you estimate the gravitational acceleration magnitude outside a spherical mass in the Newtonian limit?`,
          S`Differentiate $\Phi=-GM/r$ via $\mathbf a=-\nabla\Phi=-(GM/r^2)\hat{\mathbf r}$, giving magnitude $GM/r^2$.`
        )
      },

      'gravity-schwarzschild': {
        hook: { html: S`<p>In Schwarzschild coordinates, the radial metric factor $(1-r_s/r)^{-1}$ blows up straight to infinity at $r=r_s=2GM/c^2$. Yet a freely falling observer crosses $r=r_s$ feeling only finite tidal forces. How do you distinguish a breakdown of the coordinate chart from a genuine physical singularity?</p>` },
        definition: { html: S`<p>Outside an isolated, spherically symmetric, nonrotating, uncharged mass $M$ in vacuum ($\Lambda=0$), signature $(+---)$ with Schwarzschild radius $r_s=2GM/c^2$ (units $\mathrm{m}$) and areal radius $r$ (sphere area $4\pi r^2$), the Schwarzschild exterior line element is $ds^2=(1-r_s/r)c^2dt^2-(1-r_s/r)^{-1}dr^2-r^2(d\theta^2+\sin^2\theta\,d\phi^2)$. For a clock held static at fixed $(r,\theta,\phi)$ with $r>r_s$, $d\tau=\sqrt{1-r_s/r}\,dt$, where $t$ agrees with proper time at $r\to\infty$.</p>` },
        formalDefinitions: [
          {
            term: 'Schwarzschild Exterior Metric (+---)',
            symbol: S`$ds^2 = \left(1-\dfrac{r_s}{r}\right)c^2dt^2 - \left(1-\dfrac{r_s}{r}\right)^{-1}dr^2 - r^2 d\Omega^2$`,
            definition: S`Unique spherically symmetric vacuum solution (Birkhoff's theorem) with $r_s=2GM/c^2$ and $d\Omega^2=d\theta^2+\sin^2\theta\,d\phi^2$. Valid strictly outside the mass ($r>r_s$ for static Schwarzschild coordinates).`
          },
          {
            term: 'Static Clock-Rate Factor',
            symbol: S`$\dfrac{d\tau}{dt} = \sqrt{1 - \dfrac{r_s}{r}} \quad (r > r_s)$`,
            definition: S`Dimensionless ratio comparing proper time $\tau$ of an accelerated clock held at fixed areal radius $r>r_s$ to Schwarzschild coordinate time $t$ (proper time of a static clock at infinity).`
          }
        ],
        stuckGuide: { html: S`<p>Check domain and interpretation: (1) confirm $r>r_s$ before holding a clock at constant $r$; (2) remember $r$ is the areal radius ($A=4\pi r^2$), rather than proper radial distance $\int(1-r_s/r)^{-1/2}dr$; (3) distinguish the coordinate singularity at $r=r_s$ from the physical curvature singularity at $r=0$.</p>` },
        selfStudyGuide: guide(
          'Using the Schwarzschild Metric Within Its Valid Domain',
          'Check symmetry assumptions, domain $r>r_s$, and observer worldlines before plugging in numbers.',
          S`<p>Compute static clock-rate ratios in the Schwarzschild exterior, relate areal radius to surface area, and distinguish coordinate singularities from curvature singularities.</p>`,
          S`<ol><li>Verify the source is vacuum exterior, isolated, spherically symmetric, and nonrotating (with $\Lambda=0$).</li><li>Confirm $r>r_s=2GM/c^2$ so $1-r_s/r>0$ and static worldlines remain timelike.</li><li>Set $dr=d\theta=d\phi=0$ to obtain $d\tau/dt=\sqrt{1-r_s/r}$.</li><li>To compare two held clocks at $r_1$ and $r_2$, form the ratio $d\tau_1/d\tau_2=\sqrt{(1-r_s/r_1)/(1-r_s/r_2)}$.</li></ol>`,
          S`<p>Far from the mass ($r\gg r_s$), $\sqrt{1-r_s/r}\simeq 1-r_s/(2r)=1-GM/(rc^2)=1+\Phi/c^2$, recovering the exact weak-field clock shift. As $r\to r_s^+$, $d\tau/dt\to 0$ for held clocks.</p>`,
          S`<p>The Schwarzschild exterior formula fails inside the matter distribution of a star (where $T_{\mu\nu}\neq 0$), for rotating sources (requiring the Kerr metric), for charged sources (Reissner-Nordstrom), or in expanding cosmological backgrounds.</p>`
        ),
        universityWalkthrough: walkthrough(
          'Areal Radius, Held Clocks, and Singularities',
          'Every coordinate in the Schwarzschild metric carries a precise geometric meaning.',
          S`<p>Setting $dt=dr=0$ leaves $ds^2=-r^2(d\theta^2+\sin^2\theta\,d\phi^2)$, showing that spheres of constant $(t,r)$ carry exact surface area $4\pi r^2$. Meanwhile, setting $dt=d\theta=d\phi=0$ shows that radial proper distance between $r_1$ and $r_2$ exceeds $r_2-r_1$ because $(1-r_s/r)^{-1/2}>1$. Coordinate divergence at $r=r_s$ disappears in Eddington-Finkelstein or Kruskal coordinates, whereas the Kretschmann invariant $R_{\mu\nu\rho\sigma}R^{\mu\nu\rho\sigma}=12r_s^2/r^6$ stays finite at $r=r_s$ and blows up only at $r=0$.</p>`,
          S`<ol><li>Set $dr=d\theta=d\phi=0$ in the Schwarzschild line element to get $ds^2=(1-r_s/r)c^2dt^2$.</li><li>Divide by $c^2$ and take the positive root for $r>r_s$: $\Delta\tau=\Delta t\sqrt{1-r_s/r}$.</li><li>Check that for $r=\frac{25}{9}r_s$, $r_s/r=9/25$, $1-r_s/r=16/25$, and $\sqrt{16/25}=4/5=0.8$.</li></ol>`,
          S`<p>Remember that a static clock at fixed $r>r_s$ must fire rockets to resist falling; it is accelerated rather than freely falling.</p>`
        ),
        cliffhanger: {
          question: 'Classical fields and curved spacetime remain deterministic geometries. Next, how do quantum states replace sharp trajectories with normalized vectors, complex amplitudes, and probabilistic measurements?',
          targetModuleId: 'landau-quantum-statistical',
          targetTopicId: 'quantum-states-amplitudes',
          label: 'Open Quantum States and Amplitudes'
        },
        exercises: [
          {
            difficulty: 'medium',
            question: S`What is the physical nature of the divergence of $g_{rr}=-(1-r_s/r)^{-1}$ at $r=r_s$ in standard Schwarzschild coordinates?`,
            options: [
              S`A physical curvature singularity where tidal forces become infinite.`,
              S`A coordinate singularity of Schwarzschild coordinates; curvature invariants remain finite at $r=r_s$.`,
              S`A sign that Newton's law replaces general relativity at $r=r_s$.`,
              S`Proof that a sphere at $r=r_s$ has zero surface area.`
            ],
            correctIndex: 1,
            hint: S`<p>Check the Kretschmann curvature scalar $12r_s^2/r^6$ at $r=r_s>0$.</p>`,
            correctExplanation: S`Curvature invariants such as $R_{\mu\nu\rho\sigma}R^{\mu\nu\rho\sigma}=12r_s^2/r^6$ stay finite at $r=r_s$ (equal to $12/r_s^4$) and diverge only at $r=0$.`,
            wrongExplanations: {
              0: S`The true curvature singularity sits at $r=0$, not at the horizon $r=r_s$.`,
              2: S`At $r=r_s$, gravity is strictly strong-field and far outside the Newtonian limit.`,
              3: S`The surface area of the sphere at $r=r_s$ is $4\pi r_s^2>0$.`
            }
          },
          {
            difficulty: 'medium',
            question: S`A clock is held stationary at $r=4r_s$ in the Schwarzschild exterior ($r_s=2GM/c^2$). Which expression gives its clock-rate factor $d\tau/dt$ relative to Schwarzschild coordinate time?`,
            options: [
              S`$1/2$`,
              S`$3/4$`,
              S`$\sqrt{3}/2$`,
              S`$2/\sqrt{3}$`
            ],
            correctIndex: 2,
            hint: S`<p>Evaluate $\sqrt{1-r_s/(4r_s)}$.</p>`,
            correctExplanation: S`$d\tau/dt=\sqrt{1-1/4}=\sqrt{3/4}=\sqrt{3}/2$.`,
            wrongExplanations: {
              0: S`$1/2$ equals $\sqrt{1/4}$, forgetting to subtract from $1$.`,
              1: S`$3/4$ equals $1-r_s/r=(d\tau/dt)^2$, omitting the square root.`,
              3: S`$2/\sqrt{3}$ is the reciprocal $dt/d\tau>1$, inverting the held-clock slowdown.`
            }
          }
        ],
        freeResponse: [
          {
            difficulty: 'medium',
            question: S`A clock is held stationary at $r=\frac{25}{9}r_s$ in the Schwarzschild exterior. During $10\,\mathrm s$ of Schwarzschild coordinate time $t$, enter its elapsed proper time $\Delta\tau$ in seconds.`,
            accept: [8],
            placeholder: 'Enter seconds',
            hint: S`<p>Compute $r_s/r=9/25$, subtract from $1$, take the square root, and multiply by $10\,\mathrm s$.</p>`,
            explanation: S`$1-r_s/r=1-9/25=16/25$, so $d\tau/dt=4/5=0.8$ and $\Delta\tau=10(0.8)=8\,\mathrm s$.`,
            solution: S`$\Delta\tau=10\sqrt{1-9/25}=10\sqrt{16/25}=10(4/5)=8\,\mathrm s$.`
          }
        ],
        strategySelect: {
          difficulty: 'medium',
          scenario: S`You are asked to calculate the clock-rate ratio between two clocks held stationary at radii $r_1=2r_s$ and $r_2=4r_s$ outside a nonrotating spherical black hole.`,
          options: [
            S`Compute $d\tau_1/d\tau_2=\sqrt{(1-r_s/r_1)/(1-r_s/r_2)}$ because both clocks share the same coordinate time interval $dt$.`,
            S`Use the flat special-relativistic factor $\sqrt{1-v^2/c^2}$ with $v=0$ to declare their rates equal.`,
            S`Take the simple radius ratio $r_1/r_2=1/2$.`,
            S`Apply the weak-field formula directly at $r=2r_s$ without checking $r_s/r\ll 1$.`
          ],
          correctIndex: 0,
          explanation: S`Setting $dr=d\theta=d\phi=0$ gives $d\tau_i=\sqrt{1-r_s/r_i}\,dt$; taking the ratio eliminates coordinate time $dt$ cleanly.`,
          wrongExplanations: {
            1: S`Zero coordinate velocity does not remove gravitational redshift in curved spacetime.`,
            2: S`Clock rates follow $\sqrt{1-r_s/r}$ rather than linear proportionality in $r$.`,
            3: S`At $r=2r_s$, $r_s/r=0.5$ is not small compared to $1$, so the exact Schwarzschild factor is required.`
          }
        },
        fadedExamples: {
          difficulty: 'medium',
          problem: S`A clock is held stationary at $r=\frac{25}{16}r_s$ in the Schwarzschild exterior during $\Delta t=15\,\mathrm s$ of coordinate time. Compute its elapsed proper time $\Delta\tau$.`,
          steps: [
            { given: S`Confirm domain: $r/r_s=25/16>1$, so a static worldline exists in Schwarzschild coordinates.` },
            { prompt: S`Enter $1-r_s/r$ as a decimal or fraction:`, accept: [0.36, '9/25'], tolerance: 0.001, explanation: S`$1-16/25=9/25=0.36$.`, wrongHint: S`Invert $r/r_s=25/16$ to get $r_s/r=16/25$, then subtract from $1$.` },
            { given: S`Take the square root: $d\tau/dt=\sqrt{9/25}=3/5=0.6$.` },
            { prompt: S`Enter the elapsed proper time $\Delta\tau$ in seconds:`, accept: [9], explanation: S`$\Delta\tau=15\times 0.6=9\,\mathrm s$.`, wrongHint: S`Multiply coordinate time $15\,\mathrm s$ by $0.6$.` }
          ],
          completionMessage: S`At $r=\frac{25}{16}r_s$, the held clock records $9\,\mathrm s$ during $15\,\mathrm s$ of coordinate time at infinity.`
        },
        stepBuilder: stepList(
          'medium',
          S`Order the steps to compute the elapsed proper time of a clock held at fixed $r>r_s$ in the Schwarzschild exterior.`,
          [
            S`Verify the source is isolated, spherically symmetric, nonrotating vacuum with $r>r_s=2GM/c^2$.`,
            S`Impose the static-clock condition $dr=d\theta=d\phi=0$ in the Schwarzschild line element.`,
            S`Obtain $ds^2=(1-r_s/r)c^2dt^2>0$ and extract $d\tau=\sqrt{1-r_s/r}\,dt$.`,
            S`Multiply $\sqrt{1-r_s/r}$ by the coordinate time interval $\Delta t$ (normalized to a static clock at infinity).`
          ],
          S`Check domain and symmetry, set spatial differentials to zero, take the positive root, and multiply by $\Delta t$.`
        ),
        flashCards: cards3(
          S`Give the Schwarzschild exterior clock-rate factor for a static clock at $r>r_s=2GM/c^2$.`,
          S`$d\tau/dt=\sqrt{1-r_s/r}$, where $t$ agrees with proper time for a static observer at $r\to\infty$.`,
          S`Why is $r$ in the Schwarzschild metric called the areal radius rather than radial distance?`,
          S`A sphere of constant $(t,r)$ has surface area $4\pi r^2$, whereas proper radial distance involves integrating $(1-r_s/r)^{-1/2}\,dr$.`,
          S`How do you show that $r=r_s$ is a coordinate singularity rather than a physical curvature singularity?`,
          S`Evaluate a coordinate-invariant curvature scalar such as $R_{\mu\nu\rho\sigma}R^{\mu\nu\rho\sigma}=12r_s^2/r^6$, which stays finite at $r=r_s$ and diverges only at $r=0$.`
        )
      }
    }
  };

  Object.keys(DATA).forEach(moduleId => {
    const mod = window.MATH_MODULES.find(m => m.id === moduleId);
    if (!mod || !Array.isArray(mod.topics)) return;
    const topicMap = DATA[moduleId];

    mod.topics.forEach(topic => {
      if (topic.__enrichedLandau2) return;
      const patch = topicMap[topic.id];
      if (!patch) return;

      if (!topic.hook && patch.hook) topic.hook = patch.hook;
      if (!topic.definition && patch.definition) topic.definition = patch.definition;
      if ((!topic.formalDefinitions || !topic.formalDefinitions.length) && patch.formalDefinitions) {
        topic.formalDefinitions = patch.formalDefinitions;
      }
      if (!topic.stuckGuide && patch.stuckGuide) topic.stuckGuide = patch.stuckGuide;
      if (!topic.selfStudyGuide && patch.selfStudyGuide) topic.selfStudyGuide = patch.selfStudyGuide;
      if (!topic.universityWalkthrough && patch.universityWalkthrough) topic.universityWalkthrough = patch.universityWalkthrough;
      if (!topic.cliffhanger && patch.cliffhanger) topic.cliffhanger = patch.cliffhanger;

      if (!Array.isArray(topic.exercises)) topic.exercises = [];
      if (Array.isArray(patch.exercises) && topic.exercises.length < 2) {
        const needed = 2 - topic.exercises.length;
        topic.exercises.push(...patch.exercises.slice(0, needed));
      }

      if (!Array.isArray(topic.freeResponse)) topic.freeResponse = [];
      if (Array.isArray(patch.freeResponse) && topic.freeResponse.length < 2) {
        const needed = 2 - topic.freeResponse.length;
        topic.freeResponse.push(...patch.freeResponse.slice(0, needed));
      }

      if ((!topic.strategySelect || !topic.strategySelect.length) && patch.strategySelect) {
        topic.strategySelect = [patch.strategySelect];
      }
      if ((!topic.fadedExamples || !topic.fadedExamples.length) && patch.fadedExamples) {
        topic.fadedExamples = [patch.fadedExamples];
      }
      if ((!topic.stepBuilder || !topic.stepBuilder.length) && patch.stepBuilder) {
        topic.stepBuilder = [patch.stepBuilder];
      }
      if ((!topic.flashCards || !topic.flashCards.length) && patch.flashCards) {
        topic.flashCards = patch.flashCards;
      }

      topic.__enrichedLandau2 = true;
    });
  });
})();
