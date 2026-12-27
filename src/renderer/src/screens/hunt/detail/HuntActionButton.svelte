<script lang="ts">
  import { huntEntryClicks } from '@renderer/clicks/huntEntryClicks';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { readHuntAction } from '@shared/huntEntry/readHuntAction';
  import type { HuntAction } from '@shared/views/HuntEntry';
  import type { HuntSummary } from '@shared/views/HuntSummary';

  interface Props {
    slotId: string;
    hunt: HuntSummary;
    /** The chosen difficulty's `index`. */
    tier: number;
    /** The size of the Route page's buttons, to stand in their row. */
    isCompact?: boolean;
  }

  let { slotId, hunt, tier, isCompact = false }: Props = $props();

  /** The server answers in about 200 ms: until then a second click would ask twice. */
  const ANSWER_WAIT_MS = 1_500;

  const LABELS: Record<HuntAction, string> = {
    start: 'Start hunt',
    change: 'Change hunt',
    leave: 'Leave hunt',
  };

  const view = $derived(ownViews.get(slotId, 'huntEntry'));
  const isInGame = $derived(ownConnections.statuses[slotId]?.state === 'in-game');
  // Named by where the character was last seen, in the game or not.
  const actionState = $derived(view ? readHuntAction(view, hunt, tier) : null);
  const whyNot = $derived(
    actionState && isInGame ? actionState.whyNot : 'The character has to be in the game.',
  );
  let isAsked = $state(false);

  function ask(): void {
    if (isAsked || !actionState) return;

    huntEntryClicks.act(slotId, hunt.id, tier, actionState.action);
    isAsked = true;
  }

  $effect(() => {
    if (!isAsked) return;

    const timer = setTimeout(() => (isAsked = false), ANSWER_WAIT_MS);

    return () => clearTimeout(timer);
  });
</script>

<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
  <button
    type="button"
    class={[
      'border border-focus bg-focus/15 text-sm font-semibold enabled:hover:bg-focus/25 disabled:border-line disabled:bg-transparent disabled:text-ink-muted',
      isCompact ? 'rounded-lg px-3 py-1.5' : 'min-h-9 rounded-md px-4',
    ]}
    disabled={whyNot !== null || isAsked}
    onclick={ask}
  >
    {LABELS[actionState?.action ?? 'start']}
  </button>
  {#if whyNot}
    <span class="text-xs text-ink-muted">{whyNot}</span>
  {/if}
</div>
