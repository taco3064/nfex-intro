// The Traditional Chinese voice: BreezyVoice (Taiwanese accent) on the CPU with onnxruntime-node.
//
// The model works in stages. A language model turns the text into speech tokens, one at a time.
// A flow-matching model turns the tokens into a mel spectrogram, starting from noise. A vocoder
// turns the spectrogram into samples. All stages imitate a short prompt clip, the voice.
import { readFile } from 'node:fs/promises';
import { InferenceSession, Tensor } from 'onnxruntime-node';
import { createTokenizer } from './breezy-tokenizer.mjs';
import { prepareModelFiles } from './model-files.mjs';
import { createNoise, createRandom, fromHalf, toHalf } from './numbers.mjs';

/** The one voice of the whole film: synthetic, made with voice design, not a recording of a person. */
const VOICE = 'female_zh';
/** Below 1 is slower. Chosen so every scene is spoken at 200 to 260 characters per minute. */
const SPEED = 0.92;

/**
 * Each sentence's random seed. Some seeds give a clip with wrong words or an unclear product
 * name, so these were picked by checking several takes with speech recognition. A sentence that
 * is not listed uses the default. To replace one bad clip, change only its seed.
 */
const SEEDS = {
  'scene1-1': 2,
  'scene1-2': 2,
  'scene1-3': 4,
  'scene2-3': 2,
  'scene3-1': 2,
  'scene4-1': 2,
  'scene4-3': 2,
  'scene5-1': 2,
  'scene5-2': 5,
  'scene6-1': 2,
  'scene6-2': 2,
  'scene7-1': 4,
  'scene7-2': 2,
  'menu-chat': 8,
  'menu-dishes': 6,
  'menu-review': 2,
  'menu-end': 6,
};
const DEFAULT_SEED = 1;

/**
 * How some names and numbers are written for the model only, because it reads these spellings more
 * clearly. The number is written in Chinese, without the spaces around it, so it is read in Chinese.
 */
const RESPELLINGS = [
  [/\bNibfin\b/g, 'Nib fin'],
  [/\bIssue\b/g, 'issue'],
  [/\bClaude\b/g, 'klaud'],
  [/ ?\b25\b ?/g, '二十五'],
];

/** The clips' average level, the same as that of the English clips (-22 dB below full scale). */
const TARGET_RMS = 10 ** (-22 / 20);
/** The loudest sample any clip may have. */
const MAX_PEAK = 0.95;

/** How onnxruntime runs every model. */
const SESSION_OPTIONS = {
  // More threads were not faster on a machine with six cores.
  intraOpNumThreads: 3,
  // Waiting threads would otherwise keep the CPU busy, which made runs on a shared machine much slower.
  extra: { session: { intra_op: { allow_spinning: '0' } } },
  // Errors only. The models cause many warnings about unused constants.
  logSeverityLevel: 3,
};

const SAMPLE_RATE = 22050;
/** Samples per frame of the mel spectrogram. */
const HOP = 256;
const MEL_BANDS = 80;
const TOKENS_PER_SECOND = 50;

/** Size of the language model's input vectors. */
const WIDTH = 1024;
const LAYERS = 14;
/** The speech token that ends the sentence. */
const END_TOKEN = 4096;
/** The next speech token is drawn from this many of the likeliest ones. */
const TOP_K = 25;
/** Fewer or more speech tokens per text token than this are not a plausible reading. */
const MIN_TOKEN_RATIO = 3;
const MAX_TOKEN_RATIO = 30;

const FLOW_STEPS = 10;
/** How strongly the flow is pushed towards the text and voice (classifier-free guidance). */
const GUIDANCE = 0.7;

/** The language model's memory of earlier tokens: its input and output names. */
const PAST = Array.from({ length: LAYERS }, (_, layer) => [`past_key_${layer}`, `past_value_${layer}`]).flat();
const PRESENT = PAST.map(name => name.replace('past', 'present'));

const toInt64Tensor = values => new Tensor('int64', BigInt64Array.from(values, BigInt), [1, values.length]);
const toFloatTensor = (values, shape) => new Tensor('float32', values, shape);

/** Copies the file into memory of its own, because a Buffer may start at an address the array cannot. */
const readNumbers = async (path, ArrayType) => new ArrayType(new Uint8Array(await readFile(path)).buffer);

