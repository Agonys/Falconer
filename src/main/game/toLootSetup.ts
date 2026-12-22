import type { SessionState } from '@core/session/SessionState';
import type { LootSetup } from '@shared/views/LootSetup';

export function toLootSetup(state: SessionState): LootSetup {
  const { dispatch, scenarioId, hunts } = state;
  const { disabledLootIds, markedItemIds, routes, guildItemIds } = dispatch;
  const isInHunt = hunts?.some(({ id }) => id === scenarioId) === true;

  return {
    huntId: isInHunt ? scenarioId : null,
    preset: { disabledLootIds, markedItemIds, routes, guildItemIds },
    favoriteHuntIds: state.huntFavorites,
    imbuementMaterialIds: state.imbuementMaterialIds,
    creatureProductIds: state.creatureProductIds,
  };
}
