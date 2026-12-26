import type { BattleService } from '@main/game/battle/BattleService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isBattleRequest } from './isBattleRequest';

export function createBattleHandlers(
  battle: BattleService,
): InvokeHandlers<'game-views:battle-click'> {
  return {
    'game-views:battle-click': {
      isValidRequest: isBattleRequest,
      handle: ({ slotId, click }) => {
        battle.click(slotId, click);

        return undefined;
      },
    },
  };
}
