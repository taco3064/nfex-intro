import { fontSizes, frames, safeArea } from '../../theme';
import type { Orientation } from '../../theme';

export type Rect = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

const CARD = { width: 236, height: 104 } as const;
const LEFT_COLUMN = 1280;
const RIGHT_COLUMN = 1548;
const FIRST_ROW = 158;
const ROW_STEP = 132;

/**
 * The project map's cards, in landscape frame coordinates, in the order the work runs: a path
 * that steps from side to side down the frame.
 */
export const cards: readonly Rect[] = [0, 1, 2, 3, 4].map(row => ({
  ...CARD,
  x: row % 2 === 0 ? LEFT_COLUMN : RIGHT_COLUMN,
  y: FIRST_ROW + row * ROW_STEP,
}));

/** The outline starts on the middle card, so it grows towards every side. */
const TASK = cards[2];

export const TASK_OUTLINE: Rect = {
  x: TASK.x - 14,
  y: TASK.y - 14,
  width: TASK.width + 28,
  height: TASK.height + 28,
};

export const PROJECT_OUTLINE: Rect = {
  x: LEFT_COLUMN - 40,
  y: FIRST_ROW - 40,
  width: RIGHT_COLUMN + CARD.width - LEFT_COLUMN + 80,
  height: (cards.length - 1) * ROW_STEP + CARD.height + 80,
};

/** The widest the outline is ever stroked, in px of the map's own drawing. */
export const OUTLINE_STROKE = 8;

/**
 * Everything the project map draws: the outline at its largest, plus the half of its stroke
 * that lies outside the outline.
 */
export const MAP_BOUNDS: Rect = {
  x: PROJECT_OUTLINE.x - OUTLINE_STROKE / 2,
  y: PROJECT_OUTLINE.y - OUTLINE_STROKE / 2,
  width: PROJECT_OUTLINE.width + OUTLINE_STROKE,
  height: PROJECT_OUTLINE.height + OUTLINE_STROKE,
};

/** Line height of the scene's texts, as a multiple of their font size. */
export const LINE_HEIGHT = 1.1;

/** How many lines the statement may take in the vertical frame, where long lines wrap. */
export const STATEMENT_LINES = 3;

export type Box = { readonly left: number; readonly top: number; readonly width: number; readonly height: number };

type TextPlacement = {
  readonly left: number;
  readonly top: number;
  /** The width a line wraps at; without one, lines break only where the text does and never wrap. */
  readonly maxWidth?: number;
  /**
   * The height of the space the text sits at the bottom of. When the text takes fewer lines than
   * that space holds, the room is left above it, so whatever follows stays close below the last line.
   */
  readonly height?: number;
  readonly fontSize: number;
};

export type Scene7Layout = {
  readonly logo: { readonly left: number; readonly top: number; readonly size: number };
  readonly statement: TextPlacement;
  readonly website: TextPlacement;
  /** The box the project map is fitted into, or null to draw it across the full landscape frame. */
  readonly map: Box | null;
};

const LOGO_SIZE = 260;

const landscape: Scene7Layout = {
  logo: { left: safeArea.horizontal, top: 150, size: LOGO_SIZE },
  statement: { left: safeArea.horizontal, top: 474, fontSize: fontSizes.title },
  website: { left: safeArea.horizontal, top: 692, fontSize: fontSizes.title },
  map: null,
};

const getVerticalLayout = (): Scene7Layout => {
  const { width, safeArea: inset } = frames.vertical;
  const left = inset.left;
  const right = width - inset.right;
  const top = inset.top;
  const contentWidth = right - left;
  const gap = 40;

  // The top band holds the logo on the left and the project map, fitted to the band's height,
  // flush with the right edge: the landscape arrangement of text on the left, project on the right.
  const bandHeight = 420;
  const mapHeight = bandHeight;
  const mapWidth = Math.round(mapHeight * MAP_BOUNDS.width / MAP_BOUNDS.height);

  const statementTop = top + bandHeight + gap;
  const statementHeight = STATEMENT_LINES * LINE_HEIGHT * fontSizes.title;
  const websiteTop = Math.round(statementTop + statementHeight + gap);

  return {
    logo: { left, top: top + (bandHeight - LOGO_SIZE) / 2, size: LOGO_SIZE },
    // The statement sits at the bottom of its line budget, so the address follows its last line by
    // the same gap however many lines the language takes.
    statement: {
      left,
      top: statementTop,
      maxWidth: contentWidth,
      height: statementHeight,
      fontSize: fontSizes.title,
    },
    // An address must never wrap. At the title size it is wider than the safe area (it measured
    // about 950 px in the rendered still), so it takes the next listed size down.
    website: { left, top: websiteTop, fontSize: fontSizes.label },
    map: { left: right - mapWidth, top, width: mapWidth, height: mapHeight },
  };
};

/** Where scene 7 places its logo, texts and project map in each orientation. */
export const layouts: Readonly<Record<Orientation, Scene7Layout>> = {
  landscape,
  vertical: getVerticalLayout(),
};
