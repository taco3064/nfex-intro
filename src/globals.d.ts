declare module '*.css';

declare module '*.png' {
  const src: string;
  export default src;
}

/** Every language's measured clip lengths, injected by the Remotion and Vitest configs. */
declare const __VOICE_MANIFEST__: Readonly<Record<import('./storyboard').Language, import('./timing').VoiceManifest>>;
