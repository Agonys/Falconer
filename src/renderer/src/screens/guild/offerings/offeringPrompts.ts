import { formatCount } from '@renderer/screens/guild/formatCount';
import type { GuildPrompt } from '@renderer/screens/guild/guildPrompt';
import type { GuildAltarItemView, GuildAltarView, GuildOfferingsView } from '@shared/views/Guild';

const AMOUNT_MAX_LENGTH = 9;
/** How long a perk burns once lit: the game's own, in no message. */
export const PERK_HOURS = 72;

export function askDepositItem(item: { itemId: number; name: string; owned: number }): GuildPrompt {
  const { itemId, name, owned } = item;

  return {
    title: `Deposit ${name}`,
    hint: `How many to put in the guild bank. You hold ${formatCount(owned)}. They are the guild’s from here on.`,
    confirmLabel: 'Deposit',
    field: {
      label: 'Amount',
      isAmount: true,
      initial: String(owned),
      max: owned,
      maxLength: AMOUNT_MAX_LENGTH,
    },
    toAction: (amount) => ({ type: 'deposit-item', itemId, amount: Number(amount) }),
  };
}

export function askUnlockAltar(slot: number, gold: number): GuildPrompt {
  return {
    title: `Unlock altar ${slot + 1}`,
    hint: `${formatCount(gold)} gold leave the guild bank for good and the guild gains one more altar.`,
    confirmLabel: `Unlock for ${formatCount(gold)} gold`,
    toAction: () => ({ type: 'unlock-altar', gold }),
  };
}

export function askRerollPerk({ slot, perk, rerollPrice: gold }: GuildAltarView): GuildPrompt {
  return {
    title: `Reroll ${perk.name}`,
    hint: `${formatCount(gold)} gold from the guild bank for a new draw. The gold does not come back, and the new perk may not please you either.`,
    confirmLabel: `Reroll for ${formatCount(gold)} gold`,
    toAction: () => ({ type: 'reroll-perk', slot, gold }),
  };
}

export function askRerollItem(
  slot: number,
  index: number,
  { itemId, name, rerollPrice: gold }: GuildAltarItemView,
): GuildPrompt {
  return {
    title: `Reroll ${name}`,
    hint: `${formatCount(gold)} gold from the guild bank for another product in this place. The gold does not come back, and the new draw may not please you either.`,
    confirmLabel: `Reroll for ${formatCount(gold)} gold`,
    toAction: () => ({ type: 'reroll-item', slot, index, itemId, gold }),
  };
}

export function askActivate(
  altar: GuildAltarView,
  { activationPrice: gold }: GuildOfferingsView,
): GuildPrompt {
  const { slot, perk, items } = altar;
  const products = items
    .filter(({ missing }) => missing > 0)
    .map(({ missing, name }) => `${formatCount(missing)} ${name}`)
    .join(', ');

  return {
    title: `Activate ${perk.name}`,
    hint: `Takes ${products} and ${formatCount(gold)} gold from the guild bank. ${perk.name} (${perk.effect}) burns for the whole guild for ${PERK_HOURS} hours.`,
    confirmLabel: `Activate for ${formatCount(gold)} gold`,
    toAction: () => ({
      type: 'activate-altar',
      slot,
      perkId: perk.id,
      itemIds: items.map(({ itemId }) => itemId),
      gold,
    }),
  };
}
