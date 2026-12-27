<script lang="ts">
  import Hourglass from '@lucide/svelte/icons/hourglass';
  import MonitorPlay from '@lucide/svelte/icons/monitor-play';
  import VitalBar from '@renderer/components/VitalBar.svelte';
  import { healthColor } from '@renderer/game/healthColor';
  import { abbreviateVocation } from '@renderer/game/vocations';
  import MinimalPortrait from '@renderer/shell/topBar/MinimalPortrait.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import {
    expPerSecond,
    formatDuration,
    huntDurationMs,
    MS_PER_HOUR,
    type OverviewCharacter,
    perHour,
    sessionLeftMs,
  } from './overviewModel';
  import RateCell from './RateCell.svelte';
  import SourcesPanel from './SourcesPanel.svelte';
  import VitalMeter from './VitalMeter.svelte';

  interface Props {
    entry: OverviewCharacter;
    /** Ticks every second: the hunt clock and the rates move with it. */
    now: number;
  }

  let { entry, now }: Props = $props();

  /** As the game shows stamina: out of 12:00, low under 3:00. */
  const STAMINA_MAX_MINUTES = 12 * 60;
  const STAMINA_LOW_MINUTES = 3 * 60;
  /** Under this much free, loot soon stays on the ground. */
  const CAPACITY_LOW_PERCENT = 10;

  const character = $derived(entry.character);
  const inGame = $derived(entry.inGame);
  const hunt = $derived(inGame.hunt);
  const stats = $derived(inGame.stats);
  /** In the party list: the game's own counters for this character. */
  const member = $derived(inGame.party?.find((candidate) => candidate.id === inGame.playerId) ?? null);

  const place = $derived(inGame.huntName ?? (inGame.isInCity ? 'In the city' : null));

  /** The party's own counters, for this character's part of them. */
  const partyTotals = $derived(
    inGame.party?.reduce(
      (totals, partyMember) => ({
        damage: totals.damage + partyMember.damage,
        healing: totals.healing + partyMember.healing,
      }),
      { damage: 0, healing: 0 },
    ) ?? null,
  );

  function shareOf(value: number, total: number): number {
    return total > 0 ? (value / total) * 100 : 0;
  }

  /** Towards the next level, to a tenth of a percent: it moves slowly. */
  const levelPercent = $derived(
    stats?.experience != null && stats.experienceNeeded
      ? Math.min(100, Math.floor((stats.experience / stats.experienceNeeded) * 1000) / 10)
      : null,
  );

  const experiencePerSecond = $derived(
    hunt && inGame.playerId !== null
      ? expPerSecond(hunt.experienceByPlayer[inGame.playerId] ?? 0, hunt, now)
      : null,
  )
  const experiencePerHour = $derived(experiencePerSecond ? experiencePerSecond * (MS_PER_HOUR / 1000) : null)

  const remainingTimeToLevelUp = $derived(
    stats?.experienceNeeded && stats.experience && experiencePerSecond
    ? formatDuration(((stats.experienceNeeded - stats.experience) / experiencePerSecond) * 1000, true)
    : null
  );

  /** What's carried, as a share of all it can: the bar fills as the backpack does. */
  const capacityPercent = $derived(
    stats?.capacity && stats.freeCapacity !== null
      ? Math.min(100, Math.max(0, (1 - stats.freeCapacity / stats.capacity) * 100))
      : null,
  );

  /** Hundredths of an oz → `3,016 oz.`; whole ounces are enough here. */
  function formatOunces(hundredths: number): string {
    const ounces = Math.trunc(hundredths / 100);
    return `${ounces < 0 ? '−' : ''}${Math.abs(ounces).toLocaleString('en-US')} oz.`;
  }

  const experience = $derived(
    hunt && inGame.playerId !== null ? (hunt.experienceByPlayer[inGame.playerId] ?? 0) : null,
  );
  /** In a party, its header has the hunt clock. */
  const huntTime = $derived(
    hunt && !inGame.party ? formatDuration(huntDurationMs(hunt, now)) : null,
  );

  const sessionLeft = $derived(sessionLeftMs(inGame.huntSessionEndsAt, now));
  const sessionLeftText = $derived(sessionLeft === null ? null : formatDuration(sessionLeft));
  const sessionTitle = $derived(
    sessionLeft === null ? '' : `${formatDuration(sessionLeft)}h ${inGame.isPremium ? 'premium' : 'free'} hunting session left`,
  );

  const VALUE_NOTE =
    "{what} since we began counting, priced as the game's analyzer does: the NPC price, or the market's or your own where you chose it in the game";
</script>

<article
  class="flex min-w-0 flex-col gap-2.5 rounded-md border border-line bg-surface-raised p-3"
  aria-label={character.name}
