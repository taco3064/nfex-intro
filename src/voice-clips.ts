// Decides which voice clips `npm run voice` generates. It reads and writes no files itself, so it
// can be tested without a voice model. The imports name the .ts extension because Node loads
// this file directly for scripts/voice.mjs.
import type { VoiceClips } from '../voice-manifest.config.ts';
import { getFingerprint } from './fingerprint.ts';
import { getClipSentences, LANGUAGES } from './storyboard.ts';
import type { Language, SpokenSentence } from './storyboard.ts';

/** The manifest rounds a clip's length to the millisecond; the rest absorbs floating-point noise. */
const ROUNDING_SECONDS = 0.0005 + 1e-9;

export type VoiceRequest = {
  readonly languages: readonly Language[];
  /** The ids of sentences to generate even if their clips are current. */
  readonly named: readonly string[];
};

/** Reads the command's arguments: nothing, or a language and then any sentence ids of that language. */
export const parseVoiceArguments = (args: readonly string[]): VoiceRequest => {
  if (args.length === 0) {
    return { languages: LANGUAGES, named: [] };
  }
  const [requested, ...named] = args;
  const language = LANGUAGES.find(candidate => candidate === requested);
  if (!language) {
    throw new Error(
      `"${requested}" is not a language. Name a language first (${LANGUAGES.join(' or ')}), then any sentences to `
      + 'generate again, or name nothing for all languages.',
    );
  }
  const ids = new Set(getClipSentences(language).map(({ id }) => id));
  const unknown = named.filter(id => !ids.has(id));
  if (unknown.length > 0) {
    throw new Error(`There is no ${language} sentence ${unknown.map(id => `"${id}"`).join(', ')} in src/storyboard.ts.`);
  }
  return { languages: [language], named };
};

/** The length of a clip from its file's content, or null if the file is incomplete or not one of ours. */
export const getWavSeconds = (wav: Buffer): number | null => {
  // The voice script always writes the header as one 44-byte block.
  if (wav.length < 44 || wav.toString('latin1', 36, 40) !== 'data' || wav.length !== 44 + wav.readUInt32LE(40)) {
    return null;
  }
  return (wav.length - 44) / wav.readUInt32LE(28);
};

/**
 * The sentences whose clips are missing, out of date or named. `wavSeconds` has the measured length
 * of each WAV file by sentence id. A length that differs from the manifest means that an earlier
 * run was interrupted between writing the file and writing the manifest.
 */
export const chooseSentences = (
  sentences: readonly SpokenSentence[],
  clips: VoiceClips,
  wavSeconds: ReadonlyMap<string, number | null>,
  named: readonly string[],
): SpokenSentence[] =>
  sentences.filter(({ id, text }) => {
    const clip = clips[id];
    const seconds = wavSeconds.get(id) ?? null;
    const isCurrent = clip !== undefined
      && clip.fingerprint === getFingerprint(text)
      && seconds !== null
      && Math.abs(seconds - clip.seconds) <= ROUNDING_SECONDS;
    return !isCurrent || named.includes(id);
  });
