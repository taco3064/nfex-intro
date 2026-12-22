import type { FC } from 'react';
import { Img, Interactive, interpolate, useCurrentFrame } from 'remotion';
import statusCard from '../../../assets/cards/status-dark.png';
import { colors, easings } from '../../theme';
import type { Beats } from './beats';
import { BUBBLE_BORDER, clamp, getBubbleSize } from './layout';
import type { Scene4Layout } from './layout';

type ChatBubbleProps = { readonly beats: Beats; readonly layout: Scene4Layout };

/**
 * A Nibfin chat card with the station's status, as a message in a chat. The screenshot is enlarged
 * so its small text reads at about the note size.
 */
export const ChatBubble: FC<ChatBubbleProps> = ({ beats, layout }) => {
  const frame = useCurrentFrame();
  const { imageWidth, cropTop, cropHeight, padding } = getBubbleSize(layout.bubble.scale);
  return (
    <Interactive.Div
      name="Chat bubble"
      style={{
        position: 'absolute',
        left: layout.bubble.left,
        top: layout.bubble.top,
        transformOrigin: 'bottom left',
        opacity: interpolate(frame, beats.bubbleExit, [1, 0], { ...clamp, easing: easings.exit }),
        scale: interpolate(frame, beats.bubbleExit, [1, 0.94], { ...clamp, easing: easings.exit }),
      }}
    >
      <div
        style={{
          width: imageWidth,
          padding: `${padding}px 0`,
          // Keeps the image's square corners inside the bubble's round ones.
          overflow: 'hidden',
          backgroundColor: colors.background,
          border: `${BUBBLE_BORDER}px solid ${colors.border}`,
          borderRadius: 36,
        }}
      >
        <div style={{ height: cropHeight, overflow: 'hidden' }}>
          <Img
            src={statusCard}
            style={{ display: 'block', width: imageWidth, marginTop: -cropTop }}
          />
        </div>
      </div>
      {/* The tail covers the bubble's bottom border where the two meet. */}
      <svg
        width={60}
        height={30}
        style={{ position: 'absolute', left: 56, top: '100%', marginTop: -BUBBLE_BORDER, overflow: 'visible' }}
      >
        <path d="M0 0 L4 26 L44 0 Z" fill={colors.background} />
        <path
          d="M0 1.5 L4 26 L44 1.5"
          fill="none"
          stroke={colors.border}
          strokeWidth={BUBBLE_BORDER}
          strokeLinejoin="round"
        />
      </svg>
    </Interactive.Div>
  );
};
