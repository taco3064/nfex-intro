import type { FC } from 'react';
import { Interactive, interpolate, useCurrentFrame } from 'remotion';
import { LandscapeFallback } from '../../components/LandscapeFallback';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { colors, easings, fonts, fontSizes } from '../../theme';
import type { SceneProps } from '../props';
import { getScene2Cues } from './cues';
import type { Scene2Cues, TextSpan } from './cues';
import { DocumentLine } from './DocumentLine';
import { getReveal } from './reveal';
import { Rule } from './Rule';

const SHEET_WIDTH = 980;
const SHEET_HEIGHT = 780;
const GAP = 104;
const SHEET_RADIUS = 20;
const LINE_WIDTH = 8;

type SheetProps = {
  readonly cues: Scene2Cues;
  readonly texts: Readonly<Record<'rule1' | 'rule2' | 'rule3', string>>;
};

const Sheet: FC<SheetProps> = ({ cues, texts }) => (
  <Interactive.Div
    name="Spec document"
    style={{
      boxSizing: 'border-box',
      width: SHEET_WIDTH,
      height: SHEET_HEIGHT,
      padding: '52px 60px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      border: `2px solid ${colors.borderSubtle}`,
      borderRadius: SHEET_RADIUS,
    }}
  >
    <DocumentLine name="Document title" span={cues.title} bars={{ lines: [330] }} lineHeight={78}>
      <div
        style={{
          fontFamily: fonts.heading,
          fontSize: fontSizes.title,
          fontWeight: 600,
          letterSpacing: '-0.03em',
          lineHeight: '78px',
        }}
      >
        Proposal
      </div>
    </DocumentLine>
    <Rule id="R1.1" span={cues.rule1} accentUntil={cues.rule2.enter} bars={[400, 330]} text={texts.rule1} />
    <Rule id="R1.2" span={cues.rule2} accentUntil={cues.rule3.enter} bars={[430, 500]} text={texts.rule2} />
    <Rule id="R1.3" span={cues.rule3} accentUntil={cues.line.start} bars={[470, 300]} text={texts.rule3} />
  </Interactive.Div>
);

const Label: FC<{ readonly span: TextSpan; readonly text: string }> = ({ span, text }) => {
  const reveal = getReveal(useCurrentFrame(), span);
  return (
    <Interactive.Div
      name="Label"
      style={{
        position: 'absolute',
        left: SHEET_WIDTH + GAP,
        top: SHEET_HEIGHT / 2 - fontSizes.headline,
        fontFamily: fonts.heading,
        fontSize: fontSizes.headline,
        fontWeight: 600,
        letterSpacing: '-0.04em',
        lineHeight: 1,
        whiteSpace: 'pre',
        opacity: reveal,
        translate: `${(1 - reveal) * 48}px 0px`,
      }}
    >
      {text}
    </Interactive.Div>
  );
};

/** Runs from the label to the document, then along the document's whole edge. */
const ConnectingLine: FC<Scene2Cues['line']> = ({ start, end }) => {
  const progress = interpolate(useCurrentFrame(), [start, end], [0, 1], {
    easing: easings.move,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const across = Math.min(1, progress * 2);
  const along = Math.max(0, progress * 2 - 1);
  const edgeHeight = (SHEET_HEIGHT - 2 * SHEET_RADIUS) * along;
  const reach = GAP - 28;
  return (
    <>
      <Interactive.Div
        name="Connecting line"
        style={{
          position: 'absolute',
          left: SHEET_WIDTH + reach * (1 - across),
          top: (SHEET_HEIGHT - LINE_WIDTH) / 2,
          width: reach * across,
          height: LINE_WIDTH,
          backgroundColor: colors.accent,
        }}
      />
      <Interactive.Div
        name="Document edge"
        style={{
          position: 'absolute',
          left: SHEET_WIDTH - LINE_WIDTH / 2,
          top: (SHEET_HEIGHT - edgeHeight) / 2,
          width: LINE_WIDTH,
          height: edgeHeight,
          backgroundColor: colors.accent,
        }}
      />
    </>
  );
};

/** A spec document fills with numbered rules, then is named the one source of truth. */
export const Scene2: FC<SceneProps> = ({ language, orientation }) => {
  const scene = inLanguage(getScene('Scene2'), language);
  const cues = getScene2Cues(scene);
  return (
    <LandscapeFallback orientation={orientation}>
      <SceneFrame orientation="landscape">
        {/* Sits above the middle of the frame, which leaves the bottom free for captions. */}
        <div style={{ position: 'relative', height: SHEET_HEIGHT, marginBottom: 112 }}>
          <Sheet cues={cues} texts={scene.texts} />
          <Label span={cues.label} text={scene.texts.label} />
          <ConnectingLine {...cues.line} />
        </div>
      </SceneFrame>
    </LandscapeFallback>
  );
};
