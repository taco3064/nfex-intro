import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readMp4Tracks } from '../mp4';
import { FPS, LANGUAGES } from '../storyboard';
import { frames } from '../theme';
import { installPanel, installPanelTimings, installRoad, installShotTimings } from './timing';

const folder = join(import.meta.dirname, '../../public/install');
const panels = installPanelTimings.flatMap(({ shot, clip }) => LANGUAGES.map(language => ({ shot, clip: clip[language] })));

const expectSilentVideo = (clip: string, size: { readonly width: number; readonly height: number }, length: number) => {
  const tracks = readMp4Tracks(readFileSync(join(folder, clip)));
  expect(tracks.map(({ kind }) => kind)).toEqual(['vide']);
  expect(tracks[0].readVideo()).toEqual({ width: size.width, height: size.height, frames: length, frameRates: [FPS] });
};

const listFiles = (name: string) => readdirSync(join(folder, name)).map(file => `${name}/${file}`).sort();

describe('the finished material of the installation film', () => {
  it('has one clay clip for every shot, and no others', () => {
    expect(listFiles('clips')).toEqual(installShotTimings.map(({ clip }) => clip).sort());
  });

  it('has one screen in each language for shots 3 to 9, and no others', () => {
    expect(installPanelTimings.map(({ shot }) => installShotTimings.findIndex(({ id }) => id === shot) + 1))
      .toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(listFiles('panels')).toEqual(panels.map(({ clip }) => clip).sort());
  });

  it('has the picture of the labels', () => {
    expect(existsSync(join(folder, installRoad.proof.image))).toBe(true);
  });

  it.each(installShotTimings)('$clip is silent, fills the frame and is exactly as long as its shot', ({ clip, from, to }) => {
    expectSilentVideo(clip, frames.landscape, to - from);
  });

  it.each(panels)('$clip is silent, has the size of the panel and is exactly as long as its shot', ({ shot, clip }) => {
    const { from, to } = installShotTimings.find(({ id }) => id === shot)!;
    expectSilentVideo(clip, installPanel, to - from);
  });
});
