import {
  type AttackContext,
  describeSource,
  foldStrayShots,
} from '@renderer/screens/insight/overview/sourceLabels';
import { describe, expect, it, vi } from 'vitest';

const NAMES: Record<number, string> = { 35901: 'diamond arrow', 15793: 'crystalline arrow' };

vi.mock('@renderer/library/itemNames.svelte', () => ({
  itemNames: { get: (id: number) => NAMES[id] ?? null },
}));

const WEAPONS = { 16118: 'glacial rod', 8092: 'wand of starstorm' };

describe('auto attacks', () => {
  it("a rod's and a wand's: each one's main shots are its own, the others by projectile", () => {
    const damage = foldStrayShots({
      'attack:smallice@16118': 4400,
      'attack:icicle@16118': 1500,
      'attack:energy@8092': 900,
      'attack:icicle@8092': 100,
      'melee@16118': 20,
    });
    const attacks: AttackContext = { weaponNames: WEAPONS, ammoItemIds: [] };

    expect(damage).toEqual({
      'attack:smallice@16118': 4400,
      'attack:energy@8092': 900,
      'attack:icicle': 1600,
      'melee@16118': 20,
    });
    expect(describeSource('attack:smallice@16118', attacks)).toMatchObject({
      label: 'Glacial Rod',
      detail: 'auto attack',
      imageUrl: expect.stringContaining('16118'),
    });
    expect(describeSource('attack:energy@8092', attacks)).toMatchObject({
      label: 'Wand Of Starstorm',
      imageUrl: expect.stringContaining('8092'),
    });
    expect(describeSource('attack:icicle', attacks)).toMatchObject({
      label: 'Icicle',
      detail: 'projectile',
      imageUrl: null,
    });
    expect(describeSource('melee@16118', attacks)).toMatchObject({
      label: 'Glacial Rod',
      detail: 'melee',
    });
    expect(describeSource('melee', attacks)).toMatchObject({ label: 'Melee', imageUrl: null });
  });

  it("a bow's: each ammo its own row, never the weapon", () => {
    const attacks: AttackContext = { weaponNames: {}, ammoItemIds: [35901, 15793] };

    expect(describeSource('attack:diamondarrow', attacks)).toMatchObject({
      label: 'Diamond Arrow',
      detail: 'auto attack',
      imageUrl: expect.stringContaining('35901'),
    });
    expect(describeSource('attack:crystallinearrow', attacks)).toMatchObject({
      label: 'Crystalline Arrow',
      detail: 'auto attack',
    });
    expect(describeSource('attack:arrow', attacks)).toMatchObject({
      label: 'Arrow',
      detail: 'projectile',
    });
  });
});
