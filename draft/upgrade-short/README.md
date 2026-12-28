# Reference for the upgrade horror Short

The approved animation of this film, for the Issues that build it. It is a reference, not code to ship: this folder stays on this branch and is never merged.

- `index.html`: the whole film as one canvas page. `draw(t)` paints second `t` at 1080×1920 coordinates, and the same `t` always gives the same picture. `T` holds the texts in both languages, `SC` the parts, `s1` to `s7` draw them, `swimFish` is the fish character, `man` the engineer, and `CUES` the sound effects.
- `frames/`: key pictures at full size, named by language, part and frame number of the 30 fps film (frame 0 is the first).
- `sound-reference.wav`: the sound effects as the page plays them, 30 seconds, mono, before any loudness step.

To open it, serve the root of this branch over HTTP (`python3 -m http.server`) and go to `/draft/upgrade-short/`. In the console, `film.draw(12.5)` shows a moment and `film.lang('en')` or `film.lang('zh')` switches the language.

The page's buttons and slider belong to the preview, not to the film.
