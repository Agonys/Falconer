<script lang="ts">
  import Minus from '@lucide/svelte/icons/minus';
  import MoveHorizontal from '@lucide/svelte/icons/move-horizontal';
  import Plus from '@lucide/svelte/icons/plus';
  import Shield from '@lucide/svelte/icons/shield';
  import ShieldHalf from '@lucide/svelte/icons/shield-half';
  import Swords from '@lucide/svelte/icons/swords';
  import { actionBars } from '@renderer/stores/actionBars.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { BattleClick } from '@shared/views/Hunting';
  import { untrack } from 'svelte';
  import { TARGET_LABELS, toFollowValue, toTargetClick, toTargetValue } from './describeTargets';

  interface Props {
    slotId: string;
    class?: string;
  }

  let { slotId, class: className = '' }: Props = $props();

  /** The game's own names. */
  const STANCES = [
    { id: 'defensive', name: 'Full defense', Icon: Shield },
    { id: 'balanced', name: 'Balanced', Icon: ShieldHalf },
    { id: 'aggressive', name: 'Full attack', Icon: Swords },
  ];
  const MAX_DISTANCE_TILES = 4;
  const SELECT =
    'h-6 min-w-0 flex-1 rounded-md border border-line-strong bg-surface-raised px-1 disabled:opacity-60';
  const STEP =
    'grid size-5 place-items-center rounded border border-line-strong bg-surface-raised enabled:hover:border-focus disabled:opacity-40';

  // For a window that loaded again, and a Map opened after the game told them.
  $effect(() => {
    const id = slotId;
    untrack(() => {
      ownViews.load(id, 'hunting');
      ownViews.load(id, 'actionBar');
    });
  });

  const settings = $derived(ownViews.get(slotId, 'hunting')?.settings ?? null);
  const bar = $derived(ownViews.get(slotId, 'actionBar'));
  const inGame = $derived(workspace.inGame[slotId] ?? null);
  const followable = $derived(
    inGame?.party?.filter((member) => member.id !== inGame.playerId) ?? [],
  );
  const targetValue = $derived(
    settings ? toTargetValue(settings, inGame?.partyLeaderId ?? null) : '',
  );
  /** A setting the dropdown doesn't offer (following with no party) is still named. */
  const unlistedTarget = $derived(
    targetValue in TARGET_LABELS || followable.some(({ id }) => toFollowValue(id) === targetValue)
      ? null
      : targetValue,
  );
  /** 1: chasing. */
  const tiles = $derived(
    !settings || settings.movement === 'chase'
      ? 1
      : Math.max(1, Math.min(MAX_DISTANCE_TILES, settings.keepDistance)),
  );
  const isKiting = $derived(tiles > 1 && settings?.kite !== false);
  const kiteTitle = $derived.by(() => {
    if (tiles === 1) return 'Kite works with a distance of 2 to 4';

    return isKiting
      ? 'Kite on: steps away from monsters coming for you'
      : 'Kite off: holds the distance and fights from it';
  });
  const distanceTitle = $derived(tiles === 1 ? 'Chase opponents' : `Keep distance ${tiles} tiles`);

  function click(change: BattleClick): void {
    actionBars.clickBattle(slotId, change);
  }
</script>

{#if settings}
  <fieldset
    aria-label="Hunting controls"
    class="m-0 flex min-w-0 flex-col justify-center gap-1 rounded-lg border border-line bg-surface/90 p-1 text-xs select-none {className}"
  >
    {#if bar?.sets}
      {@const sets = bar.sets}
      <select
        class="{SELECT} flex-none"
        aria-label="Action set"
        title="Action set: a set brings its own combat settings along"
        disabled={bar.managed}
        value={sets.active}
        onchange={(event) => {
          const index = Number(event.currentTarget.value);
          // Shows the worn set until the game says it changed.
          event.currentTarget.value = String(sets.active);
          event.currentTarget.blur();
          actionBars.clickSet(slotId, { kind: 'switch', index, name: sets.names[index] ?? '' });
        }}
      >
        {#each sets.names as name, index (index)}
          <option value={index}>{name}</option>
        {/each}
      </select>
    {/if}

    <div class="flex items-center gap-1">
      <select
        class={SELECT}
        aria-label="Target"
        title="Target"
        value={targetValue}
        onchange={(event) => {
          const value = event.currentTarget.value;
          event.currentTarget.value = targetValue;
          event.currentTarget.blur();
          click(toTargetClick(value));
        }}
      >
        {#each Object.entries(TARGET_LABELS) as [value, label] (value)}
          <option {value}>{label}</option>
        {/each}
        {#if followable.length > 0}
          <optgroup label="Follow party member">
            {#each followable as member (member.id)}
              <option value={toFollowValue(member.id)}>{member.name}</option>
            {/each}
          </optgroup>
        {/if}
        {#if unlistedTarget !== null}
          <option value={unlistedTarget} hidden>Follow the leader</option>
        {/if}
      </select>
      <button
        type="button"
        class={[
          'h-6 shrink-0 rounded-md border px-1.5 enabled:hover:border-focus disabled:opacity-40',
          isKiting ? 'border-gain/70 text-gain' : 'border-line-strong text-ink-muted',
        ]}
        aria-pressed={isKiting}
        title={kiteTitle}
        disabled={tiles === 1}
        onclick={() => click({ kind: 'kite', isOn: !isKiting })}
      >
        Kite: {isKiting ? 'on' : 'off'}
      </button>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-1">
      <fieldset class="m-0 flex gap-0.5 border-0 p-0" aria-label="Stance">
        {#each STANCES as { id, name, Icon } (id)}
          <button
            type="button"
            class={[
              'grid size-6 place-items-center rounded-md border hover:border-focus',
              settings.stance === id
                ? 'border-focus bg-[color-mix(in_srgb,var(--color-focus)_22%,var(--color-surface-raised))] text-ink'
                : 'border-line-strong bg-surface-raised text-ink-muted',
            ]}
            aria-label={name}
            aria-pressed={settings.stance === id}
            title={name}
            onclick={() => click({ kind: 'stance', stance: id })}
          >
            <Icon size={14} aria-hidden="true" />
          </button>
        {/each}
      </fieldset>
      <fieldset class="m-0 flex items-center gap-0.5 border-0 p-0" aria-label="Distance from enemies" title={distanceTitle}>
        <MoveHorizontal size={14} class="text-loss" aria-hidden="true" />
        <button
          type="button"
          class={STEP}
          aria-label="Decrease distance"
          disabled={tiles <= 1}
          onclick={() => click({ kind: 'distance', tiles: tiles - 1 })}
        >
          <Minus size={12} aria-hidden="true" />
        </button>
        <output class="w-3 text-center">{tiles}</output>
        <button
          type="button"
          class={STEP}
          aria-label="Increase distance"
          disabled={tiles >= MAX_DISTANCE_TILES}
          onclick={() => click({ kind: 'distance', tiles: tiles + 1 })}
        >
          <Plus size={12} aria-hidden="true" />
        </button>
      </fieldset>
    </div>
  </fieldset>
{/if}
