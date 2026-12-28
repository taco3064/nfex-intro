import { describe, expect, it } from 'vitest';
import { getContrast } from '../contrast';
import { plateColors } from './palette';

describe('clay paintings Short colors', () => {
  it.each(Object.entries(plateColors))('give %s texts a contrast of at least 4.5:1 on their plate', (_, { plate, text }) => {
    expect(getContrast(text, plate)).toBeGreaterThanOrEqual(4.5);
  });
});
