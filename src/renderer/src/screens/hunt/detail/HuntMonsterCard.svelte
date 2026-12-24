<script lang="ts">
  import ArrowDown from '@lucide/svelte/icons/arrow-down';
  import ArrowUp from '@lucide/svelte/icons/arrow-up';
  import ArrowUpDown from '@lucide/svelte/icons/arrow-up-down';
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import LootBands from '@renderer/screens/hunt/loot/LootBands.svelte';
  import type { MonsterStats } from '@shared/views/Cyclopedia';
  import type { HuntMonster } from '@shared/views/HuntSummary';
  import { describeDamageTaken } from './describeDamageTaken';
  import MonsterPanel from './MonsterPanel.svelte';
  import { type ResistanceSort, sortDamageTaken } from './sortDamageTaken';

  interface Props {
    monster: HuntMonster;
    /** null: not known, shown as dashes. */
    stats: MonsterStats | null;
    /** The chosen difficulty when it lacks this monster: the tile is dimmed and says so. */
    absentFrom: string | null;
    resistanceSort: ResistanceSort;
    onSortResistances: () => void;
    /** null: no bestiary entry, the picture and name are not buttons. */
    onOpenBestiary: (() => void) | null;
  }

  let {
    monster,
    stats,
    absentFrom,
    resistanceSort,
    onSortResistances,
    onOpenBestiary,
  }: Props = $props();

  const SORT_BUTTONS = {
    natural: { Icon: ArrowUpDown, label: 'Resistances in the game’s order' },
    'resistant-first': { Icon: ArrowDown, label: 'Most resisted first' },
    'vulnerable-first': { Icon: ArrowUp, label: 'Most vulnerable first' },
  };

  const bestiaryTitle = $derived(`Open ${monster.name} in the Bestiary`);
  const sortButton = $derived(SORT_BUTTONS[resistanceSort]);
  const damageTaken = $derived(
    sortDamageTaken(describeDamageTaken(monster.elements), resistanceSort),
  );
  const rows = $derived([
    { label: 'HP', value: stats?.maxHealth.toLocaleString('en-US') },
    { label: 'Experience', value: stats?.experience.toLocaleString('en-US') },
    { label: 'Melee', value: stats && `${stats.attack.min}–${stats.attack.max}` },
    { label: 'Speed', value: stats?.speed.toLocaleString('en-US') },
  ]);
</script>

<li
  class={[
    'flex flex-col gap-2 rounded-lg border border-line bg-surface-raised p-2.5',
    absentFrom && 'opacity-50',
  ]}
>
  <div class="flex flex-wrap items-start gap-x-4 gap-y-2">
    <div class="flex w-28 flex-none flex-col items-center gap-0.5 text-center">
      {#snippet picture()}
        <GameIcon
          src={outfitIconUrl(monster.outfitId, monster.outfitColors ?? undefined)}
          fallback={Skull}
          size={96}
        />
      {/snippet}
      {#if onOpenBestiary}
        <button
          type="button"
          class="cursor-pointer rounded-lg border border-line-strong bg-surface-sunken p-1.5 hover:border-focus"
          aria-label={bestiaryTitle}
          title={bestiaryTitle}
          onclick={onOpenBestiary}
        >
          {@render picture()}
        </button>
      {:else}
        <div class="rounded-lg border border-line-strong bg-surface-sunken p-1.5">
          {@render picture()}
        </div>
      {/if}
      <h6 class="max-w-full text-sm font-bold wrap-break-word">
        {#if onOpenBestiary}
          <button
            type="button"
            class="max-w-full cursor-pointer font-bold wrap-break-word hover:text-focus hover:underline"
            title={bestiaryTitle}
            onclick={onOpenBestiary}
          >
            {monster.name}
          </button>
        {:else}
          {monster.name}
        {/if}
      </h6>
      {#if stats?.bestiaryClass}
        <p class="text-[11px] tracking-wide text-focus uppercase">{stats.bestiaryClass}</p>
      {/if}
      {#if absentFrom}
        <p class="text-xs text-ink-muted">Not in {absentFrom}</p>
      {/if}
    </div>

    <div class="flex-[1_1_8rem]">
      <MonsterPanel title="Core stats">
        <dl class="flex flex-col text-xs text-ink">
          {#each rows as { label, value } (label)}
            <div class="flex justify-between gap-2">
              <dt>{label}</dt>
              <dd class="font-bold">{value ?? '—'}</dd>
            </div>
          {/each}
        </dl>
      </MonsterPanel>
    </div>

    <div class="flex-[1_1_8rem] self-stretch border-l border-line pl-4">
      <MonsterPanel title="Resistances">
        {#snippet action()}
          <button
            type="button"
            class="flex size-5 items-center justify-center rounded text-ink-muted hover:text-ink"
            aria-label="{sortButton.label}: change the order"
            title={sortButton.label}
            onclick={onSortResistances}
          >
            <sortButton.Icon size={13} aria-hidden="true" />
          </button>
        {/snippet}
        <!-- Green "+": it takes less of that damage; red "-": more. -->
        <dl class="flex flex-col text-xs">
          {#each damageTaken as { element, label, percent } (element)}
            <div class="flex justify-between gap-2">
              <dt class="text-ink-muted">{label}</dt>
              <dd
                class={[
                  'font-bold',
                  percent < 100 ? 'text-gain' : percent > 100 ? 'text-loss' : 'text-ink-muted',
                ]}
              >
                {percent < 100 ? '+' : ''}{100 - percent}%
              </dd>
            </div>
          {/each}
        </dl>
      </MonsterPanel>
    </div>
  </div>

  {#if stats && stats.drops.length > 0}
    <div class="border-t border-line pt-2">
      <MonsterPanel title="Loot table">
        <LootBands loot={stats.drops} columns />
      </MonsterPanel>
    </div>
  {/if}
</li>
