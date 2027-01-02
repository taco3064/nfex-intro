import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { Words } from '../install/Words';
import type { Language } from '../storyboard';
import type { ApprenticeTexts } from './copy';
import { apprenticeColors } from './palette';
import { getHeadingPlace, getLinePlaces, getPoseIndex, getScrollBoxHeight, getScrollMatrix } from './scroll-transform';
import { scrollText, strokePlace } from './text-layout';
import { getLineScale, getScrollOpacity, getStrokeLength, isInConflict } from './text-motion';
import { apprenticeScrollLayout, apprenticeScrolls, apprenticeStrokeLook, apprenticeStrokes, getApprenticeShotAt } from './timing';

/**
 * A red stroke. The whole stroke slides in from the left behind a window of its own shape, so
 * that its left end stays at its place and both ends are round at every length.
 */
const Stroke: FC<{ readonly top: number; readonly length: number }> = ({ top, length }) => {
  const { width, height } = apprenticeStrokeLook;
  const shape = { width, height, borderRadius: height / 2 };

  return (
    <div style={{ ...shape, position: 'absolute', left: strokePlace.left, top, overflow: 'hidden', transform: `rotate(${strokePlace.turn}deg)` }}>
      <div style={{ ...shape, backgroundColor: apprenticeColors.stroke, transform: `translateX(${length - width}px)` }} />
    </div>
  );
};

type ScrollWordsProps = {
  readonly language: Language;
  readonly texts: ApprenticeTexts;
};

/** The words on the clay scroll. They lie in a flat box that is put on the paper of every pose, so they move and tilt with it. */
export const ScrollWords: FC<ScrollWordsProps> = ({ language, texts }) => {
  const frame = useCurrentFrame();
  const shot = getApprenticeShotAt(frame);
  const scroll = apprenticeScrolls.find(({ shot: id }) => id === shot.id);
  const corners = scroll?.corners[getPoseIndex(frame, shot.from)];
  if (!scroll || !corners) {
    return null;
  }
  const height = getScrollBoxHeight(corners);
  const heading = getHeadingPlace(scroll.heading, height, language);
  const lines = getLinePlaces(scroll.lines, height, language);
  const stroke = apprenticeStrokes.find(({ shot: id }) => id === shot.id);
  const strokeLength = stroke ? getStrokeLength(frame, stroke) : 0;
  const struckLine = stroke && lines[stroke.line];

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: apprenticeScrollLayout.width,
        height,
        opacity: getScrollOpacity(frame, scroll, shot.from),
        transform: `matrix3d(${getScrollMatrix(corners).join(', ')})`,
        transformOrigin: '0 0',
      }}
    >
      <div style={{ position: 'absolute', left: 0, right: 0, top: heading.top, display: 'flex', justifyContent: 'center' }}>
        <Words text={texts[scroll.heading.text]} size={heading.size} color={apprenticeColors.scroll.heading} lineHeight={scrollText.headingLineHeight} />
      </div>
      {lines.map(({ size, top }, index) => {
        const line = scroll.lines[index];
        const { conflict, bullet, line: words } = apprenticeColors.scroll;
        const inConflict = isInConflict(frame, scroll, index);
        return (
          <div
            key={line.text}
            style={{
              position: 'absolute',
              left: apprenticeScrollLayout.left,
              top,
              display: 'flex',
              alignItems: 'center',
              gap: scrollText.bulletGap * size,
              transform: `scale(${getLineScale(frame, line)})`,
              transformOrigin: '0 50%',
            }}
          >
            <div
              style={{
                width: scrollText.bullet * size,
                height: scrollText.bullet * size,
                borderRadius: '50%',
                backgroundColor: inConflict ? conflict : bullet,
              }}
            />
            <Words text={texts[line.text]} size={size} color={inConflict ? conflict : words} lineHeight={scrollText.lineHeight} />
          </div>
        );
      })}
      {strokeLength > 0 && struckLine && <Stroke top={struckLine.top + strokePlace.top * struckLine.size} length={strokeLength} />}
    </div>
  );
};
