import type { FC } from 'react';
import { AbsoluteFill, Interactive, useCurrentFrame } from 'remotion';
import { LandscapeFallback } from '../../components/LandscapeFallback';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { fonts, fontSizes, safeArea } from '../../theme';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { SceneProps } from '../props';
import { durations, getBeats } from './beats';
import type { Beats } from './beats';
import { ChatBubble } from './ChatBubble';
import { layout } from './layout';
import { mix, progress } from './motion';
import { Person } from './Person';
import { WorkLine } from './WorkLine';

const Statement: FC<{ readonly beats: Beats; readonly text: string }> = ({ beats, text }) => {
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
      {text}
    </Interactive.Div>
  );
};

/** Work stops at one question, a person answers it, and work moves again. */
export const Scene6: FC<SceneProps> = ({ language, orientation }) => {
  const scene = inLanguage(getScene('Scene6'), language);
  const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));
  return (
    <LandscapeFallback orientation={orientation}>
      <SceneFrame orientation="landscape">
        <AbsoluteFill>
          <Statement beats={beats} text={scene.texts.statement} />
          <WorkLine beats={beats} />
          <ChatBubble beats={beats} />
          <Person beats={beats} />
        </AbsoluteFill>
      </SceneFrame>
    </LandscapeFallback>
  );
};
