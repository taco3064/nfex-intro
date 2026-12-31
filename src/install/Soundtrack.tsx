import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Language } from '../storyboard';
import {
  INSTALL_VOICE_VOLUME,
  getInstallEffectsVolume,
  getInstallLineRange,
  getInstallMusicVolume,
} from './mix';
import { installLineTimings } from './timing';

/** The music and the effects, which both languages share. They step back while a line is spoken. */
const MusicAndEffects: FC<{ readonly language: Language }> = ({ language }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Audio
        name="Music"
        src={staticFile('install/music.wav')}
        volume={getInstallMusicVolume(frame, language)}
      />
      <Audio
        name="Effects"
        src={staticFile('install/effects.wav')}
        volume={getInstallEffectsVolume(frame, language)}
      />
    </>
  );
};

/** The film's voices in one language, each line at its time, over the music and the effects. */
export const Soundtrack: FC<{ readonly language: Language }> = ({ language }) => (
  <>
    <MusicAndEffects language={language} />
    {installLineTimings.map((line) => {
      const { start, end } = getInstallLineRange(line, language);
      return (
        <Sequence key={line.id} name={`Voice: ${line.id}`} layout="none" from={start} durationInFrames={end - start}>
          <Audio src={staticFile(`install/${language}/${line.id}.wav`)} volume={INSTALL_VOICE_VOLUME} />
        </Sequence>
      );
    })}
  </>
);
