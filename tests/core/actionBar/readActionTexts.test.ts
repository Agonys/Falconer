import type { ActionCatalog, CatalogAction } from '@core/actionBar/ActionBar';
import { describeAction, parseActionTexts } from '@core/actionBar/readActionTexts';
import { describe, expect, it } from 'vitest';

/** The shape of the game's description function, with made-up texts. */
const SOURCE = [
  'function a(e,t){return"potionId"in e?t("Potion: made up."):r.has(e.runeId)?t("Area rune: x.")',
  ':b(e.spellId,t)}function b(e,t){return e==="own-spell"?t("Own: it\\u2019s \\"odd\\"."):',
  'e==="own-area"?t("Area spell: its own."):e.startsWith("avatar-of-")?t("Avatar."):',
  'w.has(e)?s[e].directional===!0?t("Area spell: ahead."):t("Area spell: around."):',
  'v.has(e)?t("Attack spell: target."):t("Healing spell: self.")}',
  's={"wave-spell":m(x.wave,y.fire,!0),"ring-spell":m(x.ring,y.ice,!1)}',
].join('');

const CATALOG = {
  areaSpellIds: ['wave-spell', 'ring-spell'],
  attackSpellIds: ['strike'],
  healingSpellIds: ['heal'],
  healFriendSpellIds: [],
  massHealSpellIds: [],
  healingRuneIds: [],
  singleRuneIds: [],
} as unknown as ActionCatalog;

function describeId(id: string, kind: CatalogAction['kind'] = 'spell'): string | undefined {
  const texts = parseActionTexts(SOURCE);

  return texts ? describeAction({ id, kind, name: id }, CATALOG, texts) : undefined;
}

describe('readActionTexts', () => {
  it('takes an action its own text, else the one of its kind', () => {
    expect(describeId('own-spell')).toBe('Own: it’s "odd".');
    expect(describeId('avatar-of-made-up')).toBe('Avatar.');
    expect(describeId('wave-spell')).toBe('Area spell: ahead.');
    expect(describeId('ring-spell')).toBe('Area spell: around.');
    expect(describeId('strike')).toBe('Attack spell: target.');
    expect(describeId('heal')).toBe('Healing spell: self.');
    expect(describeId('blast-rune', 'rune')).toBe('Area rune: x.');
    expect(describeId('a-potion', 'potion')).toBe('Potion: made up.');
    expect(describeId('unknown')).toBeUndefined();
  });

  it('is null in a chunk without them', () => {
    expect(parseActionTexts('var a={"Area spell: ahead.":"x"}')).toBeNull();
  });
});
