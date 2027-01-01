import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readMp4Tracks } from '../mp4';
import { FPS } from '../storyboard';
import { frames } from '../theme';
import { apprenticeShotTimings } from './timing';

const folder = join(import.meta.dirname, '../../public/apprentice');

describe('the clay clips of the sorcerer\'s apprentice film', () => {
  it('are one for every shot, and no others', () => {
    expect(apprenticeShotTimings).toHaveLength(11);
    expect(readdirSync(join(folder, 'clips')).map(file => `clips/${file}`).sort())
      .toEqual(apprenticeShotTimings.map(({ clip }) => clip).sort());
  });

  it.each(apprenticeShotTimings)('$clip is silent, fills the frame and is exactly as long as its shot', ({ clip, from, to }) => {
    const tracks = readMp4Tracks(readFileSync(join(folder, clip)));
    const { width, height } = frames.landscape;
    expect(tracks.map(({ kind }) => kind)).toEqual(['vide']);
    expect(tracks[0].readVideo()).toEqual({ width, height, frames: to - from, frameRates: [FPS] });
  });
});
