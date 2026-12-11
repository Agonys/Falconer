<script lang="ts">
  import { getView } from '@renderer/definitions/views';
  import ScreenView from '@renderer/screens/ScreenView.svelte';
  import { overlayLayer } from '@renderer/stores/overlayLayer.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Slot } from '@renderer/types/slot';
  import EmptySlot from './EmptySlot.svelte';
  import GamePagePlaceholder from './GamePagePlaceholder.svelte';
  import InsightSidePanel from './InsightSidePanel.svelte';
  import SitePagePlaceholder from './SitePagePlaceholder.svelte';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();

  const character = $derived(slot.character);
  const isFocused = $derived(workspace.focusedSlotId === slot.id);
</script>

<!-- Pointer focus is a mouse shortcut: F1–F4 and the tiles reach the same. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class={[
    '@container relative min-h-0 min-w-0 rounded-md border-2 bg-surface-raised p-0.5 transition-[border-color] duration-120',
    isFocused ? 'border-focus' : 'border-line',
  ]}
  onpointerdown={() => workspace.focusSlot(slot.id)}
  {@attach overlayLayer.trackPane(slot.id)}
>
  {#if !character && slot.isSitePageOpen}
    <SitePagePlaceholder {slot} />
  {:else if !character}
    <EmptySlot {slot} />
  {:else}
    {@const view = getView(character.viewId)}
    {@const isRegular = character.mode === 'regular'}
    {#if isRegular && view.group === 'game'}
      <GamePagePlaceholder slotId={slot.id} {character} />
    {:else if isRegular && view.group === 'insight' && !workspace.isSplit}
      <div class="flex h-full gap-0.5">
        <GamePagePlaceholder slotId={slot.id} {character} />
        <InsightSidePanel {character} {view} />
      </div>
    {:else}
      <ScreenView {character} {view} replacesGamePage={isRegular} />
    {/if}
  {/if}
</div>
