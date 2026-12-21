// Uses Node's own modules, so only tests and scripts import this file, never the film.
import { createHash } from 'node:crypto';

/** A short hash that changes whenever the sentence does, down to a single character. */
export const getFingerprint = (text: string): string =>
  createHash('sha256').update(text).digest('hex').slice(0, 12);
