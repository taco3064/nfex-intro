import type { FC } from 'react';
import { Interactive } from 'remotion';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene } from '../../storyboard';
import { fonts, fontSizes } from '../../theme';

const scene = getScene('Scene4');

/** Placeholder: shows the scene's title until its real content is built. */
export const Scene4: FC = () => (
  <SceneFrame>
    <Interactive.Div
      name="Title"
      style={{
        fontFamily: fonts.heading,
        fontSize: fontSizes.headline,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: 1,
      }}
    >
      {scene.title}
    </Interactive.Div>
  </SceneFrame>
);
