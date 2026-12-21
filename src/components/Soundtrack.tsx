import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import { getBedVolume, LOGO_SOUND_VOLUME } from '../mix';
import { getScene, inLanguage } from '../storyboard';
import type { Language, SceneId } from '../storyboard';
import { getLogoCueFrame, getSceneStartFrame } from '../timing';

/** Plays a sound on the film frame where the scene's logo appears. */
const LogoSound: FC<{ readonly sceneId: SceneId; readonly language: Language; readonly file: string }> = ({
  sceneId,
  language,
  file,
}) => (
  <Sequence
    name={`${sceneId} logo sound`}
    layout="none"
    from={getSceneStartFrame(sceneId, language) + getLogoCueFrame(inLanguage(getScene(sceneId), language))}
  >
    <Audio src={staticFile(`music/${file}`)} volume={LOGO_SOUND_VOLUME} />
  </Sequence>
);

const MusicBed: FC = () => (
  <Audio name="Music bed" src={staticFile('music/bed.wav')} volume={getBedVolume(useCurrentFrame())} />
);

/**
 * The sounds of the two logo entrances, and the music, quieter while the narration speaks.
 * bed.wav is made for the English film's length and timing, so only that film plays it.
 */
export const Soundtrack: FC<{ readonly language: Language }> = ({ language }) => (
  <>
    {language === 'en' && <MusicBed />}
    <LogoSound sceneId="Scene1" language={language} file="logo-intro.wav" />
    <LogoSound sceneId="Scene7" language={language} file="logo-outro.wav" />
  </>
);
