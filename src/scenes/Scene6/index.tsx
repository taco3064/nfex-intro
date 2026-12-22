import type { CSSProperties, FC } from 'react';
import { AbsoluteFill, Interactive, useCurrentFrame } from 'remotion';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { fonts, fontSizes } from '../../theme';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { SceneProps } from '../props';
import { durations, getBeats } from './beats';
import type { Beats } from './beats';
import { ChatBubble } from './ChatBubble';
import { layouts } from './layout';
import type { SceneLayout } from './layout';
import { mix, progress } from './motion';
import { Person } from './Person';
import { WorkLine } from './WorkLine';

/**
 * Kept on its storyboard lines, or wrapped into lines of even length inside a set width.
 * Chinese breaks only at its punctuation and spaces, so no phrase is split across the lines.
 */
const wrapStyle = (width: number | null): CSSProperties => (width === null
  ? { whiteSpace: 'nowrap' }
  : { width, whiteSpace: 'normal', textWrap: 'balance', wordBreak: 'keep-all' });

/** How far below its place the statement starts as it fades in. */
export const STATEMENT_TRAVEL = 36;

const Statement: FC<{
  readonly beats: Beats;
  readonly text: string;
  readonly statement: SceneLayout['statement'];
}> = ({ beats, text, statement }) => {
  const frame = useCurrentFrame();
  const entered = progress(frame, beats.statement, durations.enter, 'enter');
  return (
    <Interactive.Div
      name="Statement"
      style={{
        position: 'absolute',
        left: statement.left,
        top: statement.top,
        fontFamily: fonts.heading,
        fontSize: fontSizes.title,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        ...wrapStyle(statement.width),
        opacity: entered,
        translate: `0px ${mix(STATEMENT_TRAVEL, 0, entered)}px`,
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
  const layout = layouts[orientation];
  return (
    <SceneFrame orientation={orientation}>
      <AbsoluteFill>
        <Statement beats={beats} text={scene.texts.statement} statement={layout.statement} />
        <WorkLine beats={beats} workLine={layout.workLine} canvas={layout.canvas} />
        <ChatBubble beats={beats} bubble={layout.bubble} />
        <Person beats={beats} person={layout.person} connector={layout.connector} canvas={layout.canvas} />
      </AbsoluteFill>
    </SceneFrame>
  );
};
