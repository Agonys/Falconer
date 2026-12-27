import type { ImbuementOffer, ImbuementShrine } from '@shared/views/Imbuing';

export interface ImbuingBillChoices {
  durationMultiplier: number;
  useGoldTokens: boolean;
  protect: boolean;
}

export interface ImbuingCost {
  /** `store`: the gold token. */
  itemId: number;
  name: string;
  need: number;
  have: number;
}

export interface ImbuingBill {
  durationMultiplier: number;
  hours: number;
  /** The materials, or the gold tokens. */
  costs: ImbuingCost[];
  protectionPrice: number;
  price: number;
  successPercent: number;
  /** Why it can't be done; null: it can. */
  blocked: string | null;
}

const HOUR_MS = 3_600_000;
const MULTIPLIERS = [1, 2, 3];

export function toHours(durationMs: number): number {
  return Math.round(durationMs / HOUR_MS);
}

/** How many base hunting times still fit in a slot that has `timeLeftMs`. */
export function listMultipliers(shrine: ImbuementShrine, timeLeftMs: number): number[] {
  return MULTIPLIERS.filter(
    (times) => timeLeftMs + shrine.durationMs * times <= shrine.maxDurationMs,
  );
}

/** The bill as the game works it out: all of it grows with the hunting time. */
export function buildImbuingBill(
  shrine: ImbuementShrine,
  offer: ImbuementOffer,
  choices: ImbuingBillChoices,
  timeLeftMs: number,
  gold: number | null,
  owned: (itemId: number, available: number) => number,
): ImbuingBill {
  const fitting = listMultipliers(shrine, timeLeftMs);
  const times = fitting.findLast((each) => each <= choices.durationMultiplier) ?? fitting[0] ?? 1;
  const { goldTokenItemId, goldTokensAvailable } = shrine;
  const costs = choices.useGoldTokens
    ? [
        {
          itemId: goldTokenItemId,
          name: 'gold token',
          need: offer.goldTokenPrice * times,
          have: owned(goldTokenItemId, goldTokensAvailable),
        },
      ]
    : offer.materials.map(({ itemId, name, count, available }) => ({
        itemId,
        name,
        need: count * times,
        have: owned(itemId, available),
      }));
  const protectionPrice = offer.protectionPrice * times;
  const price = offer.price * times + (choices.protect ? protectionPrice : 0);
  const isShort = costs.some(({ have, need }) => have < need);
  const shortOf = choices.useGoldTokens ? 'gold tokens' : 'materials';
  const tooPoor = gold !== null && gold < price ? 'Not enough gold.' : null;

  return {
    durationMultiplier: times,
    hours: toHours(shrine.durationMs * times),
    costs,
    protectionPrice,
    price,
    successPercent: choices.protect ? 100 : offer.successPercent,
    blocked: isShort ? `Short of ${shortOf}.` : tooPoor,
  };
}
