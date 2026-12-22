import type { FC } from 'react';
import { LandscapeFallback } from '../../components/LandscapeFallback';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { SceneProps } from '../props';
import { getBeats } from './beats';
import { ChatBubble } from './ChatBubble';
import { Statement } from './Statement';
import { Station } from './Station';
import { WorkCard } from './WorkCard';

/** An Issue is picked up by the owner's station, passes its four stages and becomes a merged PR. */
export const Scene4: FC<SceneProps> = ({ language, orientation }) => {
  const scene = inLanguage(getScene('Scene4'), language);
  const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));
  return (
    <LandscapeFallback orientation={orientation}>
      <SceneFrame orientation="landscape">
        <ChatBubble beats={beats} />
        <Station beats={beats} />
        <WorkCard beats={beats} texts={scene.texts} />
        <Statement beats={beats} texts={scene.texts} />
      </SceneFrame>
    </LandscapeFallback>
  );
};
