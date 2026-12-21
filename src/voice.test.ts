import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readVoiceClips, readVoiceManifests } from '../voice-manifest.config';
import { getFingerprint } from './fingerprint';
import { FPS, getNarration, LANGUAGES, storyboard } from './storyboard';
import type { Language, Scene } from './storyboard';
import { countChineseWords, countWords, getNarrationFrames, getSceneFrames, getSentenceTimings } from './timing';

const manifests = readVoiceManifests();

const sentenceIds = storyboard.flatMap(({ narration }) => narration.map(({ id }) => id));

const speakingRates: Record<Language, { count: (text: string) => number; min: number; max: number }> = {
  'en': { count: countWords, min: 140, max: 170 },
  'zh-TW': { count: countChineseWords, min: 200, max: 260 },
};

/** The scene as one language speaks it. */
const inLanguage = (scene: Scene, language: Language): Scene =>
  ({ ...scene, narration: getNarration(scene, language) });

/** Reads the length from the header, which the voice script always writes as one 44-byte block. */
const readWavSeconds = (path: string): number => {
  const wav = readFileSync(path);
  expect(wav.toString('latin1', 0, 4)).toBe('RIFF');
  expect(wav.toString('latin1', 36, 40)).toBe('data');
  const bytesPerSecond = wav.readUInt32LE(28);
  const dataBytes = wav.readUInt32LE(40);
  expect(wav.length).toBe(44 + dataBytes);
  return dataBytes / bytesPerSecond;
};

describe.each(LANGUAGES)('%s voice clips', (language) => {
  const folder = `public/voice/${language}`;
  const manifest = manifests[language];

  it('exist for exactly the sentences of the storyboard', () => {
    expect(Object.keys(manifest).sort()).toEqual([...sentenceIds].sort());
    const clips = readdirSync(folder).filter(file => file.endsWith('.wav'));
    expect(clips.sort()).toEqual(sentenceIds.map(id => `${id}.wav`).sort());
  });

  it.each(sentenceIds)('%s is as long as the manifest says', (id) => {
    // The manifest is rounded to the millisecond.
    expect(Math.abs(readWavSeconds(`${folder}/${id}.wav`) - manifest[id])).toBeLessThanOrEqual(0.0005 + 1e-9);
  });

  it('were generated from the current sentences', () => {
    const clips = readVoiceClips(language);
    for (const { id, text } of storyboard.flatMap(scene => getNarration(scene, language))) {
      expect(
        clips[id]?.fingerprint,
        `The ${language} sentence "${id}" has changed since its clip was made. Run \`npm run voice -- ${language}\`.`,
      ).toBe(getFingerprint(text));
    }
  });
});

describe('Traditional Chinese translation', () => {
  it.each(storyboard.flatMap(({ narration }) => narration))('$id translates the current English sentence', (sentence) => {
    const fingerprint = getFingerprint(sentence.text);
    expect(
      sentence.zhTW?.sourceFingerprint,
      `The English sentence "${sentence.id}" has changed since it was translated. Update its zhTW.text in `
      + `src/storyboard.ts, set its sourceFingerprint to '${fingerprint}', then run \`npm run voice -- zh-TW\`.`,
    ).toBe(fingerprint);
  });

  it('can be spoken in a film of at most 80 seconds', () => {
    // Every scene needs at least its narration plus 1 second.
    const frames = storyboard.reduce(
      (sum, scene) => sum + getNarrationFrames(inLanguage(scene, 'zh-TW'), manifests['zh-TW']) + FPS,
      0,
    );
    expect(frames).toBeLessThanOrEqual(80 * FPS);
  });

  it('is an error to ask for when a sentence has none', () => {
    const scene: Scene = { ...storyboard[0], narration: [{ id: 'scene1-1', text: 'Close the chat.' }] };
    expect(() => getNarration(scene, 'zh-TW')).toThrow('"scene1-1" has no zh-TW translation');
  });
});

describe.each(LANGUAGES)('%s narration with the measured clips', (language) => {
  const manifest = manifests[language];

  it.each(storyboard)('pauses at least 0.3 seconds between the sentences of $id', (scene) => {
    const timings = getSentenceTimings(inLanguage(scene, language), manifest);
    timings.slice(1).forEach(({ start }, index) => {
      const previous = timings[index];
      const previousEnd = previous.start / FPS + manifest[previous.id];
      expect(start / FPS - previousEnd).toBeGreaterThanOrEqual(0.3 - 1e-9);
    });
  });

  it.each(storyboard)('speaks $id at the rate of the language', (scene) => {
    const { count, min, max } = speakingRates[language];
    const narration = getNarration(scene, language);
    const words = narration.reduce((sum, { text }) => sum + count(text), 0);
    const seconds = narration.reduce((sum, { id }) => sum + manifest[id], 0);
    const rate = (words / seconds) * 60;
    expect(rate).toBeGreaterThanOrEqual(min);
    expect(rate).toBeLessThanOrEqual(max);
  });
});

it.each(storyboard)('$id is at least its English narration plus 1 second', (scene) => {
  expect(getSceneFrames(scene)).toBeGreaterThanOrEqual(getNarrationFrames(scene, manifests.en) + FPS);
});
