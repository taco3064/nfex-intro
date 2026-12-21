// The English voice: Kokoro-82M through kokoro-js.
import { KokoroTTS } from 'kokoro-js';

const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
/** The one voice of the whole film. */
const VOICE = 'af_heart';
/** Kokoro's speed factor, chosen so every scene is spoken at 140 to 170 words per minute. */
const SPEED = 0.83;

/** The loudest sample any clip may have; Kokoro sometimes goes above full scale. */
const MAX_PEAK = 0.95;

/** Loads the model and returns a function that speaks one sentence. */
export const load = async () => {
  const tts = await KokoroTTS.from_pretrained(MODEL, { dtype: 'fp32', device: 'cpu' });
  return async ({ text }) => {
    const { audio, sampling_rate: sampleRate } = await tts.generate(text, { voice: VOICE, speed: SPEED });
    return { audio, sampleRate };
  };
};

/** One factor for all clips prevents clipping and keeps their loudness relative to each other. */
export const level = (clips) => {
  const peak = clips.reduce(
    (highest, { audio }) => audio.reduce((max, sample) => Math.max(max, Math.abs(sample)), highest),
    0,
  );
  return peak > MAX_PEAK
    ? clips.map(clip => ({ ...clip, audio: clip.audio.map(sample => sample * (MAX_PEAK / peak)) }))
    : clips;
};
