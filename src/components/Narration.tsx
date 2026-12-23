import { Audio } from '@remotion/media';
import type { CSSProperties, FC } from 'react';
import { AbsoluteFill, Sequence, staticFile } from 'remotion';
import { NARRATION_VOLUME } from '../mix';
import { inLanguage, storyboard } from '../storyboard';
import type { Language } from '../storyboard';
import { colors, fonts, fontSizes, frames, safeArea } from '../theme';
import type { Orientation } from '../theme';
import { getSceneStartFrame, getSentenceTimings } from '../timing';

const vertical = frames.vertical;

/** Where the caption sits: at the bottom of the orientation's safe area, centred across. */
const areaStyles: Readonly<Record<Orientation, CSSProperties>> = {
  landscape: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: `${safeArea.vertical}px ${safeArea.horizontal}px`,
  },
  vertical: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: [vertical.safeArea.top, vertical.safeArea.right, vertical.safeArea.bottom, vertical.safeArea.left]
      .map(inset => `${inset}px`)
      .join(' '),
  },
};

const boxStyle: CSSProperties = {
  backgroundColor: colors.surface,
  borderRadius: 12,
  color: colors.text,
  fontFamily: fonts.body,
  fontSize: fontSizes.label,
  lineHeight: 1.2,
  padding: '12px 28px',
};

/**
 * The landscape caption stays on one line. The vertical frame is too narrow for the longest
 * sentences, so there the caption wraps, up to three lines inside the caption band.
 */
const boxStyles: Readonly<Record<Orientation, CSSProperties>> = {
  landscape: { ...boxStyle, whiteSpace: 'nowrap' },
  vertical: {
    ...boxStyle,
    boxSizing: 'border-box',
    maxWidth: '100%',
    textAlign: 'center',
    whiteSpace: 'normal',
  },
};

export const Caption: FC<{ readonly text: string; readonly orientation: Orientation }> = ({ text, orientation }) => (
  <AbsoluteFill style={areaStyles[orientation]}>
    <div style={boxStyles[orientation]}>
      {text}
    </div>
  </AbsoluteFill>
);

/**
 * The film's voice: every sentence's clip with the sentence as its caption.
 * Both sit in one Sequence, so a caption is on screen exactly while its clip
 * plays. It has no fade for the same reason.
 */
export const Narration: FC<{ readonly language: Language; readonly orientation: Orientation }> = ({
  language,
  orientation,
}) => storyboard.flatMap(scene =>
  getSentenceTimings(inLanguage(scene, language)).map(({ id, text, start, end }) => (
    <Sequence
      key={id}
      name={text}
      from={getSceneStartFrame(scene.id, language) + start}
      durationInFrames={end - start}
    >
      <Audio src={staticFile(`voice/${language}/${id}.wav`)} volume={NARRATION_VOLUME} />
      <Caption text={text} orientation={orientation} />
    </Sequence>
  )));
