<script lang="ts">
  import { type HuntSort, huntFilters } from '@renderer/stores/huntFilters.svelte';

  interface Props {
    characterId: string;
  }

  let { characterId }: Props = $props();

  const menuId = $props.id();
  const filter = $derived(huntFilters.get(characterId));
  const isActive = $derived(filter.isRecordedOnly || filter.sortBy !== 'game');

  const RECORDS = [
    { value: 'solo', text: 'Solo' },
    { value: 'party', text: 'Party' },
  ] as const;

  const SORTS: { value: HuntSort; text: string }[] = [
    { value: 'game', text: 'Game’s order' },
    { value: 'experience', text: 'Best XP per hour' },
    { value: 'profit', text: 'Best profit per hour' },
  ];
</script>

<button
  type="button"
  class={[
    'relative grid size-10 shrink-0 place-items-center rounded-lg border bg-surface-raised hover:border-focus',
    isActive ? 'border-focus text-ink' : 'border-line text-ink-muted',
  ]}
  style:anchor-name="--{menuId}"
  popovertarget={menuId}
  aria-label={isActive ? 'Filter and sort hunts (active)' : 'Filter and sort hunts'}
  title={isActive ? 'Filter and sort hunts (active)' : 'Filter and sort hunts'}
>
  <svg viewBox="0 0 24 24" class="size-[18px] fill-none stroke-current stroke-2" aria-hidden="true">
    <path d="M3 5h18l-7 8v6l-4-2v-4z" stroke-linejoin="round" />
  </svg>
  {#if isActive}
    <span class="absolute top-1 right-1 size-2 rounded-full bg-focus"></span>
  {/if}
</button>

<!-- A native popover: a click outside and Escape close it. -->
<div
  id={menuId}
  popover="auto"
  class="fixed top-[anchor(bottom)] right-[anchor(right)] bottom-auto left-auto m-0 mt-1 w-56 flex-col gap-3 rounded-lg border border-line-strong bg-surface p-3 text-xs text-ink open:flex"
  style:position-anchor="--{menuId}"
>
  <fieldset class="flex flex-col gap-2">
    <legend class="mb-2 font-bold text-ink-muted uppercase">Filtering</legend>
    <label class="flex items-center gap-2">
      <input
        type="checkbox"
        class="accent-focus"
        checked={filter.isRecordedOnly}
        onchange={(event) =>
          huntFilters.change(characterId, { isRecordedOnly: event.currentTarget.checked })}
      />
      Only with my XP/h record
    </label>
  </fieldset>
  <fieldset class="flex flex-col gap-2">
    <legend class="mb-2 font-bold text-ink-muted uppercase">Sorting</legend>
    {#each SORTS as { value, text } (value)}
      <label class="flex items-center gap-2">
        <input
          type="radio"
          name="{menuId}-sort"
          class="accent-focus"
          checked={filter.sortBy === value}
          onchange={() => huntFilters.change(characterId, { sortBy: value })}
        />
        {text}
      </label>
    {/each}
  </fieldset>
  <fieldset class="flex gap-4 border-t border-line pt-2">
    <legend class="sr-only">Records used</legend>
    <span class="text-ink-muted" aria-hidden="true">Records used</span>
    {#each RECORDS as { value, text } (value)}
      <label class="flex items-center gap-1">
        <input
          type="radio"
          name="{menuId}-records"
          class="accent-focus"
          checked={filter.records === value}
          onchange={() => huntFilters.change(characterId, { records: value })}
        />
        {text}
      </label>
    {/each}
  </fieldset>
</div>
