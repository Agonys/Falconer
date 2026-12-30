<script lang="ts">
  import ImbuingSummary, { type ImbuingSummaryFacts } from './ImbuingSummary.svelte';

  interface Props {
    title: string;
    /** What is about to happen, in words; or `summary`, in pictures. */
    text?: string;
    summary?: ImbuingSummaryFacts;
    confirmLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
  }

  let { title, text, summary, confirmLabel, onConfirm, onCancel }: Props = $props();

  let cancel = $state<HTMLButtonElement>();

  // Not the confirming button: a held or doubled Enter mustn't spend anything.
  $effect(() => cancel?.focus());
</script>

<div class="absolute inset-0 z-10 flex items-center justify-center bg-black/60 p-3">
  <div
    class="flex max-h-full w-72 max-w-full flex-col overflow-y-auto gap-2 rounded-lg border border-line-strong bg-surface-raised p-3"
    role="alertdialog"
    aria-label={title}
  >
    <h5 class="text-sm font-semibold">{title}</h5>
    {#if summary}
      <ImbuingSummary {...summary} />
      <hr class="border-line-strong" />
    {:else}
      <p>{text}</p>
    {/if}
    <div class="flex gap-1">
      <button
        bind:this={cancel}
        type="button"
        class="min-h-8 flex-1 rounded border border-line-strong hover:border-focus"
        onclick={onCancel}
      >
        Cancel
      </button>
      <button
        type="button"
        class="min-h-8 flex-1 rounded border border-gain font-semibold text-gain"
        onclick={onConfirm}
      >
        {confirmLabel}
      </button>
    </div>
  </div>
</div>
