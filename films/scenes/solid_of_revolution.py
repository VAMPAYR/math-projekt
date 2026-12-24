from film import *

# The region lies between radius IN and radius OUT, from height 0 up to top(r). SIZE is one unit in the picture.
IN, OUT_, SIZE, VIEW = 0.7, 2.0, 1.5, 30 * DEGREES
SUN = np.array([-0.5, -0.55, 0.67])  # where the light comes from: left, front, above


def top(r):
    return 1.55 - 0.62 * (r - 1.05) ** 2


def reach(h):
    """The inner and the outer radius of the solid at height h."""
    wide = math.sqrt((1.55 - h) / 0.62)
    return max(IN, 1.05 - wide), min(OUT_, 1.05 + wide)


def at(r, a, h, tilt=VIEW):
    """Points of the picture for radius r, angle a, and height h. Angle 0 is right, PI / 2 is far, 3 PI / 2 is near.
    tilt is the angle from which the camera looks down."""
    r, a, h = np.broadcast_arrays(*[np.atleast_1d(np.asarray(v, float)) for v in (r, a, h)])
    base = -1.1 - 0.35 * tilt / VIEW
    return np.stack([SIZE * r * np.cos(a), base + SIZE * (h * math.cos(tilt) + r * np.sin(a) * math.sin(tilt)), 0 * r], axis=1)


def arc(r, h, a=0, b=TAU):
    return at(r, np.linspace(a, b, 2 + int(16 * (b - a))), h)


def line(points, color=COBALT, width=3):
    return outline(points, color=color, stroke_width=width)


def tone(color, light, glass=1):
    """A lit surface. More light is brighter in both themes. Below 1, glass lets the background through."""
    return interpolate_color(BG, color, glass * (0.25 + 0.6 * light if THEME == "dark" else 0.85 - 0.6 * light))


def skin(edge, radius, far, normal, color, glass):
    """One piece of a round surface. Its light follows the angle of the surface from left to right."""
    x = np.linspace(edge[:, 0].min(), edge[:, 0].max(), 9) / (SIZE * radius)
    a = np.arccos(np.clip(x, -1, 1)) * (1 if far else -1)
    n = np.array([0 * a + part for part in normal(np.cos(a), np.sin(a))])
    light = 0.2 + 0.8 * np.clip(SUN @ n / np.linalg.norm(n, axis=0), 0, 1)
    return outline(edge, stroke_width=0).set_fill([tone(color, v, glass) for v in light], 1).set_sheen_direction(RIGHT)


def cap(u, v, height, a, b, color=COBALT, glass=1):
    """The upper side between the radii u and v."""
    fall = (height(u) - height(v)) / (v - u)
    edge = np.vstack([arc(v, height(v), a, b), arc(u, height(u), a, b)[::-1]])
    return skin(edge, v, a < 3, lambda c, s: (fall * c, fall * s, 1), color, glass)


def wall(r, low, high, a, b, color=COBALT, glass=1):
    """An upright side: seen from inside on the far half, from outside on the near half."""
    edge = np.vstack([arc(r, high, a, b), arc(r, low, a, b)[::-1]])
    return skin(edge, r, a < 3, lambda c, s: (-c, -s, -0.5) if a < 3 else (c, s, 0), color, glass)


def section(a, fill, opacity=1, stroke=MARIGOLD, tilt=VIEW):
    """The region, turned by the angle a."""
    r = np.linspace(IN, OUT_, 24)
    edge = np.vstack([at(IN, a, 0, tilt), at(r, a, top(r), tilt), at(OUT_, a, 0, tilt), at(IN, a, 0, tilt)])
    return outline(edge, color=stroke, stroke_width=5, fill_color=fill, fill_opacity=opacity)


def pole(tilt=VIEW):
    return Line(at(0, 0, -1.35, tilt)[0], at(0, 0, 2.5, tilt)[0], color=INK, stroke_width=4)


