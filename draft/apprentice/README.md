# The sorcerer's apprentice: finished material

Everything the film `ApprenticeFilm` / `ApprenticeZhTWFilm` needs that a Nibfin job cannot make itself. The film shows why Nibfin does not run away: it keeps AI on the spec. It tells the old tale of the sorcerer's apprentice in clay. It is 93 seconds, 1920×1080, 30 fps, 2,790 frames. Both languages share the clay picture, the music, the effects and the start of every spoken line.

| File | What it is |
| --- | --- |
| `clips/NN-<shot>.mp4` | One clay clip per shot, no sound, H.264, 1920×1080, 30 fps, exactly as long as its shot. Ten poses a second, each held for three frames: the stop-motion look is intended |
| `timeline.json` | The whole film as data, described below |
| `frames/<language>-f<frame>.jpg` | The finished picture at the key frames |
| `sound/music.wav`, `sound/effects.wav` | 93 s each, 48 kHz |
| `sound/<language>/<line>.wav` | One file per spoken line, mono, 48 kHz |
| `sound/mix-<language>.mp3` | A reference mix, not for the film |

## `timeline.json`

Every `from` and `to` is a frame from the start of the film; `to` is the first frame after. `start` and `seconds` are seconds. Places and sizes are pixels of the 1920×1080 picture. A value given per language differs between the two films. `poses` has one entry for every three frames, counted from the first frame of its shot.

- `shots`: id, frames and clip of each shot, in order, with plain cuts.
- `titles`: the numbered title at the top left. Style `problem` is red and `answer` is blue, and the numbers pair them: problem 1 is solved by answer 1. `mark` is the number in the round badge. A title comes in by growing from its left edge.
- `counter`: how many brooms there are in shot 3, at the top right, with a small unit after the number.
- `scrolls`: the words on the clay scroll. An entry of `poses` holds the four corners of the scroll's paper on the picture, top left, top right, bottom right, bottom left, or null while the scroll is not there. Lay the words out on a flat box that is `scrollStyle.box` wide and as high as the corners' left edge divided by their top edge times that width, then put the box on the four corners with a perspective transform, so that the words move and tilt with the paper. `top` is a line's top edge as a share of the box's height; the lines start at `left`, each with a small round bullet. The heading stands centered at the top of the box, 3% of its height down, and is 20% of its height large, at most 120. In the last shot the scroll holds only the heading, in the middle, in `headingSize`.
- `strike`: the red stroke through the third line of the scroll in shot 9. It grows from left to right over `frames` frames, in the box of the scroll, and then stays.
- `lines`: every spoken line, its words, speaker and style, its start and length, and the factors on the music and the effects while it is spoken. The caption shows the same words from the start of the line until 0.25 seconds after its end. The last line has no caption, because the end card shows its words; its voice also says "Nibfin" at the end, like the logo below.
- `end`: the end card of shot 11: a plate with the title, one array entry per row, and below it a plate with the logo, the name and the address.
- `styles`: plate color, text color, size and distance from the bottom edge of the captions. `titleStyles`, `scrollStyle` and `endStyle` are the looks of the other texts.
- `mix`: levels of the reference mix, as factors on the files. Music and effects go down and up again over `rampSeconds` around each line.
- `keyFrames`: the frames to render as stills.

The reference pictures use Space Grotesk (digits: DM Sans) and Noto Sans TC at weight 800. The heading on the scroll is a lighter brown in them than in `scrollStyle`; the value in `scrollStyle` is right, because the lighter one has too little contrast.

## What is story and what is fact

- The apprentice, the brooms, the boss and their talk are a story. Nibfin did not make the clay picture.
- The three answers are what Nibfin does: a station works on a limited number of Issues at a time and the others wait, the result is checked against the spec before it counts as done, and what the spec does not decide is asked instead of made up.

The clay picture was modelled and rendered with scripts in Blender. The music is our own arrangement and recording of "The Sorcerer's Apprentice" by Paul Dukas (1897, public domain) with the FluidR3 GM sound font. The English voices come from Kokoro-82M, the Chinese ones from BreezyVoice, with effects for the characters.
