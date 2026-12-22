import type { CSSProperties, FC, ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { captionBandHeight, colors, fonts, frames, safeArea } from '../theme';
import type { Orientation } from '../theme';

const landscapeStyle: CSSProperties = {
  backgroundColor: colors.background,
  color: colors.text,
  fontFamily: fonts.body,
  justifyContent: 'center',
  padding: `${safeArea.vertical}px ${safeArea.horizontal}px ${safeArea.vertical + captionBandHeight}px`,
};

const vertical = frames.vertical;

const verticalStyle: CSSProperties = {
  backgroundColor: colors.background,
  color: colors.text,
  fontFamily: fonts.body,
  alignItems: 'center',
  justifyContent: 'center',
  padding: [
    vertical.safeArea.top,
    vertical.safeArea.right,
    vertical.safeArea.bottom + vertical.captionBandHeight,
    vertical.safeArea.left,
  ].map(inset => `${inset}px`).join(' '),
};

/**
 * The theme background with its content inside the orientation's safe area, above the caption band.
 * In the vertical frame the content is also centred across.
 *
 * For scene authors: take the scene's length from getSceneFrames() in
 * timing.ts, not from useVideoConfig().durationInFrames. In the film a scene
 * stays mounted a little longer, while the next one wipes over it, and must
 * hold its last frame until then.
 *
 * Keep the band at the bottom free, also when placing content absolutely: the
 * film shows its captions there, but a scene rendered alone does not.
 */
export const SceneFrame: FC<{ readonly orientation: Orientation; readonly children: ReactNode }> = ({
  orientation,
  children,
}) => (
  <AbsoluteFill style={orientation === 'landscape' ? landscapeStyle : verticalStyle}>
    {children}
  </AbsoluteFill>
);
