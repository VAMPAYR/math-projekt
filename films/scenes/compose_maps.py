from film import *


class ComposeMaps(Film):
    """Linear algebra: two maps in a row are one map, and its columns are where the two basis arrows end."""

    def construct(self):
        S, o = 1.8, np.array([0, -1.35, 0])
        I, B, A = np.eye(2, dtype=int), np.array([[1, 1], [0, 1]]), np.array([[0, -1], [1, 0]])
        AB = A @ B
        at = lambda x, y: o + S * np.array([x, y, 0])
        shaft = lambda v, color: arrow(o, at(*v), color).set_z_index(3)

        def plane(color, axis, width):
            ends = [(((k, -7), (k, 7)), ((-7, k), (7, k))) for k in range(-7, 8)]
            return VGroup(*[Line(at(*u), at(*v), color=color if k else axis, stroke_width=width if k else width + 2) for k, pair in enumerate(ends, -7) for u, v in pair])

        still, grid = plane(GRID, AXIS, 2.5), plane(interpolate_color(BG, COBALT, 0.6), COBALT, 3)
        e1, e2 = shaft((1, 0), PERSIMMON), shaft((0, 1), JADE)

        def name(tex, stem, color, side):
            """The name of an arrow stays beside its tip, on the outer side."""
            def follow(m):
                reach = stem.get_end() - o
                if np.linalg.norm(reach) > 0.01:  # an arrow that starts to grow has no direction yet
                    m.way = reach / np.linalg.norm(reach)
                m.move_to(stem.get_end() - 0.12 * m.way + 0.44 * side * np.array([-m.way[1], m.way[0], 0]))
            text = MathTex(tex, color=color, font_size=48).add_background_rectangle(color=BG, opacity=0.88, buff=0.06)
            return text.add_updater(follow, call_updater=True).set_z_index(2)

        n1, n2 = name(r"\mathbf e_1", e1, PERSIMMON, -1), name(r"\mathbf e_2", e2, JADE, 1)
        with self.beat("Two arrows are enough to follow a linear map: the red arrow, a step to the right, and the green arrow, a step up.") as b:
            self.play(FadeIn(still), FadeIn(grid), run_time=min(2, b.to("the red")))
            b.on("the red")
            self.play(GrowArrow(e1), FadeIn(n1), run_time=b.to("and the green"), rate_func=SMOOTH)
            self.play(GrowArrow(e2), FadeIn(n2), run_time=b.to(), rate_func=SMOOTH)

        def matrix(tex, m, *tints):
            """A matrix with its name above it. cells[row][column] holds the signs of one entry."""
            signs = MathTex(r"\begin{pmatrix}" + r"\\".join("&".join(map(str, row)) for row in m) + r"\end{pmatrix}")[0]
            x, y = signs.get_center()[:2]
            cells = [[VGroup(*[g for g in signs[1:-1] if (g.get_x() > x) == col and (g.get_y() < y) == row]) for col in (False, True)] for row in (False, True)]
            for col, tint in enumerate(tints):
                VGroup(cells[0][col], cells[1][col]).set_color(tint)
            group = VGroup(MathTex(tex).next_to(signs, UP, buff=0.16), signs).set_z_index(6)
            group.cells, group.frame = cells, VGroup(group[0], signs[0], signs[-1])
            return group

        ma, mb, mab = matrix("A", A), matrix("B", B, PERSIMMON, JADE), matrix("AB", AB, PERSIMMON, JADE)
        equals = MathTex("=").set_z_index(6)
        VGroup(ma, mb, equals, mab).arrange(RIGHT, buff=0.25).move_to([0, 2.78, 0])
        equals.match_y(mb[1])
        panel = VGroup(Rectangle(width=11, height=2.5, stroke_width=0, fill_color=BG, fill_opacity=1).move_to([0, 2.75, 0]), Line([-5.5, 1.5, 0], [5.5, 1.5, 0], color=GRID, stroke_width=4)).set_z_index(5)

        def move(after, before):
            """All points travel on straight lines, so the picture is a linear map at every moment."""
            return [grid.animate.apply_matrix(after @ np.linalg.inv(before), about_point=o), Transform(e1, shaft(after[:, 0], PERSIMMON)), Transform(e2, shaft(after[:, 1], JADE))]

        def pair(column, color, place):
            spot = plate(MathTex("(", str(column[0]), r",\,", str(column[1]), ")", color=color, font_size=48).move_to(place), buff=0.09)
            spot[0].set_z_index(7), spot[1].set_z_index(8)
            return spot

        digits = lambda m, col, spot: ((m.cells[0][col], spot[1][1]), (m.cells[1][col], spot[1][3]))
        b1, b2 = pair(B[:, 0], PERSIMMON, at(1, 0) + 1.02 * RIGHT), pair(B[:, 1], JADE, at(1, 1) + 1.02 * RIGHT + 0.1 * UP)
        with self.beat("First, the matrix $B$ slants the grid to the right. Its two columns say where the arrows land.") as b:
            self.play(FadeIn(panel, shift=0.5 * DOWN), FadeIn(mb, shift=0.5 * DOWN), run_time=b.to("slants"))
            self.play(*move(B, I), run_time=b.to("Its two"), rate_func=SMOOTH)
            for col, spot, seconds in ((0, b1, b.left(0.45)), (1, b2, None)):
                self.play(FadeIn(spot[0], spot[1][0], spot[1][2], spot[1][4]), *[TransformFromCopy(*d) for d in digits(mb, col, spot)], run_time=seconds or b.to(), rate_func=SMOOTH)

        with self.beat("Then the matrix $A$ starts from where $B$ has left the arrows and turns the plane counterclockwise by a quarter turn.") as b:
            self.play(FadeIn(ma, shift=0.3 * RIGHT), run_time=min(1.4, b.to("starts from")))
            b.on("and turns")
            self.play(*[Rotate(m, PI / 2, about_point=o, rate_func=SMOOTH) for m in (grid, e1, e2)], FadeOut(b1, b2, rate_func=squish_rate_func(smooth, 0, 0.2)), run_time=b.to())

        c1, c2 = pair(AB[:, 0], PERSIMMON, at(0, 1) + 0.5 * UP), pair(AB[:, 1], JADE, at(-1, 1) + 0.5 * UP + 0.45 * LEFT)
        with self.beat("Write down where the two arrows stand now, one column for each. The result is a single matrix that does the work of both.") as b:
            self.play(FadeIn(c1, scale=1.3), run_time=b.to("stand now"))
            self.play(FadeIn(c2, scale=1.3), run_time=b.to("one column"))
            self.play(FadeIn(equals, mab.frame), *[TransformFromCopy(tip, cell) for cell, tip in digits(mab, 0, c1)], run_time=b.to("The result"), rate_func=SMOOTH)
            self.play(*[TransformFromCopy(tip, cell) for cell, tip in digits(mab, 1, c2)], run_time=b.to("that does"), rate_func=SMOOTH)

        around = lambda m: SurroundingRectangle(m, color=MARIGOLD, buff=0.1, corner_radius=0.12, stroke_width=6).set_z_index(7)
        box = around(mab)
        with self.beat("Start over, and the product $AB$ takes the grid to the same place in one move. The factor on the right, $B$, is the map that acts first.") as b:
            self.play(FadeOut(c1, c2), *move(I, AB), run_time=b.to("product"), rate_func=SMOOTH)
            self.play(Create(box), run_time=b.to("takes the grid"))
            self.play(*move(AB, I), run_time=b.to("The factor"), rate_func=SMOOTH)
            self.play(FadeOut(box), run_time=0.3)
            self.play(Create(around(mb)), run_time=min(1.2, b.to()), rate_func=SMOOTH)
