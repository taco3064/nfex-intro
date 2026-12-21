import { defineConfig } from 'vitest/config';
import { readVoiceManifest } from './voice-manifest.config.ts';

export default defineConfig({
  define: {
    __VOICE_MANIFEST__: JSON.stringify(readVoiceManifest()),
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
