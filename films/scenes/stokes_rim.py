from film import *

# The patch is the square from -HALF to HALF, cut into N by N cells. The fluid turns about the point (0, 4) at the
# rate SPIN: F = SPIN (4 - y, x, 0). So its curl is 2 SPIN = 0.5 everywhere and points straight up.
HALF, N, SIZE, DOME, SPIN, GAP = 2.5, 4, 1.1, 1.2, 0.25, 0.17
CELL = 2 * HALF / N
SUN = np.array([-0.5, -0.55, 0.67])  # where the light comes from: left, front, above
SEEDS = [(math.sqrt(2 + 49 * (k + 0.5) / 150), 2.39996 * k) for k in range(150)]  # evenly spread around (0, 4)


def put(x, y, z=0, view=0):
    """Where a point of space lies in the picture. View 0 looks straight down, view 1 looks from the side.
    A lower camera, or a higher dome, hides the cells on the far slope."""
    rise, turn, size = (90 - 37 * view) * DEGREES, -28 * DEGREES * view, SIZE * (1 - 0.09 * view)
    x, y, z = np.broadcast_arrays(*[np.atleast_1d(np.asarray(v, float)) for v in (x, y, z)])
    far = x * math.sin(turn) + y * math.cos(turn)
    return np.stack([size * (x * math.cos(turn) - y * math.sin(turn)), -0.95 + size * (far * math.sin(rise) + z * math.cos(rise)), 0 * x], axis=1)


def lift(x, y, bulge):
    return bulge * DOME * (1 - (x / HALF) ** 2) * (1 - (y / HALF) ** 2)


def on(x, y, view=0, bulge=0):
    """A point of the film."""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))
    return put(x, y, lift(x, y, bulge), view)


def tone(light):
    """The film in this light. More light is brighter in both themes."""
    return interpolate_color(BG, IRIS, 0.55 * (0.25 + 0.6 * light if THEME == "dark" else 0.85 - 0.6 * light))


def skin(view=0, bulge=0):
    """The film as tiles, painted from far to near. Each tile takes the light of its slope."""
    m = 20 if bulge > 0 else 1
    edge, turn = np.linspace(-HALF, HALF, m + 1), -28 * DEGREES * view
    tiles = []
    for i in range(m):
        for j in range(m):
            (x0, x1), (y0, y1) = edge[i:i + 2], edge[j:j + 2]
            x, y = (x0 + x1) / 2, (y0 + y1) / 2
            slope = 2 * bulge * DOME / HALF ** 2 * np.array([x * (1 - (y / HALF) ** 2), y * (1 - (x / HALF) ** 2)])
            right, far = slope[0] * math.cos(turn) - slope[1] * math.sin(turn), slope[0] * math.sin(turn) + slope[1] * math.cos(turn)
            color = tone(0.2 + 0.8 * max(0, SUN @ [right, far, 1] / math.sqrt(1 + right ** 2 + far ** 2)))
            tile = on([x0, x1, x1, x0, x0], [y0, y0, y1, y1, y0], view, bulge)
            tiles.append((x * math.sin(turn) + y * math.cos(turn), outline(tile, stroke_color=color, stroke_width=1, fill_color=color, fill_opacity=1)))
    return [tile for _, tile in sorted(tiles, key=lambda t: -t[0])]


def seams(view=0, bulge=0):
    """The cuts between the cells."""
    along, color = np.linspace(-HALF, HALF, 41), interpolate_color(BG, IRIS, 0.75)
    cuts = [-HALF + k * CELL for k in range(1, N)]
    return [outline(on(*line, view, bulge), color=color, stroke_width=3) for c in cuts for line in ((c, along), (along, c))]


def around(share):
    """The point of the rim after this share of the way around, counterclockwise from the lower left corner."""
    side, rest = divmod(4 * (share % 1), 1)
    a = 2 * HALF * rest - HALF
    return [(a, -HALF), (HALF, a), (-a, HALF), (-HALF, -a)][int(side)]


