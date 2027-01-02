# The sorcerer's apprentice, second version: the material that changed

The film gets one new shot, `talk`, between `spec` and `queue`. It is 110 seconds long, 3,300 frames, in twelve shots. Everything not named here is the same as in the film on `main`.

| File | What it is |
| --- | --- |
| `clips/talk.mp4` | The clay clip of the new shot: no sound, H.264, 1920×1080, 30 fps, 510 frames, ten poses a second. The eleven clips on `main` stay as they are, with their names |
| `sound/music.wav`, `sound/effects.wav` | 110 s each, 48 kHz, stereo. They replace the two files on `main` |
| `sound/<language>/ta.wav`, `tf`, `tr`, `ts`, `tt`, `tn` | The six new spoken lines, mono, 48 kHz. The 22 lines on `main` stay as they are |
| `timeline.json` | The whole new film as data, with the same fields as the first version, plus those below |
| `frames/<language>-f<frame>.jpg` | The finished picture at the key frames of the new shot, and at some of the changed shots around it |

## What is different in `timeline.json`

- **Times.** Every shot after `spec`, with all its titles, lines and its stroke, starts 510 frames (17 seconds) later. Nothing else about them changed. The corner lists of the scrolls of `spec`, `check`, `ask` and `end` are the same as before.
- **Title of `talk`.** It is blue like an answer, but has no number (`mark` is null), so it has no round badge. Its text starts 36 pixels from the plate's left edge.
- **Scroll of `spec`.** It now has only its heading, at the same place and size as before. The two lines are gone, because they are written in the next shot.
- **Scroll of `talk`.** The heading is there from the first frame. The three lines come one after another at the frames in `talk.lineFrom`, each at the start of a clay pose. A line, with its bullet, grows from its left edge in `talk.growFrames` frames, a little past its final size and back, like a title.
- **The conflict.** From `talk.conflict.from` until `talk.conflict.to`, the lines named in `talk.conflict.lines` (counted from 0) and their bullets have the color `talk.conflict.color`. Before and after that they look like the others. The color changes at once.
- **Strokes.** `strikes` replaces `strike`: the same stroke now appears in `talk` and in `ask`, each time through the third line.
- **Key frames.** `keyFrames` has the old ones, moved with their shots, and ten new ones in `talk`.

## Differences between the reference pictures and the values

- The red of the two conflicting lines is brighter in the pictures than `talk.conflict.color`. The value is right: the brighter red has too little contrast to the paper. The darkest paper behind those two lines while they are red has a relative luminance of about 0.40.
- The heading and the bullets are lighter in the pictures than in `scrollStyle`, as in the first version.
- Small clay drops fly in front of the paper while the three lines are written. The words lie on top of them.

## What is story and what is fact

The talk between the apprentice and the fish is a story. What Nibfin does is that the spec is written down from a talk, and that it looks for contradictions and open points and asks about them before any work starts.

The voices, the music and the clay picture were made like those of the first version.
