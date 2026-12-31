import { describe, expect, it } from 'vitest';
import { LANGUAGES, installFilm } from '../storyboard';
import { getCaptionAt, getCaptionTimes } from './caption-time';
import { getInstallTexts } from './copy';
import { INSTALL_FILM_FRAMES, getInstallShotAt } from './timing';

describe.each(LANGUAGES)('the captions in %s', (language) => {
  const times = getCaptionTimes(language);
  const texts = getInstallTexts(language);

  it('show every spoken line, in order, with its own words', () => {
    expect(times.map(({ line }) => texts[line.text])).toEqual(installFilm.lines.map(({ text }) => texts[text]));
  });

  it.each(times)('show $line.id from its start until 0.3 seconds after its end, or until the next line', ({ line, from, to }) => {
    const start = line.start[language];
    expect(Math.abs(from - start * 30)).toBeLessThanOrEqual(0.5);
    const next = times.find(time => time.from > from);
    const end = (start + line.seconds[language] + 0.3) * 30;
    expect(to).toBe(Math.min(Math.floor(end), next?.from ?? INSTALL_FILM_FRAMES));
    for (let frame = from; frame < to; frame += 1) {
      expect(getCaptionAt(frame, language), `frame ${frame}`).toBe(line);
    }
    expect(getCaptionAt(from - 1, language)).not.toBe(line);
    expect(getCaptionAt(to, language)).not.toBe(line);
  });

  it('never show two lines at once, and end before the shot does', () => {
    for (const [index, { line, from, to }] of times.entries()) {
      expect(from).toBeGreaterThanOrEqual(times[index - 1]?.to ?? 0);
      expect(getInstallShotAt(from).id).toBe(line.shot);
      expect(getInstallShotAt(to - 1).id).toBe(line.shot);
    }
  });

  it('are on frame 3540, one frame after the line\'s start', () => {
    expect(getCaptionAt(3540, language)?.id).toBe('s7a');
  });
});

describe('the captions at the key frames of the Chinese film', () => {
  it('are on frame 1010 and gone on frame 5300', () => {
    expect(getCaptionAt(1010, 'zh-TW')?.id).toBe('s3b');
    expect(getCaptionAt(5300, 'zh-TW')).toBeNull();
  });
});
