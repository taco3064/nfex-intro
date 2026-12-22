import type { FC, ReactNode } from 'react';
import { Interactive, interpolate, useCurrentFrame } from 'remotion';
import { colors, easings, fonts, fontSizes } from '../../theme';
import type { Beats, Span } from './beats';
import { clamp } from './layout';
import type { Scene4Layout } from './layout';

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
  readonly layout: Scene4Layout;
  readonly texts: Readonly<Record<
    'statementFirstLine' | 'statementSecondLineStart' | 'statementUnderlined',
    string
  >>;
};

/** Thickness of the accent line under the underlined words. */
const UNDERLINE_HEIGHT = 8;

/** Space below a wrapped line's letters for its underline. */
const UNDERLINE_PADDING = 6;

/** Wrapped lines stand a little further apart, so an underline clears the line below it. */
const WRAPPED_LINE_HEIGHT = 1.25;

/** One line under the words, drawn in from the left. They stay on one line, so the underline does too. */
const OneLineUnderline: FC<{ readonly beats: Beats; readonly children: ReactNode }> = ({ beats, children }) => {
  const frame = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span
        style={{
          position: 'absolute',
          left: 0,
          bottom: -14,
          width: '100%',
          height: UNDERLINE_HEIGHT,
          backgroundColor: colors.accent,
          transformOrigin: 'left',
          scale: interpolate(frame, beats.underline, ['0 1', '1 1'], { ...clamp, easing: easings.enter }),
        }}
      />
    </span>
  );
};

/**
 * A line under every line the words wrap onto, drawn in from the left of the first to the right of
 * the last. It is the words' background: an inline background is laid out across its line pieces
 * in reading order, so its growing width reaches each line in turn. The bottom padding moves it
 * below the letters without changing the layout.
 */
const WrappingUnderline: FC<{ readonly beats: Beats; readonly children: ReactNode }> = ({ beats, children }) => {
  const frame = useCurrentFrame();
  const drawn = interpolate(frame, beats.underline, [0, 100], { ...clamp, easing: easings.enter });
  return (
    <span
      style={{
        paddingBottom: UNDERLINE_PADDING,
        backgroundImage: `linear-gradient(${colors.accent}, ${colors.accent})`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'left bottom',
        backgroundSize: `${drawn}% ${UNDERLINE_HEIGHT}px`,
        boxDecorationBreak: 'slice',
      }}
    >
      {children}
    </span>
  );
};

/**
 * The scene's closing words, in two parts that each arrive with the words they repeat. Without a
 * width each part keeps to one line; with one, the parts wrap inside it.
 */
export const Statement: FC<StatementProps> = ({ beats, layout, texts }) => {
  const wraps = layout.statement.width !== undefined;
  const Underline = wraps ? WrappingUnderline : OneLineUnderline;
  return (
    <div
      style={{
        ...layout.statement,
        position: 'absolute',
        fontFamily: fonts.heading,
        fontSize: fontSizes.title,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: wraps ? WRAPPED_LINE_HEIGHT : 1.15,
        whiteSpace: wraps ? 'normal' : 'nowrap',
        // Wrapped lines of about equal length, so no word is left alone on a line.
        textWrap: wraps ? 'balance' : undefined,
      }}
    >
      <Line name="Statement line 1" enter={beats.statementFirstLine}>
        {texts.statementFirstLine}
      </Line>
      <Line name="Statement line 2" enter={beats.statementSecondLine}>
        {texts.statementSecondLineStart}
        <Underline beats={beats}>{texts.statementUnderlined}</Underline>
      </Line>
    </div>
  );
};
