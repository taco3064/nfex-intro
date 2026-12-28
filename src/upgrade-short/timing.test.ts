import { describe, expect, it } from 'vitest';
import { FPS } from '../storyboard';
import type { UpgradePart } from '../storyboard';
import { getUpgradeShortCompositions } from './compositions';
import { UPGRADE_SHORT_FRAMES, upgradeKeyFrames, upgradePartTimings, upgradeTimes } from './timing';

/** Every time in a value of `upgradeTimes`: a number, a list of numbers, or a list of chat lines. */
const getTimes = (value: unknown): number[] => {
  if (typeof value === 'number') {
    return [value];
  }
  return Array.isArray(value) ? value.flatMap(item => getTimes(item)) : [(value as { at: number }).at];
};

const getPart = (id: UpgradePart) => upgradePartTimings.find(part => part.id === id)!;

describe('upgrade horror Short compositions', () => {
  it('are UpgradeShort and UpgradeZhTWShort, 1080×1920 and exactly 30 seconds long', () => {
    expect(FPS).toBe(30);
    expect(getUpgradeShortCompositions()).toEqual([
      { id: 'UpgradeShort', language: 'en', durationInFrames: 900, width: 1080, height: 1920 },
      { id: 'UpgradeZhTWShort', language: 'zh-TW', durationInFrames: 900, width: 1080, height: 1920 },
    ]);
  });
});

describe('the upgrade horror Short\'s parts', () => {
  it('have their lengths, in order', () => {
    expect(upgradePartTimings.map(({ id, from, to }) => [id, to - from])).toEqual([
      ['press', 60],
      ['news', 120],
      ['first-error', 120],
      ['chat', 240],
      ['dawn', 90],
      ['fish', 150],
      ['end', 120],
    ]);
  });

  it('follow each other without a gap and add up to 30 seconds', () => {
    expect(upgradePartTimings[0].from).toBe(0);
    upgradePartTimings.slice(1).forEach(({ id, from }, index) => {
      expect(from, id).toBe(upgradePartTimings[index].to);
    });
    expect(upgradePartTimings.at(-1)!.to).toBe(UPGRADE_SHORT_FRAMES);
    expect(UPGRADE_SHORT_FRAMES / FPS).toBe(30);
  });

  it.each(upgradePartTimings)('show the key frames of $id inside it', ({ id, from, to }) => {
    expect(upgradeKeyFrames[id].length).toBeGreaterThan(0);
    for (const frame of upgradeKeyFrames[id]) {
      expect(frame).toBeGreaterThanOrEqual(from);
      expect(frame).toBeLessThan(to);
    }
  });
});

describe('the times that picture and sound share', () => {
  it.each(Object.keys(upgradeTimes) as UpgradePart[])('lie inside %s', (id) => {
    const { from, to } = getPart(id);
    for (const [name, value] of Object.entries(upgradeTimes[id])) {
      for (const time of getTimes(value)) {
        expect(time * FPS, name).toBeGreaterThanOrEqual(from);
        expect(time * FPS, name).toBeLessThan(to);
      }
    }
  });

  it('have every line of the conversation, every new error and every bite, in order', () => {
    const { lines } = upgradeTimes.chat;
    const lists = [lines.map(({ at }) => at), upgradeTimes['first-error'].newErrors, upgradeTimes.fish.bites];
    expect(lists.map(list => list.length)).toEqual([20, 6, 6]);
    for (const list of lists) {
      expect([...list]).toEqual([...list].sort((a, b) => a - b));
    }
    expect(lines.every(({ speaker, text }) => (speaker === 'engineer') === (text === 'chatBroken'))).toBe(true);
  });
});
