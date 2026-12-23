import type { FC } from 'react';
import { Img, Interactive, interpolate, useCurrentFrame } from 'remotion';
import logo from '../../../assets/logo.png';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { colors, easings, fonts } from '../../theme';
import type { SceneProps } from '../props';
import { ENTER_FRAMES, getBeats } from './beats';
import { LINE_HEIGHT, layouts } from './layout';
import type { Scene7Layout } from './layout';
import { ProjectMap } from './ProjectMap';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Full strength two frames after `start`, so nothing is ever read, or caught in a still, half transparent. */
const getAppearance = (frame: number, start: number): number =>
  interpolate(frame, [start - 1, start + 2], [0, 1], { ...clamp, easing: easings.enter });

export const Logo: FC<Scene7Layout['logo'] & { readonly start: number }> = ({ start, left, top, size }) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Logo"
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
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

type TextBlockProps = Scene7Layout['statement'] & {
  readonly name: string;
  readonly start: number;
  readonly color: string;
  readonly fontFamily: string;
  readonly text: string;
};

/**
 * A text block on the shared left edge that rises into place from `start`. It breaks lines where
 * the text does; given a `maxWidth`, it also wraps any line wider than that, into lines of even length.
 * Given a `height`, it sits at the bottom of that space.
 */
export const TextBlock: FC<TextBlockProps> = ({ name, start, left, top, maxWidth, height, fontSize, color, fontFamily, text }) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name={name}
      style={{
        position: 'absolute',
        left,
        top,
        maxWidth,
        height,
        // Given a height, the text sits at its bottom.
        ...(height === undefined ? {} : { display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }),
        color,
        fontFamily,
        fontSize,
        fontWeight: 600,
        letterSpacing: '-0.03em',
        lineHeight: LINE_HEIGHT,
        whiteSpace: maxWidth === undefined ? 'pre' : 'pre-wrap',
        // Where lines wrap, even out their lengths so no word is left alone on a short line.
        textWrap: maxWidth === undefined ? undefined : 'balance',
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
  const layout = layouts[orientation];
  return (
    <SceneFrame orientation={orientation}>
      <ProjectMap beats={beats} box={layout.map ?? undefined} />
      <Logo start={beats.logo} {...layout.logo} />
      <TextBlock
        name="Statement"
        start={beats.statement}
        {...layout.statement}
        color={colors.text}
        fontFamily={fonts.heading}
        text={scene.texts.statement}
      />
      <TextBlock
        name="Website"
        start={beats.website}
        {...layout.website}
        color={colors.accent}
        fontFamily={fonts.body}
        text="taco3064.github.io/gh-nibfin"
      />
    </SceneFrame>
  );
};
