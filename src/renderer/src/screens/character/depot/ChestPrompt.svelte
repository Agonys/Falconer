<script lang="ts">
  import AmountInput from '@renderer/components/amountInput/AmountInput.svelte';
  import PaneWindow from '@renderer/screens/character/itemDrag/PaneWindow.svelte';

  interface Props {
    title: string;
    hint: string;
    confirmLabel: string;
    /** An amount of gold is typed in; without it the button only confirms. */
    hasAmount?: boolean;
    isDisabled?: boolean;
    onConfirm: (amount: number) => void;
    onClose: () => void;
  }

  let {
    title,
    hint,
    confirmLabel,
    hasAmount = false,
    isDisabled = false,
    onConfirm,
    onClose,
  }: Props = $props();

  let text = $state('');
  const amount = $derived(Number.parseInt(text.replace(/\D/g, ''), 10));
  const canConfirm = $derived(
    !isDisabled && (!hasAmount || (Number.isSafeInteger(amount) && amount >= 1)),
  );

  function confirm(): void {
    if (canConfirm) onConfirm(hasAmount ? amount : 0);
  }

  function pressKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      onClose();
      return;
    }
    // Enter confirms a typed amount only: nothing is spent by a key.
    if (event.key !== 'Enter' || !hasAmount || event.target instanceof HTMLButtonElement) return;

    event.preventDefault();
    confirm();
  }

  const BUTTON_CLASSES = 'min-h-8 min-w-16 rounded-md border px-3 text-xs';
</script>

<PaneWindow label={title} {onClose} onKeydown={pressKey}>
  <h4 class="text-sm font-semibold">{title}</h4>
  <p>{hint}</p>
  {#if hasAmount}
    <AmountInput
      data-autofocus
      maxDigits={15}
      class="min-h-8 rounded-md border border-line bg-surface-sunken px-2"
      placeholder="Gold amount…"
      aria-label="Gold amount"
      bind:value={text}
    />
  {/if}
  <div class="flex justify-end gap-2 border-t border-line pt-3">
    <button
      type="button"
      class="{BUTTON_CLASSES} border-gold/70 text-gold enabled:hover:border-focus disabled:opacity-40"
      disabled={!canConfirm}
      onclick={confirm}
    >
      {confirmLabel}
    </button>
    <button
      type="button"
      data-autofocus={hasAmount ? undefined : true}
      class="{BUTTON_CLASSES} border-line-strong bg-surface-raised hover:border-focus"
      onclick={onClose}
    >
      Cancel
    </button>
  </div>
</PaneWindow>
