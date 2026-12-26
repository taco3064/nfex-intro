import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import { LOGO_SOUND_VOLUME } from '../mix';
import type { Language } from '../storyboard';
import { getMenuBedVolume } from './mix';
import { getMenuLogoCueFrame } from './timing';

const MusicBed: FC<{ readonly language: Language }> = ({ language }) => (
  <Audio
    name="Music bed"
    src={staticFile(`music/bed-menu-short-${language}.wav`)}
    volume={getMenuBedVolume(useCurrentFrame(), language)}
  />
);

/** The language's own music bed, quieter while the voice speaks, and the one logo sound, when the end logo arrives. */
export const MenuSoundtrack: FC<{ readonly language: Language }> = ({ language }) => (
  <>
    <MusicBed language={language} />
    <Sequence name="Logo sound" layout="none" from={getMenuLogoCueFrame(language)}>
      <Audio src={staticFile('music/logo-outro.wav')} volume={LOGO_SOUND_VOLUME} />
    </Sequence>
  </>
);
