<script lang="ts">
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { twitchPlayers } from '@renderer/stores/twitchPlayers.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { TWITCH_LOGO_PATH } from '@shared/twitch/twitchLogo';
  import { buildCharacterBars } from './buildCharacterBars';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const stats = $derived(slotId ? (workspace.inGame[slotId]?.stats ?? null) : null);
  const bars = $derived(stats ? buildCharacterBars(stats, character.level) : []);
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
</script>

<p class="text-ink-muted">
  <strong class="text-ink">{character.name}</strong>
  {#if character.level !== null}· Level <strong class="text-ink">{character.level}</strong>{/if}
  {#if character.vocation !== 'None'}· {character.vocation}{/if}
</p>

{#if bars.length > 0}
  <section class="flex max-w-xl flex-none flex-col gap-2" aria-label="{character.name}'s stats">
    {#each bars as bar (bar.label)}
      <div class="flex flex-col gap-0.5">
        <div class="flex items-baseline justify-between gap-2 text-xs">
          <span class="font-semibold">
            {bar.label}
            {#if bar.hasTwitchBonus}· <span class="text-twitch">Twitch ×1.5</span>{/if}
          </span>
          <span class={['font-mono', bar.isLow ? 'text-loss' : 'text-ink-muted']}>{bar.value}</span>
        </div>
        <!-- The numbers above say the same. -->
        <div class="relative h-2.5 overflow-hidden rounded-sm bg-surface-raised" aria-hidden="true">
          <div class="h-full {bar.color}" style:width="{bar.percent}%"></div>
        </div>
      </div>
    {/each}
  </section>
{:else}
  <p class="text-ink-muted">Waiting for the game to send {character.name}'s stats…</p>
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
