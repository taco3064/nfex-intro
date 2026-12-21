import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { VoiceManifest } from './src/timing';

export const parseVoiceManifest = (json: string): VoiceManifest => {
  const value: unknown = JSON.parse(json);
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('The voice manifest must be a JSON object from sentence id to seconds.');
  }
  for (const [id, seconds] of Object.entries(value)) {
    if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) {
      throw new Error(`The voice manifest entry "${id}" must be a positive number of seconds.`);
    }
  }
  return value as VoiceManifest;
};

/**
 * Reads the measured clip lengths, or null when no voice clips exist yet.
 * The browser bundle cannot check whether a file exists, so the Remotion and
 * Vitest configs read it here and inject the result as __VOICE_MANIFEST__.
 * Both tools run from the repository root.
 */
export const readVoiceManifest = (root = process.cwd()): VoiceManifest | null => {
  const path = join(root, 'public', 'voice', 'manifest.json');
  return existsSync(path) ? parseVoiceManifest(readFileSync(path, 'utf8')) : null;
};
