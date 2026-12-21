import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import type { FC } from 'react';
import { Composition } from 'remotion';
import { Intro } from './Intro';
import { sceneComponents } from './scenes';
import { FPS, HEIGHT, storyboard, WIDTH } from './storyboard';
import { getSceneFrames, TOTAL_FRAMES } from './timing';

export const Root: FC = () => (
  <>
    <Composition
      id="Intro"
      component={Intro}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    {storyboard.map(scene => (
      <Composition
        key={scene.id}
        id={scene.id}
        component={sceneComponents[scene.id]}
        durationInFrames={getSceneFrames(scene)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    ))}
  </>
);
