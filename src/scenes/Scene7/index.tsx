import type { FC, ReactNode } from 'react';
import { Img, Interactive, interpolate, useCurrentFrame } from 'remotion';
import logo from '../../../assets/logo.png';
import { SceneFrame } from '../../components/SceneFrame';
import { FPS, getScene } from '../../storyboard';
import { colors, easings, fonts, fontSizes, safeArea } from '../../theme';
import { getLogoCueFrame, getSceneFrames, getSentenceTimings } from '../../timing';
import { ProjectMap } from './ProjectMap';

const scene = getScene('Scene7');
const logoCue = getLogoCueFrame(scene);
const [, statement, invitation] = getSentenceTimings(scene);

const LOGO_SIZE = 260;
const ENTER_FRAMES = Math.round(0.6 * FPS);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Full strength two frames after `start`, so nothing is ever read, or caught in a still, half transparent. */
const getAppearance = (frame: number, start: number): number =>
  interpolate(frame, [start - 1, start + 2], [0, 1], { ...clamp, easing: easings.enter });

const Logo: FC = () => {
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
        opacity: getAppearance(frame, logoCue),
        scale: interpolate(frame, [logoCue, logoCue + ENTER_FRAMES], [0.6, 1], {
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
  readonly children: ReactNode;
};

/** A text block on the shared left edge that rises into place from `start`. */
const TextBlock: FC<TextBlockProps> = ({ name, start, top, color, fontFamily, children }) => {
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
        whiteSpace: 'nowrap',
        opacity: getAppearance(frame, start),
        translate: interpolate(frame, [start, start + ENTER_FRAMES], ['0px 32px', '0px 0px'], {
          ...clamp,
          easing: easings.enter,
        }),
      }}
    >
      {children}
    </Interactive.Div>
  );
};

/** The closing scene: the logo, the promise and where to start, beside a project that finishes itself. */
export const Scene7: FC = () => (
  <SceneFrame>
    <ProjectMap
      outlineStart={statement.start}
      outlineEnd={statement.start + 0.6 * (statement.end - statement.start)}
      completionStart={invitation.start}
      completionEnd={getSceneFrames(scene)}
    />
    <Logo />
    <TextBlock name="Statement" start={statement.start} top={474} color={colors.text} fontFamily={fonts.heading}>
      Hand over the whole project,
      <br />
      not a task.
    </TextBlock>
    <TextBlock name="Website" start={invitation.start} top={692} color={colors.accent} fontFamily={fonts.body}>
      taco3064.github.io/gh-nibfin
    </TextBlock>
  </SceneFrame>
);
