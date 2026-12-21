import { describe, expect, it } from 'vitest';
import { FPS, getScene, inLanguage, TRANSITION_FRAMES } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import { getNarrationFrames, getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';
import { getBeats } from './beats';
import type { Beat } from './beats';

const scene = inLanguage(getScene('Scene3'), 'en');
const chineseScene = inLanguage(getScene('Scene3'), 'zh-TW');

/** Clip lengths as if the whole narration were read at one speaking rate. */
const readAt = (wordsPerMinute: number): VoiceManifest =>
  Object.fromEntries(scene.narration.map(({ id, text }) =>
    [id, (text.split(/\s+/).length / wordsPerMinute) * 60]));

/** The scene at the shortest length the storyboard allows: its narration plus 1 s. */
const shortest = (manifest: VoiceManifest): LocalizedScene => ({
  ...scene,
  seconds: (getNarrationFrames(scene, manifest) + FPS) / FPS,
});

const readable = (from: Beat, to: number): number => to - from.end;

describe.each<[string, LocalizedScene, VoiceManifest | null]>([
  ['estimated clips', scene, null],
  ['shorter clips', scene, readAt(170)],
  ['longer clips', scene, readAt(140)],
  ['shorter clips in the shortest scene', shortest(readAt(170)), readAt(170)],
  ['longer clips in the shortest scene', shortest(readAt(140)), readAt(140)],
  ['shorter clips in a longer scene', { ...scene, seconds: 14 }, readAt(170)],
  ['the measured Chinese clips', chineseScene, __VOICE_MANIFEST__['zh-TW']],
])('Scene3 beats with %s', (_, testedScene, manifest) => {
  const beats = getBeats(testedScene, manifest);
  const [chat, split, order] = getSentenceTimings(testedScene, manifest);
  const sceneFrames = getSceneFrames(testedScene);
  const all: Beat[] = Object.values(beats).flat();

  it('run in order and finish inside the scene', () => {
    const starts = [
      beats.screenshotIn,
      beats.firstCard,
      beats.planOpen,
      beats.secondCard,
      beats.thirdCard,
      ...beats.checkboxes,
      beats.firstArrow,
      beats.secondArrow,
      beats.firstPulse,
      beats.secondPulse,
      beats.landing,
    ].map(({ start }) => start);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(new Set(starts).size).toBe(starts.length);
    all.forEach(({ start, end }) => {
      expect(start).toBeGreaterThanOrEqual(0);
      expect(end).toBeGreaterThan(start);
      expect(end).toBeLessThan(sceneFrames);
    });
  });

  it('start each sentence\'s main action within half a second', () => {
    [[beats.screenshotIn, chat], [beats.firstCard, split], [beats.firstArrow, order]]
      .forEach(([action, sentence]) => {
        expect(action.start).toBeGreaterThanOrEqual(sentence.start);
        expect(action.start - sentence.start).toBeLessThanOrEqual(FPS / 2);
      });
  });

  it('never hold still for more than three seconds', () => {
    // The landing only finishes the pulse, so it does not count as a change of its own.
    const changes = all.filter(change => change !== beats.landing).sort((a, b) => a.start - b.start);
    let settled = 0;
    changes.forEach(({ start, end }) => {
      expect(start - settled).toBeLessThanOrEqual(3 * FPS);
      settled = Math.max(settled, end);
    });
    expect(sceneFrames - settled).toBeLessThanOrEqual(3 * FPS);
  });

  it('keep every text readable for at least two seconds', () => {
    expect(beats.requestOut.start - TRANSITION_FRAMES).toBeGreaterThanOrEqual(2 * FPS);
    expect(readable(beats.screenshotIn, beats.screenshotOut.start)).toBeGreaterThanOrEqual(2 * FPS);
    [beats.firstCard, beats.secondCard, beats.thirdCard, beats.blockedBy].forEach((arrival) => {
      expect(readable(arrival, sceneFrames)).toBeGreaterThanOrEqual(2 * FPS);
    });
  });

  it('clear a text away before a fourth one would appear', () => {
    expect(beats.requestOut.end).toBeLessThanOrEqual(beats.secondCard.start);
    expect(beats.screenshotOut.end).toBeLessThanOrEqual(beats.thirdCard.start);
  });
});
