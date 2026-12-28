# Clay paintings film: finished material

Everything the film `UpgradeShort` / `UpgradeZhTWShort` needs that a Nibfin job cannot make itself. The film is 47 seconds, 1080×1920, 30 fps, 1,410 frames. Both languages share the picture, the music, the effects and every start time.

| File | What it is |
| --- | --- |
| `clips/NN-<shot>.mp4` | One clip per shot, no sound, H.264, 1080×1920, 30 fps, exactly as long as its shot. Ten clay poses a second, each held for three frames: the stop-motion look is intended |
| `timeline.json` | The whole film as data, described below |
| `frames/<language>-f<frame>.jpg` | The finished picture with its settled texts at the key frames |
| `sound/music.wav`, `sound/effects.wav` | 47 s each, 48 kHz stereo |
| `sound/<language>/<line>.wav` | One file per spoken line, mono, 48 kHz (`zh-TW/nibfin.wav` 24 kHz) |
| `sound/mix-<language>.mp3` | A reference mix, not for the film |

## `timeline.json`

All frames count from the start of the film. `from` is the first frame, `to` the first frame after.

- `shots`: id, frames and clip of each shot, in order.
- `styles`: plate and text color per style.
- `texts`: words in both languages (`\n` is a line break), style, first and last frame, `center` of the plate in pixels, font size in pixels per language, and rotation in degrees. `path` gives the center of a moving text as `[frame, x, y]`; go in a straight line between two points.
- `lines`: every spoken line with its start frame, its length in seconds per language, who speaks, the text that shows the same words, and `music`: the factor on the music's level while the line is spoken.
- `mix`: levels of the reference mix, as factors on the files. The music goes down and up again over `rampSeconds` around each line. Under narration the effects go down to 0.6 of their level.
- `keyFrames`: the frames to render as stills.

The reference pictures use Space Grotesk and Noto Sans TC at weight 800, a line height of 1.16, a padding of 0.16em 0.42em 0.2em and a corner radius of 0.32em.

The clay picture was modelled and rendered with scripts in Blender. The music is our own recording of public-domain works (Beethoven's Symphonies No. 5 and No. 9, Grieg's "In the Hall of the Mountain King") with the FluidR3 GM sound font. The English voices come from Kokoro-82M, the Chinese ones from BreezyVoice, with effects for the characters.
