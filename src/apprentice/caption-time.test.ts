import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, apprenticeFilm } from '../storyboard';
import { getCaptionAt, getCaptionTimes } from './caption-time';
import { getApprenticeTexts } from './copy';
import { APPRENTICE_FILM_FRAMES, apprenticeEnd } from './timing';

describe.each(LANGUAGES)('the captions in %s', (language) => {
  const times = getCaptionTimes(language);
  const texts = getApprenticeTexts(language);

  it('show every spoken line but the last, in order, with its own words', () => {
    expect(times.map(({ line }) => texts[line.text])).toEqual(apprenticeFilm.lines.slice(0, -1).map(({ text }) => texts[text]));
  });

  it.each(times)('show $line.id from its start until 0.25 seconds after its end, or until the next line', ({ line, from, to }) => {
    expect(Math.abs(from - line.start * FPS)).toBeLessThanOrEqual(0.5);
    const next = times.find(time => time.from > from);
    const end = (line.start + line.seconds[language] + 0.25) * FPS;
    expect(Math.abs(to - Math.min(end, next?.from ?? APPRENTICE_FILM_FRAMES))).toBeLessThan(1);
    for (let frame = from; frame < to; frame += 1) {
      expect(getCaptionAt(frame, language), `frame ${frame}`).toBe(line);
    }
    expect(getCaptionAt(from - 1, language)).not.toBe(line);
    expect(getCaptionAt(to, language)).not.toBe(line);
  });

  it('never show two lines at once, and none with the end card', () => {
    for (const [index, { from }] of times.entries()) {
      expect(from).toBeGreaterThanOrEqual(times[index - 1]?.to ?? 0);
    }
    for (let frame = apprenticeEnd.from; frame < apprenticeEnd.to; frame += 1) {
      expect(getCaptionAt(frame, language), `frame ${frame}`).toBeNull();
    }
  });
});

describe('the caption of the Chinese line 2d', () => {
  it('ends where the next line starts, because that is sooner', () => {
    expect(getCaptionAt(413, 'zh-TW')?.id).toBe('2d');
    expect(getCaptionAt(414, 'zh-TW')?.id).toBe('2w');
  });
});
