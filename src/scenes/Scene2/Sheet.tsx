import type { FC } from 'react';
import { Interactive } from 'remotion';
import { colors, fonts, fontSizes } from '../../theme';
import type { Scene2Cues } from './cues';
import { DocumentLine } from './DocumentLine';
import { LINE_HEIGHT, Rule } from './Rule';

export const SHEET_RADIUS = 20;

type SheetProps = {
  readonly cues: Scene2Cues;
  readonly texts: Readonly<Record<'rule1' | 'rule2' | 'rule3', string>>;
  readonly width: number;
  readonly height: number;
  /** CSS padding inside the document's border. */
  readonly padding: string;
};

/** The spec document: its title and three numbered rules, spread over its height. */
export const Sheet: FC<SheetProps> = ({ cues, texts, width, height, padding }) => (
  <Interactive.Div
    name="Spec document"
    style={{
      boxSizing: 'border-box',
      width,
      height,
      padding,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      border: `2px solid ${colors.borderSubtle}`,
      borderRadius: SHEET_RADIUS,
    }}
  >
    <DocumentLine name="Document title" span={cues.title} bars={{ lines: [330] }} lineHeight={LINE_HEIGHT}>
      <div
        style={{
          fontFamily: fonts.heading,
          fontSize: fontSizes.title,
          fontWeight: 600,
          letterSpacing: '-0.03em',
          lineHeight: `${LINE_HEIGHT}px`,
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
