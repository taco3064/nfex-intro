import type { FC } from 'react';
import { OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Language } from '../storyboard';
import { installColors } from './palette';
import { getPanelMotion } from './panel-motion';
import { getInstallPanelTrim, installPanel, installPanelTimings } from './timing';
import type { InstallPanelTiming } from './timing';

type PanelProps = {
  readonly panel: InstallPanelTiming;
  readonly language: Language;
};

/** One gold-framed screen. Its clip starts with the shot, so the part from before the panel appears is skipped. */
const Panel: FC<PanelProps> = ({ panel, language }) => {
  const motion = getPanelMotion(useCurrentFrame(), panel);
  if (!motion) {
    return null;
  }
  const { x, y, width, height, radius } = installPanel;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        borderRadius: radius,
        overflow: 'hidden',
        boxShadow: `0 26px 56px ${installColors.panelShadow}`,
        opacity: motion.opacity,
        transform: `translateX(${motion.x}px)`,
      }}
    >
      <Sequence name={`${panel.shot} panel`} from={panel.from} durationInFrames={panel.to - panel.from} layout="none">
        <OffthreadVideo
          muted
          src={staticFile(`install/${panel.clip[language]}`)}
          trimBefore={getInstallPanelTrim(panel)}
          style={{ width, height, display: 'block' }}
        />
      </Sequence>
    </div>
  );
};

/** The recorded and redrawn screens of one language, over shots 3 to 9. */
export const Panels: FC<{ readonly language: Language }> = ({ language }) => (
  <>
    {installPanelTimings.map(panel => <Panel key={panel.shot} panel={panel} language={language} />)}
  </>
);