>
  <header class="flex items-center gap-2.5">
    <span
      class="grid size-10 flex-none place-items-center overflow-hidden rounded bg-surface font-bold text-ink-muted"
    >
      {#if character.mode === 'minimal'}
        <MinimalPortrait slotId={entry.slotId} fallback={abbreviateVocation(character.vocation)} />
      {:else if workspace.portraits[entry.slotId]}
        <img
          src={workspace.portraits[entry.slotId]}
          alt=""
          class="size-full [image-rendering:pixelated]"
        />
      {:else}
        {abbreviateVocation(character.vocation)}
      {/if}
    </span>
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="truncate text-sm font-semibold">{character.name}</span>
      <span class="truncate text-xs text-ink-muted">
        {[character.vocation, `Lv ${character.level ?? '?'}`, place, huntTime]
          .filter(Boolean)
          .join(' · ')}
      </span>
    </span>
    {#if sessionLeftText !== null}
      <span
        class="flex flex-none items-center gap-1 font-mono text-xs text-ink-muted"
        title={sessionTitle}
      >
        <Hourglass size={13} aria-hidden="true" />
        {sessionLeftText}
      </span>
    {/if}
    <button
      type="button"
      class="grid size-7 flex-none place-items-center rounded-md border border-line-strong text-ink-muted hover:border-focus hover:text-ink"
      title="Watch {character.name}: back to the panes, with {character.name} focused"
      aria-label="Watch {character.name}"
      onclick={() => workspace.focusSlot(entry.slotId)}
    >
      <MonitorPlay size={15} aria-hidden="true" />
    </button>
  </header>

  <div class="grid grid-cols-2 gap-x-3 gap-y-2">
    <VitalMeter label="HP" value="{inGame.healthPercent ?? '?'}%">
      <VitalBar
        percent={inGame.healthPercent ?? 0}
        color={healthColor(inGame.healthPercent ?? 0)}
        label="Health"
        thick
      />
    </VitalMeter>
    <VitalMeter label="Mana" value="{inGame.manaPercent ?? '?'}%">
      <VitalBar
        percent={inGame.manaPercent ?? 0}
        color="var(--color-mana)"
        label="Mana"
        shieldPercent={inGame.manaShield?.percent ?? null}
        thick
      />
    </VitalMeter>
    {#if stats?.staminaMinutes != null}
      <VitalMeter
        label="Stamina"
        value={formatDuration(stats.staminaMinutes * 60_000)}
        badge={stats.hasTwitchStamina ? '×1.5' : null}
        isLow={stats.staminaMinutes < STAMINA_LOW_MINUTES}
        title="Stamina left"
      >
        <VitalBar
          percent={Math.min(100, (stats.staminaMinutes / STAMINA_MAX_MINUTES) * 100)}
          color="var(--color-stamina)"
          label={stats.hasTwitchStamina ? 'Stamina, Twitch ×1.5' : 'Stamina'}
          thick
        />
      </VitalMeter>
    {/if}
    {#if capacityPercent !== null && stats?.freeCapacity != null}
      <VitalMeter
        label="Capacity"
        value={formatOunces(stats.freeCapacity)}
        isLow={capacityPercent > 100 - CAPACITY_LOW_PERCENT}
        title="Free capacity"
      >
        <VitalBar
          percent={capacityPercent}
          color="var(--color-capacity)"
          label="Capacity used"
          thick
        />
      </VitalMeter>
    {/if}
    {#if levelPercent !== null}
      <div class="col-span-full">
        <VitalMeter label="Level {(character.level ?? 0) + 1}" value={` ${remainingTimeToLevelUp ? `(${remainingTimeToLevelUp}) ` : ""}${levelPercent.toFixed(1)}%`}>
          <VitalBar
            percent={levelPercent}
            color="var(--color-experience)"
            label="Level {(character.level ?? 0) + 1}"
            thick
          />
        </VitalMeter>
      </div>
    {/if}
  </div>

  <div class="grid grid-cols-4 border-t border-line pt-2.5">
    <RateCell
      label="XP"
      perHour={experiencePerHour}
      total={experience}
      title="The experience the game showed over this character since we began counting"
    />
    <RateCell
      label="Profit"
      perHour={hunt && perHour(hunt.lootValue, hunt, now)}
      total={hunt?.lootValue ?? null}
      tone="gain"
      title={VALUE_NOTE.replace('{what}', 'What this character looted')}
    />
    <RateCell
      label="Waste"
      perHour={hunt && perHour(hunt.waste, hunt, now)}
      total={hunt?.waste ?? null}
      tone="loss"
      title={VALUE_NOTE.replace('{what}', 'The potions and runes this character used')}
    />
    <RateCell
      label="Balance"
      perHour={hunt && perHour(hunt.lootValue - hunt.waste, hunt, now)}
      total={hunt ? hunt.lootValue - hunt.waste : null}
      tone="signed"
      title="Profit less waste"
    />
  </div>

  {#if hunt}
    <SourcesPanel
      damageBySource={hunt.damageBySource}
      healingBySource={hunt.healingBySource}
      weaponNames={hunt.weaponNames}
      ammoItemIds={inGame.ammoItemIds}
      partyShare={member && partyTotals
        ? {
            damage: shareOf(member.damage, partyTotals.damage),
            healing: shareOf(member.healing, partyTotals.healing),
          }
        : null}
    />
  {/if}
</article>
