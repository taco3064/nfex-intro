// Generates one narration clip per storyboard sentence into public/voice/<language>/, plus
// manifest.json with each clip's length and the fingerprint of its sentence. The clips are
// committed; rendering only plays them. `npm run voice -- <language>` generates one language,
// and without a language it generates all of them.
import './voice/hide-float16array.mjs';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getFingerprint } from '../src/fingerprint.ts';
import { getNarration, LANGUAGES, storyboard } from '../src/storyboard.ts';
import { countChineseWords, countWords } from '../src/timing.ts';
import { toWav, trim } from './voice/clip.mjs';

/** Each engine is loaded only when its language is generated, because its model is large. */
const VOICES = {
  'en': { loadEngine: () => import('./voice/kokoro.mjs'), count: countWords },
  'zh-TW': { loadEngine: () => import('./voice/breezyvoice.mjs'), count: countChineseWords },
};

const generate = async (language) => {
  const { loadEngine, count } = VOICES[language];
  const scenes = storyboard.map(scene => ({ id: scene.id, narration: getNarration(scene, language) }));
  const sentences = scenes.flatMap(({ narration }) => narration);

  // Everything is generated in memory first, so a failure leaves the existing clips alone.
  const { load, level } = await loadEngine();
  const speak = await load();
  const spoken = [];
  for (const sentence of sentences) {
    spoken.push(trim(await speak(sentence), sentence.id));
    console.log(`${language} ${sentence.id}: ${sentence.text}`);
  }
  const clips = level(spoken);

  const folder = fileURLToPath(new URL(`../public/voice/${language}/`, import.meta.url));
  await mkdir(folder, { recursive: true });
  const manifest = {};
  for (const [index, { id, text }] of sentences.entries()) {
    const { audio, sampleRate } = clips[index];
    await writeFile(join(folder, `${id}.wav`), toWav(clips[index]));
    manifest[id] = {
      seconds: Number((audio.length / sampleRate).toFixed(3)),
      fingerprint: getFingerprint(text),
    };
  }
  for (const file of await readdir(folder)) {
    if (file.endsWith('.wav') && !(file.slice(0, -'.wav'.length) in manifest)) {
      await rm(join(folder, file));
    }
  }
  await writeFile(join(folder, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  const reportRate = (name, narration) => {
    const words = narration.reduce((sum, { text }) => sum + count(text), 0);
    const seconds = narration.reduce((sum, { id }) => sum + manifest[id].seconds, 0);
    console.log(`${language} ${name}: ${Math.round((words / seconds) * 60)} words per minute`);
  };
  for (const { id, narration } of scenes) {
    reportRate(id, narration);
  }
  reportRate('Film', sentences);
};

const requested = process.argv.slice(2);
if (requested.length > 1 || requested.some(language => !LANGUAGES.includes(language))) {
  throw new Error(`Name one language (${LANGUAGES.join(' or ')}), or none for all of them.`);
}
for (const language of requested.length === 0 ? LANGUAGES : requested) {
  await generate(language);
}
