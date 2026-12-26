<script lang="ts">
  import Settings from '@lucide/svelte/icons/settings';
  import logoUrl from '@renderer/assets/falconer-logo.svg';
  import markUrl from '@renderer/assets/falconer-mark.svg';
  import { overlayLayer } from '@renderer/stores/overlayLayer.svelte';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import LayoutPicker from './LayoutPicker.svelte';
  import SlotTile from './SlotTile.svelte';
  import UpdateBadge from './UpdateBadge.svelte';

  /**
   * The row moves the window, except under a modal of the overlay: a press there would drag instead
   * of reaching the dark area over it.
   */
  const dragClass = $derived(!overlayLayer.isModalShown && '[-webkit-app-region:drag]');
</script>

<div
  class={[
    'flex items-center justify-center border-r border-b border-line bg-surface-raised [grid-area:brand]',
    dragClass,
  ]}
>
  {#if workspace.isRailExpanded}
    <img class="w-[140px]" src={logoUrl} alt="Falconer" />
  {:else}
    <img class="h-8" src={markUrl} alt="Falconer" />
  {/if}
</div>

<!--
  The window has no title bar: the top row moves it, and everything clicked here says no-drag. The
  right padding leaves room for the system's window buttons (`titlebar-area-*`).
-->
<header
  class={[
    'flex min-w-0 items-center gap-3 border-b border-line bg-surface-raised pr-[calc(100vw-env(titlebar-area-x,0px)-env(titlebar-area-width,100vw)+12px)] pl-pane-gap [grid-area:tiles]',
    dragClass,
  ]}
>
  <div class="flex min-w-0 flex-1 gap-pane-gap">
    {#each workspace.slots as slot (slot.id)}
      <!-- Each tile is a size container, so it can drop details when it gets narrow. -->
      <div class="@container/tile flex max-w-80 min-w-0 flex-1 [-webkit-app-region:no-drag]">
        <SlotTile {slot} />
      </div>
    {/each}
  </div>

  <UpdateBadge />

  <LayoutPicker />

  <button
    type="button"
    class="grid h-tool-button-h w-tool-button-w place-items-center rounded border border-line bg-surface hover:border-line-strong [-webkit-app-region:no-drag]"
    title="Settings"
    aria-label="Settings"
    onclick={() => settingsStore.open()}
  >
    <Settings size={17} aria-hidden="true" />
  </button>
</header>
