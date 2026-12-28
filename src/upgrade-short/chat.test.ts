import { describe, expect, it } from 'vitest';
import { FPS } from '../storyboard';
import { getErrorTotal, getLastLine } from './chat';
import { upgradePartTimings, upgradeTimes } from './timing';

const { lines, scream } = upgradeTimes.chat;
const { from } = upgradePartTimings.find(({ id }) => id === 'chat')!;

describe('the error counter of the conversation', () => {
  it('starts at 2, never falls and is above 270 before the scream', () => {
    const totals = Array.from({ length: scream * FPS - from }, (_, index) => getErrorTotal((from + index) / FPS));
    expect(totals[0]).toBe(2);
    totals.slice(1).forEach((total, index) => {
      expect(total, `frame ${from + index + 1}`).toBeGreaterThanOrEqual(totals[index]);
    });
    expect(totals.at(-1)).toBeGreaterThan(270);
  });
});

describe('the lines of the conversation', () => {
  it('are the last one of their speaker from the moment they appear', () => {
    for (const line of lines) {
      expect(getLastLine(line.at, line.speaker), `second ${line.at}`).toBe(line);
    }
  });

  it('repeat "Fixed!", "Still broken." and "You\'re right!" in this order', () => {
    const order = ['chatFixed', 'chatBroken', 'chatRight'];
    expect(lines.map(({ at, speaker }) => getLastLine(at, speaker)?.text))
      .toEqual(lines.map((_, index) => order[index % order.length]));
  });

  it('never slow down', () => {
    const gaps = lines.slice(1).map(({ at }, index) => at - lines[index].at);
    gaps.slice(1).forEach((gap, index) => {
      expect(gap, `gap ${index + 2}`).toBeLessThanOrEqual(gaps[index] + 1e-9);
    });
  });

  it.each(['ai', 'engineer'] as const)('do not exist before the first one of the %s', (speaker) => {
    const first = lines.find(line => line.speaker === speaker)!;
    expect(getLastLine(first.at - 1 / FPS, speaker)).toBeUndefined();
  });
});
