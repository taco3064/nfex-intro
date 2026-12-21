import { describe, expect, it } from 'vitest';
import { FPS, getScene } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';
import { getBeats } from './beats';

const scene = getScene('Scene4');
const sceneFrames = getSceneFrames(scene);

/** Clip lengths as if every sentence were spoken at this rate. */
const manifestAt = (wordsPerMinute: number): VoiceManifest =>
  Object.fromEntries(scene.narration.map(({ id, text }) =>
    [id, (text.split(/\s+/).length / wordsPerMinute) * 60]));

describe.each([
  ['estimated', null],
  ['140 words per minute', manifestAt(140)],
  ['170 words per minute', manifestAt(170)],
])('beats (%s)', (_, manifest) => {
  const timings = getSentenceTimings(scene, manifest);
  const beats = getBeats(timings, sceneFrames);
  const changes = [
    beats.cardDrop,
    beats.cardSlide,
    beats.bubbleExit,
    beats.labelsEnter,
    ...beats.moves,
    beats.merge,
    beats.labelsExit,
    beats.statementFirstLine,
    beats.statementSecondLine,
    beats.underline,
  ];

  it('are in order and inside the scene', () => {
    const starts = changes.map(([start]) => start);
    expect(starts).toEqual([...new Set(starts)].sort((a, b) => a - b));
    for (const [start, end] of [...changes, ...beats.ticks]) {
      expect(start).toBeGreaterThanOrEqual(0);
      expect(end).toBeGreaterThan(start);
      expect(end).toBeLessThan(sceneFrames);
    }
  });

  it('move the card to one place at a time', () => {
    const travel = [beats.cardSlide, ...beats.moves, beats.merge];
    travel.slice(1).forEach(([start], index) => {
      expect(start).toBeGreaterThan(travel[index][1]);
    });
  });

  it('tick each stop only after the card has reached it', () => {
    beats.ticks.forEach(([start], index) => {
      expect(start).toBeGreaterThan(beats.moves[index][1]);
    });
  });

  it('start each sentence\'s main action within 0.5 s of the sentence', () => {
    const mainActions = [beats.cardDrop, beats.moves[0], beats.statementFirstLine];
    mainActions.forEach(([start], index) => {
      expect(start - timings[index].start).toBeGreaterThanOrEqual(0);
      expect(start - timings[index].start).toBeLessThanOrEqual(FPS / 2);
    });
  });

  it('never leave the picture unchanged for more than 3 s', () => {
    const marks = [0, ...changes.map(([start]) => start), sceneFrames];
    marks.slice(1).forEach((mark, index) => {
      expect(mark - marks[index]).toBeLessThanOrEqual(3 * FPS);
    });
  });

  it('keep every text on screen for at least 2 s', () => {
    const stays = [
      beats.bubbleExit[0],
      beats.labelsExit[0] - beats.labelsEnter[1],
      sceneFrames - beats.statementFirstLine[1],
      sceneFrames - beats.statementSecondLine[1],
    ];
    for (const stay of stays) {
      expect(stay).toBeGreaterThanOrEqual(2 * FPS);
    }
  });
});

it('rejects narration that is not three sentences', () => {
  expect(() => getBeats(getSentenceTimings(scene, null).slice(1), sceneFrames)).toThrow('3 sentences');
});
