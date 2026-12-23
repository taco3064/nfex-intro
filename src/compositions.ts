import { inLanguage, LANGUAGES, storyboard } from './storyboard';
import type { Language, SceneId } from './storyboard';
import { frames, ORIENTATIONS } from './theme';
import type { Orientation } from './theme';
import { getSceneFrames, getTotalFrames } from './timing';

/** One composition the project registers: the whole film or one scene, in one language and orientation. */
export type CompositionEntry = {
  readonly id: string;
  readonly language: Language;
  readonly orientation: Orientation;
  /** The scene shown on its own, or null for the whole film. */
  readonly sceneId: SceneId | null;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
};

/** What each language adds to a composition's id. */
export const languageSuffixes: Readonly<Record<Language, string>> = { 'en': '', 'zh-TW': 'ZhTW' };

/** What each orientation adds to a composition's id, after the language. */
const orientationSuffixes: Readonly<Record<Orientation, string>> = { landscape: '', vertical: 'Vertical' };

/**
 * In every language and orientation, the whole film and each scene on its own, such as `Intro`,
 * `IntroZhTWVertical` and `Scene3Vertical`. A vertical composition is exactly as long as its
 * landscape twin: both take their length from the same narration.
 */
export const getCompositions = (): readonly CompositionEntry[] => LANGUAGES.flatMap(language =>
  ORIENTATIONS.flatMap((orientation) => {
    const suffix = `${languageSuffixes[language]}${orientationSuffixes[orientation]}`;
    const { width, height } = frames[orientation];
    const film: CompositionEntry = {
      id: `Intro${suffix}`,
      language,
      orientation,
      sceneId: null,
      durationInFrames: getTotalFrames(language),
      width,
      height,
    };
    const scenes = storyboard.map((scene): CompositionEntry => ({
      id: `${scene.id}${suffix}`,
      language,
      orientation,
      sceneId: scene.id,
      durationInFrames: getSceneFrames(inLanguage(scene, language)),
      width,
      height,
    }));
    return [film, ...scenes];
  }));
