<script lang="ts">
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    /** Beside the title: how many, how many online. */
    summary: string;
    /** The server's reason for refusing this card's last click. */
    refusal: string | null;
    search: string;
    onAdd: (name: string) => void;
    /** The list's `<li>` rows. */
    children: Snippet;
  }

  let { title, summary, refusal, search = $bindable(), onAdd, children }: Props = $props();

  const NAME_MAX_LENGTH = 40;

  function add(event: SubmitEvent): void {
    event.preventDefault();
    const name = search.trim();
    if (!name) return;

    // The whole list again, where the new one shows; a second click has nothing to send.
    search = '';
    onAdd(name);
  }
</script>

<!-- Only as tall as its content: at the bottom of the pane it stops, and the list scrolls. -->
<section
  class="flex max-h-full min-h-0 flex-col gap-2 rounded-lg border border-line bg-surface-raised p-3 @max-[520px]:p-2"
  aria-label={title}
>
  <header class="flex items-baseline justify-between gap-2">
    <h4 class="text-sm font-bold">{title}</h4>
    <span class="text-xs text-ink-muted tabular-nums">{summary}</span>
  </header>

  <form class="flex gap-2" onsubmit={add}>
    <SearchField
      class="min-w-0 flex-1"
      inputClass="h-8 rounded-md border border-line bg-surface px-2.5 text-sm"
      placeholder="Search character"
      aria-label="Search character ({title})"
      maxlength={NAME_MAX_LENGTH}
      spellcheck="false"
      bind:value={search}
    />
    <button
      type="submit"
      class="h-8 flex-none rounded-md border border-line-strong px-3 text-xs hover:border-focus disabled:text-ink-muted disabled:hover:border-line-strong"
      disabled={!search.trim()}
    >
      Add
    </button>
  </form>

  {#if refusal}
    <p class="text-xs text-loss" role="alert">{refusal}</p>
  {/if}

  <ul class="min-h-0 overflow-auto">
    {@render children()}
  </ul>
</section>
