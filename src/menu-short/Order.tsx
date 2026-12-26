import type { FC } from 'react';
import { Freeze, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import type { Language } from '../storyboard';
import tapsEn from './taps-en.json';
import tapsZhTW from './taps-zh-TW.json';

/** Each language's recording: how many frames it has, and the frame and place of every tap in it. */
export const recordings = { 'en': tapsEn, 'zh-TW': tapsZhTW } as const;

type OrderProps = {
  readonly language: Language;
  /** The frame of the part where the recording starts to play. */
  readonly start?: number;
  /** Recorded frames per frame of the film; 0 holds the first one. */
  readonly rate?: number;
  /** The last recorded frame to show, which then stands; without it the recording plays to its end. */
  readonly end?: number;
};

/** The recorded order on the ordering page: its first frame until `start`, and its last one, or `end`, once it has played. */
export const Order: FC<OrderProps> = ({ language, start = 0, rate = 0, end = recordings[language].frames - 1 }) => {
  const recorded = Math.round((useCurrentFrame() - start) * rate);
  return (
    <Freeze frame={Math.max(0, Math.min(end, recorded))}>
      <OffthreadVideo
        muted
        src={staticFile(`menu-case/order-${language}.mp4`)}
        style={{ width: '100%', display: 'block' }}
      />
    </Freeze>
  );
};
