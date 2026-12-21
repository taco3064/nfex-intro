import { describe, expect, it } from 'vitest';
import { FPS, getScene, inLanguage } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import { getNarrationFrames, getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';
import { CARD_IN_FRAMES, getBeats, LOOP_CLOSE_FRAMES } from './beats';

const scene = inLanguage(getScene('Scene5'), 'en');
const chineseScene = inLanguage(getScene('Scene5'), 'zh-TW');

/** Clip lengths as if every sentence were spoken at one rate. */
const spokenAt = (wordsPerMinute: number): VoiceManifest => Object.fromEntries(
  scene.narration.map(({ id, text }) => [id, (text.split(/\s+/).length / wordsPerMinute) * 60]),
);

const slow = spokenAt(140);

const uneven: VoiceManifest = { 'scene5-1': 4.137, 'scene5-2': 3.021, 'scene5-3': 2.218 };

const cases: [string, LocalizedScene, VoiceManifest | null, number][] = [
  ['estimated clips', scene, null, getSceneFrames(scene)],
  ['fast clips', scene, spokenAt(170), getSceneFrames(scene)],
  // Slow speech can outgrow the current length; the scene must then grow to fit it.
  ['slow clips', scene, slow, Math.max(getSceneFrames(scene), getNarrationFrames(scene, slow) + FPS)],
  ['uneven clips', scene, uneven, getSceneFrames(scene)],
  // A scene must be at least its narration plus 1 second long.
  ['the shortest scene the narration allows', scene, uneven, getNarrationFrames(scene, uneven) + FPS],
  ['a scene 2 seconds longer than now', scene, null, getSceneFrames(scene) + 2 * FPS],
  ['the measured Chinese clips', chineseScene, __VOICE_MANIFEST__['zh-TW'], getSceneFrames(chineseScene)],
];

describe.each(cases)('scene 5 beats with %s', (_, scene, manifest, sceneFrames) => {
  const timings = getSentenceTimings(scene, manifest);
  const beats = getBeats(timings, sceneFrames);
  const frames = Object.values(beats);

  it('happen in order', () => {
    frames.slice(1).forEach((frame, index) => expect(frame).toBeGreaterThan(frames[index]));
  });

  it('finish before the last frame of the scene', () => {
    expect(beats.loopClosed + LOOP_CLOSE_FRAMES).toBeLessThanOrEqual(sceneFrames - 1);
  });

  it('start within 0.5 s of each sentence', () => {
    for (const { start, end } of timings) {
      const first = frames.find(frame => frame >= start && frame < end);
      expect(first).toBeDefined();
      expect(Number(first) - start).toBeLessThanOrEqual(0.5 * FPS);
    }
  });

  it('never leave the picture still for more than 3 s', () => {
    const changes = [0, ...frames, sceneFrames];
    changes.slice(1).forEach((frame, index) =>
      expect(frame - changes[index]).toBeLessThanOrEqual(3 * FPS));
  });

  it('keep the card readable for at least 2 s', () => {
    expect(sceneFrames - (beats.cardIn + CARD_IN_FRAMES)).toBeGreaterThanOrEqual(2 * FPS);
  });
});
