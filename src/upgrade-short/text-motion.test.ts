import { describe, expect, it } from 'vitest';
import { getTextMotion } from './text-motion';
import { UPGRADE_SHORT_FRAMES, upgradeKeyFrames, upgradeTextTimings } from './timing';

const texts = Object.entries(upgradeTextTimings).map(([name, timing]) => ({ name, ...timing }));
const shouts = texts.filter(({ style }) => style === 'shout');
/** The texts that end with the film. They have no exit. */
const lastTexts = texts.filter(({ to }) => to === UPGRADE_SHORT_FRAMES);
const leavingTexts = texts.filter(text => !lastTexts.includes(text));

/** The texts whose only key frame falls inside their entrance, with that key frame. */
const enteringAtKeyFrame: Readonly<Record<string, number>> = { 'boss-again': 1140, 'step-code': 800 };

const settled = { scale: 1, x: 0, y: 0, opacity: 1 };
const getFrames = (from: number, to: number): number[] => Array.from({ length: to - from }, (_, index) => from + index);

describe('the motion of the texts', () => {
  it('covers 25 texts, five of them shouts and two of them on screen until the film ends', () => {
    expect(texts).toHaveLength(25);
    expect(shouts).toHaveLength(5);
    expect(lastTexts.map(({ name }) => name)).toEqual(['nibfin', 'address']);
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

  it.each(texts)('has $name settled at every key frame after its entrance', (text) => {
    const shown = upgradeKeyFrames.filter(frame => frame >= text.from && frame < text.to);
    expect(shown).not.toEqual([]);
    // A shout has slammed in and stopped shaking after 12 frames; the other texts have popped in after 6.
    const entrance = text.style === 'shout' ? 12 : 6;
    // The film opens on its first text, which has no entrance.
    const afterEntrance = shown.filter(frame => text.from === 0 || frame >= text.from + entrance);
    if (text.name in enteringAtKeyFrame) {
      expect(shown).toEqual([enteringAtKeyFrame[text.name]]);
      expect(afterEntrance).toEqual([]);
    }
    else {
      expect(afterEntrance).not.toEqual([]);
    }
    for (const frame of afterEntrance) {
      expect(getTextMotion(frame, text), `frame ${frame}`).toEqual(settled);
    }
  });

  it.each(leavingTexts)('keeps $name still from 12 frames in until its last 4 frames, which shrink and fade it', (text) => {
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

  it.each(lastTexts)('keeps $name still from 12 frames in up to the film\'s last frame', (text) => {
    for (const frame of getFrames(text.from + 12, UPGRADE_SHORT_FRAMES)) {
      expect(getTextMotion(frame, text), `frame ${frame}`).toEqual(settled);
    }
    expect(getTextMotion(UPGRADE_SHORT_FRAMES, text)).toBeNull();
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
    for (const frame of getFrames(0, UPGRADE_SHORT_FRAMES)) {
      expect(shouts.filter(text => getTextMotion(frame, text)).length, `frame ${frame}`).toBeLessThanOrEqual(1);
    }
  });
});
