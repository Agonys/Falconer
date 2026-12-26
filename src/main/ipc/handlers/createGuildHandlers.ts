import type { GuildService } from '@main/game/guild/GuildService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isGuildActionRequest } from './isGuildActionRequest';

type GuildChannel = 'game-views:guild-action';

export function createGuildHandlers(guild: GuildService): InvokeHandlers<GuildChannel> {
  return {
    'game-views:guild-action': {
      isValidRequest: isGuildActionRequest,
      handle: ({ slotId, action }) => guild.act(slotId, action),
    },
  };
}
