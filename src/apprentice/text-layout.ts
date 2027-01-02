// The paddings, gaps and radii of the plates, and how the words stand in them and on the scroll.
// Neither the timing file nor the material's timeline.json has these values. They were measured on
// the material's reference pictures: draft/apprentice/frames/ at commit
// bb3c4de4e430a76e0a906658e92db028c5c7ad87 of this repository. All are in pixels, unless they say
// otherwise.

/** A title. Its place, height, radius and badge are in timing.ts. */
export const titlePlate = {
  /** From the plate's left edge to the badge. */
  badgeLeft: 20,
  /** From the plate's left edge to the words of a title without a badge, as draft/apprentice-v2/README.md says at commit 99fdf84cb32f92ea6956ae4ad42d854fd5616ef0. */
  plainLeft: 36,
  /** From the badge to the words. */
  gap: 20,
  paddingRight: 36,
} as const;

/** The number of brooms and its unit, which stand on one baseline. */
export const counterPlate = {
  height: 116,
  radius: 22,
  paddingX: 34,
  /** From the number to the unit. */
  gap: 12,
  /** From the plate's top edge to the baseline. */
  baseline: 90,
} as const;

export const captionPlate = {
  paddingTop: 14,
  paddingBottom: 13,
  paddingX: 34,
  radius: 18,
  lineHeight: 1.25,
} as const;

/** The upper plate of the end card. */
export const endTitlePlate = {
  paddingX: 44,
  paddingY: 16,
  radius: 28,
  lineHeight: 1.2,
} as const;

/** The lower plate of the end card: the logo, the name and the address in a row. */
export const endNamePlate = {
  /** From the upper plate to this one. */
  distance: 26,
  paddingY: 14,
  paddingLeft: 20,
  paddingRight: 44,
  /** Between the logo, the name and the address. */
  gap: 26,
  radius: 28,
} as const;

/** The words on the scroll, in the flat box that is put on the paper. */
export const scrollText = {
  headingLineHeight: 1.1,
  lineHeight: 1.2,
  /** The diameter of a line's bullet, as a factor on the line's font size. */
  bullet: 0.33,
  /** From the bullet to the words, as a factor on the line's font size. */
  bulletGap: 0.35,
} as const;

/** The red stroke through a line of the scroll, in the same box. */
export const strokePlace = {
  /** From the box's left edge. */
  left: 20,
  /** From the line's top edge, as a factor on the line's font size. */
  top: 0.52,
  /** In degrees, around the middle of the whole stroke. */
  turn: -1,
} as const;
