import type { FC } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { apprenticeShotTimings } from './timing';

/** The clay picture: eleven clips with plain cuts between them, each played once at its own speed. Both languages share it. */
export const Picture: FC = () => (
  <AbsoluteFill>
    {apprenticeShotTimings.map(({ id, from, to, clip }) => (
      <Sequence key={id} name={id} from={from} durationInFrames={to - from}>
        <OffthreadVideo
          muted
          src={staticFile(`apprentice/${clip}`)}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);
