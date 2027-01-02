import { describe, expect, it } from 'vitest';
import { HEIGHT, LANGUAGES, WIDTH } from '../storyboard';
import type { Language } from '../storyboard';
import { getCaptionTimes } from './caption-time';
import { getApprenticeTexts } from './copy';
import { captionPlate, counterPlate, endNamePlate, endTitlePlate, titlePlate } from './text-layout';
import { TITLE_PEAK_SCALE } from './text-motion';
import { apprenticeCaptionStyles, apprenticeCounter, apprenticeEnd, apprenticeTitleStyles, apprenticeTitleTimings } from './timing';

const MARGIN = 28;

type Box = {
  readonly name: string;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  /** When it is on screen; `to` is the first frame after. */
  readonly from: number;
  readonly to: number;
};

/**
 * The most that a character can be wide, as a factor on the font size. Tests have no browser, so
 * these limits stand in for the fonts; every character of the film is at most this wide at weight
 * 800. They are coarse, which is enough for the texts on plates. The words on the scroll have
 * little room, so scroll-place.test.ts checks them with their real widths.
 */
const getCharacterLimit = (character: string): number => {
  if (/[^ -~]/.test(character)) {
    return 1;
  }
  if (/[MWmw]/.test(character)) {
    return 0.95;
  }
  if (/[ .,:;'!()iljI]/.test(character)) {
    return 0.4;
  }
  return /[A-Z0-9]/.test(character) ? 0.75 : 0.66;
};

const getWidthLimit = (text: string, size: number): number =>
  Math.max(...text.split('\n').map(line => [...line].reduce((sum, character) => sum + getCharacterLimit(character) * size, 0)));

const centered = (name: string, width: number, top: number, height: number): Omit<Box, 'from' | 'to'> =>
  ({ name, left: (WIDTH - width) / 2, right: (WIDTH + width) / 2, top, bottom: top + height });

const getCaptionBoxes = (language: Language): Box[] => {
  const texts = getApprenticeTexts(language);
  const { paddingTop, paddingBottom, paddingX, lineHeight } = captionPlate;
  return getCaptionTimes(language).map(({ line: { id, text, style }, from, to }) => {
    const { size, bottom } = apprenticeCaptionStyles[style];
    const height = size * lineHeight + paddingTop + paddingBottom;
    return { ...centered(id, getWidthLimit(texts[text], size) + 2 * paddingX, HEIGHT - bottom - height, height), from, to };
  });
};

/** Every title at its largest: it grows to both sides of the middle of its left edge. */
const getTitleBoxes = (language: Language): Box[] => {
  const texts = getApprenticeTexts(language);
  return apprenticeTitleTimings.map(({ text, mark, style, from, to }) => {
    const { size, x, y, height, badge } = apprenticeTitleStyles[style];
    const wordsLeft = mark ? titlePlate.badgeLeft + badge + titlePlate.gap : titlePlate.plainLeft;
    const width = wordsLeft + getWidthLimit(texts[text], size) + titlePlate.paddingRight;
    const grown = height * (TITLE_PEAK_SCALE - 1) / 2;
    return { name: text, left: x, right: x + width * TITLE_PEAK_SCALE, top: y - grown, bottom: y + height + grown, from, to };
  });
};

const getCounterBox = (language: Language): Box => {
  const texts = getApprenticeTexts(language);
  const { right, y, size, unitSize, unit, poses, from, to } = apprenticeCounter;
  const width = 2 * counterPlate.paddingX + Math.max(...poses.map(count => getWidthLimit(String(count), size)))
    + counterPlate.gap + getWidthLimit(texts[unit.many], unitSize);
  return { name: 'counter', left: WIDTH - right - width, right: WIDTH - right, top: y, bottom: y + counterPlate.height, from, to };
};

const getEndBoxes = (language: Language): Box[] => {
  const texts = getApprenticeTexts(language);
  const { top, title, name, address, logoSize, from, to } = apprenticeEnd;
  const titleHeight = texts[title.text].split('\n').length * title.size * endTitlePlate.lineHeight + 2 * endTitlePlate.paddingY;
  const { distance, paddingY, paddingLeft, paddingRight, gap } = endNamePlate;
  const nameWidth = paddingLeft + logoSize + gap + getWidthLimit(texts[name.text], name.size)
    + gap + getWidthLimit(texts[address.text], address.size) + paddingRight;
  return [
    { ...centered('end title', getWidthLimit(texts[title.text], title.size) + 2 * endTitlePlate.paddingX, top, titleHeight), from, to },
    { ...centered('end name', nameWidth, top + titleHeight + distance, logoSize + 2 * paddingY), from, to },
  ];
};

describe.each(LANGUAGES)('the place of the words in %s', (language) => {
  const fixed = [...getTitleBoxes(language), getCounterBox(language), ...getEndBoxes(language)];

  it.each([...fixed, ...getCaptionBoxes(language)])('keeps $name at least 28 px from every edge, also at its largest', ({ left, right, top, bottom }) => {
    expect(left).toBeGreaterThanOrEqual(MARGIN);
    expect(WIDTH - right).toBeGreaterThanOrEqual(MARGIN);
    expect(top).toBeGreaterThanOrEqual(MARGIN);
    expect(HEIGHT - bottom).toBeGreaterThanOrEqual(MARGIN);
  });

  it.each(getCaptionBoxes(language))('keeps the caption of $name off the titles, the counter and the end card that are on screen with it', (caption) => {
    const covered = fixed.filter(box =>
      box.from < caption.to && box.to > caption.from && box.left < caption.right && box.right > caption.left && box.top < caption.bottom && box.bottom > caption.top);
    expect(covered).toEqual([]);
  });

  it('keeps the titles off the counter', () => {
    const counter = getCounterBox(language);
    expect(Math.max(...getTitleBoxes(language).map(({ right }) => right))).toBeLessThan(counter.left);
  });
});

describe('the lines of the texts', () => {
  it('are one for every caption and title, which their plates are made for', () => {
    for (const language of LANGUAGES) {
      const texts = getApprenticeTexts(language);
      const shown = [...getCaptionTimes(language).map(({ line }) => line.text), ...apprenticeTitleTimings.map(({ text }) => text)];
      expect(shown.filter(text => texts[text].includes('\n')), language).toEqual([]);
    }
  });
});
