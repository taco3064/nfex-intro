import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/noto-sans-tc/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import type { FC } from 'react';
import { Composition } from 'remotion';
import { ApprenticeFilm } from './apprentice/ApprenticeFilm';
import { getApprenticeFilmCompositions } from './apprentice/compositions';
import { getCompositions } from './compositions';
import { getInstallFilmCompositions } from './install/compositions';
import { InstallFilm } from './install/InstallFilm';
import { Intro } from './Intro';
import { sceneComponents } from './scenes';
import { getMenuShortCompositions } from './menu-short/compositions';
import { MenuShort } from './menu-short/MenuShort';
import { getShortCompositions } from './short/compositions';
import { Short } from './short/Short';
import { FPS } from './storyboard';
import { getUpgradeShortCompositions } from './upgrade-short/compositions';
import { UpgradeShort } from './upgrade-short/UpgradeShort';

/** In every language and orientation, the whole film and each scene on its own, and each language's vertical short, menu case Short, clay paintings Short, installation film and sorcerer's apprentice film. */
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
    {getMenuShortCompositions().map(entry => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={MenuShort}
        defaultProps={{ language: entry.language }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={entry.width}
        height={entry.height}
      />
    ))}
    {getUpgradeShortCompositions().map(entry => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={UpgradeShort}
        defaultProps={{ language: entry.language }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={entry.width}
        height={entry.height}
      />
    ))}
    {getInstallFilmCompositions().map(entry => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={InstallFilm}
        defaultProps={{ language: entry.language }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={entry.width}
        height={entry.height}
      />
    ))}
    {getApprenticeFilmCompositions().map(entry => (
      <Composition
        key={entry.id}
        id={entry.id}
        component={ApprenticeFilm}
        defaultProps={{ language: entry.language }}
        durationInFrames={entry.durationInFrames}
        fps={FPS}
        width={entry.width}
        height={entry.height}
      />
    ))}
  </>
);
