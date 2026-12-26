<script lang="ts">
  import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
  import { Logger } from '@renderer/utils/Logger';
  import type { ExitAnswer } from '@shared/overlay/OverlayState';
  import { onMount } from 'svelte';

  /** As Multiview says it: what closing the app does to the characters. */
  const NOTES = [
    'All game views close.',
    'Free accounts (FACC) stop: they only play while their game view is open.',
    'Premium accounts (PACC) keep hunting, or train offline if they are in a city.',
  ];

  interface Props {
    /** Settings' "Restart now": the app opens again once closed. */
    isRestart: boolean;
  }

  let { isRestart }: Props = $props();

  const question = $derived(isRestart ? 'Restart the app?' : 'Close the app?');

  let dialog: HTMLDialogElement | undefined = $state();
  let dontAskAgain = $state(false);

  onMount(() => dialog?.showModal());

  function answer(shouldClose: boolean): void {
    const exitAnswer: ExitAnswer = { shouldClose, dontAskAgain: shouldClose && dontAskAgain };
    Logger.info(`${question} answered`, exitAnswer);
    window.falconer
      .invoke('overlay:answer-exit', exitAnswer)
      .catch((error: unknown) => Logger.error('close the app could not be answered', error));
  }
</script>

<dialog
  bind:this={dialog}
  {@attach closeOnBackdropClick(() => answer(false))}
  class="m-auto w-[min(440px,calc(100vw-32px))] flex-col gap-4 rounded-lg border border-line-strong bg-surface p-5 text-ink shadow-[0_16px_48px_rgb(0_0_0/60%)] backdrop:bg-black/60 open:flex"
  aria-label={question}
  oncancel={(event) => {
    event.preventDefault();
    answer(false);
  }}
>
  <h2 class="text-[15px] font-semibold">{question}</h2>
  <ul class="flex list-disc flex-col gap-1 pl-5 text-ink-muted">
    {#each NOTES as note (note)}
      <li>{note}</li>
    {/each}
    {#if isRestart}
      <li>The app then opens again with the same game views.</li>
    {/if}
  </ul>
  <label class="flex items-center gap-2 text-ink-muted">
    <input type="checkbox" class="accent-focus" bind:checked={dontAskAgain} />
    Don't ask again
  </label>
  <div class="flex justify-end gap-2">
    <!-- Cancel first and focused: Enter never closes the app by accident. -->
    <button
      type="button"
      class="h-8 rounded-md border border-line-strong bg-surface-raised px-3 hover:border-focus"
      onclick={() => answer(false)}
    >
      Cancel
    </button>
    <button
      type="button"
      class="h-8 rounded-md border border-loss bg-loss/15 px-3 text-loss hover:bg-loss/25"
      onclick={() => answer(true)}
    >
      {isRestart ? 'Restart' : 'Close the app'}
    </button>
  </div>
</dialog>
