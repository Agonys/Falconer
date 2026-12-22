<script lang="ts">
  import DestinationButtons from '@renderer/components/DestinationButtons.svelte';
  import { MATERIALS } from '@renderer/components/itemTooltip/materials';
  import type { LootPresetRow } from '@shared/dispatchLoot/buildLootPresetRows';
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import type { DispatchDestination } from '@shared/views/DispatchLoot';
  import LootIcon from './LootIcon.svelte';
  import { RARITY_CLASSES } from './rarityClasses';

  interface Props {
    row: LootPresetRow;
    material: SheetItem['material'];
    note?: { text: string; title: string } | null;
    isDimmed?: boolean;
    onTake: (isTaken: boolean) => void;
    onMark: (destination: DispatchDestination | null) => void;
  }

  let { row, material, note = null, isDimmed = false, onTake, onMark }: Props = $props();

  /** The box shows what the game has, so a click not sent leaves it as it was. */
  function take(event: Event & { currentTarget: HTMLInputElement }): void {
    const box = event.currentTarget;
    const isTaken = box.checked;
    box.checked = !isTaken;
    onTake(isTaken);
  }
</script>

<li
  class={['flex items-center gap-2 rounded-md border border-line p-1', isDimmed && 'opacity-50']}
>
  <LootIcon
    itemId={row.itemId}
    rarity={row.rarity}
    name={row.name}
    {material}
  />
  <label class="flex min-w-0 flex-1 items-center gap-2">
    <input
      type="checkbox"
      class="accent-focus"
      checked={row.isCoin || row.isTaken === true}
      disabled={row.isCoin || row.isTaken === null}
      title={row.isCoin ? 'Coins are always collected' : `Pick ${row.name} up while hunting`}
      onchange={take}
    />
    <span class="min-w-0">
      <span class="block truncate text-xs font-semibold capitalize">{row.name}</span>
      <span class={['block text-[11px] capitalize', RARITY_CLASSES[row.rarity].text]}>
        {row.rarity}
      </span>
      {#if material}
        <span class={['block text-[10px] capitalize', MATERIALS[material].classes]}>
          {MATERIALS[material].label}
        </span>
      {/if}
      {#if note}
        <span class="block truncate text-[10px] text-ink-muted" title={note.title}>{note.text}</span>
      {/if}
    </span>
  </label>
  {#if !row.isCoin}
    <DestinationButtons
      active={row.destination}
      whyNot={(destination) => row.blocked[destination]}
      onChoose={onMark}
    />
  {/if}
</li>
