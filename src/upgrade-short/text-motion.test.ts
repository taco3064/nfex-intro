import { describe, expect, it } from 'vitest';
import { getTextMotion } from './text-motion';
import { upgradeKeyFrames, upgradeShotTimings, upgradeTextTimings } from './timing';

const { from: supperFrom } = upgradeShotTimings.find(({ id }) => id === 'supper')!;
const texts = Object.entries(upgradeTextTimings)
  .map(([name, timing]) => ({ name, ...timing }))
  .filter(({ from }) => from < supperFrom);
const shouts = texts.filter(({ style }) => style === 'shout');

const settled = { scale: 1, x: 0, y: 0, opacity: 1 };
const getFrames = (from: number, to: number): number[] => Array.from({ length: to - from }, (_, index) => from + index);

describe('the motion of the first six shots\' texts', () => {
  it('covers eleven texts, four of them shouts', () => {
    expect(texts).toHaveLength(11);
    expect(shouts).toHaveLength(4);
  });

  it.each(texts)('shows $name opaque on its first frame and nothing outside its time', (text) => {
    expect(getTextMotion(text.from - 1, text)).toBeNull();
    expect(getTextMotion(text.from, text)?.opacity).toBe(1);
    expect(getTextMotion(text.to - 1, text)).not.toBeNull();
    expect(getTextMotion(text.to, text)).toBeNull();
  });

  it('has Node.js settled on the film\'s first frame', () => {
    expect(getTextMotion(0, upgradeTextTimings.node)).toEqual(settled);
  });

  it.each(texts)('has $name close to its full size within 3 frames', (text) => {
    expect(Math.abs(getTextMotion(text.from + 3, text)!.scale - 1)).toBeLessThan(0.1);
  });

  it.each(texts)('has $name settled at every key frame that shows it', (text) => {
    const shown = upgradeKeyFrames.filter(frame => frame >= text.from && frame < text.to);
    expect(shown).not.toEqual([]);
    for (const frame of shown) {
      expect(getTextMotion(frame, text), `frame ${frame}`).toEqual(settled);
    }
  });

  it.each(texts)('keeps $name still from 12 frames in until its last 4 frames, which shrink and fade it', (text) => {
    for (const frame of getFrames(text.from + 12, text.to - 4)) {
      expect(getTextMotion(frame, text), `frame ${frame}`).toEqual(settled);
    }
    let before = settled;
    for (const frame of getFrames(text.to - 4, text.to)) {
      const motion = getTextMotion(frame, text)!;
      expect(motion.scale, `frame ${frame}`).toBeLessThan(before.scale);
      expect(motion.opacity, `frame ${frame}`).toBeLessThan(before.opacity);
      before = motion;
    }
  });

  it.each(texts)('shakes $name only if it is a shout', (text) => {
    const shaken = getFrames(text.from, text.to).filter((frame) => {
      const { x, y } = getTextMotion(frame, text)!;
      return x !== 0 || y !== 0;
    });
    expect(shaken.length > 0).toBe(text.style === 'shout');
  });

  it('drops shouts from above their size and grows the other texts', () => {
    for (const text of texts.filter(({ from }) => from > 0)) {
      const { scale } = getTextMotion(text.from, text)!;
      expect(scale > 1, text.name).toBe(text.style === 'shout');
      expect(scale, text.name).not.toBe(1);
    }
  });

  it('never shows two shouts at once', () => {
    for (const frame of getFrames(0, supperFrom)) {
      expect(shouts.filter(text => getTextMotion(frame, text)).length, `frame ${frame}`).toBeLessThanOrEqual(1);
    }
  });
});