def rim(view=0, start=0, end=1, color=PERSIMMON, width=9):
    corners = [k / 4 for k in range(-4, 9) if start < k / 4 < end]
    points = [around(s) for s in sorted({start, end, *corners})]
    return outline(put(*np.array(points).T, 0, view), color=color, stroke_width=width)


def tip(end, way, color, size):
    """An arrow tip with its point at end."""
    way = size * way / np.linalg.norm(way)
    across = 0.45 * np.array([-way[1], way[0], 0])
    return outline([end, end - way + across, end - way - across, end], color=color, stroke_width=0, fill_color=color, fill_opacity=1)


def rim_tips(view=0):
    spots = [(put(*around(s), 0, view)[0], put(*around(s + 0.01), 0, view)[0] - put(*around(s - 0.01), 0, view)[0]) for s in (0.125, 0.375, 0.625, 0.875)]
    return [tip(spot + 0.2 * way / np.linalg.norm(way), way, PERSIMMON, 0.4) for spot, way in spots]


def side(i, j, s, view=0, bulge=0, color=COBALT, width=5, push=0):
    """The arrow along side s of cell (i, j): 0 below, 1 right, 2 above, 3 left. The four run counterclockwise.
    push moves it from its place inside the cell toward the edge. At push 1 it lies on the edge."""
    middle, half = (-HALF + (i + 0.5) * CELL, -HALF + (j + 0.5) * CELL), CELL / 2
    a, away = np.linspace(-1, 1, 15) * (half - GAP), half - GAP * (1 - push)
    x, y = [(a, -away), (away, a), (-a, away), (-away, -a)][s]
    points = on(middle[0] + x, middle[1] + y, view, bulge)
    way = points[-1] - points[-3]
    stem = points[np.linalg.norm(points - points[-1], axis=1) > 0.2]
    return VGroup(outline(stem, color=color, stroke_width=width), tip(points[-1], way, color, 0.17 + 0.014 * width))


def has_neighbor(i, j, s):
    return not (s == 0 and j == 0 or s == 1 and i == N - 1 or s == 2 and j == N - 1 or s == 3 and i == 0)


def streaks(time, strength=1):
    """The fluid turns about (0, 4) as a whole. Only the part over the patch is painted."""
    parts = []
    for r, a in SEEDS:
        s = a + SPIN * time + np.linspace(-0.09, 0.09, 13)
        x, y = r * np.cos(s), 4 + r * np.sin(s)
        seen = (abs(x) < HALF) & (abs(y) < HALF)
        if seen.sum() > 2:
            parts.append(outline(put(x[seen], y[seen]), color=TEAL, stroke_width=4, stroke_opacity=strength))
    return parts


def spike(x, y, view=1, bulge=1):
    """The curl at one place of the film: pale below the film, strong above it."""
    z = lift(x, y, bulge)
    low, here, high = (put(x, y, z + d, view)[0] for d in (-0.45, 0, 0.85))
    pale = interpolate_color(tone(0.7), COBALT, 0.35)
    return VGroup(Line(low, here, color=pale, stroke_width=6), Line(here, high - [0, 0.2, 0], color=COBALT, stroke_width=6), tip(high, high - here, COBALT, 0.27), Dot(here, radius=0.07, color=COBALT))


