import type { FC } from 'react';
import { Interactive, useCurrentFrame } from 'remotion';
import issueCard from '../../../assets/cards/issue-head-dark.png';
import questionCard from '../../../assets/cards/issue-question-dark.png';
import { colors, fontSizes } from '../../theme';
import { durations } from './beats';
import type { Beats } from './beats';
import { CardCrop, cropHeight } from './CardCrop';
import type { Crop } from './CardCrop';
import { layout } from './layout';
import { mix, progress } from './motion';

// Every edge falls on a blank row of the screenshot, so no line of text is cut.
// The Issue stops above "Waiting for your choice", which would give the pending state away early.
const issue: Crop = { src: issueCard, x: 24, y: 284, width: 792, height: 157 };
const question: Crop = { src: questionCard, x: 28, y: 14, width: 784, height: 174 };
const answer: Crop = { src: questionCard, x: 28, y: 548, width: 784, height: 68 };

const PADDING = 30;
const STROKE = 3;
const RADIUS = 28;
const PANEL_RADIUS = 16;
const TAIL_HEIGHT = 22;

/** Short enough that the moving label never touches the statement above it. */
const LABEL_TRAVEL = 20;

const questionTop = PADDING + cropHeight(issue) + 14;
const answerTop = questionTop + cropHeight(question) + 14;

/** The bubble's height as it opens: the Issue alone, then the question, then the answer. */
const heights = {
  issue: PADDING + cropHeight(issue) + PADDING,
  question: questionTop + cropHeight(question) + PADDING,
  answer: answerTop + cropHeight(answer) + PADDING,
} as const;

/** A rounded box with a tail at its lower left, drawn as one outline. */
const bubblePath = (width: number, height: number): string => [
  `M ${RADIUS} 0 H ${width - RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 ${width} ${RADIUS}`,
  `V ${height - RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 ${width - RADIUS} ${height}`,
  `H 92 L 52 ${height + TAIL_HEIGHT} V ${height}`,
  `H ${RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 0 ${height - RADIUS}`,
  `V ${RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 ${RADIUS} 0 Z`,
].join(' ');

/** The label on the bubble's top edge: drops in when Nibfin needs a person, lifts off once they answer. */
const PendingLabel: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();
  const arrived = progress(frame, beats.pending, durations.enter, 'enter');
  const left = progress(frame, beats.resume, durations.exit, 'exit');
  return (
    <Interactive.Div
      name="Pending label"
      style={{
        position: 'absolute',
        right: 36,
        top: -36,
        padding: '8px 26px',
        borderRadius: 32,
        border: `${STROKE}px solid ${colors.warning}`,
        backgroundColor: colors.warningBackground,
        color: colors.warning,
        fontSize: fontSizes.label,
        fontWeight: 600,
        lineHeight: '42px',
        opacity: arrived - left,
        translate: `0px ${mix(-LABEL_TRAVEL, 0, arrived) - LABEL_TRAVEL * left}px`,
      }}
    >
      pending
    </Interactive.Div>
  );
};

/** One Issue card in a chat bubble that opens to show Nibfin's question and then the person's answer. */
export const ChatBubble: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();
  const asked = progress(frame, beats.question, durations.questionGrowth, 'move');
  const answered = progress(frame, beats.answer, durations.answerGrowth, 'move');
  const height = heights.issue
    + (heights.question - heights.issue) * asked
    + (heights.answer - heights.question) * answered;
  const { x, y, width } = layout.bubble;

  return (
    <div style={{ position: 'absolute', left: x, top: y, width, height }}>
      <svg
        width={width}
        height={height + TAIL_HEIGHT}
        style={{ position: 'absolute', overflow: 'visible' }}
      >
        <path
          d={bubblePath(width, height)}
          fill={colors.background}
          stroke={colors.border}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
      </svg>
      <div style={{ position: 'absolute', inset: STROKE, borderRadius: RADIUS, overflow: 'hidden' }}>
        {/* Undoes the inset, so the cards are placed from the bubble's own corner. */}
        <div style={{ position: 'absolute', left: -STROKE, top: -STROKE }}>
          <CardCrop name="Issue card" crop={issue} style={{ left: PADDING, top: PADDING }} />
          <CardCrop
            name="Question"
            crop={question}
            style={{ left: PADDING, top: questionTop, borderRadius: PANEL_RADIUS, opacity: asked }}
          />
          <CardCrop
            name="Answer"
            crop={answer}
            style={{
              left: PADDING,
              top: answerTop,
              borderRadius: PANEL_RADIUS,
              boxShadow: `0 0 0 ${STROKE}px ${colors.accent}`,
              opacity: answered,
            }}
          />
        </div>
      </div>
      <PendingLabel beats={beats} />
    </div>
  );
};
