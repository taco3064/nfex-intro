import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES } from '../storyboard';
import { getUpgradeShortCompositions } from './compositions';
import {
  UPGRADE_SHORT_FRAMES,
  getUpgradeShotAt,
  upgradeKeyFrames,
  upgradeLineTimings,
  upgradeShotTimings,
  upgradeTextTimings,
} from './timing';

const texts = Object.entries(upgradeTextTimings).map(([name, timing]) => ({ name, ...timing }));

describe('clay paintings Short compositions', () => {
  it('are UpgradeShort and UpgradeZhTWShort, 1080×1920 and exactly 47 seconds long', () => {
    expect(FPS).toBe(30);
    expect(UPGRADE_SHORT_FRAMES / FPS).toBe(47);
    expect(getUpgradeShortCompositions()).toEqual([
      { id: 'UpgradeShort', language: 'en', durationInFrames: 1410, width: 1080, height: 1920 },
      { id: 'UpgradeZhTWShort', language: 'zh-TW', durationInFrames: 1410, width: 1080, height: 1920 },
    ]);
  });
});

describe('the clay paintings Short\'s shots', () => {
  it('have their lengths, in order', () => {
    expect(upgradeShotTimings.map(({ id, from, to }) => [id, to - from])).toEqual([
      ['wave', 120],
      ['napoleon', 132],
      ['scream', 108],
      ['gleaners', 105],
      ['marat', 90],
      ['adam', 120],
      ['supper', 255],
      ['dinner', 192],
      ['starry-night', 108],
      ['mona-lisa', 180],
    ]);
  });

  it('follow each other without a gap or an overlap, from the first frame to the last', () => {
    expect(upgradeShotTimings[0].from).toBe(0);
    upgradeShotTimings.slice(1).forEach(({ id, from }, index) => {
      expect(from, id).toBe(upgradeShotTimings[index].to);
    });
    expect(upgradeShotTimings.at(-1)!.to).toBe(UPGRADE_SHORT_FRAMES);
  });

  it('are found by their frames, and only by those', () => {
    for (const shot of upgradeShotTimings) {
      expect(getUpgradeShotAt(shot.from)).toBe(shot);
      expect(getUpgradeShotAt(shot.to - 1)).toBe(shot);
    }
    expect(() => getUpgradeShotAt(-1)).toThrow('has no frame -1');
    expect(() => getUpgradeShotAt(UPGRADE_SHORT_FRAMES)).toThrow(`has no frame ${UPGRADE_SHORT_FRAMES}`);
  });
});

describe('the clay paintings Short\'s texts', () => {
  it.each(texts)('show $name inside its shot', ({ shot, from, to }) => {
    const { from: shotFrom, to: shotTo } = upgradeShotTimings.find(({ id }) => id === shot)!;
    expect(from).toBeGreaterThanOrEqual(shotFrom);
    expect(to).toBeGreaterThan(from);
    expect(to).toBeLessThanOrEqual(shotTo);
  });

  it.each(texts.filter(({ path }) => path))('move $name from its center, from its first frame to its end', ({ from, to, center, path }) => {
    const frames = path!.map(([frame]) => frame);
    expect(path![0]).toEqual([from, ...center]);
    expect(frames.at(-1)).toBe(to);
    expect(frames).toEqual([...new Set(frames)].sort((a, b) => a - b));
  });
});

describe('the clay paintings Short\'s spoken lines', () => {
  it('are spoken one after the other', () => {
    expect(upgradeLineTimings).toHaveLength(14);
    upgradeLineTimings.slice(1).forEach(({ id, from }, index) => {
      const before = upgradeLineTimings[index];
      for (const language of LANGUAGES) {
        expect(from, `${id} in ${language}`).toBeGreaterThanOrEqual(before.from + before.seconds[language] * FPS);
      }
    });
  });

  it.each(upgradeLineTimings)('speak $id while its text is on screen', ({ from, text, seconds }) => {
    const shown = upgradeTextTimings[text];
    expect(from).toBe(shown.from);
    for (const language of LANGUAGES) {
      expect(from + seconds[language] * FPS, language).toBeLessThan(shown.to);
    }
  });
});

describe('the clay paintings Short\'s key frames', () => {
  it('are 28 frames of the film in order, with at least one in every shot', () => {
    expect(upgradeKeyFrames).toHaveLength(28);
    expect(upgradeKeyFrames).toEqual([...new Set(upgradeKeyFrames)].sort((a, b) => a - b));
    // Throws for a frame outside the film.
    expect(new Set(upgradeKeyFrames.map(getUpgradeShotAt))).toEqual(new Set(upgradeShotTimings));
  });
});
