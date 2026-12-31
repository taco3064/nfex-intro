import { describe, expect, it } from 'vitest';
import { HEIGHT, LANGUAGES, WIDTH } from '../storyboard';
import type { Language } from '../storyboard';
import { getInstallTexts } from './copy';
import { RISE_DISTANCE, STOP_SCALE } from './text-motion';
import {
  INSTALL_HAND_DISTANCE,
  installCaptionPlate,
  installCaptionStyles,
  installEnd,
  installHandTimings,
  installLineTimings,
  installPanel,
  installRoad,
  installStepPlate,
  installStepTimings,
  installTextSizes,
} from './timing';

const MARGIN = 28;

type Box = {
  readonly name: string;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
};

/**
 * The most that a character can be wide, as a factor on the font size. Tests have no browser, so
 * these limits stand in for the fonts; every character of the film is at most this wide at weight 800.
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

/** The box with the room that its entrance from below needs. */
const withRise = (box: Box): Box => ({ ...box, bottom: box.bottom + RISE_DISTANCE });

const getCaptionBoxes = (language: Language): Box[] => {
  const texts = getInstallTexts(language);
  const { paddingTop, paddingBottom, paddingX, lineHeight } = installCaptionPlate;
  return installLineTimings.map(({ id, text, style }) => {
    const { size, bottom } = installCaptionStyles[style];
    const width = getWidthLimit(texts[text], size) + 2 * paddingX;
    const height = texts[text].split('\n').length * size * lineHeight + paddingTop + paddingBottom;
    return { name: id, left: (WIDTH - width) / 2, right: (WIDTH + width) / 2, top: HEIGHT - bottom - height, bottom: HEIGHT - bottom };
  });
};

const getStepBoxes = (language: Language): Box[] => {
  const texts = getInstallTexts(language);
  const { height, paddingLeft, paddingRight, badge } = installStepPlate;
  return installStepTimings.map(({ text, mark, style, align, x, y }) => {
    const before = mark ? badge.left + badge.size + badge.gap : paddingLeft;
    const width = before + getWidthLimit(texts[text], installTextSizes[style]) + paddingRight;
    const left = align === 'center' ? x - width / 2 : x;
    return withRise({ name: text, left, right: left + width, top: y, bottom: y + height });
  });
};

const getHandBoxes = (language: Language): Box[] => {
  const texts = getInstallTexts(language);
  return installHandTimings.map(({ text, style, x, y, side }) => {
    const size = installTextSizes[style];
    const width = getWidthLimit(texts[text], size);
    const left = side === 'left' ? x - INSTALL_HAND_DISTANCE - width : x + INSTALL_HAND_DISTANCE;
    return withRise({ name: text, left, right: left + width, top: y - size, bottom: y + size });
  });
};

const getRoadBoxes = (language: Language): Box[] => {
  const texts = getInstallTexts(language);
  const { x, y, width, height, note, proof, stops, stopPlate } = installRoad;
  const noteWidth = getWidthLimit(texts[note.text], installTextSizes[note.style]) + 2 * note.paddingX;
  return [
    withRise({ name: 'strip', left: x, right: x + width, top: y, bottom: y + height }),
    withRise({ name: note.text, left: note.right - noteWidth, right: note.right, top: note.y, bottom: note.y + note.height }),
    withRise({ name: 'labels', left: proof.x, right: proof.x + proof.width, top: proof.y, bottom: proof.y + proof.height }),
    // Its first and last stop start above their size, around the center of their plate.
    ...[stops[0]!, stops.at(-1)!].map(({ text }, index): Box => {
      const plateWidth = getWidthLimit(texts[text], installTextSizes[stopPlate.style]) + 2 * stopPlate.paddingX;
      const center = index === 0 ? x + stopPlate.insetX + plateWidth / 2 : x + width - stopPlate.insetX - plateWidth / 2;
      const middle = stopPlate.y + stopPlate.height / 2;
      const timeBottom = installRoad.time.y + installTextSizes[installRoad.time.style] / 2;
      return {
        name: text,
        left: center - plateWidth / 2 * STOP_SCALE,
        right: center + plateWidth / 2 * STOP_SCALE,
        top: middle - stopPlate.height / 2 * STOP_SCALE,
        bottom: middle + (timeBottom - middle) * STOP_SCALE,
      };
    }),
  ];
};

const getEndBoxes = (language: Language): Box[] => {
  const texts = getInstallTexts(language);
  const { plate, name, address } = installEnd;
  return [
    withRise({ name: 'end card', left: plate.x, right: plate.x + plate.width, top: plate.y, bottom: plate.y + plate.height }),
    ...[name, address].map(({ text, style, x, y }) => withRise({
      name: text,
      left: x,
      right: x + getWidthLimit(texts[text], installTextSizes[style]),
      top: y,
      bottom: y + installTextSizes[style],
    })),
  ];
};

describe.each(LANGUAGES)('the place of the words in %s', (language) => {
  it.each(getCaptionBoxes(language))('keeps the caption of $name below the gold frame', ({ top }) => {
    expect(top).toBeGreaterThan(installPanel.y + installPanel.height);
  });

  it.each([
    ...getCaptionBoxes(language),
    ...getStepBoxes(language),
    ...getHandBoxes(language),
    ...getRoadBoxes(language),
    ...getEndBoxes(language),
  ])('keeps $name at least 28 px from every edge, also while it comes in', ({ left, right, top, bottom }) => {
    expect(left).toBeGreaterThanOrEqual(MARGIN);
    expect(WIDTH - right).toBeGreaterThanOrEqual(MARGIN);
    expect(top).toBeGreaterThanOrEqual(MARGIN);
    expect(HEIGHT - bottom).toBeGreaterThanOrEqual(MARGIN);
  });
});

describe('the two-line captions', () => {
  it('are in both films, so their height is checked too', () => {
    for (const language of LANGUAGES) {
      const texts = getInstallTexts(language);
      expect(installLineTimings.filter(({ text }) => texts[text].includes('\n')).length, language).toBeGreaterThan(0);
    }
  });
});