/** Draws the next speech token at random from the likeliest ones, weighted by their probability. */
const sampleToken = (logProbabilities, mayEnd, random) => {
  const likeliest = [...logProbabilities.keys()]
    .filter(token => mayEnd || token !== END_TOKEN)
    .sort((a, b) => logProbabilities[b] - logProbabilities[a])
    .slice(0, TOP_K);
  const weights = likeliest.map(token => Math.exp(logProbabilities[token]));
  let rest = random() * weights.reduce((sum, weight) => sum + weight, 0);
  return likeliest.find((_, index) => (rest -= weights[index]) <= 0) ?? likeliest[likeliest.length - 1];
};

/**
 * Changes the spectrogram's length by linear interpolation, which changes the speed but not the
 * pitch. CosyVoice, whose design BreezyVoice follows, sets its speed the same way.
 */
const stretch = ({ mel, frames }, speed) => {
  const stretchedFrames = Math.floor(frames / speed);
  const stretched = new Float32Array(MEL_BANDS * stretchedFrames);
  for (let frame = 0; frame < stretchedFrames; frame += 1) {
    const position = Math.min(Math.max((frame + 0.5) * (frames / stretchedFrames) - 0.5, 0), frames - 1);
    const before = Math.floor(position);
    const after = Math.min(before + 1, frames - 1);
    for (let band = 0; band < MEL_BANDS; band += 1) {
      const start = mel[band * frames + before];
      const end = mel[band * frames + after];
      stretched[band * stretchedFrames + frame] = start + (end - start) * (position - before);
    }
  }
  return { mel: stretched, frames: stretchedFrames };
};

/**
 * Loads the model and returns a function that speaks one sentence. Without a seed it uses the
 * sentence's own; passing one tries another reading.
 */
