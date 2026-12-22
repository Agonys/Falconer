<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import type { SheetItem } from '@shared/views/CharacterSheet';

  interface Props {
    item: SheetItem;
    /** The pointer, in the window. */
    point: { x: number; y: number };
  }

  let { item, point }: Props = $props();
</script>

<!-- In the top layer, so no window or pane clips it. -->
<div
  {@attach (element) => element.showPopover()}
  popover="manual"
  aria-hidden="true"
  class="pointer-events-none fixed m-0 border-0 bg-transparent p-0 opacity-80"
  style:top="{point.y - 16}px"
  style:left="{point.x - 16}px"
>
  <GameIcon src={itemIconUrl(item.itemId)} fallback={Package} size={32} />
</div>
