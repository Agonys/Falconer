<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import { getInsightView } from '@renderer/definitions/views';
  import PlaceholderScreen from '@renderer/screens/PlaceholderScreen.svelte';
  import NoticeStack from '@renderer/shell/notices/NoticeStack.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import DropsScreen from './drops/DropsScreen.svelte';
  import LootPresetsScreen from './lootPresets/LootPresetsScreen.svelte';
  import OverviewScreen from './overview/OverviewScreen.svelte';

  interface Props {
    viewId: string;
  }

  let { viewId }: Props = $props();

  const view = $derived(getInsightView(viewId));
</script>

<!--
  An Insight view: a page of its own in place of the panes, about every character at once. The
  game pages stay loaded and hidden behind it; a tile, F1–F4, a Game item or × goes back.
-->
<main
  data-search-scope
  class="@container relative flex min-h-0 min-w-0 flex-col p-pane-gap [grid-area:panes]"
>
  <!-- Item tooltips stay within the element marked as the screen's scroll. -->
  <div
    data-screen-scroll
    class="flex min-h-0 flex-1 flex-col gap-3 overflow-auto rounded-md border-2 border-line bg-surface p-4 @max-[520px]:gap-2 @max-[520px]:p-2.5"
  >
    <header class="flex items-center justify-between gap-2">
      <h2 class="flex items-center gap-2 text-lg font-bold @max-[520px]:text-[15px]">
        <view.icon class="text-ink-muted" size={18} aria-hidden="true" />{view.label}
      </h2>
      <button
        type="button"
        class="flex h-7 items-center gap-1.5 rounded-md border border-line-strong bg-surface-raised px-2.5 text-xs hover:border-focus"
        title="Back to the panes"
        onclick={() => workspace.closeInsight()}
      >
        <X size={14} aria-hidden="true" />
        Back to the game
      </button>
    </header>

    {#if view.id === 'session'}
      <OverviewScreen />
    {:else if view.id === 'drops'}
      <DropsScreen />
    {:else if view.id === 'loot-presets'}
      <LootPresetsScreen />
    {:else}
      <PlaceholderScreen {view} note="For every character at once, in both modes." />
    {/if}
  </div>
  <!-- The panes are gone meanwhile, and their notices with them. -->
  <NoticeStack slotIds={workspace.minimalSlotIds} />
</main>
