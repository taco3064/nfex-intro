import type { FC } from 'react';
import { AbsoluteFill, Interactive, useCurrentFrame } from 'remotion';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene } from '../../storyboard';
import { fonts, fontSizes, safeArea } from '../../theme';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import { durations, getBeats } from './beats';
import { ChatBubble } from './ChatBubble';
import { layout } from './layout';
import { mix, progress } from './motion';
import { Person } from './Person';
import { WorkLine } from './WorkLine';

const scene = getScene('Scene6');
const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));

const Statement: FC = () => {
  const frame = useCurrentFrame();
  const entered = progress(frame, beats.statement, durations.enter, 'enter');
  return (
    <Interactive.Div
      name="Statement"
      style={{
        position: 'absolute',
        left: safeArea.horizontal,
        top: layout.statementTop,
        fontFamily: fonts.heading,
        fontSize: fontSizes.title,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        opacity: entered,
        translate: `0px ${mix(36, 0, entered)}px`,
      }}
    >
      Nibfin asks only when a person must decide
    </Interactive.Div>
  );
};

/** Work stops at one question, a person answers it, and work moves again. */
export const Scene6: FC = () => (
  <SceneFrame>
    <AbsoluteFill>
      <Statement />
      <WorkLine beats={beats} />
      <ChatBubble beats={beats} />
      <Person beats={beats} />
    </AbsoluteFill>
  </SceneFrame>
);
