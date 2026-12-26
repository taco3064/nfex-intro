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

/**
 * Turns down only the clips that are too loud, each on its own, so a clip comes out the same
 * whichever others are generated with it.
 */
export const level = clips => clips.map((clip) => {
  const peak = clip.audio.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
  return peak > MAX_PEAK
    ? { ...clip, audio: clip.audio.map(sample => sample * (MAX_PEAK / peak)) }
    : clip;
});
