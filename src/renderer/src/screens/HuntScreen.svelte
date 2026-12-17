<script lang="ts">
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { twitchPlayers } from '@renderer/stores/twitchPlayers.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { TWITCH_LOGO_PATH } from '@shared/twitch/twitchLogo';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  /** As the game shows stamina: out of 12:00, low under 3:00. */
  const STAMINA_MAX_MINUTES = 12 * 60;
  const STAMINA_LOW_MINUTES = 3 * 60;

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const stats = $derived(slotId ? (workspace.inGame[slotId]?.stats ?? null) : null);
  /** Minimal mode's Twitch player, off screen while the character is in the game: on or off. */
  const twitch = $derived.by(() => {
    const status = slotId ? ownConnections.statuses[slotId] : undefined;
    if (!slotId || character.mode !== 'minimal' || status?.state !== 'in-game') return null;

    const isOn = !status.isTwitchClosed;
    const isPlaying = twitchPlayers.isPlaying(slotId);

    return {
      slotId,
      isOn,
      isPlaying,
      text: !isOn
        ? `off: no Twitch stamina bonus for ${character.name}`
        : isPlaying
          ? 'live, stamina bonus on'
          : 'starting the stream…',
    };
  });
  const numbers = new Intl.NumberFormat();

  function percentOf(value: number, max: number): number {
    return max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  }

  function formatMinutes(minutes: number): string {
    return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
  }

  interface Bar {
    label: string;
    percent: number;
    value: string;
    color: string;
    /** Violet diagonal stripes across it: the Twitch viewer bonus (stamina ×1.5). */
    isTwitchBoosted?: boolean;
    /** Its numbers in red: stamina under 3:00, as the game warns. */
    isLow?: boolean;
  }

  // TEMPORARY: the numbers behind the bars, until the Hunt screen is built.
  const bars = $derived.by((): Bar[] => {
    if (!stats) return [];

    const result: Bar[] = [
      {
        label: 'Health',
        percent: percentOf(stats.health, stats.maxHealth),
        value: `${numbers.format(stats.health)} / ${numbers.format(stats.maxHealth)}`,
        color: 'bg-health-full',
      },
      {
        label: 'Mana',
        percent: percentOf(stats.mana, stats.maxMana),
        value: `${numbers.format(stats.mana)} / ${numbers.format(stats.maxMana)}`,
        color: 'bg-mana',
      },
    ];
    if (stats.experience !== null && stats.experienceNeeded !== null) {
      const percent = percentOf(stats.experience, stats.experienceNeeded);
      result.push({
        label: `Level ${character.level ?? '?'} → ${(character.level ?? 0) + 1}`,
        percent,
        value: `${numbers.format(stats.experience)} / ${numbers.format(stats.experienceNeeded)} (${(Math.floor(percent * 10) / 10).toFixed(1)}%)`,
        color: 'bg-experience',
      });
    }
    if (stats.staminaMinutes !== null) {
      result.push({
        label: `Stamina${stats.isStaminaDraining ? '' : ' (not draining)'}${stats.hasTwitchStamina ? ' · Twitch ×1.5' : ''}`,
        percent: percentOf(stats.staminaMinutes, STAMINA_MAX_MINUTES),
        value: `${formatMinutes(stats.staminaMinutes)} / ${formatMinutes(STAMINA_MAX_MINUTES)}`,
        color: 'bg-stamina',
        isLow: stats.staminaMinutes < STAMINA_LOW_MINUTES,
        isTwitchBoosted: stats.hasTwitchStamina,
      });
    }

    return result;
  });
</script>

<!-- Only what the game said: the hunt list itself comes with minimal mode (step F). -->
{#if character.place}
  <p class="text-ink-muted">
    {character.name} is <strong>{character.activity.toLowerCase()}</strong> at
    <strong>{character.place}</strong>.
  </p>
{:else if character.activity}
  <p class="text-ink-muted">{character.name}: <strong>{character.activity.toLowerCase()}</strong>.</p>
{/if}

{#if twitch}
  <div class="flex max-w-xl items-center gap-3 rounded-md border border-line-strong px-3 py-2">
    <svg
      viewBox="0 0 24 24"
      class={['size-4 flex-none', twitch.isPlaying ? 'fill-twitch' : 'fill-ink-muted']}
      aria-hidden="true"
    >
      <path d={TWITCH_LOGO_PATH} />
    </svg>
    <p class="min-w-0 flex-1 text-xs text-ink-muted">Twitch player: {twitch.text}</p>
    <Switch
      isOn={twitch.isOn}
      label="{character.name}'s Twitch player"
      onToggle={(isOn) => ownConnections.setTwitchClosed(twitch.slotId, !isOn)}
    />
  </div>
{/if}

{#if bars.length > 0}
  <section class="flex max-w-xl flex-col gap-2" aria-label="{character.name}'s stats">
    {#each bars as bar (bar.label)}
      <div class="flex flex-col gap-0.5">
        <div class="flex items-baseline justify-between gap-2 text-xs">
          <span class="font-semibold">{bar.label}</span>
          <span class={['font-mono', bar.isLow ? 'text-loss' : 'text-ink-muted']}>{bar.value}</span>
        </div>
        <!-- The numbers above say the same. -->
        <div class="relative h-2.5 overflow-hidden rounded-sm bg-surface-raised" aria-hidden="true">
          <div class="h-full {bar.color}" style:width="{bar.percent}%"></div>
          {#if bar.isTwitchBoosted}
            <div class="absolute inset-0 bg-stripes-twitch"></div>
          {/if}
        </div>
      </div>
    {/each}
  </section>
{:else}
  <p class="text-ink-muted">Waiting for the game to send {character.name}'s stats…</p>
{/if}

<div
  class="grid flex-1 place-items-center rounded-md border border-dashed border-line-strong p-4 text-center text-ink-muted"
>
  Our Hunt screen goes here, with minimal mode.
</div>
