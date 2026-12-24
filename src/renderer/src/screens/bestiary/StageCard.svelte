<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import Lock from '@lucide/svelte/icons/lock';
  import type { StageUnlock } from './describeUnlock';
  import type { ListedStage, StageState } from './listBestiaryStages';

  interface Props {
    stage: ListedStage;
    /** Only on the stage that is ready. */
    unlock: StageUnlock | null;
    /** The player's click: one message. */
    onUnlock: () => void;
  }

  let { stage, unlock, onUnlock }: Props = $props();

  // A double-click's second half would pay for the stage after, if its answer were already in.
  function click(event: MouseEvent): void {
    if (event.detail <= 1) onUnlock();
  }

  const LOOKS: Record<StageState, { label: string; card: string; chip: string }> = {
    unlocked: { label: 'Unlocked', card: 'border-gain', chip: 'text-gain' },
    ready: { label: 'Ready to unlock', card: 'border-focus', chip: 'text-focus' },
    current: { label: 'In progress', card: 'border-focus', chip: 'text-focus' },
    locked: { label: 'Locked', card: 'border-line opacity-60', chip: 'text-ink-muted' },
  };

  const look = $derived(LOOKS[stage.state]);
</script>

<li class={['flex flex-col gap-1 rounded-lg border bg-surface-raised p-2.5 text-xs', look.card]}>
  <div class="flex items-center justify-between gap-2">
    <strong class="text-sm">Stage {stage.number}</strong>
    <span class={['flex items-center gap-1', look.chip]}>
      {#if stage.state === 'unlocked'}
        <Check size={12} aria-hidden="true" />
      {:else if stage.state === 'locked'}
        <Lock size={12} aria-hidden="true" />
      {/if}
      {look.label}
    </span>
  </div>
  <p class="tabular-nums">{stage.kills.toLocaleString('en-US')} kills</p>
  {#each stage.rewards as reward (reward)}
    <p class="text-ink-muted">{reward}</p>
  {/each}
  {#if unlock}
    <button
      type="button"
      class="mt-1 rounded-md border border-focus px-2 py-1 font-bold hover:bg-surface disabled:opacity-50"
      disabled={unlock.isPending || unlock.blocker !== null}
      onclick={click}
    >
      {unlock.isPending ? 'Unlocking…' : `Unlock · ${unlock.cost.toLocaleString('en-US')} gold`}
    </button>
    {#if unlock.blocker}
      <p class="text-ink-muted">{unlock.blocker}</p>
    {/if}
    {#if unlock.error}
      <p class="text-loss" role="alert">{unlock.error}</p>
    {/if}
  {/if}
</li>
