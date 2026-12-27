<script lang="ts">
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { ViewDefinition } from '@renderer/types/view';
  import type { AdventurePage } from './AdventurePage';
  import { adventurePageList } from './adventurePageList';

  interface Props {
    view: ViewDefinition;
    characterId: string;
    slotId: string;
    /** What scrolls under the header. */
    scroller: HTMLElement | undefined;
  }

  let { view, characterId, slotId, scroller }: Props = $props();

  const chosenPage = $derived(
    adventurePageList.find(({ id }) => id === adventurePages.tab(characterId)),
  );

  // What comes next starts at the top, unless it restores a place of its own.
  function leaveShown(): void {
    chosenPage?.keepScroll?.(characterId, scroller?.scrollTop ?? 0);
    scroller?.scrollTo({ top: 0 });
  }

  function choosePage(page: AdventurePage): void {
    if (page === chosenPage) return;

    leaveShown();
    page.open(characterId, slotId);
  }
</script>

<header
  class="flex-none border-b border-line px-4 py-2 @max-[520px]:px-2.5 @max-[520px]:py-1.5"
>
  <!-- The tabs sit in the middle of the pane; a narrow one gives them a row of their own. -->
  <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 @max-[760px]:grid-cols-1">
    <h3 class="flex items-center gap-2 text-lg font-bold @max-[520px]:text-[15px]">
      <view.icon class="text-ink-muted" size={18} aria-hidden="true" />{view.label}
    </h3>
    <nav
      class="flex flex-wrap justify-center gap-1 justify-self-center rounded-lg border border-line bg-surface-raised p-1"
      aria-label="Adventures"
    >
      {#each adventurePageList as page (page.id)}
        <button
          type="button"
          class={[
            'h-8 rounded-md px-3 text-sm @max-[520px]:px-2',
            page === chosenPage ? 'bg-line text-ink' : 'text-ink-muted hover:text-ink',
          ]}
          aria-pressed={page === chosenPage}
          onclick={() => choosePage(page)}
        >
          {page.title}
        </button>
      {/each}
    </nav>
  </div>

</header>
