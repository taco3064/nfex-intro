import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { getCounter } from './copy';
import { categories, countReadDishes, dishes, getReadFrame } from './dishes';
import { Heading } from './Heading';
import { column } from './layout';
import { MenuPicture } from './MenuPicture';
import { go, rise } from './motion';
import { getCategoryTint, menuColors, shadows, stageColors } from './palette';
import type { MenuPartProps } from './props';

/** The card shows a 1500 px wide cut of the 2000 px wide picture, starting at this point. */
const CUT = { left: 464, top: 30, width: 1500 } as const;
const SCALE = column.width / CUT.width;

/** Part 4. A frame lands on every dish of the menu while the counter and its category's badge go up. */
export const DishesPart: FC<MenuPartProps> = ({ language, texts }) => {
  const frame = useCurrentFrame();
  const counts = countReadDishes(frame);
  const total = counts.reduce((sum, count) => sum + count, 0);
  const found = counts.filter(count => count > 0).length;
  return (
    <>
      <Heading language={language} text={texts.dishes} />
      <div
        style={{
          position: 'absolute',
          left: column.left,
          top: 388,
          fontSize: 60,
          fontWeight: 800,
          color: stageColors.counter,
          fontVariantNumeric: 'tabular-nums',
          ...rise(go(frame, 10)),
        }}
      >
        {getCounter(texts, total, found)}
      </div>
      <div
        style={{
          position: 'absolute',
          left: column.left,
          top: 474,
          width: column.width,
          height: 612,
          borderRadius: 32,
          overflow: 'hidden',
          boxShadow: shadows.large,
          background: menuColors.page,
          ...rise(go(frame, 0, 16)),
        }}
      >
        <MenuPicture
          language={language}
          style={{ position: 'absolute', width: 2000 * SCALE, left: -CUT.left * SCALE, top: -CUT.top * SCALE }}
        />
        {dishes.map(({ x, y, category }, index) => {
          const progress = go(frame, getReadFrame(index), 8);
          const { color } = categories[category];
          return (
            <div
              key={`${x}-${y}`}
              style={{
                position: 'absolute',
                left: (x - CUT.left - 2) * SCALE,
                top: (y - CUT.top - 34) * SCALE,
                width: 466 * SCALE * progress,
                height: 68 * SCALE,
                borderRadius: 9,
                border: `4px solid ${color}`,
                background: getCategoryTint(color),
                boxSizing: 'border-box',
                opacity: progress,
              }}
            />
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: column.left,
          top: 1102,
          width: column.width,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        {categories.map(({ name, color }, category) => (
          <div
            key={name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '8px 14px 8px 24px',
              borderRadius: 40,
              background: stageColors.card,
              border: `4px solid ${color}`,
              fontSize: 34,
              // As high as the badge. The Chinese font's own line is taller and would push the last row out of the safe area.
              lineHeight: '46px',
              fontWeight: 700,
              color: menuColors.text,
              // It comes in with the category's first dish.
              ...rise(go(frame, getReadFrame(dishes.findIndex(dish => dish.category === category))), 30),
            }}
          >
            {texts[name]}
            <b
              style={{
                minWidth: 46,
                height: 46,
                textAlign: 'center',
                borderRadius: 23,
                background: color,
                color: stageColors.onStrong,
                fontSize: 30,
              }}
            >
              {counts[category]}
            </b>
          </div>
        ))}
      </div>
    </>
  );
};
