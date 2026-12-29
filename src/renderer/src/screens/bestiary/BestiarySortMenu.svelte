<script lang="ts">
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import MenuChoices from '@renderer/screens/hunt/MenuChoices.svelte';
  import ToolbarMenu from '@renderer/screens/hunt/ToolbarMenu.svelte';
  import { bestiarySort } from '@renderer/stores/bestiarySort.svelte';
  import {
    BESTIARY_SORT_DIRECTION_LABELS,
    BESTIARY_SORT_FIRST_DIRECTIONS,
    BESTIARY_SORT_LABELS,
    type BestiarySortCategory,
    type BestiarySortDirection,
    type BestiarySortSettings,
    DEFAULT_BESTIARY_SORT,
  } from '@shared/settings/bestiarySort';

  interface Props {
    /** The player changed the order. */
    onChange: () => void;
  }

  let { onChange }: Props = $props();

  const sort = $derived(bestiarySort.current);
  const isChanged = $derived(
    sort.sortBy !== DEFAULT_BESTIARY_SORT.sortBy ||
      sort.direction !== DEFAULT_BESTIARY_SORT.direction ||
      sort.isGroupedByTier !== DEFAULT_BESTIARY_SORT.isGroupedByTier,
  );

  const CATEGORIES = (Object.keys(BESTIARY_SORT_LABELS) as BestiarySortCategory[]).map((value) => ({
    value,
    text: BESTIARY_SORT_LABELS[value],
  }));
  const DIRECTIONS = (
    Object.keys(BESTIARY_SORT_DIRECTION_LABELS) as BestiarySortDirection[]
  ).map((value) => ({ value, text: BESTIARY_SORT_DIRECTION_LABELS[value] }));

  function change(changes: Partial<BestiarySortSettings>): void {
    bestiarySort.change(changes);
    onChange();
  }
</script>

<ToolbarMenu label="Sort the monsters" isActive={isChanged}>
  {#snippet icon()}
    <path d="M7 4v16m0 0-4-4m4 4 4-4M17 20V4m0 0-4 4m4-4 4 4" stroke-linejoin="round" />
  {/snippet}
  <MenuChoices
    legend="Sort by"
    options={CATEGORIES}
    chosen={sort.sortBy}
    onChoose={(sortBy) => change({ sortBy, direction: BESTIARY_SORT_FIRST_DIRECTIONS[sortBy] })}
  />
  <MenuChoices
    legend="Direction"
    options={DIRECTIONS}
    chosen={sort.direction}
    onChoose={(direction) => change({ direction })}
  />
  <div class="flex items-center justify-between gap-2 border-t border-line pt-2">
    <span aria-hidden="true">Group by tier</span>
    <Switch
      label="Group by tier"
      isOn={sort.isGroupedByTier}
      onToggle={(isGroupedByTier) => change({ isGroupedByTier })}
    />
  </div>
</ToolbarMenu>
