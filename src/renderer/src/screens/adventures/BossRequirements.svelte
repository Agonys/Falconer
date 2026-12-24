<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { DailyBoss } from '@shared/views/DailyBosses';
  import { BOSS_STAMINA_MS } from './describeRoomBlock';

  interface Props {
    boss: DailyBoss;
    level: number | null;
    now: number;
  }

  let { boss, level, now }: Props = $props();

  const ROW = 'flex flex-wrap justify-between gap-x-3 border-b border-line pb-1.5';

  const entryText = $derived.by(() => {
    if (boss.locked === 'closed') return 'Closed';

    const isUsed = boss.locked === 'cooldown' && (boss.availableAt ?? Infinity) > now;

    return isUsed ? 'Already used' : 'Available';
  });
  const hasSpeciesChips = $derived(!boss.isKillTotal && boss.species.length > 0);

  function count(value: number): string {
    return value.toLocaleString('en-US');
  }
</script>

<dl class="flex flex-col gap-1.5 text-sm tabular-nums">
  <div class={ROW}>
    <dt class="text-ink-muted">Minimum level</dt>
    <dd class="text-right">
      {boss.minLevel}
      {#if level !== null}
        <small class="block text-xs text-ink-muted">Your level: {level}</small>
      {/if}
    </dd>
  </div>
  <div class={ROW}>
    <dt class="text-ink-muted">Stamina</dt>
    <dd>{BOSS_STAMINA_MS / 60_000} min</dd>
  </div>
  <div class={ROW}>
    <dt class="text-ink-muted">Daily entry</dt>
    <dd>{entryText}</dd>
  </div>
  {#if boss.killsRequired > 0}
    <div class={ROW}>
      <dt class="text-ink-muted">Required kills</dt>
      {#if hasSpeciesChips}
        <dd class="flex w-full flex-wrap gap-1.5 pt-1">
          {#each boss.species as species (species.name)}
            {@const isDone = species.kills >= boss.killsRequired}
            <span
              class={[
                'flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs',
                isDone ? 'border-gain' : 'border-line-strong',
              ]}
            >
              {#if species.look}
                <GameIcon
                  src={outfitIconUrl(species.look.outfitId, species.look.outfitColors ?? undefined)}
                  fallback={Skull}
                  size={20}
                />
              {/if}
              {species.name}
              <span class={isDone ? 'text-gain' : 'text-ink-muted'}>
                {isDone ? 'Done' : `${count(species.kills)} / ${count(boss.killsRequired)}`}
              </span>
            </span>
          {/each}
        </dd>
      {:else}
        <dd>{count(boss.kills)} / {count(boss.killsRequired)} in total</dd>
      {/if}
    </div>
  {/if}
  {#if boss.bossesMissing.length > 0}
    <div class={ROW}>
      <dt class="text-ink-muted">Defeat first</dt>
      <dd>{boss.bossesMissing.join(', ')}</dd>
    </div>
  {/if}
  {#if boss.key}
    <div class={ROW}>
      <dt class="text-ink-muted">Key</dt>
      <dd class="text-right">
        {#if boss.key.hasAccess}
          None, his room is open to you for good
        {:else}
          1 {boss.key.name} per entry{boss.key.trophy ? `, or ${boss.key.trophy} used once` : ''}
          <small class="block text-xs text-ink-muted">You have {count(boss.key.held)}</small>
        {/if}
      </dd>
    </div>
  {/if}
  <div class={ROW}>
    <dt class="text-ink-muted">Access</dt>
    <dd>Solo or in a group</dd>
  </div>
</dl>
