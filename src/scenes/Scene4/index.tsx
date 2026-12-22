import type { FC } from 'react';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { SceneProps } from '../props';
import { getBeats } from './beats';
import { ChatBubble } from './ChatBubble';
import { landscapeLayout } from './layout';
import { Statement } from './Statement';
import { Station } from './Station';
import { verticalLayout } from './verticalLayout';
import { WorkCard } from './WorkCard';

/**
 * An Issue is picked up by the owner's station, passes its four stages and becomes a merged PR.
 * Both frame shapes share the beats; only the layout differs.
 */
export const Scene4: FC<SceneProps> = ({ language, orientation }) => {
  const scene = inLanguage(getScene('Scene4'), language);
  const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));
  const layout = orientation === 'landscape' ? landscapeLayout : verticalLayout;
  const bubble = <ChatBubble beats={beats} layout={layout} />;
  return (
    <SceneFrame orientation={orientation}>
      {/* A card that starts behind the bubble is drawn before it. */}
      {layout.cardUnderBubble ? null : bubble}
      <Station beats={beats} layout={layout} />
      <WorkCard beats={beats} layout={layout} texts={scene.texts} />
      {layout.cardUnderBubble ? bubble : null}
      <Statement beats={beats} layout={layout} texts={scene.texts} />
    </SceneFrame>
  );
};
