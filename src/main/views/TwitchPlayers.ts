import type { TwitchPlayerPlacement, TwitchPlayerState } from '@shared/views/TwitchPlayerState';
import type { BrowserWindow } from 'electron';
import { TwitchPlayer } from './TwitchPlayer';

export interface TwitchPlayersEvents {
  /** The slot's player plays or stops: its character's `twitch-watching` follows. */
  onPlaying(slotId: string, isPlaying: boolean): void;
  onState(state: TwitchPlayerState): void;
}

/**
 * Minimal mode's Twitch players, one per slot whose character is in the game in minimal mode,
 * as the game page has one per character (docs/page-tweaks.md, "Twitch"). Each goes over the spot
 * its pane's corner marks, and keeps playing out of sight.
 */
export class TwitchPlayers {
  private readonly players = new Map<string, TwitchPlayer>();
  /** The spots the window last sent, for a player that opens after them. */
  private placements = new Map<string, TwitchPlayerPlacement['bounds']>();
  private readonly window: BrowserWindow;
  private readonly events: TwitchPlayersEvents;

  constructor(window: BrowserWindow, events: TwitchPlayersEvents) {
    this.window = window;
    this.events = events;
  }

  get states(): TwitchPlayerState[] {
    return [...this.players.values()].map((player) => this.stateOf(player.slotId));
  }

  setOpen(slotId: string, isOpen: boolean): void {
    const player = this.players.get(slotId);
    if (isOpen === (player !== undefined)) return;

    if (isOpen) {
      const opened = new TwitchPlayer(this.window, slotId, (isPlaying) => {
        this.events.onPlaying(slotId, isPlaying);
        this.events.onState(this.stateOf(slotId));
      });
      this.players.set(slotId, opened);
      opened.place(this.placements.get(slotId) ?? null);
    } else if (player) {
      this.players.delete(slotId);
      player.close();
      if (player.playing) this.events.onPlaying(slotId, false);
    }
    this.events.onState(this.stateOf(slotId));
  }

  /** The window's spots, one per open player: none for a slot means out of sight. */
  place(placements: TwitchPlayerPlacement[]): void {
    this.placements = new Map(placements.map(({ slotId, bounds }) => [slotId, bounds]));
    for (const [slotId, player] of this.players) player.place(this.placements.get(slotId) ?? null);
  }

  /** Back above the game views, after one was brought to the front. */
  raise(): void {
    for (const player of this.players.values()) player.raise();
  }

  closeAll(): void {
    for (const slotId of [...this.players.keys()]) this.setOpen(slotId, false);
  }

  private stateOf(slotId: string): TwitchPlayerState {
    const player = this.players.get(slotId);

    return { slotId, isOpen: player !== undefined, isPlaying: player?.playing ?? false };
  }
}
