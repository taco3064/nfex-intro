export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Overlap between two neighbouring scenes in the film. */
export const TRANSITION_FRAMES = 12;

export type SceneId = 'Scene1' | 'Scene2' | 'Scene3' | 'Scene4' | 'Scene5' | 'Scene6' | 'Scene7';

export type Sentence = {
  /** Also names the voice clip: public/voice/<id>.wav. */
  readonly id: string;
  readonly text: string;
};

export type Scene = {
  readonly id: SceneId;
  readonly title: string;
  readonly seconds: number;
  readonly narration: readonly Sentence[];
  /** The sentence the Nibfin logo arrives with, in the scenes that show it. */
  readonly logoSentenceId?: string;
};

/** The film's scenes in order. The film is exactly as long as their lengths added up. */
export const storyboard: readonly Scene[] = [
  {
    id: 'Scene1',
    title: 'Hook',
    seconds: 8.2,
    narration: [
      { id: 'scene1-1', text: 'Close the chat.' },
      { id: 'scene1-2', text: 'Your project keeps moving.' },
      { id: 'scene1-3', text: 'Nibfin carries it from plan to merged, verified code.' },
    ],
    logoSentenceId: 'scene1-3',
  },
  {
    id: 'Scene2',
    title: 'Proposal',
    seconds: 10,
    narration: [
      { id: 'scene2-1', text: 'Your project starts as a Proposal.' },
      { id: 'scene2-2', text: 'Every rule gets a number, and every change follows one.' },
      { id: 'scene2-3', text: 'One source of truth.' },
    ],
  },
  {
    id: 'Scene3',
    title: 'Plan in chat',
    seconds: 12,
    narration: [
      { id: 'scene3-1', text: 'Describe your project in a chat.' },
      { id: 'scene3-2', text: 'Nibfin splits the work into Issues, each small enough to check.' },
      { id: 'scene3-3', text: 'Blocked by arrows decide the order.' },
    ],
  },
  {
    id: 'Scene4',
    title: 'Your station builds',
    seconds: 12,
    narration: [
      { id: 'scene4-1', text: 'Your station picks up each Issue.' },
      { id: 'scene4-2', text: 'It shapes, delivers, reviews, and merges the work.' },
      { id: 'scene4-3', text: 'The work runs on your machine, with your own Claude subscription.' },
    ],
  },
  {
    id: 'Scene5',
    title: 'Verify after merge',
    seconds: 12,
    narration: [
      { id: 'scene5-1', text: 'After each merge, Nibfin runs your tests and deployment again.' },
      { id: 'scene5-2', text: 'If a run fails, a fix Issue finds its owner.' },
      { id: 'scene5-3', text: 'The fix follows the same flow.' },
    ],
  },
  {
    id: 'Scene6',
    title: 'When it needs you',
    seconds: 10,
    narration: [
      { id: 'scene6-1', text: 'Some choices are yours.' },
      { id: 'scene6-2', text: 'Nibfin marks the Issue pending and asks one clear question.' },
      { id: 'scene6-3', text: 'You answer, and work continues.' },
    ],
  },
  {
    id: 'Scene7',
    title: 'Outro',
    seconds: 11,
    narration: [
      { id: 'scene7-1', text: 'This is Nibfin.' },
      { id: 'scene7-2', text: 'Hand over the whole project, not a task.' },
      { id: 'scene7-3', text: 'Start with your own repository today.' },
    ],
    logoSentenceId: 'scene7-1',
  },
];

export const getScene = (id: SceneId): Scene => {
  const scene = storyboard.find(candidate => candidate.id === id);
  if (!scene) {
    throw new Error(`The storyboard has no scene "${id}".`);
  }
  return scene;
};
