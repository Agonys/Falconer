<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import ItemTooltip from '@renderer/components/itemTooltip/ItemTooltip.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { RARITY_CLASSES } from '@renderer/screens/hunt/loot/rarityClasses';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import type { DroppedItemFacts } from '@shared/views/DropHistory';
  import { findMaterial } from '@shared/views/findMaterial';
  import type { LootRarity } from '@shared/views/HuntSummary';

  interface Props {
    itemId: number;
    name: string;
    rarity: LootRarity | null;
    facts: DroppedItemFacts | undefined;
    materials: { imbuementMaterialIds: number[]; creatureProductIds: number[] };
  }

  let { itemId, name, rarity, facts, materials }: Props = $props();
</script>

<ItemTooltip
  {itemId}
  {name}
  stats={cyclopedia.all?.items[itemId] ?? facts?.stats ?? null}
  npcValue={facts?.npcValue ?? undefined}
  auctionValue={cyclopedia.values.auction[itemId]}
  rarity={rarity ?? undefined}
  material={findMaterial(itemId, materials)}
  class="flex flex-none cursor-default rounded-md border bg-surface-sunken p-0.5 hover:bg-surface {rarity
    ? RARITY_CLASSES[rarity].border
    : 'border-line'}"
>
  <GameIcon src={itemIconUrl(itemId)} fallback={Package} />
</ItemTooltip>
