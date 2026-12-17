<script lang="ts">
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { twitchPlayers } from '@renderer/stores/twitchPlayers.svelte';
  import { TWITCH_LOGO_PATH } from '@shared/twitch/twitchLogo';

  interface Props {
    slotId: string;
    characterName: string;
  }

  let { slotId, characterName }: Props = $props();

  const isOn = $derived(ownConnections.statuses[slotId]?.isTwitchClosed !== true);
  const isPlaying = $derived(twitchPlayers.isPlaying(slotId));
  const status = $derived(
    !isOn ? 'off, no stamina bonus' : isPlaying ? 'live, stamina bonus on' : 'starting the stream',
  );
</script>

<!--
  This character's own Twitch player (minimal mode) plays off screen: this only shows whether it
  plays, and turns it off (gone from memory) or on again.
-->
<button
  type="button"
  class={[
    'absolute right-2 bottom-2 z-10 grid size-9 place-items-center rounded-full border bg-surface-raised shadow-lg',
    isOn ? 'border-twitch/60 hover:border-twitch' : 'border-line-strong hover:border-focus',
  ]}
  aria-pressed={isOn}
  aria-label="{characterName}'s Twitch player"
  title="{characterName}'s Twitch player: {status}. Click to turn it {isOn ? 'off' : 'on'}."
  onclick={() => ownConnections.setTwitchClosed(slotId, isOn)}
>
  <span class="relative">
    <svg
      viewBox="0 0 24 24"
      class={['size-[18px]', isPlaying ? 'fill-twitch' : 'fill-ink-muted', !isOn && 'opacity-50']}
      aria-hidden="true"
    >
      <path d={TWITCH_LOGO_PATH} />
    </svg>
    {#if isPlaying}
      <span class="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-loss"></span>
    {:else if !isOn}
      <span
        class="absolute top-1/2 left-1/2 h-0.5 w-6 -translate-1/2 -rotate-45 rounded-full bg-ink-muted"
      ></span>
    {/if}
  </span>
</button>
