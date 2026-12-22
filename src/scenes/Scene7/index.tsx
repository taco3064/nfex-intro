import type { FC } from 'react';
import { Img, Interactive, interpolate, useCurrentFrame } from 'remotion';
import logo from '../../../assets/logo.png';
import { LandscapeFallback } from '../../components/LandscapeFallback';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { colors, easings, fonts, fontSizes, safeArea } from '../../theme';
import type { SceneProps } from '../props';
import { ENTER_FRAMES, getBeats } from './beats';
import { ProjectMap } from './ProjectMap';

const LOGO_SIZE = 260;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Full strength two frames after `start`, so nothing is ever read, or caught in a still, half transparent. */
const getAppearance = (frame: number, start: number): number =>
  interpolate(frame, [start - 1, start + 2], [0, 1], { ...clamp, easing: easings.enter });

const Logo: FC<{ readonly start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Logo"
      style={{
        position: 'absolute',
        left: safeArea.horizontal,
        top: 150,
        width: LOGO_SIZE,
        height: LOGO_SIZE,
        opacity: getAppearance(frame, start),
        scale: interpolate(frame, [start, start + ENTER_FRAMES], [0.6, 1], {
          ...clamp,
          easing: easings.enter,
          output: 'perceptual-scale',
        }),
      }}
    >
      <Img src={logo} style={{ width: '100%', height: '100%' }} />
    </Interactive.Div>
  );
};

type TextBlockProps = {
  readonly name: string;
  readonly start: number;
  readonly top: number;
  readonly color: string;
  readonly fontFamily: string;
  readonly text: string;
};

/** A text block on the shared left edge that rises into place from `start`. */
const TextBlock: FC<TextBlockProps> = ({ name, start, top, color, fontFamily, text }) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name={name}
      style={{
        position: 'absolute',
        left: safeArea.horizontal,
        top,
        color,
        fontFamily,
        fontSize: fontSizes.title,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: 1.1,
        whiteSpace: 'pre',
        opacity: getAppearance(frame, start),
        translate: interpolate(frame, [start, start + ENTER_FRAMES], ['0px 32px', '0px 0px'], {
          ...clamp,
          easing: easings.enter,
        }),
      }}
    >
      {text}
    </Interactive.Div>
  );
};

/** The closing scene: the logo, the promise and where to start, beside a project that finishes itself. */
export const Scene7: FC<SceneProps> = ({ language, orientation }) => {
  const scene = inLanguage(getScene('Scene7'), language);
  const beats = getBeats(scene);
  return (
    <LandscapeFallback orientation={orientation}>
      <SceneFrame orientation="landscape">
        <ProjectMap beats={beats} />
        <Logo start={beats.logo} />
        <TextBlock
          name="Statement"
          start={beats.statement}
          top={474}
          color={colors.text}
          fontFamily={fonts.heading}
          text={scene.texts.statement}
        />
        <TextBlock
          name="Website"
          start={beats.website}
          top={692}
          color={colors.accent}
          fontFamily={fonts.body}
          text="taco3064.github.io/gh-nibfin"
        />
      </SceneFrame>
    </LandscapeFallback>
  );
};
