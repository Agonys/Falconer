<script lang="ts">
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import MenuChoices from '@renderer/screens/hunt/MenuChoices.svelte';
  import ToolbarMenu from '@renderer/screens/hunt/ToolbarMenu.svelte';
  import { routeSort } from '@renderer/stores/routeSort.svelte';
  import {
    ROUTE_SORT_DIRECTION_LABELS,
    ROUTE_SORT_LABELS,
    type RouteSortCategory,
    type RouteSortDirection,
  } from '@shared/settings/routeSort';

  const sort = $derived(routeSort.current);
  const isChanged = $derived(sort.sortBy !== 'default' || !sort.isRouteOnTop);

  const CATEGORIES = (Object.keys(ROUTE_SORT_LABELS) as RouteSortCategory[]).map((value) => ({
    value,
    text: ROUTE_SORT_LABELS[value],
  }));
  const DIRECTIONS = (Object.keys(ROUTE_SORT_DIRECTION_LABELS) as RouteSortDirection[]).map(
    (value) => ({ value, text: ROUTE_SORT_DIRECTION_LABELS[value] }),
  );
</script>

<ToolbarMenu label="Sort the table" isActive={isChanged}>
  {#snippet icon()}
    <path d="M7 4v16m0 0-4-4m4 4 4-4M17 20V4m0 0-4 4m4-4 4 4" stroke-linejoin="round" />
  {/snippet}
  <MenuChoices
    legend="Sort by"
    options={CATEGORIES}
    chosen={sort.sortBy}
    onChoose={(sortBy) => routeSort.change({ sortBy })}
  />
  <MenuChoices
    legend="Direction"
    options={DIRECTIONS}
    chosen={sort.direction}
    isDisabled={sort.sortBy === 'default'}
    onChoose={(direction) => routeSort.change({ direction })}
  />
  <div class="flex items-center justify-between gap-2 border-t border-line pt-2">
    <span aria-hidden="true">Selected route on top</span>
    <Switch
      label="Selected route on top"
      isOn={sort.isRouteOnTop}
      onToggle={(isRouteOnTop) => routeSort.change({ isRouteOnTop })}
    />
  </div>
</ToolbarMenu>
