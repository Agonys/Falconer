<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import ItemTooltip from '@renderer/components/itemTooltip/ItemTooltip.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { itemNames } from '@renderer/library/itemNames.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import type { LootRarity } from '@shared/views/HuntSummary';
  import { RARITY_CLASSES } from './rarityClasses';

  interface Props {
    itemId: number;
    rarity: LootRarity;
    /** When the message that listed it said its name. */
    name?: string;
    /** The most one drop gives. */
    max?: number | null;
    material?: SheetItem['material'];
  }

  let { itemId, rarity, name, max = null, material }: Props = $props();

  const item = $derived(cyclopedia.all?.items[itemId]);
  const shownName = $derived(name ?? item?.name ?? itemNames.get(itemId) ?? `item ${itemId}`);
</script>

<ItemTooltip
  item={{
    itemId,
    kindId: itemId,
    name: shownName,
    stats: item ?? null,
    npcValue: cyclopedia.values.npc[itemId],
    auctionValue: cyclopedia.values.auction[itemId],
    requirement: cyclopedia.requirements[itemId],
    material,
    max,
  }}
  class="flex cursor-default rounded-md border bg-surface-sunken p-0.5 hover:bg-surface {RARITY_CLASSES[
    rarity
  ].border}"
>
  <GameIcon src={itemIconUrl(itemId)} fallback={Package} />
</ItemTooltip>
