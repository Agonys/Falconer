<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Circle from '@lucide/svelte/icons/circle';
  import { imbuingWindows } from '@renderer/stores/imbuingWindows.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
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
  const inventory = $derived(slotId ? (ownViews.get(slotId, 'sheet')?.inventory ?? null) : null);
  const items = $derived(inventory ? listImbuableItems(inventory.equipment) : []);

  function imbue(uid: number | undefined, slot: number): void {
    if (slotId && uid !== undefined) imbuingWindows.open(character.id, slotId, { uid, slot });
  }
</script>

{#if !inventory}
  <p class="text-xs text-ink-muted">The game hasn't said what's worn yet.</p>
{:else}
  <button
    type="button"
    class="min-h-7 self-start rounded border border-line-strong px-3 text-xs hover:border-focus"
    onclick={() => slotId && imbuingWindows.open(character.id, slotId)}
  >
    Imbue
  </button>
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
              <li class="flex-none">
                <button
                  type="button"
                  class="grid size-10 place-items-center rounded-sm border border-dashed border-line-strong text-ink-muted hover:border-focus"
                  title="Empty slot: imbue it"
                  aria-label="Imbue {item.stats.name}, slot {index + 1}"
                  onclick={() => imbue(item.uid, index)}
                >
                  <Circle size={14} aria-hidden="true" />
                </button>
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
