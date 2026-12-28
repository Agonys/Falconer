<script lang="ts">
  import MenuChoices from '@renderer/screens/hunt/MenuChoices.svelte';
  import ToolbarMenu from '@renderer/screens/hunt/ToolbarMenu.svelte';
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

<ToolbarMenu label="Filter and sort hunts" {isActive}>
  {#snippet icon()}
    <path d="M3 5h18l-7 8v6l-4-2v-4z" stroke-linejoin="round" />
  {/snippet}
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
  <MenuChoices
    legend="Sorting"
    options={SORTS}
    chosen={filter.sortBy}
    onChoose={(sortBy) => huntFilters.change(characterId, { sortBy })}
  />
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
</ToolbarMenu>
