// Generates the narration clips in public/voice/<language>/, one per sentence, plus manifest.json
// with each clip's length and the fingerprint of its sentence. The clips are committed; rendering
// only plays them. Only clips that are missing or out of date are generated:
//   npm run voice                      every language
//   npm run voice -- en                one language
//   npm run voice -- en menu-case      one language, and the named sentences even if they are current
import './voice/hide-float16array.mjs';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getFingerprint } from '../src/fingerprint.ts';
import { getClipSentences, getMenuNarration, getNarration, MENU_PARTS, storyboard } from '../src/storyboard.ts';
import { countChineseWords, countWords } from '../src/timing.ts';
import { chooseSentences, getWavSeconds, parseVoiceArguments } from '../src/voice-clips.ts';
import { parseVoiceClips } from '../voice-manifest.config.ts';
import { toWav, trim } from './voice/clip.mjs';

/** Each engine is loaded only when its language has clips to generate, because its model is large. */
const VOICES = {
  'en': { loadEngine: () => import('./voice/kokoro.mjs'), count: countWords },
  'zh-TW': { loadEngine: () => import('./voice/breezyvoice.mjs'), count: countChineseWords },
};

/** Speaks the sentences and returns their clips by sentence id. */
const speakAll = async (sentences, language) => {
  const { load, level } = await VOICES[language].loadEngine();
  const speak = await load();
  const spoken = [];
  for (const sentence of sentences) {
    spoken.push(trim(await speak(sentence), sentence.id));
    console.log(`${language} ${sentence.id}: ${sentence.text}`);
  }
  const clips = level(spoken);
  return new Map(sentences.map(({ id }, index) => [id, clips[index]]));
};

const reportRates = (language, manifest) => {
  const reportRate = (name, narration) => {
    const words = narration.reduce((sum, { text }) => sum + VOICES[language].count(text), 0);
    const seconds = narration.reduce((sum, { id }) => sum + manifest[id].seconds, 0);
    console.log(`${language} ${name}: ${Math.round((words / seconds) * 60)} words per minute`);
  };
  const scenes = storyboard.map(scene => ({ id: scene.id, narration: getNarration(scene, language) }));
  for (const { id, narration } of scenes) {
    reportRate(id, narration);
  }
  reportRate('Film', scenes.flatMap(({ narration }) => narration));
  const menuNarration = getMenuNarration(language);
  if (menuNarration.length === MENU_PARTS.length) {
    reportRate('Menu case Short', menuNarration);
  }
};

const generate = async (language, named) => {
  const sentences = getClipSentences(language);
  const folder = fileURLToPath(new URL(`../public/voice/${language}/`, import.meta.url));
  const manifestPath = join(folder, 'manifest.json');
  await mkdir(folder, { recursive: true });

  const oldJson = existsSync(manifestPath) ? await readFile(manifestPath, 'utf8') : '{}';
  const oldManifest = parseVoiceClips(oldJson);
  const wavSeconds = new Map();
  for (const file of await readdir(folder)) {
    if (file.endsWith('.wav')) {
      wavSeconds.set(file.slice(0, -'.wav'.length), getWavSeconds(await readFile(join(folder, file))));
    }
  }

  const chosen = chooseSentences(sentences, oldManifest, wavSeconds, named);
  if (chosen.length === 0) {
    console.log(`${language}: every clip is up to date.`);
  }
  // Everything is generated in memory first, so a failure leaves the existing clips alone.
  const clips = chosen.length === 0 ? new Map() : await speakAll(chosen, language);

  const manifest = {};
  for (const { id, text } of sentences) {
    const clip = clips.get(id);
    if (clip) {
      await writeFile(join(folder, `${id}.wav`), toWav(clip));
    }
    manifest[id] = clip
      ? { seconds: Number((clip.audio.length / clip.sampleRate).toFixed(3)), fingerprint: getFingerprint(text) }
      : oldManifest[id];
  }
  for (const id of wavSeconds.keys()) {
    if (!(id in manifest)) {
      await rm(join(folder, `${id}.wav`));
    }
  }
  const json = `${JSON.stringify(manifest, null, 2)}\n`;
  if (json !== oldJson) {
    // Renaming replaces the manifest in one step, so an interrupted run never leaves half of it.
    await writeFile(`${manifestPath}.tmp`, json);
    await rename(`${manifestPath}.tmp`, manifestPath);
  }
  reportRates(language, manifest);
};

const { languages, named } = parseVoiceArguments(process.argv.slice(2));
for (const language of languages) {
  await generate(language, named);
}
