import { describe, expect, it } from 'vitest';
import { getScene, inLanguage } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';
import { EXIT_FRAMES, getScene2Cues, MIN_READABLE_FRAMES } from './cues';

// A copy of the scene, so that editing the storyboard does not change these cases.
const scene: LocalizedScene = {
  id: 'Scene2',
  title: 'Proposal',
  language: 'en',
  seconds: 10,
  narration: [
    { id: 'scene2-1', text: 'Your project starts as a Proposal.' },
    { id: 'scene2-2', text: 'Every rule gets a number, and every change follows one.' },
    { id: 'scene2-3', text: 'One source of truth.' },
  ],
  texts: {},
};

const chineseScene = inLanguage(getScene('Scene2'), 'zh-TW');

const manifestAt = (wordsPerMinute: number): VoiceManifest => Object.fromEntries(
  scene.narration.map(({ id, text }) => [id, (text.split(' ').length / wordsPerMinute) * 60]),
);

describe.each<[string, LocalizedScene, VoiceManifest | null]>([
  ['estimated clips', scene, null],
  ['clips at 140 words per minute', scene, manifestAt(140)],
  ['clips at 170 words per minute', scene, manifestAt(170)],
  ['the measured Chinese clips', chineseScene, __VOICE_MANIFEST__['zh-TW']],
])('scene 2 cues with %s', (_, scene, manifest) => {
  const { title, rule1, rule2, rule3, label, line } = getScene2Cues(scene, manifest);
  const sentences = getSentenceTimings(scene, manifest);
  const sceneFrames = getSceneFrames(scene);
  const texts = [title, rule1, rule2, rule3, label];
  // The frames where something starts to change.
  const cues = [0, rule1.enter, title.leave, rule1.leave, rule2.leave, line.start].map(Number);

  it('come in order and finish inside the scene', () => {
    expect(cues).toEqual([...new Set(cues)].sort((a, b) => a - b));
    expect(texts.map(({ enter }) => enter)).toEqual(texts.map(({ enter }) => enter).sort((a, b) => a - b));
    expect(line.end).toBeLessThan(sceneFrames);
  });

  it('keep every text readable for at least 2 seconds', () => {
    for (const { readable, leave } of texts) {
      expect((leave ?? sceneFrames) - readable).toBeGreaterThanOrEqual(MIN_READABLE_FRAMES);
    }
    expect(MIN_READABLE_FRAMES).toBe(60);
  });

  it('show at most two texts at any frame', () => {
    for (let frame = 0; frame < sceneFrames; frame++) {
      const present = texts.filter(({ enter, leave }) =>
        frame >= enter && (leave === null || frame < leave + EXIT_FRAMES));
      expect(present.length).toBeLessThanOrEqual(2);
    }
  });

  it('change something at least every 3 seconds', () => {
    [...cues.slice(1), sceneFrames].forEach((next, index) => {
      expect(next - cues[index]).toBeLessThanOrEqual(90);
    });
  });

  it('bring in rules 1 and 2 and the label within half a second of their sentence', () => {
    [rule1, rule2, label].forEach(({ enter }, index) => {
      expect(Math.abs(enter - sentences[index].start)).toBeLessThanOrEqual(15);
    });
  });
});
