import { countCarried } from '@core/imbuing/countCarried';
import type { ImbuementMaterial, ImbuementOffer } from '@core/imbuing/ImbuementShrine';
import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toMaterial(material: unknown): ImbuementMaterial | null {
  if (!isRecord(material)) return null;

  const { itemId, name, count, available } = material;
  if (!isFiniteNumber(itemId) || !isString(name)) return null;
  if (!isFiniteNumber(count) || !isFiniteNumber(available)) return null;

  return { itemId, name, count, available };
}

function toOffer(offer: unknown): ImbuementOffer | null {
  if (!isRecord(offer) || !Array.isArray(offer.materials)) return null;

  const { id, name, category, description } = offer;
  const { tier, price, protectionPrice, successPercent, goldTokenPrice } = offer;
  if (!isString(id) || !isString(name) || !isString(category) || !isString(description)) {
    return null;
  }
  if (!isFiniteNumber(tier) || !isFiniteNumber(price) || !isFiniteNumber(protectionPrice)) {
    return null;
  }
  if (!isFiniteNumber(successPercent) || !isFiniteNumber(goldTokenPrice)) return null;

  const materials = offer.materials.map(toMaterial).filter((material) => material !== null);
  // One left out would make the bill look cheaper than it is.
  if (materials.length !== offer.materials.length) return null;

  return {
    id,
    name,
    category,
    tier,
    description,
    price,
    protectionPrice,
    successPercent,
    goldTokenPrice,
    materials,
  };
}

/** `imbuement-shrine`: answers `imbuement-open`, and follows an apply or a clear by itself. */
export const imbuementShrine = defineHandler('imbuement-shrine', (message, state) => {
  const { removeCost, goldTokenItemId, goldTokensAvailable, durationMs, maxDurationMs } = message;
  const { offers } = message;
  if (!Array.isArray(offers)) return false;
  if (!isFiniteNumber(removeCost) || !isFiniteNumber(goldTokenItemId)) return false;
  if (!isFiniteNumber(goldTokensAvailable)) return false;
  if (!isFiniteNumber(durationMs) || durationMs <= 0 || !isFiniteNumber(maxDurationMs)) {
    return false;
  }

  state.imbuing = {
    ...state.imbuing,
    shrine: {
      removeCost,
      goldTokenItemId,
      goldTokensAvailable,
      durationMs,
      maxDurationMs,
      offers: offers.map(toOffer).filter((offer) => offer !== null),
    },
    // The server's inventory change comes before its answer, so this matches its counts.
    carriedThen: countCarried(state.inventory),
    answers: state.imbuing.answers + 1,
  };
});

/** `imbuement-result`: whether it took, in the game's words. */
export const imbuementResult = defineHandler('imbuement-result', (message, state) => {
  const { ok, message: text } = message;
  if (typeof ok !== 'boolean' || !isString(text)) return false;

  const number = (state.imbuing.result?.number ?? 0) + 1;
  state.imbuing = { ...state.imbuing, result: { ok, message: text, number } };
});
