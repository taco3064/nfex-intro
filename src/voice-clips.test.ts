import { describe, expect, it } from 'vitest';
import type { VoiceClips } from '../voice-manifest.config';
import { getFingerprint } from './fingerprint';
import { LANGUAGES } from './storyboard';
import { chooseSentences, getWavSeconds, parseVoiceArguments } from './voice-clips';

const sentences = [
  { id: 'one', text: 'First.' },
  { id: 'two', text: 'Second.' },
  { id: 'three', text: 'Third.' },
];
const clips: VoiceClips = {
  one: { seconds: 1, fingerprint: getFingerprint('First.') },
  two: { seconds: 2.123, fingerprint: getFingerprint('Second.') },
  three: { seconds: 3, fingerprint: getFingerprint('Third.') },
};
const wavSeconds = new Map<string, number | null>([['one', 1], ['two', 2.1234], ['three', 3]]);

const choose = (changes: { clips?: VoiceClips; wavSeconds?: [string, number | null][]; named?: string[] }) =>
  chooseSentences(
    sentences,
    changes.clips ?? clips,
    new Map([...wavSeconds, ...changes.wavSeconds ?? []]),
    changes.named ?? [],
  ).map(({ id }) => id);

describe('choosing the clips to generate', () => {
  it('chooses nothing when every clip is current', () => {
    expect(choose({})).toEqual([]);
  });

  it('chooses a sentence without a manifest entry', () => {
    expect(choose({ clips: { one: clips.one, three: clips.three } })).toEqual(['two']);
  });

  it('chooses a sentence without a WAV file', () => {
    const withoutTwo = new Map([...wavSeconds].filter(([id]) => id !== 'two'));
    expect(chooseSentences(sentences, clips, withoutTwo, [])).toEqual([sentences[1]]);
  });

  it('chooses a sentence whose text has changed', () => {
    expect(choose({ clips: { ...clips, two: { ...clips.two, fingerprint: getFingerprint('Old.') } } })).toEqual(['two']);
  });

  it.each([2.1236, 2.1224, null, NaN])('chooses a sentence whose WAV file is %s seconds long instead of 2.123', (seconds) => {
    expect(choose({ wavSeconds: [['two', seconds]] })).toEqual(['two']);
  });

  it('chooses a named sentence although it is current, next to one that is not', () => {
    expect(choose({ named: ['two'] })).toEqual(['two']);
    expect(choose({ named: ['two'], wavSeconds: [['three', 1]] })).toEqual(['two', 'three']);
  });
});

describe('the length of a WAV file', () => {
  const wav = Buffer.alloc(44 + 400);
  wav.write('data', 36, 'latin1');
  wav.writeUInt32LE(200, 28); // bytes per second
  wav.writeUInt32LE(400, 40); // bytes of sound

  it('is measured from its content', () => {
    expect(getWavSeconds(wav)).toBe(2);
  });

  it('is unknown when the file is cut off or something else', () => {
    expect(getWavSeconds(wav.subarray(0, 300))).toBeNull();
    expect(getWavSeconds(wav.subarray(0, 20))).toBeNull();
    expect(getWavSeconds(Buffer.alloc(444))).toBeNull();
  });
});

describe('the arguments of the voice command', () => {
  it('name every language, one language, or sentences of one language', () => {
    expect(parseVoiceArguments([])).toEqual({ languages: LANGUAGES, named: [] });
    expect(parseVoiceArguments(['zh-TW'])).toEqual({ languages: ['zh-TW'], named: [] });
    expect(parseVoiceArguments(['en', 'menu-case', 'scene1-1'])).toEqual({ languages: ['en'], named: ['menu-case', 'scene1-1'] });
  });

  it('are an error with an unknown language or without one', () => {
    expect(() => parseVoiceArguments(['fr'])).toThrow('"fr" is not a language');
    expect(() => parseVoiceArguments(['menu-case'])).toThrow('"menu-case" is not a language');
  });

  it('are an error with a sentence the language does not have', () => {
    expect(() => parseVoiceArguments(['en', 'menu-case', '../secret'])).toThrow('no en sentence "../secret"');
    expect(() => parseVoiceArguments(['zh-TW', 'scene9-1'])).toThrow('no zh-TW sentence "scene9-1"');
  });
});
