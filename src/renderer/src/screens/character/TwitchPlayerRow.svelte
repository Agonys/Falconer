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

<!-- The two wrap onto lines of their own before their words would. -->
{#if twitch}
  <div
    class="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-line-strong px-3 py-2"
  >
    <div class="flex min-w-0 grow items-center gap-3">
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
    <TwitchBroadcast slotId={twitch.slotId} name={character.name} />
  </div>
{/if}
