import { Logger } from '@renderer/utils/Logger';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import { dailyRewards } from './dailyRewards.svelte';
import { workspace } from './workspace.svelte';

/** What a tile says of a minimal character's socket while it isn't in the game. */
export function describeOwnConnection(status: OwnConnectionStatus | undefined): string {
  if (!status) return 'Not connected';

  switch (status.state) {
    case 'finding':
    case 'ticket':
      return 'Asking for a ticket…';
    case 'connecting':
    case 'authenticating':
      return 'Connecting…';
    case 'in-game':
      return status.latencyMs === null ? 'In the game' : `${status.latencyMs} ms`;
    case 'failed':
      return "Couldn't connect";
    case 'closed':
      return status.closedBy === 'elsewhere'
        ? 'Played elsewhere'
        : status.closedBy === 'game-page'
          ? 'Back in the game page'
          : 'Disconnected';
  }
}

export function isOwnConnectionOpen(status: OwnConnectionStatus | undefined): boolean {
  return status !== undefined && status.state !== 'closed' && status.state !== 'failed';
}

/**
 * Minimal mode's own sockets, one per slot, as main says (`OwnConnections`). Switching a
 * character to minimal connects ours; back to regular hands the character to the game page,
 * where the player enters again.
 */
class OwnConnectionsStore {
  statuses = $state<Record<string, OwnConnectionStatus>>({});
  /** Main has said which connections it already has: before, no slot's page is asked for. */
  isRead = $state(false);
  private readonly statusListeners = new Set<(status: OwnConnectionStatus) => void>();

  /** Called each time main tells a status, for what another store keeps beside it. */
  onStatus(listener: (status: OwnConnectionStatus) => void): () => void {
    this.statusListeners.add(listener);

    return () => this.statusListeners.delete(listener);
  }

  show(status: OwnConnectionStatus): void {
    const previous = this.statuses[status.slotId];
    this.statuses[status.slotId] = status;
    for (const listener of this.statusListeners) listener(status);
    if (previous?.state !== status.state)
      Logger.info(`${status.slotId}: own connection ${status.state}`, status.detail ?? '');
    if (status.state === 'failed' && status.needsSite && previous?.state !== 'failed') {
      this.showSite(status.slotId);
    }
  }

  /**
   * The site wants its own page (its check, or its fingerprint isn't known yet): the character
   * goes back to regular mode, which shows the slot's page, and the player goes on there.
   */
  private showSite(slotId: string): void {
    const character = workspace.slots.find((slot) => slot.id === slotId)?.character;
    if (character?.mode !== 'minimal') return;

    Logger.info(`${slotId}: the site asks for its own page, showing it`);
    workspace.toggleMode(character.id);
  }

  /**
   * A signed-in slot on the character list goes to minimal mode without the game page ever
   * loading: `name` is the account's character (the first of the list when omitted).
   */
  startMinimal(slotId: string, name?: string): void {
    const slot = workspace.slots.find((candidate) => candidate.id === slotId);
    const characterName = name ?? slot?.characterNames[0] ?? slot?.rememberedName;
    if (!characterName || !workspace.startMinimal(slotId, characterName)) return;

    this.connect(slotId);
  }

  /** The tile's mode button: the mode, then our socket for it. */
  toggleMode(slotId: string): void {
    const character = workspace.slots.find((slot) => slot.id === slotId)?.character;
    if (!character) return;

    workspace.toggleMode(character.id);
    if (character.mode === 'minimal') this.connect(slotId);
    else {
      this.handBack(slotId);
      // The click left the keyboard on the tile, and no focus changes.
      workspace.requestKeyboard();
    }
  }

  /** Another of the account's characters, in minimal mode: only from the player's confirmation. */
  switchCharacter(slotId: string, name: string): void {
    if (workspace.switchCharacter(slotId, name)) this.connect(slotId);
  }

  /**
   * Sends one `logout`: only from the player's click. The slot then shows the site's character
   * list, to pick there or in the tile.
   */
  logOut(slotId: string, choice: { keepHunting: boolean; keepTraining: boolean }): void {
    window.falconer
      .invoke('game-views:own-logout', { slotId, ...choice })
      .then((isSent) => {
        if (!isSent) return;

        delete this.statuses[slotId];
        workspace.leaveCharacter(slotId);
      })
      .catch((error: unknown) => Logger.error(`${slotId}: not logged out`, error));
  }

  /** Minimal mode's socket for the slot's character, anew (or Reconnect). */
  connect(slotId: string): void {
    const characterName = workspace.slots.find((slot) => slot.id === slotId)?.character?.name;
    if (!characterName) return;

    // Minimal mode opened again: a reward put off shows again.
    dailyRewards.reopen(slotId);
    window.falconer
      .invoke('game-views:own-connect', { slotId, characterName })
      .catch((error: unknown) => Logger.error(`${slotId}: own connection not started`, error));
  }

  /** Minimal mode's Twitch player off or on: the Character screen's Twitch button or switch. */
  setTwitchClosed(slotId: string, isClosed: boolean): void {
    window.falconer
      .invoke('game-views:own-twitch', { slotId, isClosed })
      .catch((error: unknown) => Logger.error(`${slotId}: Twitch player not changed`, error));
  }

  /** Sends one `twitch-open`: only from the player's click. */
  openTwitch(slotId: string): void {
    window.falconer
      .invoke('game-views:twitch-open', { slotId })
      .catch((error: unknown) => Logger.error(`${slotId}: Twitch account not asked`, error));
  }

  /** Sends one `twitch-broadcast`: only from the player's click. */
  setTwitchBroadcast(slotId: string, isOn: boolean): void {
    window.falconer
      .invoke('game-views:twitch-broadcast', { slotId, isOn })
      .catch((error: unknown) => Logger.error(`${slotId}: broadcast agreement not changed`, error));
  }

  private handBack(slotId: string): void {
    window.falconer
      .invoke('game-views:own-hand-back', { slotId })
      .catch((error: unknown) => Logger.error(`${slotId}: own connection not handed back`, error));
  }

  /**
   * Follows main's connections, from those already there: a window that loaded again puts its
   * characters back in minimal mode, or their slots would open the game page under them.
   */
  follow(): () => void {
    const stop = window.falconer.subscribe('game-views:own-status', (status) => this.show(status));
    window.falconer
      .invoke('game-views:own-statuses', null)
      .then((statuses) => {
        for (const status of statuses) {
          this.statuses[status.slotId] ??= status;
          // One the site wants its page for is shown in regular mode (`showSite`).
          if (status.isMinimal && !status.needsSite) {
            workspace.restoreMinimal(status.slotId, status.characterName);
          }
        }
      })
      .catch((error: unknown) => Logger.error('own connections not read', error))
      .finally(() => {
        this.isRead = true;
      });

    return stop;
  }
}

export const ownConnections = new OwnConnectionsStore();
