import { isMapZoom } from '@shared/settings/mapZooms';
import { describe, expect, it } from 'vitest';

describe('isMapZoom', () => {
  it("accepts a character's tile size", () => {
    expect(isMapZoom({ characterName: 'Aldric', cellSize: 16.8 })).toBe(true);
  });

  it.each([
    undefined,
    { cellSize: 14 },
    { characterName: '', cellSize: 14 },
    { characterName: 'Aldric' },
    { characterName: 'Aldric', cellSize: '14' },
    { characterName: 'Aldric', cellSize: 0 },
    { characterName: 'Aldric', cellSize: Number.NaN },
  ])('refuses %j', (value) => {
    expect(isMapZoom(value)).toBe(false);
  });
});
