// Downloads the BreezyVoice files on first use and keeps them in node_modules/, which Git ignores.
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { access, mkdir, rename } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

/** Apache-2.0. The revision is pinned, so a later change of the repository cannot change the voice. */
const REPOSITORY = 'gnehs/BreezyVoice-ONNX';
const REVISION = 'ad76c6f99b9fe151545c37305082aa8aa1e40dea';

/** The files the built-in voice needs, with their SHA-256. Voice cloning would need more. */
const FILES = {
  'text_encoder.onnx': 'bd80ef2a03df578642652030218193eb77a5fc020675a29e25cb499cb85dab69',
  'llm_step.onnx': 'e961ff966e8c1e9ef59e283fac9ed0814d18cca99a475564e30a106d1e9e9fc7',
  'flow_encoder.onnx': '3dfe7b51272e257a6c2bd88c9c6320f0163e8713197d9a636e10bbe7bc2acb53',
  'flow_estimator.onnx': 'b877b8e69376b6fc1b1522c839bb1482d184a14c0db54a586d6fdd7d6fa6bc4b',
  'hift.onnx': '590b16b02c91ac4b1d598af136fb2c542ce313acbca2d2fb92524f118107ce42',
  'speech_embedding.f16': '144a0e103f9bed3c516777bd9e440342b31f20e74c22a054a6cea4038e72a348',
  'sos_task.f32': '22026cb2eea2c4ae1124f525f1155f297fdb5b077190b3c1cec408c232071780',
  'tokenizer/multilingual.tiktoken': 'b34b360dbb493e781e479794586d661700670d65564001f23024971d1f2fa126',
  'tokenizer/special_tokens.json': '90b3f7f1c13e1a6653be5441d78d263e6057ec03c676b031e7eada3827792616',
  'voices/female_zh.json': '1b0b12ab0f12cb294dc9fae2506a5d8b10edd820aa08ce319f7592de36cf1045',
  'voices/female_zh.feat.f16': '2e451225a82ea49eb909e1edd078c8db1d0dc1b8327c442ee7aee923ee7663cc',
};

const cache = fileURLToPath(new URL(`../../node_modules/.cache/breezyvoice/${REVISION}/`, import.meta.url));

const exists = path => access(path).then(() => true, () => false);

const download = async (file, path) => {
  const response = await fetch(`https://huggingface.co/${REPOSITORY}/resolve/${REVISION}/${file}`);
  if (!response.ok || !response.body) {
    throw new Error(`Downloading ${file} failed with HTTP ${response.status}.`);
  }
  await mkdir(dirname(path), { recursive: true });
  // The final name appears only once the file is complete and correct.
  const partial = `${path}.partial`;
  const hash = createHash('sha256');
  await pipeline(
    Readable.fromWeb(response.body),
    async function* (chunks) {
      for await (const chunk of chunks) {
        hash.update(chunk);
        yield chunk;
      }
    },
    createWriteStream(partial),
  );
  if (hash.digest('hex') !== FILES[file]) {
    throw new Error(`${file} was downloaded with unexpected content. Run the command again.`);
  }
  await rename(partial, path);
};

/** Makes sure every model file is in the cache and returns a function from file name to path. */
export const prepareModelFiles = async () => {
  for (const file of Object.keys(FILES)) {
    const path = join(cache, file);
    if (!await exists(path)) {
      console.log(`Downloading ${file}`);
      await download(file, path);
    }
  }
  return file => join(cache, file);
};
