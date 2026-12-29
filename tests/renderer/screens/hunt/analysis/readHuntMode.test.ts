import { readHuntMode } from '@renderer/screens/hunt/analysis/readHuntMode';
import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import type { InGamePartyMember } from '@shared/views/GameViewCharacter';
import { buildInGameCharacter } from '@tests/renderer/support/buildInGameCharacter';
import { beforeEach, describe, expect, it } from 'vitest';

const CHARACTER_ID = 'character-slot-1';

function buildMember(id: number): InGamePartyMember {
  return {
    id,
    name: `Member ${id}`,
    level: 100,
    vocation: 'knight',
    healthPercent: 100,
    manaPercent: 100,
    damage: 0,
    healing: 0,
    damagePerSecond: 0,
    healingPerSecond: 0,
    staminaMinutes: null,
    spentGold: null,
    isLeader: id === 1,
  };
}

function enterWithParty(slotId: string, memberCount: number): void {
  const party = Array.from({ length: memberCount }, (_, index) => buildMember(index + 1));
  workspace.showInGameCharacter(
    slotId,
    buildInGameCharacter({ name: slotId, party: memberCount > 0 ? party : null }),
  );
}

describe('readHuntMode', () => {
  beforeEach(() => {
    huntAnalyses.reset(CHARACTER_ID);
    enterWithParty('slot-1', 0);
    enterWithParty('slot-2', 0);
  });

  it('follows the character joining and leaving a party', () => {
    expect(readHuntMode(CHARACTER_ID)).toBe('solo');

    enterWithParty('slot-1', 2);
    expect(readHuntMode(CHARACTER_ID)).toBe('party');

    enterWithParty('slot-1', 0);
    expect(readHuntMode(CHARACTER_ID)).toBe('solo');
  });

  it('counts a list of the character alone as solo', () => {
    enterWithParty('slot-1', 1);

    expect(readHuntMode(CHARACTER_ID)).toBe('solo');
  });

  it('reads each character’s own party', () => {
    enterWithParty('slot-2', 2);

    expect(readHuntMode(CHARACTER_ID)).toBe('solo');
    expect(readHuntMode('character-slot-2')).toBe('party');
  });

  it('keeps the player’s click while the party changes', () => {
    huntAnalyses.change(CHARACTER_ID, { view: 'analysis' });
    huntAnalyses.change(CHARACTER_ID, { mode: 'solo' });
    enterWithParty('slot-1', 2);
    huntAnalyses.change(CHARACTER_ID, { view: 'analysis', selectedId: 'cave' });

    expect(readHuntMode(CHARACTER_ID)).toBe('solo');
  });

  it.each([
    ['another view is picked', () => huntAnalyses.change(CHARACTER_ID, { view: 'list' })],
    ['the analysis is left', () => huntAnalyses.forgetMode(CHARACTER_ID)],
  ])('drops the click once %s', (_, leave) => {
    enterWithParty('slot-1', 2);
    huntAnalyses.change(CHARACTER_ID, { view: 'analysis' });
    huntAnalyses.change(CHARACTER_ID, { mode: 'solo' });

    leave();

    expect(readHuntMode(CHARACTER_ID)).toBe('party');
  });
});
