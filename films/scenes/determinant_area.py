from film import *


class DeterminantArea(Film):
    """Linear algebra: slide the pieces around a parallelogram, and its area comes out as the determinant."""

    def construct(self):
        u, v = np.array([3, 1]), np.array([1.2, 2.4])  # the columns (a, c) and (b, d), so the determinant is 6
        P = lambda x, y: np.array([-2 + 1.3 * x, -2.65 + 1.3 * y, 0])
        upright = v[1] - v[0] * u[1] / u[0]
        back, down, fill = ValueTracker(0), ValueTracker(0), ValueTracker(0)
        low = lambda: u - np.array([0, down.get_value()])
        far = lambda: v - back.get_value() * u
        corners = lambda: [P(0, 0), P(*low()), P(*(low() + far())), P(*far())]
        body = always_redraw(lambda: Polygon(*corners(), color=COBALT, stroke_width=5, fill_color=COBALT, fill_opacity=fill.get_value()))
        red = always_redraw(lambda: arrow(P(0, 0), P(*low()), PERSIMMON)).set_z_index(3)
        green = always_redraw(lambda: arrow(P(0, 0), P(*far()), JADE)).set_z_index(3)
        axes = VGroup(Line(P(-0.35, 0), P(5, 0)), Line(P(0, -0.3), P(0, 3.3))).set_stroke(GRID, 3)

        matrix = MathTex("A", "=", r"\begin{pmatrix} a & b\\ c & d\end{pmatrix}").move_to([-3.3, 2.95, 0])
        cells = dict(zip("abcd", matrix[2][1:5]))
        VGroup(cells["a"], cells["c"]).set_color(PERSIMMON), VGroup(cells["b"], cells["d"]).set_color(JADE)
        ends = [MathTex("(", x, r",\,", y, ")", color=color, font_size=48).move_to(place).set_z_index(4) for x, y, color, place in (("a", "c", PERSIMMON, P(*u) + [0.95, 0, 0]), ("b", "d", JADE, P(*v) + [0.15, 0.62, 0]))]
        fly = lambda name, x, y: [TransformFromCopy(cells[x], name[1][0]), TransformFromCopy(cells[y], name[3][0]), FadeIn(name[0], name[2], name[4])]
        with self.beat("The columns of a two by two matrix are two arrows, $(a, c)$ in red and $(b, d)$ in green. How large is the parallelogram that they span?") as b:
            self.play(FadeIn(matrix), FadeIn(axes), run_time=b.to("two arrows"))
            self.play(GrowArrow(red), *fly(ends[0], "a", "c"), run_time=b.to("and $(b, d)$"), rate_func=SMOOTH)
            self.play(GrowArrow(green), *fly(ends[1], "b", "d"), run_time=b.to("How large"), rate_func=SMOOTH)
            sides = VGroup(Line(P(0, 0), P(*u)), Line(P(0, 0), P(*v))).set_stroke(COBALT, 5)
            self.add(sides)
            self.play(sides[0].animate.shift(P(*v) - P(0, 0)), sides[1].animate.shift(P(*u) - P(0, 0)), run_time=b.to("that they"), rate_func=SMOOTH)
            self.add(body)
            self.remove(sides)
            self.play(fill.animate.set_value(0.32), run_time=b.to())

        rail = DashedLine(P(*(v - 0.4 * u)), P(*(v + 1.15 * u)), dash_length=0.16, color=MARIGOLD, stroke_width=6)
        # The height between the red arrow and the yellow line, at a right angle to both. It ends at (b, d).
        foot = u * (u @ v) / (u @ u)
        across = v - foot
        along, out = 0.17 * u / np.linalg.norm(u), 0.17 * across / np.linalg.norm(across)
        height = VGroup(Line(P(*foot), P(*(foot + across))), outline([P(*(foot + along)), P(*(foot + along + out)), P(*(foot + out))])).set_stroke(INK, 5).set_z_index(2)
        corner = Dot(P(*v), radius=0.1, color=JADE).set_z_index(3)
        with self.beat("Slide the side opposite the red arrow along its own line, drawn in yellow. Base and height do not change, so neither does the area.") as b:
            self.play(Create(rail), run_time=b.to("along its"))
            self.add(corner)
            slide = b.to("so neither")
            self.play(back.animate(run_time=slide, rate_func=SMOOTH).set_value(v[0] / u[0]), FadeIn(height, run_time=slide, rate_func=squish_rate_func(smooth, 0.3, 0.45)))

        top = [P(0, v[1]), P(*v), P(0, upright)]
        gone, fell = Line(top[1], top[0], color=INK, stroke_width=5), Line(top[0], top[2], color=INK, stroke_width=5).set_z_index(2)
        name = lambda tex, place, size=48: MathTex(tex, font_size=size).move_to(place)
        n_b = name("b", (top[0] + top[1]) / 2 + [-0.1, 0.32, 0])
        with self.beat("The green side now stands upright. On the way, its top corner went back by $b$ and also dropped a little.") as b:
            self.play(FadeOut(height), Indicate(green, color=JADE, scale_factor=1.04), run_time=b.to("On the way"))
            b.on("its top")
            self.play(Create(gone), run_time=b.to("$b$"), rate_func=SMOOTH)
            self.play(FadeIn(n_b), run_time=min(0.8, b.to("dropped")))
            b.on("dropped")
            self.play(Create(fell), run_time=b.to(), rate_func=SMOOTH)

        # Two triangles of the same shape: the legs a and c at the red arrow, the legs b and bc/a at the corner.
        wedge = lambda *points: Polygon(*points, stroke_width=0, fill_color=IRIS, fill_opacity=0.45).set_z_index(1)
        big, small = wedge(P(0, 0), P(u[0], 0), P(*u)), wedge(*top)
        run, rise = (Line(p, q, color=INK, stroke_width=5).set_z_index(2) for p, q in ((P(0, 0), P(u[0], 0)), (P(u[0], 0), P(*u))))
        n_a, n_c = name("a", P(u[0] / 2, 0) + 0.38 * DOWN), name("c", P(u[0], u[1] / 2) + 0.32 * RIGHT)
        n_fell = name(r"\frac{b\,c}{a}", (top[0] + top[2]) / 2 + [-0.52, 0.32, 0], 46)
        side = BraceBetweenPoints(P(0, upright), P(0, 0), LEFT, color=INK, buff=0.12)
        n_side = MathTex("d -", r"\frac{b\,c}{a}", font_size=46).next_to(side, LEFT, buff=0.14)
        with self.beat(r"Since the yellow line is parallel to the red arrow, that drop is $b$ times the slope $\frac{c}{a}$. Subtract it from $d$, and you have the length of the side.") as b:
            self.play(LaggedStart(FadeIn(small), FadeIn(big), lag_ratio=0.6), run_time=b.to("that drop"))
            self.play(Create(rise), FadeIn(n_c), Create(run), FadeIn(n_a), run_time=b.to("the slope"))
            self.play(FadeIn(n_fell), run_time=min(0.8, b.to("Subtract")))
            b.on("Subtract")
            self.play(ReplacementTransform(n_fell, n_side[1], rate_func=SMOOTH), FadeIn(n_side[0], rate_func=squish_rate_func(smooth, 0.6, 1)), run_time=b.to("and you have"))
            self.play(GrowFromCenter(side), run_time=min(1, b.to()))

        with self.beat("Slide the right side straight down as well, and you get a rectangle with the same area and the width $a$.") as b:
            self.play(FadeOut(rail, corner, *ends, gone, n_b, big, small, fell, n_c), rise.animate.set_stroke(MARIGOLD, 8), run_time=b.to("straight"))
            self.play(down.animate.set_value(u[1]), run_time=b.to("a rectangle"), rate_func=SMOOTH)
            self.play(FadeOut(rise), run_time=0.5)
            b.on("the width")
            self.play(Indicate(n_a, color=AMBER, scale_factor=1.5), run_time=b.to())

        law = MathTex(r"\det A", "=", "a", r"\Big(", "d -", r"\frac{b\,c}{a}", r"\Big)", "=", r"a\,d - b\,c").move_to([0, 1.35, 0])
        law[8].set_color(COBALT)
        # The other orientation, where the determinant is negative.
        w, r, g = np.array([3.15, -1.1, 0]), np.array([1.4, 0.2, 0]), np.array([0.4, -1.2, 0])
        turned = VGroup(Polygon(w, w + r, w + r + g, w + g, color=COBALT, stroke_width=4, fill_color=COBALT, fill_opacity=0.32), arrow(w, w + r, PERSIMMON, 8, 0.3), arrow(w, w + g, JADE, 8, 0.3), name(r"\det A < 0", [4.05, -2.95, 0], 44))
        with self.beat(r"Width times height gives $a\,d - b\,c$, the determinant. The formula also holds when $a$ is zero, and it turns negative when the green arrow lies clockwise from the red one.") as b:
            self.play(FadeOut(axes), TransformFromCopy(n_a[0], law[2]), FadeIn(law[3], law[6]), *[TransformFromCopy(n_side[i], law[4 + i]) for i in (0, 1)], run_time=b.to("gives"), rate_func=SMOOTH)
            self.play(FadeIn(law[7:]), run_time=b.to("the determinant"))
            self.play(FadeIn(law[:2]), run_time=b.to("The formula"))
            b.on("negative")
            self.play(FadeIn(turned), run_time=1)
