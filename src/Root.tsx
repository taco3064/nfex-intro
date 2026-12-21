import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/noto-sans-tc/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import { Fragment } from 'react';
import type { FC } from 'react';
import { Composition } from 'remotion';
import { Intro } from './Intro';
import { sceneComponents } from './scenes';
import { FPS, HEIGHT, inLanguage, LANGUAGES, storyboard, WIDTH } from './storyboard';
import type { Language } from './storyboard';
import { getSceneFrames, getTotalFrames } from './timing';

/** What each language adds to a composition's id. */
const idSuffixes: Readonly<Record<Language, string>> = { 'en': '', 'zh-TW': 'ZhTW' };

/** In every language, the whole film and each scene on its own. */
export const Root: FC = () => LANGUAGES.map(language => (
  <Fragment key={language}>
    <Composition
      id={`Intro${idSuffixes[language]}`}
      component={Intro}
      defaultProps={{ language }}
      durationInFrames={getTotalFrames(language)}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    {storyboard.map(scene => (
      <Composition
        key={scene.id}
        id={`${scene.id}${idSuffixes[language]}`}
        component={sceneComponents[scene.id]}
        defaultProps={{ language }}
        durationInFrames={getSceneFrames(inLanguage(scene, language))}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    ))}
  </Fragment>
));
