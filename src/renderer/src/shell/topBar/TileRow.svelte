<script lang="ts">
  import Settings from '@lucide/svelte/icons/settings';
  import logoUrl from '@renderer/assets/falconer-logo.svg';
  import markUrl from '@renderer/assets/falconer-mark.svg';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import LayoutPicker from './LayoutPicker.svelte';
  import SlotTile from './SlotTile.svelte';
  import UpdateBadge from './UpdateBadge.svelte';
</script>

<div
  class="flex items-center justify-center border-r border-b border-line bg-surface-raised [grid-area:brand]"
>
  {#if workspace.isRailExpanded}
    <img class="w-[140px]" src={logoUrl} alt="Falconer" />
  {:else}
    <img class="h-8" src={markUrl} alt="Falconer" />
  {/if}
</div>

<header
  class="flex min-w-0 items-center gap-3 border-b border-line bg-surface-raised pr-3 pl-pane-gap [grid-area:tiles]"
>
  <div class="flex min-w-0 flex-1 gap-pane-gap">
    {#each workspace.slots as slot (slot.id)}
      <!-- Each tile is a size container, so it can drop details when it gets narrow. -->
      <div class="@container/tile flex max-w-80 min-w-0 flex-1">
        <SlotTile {slot} />
      </div>
    {/each}
  </div>

  <UpdateBadge />

  <LayoutPicker />

  <button
    type="button"
    class="grid h-tool-button-h w-tool-button-w place-items-center rounded border border-line bg-surface hover:border-line-strong"
    title="Settings"
    aria-label="Settings"
    onclick={() => settingsStore.open()}
  >
    <Settings size={17} aria-hidden="true" />
  </button>
</header>
