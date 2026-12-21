import type { FC } from 'react';
import { AbsoluteFill } from 'remotion';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import { getBeats } from './beats';
import { FixIssueCard } from './FixIssueCard';
import { ReturnLoop } from './ReturnLoop';
import { VerificationLine } from './VerificationLine';

const scene = getScene('Scene5');
const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));

/**
 * One loop: a merged change runs through test, deploy and e2e; the failure
 * opens a fix Issue that points back to the owner; the fix turns the line green.
 */
export const Scene5: FC = () => (
  <SceneFrame>
    {/* Positions are frame coordinates, so this layer covers the whole frame, padding included. */}
    <AbsoluteFill>
      <ReturnLoop beats={beats} />
      <VerificationLine beats={beats} />
      <FixIssueCard beats={beats} />
    </AbsoluteFill>
  </SceneFrame>
);
