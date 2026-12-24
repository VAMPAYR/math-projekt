from film import *


class AreaRate(Film):
    """Calculus: the area under a curve grows at the rate of the curve's height."""

    def construct(self):
        P = lambda t, y: np.array([-4.65 + 1.5 * t, -2.75 + 1.25 * y, 0])
        f = lambda t: 1.9 + 0.12 * t + 0.85 * np.sin(1.3 * t - 0.2)
        # An integral of f, for the average height of the sliver.
        F = lambda t: 1.9 * t + 0.06 * t * t - 0.85 / 1.3 * np.cos(1.3 * t - 0.2)
        a, x0 = 0.6, 2.3
        x, h, level, glow, wake = (ValueTracker(v) for v in (a, 0, 0, 0, 0))

        def region(left, right, top, color, fill, line=0):
            edge = [P(t, top(t)) for t in np.linspace(left, right, 60)]
            return outline([P(left, 0), *edge, P(right, 0), P(left, 0)], stroke_color=color, stroke_width=line, fill_color=color, fill_opacity=fill)

        def sliver_top(t):
            wide = max(h.get_value(), 1e-3)
            return f(t) + level.get_value() * ((F(x0 + wide) - F(x0)) / wide - f(t))

        fresh = lambda: min(wake.get_value(), max(0, x.get_value() - x0))
        area = always_redraw(lambda: region(a, x.get_value() - fresh(), f, COBALT, 0.3))
        ribbon = always_redraw(lambda: region(x.get_value() - fresh(), x.get_value(), f, MARIGOLD, 0.85))
        sliver = always_redraw(lambda: region(x0, x0 + h.get_value(), sliver_top, MARIGOLD, 0.7 + 0.3 * glow.get_value(), min(5, 200 * h.get_value())))
        side = always_redraw(lambda: Line(P(x.get_value(), 0), P(x.get_value(), f(x.get_value())), color=PERSIMMON, stroke_width=9))

        # The name h and its measure fade as h goes to zero.
        room = lambda: np.clip(8 * h.get_value() - 0.24, 0, 1)

        def width():
            left, right = P(x0, 0) + 0.23 * DOWN, P(x0 + h.get_value(), 0) + 0.23 * DOWN
            return VGroup(Line(left, right), *[Line(end + 0.09 * UP, end + 0.09 * DOWN) for end in (left, right)]).set_stroke(INK, 4, opacity=room())

        span = always_redraw(width)

        axes = VGroup(Line(P(-0.15, 0), P(6.4, 0)), Line(P(0, -0.2), P(0, 3.55))).set_stroke(AXIS, 3)
        curve = outline([P(t, f(t)) for t in np.linspace(0, 6, 200)], color=INK, stroke_width=6)
        name_f = MathTex("f").move_to(P(6, f(6)) + 0.38 * RIGHT)
        # The names a, x, and h share one row below the axis. A name shows once there is room for it.
        row = lambda m, t: m.move_to([P(t, 0)[0], -3.45, 0])
        shown = lambda m, share: m.set_opacity(np.clip(share, 0, 1))
        name_a = row(MathTex("a"), a)
        name_x = MathTex("x").add_updater(lambda m: shown(row(m, x.get_value()), 3 * (x.get_value() - a) - 1))
        name_h = MathTex("h").add_updater(lambda m: row(m, x0 + 0.5).align_to(name_a, DOWN).set_opacity(room()))
        name_A = MathTex("A(x)", color=COBALT, font_size=56)
        name_A.add_updater(lambda m: shown(m.move_to(P((a + x.get_value()) / 2, 0.62)), 3 * (x.get_value() - a) - 2.9))

        with self.beat(r"Under the curve $f$, a red line starts at $a$ and sweeps to the right. When it reaches $x$, the area behind it is $A(x)$.") as b:
            self.play(Create(axes), Create(curve), FadeIn(name_f, rate_func=squish_rate_func(smooth, 0.7, 1)), run_time=b.to("a red line"))
            self.add(area, axes, curve, name_x, name_A)
            self.play(Create(side), FadeIn(name_a), run_time=b.to("and sweeps"))
            self.play(x.animate.set_value(x0), run_time=b.to("the area behind"), rate_func=SMOOTH)

        rate = MathTex(r"\frac{A(x+h) - A(x)}{h}", "=", r"\text{average height}", font_size=50).move_to(3 * UP)
        top, bar, below = rate[0][:11], rate[0][11], rate[0][12]
        VGroup(top, rate[2]).set_color(AMBER)
        gain = top.copy().move_to(3 * UP)
        with self.beat(r"Go on by a small step $h$, and the area gains a yellow sliver. Its size is the area up to $x + h$, minus the area up to $x$.") as b:
            self.add(sliver, axes, curve, side, span, name_h)
            self.play(h.animate.set_value(1), run_time=b.to("a yellow"), rate_func=SMOOTH)
            self.play(glow.animate.set_value(1), run_time=b.to("Its size"), rate_func=there_and_back)
            self.play(FadeIn(gain, shift=0.2 * UP), run_time=min(1.2, b.to("minus")))

        with self.beat(r"Divide that by the width $h$, and you get the sliver's average height, the one it would have with a level top.") as b:
            self.play(gain.animate.move_to(top), run_time=b.to("the width"), rate_func=SMOOTH)
            self.play(GrowFromCenter(bar), TransformFromCopy(name_h[0][0], below), run_time=b.to("and you get"), rate_func=SMOOTH)
            self.play(FadeIn(rate[1:]), run_time=min(1.2, b.to("the one")))
            b.on("the one")
            self.play(level.animate.set_value(1), run_time=b.to(), rate_func=SMOOTH)

        limit = MathTex(r"\frac{A(x+h) - A(x)}{h}", r"\longrightarrow", "f(x)", font_size=50).move_to(3 * UP)
        limit[2].set_color(PERSIMMON)
        height = MathTex("f(x)", color=PERSIMMON).add_updater(lambda m: m.move_to(P(x.get_value(), f(x.get_value()) / 2) + 0.66 * RIGHT))
        ratio = VGroup(gain, bar, below)
        with self.beat(r"As $h$ shrinks, the curve has less and less room to change inside the sliver. If $f$ is continuous, the average height approaches $f(x)$.") as b:
            self.play(h.animate.set_value(0.03), run_time=b.to("the average"), rate_func=SMOOTH)
            # The old right side leaves before the new one comes, so that they never lie on top of each other.
            first, last = squish_rate_func(smooth, 0, 0.4), squish_rate_func(smooth, 0.55, 1)
            self.play(FadeOut(rate[1:], rate_func=first), ratio.animate(rate_func=SMOOTH).move_to(limit[0]), FadeIn(limit[1:], rate_func=last), FadeIn(height.update()), run_time=min(1.6, b.to()))

        law = MathTex("A'(x)", "=", "f(x)", font_size=64).move_to(3 * UP)
        law[0].set_color(COBALT), law[2].set_color(PERSIMMON)
        with self.beat(r"That limit is the derivative of $A$. Wherever the red line stands, the area grows at a rate equal to the length of the line.") as b:
            self.remove(span, name_h)
            self.play(FadeOut(ratio, limit[1], sliver), FadeIn(law[:2]), ReplacementTransform(limit[2], law[2]), run_time=1, rate_func=SMOOTH)
            b.on("Wherever")
            wake.set_value(0.2)
            self.add(ribbon, axes, curve, side)
            self.play(x.animate.set_value(5.7), run_time=b.to(), rate_func=cruise)
