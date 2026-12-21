import { describe, expect, it } from 'vitest';
import { FPS, getScene, inLanguage } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import { getLogoCueFrame, getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';
import { ENTER_FRAMES, getBeats } from './beats';

const scene = inLanguage(getScene('Scene1'), 'en');
const chineseScene = inLanguage(getScene('Scene1'), 'zh-TW');

const sampleManifest: VoiceManifest = {
  'scene1-1': 0.913,
  'scene1-2': 1.871,
  'scene1-3': 2.717,
};

describe.each<[string, LocalizedScene, VoiceManifest | null]>([
  ['estimated clips', scene, null],
  ['sample clips', scene, sampleManifest],
  ['the measured Chinese clips', chineseScene, __VOICE_MANIFEST__['zh-TW']],
])('scene 1 beats with %s', (_, scene, manifest) => {
  const beats = getBeats(scene, manifest);
  const sceneEnd = getSceneFrames(scene);
  const [close, move, carry] = getSentenceTimings(scene, manifest);

  it('shows the first text in full within 1.5 s', () => {
    expect(beats.closeStart + ENTER_FRAMES).toBeLessThanOrEqual(1.5 * FPS);
  });

  it.each([
    ['close', beats.closeStart, close.start],
    ['move', beats.moveStart, move.start],
    ['logo', beats.logoStart, carry.start],
    ['carry', beats.carryStart, carry.start],
  ])('starts the %s beat within 0.5 s of its sentence', (_name, beat, sentenceStart) => {
    expect(beat).toBeGreaterThanOrEqual(sentenceStart);
    expect(beat - sentenceStart).toBeLessThanOrEqual(0.5 * FPS);
  });

  it('brings the logo in at the storyboard cue', () => {
    expect(beats.logoStart).toBe(getLogoCueFrame(scene, manifest));
  });

  it('keeps each line readable for at least 2 s', () => {
    for (const lineStart of [beats.closeStart, beats.moveStart]) {
      expect(sceneEnd - (lineStart + ENTER_FRAMES)).toBeGreaterThanOrEqual(2 * FPS);
    }
  });

  it('plays the beats in order and completes the stop before the scene ends', () => {
    const order = [
      0,
      beats.closeStart,
      beats.closeEnd,
      beats.moveStart,
      beats.logoStart,
      beats.carryStart,
      beats.carryEnd,
      beats.carryEnd + ENTER_FRAMES,
      sceneEnd,
    ];
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('changes something at least every 3 s', () => {
    const changes = [
      0,
      beats.closeStart,
      beats.moveStart,
      beats.logoStart,
      beats.carryStart,
      beats.carryEnd,
      sceneEnd,
    ];
    changes.slice(1).forEach((change, index) => {
      expect(change - changes[index]).toBeLessThanOrEqual(3 * FPS);
    });
  });
});

it('moves the beats when the narration changes length', () => {
  expect(getBeats(scene, sampleManifest)).not.toEqual(getBeats(scene, null));
});
