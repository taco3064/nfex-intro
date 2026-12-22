[![Nibfin intro video](https://taco3064.github.io/nfex-intro/poster.png)](https://taco3064.github.io/nfex-intro/)

# nfex-intro

> **Nibfin experiments.** This repository is one of a series that tests how far [Nibfin](https://taco3064.github.io/gh-nibfin/) can go beyond everyday feature work. Each one starts from a Proposal with numbered rules. Nibfin splits it into Issues, its station writes and checks the work, and a workflow verifies and publishes the result after every merge.
>
> | Experiment | What Nibfin makes | Status |
> | --- | --- | --- |
> | [nfex-intro](https://github.com/taco3064/nfex-intro) | A narrated introduction film, as code | Done · [watch it](https://taco3064.github.io/nfex-intro/) |
> | [nfex-3d](https://github.com/taco3064/nfex-3d) | A rigged 3D character, as code | In progress |
> | [nfex-tetris](https://github.com/taco3064/nfex-tetris) | An old React 15 game, upgraded to React 19 | Upgrade done · [play it](https://taco3064.github.io/nfex-tetris/?lan=en) |
> | [spring-boot-realworld-example-app](https://github.com/taco3064/spring-boot-realworld-example-app) | A Spring Boot 2.6 backend, upgraded to Spring Boot 4 | In progress |
>
> **Try Nibfin:** [Quick start](https://taco3064.github.io/gh-nibfin/quick-start/) · [How it works](https://taco3064.github.io/gh-nibfin/how-it-works/) · [Beyond software](https://taco3064.github.io/gh-nibfin/extended-uses/) · [Live results](https://taco3064.github.io/gh-nibfin/live/) · [GitHub Marketplace](https://github.com/marketplace/nibfin) · [Claude plugin](https://claude.ai/customize/plugins/id/9d673008-814c-47be-8563-b7cfa7d05827%40anthropic-plugin-directory?via=directory)

A 75-second introduction to [Nibfin](https://taco3064.github.io/gh-nibfin/), made as code with [Remotion](https://www.remotion.dev/) and developed by Nibfin itself.

**[Watch the film](https://taco3064.github.io/nfex-intro/)** (with narration and music) · Landscape: [English](https://taco3064.github.io/nfex-intro/?lang=en&format=landscape) · [中文](https://taco3064.github.io/nfex-intro/?lang=zh-TW&format=landscape) · Vertical: [English](https://taco3064.github.io/nfex-intro/?lang=en&format=vertical) · [中文](https://taco3064.github.io/nfex-intro/?lang=zh-TW&format=vertical)

Download the MP4s: [English landscape](https://taco3064.github.io/nfex-intro/intro.mp4) · [English vertical](https://taco3064.github.io/nfex-intro/intro-vertical.mp4) · [中文 橫式](https://taco3064.github.io/nfex-intro/intro-zh-TW.mp4) · [中文 直式](https://taco3064.github.io/nfex-intro/intro-zh-TW-vertical.mp4)

## How Nibfin built this

Nobody edited this film on a timeline. It went through the same loop [Nibfin](https://taco3064.github.io/gh-nibfin/) runs for software, so the film can be maintained like software: changed by a rule, rebuilt and checked again.

| Step | In this repo |
| --- | --- |
| Proposal | The film's spec, with numbered rules: the script and storyboard, timing and pacing, brand, voices and sound levels |
| Issues | One Issue per scene, plus the project setup, narration and music. Every Issue names the rules it carries out, and `Blocked by` decides the order |
| Build | Nibfin's station wrote the code for each Issue, checked the result against the rules and merged it |
| Verify | After each merge, the `deploy` workflow renders all four films, checks format and loudness, and only then publishes them to GitHub Pages |

## What this experiment shows

- **A film can be built from a spec.** Nobody touched a timeline. The first English version, with seven scenes, narration and music, came out of one Proposal in about three hours, with the scenes built side by side.
- **A rule change reaches the finished film.** When a narration line claimed more than Nibfin does, the rule was tightened in the Proposal; the affected lines and voice clips were rewritten and the film was rendered and checked again on its own.
- **New versions are new rounds, not a remake.** A Traditional Chinese version and vertical films for Shorts were each added later as a round of their own, reusing the same scenes, copy and sound.
- **Every merge is verified.** The film that reaches Pages has passed the format and loudness checks; nothing is published by hand.

## Use it as a reference

| To see | Look at |
| --- | --- |
| How the Nibfin station is set up for a video project | [`.nibfin/settings.json`](.nibfin/settings.json), the image in [`.nibfin/Containerfile`](.nibfin/Containerfile) and the extended skills in [`.nibfin/skills/`](.nibfin/skills/) |
| How a finished film is checked and published after each merge | [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) |
| How the script, timing and both languages are kept in one place | [`src/storyboard.ts`](src/storyboard.ts) |
| How scenes are laid out for landscape and vertical | [`src/scenes/`](src/scenes/) |

English is the only source of the copy. Each Chinese line records which English line it translates, and the tests fail when an English line changes and its translation or voice clip does not. The Chinese version is a technical demonstration: its voice is a free model running on a CPU, and it shows.

## Ideas we haven't tried

**Not verified. These are ideas to share, not features.** Nobody has built or tested them in this repo.

- **3D characters that act.** Use a rigged 3D character, posed and animated in code, as a cast member in the film. One model keeps the character the same in every shot. The character itself is being built in [nfex-3d](https://github.com/taco3064/nfex-3d); putting it in a film is still untried.
- **Retro sprites from 3D.** Render that model from fixed angles into sprite sheets with a fixed palette, like early video games did, for a pixel-art version of the same scenes.
- **A cast of voices.** Give each character its own voice in the Proposal and let the narration Issue generate a dialogue instead of one narrator.
- **Generated footage as an input.** Generate shots with an image or video model in a conversation, commit them as fixed assets, and let the Issues only assemble and check them.

## What is inside

| Part | Made with |
| --- | --- |
| Scenes and animation | Remotion (React and TypeScript), seven scenes, a landscape film at 1920×1080 and a vertical one at 1080×1920, both at 30 fps |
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
| `npm test` | Checks the length, timing and translations of both versions, that each vertical composition is as long as its landscape twin, and the sound levels |
| `npm run render` | Renders four films, English and Chinese in landscape and vertical, to `out/intro.mp4`, `out/intro-zh-TW.mp4`, `out/intro-vertical.mp4` and `out/intro-zh-TW-vertical.mp4`, and sets their final loudness |
| `npm run stills` | Renders the start, middle and end of each scene in both languages and both orientations to `out/stills/`, such as `Scene1-start.png`, `Scene1ZhTW-start.png`, `Scene1Vertical-start.png` and `Scene1ZhTWVertical-start.png` |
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

`npm run render` has two steps for each film:

| Film | Composition | Render | Set the loudness | Result |
| --- | --- | --- | --- | --- |
| English | `Intro` | `render:mix` writes `out/mix.mp4` | `render:loudness` | `out/intro.mp4` |
| Traditional Chinese | `IntroZhTW` | `render:mix:zh-TW` writes `out/mix-zh-TW.mp4` | `render:loudness:zh-TW` | `out/intro-zh-TW.mp4` |
| English, vertical | `IntroVertical` | `render:mix:vertical` writes `out/mix-vertical.mp4` | `render:loudness:vertical` | `out/intro-vertical.mp4` |
| Traditional Chinese, vertical | `IntroZhTWVertical` | `render:mix:zh-TW-vertical` writes `out/mix-zh-TW-vertical.mp4` | `render:loudness:zh-TW-vertical` | `out/intro-zh-TW-vertical.mp4` |

The loudness steps aim at different values per language, because the one-pass filter ends up about 1 LU below its target for the English film and almost on it for the Chinese one. With -13 for English and -14 for Chinese, all films come out close to -14 LUFS. A vertical film has the same sound as the landscape film of its language, so it uses the same target.

Studio previews and the `out/mix` files are not at the final loudness. Renderer options go to the `render:mix` scripts, not to `render`. For example, if the browser crashes during a render, lower the concurrency:

```sh
npm run render:mix -- --concurrency=2 && npm run render:loudness
npm run render:mix:zh-TW -- --concurrency=2 && npm run render:loudness:zh-TW
```

Each scene is also a composition of its own, `Scene1` to `Scene7` in English and `Scene1ZhTW` to `Scene7ZhTW` in Chinese, and `Scene1Vertical` to `Scene7Vertical` and `Scene1ZhTWVertical` to `Scene7ZhTWVertical` in the vertical frame. Every vertical composition is exactly as long as its landscape twin. Until a scene is laid out again for the tall frame, its vertical composition shows the landscape layout scaled down inside the vertical safe area:

```sh
npx remotion render Scene3ZhTW out/scene3-zh-TW.mp4
```

`npx remotion studio` opens a live preview.

## Build your own with Nibfin

Write a Proposal for what you want, and Nibfin plans the Issues, builds each one, verifies the result after every merge and opens a fix when a check fails. It runs on your own Claude subscription, and you can drive it from a chat through the [Nibfin MCP](https://taco3064.github.io/gh-nibfin/mcp/).

[Get started](https://taco3064.github.io/gh-nibfin/quick-start/) · [See what else it builds](https://taco3064.github.io/gh-nibfin/extended-uses/) · [Install from GitHub Marketplace](https://github.com/marketplace/nibfin)
