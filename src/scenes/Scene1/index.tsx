import type { FC } from 'react';
import { AbsoluteFill, interpolate, Interactive, useCurrentFrame } from 'remotion';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene } from '../../storyboard';
import { easings, fonts, fontSizes, safeArea } from '../../theme';
import { ENTER_FRAMES, getBeats } from './beats';
import { ChatWindow } from './ChatWindow';
import { Project, Track } from './Journey';

const beats = getBeats(getScene('Scene1'));

const HeadlineLine: FC<{ readonly text: string; readonly start: number; readonly top: number }> = ({
  text,
  start,
  top,
}) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name={text}
      style={{
        position: 'absolute',
        left: safeArea.horizontal,
        top,
        fontFamily: fonts.heading,
        fontSize: fontSizes.headline,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        whiteSpace: 'nowrap',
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
 * token keeps moving, and Nibfin carries it to the final stop.
 */
export const Scene1: FC = () => (
  <SceneFrame>
    <AbsoluteFill>
      <HeadlineLine text="Close the chat." start={beats.closeStart} top={112} />
      <HeadlineLine text="Your project keeps moving." start={beats.moveStart} top={240} />
      <Track beats={beats} />
      <ChatWindow beats={beats} />
      <Project beats={beats} />
    </AbsoluteFill>
  </SceneFrame>
);
