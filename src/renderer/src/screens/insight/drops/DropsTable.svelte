<script lang="ts">
  import { RARITY_CLASSES } from '@renderer/screens/hunt/loot/rarityClasses';
  import type { DropHistory } from '@shared/views/DropHistory';
  import CharacterBadges from './CharacterBadges.svelte';
  import DropItemIcon from './DropItemIcon.svelte';
  import { categoryOf } from './dropCategory';
  import type { DropRow } from './dropModel';
  import SortHeader from './SortHeader.svelte';
  import type { DropSort, DropSortColumn } from './sortDrops';

  interface Props {
    history: DropHistory;
    /** In the order to show. */
    rows: DropRow[];
    names: readonly string[];
    sort: DropSort;
    onSort: (column: DropSortColumn) => void;
  }

  let { history, rows, names, sort, onSort }: Props = $props();

  const number = (value: number | null): string =>
    value === null ? '—' : value.toLocaleString('en-US');
  const HEAD = 'sticky top-0 border-b border-line bg-surface px-3 py-1 font-semibold';
  const NARROW = '@max-[700px]:hidden';
</script>

<div class="min-h-0 overflow-auto">
  <table class="w-full border-separate border-spacing-0 text-xs">
    <thead class="text-[11px] tracking-[0.06em] text-ink-muted uppercase">
      <tr>
        <SortHeader label="Item" column="name" class={HEAD} {sort} {onSort} />
        <th scope="col" class="{HEAD} {NARROW} w-[18%] text-left">Category</th>
        <SortHeader
          label="Qty"
          column="count"
          class="{HEAD} w-[10%] @max-[700px]:w-[15%]"
          isNumber
          {sort}
          {onSort}
        />
        <SortHeader
          label="Each"
          column="price"
          class="{HEAD} {NARROW} w-[11%]"
          isNumber
          {sort}
          {onSort}
        />
        <SortHeader
          label="Total"
          column="value"
          class="{HEAD} w-[13%] @max-[700px]:w-[20%]"
          isNumber
          {sort}
          {onSort}
        />
        <th scope="col" class="{HEAD} w-[12%] text-left @max-[700px]:w-[18%]">Who</th>
      </tr>
    </thead>
    <tbody class="tabular-nums">
      {#each rows as { itemId, name, rarity, count, price, value, owners } (itemId)}
        <tr class="even:bg-surface-raised">
          <td class="max-w-0 px-2 py-1">
            <span class="flex items-center gap-2">
              <DropItemIcon
                {itemId}
                {name}
                {rarity}
                facts={history.items[itemId]}
                materials={history}
              />
              <span class="min-w-0">
                <span class="block truncate font-semibold capitalize">{name}</span>
                {#if rarity}
                  <span class={['block text-[11px] capitalize', RARITY_CLASSES[rarity].text]}>
                    {rarity}
                  </span>
                {/if}
              </span>
            </span>
          </td>
          <td class="{NARROW} px-3 whitespace-nowrap text-ink-muted">
            {categoryOf(itemId, history)}
          </td>
          <td class="px-3 text-right">{number(count)}</td>
          <td class="{NARROW} px-3 text-right text-ink-muted">{number(price)}</td>
          <td class="px-3 text-right text-gold">{number(value)}</td>
          <td class="px-3"><CharacterBadges {owners} {names} /></td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
