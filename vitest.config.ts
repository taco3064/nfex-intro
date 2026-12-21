import { defineConfig } from 'vitest/config';
import { readVoiceManifests } from './voice-manifest.config.ts';

export default defineConfig({
  define: {
    __VOICE_MANIFEST__: JSON.stringify(readVoiceManifests()),
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
