import { readScreenLocation } from '@renderer/navigation/readScreenLocation';
import type { ScreenLocation } from '@renderer/navigation/ScreenLocation';
import { showScreenLocation } from '@renderer/navigation/showScreenLocation';
import { workspace } from '@renderer/stores/workspace.svelte';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { afterEach, describe, expect, it, vi } from 'vitest';

const LOCATIONS: [string, ScreenLocation, string[]][] = [
  ['a hunt', { viewId: 'hunt', tab: 'hunts', huntView: 'list', huntId: 'rats' }, ['cyclopedia']],
  ['the hunt list', { viewId: 'hunt', tab: 'hunts', huntView: 'list', huntId: null }, []],
  ['a boss', { viewId: 'hunt', tab: 'bosses', bossId: 'boss' }, ['daily-bosses-open']],
  ['a monster', { viewId: 'bestiary', tab: 'bestiary', monsterId: 'rat' }, ['cyclopedia']],
  ['the Bosstiary', { viewId: 'bestiary', tab: 'bosstiary', monsterId: null }, ['bosstiary-open']],
  ['another screen', { viewId: 'prey' }, []],
];

describe('showScreenLocation', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each(LOCATIONS)('puts %s back, asking no more than a click', (_name, location, asked) => {
    vi.useFakeTimers();
    const { invoke } = stubFalconerApi(async () => ({
      values: {},
      requirements: {},
      isAsked: false,
    }));
    workspace.slots = [
      { id: 'slot-1', character: null, isLoggedIn: true, rememberedName: null, characterNames: [] },
    ];
    workspace.startMinimal('slot-1', 'Aldric');

    showScreenLocation('character-slot-1', 'slot-1', location);

    expect(readScreenLocation('character-slot-1', location.viewId)).toEqual(location);
    expect(invoke.mock.calls.map(([channel]) => channel)).toEqual(
      asked.map((name) => `game-views:${name}`),
    );
  });
});
