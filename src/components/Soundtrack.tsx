import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import { getBedVolume, LOGO_SOUND_VOLUME } from '../mix';
import { getScene } from '../storyboard';
import type { SceneId } from '../storyboard';
import { getLogoCueFrame, getSceneStartFrame } from '../timing';

/** Plays a sound on the film frame where the scene's logo appears. */
const LogoSound: FC<{ readonly sceneId: SceneId; readonly file: string }> = ({ sceneId, file }) => (
  <Sequence
    name={`${sceneId} logo sound`}
    layout="none"
    from={getSceneStartFrame(sceneId) + getLogoCueFrame(getScene(sceneId))}
  >
    <Audio src={staticFile(`music/${file}`)} volume={LOGO_SOUND_VOLUME} />
  </Sequence>
);

/** The film's music, quieter while the narration speaks, and the sounds of the two logo entrances. */
export const Soundtrack: FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Audio name="Music bed" src={staticFile('music/bed.wav')} volume={getBedVolume(frame)} />
      <LogoSound sceneId="Scene1" file="logo-intro.wav" />
      <LogoSound sceneId="Scene7" file="logo-outro.wav" />
    </>
  );
};
