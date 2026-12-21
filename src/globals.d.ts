declare module '*.css';

declare module '*.png' {
  const src: string;
  export default src;
}

/** Measured clip lengths injected by the Remotion and Vitest configs; null when there are no clips. */
declare const __VOICE_MANIFEST__: import('./timing').VoiceManifest | null;
