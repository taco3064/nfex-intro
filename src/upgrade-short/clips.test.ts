import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readMp4Tracks } from '../mp4';
import { FPS, LANGUAGES } from '../storyboard';
import { frames } from '../theme';
import { upgradeShotTimings } from './timing';

const folder = join(import.meta.dirname, '../../public/upgrade-short');

describe('the clips of the clay paintings Short', () => {
  it('are one for every shot, next to the sound files and nothing else', () => {
    expect(readdirSync(folder).sort())
      .toEqual([...upgradeShotTimings.map(({ clip }) => clip), 'music.wav', 'effects.wav', ...LANGUAGES].sort());
  });

  it.each(upgradeShotTimings)('$clip is silent, fills the frame and is exactly as long as its shot', ({ clip, from, to }) => {
    const tracks = readMp4Tracks(readFileSync(join(folder, clip)));
    expect(tracks.map(({ kind }) => kind)).toEqual(['vide']);
    expect(tracks[0].readVideo()).toEqual({
      width: frames.vertical.width,
      height: frames.vertical.height,
      frames: to - from,
      frameRates: [FPS],
    });
  });
});
