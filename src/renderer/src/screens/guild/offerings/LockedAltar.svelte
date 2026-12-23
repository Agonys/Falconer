<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import { GOLD_BUTTON } from '@renderer/screens/guild/classes';
  import { formatCount } from '@renderer/screens/guild/formatCount';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import type { GuildOfferingsView, GuildSummary } from '@shared/views/Guild';
  import { askUnlockAltar } from './offeringPrompts';

  interface Props {
    slot: number;
    offerings: GuildOfferingsView;
    guild: GuildSummary;
    clicks: GuildClicks;
  }

  let { slot, offerings, guild, clicks }: Props = $props();

  /** The altars open in order; null: another one comes first. */
  const price = $derived(slot === offerings.unlockedCount ? offerings.unlockPrice : null);
</script>

<section
  class="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-dashed border-line-strong px-3 py-2 text-xs"
  aria-label="Altar {slot + 1}"
>
  <Lock class="flex-none text-ink-muted" size={14} aria-hidden="true" />
  <div class="min-w-0 flex-1 basis-32">
    <h5 class="font-bold">Altar {slot + 1}</h5>
    <p class="text-ink-muted">
      {#if price === null}
        Altar {slot} comes first.
      {:else if guild.can.spendBank}
        Opens for good, paid from the bank.
      {:else}
        The leader opens it from the bank for {formatCount(price)} gold.
      {/if}
    </p>
  </div>
  {#if price !== null && guild.can.spendBank}
    <button
      type="button"
      class={GOLD_BUTTON}
      disabled={!offerings.canUnlock}
      title={offerings.canUnlock ? undefined : 'The bank lacks the gold'}
      aria-haspopup="dialog"
      onclick={() => clicks.ask(askUnlockAltar(slot, price))}
    >
      Unlock for {formatCount(price)} gold
    </button>
  {/if}
</section>
