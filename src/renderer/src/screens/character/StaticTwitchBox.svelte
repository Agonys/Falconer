<script lang="ts">
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import type { Character } from '@renderer/types/character';
  import { TWITCH_LOGO_PATH } from '@shared/twitch/twitchLogo';
  import { readTwitchPlayer } from './readTwitchPlayer';
  import TwitchBroadcast from './TwitchBroadcast.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const twitch = $derived(readTwitchPlayer(character));
</script>

<!-- Always two rows: the player, then the broadcast setting. -->
<div class="flex flex-col gap-2 rounded-md border border-line-strong px-3 py-2">
  <div class="flex h-5 items-center gap-3">
    <svg
      viewBox="0 0 24 24"
      class={['size-4 flex-none', twitch?.isPlaying ? 'fill-twitch' : 'fill-ink-muted']}
      aria-hidden="true"
    >
      <path d={TWITCH_LOGO_PATH} />
    </svg>
    <p class="min-w-0 flex-1 truncate text-xs text-ink-muted" title={twitch?.text}>
      Twitch player: {twitch?.text ?? '—'}
    </p>
    <Switch
      isOn={twitch?.isOn ?? false}
      isDisabled={!twitch}
      label="{character.name}'s Twitch player"
      onToggle={(isOn) => twitch && ownConnections.setTwitchClosed(twitch.slotId, !isOn)}
    />
  </div>
  <div class="flex h-6 items-center overflow-hidden whitespace-nowrap">
    {#if twitch}
      <TwitchBroadcast slotId={twitch.slotId} name={character.name} />
    {:else}
      <p class="text-xs text-ink-muted">Twitch broadcast: —</p>
    {/if}
  </div>
</div>
