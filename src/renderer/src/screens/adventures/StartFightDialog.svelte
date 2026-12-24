<script lang="ts">
  import PaneWindow from '@renderer/screens/character/itemDrag/PaneWindow.svelte';

  interface Props {
    warnings: string[];
    onConfirm: () => void;
    onClose: () => void;
  }

  let { warnings, onConfirm, onClose }: Props = $props();

  /** A double click on Start must not go through to the one that confirms. */
  const CONFIRM_DELAY_MS = 500;

  const openedAt = performance.now();

  function confirm(): void {
    if (performance.now() - openedAt >= CONFIRM_DELAY_MS) onConfirm();
  }

  function pressKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') onClose();
  }
</script>

<PaneWindow label="Start the fight?" {onClose} onKeydown={pressKey}>
  <h4 class="text-sm font-semibold">Start the fight?</h4>
  <p class="text-ink-muted">
    Entering spends today's boss for everyone in the room, and there is no walking back out: it ends
    when he falls, when you do, or when the clock does.
  </p>
  {#each warnings as warning, index (index)}
    <p class="text-loss">{warning}</p>
  {/each}
  <div class="flex justify-end gap-2 border-t border-line pt-3">
    <button
      type="button"
      class="min-h-8 rounded-md border border-focus px-3 text-xs font-semibold hover:bg-focus/15"
      onclick={confirm}
    >
      {warnings.length > 0 ? 'Start anyway' : 'Start'}
    </button>
    <button
      type="button"
      data-autofocus
      class="min-h-8 rounded-md border border-line-strong px-3 text-xs hover:border-focus"
      onclick={onClose}
    >
      Cancel
    </button>
  </div>
</PaneWindow>
