<script lang="ts">
  import { inAppNotices } from '@renderer/stores/inAppNotices.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import InAppNoticeCard from './InAppNoticeCard.svelte';
  import SlotNotices from './SlotNotices.svelte';

  interface Props {
    slotIds: string[];
    /** The pane's own character; the others are off screen. */
    ownSlotId?: string;
  }

  let { slotIds, ownSlotId }: Props = $props();
</script>

<!-- Over whatever screen is open, dialogs too; between the cards the screen keeps its clicks. -->
<div
  class="pointer-events-none absolute top-2 right-2 z-30 flex max-h-[calc(100%-1rem)] w-80 max-w-[calc(100%-1rem)] flex-col gap-2 overflow-y-auto"
  role="status"
>
  {#each slotIds as slotId (slotId)}
    {@const character = workspace.getSlot(slotId).character}
    {#if character}
      <SlotNotices {slotId} characterName={character.name} isOffScreen={slotId !== ownSlotId} />
    {/if}
  {/each}
  <!-- Below the cards to answer: their buttons must not move when one of these comes or goes. -->
  {#each inAppNotices.shownIn(ownSlotId) as notification (notification.id)}
    <InAppNoticeCard {notification} />
  {/each}
</div>
