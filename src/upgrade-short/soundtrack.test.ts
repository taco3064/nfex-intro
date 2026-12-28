import { describe, expect, it } from 'vitest';
import { FPS } from '../storyboard';
import { getRms, readWav, toDecibels } from '../wav';
import { UPGRADE_SHORT_FRAMES, upgradeTimes } from './timing';

const { channels, sampleRate, samples } = readWav('public/music/effects-upgrade-short.wav');

/** The level between two times of the film in dBFS, which is -Infinity for digital silence. */
const getLevel = (from: number, to: number): number => {
  const [first, end] = [from, to].map(seconds => Math.round(seconds * sampleRate) * channels);
  return toDecibels(getRms(samples.subarray(first, end)));
};

const { click } = upgradeTimes.press;
const { scream, black } = upgradeTimes.chat;

describe('the upgrade horror Short\'s sound effects', () => {
  it('are in stereo at 48 kHz and exactly as long as the film', () => {
    expect(channels).toBe(2);
    expect(sampleRate).toBe(48000);
    expect(
      samples.length / channels,
      'public/music/effects-upgrade-short.wav is not as long as the film. Run `npm run music` and commit the result.',
    ).toBe((UPGRADE_SHORT_FRAMES / FPS) * sampleRate);
  });

  it.each([
    { name: 'the click', from: click, to: click + 0.1 },
    { name: 'the scream', from: scream, to: black },
    ...upgradeTimes.fish.bites.map((bite, index) => ({ name: `bite ${index + 1}`, from: bite, to: bite + 0.1 })),
  ])('can be heard at $name', ({ name, from, to }) => {
    expect(getLevel(from, to), `${name} is silent at ${from} s. Run \`npm run music\` and commit the result.`)
      .toBeGreaterThan(-40);
  });

  it('pause after the scream, at least 20 dB below it', () => {
    const screamLevel = getLevel(17, 17.7);
    expect(screamLevel).toBeGreaterThan(-40);
    expect(getLevel(17.8, 18.4)).toBeLessThanOrEqual(screamLevel - 20);
  });
});
