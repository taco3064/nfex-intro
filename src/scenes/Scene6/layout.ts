import { frames, safeArea } from '../../theme';
import type { Orientation } from '../../theme';
import { personReach } from './Person';

type Point = { readonly x: number; readonly y: number };

/** Where the scene's parts sit in one orientation's frame, in px of that frame. */
export type SceneLayout = {
  readonly canvas: { readonly width: number; readonly height: number };
  /** The statement's top left corner. A null width keeps it on its storyboard lines; a number wraps it inside that width. */
  readonly statement: { readonly left: number; readonly top: number; readonly width: number | null };
  /** The bubble's top left corner, its unscaled width, and how much it is scaled from that corner. */
  readonly bubble: { readonly x: number; readonly y: number; readonly width: number; readonly scale: number };
  /** The line between the question and the person: the question's end, then the person's end. */
  readonly connector: { readonly from: Point; readonly to: Point };
  /** The centre of the person's silhouette and how much it is scaled around that centre. */
  readonly person: Point & { readonly scale: number };
  readonly workLine: { readonly from: number; readonly stop: number; readonly to: number; readonly y: number };
};

const landscape = frames.landscape;
const vertical = frames.vertical;
const verticalLeft = vertical.safeArea.left;
const verticalRight = vertical.width - vertical.safeArea.right;

/** The bubble's scale in the tall frame, where its full width would not fit across the safe area. */
const VERTICAL_BUBBLE_SCALE = 0.9;
/** The person's scale in the tall frame, small enough to share a row with the work line. */
const VERTICAL_PERSON_SCALE = 0.45;

const verticalPersonX = verticalLeft + Math.ceil(personReach(VERTICAL_PERSON_SCALE).x);
// The person row starts below where the statement begins its entrance, so the two never touch.
const verticalPersonY = 548;
const verticalPersonFeet = verticalPersonY + Math.ceil(personReach(VERTICAL_PERSON_SCALE).y);
const verticalBubbleY = 688;
const verticalBubbleRight = verticalLeft + Math.round(928 * VERTICAL_BUBBLE_SCALE);

export const layouts: Readonly<Record<Orientation, SceneLayout>> = {
  // Side by side: the bubble at the left, the person to its right, the work line along the bottom.
  // Below y 820 is left to the captions.
  landscape: {
    canvas: { width: landscape.width, height: landscape.height },
    statement: { left: safeArea.horizontal, top: 80, width: null },
    bubble: { x: safeArea.horizontal, y: 222, width: 928, scale: 1 },
    // Level with the middle of the question.
    connector: { from: { x: 1024, y: 538 }, to: { x: 1340, y: 538 } },
    person: { x: 1424, y: 538, scale: 1 },
    workLine: { from: safeArea.horizontal, stop: 960, to: 1824, y: 800 },
  },
  // Stacked for the tall frame, all inside the vertical safe area and above the caption band:
  // the statement on top, then the person with the work line beside them, then the bubble.
  // The line runs straight down from the person's feet to the bubble's top edge, left of the label.
  vertical: {
    canvas: { width: vertical.width, height: vertical.height },
    statement: { left: verticalLeft, top: vertical.safeArea.top, width: verticalRight - verticalLeft },
    bubble: { x: verticalLeft, y: verticalBubbleY, width: 928, scale: VERTICAL_BUBBLE_SCALE },
    connector: {
      from: { x: verticalPersonX, y: verticalBubbleY },
      to: { x: verticalPersonX, y: verticalPersonFeet },
    },
    person: { x: verticalPersonX, y: verticalPersonY, scale: VERTICAL_PERSON_SCALE },
    workLine: {
      from: verticalPersonX + 100,
      stop: 560,
      to: verticalBubbleRight,
      y: verticalPersonY,
    },
  },
};
