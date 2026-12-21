[![Nibfin intro video](https://taco3064.github.io/nibfin-intro-video/poster.png)](https://taco3064.github.io/nibfin-intro-video/)

# nibfin-intro-video
Nibfin intro video, built as code with Remotion and developed by Nibfin itself.

## Scripts

Run `npm ci` first. Node 22.18 or newer is required.

| Script | Does |
| --- | --- |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the types |
| `npm test` | Checks the film's length and timing |
| `npm run render` | Renders the film to `out/intro.mp4` |
| `npm run stills` | Renders the start, middle and end of each scene to `out/stills/` |
| `npm run voice` | Generates the narration clips and their lengths in `public/voice/` |

The narration clips are committed, and rendering only plays them. Run `npm run voice` again after changing a narration sentence in `src/storyboard.ts`, then commit the result. It runs the Kokoro-82M model on the CPU and downloads it first (about 326 MB) when it is not cached in `node_modules/`.

`npx remotion studio` opens a live preview.
