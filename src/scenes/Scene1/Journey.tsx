import type { FC } from 'react';
import { Img, interpolate, Interactive, useCurrentFrame } from 'remotion';
import logo from '../../../assets/logo.png';
import { colors, easings } from '../../theme';
import { ENTER_FRAMES } from './beats';
import type { Beats } from './beats';
import { centredAt } from './layout';
import type { Scene1Layout } from './layout';

const LINE_HEIGHT = 8;
const STOP_SIZE = 32;
const getLineStyle = ({ lineStartX, track }: Scene1Layout) => ({
  position: 'absolute',
  // Shares its left edge with the headline and the chat window.
  left: lineStartX,
  top: track.y - LINE_HEIGHT / 2,
  height: LINE_HEIGHT,
  borderRadius: LINE_HEIGHT / 2,
} as const);

/** Where the project is on the track: first as the token, then carried by the logo. */
const useProjectX = (beats: Beats, { track }: Scene1Layout): number =>
  interpolate(
    useCurrentFrame(),
    [beats.moveStart, beats.logoStart, beats.carryStart, beats.carryEnd],
    [track.startX, track.handoverX, track.handoverX, track.endX],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easings.move },
  );

/** The way ahead is dim; the part the project has covered is bright. */
export const Track: FC<{ readonly beats: Beats; readonly layout: Scene1Layout }> = ({ beats, layout }) => {
  const frame = useCurrentFrame();
  const projectX = useProjectX(beats, layout);
  const { track, finalStopSize, logoSize, lineStartX } = layout;
  const lineStyle = getLineStyle(layout);
  // The line meets the final stop at its edge, not its centre.
  const lineLength = track.endX - finalStopSize / 2 - lineStartX;
  if (frame < beats.moveStart) {
    return null;
  }
  const drawnLength = interpolate(frame, [beats.moveStart, beats.moveStart + ENTER_FRAMES], [0, lineLength], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easings.enter,
  });
  return (
    <>
      <Interactive.Div
        name="Track"
        style={{
          ...lineStyle,
          backgroundColor: colors.borderSubtle,
          width: drawnLength,
        }}
      />
      <div
        style={{
          ...lineStyle,
          backgroundColor: colors.secondary,
          width: Math.min(projectX - lineStartX, drawnLength),
        }}
      />
      {[track.handoverX, track.middleX].map(x => (
        <div
          key={x}
          style={{
            ...centredAt(x, track.y, STOP_SIZE),
            boxSizing: 'border-box',
            borderRadius: '50%',
            border: `6px solid ${projectX >= x ? colors.secondary : colors.borderSubtle}`,
            backgroundColor: projectX >= x ? colors.secondary : colors.background,
            scale: interpolate(frame, [beats.moveStart, beats.moveStart + ENTER_FRAMES], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: easings.enter,
            }),
          }}
        />
      ))}
      <Interactive.Div
        name="Final stop"
        style={{
          ...centredAt(track.endX, track.y, finalStopSize),
          boxSizing: 'border-box',
          borderRadius: '50%',
          border: `6px solid ${colors.borderSubtle}`,
          scale: interpolate(frame, [beats.moveStart, beats.moveStart + ENTER_FRAMES], [0.6, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: easings.enter,
          }),
          opacity: interpolate(frame, [beats.moveStart, beats.moveStart + ENTER_FRAMES], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: easings.enter,
          }),
        }}
      />
      {frame >= beats.carryEnd && (
        <Interactive.Div
          name="Completed stop"
          style={{
            ...centredAt(track.endX, track.y, finalStopSize),
            borderRadius: '50%',
            backgroundColor: colors.success,
            // Grows out from behind the logo, which hides it at its starting size.
            scale: interpolate(
              frame,
              [beats.carryEnd, beats.carryEnd + ENTER_FRAMES],
              [logoSize / finalStopSize - 0.02, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easings.enter },
            ),
          }}
        />
      )}
    </>
  );
};

/** The token arrives inside the new message, waits while the chat closes, then sets off. */
const Token: FC<{ readonly beats: Beats; readonly size: number }> = ({ beats, size }) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Token"
      style={{
        ...centredAt(0, 0, size),
        borderRadius: '50%',
        backgroundColor: colors.accent,
        opacity: interpolate(frame, [0, beats.messageSettled], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easings.enter,
        }),
        // The same slide as the message that holds it.
        translate: interpolate(frame, [0, beats.messageSettled], ['0px 80px', '0px 0px'], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easings.enter,
        }),
      }}
    />
  );
};

const Logo: FC<{ readonly beats: Beats; readonly size: number }> = ({ beats, size }) => {
  const frame = useCurrentFrame();
  return (
    <Img
      src={logo}
      style={{
        ...centredAt(0, 0, size),
        opacity: interpolate(frame, [beats.logoStart, beats.logoStart + ENTER_FRAMES / 3], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easings.enter,
        }),
        scale: interpolate(frame, [beats.logoStart, beats.logoStart + ENTER_FRAMES], [0.6, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easings.enter,
        }),
      }}
    />
  );
};

/** What travels along the track. The logo covers the token, so the hand-over needs no exit. */
export const Project: FC<{ readonly beats: Beats; readonly layout: Scene1Layout }> = ({ beats, layout }) => (
  <div style={{ position: 'absolute', left: useProjectX(beats, layout), top: layout.track.y }}>
    <Token beats={beats} size={layout.tokenSize} />
    <Logo beats={beats} size={layout.logoSize} />
  </div>
);
