import { Fragment } from 'react';
import type { FC } from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { WIDTH } from '../storyboard';
import type { InstallTextName, Language } from '../storyboard';
import type { InstallTexts } from './copy';
import { installColors, stopColors } from './palette';
import { getConnectorProgress, getMotionStyle, getRiseMotion, getStopMotion } from './text-motion';
import { installRoad, installTextSizes } from './timing';
import type { InstallRoadStop } from './timing';
import { Words } from './Words';

type RoadProps = {
  readonly language: Language;
  readonly texts: InstallTexts;
};

const getStopColors = (name: InstallTextName) => {
  const plateColors = stopColors[name];
  if (!plateColors) {
    throw new Error(`The stop "${name}" of the installation film has no colors.`);
  }
  return plateColors;
};

const Note: FC<{ readonly text: string }> = ({ text }) => {
  const { style, right, y, paddingTop, paddingBottom, paddingX, radius, lineHeight } = installRoad.note;
  return (
    <div
      style={{
        position: 'absolute',
        right: WIDTH - right,
        top: y,
        padding: `${paddingTop}px ${paddingX}px ${paddingBottom}px`,
        borderRadius: radius,
        backgroundColor: installColors.plate.plate,
      }}
    >
      <Words text={text} size={installTextSizes[style]} color={installColors.plate.text} lineHeight={lineHeight} />
    </div>
  );
};

/** One stop with its time under it. It takes its room before it is on screen, so the others never move. */
const Stop: FC<{ readonly stop: InstallRoadStop } & RoadProps> = ({ stop, language, texts }) => {
  const motion = getStopMotion(useCurrentFrame(), { from: stop.from[language], to: installRoad.to });
  const { style, y, height, paddingTop, paddingBottom, paddingX, radius, lineHeight } = installRoad.stopPlate;
  const { plate, text } = getStopColors(stop.text);
  const timeSize = installTextSizes[installRoad.time.style];

  return (
    <div
      style={{
        position: 'relative',
        flex: 'none',
        boxSizing: 'border-box',
        height,
        padding: `${paddingTop}px ${paddingX}px ${paddingBottom}px`,
        borderRadius: radius,
        backgroundColor: plate,
        ...(motion ? getMotionStyle(motion) : { visibility: 'hidden' }),
      }}
    >
      <Words text={texts[stop.text]} size={installTextSizes[style]} color={text} lineHeight={lineHeight} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: installRoad.time.y - y - timeSize / 2,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Words text={texts[stop.time]} size={timeSize} color={installColors.plate.text} />
      </div>
    </div>
  );
};

/** The line that leads to a stop. It is drawn from left to right as the stop appears. */
const Connector: FC<{ readonly to: InstallRoadStop; readonly language: Language }> = ({ to, language }) => {
  const progress = getConnectorProgress(useCurrentFrame(), { from: to.from[language], to: installRoad.to });
  const { y, thickness, gap } = installRoad.connector;
  return (
    <div
      style={{
        flex: '1 1 0',
        height: thickness,
        margin: `${y - thickness / 2 - installRoad.stopPlate.y}px ${gap}px 0`,
        backgroundColor: installColors.connector,
        transform: `scaleX(${progress})`,
        transformOrigin: 'left',
      }}
    />
  );
};

/** The strip with the real times of the demo Issue. */
const Strip: FC<RoadProps> = ({ language, texts }) => {
  const motion = getRiseMotion(useCurrentFrame(), installRoad);
  if (!motion) {
    return null;
  }
  const { x, y, width, height, radius, stops, stopPlate, note } = installRoad;

  return (
    <div style={{ position: 'absolute', inset: 0, ...getMotionStyle(motion) }}>
      <Note text={texts[note.text]} />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'flex-start',
          width,
          height,
          padding: `${stopPlate.y - y}px ${stopPlate.insetX}px 0`,
          borderRadius: radius,
          backgroundColor: installColors.plate.plate,
        }}
      >
        {stops.map((stop, index) => (
          <Fragment key={stop.text}>
            {index > 0 && <Connector to={stop} language={language} />}
            <Stop stop={stop} language={language} texts={texts} />
          </Fragment>
        ))}
      </div>
    </div>
  );
};

/** The picture of the Issue's labels after it was delivered. */
const Proof: FC<{ readonly language: Language }> = ({ language }) => {
  const { image, x, y, width, height, border, radius, from } = installRoad.proof;
  const motion = getRiseMotion(useCurrentFrame(), { from: from[language], to: installRoad.to });
  return motion && (
    <Img
      src={staticFile(`install/${image}`)}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        boxSizing: 'border-box',
        width,
        height,
        border: `${border}px solid ${installColors.proofBorder}`,
        borderRadius: radius,
        boxShadow: `0 16px 40px ${installColors.proofShadow}`,
        ...getMotionStyle(motion),
      }}
    />
  );
};

/** What the train shot shows over the clay: the strip that fills in stop by stop, and then the labels. */
export const Road: FC<RoadProps> = ({ language, texts }) => (
  <>
    <Strip language={language} texts={texts} />
    <Proof language={language} />
  </>
);
