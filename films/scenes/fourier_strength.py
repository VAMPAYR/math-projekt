from film import *


class FourierStrength(Film):
    """Fourier series: multiply by one wave and add up the area. Every other wave cancels itself."""

    def construct(self):
        TOP, LOW, END = 2.05, -1.05, 4.3
        # The blue wave holds this much of sin x, sin 2x, and sin 3x. The yellow wave is always sin 3x,
        # and the lower graph is always their product.
        mix = [ValueTracker(v) for v in (0, 1, 0)]
        seen, level, green, red = (ValueTracker(v) for v in (-PI, 0, 0, 0))
        blue = lambda x: sum(w.get_value() * np.sin(n * x) for n, w in enumerate(mix, 1))
        # Leveling sin^2 3x to its mean 1/2 keeps the area, because the rest is a wave cos 6x.
        product = lambda x: (1 - level.get_value()) * blue(x) * np.sin(3 * x) + level.get_value() / 2

        def graph(base, f, left=-PI, right=PI):
            x = np.linspace(left, right, 361)
            return np.column_stack([END / PI * x, base + f(x), 0 * x])

        def part(sign, color, shown):
            hills = graph(LOW, lambda x: sign * np.maximum(sign * product(x), 0))
            return outline([[-END, LOW, 0], *hills, [END, LOW, 0]], stroke_width=0, fill_color=color, fill_opacity=shown.get_value())

        def marks():
            x = seen.get_value()
            at = lambda base, y: [END / PI * x, base + y, 0]
            points = ((TOP, blue(x), COBALT), (TOP, np.sin(3 * x), MARIGOLD), (LOW, product(x), INK))
            return VGroup(Line(at(TOP, 1.1), at(LOW, -1.1), color=AXIS, stroke_width=4), *[Dot(at(base, y), radius=0.12, color=color) for base, y, color in points])

        over, under = always_redraw(lambda: part(1, JADE, green)), always_redraw(lambda: part(-1, PERSIMMON, red))
        axes = [Line([-END, y, 0], [END, y, 0], color=AXIS, stroke_width=3) for y in (TOP, LOW)]
        ends = VGroup(MathTex(r"-\pi", font_size=44).move_to([-4.72, TOP, 0]), MathTex(r"\pi", font_size=44).move_to([4.62, TOP, 0]))
        wave = always_redraw(lambda: outline(graph(TOP, blue), color=COBALT, stroke_width=10))
        probe = outline(graph(TOP, lambda x: np.sin(3 * x)), color=MARIGOLD, stroke_width=5)
        curve = always_redraw(lambda: outline(graph(LOW, product, right=seen.get_value()), color=INK, stroke_width=5))
        sine = lambda n, color, place: MathTex(rf"\sin {n}x", color=color).move_to(place)
        name, test = sine(2, COBALT, [-1.4, 3.5, 0]), sine(3, AMBER, [1.4, 3.5, 0])
        with self.beat(r"On the interval from $-\pi$ to $\pi$, the blue wave completes two full periods and the yellow wave completes three.") as b:
            self.play(Create(axes[0]), FadeIn(ends), run_time=b.to("the blue"))
            self.play(Create(wave), FadeIn(name), run_time=b.to("and the yellow"), rate_func=SMOOTH)
            self.play(Create(probe), FadeIn(test), run_time=b.to(), rate_func=SMOOTH)

        left, times, right = MathTex(r"\sin 2x", r"\cdot", r"\sin 3x").move_to([0, 0.5, 0])
        left.set_color(COBALT), right.set_color(AMBER)
        sweep = always_redraw(marks)
        with self.beat("Multiply their heights at every point, and you get the graph of the product, drawn below.") as b:
            self.play(Create(axes[1]), FadeIn(left, times, right), FadeIn(sweep), run_time=0.7)
            self.add(over, under, axes[1], curve, sweep)
            self.play(seen.animate.set_value(PI), run_time=b.to(), rate_func=cruise)
            self.play(FadeOut(sweep), run_time=0.4)

        total = lambda inside, value: MathTex(rf"\int_{{-\pi}}^{{\pi}} {inside}\,dx", "=", value, font_size=50).move_to([0, -3.2, 0])
        zero = total(r"\sin 2x\,\sin 3x", "0")
        with self.beat("The integral counts green area above the axis as positive and red area below it as negative. Each green piece fits exactly onto a red one, so the result is zero.") as b:
            self.play(green.animate.set_value(0.7), run_time=b.to("and red"))
            self.play(red.animate.set_value(0.7), run_time=b.to("Each green"))
            # A half turn about (pi/2, 0) maps the product onto itself, because g(pi - x) = -g(x). The left half works the same way.
            pieces = {s: VGroup(*[outline(graph(LOW, product, s * u, s * v), stroke_width=0, fill_color=JADE, fill_opacity=0.7) for u, v in ((0, PI / 3), (PI / 2, 2 * PI / 3))]) for s in (-1, 1)}
            self.add(*pieces.values(), axes[1], curve)
            green.set_value(0)
            self.play(*[Rotate(piece, s * PI, about_point=[s * END / 2, LOW, 0]) for s, piece in pieces.items()], run_time=b.to("so the result"), rate_func=SMOOTH)
            self.play(FadeOut(*pieces.values()), red.animate.set_value(0), FadeIn(zero), run_time=b.to())

        square = total(r"\sin^2 3x", r"\pi")
        square[2].set_color(JADE)
        with self.beat("When both waves are the same, their product is a square, so it never dips below the axis and nothing cancels.") as b:
            self.play(FadeOut(zero), run_time=0.4)
            self.play(mix[1].animate.set_value(0), mix[2].animate.set_value(1), Transform(name, sine(3, COBALT, name)), Transform(left, MathTex(r"\sin 3x", color=COBALT).move_to(left)[0]), run_time=b.to("so it never"), rate_func=SMOOTH)
            self.play(green.animate.set_value(0.7), run_time=b.to())

        tall = VGroup(Line([4.55, LOW, 0], [4.55, LOW + 0.5, 0]), *[Line([4.46, y, 0], [4.64, y, 0]) for y in (LOW, LOW + 0.5)]).set_stroke(INK, 4)
        wide = VGroup(Line([-END, LOW - 0.35, 0], [END, LOW - 0.35, 0]), *[Line([x, LOW - 0.44, 0], [x, LOW - 0.26, 0]) for x in (-END, END)]).set_stroke(INK, 4)
        half, period = MathTex(r"\tfrac12", font_size=56).move_to([4.95, LOW + 0.25, 0]), MathTex(r"2\pi").move_to([0, LOW - 0.72, 0])
        with self.beat(r"Its hills level out to a strip of height $\frac12$ and width $2\pi$, which makes the integral equal to $\pi$.") as b:
            self.play(level.animate.set_value(1), run_time=b.to("of height"), rate_func=SMOOTH)
            self.play(Create(tall), FadeIn(half), run_time=b.to("and width"))
            self.play(Create(wide), FadeIn(period), run_time=b.to("which makes"))
            self.play(FadeIn(square), run_time=min(1, b.to()))

        f = MathTex("f(x)", "=", r"b_1\sin x", "+", r"b_2\sin 2x", "+", r"b_3\sin 3x", color=COBALT, font_size=44).move_to([-1.05, 3.5, 0])
        f.shift((test[0][0].get_bottom() - f[6][2].get_bottom())[1] * UP)  # both names stand on one line
        with self.beat(r"Now take a sum $f$ of such sines, with strengths you do not know, and multiply it by $\sin 3x$.") as b:
            self.play(FadeOut(square, tall, wide, half, period, curve, name, left, times, right), green.animate.set_value(0), run_time=0.6)
            level.set_value(0), seen.set_value(-PI)
            # The name of the yellow wave makes room before the sum appears.
            self.play(*[w.animate(rate_func=SMOOTH).set_value(v) for w, v in zip(mix, (0.64, 0.25, 0.39))], test.animate(rate_func=squish_rate_func(smooth, 0, 0.35)).move_to([4.15, 3.5, 0]), FadeIn(f, rate_func=squish_rate_func(smooth, 0.25, 0.6)), run_time=b.to("and multiply"))
            left, times, right = MathTex("f(x)", r"\cdot", r"\sin 3x").move_to([0, 0.5, 0])
            left.set_color(COBALT), right.set_color(AMBER)
            self.add(curve)
            self.play(FadeIn(left, times, right, rate_func=squish_rate_func(smooth, 0, 0.4)), seen.animate.set_value(PI), run_time=b.to())

        strength = total(r"f(x)\,\sin 3x", r"\pi\,b_3")
        strength[2].set_color(JADE)
        with self.beat(r"In the integral, the other sines cancel as before. What remains is $\pi$ times $b_3$, the strength of $\sin 3x$ in the sum.") as b:
            self.play(green.animate.set_value(0.7), red.animate.set_value(0.7), FadeIn(strength[0]), run_time=b.to("the other"))
            self.play(mix[0].animate.set_value(0), mix[1].animate.set_value(0), f[2:6].animate.set_opacity(0.25), run_time=b.to("What remains"), rate_func=SMOOTH)
            self.play(FadeIn(strength[1:]), run_time=min(1, b.to("the strength")))
            b.on("the strength")
            self.play(Indicate(f[6], color=JADE, scale_factor=1.2), run_time=b.to())
