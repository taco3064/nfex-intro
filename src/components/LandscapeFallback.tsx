import type { FC, ReactNode } from 'react';
import { frames } from '../theme';
import type { Orientation } from '../theme';
import { SceneFrame } from './SceneFrame';

const landscape = frames.landscape;
const vertical = frames.vertical;

/** How much the landscape frame shrinks to fit the vertical safe area above the caption band. */
const SCALE = Math.min(
  (vertical.width - vertical.safeArea.left - vertical.safeArea.right) / landscape.width,
  (vertical.height - vertical.safeArea.top - vertical.safeArea.bottom - vertical.captionBandHeight) / landscape.height,
);

/**
 * A stand-in for a scene that has no vertical layout yet. In landscape it shows the scene as it is.
 * In vertical it renders the scene at its full landscape size, so absolute positions and
 * frame-sized drawings stay right, then scales the whole frame down and centres it inside the
 * vertical safe area, above the caption band. A scene drops this wrapper once it is laid out
 * again for the tall frame.
 */
export const LandscapeFallback: FC<{ readonly orientation: Orientation; readonly children: ReactNode }> = ({
  orientation,
  children,
}) => {
  if (orientation === 'landscape') {
    return children;
  }
  return (
    <SceneFrame orientation="vertical">
      <div style={{ position: 'relative', width: landscape.width * SCALE, height: landscape.height * SCALE }}>
        <div
          style={{
            position: 'relative',
            width: landscape.width,
            height: landscape.height,
            overflow: 'hidden',
            transform: `scale(${SCALE})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </SceneFrame>
  );
};
