# Installation paintings film: finished material

Everything the film `InstallFilm` / `InstallZhTWFilm` needs that a Nibfin job cannot make itself. The film shows how to install Nibfin, as eleven famous paintings remade in clay. It is 216 seconds, 1920×1080, 30 fps, 6,480 frames. Both languages share the clay picture, the music and the effects. The spoken lines start at slightly different times.

| File | What it is |
| --- | --- |
| `clips/NN-<shot>.mp4` | One clay clip per shot, no sound, H.264, 1920×1080, 30 fps, exactly as long as its shot. Ten poses a second, each held for three frames: the stop-motion look is intended |
| `panels/<language>-NN.mp4` | The gold-framed screen of shots 3 to 9, no sound, 852×672, 30 fps, exactly as long as its shot |
| `img/delivered.jpg` | The labels of the demo Issue after it was delivered |
| `timeline.json` | The whole film as data, described below |
| `frames/<language>-f<frame>.jpg` | The finished picture at the key frames |
| `sound/music.wav`, `sound/effects.wav` | 216 s each, 48 kHz |
| `sound/<language>/<line>.wav` | One file per spoken line, mono, 48 kHz |
| `sound/mix-<language>.mp3` | A reference mix, not for the film |

## `timeline.json`

Every `from` and `to` is a frame from the start of the film; `to` is the first frame after. `start` and `seconds` are seconds. A value given per language differs between the two films.

- `shots`: id, frames and clip of each shot, in order, with plain cuts.
- `panel`: where the gold frame sits, and which panel clip plays in which shot. A panel clip starts at the first frame of its shot, so play it in step with the shot and only show it between `from` and `to`. It comes in from `slide` pixels to the right within `slideFrames`, and in shot 7 it leaves again at `to`.
- `steps`: the step title at the top left (`x`, `y`), in shot 2 centered on `center`, with its number or mark in a round badge.
- `hands`: the six labels beside the hands of shot 2. `x` and `y` is the badge in the picture; the label sits 66 pixels to its `side`, without a plate.
- `lines`: every spoken line, its words, speaker and style, its start and length per language, and the factors on the music and the effects while it is spoken. The caption shows the same words from the start of the line until 0.3 seconds after its end.
- `road`: the strip of shot 10 with the real times of the demo Issue, and the picture of its labels.
- `end`: the logo and address of shot 11.
- `styles`: plate color, text color, size and distance from the bottom edge of the captions.
- `mix`: levels of the reference mix, as factors on the files. Music and effects go down and up again over `rampSeconds` around each line.
- `keyFrames`: the frames to render as stills.

The reference pictures use Space Grotesk (digits: DM Sans) and Noto Sans TC at weight 800.

## What is real and what is drawn

- The GitHub pages and the terminal were recorded during a real installation with a demo account and the repository `nibfin-review/expense-notes`. Codes and sign-in addresses are masked, and the station's name is replaced. Two options that only the recording needed were taken out of the commands on screen, so the commands match the documentation. Waiting times are sped up and marked so.
- The chats with Claude are drawn again from real replies and are labelled as an illustration on the picture.
- The times of shot 10 are those of that Issue: 1:48 to `shaped`, 3:28 to the pull request, 4:20 to `delivered`. It was a small task.
- People and talk are fiction. Nibfin did not make the clay picture.

The clay picture was modelled and rendered with scripts in Blender. The music is our own recording of public-domain works with the FluidR3 GM sound font. The English voices come from Kokoro-82M, the Chinese ones from BreezyVoice, with effects for the characters.
