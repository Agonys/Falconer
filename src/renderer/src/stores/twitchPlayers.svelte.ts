import { Logger } from '@renderer/utils/Logger';
import type { TwitchPlayerState } from '@shared/views/TwitchPlayerState';

/**
 * Minimal mode's Twitch players, one per minimal slot in the game (`TwitchPlayers` in main). They
 * play off screen: only whether each is open and plays is shown here.
 */
class TwitchPlayersStore {
  states = $state<Record<string, TwitchPlayerState>>({});

  isOpen(slotId: string): boolean {
    return this.states[slotId]?.isOpen === true;
  }

  isPlaying(slotId: string): boolean {
    return this.states[slotId]?.isPlaying === true;
  }

  follow(): () => void {
    const stop = window.falconer.subscribe('twitch-player:state-changed', (state) => {
      this.states[state.slotId] = state;
    });
    window.falconer
      .invoke('twitch-player:states', null)
      .then((states) => {
        for (const state of states) this.states[state.slotId] ??= state;
      })
      .catch((error: unknown) => Logger.error('Twitch players not read', error));

    return stop;
  }
}

export const twitchPlayers = new TwitchPlayersStore();
