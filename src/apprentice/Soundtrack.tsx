import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Language } from '../storyboard';
import {
  APPRENTICE_VOICE_VOLUME,
  getApprenticeEffectsVolume,
  getApprenticeLineRange,
  getApprenticeMusicVolume,
} from './mix';
import { apprenticeLineTimings } from './timing';

/** The music and the effects, which both languages share. They step back while a line is spoken. */
const MusicAndEffects: FC<{ readonly language: Language }> = ({ language }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Audio
        name="Music"
        src={staticFile('apprentice/music.wav')}
        volume={getApprenticeMusicVolume(frame, language)}
      />
      <Audio
        name="Effects"
        src={staticFile('apprentice/effects.wav')}
        volume={getApprenticeEffectsVolume(frame, language)}
      />
    </>
  );
};

/** The film's voices in one language, each line at its time, over the music and the effects. */
export const Soundtrack: FC<{ readonly language: Language }> = ({ language }) => (
  <>
    <MusicAndEffects language={language} />
    {apprenticeLineTimings.map((line) => {
      const { start, end } = getApprenticeLineRange(line, language);
      return (
        <Sequence key={line.id} name={`Voice: ${line.id}`} layout="none" from={start} durationInFrames={end - start}>
          <Audio src={staticFile(`apprentice/${language}/${line.id}.wav`)} volume={APPRENTICE_VOICE_VOLUME} />
        </Sequence>
      );
    })}
  </>
);
