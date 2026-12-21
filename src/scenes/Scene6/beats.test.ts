import { describe, expect, it } from 'vitest';
import { FPS, getScene, inLanguage } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import { getNarrationFrames, getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';
import { durations, getBeats } from './beats';

const scene = inLanguage(getScene('Scene6'), 'en');
const chineseScene = inLanguage(getScene('Scene6'), 'zh-TW');

/** Clip lengths for the three sentences, each spoken at its own rate in words per minute. */
const spokenAt = (...rates: readonly number[]): VoiceManifest =>
  Object.fromEntries(scene.narration.map(({ id, text }, index) =>
    [id, (text.split(/\s+/).length / rates[index]) * 60]));

// 140 and 170 words per minute are the slowest and fastest narration the film allows.
const cases: readonly (readonly [string, LocalizedScene, VoiceManifest | null])[] = [
  ['estimated clips', scene, null],
  ...[140, 170].flatMap(first => [140, 170].flatMap(second => [140, 170].map(third =>
    [`${first}, ${second} and ${third} wpm`, scene, spokenAt(first, second, third)] as const))),
  ['the measured Chinese clips', chineseScene, __VOICE_MANIFEST__['zh-TW']],
];

describe.each(cases)('scene 6 beats with %s', (_, scene, manifest) => {
  const sceneFrames = getSceneFrames(scene);
  const sentences = getSentenceTimings(scene, manifest);
  const beats = getBeats(sentences, sceneFrames);
  const inOrder = [
    beats.statement,
    beats.pending,
    beats.question,
    beats.connector,
    beats.answer,
    beats.resume,
    beats.finish,
  ];

  it('uses narration that fits the scene', () => {
    expect(sceneFrames).toBeGreaterThanOrEqual(getNarrationFrames(scene, manifest) + FPS);
  });

  it('runs in order and settles before the last frame', () => {
    inOrder.slice(1).forEach((beat, index) => expect(beat).toBeGreaterThan(inOrder[index]));
    expect(beats.finish + durations.finish).toBeLessThan(sceneFrames);
  });

  it('starts the main action of each sentence within 0.5 s', () => {
    [beats.statement, beats.pending, beats.answer].forEach((beat, index) => {
      expect(beat).toBeGreaterThanOrEqual(sentences[index].start);
      expect(beat - sentences[index].start).toBeLessThanOrEqual(0.5 * FPS);
    });
  });

  it('changes something at least every 3 s', () => {
    const changes = [0, ...inOrder, sceneFrames];
    changes.slice(1).forEach((change, index) =>
      expect(change - changes[index]).toBeLessThanOrEqual(3 * FPS));
  });

  it('keeps every text readable for at least 2 s', () => {
    const readable = {
      statement: sceneFrames - (beats.statement + durations.enter),
      pending: beats.resume - (beats.pending + durations.enter),
      question: sceneFrames - (beats.question + durations.questionGrowth),
      answer: sceneFrames - (beats.answer + durations.answerGrowth),
    };
    for (const frames of Object.values(readable)) {
      expect(frames).toBeGreaterThanOrEqual(2 * FPS);
    }
  });
});

describe('scene 6 beats', () => {
  const sceneFrames = getSceneFrames(scene);

  it('still settles in time when the narration fills the scene', () => {
    const last = { id: 'c', text: '', start: 200, end: sceneFrames - 1 };
    const beats = getBeats([
      { id: 'a', text: '', start: 15, end: 60 },
      { id: 'b', text: '', start: 70, end: 190 },
      last,
    ], sceneFrames);
    expect(beats.finish + durations.finish).toBe(sceneFrames - 1);
  });

  it('rejects narration it was not animated to', () => {
    expect(() => getBeats(getSentenceTimings(scene).slice(1), sceneFrames)).toThrow('three sentences');
  });
});
