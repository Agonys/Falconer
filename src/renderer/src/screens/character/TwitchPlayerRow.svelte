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

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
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

{#if twitch}
  <div class="flex items-center gap-3 rounded-md border border-line-strong px-3 py-2">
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
