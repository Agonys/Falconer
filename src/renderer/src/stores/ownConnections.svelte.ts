import { Logger } from '@renderer/utils/Logger';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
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

  show(status: OwnConnectionStatus): void {
    const previous = this.statuses[status.slotId];
    this.statuses[status.slotId] = status;
    if (previous?.state !== status.state)
      Logger.info(`${status.slotId}: own connection ${status.state}`, status.detail ?? '');
  }

  /** The tile's mode button: the mode, then our socket for it. */
  toggleMode(slotId: string): void {
    const character = workspace.slots.find((slot) => slot.id === slotId)?.character;
    if (!character) return;

    workspace.toggleMode(character.id);
    if (character.mode === 'minimal') this.connect(slotId);
    else this.handBack(slotId);
  }

  /** Minimal mode's socket for the slot's character, anew (or Reconnect). */
  connect(slotId: string): void {
    const characterName = workspace.slots.find((slot) => slot.id === slotId)?.character?.name;
    if (!characterName) return;

    window.falconer
      .invoke('game-views:own-connect', { slotId, characterName })
      .catch((error: unknown) => Logger.error(`${slotId}: own connection not started`, error));
  }

  /** Minimal mode's Twitch player off or on: the pane's Twitch button, or the Character screen's switch. */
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

  /** Follows main's connections, from those already there (the window loaded again). */
  follow(): () => void {
    const stop = window.falconer.subscribe('game-views:own-status', (status) => this.show(status));
    window.falconer
      .invoke('game-views:own-statuses', null)
      .then((statuses) => {
        for (const status of statuses) this.statuses[status.slotId] ??= status;
      })
      .catch((error: unknown) => Logger.error('own connections not read', error));

    return stop;
  }
}

export const ownConnections = new OwnConnectionsStore();
