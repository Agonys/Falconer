<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Circle from '@lucide/svelte/icons/circle';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import ImbuementBadge from './ImbuementBadge.svelte';
  import ItemCell from './ItemCell.svelte';
  import { listImbuableItems } from './listImbuableItems';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const inventory = $derived(slotId ? (characterSheets.get(slotId)?.inventory ?? null) : null);
  const items = $derived(inventory ? listImbuableItems(inventory.equipment) : []);
</script>

{#if !inventory}
  <p class="text-xs text-ink-muted">The game hasn't said what's worn yet.</p>
{:else}
  <ul class="flex flex-col gap-1">
    {#each items as { gearSlot, item, imbuements } (gearSlot)}
      <li class="flex items-start gap-1" aria-label={item.stats.name}>
        <ItemCell {item} />
        <span class="flex h-10 flex-none items-center text-ink-muted">
          <ChevronRight size={12} aria-hidden="true" />
        </span>
        <ul class="flex min-w-0 flex-1 flex-wrap gap-1">
          <!-- A slot is its place: the badges are keyed by it. -->
          {#each imbuements as imbuement, index (index)}
            {#if imbuement}
              <ImbuementBadge {imbuement} />
            {:else}
              <li
                class="grid size-10 flex-none place-items-center rounded-sm border border-dashed border-line-strong text-ink-muted"
                title="Empty slot"
                aria-label="Empty slot"
              >
                <Circle size={14} aria-hidden="true" />
              </li>
            {/if}
          {/each}
        </ul>
      </li>
    {:else}
      <li class="text-xs text-ink-muted">Nothing worn has an imbuement slot.</li>
    {/each}
  </ul>
{/if}
