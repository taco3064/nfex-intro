import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile } from 'remotion';
import { MENU_LOGO_CUE_FRAME } from './timing';

/** Full volume, because this film has no narration the music would have to make room for. */
const BED_VOLUME = 1;

const LOGO_SOUND_VOLUME = 0.7;

/** The music bed both languages share, and the one logo sound, when the end logo arrives. */
export const MenuSoundtrack: FC = () => (
  <>
    <Audio name="Music bed" src={staticFile('music/bed-menu-short.wav')} volume={BED_VOLUME} />
    <Sequence name="Logo sound" layout="none" from={MENU_LOGO_CUE_FRAME}>
      <Audio src={staticFile('music/logo-outro.wav')} volume={LOGO_SOUND_VOLUME} />
    </Sequence>
  </>
);
