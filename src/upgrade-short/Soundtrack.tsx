import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Language } from '../storyboard';
import {
  UPGRADE_VOICE_VOLUME,
  getUpgradeEffectsVolume,
  getUpgradeLineRange,
  getUpgradeMusicVolume,
} from './mix';
import { upgradeLineTimings } from './timing';

/** The score and the effects, which both languages share. They step back while a line is spoken. */
const MusicAndEffects: FC<{ readonly language: Language }> = ({ language }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Audio
        name="Music"
        src={staticFile('upgrade-short/music.wav')}
        volume={getUpgradeMusicVolume(frame, language)}
      />
      <Audio
        name="Effects"
        src={staticFile('upgrade-short/effects.wav')}
        volume={getUpgradeEffectsVolume(frame, language)}
      />
    </>
  );
};

/** The film's voices in one language, each line at its time, over the music and the effects. */
export const Soundtrack: FC<{ readonly language: Language }> = ({ language }) => (
  <>
    <MusicAndEffects language={language} />
    {upgradeLineTimings.map((line) => {
      const { start, end } = getUpgradeLineRange(line, language);
      return (
        <Sequence key={line.id} name={`Voice: ${line.id}`} layout="none" from={start} durationInFrames={end - start}>
          <Audio src={staticFile(`upgrade-short/${language}/${line.id}.wav`)} volume={UPGRADE_VOICE_VOLUME} />
        </Sequence>
      );
    })}
  </>
);
