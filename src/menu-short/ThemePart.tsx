import type { FC } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { easings } from '../theme';
import type { MenuTextName } from './copy';
import { Heading } from './Heading';
import { column } from './layout';
import { MenuPicture } from './MenuPicture';
import { go, rise } from './motion';
import { menuColors, shadows, stageColors } from './palette';
import type { MenuPartProps } from './props';
import { getThemeStarts, SWATCH_NAME_DELAY, SWATCH_NAME_FRAMES, TAG_FRAMES } from './theme-timing';

type Swatch = {
  readonly name: MenuTextName;
  readonly color: string;
  /** Where the color is in the menu picture, in the picture's own pixels. */
  readonly x: number;
  readonly y: number;
};

const swatches: readonly Swatch[] = [
  { name: 'swatchMain', color: menuColors.main, x: 460, y: 480 },
  { name: 'swatchText', color: menuColors.text, x: 682, y: 196 },
  { name: 'swatchPage', color: menuColors.page, x: 1040, y: 385 },
  { name: 'swatchAccent', color: menuColors.accent, x: 1075, y: 100 },
];

const PICTURE_TOP = 530;
/** The card shows the left 1190 of the picture's 2520 px. */
const PICTURE_SCALE = column.width / 1190;

const RING_SIZE = 96;
const LABEL_WIDTH = 220;

type PickedSwatchProps = Swatch & {
  /** The frame it is picked. */
  readonly start: number;
  readonly index: number;
  readonly label: string;
};

/** A color is marked on the menu, then flies down to its place in the row, where its name comes in. */
const PickedSwatch: FC<PickedSwatchProps> = ({ color, start, x, y, index, label }) => {
  const frame = useCurrentFrame();
  const pop = go(frame, start, 9);
  const fly = go(frame, start + 8, 18, easings.move);
  const from = { x: column.left + x * PICTURE_SCALE, y: PICTURE_TOP + y * PICTURE_SCALE };
  const to = { x: column.left + LABEL_WIDTH / 2 + index * 221.6, y: 1070 };
  const size = interpolate(fly, [0, 1], [84, 150]);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: from.x - RING_SIZE / 2,
          top: from.y - RING_SIZE / 2,
          width: RING_SIZE,
          height: RING_SIZE,
          borderRadius: RING_SIZE / 2,
          border: `7px solid ${stageColors.onStrong}`,
          outline: `4px solid ${menuColors.text}`,
          boxSizing: 'border-box',
          transform: `scale(${pop})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: interpolate(fly, [0, 1], [from.x, to.x]) - size / 2,
          // It flies in an arc, 60 px high in the middle.
          top: interpolate(fly, [0, 1], [from.y, to.y]) - size / 2 - Math.sin(fly * Math.PI) * 60,
          width: size,
          height: size,
          borderRadius: size / 2,
          background: color,
          border: `7px solid ${stageColors.onStrong}`,
          boxSizing: 'border-box',
          boxShadow: shadows.swatch,
          transform: `scale(${pop})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: to.x - LABEL_WIDTH / 2,
          top: 1155,
          width: LABEL_WIDTH,
          textAlign: 'center',
          color: menuColors.text,
          ...rise(go(frame, start + SWATCH_NAME_DELAY, SWATCH_NAME_FRAMES), 20),
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 700 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 500 }}>{color}</div>
      </div>
    </>
  );
};

/** Part 3. Claude picks four colors from the menu, then the font and the corners. */
export const ThemePart: FC<MenuPartProps> = ({ language, texts }) => {
  const frame = useCurrentFrame();
  const starts = getThemeStarts(language);
  return (
    <>
      <Heading language={language} text={texts.theme} />
      <div
        style={{
          position: 'absolute',
          left: column.left,
          top: PICTURE_TOP,
          width: column.width,
          height: 440,
          borderRadius: 36,
          overflow: 'hidden',
          boxShadow: shadows.large,
          ...rise(go(frame, 0, 16)),
        }}
      >
        <MenuPicture language={language} style={{ position: 'absolute', width: 2520 * PICTURE_SCALE, left: 0, top: 0 }} />
      </div>
      {swatches.map((swatch, index) => (
        <PickedSwatch key={swatch.name} {...swatch} start={starts.swatches[index]} index={index} label={texts[swatch.name]} />
      ))}
      <div style={{ position: 'absolute', left: column.left, top: 1262, display: 'flex', gap: 20 }}>
        {[{ text: texts.font, start: starts.font }, { text: texts.corners, start: starts.corners }].map(({ text, start }) => (
          <div
            key={text}
            style={{
              padding: '14px 30px',
              borderRadius: 24,
              background: menuColors.main,
              color: menuColors.page,
              fontSize: 36,
              fontWeight: 700,
              ...rise(go(frame, start, TAG_FRAMES), 30),
            }}
          >
            {text}
          </div>
        ))}
      </div>
    </>
  );
};
