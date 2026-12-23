<script lang="ts">
  import Sparkles from '@lucide/svelte/icons/sparkles';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { CARD, GOLD_BUTTON, LIT_CARD } from '@renderer/screens/guild/classes';
  import { formatCount } from '@renderer/screens/guild/formatCount';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import { formatFreeIn } from '@renderer/screens/prey/formatPreyTime';
  import type { GuildAltarView, GuildOfferingsView, GuildSummary } from '@shared/views/Guild';
  import AltarItemRow from './AltarItemRow.svelte';
  import {
    askActivate,
    askDepositItem,
    askRerollItem,
    askRerollPerk,
    PERK_HOURS,
  } from './offeringPrompts';
  import { perkIconUrl } from './perkIcons';
  import RerollButton from './RerollButton.svelte';

  interface Props {
    altar: GuildAltarView;
    offerings: GuildOfferingsView;
    guild: GuildSummary;
    now: number;
    clicks: GuildClicks;
  }

  let { altar, offerings, guild, now, clicks }: Props = $props();

  const isLit = $derived(altar.litUntil !== null);
  const canSpend = $derived(guild.can.spendBank && !isLit);
  const isEveryItemCovered = $derived(altar.items.every((item) => item.isCovered));

  /** Why the leader can't light it now. */
  const missing = $derived.by(() => {
    if (!isEveryItemCovered) return 'The bank still lacks products';
    if (guild.bankGold < offerings.activationPrice) return 'The bank lacks the gold';

    return undefined;
  });

  // As the game: a free draw is taken at once, a paid one is asked about.
  function rerollPerk(): void {
    if (altar.rerollPrice > 0) clicks.ask(askRerollPerk(altar));
    else clicks.send({ type: 'reroll-perk', slot: altar.slot, gold: altar.rerollPrice });
  }

  function rerollItem(index: number): void {
    const item = altar.items[index];
    if (!item) return;

    const { itemId, rerollPrice } = item;
    if (rerollPrice > 0) clicks.ask(askRerollItem(altar.slot, index, item));
    else
      clicks.send({ type: 'reroll-item', slot: altar.slot, index, itemId, gold: rerollPrice });
  }
</script>

<section
  class={['flex flex-col gap-2.5', isLit ? LIT_CARD : CARD]}
  aria-label="Altar {altar.slot + 1}"
>
  <header class="flex items-center gap-2.5">
    <GameIcon src={perkIconUrl(altar.perk.id)} fallback={Sparkles} />
    <div class="min-w-0 flex-1">
      <h5 class="truncate text-sm font-bold text-gold">{altar.perk.name}</h5>
      <p class="text-xs">{altar.perk.effect}</p>
      <p class="text-xs text-ink-muted tabular-nums">
        {#if altar.litUntil !== null}
          Active, {formatFreeIn(altar.litUntil - now)} left
        {:else if altar.isFull}
          Full: it lights by itself soon
        {:else}
          Burns {PERK_HOURS}h once lit
        {/if}
      </p>
    </div>
    {#if canSpend}
      <RerollButton
        subject="the perk"
        price={altar.rerollPrice}
        canReroll={altar.canReroll}
        onReroll={rerollPerk}
      />
    {/if}
  </header>

  {#if !isLit}
    <ul class="flex flex-col gap-2">
      {#each altar.items as item, index (index)}
        <AltarItemRow
          {item}
          hasReroll={canSpend}
          onDeposit={() => clicks.ask(askDepositItem(item))}
          onReroll={() => rerollItem(index)}
        />
      {:else}
        <li class="text-xs text-ink-muted">It asks for nothing today.</li>
      {/each}
    </ul>
    {#if canSpend && !altar.isFull && altar.items.length > 0}
      <button
        type="button"
        class={GOLD_BUTTON}
        disabled={!altar.canActivate}
        title={missing}
        aria-haspopup="dialog"
        onclick={() => clicks.ask(askActivate(altar, offerings))}
      >
        Activate for {formatCount(offerings.activationPrice)} gold
      </button>
    {/if}
  {/if}
</section>
