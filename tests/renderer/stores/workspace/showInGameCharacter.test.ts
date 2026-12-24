import { Workspace } from '@renderer/stores/workspace.svelte';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import { buildSlot } from '@tests/renderer/support/buildSlot';
import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

function inGame(overrides: Partial<InGameCharacter> = {}): InGameCharacter {
  return {
    playerId: 2,
    name: 'Sekional',
    level: 226,
    vocation: 'sorcerer',
    healthPercent: 80,
    manaPercent: 35,
    stats: null,
    manaShield: null,
    huntName: null,
    boss: null,
    isInCity: true,
    isInTown: true,
    training: null,
    party: null,
    partyLeaderId: null,
    isPartyLeader: false,
    huntSessionEndsAt: null,
    isPremium: null,
    hunt: null,
    ammoItemIds: [],
    ...overrides,
  };
}

const PARTY = [
  {
    id: 1,
    name: 'Griceus',
    level: 178,
    vocation: 'knight',
    healthPercent: 100,
    manaPercent: 76,
    damage: 0,
    healing: 0,
    damagePerSecond: 0,
    healingPerSecond: 0,
    staminaMinutes: null,
    spentGold: null,
    isLeader: true,
  },
  {
    id: 2,
    name: 'Sekional',
    level: 226,
    vocation: 'sorcerer',
    healthPercent: 80,
    manaPercent: 35,
    damage: 0,
    healing: 0,
    damagePerSecond: 0,
    healingPerSecond: 0,
    staminaMinutes: null,
    spentGold: null,
    isLeader: false,
  },
];

describe('showInGameCharacter', () => {
  it('shows a boss room as fighting, at the boss', () => {
    const workspace = createTestWorkspace();
    const boss = { name: 'Jaul', healthPercent: 62, endsAt: null, isDefeated: false };
    workspace.showInGameCharacter('slot-1', inGame({ boss, isInCity: false }));

    expect(workspace.getSlot('slot-1').character).toMatchObject({
      activity: 'Fighting',
      place: 'Jaul',
    });
  });

  it("shows the game's character on the slot's tile, promoted by level", () => {
    const workspace = createTestWorkspace();
    workspace.showInGameCharacter('slot-1', inGame({ huntName: 'Rat Cellars', isInCity: false }));

    expect(workspace.getSlot('slot-1').character).toMatchObject({
      name: 'Sekional',
      level: 226,
      vocation: 'Master Sorcerer',
      activity: 'Hunting',
      place: 'Rat Cellars',
    });
  });

  it('gives a slot played from its site page a regular character on the game page', () => {
    const workspace = new Workspace([buildSlot({ id: 'slot-4', isLoggedIn: false })]);
    workspace.showInGameCharacter('slot-4', inGame());

    const slot = workspace.getSlot('slot-4');
    expect(slot.character).toMatchObject({
      name: 'Sekional',
      level: 226,
      vocation: 'Master Sorcerer',
      mode: 'regular',
      viewId: 'game',
    });
    expect(slot).toMatchObject({ rememberedName: 'Sekional', isLoggedIn: true });
  });

  it('keeps the character when it leaves the game', () => {
    const workspace = new Workspace([buildSlot({ id: 'slot-4' })]);
    workspace.showInGameCharacter('slot-4', inGame());
    workspace.showInGameCharacter('slot-4', null);

    expect(workspace.getSlot('slot-4').character?.name).toBe('Sekional');
  });

  it('keeps the base vocation below the promotion level', () => {
    const workspace = createTestWorkspace();
    workspace.showInGameCharacter('slot-1', inGame({ level: 8, vocation: 'druid' }));

    expect(workspace.getSlot('slot-1').character?.vocation).toBe('Druid');
  });
});

describe('partyMembers', () => {
  it("lists the game's party, in its order, once a character is in the game", () => {
    const workspace = createTestWorkspace();
    workspace.showInGameCharacter('slot-1', inGame({ party: PARTY }));

    expect(
      workspace.partyMembers.map(({ name, isLeader, isFocused }) => ({
        name,
        isLeader,
        isFocused,
      })),
    ).toEqual([
      { name: 'Griceus', isLeader: true, isFocused: false },
      { name: 'Sekional', isLeader: false, isFocused: true },
    ]);
  });

  it('shows the character alone when it plays solo', () => {
    const workspace = createTestWorkspace();
    workspace.showInGameCharacter('slot-1', inGame());

    expect(workspace.partyMembers.map(({ name }) => name)).toEqual(['Sekional']);
  });

  it("shows our own characters' magic shield, from their own game page", () => {
    const workspace = createTestWorkspace();
    const shield = { percent: 30, endsAt: 5_000 };
    workspace.showInGameCharacter('slot-1', inGame({ party: PARTY, manaShield: shield }));

    expect(workspace.partyMembers.map(({ manaShield }) => manaShield)).toEqual([null, shield]);
  });

  it('is empty once the last character leaves', () => {
    const workspace = createTestWorkspace();
    workspace.showInGameCharacter('slot-1', inGame());
    workspace.showInGameCharacter('slot-1', null);

    expect(workspace.partyMembers).toEqual([]);
  });
});
