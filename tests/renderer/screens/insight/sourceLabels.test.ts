import {
  type AttackContext,
  describeSource,
  findMainAttack,
} from '@renderer/screens/insight/overview/sourceLabels';
import { describe, expect, it, vi } from 'vitest';

const NAMES: Record<number, string> = { 35901: 'diamond arrow', 15793: 'crystalline arrow' };

vi.mock('@renderer/library/itemNames.svelte', () => ({
  itemNames: { get: (id: number) => NAMES[id] ?? null },
}));

const ROD = { itemId: 16118, name: 'glacial rod', usesAmmo: false };
const BOW = { itemId: 27455, name: 'bow of destruction', usesAmmo: true };

describe('auto attacks', () => {
  it("a rod's: the shots that did the most are the weapon's, the others by projectile", () => {
    const damage = { 'attack:smallice': 4400, 'attack:icicle': 1500, melee: 20 };
    const attacks: AttackContext = {
      weapon: ROD,
      ammoItemIds: [],
      mainAttack: findMainAttack(damage),
    };

    expect(attacks.mainAttack).toBe('attack:smallice');
    expect(describeSource('attack:smallice', attacks)).toMatchObject({
      label: 'Glacial Rod',
      detail: 'auto attack',
    });
    expect(describeSource('attack:icicle', attacks)).toMatchObject({
      label: 'Icicle',
      detail: 'projectile',
      imageUrl: null,
    });
    expect(describeSource('melee', attacks)).toMatchObject({ label: 'Glacial Rod' });
  });

  it("a bow's: each ammo its own row, never the weapon", () => {
    const attacks: AttackContext = {
      weapon: BOW,
      ammoItemIds: [35901, 15793],
      mainAttack: 'attack:diamondarrow',
    };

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

  it('has no main attack without shots', () => {
    expect(findMainAttack({ melee: 5, 'spell:x': 9 })).toBeNull();
  });
});
