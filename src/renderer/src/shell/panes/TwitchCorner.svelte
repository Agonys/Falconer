<script lang="ts">
  import Minus from '@lucide/svelte/icons/minus';
  import { twitchPlayers } from '@renderer/stores/twitchPlayers.svelte';
  import { TWITCH_LOGO_PATH } from '@shared/twitch/twitchLogo';

  interface Props {
    slotId: string;
    characterName: string;
  }

  let { slotId, characterName }: Props = $props();

  const isMinimized = $derived(twitchPlayers.minimized[slotId] === true);
  const isPlaying = $derived(twitchPlayers.isPlaying(slotId));
  const status = $derived(isPlaying ? 'live, stamina bonus on' : 'not playing');
</script>

<!--
  This character's own Twitch player (minimal mode), in its pane's bottom right corner: the
  native view goes over the marked spot. Minimized, only the icon stays; the stream keeps playing.
-->
{#snippet logo(size: string)}
  <span class="relative flex-none">
    <svg
      viewBox="0 0 24 24"
      class={[size, isPlaying ? 'fill-twitch' : 'fill-ink-muted']}
      aria-hidden="true"
    >
      <path d={TWITCH_LOGO_PATH} />
    </svg>
    {#if isPlaying}
      <span class="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-loss"></span>
    {/if}
  </span>
{/snippet}

<div class="absolute right-2 bottom-2 z-10">
  {#if isMinimized}
    <button
      type="button"
      class="grid size-9 place-items-center rounded-full border border-twitch/60 bg-surface-raised shadow-lg hover:border-twitch"
      title="{characterName}'s Twitch ({status}). Click to show the player."
      aria-label="Show {characterName}'s Twitch player"
      onclick={() => twitchPlayers.toggleMinimized(slotId)}
    >
      {@render logo('size-[18px]')}
    </button>
  {:else}
    <section
      class="flex flex-col overflow-hidden rounded-md border border-twitch/60 bg-surface-raised shadow-lg"
      aria-label="{characterName}'s Twitch player"
    >
      <header class="flex items-center gap-1.5 px-2 py-1 text-xs">
        {@render logo('size-3.5')}
        <span class="min-w-0 flex-1 truncate" title="Twitch ({status})">
          {characterName} · {isPlaying ? 'live' : 'Twitch'}
        </span>
        <button
          type="button"
          class="grid size-5 place-items-center rounded border border-line-strong hover:border-focus"
          title="Minimize: the stream keeps playing"
          aria-label="Minimize"
          onclick={() => twitchPlayers.toggleMinimized(slotId)}
        >
          <Minus size={12} aria-hidden="true" />
        </button>
      </header>
      <!-- The native view goes here. -->
      <div
        class="h-[158px] w-[280px] bg-black @max-[520px]:h-[113px] @max-[520px]:w-[200px]"
        {@attach twitchPlayers.track(slotId)}
      ></div>
    </section>
  {/if}
</div>
