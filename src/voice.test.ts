import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readVoiceManifest } from '../voice-manifest.config';
import { FPS, storyboard } from './storyboard';
import { countWords, getNarrationFrames, getSceneFrames, getSentenceTimings } from './timing';

const manifest = readVoiceManifest();
if (!manifest) {
  throw new Error('public/voice/manifest.json is missing. Run `npm run voice`.');
}

const sentenceIds = storyboard.flatMap(({ narration }) => narration.map(({ id }) => id));

/** Reads the length from the header, which Kokoro always writes as one 44-byte block. */
const readWavSeconds = (id: string): number => {
  const wav = readFileSync(`public/voice/${id}.wav`);
  expect(wav.toString('latin1', 0, 4)).toBe('RIFF');
  expect(wav.toString('latin1', 36, 40)).toBe('data');
  const bytesPerSecond = wav.readUInt32LE(28);
  const dataBytes = wav.readUInt32LE(40);
  expect(wav.length).toBe(44 + dataBytes);
  return dataBytes / bytesPerSecond;
};

describe('voice clips', () => {
  it('exist for exactly the sentences of the storyboard', () => {
    expect(Object.keys(manifest).sort()).toEqual([...sentenceIds].sort());
    const clips = readdirSync('public/voice').filter(file => file.endsWith('.wav'));
    expect(clips.sort()).toEqual(sentenceIds.map(id => `${id}.wav`).sort());
  });

  it.each(sentenceIds)('%s is as long as the manifest says', (id) => {
    // The manifest is rounded to the millisecond.
    expect(Math.abs(readWavSeconds(id) - manifest[id])).toBeLessThanOrEqual(0.0005 + 1e-9);
  });
});

describe.each(storyboard)('$id with the measured clips', (scene) => {
  it('pauses at least 0.3 seconds between sentences', () => {
    const timings = getSentenceTimings(scene, manifest);
    timings.slice(1).forEach(({ start }, index) => {
      const previous = timings[index];
      const previousEnd = previous.start / FPS + manifest[previous.id];
      expect(start / FPS - previousEnd).toBeGreaterThanOrEqual(0.3 - 1e-9);
    });
  });

  it('is at least its narration plus 1 second', () => {
    expect(getSceneFrames(scene)).toBeGreaterThanOrEqual(getNarrationFrames(scene, manifest) + FPS);
  });

  it('is spoken at 140 to 170 words per minute', () => {
    const words = scene.narration.reduce((sum, { text }) => sum + countWords(text), 0);
    const seconds = scene.narration.reduce((sum, { id }) => sum + manifest[id], 0);
    const rate = (words / seconds) * 60;
    expect(rate).toBeGreaterThanOrEqual(140);
    expect(rate).toBeLessThanOrEqual(170);
  });
});
