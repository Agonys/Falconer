<script lang="ts">
  import Clock from '@lucide/svelte/icons/clock';
  import Gift from '@lucide/svelte/icons/gift';
  import Info from '@lucide/svelte/icons/info';
  import Sword from '@lucide/svelte/icons/sword';
  import X from '@lucide/svelte/icons/x';
  import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { dailyRewards } from '@renderer/stores/dailyRewards.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';

  interface Props {
    slotId: string;
  }

  let { slotId }: Props = $props();

  const choices = $derived(dailyRewards.shownFor(slotId));
  const claim = $derived(dailyRewards.claimOf(slotId));
  const isWaiting = $derived(claim !== null && claim.failure === null);
  let picked = $state<number | null>(null);
  const isPickOffered = $derived(choices?.some(({ itemId }) => itemId === picked) ?? false);

  // For a window that loaded again: nothing is asked of the game.
  $effect(() => ownViews.load(slotId, 'dailyReward'));

  /** The keyboard only when nothing else has it: the popup opens by itself. */
  function takeFocus(node: HTMLElement): void {
    if (workspace.focusedSlotId === slotId && document.activeElement === document.body)
      node.focus();
  }

  function closeByKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') dailyRewards.dismiss(slotId);
  }
</script>

{#if choices}
  <div
    {@attach closeOnBackdropClick(() => dailyRewards.dismiss(slotId))}
    role="presentation"
    class="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-2"
  >
    <div
      {@attach takeFocus}
      class="flex max-h-full w-[36rem] max-w-full flex-col gap-2 overflow-auto rounded-lg border border-line-strong bg-surface p-3 text-xs outline-none"
      role="dialog"
      aria-label="Daily Reward"
      tabindex="-1"
      onkeydown={closeByKey}
    >
      <div class="flex items-center justify-between gap-2">
        <h4 class="flex items-center gap-2 text-sm font-semibold">
          <Gift size={16} class="text-ink-muted" aria-hidden="true" />Daily Reward
        </h4>
        <button
          type="button"
          class="grid size-7 place-items-center rounded border border-line-strong hover:border-focus"
          aria-label="Close"
          onclick={() => dailyRewards.dismiss(slotId)}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      <p>Choose your training weapon.</p>
      <p class="flex items-center gap-1.5 border-y border-line py-1.5 text-ink-muted">
        <Clock size={14} aria-hidden="true" />Reward expires 24 hours after you claim it.
      </p>

      <div class="flex flex-wrap justify-center gap-2">
        {#each choices as { itemId, name, recommended } (itemId)}
          <button
            type="button"
            class={[
              'flex w-28 flex-col items-center gap-1 rounded-md border-2 p-2',
              picked === itemId ? 'border-focus' : recommended ? 'border-gain' : 'border-line',
              recommended ? 'bg-gain/10' : 'text-ink-muted hover:text-ink',
            ]}
            aria-pressed={picked === itemId}
            onclick={() => (picked = itemId)}
          >
            <GameIcon src={itemIconUrl(itemId)} fallback={Sword} size={64} />
            <span>{name}</span>
            <span class={['text-[11px]', recommended && 'font-semibold text-gain']}>
              {recommended ? 'your vocation' : 'off-vocation'}
            </span>
          </button>
        {/each}
      </div>

      <p class="flex items-start gap-2 rounded-md border border-line bg-surface-sunken p-2 text-ink-muted">
        <Info size={16} class="flex-none" aria-hidden="true" />
        Off-vocation weapons can be claimed, but they train their skill very slowly. The weapon
        disappears 24 hours after you claim it, used or not.
      </p>
      {#if claim?.failure}
        <p role="alert">{claim.failure}</p>
      {/if}

      <div class="flex gap-2">
        <button
          type="button"
          class="min-h-8 rounded-md border border-line-strong px-3 hover:border-focus"
          onclick={() => dailyRewards.dismiss(slotId)}
        >
          Maybe later
        </button>
        <button
          type="button"
          class="flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-focus font-semibold disabled:border-line disabled:text-ink-muted"
          disabled={!isPickOffered || isWaiting}
          onclick={() => picked !== null && dailyRewards.claim(slotId, picked)}
        >
          <Gift size={14} aria-hidden="true" />{isWaiting ? 'Claiming…' : 'Claim reward'}
        </button>
      </div>
    </div>
  </div>
{/if}
