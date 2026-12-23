import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/noto-sans-tc/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import type { FC } from 'react';
import { Composition } from 'remotion';
import { getCompositions } from './compositions';
import { Intro } from './Intro';
import { sceneComponents } from './scenes';
import { getShortCompositions } from './short/compositions';
import { Short } from './short/Short';
import { FPS } from './storyboard';

/** In every language and orientation, the whole film and each scene on its own, and each language's vertical short. */
export const Root: FC = () => (
  <>
    {getCompositions().map(entry => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={entry.sceneId === null ? Intro : sceneComponents[entry.sceneId]}
        defaultProps={{ language: entry.language, orientation: entry.orientation }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={entry.width}
        height={entry.height}
      />
    ))}
    {getShortCompositions().map(entry => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={Short}
        defaultProps={{ language: entry.language }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={entry.width}
        height={entry.height}
      />
    ))}
  </>
);
