<script lang="ts">
  import { getGameView } from '@renderer/definitions/views';
  import ScreenView from '@renderer/screens/ScreenView.svelte';
  import { assignNotices } from '@renderer/shell/notices/assignNotices';
  import MarketNotices from '@renderer/shell/notices/MarketNotices.svelte';
  import NoticeStack from '@renderer/shell/notices/NoticeStack.svelte';
  import { leaveRequests } from '@renderer/stores/leaveRequests.svelte';
  import { overlayLayer } from '@renderer/stores/overlayLayer.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Slot } from '@renderer/types/slot';
  import DailyRewardButton from './DailyRewardButton.svelte';
  import DailyRewardDialog from './DailyRewardDialog.svelte';
  import GamePagePlaceholder from './GamePagePlaceholder.svelte';
  import LeaveCharacterDialog from './LeaveCharacterDialog.svelte';
  import SitePagePlaceholder from './SitePagePlaceholder.svelte';
  import TrainingPanel from './TrainingPanel.svelte';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();

  const character = $derived(slot.character);
  const isFocused = $derived(workspace.focusedSlotId === slot.id);
  const noticeSlotIds = $derived(
    assignNotices(slot.id, workspace.paneSlotIds, workspace.minimalSlotIds),
  );
</script>

<!-- Pointer focus is a mouse shortcut: F1–F4 and the tiles reach the same. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class={[
    '@container relative min-h-0 min-w-0 rounded-md border-2 bg-surface-raised p-0.5 transition-[border-color] duration-120',
    isFocused ? 'border-focus' : 'border-line',
  ]}
  onpointerdown={() => workspace.focusSlot(slot.id)}
  data-search-scope={workspace.selectedSlotId === slot.id ? '' : undefined}
  {@attach overlayLayer.trackPane(slot.id)}
>
  {#if !character}
    <SitePagePlaceholder slotId={slot.id} />
  {:else if character.mode === 'regular'}
    <GamePagePlaceholder slotId={slot.id} {character} />
  {:else}
    <div class="flex h-full flex-col">
      <DailyRewardButton slotId={slot.id} />
      <TrainingPanel slotId={slot.id} />
      <div class="min-h-0 flex-1">
        <ScreenView {character} view={getGameView(character.viewId)} />
      </div>
    </div>
    <!-- After the screen, so over its windows; over this pane alone. -->
    <DailyRewardDialog slotId={slot.id} />
    {#if leaveRequests.of(slot.id)}
      <LeaveCharacterDialog slotId={slot.id} {character} />
    {/if}
    <!-- Before the stack: in a narrow pane its cards to answer stay on top. -->
    <MarketNotices slotId={slot.id} />
    <NoticeStack slotIds={noticeSlotIds} ownSlotId={slot.id} />
  {/if}
</div>
