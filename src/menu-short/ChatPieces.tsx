import type { FC, ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { column } from './layout';
import { go, rise } from './motion';
import { menuColors, shadows, stageColors } from './palette';

/** The card a conversation with Claude stands in. */
export const ChatCard: FC<{ readonly height: number; readonly children: ReactNode }> = ({ height, children }) => (
  <div
    style={{
      position: 'absolute',
      left: column.left,
      top: 560,
      width: column.width,
      height,
      boxSizing: 'border-box',
      borderRadius: 48,
      background: stageColors.card,
      boxShadow: shadows.large,
      padding: 40,
      display: 'flex',
      flexDirection: 'column',
      gap: 24,
    }}
  >
    {children}
  </div>
);

/** What the manager writes, on the right as in a chat app. */
export const Bubble: FC<{ readonly start: number; readonly children: ReactNode }> = ({ start, children }) => (
  <div
    style={{
      alignSelf: 'flex-end',
      maxWidth: 740,
      padding: '26px 32px',
      borderRadius: 34,
      fontSize: 40,
      lineHeight: 1.4,
      fontWeight: 500,
      color: menuColors.text,
      background: stageColors.bubble,
      ...rise(go(useCurrentFrame(), start)),
    }}
  >
    {children}
  </div>
);

/** A green circle whose check draws itself from `start`. */
const CheckMark: FC<{ readonly start: number }> = ({ start }) => (
  <svg width="46" height="46" viewBox="0 0 46 46">
    <circle cx="23" cy="23" r="23" fill={stageColors.success} />
    <path
      d="M13 24l7 7 13-15"
      fill="none"
      stroke={stageColors.onStrong}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - go(useCurrentFrame(), start, 10)}
    />
  </svg>
);

/** Three dots that light up one after another while something is still running. */
const WaitingDots: FC = () => {
  const frame = useCurrentFrame();
  return (
    <span style={{ display: 'flex', gap: 8 }}>
      {[0, 1, 2].map(index => (
        <i
          key={index}
          style={{
            width: 13,
            height: 13,
            borderRadius: 7,
            background: menuColors.main,
            opacity: 0.35 + 0.65 * Math.max(0, Math.sin((frame - index * 5) / 5)),
          }}
        />
      ))}
    </span>
  );
};

/** One line on what Claude is doing: finished with a green check, or still running. */
export const Status: FC<{ readonly start: number; readonly done?: boolean; readonly children: ReactNode }> = ({
  start,
  done = false,
  children,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      fontSize: 36,
      fontWeight: 600,
      color: done ? stageColors.success : menuColors.soft,
      ...rise(go(useCurrentFrame(), start)),
    }}
  >
    {done ? <CheckMark start={start + 4} /> : <WaitingDots />}
    {children}
  </div>
);
