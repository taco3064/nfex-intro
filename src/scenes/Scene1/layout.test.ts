import { describe, expect, it } from 'vitest';
import { fontSizes, frames, ORIENTATIONS } from '../../theme';
import { layouts } from './layout';

type Box = { readonly left: number; readonly top: number; readonly width: number; readonly height: number };

const square = (x: number, y: number, size: number): Box =>
  ({ left: x - size / 2, top: y - size / 2, width: size, height: size });

describe('scene 1 landscape layout', () => {
  it('keeps the geometry the landscape scene has always had', () => {
    expect(layouts.landscape).toEqual({
      track: { y: 690, startX: 196, handoverX: 680, middleX: 1165, endX: 1650 },
      tokenSize: 48,
      logoSize: 300,
      finalStopSize: 348,
      chatBox: { left: 96, top: 420, width: 1040, height: 380 },
      lineStartX: 96,
      headline: { left: 96, tops: [112, 240], fontSize: 120, whiteSpace: 'nowrap', lineHeight: 1 },
    });
  });
});

describe('scene 1 vertical layout', () => {
  const layout = layouts.vertical;
  const { track, headline } = layout;
  const { width, height, safeArea, captionBandHeight } = frames.vertical;
  const area = {
    left: safeArea.left,
    right: width - safeArea.right,
    top: safeArea.top,
    // Scene content stays above the film's caption band.
    bottom: height - safeArea.bottom - captionBandHeight,
  };
  /** The English second line wraps onto two lines; the first line and the Chinese lines take one. */
  const lineHeight = headline.fontSize * headline.lineHeight;

  const expectInside = (box: Box) => {
    expect(box.left).toBeGreaterThanOrEqual(area.left);
    expect(box.left + box.width).toBeLessThanOrEqual(area.right);
    expect(box.top).toBeGreaterThanOrEqual(area.top);
    expect(box.top + box.height).toBeLessThanOrEqual(area.bottom);
  };

  it.each<[string, Box]>([
    ['chat window', layout.chatBox],
    ['final stop', square(track.endX, track.y, layout.finalStopSize)],
    ['logo at the final stop', square(track.endX, track.y, layout.logoSize)],
    ['logo where it takes over', square(track.handoverX, track.y, layout.logoSize)],
    ['token where it sets off', square(track.startX, track.y, layout.tokenSize)],
    ['line', { left: layout.lineStartX, top: track.y, width: track.endX - layout.finalStopSize / 2 - layout.lineStartX, height: 0 }],
    ['first headline line', { left: headline.left, top: headline.tops[0], width: headline.maxWidth ?? Infinity, height: lineHeight }],
    ['second headline line', { left: headline.left, top: headline.tops[1], width: headline.maxWidth ?? Infinity, height: 2 * lineHeight }],
  ])('keeps the %s inside the vertical safe area, above the caption band', (_, box) => {
    expectInside(box);
  });

  it('stacks the headline lines without overlap and ends them above the chat window', () => {
    expect(headline.tops[0] + lineHeight).toBeLessThanOrEqual(headline.tops[1]);
    expect(headline.tops[1] + 2 * lineHeight).toBeLessThanOrEqual(layout.chatBox.top);
  });

  it('lets the headline lines wrap within the safe width', () => {
    expect(headline.whiteSpace).toBe('normal');
    expect(headline.maxWidth).toBeDefined();
  });

  it('keeps the token and the track row where they sit in the landscape chat window', () => {
    const landscape = layouts.landscape;
    expect(track.startX - layout.chatBox.left).toBe(landscape.track.startX - landscape.chatBox.left);
    expect(track.y - layout.chatBox.top).toBe(landscape.track.y - landscape.chatBox.top);
  });

  it('places the stops in order along the track', () => {
    expect(track.startX).toBeLessThan(track.handoverX);
    expect(track.handoverX).toBeLessThan(track.middleX);
    expect(track.middleX).toBeLessThan(track.endX - layout.finalStopSize / 2);
  });
});

describe.each(ORIENTATIONS)('scene 1 %s layout', (orientation) => {
  const layout = layouts[orientation];

  it('makes the final stop wider than the logo, so the completed stop shows as a ring', () => {
    expect(layout.finalStopSize).toBeGreaterThan(layout.logoSize);
  });

  it('sets the headline in one of the film\'s text sizes', () => {
    expect(Object.values(fontSizes)).toContain(layout.headline.fontSize);
  });
});
