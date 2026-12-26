<script lang="ts">
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import type { Character } from '@renderer/types/character';
  import { TWITCH_LOGO_PATH } from '@shared/twitch/twitchLogo';
  import { readTwitchPlayer } from './readTwitchPlayer';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const twitch = $derived(readTwitchPlayer(character));
  const status = $derived(
    !twitch?.isOn
      ? 'off, no stamina bonus'
      : twitch.isPlaying
        ? 'live, stamina bonus on'
        : 'starting the stream',
  );
</script>

<!--
  In the overview's title bar: this character's own Twitch player (minimal mode) plays off screen.
  This only shows whether it plays, and turns it off (gone from memory) or on again.
-->
{#if twitch}
  <button
    type="button"
    class={[
      'grid size-6 flex-none cursor-pointer place-items-center rounded-full border',
      twitch.isOn
        ? 'border-twitch/60 hover:border-twitch'
        : 'border-line-strong hover:border-focus',
    ]}
    aria-pressed={twitch.isOn}
    aria-label="{character.name}'s Twitch player"
    title="{character.name}'s Twitch player: {status}. Click to turn it {twitch.isOn
      ? 'off'
      : 'on'}."
    onclick={() => ownConnections.setTwitchClosed(twitch.slotId, twitch.isOn)}
  >
    <span class="relative">
      <svg
        viewBox="0 0 24 24"
        class={[
          'size-3.5',
          twitch.isPlaying ? 'fill-twitch' : 'fill-ink-muted',
          !twitch.isOn && 'opacity-50',
        ]}
        aria-hidden="true"
      >
        <path d={TWITCH_LOGO_PATH} />
      </svg>
      {#if twitch.isPlaying}
        <span class="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-loss"></span>
      {:else if !twitch.isOn}
        <span
          class="absolute top-1/2 left-1/2 h-0.5 w-5 -translate-1/2 -rotate-45 rounded-full bg-ink-muted"
        ></span>
      {/if}
    </span>
  </button>
{/if}
