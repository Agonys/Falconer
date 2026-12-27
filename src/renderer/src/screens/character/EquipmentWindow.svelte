<script lang="ts">
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import DispatchButton from './DispatchButton.svelte';
  import DepotButton from './depot/DepotButton.svelte';
  import ItemBoard from './ItemBoard.svelte';
  import ItemCell from './ItemCell.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const sheet = $derived(slotId ? ownViews.get(slotId, 'sheet') : null);
  const inventory = $derived(sheet?.inventory ?? null);
  /** Hundredths of an oz; null until said. */
  const freeCapacity = $derived(
    slotId ? (workspace.inGame[slotId]?.stats?.freeCapacity ?? null) : null,
  );

  /** Of the whole capacity, as the Insight overview shows it; null until both are said. */
  const usedPercent = $derived.by(() => {
    const capacity = slotId ? workspace.inGame[slotId]?.stats?.capacity : null;
    if (!capacity || freeCapacity === null) return null;

    return Math.min(100, Math.max(0, (1 - freeCapacity / capacity) * 100));
  });

  const isSideBySide = $derived(workspace.isEquipmentSideBySide);
  const isStatic = $derived(workspace.staticLayoutCharacterIds.includes(character.id));

  /** The equipment as the game lays it out: three columns, the middle one higher. */
  const GEAR_COLUMNS = [
    { slots: ['amulet', 'weapon', 'ring'], offset: 'pt-5' },
    { slots: ['helmet', 'armor', 'legs', 'boots'], offset: '' },
    { slots: ['backpack', 'shield', 'ammo'], offset: 'pt-5' },
  ];

  const bags = $derived(
    inventory
      ? [
          { title: 'Satchel', container: 'satchel' as const, items: inventory.satchel },
          { title: 'Backpack', container: 'backpack' as const, items: inventory.backpack },
        ]
      : [],
  );
</script>

{#if inventory}
  <ItemBoard
    {slotId}
    dispatch={sheet?.dispatch}
    containers={inventory}
    class={['flex', isSideBySide ? 'items-start gap-4.5' : 'flex-col gap-3']}
  >
    {#snippet children({ markCell, openMenu })}
      <div class="flex flex-none flex-col items-center gap-1">
        <fieldset class="flex min-w-0 items-start gap-1" aria-label="Equipment">
          {#each GEAR_COLUMNS as { slots, offset } (slots[0])}
            <div class="flex flex-col gap-1 {offset}">
              {#each slots as slot (slot)}
                <div {...markCell({ container: 'equipment', slot })}>
                  <ItemCell
                    item={inventory.equipment[slot] ?? null}
                    emptyLabel={slot}
                    onMenu={(item, point) => openMenu({ container: 'equipment', slot }, item, point)}
                  />
                </div>
              {/each}
            </div>
          {/each}
        </fieldset>
        {#if freeCapacity !== null || isStatic}
          <p class="text-xs text-ink-muted">
            Capacity
            <span class="font-mono">
              {freeCapacity === null ? '—' : `${(freeCapacity / 100).toFixed(2)} oz`}
            </span>
          </p>
        {/if}
        {#if usedPercent !== null || isStatic}
          <!-- The number above says what's left. -->
          <div class="h-1.5 w-32 overflow-hidden rounded-sm bg-surface-raised" aria-hidden="true">
            <div class="h-full bg-capacity" style:width="{usedPercent ?? 0}%"></div>
          </div>
        {/if}
      </div>

      <!-- As many 40px cells in a row as the window has room for. -->
      <div class={['flex flex-col gap-2', isSideBySide ? 'min-w-0 flex-1' : 'w-full']}>
        {#if sheet}
          <div class="flex flex-wrap gap-1">
            <DispatchButton characterId={character.id} view={sheet.dispatch} />
            {#if slotId}
              <DepotButton {slotId} isInCity={sheet.dispatch.reach === 'city'} />
            {/if}
          </div>
        {/if}
        {#each bags as { title, container, items } (title)}
          <fieldset class="flex min-w-0 flex-col gap-1" aria-label={title}>
            <h5 class="text-xs font-semibold">{title}</h5>
            <!-- Static: two rows of satchel, so the backpack stays where it is as it fills. -->
            <div
              class={[
                'grid grid-cols-[repeat(auto-fill,2.5rem)] content-start gap-1',
                isStatic && container === 'satchel' && 'h-21 overflow-y-auto',
              ]}
            >
              <!-- A slot is its place: the cells are keyed by it. -->
              {#each items as item, index (index)}
                <div {...markCell({ container, index })}>
                  <ItemCell
                    {item}
                    isStill
                    onMenu={(clicked, point) => openMenu({ container, index }, clicked, point)}
                  />
                </div>
              {/each}
            </div>
          </fieldset>
        {/each}
      </div>
    {/snippet}
  </ItemBoard>
{:else}
  <p class="text-xs text-ink-muted">The game hasn't said what's carried yet.</p>
{/if}
