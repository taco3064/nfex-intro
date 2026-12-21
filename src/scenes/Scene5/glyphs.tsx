import type { FC } from 'react';

type DrawnPathProps = {
  readonly d: string;
  readonly color: string;
  readonly width: number;
  /** How much of the path is drawn, from 0 to 1. */
  readonly drawn: number;
  readonly opacity?: number;
};

/** A stroke that draws itself from its first point. */
export const DrawnPath: FC<DrawnPathProps> = ({ d, color, width, drawn, opacity = 1 }) => (
  drawn > 0 && (
    <path
      d={d}
      fill="none"
      opacity={opacity}
      pathLength={1}
      stroke={color}
      strokeDasharray="1 1"
      strokeDashoffset={1 - drawn}
      strokeLinejoin="round"
      strokeWidth={width}
    />
  )
);

type GlyphProps = {
  readonly color: string;
};

/** Head and shoulders, centred on the origin, about 60 px tall. */
export const Person: FC<GlyphProps> = ({ color }) => (
  <g fill={color}>
    <circle cy={-14} r={15} />
    <path d="M -29 30 C -29 -2 29 -2 29 30 Z" />
  </g>
);

/** A branch joining the main line, centred on the origin, about 64 px tall. */
export const MergeGlyph: FC<GlyphProps> = ({ color }) => (
  <g fill="none" stroke={color} strokeWidth={7}>
    <path d="M -17 -13 V 13 M -17 -13 C -17 6 -4 9 8 9" />
    <circle cx={-17} cy={-22} r={9} />
    <circle cx={-17} cy={22} r={9} />
    <circle cx={17} cy={9} r={9} />
  </g>
);

export const TICK_PATH = 'M -24 2 L -7 19 L 25 -16';