class StokesRim(Film):
    """Vector calculus: turning inside neighboring cells cancels on every shared edge, so only the rim is left."""

    def construct(self):
        view, bulge, strength, seen, pulse = (ValueTracker(0) for _ in range(5))
        clock = ValueTracker(0).add_updater(lambda m, dt: m.increment_value(dt))
        self.add(clock)

        def live(make):
            """A group that is painted again for every frame. During a move, Manim keeps painting the shapes from the
            start of the move as well, so the old shapes are emptied."""
            def paint(m):
                for old in m.get_family()[1:]:
                    old.points = np.zeros((0, 3))
                m.submobjects = list(make())

            return VGroup().add_updater(paint, call_updater=True)

        film = live(lambda: skin(view.get_value(), bulge.get_value()))
        border = live(lambda: [rim(view.get_value(), color=interpolate_color(BG, IRIS, 0.75), width=3)])
        fluid = live(lambda: streaks(clock.get_value(), strength.get_value()))
        cuts = VGroup(*seams())
        with self.beat("Take a flat patch with a fluid moving across it, and cut it into small cells.") as b:
            self.play(FadeIn(film), FadeIn(border), run_time=b.to("with a fluid"))
            self.add(fluid)
            self.play(strength.animate.set_value(1), run_time=b.to("and cut"))
            self.play(LaggedStart(*[Create(c) for c in cuts], lag_ratio=0.2), run_time=min(1.8, b.to()))

        i, j = 1, 1
        x, y = -HALF + (i + 0.5) * CELL, -HALF + (j + 0.5) * CELL
        box = outline(put(*(np.array([[-1, 1, 1, -1, -1], [-1, -1, 1, 1, -1]]) * CELL / 2 + [[x], [y]])), color=MARIGOLD, stroke_width=7)
        # A small wheel turns with the fluid, at half of the curl.
        blades = lambda: [Line(*(put(x + 0.3 * np.cos(a) * np.array([-1, 1]), y + 0.3 * np.sin(a) * np.array([-1, 1]))), color=INK, stroke_width=7, stroke_opacity=seen.get_value()) for a in SPIN * clock.get_value() + np.array([0.4, 0.4 + PI / 2])]
        wheel = live(blades)
        words = VGroup(label("curl · area"), MathTex("="), label("flow around the edge")).arrange(RIGHT, buff=0.3).move_to([0, 2.75, 0])
        words[2].align_to(words[0], UP)  # the letter l is the tallest in both, so they share a baseline
        loop = VGroup(*[side(i, j, s) for s in range(4)])
        with self.beat("The curl says how strongly the fluid turns. For a small cell, curl times area gives the flow along one loop around its edge.") as b:
            self.play(Create(box), strength.animate.set_value(0.45), run_time=b.to("how strongly"))
            self.add(wheel)
            self.play(seen.animate.set_value(1), run_time=min(1, b.to("For a")))
            b.on("curl times")
            self.play(FadeIn(words[0]), run_time=min(1, b.to("gives")))
            b.on("gives")
            self.play(LaggedStart(*[Create(a) for a in loop], lag_ratio=1), run_time=b.to("around its"))
            self.play(FadeIn(words[1:]), run_time=min(1, b.to()))

        next_loop = VGroup(*[side(i + 1, j, s) for s in range(4)])
        up, down = loop[1], next_loop[3]
        with self.beat("Where two cells share an edge, their loops run along it in opposite directions, so these two parts cancel.") as b:
            self.play(FadeOut(words, wheel, box), strength.animate.set_value(0), run_time=0.8)
            self.remove(fluid, clock)
            self.play(FadeIn(next_loop), run_time=b.to("their loops"))
            self.play(Transform(up, side(i, j, 1, color=MARIGOLD, width=9)), run_time=b.to("in opposite"))
            self.play(Transform(down, side(i + 1, j, 3, color=MARIGOLD, width=9)), run_time=b.to("so these"))
            self.play(*[Transform(arrow, side(*place, color=MARIGOLD, width=9, push=1).set_opacity(0)) for arrow, place in ((up, (i, j, 1)), (down, (i + 1, j, 3)))], run_time=min(1.6, b.to()), rate_func=SMOOTH)
            self.remove(up, down)

        places = [(a, c, s) for a in range(N) for c in range(N) for s in range(4)]
        arrows = {p: side(*p) for p in places if p not in ((i, j, 1), (i + 1, j, 3))}
        for s in range(4):
            for c, group in ((i, loop), (i + 1, next_loop)):
                if (c, j, s) in arrows:
                    arrows[c, j, s] = group[s]
        inner = {p: a for p, a in arrows.items() if has_neighbor(*p)}
        outer = {p: a for p, a in arrows.items() if not has_neighbor(*p)}
        edge, tips = rim(), VGroup(*rim_tips())
        with self.beat("Add up all the cells, and every inner edge cancels in this way. The edges on the rim have no neighbor, so they are what remains.") as b:
            self.play(FadeIn(*[a for p, a in arrows.items() if p[1] != j or p[0] not in (i, i + 1)]), run_time=b.to("and every"))
            self.play(*[Transform(a, side(*p, push=1).set_opacity(0)) for p, a in inner.items()], run_time=b.to("The edges"), rate_func=SMOOTH)
            self.remove(*inner.values())
            self.play(*[Transform(a, side(*p, color=PERSIMMON)) for p, a in outer.items()], run_time=b.to("so they"))
            self.play(*[Transform(a, side(*p, color=PERSIMMON, push=1)) for p, a in outer.items()], FadeIn(edge, rate_func=squish_rate_func(smooth, 0.5, 1)), run_time=min(1.4, b.to()), rate_func=SMOOTH)
            self.play(FadeOut(*outer.values()), FadeIn(tips), run_time=min(0.6, b.to()))

        self.remove(*cuts, edge, tips)  # the seams came one by one, so they are not in the scene as a group
        cuts = live(lambda: seams(view.get_value(), bulge.get_value()))
        edge = live(lambda: [rim(view.get_value()), *rim_tips(view.get_value())])
        self.add(cuts, edge)
        arrows = {p: side(*p, 1, 1) for p in places}
        with self.beat("Hold the rim still and let the patch bulge like a soap film. The cells still meet edge to edge, so the inside cancels again.") as b:
            self.play(view.animate.set_value(1), run_time=b.to("bulge"), rate_func=SMOOTH)
            self.play(bulge.animate.set_value(1), run_time=b.to("The cells"), rate_func=SMOOTH)
            self.play(FadeIn(*arrows.values()), run_time=b.to("so the"))
            self.play(*[Transform(a, side(*p, 1, 1, push=1).set_opacity(0)) for p, a in arrows.items()], run_time=min(1.8, b.to()), rate_func=SMOOTH)
            self.remove(*arrows.values())

        law = MathTex(r"\oint_C \mathbf F\cdot d\mathbf r", "=", r"\iint_S (\nabla\times\mathbf F)\cdot\mathbf n\,dS", font_size=50).move_to([0, 3.05, 0])
        law[0].set_color(PERSIMMON), law[2].set_color(COBALT)
        runner = live(lambda: [rim(1, max(0, pulse.get_value() - 0.14), max(0.002, pulse.get_value()), MARIGOLD, 13)])
        centers = [-HALF + (k + 0.5) * CELL for k in range(N)]
        spikes = [spike(x, y) for y in centers[::-1] for x in centers]
        n_C = MathTex("C", color=PERSIMMON).move_to(put(HALF, -0.6 * HALF, 0, 1)[0] + [0.4, -0.2, 0])
        n_S = MathTex("S", color=IRIS).move_to(put(-HALF, 0, 0, 1)[0] + [-0.2, 0.9, 0])
        with self.beat("That is Stokes' theorem: the flow once around the rim equals the total curl passing through the film, whatever smooth shape it takes.") as b:
            self.play(FadeIn(n_C, n_S), run_time=min(1, b.to("the flow")))
            b.on("the flow")
            self.add(runner)
            self.play(pulse.animate.set_value(1), FadeIn(law[0]), run_time=b.to("equals"), rate_func=SMOOTH)
            self.play(FadeOut(runner), FadeIn(law[1]), run_time=b.to("the total"))
            self.play(LaggedStart(*[GrowFromPoint(m, m[0].get_start()) for m in spikes], lag_ratio=0.08), FadeIn(law[2]), run_time=b.to("whatever"))
            self.remove(*spikes)
            self.add(live(lambda: [spike(x, y, 1, bulge.get_value()) for y in centers[::-1] for x in centers]))
            self.play(bulge.animate.set_value(0.45), run_time=b.to(), rate_func=there_and_back)
