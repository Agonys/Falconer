import { screenHistory } from '@renderer/navigation/ScreenHistory';
import { IMBUING_WAIT_MS, imbuingWindows } from '@renderer/stores/imbuingWindows.svelte';
import { ownConnections } from '@renderer/stores/ownConnections.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import { afterEach, describe, expect, test, vi } from 'vitest';

const invoke = vi.fn(async (..._args: unknown[]): Promise<unknown> => undefined);
vi.stubGlobal('window', { falconer: { invoke } });

const PAGE = { viewId: 'character', isImbuing: false };
const WINDOW = { viewId: 'character', isImbuing: true };

ownConnections.show({ slotId: 'slot-1', state: 'in-game' } as OwnConnectionStatus);

const inCity = (isInCity: boolean): void => {
  workspace.inGame['slot-1'] = { isInCity } as InGameCharacter;
};
inCity(true);

// No characters here: only that opening brings up the Character screen.
vi.spyOn(workspace, 'openView').mockImplementation(() => undefined);

afterEach(() => invoke.mockClear());

const sent = (): unknown[] =>
  invoke.mock.calls.filter(([channel]) => channel === 'game-views:imbuing-action');

describe('imbuingWindows', () => {
  test('sends one open for each opening and each return, and none for hiding', () => {
    imbuingWindows.open('one', 'slot-1', { uid: 7, slot: 1 });
    imbuingWindows.change('one', { tier: 3, line: 'void', protect: true });
    imbuingWindows.hide('one');
    imbuingWindows.restore('one', 'slot-1');

    expect(sent()).toHaveLength(2);
    expect(imbuingWindows.get('one')).toMatchObject({
      isOpen: true,
      itemUid: 7,
      slot: 1,
      tier: 3,
      line: 'void',
      protect: true,
    });
  });

  test('stops waiting when the shrine does not answer', () => {
    vi.useFakeTimers();
    imbuingWindows.open('three', 'slot-1');

    vi.advanceTimersByTime(IMBUING_WAIT_MS);

    expect(imbuingWindows.get('three')?.isUnanswered).toBe(true);
    expect(sent()).toHaveLength(1);
    vi.useRealTimers();
  });

  test('sends and awaits nothing outside the city', () => {
    inCity(false);
    imbuingWindows.open('four', 'slot-1');

    expect(sent()).toHaveLength(0);
    expect(imbuingWindows.get('four')).toMatchObject({ isOpen: true, waitingFor: null });
    inCity(true);
  });

  test('closing steps back in the history instead of adding a step', () => {
    screenHistory.record('two', 'Name', PAGE);
    screenHistory.record('two', 'Name', WINDOW);
    imbuingWindows.close('two');

    expect(screenHistory.step('two', -1)).toBeNull();
  });
});
