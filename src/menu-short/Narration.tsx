import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile } from 'remotion';
import { NARRATION_VOLUME } from '../mix';
import type { Language } from '../storyboard';
import { getMenuPartTimings, getMenuSentenceTiming } from './timing';

/** The film's voice: each part's committed clip. It has no captions, because every part's own texts say the same. */
export const MenuNarration: FC<{ readonly language: Language }> = ({ language }) =>
  getMenuPartTimings(language).map(({ id: part, from }) => {
    const { id, text, start, end } = getMenuSentenceTiming(part, language);
    return (
      <Sequence key={id} name={text} layout="none" from={from + start} durationInFrames={end - start}>
        <Audio src={staticFile(`voice/${language}/${id}.wav`)} volume={NARRATION_VOLUME} />
      </Sequence>
    );
  });
