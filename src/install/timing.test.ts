import { describe, expect, it } from 'vitest';
import { FPS, INSTALL_SHOTS, LANGUAGES, installFilm } from '../storyboard';
import type { InstallShot, InstallTextName } from '../storyboard';
import { frames } from '../theme';
import { getInstallFilmCompositions } from './compositions';
import {
  INSTALL_CAPTION_TAIL_SECONDS,
  INSTALL_FILM_FRAMES,
  getInstallShotAt,
  installCaptionStyles,
  installEnd,
  installHandTimings,
  installKeyFrames,
  installLineTimings,
  installPanel,
  installPanelTimings,
  installRoad,
  installShotTimings,
  installStepTimings,
} from './timing';

const getShot = (shot: InstallShot) => installShotTimings.find(({ id }) => id === shot)!;

const expectInsideShot = ({ shot, from, to }: { readonly shot: InstallShot; readonly from: number; readonly to: number }) => {
  expect(from).toBeGreaterThanOrEqual(getShot(shot).from);
  expect(to).toBeGreaterThan(from);
  expect(to).toBeLessThanOrEqual(getShot(shot).to);
};

describe('installation film compositions', () => {
  it('are InstallFilm and InstallZhTWFilm, 1920×1080 and exactly 216 seconds long', () => {
    expect(FPS).toBe(30);
    expect(INSTALL_FILM_FRAMES / FPS).toBe(216);
    expect(getInstallFilmCompositions()).toEqual([
      { id: 'InstallFilm', language: 'en', durationInFrames: 6480, width: 1920, height: 1080 },
      { id: 'InstallZhTWFilm', language: 'zh-TW', durationInFrames: 6480, width: 1920, height: 1080 },
    ]);
  });
});

describe('the installation film\'s shots', () => {
  it('have their lengths, in order', () => {
    expect(installShotTimings.map(({ id, from, to }) => [id, to - from])).toEqual([
      ['liberty', 360],
      ['vitruvian', 420],
      ['pearl', 600],
      ['venus', 540],
      ['babel', 780],
      ['watch', 780],
      ['wedding', 780],
      ['oath', 540],
      ['calling', 720],
      ['train', 480],
      ['park', 480],
    ]);
  });

  it('follow each other without a gap or an overlap, from the first frame to the last', () => {
    expect(installShotTimings[0].from).toBe(0);
    installShotTimings.slice(1).forEach(({ id, from }, index) => {
      expect(from, id).toBe(installShotTimings[index].to);
    });
    expect(installShotTimings.at(-1)!.to).toBe(INSTALL_FILM_FRAMES);
  });

  it('are found by their frames, and only by those', () => {
    for (const shot of installShotTimings) {
      expect(getInstallShotAt(shot.from)).toBe(shot);
      expect(getInstallShotAt(shot.to - 1)).toBe(shot);
    }
    expect(() => getInstallShotAt(-1)).toThrow('has no frame -1');
    expect(() => getInstallShotAt(INSTALL_FILM_FRAMES)).toThrow(`has no frame ${INSTALL_FILM_FRAMES}`);
  });
});

describe('what the installation film shows', () => {
  it.each(installPanelTimings)('has the $shot panel inside its shot', expectInsideShot);
  it.each(installStepTimings)('has $text inside its shot', expectInsideShot);
  it.each(installHandTimings)('has $text inside its shot', expectInsideShot);
  it.each([installRoad, installEnd])('has the extras of the $shot shot inside it', expectInsideShot);

  it.each(LANGUAGES)('fills the strip step by step while it is on screen in %s', (language) => {
    const starts = [installRoad.from, ...installRoad.stops.map(({ from }) => from[language]), installRoad.proof.from[language], installRoad.to];
    expect(starts).toEqual([...new Set(starts)].sort((a, b) => a - b));
  });

  it('names every text of the storyboard exactly once', () => {
    const used: InstallTextName[] = [
      ...installStepTimings.flatMap(({ text, mark }) => mark ? [text, mark] : [text]),
      ...installHandTimings.map(({ text }) => text),
      ...installLineTimings.map(({ text }) => text),
      ...installRoad.stops.flatMap(({ text, time }) => [text, time]),
      installRoad.note.text,
      installEnd.name.text,
      installEnd.address.text,
    ];
    expect(used.sort()).toEqual(Object.keys(installFilm.texts).sort());
  });

  it.each([
    { name: 'panel', ...installPanel },
    { name: 'strip', ...installRoad },
    { name: 'picture of the labels', ...installRoad.proof },
    { name: 'end card', ...installEnd.plate },
    // The note is placed by its right edge. The strip is wider than the note, so its left edge is the limit here.
    { name: 'note', x: installRoad.x, y: installRoad.note.y, width: installRoad.note.right - installRoad.x, height: installRoad.note.height },
  ])('keeps the $name at least 28 px from the edges of the picture', ({ x, y, width, height }) => {
    expect(Math.min(x, y)).toBeGreaterThanOrEqual(28);
    expect(x + width).toBeLessThanOrEqual(frames.landscape.width - 28);
    expect(y + height).toBeLessThanOrEqual(frames.landscape.height - 28);
  });

  it('keeps step titles and captions at least 28 px from the top, left and bottom', () => {
    for (const { x, y } of installStepTimings) {
      expect(Math.min(x, y)).toBeGreaterThanOrEqual(28);
    }
    for (const { bottom } of Object.values(installCaptionStyles)) {
      expect(bottom).toBeGreaterThanOrEqual(28);
    }
  });
});

describe('the installation film\'s spoken lines', () => {
  it('are 33, each with its own times and a caption style', () => {
    expect(installLineTimings).toHaveLength(33);
    expect(new Set(installLineTimings.map(({ id }) => id)).size).toBe(33);
    for (const { id, start, style } of installLineTimings) {
      expect(start, id).toBeDefined();
      expect(installCaptionStyles[style], id).toBeDefined();
    }
  });

  it.each(LANGUAGES)('are spoken one after the other in %s, each with its caption inside its shot', (language) => {
    installLineTimings.forEach(({ id, shot, start, seconds }, index) => {
      const captionEnd = start[language] + seconds[language] + INSTALL_CAPTION_TAIL_SECONDS;
      expect(start[language] * FPS, id).toBeGreaterThanOrEqual(getShot(shot).from);
      expect(captionEnd * FPS, id).toBeLessThanOrEqual(getShot(shot).to);
      const next = installLineTimings[index + 1];
      if (next) {
        expect(next.start[language], `${id} before ${next.id}`).toBeGreaterThanOrEqual(start[language] + seconds[language]);
      }
    });
  });
});

describe('the installation film\'s key frames', () => {
  it('are 47 frames of the film in order, with at least one in every shot', () => {
    expect(installKeyFrames).toHaveLength(47);
    expect(installKeyFrames).toEqual([...new Set(installKeyFrames)].sort((a, b) => a - b));
    // Throws for a frame outside the film.
    expect(new Set(installKeyFrames.map(frame => getInstallShotAt(frame).id))).toEqual(new Set(INSTALL_SHOTS));
  });
});
