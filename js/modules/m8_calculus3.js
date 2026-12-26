/* ============================================================
   MODULE 8: Calculus 3 : Multivariable Calculus (3 topics)
   ============================================================ */
(function() {
if (!window.MATH_MODULES) window.MATH_MODULES = [];
const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;
// The shaded region and each vertical slice share the same boundary geometry.
const integralRegion = (() => {
  const curves = [
    [[100, 160], [140, 60], [200, 80]],
    [[200, 80], [260, 100], [280, 140]]
  ];
  const start = curves[0][0];
  const end = curves[1][2];
  const path = `M ${start.join(' ')} ${curves.map(([, control, tip]) => `Q ${control.join(' ')} ${tip.join(' ')}`).join(' ')}`;
  const curveY = x => {
    const [p0, p1, p2] = curves.find(points => x >= points[0][0] && x <= points[2][0]);
    // Solve the monotone quadratic Bezier's x(t), then evaluate its y(t).
    const a = p0[0] - 2 * p1[0] + p2[0];
    const b = 2 * (p1[0] - p0[0]);
    const c = p0[0] - x;
    const t = a === 0 ? -c / b : -2 * c / (b + Math.sqrt(b * b - 4 * a * c));
    return (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1];
  };
  const chordY = x => start[1] + (x - start[0]) * (end[1] - start[1]) / (end[0] - start[0]);
  const slices = [120, 150, 180, 210, 240, 260].map(x =>
    `<line data-region-slice="true" x1="${x}" y1="${chordY(x).toFixed(3)}" x2="${x}" y2="${curveY(x).toFixed(3)}" stroke="#10b981" stroke-width="1" opacity="0.55"/>`
  ).join('\n  ');
  return `<path data-region-boundary="true" d="${path} Z" fill="rgba(59,130,246,0.15)" stroke="none"/>
  ${slices}
  <path data-region-curve="true" d="${path}" fill="none" stroke="#3b82f6" stroke-width="2"/>
  <line data-region-chord="true" x1="${start[0]}" y1="${start[1]}" x2="${end[0]}" y2="${end[1]}" stroke="#3b82f6" stroke-width="1.5" stroke-dasharray="3,3"/>`;
})();

window.MATH_MODULES.push({
id: 'calculus3',
order: 13,
title: 'Calculus 3B: Vector Calculus',
description: 'Study vectors in space, partial derivatives, multiple integrals, motion along curves, vector fields, and line integrals, building on Calculus 3A: Vectors, Partials, and Multiple Integrals.',
topics: [

/* TOPIC 8.1: Vectors & Geometry in Space */
{
  id: 'vectors-space',
  title: 'Vectors, Dot Product & Cross Product',
  description: 'Vectors represent quantities with magnitude and direction: forces, velocities, displacements. Operations on vectors extend algebra to multiple dimensions.',
  prereqRecap: [
    { term: 'Coordinate Plane', definition: 'Points $(x,y)$ in 2D. Extended to $(x,y,z)$ in 3D.' },
    { term: 'Pythagorean Theorem', definition: 'In a right triangle: $a^2 + b^2 = c^2$. In 3D: $|\\mathbf{v}| = \\sqrt{x^2+y^2+z^2}$.' },
    { term: 'Trigonometry', definition: '$\\cos\\theta$ relates adjacent side to hypotenuse.' }
  ],
  whyExists: { html: `
    <p><strong>Role of vectors.</strong> A scalar specifies magnitude alone, whereas a vector specifies both magnitude and direction. Force, velocity, electric fields, and gradients are vector quantities throughout physics and engineering.</p>
    ${WHY('Dot product vs. cross product', '<p>The <strong>dot product</strong> $\\mathbf{a} \\cdot \\mathbf{b} = |\\mathbf{a}||\\mathbf{b}|\\cos\\theta$ returns a scalar used for angles and projections. The <strong>cross product</strong> $\\mathbf{a} \\times \\mathbf{b}$ in $\\mathbb{R}^3$ returns a vector perpendicular to both factors with magnitude $|\\mathbf{a}||\\mathbf{b}|\\sin\\theta$, equal to the area of the spanned parallelogram.</p>')}
  ` },
  concept: { html: `
    <h4>Linear motion in space</h4>
    <p>An object leaves $(1, 2, 0)$ with constant velocity $\\langle 2, 1, 2 \\rangle$ m/s, giving position $(1 + 2t,\\ 2 + t,\\ 2t)$ after $t$ seconds and $(7, 5, 6)$ at $t = 3$. Its speed equals the magnitude of the velocity vector, $\\sqrt{2^2 + 1^2 + 2^2} = 3$ m/s, corresponding to a displacement of $9$ m in $3$ seconds.</p>

<div class="math-diagram">
<svg viewBox="0 0 350 280" width="350" height="280" xmlns="http://www.w3.org/2000/svg">
  <line x1="175" y1="250" x2="175" y2="30" stroke="#94a3b8" stroke-width="1.5"/>
  <polygon points="175,30 170,40 180,40" fill="#94a3b8"/>
  <text x="182" y="28" fill="#94a3b8" font-size="12" font-family="Inter,sans-serif">z</text>
  <line x1="175" y1="180" x2="320" y2="230" stroke="#94a3b8" stroke-width="1.5"/>
  <polygon points="320,230 310,225 312,233" fill="#94a3b8"/>
  <text x="325" y="235" fill="#94a3b8" font-size="12" font-family="Inter,sans-serif">y</text>
  <line x1="175" y1="180" x2="40" y2="230" stroke="#94a3b8" stroke-width="1.5"/>
  <polygon points="40,230 50,225 48,233" fill="#94a3b8"/>
  <text x="28" y="235" fill="#94a3b8" font-size="12" font-family="Inter,sans-serif">x</text>
  <line x1="175" y1="180" x2="250" y2="120" stroke="#3b82f6" stroke-width="2.5"/>
  <polygon points="250,120 239.7,123.1 244.7,129.4" fill="#3b82f6"/>
  <line x1="250" y1="120" x2="250" y2="230" stroke="#ef4444" stroke-width="1" stroke-dasharray="3,3"/>
  <line x1="141.25" y1="192.5" x2="250" y2="230" stroke="#10b981" stroke-width="1" stroke-dasharray="3,3"/>
  <line x1="283.75" y1="217.5" x2="250" y2="230" stroke="#10b981" stroke-width="1" stroke-dasharray="3,3"/>
  <circle cx="250" cy="120" r="4" fill="#f59e0b"/>
  <text x="258" y="115" fill="#f59e0b" font-size="11" font-family="Inter,sans-serif">(x, y, z)</text>
  <text x="175" y="17" fill="#e2e8f0" font-size="11" text-anchor="middle" font-family="Inter,sans-serif">3D coordinate system</text>
</svg>
</div>
<p class="math-diagram-label">Right-handed axes. Go x along the x axis, y parallel to the y axis, then z straight up to reach the point.</p>

    <div class="callout callout-key"><h4>Vector Operations</h4>
    <p>$\\mathbf{v} = \\langle v_1, v_2, v_3 \\rangle$. Magnitude: $|\\mathbf{v}| = \\sqrt{v_1^2 + v_2^2 + v_3^2}$.</p>
    <ul>
      <li><strong>Addition:</strong> $\\mathbf{u} + \\mathbf{v} = \\langle u_1+v_1, u_2+v_2, u_3+v_3 \\rangle$</li>
      <li><strong>Scalar Multiplication:</strong> $c\\mathbf{v} = \\langle cv_1, cv_2, cv_3 \\rangle$</li>
      <li><strong>Dot Product:</strong> $\\mathbf{u} \\cdot \\mathbf{v} = u_1v_1 + u_2v_2 + u_3v_3 = |\\mathbf{u}||\\mathbf{v}|\\cos\\theta$</li>
      <li><strong>Cross Product:</strong> $\\mathbf{u} \\times \\mathbf{v} = \\langle u_2v_3-u_3v_2, u_3v_1-u_1v_3, u_1v_2-u_2v_1 \\rangle$</li>
    </ul></div>
    <div class="callout callout-key"><h4>Key Properties</h4>
    <ul>
      <li>$\\mathbf{u} \\cdot \\mathbf{v} = 0 \\iff \\mathbf{u} \\perp \\mathbf{v}$ (perpendicular/orthogonal)</li>
      <li>$\\mathbf{u} \\times \\mathbf{v} = \\mathbf{0} \\iff \\mathbf{u} \\parallel \\mathbf{v}$ (parallel)</li>
      <li>$|\\mathbf{u} \\times \\mathbf{v}|$ = area of parallelogram formed by $\\mathbf{u}$ and $\\mathbf{v}$</li>
      <li><strong>Projection:</strong> $\\text{proj}_{\\mathbf{a}} \\mathbf{b} = \\frac{\\mathbf{a} \\cdot \\mathbf{b}}{|\\mathbf{a}|^2} \\mathbf{a}$</li>
    </ul></div>
    <div class="callout callout-key"><h4>Lines in 3D</h4>
    <p>A line through point $P_0 = (x_0, y_0, z_0)$ in direction $\\mathbf{v} = \\langle a, b, c \\rangle$:</p>
    <p><strong>Parametric:</strong> $x = x_0 + at,\\ y = y_0 + bt,\\ z = z_0 + ct$</p>
    <p><strong>Vector:</strong> $\\mathbf{r}(t) = \\mathbf{r}_0 + t\\mathbf{v}$</p>
    <p>The linear motion above corresponds to $\\mathbf{r}_0 = \\langle 1, 2, 0 \\rangle$ and $\\mathbf{v} = \\langle 2, 1, 2 \\rangle$.</p></div>
    <h4>Planes from a normal vector</h4>
    <p>Consider the plane through $(1, 2, 0)$ perpendicular to the normal vector $\\mathbf{n} = \\langle 2, 1, 2 \\rangle$. A point $(x, y, z)$ lies in this plane if and only if the displacement vector $\\langle x - 1, y - 2, z \\rangle$ is orthogonal to $\\mathbf{n}$, meaning $2(x - 1) + 1(y - 2) + 2(z - 0) = 0$, or $2x + y + 2z = 4$. The coefficients of $x$, $y$, and $z$ in the standard plane equation are the components of a normal vector.</p>
    <div class="callout callout-key"><h4>Planes in 3D</h4>
    <p>A plane through $(x_0, y_0, z_0)$ with normal vector $\\mathbf{n} = \\langle a, b, c \\rangle$:</p>
    <p>$$a(x - x_0) + b(y - y_0) + c(z - z_0) = 0$$</p>
    <p>Standard form: $ax + by + cz = d$. The normal vector $\\mathbf{n}$ is perpendicular to the plane.</p>
    <p>Distance from point $(x_1,y_1,z_1)$ to plane $ax+by+cz=d$: $\\frac{|ax_1+by_1+cz_1-d|}{\\sqrt{a^2+b^2+c^2}}$</p>
    <p>The distance from a point to a plane equals the scalar projection of a displacement vector from the plane to that point onto the unit normal vector. For $(7, 5, 6)$ and $2x + y + 2z = 4$, the distance is $\\frac{|14 + 5 + 12 - 4|}{3} = 9$ m, matching the displacement along $\\mathbf{n}$.</p></div>
  ` },
  definition: { html: `<p><strong>Vector:</strong> An object with magnitude and direction in $\\mathbb{R}^n$.</p><p><strong>Unit Vector:</strong> $\\hat{\\mathbf{v}} = \\frac{\\mathbf{v}}{|\\mathbf{v}|}$, magnitude 1.</p>` },
  examples: [{
    title: 'Dot and Cross Products',
    problem: 'For $\\mathbf{u} = \\langle 1, 2, 3 \\rangle$ and $\\mathbf{v} = \\langle 4, -1, 2 \\rangle$, find $\\mathbf{u} \\cdot \\mathbf{v}$ and $\\mathbf{u} \\times \\mathbf{v}$.',
    steps: [
      { title: 'Dot product', content: '$1(4) + 2(-1) + 3(2) = 4 - 2 + 6 = 8$.', why: 'Multiply corresponding components and sum.' },
      { title: 'Cross product', content: '$\\langle 2(2)-3(-1), 3(4)-1(2), 1(-1)-2(4) \\rangle = \\langle 7, 10, -9 \\rangle$.', why: 'Use the determinant formula or component formula.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a plane in 3D?', back: 'A flat surface defined by a point and a normal vector: $\\mathbf{n} \\cdot (\\mathbf{r} - \\mathbf{r}_0) = 0$, or $ax + by + cz = d$. The normal vector $\\langle a, b, c \\rangle$ is perpendicular to the plane.' },
      { type: 'how', front: 'How to find the equation of a plane?', back: 'Need: a point on the plane and a normal vector. If the point is $(x_0, y_0, z_0)$ and the normal is $\\langle a, b, c \\rangle$: $a(x-x_0)+b(y-y_0)+c(z-z_0)=0$.' },
      { type: 'why', front: 'Why are planes important in multivariate calculus?', back: 'The tangent plane is the 3D analog of the tangent line. It is the best linear approximation to a surface at a point. The gradient vector is normal to level surfaces.' }
    ],
    exercises: [
    { difficulty: 'easy', question: '$|\\langle 3, 4 \\rangle| = $?', options: ['$7$', '$5$', '$25$', '$1$'], correctIndex: 1, hint: '<p>$|\\mathbf{v}| = \\sqrt{v_1^2 + v_2^2}$.</p>', correctExplanation: '$\\sqrt{9 + 16} = \\sqrt{25} = 5$.', wrongExplanations: { 0: '$3 + 4 = 7$ is the sum, not the magnitude.', 2: '$25 = 5^2$. Take the square root.', 3: 'That would be a unit vector, but this vector is not unit.' } },
    { difficulty: 'easy', question: '$\\langle 1, 0, 0 \\rangle \\cdot \\langle 0, 1, 0 \\rangle = $?', options: ['$1$', '$0$', '$-1$', '$\\langle 0,0,1 \\rangle$'], correctIndex: 1, hint: '<p>These are perpendicular standard basis vectors.</p>', correctExplanation: '$1(0) + 0(1) + 0(0) = 0$. Perpendicular vectors have dot product 0.', wrongExplanations: { 0: 'These vectors are perpendicular, so their dot product is 0, not 1.', 2: 'Zero, not $-1$. They are orthogonal but not anti-parallel.', 3: 'That is the cross product $\\mathbf{i} \\times \\mathbf{j} = \\mathbf{k}$, not the dot product.' } },
    { difficulty: 'medium', question: 'The angle between $\\langle 1,1 \\rangle$ and $\\langle 1,0 \\rangle$ is:', options: ['$0°$', '$30°$', '$45°$', '$90°$'], correctIndex: 2, hint: '<p>$\\cos\\theta = \\frac{\\mathbf{u} \\cdot \\mathbf{v}}{|\\mathbf{u}||\\mathbf{v}|}$.</p>', correctExplanation: '$\\cos\\theta = \\frac{1}{\\sqrt{2} \\cdot 1} = \\frac{1}{\\sqrt{2}}$. $\\theta = 45°$.', wrongExplanations: { 0: 'The vectors point in different directions, not the same.', 1: '$\\cos 30° = \\sqrt{3}/2 \\neq 1/\\sqrt{2}$.', 3: '$\\cos 90° = 0$, but the dot product is 1, not 0.' } },
    { difficulty: 'medium', question: '$\\langle 1,0,0 \\rangle \\times \\langle 0,1,0 \\rangle = $?', options: ['$\\langle 0,0,1 \\rangle$', '$\\langle 0,0,-1 \\rangle$', '$\\langle 1,1,0 \\rangle$', '$0$'], correctIndex: 0, hint: '<p>$\\mathbf{i} \\times \\mathbf{j} = \\mathbf{k}$.</p>', correctExplanation: '$\\langle 0\\cdot0-0\\cdot1, 0\\cdot0-1\\cdot0, 1\\cdot1-0\\cdot0 \\rangle = \\langle 0,0,1 \\rangle$.', wrongExplanations: { 1: 'Right-hand rule: $\\mathbf{i} \\times \\mathbf{j} = +\\mathbf{k}$, not $-\\mathbf{k}$.', 2: 'Cross product is perpendicular to both inputs. $\\langle 1,1,0 \\rangle$ is not.', 3: 'Cross product of non-parallel vectors is nonzero.' } },
    { difficulty: 'hard', question: 'Area of the parallelogram formed by $\\langle 2,0,0 \\rangle$ and $\\langle 0,3,0 \\rangle$:', options: ['$5$', '$6$', '$\\sqrt{13}$', '$0$'], correctIndex: 1, hint: '<p>Area = $|\\mathbf{u} \\times \\mathbf{v}|$.</p>', correctExplanation: '$\\langle 2,0,0 \\rangle \\times \\langle 0,3,0 \\rangle = \\langle 0,0,6 \\rangle$. $|\\langle 0,0,6 \\rangle| = 6$.', wrongExplanations: { 0: '$2 + 3 = 5$ is not the area formula.', 2: 'The cross product gives $\\langle 0,0,6 \\rangle$, magnitude 6, not $\\sqrt{13}$.', 3: 'Non-parallel vectors form a nonzero parallelogram.' } },
    { difficulty: 'hard', question: 'Project $\\mathbf{b} = \\langle 3,4 \\rangle$ onto $\\mathbf{a} = \\langle 1,0 \\rangle$:', options: ['$\\langle 3,0 \\rangle$', '$\\langle 0,4 \\rangle$', '$\\langle 3,4 \\rangle$', '$\\langle 4,0 \\rangle$'], correctIndex: 0, hint: '<p>$\\text{proj}_{\\mathbf{a}} \\mathbf{b} = \\frac{\\mathbf{a} \\cdot \\mathbf{b}}{|\\mathbf{a}|^2} \\mathbf{a}$.</p>', correctExplanation: '$\\frac{3(1)+4(0)}{1} \\langle 1,0 \\rangle = 3\\langle 1,0 \\rangle = \\langle 3,0 \\rangle$.', wrongExplanations: { 1: '$\\langle 0,4 \\rangle$ is the component perpendicular to $\\mathbf{a}$, not the projection.', 2: 'The projection cannot equal $\\mathbf{b}$ unless $\\mathbf{b}$ is parallel to $\\mathbf{a}$.', 3: 'The dot product is 3, not 4.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: '$|\\langle 0, 3, 4 \\rangle| =$?', accept: [5, '5'], placeholder: 'Enter a number', explanation: '$\\sqrt{0+9+16} = 5$.' },
    { difficulty: 'easy', question: '$\\langle 1,2 \\rangle + \\langle 3,4 \\rangle =$?', accept: ['<4,6>', '(4,6)', '4,6'], placeholder: '<a,b>', explanation: 'Component-wise: $\\langle 4, 6 \\rangle$.' },
    { difficulty: 'medium', question: '$\\langle 1,2,3 \\rangle \\cdot \\langle 4,5,6 \\rangle =$?', accept: [32, '32'], placeholder: 'Enter a number', explanation: '$4+10+18 = 32$.' },
    { difficulty: 'medium', question: 'Find the unit vector in the direction of $\\langle 3, 4 \\rangle$:', accept: ['<3/5,4/5>', '(3/5,4/5)', '<0.6,0.8>'], placeholder: '<a,b>', explanation: '$|\\langle 3,4 \\rangle| = 5$. Unit: $\\langle 3/5, 4/5 \\rangle$.' },
    { difficulty: 'hard', question: 'Two nonzero vectors have dot product 0. Are they parallel or perpendicular?', accept: ['perpendicular', 'orthogonal'], placeholder: 'parallel or perpendicular', explanation: 'For nonzero vectors, $\\mathbf{u} \\cdot \\mathbf{v} = 0$ means the angle between them is $90^\\circ$. The zero vector has dot product zero with every vector, but has no direction.' },
    { difficulty: 'hard', question: 'A triangle has the corners $A(1, 1, 1)$, $B(2, 3, 3)$, and $C(5, 8, 5)$. What is the cosine of its angle at $A$? Give a fraction.', accept: ['26/27'], placeholder: 'e.g. 1/7', hint: '<p>Both edge vectors must start at the corner of the angle.</p>', explanation: '$\\vec{AB} = \\langle 1, 2, 2 \\rangle$ has length 3, and $\\vec{AC} = \\langle 4, 7, 4 \\rangle$ has length 9. So $\\cos A = \\frac{\\vec{AB} \\cdot \\vec{AC}}{|\\vec{AB}||\\vec{AC}|}$, which is $\\frac{26}{3 \\cdot 9} = \\frac{26}{27}$.' },
    { difficulty: 'easy', question: 'Three forces act on a hook, in newtons: $\\langle 12, 5 \\rangle$, $\\langle -7, 9 \\rangle$, and $\\langle 4, -3 \\rangle$. What is the $x$-component of their sum, in newtons?', accept: [9], placeholder: 'e.g. 1', hint: '<p>Add only the components that point in the asked direction.</p>', explanation: 'Add the first components: $12 - 7 + 4 = 9$ newtons.' },
    { difficulty: 'medium', question: 'A drone flies the leg $\\langle 4, 15, 6 \\rangle$ and then the leg $\\langle 6, 5, 14 \\rangle$, both in meters. How far is it from its starting point, in meters?', accept: [30], tolerance: 0.001, placeholder: 'Number', hint: '<p>Add the two legs before you take a length.</p>', explanation: 'The total displacement is $\\langle 10, 20, 20 \\rangle$. Its length is $\\sqrt{100 + 400 + 400} = 30$ meters.' },
    { difficulty: 'easy', question: '$\\langle 3, 0, -2 \\rangle \\cdot \\langle 4, 7, 5 \\rangle =$?', accept: [2], placeholder: 'Number', hint: '<p>Multiply matching components, then add.</p>', explanation: 'The middle product is 0 because one factor is 0. The other two give $12 - 10 = 2$.' },
    { difficulty: 'medium', question: 'For which positive $k$ does the vector $\\langle 2, 3, k \\rangle$ have length 7?', accept: [6], placeholder: 'Number', hint: '<p>Square the length formula to remove the root.</p>', explanation: 'The square of the length gives $13 + k^2 = 49$, so $k^2 = 36$ and $k = \\sqrt{36} = 6$.' },
    { difficulty: 'medium', question: 'A plane flies with the velocity $\\langle 260, 0 \\rangle$ km/h through the air. Over the ground it moves with $\\langle 236, 32 \\rangle$ km/h. The wind makes the difference. What is the speed of the wind, in km/h?', accept: [40], placeholder: 'Number', hint: '<p>The wind is the difference of the two velocities.</p>', explanation: 'The wind is the ground velocity minus the velocity through the air, $\\langle -24, 32 \\rangle$. Its speed is $\\sqrt{576 + 1024} = 40$ km/h.' },
    { difficulty: 'hard', question: 'Two sides of a triangle start at the same corner and are $\\vec u = \\langle 1, 2, 2 \\rangle$ and $\\vec v = \\langle 2, 1, -2 \\rangle$. What is the area of the triangle?', accept: ['9/2', '4.5'], placeholder: 'e.g. 7/4', hint: '<p>A cross product gives the area of a parallelogram.</p>', explanation: '$\\vec u \\times \\vec v = \\langle -6, 6, -3 \\rangle$ has length 9. The triangle is half of the parallelogram, so its area is half of 9, which is $\\frac{9}{2}$.' },
    { difficulty: 'hard', question: 'A line goes through $A(1, 1, 1)$ in the direction $\\langle 1, 2, 2 \\rangle$. How far is the point $P(6, 5, -1)$ from the line?', accept: [6], placeholder: 'Number', hint: '<p>Split the vector to the point into a part along the line and a part across it.</p>', explanation: '$\\vec{AP} = \\langle 5, 4, -2 \\rangle$. Its part along the line is $1$ times the direction vector. The part across the line is $\\langle 4, 2, -4 \\rangle$, and its length is $2 \\cdot 3 = 6$.' },
    { difficulty: 'easy', question: '$\\vec u = \\langle 2, 7 \\rangle$ and $\\vec v = \\langle 4, 3 \\rangle$. What is the second component of $3\\vec u - 2\\vec v$?', accept: [15], placeholder: 'Number', hint: '<p>Only the second components matter.</p>', explanation: 'The second component is $3 \\cdot 7 - 2 \\cdot 3 = 15$.' },
    { difficulty: 'medium', question: 'A constant force $\\vec F = \\langle 4, 3, 2 \\rangle$ N moves an object straight from $A(1, 1, 1)$ to $B(6, 3, 4)$, in meters. How much work does the force do, in joules?', accept: [32], placeholder: 'Number', hint: '<p>Work is the dot product of force and displacement.</p>', explanation: 'The displacement is $\\vec{AB} = \\langle 5, 2, 3 \\rangle$. The work is $\\vec F \\cdot \\vec{AB} = 32$ J.' },
    { difficulty: 'hard', question: 'Three edges of a tetrahedron start at one corner: $\\langle 2, 1, 1 \\rangle$, $\\langle 1, 3, 1 \\rangle$, and $\\langle 1, 1, 4 \\rangle$. What is the volume of the tetrahedron?', accept: ['17/6'], placeholder: 'e.g. 11/7', hint: '<p>The triple product gives the volume of a slanted box.</p>', explanation: 'The cross product of the last two edges is $\\langle 11, -3, -2 \\rangle$, and its dot product with the first edge is $17$. The volume is one sixth of the size of this number: $\\frac{17}{6} = \\frac{17}{6}$.' },
    { difficulty: 'easy', question: '$A = (2, 5)$ and $B = (7, 1)$. What is the vector from $B$ back to $A$?', accept: ['<-5,4>', '<-5, 4>', '(-5,4)'], placeholder: 'Vector', hint: '<p>Subtract the start point from the end point.</p>', explanation: 'The vector ends at $A$, so it is $A - B = \\langle 2 - 7, 5 - 1 \\rangle = \\langle -5, 4 \\rangle$.' },
    { difficulty: 'easy', question: 'What is the length of $-3\\langle 3, 4 \\rangle$?', accept: [15], placeholder: 'Number', hint: '<p>A number in front stretches the length by its size.</p>', explanation: '$\\langle 3, 4 \\rangle$ has length 5, so the answer is $3 \\cdot 5 = 15$.' },
    { difficulty: 'medium', question: 'What is the $z$-component of $\\langle 3, 1, 2 \\rangle \\times \\langle 4, 5, 6 \\rangle$?', accept: [11], placeholder: 'Number', hint: '<p>Only the first two components of each vector enter this one.</p>', explanation: 'The $z$-component is $3 \\cdot 5 - 1 \\cdot 4 = 11$.' },
    { difficulty: 'easy', question: 'What is the angle between $\\langle 3, 0 \\rangle$ and $\\langle 4, 4 \\rangle$, in degrees?', accept: [45], placeholder: 'Number', hint: '<p>Divide the dot product by both lengths. That gives the cosine.</p>', explanation: '$\\cos\\theta = \\frac{\\vec u \\cdot \\vec v}{|\\vec u|\\,|\\vec v|} = \\frac{3 \\cdot (4)}{3 \\cdot 4\\sqrt2} = \\frac{\\sqrt2}{2}$. So $\\theta = 45^\\circ$.' },
    { difficulty: 'hard', question: 'Take each normal with the coefficients as written. What is the cosine of the angle between the normals of the planes $2x - y + 2z = 5$ and $2x + 3y + 6z = 1$? Give a fraction.', accept: ['13/21'], placeholder: 'e.g. 2/11', hint: '<p>A normal vector can be read from the coefficients of a plane.</p>', explanation: 'The normals are $\\langle 2, -1, 2 \\rangle$ and $\\langle 2, 3, 6 \\rangle$, with lengths 3 and 7. So $\\cos\\theta = \\frac{13}{3 \\cdot 7} = \\frac{13}{21}$.' },
    { difficulty: 'medium', question: 'A force $\\vec F = \\langle 50, 25 \\rangle$ N pulls a cart on a ramp that points in the direction $\\langle 4, 3 \\rangle$. How large is the part of the force along the ramp, in newtons?', accept: [55], tolerance: 0.001, placeholder: 'Number', hint: '<p>Project the force onto the direction of the ramp.</p>', explanation: 'Divide the dot product with the direction by the length of the direction: $\\frac{50 \\cdot 4 + 25 \\cdot 3}{5} = \\frac{275}{5} = 55$ N.' },
    { difficulty: 'easy', question: 'A straight rope is stretched between two hooks at $(1, 2, 3)$ and $(5, 6, 7)$, in meters. What is the height ($z$-coordinate) of its middle point, in meters?', accept: [5], placeholder: 'Number', hint: '<p>The middle of a segment is the average of its ends.</p>', explanation: 'The height of the middle point is the average of the two heights: $\\frac{3 + 7}{2} = 5$ meters.' },
    { difficulty: 'hard', question: 'Two lines are $\\vec r_1(s) = \\langle 1 + 2s, 3 - s \\rangle$ and $\\vec r_2(t) = \\langle 1 + t, 0 + t \\rangle$. Find the value of $t$ at the point where they cross.', accept: [2], placeholder: 'Number', hint: '<p>Set the two positions equal, one equation for each coordinate.</p>', explanation: 'Solve $1 + 2s = 1 + t$ together with $3 - s = 0 + t$. This gives $s = 1$ and $t = 2$, and both lines pass through $(3, 2)$.' },
    { difficulty: 'medium', question: 'A wrench turns a bolt at the origin. The force $\\vec F = \\langle 10, 40 \\rangle$ N acts at $\\vec r = \\langle 0.3, 0.2 \\rangle$ m. What is the $z$-component of the torque $\\vec r \\times \\vec F$, in N·m?', accept: [10], tolerance: 0.001, placeholder: 'Number', hint: '<p>Write both vectors with a third component of zero and cross them.</p>', explanation: 'The $z$-component is $r_x F_y - r_y F_x$, which is $0.3 \\cdot 40 - 0.2 \\cdot 10 = 10$ N·m.' },
    { difficulty: 'hard', question: 'How far is the plane $\\frac{x}{2} + \\frac{y}{3} + \\frac{z}{4} = 1$ from the origin? Give 3 decimals.', accept: [1.536], tolerance: 0.0006, placeholder: 'Number', hint: '<p>The coefficients of the plane give a normal vector.</p>', explanation: 'The normal is $\\langle \\frac{1}{2}, \\frac{1}{3}, \\frac{1}{4} \\rangle$, with length about 0.65085. The distance is 1 divided by this length, so it is $\\approx 1.536$.' },
    { difficulty: 'easy', question: 'Suppose $\\vec u \\cdot \\vec w = 4$ and $\\vec v \\cdot \\vec w = -3$. What is $(2\\vec u + 5 \\vec v) \\cdot \\vec w$?', accept: [-7], placeholder: 'Number', hint: '<p>The dot product distributes over sums.</p>', explanation: 'Multiply each term by $\\vec w$: $2 \\cdot 4 + 5 \\cdot (-3) = 8 - 15 = -7$.' },
    { difficulty: 'hard', question: 'Two vectors have $|\\vec u| = 5$, $|\\vec v| = 2$, and $\\vec u \\cdot \\vec v = 6$. What is $|\\vec u \\times \\vec v|$?', accept: [8], placeholder: 'Number', hint: '<p>The dot product and the cross product split the same product of lengths.</p>', explanation: '$|\\vec u \\times \\vec v|^2 = |\\vec u|^2|\\vec v|^2 - (\\vec u \\cdot \\vec v)^2$, which is $100 - 36 = 64$. So the length is $\\sqrt{64} = 8$.' },
    { difficulty: 'easy', question: 'The vectors $\\langle 4, 3 \\rangle$ and $\\langle 3, k \\rangle$ are perpendicular. What is $k$?', accept: [-4], placeholder: 'Number', hint: '<p>Perpendicular vectors have the dot product zero.</p>', explanation: 'The dot product is $4 \\cdot 3 + 3k = 0$, so $3k = -12$ and $k = -4$.' },
    { difficulty: 'hard', question: 'A lamp weighing 60 N hangs in the middle of two cables. Each cable rises from the lamp along the direction $\\langle \\pm 4, 3 \\rangle$, the second number pointing up. What is the pull in each cable, in newtons?', accept: [50], placeholder: 'Number', hint: '<p>The vertical parts of the two pulls carry the weight.</p>', explanation: 'The unit vector of a cable has the vertical part $\\frac{3}{5}$. So $2T \\cdot \\frac{3}{5} = 60$, and $T = \\frac{60 \\cdot 5}{2 \\cdot 3} = 50$ N.' },
    { difficulty: 'easy', question: 'A particle has the velocity $\\langle -6, 8 \\rangle$ m/s. What is its speed, in m/s?', accept: [10], placeholder: 'Number', hint: '<p>Speed is the length of the velocity vector.</p>', explanation: 'The speed is $\\sqrt{36 + 64} = 10$ m/s.' },
    { difficulty: 'hard', question: '$\\vec u = \\langle 2, 11 \\rangle$ and $\\vec v = \\langle 3, 4 \\rangle$. How long is the part of $\\vec u$ that is perpendicular to $\\vec v$?', accept: [5], placeholder: 'Number', hint: '<p>Take away from u its projection onto v.</p>', explanation: 'The part of $\\vec u$ along $\\vec v$ is $\\frac{\\vec u \\cdot \\vec v}{|\\vec v|^2}\\vec v = \\langle 6, 8 \\rangle$. What is left is $\\langle -4, 3 \\rangle$, and its length is 5.' },
    { difficulty: 'easy', question: 'A boat starts at $(2, 5)$, in km, and moves with the velocity $\\langle 12, 9 \\rangle$ km/h. What is its $x$-coordinate after 3 hours?', accept: [38], placeholder: 'Number', hint: '<p>Position equals start plus velocity times time.</p>', explanation: 'The $x$-coordinate is $2 + 12 \\cdot 3 = 38$ km.' },
    { difficulty: 'hard', question: 'A line is $\\vec P + t\\vec v$ with $\\vec P = \\langle 3, 0, -6 \\rangle$ and $\\vec v = \\langle 1, 2, 2 \\rangle$. For which $t$ is its point closest to the origin?', accept: [1], placeholder: 'Number', hint: '<p>At the closest point the position is perpendicular to the direction.</p>', explanation: 'Set $(\\vec P + t\\vec v) \\cdot \\vec v = 0$. Here $\\vec P \\cdot \\vec v = -9$ and $\\vec v \\cdot \\vec v = 9$, so $t = \\frac{9}{9} = 1$.' },
    { difficulty: 'medium', question: 'Two vectors have $|\\vec u| = 7$ and $|\\vec v| = 4$. What is $(\\vec u + \\vec v) \\cdot (\\vec u - \\vec v)$?', accept: [33], placeholder: 'Number', hint: '<p>Expand the product. The mixed terms cancel.</p>', explanation: 'The product equals $|\\vec u|^2 - |\\vec v|^2$, which is $49 - 16 = 33$.' },
    { difficulty: 'hard', question: 'The direction from a solar panel to the sun is $\\vec s = \\langle 1, 2, 2 \\rangle$, and the panel has the normal $\\vec n = \\langle 1, 1, 3 \\rangle$. What is the cosine of the angle between them? Give 3 decimals.', accept: [0.905], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Divide the dot product by both lengths.</p>', explanation: '$\\vec s \\cdot \\vec n = 9$, and the lengths are $\\sqrt{9}$ and $\\sqrt{11}$. So $\\cos\\theta = \\frac{9}{\\sqrt{9}\\sqrt{11}} \\approx 0.905$.' },
    { difficulty: 'medium', question: 'For which $k$ is $\\langle 2, k, 4 \\rangle$ perpendicular to $\\langle 5, 3, 2 \\rangle$?', accept: [-6], placeholder: 'Number', hint: '<p>The dot product must be zero.</p>', explanation: 'The dot product is $3k + 18 = 0$, so $3k = -18$ and $k = -6$.' },
    { difficulty: 'hard', question: 'For which $k$ do $\\langle 1, 2, 3 \\rangle$, $\\langle 2, 1, 1 \\rangle$, and $\\langle 5, 4, k \\rangle$ lie in one plane?', accept: [5], placeholder: 'Number', hint: '<p>Three vectors lie in one plane when their triple product is zero.</p>', explanation: 'The third vector must be a combination of the first two. The first two components show that it is $1$ times the first plus $2$ times the second, so $k = 1 \\cdot 3 + 2 \\cdot 1 = 5$.' },
    { difficulty: 'medium', question: 'A line goes through $A(1, 2)$ and $B(4, 7)$. Its points are $A + t(B - A)$. What is the $y$-coordinate of the point with $t = 3$?', accept: [17], placeholder: 'Number', hint: '<p>Start at the first point and move along the difference of the points.</p>', explanation: 'The change in $y$ from $A$ to $B$ is $5$. So $y = 2 + 3 \\cdot 5 = 17$.' },
    { difficulty: 'hard', question: 'A parallelogram has the sides $AB$ and $AC$, with $A(1, 1)$, $B(5, 2)$, and $C(2, 6)$. What is its area?', accept: [19], placeholder: 'Number', hint: '<p>Take the two sides from one corner.</p>', explanation: '$\\vec{AB} = \\langle 4, 1 \\rangle$ and $\\vec{AC} = \\langle 1, 5 \\rangle$. The area is the size of $4 \\cdot 5 - 1 \\cdot 1 = 19$, so it is 19.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Find the projection of $\\mathbf{b} = \\langle 3, 4 \\rangle$ onto $\\mathbf{a} = \\langle 1, 0 \\rangle$.', steps: [
      { content: '$\\mathbf{a} \\cdot \\mathbf{b} = 3(1) + 4(0) = 3$.' },
      { content: '$|\\mathbf{a}|^2 = 1^2 + 0^2 = 1$.' },
      { content: '$\\text{proj}_{\\mathbf{a}} \\mathbf{b} = \\frac{3}{1} \\langle 1, 0 \\rangle = \\langle 3, 0 \\rangle$.' },
    { difficulty: 'hard', question: 'Verify that $\\vec{F} = \\langle 2xy, x^2 \\rangle$ is conservative and find $\\phi$.', steps: [
      { content: 'Check: $\\frac{\\partial}{\\partial y}(2xy) = 2x = \\frac{\\partial}{\\partial x}(x^2) = 2x$. Conservative.' },
      { content: '$\\phi = \\int 2xy\\,dx = x^2 y + g(y)$.' },
      { content: '$\\phi_y = x^2 + g\'(y) = x^2$. So $g\'(y) = 0$, $g(y) = C$.' },
      { content: '$\\phi = x^2 y + C$.' }
    ], explanation: 'Test: $\\partial P/\\partial y = \\partial Q/\\partial x$. Integrate to find potential function.' }
    ], explanation: 'Projection: $\\frac{\\mathbf{a} \\cdot \\mathbf{b}}{|\\mathbf{a}|^2} \\mathbf{a}$.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each vector operation to its result type:', pairs: [
      { left: 'Dot product', right: 'Scalar' },
      { left: 'Cross product', right: 'Vector' },
      { left: 'Magnitude', right: 'Scalar' },
      { left: 'Unit vector', right: 'Vector' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Dot product formula:', expression: '$\\mathbf{u} \\cdot \\mathbf{v} = |\\mathbf{u}||\\mathbf{v}|\\cos$ {{0}}', blanks: [ { accept: ['theta', '\\theta', 'θ'], size: 6 } ], explanation: 'The dot product equals the product of magnitudes times the cosine of the angle.' },
    { difficulty: 'medium', context: 'Cross product:', expression: '$|\\vec{a} \\times \\vec{b}| = |\\vec{a}||\\vec{b}|$ {{0}} $\\theta$', blanks: [ { accept: ['sin', '\\sin'], size: 4 } ], explanation: 'This is the area of the parallelogram that the two vectors span: the base $|\\vec{a}|$ times the height $|\\vec{b}|\\sin\\theta$.' },
    { difficulty: 'medium', context: 'Triple product:', expression: 'If $\\vec{a} \\cdot (\\vec{b} \\times \\vec{c}) = 0$, then the three vectors lie in one {{0}}.', blanks: [ { accept: ['plane'], size: 7 } ], explanation: 'Up to its sign, the triple product is the volume of the slanted box that the three vectors span. A volume of $0$ means that the box is flat.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Vector Strategy</h4>
    <ol><li><strong>Dot product</strong> for angles and projections (scalar result).</li>
    <li><strong>Cross product</strong> for perpendicular vectors and areas (vector result).</li>
    <li>For nonzero vectors, $\\mathbf{u} \\cdot \\mathbf{v} = 0$ means perpendicular, and $\\mathbf{u} \\times \\mathbf{v} = \\mathbf{0}$ means parallel. A zero vector has no direction.</li></ol></div>` }
},

/* TOPIC 8.2: Partial Derivatives & Gradients */
{
  id: 'partial-derivatives',
  title: 'Partial Derivatives & the Gradient',
  description: 'Derivatives of functions with multiple variables. Differentiate with respect to one variable while holding others constant.',
  prereqRecap: [
    { term: 'Derivative', definition: '$f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h)-f(x)}{h}$.' },
    { term: 'Chain Rule', definition: '$\\frac{d}{dx}[f(g(x))] = f\'(g(x)) \\cdot g\'(x)$.' },
    { term: 'Vector', definition: 'An object $\\langle v_1, v_2, \\ldots \\rangle$ with magnitude and direction (Topic 8.1).' }
  ],
  whyExists: { html: `
    <p><strong>Partial derivatives.</strong> Functions of several variables, such as temperature $T(x, y, z, t)$ depending on position and time, can vary along each input independently. The partial derivative with respect to $x$ measures the rate of change along the $x$-direction while $y$, $z$, and $t$ remain fixed.</p>
    ${WHY('Role of the gradient', '<p>Where $f$ is differentiable and $\\nabla f \\neq \\mathbf{0}$, the gradient $\\nabla f = \\langle f_x, f_y, f_z \\rangle$ points in the direction of steepest increase, with magnitude equal to the maximum rate of increase. Optimization methods such as gradient descent follow $-\\nabla f$, and conservative forces satisfy $\\mathbf{F} = -\\nabla V$.</p>')}
  ` },
  formalDefinitions: [
      { term: 'Partial Derivative', symbol: '$\\frac{\\partial f}{\\partial x}$', definition: 'The derivative of $f(x,y)$ with respect to $x$, treating $y$ as a constant. Measures the rate of change in the $x$-direction alone.' },
      { term: 'Gradient', symbol: '$\\nabla f = \\left\\langle \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y} \\right\\rangle$', definition: 'A vector pointing in the direction of steepest ascent. Its magnitude is the maximum rate of change. Perpendicular to level curves.' },
      { term: 'Directional Derivative', symbol: '$D_{\\hat{u}} f = \\nabla f \\cdot \\hat{u}$', definition: 'The rate of change of $f$ in the direction of unit vector $\\hat{u}$. Maximum when $\\hat{u}$ is parallel to $\\nabla f$.' }
    ],
    concept: { html: `
    <h4>Coordinate slices of a saddle surface</h4>
    <p>Consider the surface $h(x, y) = 4 - x^2 + y^2$ near the origin. Holding $y = 0$ gives the cross-section $h(x, 0) = 4 - x^2$, which has a maximum at $x = 0$; holding $x = 0$ gives $h(0, y) = 4 + y^2$, which has a minimum at $y = 0$. The derivative of each single-variable slice is a partial derivative. At $(0, 0)$, both partial derivatives equal zero, yet the origin is a saddle point.</p>

<div class="math-diagram">
<svg viewBox="0 0 400 200" width="400" height="200" xmlns="http://www.w3.org/2000/svg">
  <path d="M 40 160 Q 100 40 200 80 Q 300 120 360 40" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
  <line x1="40" y1="180" x2="380" y2="180" stroke="#94a3b8" stroke-width="1"/>
  <line x1="60" y1="10" x2="60" y2="190" stroke="#94a3b8" stroke-width="1"/>
  <line x1="120" y1="50" x2="280" y2="110" stroke="#10b981" stroke-width="1.5"/>
  <text x="285" y="108" fill="#10b981" font-size="10" font-family="Inter,sans-serif">∂f/∂x at P</text>
  <circle cx="200" cy="80" r="5" fill="#f59e0b"/>
  <text x="208" y="73" fill="#f59e0b" font-size="10" font-family="Inter,sans-serif">P</text>
  <text x="200" y="15" fill="#e2e8f0" font-size="11" text-anchor="middle" font-family="Inter,sans-serif">Partial derivative: slope in one direction, holding others fixed</text>
  <text x="365" y="38" fill="#3b82f6" font-size="11" font-family="Inter,sans-serif">f</text>
  <line x1="200" y1="80" x2="200" y2="180" stroke="#ef4444" stroke-width="1" stroke-dasharray="3,3"/>
  <text x="205" y="170" fill="#ef4444" font-size="9" font-family="Inter,sans-serif">y held constant</text>
</svg>
</div>
<p class="math-diagram-label">Partial derivative ∂f/∂x: slope of a slice taken in the x-direction, with y held constant</p>

    <div class="callout callout-key"><h4>Partial Derivative Notation</h4>
    <p>$\\frac{\\partial f}{\\partial x}$ or $f_x$: differentiate with respect to $x$, treating all other variables as constants.</p>
    <p>Example: $f(x,y) = x^2y + 3y^2$. $f_x = 2xy$ (treat $y$ as constant). $f_y = x^2 + 6y$ (treat $x$ as constant).</p>
    ${WHY('Meaning of the symbol $\\partial$', '<p>The symbol $\\partial$ distinguishes partial differentiation from ordinary single-variable differentiation: $\\frac{df}{dx}$ applies to a function of $x$ alone, whereas $\\frac{\\partial f}{\\partial x}$ indicates a function of several variables differentiated with the remaining variables held constant.</p>')}</div>
    <div class="callout callout-key"><h4>The Gradient Vector</h4>
    <p>$$\\nabla f(x,y,z) = \\left\\langle \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}, \\frac{\\partial f}{\\partial z} \\right\\rangle$$</p>
    <p>Properties, at a point where $f$ is differentiable and $\\nabla f \\neq \\mathbf{0}$: (1) Points in the direction of steepest ascent. (2) Perpendicular to level curves/surfaces.</p></div>
    <div class="callout callout-key"><h4>Critical Points in Multivariable</h4>
    <p>For differentiable $f$, critical points satisfy $f_x = 0$ and $f_y = 0$ simultaneously. When the second partial derivatives are continuous near the critical point, classify it using the <strong>second derivative test</strong> with $D = f_{xx}f_{yy} - (f_{xy})^2$:</p>
    <ul><li>$D \\gt 0, f_{xx} \\gt 0$: local min.</li><li>$D \\gt 0, f_{xx} \\lt 0$: local max.</li><li>$D \\lt 0$: saddle point.</li><li>$D = 0$: the test gives no answer.</li></ul></div>
    <h4>Role of the mixed partial derivative</h4>
    <p>For $f(x, y) = x^2 + 3xy + y^2$ at the origin, $f_{xx} = 2$ and $f_{yy} = 2$, so both coordinate slices open upward. Restricting to the line $y = -x$ gives $f(x, -x) = -x^2$, which opens downward, so $(0, 0)$ is a saddle point. The discriminant detects this behavior through the mixed partial: $D = 2 \\cdot 2 - 3^2 = -5 \\lt 0$.</p>
    <p>When $D = 0$, the test is inconclusive and function values must be inspected directly; both $x^4 + y^4$ and $x^4 - y^4$ satisfy $D = 0$ at $(0, 0)$, giving a local minimum and a saddle point respectively. Because the test classifies only local behavior, finding global extrema on a bounded region also requires checking the boundary.</p>
  ` },
  definition: { html: `<p><strong>Partial Derivative:</strong> $f_x(a,b) = \\lim_{h \\to 0}\\frac{f(a+h,b)-f(a,b)}{h}$.</p><p><strong>Gradient:</strong> $\\nabla f = \\langle f_x, f_y \\rangle$, the vector of all partial derivatives.</p>` },
  examples: [{
    title: 'Partial Derivatives and Gradient',
    problem: 'Find the gradient of $f(x,y) = x^2y - y^3 + 2x$ at $(1, 2)$.',
    steps: [
      { title: '$f_x$', content: '$f_x = 2xy + 2$. At $(1,2)$: $2(1)(2) + 2 = 6$.', why: 'Differentiate w.r.t. $x$: $y$ is constant, so $x^2y \\to 2xy$, $-y^3 \\to 0$, $2x \\to 2$.' },
      { title: '$f_y$', content: '$f_y = x^2 - 3y^2$. At $(1,2)$: $1 - 12 = -11$.', why: 'Differentiate w.r.t. $y$: $x$ is constant, so $x^2y \\to x^2$, $-y^3 \\to -3y^2$.' },
      { title: 'Gradient', content: '$\\nabla f(1,2) = \\langle 6, -11 \\rangle$.', why: 'This vector points in the direction of steepest increase of $f$ at $(1,2)$.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a partial derivative?', back: '$\\partial f/\\partial x$ treats all other variables as constants. It measures change in one direction only.' },
      { type: 'define', front: 'What is the gradient?', back: 'The vector of partial derivatives $\\nabla f = \\left\\langle \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y} \\right\\rangle$. Where $f$ is differentiable and $\\nabla f \\neq \\mathbf{0}$, it points in the direction of steepest increase.' },
      { type: 'why', front: 'Why does the gradient point in the direction of steepest ascent?', back: 'The directional derivative is $D_{\\hat{u}}f = \\nabla f \\cdot \\hat{u} = |\\nabla f|\\cos\\theta$, which is maximized when $\\hat{u}$ aligns with $\\nabla f$.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'If $f(x,y) = x^2 + y^2$, find $f_x$:', options: ['$2x + 2y$', '$2x$', '$2y$', '$x^2$'], correctIndex: 1, hint: '<p>$y^2$ is a constant when differentiating w.r.t. $x$.</p>', correctExplanation: '$\\frac{\\partial}{\\partial x}[x^2 + y^2] = 2x + 0 = 2x$.', wrongExplanations: { 0: '$y^2$ is constant w.r.t. $x$, so its derivative is 0, not $2y$.', 2: 'That is $f_y$, not $f_x$.', 3: 'The derivative of $x^2$ is $2x$, not $x^2$.' } },
    { difficulty: 'easy', question: 'The gradient $\\nabla f$ points in the direction of:', options: ['Steepest descent', 'Steepest ascent', 'Zero change', 'Tangent to level curve'], correctIndex: 1, hint: '<p>The gradient is the direction of maximum rate of increase.</p>', correctExplanation: '$\\nabla f$ points toward steepest ascent. $-\\nabla f$ points toward steepest descent.', wrongExplanations: { 0: '$-\\nabla f$ is descent. $\\nabla f$ is ascent.', 2: 'Zero change is perpendicular to the gradient, along level curves.', 3: 'The gradient is perpendicular to level curves; directions tangent to a level curve have directional derivative zero.' } },
    { difficulty: 'medium', question: '$f(x,y) = e^{xy}$. $f_x = $?', options: ['$e^{xy}$', '$ye^{xy}$', '$xe^{xy}$', '$xye^{xy}$'], correctIndex: 1, hint: '<p>Chain rule: $\\frac{\\partial}{\\partial x}[e^{xy}] = e^{xy} \\cdot \\frac{\\partial}{\\partial x}[xy]$.</p>', correctExplanation: '$e^{xy} \\cdot y = ye^{xy}$. The inner derivative w.r.t. $x$ is $y$.', wrongExplanations: { 0: 'Missing the chain rule factor. $\\frac{\\partial}{\\partial x}[xy] = y$.', 2: 'That would be $f_y$: $\\frac{\\partial}{\\partial y}[xy] = x$.', 3: 'Only one factor from the chain rule: $y$, not $xy$.' } },
    { difficulty: 'medium', question: 'Second partial $f_{xy}$ of $f(x,y) = x^3y^2$ is:', options: ['$6x^2y^2$', '$6xy$', '$6x^2y$', '$3x^2y^2$'], correctIndex: 2, hint: '<p>$f_{xy} = \\frac{\\partial}{\\partial y}(f_x)$.</p>', correctExplanation: '$f_x = 3x^2y^2$. $f_{xy} = \\frac{\\partial}{\\partial y}[3x^2y^2] = 6x^2y$.', wrongExplanations: { 0: 'You differentiated $x$ again instead of taking $\\partial/\\partial y$ of $f_x$.', 1: 'You reduced the power of $x$ too much.', 3: 'That is $f_x$, not $f_{xy}$.' } },
    { difficulty: 'hard', question: 'Classify the critical point of $f(x,y) = x^2 - y^2$ at $(0,0)$:', options: ['Local min', 'Local max', 'Saddle point', 'Not a critical point'], correctIndex: 2, hint: '<p>$f_x = 2x = 0, f_y = -2y = 0$ at origin. Use $D = f_{xx}f_{yy} - f_{xy}^2$.</p>', correctExplanation: '$f_{xx} = 2, f_{yy} = -2, f_{xy} = 0$. $D = (2)(-2) - 0 = -4 \\lt 0$. Saddle point.', wrongExplanations: { 0: '$D \\lt 0$ gives saddle point, not min.', 1: '$D \\lt 0$ gives saddle point, not max.', 3: 'Both partial derivatives vanish at the origin ($f_x(0,0) = 0$ and $f_y(0,0) = 0$), which satisfies the definition of a critical point.' } },
    { difficulty: 'hard', question: 'The directional derivative of $f$ in direction $\\hat{\\mathbf{u}}$ is:', options: ['$\\nabla f$', '$\\nabla f \\cdot \\hat{\\mathbf{u}}$', '$\\nabla f \\times \\hat{\\mathbf{u}}$', '$|\\nabla f|$'], correctIndex: 1, hint: '<p>It is the component of the gradient in direction $\\hat{\\mathbf{u}}$.</p>', correctExplanation: '$D_{\\hat{\\mathbf{u}}}f = \\nabla f \\cdot \\hat{\\mathbf{u}}$ (dot product of gradient with unit direction vector).', wrongExplanations: { 0: '$\\nabla f$ is a vector; the directional derivative is a scalar.', 2: 'Cross product gives a vector perpendicular to both, not a rate of change.', 3: '$|\\nabla f|$ is the maximum directional derivative, occurring in the gradient direction.' } }
  ,

    /* Partial derivative intuition */
    {
      question: 'For $f(x,y) = x^2 + 3y$, what is $\\partial f/\\partial x$?',
      type: 'mc',
      options: ['$2x$', '$2x + 3$', '$x^2$', '3'],
      correctIndex: 0,
      solution: { steps: ['Treat $y$ as a constant. The derivative of $x^2$ is $2x$. The derivative of $3y$ (a constant in $x$) is 0.', '$\\partial f/\\partial x = 2x + 0 = 2x$.'] }
    },
    {
      question: 'For $f(x,y) = x^2 + 3y$, what is $\\partial f/\\partial y$?',
      type: 'mc',
      options: ['$3$', '$2x + 3$', '$0$', '$x^2$'],
      correctIndex: 0,
      solution: { steps: ['Treat $x$ as a constant. The derivative of $x^2$ (a constant in $y$) is 0. The derivative of $3y$ is 3.', '$\\partial f/\\partial y = 0 + 3 = 3$.'] }
    },
    {
      question: 'The gradient of $f(x,y) = x^2 + y^2$ at the point $(3,4)$ points in which direction?',
      type: 'mc',
      options: ['Away from the origin (outward)', 'Toward the origin', 'Along the x-axis', 'Along the y-axis'],
      correctIndex: 0,
      solution: { steps: ['$\\nabla f = \\langle 2x, 2y \\rangle$. At $(3,4)$, $\\nabla f = \\langle 6, 8 \\rangle$.', 'The vector $\\langle 6, 8 \\rangle$ points away from the origin in the same direction as $\\langle 3, 4 \\rangle$.', 'For $f = x^2 + y^2$ (a bowl), the steepest uphill direction is always outward from the center.'] }
    }
    ],
  freeResponse: [
    { difficulty: 'easy', question: 'If $f(x,y) = x^2 + 3y$, find $f_x$:', accept: ['2x'], placeholder: 'e.g. 7y', explanation: '$f_x = 2x$.' },
    { difficulty: 'easy', question: 'If $f(x,y) = 5xy$, find $f_y$:', accept: ['5x'], placeholder: 'e.g. 3y', explanation: 'Treat $x$ as constant: $f_y = 5x$.' },
    { difficulty: 'medium', question: 'If $f(x,y) = xy^2$, find $f_y$:', accept: ['2xy'], placeholder: 'e.g. 4x^2y', explanation: '$f_y = 2xy$.' },
    { difficulty: 'medium', question: 'If $f(x,y) = e^{xy}$, find $f_x$:', accept: ['ye^{xy}', 'ye^(xy)', 'y*e^(xy)'], placeholder: 'e.g. 3e^(2x)', explanation: 'Chain rule: $e^{xy} \\cdot y$.' },
    { difficulty: 'hard', question: 'In which direction does $f(x,y) = x^2 + 2y^2$ decrease fastest at $(6,4)$? Write a unit vector.', accept: ['<-3/5,-4/5>', '<-3/5, -4/5>', '(-3/5,-4/5)', '<-0.6,-0.8>'], placeholder: 'e.g. <5/7,-2/7>', hint: '<p>The gradient points uphill. Turn it around and give it the length one.</p>', explanation: 'The gradient at the point is $\\langle 12, 16 \\rangle$, with the length 20. The function falls fastest in the opposite direction. Divide by the length: $\\langle -\\frac{3}{5}, -\\frac{4}{5} \\rangle$.' },
    { difficulty: 'hard', question: 'For $f(x,y) = 3x^2 - 2y^2$, what is the discriminant $D = f_{xx}f_{yy} - f_{xy}^2$ at $(0,0)$?', accept: [-24], placeholder: 'Number', hint: '<p>Find the three second derivatives first.</p>', explanation: '$f_{xx} = 6$, $f_{yy} = -4$, and $f_{xy} = 0$. So $D = 6 \\cdot (-4) = -24$.' },
    { difficulty: 'easy', question: 'For $f(x,y) = 3x^2y$, what is $f_x(2, 5)$?', accept: [60], placeholder: 'Number', hint: '<p>Hold one variable constant while you differentiate.</p>', explanation: '$f_x = 6xy$, so $f_x(2, 5) = 6 \\cdot 2 \\cdot 5 = 60$.' },
    { difficulty: 'medium', question: 'For $f(x,y) = \\frac{x}{y}$, what is $f_y(3, 2)$?', accept: ['-3/4', '-0.75'], placeholder: 'e.g. 5/7', hint: '<p>Write the quotient as x times a power of y.</p>', explanation: '$f_y = -\\frac{x}{y^2}$, so $f_y(3, 2) = -\\frac{3}{4} = -\\frac{3}{4}$.' },
    { difficulty: 'easy', question: 'For $f(x,y) = 4x + 7y + xy$, what is $f_x(2, 3)$?', accept: [7], placeholder: 'Number', hint: '<p>Each term is differentiated in x with y held constant.</p>', explanation: '$f_x = 4 + y$, so at the point $f_x = 4 + 3 = 7$.' },
    { difficulty: 'hard', question: 'For $f(x,y) = \\sqrt{x^2 + y^2}$, what is $f_x(3, 4)$? Give a fraction.', accept: ['3/5', '0.6'], placeholder: 'e.g. 2/7', hint: '<p>The chain rule puts the root into the denominator.</p>', explanation: '$f_x = \\frac{x}{\\sqrt{x^2 + y^2}}$. At the point the root is 5, so $f_x = \\frac{3}{5} = \\frac{3}{5}$.' },
    { difficulty: 'medium', question: 'For $f(x,y) = (2x + 3y)^2$, what is $f_y(4, 1)$?', accept: [66], placeholder: 'Number', hint: '<p>Differentiate the square first, then the inside.</p>', explanation: 'By the chain rule $f_y = 2(2x + 3y) \\cdot 3$. The inside equals $11$ at the point, so $f_y = 2 \\cdot 11 \\cdot 3 = 66$.' },
    { difficulty: 'medium', question: 'What is the gradient of $f(x,y) = 2xy^2$ at $(3, 2)$?', accept: ['<8,24>', '<8, 24>', '(8,24)'], placeholder: 'Vector', hint: '<p>The gradient holds the two partial derivatives.</p>', explanation: '$\\nabla f = \\langle 2y^2, 4xy \\rangle$. At the point this is $\\langle 8, 24 \\rangle$.' },
    { difficulty: 'hard', question: 'For $f(x,y) = x^2 + 3y$, find the directional derivative at $P(1, 2)$ toward $Q(4, 6)$.', accept: ['18/5', '3.6'], placeholder: 'e.g. 7/3', hint: '<p>Use a unit vector from the first point toward the second.</p>', explanation: '$\\nabla f = \\langle 2, 3 \\rangle$ at $P$. The unit vector is $\\langle 3, 4 \\rangle$ divided by 5. The value is $\\frac{2 \\cdot 3 + 3 \\cdot 4}{5} = \\frac{18}{5}$.' },
    { difficulty: 'medium', question: 'A gas has the pressure $P = \\frac{8T}{V}$ in consistent units. What is the rate $\\frac{\\partial P}{\\partial V}$ at $T = 300$ and $V = 10$?', accept: [-24], tolerance: 0.001, placeholder: 'Number', hint: '<p>Treat the temperature as a constant.</p>', explanation: '$\\frac{\\partial P}{\\partial V} = -\\frac{8T}{V^2}$, which gives $-\\frac{2400}{100} = -24$.' },
    { difficulty: 'hard', question: 'A hill has the height $h(x,y) = 500 - 3x^2 - 2y^2$. How steep is the steepest path at $(1, 2)$, measured as the largest rate of change of $h$?', accept: [10], placeholder: 'Number', hint: '<p>The largest rate of change is the length of the gradient.</p>', explanation: '$\\nabla h = \\langle -6, -8 \\rangle$ at the point. Its length is $\\sqrt{36 + 64} = 10$.' },
    { difficulty: 'medium', question: 'For $f(x,y) = \\ln(x^2 + y^2)$, what is $f_x(1, 2)$?', accept: ['2/5', '0.4'], placeholder: 'e.g. 3/11', hint: '<p>Use the chain rule for the logarithm.</p>', explanation: '$f_x = \\frac{2x}{x^2 + y^2}$, so $f_x(1, 2) = \\frac{2}{5} = \\frac{2}{5}$.' },
    { difficulty: 'hard', question: '$f(x,y) = x^3 - 12x + y^2$ has a critical point with $x \\gt 0$. What is $D = f_{xx}f_{yy} - f_{xy}^2$ there?', accept: [24], placeholder: 'Number', hint: '<p>Find the critical point before you evaluate the second derivatives.</p>', explanation: '$f_x = 3x^2 - 12 = 0$ and $f_y = 0$ give $x = 2$ and $y = 0$. There $f_{xx} = 12$, $f_{yy} = 2$, and $f_{xy} = 0$, so $D = 12 \\cdot 2 = 24$.' },
    { difficulty: 'hard', question: 'What is the least value of $f(x,y) = x^2 + xy + y^2 - 6x$?', accept: [-12], placeholder: 'Number', hint: '<p>Set both partial derivatives equal to zero.</p>', explanation: '$f_x = 2x + y - 6 = 0$ and $f_y = x + 2y = 0$ give $x = 4$ and $y = -2$. The value of $f$ there is $-12$.' },
    { difficulty: 'easy', question: 'A table gives $f(2, 5) = 14$ and $f(2.5, 5) = 17$. Use these two values to estimate $f_x(2, 5)$.', accept: [6], placeholder: 'Number', hint: '<p>Divide the change in f by the change in x.</p>', explanation: 'The change in $f$ is $17 - 14 = 3$, over a change of 0.5 in $x$. So $f_x \\approx \\frac{3}{0.5} = 6$.' },
    { difficulty: 'hard', question: 'For $f(x,y,z) = xyz$, what is the length of the gradient at $(2, 1, 1)$?', accept: [3], placeholder: 'Number', hint: '<p>Find the three partial derivatives, then take the length.</p>', explanation: '$\\nabla f = \\langle yz, xz, xy \\rangle = \\langle 1, 2, 2 \\rangle$. Its length is $\\sqrt{1 + 4 + 4} = 3$.' },
    { difficulty: 'medium', question: 'For $f(x,y) = y\\sin(3x)$, what is $f_x(0, 4)$?', accept: [12], placeholder: 'Number', hint: '<p>The chain rule brings out the number inside the sine.</p>', explanation: '$f_x = 3y\\cos(3x)$. Since $\\cos 0 = 1$, $f_x(0, 4) = 3 \\cdot 4 = 12$.' },
    { difficulty: 'hard', question: 'For $f(x,y) = x^3y^2$, what is $f_{xy}(2, 3)$?', accept: [72], placeholder: 'Number', hint: '<p>Differentiate once in each variable.</p>', explanation: '$f_{xy} = 6x^2y$, which at the point is $6 \\cdot 4 \\cdot 3 = 72$.' },
    { difficulty: 'easy', question: 'A shop\'s cost in dollars is $C(x,y) = 500 + 40x + 90y$ for $x$ chairs and $y$ tables. By how much does the cost rise when the shop makes 3 more tables and the same number of chairs?', accept: [270], placeholder: 'Number', hint: '<p>The partial derivative in y is the cost of one more table.</p>', explanation: 'Each table adds $\\frac{\\partial C}{\\partial y} = 90$ dollars, so 3 more tables add $3 \\cdot 90 = 270$ dollars.' },
    { difficulty: 'hard', question: '$f(x,y) = x^2 + 3xy + y^2 - 5x$ has one critical point. What is its $y$-coordinate?', accept: [3], placeholder: 'Number', hint: '<p>Solve the two equations of the critical point together.</p>', explanation: '$f_x = 2x + 3y - 5 = 0$ and $f_y = 3x + 2y = 0$. Solving both gives $x = -2$ and $y = 3$.' },
    { difficulty: 'easy', question: 'At a point the gradient of $f$ is $\\langle 7, -3 \\rangle$. What is the rate of change of $f$ there in the negative $y$ direction?', accept: [3], placeholder: 'Number', hint: '<p>A rate along an axis direction uses one component of the gradient.</p>', explanation: 'The direction is $\\langle 0, -1 \\rangle$. The dot product with the gradient is $(-1) \\cdot (-3) = 3$.' },
    { difficulty: 'hard', question: 'A can has radius 5 cm and height 12 cm. The radius grows by 0.2 cm and the height shrinks by 0.3 cm. Use the total differential of $V = \\pi r^2 h$ to estimate the change in volume in cm³, to 1 decimal. A decrease is negative.', accept: [51.8], tolerance: 0.06, placeholder: 'Number', hint: '<p>Add the change from the radius and the change from the height.</p>', explanation: '$dV = 2\\pi rh\\,dr + \\pi r^2\\,dh$ with $dh = -0.3$. This gives $\\pi(24 - 7.5) \\approx 51.8$ cm³.' },
    { difficulty: 'easy', question: 'For $f(x,y) = (x + 3)(y - 2)$, what is $f_x(4, 7)$?', accept: [5], placeholder: 'Number', hint: '<p>Treat the second factor as a constant.</p>', explanation: '$f_x = y - 2$, so at the point $f_x = 7 - 2 = 5$.' },
    { difficulty: 'hard', question: 'At a point the gradient of $f$ is $\\langle 3, 4 \\rangle$. The value of $f$ does not change to first order in the direction $\\langle 1, m \\rangle$. What is $m$?', accept: ['-3/4', '-0.75'], placeholder: 'e.g. 7/2', hint: '<p>A direction with no change is perpendicular to the gradient.</p>', explanation: 'The rate is zero when the dot product is zero: $3 + 4 m = 0$. So $m = -\\frac{3}{4}$.' },
    { difficulty: 'easy', question: 'For $f(x,y) = x^3 + 5y$, what is $f_x(2, 4)$?', accept: [12], placeholder: 'Number', hint: '<p>The second term does not contain x.</p>', explanation: '$f_x = 3x^2$, so $f_x(2, 4) = 3 \\cdot 2^{2} = 12$.' },
    { difficulty: 'hard', question: 'The tangent plane to $z = x^2 + y^2$ at $(2, 3)$ meets the $z$-axis at which value of $z$?', accept: [-13], placeholder: 'Number', hint: '<p>Write the tangent plane, then put x and y equal to zero.</p>', explanation: 'The plane is $z = 13 + 4(x - 2) + 6(y - 3)$. On the $z$-axis both $x$ and $y$ are zero, and the plane has the height $-13$ there.' },
    { difficulty: 'medium', question: 'A workshop\'s output is $P(x,y) = 3xy^2$ units. At $x = 5$ and $y = 4$, use the partial derivative to estimate the extra output from one more unit of $x$.', accept: [48], placeholder: 'Number', hint: '<p>Differentiate the output in x.</p>', explanation: '$P_x = 3y^2$, so the estimate is $3 \\cdot 4^2 = 48$ units.' },
    { difficulty: 'hard', question: '$u(x,t) = e^{-kt}\\sin(3x)$ solves $u_t = u_{xx}$. What is $k$?', accept: [9], placeholder: 'Number', hint: '<p>Differentiate once in t and twice in x.</p>', explanation: '$u_t = -ku$ and $u_{xx} = -9u$. Equal sides need $k = 3^2 = 9$.' },
    { difficulty: 'medium', question: 'For $f(x,y) = x^2y^4$, what is $f_{yy}(3, 2)$?', accept: [432], placeholder: 'Number', hint: '<p>Differentiate twice in y and keep x as a constant.</p>', explanation: '$f_{yy} = 12x^2y^2$, which at the point is $12 \\cdot 9 \\cdot 4 = 432$.' },
    { difficulty: 'hard', question: '$f(x,y) = xy(12 - x - y)$ has a critical point with $x$ and $y$ positive. What is its $x$-coordinate?', accept: ['4'], placeholder: 'e.g. 7/4', hint: '<p>Set both partial derivatives to zero and use that x and y are positive.</p>', explanation: 'With $x, y \\gt 0$ the two equations are $12 - 2x - y = 0$ and $12 - x - 2y = 0$. They give $x = y = 4$.' }
  ],
  stepBuilder: [
    { difficulty: 'hard', question: 'Classify the critical point of $f(x,y) = x^2 + y^2 - 2x - 4y + 5$.', steps: [
      { content: '$f_x = 2x - 2 = 0 \\Rightarrow x = 1$.' },
      { content: '$f_y = 2y - 4 = 0 \\Rightarrow y = 2$.' },
      { content: 'Critical point: $(1, 2)$.' },
      { content: '$f_{xx} = 2, f_{yy} = 2, f_{xy} = 0$.' },
      { content: '$D = f_{xx}f_{yy} - f_{xy}^2 = 4 \\gt 0$ and $f_{xx} \\gt 0$, so $(1, 2)$ is a local minimum.' },
      { content: '$f(1,2) = 1 + 4 - 2 - 8 + 5 = 0$.' }
    ], explanation: 'Second derivative test: $D \\gt 0$ and $f_{xx} \\gt 0$: local min. $D \\gt 0$ and $f_{xx} \\lt 0$: local max. $D \\lt 0$: saddle.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'For $f(x,y) = x^2y + y^3$:', parts: [
      { question: 'Find $f_x$:', accept: ['2xy'], placeholder: 'Partial w.r.t. x', explanation: '$f_x = 2xy$.' },
      { question: 'Find $f_y$:', accept: ['x^2+3y^2', 'x^2 + 3y^2'], placeholder: 'Partial w.r.t. y', explanation: '$f_y = x^2 + 3y^2$.' },
      { question: 'Find $f_{xy}$:', accept: ['2x'], placeholder: 'Mixed partial', explanation: '$f_{xy} = \\frac{\\partial}{\\partial y}(2xy) = 2x$.' },
      { question: 'Verify: does $f_{xy} = f_{yx}$? (yes/no)', accept: ['yes'], placeholder: 'yes or no', explanation: '$f_{yx} = \\frac{\\partial}{\\partial x}(x^2+3y^2) = 2x = f_{xy}$. Clairaut\'s theorem.' }
    ], completionMessage: 'Clairaut\'s theorem: $f_{xy} = f_{yx}$ when both are continuous.' }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Partial derivative rule:', expression: '$\\frac{\\partial}{\\partial x}[f(x,y)]$: treat {{0}} as a constant.', blanks: [ { accept: ['y'], size: 3 } ], explanation: 'When finding $f_x$, hold $y$ constant and differentiate w.r.t. $x$.' },
    { difficulty: 'medium', context: 'Direction of the steepest rise:', expression: '$D_{\\mathbf{u}} f = |\\nabla f| \\cos\\theta$, where $\\theta$ is the angle between $\\nabla f$ and the unit vector $\\mathbf{u}$. It is largest at $\\theta =$ {{0}}.', blanks: [ { accept: ['0', 'zero'], size: 4 } ], explanation: 'The cosine has its largest value, $1$, at $\\theta = 0$. So $f$ rises fastest in the direction of its gradient.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Partial Derivative Strategy</h4>
    <ol><li><strong>Treat other variables as constants</strong> and differentiate normally.</li>
    <li><strong>Gradient:</strong> compute all partials and form the vector.</li>
    <li><strong>Critical points:</strong> solve the system where every partial derivative equals $0$, then classify using the second derivative test ($D = f_{xx}f_{yy} - f_{xy}^2$).</li></ol></div>` }
},

/* TOPIC 8.3: Multiple Integrals */
{
  id: 'multiple-integrals',
  title: 'Double & Triple Integrals',
  description: 'Extending integration to 2D and 3D: computing areas, volumes, and mass of regions.',
  prereqRecap: [
    { term: 'Definite Integral', definition: '$\\int_a^b f(x)\\,dx$ = net area under $f$ from $a$ to $b$.' },
    { term: 'Partial Derivative', definition: 'Differentiate w.r.t. one variable, hold others constant (Topic 8.2).' },
    { term: 'Region', definition: 'A bounded subset of $\\mathbb{R}^2$ or $\\mathbb{R}^3$.' }
  ],
  whyExists: { html: `
    <p><strong>Multiple integrals.</strong> Double integrals integrate functions over two-dimensional regions to compute signed volume, planar mass, or total charge, while triple integrals integrate over three-dimensional solids to compute volume, mass, centers of mass, moments of inertia, and fluid flux.</p>
    ${WHY('Changing coordinate systems', '<p>Regions with circular or spherical symmetry have simpler integration limits in polar ($r, \\theta$), cylindrical ($r, \\theta, z$), or spherical ($\\rho, \\phi, \\theta$) coordinates. In polar coordinates, a disk maps to a rectangle in the $(r, \\theta)$-plane, and the Jacobian supplies the required area or volume scaling factor.</p>')}
  ` },
  formalDefinitions: [
      { term: 'Double Integral', symbol: '$\\iint_R f(x,y)\\,dA$', definition: 'The volume under the surface $z = f(x,y)$ over region $R$. Computed as iterated integrals: $\\int_a^b \\int_{g_1(x)}^{g_2(x)} f(x,y)\\,dy\\,dx$.' },
      { term: 'Triple Integral', symbol: '$\\iiint_E f(x,y,z)\\,dV$', definition: 'Integrates a function over a 3D region $E$. Applications: mass, center of mass, moments of inertia. Can use cylindrical or spherical coordinates.' },
      { term: "Green\'s Theorem", symbol: '$\\oint_C \\vec{F} \\cdot d\\vec{r} = \\iint_D \\left(\\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}\\right) dA$', definition: 'Relates a line integral around a positively oriented, piecewise smooth, simple closed curve $C$ to a double integral over the enclosed region $D$, where $\\vec{F} = \\langle P, Q \\rangle$ has continuous partials on an open set containing $D$. Connects the circulation around $C$ to the curl inside it.' }
    ],
    concept: { html: `

<div class="math-diagram">
<svg viewBox="0 0 350 220" width="350" height="220" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="integral-region-title integral-region-desc">
  <title id="integral-region-title">Vertical slices of an integration region</title>
  <desc id="integral-region-desc">Region R lies between a lower straight boundary g one and an upper curved boundary g two, from x equals a to x equals b. Each green vertical slice reaches both boundaries.</desc>
  <line x1="40" y1="180" x2="320" y2="180" stroke="#94a3b8" stroke-width="1"/>
  <line x1="60" y1="20" x2="60" y2="195" stroke="#94a3b8" stroke-width="1"/>
  <text x="325" y="183" fill="#94a3b8" font-size="11" font-family="Inter,sans-serif">x</text>
  <text x="63" y="17" fill="#94a3b8" font-size="11" font-family="Inter,sans-serif">y</text>
  ${integralRegion}
  <text x="190" y="127" fill="#e2e8f0" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">Region R</text>
  <text x="173" y="65" fill="#3b82f6" font-size="11" font-family="Inter,sans-serif">g₂(x)</text>
  <text x="195" y="168" fill="#3b82f6" font-size="11" font-family="Inter,sans-serif">g₁(x)</text>
  <text x="190" y="15" fill="#e2e8f0" font-size="11" text-anchor="middle" font-family="Inter,sans-serif">Region R: integrate y between its boundaries</text>
  <text x="95" y="175" fill="#f59e0b" font-size="10" font-family="Inter,sans-serif">a</text>
  <text x="278" y="157" fill="#f59e0b" font-size="10" font-family="Inter,sans-serif">b</text>
</svg>
</div>
<p class="math-diagram-label">Vertical slices run from g₁(x) to g₂(x), for a ≤ x ≤ b. A double integral adds f(x,y) over the area elements in R; it gives volume under the surface when f ≥ 0.</p>

    <div class="callout callout-key"><h4>Fubini's Theorem</h4>
    <p>If $f$ is continuous on a rectangular region $R = [a,b] \\times [c,d]$, then:
    $$\\iint_R f(x,y)\\,dA = \\int_a^b \\int_c^d f(x,y)\\,dy\\,dx = \\int_c^d \\int_a^b f(x,y)\\,dx\\,dy$$</p>
    <p>The order of integration can be switched. For non-rectangular regions, the limits must be adjusted accordingly.</p></div>
    <div class="callout callout-key"><h4>Double Integrals</h4>
    <p>$$\\iint_R f(x,y)\\,dA = \\int_a^b \\int_{g_1(x)}^{g_2(x)} f(x,y)\\,dy\\,dx$$</p>
    <p>Iterate: integrate $y$ first (inner), then $x$ (outer). Or reverse the order. Choosing the correct order can simplify computation.</p></div>
    <div class="callout callout-key"><h4>Polar Coordinates</h4>
    <p>$x = r\\cos\\theta$, $y = r\\sin\\theta$, $dA = r\\,dr\\,d\\theta$ (the extra $r$ is the Jacobian).</p>
    <p>Use polar when the region has circular symmetry or the integrand contains $x^2 + y^2$.</p>
    ${WHY('Origin of the Jacobian factor $r$', '<p>A small polar cell has radial length $dr$ and circular arc length $r\\,d\\theta$, so its area is approximately $r\\,dr\\,d\\theta$. Because the arc length swept by $d\\theta$ grows proportionally with distance $r$ from the origin, the area element includes the factor $r$.</p>')}</div>
    <div class="callout callout-key"><h4>Triple Integrals & Cylindrical Coordinates</h4>
    <p>$$\\iiint_E f(x,y,z)\\,dV = \\int\\int\\int f\\,dz\\,dy\\,dx$$</p>
    <p><strong>Cylindrical</strong> ($r, \\theta, z$): $x = r\\cos\\theta$, $y = r\\sin\\theta$, $z = z$. $dV = r\\,dz\\,dr\\,d\\theta$. Best for cylinders, cones, pipes.</p>
    <p><strong>Spherical</strong> ($\\rho, \\phi, \\theta$): $dV = \\rho^2 \\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$. Best for spheres and regions with spherical symmetry.</p></div>
    <h4>Where the spherical factor comes from</h4>
    <p>Build a small box at distance $\\rho$ from the origin, where $\\phi$ is the angle down from the $z$ axis. Moving outward gives an edge $d\\rho$. Tilting by $d\\phi$ sweeps an arc of length $\\rho\\,d\\phi$. Turning by $d\\theta$ moves around a circle of radius $\\rho\\sin\\phi$, so that arc is $\\rho\\sin\\phi\\,d\\theta$. Multiply the three edges to get $\\rho^2\\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$. Check it on a ball of radius $R$: $\\frac{R^3}{3} \\cdot 2 \\cdot 2\\pi = \\frac{4}{3}\\pi R^3$.</p>
    <div class="callout callout-key"><h4>Applications of Multiple Integrals</h4>
    <ul>
      <li><strong>Volume:</strong> $V = \\iiint_E 1\\,dV$.</li>
      <li><strong>Mass:</strong> $M = \\iiint_E \\rho(x,y,z)\\,dV$ where $\\rho$ is density.</li>
      <li><strong>Center of Mass:</strong> $\\bar{x} = \\frac{1}{M}\\iiint x\\rho\\,dV$, $\\bar{y} = \\frac{1}{M}\\iiint y\\rho\\,dV$, $\\bar{z} = \\frac{1}{M}\\iiint z\\rho\\,dV$.</li>
      <li><strong>Moment of Inertia:</strong> $I_z = \\iiint (x^2 + y^2)\\rho\\,dV$ (about $z$-axis).</li>
    </ul></div>
  ` },
  definition: { html: `<p><strong>Double Integral:</strong> $\\iint_R f\\,dA$ = volume under $z = f(x,y)$ above region $R$.</p><p><strong>Jacobian:</strong> The scaling factor when changing coordinate systems.</p>` },
  examples: [{
    title: 'Computing a Double Integral',
    problem: '$\\int_0^1 \\int_0^x xy\\,dy\\,dx$.',
    steps: [
      { title: 'Inner integral (w.r.t. $y$)', content: '$\\int_0^x xy\\,dy = x\\left[\\frac{y^2}{2}\\right]_0^x = \\frac{x^3}{2}$.', why: 'Treat $x$ as constant. $\\int xy\\,dy = x \\cdot \\frac{y^2}{2}$.' },
      { title: 'Outer integral', content: '$\\int_0^1 \\frac{x^3}{2}\\,dx = \\frac{1}{2} \\cdot \\frac{x^4}{4}\\Big|_0^1 = \\frac{1}{8}$.', why: 'Now integrate the result w.r.t. $x$.' }
    ]
  },
  {
    title: 'Double Integral in Polar Coordinates',
    problem: 'Find the volume under $z = e^{-(x^2+y^2)}$ over the unit disk $x^2 + y^2 \\leq 1$.',
    steps: [
      { title: 'Convert to polar', content: '$x^2 + y^2 = r^2$. Integrand: $e^{-r^2}$. $dA = r\\,dr\\,d\\theta$. Limits: $0 \\leq r \\leq 1$, $0 \\leq \\theta \\leq 2\\pi$.', why: 'Circular region and radial integrand make polar coordinates natural.' },
      { title: 'Set up iterated integral', content: '$\\int_0^{2\\pi} \\int_0^1 e^{-r^2} \\cdot r\\,dr\\,d\\theta$.', why: 'The extra $r$ is the Jacobian; without it, the integral would be wrong.' },
      { title: 'Inner integral (u-sub)', content: 'Let $u = -r^2$, $du = -2r\\,dr$. $\\int_0^1 re^{-r^2}\\,dr = -\\frac{1}{2}[e^{-r^2}]_0^1 = -\\frac{1}{2}(e^{-1} - 1) = \\frac{1-e^{-1}}{2}$.', why: 'The $r$ in $r\\,dr$ makes u-substitution possible.' },
      { title: 'Outer integral', content: '$\\int_0^{2\\pi} \\frac{1-e^{-1}}{2}\\,d\\theta = \\pi(1-e^{-1}) \\approx 1.986$.', why: 'The inner result is constant w.r.t. $\\theta$, so multiply by $2\\pi$.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a double integral?', back: 'Sum of f(x,y) over a 2D region. Computes volume under z=f(x,y). Evaluate by iterated integration.' },
      { type: 'why', front: 'Can you switch integration order?', back: 'Fubini Theorem: if f is continuous on rectangular region, order does not matter. Can simplify hard integrals.' }
    ],
    exercises: [
    { difficulty: 'easy', question: '$\\int_0^1 \\int_0^1 1\\,dy\\,dx = $?', options: ['$0$', '$1$', '$2$', '$1/2$'], correctIndex: 1, hint: '<p>$\\int_0^1 1\\,dy = 1$. Then $\\int_0^1 1\\,dx = 1$.</p>', correctExplanation: 'This computes the area of the unit square: $1 \\times 1 = 1$.', wrongExplanations: { 0: 'The integrand is 1, and the region has area 1. Not 0.', 2: 'Both bounds go from 0 to 1; area is $1 \\times 1 = 1$.', 3: 'That would be the area of a triangle, not a square.' } },
    { difficulty: 'medium', question: '$\\int_0^{2\\pi} \\int_0^1 r\\,dr\\,d\\theta = $?', options: ['$\\pi$', '$2\\pi$', '$\\pi/2$', '$1$'], correctIndex: 0, hint: '<p>This computes the area of a unit disk in polar coordinates.</p>', correctExplanation: 'Inner: $\\int_0^1 r\\,dr = 1/2$. Outer: $\\int_0^{2\\pi} 1/2\\,d\\theta = \\pi$. Area of unit circle = $\\pi$.', wrongExplanations: { 1: '$\\int_0^{2\\pi} d\\theta = 2\\pi$, but multiply by $1/2$ from the inner integral.', 2: 'The outer integral gives $2\\pi \\cdot 1/2 = \\pi$, not $\\pi/2$.', 3: 'The Jacobian ($r$) is already included in the integrand.' } },
    { difficulty: 'medium', question: 'To convert $\\iint_R x^2 + y^2\\,dA$ over a disk to polar:', options: ['$\\int\\int r^2 \\cdot r\\,dr\\,d\\theta$', '$\\int\\int r^2\\,dr\\,d\\theta$', '$\\int\\int r\\,dr\\,d\\theta$', '$\\int\\int (r\\cos\\theta)^2\\,dr\\,d\\theta$'], correctIndex: 0, hint: '<p>$x^2 + y^2 = r^2$ and $dA = r\\,dr\\,d\\theta$.</p>', correctExplanation: '$x^2+y^2 = r^2$, $dA = r\\,dr\\,d\\theta$. Integrand becomes $r^2 \\cdot r = r^3$.', wrongExplanations: { 1: 'Missing the Jacobian $r$ from $dA = r\\,dr\\,d\\theta$.', 2: 'That only has the Jacobian, not the function $r^2$.', 3: 'The entire integrand $x^2 + y^2$ transforms to $r^2$, and the area element contributes an additional factor of $r$.' } },
    { difficulty: 'hard', question: 'What does $\\iiint_E 1\\,dV$ compute?', options: ['Surface area of $E$', 'Volume of $E$', 'Mass of $E$', 'Average value of 1'], correctIndex: 1, hint: '<p>Integrating the constant 1 over a region gives the measure of that region.</p>', correctExplanation: 'In 3D, integrating 1 over a region gives its volume, just as in 2D it gives area.', wrongExplanations: { 0: 'Surface area requires a surface integral, not a volume integral.', 2: 'Mass requires $\\iiint \\rho\\,dV$ where $\\rho$ is the density, not 1 (unless $\\rho = 1$).', 3: 'Average value divides by volume: $\\bar{f} = \\frac{1}{V}\\iiint f\\,dV$.' } },
    { difficulty: 'hard', question: 'The Jacobian for spherical coordinates ($\\rho, \\phi, \\theta$) is:', options: ['$\\rho$', '$\\rho^2$', '$\\rho^2 \\sin\\phi$', '$\\rho \\sin\\phi$'], correctIndex: 2, hint: '<p>$dV = \\rho^2 \\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$.</p>', correctExplanation: 'The spherical Jacobian is $\\rho^2 \\sin\\phi$. This accounts for the stretching in all three coordinate directions.', wrongExplanations: { 0: '$\\rho$ is the cylindrical Jacobian (in the $r$-direction).', 1: 'Missing the $\\sin\\phi$ factor from the polar angle.', 3: 'Missing one factor of $\\rho$: it is $\\rho^2$, not $\\rho$.' } },
    { difficulty: 'easy', question: 'In an iterated integral $\\int_a^b \\int_{c}^{d} f(x,y)\\,dy\\,dx$, which variable is integrated first?', options: ['$x$', '$y$', 'Either', 'Neither'], correctIndex: 1, hint: '<p>The innermost integral is evaluated first.</p>', correctExplanation: 'The inner integral ($dy$) is computed first, producing a function of $x$. Then the outer integral ($dx$) is computed.', wrongExplanations: { 0: '$x$ is the outer variable, integrated last.', 2: 'The order matters and is determined by the limits of integration.', 3: 'Both variables are integrated; inner first, outer second.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: '$\\int_0^1 \\int_0^1 1\\,dy\\,dx =$?', accept: [1, '1'], placeholder: 'Number', explanation: 'Area of unit square = 1.' },
    { difficulty: 'easy', question: '$\\int_0^2 \\int_0^3 xy\\,dy\\,dx =$?', accept: [9, '9'], placeholder: 'Number', explanation: 'Inner: $\\int_0^3 xy\\,dy = x \\cdot 9/2$. Outer: $\\int_0^2 9x/2\\,dx = 9$.' },
    { difficulty: 'medium', question: 'In polar coordinates, $dA =$? (include $r$)', accept: ['r dr dtheta', 'r*dr*dtheta', 'r dr d\\theta'], placeholder: 'e.g. x dx dy', explanation: '$dA = r\\,dr\\,d\\theta$.' },
    { difficulty: 'medium', question: 'Area of a disk of radius 2 using polar: $\\int_0^{2\\pi} \\int_0^2 r\\,dr\\,d\\theta =$?', accept: ['4pi', '4\\pi'], placeholder: 'Answer', explanation: '$\\int_0^2 r\\,dr = 2$. $\\int_0^{2\\pi} 2\\,d\\theta = 4\\pi$.' },
    { difficulty: 'hard', question: 'Find the volume given in spherical coordinates by $0 \\le \\rho \\le 2$, $0 \\le \\phi \\le \\pi/3$, and all $\\theta$. Answer as a multiple of $\\pi$.', accept: ['8pi/3', '(8/3)pi'], placeholder: 'e.g. 7pi/2', hint: '<p>Integrate in all three spherical variables, with the volume element.</p>', explanation: 'The integral is $2\\pi \\cdot \\int_0^{\\pi/3}\\sin\\phi\\,d\\phi \\cdot \\int_0^{2} \\rho^2\\,d\\rho$. The angle integral is one half, so the volume is $\\pi \\cdot \\frac{2^3}{3}$.' },
    { difficulty: 'hard', question: 'What is the average distance from the center over all points of a solid ball of radius 8?', accept: ['6'], placeholder: 'e.g. 7/3', hint: '<p>Integrate the distance over the ball, then divide by the volume.</p>', explanation: 'In spherical coordinates the integral of the distance is $4\\pi\\int_0^{8} \\rho \\cdot \\rho^2\\,d\\rho = \\pi \\cdot 8^4$. The volume is $\\frac{4}{3}\\pi \\cdot 8^3$. The quotient is $\\frac{3}{4} \\cdot 8 = 6$.' },
    { difficulty: 'easy', question: '$\\int_0^4 \\int_0^3 x\\,dy\\,dx =$?', accept: ['24'], placeholder: 'Number', hint: '<p>The inner integral treats x as a constant.</p>', explanation: 'The inner integral is $3x$. Then $\\int_0^4 3x\\,dx = 24$.' },
    { difficulty: 'medium', question: 'Integrate $x^2y^3$ over the unit square $[0,1] \\times [0,1]$. Give a fraction.', accept: ['1/12'], placeholder: 'e.g. 3/7', hint: '<p>The integrand splits into two separate integrals.</p>', explanation: 'The integral splits into one integral in $x$ and one in $y$, so it is $\\frac{1}{3} \\cdot \\frac{1}{4} = \\frac{1}{12}$.' },
    { difficulty: 'medium', question: 'Use a double integral to find the area between $y = x^2$ and $y = 2x$. Give a fraction or a whole number.', accept: ['4/3'], placeholder: 'e.g. 7/5', hint: '<p>Find where the curves meet, then integrate the height 1 between them.</p>', explanation: 'The curves meet at $x = 0$ and $x = 2$. The area is $\\int_0^{2} (2x - x^2)\\,dx = \\frac{4}{3}$.' },
    { difficulty: 'easy', question: '$\\int_0^2 \\int_0^5 y\\,dy\\,dx =$?', accept: ['25'], placeholder: 'Number', hint: '<p>The inner integral is in y.</p>', explanation: 'The inner integral is $\\frac{25}{2}$. It does not depend on $x$, so the value is $2 \\cdot \\frac{25}{2} = 25$.' },
    { difficulty: 'hard', question: 'Integrate $xy$ over the quarter disk $x^2 + y^2 \\le 4$ with $x \\ge 0$ and $y \\ge 0$.', accept: ['2'], placeholder: 'e.g. 7/3', hint: '<p>Use polar coordinates, with the extra factor r in the area element.</p>', explanation: 'In polar coordinates the integral is $\\int_0^{\\pi/2}\\cos\\theta\\sin\\theta\\,d\\theta \\cdot \\int_0^{2} r^3\\,dr$. The angle integral is one half, so the value is $\\frac{2^4}{8} = 2$.' },
    { difficulty: 'hard', question: 'Find the volume between the surfaces $z = x^2 + y^2$ and $z = 8 - x^2 - y^2$. Answer as a multiple of $\\pi$.', accept: ['16pi', '16*pi'], placeholder: 'e.g. 7pi', hint: '<p>Find the circle where the two surfaces meet.</p>', explanation: 'They meet where $r^2 = 4$. The volume is $2\\pi\\int_0^2 (8 - 2r^2)\\,r\\,dr$, which is $\\pi \\cdot 16$.' },
    { difficulty: 'medium', question: 'A field is the rectangle $0 \\le x \\le 4$, $0 \\le y \\le 3$, in km. Rain leaves a depth of $10 + 2x$ millimeters. What is the average depth over the field, in millimeters?', accept: [14], placeholder: 'e.g. 7/2', hint: '<p>Average means the integral divided by the area.</p>', explanation: 'The depth does not depend on $y$, and the average of $x$ is half of 4. So the average is $10 + 4 = 14$ millimeters.' },
    { difficulty: 'medium', question: 'Integrate $y$ over the region $0 \\le x \\le 3$, $0 \\le y \\le 2x$.', accept: ['18'], placeholder: 'e.g. 7/5', hint: '<p>Integrate in y first, with a limit that depends on x.</p>', explanation: 'The inner integral is $2x^2$. Then $\\int_0^3 2x^2\\,dx = 18$.' },
    { difficulty: 'medium', question: 'A random point has a constant density on the rectangle $0 \\le x \\le 4$, $0 \\le y \\le 5$, and density 0 elsewhere. What is the value of the density on the rectangle?', accept: ['1/20', '0.05'], placeholder: 'e.g. 1/7', hint: '<p>The integral of the density over the region must equal 1.</p>', explanation: 'The integral of the constant $c$ over the rectangle is $c \\cdot 20$. It must equal 1, so $c = \\frac{1}{20}$.' },
    { difficulty: 'hard', question: 'Find the area inside the curve $r = 4\\cos\\theta$. Answer as a multiple of $\\pi$.', accept: ['4pi', '4*pi'], placeholder: 'e.g. 7pi/3', hint: '<p>Sketch the curve to see which angles trace it once.</p>', explanation: 'The curve is traced once for $-\\pi/2 \\le \\theta \\le \\pi/2$. It is a circle of diameter 4, so the area is $\\pi \\cdot \\frac{16}{4}$.' },
    { difficulty: 'medium', question: 'Find the triple integral of $x$ over the box $0 \\le x \\le 4$, $0 \\le y \\le 2$, $0 \\le z \\le 3$.', accept: ['48'], placeholder: 'Number', hint: '<p>The inner integrals in y and z give the lengths of those sides.</p>', explanation: 'The integral of $x$ is $8$. The other two integrals give 2 and 3, so the value is $8 \\cdot 2 \\cdot 3 = 48$.' },
    { difficulty: 'hard', question: 'Change the order of integration, then evaluate $\\int_0^{1.2}\\int_y^{1.2} e^{x^2}\\,dx\\,dy$ to 3 decimals.', accept: [1.61], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Sketch the region and integrate in y first.</p>', explanation: 'The region is $0 \\le y \\le x \\le 1.2$, so the integral becomes $\\int_0^{1.2} x e^{x^2}\\,dx$. It equals $\\frac{e^{1.44} - 1}{2} \\approx 1.61$.' },
    { difficulty: 'easy', question: 'What is the value of the inner integral $\\int_0^4 (x + y)\\,dy$ at $x = 3$?', accept: ['20'], placeholder: 'Number', hint: '<p>Hold x constant while you integrate in y.</p>', explanation: 'The integral is $xy + \\frac{y^2}{2}$ from 0 to 4. At $x = 3$ this is $12 + 8 = 20$.' },
    { difficulty: 'hard', question: 'A plate covers $0 \\le x \\le 3$, $0 \\le y \\le 2$ in meters and has the constant density 5 kg/m². What is its moment of inertia about the $y$-axis, in kg·m²?', accept: ['90'], placeholder: 'Number', hint: '<p>Square the distance to the axis and multiply by the density.</p>', explanation: 'The distance to the $y$-axis is $x$, so $I = \\int_0^3\\int_0^2 5x^2\\,dy\\,dx = \\frac{5 \\cdot 2 \\cdot 27}{3} = 90$.' },
    { difficulty: 'easy', question: 'A region $R$ is split into two parts, $R_1$ and $R_2$. Suppose $\\iint_R f\\,dA = 12$ and $\\iint_{R_1} f\\,dA = 7$. What is $\\iint_{R_2} 3f\\,dA$?', accept: [15], placeholder: 'Number', hint: '<p>The integrals over the two parts add up to the integral over the whole region.</p>', explanation: 'The part $R_2$ holds the rest of the integral of $f$, which is $12 - 7 = 5$. The constant factor moves in front: $3 \\cdot 5 = 15$.' },
    { difficulty: 'hard', question: 'What is the average height of the hemisphere $z = \\sqrt{9 - x^2 - y^2}$ over its disk?', accept: ['2'], placeholder: 'e.g. 7/5', hint: '<p>Divide the volume of the solid by the area of its base.</p>', explanation: 'The volume under the hemisphere is $\\frac{2}{3}\\pi \\cdot 3^3$, and the disk has area $\\pi \\cdot 3^2$. Their quotient is $\\frac{2 \\cdot 3}{3} = 2$.' },
    { difficulty: 'easy', question: '$\\int_1^3 \\int_2^5 \\int_1^5 1\\,dz\\,dy\\,dx =$?', accept: [24], placeholder: 'Number', hint: '<p>A triple integral of one gives a volume.</p>', explanation: 'The integral is the volume of the box, the product of its three side lengths: $2 \\cdot 3 \\cdot 4 = 24$.' },
    { difficulty: 'hard', question: 'A thin plate with the same density everywhere fills the region $0 \\le x \\le 2$, $0 \\le y \\le x^2$. What is the $y$-coordinate of its center of mass?', accept: ['6/5', '1.2'], placeholder: 'e.g. 7/4', hint: '<p>Divide the integral of y by the area.</p>', explanation: 'The area is $\\frac{8}{3}$. The integral of $y$ is $\\int_0^{2} \\frac{x^4}{2}\\,dx = \\frac{16}{5}$. Their quotient is $\\frac{6}{5}$.' },
    { difficulty: 'easy', question: 'Integrate the constant 5 over the triangle with vertices $(0,0)$, $(4,0)$, and $(0,3)$.', accept: ['30'], placeholder: 'Number', hint: '<p>A constant integrand times the area of the triangle.</p>', explanation: 'The triangle has area $6$. So the integral is $5 \\cdot 6 = 30$.' },
    { difficulty: 'hard', question: 'Integrate $e^{-(x^2 + y^2)}$ over the disk of radius 1.5 centered at the origin. Give 3 decimals.', accept: [2.81], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Polar coordinates supply the factor r that the substitution needs.</p>', explanation: 'In polar coordinates the integral is $2\\pi\\int_0^{1.5} r e^{-r^2}\\,dr$, which is $\\pi(1 - e^{-2.25}) \\approx 2.81$.' },
    { difficulty: 'medium', question: 'A triangular plate $0 \\le y \\le x \\le 3$ (in meters) has the density $2y$ kg/m². What is its mass in kilograms?', accept: ['9'], placeholder: 'e.g. 7/4', hint: '<p>The mass is the integral of the density over the plate.</p>', explanation: 'The inner integral is $\\int_0^x 2y\\,dy = x^2$. Then $\\int_0^3 x^2\\,dx = 9$ kg.' },
    { difficulty: 'hard', question: 'A cone is $0 \\le r \\le 3$, $0 \\le z \\le 4(1 - r/3)$ in cylindrical coordinates. What is its volume, as a multiple of $\\pi$?', accept: ['12pi', '12*pi'], placeholder: 'e.g. 7pi/2', hint: '<p>Integrate z first, then keep the factor r of the volume element.</p>', explanation: 'The volume is $2\\pi\\int_0^3 4(1 - r/3)\\,r\\,dr$. This gives $\\pi \\cdot \\frac{9 \\cdot 4}{3}$.' },
    { difficulty: 'medium', question: 'Find the area of the region $0 \\le x \\le 9$, $0 \\le y \\le \\sqrt{x}$.', accept: ['18'], placeholder: 'e.g. 7/4', hint: '<p>The height of the region at x is the square root.</p>', explanation: 'The area is $\\int_0^{9} \\sqrt{x}\\,dx = \\frac{2}{3}x^{3/2}$ at $x = 9$, which is $\\frac{2 \\cdot 27}{3} = 18$.' },
    { difficulty: 'medium', question: 'A ball with a hollow core has the constant density 3 between the radii 1 and 2. What is its mass, the integral of the density over the solid, as a multiple of $\\pi$?', accept: ['28pi', '28*pi'], placeholder: 'e.g. 7pi/2', hint: '<p>The integral of a constant density is the density times the volume.</p>', explanation: 'The volume between the radii is $\\frac{4}{3}\\pi(8 - 1)$. Times the density 3, the mass is $\\pi \\cdot 28$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Evaluate $\\int_0^1 \\int_0^x xy\\,dy\\,dx$.', steps: [
      { content: 'Inner: $\\int_0^x xy\\,dy = x \\cdot \\frac{y^2}{2}\\Big|_0^x = \\frac{x^3}{2}$.' },
      { content: 'Outer: $\\int_0^1 \\frac{x^3}{2}\\,dx = \\frac{1}{2} \\cdot \\frac{x^4}{4}\\Big|_0^1 = \\frac{1}{8}$.' }
    ], explanation: 'Inner integral: treat outer variable as constant. Then integrate result.' },
    { difficulty: 'hard', question: 'Find the volume of the unit sphere using spherical coordinates.', steps: [
      { content: '$V = \\int_0^{2\\pi} \\int_0^{\\pi} \\int_0^1 \\rho^2 \\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$.' },
      { content: 'Inner: $\\int_0^1 \\rho^2\\,d\\rho = 1/3$.' },
      { content: 'Middle: $\\int_0^{\\pi} \\sin\\phi\\,d\\phi = [-\\cos\\phi]_0^{\\pi} = 2$.' },
      { content: 'Outer: $\\int_0^{2\\pi} d\\theta = 2\\pi$.' },
      { content: '$V = \\frac{1}{3} \\cdot 2 \\cdot 2\\pi = \\frac{4\\pi}{3}$.' }
    ], explanation: 'Spherical coordinates are natural for spheres. The Jacobian $\\rho^2\\sin\\phi$ is essential.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each coordinate system to its Jacobian:', pairs: [
      { left: 'Cartesian', right: '$1$' },
      { left: 'Polar/Cylindrical', right: '$r$' },
      { left: 'Spherical', right: '$\\rho^2 \\sin\\phi$' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'medium', context: 'Order of integration:', expression: 'In $\\int_a^b \\int_{c}^{d} f\\,dy\\,dx$, integrate {{0}} first, then {{1}}.', blanks: [ { accept: ['y', 'dy'], size: 3 }, { accept: ['x', 'dx'], size: 3 } ], explanation: 'Inner variable first, outer variable second.' },
    { difficulty: 'medium', context: 'Average value:', expression: 'The average of $f$ over a region $R$ of the plane is $\\iint_R f\\,dA$ divided by the {{0}} of $R$.', blanks: [ { accept: ['area'], size: 6 } ], explanation: 'An average is a total divided by the amount that it is spread over. For a region of the plane this amount is its area, $\\iint_R 1\\,dA$.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Compute the volume of $z = 4 - x^2 - y^2$ above $z = 0$ using polar.', parts: [
      { question: 'What is the radius of the base? ($z = 0$ gives $r^2 = $?)', accept: [4, '4', '2'], placeholder: 'r or r\u00b2', explanation: '$0 = 4 - r^2 \\Rightarrow r^2 = 4$, so $r = 2$.' },
      { question: 'Set up the integral: $\\int_0^{2\\pi} \\int_0^2 (4-r^2) \\cdot r\\,dr\\,d\\theta$. Inner integral value:', accept: [4, '4'], placeholder: 'Number', explanation: '$\\int_0^2 (4r - r^3)\\,dr = [2r^2 - r^4/4]_0^2 = 8 - 4 = 4$.' },
      { question: 'Total volume:', accept: ['8pi', '8\\pi', '25.13'], placeholder: 'Volume', explanation: '$\\int_0^{2\\pi} 4\\,d\\theta = 8\\pi$.' },
    { difficulty: 'hard', question: 'Evaluate $\\oint_C x\\,dy - y\\,dx$ around the unit circle using Green\'s theorem.', parts: [
      { question: '$Q_x - P_y = 1 - (-1) =$?', accept: [2, '2'], placeholder: 'Number', explanation: '$\\frac{\\partial x}{\\partial x} = 1$, $\\frac{\\partial(-y)}{\\partial y} = -1$. Difference: $2$.' },
      { question: '$\\iint_D 2\\,dA = 2\\pi r^2 = 2\\pi(1)^2 =$?', accept: ['2pi', '6.28'], placeholder: 'Number', explanation: 'Area of unit circle: $\\pi$. Result: $2\\pi$.' }
    ], completionMessage: 'Green\'s theorem: $\\oint_C (P\\,dx + Q\\,dy) = \\iint_D (Q_x - P_y)\\,dA$.' }
    ], completionMessage: 'Polar integration for circular symmetry: convert $x^2+y^2 = r^2$ and include the $r$ Jacobian.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Multiple Integrals Strategy</h4>
    <ol><li><strong>Sketch the region</strong> and determine bounds.</li>
    <li><strong>Inner integral first:</strong> treat the outer variable as constant.</li>
    <li><strong>Polar for circles:</strong> Use $dA = r\\,dr\\,d\\theta$. Do not forget the $r$.</li>
    <li><strong>Spherical for spheres:</strong> $dV = \\rho^2\\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$.</li></ol></div>` }
}

] // end topics array
}); // end module push
})();
