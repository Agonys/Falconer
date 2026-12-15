<script lang="ts">
  import Shield from '@lucide/svelte/icons/shield';
  import Sword from '@lucide/svelte/icons/sword';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import type { InGameCharacter } from '@shared/views/GameViewCharacter';
  import ShareRow from './ShareRow.svelte';
  import { describeSource, findMainAttack } from './sourceLabels';

  interface Props {
    damageBySource: Record<string, number>;
    healingBySource: Record<string, number>;
    /** The character's part of the party's totals, when in a party (the game's counters). */
    partyShare: { damage: number; healing: number } | null;
    /** The weapon in hand: a rod's or wand's shots show under it. */
    weapon: InGameCharacter['weapon'];
    /** A bow's or crossbow's shots show as their ammo. */
    ammoItemIds: number[];
  }

  let { damageBySource, healingBySource, partyShare, weapon, ammoItemIds }: Props = $props();

  type Tab = 'damage' | 'healing';
  let tab = $state<Tab>('damage');

  const TABS = [
    { id: 'damage', title: 'Damage dealt', icon: Sword, color: 'var(--color-loss)' },
    { id: 'healing', title: 'Healing done', icon: Shield, color: 'var(--color-health-full)' },
  ] as const;

  const current = $derived(TABS.find((candidate) => candidate.id === tab) ?? TABS[0]);
  const totals = $derived(tab === 'damage' ? damageBySource : healingBySource);
  const rows = $derived(
    Object.entries(totals)
      .map(([source, value]) => ({ source, value }))
      .sort((first, second) => second.value - first.value),
  );
  const attacks = $derived({
    weapon,
    ammoItemIds,
    mainAttack: findMainAttack(damageBySource),
  })
  const total = $derived(rows.reduce((sum, row) => sum + row.value, 0));
  const share = $derived(partyShare ? partyShare[tab] : null);
</script>

<section class="flex flex-col gap-1.5" aria-label={current.title}>
  <div class="flex items-center gap-2">
    <h4 class="text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
      {current.title}
    </h4>
    <span class="font-mono text-[11px] text-ink-muted">
      {formatCompactNumber(total)}{share === null ? '' : ` · ${Math.round(share)}% of the party's`}
    </span>
    <span class="ml-auto flex gap-1">
      {#each TABS as option (option.id)}
        <button
          type="button"
          class={[
            'grid size-6 place-items-center rounded border',
            tab === option.id
              ? 'border-focus bg-focus/15 text-ink'
              : 'border-line-strong text-ink-muted hover:text-ink',
          ]}
          title={option.title}
          aria-label={option.title}
          aria-pressed={tab === option.id}
          onclick={() => (tab = option.id)}
        >
          <option.icon size={13} aria-hidden="true" />
        </button>
      {/each}
    </span>
  </div>

  {#if rows.length > 0}
    <!-- Six rows, then it scrolls. -->
    <div class="flex max-h-[244px] flex-col gap-1 overflow-y-auto pr-0.5">
      {#each rows as row (row.source)}
        {@const source = describeSource(row.source, attacks)}
        <ShareRow
          label={source.label}
          detail={source.detail ?? undefined}
          value={formatCompactNumber(row.value)}
          percent={total > 0 ? (row.value / total) * 100 : 0}
          color={current.color}
        >
          {#snippet lead()}
            <GameIcon src={source.imageUrl} fallback={source.icon} />
          {/snippet}
        </ShareRow>
      {/each}
    </div>
  {:else}
    <p class="text-xs text-ink-muted">Nothing counted in this hunt yet.</p>
  {/if}
</section>
