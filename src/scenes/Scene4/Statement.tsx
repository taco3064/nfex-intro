import type { FC, ReactNode } from 'react';
import { Interactive, interpolate, useCurrentFrame } from 'remotion';
import { colors, easings, fonts, fontSizes } from '../../theme';
import type { Beats, Span } from './beats';
import { clamp, statement } from './layout';

const Line: FC<{ readonly name: string; readonly enter: Span; readonly children: ReactNode }> = ({
  name,
  enter,
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name={name}
      style={{
        opacity: interpolate(frame, enter, [0, 1], { ...clamp, easing: easings.enter }),
        translate: interpolate(frame, enter, ['0px 32px', '0px 0px'], { ...clamp, easing: easings.enter }),
      }}
    >
      {children}
    </Interactive.Div>
  );
};

type StatementProps = {
  readonly beats: Beats;
  readonly texts: Readonly<Record<
    'statementFirstLine' | 'statementSecondLineStart' | 'statementUnderlined',
    string
  >>;
};

/** The scene's closing words, on two lines that each arrive with the words they repeat. */
export const Statement: FC<StatementProps> = ({ beats, texts }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        ...statement,
        position: 'absolute',
        fontFamily: fonts.heading,
        fontSize: fontSizes.title,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: 1.15,
        whiteSpace: 'nowrap',
      }}
    >
      <Line name="Statement line 1" enter={beats.statementFirstLine}>
        {texts.statementFirstLine}
      </Line>
      <Line name="Statement line 2" enter={beats.statementSecondLine}>
        {texts.statementSecondLineStart}
        <span style={{ position: 'relative', display: 'inline-block' }}>
          {texts.statementUnderlined}
          <span
            style={{
              position: 'absolute',
              left: 0,
              bottom: -14,
              width: '100%',
              height: 8,
              backgroundColor: colors.accent,
              transformOrigin: 'left',
              scale: interpolate(frame, beats.underline, ['0 1', '1 1'], { ...clamp, easing: easings.enter }),
            }}
          />
        </span>
      </Line>
    </div>
  );
};
