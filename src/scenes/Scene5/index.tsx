import type { FC } from 'react';
import { AbsoluteFill } from 'remotion';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { SceneProps } from '../props';
import { getBeats } from './beats';
import { FixIssueCard } from './FixIssueCard';
import { layouts } from './layout';
import { ReturnLoop } from './ReturnLoop';
import { VerificationLine } from './VerificationLine';

/**
 * One loop: a merged change runs through test, deploy and e2e; the failure
 * opens a fix Issue that points back to the owner; the fix turns the line green.
 */
export const Scene5: FC<SceneProps> = ({ language, orientation }) => {
  const scene = inLanguage(getScene('Scene5'), language);
  const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));
  const layout = layouts[orientation];
  return (
    <SceneFrame orientation={orientation}>
      {/* Positions are frame coordinates, so this layer covers the whole frame, padding included. */}
      <AbsoluteFill>
        <ReturnLoop beats={beats} layout={layout} />
        <VerificationLine beats={beats} layout={layout} />
        <FixIssueCard beats={beats} layout={layout} texts={scene.texts} />
      </AbsoluteFill>
    </SceneFrame>
  );
};
