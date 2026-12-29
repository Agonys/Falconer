import { ownConnections } from '@renderer/stores/ownConnections.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { afterEach, describe, expect, it, vi } from 'vitest';

function status(slotId: string, changes: Partial<OwnConnectionStatus> = {}): OwnConnectionStatus {
  return {
    characterName: `Character of ${slotId}`,
    slotId,
    state: 'in-game',
    latencyMs: null,
    pongs: 0,
    detail: null,
    closedBy: null,
    needsSite: false,
    needsPage: false,
    isMinimal: true,
    isWatchingTwitch: false,
    isTwitchClosed: false,
    since: 0,
    ...changes,
  };
}

/** A window that just loaded, told by main what connections it already has. */
async function followWith(statuses: OwnConnectionStatus[]): Promise<void> {
  stubFalconerApi(async () => statuses);
  ownConnections.follow();
  await vi.waitFor(() => {
    expect(Object.keys(ownConnections.statuses)).toContain(statuses[0].slotId);
  });
}

const modeOf = (slotId: string): string | undefined => workspace.getSlot(slotId).character?.mode;

describe('ownConnections.follow', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('puts a slot main holds in minimal mode back into it', async () => {
    await followWith([status('slot-1')]);

    expect(modeOf('slot-1')).toBe('minimal');
    expect(workspace.getSlot('slot-1').character?.name).toBe('Character of slot-1');
  });

  it('does so too when the page already said who is in the game', async () => {
    // Only what the slot's character takes from it.
    const inGame = { name: 'Character of slot-2', level: 8 } as InGameCharacter;
    workspace.showInGameCharacter('slot-2', inGame);

    await followWith([status('slot-2')]);

    expect(modeOf('slot-2')).toBe('minimal');
  });

  it('leaves a slot switched back to regular, or showing the site, as it is', async () => {
    await followWith([
      status('slot-3', { isMinimal: false }),
      status('slot-4', { state: 'failed', needsSite: true }),
    ]);

    expect(modeOf('slot-3')).toBeUndefined();
    expect(modeOf('slot-4')).toBeUndefined();
  });
});
