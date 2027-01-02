[![Nibfin intro video](https://taco3064.github.io/nfex-intro/poster.png)](https://taco3064.github.io/nfex-intro/)

# nfex-intro

> **Nibfin experiments.** This repository is one of a series that tests how far [Nibfin](https://nibfin.com/) can go beyond everyday feature work. Each one starts from a Proposal with numbered rules. Nibfin splits it into Issues, its station writes and checks the work, and after every merge Nibfin starts a workflow that verifies and publishes the result.
>
> | Experiment | What Nibfin makes | Status |
> | --- | --- | --- |
> | [nfex-intro](https://github.com/taco3064/nfex-intro) | A narrated introduction film, as code | Done · [watch it](https://taco3064.github.io/nfex-intro/) |
> | [nfex-tetris](https://github.com/taco3064/nfex-tetris) | An old React 15 game, upgraded to React 19 | Upgrade done · [play it](https://taco3064.github.io/nfex-tetris/?lan=en) |
> | [nfex-spring](https://github.com/taco3064/nfex-spring) | A Spring Boot 2.6 backend, upgraded to Spring Boot 4 | Upgrade done |
> | [nfex-ctfd](https://github.com/taco3064/nfex-ctfd) | A Python platform on Flask 2 and SQLAlchemy 1.4, upgraded to Flask 3 and SQLAlchemy 2 | Upgrade done |
>
> **Try Nibfin:** [Quick start](https://nibfin.com/quick-start/) · [How it works](https://nibfin.com/how-it-works/) · [Beyond software](https://nibfin.com/extended-uses/) · [Live results](https://nibfin.com/live/) · [GitHub Marketplace](https://github.com/marketplace/nibfin) · [Claude plugin](https://claude.ai/customize/plugins/id/9d673008-814c-47be-8563-b7cfa7d05827%40anthropic-plugin-directory?via=directory)

A 75-second introduction to [Nibfin](https://nibfin.com/), made as code with [Remotion](https://www.remotion.dev/) and developed by Nibfin itself.

**[Watch the film](https://taco3064.github.io/nfex-intro/)** (with narration and music) · Landscape: [English](https://taco3064.github.io/nfex-intro/?lang=en&format=landscape) · [中文](https://taco3064.github.io/nfex-intro/?lang=zh-TW&format=landscape) · Vertical: [English](https://taco3064.github.io/nfex-intro/?lang=en&format=vertical) · [中文](https://taco3064.github.io/nfex-intro/?lang=zh-TW&format=vertical) · Menu case Short: [English](https://taco3064.github.io/nfex-intro/?lang=en&format=menu) · [中文](https://taco3064.github.io/nfex-intro/?lang=zh-TW&format=menu)

Download the MP4s: [English landscape](https://taco3064.github.io/nfex-intro/intro.mp4) · [English vertical](https://taco3064.github.io/nfex-intro/intro-vertical.mp4) · [中文 橫式](https://taco3064.github.io/nfex-intro/intro-zh-TW.mp4) · [中文 直式](https://taco3064.github.io/nfex-intro/intro-zh-TW-vertical.mp4) · [English menu case Short](https://taco3064.github.io/nfex-intro/menu-short.mp4) · [中文 菜單案例](https://taco3064.github.io/nfex-intro/menu-short-zh-TW.mp4)

## How Nibfin built this

Nobody edited this film on a timeline. It went through the same loop [Nibfin](https://nibfin.com/) runs for software, so the film can be maintained like software: changed by a rule, rebuilt and checked again.

| Step | In this repo |
| --- | --- |
| Proposal | The film's spec, with numbered rules: the script and storyboard, timing and pacing, brand, voices and sound levels |
| Issues | One Issue per scene, plus the project setup, narration and music. Every Issue names the rules it carries out, and `Blocked by` decides the order |
| Build | Nibfin's station wrote the code for each Issue, checked the result against the rules and merged it |
| Verify | After each merge, Nibfin starts the `deploy` workflow: it renders every film of `npm run render`, each in a job of its own, checks the format and loudness of all fourteen films, and only then publishes them to GitHub Pages. |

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

- **A cast of voices.** Give each character its own voice in the Proposal and let the narration Issue generate a dialogue instead of one narrator.
- **Generated footage as an input.** Generate shots with an image or video model in a conversation, commit them as fixed assets, and let the Issues only assemble and check them.

## What is inside

| Part | Made with |
| --- | --- |
| Scenes and animation | Remotion (React and TypeScript), seven scenes, a landscape film at 1920×1080 and a vertical one at 1080×1920, both at 30 fps |
| English narration | [Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) through kokoro-js, run on the CPU, with on-screen captions |
| Traditional Chinese narration | [BreezyVoice](https://huggingface.co/gnehs/BreezyVoice-ONNX), a Taiwanese-accented voice, run on the CPU with onnxruntime-node, with on-screen captions |
| Music and logo sounds | Synthesized by a script; the music is ducked under the narration |
| Clay paintings Short | Its clay picture, voices and music are finished material made outside this repository; Remotion puts the film together |
| Installation film | Its clay picture, screens, voices, music and effects are finished material made outside this repository; Remotion puts the film together |
| Sorcerer's apprentice film | Its clay picture, voices, music and effects are finished material made outside this repository; Remotion puts the film together |
| Loudness | The finished film is set to -14 LUFS |

The film has an English and a Traditional Chinese version with the same scenes. English is the only source of the copy: when an English line changes, the Chinese translation and voice follow.

### The films

`npm run render` makes fourteen films, seven in each language:

| Film | English | Traditional Chinese |
| --- | --- | --- |
| Introduction, landscape | `out/intro.mp4` | `out/intro-zh-TW.mp4` |
| Introduction, vertical | `out/intro-vertical.mp4` | `out/intro-zh-TW-vertical.mp4` |
| Short: one Issue from start to merge | `out/short.mp4` | `out/short-zh-TW.mp4` |
| Menu case Short: a menu picture becomes an ordering page | `out/menu-short.mp4` | `out/menu-short-zh-TW.mp4` |
| Clay paintings Short: security holes are published, the boss rushes, the engineer burns out, and Nibfin takes over the upgrades | `out/upgrade-short.mp4` | `out/upgrade-short-zh-TW.mp4` |
| Installation film: how to install Nibfin, up to the first Issue | `out/install.mp4` | `out/install-zh-TW.mp4` |
| Sorcerer's apprentice film: brooms that run away, and how a spec keeps AI on track | `out/apprentice.mp4` | `out/apprentice-zh-TW.mp4` |

Each menu case Short is about 35 seconds long and has narration and music, but no captions: the texts on screen say what the voice says. It shows a pre-order system that Nibfin built for a restaurant. The shop, the menu and the booking in it are fictional, the chat is recreated, and the English ordering page was translated for the film.

Each clay paintings Short is a 47-second comedy with ten famous paintings remade in clay. Its people, their talk and "day three" are fiction, and the holes in Node.js are only the reason for the upgrade. The clay picture, the voices, the music and the effects are finished material made outside this repository, in `public/upgrade-short/`. Both languages share the ten clips, the score `music.wav` and the effects `effects.wav`; each has its own 14 recorded lines, in `en/` and `zh-TW/`. The words are drawn over the clips by code. All ten shots show their words.

The music is our own recording of the opening of Beethoven's Fifth, Grieg's "In the Hall of the Mountain King" and Beethoven's "Ode to Joy", all in the public domain, played with the FluidR3 sound font. The English voices come from Kokoro-82M and the Chinese ones from BreezyVoice, with effects added for the characters. `npm run voice` and `npm run music` do not make these files.

Each installation film is a guide to installing Nibfin, 216 seconds long and 1920×1080. Eleven famous paintings remade in clay tell it, and a gold-framed screen shows the steps in shots 3 to 9. Its people and their talk are fiction. The GitHub pages and the terminal on the screen were recorded during a real installation; waiting times are sped up and marked. The chats with Claude are drawn again from real replies and labelled as an illustration. The clay picture, the screens, the voices, the music and the effects are finished material made outside this repository, in `public/install/`. Both languages share the eleven clips in `clips/`, the music `music.wav` and the effects `effects.wav`; each has its own seven screens in `panels/` and its own 33 recorded lines, in `en/` and `zh-TW/`. The words are drawn over the picture by code: the step titles, the labels, the captions, the strip with the real times of the demo Issue, and the end card.

The music is our own recording of works in the public domain, played with the FluidR3 GM sound font. The English voices come from Kokoro-82M and the Chinese ones from BreezyVoice, with effects added for the characters. `npm run voice` and `npm run music` do not make these files.

Each sorcerer's apprentice film is a story about keeping AI on a spec, 110 seconds long and 1920×1080. It retells the old tale in clay: an apprentice has brooms do the work, they multiply, say they are done when they are not and add things nobody asked for, until Nibfin keeps them on the spec. The apprentice does not have to know how to write one: the apprentice only talks, the words become the lines of the spec, and Nibfin's fish asks about two that conflict. Its people, its brooms and their talk are fiction. The clay picture, the voices, the music and the effects are finished material made outside this repository, in `public/apprentice/`. Both languages share the twelve clips in `clips/`, the music `music.wav` and the effects `effects.wav`; each has its own 28 recorded lines, in `en/` and `zh-TW/`.

The music is our own arrangement and recording of "The Sorcerer's Apprentice" by Paul Dukas (1897, in the public domain), played with the FluidR3 GM sound font. The English voices come from Kokoro-82M and the Chinese ones from BreezyVoice, with effects added for the characters. `npm run voice` and `npm run music` do not make these files.

## Scripts

Run `npm ci` first. Node 22.18 or newer is required.

| Script | Does |
| --- | --- |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the types |
| `npm test` | Checks the length, timing and translations of both versions, that each vertical composition is as long as its landscape twin, the length and translations of the Shorts, that each menu case Short is 30 to 40 seconds long and each of its parts is long enough for its sentence, that each clay paintings Short is 47 seconds long, each of its clips is exactly as long as its shot, and its texts and spoken lines fit their shots, that each installation film is 216 seconds long, each of its clips and screens is exactly as long as its shot, its texts are translated, are readable on their background, keep 28 pixels from the edges and never cover the gold-framed screen with a caption, each caption shows the words of its spoken line at the right time, and everything in the film fits its shot, that each sorcerer's apprentice film is 110 seconds long, each of its clips is exactly as long as its shot, its texts are translated, are readable on their background, keep 28 pixels from the edges and never have a caption over a title, the counter or the end card, the words on the scroll stay on its paper, each caption shows the words of its spoken line at the right time, and its texts and spoken lines fit their shots, that every music bed fits its film, that each clay paintings Short, each installation film and each sorcerer's apprentice film has exactly one recording of the right length for each of its lines, and the sound levels of all films that have sound |
| `npm run render` | Renders fourteen films, listed under [The films](#the-films), to `out/` and sets their final loudness |
| `npm run stills` | Renders the start, middle and end of each scene in both languages and both orientations to `out/stills/`, such as `Scene1-start.png`, `Scene1ZhTW-start.png`, `Scene1Vertical-start.png` and `Scene1ZhTWVertical-start.png`. For each menu case Short it renders the first frame, and the middle and end of each of its eight parts, such as `MenuShort-start.png` and `MenuZhTWShort-4-dishes-end.png`. For each clay paintings Short it renders 28 key frames from its ten shots, such as `UpgradeShort-1-wave-f0000.png`. For each installation film it renders 47 key frames from its eleven shots, such as `InstallFilm-3-pearl-f0900.png`. For each sorcerer's apprentice film it renders 42 key frames from its twelve shots, such as `ApprenticeFilm-3-many-f0560.png`. The Shorts about one Issue get four frames each |
| `npm run voice` | Generates the narration clips that are missing or out of date, in both languages, with their lengths, in `public/voice/<language>/`. Naming a language, and then sentences of it, generates those sentences again: `npm run voice -- en scene1-1` |
| `npm run music` | Synthesizes the music beds and the two logo sounds in `public/music/`: per language one for the introduction, such as `bed-en.wav`, one for its Short, such as `bed-short-en.wav`, and one for the menu case Short, such as `bed-menu-short-en.wav` |

`src/storyboard.ts` holds each scene's length per language, the length of the Shorts (for the menu case Short, the length of each part per language; for the clay paintings Short, the length of each shot, the same in both), the length of each shot of the installation film and of the sorcerer's apprentice film, and every narration sentence and on-screen text in English with its Traditional Chinese translation. Names that are the same in both versions, such as `Proposal`, `pending` and the website address, are in the scene components. The clay paintings Short has all its words in the storyboard, such names included, and the times and places of its texts and spoken lines in `src/upgrade-short/timing.ts`. The installation film works the same way: all its words are in the storyboard, and the times, places and sizes of everything in it are in `src/install/timing.ts`. Its spoken lines start at different times in the two languages. The sorcerer's apprentice film also has all its words in the storyboard, and everything else in `src/apprentice/timing.ts`, except the corners of the scroll that its words lie on, which are in `src/apprentice/scroll-corners.ts`, its colors, which are in `src/apprentice/palette.ts`, and the paddings and gaps of its plates and of the words on the scroll, which are in `src/apprentice/text-layout.ts`. Its spoken lines start at the same time in both languages. Each translation has a `sourceFingerprint` of the English text it was made from. After changing an English text, update its translation and that value; `npm test` fails until you do, and prints the new value.

The narration clips are committed, and rendering only plays them. After changing a sentence, run the command for its language and commit the result:

```sh
npm run voice -- en
npm run voice -- zh-TW
```

`npm run voice` without a language does both. The command generates only the clips that are missing or do not match their sentence, and leaves all others as they are. `npm test` fails while a clip does not match its sentence.

To generate a clip again although its sentence is the same, name the sentence after the language. You can name several:

```sh
npm run voice -- en menu-case menu-end
```

After a change that affects every clip, such as the voice or the speed, delete the WAV files of that language first and then run the command.

| Language | Folder | Model | License | Download |
| --- | --- | --- | --- | --- |
| English | `public/voice/en/` | Kokoro-82M, voice `af_heart` | Apache-2.0 | About 326 MB |
| Traditional Chinese | `public/voice/zh-TW/` | BreezyVoice ONNX, synthetic voice `female_zh` | Apache-2.0 | About 500 MB |

Both models run on the CPU. They are downloaded on first use and cached in `node_modules/`. Generating a whole language takes a few minutes in English, and about 15 to 60 minutes and 2 GB of memory in Chinese. If the Chinese voice misreads a sentence, change that sentence's seed in `scripts/voice/breezyvoice.mjs` and generate that sentence by name, for example `npm run voice -- zh-TW scene5-2`. A changed respelling in the same file affects every sentence with that word, so name each of them.

The music files are committed as well. Each music bed is exactly as long as its film. The landscape and vertical introductions of a language share one; its Short and its menu case Short each have their own. Run `npm run music` again after changing the length of any of these films or `scripts/music.mjs`, then commit the result. `npm test` fails while a bed does not match its film's length. The volumes of the narration, the music and the logo sounds are in `src/mix.ts`; those of the clay paintings Short's voices, music and effects are in `src/upgrade-short/mix.ts`, those of the installation film's in `src/install/mix.ts`, and those of the sorcerer's apprentice film's in `src/apprentice/mix.ts`.

`npm run render` has two steps for each film:

| Film | Composition | Render | Set the loudness | Result |
| --- | --- | --- | --- | --- |
| English | `Intro` | `render:mix` writes `out/mix.mp4` | `render:loudness` | `out/intro.mp4` |
| Traditional Chinese | `IntroZhTW` | `render:mix:zh-TW` writes `out/mix-zh-TW.mp4` | `render:loudness:zh-TW` | `out/intro-zh-TW.mp4` |
| English, vertical | `IntroVertical` | `render:mix:vertical` writes `out/mix-vertical.mp4` | `render:loudness:vertical` | `out/intro-vertical.mp4` |
| Traditional Chinese, vertical | `IntroZhTWVertical` | `render:mix:zh-TW-vertical` writes `out/mix-zh-TW-vertical.mp4` | `render:loudness:zh-TW-vertical` | `out/intro-zh-TW-vertical.mp4` |
| English Short | `IntroShort` | `render:mix:short` writes `out/mix-short.mp4` | `render:loudness:short` | `out/short.mp4` |
| Traditional Chinese Short | `IntroZhTWShort` | `render:mix:zh-TW-short` writes `out/mix-zh-TW-short.mp4` | `render:loudness:zh-TW-short` | `out/short-zh-TW.mp4` |
| English menu case Short | `MenuShort` | `render:mix:menu-short` writes `out/mix-menu-short.mp4` | `render:loudness:menu-short` | `out/menu-short.mp4` |
| Traditional Chinese menu case Short | `MenuZhTWShort` | `render:mix:zh-TW-menu-short` writes `out/mix-zh-TW-menu-short.mp4` | `render:loudness:zh-TW-menu-short` | `out/menu-short-zh-TW.mp4` |
| English clay paintings Short | `UpgradeShort` | `render:mix:upgrade-short` writes `out/mix-upgrade-short.mp4` | `render:loudness:upgrade-short` | `out/upgrade-short.mp4` |
| Traditional Chinese clay paintings Short | `UpgradeZhTWShort` | `render:mix:zh-TW-upgrade-short` writes `out/mix-zh-TW-upgrade-short.mp4` | `render:loudness:zh-TW-upgrade-short` | `out/upgrade-short-zh-TW.mp4` |
| English installation film | `InstallFilm` | `render:mix:install` writes `out/mix-install.mp4` | `render:loudness:install` | `out/install.mp4` |
| Traditional Chinese installation film | `InstallZhTWFilm` | `render:mix:zh-TW-install` writes `out/mix-zh-TW-install.mp4` | `render:loudness:zh-TW-install` | `out/install-zh-TW.mp4` |
| English sorcerer's apprentice film | `ApprenticeFilm` | `render:mix:apprentice` writes `out/mix-apprentice.mp4` | `render:loudness:apprentice` | `out/apprentice.mp4` |
| Traditional Chinese sorcerer's apprentice film | `ApprenticeZhTWFilm` | `render:mix:zh-TW-apprentice` writes `out/mix-zh-TW-apprentice.mp4` | `render:loudness:zh-TW-apprentice` | `out/apprentice-zh-TW.mp4` |

The loudness steps aim at different values, because the one-pass filter ends up at a different distance from its target for each film. For the introduction that is about 1 LU below it in English and almost on it in Chinese. With -13 for the English introduction, -14 for the Chinese one, -14 and -15 for the English and Chinese Shorts, -13 and -14 for the English and Chinese menu case Shorts, -13 for both clay paintings Shorts, -13.5 for both installation films, and -12.5 and -13 for the English and Chinese sorcerer's apprentice films, all these films come out close to -14 LUFS. A vertical film has the same sound as the landscape film of its language, so it uses the same target.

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

Write a Proposal for what you want, and Nibfin plans the Issues, builds each one, verifies the result after every merge and opens a fix when a check fails. It runs on your own Claude subscription, and you can drive it from a chat through the [Nibfin MCP](https://nibfin.com/mcp/).

[Get started](https://nibfin.com/quick-start/) · [See what else it builds](https://nibfin.com/extended-uses/) · [Install from GitHub Marketplace](https://github.com/marketplace/nibfin)
