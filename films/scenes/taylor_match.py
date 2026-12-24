from film import *


class TaylorMatch(Film):
    """Calculus: each Taylor term matches one more derivative at the center, so the agreement spreads outward."""

    def construct(self):
        P = lambda x, y: np.array([0.8 * x, -0.85 + 1.15 * y, 0])
        # How much of each term is switched on: x^2, x^4, x^6, x^8. The constant is always on.
        on = [ValueTracker(0) for _ in range(4)]
        tilt, reach, spread = ValueTracker(0), ValueTracker(0), ValueTracker(0)
        copy = lambda x: 1 + tilt.get_value() * x + sum(w.get_value() * (-1) ** k * x ** (2 * k) / math.factorial(2 * k) for k, w in enumerate(on, 1))

        def drawn():
            xs = np.linspace(-reach.get_value(), reach.get_value(), 500)
            return outline([P(x, y) for x, y in zip(xs, copy(xs))], color=PERSIMMON, stroke_width=6)

        near = np.linspace(0, 6.3, 1261)

        def agreement():
            # The copy counts as good up to the first place where it is off by more than 0.1.
            end = spread.get_value() * near[np.argmax(np.abs(copy(near) - np.cos(near)) > 0.1)]
            ticks = [Line(P(x, 0) + 0.13 * UP, P(x, 0) + 0.13 * DOWN, stroke_width=7) for x in (-end, end)]
            return VGroup(Line(P(-end, 0), P(end, 0), stroke_width=13), *ticks).set_color(JADE)

        axes = VGroup(Line(P(-6.3, 0), P(6.3, 0)), Line(P(0, -2.2), P(0, 2.2))).set_stroke(AXIS, 3)
        wave = outline([P(x, math.cos(x)) for x in np.linspace(-6.3, 6.3, 400)], color=COBALT, stroke_width=11)
        line, bar = always_redraw(drawn), always_redraw(agreement)
        # Background above and below the graph, so that a copy that runs away leaves the picture there.
        cover = VGroup(*[Rectangle(width=11, height=abs(P(0, y)[1] - end), stroke_width=0, fill_color=BG, fill_opacity=1).move_to([0, (P(0, y)[1] + end) / 2, 0]) for y, end in ((2.2, 4), (-2.2, -4))])
        name = MathTex(r"\cos x", color=COBALT).move_to(P(5.55, -0.5))
        dot = Dot(P(0, 1), radius=0.13, color=MARIGOLD)
        drop = DashedLine(P(0, 0), P(0, 0.88), dash_length=0.12, color=MARIGOLD, stroke_width=7)
        origin = MathTex("x = 0", color=AMBER, font_size=46).move_to(P(0, 1.95) + 0.87 * RIGHT)

        with self.beat(r"Copy the cosine wave with a polynomial, using only how the wave behaves at one point, the center $x = 0$.") as b:
            self.play(Create(axes), Create(wave), FadeIn(name, rate_func=squish_rate_func(smooth, 0.6, 1)), run_time=b.to("using only"))
            b.on("at one")
            self.play(FadeIn(dot, scale=2), run_time=b.to("the center"))
            self.play(Create(drop), FadeIn(origin), run_time=b.to())

        full = MathTex("P_8(x)", "=", "1", r"-\frac{x^2}{2!}", r"+\frac{x^4}{4!}", r"-\frac{x^6}{6!}", r"+\frac{x^8}{8!}", color=PERSIMMON).move_to(3 * UP)
        full[1].set_color(INK)
        head = VGroup(full[0][0], full[0][2:], full[1])
        # The degree of the copy is a counter in the place of the subscript.
        digits = {}
        for n in (0, 1, 2, 4, 6, 8):
            twin = MathTex(f"P_{n}(x)", color=PERSIMMON)
            digits[n] = twin.shift(full[0][0].get_center() - twin[0][0].get_center())[0][1]
        roll = lambda old, new: [FadeOut(digits[old], shift=0.3 * UP, run_time=0.5), FadeIn(digits[new], shift=0.3 * UP, run_time=0.5)]

        def add_term(k, old, new, seconds):
            self.play(on[k].animate(run_time=seconds, rate_func=SMOOTH).set_value(1), FadeIn(full[k + 3], run_time=min(1.2, seconds)), *roll(old, new))

        one = MathTex("1", color=AMBER, font_size=46).move_to(P(0, 0.45) + 0.32 * LEFT)
        with self.beat("The wave is one unit high there, so the first copy is a flat red line at that height.") as b:
            self.play(FadeIn(one, scale=1.6), run_time=min(0.8, b.to("so the first")))
            b.on("so the first")
            self.play(FadeIn(head, digits[0]), TransformFromCopy(one[0][0], full[2][0]), run_time=b.to("a flat"), rate_func=SMOOTH)
            self.add(line, cover, head, digits[0], full[2][0], origin, drop, dot)
            self.play(reach.animate.set_value(6.3), run_time=b.to(), rate_func=SMOOTH)

        slope = MathTex(r"+\,c\,x", color=PERSIMMON).next_to(full[2], RIGHT, buff=0.16).match_y(full[1])
        level = DashedLine(P(-2, 1), P(2, 1), dash_length=0.16, color=MARIGOLD, stroke_width=8)
        with self.beat("Adding an $x$ term would tilt the line. But the wave is level at the center, so that term has to be zero.") as b:
            self.play(FadeOut(one), FadeIn(slope), *roll(0, 1), run_time=0.6)
            self.play(tilt.animate.set_value(0.35), run_time=b.to("But the"), rate_func=SMOOTH)
            self.play(Create(level), run_time=b.to("at the center"))
            self.play(tilt.animate.set_value(0), run_time=b.to("has to be"), rate_func=SMOOTH)
            self.play(FadeOut(slope, shift=0.4 * DOWN), run_time=min(1, b.to()))

        bend = outline([P(x, math.cos(x)) for x in np.linspace(-1, 1, 60)], color=MARIGOLD, stroke_width=11)
        with self.beat("The wave also bends downward there, with a second derivative of $-1$, and an $x^2$ term gives the copy the same bend.") as b:
            self.play(FadeOut(level), run_time=0.5)
            self.add(bend, line, cover, head, digits[1], full[2][0], origin, drop, dot)
            self.play(Create(bend), run_time=b.to("with a second"), rate_func=SMOOTH)
            b.on("and an")
            add_term(0, 1, 2, b.to("the same"))
            self.play(FadeOut(bend), Indicate(full[3], color=AMBER, scale_factor=1.15), run_time=b.to())

        with self.beat("Next comes an $x^4$ term, since the third derivative is zero at the center. It matches the fourth derivative and leaves the lower ones as they were.") as b:
            add_term(1, 2, 4, b.to("at the center"))
            b.on("It matches")
            self.play(Indicate(full[4], color=AMBER, scale_factor=1.15), run_time=b.to("and leaves"))
            self.play(Indicate(full[2:4], color=AMBER, scale_factor=1.08), Flash(dot, color=MARIGOLD, line_length=0.22, flash_radius=0.28), run_time=b.to())

        near_words = plate(MathTex(r"\text{within } 0.1", color=JADE, font_size=46).move_to(P(0, -0.62)), buff=0.08)
        with self.beat("Along the green bar, the copy is within $0.1$ of the wave. Add the terms of degree six and eight, and the bar grows on both sides.") as b:
            self.play(FadeOut(drop), run_time=0.4)
            self.add(bar)
            self.play(spread.animate.set_value(1), run_time=b.to("is within"), rate_func=SMOOTH)
            self.play(FadeIn(near_words), run_time=0.6)
            b.on("Add the")
            add_term(2, 4, 6, b.to("and eight"))
            add_term(3, 6, 8, b.to())

        with self.beat("Stop at degree four, and the copy soon parts from the wave. It was matched only at the center, and its error grows with the distance from there.") as b:
            back = dict(run_time=b.to("parts from"), rate_func=SMOOTH)
            self.play(on[2].animate(**back).set_value(0), on[3].animate(**back).set_value(0), FadeOut(full[5:7], run_time=0.8), *roll(8, 4))
            b.on("only at")
            self.play(Flash(dot, color=MARIGOLD, line_length=0.3, flash_radius=0.3), run_time=b.to("and its error"))
            miss = [VGroup(*[Line(P(x, math.cos(x)), P(x, copy(x)), color=MARIGOLD, stroke_width=8) for x in (-far, far)]) for far in (2.6, 3, 3.4)]
            self.play(LaggedStart(*[Create(pair, lag_ratio=0) for pair in miss], lag_ratio=0.6), run_time=b.to())
