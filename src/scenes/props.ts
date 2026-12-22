import type { Language } from '../storyboard';
import type { Orientation } from '../theme';

/** What every scene component is given: the film's language and the frame it is laid out for. */
export type SceneProps = { readonly language: Language; readonly orientation: Orientation };
