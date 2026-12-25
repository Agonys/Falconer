<script lang="ts">
  import type { ActionSetClick, ActionSets } from '@shared/views/ActionBar';

  interface Props {
    sets: ActionSets;
    /** The bar holds something to clear. */
    hasActions: boolean;
    /** The game keeps the bar itself, or an order isn't saved. */
    isDisabled: boolean;
    onClick: (click: ActionSetClick) => void;
  }

  let { sets, hasActions, isDisabled, onClick }: Props = $props();

  /** The game's own limits. */
  const MAX_SETS = 20;
  const MAX_NAME_LENGTH = 24;
  const BUTTON =
    'min-h-7 rounded-md border border-line-strong px-2 enabled:hover:border-focus disabled:opacity-40';

  type Asked = 'save' | 'delete' | 'clear';

  /** What is being asked about, and for which set: another set worn drops the question. */
  let asked = $state.raw<{ kind: Asked; set: string } | null>(null);
  let typed = $state('');

  const worn = $derived(sets.names[sets.active] ?? '');
  const question = $derived(asked && asked.set === worn && !isDisabled ? asked.kind : null);
  const newName = $derived(typed.trim());
  const isTaken = $derived(
    sets.names.some((name) => name.toLowerCase() === newName.toLowerCase()),
  );

  function ask(kind: Asked): void {
    asked = { kind, set: worn };
    typed = '';
  }

  /** Escape takes back the question first, and only then closes the window. */
  function cancelByKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !question) return;

    event.stopPropagation();
    asked = null;
  }

  function confirm(): void {
    if (question === 'save') {
      if (!newName || isTaken) return;

      onClick({ kind: 'save', name: newName });
    }
    if (question === 'delete') onClick({ kind: 'delete', index: sets.active, name: worn });
    if (question === 'clear') onClick({ kind: 'clear', name: worn });
    asked = null;
  }
</script>

<!-- biome-ignore lint/a11y/noStaticElementInteractions: Escape from the fields and buttons inside. -->
<div role="presentation" class="flex shrink-0 flex-col gap-1.5" onkeydown={cancelByKey}>
  <div class="flex flex-wrap items-center gap-1.5">
    <select
      class="h-7 min-w-0 max-w-48 rounded-md border border-line-strong bg-surface-raised px-1.5 disabled:opacity-60"
      aria-label="Action set"
      title="A set brings its own combat settings along"
      disabled={isDisabled}
      value={sets.active}
      onchange={(event) => {
        const index = Number(event.currentTarget.value);
        // Shows the worn set until the game says it changed.
        event.currentTarget.value = String(sets.active);
        onClick({ kind: 'switch', index, name: sets.names[index] ?? '' });
      }}
    >
      {#each sets.names as name, index (index)}
        <option value={index}>{name}</option>
      {/each}
    </select>
    <button
      type="button"
      class={BUTTON}
      disabled={isDisabled || sets.names.length >= MAX_SETS}
      title={sets.names.length >= MAX_SETS ? `Limit: ${MAX_SETS} sets` : undefined}
      onclick={() => ask('save')}
    >
      Save as new…
    </button>
    <button
      type="button"
      class={BUTTON}
      disabled={isDisabled || sets.active === 0}
      title={sets.active === 0 ? "The first set can't be deleted" : undefined}
      onclick={() => ask('delete')}
    >
      Delete…
    </button>
    <button
      type="button"
      class={BUTTON}
      disabled={isDisabled || !hasActions}
      onclick={() => ask('clear')}
    >
      Clear bar…
    </button>
  </div>

  {#if question}
    <form
      class="flex flex-wrap items-center gap-1.5 rounded-md border border-line-strong p-2"
      onsubmit={(event) => {
        event.preventDefault();
        confirm();
      }}
    >
      {#if question === 'save'}
        <input
          type="text"
          class="h-7 min-w-0 flex-1 rounded-md border border-line-strong bg-surface-sunken px-2"
          maxlength={MAX_NAME_LENGTH}
          spellcheck="false"
          placeholder="e.g. Boss fights"
          aria-label="Name of the new set"
          bind:value={typed}
        />
        {#if isTaken && newName}<span class="text-loss">A set has that name.</span>{/if}
      {:else if question === 'delete'}
        <p class="mr-auto">Delete “{worn}”? It is gone for good, and the bar goes back to Default.</p>
      {:else}
        <p class="mr-auto">Empty every slot of “{worn}”? Your other sets stay as they are.</p>
      {/if}
      <button type="button" class={BUTTON} onclick={() => (asked = null)}>Cancel</button>
      <button
        type="submit"
        class={[BUTTON, question !== 'save' && 'border-loss/70 text-loss']}
        disabled={question === 'save' && (!newName || isTaken)}
      >
        {question === 'save' ? 'Save' : question === 'delete' ? 'Delete' : 'Clear'}
      </button>
    </form>
  {/if}
</div>
