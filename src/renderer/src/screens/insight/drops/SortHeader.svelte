<script lang="ts">
  import ArrowDown from '@lucide/svelte/icons/arrow-down';
  import ArrowUp from '@lucide/svelte/icons/arrow-up';
  import type { DropSort, DropSortColumn } from './sortDrops';

  interface Props {
    label: string;
    column: DropSortColumn;
    sort: DropSort;
    onSort: (column: DropSortColumn) => void;
    /** A number's column: its header sits on the right. */
    isNumber?: boolean;
    class: string;
  }

  let { label, column, sort, onSort, isNumber = false, class: cellClass }: Props = $props();

  const isSorted = $derived(sort.column === column);
  const direction = $derived(sort.isAscending ? 'ascending' : 'descending');
</script>

<th
  scope="col"
  class={[cellClass, isNumber ? 'text-right' : 'text-left']}
  aria-sort={isSorted ? direction : undefined}
>
  <button
    type="button"
    class={[
      'inline-flex cursor-pointer items-center gap-0.5 uppercase hover:text-ink',
      isNumber && 'flex-row-reverse',
      isSorted && 'text-ink',
    ]}
    onclick={() => onSort(column)}
  >
    {label}
    {#if isSorted}
      {#if sort.isAscending}
        <ArrowUp size={12} aria-hidden="true" />
      {:else}
        <ArrowDown size={12} aria-hidden="true" />
      {/if}
    {/if}
  </button>
</th>
