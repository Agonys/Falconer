<script lang="ts">
  import { CARD } from '@renderer/screens/guild/classes';
  import { formatCount } from '@renderer/screens/guild/formatCount';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import { formatFreeIn } from '@renderer/screens/prey/formatPreyTime';
  import type { GuildExpeditionsView } from '@shared/views/Expeditions';
  import type { GuildSummary } from '@shared/views/Guild';
  import AltarCard from './AltarCard.svelte';
  import ExpeditionsCard from './ExpeditionsCard.svelte';
  import GuildItem from './GuildItem.svelte';
  import LockedAltar from './LockedAltar.svelte';
  import { askDepositItem } from './offeringPrompts';

  interface Props {
    guild: GuildSummary;
    expeditions: GuildExpeditionsView | null;
    now: number;
    clicks: GuildClicks;
  }

  let { guild, expeditions, now, clicks }: Props = $props();

  const offerings = $derived(guild.offerings);
  const openAltars = $derived(offerings?.altars.filter((altar) => !altar.isLocked) ?? []);
  const lockedAltars = $derived(offerings?.altars.filter((altar) => altar.isLocked) ?? []);
  const litCount = $derived(openAltars.filter((altar) => altar.litUntil !== null).length);

  /** What the altars ask for first, else as the game lists them. */
  function askedFirst<Item extends { isAskedFor: boolean }>(items: Item[]): Item[] {
    return items.toSorted((one, other) => Number(other.isAskedFor) - Number(one.isAskedFor));
  }

  const ownItems = $derived(askedFirst(offerings?.ownItems ?? []));
  const bankItems = $derived(askedFirst(offerings?.bankItems ?? []));
  const bankCount = $derived(bankItems.reduce((sum, { amount }) => sum + amount, 0));
</script>

{#if offerings && offerings.altars.length > 0}
  <p class="flex flex-wrap justify-between gap-x-4 text-xs text-ink-muted tabular-nums">
    <span>A gold frame marks what an altar asks for today.</span>
    <span>
      <span class="text-ink">{litCount} of {offerings.unlockedCount} perks active</span>
      · resets in {formatFreeIn(offerings.endsAt - now)}
    </span>
  </p>
{/if}

<!-- Wide enough, the products stand beside the altars that take them, then the expeditions too. -->
<div
  class="grid items-start gap-3 @min-[820px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @min-[1280px]:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,6fr)] @max-[520px]:gap-2"
>
  <ExpeditionsCard {expeditions} {now} />
  {#if offerings && offerings.altars.length > 0}
    <div class="flex flex-col gap-3 @max-[520px]:gap-2">
      {#each openAltars as altar (altar.slot)}
        <AltarCard {altar} {offerings} {guild} {now} {clicks} />
      {/each}
      {#each lockedAltars as { slot } (slot)}
        <LockedAltar {slot} {offerings} {guild} {clicks} />
      {/each}
    </div>

    <div class="flex flex-col gap-3 @max-[520px]:gap-2">
      <section class="flex flex-col gap-2 {CARD}" aria-label="Your products">
        <header class="flex items-baseline justify-between gap-2">
          <h5 class="text-sm font-bold">Your products</h5>
          <span class="text-xs text-ink-muted">Click one to deposit it</span>
        </header>
        <div class="flex flex-wrap gap-1.5">
          {#each ownItems as { itemId, name, count, isAskedFor } (itemId)}
            <GuildItem
              {itemId}
              {name}
              {count}
              {isAskedFor}
              onClick={() => clicks.ask(askDepositItem({ itemId, name, owned: count }))}
            />
          {:else}
            <p class="text-xs text-ink-muted">You hold no creature product.</p>
          {/each}
        </div>
      </section>

      <section class="flex flex-col gap-2 {CARD}" aria-label="Guild bank">
        <header class="flex items-baseline justify-between gap-2">
          <h5 class="text-sm font-bold">Guild bank</h5>
          <span class="text-xs text-ink-muted tabular-nums">
            {formatCount(bankCount)} products · {bankItems.length} kinds
          </span>
        </header>
        <div class="flex flex-wrap gap-1.5">
          {#each bankItems as { itemId, name, amount, isAskedFor } (itemId)}
            <GuildItem {itemId} {name} count={amount} {isAskedFor} />
          {:else}
            <p class="text-xs text-ink-muted">The bank holds no creature product yet.</p>
          {/each}
        </div>
      </section>
    </div>
  {:else}
    <p class="text-xs text-ink-muted">The game is still preparing the altars.</p>
  {/if}
</div>
