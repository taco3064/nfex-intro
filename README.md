[![Nibfin intro video](https://taco3064.github.io/nibfin-intro-video/poster.png)](https://taco3064.github.io/nibfin-intro-video/)

# nibfin-intro-video
Nibfin intro video, built as code with Remotion and developed by Nibfin itself.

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
