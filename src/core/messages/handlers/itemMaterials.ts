import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord } from '@core/utils/validators';

/** The market's category of creature products, as the game's tooltip reads it. */
const CREATURE_PRODUCT_CATEGORY = 24;

/** `imbuement-materials`: the items an imbuement takes. */
export const imbuementMaterials = defineHandler('imbuement-materials', (message, state) => {
  const { items } = message;
  if (!Array.isArray(items) || !items.every(isFiniteNumber)) return false;

  state.imbuementMaterialIds = items;
});

/** `market-items`: every item of the market, each with its category. */
export const marketItems = defineHandler('market-items', (message, state) => {
  const { items } = message;
  if (!Array.isArray(items)) return false;

  state.creatureProductIds = items.flatMap((item) => {
    const isProduct = isRecord(item) && item.category === CREATURE_PRODUCT_CATEGORY;

    return isProduct && isFiniteNumber(item.itemId) ? [item.itemId] : [];
  });
});
