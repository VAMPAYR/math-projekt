# Lesson films

A lesson film is a short animation, about 30 to 60 seconds, on a card that explains a process. It is drawn with [Manim Community](https://www.manim.community/) and told in spoken lines.

## When a card gets a film

Interactive figures come first, because a learner who moves something remembers more than a learner who watches. Add a film only when all of these hold:

- The idea is a process: something sweeps, turns, cancels, or converges over time.
- The order of the steps matters, so a free figure would hide it.
- The card has no figure and no question.

## How a film works

A film is a silent file plus a list of beats. A beat is one spoken line and the motion that belongs to it. The player shows the line, the voice from the Listen bar reads it, and the picture waits at the end of a beat until the voice is done. One film works with every voice and every speed, and without sound.

| File | Content |
|---|---|
| `films/scenes/<name>.py` | The scene, with its lines |
| `films/scenes/film.py` | Colors of both themes, sizes, and the `beat` helper |
| `films/<name>-<dark or light>.mp4` and `.jpg` | The rendered film and its poster |
| `js/film_list.js` | Lines and times, written by the tool |
| `js/film_player.js` | The player |

## Make a film

1. Install Manim: `pip install manim`. Formulas also need LaTeX. The tool also needs `ffmpeg` on the path.
2. Prepare the fonts of the site once: `python films/fonts.py vendor/fonts tmp/films/fonts`. This step needs `fontTools` and Node.
3. Write `films/scenes/my_idea.py`:

   ```python
   from film import *

   class MyIdea(Film):
       """Algebra: one sentence that says what the film shows."""

       def construct(self):
           with self.beat(r"Take a square with side $x$.") as b:
               self.play(Create(Square(color=COBALT)), run_time=b.left(0.6))
   ```

   `b.left(0.6)` is 60 percent of the time that the spoken line still needs. The beat waits for the rest.

   Two more helpers tie a motion to the words that name it:

   ```python
   with self.beat(r"Take a square with side $x$, and cut it along a diagonal.") as b:
       self.play(Create(square), run_time=b.to("and cut"))
       self.play(Create(diagonal), run_time=b.to())
   ```

   | Helper | What it does |
   |---|---|
   | `b.to("and cut")` | Gives the seconds until the voice reaches these words, for `run_time`. `b.to()` counts to the end of the line. The result is never below 0.4. |
   | `b.on("and cut")` | Waits until the voice reaches these words. |

   Copy the words from the line exactly. If they occur twice, the first place counts. The time of a word is an estimate from the length of the line, so check it with the real voice.
4. Read the lines into the list: `node tools/films.cjs lines my-idea`.
5. Add `film: 'my-idea'` to the card in `js/lessons/`.
6. Record the lines with the rest of the lesson (`docs/tutor.md`, section "Lesson narration"). Skip this step when the lesson has no recorded voice.
7. Render both themes: `node tools/films.cjs render my-idea`. The tool times the film to the recorded lines, or to 150 words a minute without them.

`node tools/films.cjs pack my-idea` compresses films that are already rendered in the work folder, and writes the same files as `render`. It needs both videos and the times of the beats (`my-idea.json`) there. It does not check the frame rate, so render in full quality before you pack.

Set `MANIM_PYTHON`, `FILM_FONTS`, or `FILM_WORK` when Manim, the fonts, or the work files are somewhere else.

## Rules

- Use the color names of `film.py`. Lines say "blue", "red", "yellow", "green", or "violet", never "black" or "white", because the background changes with the theme.
- Write yellow words and formulas in `AMBER`, and draw yellow shapes in `MARIGOLD`. On the light background, `MARIGOLD` is too pale to read.
- Keep labels at size 32 or larger. A phone shows the film at about a third of its size.
- Write a line as it should be read, with formulas in dollar signs. The caption shows the formula, and the voice says it in words.
- Let one thing move at a time, and name it in the line while it moves.
- The card's own `say` never mentions the film, because the card has to make sense without it.
- State every assumption that the picture depends on.
