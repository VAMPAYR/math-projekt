"""Shared style and timing for the lesson films. How to add one: docs/films.md

A film is silent. Each beat is one spoken line plus the motion that belongs to it. The player shows the
line, a voice reads it, and the picture waits at the end of a beat until the voice is done. So a learner
can choose any voice, and the film still fits.
"""
import json
import math
import os
import re
from itertools import combinations
from pathlib import Path

import manimpango
from manim import *

THEME = os.environ.get("FILM_THEME", "dark")
LENGTHS = json.loads(Path(os.environ["FILM_LENGTHS"]).read_text("utf8")) if os.environ.get("FILM_LENGTHS") else {}
for font in Path(os.environ.get("FILM_FONTS", ".")).glob("MP*.ttf"):
    manimpango.register_font(str(font))

# The colors of css/tokens.css: --fig-bg, --fig-ink, --fig-grid-strong, --fig-axis, then the hues.
# amber is the yellow for words: --marigold-edge on a light background, where --marigold is too pale to read.
PALETTE = {
    "dark": dict(bg="#1b1d23", ink="#f3f4f7", grid="#3a3f4b", axis="#8b91a1", blue="#86a5ff", red="#ff9474", yellow="#ffc13d", violet="#b79dff", teal="#55cbd8", green="#56d6a2", amber="#ffc13d"),
    "light": dict(bg="#ffffff", ink="#16181d", grid="#d3d8e2", axis="#7b8292", blue="#2f5bea", red="#b83a17", yellow="#e69c00", violet="#7347d9", teal="#0a7280", green="#0f7a55", amber="#a87100"),
}[THEME]
BG, INK, GRID, AXIS = (ManimColor(PALETTE[k]) for k in ("bg", "ink", "grid", "axis"))
COBALT, PERSIMMON, MARIGOLD, IRIS, TEAL, JADE, AMBER = (ManimColor(PALETTE[k]) for k in ("blue", "red", "yellow", "violet", "teal", "green", "amber"))

config.pixel_width, config.pixel_height, config.frame_rate = 960, 720, 30
config.frame_height, config.frame_width = 8, 8 * 4 / 3
config.background_color = BG
SMOOTH = rate_functions.ease_in_out_cubic

Mobject.set_default(color=INK)
VMobject.set_default(color=INK)
MathTex.set_default(color=INK, font_size=52)


def label(text, color=None, size=36):
    """Words in the picture. Below size 32 they are too small on a phone."""
    return Text(text, font="MP Body", font_size=size, color=color or INK)


def plate(mob, buff=0.14):
    """A patch of background, so that a line behind a label does not cross it."""
    return VGroup(BackgroundRectangle(mob, color=BG, fill_opacity=0.88, buff=buff), mob)


def arrow(start, end, color, width=9, tip=0.36):
    """An arrow with the stroke and the tip that all films share. A short arrow gets a smaller tip."""
    return Arrow(start, end, buff=0, color=color, stroke_width=width, tip_length=tip, max_tip_length_to_length_ratio=0.4, max_stroke_width_to_length_ratio=100)


def outline(*runs, **style):
    """One shape made of several runs of corner points, for example a ring with its hole."""
    shape = VMobject(**style)
    for run in runs:
        shape.start_new_path(np.array(run[0], float)).add_points_as_corners(np.array(run[1:], float))
    return shape


def cruise(t, ease=0.12):
    """A rate function: constant speed with a soft start and a soft stop."""
    t, fast = min(max(t, 0), 1), 1 / (1 - ease)
    if t < ease:
        return fast * t * t / (2 * ease)
    return 1 - fast * (1 - t) ** 2 / (2 * ease) if t > 1 - ease else fast * (t - ease / 2)


def spoken(text):
    """A rough length of the spoken text. Each sign of a formula counts as a short word, each stop as a pause."""
    parts = text.split("$")
    words, signs = "".join(parts[::2]), re.findall(r"\\[a-zA-Z]+|[a-zA-Z]|\d+|[=+^/-]", " ".join(parts[1::2]))
    return len(words) + 4 * len(signs) + 6 * len(re.findall(r"[.?:]\s", words)) + 2 * words.count(",")


class Beats:
    """Mixin for Scene and ThreeDScene. Use `with self.beat("Spoken line."):` around the motion of that line."""

    beats = None

    def beat(self, say):
        film = self

        class Beat:
            def __enter__(self):
                film.beats = film.beats or []
                self.start = film.time
                film.beats.append(dict(at=round(self.start, 3), say=say))
                # Without a recording, 150 words a minute is the estimate.
                self.voice = LENGTHS.get(say, len(say.split()) / 2.5)
                self.length = self.voice + 0.45
                return self

            def left(self, share=1.0):
                """Seconds of the spoken line that remain, or a share of them. For run_time."""
                return max(0.6, (self.length - (film.time - self.start)) * share)

            def to(self, words=None):
                """Seconds until the voice reaches these words of the line, or until it ends. For run_time."""
                share = spoken(say[:say.index(words)]) / spoken(say) if words else 1
                return max(0.4, self.start + share * self.voice - film.time)

            def on(self, words):
                """Wait until the voice reaches these words of the line."""
                if self.to(words) > 0.4:
                    film.wait(self.to(words))

            def __exit__(self, kind, error, trace):
                rest = self.length - (film.time - self.start)
                if not kind and rest > 1 / 30:
                    film.wait(rest)
                if not kind:
                    film.crowded()

        return Beat()

    def crowded(self):
        """Print the labels that leave the frame, touch each other, or touch an arrow tip at this moment."""
        found, todo = [], list(self.mobjects)
        while todo:
            mob = todo.pop()
            word = isinstance(mob, (SingleStringMathTex, Text, VMobjectFromSVGPath)) or any(isinstance(m, VMobjectFromSVGPath) for m in mob.submobjects)
            if not word and not isinstance(mob, ArrowTip):
                todo += mob.submobjects
            elif any(m.get_fill_opacity() > 0.15 for m in mob.family_members_with_points()):
                name = getattr(mob, "tex_string", None) or getattr(mob, "text", None) or ("glyphs" if word else "arrow tip")
                found.append((name, word, mob.get_corner(DL)[:2], mob.get_corner(UR)[:2]))
        edge = np.array([config.frame_width, config.frame_height]) / 2 - 0.1
        for name, word, low, high in found:
            if (low < -edge).any() or (high > edge).any():
                print(f"beat {len(self.beats)}: {name} leaves the frame, {low.round(2)} to {high.round(2)}")
        for (n1, w1, l1, h1), (n2, w2, l2, h2) in combinations(found, 2):
            if (w1 or w2) and (np.minimum(h1, h2) - np.maximum(l1, l2) > 0.09).all():
                print(f"beat {len(self.beats)}: {n1} touches {n2} near {np.maximum(l1, l2).round(2)}")

    @property
    def time(self):
        return self.renderer.time

    def tear_down(self):
        super().tear_down()
        if os.environ.get("FILM_BEATS"):
            Path(os.environ["FILM_BEATS"]).write_text(json.dumps(dict(seconds=round(self.time, 3), beats=self.beats or []), indent=1), "utf8")


class Film(Beats, Scene):
    pass


class Film3D(Beats, ThreeDScene):
    pass
