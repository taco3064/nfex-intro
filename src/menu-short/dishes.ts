import type { MenuTextName } from './copy';
import { categoryColors } from './palette';

/** The menu's categories in the order Claude reads them. Its Drinks section is not counted. */
export const categories = ([
  'categoryBrunch',
  'categoryToast',
  'categoryPasta',
  'categorySalad',
  'categorySnacks',
  'categoryKids',
  'categoryDesserts',
] as const satisfies readonly MenuTextName[]).map((name, index) => ({ name, color: categoryColors[index] }));

/** One dish on the menu: the middle of its row, in a 2000 px wide copy of the picture, and its category's index. */
export type Dish = { readonly x: number; readonly y: number; readonly category: number };

/** Every dish in the order Claude reads them: down each column, from left to right. */
export const dishes: readonly Dish[] = [
  { x: 479, rows: [160, 234, 307, 421, 493], category: 0 },
  { x: 479, rows: [662, 736, 808], category: 1 },
  { x: 985, rows: [160, 234, 308, 381], category: 2 },
  { x: 985, rows: [581, 653], category: 3 },
  { x: 985, rows: [852, 926], category: 4 },
  { x: 1490, rows: [90, 162], category: 4 },
  { x: 1490, rows: [333, 405], category: 5 },
  { x: 1490, rows: [575, 648, 762], category: 6 },
].flatMap(({ x, rows, category }) => rows.map(y => ({ x, y, category })));

/** The frame of the part where Claude has read a dish. */
export const getReadFrame = (index: number): number => 16 + index * 3;

/** How many dishes of each category have been read at a frame of the part, in the order of `categories`. */
export const countReadDishes = (frame: number): readonly number[] => categories.map((_, category) =>
  dishes.filter((dish, index) => dish.category === category && frame >= getReadFrame(index)).length);
