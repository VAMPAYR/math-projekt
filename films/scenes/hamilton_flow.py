from film import *


class HamiltonFlow(Film):
    """Mechanics: Hamilton's equations turn the uphill arrow of the energy by a quarter turn, so a state runs along a level curve."""

    def construct(self):
        # H = p^2/2 + k q^2/2. Both axes have the same scale, so a right angle in the plane is one in the picture.
        k, E, t0 = 0.7, 2, 0.75
        P = lambda q, p: np.array([q, -0.85 + p, 0])
        state = lambda e, t: (math.sqrt(2 * e / k) * math.cos(t), math.sqrt(2 * e) * math.sin(t))
        uphill = lambda q, p: np.array([k * q, p, 0])
        t, turn, parts, clock = ValueTracker(t0), ValueTracker(0), ValueTracker(0), ValueTracker(0)

        def turned(v, share):
            """The arrow v, turned clockwise by this share of a quarter turn. A full quarter gives (y, -x)."""
            c, s = math.cos(share * PI / 2), math.sin(share * PI / 2)
            return np.array([c * v[0] + s * v[1], c * v[1] - s * v[0], 0])

        ring = lambda e, **style: outline([P(*state(e, s)) for s in np.linspace(0, TAU, 181)], **style)
        axes = VGroup(Line(P(-3.7, 0), P(3.7, 0)), Line(P(0, -2.75), P(0, 2.95))).set_stroke(AXIS, 3)
        name_q = MathTex("q").move_to(P(3.6, -0.36))
        name_p = MathTex("p").move_to(P(0.32, 2.8))
        rings = VGroup(*[ring(e, color=interpolate_color(GRID, COBALT, 0.4 + 0.2 * e), stroke_width=6) for e in (1, 2, 3)])
        # The energies stand on their curves, like the heights on a hiking map.
        levels = VGroup()
        for e, tex in ((1, ["1"]), (2, ["2"]), (3, ["H =", "3"])):
            height = MathTex(*tex, color=COBALT, font_size=46)
            levels.add(plate(height.shift(P(*state(e, 3.5)) - height[-1].get_center()), buff=0.09))
        spot = lambda: state(E, t.get_value())
        dot = always_redraw(lambda: Dot(P(*spot()), radius=0.15, color=MARIGOLD)).set_z_index(3)
        reach = lambda: 0.75 * uphill(*spot())
        push = always_redraw(lambda: arrow(P(*spot()), P(*spot()) + turned(reach(), turn.get_value()), interpolate_color(PERSIMMON, JADE, turn.get_value()))).set_z_index(2)
        levels.set_z_index(1)

        def legs():
            corner = P(*spot()) + turned([reach()[0], 0, 0], turn.get_value())
            tip = P(*spot()) + turned(reach(), turn.get_value())
            return VGroup(Line(P(*spot()), corner), Line(corner, tip)).set_stroke(INK, 5, opacity=parts.get_value())

        q, p = spot()
        down, across = (DashedLine(P(q, p), foot, dash_length=0.14, color=MARIGOLD, stroke_width=5) for foot in (P(q, 0), P(0, p)))
        with self.beat(r"Plot position $q$ to the right and momentum $p$ upward. Each point is then a complete state, and states with the same energy $H$ lie on one blue curve.") as b:
            self.play(Create(axes[0]), FadeIn(name_q), run_time=b.to("and momentum"))
            self.play(Create(axes[1]), FadeIn(name_p), run_time=b.to("Each point"))
            self.play(FadeIn(dot, scale=2.5), run_time=b.to("is then"))
            self.play(Create(down), Create(across), run_time=b.to("and states"))
            self.play(LaggedStart(*[Create(r) for r in rings], lag_ratio=0.35), run_time=b.to("lie on"))
            self.play(FadeIn(levels), run_time=min(0.8, b.to()))

        up_law = MathTex(r"\Big(", r"\dfrac{\partial H}{\partial q}", r",\;", r"\dfrac{\partial H}{\partial p}", r"\Big)", color=PERSIMMON, font_size=48).move_to(3 * UP)
        out = reach() / np.linalg.norm(reach())
        along = turned(out, 1)
        tangent = Line(P(q, p) - 1.1 * along, P(q, p) + 1.1 * along, color=INK, stroke_width=5)
        square = outline([P(q, p) + 0.26 * along, P(q, p) + 0.26 * (along + out), P(q, p) + 0.26 * out], color=INK, stroke_width=5)
        with self.beat("At one state, draw a red arrow whose parts are the two partial derivatives of $H$. It points straight uphill in energy and meets the curve at a right angle.") as b:
            self.play(FadeOut(down, across), run_time=min(0.6, b.to("draw a")))
            b.on("draw a")
            self.play(GrowArrow(push), run_time=b.to("the two"))
            self.play(FadeIn(up_law), run_time=min(1.4, b.to("It points")))
            b.on("It points")
            self.play(rings[2].animate.set_stroke(width=11), run_time=b.to("and meets"), rate_func=there_and_back)
            self.play(Create(tangent), run_time=b.to("at a right"))
            self.play(Create(square), run_time=min(0.8, b.to()))

        go_law = MathTex(r"(\dot q,\;\dot p)", "=", r"\Big(", r"\dfrac{\partial H}{\partial p}", r",\;", "-", r"\dfrac{\partial H}{\partial q}", r"\Big)", color=JADE, font_size=48).move_to(3 * UP)
        sides = always_redraw(legs).set_z_index(1)
        with self.beat("To get the velocity of the state, Hamilton's equations swap those two parts and change one sign. This rotates the arrow clockwise by a quarter turn.") as b:
            self.add(sides)
            self.play(FadeOut(tangent, square), parts.animate.set_value(1), run_time=b.to("swap"))
            swap = [ReplacementTransform(up_law[i], go_law[j], path_arc=arc) for i, j, arc in ((0, 2, 0), (1, 6, 1.5), (2, 4, 0), (3, 3, 1.5), (4, 7, 0))]
            self.play(*swap, FadeIn(go_law[:2]), run_time=b.to("and change"), rate_func=SMOOTH)
            self.play(FadeIn(go_law[5], scale=2.5), run_time=min(0.8, b.to("This rotates")))
            b.on("This rotates")
            ghost = VGroup(sides.copy(), push.copy()).clear_updaters().set_opacity(0.3).set_z_index(0)
            self.add(ghost)
            self.play(turn.animate.set_value(1), run_time=b.to(), rate_func=SMOOTH)

        trail = always_redraw(lambda: outline([P(*state(E, s)) for s in np.linspace(t0, t.get_value(), 150)], color=MARIGOLD, stroke_width=9))
        with self.beat("The turned arrow lies along the curve, which is level in energy. So the state keeps going around, and its energy never changes.") as b:
            self.play(FadeOut(ghost), parts.animate.set_value(0), run_time=0.6)
            self.play(rings[1].animate.set_stroke(width=11), run_time=b.to("So the state"), rate_func=there_and_back)
            b.on("So the state")
            self.add(trail)
            around = b.to()
            self.play(t.animate(run_time=around, rate_func=cruise).set_value(t0 - TAU), Indicate(levels[1][1], color=AMBER, scale_factor=1.4, run_time=around, rate_func=squish_rate_func(there_and_back, 0.45, 0.95)))

        # More states, spread over the plane. The place of number 8 belongs to the first state.
        others = [(0.3 + 2.9 * i / 13, 2.4 * i) for i in range(14) if i != 8]

        def flock():
            arrows, dots = VGroup(), VGroup()
            for e, a in others:
                q, p = state(e, a - clock.get_value())
                arrows.add(arrow(P(q, p), P(q, p) + 0.4 * turned(uphill(q, p), 1), JADE, 6, 0.24))
                dots.add(Dot(P(q, p), radius=0.1, color=MARIGOLD))
            return VGroup(arrows, dots)

        swarm = always_redraw(flock)
        with self.beat("Every other state moves along the curve of its own energy, as long as $H$ accounts for all the forces and does not depend on time.") as b:
            self.play(FadeOut(trail, levels), FadeIn(swarm), run_time=1)
            self.play(clock.animate.set_value(3.8), t.animate.set_value(t0 - TAU - 3.8), run_time=b.to(), rate_func=cruise)
