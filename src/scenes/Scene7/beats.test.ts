import { describe, expect, it } from 'vitest';
import { FPS, getScene, inLanguage, LANGUAGES } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import { ENTER_FRAMES, getBeats } from './beats';

describe.each(LANGUAGES)('scene 7 beats with the measured %s clips', (language) => {
  const scene = inLanguage(getScene('Scene7'), language);
  const manifest = __VOICE_MANIFEST__[language];
  const sceneFrames = getSceneFrames(scene);
  const sentences = getSentenceTimings(scene, manifest);
  const { logo, statement, outline, website, completions } = getBeats(scene, manifest);

  it('come in order and settle before the scene ends', () => {
    const starts = [logo, statement, outline.grow, outline.end, ...completions.map(({ start }) => start)];
    expect(starts).toEqual([...new Set(starts)].sort((a, b) => a - b));
    completions.forEach(({ start, duration }, index) => {
      expect(start + duration).toBeLessThan(completions[index + 1]?.start ?? sceneFrames);
    });
  });

  it('spend 30% of the outline on the single card, and the rest growing to the whole project', () => {
    expect((outline.grow - outline.start) / (outline.end - outline.start)).toBeCloseTo(0.3);
  });

  it('start the main action of each sentence within 0.5 s', () => {
    [logo, statement, website].forEach((start, index) => {
      expect(start).toBeGreaterThanOrEqual(sentences[index].start);
      expect(start - sentences[index].start).toBeLessThanOrEqual(0.5 * FPS);
    });
  });

  it('change something at least every 3 s', () => {
    const changes = [0, logo, statement, outline.grow, ...completions.map(({ start }) => start), sceneFrames];
    changes.slice(1).forEach((change, index) => {
      expect(change - changes[index]).toBeLessThanOrEqual(3 * FPS);
    });
  });

  it('keep both texts readable for at least 2 s', () => {
    for (const start of [statement, website]) {
      expect(sceneFrames - (start + ENTER_FRAMES)).toBeGreaterThanOrEqual(2 * FPS);
    }
  });
});
