import { describe, expect, it } from 'vitest';
import { APPRENTICE_SHOTS, FPS, LANGUAGES, apprenticeFilm } from '../storyboard';
import type { ApprenticeShot } from '../storyboard';
import { getApprenticeFilmCompositions } from './compositions';
import {
  APPRENTICE_CAPTION_TAIL_SECONDS,
  APPRENTICE_FILM_FRAMES,
  APPRENTICE_POSE_FRAMES,
  apprenticeCaptionStyles,
  apprenticeCounter,
  apprenticeEnd,
  apprenticeKeyFrames,
  apprenticeLineTimings,
  apprenticeScrolls,
  apprenticeShotTimings,
  apprenticeStrokeLook,
  apprenticeStrokes,
  apprenticeTitleStyles,
  apprenticeTitleTimings,
  getApprenticeShotAt,
} from './timing';

const MARGIN = 28;

const getShot = (shot: ApprenticeShot) => apprenticeShotTimings.find(({ id }) => id === shot)!;

const getPoseCount = (shot: ApprenticeShot) => apprenticeFilm.frames[shot] / APPRENTICE_POSE_FRAMES;

describe('sorcerer\'s apprentice film compositions', () => {
  it('are ApprenticeFilm and ApprenticeZhTWFilm, 1920×1080 and exactly 110 seconds long', () => {
    expect(FPS).toBe(30);
    expect(APPRENTICE_FILM_FRAMES / FPS).toBe(110);
    expect(getApprenticeFilmCompositions()).toEqual([
      { id: 'ApprenticeFilm', language: 'en', durationInFrames: 3300, width: 1920, height: 1080 },
      { id: 'ApprenticeZhTWFilm', language: 'zh-TW', durationInFrames: 3300, width: 1920, height: 1080 },
    ]);
  });
});

describe('the sorcerer\'s apprentice film\'s shots', () => {
  it('have their lengths, in order', () => {
    expect(apprenticeShotTimings.map(({ id, from, to }) => [id, to - from])).toEqual([
      ['order', 240],
      ['hat', 270],
      ['many', 270],
      ['done', 240],
      ['fountain', 240],
      ['spec', 300],
      ['talk', 510],
      ['queue', 240],
      ['check', 270],
      ['ask', 270],
      ['dawn', 270],
      ['end', 180],
    ]);
  });

  it('follow each other without a gap or an overlap, from the first frame to the last', () => {
    expect(apprenticeShotTimings[0].from).toBe(0);
    apprenticeShotTimings.slice(1).forEach(({ id, from }, index) => {
      expect(from, id).toBe(apprenticeShotTimings[index].to);
    });
    expect(apprenticeShotTimings.at(-1)!.to).toBe(APPRENTICE_FILM_FRAMES);
  });

  it('are found by their frames, and only by those', () => {
    for (const shot of apprenticeShotTimings) {
      expect(getApprenticeShotAt(shot.from)).toBe(shot);
      expect(getApprenticeShotAt(shot.to - 1)).toBe(shot);
    }
    expect(() => getApprenticeShotAt(-1)).toThrow('has no frame -1');
    expect(() => getApprenticeShotAt(APPRENTICE_FILM_FRAMES)).toThrow(`has no frame ${APPRENTICE_FILM_FRAMES}`);
  });
});

