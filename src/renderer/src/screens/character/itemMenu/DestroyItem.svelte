<script lang="ts">
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import type { ItemAction } from '@shared/views/ItemClick';
  import type { ItemMenuOffer } from './describeItemMenu';

  interface Props {
    item: SheetItem;
    wholeKind: ItemMenuOffer['wholeKind'];
    onAction: (action: ItemAction) => void;
  }

  let { item, wholeKind, onAction }: Props = $props();

  /** A double click on "Destroy…" must not go through to a button that shows under it. */
  const CONFIRM_DELAY_MS = 500;

  /** What the buttons name; the question is taken back when it changes. */
  const subject = $derived(`${item.uid} ${item.count} ${wholeKind?.count}`);
  let asked = $state<{ subject: string; at: number } | null>(null);
  const isAsking = $derived(asked?.subject === subject);

  function confirm(isWholeKind: boolean, count: number): void {
    if (!asked || !isAsking || performance.now() - asked.at < CONFIRM_DELAY_MS) return;

    asked = null;
    onAction({ type: 'destroy', isWholeKind, count });
  }

  const BUTTON_CLASSES =
    'min-h-7 w-full rounded border px-2 py-1 text-left wrap-break-word hover:border-focus';
</script>

{#if isAsking}
  <p class="font-semibold text-loss">Destroy permanently?</p>
  <button type="button" class="{BUTTON_CLASSES} border-line" onclick={() => (asked = null)}>
    Keep it
  </button>
  <button
    type="button"
    class="{BUTTON_CLASSES} border-loss/70 text-loss"
    onclick={() => confirm(false, item.count)}
  >
    {#if item.count > 1}
      Destroy this stack: {item.count.toLocaleString('en-US')} × {item.stats.name}
    {:else}
      Destroy this {item.stats.name}
    {/if}
  </button>
  {#if wholeKind}
    <button
      type="button"
      class="{BUTTON_CLASSES} border-loss/70 text-loss"
      onclick={() => confirm(true, wholeKind.count)}
    >
      Destroy all in the {wholeKind.bag}: {wholeKind.count.toLocaleString('en-US')} ×
      {item.stats.name}
    </button>
  {/if}
{:else}
  <button
    type="button"
    class="{BUTTON_CLASSES} border-transparent text-loss"
    onclick={() => (asked = { subject, at: performance.now() })}
  >
    Destroy…
  </button>
{/if}
