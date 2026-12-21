import { describe, expect, it } from 'vitest';
import { parseVoiceClips, readVoiceClips, readVoiceManifests } from '../voice-manifest.config';
import { LANGUAGES } from './storyboard';

describe('voice manifest', () => {
  it.each(LANGUAGES)('is an error when %s has none, which names the command to run', (language) => {
    expect(() => readVoiceClips(language, '/does-not-exist')).toThrow(`npm run voice -- ${language}`);
    expect(() => readVoiceManifests('/does-not-exist')).toThrow('is missing');
  });

  it('maps sentence ids to clips', () => {
    const json = '{ "scene1-1": { "seconds": 1.25, "fingerprint": "abc" } }';
    expect(parseVoiceClips(json)).toEqual({ 'scene1-1': { seconds: 1.25, fingerprint: 'abc' } });
  });

  it.each([
    '[1]',
    'null',
    '{ "a": 1.25 }',
    '{ "a": null }',
    '{ "a": { "seconds": "1", "fingerprint": "abc" } }',
    '{ "a": { "seconds": 0, "fingerprint": "abc" } }',
    '{ "a": { "seconds": 1 } }',
    '{ "a": { "seconds": 1, "fingerprint": "" } }',
  ])('rejects %s', (json) => {
    expect(() => parseVoiceClips(json)).toThrow('voice manifest');
  });

  it('gives the film the lengths of every language', () => {
    for (const language of LANGUAGES) {
      const seconds = Object.entries(readVoiceClips(language)).map(([id, clip]) => [id, clip.seconds]);
      expect(__VOICE_MANIFEST__[language]).toEqual(Object.fromEntries(seconds));
    }
  });
});
