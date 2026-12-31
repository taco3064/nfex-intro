import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import type { InstallTexts } from './copy';
import { installColors } from './palette';
import { getMotionStyle, getRiseMotion } from './text-motion';
import { installStepPlate, installStepTimings, installTextSizes } from './timing';
import type { InstallStepTiming } from './timing';
import { TITLE_LINE_HEIGHT, Words } from './Words';

const StepTitle: FC<{ readonly step: InstallStepTiming; readonly texts: InstallTexts }> = ({ step, texts }) => {
  const motion = getRiseMotion(useCurrentFrame(), step);
  if (!motion) {
    return null;
  }
  const { height, radius, paddingLeft, paddingRight, badge } = installStepPlate;

  return (
    <div style={{ position: 'absolute', left: step.x, top: step.y, ...getMotionStyle(motion) }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: badge.gap,
          boxSizing: 'border-box',
          width: 'max-content',
          height,
          paddingLeft: step.mark ? badge.left : paddingLeft,
          paddingRight,
          borderRadius: radius,
          backgroundColor: installColors.plate.plate,
          transform: step.align === 'center' ? 'translateX(-50%)' : undefined,
        }}
      >
        {step.mark && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: badge.size,
              height: badge.size,
              borderRadius: '50%',
              backgroundColor: installColors.badge.plate,
            }}
          >
            <Words text={texts[step.mark]} size={installTextSizes[badge.style]} color={installColors.badge.text} />
          </div>
        )}
        <Words text={texts[step.text]} size={installTextSizes[step.style]} color={installColors.plate.text} lineHeight={TITLE_LINE_HEIGHT} />
      </div>
    </div>
  );
};

/** The step titles at the top of shots 2 to 10, with the number or mark of the step in shots 3 to 9. */
export const StepTitles: FC<{ readonly texts: InstallTexts }> = ({ texts }) => (
  <>
    {installStepTimings.map(step => <StepTitle key={step.text} step={step} texts={texts} />)}
  </>
);
