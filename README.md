[![Nibfin intro video](https://taco3064.github.io/nibfin-intro-video/poster.png)](https://taco3064.github.io/nibfin-intro-video/)

# nibfin-intro-video

A 75-second introduction to [Nibfin](https://taco3064.github.io/gh-nibfin/), made as code with [Remotion](https://www.remotion.dev/) and developed by Nibfin itself.

**[Watch the film](https://taco3064.github.io/nibfin-intro-video/)** (1080p, with narration and music)

## How this film was made

Nobody edited this film on a timeline. It went through the same loop Nibfin runs for software:

| Step | In this repo |
| --- | --- |
| Proposal | The film's spec: the script and storyboard, timing and pacing rules, brand, sound levels |
| Issues | One Issue per scene, plus the project setup, narration and music. `Blocked by` decides the order |
| Build | Nibfin's station wrote the code for each Issue and opened the pull request |
| Verify | After each merge, verify renders the whole film, checks length and loudness, and publishes it to GitHub Pages |

The first version's ten Issues ([#2](../../issues/2) to [#11](../../issues/11)) were opened together and were all delivered in about three hours.

Because the film is code, changing it works like changing software. Edit a rule or a narration line, and the affected scenes, voice clips and the finished film are rebuilt and checked again.

## What is inside

| Part | Made with |
| --- | --- |
| Scenes and animation | Remotion (React and TypeScript), seven scenes, 1920×1080 at 30 fps |
| Narration | [Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) through kokoro-js, run on the CPU, with on-screen captions |
| Music and logo sounds | Synthesized by a script, ducked under the narration |
| Loudness | The finished film is set to -14 LUFS |

A Traditional Chinese version is in progress. English is its only source: when an English line changes, the Chinese translation and voice follow.

## Scripts

Run `npm ci` first. Node 22.18 or newer is required.

| Script | Does |
| --- | --- |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the types |
| `npm test` | Checks the film's length, timing and sound levels |
| `npm run render` | Renders the film to `out/intro.mp4` and sets its final loudness |
| `npm run stills` | Renders the start, middle and end of each scene to `out/stills/` |
| `npm run voice` | Generates the narration clips and their lengths in `public/voice/` |
| `npm run music` | Synthesizes the music bed and the two logo sounds in `public/music/` |

The narration clips are committed, and rendering only plays them. Run `npm run voice` again after changing a narration sentence in `src/storyboard.ts`, then commit the result. It runs the Kokoro-82M model on the CPU and downloads it first (about 326 MB) when it is not cached in `node_modules/`.

The music files are committed as well. Run `npm run music` again after changing the film's length or `scripts/music.mjs`, then commit the result. The volumes of the narration, the music and the logo sounds are in `src/mix.ts`.

`npm run render` has two steps: `render:mix` renders the film to `out/mix.mp4`, and `render:loudness` writes `out/intro.mp4` at -14 LUFS. Studio previews and `out/mix.mp4` alone are therefore quieter than the finished film. Renderer options go to `render:mix`, not to `render`. For example, if the browser crashes during a render, lower the concurrency:

```sh
npm run render:mix -- --concurrency=2 && npm run render:loudness
```

`npx remotion studio` opens a live preview.
