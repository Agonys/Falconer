<script lang="ts">
  interface Props {
    title: string;
    text: string;
    confirmLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
  }

  let { title, text, confirmLabel, onConfirm, onCancel }: Props = $props();

  let cancel = $state<HTMLButtonElement>();

  // Not the confirming button: a held or doubled Enter mustn't spend anything.
  $effect(() => cancel?.focus());
</script>

<div class="absolute inset-0 z-10 flex items-center justify-center bg-black/60 p-3">
  <div
    class="flex w-72 max-w-full flex-col gap-2 rounded-lg border border-line-strong bg-surface-raised p-3"
    role="alertdialog"
    aria-label={title}
  >
    <h5 class="text-sm font-semibold">{title}</h5>
    <p>{text}</p>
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
