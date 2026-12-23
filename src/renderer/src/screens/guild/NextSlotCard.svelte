<script lang="ts">
  import type { GuildSummary } from '@shared/views/Guild';
  import { CARD, GOLD_BUTTON } from './classes';
  import { formatCount } from './formatCount';
  import type { GuildClicks } from './guildPrompt';

  interface Props {
    guild: GuildSummary;
    clicks: GuildClicks;
  }

  let { guild, clicks }: Props = $props();

  const next = $derived(guild.nextSlot);
  const hasPoints = $derived(next !== null && guild.points >= next.points);

  /** Why it can't be unlocked now, or who does it. */
  const hint = $derived.by(() => {
    if (!next) return '';

    const price = formatCount(next.gold);
    if (!guild.can.spendBank) return `The leader unlocks it from the bank for ${price} gold.`;
    if (!hasPoints) return `The guild points come first, then ${price} gold from the bank.`;
    if (guild.bankGold < next.gold)
      return `The bank holds ${formatCount(guild.bankGold)} of the ${price} gold it takes.`;

    return `Paid from the guild bank: ${price} gold.`;
  });

  function askUnlock(): void {
    if (!next) return;

    const { slot, gold } = next;
    clicks.ask({
      title: `Unlock member slot ${slot}`,
      hint: `${formatCount(gold)} gold leave the guild bank for good and the guild gains one member slot.`,
      confirmLabel: `Unlock for ${formatCount(gold)} gold`,
      toAction: () => ({ type: 'unlock-slot', gold }),
    });
  }
</script>

<section class="flex flex-col gap-1.5 {CARD}" aria-label="Next member slot">
  {#if next}
    <div class="flex items-baseline justify-between gap-2">
      <h5 class="text-sm font-bold">Next member slot</h5>
      <span class="text-xs text-ink-muted tabular-nums">
        Slot {next.slot} ·
        <span class={hasPoints ? 'text-gain' : 'text-ink'}>
          {formatCount(Math.min(guild.points, next.points))} / {formatCount(next.points)} points
        </span>
      </span>
    </div>
    <div class="h-1.5 overflow-hidden rounded-full bg-line">
      <div
        class={['h-full rounded-full', hasPoints ? 'bg-gain' : 'bg-focus']}
        style:width="{Math.min(100, (guild.points / next.points) * 100)}%"
      ></div>
    </div>
    <div class="flex min-h-8 items-center justify-between gap-3">
      <p class="text-xs text-ink-muted">{hint}</p>
      {#if guild.can.spendBank}
        <button
          type="button"
          class={GOLD_BUTTON}
          disabled={!next.canUnlock}
          aria-haspopup="dialog"
          onclick={askUnlock}
        >
          Unlock
        </button>
      {/if}
    </div>
  {:else}
    <h5 class="text-sm font-bold">Member slots</h5>
    <p class="text-xs text-ink-muted">The guild has every member slot there is.</p>
  {/if}
</section>
