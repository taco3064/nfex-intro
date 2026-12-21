import type { FC } from 'react';
import { colors } from '../../theme';

const RADIUS = 28;
const TAIL = { width: 26, height: 40 } as const;

/** A rounded rectangle whose bottom left corner runs out into a chat bubble's tail. */
const bubblePath = (width: number, height: number): string => [
  `M ${RADIUS} 0`,
  `H ${width - RADIUS}`,
  `Q ${width} 0 ${width} ${RADIUS}`,
  `V ${height - RADIUS}`,
  `Q ${width} ${height} ${width - RADIUS} ${height}`,
  `H ${-TAIL.width}`,
  `Q 0 ${height - TAIL.height / 3} 0 ${height - TAIL.height}`,
  `V ${RADIUS}`,
  `Q 0 0 ${RADIUS} 0`,
  'Z',
].join(' ');

/** The drawn shape of a chat bubble; its content goes on top. */
export const Bubble: FC<{
  readonly width: number;
  readonly height: number;
  readonly fill: string;
  readonly stroke?: string;
  /** Which side the speaker is on. */
  readonly tail: 'left' | 'right';
}> = ({ width, height, fill, stroke = colors.border, tail }) => (
  <svg
    width={width}
    height={height}
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      overflow: 'visible',
      scale: tail === 'left' ? '1 1' : '-1 1',
    }}
  >
    <path d={bubblePath(width, height)} fill={fill} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
  </svg>
);
