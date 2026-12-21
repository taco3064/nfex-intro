import type { SentenceTiming } from '../../timing';

/** How long each movement takes, in frames. */
export const durations = {
  enter: 14,
  exit: 10,
  /** The bubble opening for the question, then for the shorter answer. */
  questionGrowth: 18,
  answerGrowth: 10,
  connector: 18,
  pulse: 14,
  finish: 14,
} as const;

/** The scene's turning points, as frames relative to its start. */
export type Beats = {
  /** The statement enters and the person lights up. */
  readonly statement: number;
  /** The label lands on the Issue and work stops. */
  readonly pending: number;
  /** The bubble opens to show the question. */
  readonly question: number;
  /** A line runs from the question to the person. */
  readonly connector: number;
  /** The person's reply runs back and the chosen answer opens. */
  readonly answer: number;
  /** The label leaves and work moves again. */
  readonly resume: number;
  /** Work reaches the end of its line. */
  readonly finish: number;
};

/** The longest the picture may rest at the end: 3 seconds. */
const MAX_REST_FRAMES = 90;

const within = ({ start, end }: SentenceTiming, fraction: number): number =>
  Math.round(start + (end - start) * fraction);

/** Ties every beat to the scene's three sentences, so new voice clips move the picture with them. */
export const getBeats = (sentences: readonly SentenceTiming[], sceneFrames: number): Beats => {
  if (sentences.length !== 3) {
    throw new Error(`Scene 6 is animated to three sentences, not ${sentences.length}.`);
  }
  const [choices, asks, answers] = sentences;
  // The closing movement has to be over by the last frame, which the film holds during the transition.
  const latestFinish = sceneFrames - 1 - durations.finish;
  return {
    statement: choices.start,
    pending: asks.start,
    question: within(asks, 0.25),
    connector: within(asks, 0.6),
    answer: answers.start,
    resume: within(answers, 0.5),
    finish: Math.min(Math.max(answers.end, sceneFrames - MAX_REST_FRAMES), latestFinish),
  };
};
