<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import SegmentedSwitch from './SegmentedSwitch.svelte';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  // svelte-ignore state_referenced_locally -- the header is built anew for another character
  const page = marketPages.ensure(characterId);
  const market = $derived(ownViews.get(slotId, 'market'));
  const gold = $derived(market?.gold ?? ownViews.get(slotId, 'traders')?.gold ?? null);
</script>

<!-- The middle and right cells of the screen's title row; a narrow pane puts the tabs under it. -->
<div class="flex justify-center @max-[460px]:order-1 @max-[460px]:col-span-2">
  <SegmentedSwitch
    label="Market"
    options={[
      { value: 'traders', text: 'NPC & Valuables' },
      { value: 'auction', text: 'Auction' },
    ]}
    chosen={page.tab}
    onChoose={(tab) => marketPages.chooseTab(characterId, slotId, tab)}
  />
</div>
<div class="flex min-w-0 flex-wrap items-center justify-end gap-x-3 text-xs tabular-nums">
  {#if page.tab === 'auction' && market?.summary}
    <span class="whitespace-nowrap text-ink-muted" title="Your offers running">
      <span class="@max-[560px]:hidden">Offers</span>
      <strong class="text-ink">{market.summary.myOfferCount} / {market.summary.offerLimit}</strong>
    </span>
  {/if}
  {#if gold !== null}
    <span
      class="rounded-md border border-line-strong px-2 py-1 whitespace-nowrap text-ink-muted"
      title="Gold"
    >
      {formatGoldAmount(gold)} gp
    </span>
  {/if}
</div>
