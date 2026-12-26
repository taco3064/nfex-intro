import type { CSSProperties, FC, ReactNode } from 'react';
import { COLUMN_CENTER } from './layout';
import { menuColors, shadows, stageColors } from './palette';

/** The size of the recorded ordering page, in its own pixels. Taps are given in the same pixels. */
const PAGE = { width: 390, height: 690 } as const;

const BEZEL = 16;
const TAP_SIZE = 90;

/** A finger on the page: where it is, and how far it has come down, from 0 to 1. */
export type Tap = { readonly x: number; readonly y: number; readonly progress: number };

type PhoneProps = {
  readonly top: number;
  /** The width of its screen. */
  readonly width?: number;
  readonly tap?: Tap;
  readonly style?: CSSProperties;
  readonly children: ReactNode;
};

/** A phone with the ordering page on its screen, and a round marker where the guest taps. */
export const Phone: FC<PhoneProps> = ({ top, width = 590, tap, style, children }) => {
  const scale = width / PAGE.width;
  return (
    <div
      style={{
        position: 'absolute',
        left: COLUMN_CENTER - width / 2 - BEZEL,
        top,
        padding: BEZEL,
        borderRadius: 62,
        background: stageColors.phone,
        boxShadow: shadows.large,
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          width,
          height: PAGE.height * scale,
          borderRadius: 46,
          overflow: 'hidden',
          background: menuColors.page,
        }}
      >
        {children}
        {tap && (
          <div
            style={{
              position: 'absolute',
              left: tap.x * scale - TAP_SIZE / 2,
              top: tap.y * scale - TAP_SIZE / 2,
              width: TAP_SIZE,
              height: TAP_SIZE,
              borderRadius: TAP_SIZE / 2,
              background: stageColors.tapFill,
              border: `4px solid ${stageColors.tapBorder}`,
              boxSizing: 'border-box',
              transform: `scale(${1.5 - 0.6 * tap.progress})`,
              opacity: tap.progress,
            }}
          />
        )}
      </div>
    </div>
  );
};
