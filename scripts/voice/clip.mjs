// What every narration clip needs, whichever engine spoke it.

/** Samples at or below this level count as silence. */
const SILENCE_LEVEL = 0.003;
/** Silence kept before and after the speech, so its first and last sounds are not cut. */
const MARGIN_SECONDS = 0.05;

/** Cuts the engine's silence off both ends; with it, captions would appear before their words. */
export const trim = ({ audio, sampleRate }, id) => {
  const isSpeech = sample => Math.abs(sample) > SILENCE_LEVEL;
  const first = audio.findIndex(isSpeech);
  if (first === -1) {
    throw new Error(`The voice engine returned no speech for "${id}".`);
  }
  const margin = Math.round(MARGIN_SECONDS * sampleRate);
  return {
    audio: audio.slice(Math.max(0, first - margin), audio.findLastIndex(isSpeech) + 1 + margin),
    sampleRate,
  };
};

const BYTES_PER_SAMPLE = 4;

/** A mono WAV file of 32-bit floats with a 44-byte header. */
export const toWav = ({ audio, sampleRate }) => {
  const dataBytes = audio.length * BYTES_PER_SAMPLE;
  const wav = Buffer.alloc(44 + dataBytes);
  wav.write('RIFF', 0, 'latin1');
  wav.writeUInt32LE(36 + dataBytes, 4);
  wav.write('WAVEfmt ', 8, 'latin1');
  wav.writeUInt32LE(16, 16); // length of the format block
  wav.writeUInt16LE(3, 20); // format: float
  wav.writeUInt16LE(1, 22); // channels
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * BYTES_PER_SAMPLE, 28);
  wav.writeUInt16LE(BYTES_PER_SAMPLE, 32);
  wav.writeUInt16LE(BYTES_PER_SAMPLE * 8, 34);
  wav.write('data', 36, 'latin1');
  wav.writeUInt32LE(dataBytes, 40);
  audio.forEach((sample, index) => wav.writeFloatLE(sample, 44 + index * BYTES_PER_SAMPLE));
  return wav;
};
