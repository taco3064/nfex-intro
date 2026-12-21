import { describe, expect, it } from 'vitest';
import { FPS, getScene, storyboard, TRANSITION_FRAMES } from './storyboard';
import {
  countChineseWords,
  ESTIMATED_CHINESE_WORDS_PER_MINUTE,
  ESTIMATED_WORDS_PER_MINUTE,
  getLogoCueFrame,
  getMountedFrames,
  getNarrationFrames,
  getSceneFrames,
  getSceneStartFrame,
  getSentenceTimings,
  TOTAL_FRAMES,
} from './timing';
import type { VoiceManifest } from './timing';

// Lengths that do not fall on whole frames, and only some of the sentences.
const sampleManifest: VoiceManifest = {
  'scene1-1': 1.234,
  'scene1-3': 2.717,
  'scene4-2': 3.049,
  'scene7-1': 0.951,
};

describe('film', () => {
  it('has the seven scenes in order', () => {
    expect(storyboard.map(({ id }) => id)).toEqual([
      'Scene1',
      'Scene2',
      'Scene3',
      'Scene4',
      'Scene5',
      'Scene6',
      'Scene7',
    ]);
  });

  it('is 70 to 80 seconds long', () => {
    const seconds = storyboard.reduce((sum, scene) => sum + scene.seconds, 0);
    expect(seconds).toBeGreaterThanOrEqual(70);
    expect(seconds).toBeLessThanOrEqual(80);
    expect(TOTAL_FRAMES).toBe(seconds * FPS);
  });

  it('is as long as its scenes added up once the transitions overlap', () => {
    const mounted = storyboard.reduce((sum, scene) => sum + getMountedFrames(scene), 0);
    expect(mounted - (storyboard.length - 1) * TRANSITION_FRAMES).toBe(TOTAL_FRAMES);
  });

  it('starts each scene where the one before it ends', () => {
    expect(getSceneStartFrame('Scene1')).toBe(0);
    storyboard.slice(1).forEach((scene, index) => {
      const previous = storyboard[index];
      expect(getSceneStartFrame(scene.id)).toBe(getSceneStartFrame(previous.id) + getSceneFrames(previous));
    });
  });

  it('uses transitions of 8 to 15 frames', () => {
    expect(TRANSITION_FRAMES).toBeGreaterThanOrEqual(8);
    expect(TRANSITION_FRAMES).toBeLessThanOrEqual(15);
  });
});

describe('narration', () => {
  it.each(storyboard)('$id is at least its narration plus 1 second', (scene) => {
    expect(getSceneFrames(scene)).toBeGreaterThanOrEqual(getNarrationFrames(scene) + FPS);
  });

  it.each(storyboard)('$id ends its narration before the scene ends', (scene) => {
    const end = getSentenceTimings(scene).at(-1)?.end;
    expect(end).toBeLessThanOrEqual(getSceneFrames(scene));
  });

  it('gives every sentence an id made of its scene and position', () => {
    for (const scene of storyboard) {
      expect(scene.narration.map(({ id }) => id))
        .toEqual(scene.narration.map((_, index) => `${scene.id.toLowerCase()}-${index + 1}`));
    }
  });

  it.each([
    ['estimated', null],
    ['measured', sampleManifest],
  ])('starts after the transition and pauses at least 0.3 s between sentences (%s)', (_, manifest) => {
    for (const scene of storyboard) {
      const timings = getSentenceTimings(scene, manifest);
      expect(timings[0].start).toBeGreaterThanOrEqual(TRANSITION_FRAMES);
      timings.slice(1).forEach((timing, index) => {
        // Measured from the real end of the clip, before rounding to frames.
        const previous = timings[index];
        const seconds = manifest?.[previous.id] ?? (previous.end - previous.start) / FPS;
        expect(timing.start / FPS - (previous.start / FPS + seconds)).toBeGreaterThanOrEqual(0.3 - 1e-9);
      });
    }
  });

  it('estimates at a rate within 140 to 170 words per minute', () => {
    expect(ESTIMATED_WORDS_PER_MINUTE).toBeGreaterThanOrEqual(140);
    expect(ESTIMATED_WORDS_PER_MINUTE).toBeLessThanOrEqual(170);
    const [first] = getSentenceTimings(getScene('Scene1'), null);
    // "Close the chat." is 3 words: 1.16 s, rounded up to whole frames.
    expect(first.end - first.start).toBe(35);
  });

  it('estimates Chinese at a rate within 200 to 260 words per minute', () => {
    expect(ESTIMATED_CHINESE_WORDS_PER_MINUTE).toBeGreaterThanOrEqual(200);
    expect(ESTIMATED_CHINESE_WORDS_PER_MINUTE).toBeLessThanOrEqual(260);
  });

  it.each([
    ['關掉聊天視窗。', 6],
    ['這就是 Nibfin。', 4],
    ['Blocked by 箭頭決定先後順序。', 10],
    ['每張Issue都有24個字，don’t跳過', 11],
    ['，。、', 0],
  ])('counts each Chinese character and English word of "%s" as one', (text, words) => {
    expect(countChineseWords(text)).toBe(words);
  });

  it('prefers measured lengths and estimates the missing ones', () => {
    const scene = getScene('Scene1');
    const lengths = (manifest: VoiceManifest | null) =>
      getSentenceTimings(scene, manifest).map(({ start, end }) => end - start);
    const estimated = lengths(null);
    expect(lengths(sampleManifest)).toEqual([38, estimated[1], 82]);
    expect(estimated[0]).not.toBe(38);
  });
});

describe('logo cue', () => {
  it.each([
    ['Scene1', 2],
    ['Scene7', 0],
  ] as const)('%s shows the logo with its sentence, inside the scene', (id, sentenceIndex) => {
    const scene = getScene(id);
    for (const manifest of [null, sampleManifest]) {
      const cue = getLogoCueFrame(scene, manifest);
      expect(cue).toBe(getSentenceTimings(scene, manifest)[sentenceIndex].start);
      expect(cue).toBeLessThan(getSceneFrames(scene));
    }
  });

  it('is an error to ask for in a scene without a logo', () => {
    expect(() => getLogoCueFrame(getScene('Scene2'))).toThrow('no logo cue');
  });
});
