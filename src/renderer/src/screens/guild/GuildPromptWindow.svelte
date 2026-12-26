<script lang="ts">
  import AmountInput from '@renderer/components/amountInput/AmountInput.svelte';
  import PaneWindow from '@renderer/screens/character/itemDrag/PaneWindow.svelte';
  import type { GuildAction } from '@shared/views/Guild';
  import { untrack } from 'svelte';
  import { BUTTON, DANGER_BUTTON, GOLD_BUTTON } from './classes';
  import { type GuildPrompt, isPromptReady, readAmount } from './guildPrompt';

  interface Props {
    prompt: GuildPrompt;
    onConfirm: (action: GuildAction) => void;
    onClose: () => void;
  }

  let { prompt, onConfirm, onClose }: Props = $props();

  /** A double click on the button that asks must not go through to the one that confirms. */
  const CONFIRM_DELAY_MS = 500;

  const FIELD_CLASSES = 'min-h-8 rounded-md border border-line bg-surface-sunken px-2';

  const openedAt = performance.now();
  const field = $derived(prompt.field);
  let typed = $state(untrack(() => prompt.field?.initial ?? ''));
  const isReady = $derived(isPromptReady(prompt, typed));

  function confirm(): void {
    if (!isReady || performance.now() - openedAt < CONFIRM_DELAY_MS) return;

    onConfirm(prompt.toAction(field?.isAmount ? String(readAmount(typed)) : typed.trim()));
  }

  function pressKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      onClose();
      return;
    }
    // Enter confirms what was typed only: nothing is spent or left by a key alone.
    if (event.key !== 'Enter' || !field || event.target instanceof HTMLButtonElement) return;

    event.preventDefault();
    confirm();
  }
</script>

<PaneWindow label={prompt.title} {onClose} onKeydown={pressKey}>
  <h4 class="text-sm font-semibold">{prompt.title}</h4>
  <p class="whitespace-pre-line text-ink-muted">{prompt.hint}</p>
  {#if field?.isAmount}
    <AmountInput
      data-autofocus
      maxDigits={field.maxLength}
      class={FIELD_CLASSES}
      placeholder={field.label}
      aria-label={field.label}
      bind:value={typed}
    />
  {:else if field}
    <input
      data-autofocus
      type="text"
      maxlength={field.maxLength}
      spellcheck="false"
      class={FIELD_CLASSES}
      placeholder={field.required ?? field.label}
      aria-label={field.label}
      bind:value={typed}
    />
  {/if}
  <div class="flex justify-end gap-2 border-t border-line pt-3">
    <button
      type="button"
      class={prompt.isDanger ? DANGER_BUTTON : GOLD_BUTTON}
      disabled={!isReady}
      onclick={confirm}
    >
      {prompt.confirmLabel}
    </button>
    <button
      type="button"
      data-autofocus={field ? undefined : true}
      class={BUTTON}
      onclick={onClose}
    >
      Cancel
    </button>
  </div>
</PaneWindow>