def solid(angle, glass=1):
    """The part of the solid that the region has swept so far, painted from far to near."""
    far, near, seam = min(angle, PI), max(angle - PI, 0), 0.03
    edges = np.linspace(IN, OUT_, 14)
    rings = list(zip(edges[:-1], edges[1:]))
    parts = VGroup()
    if angle > 0.02:
        # Each ring reaches a little under the next one, so that no gap shows between them.
        parts.add(*[cap(u - 0.02, v, top, -seam, PI + seam if near > seam else far, glass=glass) for u, v in rings[::-1]])
        a = np.linspace(0, far, 41)
        crest = np.minimum(OUT_, 1.05 + math.tan(VIEW) / 1.24 / np.maximum(np.sin(a), 1e-6))
        parts.add(line(at(crest, a, top(crest))), wall(IN, 0, top(IN), 0, far, glass=glass))
    parts.add(pole())
    if angle < TAU - 0.01:
        parts.add(section(0, interpolate_color(tone(MARIGOLD, 0.7), tone(COBALT, 0.55), min(1, angle / 0.6)), stroke=interpolate_color(MARIGOLD, COBALT, min(1, angle / 0.6))))
    if near > 0.02:
        parts.add(*[cap(u, v + 0.02, top, PI, PI + near, glass=glass) for u, v in rings], wall(OUT_, 0, top(OUT_), PI, PI + near, glass=glass))
        side = np.vstack([arc(OUT_, top(OUT_), PI, PI + near)[::-1], arc(OUT_, 0, PI, PI + near)])
        parts.add(line(np.vstack([side, side[:1]]) if angle > TAU - 0.01 else side))
    if angle > 0.02:
        parts.add(line(arc(IN, top(IN), 0, angle)))
    return parts


def ring(low, high, r, R, behind, before, color=PERSIMMON):
    """A flat ring from height low to height high. The axis runs between its far part and its near part."""
    flat, glass = lambda _: high, 0.85
    whole = outline(arc(R, high), arc(r, high)[::-1], stroke_width=0, fill_color=tone(color, 0.2 + 0.8 * SUN[2], glass), fill_opacity=1)
    far = VGroup(wall(r, low, high, 0, PI, color, glass), whole, line(arc(r, high, 0, PI), color), line(arc(R, high, 0, PI), color))
    side = np.vstack([arc(R, high, PI, TAU)[::-1], arc(R, low, PI, TAU), at(R, 0, high)])
    near = VGroup(cap(r, R, flat, PI, TAU, color, glass), wall(R, low, high, PI, TAU, color, glass), line(arc(r, high, PI, TAU), color), line(side, color))
    return VGroup(far.set_z_index(behind), near.set_z_index(before))


def sheet(r, flat):
    """The shell of radius r. It opens at the back until it is flat."""
    bend, high = (1 - flat) / r, top(r)

    def edge(s, h):
        a = bend * s
        x, depth = (np.sin(a) / bend, (1 - np.cos(a)) / bend) if bend > 1e-4 else (s, 0 * s)
        return at(np.hypot(x, depth - r), np.arctan2(depth - r, x), h)

    end = PI * r
    fold = min(end, PI / 2 / bend) if bend > 1e-4 else end
    parts = VGroup()
    for a, b, inside in ((-end, -fold, True), (fold, end, True), (-fold, fold, False)):
        if b - a < 1e-3:
            parts.add(VMobject())
            continue
        s = np.linspace(a, b, 61)
        rim = np.vstack([edge(s, high), edge(s, 0)[::-1], edge(s[:1], high)])
        x = np.clip(np.linspace(rim[:, 0].min(), rim[:, 0].max(), 9) / SIZE * bend, -1, 1)
        angle = PI - np.arcsin(x) if inside else np.arcsin(x)
        n = np.array([-np.sin(angle), np.cos(angle), 0 * angle - 0.5]) if inside else np.array([np.sin(angle), -np.cos(angle), 0 * angle])
        light = 0.2 + 0.8 * np.clip(SUN @ n / np.linalg.norm(n, axis=0), 0, 1)
        piece = outline(rim, color=PERSIMMON, stroke_width=4).set_fill([tone(PERSIMMON, v, 0.85) for v in light], 1).set_sheen_direction(RIGHT)
        parts.add(piece.set_z_index(20 if inside else 60))
    return parts