export const load = async () => {
  const pathOf = await prepareModelFiles();
  const readJson = async file => JSON.parse(await readFile(pathOf(file), 'utf8'));

  const encode = createTokenizer(
    await readFile(pathOf('tokenizer/multilingual.tiktoken'), 'utf8'),
    await readJson('tokenizer/special_tokens.json'),
  );
  const speechEmbedding = await readNumbers(pathOf('speech_embedding.f16'), Uint16Array);
  const startAndTask = await readNumbers(pathOf('sos_task.f32'), Float32Array);
  const startEmbedding = startAndTask.subarray(0, WIDTH);
  const taskEmbedding = startAndTask.subarray(WIDTH);
  const voice = await readJson(`voices/${VOICE}.json`);
  const voiceMel = Float32Array.from(await readNumbers(pathOf(`voices/${VOICE}.feat.f16`), Uint16Array), fromHalf);

  const createSession = (file, options) => InferenceSession.create(pathOf(file), { ...SESSION_OPTIONS, ...options });
  // onnxruntime 1.21 crashes the process when it optimizes this one model while loading it.
  const textEncoder = await createSession('text_encoder.onnx', { graphOptimizationLevel: 'disabled' });
  const languageModel = await createSession('llm_step.onnx');
  const flowEncoder = await createSession('flow_encoder.onnx');
  const flowEstimator = await createSession('flow_estimator.onnx');
  const vocoder = await createSession('hift.onnx');

  const embeddingOf = token => speechEmbedding.slice(token * WIDTH, (token + 1) * WIDTH);

  const createSpeechTokens = async (id, text, random) => {
    const textTokens = encode(text);
    const allText = [...voice.prompt_text, ...textTokens];
    const { text_emb: textEmbedding } = await textEncoder.run({ text: toInt64Tensor(allText) });

    // The model reads: start, speaker, the prompt's text and ours, task, the prompt's speech.
    const vectors = [startEmbedding, voice.llm_spk, textEmbedding.data, taskEmbedding]
      .flatMap(values => Array.from(values, toHalf));
    const prompt = voice.prompt_speech_token;
    const prefix = new Uint16Array(vectors.length + prompt.length * WIDTH);
    prefix.set(vectors);
    prompt.forEach((token, index) => prefix.set(embeddingOf(token), vectors.length + index * WIDTH));

    // The first run reads the whole prefix. Each later run reads one token and remembers the rest.
    let memory = Object.fromEntries(
      PAST.map(name => [name, new Tensor('float16', new Uint16Array(0), [1, 16, 0, 64])]),
    );
    let input = prefix;
    const speechTokens = [];
    while (speechTokens.length <= textTokens.length * MAX_TOKEN_RATIO) {
      const result = await languageModel.run({
        xs: new Tensor('float16', input, [1, input.length / WIDTH, WIDTH]),
        ...memory,
      });
      memory = Object.fromEntries(PAST.map((name, index) => [name, result[PRESENT[index]]]));
      const mayEnd = speechTokens.length >= textTokens.length * MIN_TOKEN_RATIO;
      const token = sampleToken(Float32Array.from(result.logp.data, fromHalf), mayEnd, random);
      if (token === END_TOKEN) {
        return speechTokens;
      }
      speechTokens.push(token);
      input = embeddingOf(token);
    }
    throw new Error(`BreezyVoice did not finish "${id}". Give the sentence another seed.`);
  };

  /** Turns speech tokens into the spectrogram of the new speech, without the prompt's part. */
  const createMel = async (speechTokens, random) => {
    const promptFrames = voice.prompt_frames;
    const frames = Math.floor((speechTokens.length / TOKENS_PER_SECOND) * SAMPLE_RATE / HOP);
    const allFrames = promptFrames + frames;
    const size = MEL_BANDS * allFrames;
    const { mu, spks } = await flowEncoder.run({
      token: toInt64Tensor([...voice.prompt_speech_token, ...speechTokens]),
      embedding: toFloatTensor(Float32Array.from(voice.embedding), [1, voice.embedding.length]),
      // The model uses only the length of this input.
      frame_ref: toFloatTensor(new Float32Array(allFrames), [allFrames]),
    });

    // Every step runs a batch of two: one row guided by text and voice, one row of zeros without.
    const withUnguidedRow = (values) => {
      const batch = new Float32Array(values.length * 2);
      batch.set(values);
      return batch;
    };
    const promptMel = new Float32Array(size);
    for (let band = 0; band < MEL_BANDS; band += 1) {
      promptMel.set(voiceMel.subarray(band * promptFrames, (band + 1) * promptFrames), band * allFrames);
    }
    const constantInputs = {
      mask: toFloatTensor(new Float32Array(2 * allFrames).fill(1), [2, 1, allFrames]),
      mu: toFloatTensor(withUnguidedRow(mu.data), [2, MEL_BANDS, allFrames]),
      spks: toFloatTensor(withUnguidedRow(spks.data), [2, MEL_BANDS]),
      cond: toFloatTensor(withUnguidedRow(promptMel), [2, MEL_BANDS, allFrames]),
    };

    // Moves from noise to speech in small steps, which start short and get longer.
    const timeAt = step => 1 - Math.cos((step / FLOW_STEPS) * 0.5 * Math.PI);
    const state = createNoise(size, random);
    for (let step = 0; step < FLOW_STEPS; step += 1) {
      const time = timeAt(step);
      const batch = new Float32Array(2 * size);
      batch.set(state);
      batch.set(state, size);
      const { dphi } = await flowEstimator.run({
        ...constantInputs,
        x: toFloatTensor(batch, [2, MEL_BANDS, allFrames]),
        t: toFloatTensor(new Float32Array([time, time]), [2]),
      });
      const direction = dphi.data;
      const stepLength = timeAt(step + 1) - time;
      for (let index = 0; index < size; index += 1) {
        state[index] += stepLength * ((1 + GUIDANCE) * direction[index] - GUIDANCE * direction[size + index]);
      }
    }

    const mel = new Float32Array(MEL_BANDS * frames);
    for (let band = 0; band < MEL_BANDS; band += 1) {
      mel.set(state.subarray(band * allFrames + promptFrames, (band + 1) * allFrames), band * frames);
    }
    return { mel, frames };
  };

  const createAudio = async ({ mel, frames }, random) => {
    const { wav } = await vocoder.run({
      mel: toFloatTensor(mel, [1, MEL_BANDS, frames]),
      phase: toFloatTensor(Float32Array.from({ length: 9 }, () => (random() * 2 - 1) * Math.PI), [1, 9, 1]),
      noise: toFloatTensor(createNoise(HOP * frames, random), [1, 1, HOP * frames]),
    });
    return Float32Array.from(wav.data);
  };

  return async ({ id, text }, seed = SEEDS[id] ?? DEFAULT_SEED) => {
    const random = createRandom(seed);
    const respelled = RESPELLINGS.reduce((result, [name, spelling]) => result.replace(name, spelling), text);
    const speechTokens = await createSpeechTokens(id, respelled, random);
    const mel = stretch(await createMel(speechTokens, random), SPEED);
    return { audio: await createAudio(mel, random), sampleRate: SAMPLE_RATE };
  };
};

/** Brings every clip to the same average level; the model's own output is quieter than the English clips. */
export const level = clips => clips.map((clip) => {
  const rms = Math.sqrt(clip.audio.reduce((sum, sample) => sum + sample ** 2, 0) / clip.audio.length);
  const peak = clip.audio.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
  const factor = Math.min(TARGET_RMS / rms, MAX_PEAK / peak);
  return { ...clip, audio: clip.audio.map(sample => sample * factor) };
});
