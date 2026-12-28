<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';

  interface Props {
    slotId: string;
    /** Cyclopedia ids of the creatures the slot never fires at. */
    ignored: string[];
    isReadOnly: boolean;
    onChange: (ignored: string[]) => void;
  }

  let { slotId, ignored, isReadOnly, onChange }: Props = $props();

  /** The game's own limit. */
  const MAX_IGNORED = 128;
  const SHOWN_RESULTS = 50;

  let isAdding = $state(false);
  let search = $state('');

  const creatures = $derived(
    Object.entries(cyclopedia.all?.monsters ?? {})
      .map(([id, { name }]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  );
  const results = $derived.by(() => {
    const wanted = search.trim().toLowerCase();

    return creatures
      .filter(({ id, name }) => !ignored.includes(id) && name.toLowerCase().includes(wanted))
      .slice(0, SHOWN_RESULTS);
  });

  function nameOf(id: string): string {
    return cyclopedia.all?.monsters[id]?.name ?? id;
  }

  /** Escape closes the search first, and only then the window. */
  function closeByKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !isAdding) return;

    event.stopPropagation();
    isAdding = false;
  }

  /** The creatures' names come with the Cyclopedia: at most one request, on this click. */
  function startAdding(): void {
    cyclopedia.request(slotId);
    isAdding = !isAdding;
    search = '';
  }
</script>

<!-- biome-ignore lint/a11y/noStaticElementInteractions: Escape from the fields and buttons inside. -->
<div role="presentation" class="flex flex-col gap-1.5" onkeydown={closeByKey}>
  <div>
    <p class="font-semibold">Ignore monsters</p>
    <p class="text-[10px] text-ink-muted">Never fires at them</p>
  </div>
  <div class="flex flex-wrap items-center gap-1.5">
    {#each ignored as id (id)}
      <span class="flex h-6 items-center gap-1 rounded-md border border-line-strong pr-1 pl-2">
        {nameOf(id)}
        <button
          type="button"
          class="text-ink-muted enabled:hover:text-loss disabled:opacity-40"
          aria-label="Stop ignoring {nameOf(id)}"
          disabled={isReadOnly}
          onclick={() => onChange(ignored.filter((other) => other !== id))}
        >
          <X size={12} aria-hidden="true" />
        </button>
      </span>
    {:else}
      <span class="text-ink-muted">None</span>
    {/each}
    <button
      type="button"
      class="text-focus disabled:opacity-40"
      aria-expanded={isAdding}
      disabled={isReadOnly || ignored.length >= MAX_IGNORED}
      onclick={startAdding}
    >
      + Add
    </button>
  </div>
  {#if isAdding && !isReadOnly}
    {#if creatures.length === 0}
      <p class="text-ink-muted">Loading creatures…</p>
    {:else}
      <SearchField
        inputClass="h-7 rounded-md border border-line-strong bg-surface-sunken px-2"
        placeholder="Type a creature's name…"
        aria-label="Ignore a monster"
        bind:value={search}
      />
      <ul class="flex max-h-32 flex-col overflow-y-auto" aria-label="Creatures">
        {#each results as creature (creature.id)}
          <li>
            <button
              type="button"
              class="w-full rounded-md px-2 py-0.5 text-left hover:bg-surface-raised"
              onclick={() => {
                onChange([...ignored, creature.id]);
                search = '';
              }}
            >
              {creature.name}
            </button>
          </li>
        {:else}
          <li class="text-ink-muted">No creature matches.</li>
        {/each}
      </ul>
    {/if}
  {/if}
</div>
