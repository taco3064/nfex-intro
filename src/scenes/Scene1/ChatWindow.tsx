import type { FC } from 'react';
import { interpolate, Interactive, useCurrentFrame } from 'remotion';
import { colors, easings, safeArea } from '../../theme';
import type { Beats } from './beats';
import { track } from './layout';

const box = { left: safeArea.horizontal, top: 420, width: 1040, height: 380 } as const;
const HEADER_HEIGHT = 72;

const Line: FC<{ readonly width: number }> = ({ width }) => (
  <div style={{ width, height: 14, borderRadius: 7, backgroundColor: colors.border }} />
);

/** The × that says this window can be closed. */
const CloseIcon: FC = () => (
  <svg width={28} height={28} viewBox="0 0 28 28" stroke={colors.secondary} strokeWidth={4} strokeLinecap="round">
    <path d="M4 4 L24 24 M24 4 L4 24" />
  </svg>
);

/** A chat with a new message coming in. It closes by shrinking into the token that message holds. */
export const ChatWindow: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();
  if (frame >= beats.closeEnd) {
    return null;
  }
  return (
    <Interactive.Div
      name="Chat window"
      style={{
        position: 'absolute',
        ...box,
        boxSizing: 'border-box',
        overflow: 'hidden',
        borderRadius: 28,
        border: `3px solid ${colors.borderSubtle}`,
        backgroundColor: colors.surface,
        transformOrigin: `${track.startX - box.left}px ${track.y - box.top}px`,
        scale: interpolate(frame, [beats.closeStart, beats.closeEnd], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easings.move,
        }),
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          height: HEADER_HEIGHT,
          padding: '0 32px',
          borderBottom: `3px solid ${colors.borderSubtle}`,
        }}
      >
        <Line width={180} />
        <CloseIcon />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 37,
          top: 104,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 18,
          width: 480,
          height: 96,
          boxSizing: 'border-box',
          padding: '0 32px',
          borderRadius: '24px 24px 6px 24px',
          backgroundColor: colors.raised,
        }}
      >
        <Line width={400} />
        <Line width={260} />
      </div>
      <Interactive.Div
        name="New message"
        style={{
          position: 'absolute',
          left: 37,
          // The window's 3 px border offsets its children from the box.
          top: track.y - box.top - 3 - 48,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 18,
          width: 560,
          height: 96,
          boxSizing: 'border-box',
          paddingLeft: 112,
          borderRadius: '24px 24px 24px 6px',
          backgroundColor: colors.raised,
          opacity: interpolate(frame, [0, beats.messageSettled], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: easings.enter,
          }),
          translate: interpolate(frame, [0, beats.messageSettled], ['0px 80px', '0px 0px'], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: easings.enter,
          }),
        }}
      >
        <Line width={400} />
        <Line width={300} />
      </Interactive.Div>
    </Interactive.Div>
  );
};
