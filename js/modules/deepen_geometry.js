/* Deeper practice for geometry. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Small builders that keep the item shapes uniform. Wrong-answer notes follow the option order. */
  const notes = (correct, list) => {
    const out = {};
    let next = 0;
    for (let i = 0; i <= list.length; i += 1) if (i !== correct) out[i] = list[next++];
    return out;
  };
  const num = (difficulty, question, answer, verify, hint, explanation, tolerance = 0) =>
    ({ difficulty, question, accept: [answer], tolerance, verify, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const part = (question, answer, verify, explanation, tolerance = 0) =>
    ({ question, accept: [answer], tolerance, verify, placeholder: 'Number', explanation });
  const chain = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const mc = (difficulty, question, options, correctIndex, hint, correctExplanation, wrong) =>
    ({ difficulty, question, options, correctIndex, hint: `<p>${hint}</p>`, correctExplanation, wrongExplanations: notes(correctIndex, wrong) });
  const pick = (difficulty, scenario, options, correctIndex, explanation, wrong) =>
    ({ difficulty, scenario, options, correctIndex, explanation, wrongExplanations: notes(correctIndex, wrong) });
  const card = (type, front, back) => ({ type, front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });

  window.DeepenContent.add('geometry', {
    'points-lines-angles': {
      freeResponse: [
        num('medium', S`What is the smaller angle, in degrees, between the hands of a clock at $3{:}40$?`,
          130, () => { const d = Math.abs(40 * 6 - (3 * 30 + 40 * 0.5)); return Math.min(d, 360 - d); }, S`The hour hand moves $0.5^\circ$ each minute.`,
          S`The minute hand is at $240^\circ$ and the hour hand at $110^\circ$, so the angle is $130^\circ$. Keeping the hour hand at $3$ would give $150^\circ$.`),
        num('easy', S`A light ray hits a flat mirror at $35^\circ$ to the normal. The reflected ray makes the same angle. What is the angle in degrees between the two rays?`,
          70, () => 35 + 35, S`The normal sits between the rays.`,
          S`The angles on both sides of the normal add to $70^\circ$.`),
        num('hard', S`Two angles are both supplementary and a vertical pair. What is each angle in degrees?`,
          90, () => 180 / 2, S`Vertical angles are equal.`,
          S`$x + x = 180$ gives $x = 90^\circ$.`),
        num('medium', S`A ship sails on a bearing of $070^\circ$, measured clockwise from north. What bearing in degrees takes it straight back?`,
          250, () => (70 + 180) % 360, S`Turning back is a half turn.`,
          S`$70 + 180 = 250^\circ$. The two north lines are parallel, and the path is a transversal.`)
      ],
      strategySelect: [
        pick('medium', S`A figure shows two parallel lines and a zigzag between them, and asks for the angle at the bend.`,
          [S`Measure the drawing`, S`Draw a third line through the bend, parallel to the other two, and add the two angle pieces`, S`Assume the bend is $90^\circ$`, S`Add all the angles shown`], 1,
          S`The helper line splits the bend into two angles that match given angles by alternate interior angles.`,
          [S`A sketch need not be to scale.`, S`Nothing forces a right angle.`, S`The given angles do not sit at one point, so their sum need not be the bend.`])
      ],
      flashCards: [
        card('define', S`What must be true before you say alternate interior angles are equal?`, S`The two lines cut by the transversal are parallel.`),
        card('how', S`How do adjacent angles on a straight line relate?`, S`They add to $180^\circ$.`),
        card('define', S`What do the angles around one point add to?`, S`$360^\circ$.`)
      ],
      verificationHabits: [
        habit('Failure condition', S`Look for a stated parallel mark before using parallel-line angle rules.`),
        habit('Special value', S`Check that complements are acute and that supplements fill a straight line.`),
        habit('Order of magnitude', S`Compare your answer with the figure: an acute-looking angle should not come out near $150^\circ$, unless the figure is not to scale.`),
        habit('Conservation', S`Angles around one point total $360^\circ$.`)
      ],
      counterexamples: [
        counter(S`Alternate interior angles are always equal.`, S`The $y$-axis crosses $y = 0$ at $90^\circ$ and $y = x + 1$ at $45^\circ$ and $135^\circ$, so no alternate interior pair matches.`, S`The two lines must be parallel.`),
        counter(S`Two angles that add to $180^\circ$ form a straight line together.`, S`Two right angles at opposite corners of a square add to $180^\circ$ but share no side.`, S`They must also be adjacent.`)
      ]
    },

    'triangles': {
      freeResponse: [
        num('easy', S`A $1.5$ m stick casts a $2$ m shadow. At the same time a tree casts a $24$ m shadow on level ground. How tall is the tree in meters?`,
          18, () => 24 * 1.5 / 2, S`The sun makes similar right triangles.`,
          S`$\frac{h}{24} = \frac{1.5}{2}$ gives $h = 18$ m.`),
        num('hard', S`Two sides of a triangle are $4$ and $9$. How many whole-number lengths can the third side have?`,
          7, () => { let c = 0; for (let s = 1; s < 40; s += 1) if (s < 4 + 9 && s > 9 - 4) c += 1; return c; }, S`The third side is less than the sum and more than the difference.`,
          S`$5 < s < 13$ allows $6, 7, \ldots, 12$: seven values.`),
        num('medium', S`Two similar triangular sails have areas $27$ and $48$ square meters. The shortest side of the smaller sail is $6$ m. How long is the shortest side of the larger sail, in meters?`,
          8, () => 6 * Math.sqrt(48 / 27), S`The area ratio is the square of the side ratio.`,
          S`$\frac{48}{27} = \frac{16}{9}$, so the side ratio is $\frac43$ and the side is $6 \cdot \frac43 = 8$ m. Multiplying by $\frac{16}{9}$ would use an area ratio on a length.`),
        num('medium', S`A screen is $48$ cm wide and $20$ cm tall. What is the length of its diagonal in cm?`,
          52, () => Math.hypot(48, 20), S`The sides meet at a right angle.`,
          S`$\sqrt{48^2 + 20^2} = \sqrt{2704} = 52$.`)
      ],
      multiPart: [
        chain('hard', S`An isosceles triangle has sides $13$, $13$, $10$. A circle sits inside and touches all three sides.`, [
          part(S`What is the height to the base of length $10$?`, 12, () => Math.sqrt(13 ** 2 - 5 ** 2), S`$\sqrt{169 - 25} = 12$.`),
          part(S`What is the area?`, 60, () => 0.5 * 10 * 12, S`$\frac12 \cdot 10 \cdot 12 = 60$.`),
          part(S`Joining the circle center to the three corners cuts the area into three triangles of height $r$. What is $r$, to $2$ decimals?`, 3.33, () => 60 / ((13 + 13 + 10) / 2), S`$\frac12 r(13 + 13 + 10) = 60$ gives $18r = 60$, so $r \approx 3.33$.`, 0.005),
          part(S`Check: the center lies on the altitude. How far is it below the top vertex, to $2$ decimals?`, 8.67, () => 12 - 10 / 3, S`$12 - r \approx 8.67$. The radius to a slanted side makes a right triangle similar to half of the large one, so $\frac{r}{12 - r}$ must equal $\frac{5}{13}$. With $r = \frac{10}{3}$ it is $\frac{10}{26} = \frac{5}{13}$.`, 0.005)
        ], S`The area formula from the center gives the inradius: area equals $r$ times half the perimeter.`)
      ],
      strategySelect: [
        pick('medium', S`Two sides and a non-included angle of one triangle match those of another, and you want to prove congruence.`,
          [S`Apply SAS`, S`Recognize that SSA does not establish congruence and check for additional conditions, such as a right angle`, S`Apply AAA`, S`Declare them congruent since three parts match`], 1,
          S`SSA can fit two different triangles. If the known angle is a right angle, the parts are a hypotenuse and a leg, and only one triangle fits.`,
          [S`SAS needs the angle between the two sides.`, S`AAA gives similarity only.`, S`The position of the angle matters.`])
      ],
      flashCards: [
        card('define', S`What does the triangle inequality require of three lengths?`, S`Each side is shorter than the sum of the other two.`),
        card('define', S`If similar triangles have side ratio $k$, what is their area ratio?`, S`$k^2$.`),
        card('define', S`Which side is the hypotenuse?`, S`The side opposite the right angle, the longest one.`)
      ],
      verificationHabits: [
        habit('Special value', S`Check that the longest side is shorter than the sum of the other two.`),
        habit('Dimensions', S`Lengths scale by $k$, areas by $k^2$.`),
        habit('Order of magnitude', S`In a right triangle the hypotenuse is longer than each leg and shorter than their sum.`),
        habit('Failure condition', S`Use $a^2 + b^2 = c^2$ only with a known right angle.`)
      ],
      counterexamples: [
        counter(S`Triangles with equal angles are congruent.`, S`Equilateral triangles with sides $1$ and $2$ both have angles of $60^\circ$.`, S`Equal angles give similarity. You need one side to fix the size.`),
        counter(S`Any three positive lengths form a triangle.`, S`Lengths $1$, $2$, $5$ cannot close, since $1 + 2 < 5$.`, S`The triangle inequality must hold.`)
      ]
    },

    'circles': {
      exercises: [
        mc('medium', S`A line touches a circle at exactly one point $T$. What angle does it make with the radius to $T$?`,
          [S`$45^\circ$`, S`$60^\circ$`, S`$90^\circ$`, S`It depends on the radius`], 2, S`The point of contact is the closest point on the line to the center.`,
          S`The shortest segment from a point to a line is perpendicular to it, so the angle is $90^\circ$.`,
          [S`Nothing forces half a right angle.`, S`That is an angle of an equilateral triangle, which does not appear here.`, S`The angle is the same for every circle.`])
      ],
      freeResponse: [
        num('medium', S`A wheel has radius $0.35$ m. How many turns does it make over $1$ km without slipping? Round to the nearest whole turn.`,
          455, () => Math.round(1000 / (2 * Math.PI * 0.35)), S`One turn covers one circumference.`,
          S`The circumference is $2\pi(0.35) \approx 2.199$ m, and $1000 / 2.199 \approx 454.7$, which rounds to $455$.`, 0.5),
        num('hard', S`A rope fits tightly around a circular pond of radius $50$ m. You add $1$ m of rope and lay it as a larger circle with the same center. How wide in cm is the gap between the rope and the pond? Round to the nearest cm.`,
          16, () => Math.round(100 / (2 * Math.PI)), S`Compare $2\pi r$ with $2\pi (r + h)$.`,
          S`$2\pi(r + h) - 2\pi r = 2\pi h = 1$, so $h = \frac{1}{2\pi}$ m, about $16$ cm. The radius cancels: a $50$ m pond and a planet give the same gap.`, 0.5)
      ],
      multiPart: [
        chain('medium', S`A running track has two straight sides of $100$ m joined by two semicircles of diameter $60$ m.`, [
          part(S`What is the length of the inside edge in meters, to $1$ decimal?`, 388.5, () => 200 + Math.PI * 60, S`The semicircles make one full circle: $200 + 60\pi \approx 388.5$.`, 0.05),
          part(S`What area does the track enclose in square meters, to the nearest whole number?`, 8827, () => 100 * 60 + Math.PI * 30 ** 2, S`$6000 + 900\pi \approx 8827$.`, 0.5),
          part(S`A runner keeps $1.2$ m outside the edge. How many meters longer is one lap, to $2$ decimals?`, 7.54, () => 2 * Math.PI * 1.2, S`Only the curved parts grow: $2\pi(31.2) - 2\pi(30) = 2.4\pi \approx 7.54$.`, 0.005),
          part(S`Check that the radius does not matter. On a track whose semicircles have diameter $90$ m, a runner again keeps $1.2$ m outside the edge. How many meters longer is one lap, to $2$ decimals?`, 7.54, () => 2 * Math.PI * (45 + 1.2) - 2 * Math.PI * 45, S`$2\pi(46.2) - 2\pi(45) = 2.4\pi \approx 7.54$, the same as before. The radius cancels.`, 0.005)
        ], S`Curved pieces can be joined into a full circle, and an offset adds $2\pi$ times the offset.`)
      ],
      strategySelect: [
        pick('easy', S`You need the area of a ring between circles of radius $5$ and $3$.`,
          [S`Compute $\pi(5 - 3)^2$`, S`Subtract the inner disk from the outer: $\pi(25 - 9)$`, S`Subtract the circumferences`, S`Average the radii and square`], 1,
          S`The ring area is $16\pi$.`,
          [S`$\pi \cdot 2^2$ is a small disk, not the ring.`, S`Circumferences are lengths.`, S`That is not an area of this ring.`])
      ],
      flashCards: [
        card('define', S`What is the difference between a chord and a diameter?`, S`A chord joins any two points of the circle. A diameter is a chord through the center, the longest kind.`),
        card('define', S`When may you use $s = r\theta$?`, S`When $\theta$ is measured in radians.`),
        card('how', S`How does an inscribed angle relate to the central angle on the same arc?`, S`It is half as large, for a vertex on the remaining arc.`)
      ],
      verificationHabits: [
        habit('Dimensions', S`Circumference and arc length are lengths. Areas carry squared units.`),
        habit('Limiting case', S`A $360^\circ$ sector must give the whole circle.`),
        habit('Order of magnitude', S`$\pi$ is about $3$, so a circle's area is a bit more than $3r^2$.`)
      ],
      counterexamples: [
        counter(S`Doubling the radius doubles the area.`, S`Radius $1$ gives $\pi$ and radius $2$ gives $4\pi$.`, S`Area grows with the square of the radius.`),
        counter(S`Every inscribed angle that intercepts a chord as long as the radius is $30^\circ$.`, S`The inscribed angle on the longer arc is $30^\circ$, but a vertex on the shorter arc sees $150^\circ$.`, S`State which arc holds the vertex.`)
      ]
    },

    'area-volume': {
      exercises: [
        mc('easy', S`A cone and a cylinder have the same radius and height. The cone's volume is what fraction of the cylinder's?`,
          [S`$\frac13$`, S`$\frac12$`, S`$\frac23$`, S`$1$`], 0, S`Recall $V = \frac13 \pi r^2 h$.`,
          S`$\frac13 \pi r^2 h$ against $\pi r^2 h$ gives one third.`,
          [S`One half is the ratio of a triangle to a rectangle, a flat shape.`, S`Two thirds belongs to a sphere inside its cylinder.`, S`The cone narrows to a point, so it holds less.`]),
        mc('medium', S`Every length of a solid triples. By what factor does its surface area grow?`,
          [S`$3$`, S`$6$`, S`$27$`, S`$9$`], 3, S`Area is two lengths multiplied.`,
          S`Each face scales by $3 \times 3 = 9$.`,
          [S`That is the factor for a single length.`, S`Adding $3 + 3$ is not how areas scale.`, S`$27$ is the volume factor.`])
      ],
      freeResponse: [
        num('easy', S`A parallelogram has base $9$, slant side $6$, and perpendicular height $4$. What is its area?`,
          36, () => 9 * 4, S`The height is measured at a right angle to the base.`,
          S`$9 \times 4 = 36$. The slant side is not the height.`),
        num('easy', S`A square pyramid has base side $6$ and height $5$. What is its volume?`,
          60, () => 6 ** 2 * 5 / 3, S`A pyramid holds one third of its prism.`,
          S`$\frac13 \cdot 36 \cdot 5 = 60$.`),
        num('medium', S`A solid cube of side $5$ cm has density $2.7$ g per cubic cm. What is its mass in grams?`,
          337.5, () => 5 ** 3 * 2.7, S`Mass is density times volume.`,
          S`$125 \times 2.7 = 337.5$ g.`, 0.05),
        num('hard', S`A solid ball of radius $3$ cm sinks fully into water in a cylinder of radius $6$ cm, with no overflow. By how many cm does the water rise?`,
          1, () => (4 / 3 * Math.PI * 3 ** 3) / (Math.PI * 6 ** 2), S`The water moves up by the ball's volume.`,
          S`The ball has volume $36\pi$, and the base area is $36\pi$, so the rise is $1$ cm.`),
        num('medium', S`A trapezoid has parallel sides $5$ and $9$ and height $4$. What is its area?`,
          28, () => (5 + 9) / 2 * 4, S`Average the parallel sides.`,
          S`$\frac{5 + 9}{2} \cdot 4 = 28$.`),
        num('medium', S`A tank is $2$ m long, $1.5$ m wide, and $0.8$ m deep. How many liters does it hold?`,
          2400, () => 2 * 1.5 * 0.8 * 1000, S`One cubic meter is $1000$ liters.`,
          S`The volume is $2.4$ cubic meters, or $2400$ liters.`),
        num('hard', S`A model is built at a length scale of $1:20$ and has volume $30$ cubic cm. What is the volume of the real object in liters?`,
          240, () => 30 * 20 ** 3 / 1000, S`Volume scales with the cube of length.`,
          S`$20^3 = 8000$, and $30 \times 8000 = 240000$ cubic cm, which is $240$ liters.`),
        num('easy', S`What is the surface area of a closed box with sides $2$, $3$, and $4$?`,
          52, () => 2 * (2 * 3 + 2 * 4 + 3 * 4), S`Three pairs of equal faces.`,
          S`$2(6 + 8 + 12) = 52$.`)
      ],
      strategySelect: [
        pick('medium', S`You need the volume of a lumpy stone that fits in a measuring jug.`,
          [S`Measure its length and cube it`, S`Sink it in water and read the rise in volume`, S`Treat it as a sphere of its longest width`, S`Weigh it and call the mass the volume`], 1,
          S`A fully submerged object pushes aside its own volume of water.`,
          [S`A lumpy stone is far from a cube.`, S`That overestimates the size.`, S`Mass needs a known density to give volume.`])
      ],
      flashCards: [
        card('define', S`What is the common pattern in $V$ for prisms and cylinders?`, S`Base area times perpendicular height.`),
        card('define', S`What is the common volume formula for pyramids and cones?`, S`One third of base area times perpendicular height.`),
        card('how', S`How many cubic cm are in a liter?`, S`$1000$.`)
      ],
      verificationHabits: [
        habit('Dimensions', S`Areas end in squared units and volumes in cubed units.`),
        habit('Limiting case', S`If the height shrinks to zero, the volume must shrink to zero.`),
        habit('Order of magnitude', S`Compare with a box that encloses the solid. Its volume is an upper bound.`),
        habit('Failure condition', S`Use the perpendicular height rather than a slant length.`)
      ],
      counterexamples: [
        counter(S`Two rectangles with equal perimeter have equal area.`, S`A $5 \times 5$ square and a $9 \times 1$ strip both have perimeter $20$, with areas $25$ and $9$.`, S`Perimeter does not fix area.`),
        counter(S`Doubling one dimension of a cylinder doubles its volume.`, S`Doubling the radius from $1$ to $2$ at height $1$ changes the volume from $\pi$ to $4\pi$.`, S`This holds for height. The radius enters squared.`)
      ]
    },

    'coordinate-geometry': {
      exercises: [
        mc('easy', S`What is the center of $(x + 3)^2 + (y - 2)^2 = 16$?`,
          [S`$(3, -2)$`, S`$(-3, 2)$`, S`$(3, 2)$`, S`$(-3, -2)$`], 1, S`Write $x + 3$ as $x - (-3)$.`,
          S`The form is $(x - h)^2 + (y - k)^2$, so $h = -3$ and $k = 2$.`,
          [S`Both signs are reversed.`, S`The sign of the $x$ coordinate is wrong.`, S`The sign of the $x$ coordinate is right, but $y - 2$ gives $k = 2$.`]),
        mc('medium', S`A line has slope $-\frac23$. What is the slope of a perpendicular line?`,
          [S`$-\frac32$`, S`$\frac23$`, S`$\frac32$`, S`$-\frac23$`], 2, S`Take the negative reciprocal.`,
          S`The product of the slopes must be $-1$, so the slope is $\frac32$.`,
          [S`This is the reciprocal without the sign change.`, S`This changes only the sign.`, S`Equal slopes give parallel lines.`]),
        mc('hard', S`A quadrilateral has diagonals that share a midpoint. What must it be?`,
          [S`A rectangle`, S`A rhombus`, S`A square`, S`A parallelogram`], 3, S`Identify which quadrilateral is defined by diagonals that bisect each other.`,
          S`Diagonals that bisect each other define a parallelogram. More conditions are needed for the others.`,
          [S`A rectangle also needs equal diagonals.`, S`A rhombus also needs perpendicular diagonals.`, S`A square needs equal and perpendicular diagonals.`])
      ],
      freeResponse: [
        num('medium', S`The midpoint of $AB$ is $(3, 4)$ and $A = (1, 1)$. What is the sum of the coordinates of $B$?`,
          12, () => (2 * 3 - 1) + (2 * 4 - 1), S`Each coordinate of $B$ is twice the midpoint minus $A$.`,
          S`$B = (5, 7)$, with sum $12$.`),
        num('medium', S`What is the area of the triangle with vertices $(1, 1)$, $(7, 1)$, and $(4, 5)$?`,
          12, () => 0.5 * (7 - 1) * (5 - 1), S`The first two points make a horizontal base.`,
          S`The base is $6$ and the height is $4$, so the area is $12$.`),
        num('medium', S`A circle has center $(2, -1)$ and radius $6$. How far is the point $(8, 7)$ from the nearest point of the circle?`,
          4, () => Math.hypot(8 - 2, 7 - (-1)) - 6, S`The nearest point lies on the segment from the center to $(8, 7)$.`,
          S`The distance to the center is $\sqrt{6^2 + 8^2} = 10$. The radius covers $6$ of it, so $4$ remains.`),
        num('medium', S`A drone flies in a straight line from $(-2, 3)$ to $(10, 8)$, with units in km, at $26$ km/h. How many minutes does the flight take?`,
          30, () => Math.hypot(12, 5) / 26 * 60, S`Find the distance first, then divide by the speed.`,
          S`The distance is $\sqrt{12^2 + 5^2} = 13$ km. At $26$ km/h that takes half an hour, or $30$ minutes.`),
        num('hard', S`Which point $(x, 0)$ is equally far from $(2, 4)$ and $(8, 2)$? Enter $x$.`,
          4, () => (8 ** 2 + 2 ** 2 - 2 ** 2 - 4 ** 2) / (2 * (8 - 2)), S`Set the squared distances equal.`,
          S`$(x - 2)^2 + 16 = (x - 8)^2 + 4$ gives $12x = 48$, so $x = 4$.`),
        num('hard', S`A point is one third of the way from $(1, 2)$ to $(10, 14)$. What is its $x$ coordinate?`,
          4, () => 1 + (10 - 1) / 3, S`Move one third of the change in $x$.`,
          S`$1 + \frac13 \cdot 9 = 4$. The midpoint rule does not apply, since the fraction is one third.`),
        num('hard', S`A square has opposite corners $(1, 1)$ and $(7, 3)$. What is its area?`,
          20, () => ((7 - 1) ** 2 + (3 - 1) ** 2) / 2, S`Those corners span a diagonal $d$, and the area is $d^2/2$.`,
          S`$d^2 = 6^2 + 2^2 = 40$, so the area is $20$. The sides are not parallel to the axes, so $6 \times 2$ is wrong.`),
        num('medium', S`What is the perimeter of the triangle with vertices $(0, 0)$, $(6, 0)$, and $(0, 8)$?`,
          24, () => 6 + 8 + Math.hypot(6, 8), S`Two sides lie on the axes.`,
          S`The sides are $6$, $8$, and $10$.`)
      ],
      multiPart: [
        chain('hard', S`Let $A = (0,0)$, $B = (4,2)$, $C = (3,4)$, $D = (-1,2)$.`, [
          part(S`What is the slope of $AB$?`, 0.5, () => 2 / 4, S`$\frac{2 - 0}{4 - 0} = \frac12$.`),
          part(S`What is the slope of $BC$?`, -2, () => (4 - 2) / (3 - 4), S`$\frac{2}{-1} = -2$. The product with $\frac12$ is $-1$, so the angle at $B$ is right.`),
          part(S`What is the area of $ABCD$?`, 10, () => Math.hypot(4, 2) * Math.hypot(-1, 2), S`$\sqrt{20} \cdot \sqrt5 = 10$. Opposite sides match, so it is a rectangle.`, 1e-6),
          part(S`Check with the diagonals: what is the length of $AC$, which should equal $BD$?`, 5, () => Math.hypot(3, 4), S`$AC = 5$ and $BD = \sqrt{25 + 0} = 5$. Equal diagonals confirm a rectangle.`)
        ], S`Slopes, lengths, and diagonals give independent checks of a shape's type.`)
      ],
      strategySelect: [
        pick('medium', S`You want to know whether three points lie on one line.`,
          [S`Plot them and look`, S`Compare the slopes between two pairs that share a point`, S`Compare their $x$ coordinates`, S`Add the three distances`], 1,
          S`Equal slopes from a shared point mean one line. If the run is zero, compare the $x$ values instead.`,
          [S`A plot cannot separate nearly straight from straight.`, S`Equal or unequal $x$ values alone say little.`, S`The sum of all three distances does not decide it. One distance must equal the sum of the other two.`])
      ],
      flashCards: [
        card('define', S`What is the equation of a circle with center $(h,k)$ and radius $r$?`, S`$(x - h)^2 + (y - k)^2 = r^2$.`),
        card('how', S`How does the distance formula come from the Pythagorean theorem?`, S`The changes in $x$ and $y$ are the legs of a right triangle.`),
        card('define', S`Which test shows that two non-vertical lines are perpendicular?`, S`The product of their slopes is $-1$.`)
      ],
      verificationHabits: [
        habit('Symmetry', S`Swapping the two endpoints must not change a distance or a midpoint.`),
        habit('Special value', S`Substitute each given point into your equation.`),
        habit('Order of magnitude', S`A distance is at least each coordinate change and at most their sum.`),
        habit('Domain', S`Vertical lines have no slope. Handle them separately.`)
      ],
      counterexamples: [
        counter(S`The distance between two points equals the sum of the coordinate changes.`, S`From $(0,0)$ to $(3,4)$ the sum is $7$, but the distance is $5$.`, S`The legs of a right triangle add to more than its hypotenuse.`),
        counter(S`Perpendicular lines always have slopes whose product is $-1$.`, S`$x = 0$ and $y = 0$ are perpendicular, and one has no slope.`, S`The product rule needs both slopes to exist.`)
      ]
    }
  });
})();