describe('what the sorcerer\'s apprentice film shows', () => {
  it.each([
    ...apprenticeTitleTimings.map(({ text, shot, from, to }) => ({ name: text, shot, from, to })),
    { name: 'the counter', ...apprenticeCounter },
    ...apprenticeStrokes.map(({ shot, from }) => ({ name: 'the stroke while it grows', shot, from, to: from + apprenticeStrokeLook.frames })),
    ...apprenticeScrolls.flatMap(({ shot, lines, conflict }) => [
      ...lines.flatMap(({ text, from }) => from === undefined ? [] : [{ name: text, shot, from, to: getShot(shot).to }]),
      ...(conflict ? [{ name: 'the conflict', shot, ...conflict }] : []),
    ]),
    { name: 'the end card', shot: apprenticeEnd.shot, from: apprenticeEnd.from, to: apprenticeEnd.to },
  ])('has $name inside the $shot shot', ({ shot, from, to }) => {
    expect(from).toBeGreaterThanOrEqual(getShot(shot).from);
    expect(to).toBeGreaterThan(from);
    expect(to).toBeLessThanOrEqual(getShot(shot).to);
  });

  it('numbers the three problems and gives each an answer with the same number', () => {
    const getMarks = (style: string) => apprenticeTitleTimings
      .filter(title => title.style === style)
      .flatMap(({ mark }) => mark ? [apprenticeFilm.texts[mark].text] : []);
    expect(getMarks('problem')).toEqual(['1', '2', '3']);
    expect(getMarks('answer')).toEqual(['1', '2', '3']);
  });

  it('has one title without a number, a blue one in the talk shot', () => {
    expect(apprenticeTitleTimings.filter(({ mark }) => mark === null).map(({ text, shot, style }) => [text, shot, style]))
      .toEqual([['title-talk', 'talk', 'answer']]);
  });

  it('counts the brooms in every pose of their shot, from 1 to 70 without falling', () => {
    const { shot, poses } = apprenticeCounter;
    expect(poses).toHaveLength(getPoseCount(shot));
    expect(poses[0]).toBe(1);
    expect(poses.at(-1)).toBe(70);
    expect(poses).toEqual([...poses].sort((a, b) => a - b));
  });

  it.each(apprenticeScrolls)('has the corners of the $shot scroll for every pose of its shot', ({ shot, corners }) => {
    expect(corners).toHaveLength(getPoseCount(shot));
    expect(corners.some(pose => pose !== null)).toBe(true);
  });

  it('has the heading at the top of the scroll, and in the last shot in the middle at a size of its own', () => {
    expect(apprenticeScrolls.map(({ shot, heading }) => [shot, heading])).toEqual([
      ['spec', { text: 'scroll-heading', place: 'top' }],
      ['talk', { text: 'scroll-heading', place: 'top' }],
      ['check', { text: 'scroll-heading', place: 'top' }],
      ['ask', { text: 'scroll-heading', place: 'top' }],
      ['end', { text: 'scroll-heading', place: 'middle', size: { 'en': 190, 'zh-TW': 230 } }],
    ]);
  });

  it('has only the heading on the scroll of the spec shot, and three lines one after another in the talk shot', () => {
    const getLines = (shot: string) => apprenticeScrolls.find(scroll => scroll.shot === shot)!.lines.map(({ text, from }) => [text, from]);
    expect(getLines('spec')).toEqual([]);
    expect(getLines('talk')).toEqual([['scroll-tank', 1698], ['scroll-sunrise', 1725], ['scroll-half', 1758]]);
  });

  it('strikes out stopping at half, when its conflict ends, and the fountain, each while the scroll is there', () => {
    const struck = apprenticeStrokes.map(({ shot, line, from }) => {
      const scroll = apprenticeScrolls.find(({ shot: id }) => id === shot)!;
      const firstPose = (from - getShot(shot).from) / APPRENTICE_POSE_FRAMES;
      expect(scroll.corners.slice(firstPose), shot).not.toContain(null);
      return [scroll.lines[line].text, from, scroll.conflict?.to];
    });
    expect(struck).toEqual([['scroll-half', 1920, 1920], ['scroll-fountain', 2730, undefined]]);
  });

  it('uses every text of the storyboard, and no others', () => {
    const used = new Set<string>([
      ...apprenticeTitleTimings.flatMap(({ text, mark }) => mark ? [text, mark] : [text]),
      ...Object.values(apprenticeCounter.unit),
      ...apprenticeScrolls.flatMap(({ heading, lines }) => [heading.text, ...lines.map(({ text }) => text)]),
      ...apprenticeLineTimings.map(({ text }) => text),
      apprenticeEnd.title.text,
      apprenticeEnd.name.text,
      apprenticeEnd.address.text,
    ]);
    expect([...used].sort()).toEqual(Object.keys(apprenticeFilm.texts).sort());
  });

  it('places titles, counter and captions at least 28 px from the edges', () => {
    const distances = [
      ...Object.values(apprenticeTitleStyles).flatMap(({ x, y }) => [x, y]),
      apprenticeCounter.right,
      apprenticeCounter.y,
      ...Object.values(apprenticeCaptionStyles).map(({ bottom }) => bottom),
    ];
    expect(Math.min(...distances)).toBeGreaterThanOrEqual(MARGIN);
  });
});

describe('the sorcerer\'s apprentice film\'s spoken lines', () => {
  it('are 28, each with its own times, and all but the last with a caption', () => {
    expect(apprenticeLineTimings).toHaveLength(28);
    expect(new Set(apprenticeLineTimings.map(({ id }) => id)).size).toBe(28);
    expect(apprenticeLineTimings.filter(({ style }) => style === null).map(({ id }) => id)).toEqual(['11n']);
    expect(apprenticeLineTimings.at(-1)!.id).toBe('11n');
  });

  it.each(LANGUAGES)('are spoken one after the other in %s, each inside its shot with its caption', (language) => {
    apprenticeLineTimings.forEach(({ id, shot, start, seconds }, index) => {
      const end = start + seconds[language];
      const next = apprenticeLineTimings[index + 1];
      expect(start * FPS, id).toBeGreaterThanOrEqual(getShot(shot).from);
      expect((end + APPRENTICE_CAPTION_TAIL_SECONDS) * FPS, id).toBeLessThanOrEqual(getShot(shot).to);
      if (next) {
        expect(next.start, `${id} before ${next.id}`).toBeGreaterThanOrEqual(end);
      }
    });
  });
});

describe('the sorcerer\'s apprentice film\'s key frames', () => {
  it('are 42 frames of the film in order, with at least one in every shot', () => {
    expect(apprenticeKeyFrames).toHaveLength(42);
    expect(apprenticeKeyFrames).toEqual([...new Set(apprenticeKeyFrames)].sort((a, b) => a - b));
    // Throws for a frame outside the film.
    expect(new Set(apprenticeKeyFrames.map(frame => getApprenticeShotAt(frame).id))).toEqual(new Set(APPRENTICE_SHOTS));
  });
});
