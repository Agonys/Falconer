import type { GuildAction } from '@core/guild/GuildAction';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { Logger } from '@main/logging/Logger';

/**
 * The Guild screen's view and clicks. Its view is built by `GuildFeed`, one per connection, which
 * also knows what a click there means.
 */
export class GuildService {
  constructor(private readonly slots: PlayingSlots) {}

  /** The player's click: at most one message. The server answers it. */
  act(slotId: string, action: GuildAction): boolean {
    const playing = this.slots.playing(slotId);
    const message = playing?.views.guild.createMessage(playing.state, action);
    if (playing && message) return playing.send(message);

    Logger.info(`${slotId}: ${action.type} not sent, the guild isn't as it was clicked`);

    return false;
  }
}
