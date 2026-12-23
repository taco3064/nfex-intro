import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import { LOGO_SOUND_VOLUME } from '../mix';
import type { Language } from '../storyboard';
import { getShortBedVolume } from './mix';
import { getShortLogoCueFrame } from './timing';

const MusicBed: FC<{ readonly language: Language }> = ({ language }) => (
  <Audio
    name="Music bed"
    src={staticFile(`music/bed-short-${language}.wav`)}
    volume={getShortBedVolume(useCurrentFrame(), language)}
  />
);

/** The short's own music bed, quieter while the voice speaks, and the one logo sound, when the end logo arrives. */
export const ShortSoundtrack: FC<{ readonly language: Language }> = ({ language }) => (
  <>
    <MusicBed language={language} />
    <Sequence name="Logo sound" layout="none" from={getShortLogoCueFrame(language)}>
      <Audio src={staticFile('music/logo-outro.wav')} volume={LOGO_SOUND_VOLUME} />
    </Sequence>
  </>
);
