<script lang="ts">
  import { formatCount } from '@renderer/screens/guild/formatCount';
  import type { GuildAltarItemView } from '@shared/views/Guild';
  import GuildItem from './GuildItem.svelte';
  import RerollButton from './RerollButton.svelte';

  interface Props {
    item: GuildAltarItemView;
    /** Whether the rank rerolls at all. */
    hasReroll: boolean;
    onDeposit: () => void;
    onReroll: () => void;
  }

  let { item, hasReroll, onDeposit, onReroll }: Props = $props();
</script>

<li class="flex items-center gap-2">
  <GuildItem
    itemId={item.itemId}
    name={item.name}
    onClick={item.owned > 0 ? onDeposit : undefined}
  />
  <div class="flex min-w-0 flex-1 flex-col gap-1 text-xs">
    <div class="flex items-baseline justify-between gap-2">
      <span class="truncate" title={item.name}>{item.name}</span>
      <span class={['flex-none tabular-nums', item.isCovered ? 'text-gain' : 'text-ink-muted']}>
        {formatCount(item.gathered)} / {formatCount(item.goal)}
      </span>
    </div>
    <div class="h-1 overflow-hidden rounded-full bg-line">
      <div
        class={['h-full rounded-full', item.isCovered ? 'bg-gain' : 'bg-focus']}
        style:width="{item.goal > 0 ? Math.min(100, (item.gathered / item.goal) * 100) : 0}%"
      ></div>
    </div>
  </div>
  {#if item.owned > 0}
    <button
      type="button"
      class="h-7 flex-none rounded-md border border-gold/60 px-2 text-xs text-gold tabular-nums hover:border-focus"
      title="You hold {formatCount(item.owned)}: put them in the guild bank"
      aria-haspopup="dialog"
      onclick={onDeposit}
    >
      Give {formatCount(item.owned)}
    </button>
  {/if}
  {#if hasReroll}
    <RerollButton
      subject={item.name}
      price={item.rerollPrice}
      canReroll={item.canReroll}
      {onReroll}
    />
  {/if}
</li>
