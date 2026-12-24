<script lang="ts">
  import { SKILL_LOOKS } from '@renderer/screens/character/skillLooks';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { Logger } from '@renderer/utils/Logger';
  import { formatTrainingTime } from './formatTrainingTime';

  interface Props {
    slotId: string;
  }

  let { slotId }: Props = $props();

  /** How long "Cancel" waits for the game before it can be clicked again. */
  const CANCEL_WAIT_MS = 5000;

  const isInGame = $derived(ownConnections.statuses[slotId]?.state === 'in-game');
  const training = $derived(isInGame ? (workspace.inGame[slotId]?.training ?? null) : null);
  const skillName = $derived(
    training?.skill
      ? (SKILL_LOOKS[training.skill as keyof typeof SKILL_LOOKS]?.label ?? training.skill)
      : null,
  );

  let isCancelling = $state(false);

  /** One `leave-training` for one click. */
  function cancel(): void {
    isCancelling = true;
    setTimeout(() => (isCancelling = false), CANCEL_WAIT_MS);
    window.falconer
      .invoke('game-views:leave-training', { slotId })
      .catch((error: unknown) => Logger.error('training not cancelled', error));
  }
</script>

<!-- Its own row above the screen, so it covers nothing and doesn't scroll away. -->
{#if training}
  <section
    class="mb-0.5 flex min-h-7 flex-none items-center gap-2 rounded border border-gold/60 bg-gold/10 px-2 py-0.5 text-xs"
    aria-label="Training active"
  >
    {#if skillName}
      <span class="flex-none font-semibold text-gold">{skillName}</span>
      {#if training.percent !== null}
        <span class="h-1 w-14 min-w-0 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <span class="block h-full bg-focus" style:width="{training.percent}%"></span>
        </span>
      {/if}
      <span class="min-w-0 truncate">
        {#if training.percent !== null}{training.percent}% ·{/if}
        {#if training.etaMs !== null}next in ~{formatTrainingTime(training.etaMs)}{/if}
      </span>
    {:else}
      <span class="min-w-0 truncate">Training is active…</span>
    {/if}
    <button
      type="button"
      class="ml-auto flex-none rounded border border-line-strong px-2 font-semibold hover:border-focus disabled:text-ink-muted"
      disabled={isCancelling}
      onclick={cancel}
    >
      Cancel
    </button>
  </section>
{/if}
