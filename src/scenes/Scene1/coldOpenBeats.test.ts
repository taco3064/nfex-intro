import { describe, expect, it } from 'vitest';
import { FPS, getScene, inLanguage, TRANSITION_FRAMES } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import { getLogoCueFrame, getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';
import { ENTER_FRAMES, getBeats } from './beats';
import { COLD_OPEN_HOLD_FRAMES, getVerticalBeats } from './coldOpenBeats';

const scene = inLanguage(getScene('Scene1'), 'en');
const chineseScene = inLanguage(getScene('Scene1'), 'zh-TW');

/** The result frame's card and check settle over its first frames (SETTLE_FRAMES in ResultFrame.tsx). */
const RESULT_SETTLE_FRAMES = 20;

describe.each<[string, LocalizedScene, VoiceManifest | null]>([
  ['the measured English clips', scene, __VOICE_MANIFEST__.en],
  ['the measured Chinese clips', chineseScene, __VOICE_MANIFEST__['zh-TW']],
  ['estimated English clips', scene, null],
  ['estimated Chinese clips', chineseScene, null],
])('vertical scene 1 beats with %s', (_, scene, manifest) => {
  const beats = getVerticalBeats(scene, manifest);
  const landscape = getBeats(scene, manifest);
  const sceneEnd = getSceneFrames(scene);
  const [, move] = getSentenceTimings(scene, manifest);

  it('holds the result frame for at least 2 s from the first frame and wipes it off in 8 to 15 frames', () => {
    expect(COLD_OPEN_HOLD_FRAMES).toBeGreaterThanOrEqual(2 * FPS);
    expect(TRANSITION_FRAMES).toBeGreaterThanOrEqual(8);
    expect(TRANSITION_FRAMES).toBeLessThanOrEqual(15);
  });

  it('brings in the first line of the opening no earlier than the end of the hold', () => {
    expect(beats.closeStart).toBeGreaterThanOrEqual(COLD_OPEN_HOLD_FRAMES);
    expect(beats.messageSettled).toBeLessThanOrEqual(beats.closeStart);
  });

  it('starts the second line, the track and the token within 0.5 s of their sentence', () => {
    expect(beats.moveStart).toBeGreaterThanOrEqual(move.start);
    expect(beats.moveStart - move.start).toBeLessThanOrEqual(0.5 * FPS);
  });

  it('finishes closing the chat before the token sets off', () => {
    expect(beats.closeEnd).toBeGreaterThan(beats.closeStart);
    expect(beats.closeEnd).toBeLessThanOrEqual(beats.moveStart);
  });

  it('keeps the logo and its journey on the landscape beats and the storyboard cue', () => {
    expect(beats.logoStart).toBe(landscape.logoStart);
    expect(beats.carryStart).toBe(landscape.carryStart);
    expect(beats.carryEnd).toBe(landscape.carryEnd);
    expect(beats.logoStart).toBe(getLogoCueFrame(scene, manifest));
  });

  it('plays the beats in order and completes the stop before the scene ends', () => {
    const order = [
      0,
      COLD_OPEN_HOLD_FRAMES,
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

  it('keeps each line readable for at least 2 s', () => {
    for (const lineStart of [beats.closeStart, beats.moveStart]) {
      expect(sceneEnd - (lineStart + ENTER_FRAMES)).toBeGreaterThanOrEqual(2 * FPS);
    }
  });

  it('changes something at least every 3 s', () => {
    const changes = [
      0,
      RESULT_SETTLE_FRAMES,
      COLD_OPEN_HOLD_FRAMES,
      beats.moveStart,
      beats.logoStart,
      beats.carryStart,
      beats.carryEnd,
      sceneEnd,
    ];
    expect(changes).toEqual([...changes].sort((a, b) => a - b));
    changes.slice(1).forEach((change, index) => {
      expect(change - changes[index]).toBeLessThanOrEqual(3 * FPS);
    });
  });

  it('differs from the landscape beats only in the opening beats', () => {
    const opening = ['closeStart', 'closeEnd', 'moveStart', 'messageSettled'];
    const changed = (Object.keys(landscape) as (keyof typeof landscape)[]).filter(key => beats[key] !== landscape[key]);
    expect(opening).toEqual(expect.arrayContaining(changed));
    expect(Object.keys(beats).sort()).toEqual(Object.keys(landscape).sort());
  });
});

describe('vertical scene 1 beats with the committed clips', () => {
  it.each([
    ['English', scene],
    ['Chinese', chineseScene],
  ])('reveals the %s opening at 2 s and sets the token off 12 frames later', (_, scene) => {
    const beats = getVerticalBeats(scene);
    expect(beats.closeStart).toBe(COLD_OPEN_HOLD_FRAMES);
    expect(beats.moveStart).toBe(COLD_OPEN_HOLD_FRAMES + TRANSITION_FRAMES);
  });
});
