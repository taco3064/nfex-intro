import type { FC, ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { captionBandHeight, colors, fonts, safeArea } from '../theme';

/**
 * The theme background with its content inside the safe area, above the caption band.
 *
 * For scene authors: take the scene's length from getSceneFrames() in
 * timing.ts, not from useVideoConfig().durationInFrames. In the film a scene
 * stays mounted a little longer, while the next one wipes over it, and must
 * hold its last frame until then.
 *
 * Keep the band at the bottom free, also when placing content absolutely: the
 * film shows its captions there, but a scene rendered alone does not.
 */
export const SceneFrame: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.background,
      color: colors.text,
      fontFamily: fonts.body,
      justifyContent: 'center',
      padding: `${safeArea.vertical}px ${safeArea.horizontal}px ${safeArea.vertical + captionBandHeight}px`,
    }}
  >
    {children}
  </AbsoluteFill>
);
