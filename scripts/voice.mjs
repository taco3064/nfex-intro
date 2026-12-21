// Generates one narration clip per storyboard sentence into public/voice/, plus
// manifest.json with the clips' lengths. The clips are committed; rendering only plays them.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KokoroTTS } from 'kokoro-js';
import { storyboard } from '../src/storyboard.ts';
import { countWords } from '../src/timing.ts';

const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
/** The one voice of the whole film. */
const VOICE = 'af_heart';
/** Kokoro's speed factor, chosen so every scene is spoken at 140 to 170 words per minute. */
const SPEED = 0.83;

/** Samples at or below this level count as silence. */
const SILENCE_LEVEL = 0.003;
/** Silence kept before and after the speech, so its first and last sounds are not cut. */
const MARGIN_SECONDS = 0.05;
/** The loudest sample any clip may have; Kokoro sometimes goes above full scale. */
const MAX_PEAK = 0.95;

const folder = fileURLToPath(new URL('../public/voice/', import.meta.url));

/** Cuts Kokoro's silence off both ends; with it, captions would appear before their words. */
const trim = (samples, sampleRate, id) => {
  const isSpeech = sample => Math.abs(sample) > SILENCE_LEVEL;
  const first = samples.findIndex(isSpeech);
  if (first === -1) {
    throw new Error(`Kokoro returned no speech for "${id}".`);
  }
  const margin = Math.round(MARGIN_SECONDS * sampleRate);
  return samples.slice(Math.max(0, first - margin), samples.findLastIndex(isSpeech) + 1 + margin);
};

const tts = await KokoroTTS.from_pretrained(MODEL, { dtype: 'fp32', device: 'cpu' });

// Everything is generated in memory first, so a failure leaves the existing clips alone.
const clips = new Map();
for (const { id, text } of storyboard.flatMap(scene => scene.narration)) {
  const clip = await tts.generate(text, { voice: VOICE, speed: SPEED });
  clip.audio = trim(clip.audio, clip.sampling_rate, id);
  clips.set(id, clip);
}

// One factor for all clips prevents clipping and keeps their loudness relative to each other.
const peak = [...clips.values()].reduce(
  (highest, { audio }) => audio.reduce((max, sample) => Math.max(max, Math.abs(sample)), highest),
  0,
);
if (peak > MAX_PEAK) {
  for (const clip of clips.values()) {
    clip.audio = clip.audio.map(sample => sample * (MAX_PEAK / peak));
  }
}

await mkdir(folder, { recursive: true });
for (const [id, clip] of clips) {
  await clip.save(join(folder, `${id}.wav`));
}
for (const file of await readdir(folder)) {
  if (file.endsWith('.wav') && !clips.has(file.slice(0, -'.wav'.length))) {
    await rm(join(folder, file));
  }
}
const manifest = Object.fromEntries(
  [...clips].map(([id, { audio, sampling_rate }]) => [id, Number((audio.length / sampling_rate).toFixed(3))]),
);
await writeFile(join(folder, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

const reportRate = (name, sentences) => {
  const words = sentences.reduce((sum, { text }) => sum + countWords(text), 0);
  const seconds = sentences.reduce((sum, { id }) => sum + manifest[id], 0);
  console.log(`${name}: ${Math.round((words / seconds) * 60)} words per minute`);
};
for (const scene of storyboard) {
  reportRate(scene.id, scene.narration);
}
reportRate('Film', storyboard.flatMap(scene => scene.narration));
