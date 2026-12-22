<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import LootIcon from '@renderer/screens/hunt/loot/LootIcon.svelte';
  import { findMaterial } from '@shared/views/findMaterial';
  import type { LootSetup } from '@shared/views/LootSetup';
  import type { DroppedItem } from './indexDrops';

  interface Props {
    items: DroppedItem[];
    /** What the game calls a material, for the tooltip; null until it said. */
    materials: Pick<LootSetup, 'imbuementMaterialIds' | 'creatureProductIds'> | null;
    onChoose: (huntId: string) => void;
  }

  let { items, materials, onChoose }: Props = $props();

  const MAX_ITEMS = 40;
</script>

<ul class="flex flex-col gap-1" aria-label="Items found">
  {#each items.slice(0, MAX_ITEMS) as item (item.itemId)}
    <li class="flex items-center gap-2 rounded-md border border-line p-1">
      <LootIcon
        itemId={item.itemId}
        rarity={item.rarity}
        name={item.name}
        material={materials ? findMaterial(item.itemId, materials) : undefined}
      />
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="text-xs font-semibold capitalize">{item.name}</span>
        <div class="flex flex-wrap gap-1">
          {#each item.hunts as { id, name, face } (id)}
            <button
              type="button"
              class="flex items-center gap-1 rounded border border-line-strong py-0.5 pr-1.5 pl-0.5 text-[11px] hover:border-focus"
              onclick={() => onChoose(id)}
            >
              <span class="flex size-6 flex-none items-center justify-center">
                <GameIcon
                  src={face ? outfitIconUrl(face.outfitId, face.outfitColors ?? undefined) : null}
                  fallback={Skull}
                  size={24}
                />
              </span>
              {name}
            </button>
          {/each}
        </div>
      </div>
    </li>
  {:else}
    <li class="text-xs text-ink-muted">No hunt drops an item with that name.</li>
  {/each}
</ul>
{#if items.length > MAX_ITEMS}
  <p class="text-xs text-ink-muted">{items.length - MAX_ITEMS} more: type more of the name.</p>
{/if}
