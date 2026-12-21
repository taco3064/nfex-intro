import type { FC } from 'react';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import { getBeats } from './beats';
import { ChatBubble } from './ChatBubble';
import { Statement } from './Statement';
import { Station } from './Station';
import { WorkCard } from './WorkCard';

const scene = getScene('Scene4');
const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));

/** An Issue is picked up by the owner's station, passes its four stages and becomes a merged PR. */
export const Scene4: FC = () => (
  <SceneFrame>
    <ChatBubble beats={beats} />
    <Station beats={beats} />
    <WorkCard beats={beats} />
    <Statement beats={beats} />
  </SceneFrame>
);
