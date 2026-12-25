<script lang="ts">
  import { mapOverlays } from '@renderer/stores/mapOverlays.svelte';
  import { MAP_OVERLAY_LABELS, MAP_OVERLAYS } from '@shared/settings/mapOverlays';

  interface Props {
    /** The way to the skills window that doesn't need the dock. */
    onSetUpSkills: () => void;
  }

  let { onSetUpSkills }: Props = $props();

  const chooserId = $props.id();
  let chooser = $state<HTMLDivElement>();
</script>

<button
  type="button"
  class="ml-auto rounded-md border border-line-strong bg-surface-raised px-2.5 py-0.5 text-ink hover:border-focus"
  style:anchor-name="--{chooserId}"
  popovertarget={chooserId}
>
  Visibility
</button>

<!-- A native popover: a click outside and Escape close it. -->
<div
  bind:this={chooser}
  id={chooserId}
  popover="auto"
  class="fixed top-[anchor(bottom)] right-[anchor(right)] bottom-auto left-auto m-0 mt-1 flex-col gap-2 rounded-lg border border-line-strong bg-surface p-3 text-xs text-ink open:flex"
  style:position-anchor="--{chooserId}"
>
  <p class="text-ink-muted">Shown on the map</p>
  {#each MAP_OVERLAYS as overlay (overlay)}
    <label class="flex items-center gap-2">
      <input
        type="checkbox"
        class="accent-focus"
        checked={mapOverlays.isShown(overlay)}
        onchange={(event) => mapOverlays.set(overlay, event.currentTarget.checked)}
      />
      {MAP_OVERLAY_LABELS[overlay]}
    </label>
  {/each}
  <button
    type="button"
    class="rounded-md border border-line-strong px-2.5 py-1 hover:border-focus"
    onclick={() => {
      chooser?.hidePopover();
      onSetUpSkills();
    }}
  >
    Set up skills…
  </button>
</div>
