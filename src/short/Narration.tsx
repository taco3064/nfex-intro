import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile } from 'remotion';
import { Caption } from '../components/Narration';
import { NARRATION_VOLUME } from '../mix';
import type { Language } from '../storyboard';
import { getShortSentenceTimings } from './timing';

/**
 * The short's voice: each of its sentences' committed clip with the sentence as its caption, in
 * one Sequence so the caption shows exactly while the clip plays.
 */
export const ShortNarration: FC<{ readonly language: Language }> = ({ language }) =>
  getShortSentenceTimings(language).map(({ id, text, start, end }) => (
    <Sequence key={id} name={text} from={start} durationInFrames={end - start}>
      <Audio src={staticFile(`voice/${language}/${id}.wav`)} volume={NARRATION_VOLUME} />
      <Caption text={text} orientation="vertical" />
    </Sequence>
  ));
