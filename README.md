[![Nibfin intro video](https://taco3064.github.io/nibfin-intro-video/poster.png)](https://taco3064.github.io/nibfin-intro-video/)

# nibfin-intro-video
Nibfin intro video, built as code with Remotion and developed by Nibfin itself.

## Scripts

Run `npm ci` first. Node 22 or newer is required.

| Script | Does |
| --- | --- |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the types |
| `npm test` | Checks the film's length and timing |
| `npm run render` | Renders the film to `out/intro.mp4` |
| `npm run stills` | Renders the start, middle and end of each scene to `out/stills/` |

`npx remotion studio` opens a live preview.
