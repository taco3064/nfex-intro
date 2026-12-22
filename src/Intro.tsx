import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { wipe } from '@remotion/transitions/wipe';
import { Fragment } from 'react';
import type { FC } from 'react';
import { Narration } from './components/Narration';
import { Soundtrack } from './components/Soundtrack';
import { sceneComponents } from './scenes';
import { inLanguage, storyboard, TRANSITION_FRAMES } from './storyboard';
import type { Language } from './storyboard';
import { easings } from './theme';
import type { Orientation } from './theme';
import { getMountedFrames } from './timing';

/**
 * The whole film in one language and orientation: every scene in storyboard order, each wiping over the one before it,
 * with the narration, its captions and the sounds on top.
 */
export const Intro: FC<{ readonly language: Language; readonly orientation: Orientation }> = ({
  language,
  orientation,
}) => (
  <>
    <TransitionSeries>
      {storyboard.map((scene, index) => {
        const SceneComponent = sceneComponents[scene.id];
        return (
          <Fragment key={scene.id}>
            {index > 0 && (
              <TransitionSeries.Transition
                presentation={wipe()}
                timing={linearTiming({ durationInFrames: TRANSITION_FRAMES, easing: easings.move })}
              />
            )}
            <TransitionSeries.Sequence name={scene.title} durationInFrames={getMountedFrames(inLanguage(scene, language))}>
              <SceneComponent language={language} orientation={orientation} />
            </TransitionSeries.Sequence>
          </Fragment>
        );
      })}
    </TransitionSeries>
    <Narration language={language} orientation={orientation} />
    <Soundtrack language={language} />
  </>
);
