import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LANGUAGES } from './src/storyboard.ts';
import type { Language } from './src/storyboard.ts';
import type { VoiceManifest } from './src/timing.ts';

/** One entry of public/voice/<language>/manifest.json. */
export type VoiceClip = {
  /** Measured length of the clip. */
  readonly seconds: number;
  /** The fingerprint (src/fingerprint.ts) of the sentence the clip was generated from. */
  readonly fingerprint: string;
};

/** The content of a manifest.json, by sentence id. */
export type VoiceClips = Readonly<Record<string, VoiceClip>>;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const parseVoiceClips = (json: string): VoiceClips => {
  const value: unknown = JSON.parse(json);
  if (!isObject(value)) {
    throw new Error('The voice manifest must be a JSON object from sentence id to clip.');
  }
  return Object.fromEntries(Object.entries(value).map(([id, clip]) => {
    if (!isObject(clip)) {
      throw new Error(`The voice manifest entry "${id}" must be an object with seconds and fingerprint.`);
    }
    const { seconds, fingerprint } = clip;
    if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) {
      throw new Error(`The voice manifest entry "${id}" must have a positive number of seconds.`);
    }
    if (typeof fingerprint !== 'string' || fingerprint === '') {
      throw new Error(`The voice manifest entry "${id}" must have a fingerprint.`);
    }
    return [id, { seconds, fingerprint }];
  }));
};

/** Reads one language's clips. A missing manifest is an error: estimates would hide missing clips. */
export const readVoiceClips = (language: Language, root = process.cwd()): VoiceClips => {
  const path = join(root, 'public', 'voice', language, 'manifest.json');
  if (!existsSync(path)) {
    throw new Error(`${path} is missing. Run \`npm run voice -- ${language}\`.`);
  }
  return parseVoiceClips(readFileSync(path, 'utf8'));
};

/**
 * Reads the measured clip lengths of every language. The browser bundle cannot
 * read files, so the Remotion and Vitest configs do it here and inject the
 * result as __VOICE_MANIFEST__. Both tools run from the repository root.
 */
export const readVoiceManifests = (root = process.cwd()): Readonly<Record<Language, VoiceManifest>> =>
  Object.fromEntries(LANGUAGES.map(language => [
    language,
    Object.fromEntries(
      Object.entries(readVoiceClips(language, root)).map(([id, { seconds }]) => [id, seconds]),
    ),
  ])) as Record<Language, VoiceManifest>;
