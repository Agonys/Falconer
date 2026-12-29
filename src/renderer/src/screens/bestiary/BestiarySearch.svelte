<script lang="ts">
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import BestiarySortMenu from './BestiarySortMenu.svelte';

  interface Props {
    characterId: string;
    /** The player changed the order. */
    onSortChange: () => void;
  }

  let { characterId, onSortChange }: Props = $props();

  const page = $derived(bestiaryPages.get(characterId));
</script>

<div class="flex min-w-52 flex-1 gap-2">
  <SearchField
    class="min-w-0 flex-1"
    inputClass="h-10 rounded-lg border border-line bg-surface-raised px-3 text-sm"
    placeholder="Search monsters"
    aria-label="Search monsters"
    spellcheck="false"
    bind:value={() => page.query, (query) => bestiaryPages.change(characterId, { query })}
  />
  <BestiarySortMenu onChange={onSortChange} />
</div>
