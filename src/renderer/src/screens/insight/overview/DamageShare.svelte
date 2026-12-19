<script lang="ts">
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import type { InGamePartyMember } from '@shared/views/GameViewCharacter';
  import { damageShares } from './overviewModel';

  interface Props {
    members: InGamePartyMember[];
  }

  let { members }: Props = $props();

  const COLORS = [
    'var(--color-focus)',
    'var(--color-rarity-rare)',
    'var(--color-gain)',
    'var(--color-gold)',
    'var(--color-loss)',
    'var(--color-stamina)',
    'var(--color-experience)',
    'var(--color-capacity)',
  ];

  const shares = $derived(damageShares(members));
  const total = $derived(shares.reduce((sum, share) => sum + share.damage, 0));
</script>

<section
  class="flex min-w-0 flex-col gap-2 rounded-md border border-line bg-surface-raised p-2.5"
  aria-label="Damage share"
>
  <header class="flex items-baseline justify-between gap-2">
    <h4 class="text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
      Damage share
    </h4>
    <span class="font-mono text-[11px] text-ink-muted">{formatCompactNumber(total)} total</span>
  </header>

  <div class="flex h-2 overflow-hidden rounded-full bg-line-strong">
    {#each shares as share, index (share.id)}
      <div
        class="h-full flex-none transition-[width] duration-700 ease-out"
        style:width="{share.percent}%"
        style:background={COLORS[index % COLORS.length]}
        title="{share.name}: {formatCompactNumber(share.damage)}"
      ></div>
    {/each}
  </div>

  <ul class="flex flex-wrap gap-x-6 gap-y-1 text-xs">
    {#each shares as share, index (share.id)}
      <li class="flex min-w-0 items-center gap-1.5">
        <span
          class="size-2 flex-none rounded-full"
          style:background={COLORS[index % COLORS.length]}
          aria-hidden="true"
        ></span>
        <span class="truncate">{share.name}</span>
        {#if share.initials}
          <span class="text-[11px] font-semibold text-ink-muted">{share.initials}</span>
        {/if}
        <span class="font-mono text-ink-muted mt-0.5">{Math.round(share.percent)}%</span>
      </li>
    {/each}
  </ul>
</section>
