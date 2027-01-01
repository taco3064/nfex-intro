// Renders the first, middle and last frame of every scene, in both languages and both orientations,
// to out/stills/. The files are named after the compositions, such as Scene1-start.png,
// Scene1ZhTW-start.png, Scene1Vertical-start.png and Scene1ZhTWVertical-start.png. The vertical
// scene 1, which opens on the short's result frame, also gets the frame one second in, such as
// Scene1Vertical-1s.png and Scene1ZhTWVertical-1s.png. For each
// language's short it also renders the first frame, the frame one second in, the middle and the
// last frame, such as IntroShort-start.png, IntroShort-1s.png, IntroShort-middle.png and
// IntroShort-end.png. For each language's menu case Short it renders the first frame, and the middle
// and last frame of each of its eight parts at that language's own times, such as
// MenuShort-start.png, MenuShort-1-hook-middle.png and MenuZhTWShort-4-dishes-end.png. For each
// language's clay paintings Short it renders the frames that show its main moments, named after the
// shot and the frame of the film, such as UpgradeShort-1-wave-f0000.png and
// UpgradeZhTWShort-10-mona-lisa-f1409.png. It does the same for each language's installation film,
// such as InstallFilm-3-pearl-f0900.png and InstallZhTWFilm-11-park-f6479.png, and for each
// language's sorcerer's apprentice film, such as ApprenticeFilm-3-many-f0560.png and
// ApprenticeZhTWFilm-11-end-f2789.png.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCompositions, openBrowser, renderStill } from '@remotion/renderer';
import { apprenticeKeyFrames, apprenticeShotTimings, getApprenticeShotAt } from '../src/apprentice/timing.ts';
import { getInstallShotAt, installKeyFrames, installShotTimings } from '../src/install/timing.ts';
import { getMenuPartTimings } from '../src/menu-short/timing.ts';
import { getUpgradeShotAt, upgradeKeyFrames, upgradeShotTimings } from '../src/upgrade-short/timing.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const bundle = join(root, 'out', 'bundle');

/** How many stills render at the same time. Each opens its own page, and the menu case Short's pages hold video. */
const GROUP_SIZE = 4;

// The CLI bundles because it applies remotion.config.ts; the bundler API would not.
execFileSync('npx', ['remotion', 'bundle', '--out-dir', bundle], { cwd: root, stdio: 'inherit' });

const browser = await openBrowser('chrome');
try {
  const compositions = await getCompositions(bundle, { puppeteerInstance: browser });
  const scenes = compositions.filter(({ id }) => id.startsWith('Scene'));
  if (scenes.length === 0) {
    throw new Error('The bundle has no Scene compositions.');
  }
  const shorts = compositions.filter(({ id }) => /^Intro.*Short$/.test(id));
  if (shorts.length === 0) {
    throw new Error('The bundle has no Intro Short compositions.');
  }
  const menuShorts = compositions.filter(({ id }) => /^Menu.*Short$/.test(id));
  if (menuShorts.length === 0) {
    throw new Error('The bundle has no Menu Short compositions.');
  }
  const upgradeShorts = compositions.filter(({ id }) => /^Upgrade.*Short$/.test(id));
  if (upgradeShorts.length === 0) {
    throw new Error('The bundle has no Upgrade Short compositions.');
  }
  const installFilms = compositions.filter(({ id }) => /^Install.*Film$/.test(id));
  if (installFilms.length === 0) {
    throw new Error('The bundle has no Install Film compositions.');
  }
  const apprenticeFilms = compositions.filter(({ id }) => /^Apprentice.*Film$/.test(id));
  if (apprenticeFilms.length === 0) {
    throw new Error('The bundle has no Apprentice Film compositions.');
  }

  // The vertical scene 1 compositions in both languages, which open on the short's result frame.
  const coldOpens = new Set(['Scene1Vertical', 'Scene1ZhTWVertical']);

  const stills = [
    ...scenes.map((composition) => {
      const last = composition.durationInFrames - 1;
      const frames = coldOpens.has(composition.id)
        ? { 'start': 0, '1s': composition.fps, 'middle': Math.floor(last / 2), 'end': last }
        : { start: 0, middle: Math.floor(last / 2), end: last };
      return { composition, frames };
    }),
    ...shorts.map((composition) => {
      const last = composition.durationInFrames - 1;
      return { composition, frames: { 'start': 0, '1s': composition.fps, 'middle': Math.floor(last / 2), 'end': last } };
    }),
    ...menuShorts.map(composition => ({
      composition,
      frames: Object.fromEntries([
        ['start', 0],
        ...getMenuPartTimings(composition.props.language).flatMap(({ id, from, to }, index) => [
          [`${index + 1}-${id}-middle`, Math.floor((from + to - 1) / 2)],
          [`${index + 1}-${id}-end`, to - 1],
        ]),
      ]),
    })),
    ...upgradeShorts.map(composition => ({
      composition,
      frames: Object.fromEntries(upgradeKeyFrames.map((frame) => {
        const shot = getUpgradeShotAt(frame);
        return [`${upgradeShotTimings.indexOf(shot) + 1}-${shot.id}-f${String(frame).padStart(4, '0')}`, frame];
      })),
    })),
    ...installFilms.map(composition => ({
      composition,
      frames: Object.fromEntries(installKeyFrames.map((frame) => {
        const shot = getInstallShotAt(frame);
        return [`${installShotTimings.indexOf(shot) + 1}-${shot.id}-f${String(frame).padStart(4, '0')}`, frame];
      })),
    })),
    ...apprenticeFilms.map(composition => ({
      composition,
      frames: Object.fromEntries(apprenticeKeyFrames.map((frame) => {
        const shot = getApprenticeShotAt(frame);
        return [`${apprenticeShotTimings.indexOf(shot) + 1}-${shot.id}-f${String(frame).padStart(4, '0')}`, frame];
      })),
    })),
  ];

  for (const { composition, frames } of stills) {
    const entries = Object.entries(frames);
    for (let index = 0; index < entries.length; index += GROUP_SIZE) {
      await Promise.all(entries.slice(index, index + GROUP_SIZE).map(async ([position, frame]) => {
        const name = `${composition.id}-${position}.png`;
        await renderStill({
          composition,
          frame,
          output: join(root, 'out', 'stills', name),
          puppeteerInstance: browser,
          serveUrl: bundle,
        });
        console.log(`out/stills/${name} (frame ${frame})`);
      }));
    }
  }
}
finally {
  await browser.close({ silent: false });
}
