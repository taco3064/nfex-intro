[![Nibfin intro video](https://taco3064.github.io/nibfin-intro-video/poster.png)](https://taco3064.github.io/nibfin-intro-video/)

# nibfin-intro-video

A 75-second introduction to [Nibfin](https://taco3064.github.io/gh-nibfin/), made as code with [Remotion](https://www.remotion.dev/) and developed by Nibfin itself.

**[Watch the film](https://taco3064.github.io/nibfin-intro-video/)** (1080p, with narration and music) · [English](https://taco3064.github.io/nibfin-intro-video/?lang=en) · [中文](https://taco3064.github.io/nibfin-intro-video/?lang=zh-TW)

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
| English narration | [Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) through kokoro-js, run on the CPU, with on-screen captions |
| Traditional Chinese narration | [BreezyVoice](https://huggingface.co/gnehs/BreezyVoice-ONNX), a Taiwanese-accented voice, run on the CPU with onnxruntime-node, with on-screen captions |
| Music and logo sounds | Synthesized by a script, ducked under the narration |
| Loudness | The finished film is set to -14 LUFS |

The film has an English and a Traditional Chinese version with the same scenes. English is the only source of the copy: when an English line changes, the Chinese translation and voice follow.

## Scripts

Run `npm ci` first. Node 22.18 or newer is required.

| Script | Does |
| --- | --- |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the types |
| `npm test` | Checks the length, timing and translations of both versions, and the sound levels |
| `npm run render` | Renders the English film to `out/intro.mp4`, then the Chinese one to `out/intro-zh-TW.mp4`, and sets their final loudness |
| `npm run stills` | Renders the start, middle and end of each scene in both languages to `out/stills/`, such as `Scene1-start.png` and `Scene1ZhTW-start.png` |
| `npm run voice` | Generates the narration clips of both languages, with their lengths, in `public/voice/<language>/` |
| `npm run music` | Synthesizes one music bed per language, `bed-en.wav` and `bed-zh-TW.wav`, and the two logo sounds in `public/music/` |

`src/storyboard.ts` holds each scene's length per language, and every narration sentence and on-screen text in English with its Traditional Chinese translation. Names that are the same in both versions, such as `Proposal`, `pending` and the website address, are in the scene components. Each translation has a `sourceFingerprint` of the English text it was made from. After changing an English text, update its translation and that value; `npm test` fails until you do, and prints the new value.

The narration clips are committed, and rendering only plays them. After changing a sentence, generate the clips of its language again and commit the result:

```sh
npm run voice -- en
npm run voice -- zh-TW
```

`npm run voice` without a language does both. `npm test` fails while a clip does not match its sentence.

| Language | Folder | Model | License | Download |
| --- | --- | --- | --- | --- |
| English | `public/voice/en/` | Kokoro-82M, voice `af_heart` | Apache-2.0 | About 326 MB |
| Traditional Chinese | `public/voice/zh-TW/` | BreezyVoice ONNX, synthetic voice `female_zh` | Apache-2.0 | About 500 MB |

Both models run on the CPU. They are downloaded on first use and cached in `node_modules/`. English takes a few minutes. Chinese takes about 15 to 60 minutes and 2 GB of memory. If the Chinese voice misreads a sentence, change that sentence's seed in `scripts/voice/breezyvoice.mjs` and generate the language again.

The music files are committed as well. Each film has its own music bed, exactly as long as the film. Run `npm run music` again after changing the length of either film or `scripts/music.mjs`, then commit the result. `npm test` fails while a bed does not match its film's length. The volumes of the narration, the music and the logo sounds are in `src/mix.ts`.

`npm run render` has two steps for each language:

| Language | Composition | Render | Set the loudness | Result |
| --- | --- | --- | --- | --- |
| English | `Intro` | `render:mix` writes `out/mix.mp4` | `render:loudness` | `out/intro.mp4` |
| Traditional Chinese | `IntroZhTW` | `render:mix:zh-TW` writes `out/mix-zh-TW.mp4` | `render:loudness:zh-TW` | `out/intro-zh-TW.mp4` |

The two loudness steps aim at different values, because the one-pass filter ends up about 1 LU below its target for the English film and almost on it for the Chinese one. With -13 for English and -14 for Chinese, both films come out close to -14 LUFS.

Studio previews and the `out/mix` files are not at the final loudness. Renderer options go to the `render:mix` scripts, not to `render`. For example, if the browser crashes during a render, lower the concurrency:

```sh
npm run render:mix -- --concurrency=2 && npm run render:loudness
npm run render:mix:zh-TW -- --concurrency=2 && npm run render:loudness:zh-TW
```

Each scene is also a composition of its own, `Scene1` to `Scene7` in English and `Scene1ZhTW` to `Scene7ZhTW` in Chinese:

```sh
npx remotion render Scene3ZhTW out/scene3-zh-TW.mp4
```

`npx remotion studio` opens a live preview.
