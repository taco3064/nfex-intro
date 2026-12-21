import type { FC } from 'react';
import { Img, Interactive, interpolate, useCurrentFrame } from 'remotion';
import statusCard from '../../../assets/cards/status-dark.png';
import { colors, easings } from '../../theme';
import type { Beats } from './beats';
import { bubble, clamp } from './layout';

/** Enlarged so the image's small text reads at about the note size. */
const SCALE = 1.2;
const IMAGE_WIDTH = 840 * SCALE;

/** The part of the image from "Your Issues" to the bar's legend; what follows belongs to a later scene. */
const CROP_TOP = 195 * SCALE;
const CROP_HEIGHT = 290 * SCALE;

const BORDER = 3;

/** A Nibfin chat card with the station's status, as a message in a chat. */
export const ChatBubble: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Chat bubble"
      style={{
        position: 'absolute',
        left: bubble.left,
        top: bubble.top,
        transformOrigin: 'bottom left',
        opacity: interpolate(frame, beats.bubbleExit, [1, 0], { ...clamp, easing: easings.exit }),
        scale: interpolate(frame, beats.bubbleExit, [1, 0.94], { ...clamp, easing: easings.exit }),
      }}
    >
      <div
        style={{
          width: IMAGE_WIDTH,
          padding: '12px 0',
          // Keeps the image's square corners inside the bubble's round ones.
          overflow: 'hidden',
          backgroundColor: colors.background,
          border: `${BORDER}px solid ${colors.border}`,
          borderRadius: 36,
        }}
      >
        <div style={{ height: CROP_HEIGHT, overflow: 'hidden' }}>
          <Img
            src={statusCard}
            style={{ display: 'block', width: IMAGE_WIDTH, marginTop: -CROP_TOP }}
          />
        </div>
      </div>
      {/* The tail covers the bubble's bottom border where the two meet. */}
      <svg
        width={60}
        height={30}
        style={{ position: 'absolute', left: 56, top: '100%', marginTop: -BORDER, overflow: 'visible' }}
      >
        <path d="M0 0 L4 26 L44 0 Z" fill={colors.background} />
        <path
          d="M0 1.5 L4 26 L44 1.5"
          fill="none"
          stroke={colors.border}
          strokeWidth={BORDER}
          strokeLinejoin="round"
        />
      </svg>
    </Interactive.Div>
  );
};
