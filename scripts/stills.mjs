// Renders the first, middle and last frame of every scene, in both languages and both orientations,
// to out/stills/. The files are named after the compositions, such as Scene1-start.png,
// Scene1ZhTW-start.png, Scene1Vertical-start.png and Scene1ZhTWVertical-start.png. For each
// language's short it also renders the first frame, the frame one second in, the middle and the
// last frame, such as IntroShort-start.png, IntroShort-1s.png, IntroShort-middle.png and
// IntroShort-end.png.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCompositions, openBrowser, renderStill } from '@remotion/renderer';

const root = fileURLToPath(new URL('..', import.meta.url));
const bundle = join(root, 'out', 'bundle');

// The CLI bundles because it applies remotion.config.ts; the bundler API would not.
execFileSync('npx', ['remotion', 'bundle', '--out-dir', bundle], { cwd: root, stdio: 'inherit' });

const browser = await openBrowser('chrome');
try {
  const compositions = await getCompositions(bundle, { puppeteerInstance: browser });
  const scenes = compositions.filter(({ id }) => id.startsWith('Scene'));
  if (scenes.length === 0) {
    throw new Error('The bundle has no Scene compositions.');
  }
  const shorts = compositions.filter(({ id }) => id.endsWith('Short'));
  if (shorts.length === 0) {
    throw new Error('The bundle has no Short compositions.');
  }

  const stills = [
    ...scenes.map((composition) => {
      const last = composition.durationInFrames - 1;
      return { composition, frames: { start: 0, middle: Math.floor(last / 2), end: last } };
    }),
    ...shorts.map((composition) => {
      const last = composition.durationInFrames - 1;
      return { composition, frames: { 'start': 0, '1s': composition.fps, 'middle': Math.floor(last / 2), 'end': last } };
    }),
  ];

  for (const { composition, frames } of stills) {
    await Promise.all(Object.entries(frames).map(async ([position, frame]) => {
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
finally {
  await browser.close({ silent: false });
}
