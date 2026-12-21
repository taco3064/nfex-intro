import type { FC } from 'react';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import type { Language } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import { getBeats } from './beats';
import { ChatBubble } from './ChatBubble';
import { Statement } from './Statement';
import { Station } from './Station';
import { WorkCard } from './WorkCard';

/** An Issue is picked up by the owner's station, passes its four stages and becomes a merged PR. */
export const Scene4: FC<{ readonly language: Language }> = ({ language }) => {
  const scene = inLanguage(getScene('Scene4'), language);
  const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));
  return (
    <SceneFrame>
      <ChatBubble beats={beats} />
      <Station beats={beats} />
      <WorkCard beats={beats} texts={scene.texts} />
      <Statement beats={beats} texts={scene.texts} />
    </SceneFrame>
  );
};
