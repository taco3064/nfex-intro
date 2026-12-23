import type { FC } from 'react';
import { AbsoluteFill, interpolate, Interactive, useCurrentFrame } from 'remotion';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { easings, fonts } from '../../theme';
import type { SceneProps } from '../props';
import { ENTER_FRAMES, getBeats } from './beats';
import { ChatWindow } from './ChatWindow';
import { ColdOpen } from './ColdOpen';
import { getVerticalBeats } from './coldOpenBeats';
import { Project, Track } from './Journey';
import { layouts } from './layout';
import type { Scene1Layout } from './layout';

const HeadlineLine: FC<{
  readonly text: string;
  readonly start: number;
  readonly top: number;
  readonly headline: Scene1Layout['headline'];
}> = ({ text, start, top, headline }) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name={text}
      style={{
        position: 'absolute',
        left: headline.left,
        top,
        maxWidth: headline.maxWidth,
        fontFamily: fonts.heading,
        fontSize: headline.fontSize,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: headline.lineHeight,
        whiteSpace: headline.whiteSpace,
        opacity: interpolate(frame, [start, start + ENTER_FRAMES], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easings.enter,
        }),
        translate: interpolate(frame, [start, start + ENTER_FRAMES], ['0px 48px', '0px 0px'], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easings.enter,
        }),
      }}
    >
      {text}
    </Interactive.Div>
  );
};

/**
 * One project, shown as a small token. The chat it came from closes, but the
 * token keeps moving, and Nibfin carries it to the final stop. The vertical films first show the
 * short's result frame and tagline for 2 s, then wipe it away to this opening.
 */
export const Scene1: FC<SceneProps> = ({ language, orientation }) => {
  const scene = inLanguage(getScene('Scene1'), language);
  const beats = orientation === 'vertical' ? getVerticalBeats(scene) : getBeats(scene);
  const [close, move] = scene.narration;
  const layout = layouts[orientation];
  const { headline } = layout;
  return (
    <SceneFrame orientation={orientation}>
      <AbsoluteFill>
        <HeadlineLine text={close.text} start={beats.closeStart} top={headline.tops[0]} headline={headline} />
        <HeadlineLine text={move.text} start={beats.moveStart} top={headline.tops[1]} headline={headline} />
        <Track beats={beats} layout={layout} />
        <ChatWindow beats={beats} layout={layout} />
        <Project beats={beats} layout={layout} />
      </AbsoluteFill>
      {orientation === 'vertical' && <ColdOpen language={language} />}
    </SceneFrame>
  );
};