class SolidOfRevolution(Film):
    """Calculus: a flat region turns about an axis. Washers across the axis and shells around it fill the same solid."""

    def construct(self):
        tilt, swept, flat = ValueTracker(0), ValueTracker(0), ValueTracker(0)

        def live(make):
            """A group that is painted again for every frame. During a move, Manim keeps painting the shapes from the
            start of the move as well, so the old shapes are emptied."""
            def paint(m):
                for old in m.get_family()[1:]:
                    old.points = np.zeros((0, 3))
                m.submobjects = list(make())

            return VGroup().add_updater(paint, call_updater=True)

        def measure(p, q, color=INK):
            """A line with two end marks. It shows a length."""
            p, q = np.array(p, float), np.array(q, float)
            tick = 0.11 * np.array([p[1] - q[1], q[0] - p[0], 0]) / np.linalg.norm(q - p)
            return VGroup(Line(p, q), Line(p - tick, p + tick), Line(q - tick, q + tick)).set_stroke(color, 5).set_z_index(90)

        axis = live(lambda: [pole(tilt.get_value())])
        region = live(lambda: [section(0, tone(MARIGOLD, 0.7), tilt=tilt.get_value())])
        gap = measure(at(0, 0, 0.75, 0)[0], at(IN, 0, 0.75, 0)[0])
        with self.beat("Take a flat region that lies to one side of a vertical axis and does not cross it.") as b:
            self.play(FadeIn(region), run_time=b.to("to one side"))
            self.play(FadeIn(axis), run_time=b.to("and does"))
            self.play(Create(gap), run_time=min(1.2, b.to()))

        body = live(lambda: solid(swept.get_value()))
        moving = live(lambda: [section(swept.get_value(), tone(MARIGOLD, 0.7), 1 if math.cos(swept.get_value()) < 0 else 0)])
        rim = line(arc(IN, top(IN)), MARIGOLD, 9)
        with self.beat("One full turn around the axis sweeps out a solid, and the gap beside the axis becomes a hole through its middle.") as b:
            self.play(FadeOut(gap), tilt.animate.set_value(VIEW), run_time=0.9, rate_func=SMOOTH)
            self.remove(axis, region)
            self.add(body, moving)
            self.play(swept.animate.set_value(TAU), run_time=b.to("beside the"), rate_func=cruise)
            self.remove(body)
            body = solid(TAU)
            self.add(body, moving)
            b.on("becomes")
            self.play(FadeOut(moving), Create(rim), run_time=min(1.4, b.to()))

        # The solid turns to glass: pale surfaces, with the hidden edges dashed.
        hidden = [DashedVMobject(line(points), num_dashes=n) for points, n in ((arc(OUT_, 0, 0, PI), 30), (arc(IN, 0), 24), (np.vstack([at(IN, 0, h) for h in (0, top(IN))]), 9), (np.vstack([at(IN, PI, h) for h in (0, top(IN))]), 9))]
        hidden = VGroup(*hidden).set_z_index(1)
        staff = pole().set_z_index(50)
        cut = ring(0.62, 0.75, IN, OUT_, 20, 60)
        middle = at(0, 0, 0.75)[0]
        radii = VGroup(Line(middle, at(OUT_, 0, 0.75)[0]), Line(middle, at(IN, PI, 0.75)[0])).set_stroke(INK, 6).set_z_index(90)
        dot = Dot(middle, radius=0.09, color=INK).set_z_index(91)
        n_R, n_r = (MathTex(tex, font_size=56).move_to(middle + shift).set_z_index(95) for tex, shift in (("R", [2.0, -0.36, 0]), ("r", [-0.47, -0.24, 0])))
        with self.beat(r"Cut the solid across the axis, and each thin slice is a washer with outer radius $R$ and inner radius $r$.") as b:
            self.play(Transform(body, solid(TAU, 0.3)), FadeOut(rim), FadeIn(hidden), FadeIn(staff), run_time=b.to("and each"))
            self.play(FadeIn(cut), run_time=min(1.2, b.to("with outer")))
            b.on("with outer")
            self.play(FadeIn(dot), Create(radii[0]), FadeIn(n_R), run_time=b.to("and inner"), rate_func=SMOOTH)
            self.play(Create(radii[1]), FadeIn(n_r), run_time=min(1.2, b.to()), rate_func=SMOOTH)

        N, M = 12, 10
        slices = [ring(k * 1.55 / N, (k + 1) * 1.55 / N, *reach((k + 0.5) * 1.55 / N), 10 + k, 60 + k) for k in range(N)]
        wide = (OUT_ - IN) / M
        shells = [ring(0, top(IN + (k + 0.5) * wide), IN + k * wide, IN + (k + 1) * wide, 10 + M - k, 60 + k) for k in range(M)]
        fill = lambda rings, shift, seconds: LaggedStart(*[FadeIn(m, shift=shift) for m in rings], lag_ratio=0.45, run_time=seconds)
        slice_law = MathTex("V", "=", r"\int", r"\pi\,(R^2 - r^2)", r"\,dy", font_size=56).move_to([0, 2.95, 0])
        with self.beat("A washer's area is that of a large disk minus a small one. Integrate it from bottom to top, and you have the volume.") as b:
            self.play(FadeIn(slice_law[3]), run_time=min(1.2, b.to("Integrate")))
            b.on("Integrate")
            self.play(FadeOut(cut, radii, dot, n_R, n_r), run_time=0.5)
            self.play(fill(slices, 0.3 * DOWN, b.to("and you")))
            self.play(FadeIn(slice_law[:3], slice_law[4]), run_time=min(1, b.to()))

        r = 1.0
        tube = live(lambda: sheet(r, flat.get_value()))
        spoke = Line(at(0, 0, top(r))[0], at(r, 0, top(r))[0], color=INK, stroke_width=6).set_z_index(90)
        n_x = MathTex("x", font_size=56).move_to(spoke.get_center() + 0.27 * DOWN).set_z_index(95)
        left, right, foot, head = -PI * r * SIZE, PI * r * SIZE, at(r, 3 * PI / 2, 0)[0][1], at(r, 3 * PI / 2, top(r))[0][1]
        long, tall = measure([left, foot - 0.35, 0], [right, foot - 0.35, 0]), measure([left + 0.45, foot + 0.12, 0], [left + 0.45, head - 0.12, 0])
        n_long, n_tall = MathTex(r"2\pi x", font_size=56).move_to([0, foot - 0.8, 0]), MathTex("h(x)", font_size=56).move_to([left + 1.3, (foot + head) / 2, 0])
        VGroup(n_long, n_tall).set_z_index(95)
        shell_law = MathTex("V", "=", r"\int", r"2\pi x", r"\,h(x)", r"\,dx", font_size=56).move_to([0, 2.95, 0])
        with self.beat(r"You can also split the solid into thin shells around the axis. The shell of radius $x$, cut open and unrolled, is a sheet of length $2\pi x$ and height $h(x)$.") as b:
            self.play(FadeOut(*slices, slice_law), run_time=0.7)
            self.play(FadeIn(tube), run_time=b.to("The shell"))
            self.play(Create(spoke), FadeIn(n_x), run_time=b.to("cut open"), rate_func=SMOOTH)
            self.play(FadeOut(spoke, n_x), run_time=0.4)
            self.play(flat.animate.set_value(1), FadeOut(hidden, body, staff), run_time=b.to("of length"), rate_func=SMOOTH)
            self.play(Create(long), FadeIn(n_long), FadeIn(shell_law[3]), run_time=b.to("and height"), rate_func=SMOOTH)
            self.play(Create(tall), FadeIn(n_tall), FadeIn(shell_law[4]), run_time=min(1.2, b.to()), rate_func=SMOOTH)

        with self.beat("Roll it up again and add all the shells, from the innermost to the outermost. This is a second integral for the volume.") as b:
            self.play(FadeOut(long, tall, n_long, n_tall), run_time=0.4)
            self.play(flat.animate.set_value(0), FadeIn(hidden, body, staff), run_time=b.to("from the"), rate_func=SMOOTH)
            self.play(FadeOut(tube, run_time=0.8), fill(shells, ORIGIN, b.to("a second")))
            self.play(FadeIn(shell_law[:3], shell_law[5]), run_time=min(1, b.to()))

        # Two smaller copies of the glass solid, one for each way.
        aside = lambda side, *mobs: [m.copy().scale(0.68, about_point=[0, -0.9, 0]).shift([2.65 * side, 0, 0]) for m in mobs]
        glass = [VGroup(*aside(side, body, hidden, staff)) for side in (-1, 1)]
        both = MathTex("V", "=", r"\int \pi\,(R^2 - r^2)\,dy", "=", r"\int 2\pi x\,h(x)\,dx", font_size=48).move_to([0, 2.95, 0])
        done = VGroup(*[m for side in (-1, 1) for m in aside(side, solid(TAU))]).set_z_index(120)
        left, right = aside(-1, *slices), aside(1, *shells)
        with self.beat("Washers and shells fill the same solid, so the two integrals must agree.") as b:
            self.play(FadeOut(*shells, shell_law), *[ReplacementTransform(VGroup(body, hidden, staff).copy(), g) for g in glass], FadeOut(body, hidden, staff, run_time=0.1), run_time=0.9, rate_func=SMOOTH)
            self.play(fill(left, 0.2 * DOWN, b.to("so the two")), fill(right, ORIGIN, b.to("so the two")))
            self.play(FadeIn(both), run_time=b.to("must agree"))
            self.play(FadeIn(done), FadeOut(*left, *right, rate_func=squish_rate_func(smooth, 0.6, 1)), run_time=b.to())
