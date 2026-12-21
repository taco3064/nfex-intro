import { describe, expect, it } from 'vitest';
import { parseVoiceManifest, readVoiceManifest } from '../voice-manifest.config';

describe('voice manifest', () => {
  it('is null when the file does not exist', () => {
    expect(readVoiceManifest('/does-not-exist')).toBeNull();
  });

  it('maps sentence ids to seconds', () => {
    expect(parseVoiceManifest('{ "scene1-1": 1.25 }')).toEqual({ 'scene1-1': 1.25 });
  });

  it.each(['[]', 'null', '{ "scene1-1": "1.25" }', '{ "scene1-1": 0 }'])('rejects %s', (json) => {
    expect(() => parseVoiceManifest(json)).toThrow('voice manifest');
  });
});
